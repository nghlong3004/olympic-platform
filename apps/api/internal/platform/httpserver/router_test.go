package httpserver

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

func TestProbesAndProblems(t *testing.T) {
	gin.SetMode(gin.TestMode)
	for _, tc := range []struct {
		method, path string
		status       int
		want         string
	}{
		{"GET", "/health", 200, "ok"},
		{"GET", "/ready", 200, "ready"},
		{"GET", "/ready", 503, "database_unavailable"},
		{"GET", "/ready", 500, "internal_error"},
		{"GET", "/missing", 404, "not_found"},
		{"GET", "/health/", 404, "not_found"},
		{"POST", "/health", 405, "method_not_allowed"},
	} {
		t.Run(tc.want, func(t *testing.T) {
			var logs bytes.Buffer
			calls := 0
			r := New(slog.New(slog.NewJSONHandler(&logs, nil)), func(ctx context.Context) error {
				calls++
				if d, ok := ctx.Deadline(); !ok || time.Until(d) > 2*time.Second {
					t.Error("ping must have a bounded deadline")
				}
				switch tc.status {
				case 503:
					return errors.New("secret connection details")
				case 500:
					panic("secret panic details")
				}
				return nil
			})
			w := httptest.NewRecorder()
			r.ServeHTTP(w, httptest.NewRequest(tc.method, tc.path+"?token=secret", nil))
			if (tc.path == "/ready") != (calls == 1) || w.Code != tc.status {
				t.Fatalf("status=%d, calls=%d, body=%s", w.Code, calls, w.Body)
			}
			var event struct {
				Status    int    `json:"status"`
				Panic     bool   `json:"panic"`
				RequestID string `json:"requestId"`
			}
			if err := json.Unmarshal(logs.Bytes(), &event); err != nil || bytes.Count(logs.Bytes(), []byte("\n")) != 1 || event.Status != tc.status || event.Panic != (tc.status == 500) || event.RequestID != w.Header().Get("X-Request-ID") {
				t.Fatalf("expected a single correlated access log, got %s", logs.String())
			}
			id := w.Header().Get("X-Request-ID")
			if id == "" || !strings.Contains(logs.String(), id) || strings.Contains(logs.String()+w.Body.String(), "secret") {
				t.Fatalf("missing correlation or leaked data: %s %s", logs.String(), w.Body)
			}
			var body map[string]any
			if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
				t.Fatal(err)
			}
			if tc.status == 200 {
				if len(body) != 1 || body["status"] != tc.want {
					t.Errorf("unexpected probe: %v", body)
				}
			} else if w.Header().Get("Content-Type") != "application/problem+json" ||
				body["type"] != "about:blank" || body["requestId"] != id ||
				body["status"] != float64(tc.status) || body["code"] != tc.want {
				t.Errorf("unexpected problem: %v %v", w.Header(), body)
			}
		})
	}
}
