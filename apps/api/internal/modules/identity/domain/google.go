package domain

import "errors"

var (
	ErrGoogleUnavailable  = errors.New("Google sign-in disabled")
	ErrGoogleCredential   = errors.New("invalid Google credential or challenge")
	ErrGoogleLinkRequired = errors.New("sign in to link this Google account")
	ErrGoogleConflict     = errors.New("Google account is already linked")
	ErrGoogleLocalEmail   = errors.New("verify this address locally first")
	ErrGooglePassword     = errors.New("local password required")
)

type GoogleAccount struct {
	Subject, Name, Email, Nonce, HostedDomain string
}
