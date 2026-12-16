package main

import (
	"log/slog"
	"strings"
	"testing"
)

func TestConfigurationErrorsDoNotExposeCredentials(t *testing.T) {
	for _, url := range []string{"", "postgres://user:secret@localhost:badport/db"} {
		t.Setenv("DATABASE_URL", url)
		t.Setenv("HTTP_ADDR", "127.0.0.1:0")
		err := run(t.Context(), slog.New(slog.DiscardHandler))
		if err == nil || !strings.Contains(err.Error(), "DATABASE_URL") || strings.Contains(err.Error(), "secret") {
			t.Fatalf("expected a sanitized configuration error, got %v", err)
		}
	}
}
