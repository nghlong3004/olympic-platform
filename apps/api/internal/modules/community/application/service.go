package application

import (
	"context"
	"strings"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

type FeedFilter struct {
	Feed, Author, Team, Kind, Subject, Search string
	Page                                      int
}

type PostStore interface {
	Feed(context.Context, domain.Actor, FeedFilter) ([]Post, error)
	Post(context.Context, domain.Actor, string) (Post, error)
	Options(context.Context, string) (PostOptions, error)
	Reports(context.Context) ([]Report, error)
	Sidebar(context.Context, string) (Sidebar, error)
	Publish(context.Context, string, domain.Draft) (string, error)
	Comment(context.Context, string, string, string) (string, error)
	Delete(context.Context, string, string) (string, error)
	React(context.Context, string, string, string, bool) (string, error)
	Report(context.Context, string, string, string, string) (string, error)
	Resolve(context.Context, string, string, string, bool) (string, error)
}

type Store interface {
	PostStore
	TeamStore
	ProfileStore
	NoticeStore
}

type Service struct{ store Store }

func NewService(store Store) Service { return Service{store: store} }

func (s Service) Feed(ctx context.Context, a domain.Actor, f FeedFilter) ([]Post, error) {
	if f.Page < 0 || f.Page > 1000000 {
		return nil, domain.Invalid
	}
	if f.Feed == "saved" && a.ID == "" {
		return nil, domain.Forbidden
	}
	return s.store.Feed(ctx, a, f)
}

func (s Service) Post(ctx context.Context, a domain.Actor, id string) (Post, error) {
	return s.store.Post(ctx, a, id)
}

func (s Service) Options(ctx context.Context, a domain.Actor) (PostOptions, error) {
	if !a.Student() {
		return PostOptions{}, domain.Forbidden
	}
	return s.store.Options(ctx, a.ID)
}

func (s Service) Reports(ctx context.Context, a domain.Actor) ([]Report, error) {
	if !a.Admin() {
		return nil, domain.Forbidden
	}
	return s.store.Reports(ctx)
}

func (s Service) Sidebar(ctx context.Context, subject string) (Sidebar, error) {
	if !domain.Subject(subject) {
		return Sidebar{}, domain.Invalid
	}
	return s.store.Sidebar(ctx, subject)
}

func (s Service) Publish(ctx context.Context, a domain.Actor, d domain.Draft) (string, error) {
	if !a.Student() {
		return "", domain.Forbidden
	}
	if err := d.Validate(); err != nil {
		return "", err
	}
	return s.store.Publish(ctx, a.ID, d)
}
func (s Service) Comment(ctx context.Context, a domain.Actor, post, body string) (string, error) {
	if !a.Student() {
		return "", domain.Forbidden
	}
	body = strings.TrimSpace(body)
	if !domain.Length(body, 1, 500) {
		return "", domain.Invalid
	}
	return s.store.Comment(ctx, a.ID, post, body)
}
func (s Service) Delete(ctx context.Context, a domain.Actor, id string) (string, error) {
	if a.ID == "" {
		return "", domain.Forbidden
	}
	return s.store.Delete(ctx, a.ID, id)
}
func (s Service) React(ctx context.Context, a domain.Actor, post, kind string, active bool) (string, error) {
	if !a.Student() {
		return "", domain.Forbidden
	}
	if kind != "like" && kind != "save" {
		return "", domain.Invalid
	}
	return s.store.React(ctx, a.ID, post, kind, active)
}
func (s Service) Report(ctx context.Context, a domain.Actor, post, comment, reason string) (string, error) {
	if a.ID == "" {
		return "", domain.Forbidden
	}
	reason = strings.TrimSpace(reason)
	if !domain.Length(reason, 1, 500) {
		return "", domain.Invalid
	}
	return s.store.Report(ctx, a.ID, post, comment, reason)
}
func (s Service) Resolve(ctx context.Context, a domain.Actor, id, reason string, hide bool) (string, error) {
	if !a.Admin() {
		return "", domain.Forbidden
	}
	reason = strings.TrimSpace(reason)
	if !domain.Length(reason, 1, 500) {
		return "", domain.Invalid
	}
	return s.store.Resolve(ctx, a.ID, id, reason, hide)
}
