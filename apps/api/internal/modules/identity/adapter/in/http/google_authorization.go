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
const googleLinkPath = "/api/v1/account/google/complete"

type GoogleAuthorization interface {
	URL(state, nonce, verifier string) string
	Exchange(ctx context.Context, code, verifier string) (string, error)
}

type googleTransaction struct {
	State, Nonce, Verifier string
	Mode, ReturnTo         string
	Teach                  bool
	SessionID, UserID      string
}

type googleLinkContinuation struct {
	Code, Nonce, Verifier string
	SessionID, UserID     string
}

func (h Handler) authorizationCookie() *http.Cookie {
	return h.googleCookie("google_authorization", GoogleCallbackPath, http.SameSiteLaxMode)
}

func (h Handler) googleCookie(name, path string, sameSite http.SameSite) *http.Cookie {
	cookie := &http.Cookie{Name: name, Path: path, SameSite: sameSite, HttpOnly: true, Secure: h.Secure, MaxAge: 600}
	if h.Secure {
		cookie.Name = "__Host-" + name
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
		Mode:  mode,
		Teach: mode == "register" && input.Teach != nil && *input.Teach,
	}
	if input.ReturnTo != nil {
		transaction.ReturnTo = googleReturnTo(*input.ReturnTo)
	}
	h.beginGoogleAuthorization(c, transaction)
}

func (h Handler) authorizeGoogleLink(c *gin.Context) {
	if h.GoogleAuthorization == nil {
		fail(c, domain.ErrGoogleUnavailable)
		return
	}
	if !decode(c, &struct{}{}) {
		return
	}
	sess, err := h.Service.GoogleLinkSession(c.Request.Context(), bearer(c))
	if err != nil {
		fail(c, err)
		return
	}
	h.beginGoogleAuthorization(c, googleTransaction{Mode: "link", SessionID: sess.ID, UserID: sess.UserID})
}

func (h Handler) beginGoogleAuthorization(c *gin.Context, transaction googleTransaction) {
	transaction.State = rand.Text()
	transaction.Nonce = rand.Text()
	transaction.Verifier = oauth2.GenerateVerifier()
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
	switch transaction.Mode {
	case "register":
		target.Path = "/register"
	case "link":
		target.Path = "/account"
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
	if transaction.Mode == "link" {
		h.continueGoogleLink(c, transaction, code[0])
		return
	}
	if transaction.Mode != "login" && transaction.Mode != "register" {
		redirectGoogle(c, googleTransaction{}, "google_credential")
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

// The existing strict refresh cookie is available again after the browser returns
// to the same-origin account page. That session must complete the link.
func (h Handler) continueGoogleLink(c *gin.Context, tx googleTransaction, code string) {
	payload, err := json.Marshal(googleLinkContinuation{
		Code: code, Nonce: tx.Nonce, Verifier: tx.Verifier, SessionID: tx.SessionID, UserID: tx.UserID,
	})
	if err != nil || base64.RawURLEncoding.EncodedLen(len(payload)) > 3600 {
		redirectGoogle(c, tx, "google_credential")
		return
	}
	cookie := h.googleCookie("google_link", googleLinkPath, http.SameSiteStrictMode)
	cookie.Value = base64.RawURLEncoding.EncodeToString(payload)
	if err := h.Service.IssueGoogleAuthorization(c.Request.Context(), cookie.Value, c.ClientIP()); err != nil {
		redirectGoogle(c, tx, googleAuthorizationError(err))
		return
	}
	http.SetCookie(c.Writer, cookie)
	redirectGoogle(c, tx, "google_link_pending")
}

func (h Handler) completeGoogleLink(c *gin.Context) {
	if h.GoogleAuthorization == nil {
		fail(c, domain.ErrGoogleUnavailable)
		return
	}
	if !decode(c, &struct{}{}) {
		return
	}
	ctx := c.Request.Context()
	sess, err := h.Service.GoogleLinkSession(ctx, bearer(c))
	if err != nil {
		fail(c, err)
		return
	}
	cookie := h.googleCookie("google_link", googleLinkPath, http.SameSiteStrictMode)
	raw, _ := c.Cookie(cookie.Name)
	var link googleLinkContinuation
	payload, err := base64.RawURLEncoding.DecodeString(raw)
	if err != nil || len(raw) > 3600 || json.Unmarshal(payload, &link) != nil ||
		link.SessionID != sess.ID || link.UserID != sess.UserID {
		fail(c, domain.ErrGoogleCredential)
		return
	}
	if err := h.Service.ConsumeGoogleAuthorization(ctx, raw, c.ClientIP()); err != nil {
		fail(c, err)
		return
	}
	cookie.MaxAge = -1
	http.SetCookie(c.Writer, cookie)
	credential, err := h.GoogleAuthorization.Exchange(ctx, link.Code, link.Verifier)
	if err == nil {
		err = h.Service.GoogleAuthorizationLink(ctx, sess, credential, link.Nonce)
	}
	if err != nil {
		fail(c, err)
		return
	}
	c.Status(http.StatusNoContent)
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
