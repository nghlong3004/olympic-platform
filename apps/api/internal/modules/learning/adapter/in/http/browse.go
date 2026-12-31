package httpadapter

import (
	"strconv"
	"strings"

	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
	dto "olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

func catalog(r request) (any, error) {
	sets, err := r.study.Catalog(r)
	if err != nil {
		return nil, err
	}
	out := dto.PracticeCatalog{Sets: make([]dto.PracticeSummary, len(sets))}
	for i, s := range sets {
		v := dto.PracticeSummary{Id: s.ID, Name: s.Name, Subject: s.Subject, Topic: s.Topic, Source: s.Source, Goal: s.Goal, Minutes: s.Minutes, Saved: s.Saved, Questions: make([]dto.PracticeProgress, len(s.Questions))}
		for j, q := range s.Questions {
			v.Questions[j] = dto.PracticeProgress{Id: q.ID, State: q.State, Kind: q.Kind}
		}
		out.Sets[i] = v
	}
	return out, nil
}

func setView(s a.Set) dto.PracticeSet {
	v := dto.PracticeSet{Id: s.ID, Name: s.Name, Subject: s.Subject, Topic: s.Topic, Source: s.Source, Goal: s.Goal, Minutes: s.Minutes, Saved: s.Saved, Questions: make([]dto.LearningQuestion, len(s.Questions))}
	for i, q := range s.Questions {
		v.Questions[i] = question(q, true, false)
	}
	return v
}

func practiceSet(r request) (any, error) {
	set, err := r.study.PracticeSet(r, r.id)
	if err != nil {
		return nil, err
	}
	return setView(set), nil
}

func round(r request) (any, error) {
	count := 5
	if r.query.Has("count") {
		n, err := strconv.Atoi(r.query.Get("count"))
		if err != nil {
			return nil, d.Invalid
		}
		count = n
	}
	qs, err := r.study.Round(r, r.query.Get("mode"), count)
	if err != nil {
		return nil, err
	}
	out := dto.QuestionList{Questions: make([]dto.LearningQuestion, len(qs))}
	for i, q := range qs {
		out.Questions[i] = question(q, true, false)
	}
	return out, nil
}

func questionPage(r request) (any, error) {
	f := a.BankFilter{Subject: r.query.Get("subject"), Search: r.query.Get("search"), Page: 1}
	if r.query.Has("page") {
		page, err := strconv.Atoi(r.query.Get("page"))
		if err != nil {
			return nil, d.Invalid
		}
		f.Page = page
	}
	for key, flag := range map[string]*bool{"pending": &f.Pending, "available": &f.Available} {
		if !r.query.Has(key) {
			continue
		}
		value := r.query.Get(key)
		if value != "true" && value != "false" {
			return nil, d.Invalid
		}
		*flag = value == "true"
	}
	if ids := r.query.Get("recent"); ids != "" {
		f.Recent = strings.Split(ids, ",")
	}
	v, err := r.study.Page(r, f)
	if err != nil {
		return nil, err
	}
	out := dto.QuestionPage{Questions: make([]dto.LearningQuestion, len(v.Questions)), Size: a.BankPageSize, Total: v.Total, Pending: v.Pending}
	for i, q := range v.Questions {
		out.Questions[i] = question(q, true, true)
	}
	return out, nil
}
