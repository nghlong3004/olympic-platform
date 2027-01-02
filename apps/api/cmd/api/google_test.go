package main

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"

	"github.com/google/uuid"
	httpadapter "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/in/http"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/token"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

type fakeGoogle struct {
	account         domain.GoogleAccount
	state, verifier string
	exchanges       int
}

func (g *fakeGoogle) URL(state, nonce, verifier string) string {
	g.state, g.account.Nonce, g.verifier = state, nonce, verifier
	return "https://accounts.google.com/o/oauth2/v2/auth"
}

func (g *fakeGoogle) Exchange(_ context.Context, code, verifier string) (string, error) {
	g.exchanges++
	if code != "test-code" || verifier != g.verifier {
		return "", domain.ErrGoogleCredential
	}
	return "test-credential", nil
}

func (g *fakeGoogle) Verify(_ context.Context, raw string) (domain.GoogleAccount, error) {
	if raw != "test-credential" {
		return domain.GoogleAccount{}, domain.ErrGoogleCredential
	}
	return g.account, nil
}

func TestGoogleRedirectIntegration(t *testing.T) {
	ctx := t.Context()
	db := testDB(t)
	store := postgres.Store{DB: db}
	key := []byte(uuid.NewString())
	provider := &fakeGoogle{account: domain.GoogleAccount{Subject: "1001", Email: "teacher@example.edu", HostedDomain: "example.edu", Name: "Cô Mai"}}
	mail := &testMailbox{}
	service, err := application.New(store, token.New(key), mail, key, provider)
	if err != nil {
		t.Fatal(err)
	}
	const origin = "https://olympic.example.test"
	r := httpserver.New(slog.New(slog.DiscardHandler), db.Ping)
	httpadapter.Handler{Service: service, Origin: origin, Secure: true, GoogleAuthorization: provider}.Mount(r)
	call := func(want int, method, path, body, access string, cookies ...*http.Cookie) *httptest.ResponseRecorder {
		t.Helper()
		req := httptest.NewRequest(method, "/api/v1/"+path, strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Origin", origin)
		req.Header.Set("X-CSRF-Protection", "1")
		if access != "" {
			req.Header.Set("Authorization", "Bearer "+access)
		}
		for _, cookie := range cookies {
			req.AddCookie(cookie)
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != want {
			t.Fatalf("%s returned %d, want %d", method, w.Code, want)
		}
		return w
	}
	cookie := func(w *httptest.ResponseRecorder, name string) *http.Cookie {
		t.Helper()
		for _, c := range w.Result().Cookies() {
			if c.Name == name && c.MaxAge >= 0 {
				return c
			}
		}
		t.Fatalf("missing %s cookie", name)
		return nil
	}
	start := func(path, body, access string) *http.Cookie {
		t.Helper()
		return cookie(call(200, "POST", path, body, access), "__Host-google_authorization")
	}
	callback := func(binding *http.Cookie, result string, query url.Values) *httptest.ResponseRecorder {
		t.Helper()
		query.Set("state", provider.state)
		w := call(303, "GET", "auth/google/callback?"+query.Encode(), "", "", binding)
		if w.Header().Get("Location") != result {
			t.Fatal("unexpected callback result")
		}
		return w
	}
	code := func() url.Values { return url.Values{"code": {"test-code"}} }
	type session struct {
		AccessToken string
		User        struct{ ID, Role, School string }
	}
	login := func(expected string) session {
		t.Helper()
		binding := start("auth/google/authorize", `{"mode":"login"}`, "")
		w := callback(binding, expected, code())
		if expected != "/login" {
			return session{}
		}
		refresh := cookie(w, "__Host-refresh_token")
		var out session
		w = call(200, "POST", "auth/refresh", "{}", "", refresh)
		if json.Unmarshal(w.Body.Bytes(), &out) != nil || out.AccessToken == "" {
			t.Fatal("missing session")
		}
		return out
	}

	providers := call(200, "GET", "auth/providers", "", "")
	if strings.TrimSpace(providers.Body.String()) != `{"googleRedirect":true}` {
		t.Fatal("unexpected public provider capability")
	}
	call(404, "POST", "auth/google/challenge", "{}", "")
	call(404, "POST", "auth/google", "{}", "")
	call(405, "POST", "account/google", "{}", "")
	call(422, "POST", "auth/google/authorize", `{"mode":"link"}`, "")
	call(401, "POST", "account/google/authorize", "{}", "")

	first := login("/login")
	if first.User.Role != "student" || first.User.School != "" {
		t.Fatal("unverified permissions")
	}
	if _, err := db.Exec(ctx, `UPDATE identity_users SET role='lecturer',school='HUMG' WHERE id=$1`, first.User.ID); err != nil {
		t.Fatal(err)
	}
	again := login("/login")
	if first.User.ID != again.User.ID || again.User.Role != "lecturer" || again.User.School != "HUMG" {
		t.Fatal("login changed account or permissions")
	}
	provider.account.Subject = "1002"
	login("/login?googleResult=google_link_required")
	provider.account.Email, provider.account.HostedDomain = "another@example.org", ""
	login("/login?googleResult=google_verify_email")

	const password = "local-password-123"
	if err := service.Forgot(ctx, "teacher@example.edu", "local"); err != nil {
		t.Fatal(err)
	}
	if err := service.Reset(ctx, "teacher@example.edu", mail.last, password, "local"); err != nil {
		t.Fatal(err)
	}
	current, err := service.Login(ctx, "teacher@example.edu", password, "local")
	if err != nil {
		t.Fatal(err)
	}
	provider.account.Subject, provider.account.Email, provider.account.HostedDomain = "1001", "teacher@example.edu", "example.edu"
	other := login("/login")
	call(422, "DELETE", "account/google", `{"password":"wrongpassword"}`, current.Access)
	call(204, "DELETE", "account/google", `{"password":"local-password-123"}`, current.Access)
	if _, err := service.Me(ctx, other.AccessToken); !errors.Is(err, domain.ErrSession) {
		t.Fatal("old Google session still active")
	}
	login("/login?googleResult=google_link_required")

	link := func() *http.Cookie {
		t.Helper()
		binding := start("account/google/authorize", "{}", current.Access)
		exchanges := provider.exchanges
		w := callback(binding, "/account?googleResult=google_link_pending", code())
		if provider.exchanges != exchanges || len(w.Result().Cookies()) != 2 {
			t.Fatal("link callback exchanged before same-origin session verification")
		}
		next := cookie(w, "__Host-google_link")
		if !next.Secure || !next.HttpOnly || next.SameSite != http.SameSiteStrictMode {
			t.Fatal("weak continuation binding")
		}
		return next
	}
	cancellation := start("account/google/authorize", "{}", current.Access)
	callback(cancellation, "/account?googleResult=google_cancelled", url.Values{"error": {"access_denied"}})
	next := link()
	call(401, "POST", "account/google/complete", "{}", "", next)
	secondSession, err := service.Login(ctx, "teacher@example.edu", password, "local")
	if err != nil {
		t.Fatal(err)
	}
	call(422, "POST", "account/google/complete", "{}", secondSession.Access, next)
	provider.account.Email = "another@example.org"
	call(403, "POST", "account/google/complete", "{}", current.Access, next)
	provider.account.Email = "teacher@example.edu"
	next = link()
	completed := call(204, "POST", "account/google/complete", "{}", current.Access, next)
	if cookies := completed.Result().Cookies(); len(cookies) != 1 || cookies[0].Name != "__Host-google_link" || cookies[0].MaxAge >= 0 {
		t.Fatal("link completion created a session or did not clear continuation")
	}
	call(422, "POST", "account/google/complete", "{}", current.Access, next)
	if !strings.Contains(call(200, "GET", "account/google", "", current.Access).Body.String(), `"linked":true`) {
		t.Fatal("did not link")
	}
	if login("/login").User.ID != first.User.ID {
		t.Fatal("link changed the account")
	}
}
