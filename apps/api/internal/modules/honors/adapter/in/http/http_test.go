package httpadapter

import (
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
)

func TestAuthorizationBeforeStorage(t *testing.T) {
	for _, tc := range []struct {
		user, role, method, path, body string
		status                         int
	}{
		{"", "", "GET", "/claims/id/evidence", "", 401},
		{"", "", "GET", "/points", "", 401},
		{"", "", "GET", "/rankings/individual?page=0", "", 400},
		{"", "", "GET", "/rankings/individual?size=21", "", 400},
		{"", "", "GET", "/rankings/individual?metric=XP&subject=ALG", "", 400},
		{"", "", "GET", "/rankings/individual?metric=bad", "", 400},
		{"student", "student", "GET", "/manage/claims", "", 403},
		{"student", "student", "POST", "/claims/id/review", `{"decision":"verified","revision":"1","memberIds":["student"]}`, 403},
		{"rep", "school_representative", "POST", "/claims/id/review", `{"decision":"revoked","revision":"1","reason":"wrong"}`, 403},
		{"student", "student", "POST", "/honors/id/tag", `{}`, 400},
		{"student", "student", "POST", "/collection", `{}`, 400},
	} {
		t.Run(tc.path, func(t *testing.T) {
			r := gin.New()
			r.Use(func(c *gin.Context) { c.Set("userID", tc.user); c.Set("role", tc.role) })
			Mount(r.Group(""), application.Service{})
			req := httptest.NewRequest(tc.method, tc.path, strings.NewReader(tc.body))
			req.Header.Set("Content-Type", "application/json")
			out := httptest.NewRecorder()
			r.ServeHTTP(out, req)
			if out.Code != tc.status || out.Header().Get("Cache-Control") != "private, no-store" || out.Header().Get("Content-Type") != "application/problem+json" {
				t.Fatal(out.Code, out.Header())
			}
		})
	}
}
