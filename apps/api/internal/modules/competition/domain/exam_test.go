package domain

import (
	"testing"
	"time"

	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

func TestDeadlineAndGrade(t *testing.T) {
	now := time.Date(2026, 1, 1, 17, 0, 0, 0, time.UTC)
	c := Contest{Minutes: 15, Close: now.Add(time.Minute)}
	a := Attempt{Expires: c.Expiry(now)}
	if a.Expires != c.Close {
		t.Fatal("ignored closing time")
	}
	paper := []d.Question{{ID: "q", Content: d.Content{Kind: "essay"}, Points: 5}}
	if err := a.Update(paper, 0, []Answer{{ID: "q", Value: "answer"}}); err != nil {
		t.Fatal(err)
	}
	a.Submit(now.Add(time.Hour), paper, false)
	a.Submit(now, paper, false)
	if !a.Pending || len(a.Marks) != 1 || !a.Submitted.Equal(c.Close) {
		t.Fatal(a)
	}
	n := 4.5
	marks := []Mark{{ID: "q", Score: &n}}
	if a.Grade(paper, marks, "") == nil {
		t.Fatal("missing comment accepted")
	}
	marks[0].Comment = "Incomplete"
	if err := a.Grade(paper, marks, ""); err != nil || a.Score != n || a.Pending {
		t.Fatal(a, err)
	}
}
func TestMockExcludesEssays(t *testing.T) {
	paper := []d.Question{{ID: "q", Content: d.Content{Kind: "essay"}, Points: 5}}
	a := Attempt{}
	a.Submit(time.Now(), paper, true)
	if a.Pending || a.Marks[0].Score != nil {
		t.Fatal(a)
	}
}

func TestPaperSelectionAndMarks(t *testing.T) {
	q := d.Question{ID: "Q1", Points: 1.25}
	if !ValidPaper([]d.Question{q, {ID: "Q2", Points: 0.01}}) {
		t.Fatal("valid paper refused")
	}
	for _, paper := range [][]d.Question{nil, {q, q}, {{ID: "", Points: 1}}, {{ID: "Q1", Points: -1}}, {{ID: "Q1", Points: 1.111}}, {{ID: "Q1", Points: 10001}}, make([]d.Question, 201)} {
		if ValidPaper(paper) {
			t.Fatal("invalid paper accepted")
		}
	}
}
