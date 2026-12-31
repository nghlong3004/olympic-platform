package outport

import (
	"context"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

type Google interface {
	ClientID() string
	Verify(context.Context, string) (domain.GoogleAccount, error)
}

type GoogleIdentities interface {
	IssueGoogleNonce(context.Context, []byte) error
	ConsumeGoogleNonce(context.Context, []byte) error
	ResolveGoogle(context.Context, domain.GoogleAccount, []byte, bool) (domain.User, []byte, error)
	GoogleLinked(context.Context, string) (bool, error)
	LinkGoogle(context.Context, domain.Session, domain.GoogleAccount) error
	UnlinkGoogle(context.Context, domain.Session, []byte) error
}
