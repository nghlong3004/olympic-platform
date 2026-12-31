package application

import (
	"context"
	"errors"
	"testing"

	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

type practiceStub struct {
	question          d.Question
	lookupError       error
	user, id          string
	daily             bool
	recorded, rewards int
}

func (s *practiceStub) QuestionForPractice(_ context.Context, user, id string, daily bool) (d.Question, error) {
	s.user, s.id, s.daily = user, id, daily
	return s.question, s.lookupError
}
func (s *practiceStub) Record(_ context.Context, _, _ string, _, _ bool) error {
	s.recorded++
	return nil
}
func (s *practiceStub) Reward(_ context.Context, _ string, _ d.Question, _ bool) (int, []string, error) {
	s.rewards++
	return 10, []string{"reward"}, nil
}

func TestCheckUsesOnlyTheSelectedQuestion(t *testing.T) {
	for _, tc := range []struct {
		name, kind, input    string
		lookupError, wantErr error
		records, rewards     int
		solution             string
	}{
		{"wrong", "number", "1", nil, nil, 1, 0, ""},
		{"correct", "number", "2", nil, nil, 1, 1, "solution"},
		{"invalid", "number", "invalid", nil, d.Invalid, 0, 0, ""},
		{"unauthorized", "number", "2", d.Denied, d.Denied, 0, 0, ""},
		{"essay", "essay", "A sample essay", nil, nil, 0, 0, "solution"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			store := &practiceStub{question: d.Question{ID: "Q1", Content: d.Content{Kind: tc.kind, Answer: "2", Solution: "solution"}}, lookupError: tc.lookupError}
			f, err := check(t.Context(), store, "student", "Q1", tc.input, false)
			if !errors.Is(err, tc.wantErr) || store.user != "student" || store.id != "Q1" || store.daily || store.recorded != tc.records || store.rewards != tc.rewards || f.Solution != tc.solution || f.XP != tc.rewards*10 {
				t.Fatalf("check %+v err %v store %+v", f, err, store)
			}
		})
	}
}

func TestServiceAuthorizesBeforeUsingStorage(t *testing.T) {
	ctx := t.Context()
	for _, actor := range []Actor{{}, {Role: "lecturer"}, {ID: "u", Role: "admin"}} {
		s := NewService(nil, actor)
		if _, err := s.CreateQuestion(ctx, d.Content{}); err != d.Denied {
			t.Errorf("%+v create: %v", actor, err)
		}
	}
	for _, actor := range []Actor{{Role: "student"}, {ID: "u", Role: "lecturer"}, {ID: "u", Role: "admin"}} {
		s := NewService(nil, actor)
		if _, err := s.Check(ctx, "Q1", "A", true); err != d.Denied || s.Save(ctx, "S1", true) != d.Denied {
			t.Errorf("%+v should not practice", actor)
		}
	}
	for _, actor := range []Actor{{Role: "lecturer"}, {ID: "u", Role: "student"}, {ID: "u", Role: "admin"}} {
		s := NewService(nil, actor)
		if _, err := s.Bank(ctx); err != d.Denied || s.Review(ctx, "q", "", true) != d.Denied {
			t.Errorf("%+v cannot review", actor)
		}
		if _, err := s.PublishSet(ctx, Set{}, nil); err != d.Denied {
			t.Errorf("%+v cannot publish", actor)
		}
	}
}
