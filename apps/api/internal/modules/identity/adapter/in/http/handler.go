package httpadapter

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	inport "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/port/in"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

type Handler struct {
	Service             inport.Identity
	Origin              string
	Secure              bool
	GoogleAuthorization GoogleAuthorization
}

type userDTO struct {
	ID          string `json:"id"`
	Email       string `json:"email"`
	DisplayName string `json:"displayName"`
	Role        string `json:"role"`
	School      string `json:"school,omitempty"`
}

func user(u domain.User) userDTO { return userDTO{u.ID, u.Email, u.DisplayName, u.Role, u.School} }

func (h Handler) boundary(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	if c.Request.Method != http.MethodGet {
		if c.GetHeader("Origin") != h.Origin || c.GetHeader("X-CSRF-Protection") != "1" {
			fail(c, domain.ErrForbidden)
			return
		}
		if c.ContentType() != "application/json" {
			fail(c, domain.ErrInput)
			return
		}
		limit := int64(1 << 20)
		if c.FullPath() == "/api/v1/claims" {
			limit = 7 << 20
		}
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, limit)
	}
	c.Next()
}

func (h Handler) Mount(r *gin.Engine) {
	v1 := r.Group("/api/v1", h.boundary)
	a := v1.Group("/auth")
	a.GET("/providers", h.providers)
	a.POST("/google/challenge", h.googleChallenge)
	a.POST("/google/authorize", h.authorizeGoogle)
	a.GET("/google/callback", h.completeGoogleAuthorization)
	a.POST("/google", h.googleLogin)
	v1.GET("/account/google", h.googleLinked)
	v1.POST("/account/google", h.linkGoogle)
	v1.DELETE("/account/google", h.unlinkGoogle)
	a.POST("/register", h.register)
	a.POST("/verify-email", h.verify)
	a.POST("/login", h.login)
	a.POST("/forgot-password", h.forgot)
	a.POST("/reset-password", h.reset)
	a.POST("/refresh", h.refresh)
	a.POST("/logout", h.logout)
	a.GET("/me", h.me)
	v1.GET("/lecturer-requests", h.lecturerRequests)
	v1.POST("/lecturer-requests", h.applyForTeaching)
	v1.POST("/lecturer-requests/:id/review", h.reviewLecturer)
	v1.GET("/admin/overview", h.overview)
	v1.GET("/admin/users", h.listUsers)
	v1.PATCH("/admin/users/:id/role", h.assignRole)
}

func (h Handler) assignRole(c *gin.Context) {
	var req contract.AssignRoleJSONRequestBody
	if !decode(c, &req) {
		return
	}
	u, err := h.Service.AssignRole(c.Request.Context(), bearer(c), c.Param("id"), string(req.Role), req.School, req.Reason)
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, user(u))
}

func decode(c *gin.Context, dst any) bool {
	dec := json.NewDecoder(http.MaxBytesReader(c.Writer, c.Request.Body, 8<<10))
	dec.DisallowUnknownFields()
	if dec.Decode(dst) != nil || dec.Decode(new(any)) != io.EOF {
		fail(c, domain.ErrInput)
		return false
	}
	return true
}

func fail(c *gin.Context, err error) {
	switch {
	case errors.Is(err, domain.ErrGoogleUnavailable):
		httpserver.Problem(c, 503, "google_disabled")
	case errors.Is(err, domain.ErrGoogleCredential):
		httpserver.Problem(c, 422, "google_credential")
	case errors.Is(err, domain.ErrGoogleLinkRequired):
		httpserver.Problem(c, 409, "google_link_required")
	case errors.Is(err, domain.ErrGoogleConflict):
		httpserver.Problem(c, 409, "google_link_conflict")
	case errors.Is(err, domain.ErrGoogleLocalEmail):
		httpserver.Problem(c, 422, "google_verify_email")
	case errors.Is(err, domain.ErrGooglePassword):
		httpserver.Problem(c, 422, "google_password_required")
	case errors.Is(err, domain.ErrNameTaken):
		httpserver.Problem(c, 409, "name_taken")
	case errors.Is(err, domain.ErrRequestConflict):
		httpserver.Problem(c, 409, "lecturer_request_changed")
	case errors.Is(err, domain.ErrMembership):
		httpserver.Problem(c, 409, "team_membership_role")
	case errors.Is(err, domain.ErrInput):
		httpserver.Problem(c, 422, "invalid_input")
	case errors.Is(err, domain.ErrCredentials):
		httpserver.Problem(c, 401, "invalid_credentials")
	case errors.Is(err, domain.ErrSession):
		httpserver.Problem(c, 401, "unauthenticated")
	case errors.Is(err, domain.ErrOTP):
		httpserver.Problem(c, 422, "invalid_otp")
	case errors.Is(err, domain.ErrForbidden):
		httpserver.Problem(c, 403, "forbidden")
	case errors.Is(err, domain.ErrNotFound):
		httpserver.Problem(c, 404, "not_found")
	case errors.Is(err, domain.ErrLimited):
		httpserver.Problem(c, 429, "rate_limited")
	default:
		httpserver.Problem(c, 500, "internal_error")
	}
}

func (h Handler) register(c *gin.Context) {
	var req struct{ Email, Password, DisplayName string }
	if !decode(c, &req) {
		return
	}
	if err := h.Service.Register(c.Request.Context(), req.Email, req.Password, req.DisplayName, c.ClientIP()); err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusAccepted, gin.H{})
}
func (h Handler) forgot(c *gin.Context) {
	var req struct{ Email string }
	if !decode(c, &req) {
		return
	}
	if err := h.Service.Forgot(c.Request.Context(), req.Email, c.ClientIP()); err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusAccepted, gin.H{})
}
func (h Handler) reset(c *gin.Context) {
	var req struct{ Email, OTP, Password string }
	if !decode(c, &req) {
		return
	}
	if err := h.Service.Reset(c.Request.Context(), req.Email, req.OTP, req.Password, c.ClientIP()); err != nil {
		fail(c, err)
		return
	}
	h.clear(c)
	c.Status(http.StatusNoContent)
}

func (h Handler) cookie() *http.Cookie {
	cookie := &http.Cookie{Name: "refresh_token", Path: "/api/v1/auth", HttpOnly: true, Secure: h.Secure, SameSite: http.SameSiteStrictMode}
	if h.Secure {
		cookie.Name = "__Host-refresh_token"
		cookie.Path = "/"
	}
	return cookie
}
func (h Handler) clear(c *gin.Context) {
	cookie := h.cookie()
	cookie.MaxAge = -1
	cookie.Expires = time.Unix(1, 0)
	http.SetCookie(c.Writer, cookie)
}
func (h Handler) send(c *gin.Context, sess inport.Login, err error) {
	if err != nil {
		fail(c, err)
		return
	}
	if !h.setRefreshCookie(c, sess) {
		fail(c, domain.ErrSession)
		return
	}
	c.JSON(http.StatusOK, gin.H{"user": user(sess.User), "accessToken": sess.Access, "expiresIn": int(domain.AccessTTL.Seconds()), "tokenType": "Bearer"})
}

func (h Handler) setRefreshCookie(c *gin.Context, sess inport.Login) bool {
	cookie := h.cookie()
	cookie.Value = sess.Refresh
	cookie.Expires = sess.ExpiresAt
	cookie.MaxAge = int(sess.ExpiresAt.Unix() - time.Now().Unix())
	if cookie.MaxAge <= 0 {
		return false
	}
	http.SetCookie(c.Writer, cookie)
	return true
}
func (h Handler) verify(c *gin.Context) {
	var req struct{ Email, OTP, Password string }
	if !decode(c, &req) {
		return
	}
	sess, err := h.Service.Verify(c.Request.Context(), req.Email, req.OTP, req.Password)
	h.send(c, sess, err)
}
func (h Handler) login(c *gin.Context) {
	var req struct{ Email, Password string }
	if !decode(c, &req) {
		return
	}
	sess, err := h.Service.Login(c.Request.Context(), req.Email, req.Password, c.ClientIP())
	h.send(c, sess, err)
}
func (h Handler) refresh(c *gin.Context) {
	if !decode(c, &struct{}{}) {
		return
	}
	raw, _ := c.Cookie(h.cookie().Name)
	sess, err := h.Service.Refresh(c.Request.Context(), raw)
	if errors.Is(err, domain.ErrSession) && raw != "" {
		h.clear(c)
	}
	h.send(c, sess, err)
}
func (h Handler) logout(c *gin.Context) {
	if !decode(c, &struct{}{}) {
		return
	}
	raw, _ := c.Cookie(h.cookie().Name)
	if err := h.Service.Logout(c.Request.Context(), raw); err != nil {
		fail(c, err)
		return
	}
	h.clear(c)
	c.Status(http.StatusNoContent)
}
func bearer(c *gin.Context) string {
	scheme, value, ok := strings.Cut(c.GetHeader("Authorization"), " ")
	if !ok || !strings.EqualFold(scheme, "Bearer") {
		return ""
	}
	return value
}
func (h Handler) me(c *gin.Context) {
	u, err := h.Service.Me(c.Request.Context(), bearer(c))
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, user(u))
}
func (h Handler) listUsers(c *gin.Context) {
	users, err := h.Service.ListUsers(c.Request.Context(), bearer(c), c.Query("q"), c.Query("role"))
	if err != nil {
		fail(c, err)
		return
	}
	out := make([]userDTO, 0, len(users))
	for _, u := range users {
		out = append(out, user(u))
	}
	c.JSON(http.StatusOK, gin.H{"users": out})
}

// Features resolves identity from a live session, including on personalized public reads.
// Unknown endpoints are private by default.
func (h Handler) Features(r *gin.Engine) *gin.RouterGroup {
	return r.Group("/api/v1", h.boundary, func(c *gin.Context) {
		read := c.Request.Method == http.MethodGet
		if read && c.GetHeader("Authorization") == "" && contract.PublicRead[c.FullPath()] {
			c.Next()
			return
		}
		if bearer(c) == "" {
			fail(c, domain.ErrSession)
			return
		}
		u, err := h.Service.Me(c.Request.Context(), bearer(c))
		if err != nil {
			fail(c, err)
			return
		}
		c.Set("userID", u.ID)
		c.Set("role", u.Role)
		c.Next()
	})
}

func (h Handler) lecturerRequests(c *gin.Context) {
	list, err := h.Service.LecturerRequests(c.Request.Context(), bearer(c))
	if err != nil {
		fail(c, err)
		return
	}
	out := make([]contract.LecturerRequest, 0, len(list))
	for _, r := range list {
		out = append(out, contract.LecturerRequest{Id: r.ID, UserId: r.UserID, Name: r.Name, Email: r.Email, School: r.School, Message: r.Message, Status: r.Status, Reason: r.Reason, SubmittedAt: r.SubmittedAt})
	}
	c.JSON(http.StatusOK, out)
}
func (h Handler) applyForTeaching(c *gin.Context) {
	var form contract.LecturerApplication
	if !decode(c, &form) {
		return
	}
	if err := h.Service.ApplyForTeaching(c.Request.Context(), bearer(c), form.School, form.Message); err != nil {
		fail(c, err)
		return
	}
	c.Status(http.StatusCreated)
}
func (h Handler) reviewLecturer(c *gin.Context) {
	var form struct {
		Approve *bool  `json:"approve"`
		Reason  string `json:"reason"`
	}
	if !decode(c, &form) {
		return
	}
	if form.Approve == nil {
		fail(c, domain.ErrInput)
		return
	}
	if err := h.Service.ReviewLecturer(c.Request.Context(), bearer(c), c.Param("id"), *form.Approve, form.Reason); err != nil {
		fail(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

func (h Handler) overview(c *gin.Context) {
	data, err := h.Service.AdminOverview(c.Request.Context(), bearer(c))
	if err != nil {
		fail(c, err)
		return
	}
	out := contract.AdminOverview{Schools: data.Schools, Pending: data.Pending, NewAccounts: data.NewAccounts, Changes: make([]contract.AccessChange, 0, len(data.Changes))}
	for _, r := range data.Roles {
		out.Roles = append(out.Roles, struct {
			Count int           `json:"count"`
			Role  contract.Role `json:"role"`
		}{r.Count, contract.Role(r.Role)})
	}
	for _, change := range data.Changes {
		out.Changes = append(out.Changes, contract.AccessChange{Id: change.ID, Actor: change.Actor, Target: change.Target, PreviousRole: contract.Role(change.PreviousRole), Role: contract.Role(change.Role), PreviousSchool: change.PreviousSchool, School: change.School, Reason: change.Reason, ChangedAt: change.ChangedAt})
	}
	c.JSON(http.StatusOK, out)
}
