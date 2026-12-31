package postgres

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors"
	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

type Store struct{ Tx pgx.Tx }

func (s Store) Record(ctx context.Context, user, id string, correct, daily bool) error {
	_, e := s.Tx.Exec(ctx, "insert into practice_checks(user_id,question_id,correct) values($1,$2,$3)", user, id, correct)
	if e == nil && correct && daily {
		_, e = s.Tx.Exec(ctx, `insert into practice_completed(day,user_id) values((now() at time zone 'Asia/Ho_Chi_Minh')::date,$1) on conflict do nothing`, user)
	}
	return e
}

func (s Store) Reward(ctx context.Context, user string, q d.Question, daily bool) (int, []string, error) {
	return honors.Practice(ctx, s.Tx, user, q.ID, q.Topic, daily)
}

func (s Store) Save(ctx context.Context, user, id string, save bool) error {
	if !save {
		_, e := s.Tx.Exec(ctx, "delete from saved_sets where user_id=$1 and set_id=$2", user, id)
		return e
	}
	_, e := s.Tx.Exec(ctx, "insert into saved_sets(user_id,set_id) values($1,$2) on conflict do nothing", user, id)
	return e
}

func (s Store) PendingQuestions(ctx context.Context) (int, error) {
	var count int
	err := s.Tx.QueryRow(ctx, "select count(*) from learning_questions where status='pending'").Scan(&count)
	return count, err
}

const bankQuery = `with published as (
   select distinct unnest(questions) as id from learning_sets
 ), exams as (
   select x.question_id as id, bool_or(not c.published) as reserved, bool_or(c.published) as used
   from contest_questions x join contests c on c.id=x.contest_id group by x.question_id
 )
 select q.id,q.content,q.status='pending',coalesce(e.reserved,false),
        q.reviewer is not null or p.id is not null or coalesce(e.used,false)
 from learning_questions q
 left join published p on p.id=q.id left join exams e on e.id=q.id
 where (q.status='pending' or (q.status='approved' and (q.author=$1 or q.reviewer=$1 or p.id is not null)))`

func (s Store) Bank(ctx context.Context, owner string) ([]d.Question, error) {
	rows, e := s.Tx.Query(ctx, bankQuery+`
 order by q.status desc,q.id`, owner)
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	bank := []d.Question{}
	for rows.Next() {
		var q d.Question
		if e = rows.Scan(&q.ID, &q.Content, &q.Pending, &q.Reserved, &q.PreviouslySeen); e != nil {
			return nil, e
		}
		bank = append(bank, q)
	}
	return bank, rows.Err()
}

func (s Store) CreateQuestion(ctx context.Context, actor a.Actor, q d.Content) (string, error) {
	status := "pending"
	if actor.Role == "lecturer" {
		status = "approved"
	}
	var id string
	e := s.Tx.QueryRow(ctx, "insert into learning_questions(author,status,content) values($1,$2,$3) returning id", actor.ID, status, q).Scan(&id)
	return id, e
}

func (s Store) Notify(ctx context.Context, user, text, route string) error {
	_, e := s.Tx.Exec(ctx, "insert into community_notifications(user_id,message,route) values($1,$2,$3)", user, text, route)
	return e
}

func (s Store) Review(ctx context.Context, reviewer, id, reason string, approve bool) error {
	status, msg := "rejected", "Câu hỏi bị từ chối. "+reason
	if approve {
		status, msg = "approved", "Câu hỏi được duyệt. Bạn nhận 30 XP."
	}
	var author string
	e := s.Tx.QueryRow(ctx, `update learning_questions set status=$1,reason=$2,reviewer=$3
 where id=$4 and status='pending' and author<>$3 returning author::text`, status, reason, reviewer, id).Scan(&author)
	if errors.Is(e, pgx.ErrNoRows) {
		return d.Conflict
	}
	if e != nil {
		return e
	}
	if approve {
		if e = honors.Contribution(ctx, s.Tx, author, id); e != nil {
			return e
		}
	}
	return s.Notify(ctx, author, msg, "/practice")
}

// PublishSet uses the same transaction lock as contest creation so a private
// question cannot become public while a lecturer is assigning it to an exam.
func (s Store) PublishSet(ctx context.Context, teacher string, set a.Set, ids []string) (string, error) {
	if _, e := s.Tx.Exec(ctx, "select pg_advisory_xact_lock(hashtext('learning:paper'))"); e != nil {
		return "", e
	}
	var count int
	e := s.Tx.QueryRow(ctx, `select count(*) from learning_questions q
 where q.id=any($1) and q.status='approved' and q.content->>'subject'=$2
 and (q.author=$3 or q.reviewer=$3 or exists(select from learning_sets where questions @> array[q.id]))
 and not exists(select from contest_questions x join contests c on c.id=x.contest_id
 where x.question_id=q.id and not c.published)`, ids, set.Subject, teacher).Scan(&count)
	if e != nil {
		return "", e
	}
	if count != len(ids) {
		return "", d.Invalid
	}
	var id string
	e = s.Tx.QueryRow(ctx, `insert into learning_sets(id,name,subject,topic,source,goal,minutes,questions)
 select gen_random_uuid()::text,$1,$2,$3,display_name,$4,$5,$6 from identity_users where id=$7 returning id`, set.Name, set.Subject, set.Topic, set.Goal, set.Minutes, ids, teacher).Scan(&id)
	return id, e
}
