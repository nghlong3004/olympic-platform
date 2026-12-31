package application

import (
	"context"
	"time"

	exam "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/domain"
	learning "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

type Appeal struct{ ID, Name, Attempt, Question, Reason, Student, Answer, Comment, Referral string }

type Operations interface {
	Store
	List(context.Context, string, bool) ([]Info, error)
	New(context.Context, exam.Contest, []d.Question) (string, error)
	Open(context.Context, string, string) error
	Enroll(context.Context, string, string, bool) error
	Appeal(context.Context, string, string, string, string) error
	Appeals(context.Context, string, bool) ([]Appeal, error)
	Respond(context.Context, string, string, string, bool, bool) error
}

// Service binds ownership and review scope to the authenticated actor.
type Service struct {
	store Operations
	actor learning.Actor
}

func NewService(store Operations, user, role string) Service {
	return Service{store: store, actor: learning.Actor{ID: user, Role: role}}
}

func (s Service) Now(ctx context.Context) (time.Time, error) { return s.store.Now(ctx) }

func (s Service) List(ctx context.Context, manage bool) ([]Info, error) {
	if manage && !s.actor.Lecturer() {
		return nil, d.Denied
	}
	return s.store.List(ctx, s.actor.ID, manage)
}

func (s Service) New(ctx context.Context, c exam.Contest, paper []d.Question) (string, error) {
	if !s.actor.Lecturer() {
		return "", d.Denied
	}
	c.Owner = s.actor.ID
	if !c.Valid() || !exam.ValidPaper(paper) {
		return "", d.Invalid
	}
	return s.store.New(ctx, c, paper)
}

func (s Service) Open(ctx context.Context, id string) error {
	if !s.actor.Lecturer() {
		return d.Denied
	}
	return s.store.Open(ctx, s.actor.ID, id)
}

func (s Service) Enroll(ctx context.Context, id string, enroll bool) error {
	if !s.actor.Student() {
		return d.Denied
	}
	return s.store.Enroll(ctx, s.actor.ID, id, enroll)
}

func (s Service) Start(ctx context.Context, id string) (string, error) {
	if !s.actor.Student() {
		return "", d.Denied
	}
	return Start(ctx, s.store, s.actor.ID, id)
}

func (s Service) Current(ctx context.Context, id string) (Room, error) {
	if !s.actor.Student() {
		return Room{}, d.Denied
	}
	return Current(ctx, s.store, s.actor.ID, id)
}

func (s Service) Update(ctx context.Context, id, attempt string, revision int, answers []exam.Answer, submit bool) error {
	if !s.actor.Student() {
		return d.Denied
	}
	return Update(ctx, s.store, s.actor.ID, id, attempt, revision, answers, submit)
}

func (s Service) Read(ctx context.Context, id string, manage bool) (Board, error) {
	if manage && !s.actor.Lecturer() {
		return Board{}, d.Denied
	}
	return Read(ctx, s.store, s.actor.ID, id, manage)
}

func (s Service) Grade(ctx context.Context, id, attempt, prize string, marks []exam.Mark) error {
	if !s.actor.Lecturer() {
		return d.Denied
	}
	return Grade(ctx, s.store, s.actor.ID, id, attempt, prize, marks)
}

func (s Service) Publish(ctx context.Context, id string, count int) error {
	if !s.actor.Lecturer() {
		return d.Denied
	}
	return Publish(ctx, s.store, s.actor.ID, id, count)
}

func (s Service) Appeal(ctx context.Context, id, q, reason string) error {
	if !s.actor.Student() {
		return d.Denied
	}
	return s.store.Appeal(ctx, s.actor.ID, id, q, reason)
}

func (s Service) Appeals(ctx context.Context) ([]Appeal, error) {
	if !s.actor.Admin() && !s.actor.Lecturer() {
		return nil, d.Denied
	}
	return s.store.Appeals(ctx, s.actor.ID, s.actor.Admin())
}

func (s Service) Respond(ctx context.Context, id, message string, refer bool) error {
	if !s.actor.Admin() && (!s.actor.Lecturer() || refer) {
		return d.Denied
	}
	return s.store.Respond(ctx, s.actor.ID, id, message, s.actor.Admin(), refer)
}
