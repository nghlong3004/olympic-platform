package main

import (
	"context"
	"encoding/json"
	"errors"
	"github.com/google/uuid"
	"log/slog"
	"net/http"
	"net/http/httptest"
	httpadapter "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/in/http"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/token"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
	"strings"
	"testing"
)

type fakeGoogle struct{ account domain.GoogleAccount }

func (g *fakeGoogle) ClientID() string { return "123-local.apps.googleusercontent.com" }
func (g *fakeGoogle) Verify(_ context.Context, raw string) (domain.GoogleAccount, error) {
	if raw != "test-credential" {
		return domain.GoogleAccount{}, domain.ErrGoogleCredential
	}
	return g.account, nil
}

func TestGoogleSignIn(t *testing.T) {
	ctx := t.Context()
	db := testDB(t)
	store := postgres.Store{DB: db}
	key := []byte(uuid.NewString())
	provider := &fakeGoogle{domain.GoogleAccount{Subject: "1001", Email: "teacher@example.edu", HostedDomain: "example.edu", Name: "Cô Mai"}}
	mail := &testMailbox{}
	service, err := application.New(store, token.New(key), mail, key, provider)
	if err != nil {
		t.Fatal(err)
	}
	origin := "https://olympic.example.test"
	r := httpserver.New(slog.New(slog.DiscardHandler), db.Ping)
	httpadapter.Handler{Service: service, Origin: origin, Secure: true}.Mount(r)
	var binding *http.Cookie
	call := func(want int, method, path, body, access string) *httptest.ResponseRecorder {
		t.Helper()
		req := httptest.NewRequest(method, "/api/v1/"+path, strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Origin", origin)
		req.Header.Set("X-CSRF-Protection", "1")
		if access != "" {
			req.Header.Set("Authorization", "Bearer "+access)
		}
		if binding != nil {
			req.AddCookie(binding)
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != want {
			t.Fatalf("%s %s got %d, want %d", method, path, w.Code, want)
		}
		return w
	}
	challenge := func() {
		t.Helper()
		resp := call(200, "POST", "auth/google/challenge", "{}", "")
		var challenge struct{ Nonce string }
		if err := json.Unmarshal(resp.Body.Bytes(), &challenge); err != nil || challenge.Nonce == "" {
			t.Fatal("no nonce")
		}
		if len(resp.Result().Cookies()) != 1 {
			t.Fatal("missing cookie")
		}
		binding = resp.Result().Cookies()[0]
		if !binding.HttpOnly || !binding.Secure || binding.SameSite != http.SameSiteStrictMode || binding.Path != "/" || !strings.HasPrefix(binding.Name, "__Host-") {
			t.Fatal("weak binding cookie")
		}
		provider.account.Nonce = challenge.Nonce
	}
	const credential = `{"credential":"test-credential"}`
	if !strings.Contains(call(200, "GET", "auth/providers", "", "").Body.String(), provider.ClientID()) {
		t.Fatal("missing web client id")
	}
	challenge()
	call(422, "POST", "auth/google", `{"credential":"bad"}`, "")
	call(422, "POST", "auth/google", `{"credential":"test-credential","role":"admin"}`, "")
	original := binding.Value
	binding.Value = "another-browser-cookie-testing"
	call(422, "POST", "auth/google", credential, "")
	binding.Value = original
	if _, err = db.Exec(ctx, `UPDATE identity_google_challenges SET expires_at=now()-interval '1 second'`); err != nil {
		t.Fatal(err)
	}
	call(422, "POST", "auth/google", credential, "")
	challenge()
	type session struct {
		AccessToken string
		User        struct{ ID, Role, School string }
	}
	login := func() session {
		t.Helper()
		w := call(200, "POST", "auth/google", credential, "")
		var out session
		if json.Unmarshal(w.Body.Bytes(), &out) != nil || out.AccessToken == "" || len(w.Result().Cookies()) != 1 || strings.Contains(w.Body.String(), credential) {
			t.Fatal("missing or unsafe session")
		}
		return out
	}
	first := login()
	if first.User.Role != "student" || first.User.School != "" {
		t.Fatal("unverified permissions")
	}
	call(422, "POST", "auth/google", credential, "")
	if _, err := db.Exec(ctx, `UPDATE identity_users SET role='lecturer',school='HUMG' WHERE id=$1`, first.User.ID); err != nil {
		t.Fatal(err)
	}
	challenge()
	again := login()
	if first.User.ID != again.User.ID || again.User.Role != "lecturer" || again.User.School != "HUMG" {
		t.Fatal("login changed account or permissions")
	}
	call(401, "GET", "account/google", "", "")
	provider.account.Subject = "1002"
	challenge()
	call(409, "POST", "auth/google", credential, "")
	provider.account.Email = "another@example.org"
	provider.account.HostedDomain = ""
	challenge()
	call(422, "POST", "auth/google", credential, "")
	challenge()
	call(403, "POST", "account/google", credential, again.AccessToken)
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
	provider.account.Subject = "1001"
	provider.account.Email = "teacher@example.edu"
	provider.account.HostedDomain = "example.edu"
	challenge()
	other := login()
	call(422, "DELETE", "account/google", `{"password":"wrongpassword"}`, current.Access)
	call(204, "DELETE", "account/google", `{"password":"local-password-123"}`, current.Access)
	if _, err := service.Me(ctx, other.AccessToken); !errors.Is(err, domain.ErrSession) {
		t.Fatal("old Google session still active")
	}
	if !strings.Contains(call(200, "GET", "account/google", "", current.Access).Body.String(), `"linked":false`) {
		t.Fatal("did not unlink")
	}
	challenge()
	call(409, "POST", "auth/google", credential, "")
	challenge()
	call(204, "POST", "account/google", credential, current.Access)
	challenge()
	if login().User.ID != first.User.ID {
		t.Fatal("link created another account")
	}
	provider.account.Email = "second@gmail.com"
	provider.account.HostedDomain = ""
	provider.account.Subject = "2000"
	challenge()
	second := login()
	if second.User.ID == first.User.ID || second.User.Role != "student" {
		t.Fatal("duplicate name resolved to existing user")
	}
	// Two valid submissions of a single callback cannot each mint a session.
	challenge()
	statuses := make(chan error, 2)
	for range 2 {
		go func() {
			_, err := service.GoogleLogin(ctx, "test-credential", binding.Value, "google-test")
			statuses <- err
		}()
	}
	a, b := <-statuses, <-statuses
	if !(a == nil && errors.Is(b, domain.ErrGoogleCredential) || b == nil && errors.Is(a, domain.ErrGoogleCredential)) {
		t.Fatalf("concurrent Google login errors %v and %v", a, b)
	}
	if err := store.Prune(ctx); err != nil {
		t.Fatal(err)
	}
}
