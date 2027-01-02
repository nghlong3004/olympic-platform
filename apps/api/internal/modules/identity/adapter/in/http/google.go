package httpadapter

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

func (h Handler) providers(c *gin.Context) {
	c.JSON(http.StatusOK, contract.LoginProviders{GoogleRedirect: h.GoogleAuthorization != nil})
}

func (h Handler) googleLinked(c *gin.Context) {
	linked, err := h.Service.GoogleLinked(c.Request.Context(), bearer(c))
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, contract.GoogleLink{Linked: linked})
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
