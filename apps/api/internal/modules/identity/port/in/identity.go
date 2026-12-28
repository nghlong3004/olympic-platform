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
	Register(ctx context.Context, email, password, name, ip string) error
	Verify(ctx context.Context, email, otp, password string) (Login, error)
	Login(ctx context.Context, email, password, ip string) (Login, error)
	Forgot(ctx context.Context, email, ip string) error
	Reset(ctx context.Context, email, otp, password, ip string) error
	Refresh(ctx context.Context, refresh string) (Login, error)
	Logout(ctx context.Context, refresh string) error
	Me(ctx context.Context, access string) (domain.User, error)
	ListUsers(ctx context.Context, access, term string) ([]domain.User, error)
	AssignRole(ctx context.Context, access, target, role string, school *string, reason string) (domain.User, error)
}
