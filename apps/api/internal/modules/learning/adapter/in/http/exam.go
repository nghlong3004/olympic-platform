package httpadapter

import (
	"time"

	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/application"
	exam "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/domain"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
	dto "olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

func stamp(t time.Time) string { return t.UTC().Format(time.RFC3339Nano) }
func optional(t *time.Time) *string {
	if t == nil {
		return nil
	}
	v := stamp(*t)
	return &v
}
func contests(manage bool) endpoint {
	return func(r request) (any, error) {
		list, e := r.exam.List(r, manage)
		if e != nil {
			return nil, e
		}
		now, e := r.exam.Now(r)
		if e != nil {
			return nil, e
		}
		out := dto.ContestList{Contests: []dto.ContestInfo{}, Now: stamp(now)}
		if manage {
			pending, err := r.study.PendingQuestions(r)
			if err != nil {
				return nil, err
			}
			out.PendingQuestions = &pending
		}
		for _, c := range list {
			v := dto.ContestInfo{Id: c.ID, Spec: dto.ExamSpec{Name: c.Name, Subject: c.Subject, Organizer: c.Organizer, Level: c.Level, School: c.School, Rated: c.Rated, Minutes: c.Minutes, Rules: c.Rules, Open: stamp(c.Open), Close: stamp(c.Close), Deadline: stamp(c.Deadline)}, Published: c.Published, Draft: c.Draft, Eligible: c.Eligible, Registered: c.Registered, Count: c.Count, Total: c.Total, Choice: c.Choice, Number: c.Number, Essay: c.Essay, Pending: c.Pending}
			if c.Attempt != "" {
				v.Attempt = &c.Attempt
				v.Expires = optional(c.Expires)
				v.Submitted = optional(c.Submitted)
				if c.Submitted == nil && !now.Before(*c.Expires) {
					v.Submitted = v.Expires
				}
			}
			out.Contests = append(out.Contests, v)
		}
		return out, nil
	}
}
func createContest(r request) (any, error) {
	v, e := decode[dto.ContestDraft](r, "spec", "paper", "draft")
	if e != nil {
		return nil, e
	}
	s := v.Spec
	c := exam.Contest{Name: s.Name, Subject: s.Subject, Organizer: s.Organizer, School: s.School, Level: s.Level, Rated: s.Rated, Rules: s.Rules, Minutes: s.Minutes, Draft: v.Draft}
	c.Open, e = time.Parse(time.RFC3339, s.Open)
	if e != nil {
		return nil, d.Invalid
	}
	c.Close, e = time.Parse(time.RFC3339, s.Close)
	if e != nil {
		return nil, d.Invalid
	}
	c.Deadline, e = time.Parse(time.RFC3339, s.Deadline)
	if e != nil {
		return nil, d.Invalid
	}
	var paper []d.Question
	for _, q := range v.Paper {
		paper = append(paper, d.Question{ID: q.Id, Points: q.Points})
	}
	return receipt(r.exam.New(r, c, paper))
}
func openContest(r request) (any, error) { return receipt(r.id, r.exam.Open(r, r.id)) }
func enroll(r request) (any, error) {
	v, e := decode[dto.ContestEnrollment](r, "registered")
	if e != nil {
		return nil, e
	}
	return receipt(r.id, r.exam.Enroll(r, r.id, v.Registered))
}
func start(r request) (any, error) { return receipt(r.exam.Start(r, r.id)) }
func answers(v exam.Attempt) []dto.ExamAnswer {
	out := []dto.ExamAnswer{}
	for _, ans := range v.Answers {
		out = append(out, dto.ExamAnswer{Id: ans.ID, Value: ans.Value, Flagged: ans.Flagged})
	}
	return out
}
func room(r request) (any, error) {
	t, e := r.exam.Current(r, r.id)
	if e != nil {
		return nil, e
	}
	v := t.Attempt
	out := dto.ExamRoom{Attempt: v.ID, Name: t.Contest.Name, Revision: v.Revision, Expires: stamp(v.Expires), Now: stamp(t.Now), Questions: []dto.LearningQuestion{}, Answers: answers(v), Submitted: optional(v.Submitted)}
	if v.Submitted == nil {
		for _, q := range t.Paper {
			out.Questions = append(out.Questions, question(q, false, false))
		}
	}
	return out, nil
}
func update(submit bool) endpoint {
	return func(r request) (any, error) {
		v, e := decode[dto.ExamDraft](r, "attempt", "revision", "answers")
		if e != nil {
			return nil, e
		}
		answers := []exam.Answer{}
		for _, ans := range v.Answers {
			answers = append(answers, exam.Answer{ID: ans.Id, Value: ans.Value, Flagged: ans.Flagged})
		}
		return receipt(v.Attempt, r.exam.Update(r, r.id, v.Attempt, v.Revision, answers, submit))
	}
}
func board(manage bool) endpoint {
	return func(r request) (any, error) {
		b, e := r.exam.Read(r, r.id, manage)
		if e != nil {
			return nil, e
		}
		c := b.Contest
		out := dto.ExamBoard{Name: c.Name, Now: stamp(b.Now), Close: stamp(c.Close), Total: b.Total, Rated: c.Rated, Published: c.Published, Entries: []dto.ExamReview{}, Questions: []dto.LearningQuestion{}}
		for _, v := range b.Attempts {
			if v.Submitted == nil {
				continue
			}
			if c.Published && !a.Mock(r.id) && !manage {
				out.Entries = append(out.Entries, dto.ExamReview{Name: &v.Name, UserId: &v.User, Score: &v.Score, Rank: v.Rank, Prize: &v.Prize})
			}
			if v.User != r.ID && !manage {
				continue
			}
			rec := dto.ExamReview{Attempt: v.ID, Submitted: stamp(*v.Submitted), Answered: v.Answered(), Pending: v.Pending}
			if manage || c.Published {
				ans := answers(v)
				marks := []dto.ExamMark{}
				for _, m := range v.Marks {
					marks = append(marks, dto.ExamMark{Id: m.ID, Score: m.Score, Comment: m.Comment})
				}
				rec.Answers = &ans
				rec.Marks = &marks
				rec.Score = &v.Score
				rec.Rank = v.Rank
				rec.Before = v.Before
				rec.After = v.After
				rec.Prize = &v.Prize
				if manage {
					rec.UserId = &v.User
					rec.Name = &v.Name
				}
			}
			if manage {
				out.Entries = append(out.Entries, rec)
			} else {
				out.Mine = &rec
			}
		}
		if manage || c.Published && out.Mine != nil {
			for _, q := range b.Paper {
				out.Questions = append(out.Questions, question(q, false, true))
			}
		}
		if !manage && !c.Published && out.Mine == nil {
			return nil, d.Missing
		}
		return out, nil
	}
}
func grade(r request) (any, error) {
	v, e := decode[dto.ExamGrade](r, "attempt", "marks")
	if e != nil {
		return nil, e
	}
	var marks []exam.Mark
	for _, m := range v.Marks {
		marks = append(marks, exam.Mark{ID: m.Id, Score: m.Score, Comment: m.Comment})
	}
	return receipt(v.Attempt, r.exam.Grade(r, r.id, v.Attempt, v.Prize, marks))
}
func publish(r request) (any, error) {
	v, e := decode[dto.ExamPublication](r, "count")
	if e != nil {
		return nil, e
	}
	return receipt(r.id, r.exam.Publish(r, r.id, v.Count))
}
func appeal(r request) (any, error) {
	v, e := decode[dto.SubmissionAppeal](r)
	if e != nil {
		return nil, e
	}
	return receipt(r.id, r.exam.Appeal(r, r.id, v.Question, v.Reason))
}
func appeals(r request) (any, error) {
	rows, e := r.exam.Appeals(r)
	out := dto.ExamAppeals{Appeals: []dto.ExamAppeal{}}
	for _, p := range rows {
		out.Appeals = append(out.Appeals, dto.ExamAppeal{Id: p.ID, Attempt: p.Attempt, Name: p.Name, Question: p.Question, Reason: p.Reason, Student: p.Student, Answer: p.Answer, Comment: p.Comment, Referral: p.Referral})
	}
	return out, e
}
func respond(r request) (any, error) {
	v, e := decode[dto.ExamResponse](r)
	if e != nil {
		return nil, e
	}
	return receipt(r.id, r.exam.Respond(r, r.id, v.Message, v.Refer != nil && *v.Refer))
}
