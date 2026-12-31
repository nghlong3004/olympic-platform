package application

import (
	"context"
	"slices"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

type Actor struct{ ID, Role string }

func (a Actor) reviewer() bool {
	return a.ID != "" && (a.Role == "admin" || a.Role == "school_representative")
}

type ClaimStore interface {
	Claims(context.Context, string, bool) ([]Claim, error)
	Evidence(context.Context, string, string) (string, error)
	Submit(context.Context, string, domain.Claim) (string, error)
	Review(context.Context, string, string, domain.Review) error
}

type AwardStore interface {
	Teams(context.Context, string, bool) ([]Team, error)
	Awards(context.Context, string, string) ([]Award, error)
	Tag(context.Context, string, string, bool) error
}

type PointsStore interface {
	Standings(context.Context, string, StandingFilter) (StandingPage, error)
	Ranks(context.Context) ([]Rank, error)
	Points(context.Context, string) ([]Point, error)
	Collection(context.Context, string, *domain.Equipment) (domain.Collection, error)
}

type Store interface {
	AwardStore
	ClaimStore
	PointsStore
}

type Service struct{ store Store }

func NewService(store Store) Service { return Service{store: store} }

func (s Service) Claims(ctx context.Context, a Actor, manage bool) ([]Claim, error) {
	if a.ID == "" || manage && !a.reviewer() {
		return nil, domain.ErrForbidden
	}
	return s.store.Claims(ctx, a.ID, manage)
}

func (s Service) Evidence(ctx context.Context, a Actor, id string) (string, error) {
	if a.ID == "" {
		return "", domain.ErrForbidden
	}
	// The store checks ownership or current review scope before retrieving any object.
	return s.store.Evidence(ctx, a.ID, id)
}

func (s Service) Submit(ctx context.Context, a Actor, c domain.Claim) (string, error) {
	if a.ID == "" || (a.Role != "student" && a.Role != "team_leader") {
		return "", domain.ErrForbidden
	}
	if c.Team == "" {
		c.Members = []string{a.ID}
	}
	if !c.Valid() {
		return "", domain.ErrInvalid
	}
	slices.Sort(c.Members)
	return s.store.Submit(ctx, a.ID, c)
}
func (s Service) Review(ctx context.Context, a Actor, id string, r domain.Review) error {
	if !a.reviewer() || (r.Decision == "revoked" && a.Role != "admin") {
		return domain.ErrForbidden
	}
	if !r.Valid() {
		return domain.ErrInvalid
	}
	slices.Sort(r.Members)
	return s.store.Review(ctx, a.ID, id, r)
}

func (s Service) Teams(ctx context.Context, a Actor, roster bool) ([]Team, error) {
	return s.store.Teams(ctx, a.ID, a.ID != "" && roster)
}

func (s Service) Awards(ctx context.Context, a Actor, id string) ([]Award, error) {
	rows, err := s.store.Awards(ctx, a.ID, id)
	if err != nil {
		return nil, err
	}
	if id != "" {
		if len(rows) == 0 {
			return nil, domain.ErrMissing
		}
		if rows[0].Revoked {
			return nil, domain.ErrRevoked
		}
	}
	return rows, nil
}

func (s Service) Tag(ctx context.Context, a Actor, id string, accept bool) error {
	if a.ID == "" {
		return domain.ErrForbidden
	}
	return s.store.Tag(ctx, a.ID, id, accept)
}

func (s Service) Ranks(ctx context.Context) ([]Rank, error) {
	return s.store.Ranks(ctx)
}

func (s Service) Points(ctx context.Context, a Actor) ([]Point, error) {
	if a.ID == "" {
		return nil, domain.ErrForbidden
	}
	return s.store.Points(ctx, a.ID)
}

func (s Service) Collection(ctx context.Context, a Actor, save *domain.Equipment) (domain.Collection, error) {
	if a.ID == "" {
		return domain.Collection{}, domain.ErrForbidden
	}
	return s.store.Collection(ctx, a.ID, save)
}
