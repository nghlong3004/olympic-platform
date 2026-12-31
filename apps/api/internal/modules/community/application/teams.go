package application

import (
	"context"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

type TeamStore interface {
	TeamDirectory(context.Context) (TeamDirectory, error)
	Memberships(context.Context, string) ([]Membership, error)
	Visibility(context.Context, string, string, bool) (string, error)

	SaveTeam(context.Context, string, domain.TeamChange) (string, error)
}

func (s Service) TeamDirectory(ctx context.Context, actor domain.Actor) (TeamDirectory, error) {
	if !actor.Admin() {
		return TeamDirectory{}, domain.Forbidden
	}
	return s.store.TeamDirectory(ctx)
}

func (s Service) Memberships(ctx context.Context, actor domain.Actor) ([]Membership, error) {
	if !actor.Student() {
		return nil, domain.Forbidden
	}
	return s.store.Memberships(ctx, actor.ID)
}

func (s Service) Visibility(ctx context.Context, actor domain.Actor, team string, visible bool) (string, error) {
	if !actor.Student() {
		return "", domain.Forbidden
	}
	return s.store.Visibility(ctx, actor.ID, team, visible)
}

func (s Service) ChangeTeam(ctx context.Context, actor domain.Actor, t domain.TeamChange) (string, error) {
	if !actor.Admin() {
		return "", domain.Forbidden
	}
	if err := t.Validate(); err != nil {
		return "", err
	}
	return s.store.SaveTeam(ctx, actor.ID, t)
}
