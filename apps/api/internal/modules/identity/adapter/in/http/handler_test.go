package httpadapter

import (
	"bytes"
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	inport "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/port/in"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

const testOrigin = "https://school.test"

type loginStub struct{ inport.Identity }

func (loginStub) Login(context.Context, string, string, string) (inport.Login, error) {
	return inport.Login{User: domain.User{Role: "student"}, Access: "access-secret", Refresh: "refresh-secret", ExpiresAt: time.Now().Add(7 * 24 * time.Hour)}, nil
}

func TestLoginBoundary(t *testing.T) {
	gin.SetMode(gin.TestMode)
	var logs bytes.Buffer
	r := httpserver.New(slog.New(slog.NewJSONHandler(&logs, nil)), nil)
	Handler{Service: loginStub{}, Origin: testOrigin, Secure: true}.Mount(r)
	const valid = `{"email":"me@example.test","password":"password-secret"}`
	for _, tc := range []struct {
		origin, csrf, body string
		status             int
	}{
		{"https://elsewhere.test", "1", valid, 403},
		{testOrigin, "", valid, 403},
		{testOrigin, "1", `{"role":"admin"}`, 422},
		{testOrigin, "1", valid + valid, 422},
		{testOrigin, "1", valid, 200},
	} {
		logs.Reset()
		req := httptest.NewRequest("POST", "/api/v1/auth/login?otp=secret", strings.NewReader(tc.body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Origin", tc.origin)
		req.Header.Set("X-CSRF-Protection", tc.csrf)
		req.Header.Set("Authorization", "Bearer secret")
		req.AddCookie(&http.Cookie{Name: "refresh_token", Value: "secret"})
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != tc.status || w.Header().Get("Cache-Control") != "no-store" {
			t.Fatalf("response %d: %s", w.Code, w.Body)
		}
		if !json.Valid(logs.Bytes()) || strings.Contains(logs.String(), "secret") || strings.Contains(logs.String(), "me@example") {
			t.Fatal("expected exactly one sanitized log event")
		}
		if tc.status != 200 {
			continue
		}
		cookies := w.Result().Cookies()
		if len(cookies) != 1 {
			t.Fatal("missing refresh cookie")
		}
		c := cookies[0]
		if !c.HttpOnly || !c.Secure || c.SameSite != http.SameSiteStrictMode || c.MaxAge < 604799 || c.MaxAge > 604800 || c.Value != "refresh-secret" || c.Path != "/" || c.Domain != "" || c.Name != "__Host-refresh_token" {
			t.Fatal("unexpected refresh cookie properties")
		}
		if strings.Contains(w.Body.String(), "refresh-secret") || !strings.Contains(w.Body.String(), `"expiresIn":300`) {
			t.Fatal("unexpected response tokens")
		}
	}
}
