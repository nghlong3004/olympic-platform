package application

import (
	"context"
	"strings"
	"time"

	exam "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/domain"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

type Info struct {
	exam.Contest
	Eligible, Registered                  bool
	Count, Pending, Choice, Number, Essay int
	Total                                 float64
	Attempt                               string
	Expires, Submitted                    *time.Time
}
type Room struct {
	Contest exam.Contest
	Paper   []d.Question
	Attempt exam.Attempt
	Now     time.Time
}
type Board struct {
	Contest  exam.Contest
	Now      time.Time
	Paper    []d.Question
	Attempts []exam.Attempt
	Total    float64
}
type Store interface {
	Load(context.Context, string, string, bool) (exam.Contest, []d.Question, error)
	Now(context.Context) (time.Time, error)
	Registered(context.Context, string, string) (bool, bool, error)
	Attempts(context.Context, string, string) ([]exam.Attempt, error)
	Create(context.Context, string, string, time.Time) (string, error)
	Save(context.Context, exam.Attempt) error
	Record(context.Context, exam.Attempt, []d.Question) error
	Publish(context.Context, Board) error
}

func Mock(id string) bool { return strings.HasPrefix(id, "mock-") }
func Read(ctx context.Context, s Store, user, id string, manage bool) (Board, error) {
	var b Board
	var e error
	owner := ""
	if manage {
		owner = user
	}
	b.Contest, b.Paper, e = s.Load(ctx, id, owner, manage)
	if e != nil {
		return b, e
	}
	for _, q := range b.Paper {
		if q.Kind != "essay" || !Mock(id) {
			b.Total += q.Points
		}
	}
	b.Total = exam.Round(b.Total)
	filter := user
	if manage || b.Contest.Published && !Mock(id) {
		filter = ""
	} else if user == "" {
		return b, d.Denied
	}
	b.Attempts, e = s.Attempts(ctx, id, filter)
	if e != nil {
		return b, e
	}
	b.Now, e = s.Now(ctx)
	if e != nil {
		return b, e
	}
	for i := range b.Attempts {
		a := &b.Attempts[i]
		if a.Submitted == nil && !b.Now.Before(a.Expires) {
			a.Submit(b.Now, b.Paper, Mock(id))
			if e = s.Save(ctx, *a); e != nil {
				return b, e
			}
			if Mock(id) {
				if e = s.Record(ctx, *a, b.Paper); e != nil {
					return b, e
				}
			}
		}
	}
	return b, nil
}
func Start(ctx context.Context, s Store, user, id string) (string, error) {
	b, e := Read(ctx, s, user, id, false)
	if e != nil {
		return "", e
	}
	c := b.Contest
	if !Mock(id) {
		if c.Published || b.Now.Before(c.Open) || !b.Now.Before(c.Close) {
			return "", d.Conflict
		}
		registered, eligible, e := s.Registered(ctx, user, id)
		if e != nil {
			return "", e
		}
		if !registered || !eligible {
			return "", d.Denied
		}
	}
	if len(b.Attempts) > 0 {
		a := b.Attempts[0]
		if a.Submitted == nil || !Mock(id) {
			return a.ID, nil
		}
	}
	return s.Create(ctx, user, id, c.Expiry(b.Now))
}
func Current(ctx context.Context, s Store, user, id string) (Room, error) {
	b, e := Read(ctx, s, user, id, false)
	if e != nil {
		return Room{}, e
	}
	for _, a := range b.Attempts {
		if a.User == user {
			return Room{b.Contest, b.Paper, a, b.Now}, nil
		}
	}
	return Room{}, d.Missing
}
func Update(ctx context.Context, s Store, user, id, attempt string, revision int, answers []exam.Answer, submit bool) error {
	r, e := Current(ctx, s, user, id)
	if e != nil {
		return e
	}
	a := r.Attempt
	if a.ID != attempt {
		return d.Conflict
	}
	if a.Submitted != nil {
		return nil
	}
	if e = a.Update(r.Paper, revision, answers); e != nil {
		return e
	}
	if submit {
		a.Submit(r.Now, r.Paper, Mock(id))
		if Mock(id) {
			if e = s.Record(ctx, a, r.Paper); e != nil {
				return e
			}
		}
	}
	return s.Save(ctx, a)
}
func Grade(ctx context.Context, s Store, owner, id, attempt, prize string, marks []exam.Mark) error {
	b, e := Read(ctx, s, owner, id, true)
	if e != nil {
		return e
	}
	if b.Contest.Published {
		return d.Conflict
	}
	for _, a := range b.Attempts {
		if a.ID == attempt && a.Submitted != nil {
			if e = a.Grade(b.Paper, marks, prize); e != nil {
				return e
			}
			return s.Save(ctx, a)
		}
	}
	return d.Missing
}
func Publish(ctx context.Context, s Store, owner, id string, count int) error {
	b, e := Read(ctx, s, owner, id, true)
	if e != nil {
		return e
	}
	if b.Contest.Published {
		return nil
	}
	if b.Now.Before(b.Contest.Close) || len(b.Attempts) != count {
		return d.Conflict
	}
	for _, a := range b.Attempts {
		if a.Pending || a.Submitted == nil {
			return d.Conflict
		}
	}
	return s.Publish(ctx, b)
}
