package main

import (
	"log/slog"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	httpadapter "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/in/http"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

func TestContractRoutes(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := httpserver.New(slog.New(slog.DiscardHandler), nil)
	mount(r, nil, httpadapter.Handler{Origin: "http://localhost:5173"}, nil)
	spec := gin.New()
	contract.RegisterHandlers(spec, nil)
	expected := map[string]bool{}
	for _, route := range spec.Routes() {
		expected[route.Method+" "+route.Path] = true
	}
	for _, route := range r.Routes() {
		key := route.Method + " " + route.Path
		if !expected[key] {
			t.Errorf("undocumented endpoint %s", key)
		}
		delete(expected, key)
	}
	for key := range expected {
		t.Errorf("missing endpoint %s", key)
	}
	for _, tc := range []struct {
		method, path string
		csrf         bool
		status       int
	}{
		{"GET", "/api/v1/claims", false, 401},
		{"GET", "/api/v1/points", false, 401},
		{"GET", "/api/v1/manage/teams", false, 401},
		{"POST", "/api/v1/posts", false, 403},
		{"POST", "/api/v1/posts", true, 401},
		{"PATCH", "/api/v1/profile", true, 401},
	} {
		req := httptest.NewRequest(tc.method, tc.path, nil)
		if tc.csrf {
			req.Header.Set("Origin", "http://localhost:5173")
			req.Header.Set("X-CSRF-Protection", "1")
			req.Header.Set("Content-Type", "application/json")
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != tc.status || w.Header().Get("Content-Type") != "application/problem+json" || w.Header().Get("Cache-Control") != "no-store" {
			t.Errorf("%s %s: %d %s", tc.method, tc.path, w.Code, w.Body)
		}
	}
}
