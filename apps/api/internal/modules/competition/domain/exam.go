package domain

import (
	"math"
	"slices"
	"strings"
	"time"

	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

type Contest struct {
	ID, Owner, Name, Subject, Organizer, School, Level, Rules string
	Rated, Draft, Published                                   bool
	Deadline, Open, Close                                     time.Time
	Minutes                                                   int
}

func (c Contest) Valid() bool {
	return d.Text(c.Name, 200) && d.Subject(c.Subject) && d.Text(c.Organizer, 200) && d.Text(c.Rules, 5000) &&
		slices.Contains([]string{"Khoa", "Trường", "Liên trường", "Toàn quốc", "Quốc tế"}, c.Level) &&
		!c.Deadline.IsZero() && !c.Deadline.After(c.Open) && c.Minutes > 0 && c.Minutes <= 10080 && c.Open.Add(time.Duration(c.Minutes)*time.Minute).Compare(c.Close) <= 0
}

func ValidPaper(paper []d.Question) bool {
	if len(paper) == 0 || len(paper) > 200 {
		return false
	}
	seen := make(map[string]bool, len(paper))
	for _, q := range paper {
		if q.ID == "" || seen[q.ID] || q.Points <= 0 || q.Points > 10000 || Round(q.Points) != q.Points {
			return false
		}
		seen[q.ID] = true
	}
	return true
}

func (c Contest) Expiry(now time.Time) time.Time {
	end := now.Add(time.Duration(c.Minutes) * time.Minute)
	if !c.Close.IsZero() && c.Close.Before(end) {
		return c.Close
	}
	return end
}

type Answer struct {
	ID      string `json:"id"`
	Value   string `json:"value"`
	Flagged bool   `json:"flagged"`
}
type Mark struct {
	ID      string   `json:"id"`
	Score   *float64 `json:"score,omitempty"`
	Comment string   `json:"comment"`
}
type Attempt struct {
	ID, User, Name, Prize string
	Revision              int
	Started, Expires      time.Time
	Submitted             *time.Time
	Answers               []Answer
	Marks                 []Mark
	Pending               bool
	Score                 float64
	Rank, Before, After   *int
}

func (a Attempt) Answered() int {
	n := 0
	for _, v := range a.Answers {
		if strings.TrimSpace(v.Value) != "" {
			n++
		}
	}
	return n
}
func (a *Attempt) Update(paper []d.Question, revision int, answers []Answer) error {
	if a.Revision != revision {
		return d.Conflict
	}
	allowed := map[string]d.Question{}
	for _, q := range paper {
		allowed[q.ID] = q
	}
	for _, v := range answers {
		q, ok := allowed[v.ID]
		if !ok || v.Value != "" && !q.Accepts(v.Value) {
			return d.Invalid
		}
		delete(allowed, v.ID)
	}
	a.Answers = answers
	a.Revision++
	return nil
}
func (a *Attempt) Submit(now time.Time, paper []d.Question, mock bool) {
	if a.Submitted != nil {
		return
	}
	if now.After(a.Expires) {
		now = a.Expires
	}
	a.Submitted = &now
	values := map[string]string{}
	for _, v := range a.Answers {
		values[v.ID] = v.Value
	}
	for _, q := range paper {
		var score float64
		m := Mark{ID: q.ID, Score: &score}
		if q.Kind == "essay" && (mock || strings.TrimSpace(values[q.ID]) != "") {
			m.Score = nil
			a.Pending = !mock
		} else if q.Correct(values[q.ID]) {
			score = q.Points
			a.Score += score
		}
		a.Marks = append(a.Marks, m)
	}
	a.Score = Round(a.Score)
}
func Round(n float64) float64 { return math.Round(n*100) / 100 }
func (a *Attempt) Grade(paper []d.Question, marks []Mark, prize string) error {
	if !slices.Contains([]string{"", "Nhất", "Nhì", "Ba", "Khuyến khích"}, prize) {
		return d.Invalid
	}
	grades := map[string]Mark{}
	for _, m := range marks {
		if _, ok := grades[m.ID]; ok {
			return d.Invalid
		}
		grades[m.ID] = m
	}
	if len(paper) != len(a.Marks) {
		return d.Conflict
	}
	var score float64
	for i, q := range paper {
		if a.Marks[i].ID != q.ID {
			return d.Conflict
		}
		if q.Kind == "essay" {
			m, ok := grades[q.ID]
			if !ok || m.Score == nil || *m.Score < 0 || *m.Score > q.Points || Round(*m.Score) != *m.Score || (*m.Score < q.Points && !d.Text(m.Comment, 5000)) {
				return d.Invalid
			}
			answered := slices.ContainsFunc(a.Answers, func(v Answer) bool { return v.ID == q.ID && strings.TrimSpace(v.Value) != "" })
			if !answered && *m.Score != 0 {
				return d.Invalid
			}
			a.Marks[i] = m
			delete(grades, q.ID)
		}
		score += *a.Marks[i].Score
	}
	if len(grades) > 0 {
		return d.Invalid
	}
	a.Score = Round(score)
	a.Pending = false
	a.Prize = prize
	return nil
}
