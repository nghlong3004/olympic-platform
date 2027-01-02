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

func TestGoogleClientID(t *testing.T) {
	const id = "123-web.apps.googleusercontent.com"
	for _, tc := range []struct {
		cfg  config
		want string
	}{
		{config{}, ""},
		{config{ClientID: id}, ""},
		{config{ClientID: id, GoogleClientSecret: " "}, ""},
		{config{GoogleClientSecret: "fixture"}, ""},
		{config{ClientID: id, GoogleClientSecret: "fixture"}, id},
		{config{GoogleClientID: id, GoogleClientSecret: "fixture"}, id},
		{config{ClientID: id, GoogleClientID: "other.apps.googleusercontent.com", GoogleClientSecret: "fixture"}, id},
	} {
		if got, err := tc.cfg.googleID(); err != nil || got != tc.want {
			t.Fatalf("client configuration got %q, %v", got, err)
		}
	}
	if got, err := (config{ClientID: "invalid-value", GoogleClientSecret: "fixture"}).googleID(); err == nil || got != "" || strings.Contains(err.Error(), "invalid-value") {
		t.Fatal("invalid ID exposed or accepted")
	}
}
