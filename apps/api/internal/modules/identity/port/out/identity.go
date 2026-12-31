package outport

import (
	"context"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

type Store interface {
	GoogleIdentities
	Allow(context.Context, []byte, int) error
	Issue(context.Context, domain.Challenge) (bool, error)
	Verify(context.Context, string, []byte) (domain.User, []byte, error)
	ResetPassword(context.Context, string, []byte, []byte) error
	Credentials(context.Context, string) (domain.User, []byte, error)
	Start(context.Context, domain.Session, []byte, []byte, string) error
	Rotate(context.Context, domain.Session, []byte, []byte) (domain.User, error)
	Current(context.Context, domain.Session) (domain.User, error)
	Revoke(context.Context, domain.Session) error
	AdminOverview(context.Context, domain.Session) (domain.AdminOverview, error)
	ListUsers(context.Context, string, string) ([]domain.User, error)
	LecturerRequests(context.Context, domain.User) ([]domain.LecturerRequest, error)
	ApplyForTeaching(context.Context, domain.Session, string, string) error
	ReviewLecturer(context.Context, domain.Session, string, bool, string) error
	AssignRole(ctx context.Context, actor domain.Session, target, role string, school *string, reason string) (domain.User, error)
}

type Mailer interface {
	SendCode(ctx context.Context, email, purpose, code string) error
}

type Tokens interface {
	Sign(domain.Session) (access, refresh string, err error)
	ReadAccess(string) (domain.Session, error)
	ReadRefresh(string) (domain.Session, error)
}
