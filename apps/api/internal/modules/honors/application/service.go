package application

import (
	"context"
	"slices"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

type Claims interface {
	Submit(context.Context, string, domain.Claim) (string, error)
	Review(context.Context, string, string, domain.Review) error
}
type Service struct{ Store Claims }

func (s Service) Submit(ctx context.Context, user, role string, c domain.Claim) (string, error) {
	if role != "student" && role != "team_leader" {
		return "", domain.ErrForbidden
	}
	if c.Team == "" {
		c.Members = []string{user}
	}
	if !c.Valid() {
		return "", domain.ErrInvalid
	}
	slices.Sort(c.Members)
	return s.Store.Submit(ctx, user, c)
}
func (s Service) Review(ctx context.Context, user, role, id string, r domain.Review) error {
	if role != "admin" && (role != "school_representative" || r.Decision == "revoked") {
		return domain.ErrForbidden
	}
	if !r.Valid() {
		return domain.ErrInvalid
	}
	slices.Sort(r.Members)
	return s.Store.Review(ctx, user, id, r)
}
