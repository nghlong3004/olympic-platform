package postgres

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

// now() keeps the assignment, the completion and the XP ledger on the same
// Vietnamese day for the duration of the transaction.
const today = "(now() at time zone 'Asia/Ho_Chi_Minh')::date"

func (s Store) todayPrompt(ctx context.Context, user string) (a.DailyPreview, error) {
	var preview a.DailyPreview
	var prompt a.Prompt
	read := func() error {
		return s.Tx.QueryRow(ctx, `select q.id,q.content->>'subject',q.content->>'topic',q.content->>'text',
   exists (select from practice_completed where day=d.day and user_id=nullif($1,'')::uuid)
   from practice_daily d join learning_questions q on q.id=d.question_id
   where d.day=`+today+` and q.status='approved' and q.content->>'kind'<>'essay'
   and exists(select from learning_sets where questions @> array[q.id])`, user).
			Scan(&prompt.ID, &prompt.Subject, &prompt.Topic, &prompt.Text, &preview.Completed)
	}
	err := read()
	if errors.Is(err, pgx.ErrNoRows) {
		// Only the first viewers of a new day compute candidates. A concurrent
		// winner is visible to the next statement under READ COMMITTED.
		_, err = s.Tx.Exec(ctx, `insert into practice_daily(day,question_id)
    select `+today+`, q.id from learning_questions q
    join (select distinct unnest(questions) as id from learning_sets) published using (id)
    where q.status='approved' and q.content->>'kind'<>'essay'
    order by md5(q.id||`+today+`::text),q.id limit 1
    on conflict (day) do nothing`)
		if err != nil {
			return preview, err
		}
		err = read()
	}
	if errors.Is(err, pgx.ErrNoRows) {
		return preview, nil
	}
	if err != nil {
		return preview, err
	}
	preview.Daily = &prompt
	return preview, nil
}

func (s Store) DailyPreview(ctx context.Context, user string) (a.DailyPreview, error) {
	preview, err := s.todayPrompt(ctx, user)
	if err != nil || user == "" {
		return preview, err
	}
	var resume a.Resume
	err = s.Tx.QueryRow(ctx, `with latest as (
   select distinct on (question_id) question_id,correct,checked_at,id
   from practice_checks where user_id=$1 order by question_id,checked_at desc,id desc
 ), started as (
   select s.id,s.name,s.questions,max(l.checked_at) as touched
   from latest l join learning_sets s on s.questions @> array[l.question_id]
   group by s.id
 )
 select s.id,s.name from started s
 where exists(
   select from unnest(s.questions) n(id)
   join learning_questions q on q.id=n.id
   left join latest l on l.question_id=n.id
   where q.content->>'kind'<>'essay' and l.correct is not true
 )
 order by s.touched desc,s.id limit 1`, user).Scan(&resume.ID, &resume.Name)
	if errors.Is(err, pgx.ErrNoRows) {
		return preview, nil
	}
	if err == nil {
		preview.Resume = &resume
	}
	return preview, err
}

// Private questions become eligible only through the learner's own latest
// incorrect attempt. A correct retry removes this exception.
func (s Store) QuestionForPractice(ctx context.Context, user, id string, daily bool) (d.Question, error) {
	var q d.Question
	if daily {
		preview, err := s.todayPrompt(ctx, user)
		if err != nil {
			return q, err
		}
		if preview.Daily == nil || preview.Daily.ID != id {
			return q, d.Denied
		}
	}
	err := s.Tx.QueryRow(ctx, `select q.id,q.content from learning_questions q
  where q.id=$1 and q.status='approved'
  and (exists(select from learning_sets where questions @> array[q.id])
      or (select not correct from practice_checks where user_id=$2 and question_id=q.id
       order by checked_at desc,id desc limit 1))`, id, user).Scan(&q.ID, &q.Content)
	if errors.Is(err, pgx.ErrNoRows) {
		return q, d.Denied
	}
	return q, err
}
