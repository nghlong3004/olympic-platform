package httpadapter

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"strings"

	"github.com/gin-gonic/gin"
	"golang.org/x/oauth2"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

const GoogleCallbackPath = "/api/v1/auth/google/callback"

type GoogleAuthorization interface {
	URL(state, nonce, verifier string) string
	Exchange(ctx context.Context, code, verifier string) (string, error)
}

type googleTransaction struct {
	State, Nonce, Verifier string
	Mode, ReturnTo         string
	Teach                  bool
}

func (h Handler) authorizationCookie() *http.Cookie {
	cookie := &http.Cookie{Name: "google_authorization", Path: GoogleCallbackPath, SameSite: http.SameSiteLaxMode, HttpOnly: true, Secure: h.Secure, MaxAge: 600}
	if h.Secure {
		cookie.Name = "__Host-google_authorization"
		cookie.Path = "/"
	}
	return cookie
}

func (h Handler) authorizeGoogle(c *gin.Context) {
	if h.GoogleAuthorization == nil {
		fail(c, domain.ErrGoogleUnavailable)
		return
	}
	var input contract.GoogleAuthorizationInput
	if !decode(c, &input) {
		return
	}
	mode := string(input.Mode)
	if mode != "login" && mode != "register" {
		fail(c, domain.ErrInput)
		return
	}
	transaction := googleTransaction{
		State: rand.Text(), Nonce: rand.Text(), Verifier: oauth2.GenerateVerifier(), Mode: mode,
		Teach: mode == "register" && input.Teach != nil && *input.Teach,
	}
	if input.ReturnTo != nil {
		transaction.ReturnTo = googleReturnTo(*input.ReturnTo)
	}
	payload, err := json.Marshal(transaction)
	if err != nil {
		fail(c, err)
		return
	}
	cookie := h.authorizationCookie()
	cookie.Value = base64.RawURLEncoding.EncodeToString(payload)
	if err := h.Service.IssueGoogleAuthorization(c.Request.Context(), cookie.Value, c.ClientIP()); err != nil {
		fail(c, err)
		return
	}
	http.SetCookie(c.Writer, cookie)
	c.JSON(http.StatusOK, contract.GoogleAuthorization{
		AuthorizationUrl: h.GoogleAuthorization.URL(transaction.State, transaction.Nonce, transaction.Verifier),
	})
}

func googleReturnTo(raw string) string {
	// The browser also checks the destination against the application's route table.
	if len(raw) > 512 || !strings.HasPrefix(raw, "/") || strings.HasPrefix(raw, "//") || strings.ContainsAny(raw, "\\#") {
		return ""
	}
	target, err := url.ParseRequestURI(raw)
	if err != nil || target.IsAbs() || target.Host != "" ||
		strings.HasPrefix(target.Path, "//") || strings.ContainsAny(target.Path, "\\\r\n\t") {
		return ""
	}
	return raw
}

func redirectGoogle(c *gin.Context, transaction googleTransaction, result string) {
	target := url.URL{Path: "/login"}
	if transaction.Mode == "register" {
		target.Path = "/register"
	}
	query := target.Query()
	if safe := googleReturnTo(transaction.ReturnTo); safe != "" {
		query.Set("returnTo", safe)
	}
	if transaction.Teach && target.Path == "/register" {
		query.Set("intent", "teach")
	}
	if result != "" {
		query.Set("googleResult", result)
	}
	target.RawQuery = query.Encode()
	// The redirect is empty so no credential or provider error can be rendered here.
	c.Header("Location", target.String())
	c.Status(http.StatusSeeOther)
}

func (h Handler) completeGoogleAuthorization(c *gin.Context) {
	c.Header("Referrer-Policy", "no-referrer")
	c.Header("X-Content-Type-Options", "nosniff")
	if h.GoogleAuthorization == nil {
		redirectGoogle(c, googleTransaction{}, "google_disabled")
		return
	}
	cookie := h.authorizationCookie()
	raw, _ := c.Cookie(cookie.Name)
	var transaction googleTransaction
	payload, err := base64.RawURLEncoding.DecodeString(raw)
	state := c.Request.URL.Query()["state"]
	if err != nil || len(raw) > 2048 || json.Unmarshal(payload, &transaction) != nil ||
		len(state) != 1 || len(transaction.State) < 26 ||
		subtle.ConstantTimeCompare([]byte(state[0]), []byte(transaction.State)) != 1 {
		redirectGoogle(c, googleTransaction{}, "google_credential")
		return
	}
	ctx := c.Request.Context()
	if err = h.Service.ConsumeGoogleAuthorization(ctx, raw, c.ClientIP()); err != nil {
		redirectGoogle(c, googleTransaction{}, googleAuthorizationError(err))
		return
	}
	cookie.MaxAge = -1
	http.SetCookie(c.Writer, cookie)

	query := c.Request.URL.Query()
	code, providerError := query["code"], query["error"]
	if len(code) != 1 || code[0] == "" || len(code[0]) > 2048 || len(providerError) != 0 {
		result := "google_credential"
		if len(code) == 0 && len(providerError) == 1 && providerError[0] == "access_denied" {
			result = "google_cancelled"
		}
		redirectGoogle(c, transaction, result)
		return
	}
	rawToken, err := h.GoogleAuthorization.Exchange(ctx, code[0], transaction.Verifier)
	if err != nil {
		redirectGoogle(c, transaction, googleAuthorizationError(err))
		return
	}
	session, err := h.Service.GoogleAuthorizationLogin(ctx, rawToken, transaction.Nonce)
	if err != nil {
		redirectGoogle(c, transaction, googleAuthorizationError(err))
		return
	}
	if !h.setRefreshCookie(c, session) {
		redirectGoogle(c, transaction, "google_credential")
		return
	}
	redirectGoogle(c, transaction, "")
}

func googleAuthorizationError(err error) string {
	switch {
	case errors.Is(err, domain.ErrGoogleUnavailable):
		return "google_disabled"
	case errors.Is(err, domain.ErrGoogleCredential):
		return "google_credential"
	case errors.Is(err, domain.ErrGoogleLinkRequired):
		return "google_link_required"
	case errors.Is(err, domain.ErrGoogleLocalEmail):
		return "google_verify_email"
	case errors.Is(err, domain.ErrLimited):
		return "rate_limited"
	default:
		return "google_unavailable"
	}
}
