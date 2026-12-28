package application

import (
	"context"
	"strings"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

type Writer interface {
	Publish(context.Context, string, domain.Draft) (string, error)
	Comment(context.Context, string, string, string) (string, error)
	Delete(context.Context, string, string) (string, error)
	React(context.Context, string, string, string, bool) (string, error)
	Report(context.Context, string, string, string, string) (string, error)
	Resolve(context.Context, string, string, string, bool) (string, error)
}
type Service struct{ Store Writer }

func (s Service) Publish(ctx context.Context, a domain.Actor, d domain.Draft) (string, error) {
	if !a.Student() {
		return "", domain.Forbidden
	}
	if err := d.Validate(); err != nil {
		return "", err
	}
	return s.Store.Publish(ctx, a.ID, d)
}
func (s Service) Comment(ctx context.Context, a domain.Actor, post, body string) (string, error) {
	if !a.Student() {
		return "", domain.Forbidden
	}
	body = strings.TrimSpace(body)
	if !domain.Length(body, 1, 500) {
		return "", domain.Invalid
	}
	return s.Store.Comment(ctx, a.ID, post, body)
}
func (s Service) Delete(ctx context.Context, a domain.Actor, id string) (string, error) {
	if a.ID == "" {
		return "", domain.Forbidden
	}
	return s.Store.Delete(ctx, a.ID, id)
}
func (s Service) React(ctx context.Context, a domain.Actor, post, kind string, active bool) (string, error) {
	if !a.Student() {
		return "", domain.Forbidden
	}
	if kind != "like" && kind != "save" {
		return "", domain.Invalid
	}
	return s.Store.React(ctx, a.ID, post, kind, active)
}
func (s Service) Report(ctx context.Context, a domain.Actor, post, comment, reason string) (string, error) {
	if a.ID == "" {
		return "", domain.Forbidden
	}
	reason = strings.TrimSpace(reason)
	if !domain.Length(reason, 1, 500) {
		return "", domain.Invalid
	}
	return s.Store.Report(ctx, a.ID, post, comment, reason)
}
func (s Service) Resolve(ctx context.Context, a domain.Actor, id, reason string, hide bool) (string, error) {
	if !a.Admin() {
		return "", domain.Forbidden
	}
	reason = strings.TrimSpace(reason)
	if !domain.Length(reason, 1, 500) {
		return "", domain.Invalid
	}
	return s.Store.Resolve(ctx, a.ID, id, reason, hide)
}

type TeamManager interface {
	SaveTeam(context.Context, string, domain.TeamChange) (string, error)
}

func ChangeTeam(ctx context.Context, store TeamManager, actor domain.Actor, t domain.TeamChange) (string, error) {
	if !actor.Admin() {
		return "", domain.Forbidden
	}
	if err := t.Validate(); err != nil {
		return "", err
	}
	return store.SaveTeam(ctx, actor.ID, t)
}
