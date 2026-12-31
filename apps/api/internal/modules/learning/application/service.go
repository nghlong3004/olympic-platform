package application

import (
	"context"

	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

// RequestKey distinguishes retries for the same actor and operation.
type RequestKey struct {
	Operation string
	Key       string
	Digest    []byte
}

type Prompt struct{ ID, Subject, Topic, Text string }
type Resume struct{ ID, Name string }
type DailyPreview struct {
	Daily     *Prompt
	Completed bool
	Resume    *Resume
}

type LibraryStore interface {
	Catalog(context.Context, string) ([]Set, error)
	PracticeSet(context.Context, string, string) (Set, error)
	Round(context.Context, string, string, int) ([]d.Question, error)
	Library(context.Context, string) (Library, error)
	DailyPreview(context.Context, string) (DailyPreview, error)
	Save(context.Context, string, string, bool) error
}

type QuestionStore interface {
	Page(context.Context, string, BankFilter) (BankPage, error)
	PendingQuestions(context.Context) (int, error)
	Bank(context.Context, string) ([]d.Question, error)
	CreateQuestion(context.Context, Actor, d.Content) (string, error)
	Review(context.Context, string, string, string, bool) error
	PublishSet(context.Context, string, Set, []string) (string, error)
}

type Store interface {
	LibraryStore
	QuestionStore
	PracticeStore
}

// Service binds all work in one transaction to the authenticated actor.
type Service struct {
	actor Actor
	store Store
}

func NewService(store Store, actor Actor) Service { return Service{actor: actor, store: store} }

func (s Service) Library(ctx context.Context) (Library, error) {
	return s.store.Library(ctx, s.actor.ID)
}

func (s Service) DailyPreview(ctx context.Context) (DailyPreview, error) {
	user := ""
	if s.actor.Student() {
		user = s.actor.ID
	}
	return s.store.DailyPreview(ctx, user)
}

func (s Service) Save(ctx context.Context, id string, saved bool) error {
	if !s.actor.Student() {
		return d.Denied
	}
	return s.store.Save(ctx, s.actor.ID, id, saved)
}

func (s Service) Check(ctx context.Context, id, answer string, daily bool) (Feedback, error) {
	if !s.actor.Student() {
		return Feedback{}, d.Denied
	}
	return check(ctx, s.store, s.actor.ID, id, answer, daily)
}

func (s Service) PendingQuestions(ctx context.Context) (int, error) {
	if !s.actor.Lecturer() {
		return 0, d.Denied
	}
	return s.store.PendingQuestions(ctx)
}

func (s Service) Bank(ctx context.Context) ([]d.Question, error) {
	if !s.actor.Lecturer() {
		return nil, d.Denied
	}
	return s.store.Bank(ctx, s.actor.ID)
}

func (s Service) CreateQuestion(ctx context.Context, q d.Content) (string, error) {
	if !s.actor.Student() && !s.actor.Lecturer() {
		return "", d.Denied
	}
	if !q.Valid() {
		return "", d.Invalid
	}
	return s.store.CreateQuestion(ctx, s.actor, q)
}

func (s Service) Review(ctx context.Context, id, reason string, approve bool) error {
	if !s.actor.Lecturer() {
		return d.Denied
	}
	if !approve && !d.Text(reason, 2000) {
		return d.Invalid
	}
	return s.store.Review(ctx, s.actor.ID, id, reason, approve)
}

func (s Service) PublishSet(ctx context.Context, set Set, ids []string) (string, error) {
	if !s.actor.Lecturer() {
		return "", d.Denied
	}
	if !d.Subject(set.Subject) || !d.Text(set.Name, 200) || !d.Text(set.Topic, 100) || !d.Text(set.Goal, 1000) || set.Minutes <= 0 || set.Minutes > 10080 || len(ids) == 0 || len(ids) > 200 {
		return "", d.Invalid
	}
	return s.store.PublishSet(ctx, s.actor.ID, set, ids)
}
