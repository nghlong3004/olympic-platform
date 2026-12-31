package httpadapter

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"slices"
	"strings"

	"github.com/gin-gonic/gin"
	examsapp "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/application"
	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
	dto "olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

type Transactions interface {
	Run(context.Context, a.Actor, a.RequestKey, func(a.Service, examsapp.Service) (any, error)) ([]byte, error)
}

type request struct {
	context.Context
	a.Actor
	id    string
	body  []byte
	query url.Values
	study a.Service
	exam  examsapp.Service
}
type endpoint func(request) (any, error)

func Mount(r *gin.RouterGroup, tx Transactions) {
	add := func(method, path, roles string, run endpoint) {
		r.Handle(method, path, func(c *gin.Context) {
			actor := a.Actor{ID: c.GetString("userID"), Role: c.GetString("role")}
			if roles != "" {
				if actor.ID == "" {
					httpserver.Problem(c, 401, "unauthorized")
					return
				}
				if !slices.Contains(strings.Fields(roles), actor.Role) {
					fail(c, d.Denied)
					return
				}
			}
			ctx := c.Request.Context()
			var body []byte
			retry := a.RequestKey{Operation: method + " " + c.Request.URL.Path}
			if method != "GET" {
				var e error
				body, e = io.ReadAll(http.MaxBytesReader(c.Writer, c.Request.Body, 5<<20))
				if e != nil {
					fail(c, d.Invalid)
					return
				}
				if key := c.GetHeader("Idempotency-Key"); key != "" {
					digest := sha256.Sum256(body)
					retry.Key, retry.Digest = key, digest[:]
				}
			}
			result, e := tx.Run(ctx, actor, retry, func(study a.Service, exam examsapp.Service) (any, error) {
				return run(request{ctx, actor, c.Param("id"), body, c.Request.URL.Query(), study, exam})
			})
			if e != nil {
				fail(c, e)
				return
			}
			c.Data(200, "application/json; charset=utf-8", result)
		})
	}
	const students = "student team_leader"
	add("GET", "/sets", "", library)
	add("GET", "/sets/:id", "", practiceSet)
	add("GET", "/practice/catalog", "", catalog)
	add("GET", "/practice/round", "", round)
	add("GET", "/questions/page", "lecturer", questionPage)
	add("GET", "/practice/daily", "", daily)
	add("POST", "/sets", "lecturer", createSet)
	add("POST", "/sets/:id", students, save)
	add("POST", "/practice/:id/check", students, check)
	add("GET", "/questions", "lecturer", bank)
	add("POST", "/questions", students+" lecturer", createQuestion)
	add("POST", "/questions/:id/review", "lecturer", review)
	add("GET", "/contests", "", contests(false))
	add("POST", "/contests/:id/registration", students, enroll)
	add("GET", "/manage/contests", "lecturer", contests(true))
	add("POST", "/manage/contests", "lecturer", createContest)
	add("POST", "/manage/contests/:id/open", "lecturer", openContest)
	add("POST", "/exams/:id/start", students, start)
	add("GET", "/exams/:id", students, room)
	add("PUT", "/exams/:id", students, update(false))
	add("POST", "/exams/:id/submit", students, update(true))
	add("GET", "/results/:id", "", board(false))
	add("POST", "/results/:id/appeals", students, appeal)
	add("GET", "/manage/contests/:id/grade", "lecturer", board(true))
	add("POST", "/manage/contests/:id/grade", "lecturer", grade)
	add("POST", "/manage/contests/:id/publish", "lecturer", publish)
	add("GET", "/manage/appeals", "admin lecturer", appeals)
	add("POST", "/manage/appeals/:id", "admin lecturer", respond)
}
func fail(c *gin.Context, e error) {
	switch {
	case errors.Is(e, d.Invalid):
		httpserver.Problem(c, 422, "invalid_learning_input")
	case errors.Is(e, d.Denied):
		httpserver.Problem(c, 403, "forbidden")
	case errors.Is(e, d.Conflict):
		httpserver.Problem(c, 409, "learning_conflict")
	case errors.Is(e, d.Missing):
		httpserver.Problem(c, 404, "not_found")
	default:
		httpserver.Problem(c, 500, "learning_unavailable")
	}
}
func decode[T any](r request, required ...string) (T, error) {
	var v T
	if !strings.HasPrefix(strings.TrimSpace(string(r.body)), "{") || json.Unmarshal(r.body, &v) != nil {
		return v, d.Invalid
	}
	if len(required) > 0 {
		var fields map[string]json.RawMessage
		if json.Unmarshal(r.body, &fields) != nil {
			return v, d.Invalid
		}
		for _, key := range required {
			if fields[key] == nil || string(fields[key]) == "null" {
				return v, d.Invalid
			}
		}
	}
	return v, nil
}
func receipt(id string, e error) (any, error) { return dto.LearningReceipt{Id: id}, e }
func question(q d.Question, hint, solution bool) dto.LearningQuestion {
	v := dto.LearningQuestion{Id: q.ID, Subject: q.Subject, Topic: q.Topic, Text: q.Text, Kind: q.Kind, Options: []dto.QuestionOption{}}
	for _, o := range q.Options {
		v.Options = append(v.Options, dto.QuestionOption{Code: o.Code, Text: o.Text})
	}
	if q.Points != 0 {
		v.Points = &q.Points
	}
	if hint {
		v.Hint = &q.Hint
		v.State = &q.State
	}
	if solution {
		v.Answer = &q.Answer
		v.Solution = &q.Solution
		v.Rubric = &q.Rubric
		v.Pending = &q.Pending
		if hint {
			v.Reserved = &q.Reserved
			v.PreviouslySeen = &q.PreviouslySeen
		}
		v.Tolerance = &q.Tolerance
	}
	return v
}
func daily(r request) (any, error) {
	v, err := r.study.DailyPreview(r)
	if err != nil {
		return nil, err
	}
	out := dto.DailyPractice{Completed: v.Completed}
	if q := v.Daily; q != nil {
		out.Daily = &dto.DailyPrompt{Id: q.ID, Subject: q.Subject, Topic: q.Topic, Text: q.Text}
	}
	if set := v.Resume; set != nil {
		out.Resume = &dto.ResumePracticeSet{Id: set.ID, Name: set.Name}
	}
	return out, nil
}
func library(r request) (any, error) {
	l, e := r.study.Library(r)
	if e != nil {
		return nil, e
	}
	out := dto.SetList{Sets: []dto.PracticeSet{}, Mistakes: []dto.LearningQuestion{}, Completed: l.Completed}
	if l.Daily != nil {
		v := question(*l.Daily, true, false)
		out.Daily = &v
	}
	for _, q := range l.Mistakes {
		out.Mistakes = append(out.Mistakes, question(q, true, false))
	}
	for _, s := range l.Sets {
		v := setView(s)
		out.Sets = append(out.Sets, v)
	}
	return out, nil
}
func save(r request) (any, error) {
	v, e := decode[dto.SavePracticeSet](r, "saved")
	if e != nil {
		return nil, e
	}
	return receipt(r.id, r.study.Save(r, r.id, v.Saved))
}
func check(r request) (any, error) {
	v, e := decode[dto.PracticeInput](r, "answer", "daily")
	if e != nil {
		return nil, e
	}
	f, e := r.study.Check(r, r.id, v.Answer, v.Daily)
	return dto.PracticeFeedback{Correct: f.Correct, Solution: f.Solution, Xp: f.XP, Rewards: append([]string{}, f.Rewards...)}, e
}
func bank(r request) (any, error) {
	qs, e := r.study.Bank(r)
	out := dto.QuestionList{Questions: []dto.LearningQuestion{}}
	for _, q := range qs {
		out.Questions = append(out.Questions, question(q, true, true))
	}
	return out, e
}
func createQuestion(r request) (any, error) {
	v, e := decode[dto.QuestionDraft](r)
	if e != nil {
		return nil, e
	}
	q := d.Content{Text: v.Text, Subject: v.Subject, Topic: v.Topic, Kind: v.Kind, Solution: v.Solution, Hint: v.Hint, Answer: v.Answer, Tolerance: v.Tolerance, Rubric: v.Rubric}
	if q.Kind == "choice" {
		for _, o := range v.Options {
			q.Options = append(q.Options, d.Option{Code: o.Code, Text: o.Text})
		}
	}
	return receipt(r.study.CreateQuestion(r, q))
}
func review(r request) (any, error) {
	v, e := decode[dto.QuestionReview](r, "approve", "reason")
	if e != nil {
		return nil, e
	}
	return receipt(r.id, r.study.Review(r, r.id, v.Reason, v.Approve))
}
func createSet(r request) (any, error) {
	v, e := decode[dto.PracticeSetDraft](r)
	if e != nil {
		return nil, e
	}
	return receipt(r.study.PublishSet(r, a.Set{Name: v.Name, Subject: v.Subject, Topic: v.Topic, Goal: v.Goal, Minutes: v.Minutes}, v.Questions))
}
