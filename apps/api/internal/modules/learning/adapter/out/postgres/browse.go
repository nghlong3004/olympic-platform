package postgres

import (
	"context"

	"github.com/jackc/pgx/v5"

	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

const latestPractice = `WITH latest AS (
 SELECT DISTINCT ON(question_id) question_id,correct FROM practice_checks
 WHERE user_id=nullif($1,'')::uuid ORDER BY question_id,checked_at DESC,id DESC
) `
const practiceState = `CASE WHEN l.correct THEN 'correct' WHEN NOT l.correct THEN 'wrong' ELSE '' END`
const setFields = `s.id,s.name,s.subject,s.topic,s.source,s.goal,s.minutes,s.questions,
 EXISTS(SELECT FROM saved_sets WHERE set_id=s.id AND user_id=nullif($1,'')::uuid)`

// Read only kind and progress. Question IDs let the roadmap deduplicate shared questions.
func (s Store) Catalog(ctx context.Context, user string) ([]a.Set, error) {
	rows, err := s.Tx.Query(ctx, latestPractice+`SELECT `+setFields+`,
 array_agg(q.content->>'kind' ORDER BY n.pos),array_agg(`+practiceState+` ORDER BY n.pos)
 FROM learning_sets s CROSS JOIN LATERAL unnest(s.questions) WITH ORDINALITY n(id,pos)
 JOIN learning_questions q ON q.id=n.id AND q.status='approved'
 LEFT JOIN latest l ON l.question_id=q.id GROUP BY s.id ORDER BY s.id`, user)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (a.Set, error) {
		var set a.Set
		var ids, kinds, states []string
		err := row.Scan(&set.ID, &set.Name, &set.Subject, &set.Topic, &set.Source, &set.Goal, &set.Minutes, &ids, &set.Saved, &kinds, &states)
		if err != nil {
			return set, err
		}
		if len(ids) != len(kinds) {
			return set, d.Conflict
		}
		set.Questions = make([]d.Question, len(ids))
		for i, id := range ids {
			set.Questions[i] = d.Question{ID: id, State: states[i], Content: d.Content{Kind: kinds[i]}}
		}
		return set, nil
	})
}

func (s Store) PracticeSet(ctx context.Context, user, id string) (a.Set, error) {
	row, err := scanSet(s.Tx.QueryRow(ctx, "SELECT "+setFields+" FROM learning_sets s WHERE s.id=$2", user, id))
	if err != nil {
		return a.Set{}, err
	}
	row.set.Questions, err = s.questions(ctx, latestPractice+`SELECT q.id,q.content,`+practiceState+`
 FROM unnest($2::text[]) WITH ORDINALITY n(id,pos) JOIN learning_questions q ON q.id=n.id
 LEFT JOIN latest l ON l.question_id=q.id WHERE q.status='approved' ORDER BY n.pos`, user, row.ids)
	if err == nil && len(row.set.Questions) != len(row.ids) {
		return a.Set{}, d.Conflict
	}
	return row.set, err
}

func (s Store) questions(ctx context.Context, query string, args ...any) ([]d.Question, error) {
	rows, err := s.Tx.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (d.Question, error) {
		var q d.Question
		err := row.Scan(&q.ID, &q.Content, &q.State)
		return q, err
	})
}

func (s Store) Round(ctx context.Context, user, mode string, count int) ([]d.Question, error) {
	switch mode {
	case "daily":
		preview, err := s.todayPrompt(ctx, user)
		if err != nil || preview.Daily == nil {
			return nil, err
		}
		return s.questions(ctx, latestPractice+`SELECT q.id,q.content,`+practiceState+`
   FROM learning_questions q LEFT JOIN latest l ON q.id=l.question_id WHERE q.id=$2 AND q.status='approved'`, user, preview.Daily.ID)
	case "mistakes":
		return s.questions(ctx, latestPractice+`SELECT q.id,q.content,'wrong' FROM latest l
   JOIN learning_questions q ON l.question_id=q.id WHERE NOT l.correct AND q.status='approved' ORDER BY q.id`, user)
	case "quick":
		return s.questions(ctx, latestPractice+`, published AS (
    SELECT DISTINCT ON(n.id) n.id,s.id set_id,n.pos FROM learning_sets s
    CROSS JOIN LATERAL unnest(s.questions) WITH ORDINALITY n(id,pos) ORDER BY n.id,s.id,n.pos
   )
   SELECT q.id,q.content,`+practiceState+` FROM published p JOIN learning_questions q ON q.id=p.id
   LEFT JOIN latest l ON q.id=l.question_id
   WHERE q.status='approved' AND q.content->>'kind'<>'essay'
   AND NOT EXISTS(SELECT FROM contest_questions x JOIN contests c ON c.id=x.contest_id WHERE x.question_id=q.id AND NOT c.published)
   ORDER BY CASE WHEN NOT l.correct THEN 0 WHEN l.correct THEN 2 ELSE 1 END,p.set_id,p.pos LIMIT $2`, user, count)
	}
	return nil, d.Invalid
}
