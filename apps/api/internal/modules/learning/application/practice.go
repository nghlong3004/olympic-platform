package application

import (
	"context"
	"time"

	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

type Actor struct{ ID, Role string }

func (a Actor) Lecturer() bool { return a.ID != "" && a.Role == "lecturer" }
func (a Actor) Admin() bool    { return a.ID != "" && a.Role == "admin" }

func (a Actor) Student() bool { return a.ID != "" && (a.Role == "student" || a.Role == "team_leader") }

type Set struct {
	ID, Name, Subject, Topic, Source, Goal string
	Minutes                                int
	Saved                                  bool
	Questions                              []d.Question
}
type Library struct {
	Sets      []Set
	Mistakes  []d.Question
	Daily     *d.Question
	Completed bool
}

type Feedback struct {
	Correct  bool
	Solution string
	XP       int
	Rewards  []string
}
type PracticeStore interface {
	QuestionForPractice(context.Context, string, string, bool) (d.Question, error)
	Record(context.Context, string, string, bool, bool) error
	Reward(context.Context, string, d.Question, bool) (int, []string, error)
}

func check(ctx context.Context, store PracticeStore, user, id, answer string, daily bool) (Feedback, error) {
	var f Feedback
	q, e := store.QuestionForPractice(ctx, user, id, daily)
	if e != nil {
		return f, e
	}
	if !q.Accepts(answer) {
		return f, d.Invalid
	}
	f.Correct = q.Correct(answer)
	f.Rewards = []string{}
	if q.Kind == "essay" {
		f.Solution = q.Solution
		return f, nil
	}
	if e = store.Record(ctx, user, id, f.Correct, daily); e != nil {
		return f, e
	}
	if f.Correct {
		f.Solution = q.Solution
		f.XP, f.Rewards, e = store.Reward(ctx, user, q, daily)
	}
	return f, e
}

var Vietnam = time.FixedZone("ICT", 7*3600)
