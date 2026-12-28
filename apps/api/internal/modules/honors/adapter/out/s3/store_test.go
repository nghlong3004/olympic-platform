package s3

import (
	"bytes"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
)

func TestPrivateObjects(t *testing.T) {
	for _, name := range []string{"ENDPOINT", "ACCESS_KEY", "SECRET_KEY", "BUCKET", "REGION", "SECURE"} {
		t.Setenv("HONORS_S3_"+name, "")
	}
	if s, e := FromEnv(); e != nil || s != nil {
		t.Fatal("local defaults")
	}
	t.Setenv("HONORS_S3_BUCKET", "evidence-test")
	if _, e := FromEnv(); e == nil {
		t.Fatal("incomplete config")
	}
	sample := []byte("%PDF-1.7\n")
	var mu sync.Mutex
	var requests []string
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		defer mu.Unlock()
		if !strings.HasPrefix(r.Header.Get("Authorization"), "AWS4-HMAC-SHA256 ") || r.URL.Path != "/evidence-test/evidence/key" {
			t.Error("unsigned or incorrect request")
		}
		requests = append(requests, r.Method)
		switch r.Method {
		case http.MethodPut:
			data, err := io.ReadAll(r.Body)
			if err != nil || !bytes.Contains(data, sample) || r.Header.Get("Content-Disposition") != "attachment" || r.Header.Get("X-Amz-Acl") != "" {
				t.Error("expected private attachment")
			}
			w.Header().Set("ETag", "test")
		case http.MethodGet:
			w.Header().Set("Last-Modified", "Mon, 02 Jan 2006 15:04:05 GMT")
			w.Header().Set("ETag", "test")
			_, _ = w.Write(sample)
		case http.MethodDelete:
			w.WriteHeader(204)
		default:
			t.Error("unexpected request")
		}
	}))
	defer server.Close()
	t.Setenv("HONORS_S3_ENDPOINT", strings.TrimPrefix(server.URL, "http://"))
	t.Setenv("HONORS_S3_SECURE", "false")
	t.Setenv("HONORS_S3_ACCESS_KEY", "local-test")
	t.Setenv("HONORS_S3_SECRET_KEY", "local-test-secret")
	s, e := FromEnv()
	if e != nil {
		t.Fatal(e)
	}
	ctx := t.Context()
	if e = s.Put(ctx, "evidence/key", sample); e != nil {
		t.Fatal(e)
	}
	b, e := s.Get(ctx, "evidence/key")
	if e != nil || !bytes.Equal(b, sample) {
		t.Fatal("read failed", e)
	}
	if e = s.Delete(ctx, "evidence/key"); e != nil {
		t.Fatal(e)
	}
	mu.Lock()
	defer mu.Unlock()
	if strings.Join(requests, ",") != "PUT,GET,DELETE" {
		t.Fatal(requests)
	}
}
