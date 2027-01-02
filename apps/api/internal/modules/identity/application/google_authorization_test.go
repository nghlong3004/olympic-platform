package application

import (
	"context"
	"errors"
	"strings"
	"testing"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

type authorizationVerifier struct {
	nonce string
}

func (v authorizationVerifier) ClientID() string { return "fixture" }
func (v authorizationVerifier) Verify(_ context.Context, _ string) (domain.GoogleAccount, error) {
	return domain.GoogleAccount{Nonce: v.nonce, Subject: "fixture-subject", Email: "fixture@gmail.com"}, nil
}

func TestGoogleAuthorizationRejectsUnexpectedNonce(t *testing.T) {
	service := Service{google: authorizationVerifier{nonce: strings.Repeat("A", 26)}}
	// A mismatched nonce must stop before any attempt to resolve or create an account.
	_, err := service.GoogleAuthorizationLogin(t.Context(), "fixture-token", strings.Repeat("B", 26))
	if !errors.Is(err, domain.ErrGoogleCredential) {
		t.Fatal("accepted unexpected nonce")
	}
}
