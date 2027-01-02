package httpadapter

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

func (h Handler) providers(c *gin.Context) {
	var enabled *bool
	if h.GoogleAuthorization != nil {
		enabled = new(true)
	}
	c.JSON(http.StatusOK, contract.LoginProviders{GoogleClientId: h.Service.GoogleClientID(), GoogleRedirect: enabled})
}

func (h Handler) googleCookie() *http.Cookie {
	cookie := &http.Cookie{Name: "google_challenge", Path: "/api/v1", SameSite: http.SameSiteStrictMode, Secure: h.Secure, HttpOnly: true, MaxAge: 600}
	if h.Secure {
		cookie.Name = "__Host-google_challenge"
		cookie.Path = "/"
	}
	return cookie
}
func (h Handler) googleChallenge(c *gin.Context) {
	if !decode(c, &struct{}{}) {
		return
	}
	cookie := h.googleCookie()
	binding, _ := c.Cookie(cookie.Name)
	nonce, value, err := h.Service.GoogleChallenge(c.Request.Context(), binding, c.ClientIP())
	if err != nil {
		fail(c, err)
		return
	}
	cookie.Value = value
	http.SetCookie(c.Writer, cookie)
	c.JSON(http.StatusOK, contract.GoogleChallenge{Nonce: nonce})
}
func (h Handler) googleInput(c *gin.Context) (string, string, bool) {
	var input contract.GoogleCredential
	if !decode(c, &input) {
		return "", "", false
	}
	if input.Credential == nil {
		fail(c, domain.ErrInput)
		return "", "", false
	}
	binding, _ := c.Cookie(h.googleCookie().Name)
	return *input.Credential, binding, true
}
func (h Handler) googleLogin(c *gin.Context) {
	raw, binding, ok := h.googleInput(c)
	if !ok {
		return
	}
	session, err := h.Service.GoogleLogin(c.Request.Context(), raw, binding, c.ClientIP())
	h.send(c, session, err)
}
func (h Handler) googleLinked(c *gin.Context) {
	linked, err := h.Service.GoogleLinked(c.Request.Context(), bearer(c))
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, contract.GoogleLink{Linked: linked})
}
func (h Handler) linkGoogle(c *gin.Context) {
	raw, binding, ok := h.googleInput(c)
	if !ok {
		return
	}
	if err := h.Service.LinkGoogle(c.Request.Context(), bearer(c), raw, binding, c.ClientIP()); err != nil {
		fail(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}
func (h Handler) unlinkGoogle(c *gin.Context) {
	var input contract.UnlinkGoogleBody
	if !decode(c, &input) {
		return
	}
	if err := h.Service.UnlinkGoogle(c.Request.Context(), bearer(c), input.Password, c.ClientIP()); err != nil {
		fail(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}
