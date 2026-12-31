package postgres

import (
	"context"

	"github.com/jackc/pgx/v5"
	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

type setRow struct {
	set a.Set
	ids []string
}

func scanSet(row pgx.Row) (setRow, error) {
	var r setRow
	set := &r.set
	err := row.Scan(&set.ID, &set.Name, &set.Subject, &set.Topic, &set.Source, &set.Goal, &set.Minutes, &r.ids, &set.Saved)
	return r, err
}

func (s Store) Library(ctx context.Context, user string) (a.Library, error) {
	var l a.Library
	preview, err := s.todayPrompt(ctx, user)
	if err != nil {
		return l, err
	}
	l.Completed = preview.Completed

	// Read the sets first. A set published concurrently must never appear
	// with empty questions because its questions weren't in an earlier read.
	rows, err := s.Tx.Query(ctx, `select id,name,subject,topic,source,goal,minutes,questions,
 exists(select from saved_sets where set_id=s.id and user_id=nullif($1,'')::uuid)
 from learning_sets s order by id`, user)
	if err != nil {
		return l, err
	}
	sets, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (setRow, error) { return scanSet(row) })
	if err != nil {
		return l, err
	}
	rows, err = s.Tx.Query(ctx, `with latest as (
 select distinct on(question_id) question_id, correct from practice_checks
 where user_id=nullif($1,'')::uuid order by question_id,checked_at desc,id desc)
 select q.id,q.content,case when l.correct then 'correct' when not l.correct then 'wrong' else '' end
 from learning_questions q left join latest l on q.id=l.question_id
 left join (select distinct unnest(questions) id from learning_sets) published on published.id=q.id
 where q.status='approved' and (published.id is not null or not l.correct) order by q.id`, user)
	if err != nil {
		return l, err
	}
	defer rows.Close()
	bank := map[string]d.Question{}
	for rows.Next() {
		var q d.Question
		if err = rows.Scan(&q.ID, &q.Content, &q.State); err != nil {
			return l, err
		}
		bank[q.ID] = q
		if preview.Daily != nil && preview.Daily.ID == q.ID {
			l.Daily = &q
		}
		if q.State == "wrong" {
			l.Mistakes = append(l.Mistakes, q)
		}
	}
	if rows.Err() != nil {
		return l, rows.Err()
	}
	for _, row := range sets {
		set := row.set
		set.Questions = make([]d.Question, 0, len(row.ids))
		for _, id := range row.ids {
			q, ok := bank[id]
			if !ok {
				return a.Library{}, d.Conflict
			}
			set.Questions = append(set.Questions, q)
		}
		l.Sets = append(l.Sets, set)
	}
	return l, nil
}
