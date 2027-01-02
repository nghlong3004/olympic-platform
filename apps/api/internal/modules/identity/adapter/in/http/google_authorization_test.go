package httpadapter

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	inport "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/port/in"
)

type authorizationIdentity struct {
	inport.Identity
	issued map[string]bool
	logins int
}

func (*authorizationIdentity) GoogleClientID() string { return "fixture-public-id" }
func (s *authorizationIdentity) IssueGoogleAuthorization(_ context.Context, raw, _ string) error {
	s.issued[raw] = true
	return nil
}
func (s *authorizationIdentity) ConsumeGoogleAuthorization(_ context.Context, raw, _ string) error {
	if !s.issued[raw] {
		return domain.ErrGoogleCredential
	}
	delete(s.issued, raw)
	return nil
}
func (s *authorizationIdentity) GoogleAuthorizationLogin(_ context.Context, token, nonce string) (inport.Login, error) {
	s.logins++
	if token != "fixture-id-token" || len(nonce) < 26 {
		return inport.Login{}, domain.ErrGoogleCredential
	}
	return inport.Login{Access: "fixture-access", Refresh: "fixture-refresh", ExpiresAt: time.Now().Add(time.Hour)}, nil
}

type authorizationProvider struct {
	state, verifier string
	exchanges       int
}

func (p *authorizationProvider) URL(state, _, verifier string) string {
	p.state, p.verifier = state, verifier
	return "https://accounts.google.com/o/oauth2/v2/auth"
}
func (p *authorizationProvider) Exchange(_ context.Context, code, verifier string) (string, error) {
	p.exchanges++
	if code != "fixture-code" || verifier != p.verifier {
		return "", domain.ErrGoogleCredential
	}
	return "fixture-id-token", nil
}

func TestGoogleAuthorizationBrowserBinding(t *testing.T) {
	for _, test := range []struct {
		name, code, providerError, result, returnTo string
		exchanges                                   int
	}{
		{name: "success", code: "fixture-code", exchanges: 1, returnTo: "/practice"},
		{name: "cancel", providerError: "access_denied", result: "google_cancelled"},
		{name: "exchange failure", code: "invalid-code", result: "google_credential", exchanges: 1},
		{name: "unsafe destination", code: "fixture-code", returnTo: "/%2fexample.invalid", exchanges: 1},
	} {
		t.Run(test.name, func(t *testing.T) {
			db := &authorizationIdentity{issued: map[string]bool{}}
			provider := &authorizationProvider{}
			server := gin.New()
			handler := Handler{Service: db, Origin: "https://platform.test", Secure: true, GoogleAuthorization: provider}
			handler.Mount(server)
			start := func(origin string) *httptest.ResponseRecorder {
				body, err := json.Marshal(map[string]any{"mode": "register", "teach": true, "returnTo": test.returnTo})
				if err != nil {
					t.Fatal(err)
				}
				req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/google/authorize", strings.NewReader(string(body)))
				req.Header.Set("Content-Type", "application/json")
				req.Header.Set("Origin", origin)
				req.Header.Set("X-CSRF-Protection", "1")
				w := httptest.NewRecorder()
				server.ServeHTTP(w, req)
				return w
			}
			if w := start("https://other.test"); w.Code != 403 {
				t.Fatal("accepted cross-origin start")
			}
			w := start(handler.Origin)
			if w.Code != 200 {
				t.Fatalf("start returned %d", w.Code)
			}
			cookies := w.Result().Cookies()
			if len(cookies) != 1 || cookies[0].Name != "__Host-google_authorization" || !cookies[0].HttpOnly ||
				!cookies[0].Secure || cookies[0].SameSite != http.SameSiteLaxMode || cookies[0].Path != "/" {
				t.Fatal("wrong transaction cookie attributes")
			}
			callback := func(state string, cookie *http.Cookie) *httptest.ResponseRecorder {
				query := url.Values{"state": {state}}
				if test.code != "" {
					query.Set("code", test.code)
				}
				if test.providerError != "" {
					query.Set("error", test.providerError)
				}
				req := httptest.NewRequest(http.MethodGet, GoogleCallbackPath+"?"+query.Encode(), nil)
				if cookie != nil {
					req.AddCookie(cookie)
				}
				w := httptest.NewRecorder()
				server.ServeHTTP(w, req)
				return w
			}
			for _, w := range []*httptest.ResponseRecorder{callback("invalid", cookies[0]), callback(provider.state, nil)} {
				if w.Code != 303 || w.Header().Get("Location") != "/login?googleResult=google_credential" || len(w.Result().Cookies()) != 0 {
					t.Fatal("invalid transaction affected the browser")
				}
			}
			if provider.exchanges != 0 {
				t.Fatal("exchanged an invalid transaction")
			}
			w = callback(provider.state, cookies[0])
			target, err := url.Parse(w.Header().Get("Location"))
			if err != nil || w.Code != 303 || w.Body.Len() != 0 || target.Host != "" || target.Path != "/register" ||
				target.Query().Get("intent") != "teach" || target.Query().Get("googleResult") != test.result ||
				target.Query().Get("returnTo") != googleReturnTo(test.returnTo) || w.Header().Get("Referrer-Policy") != "no-referrer" {
				t.Fatal("callback status, headers, body or destination mismatch")
			}
			if test.name == "unsafe destination" && target.Query().Has("returnTo") {
				t.Fatal("unsafe destination")
			}
			refresh := false
			for _, cookie := range w.Result().Cookies() {
				if cookie.Name == "__Host-refresh_token" {
					refresh = true
					if cookie.SameSite != http.SameSiteStrictMode || !cookie.Secure || !cookie.HttpOnly {
						t.Fatal("refresh cookie weakened")
					}
				}
			}
			if refresh != (test.result == "") || db.logins != map[bool]int{true: 1}[test.result == ""] {
				t.Fatal("unexpected login result")
			}
			w = callback(provider.state, cookies[0])
			if w.Header().Get("Location") != "/login?googleResult=google_credential" || provider.exchanges != test.exchanges {
				t.Fatal("transaction replay reached provider")
			}
		})
	}
}
