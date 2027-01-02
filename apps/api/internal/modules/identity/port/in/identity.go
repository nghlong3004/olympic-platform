package inport

import (
	"context"
	"time"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

type Login struct {
	User            domain.User
	Access, Refresh string
	ExpiresAt       time.Time
}

type Identity interface {
	GoogleClientID() string
	GoogleChallenge(ctx context.Context, binding, ip string) (string, string, error)
	GoogleLogin(ctx context.Context, credential, binding, ip string) (Login, error)
	IssueGoogleAuthorization(ctx context.Context, transaction, ip string) error
	ConsumeGoogleAuthorization(ctx context.Context, transaction, ip string) error
	GoogleAuthorizationLogin(ctx context.Context, credential, nonce string) (Login, error)
	GoogleLinked(ctx context.Context, access string) (bool, error)
	LinkGoogle(ctx context.Context, access, credential, binding, ip string) error
	UnlinkGoogle(ctx context.Context, access, password, ip string) error
	Register(ctx context.Context, email, password, name, ip string) error
	Verify(ctx context.Context, email, otp, password string) (Login, error)
	Login(ctx context.Context, email, password, ip string) (Login, error)
	Forgot(ctx context.Context, email, ip string) error
	Reset(ctx context.Context, email, otp, password, ip string) error
	Refresh(ctx context.Context, refresh string) (Login, error)
	Logout(ctx context.Context, refresh string) error
	Me(ctx context.Context, access string) (domain.User, error)
	AdminOverview(context.Context, string) (domain.AdminOverview, error)
	ListUsers(ctx context.Context, access, term, role string) ([]domain.User, error)
	LecturerRequests(context.Context, string) ([]domain.LecturerRequest, error)
	ApplyForTeaching(context.Context, string, string, string) error
	ReviewLecturer(context.Context, string, string, bool, string) error
	AssignRole(ctx context.Context, access, target, role string, school *string, reason string) (domain.User, error)
}
