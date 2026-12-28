package postgres

import (
	"context"
	"github.com/jackc/pgx/v5"
	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/application"
	exam "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/domain"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
	"strings"
	"time"
)

type Store struct{ Tx pgx.Tx }

func (s Store) Now(ctx context.Context) (time.Time, error) {
	var t time.Time
	e := s.Tx.QueryRow(ctx, "select clock_timestamp()").Scan(&t)
	return t, e
}

const fields = `c.id,c.owner_id::text,c.name,c.subject,c.organizer,c.school,c.level,c.rules,c.rated,c.deadline,c.opens_at,c.closes_at,c.minutes,c.draft,c.published`

func scan(c *exam.Contest) []any {
	return []any{&c.ID, &c.Owner, &c.Name, &c.Subject, &c.Organizer, &c.School, &c.Level, &c.Rules, &c.Rated, &c.Deadline, &c.Open, &c.Close, &c.Minutes, &c.Draft, &c.Published}
}
func (s Store) List(ctx context.Context, user string, manage bool) ([]a.Info, error) {
	rows, e := s.Tx.Query(ctx, `select `+fields+`,
 (c.school='' or c.school=u.school) is true,
 exists(select from contest_registrations where contest_id=c.id and user_id=u.id),
 (select count(*) from contest_registrations where contest_id=c.id),
 case when $2 then (select count(*) from exam_attempts where contest_id=c.id and pending) else 0 end,
 p.choices,p.numbers,p.essays,p.total,coalesce(a.id,''),a.expires_at,a.submitted_at
 from contests c
 left join identity_users u on u.id=nullif($1,'')::uuid
 left join exam_attempts a on a.contest_id=c.id and a.user_id=u.id
 cross join lateral (select count(*) filter(where content->>'kind'='choice') choices,
 count(*) filter(where content->>'kind'='number') numbers,
 count(*) filter(where content->>'kind'='essay') essays,sum(points) total
 from contest_questions x join learning_questions q on q.id=x.question_id where x.contest_id=c.id) p
 where case when $2 then c.owner_id=u.id else not c.draft end order by c.opens_at desc`, user, manage)
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	var out []a.Info
	for rows.Next() {
		var i a.Info
		args := append(scan(&i.Contest), &i.Eligible, &i.Registered, &i.Count, &i.Pending, &i.Choice, &i.Number, &i.Essay, &i.Total, &i.Attempt, &i.Expires, &i.Submitted)
		if e = rows.Scan(args...); e != nil {
			return nil, e
		}
		out = append(out, i)
	}
	return out, rows.Err()
}
func (s Store) Load(ctx context.Context, id, owner string, manage bool) (exam.Contest, []d.Question, error) {
	var c exam.Contest
	var rows pgx.Rows
	var e error
	if a.Mock(id) {
		if manage {
			return c, nil, d.Denied
		}
		c.ID = id
		c.Published = true
		key := strings.TrimPrefix(id, "mock-")
		e = s.Tx.QueryRow(ctx, "select name,minutes from learning_sets where id=$1", key).Scan(&c.Name, &c.Minutes)
		if e != nil {
			return c, nil, e
		}
		rows, e = s.Tx.Query(ctx, `select q.id,q.content,1 from learning_sets s cross join unnest(s.questions) with ordinality as x(id,n)
 join learning_questions q on q.id=x.id where s.id=$1 order by x.n`, key)
	} else {
		lock := " for share"
		if manage {
			lock = " for update"
		}
		e = s.Tx.QueryRow(ctx, "select "+fields+" from contests c where c.id=$1 and not draft"+lock, id).Scan(scan(&c)...)
		if e != nil {
			return c, nil, e
		}
		if manage && c.Owner != owner {
			return c, nil, d.Denied
		}
		rows, e = s.Tx.Query(ctx, `select q.id,q.content,x.points from contest_questions x
 join learning_questions q on q.id=x.question_id where x.contest_id=$1 order by x.position`, id)
	}
	if e != nil {
		return c, nil, e
	}
	defer rows.Close()
	var paper []d.Question
	for rows.Next() {
		var q d.Question
		if e = rows.Scan(&q.ID, &q.Content, &q.Points); e != nil {
			return c, nil, e
		}
		paper = append(paper, q)
	}
	return c, paper, rows.Err()
}
func (s Store) Registered(ctx context.Context, user, id string) (bool, bool, error) {
	var yes, eligible bool
	e := s.Tx.QueryRow(ctx, `select exists(select from contest_registrations where user_id=u.id and contest_id=c.id),c.school='' or c.school=u.school
 from contests c join identity_users u on u.id=$1 where c.id=$2`, user, id).Scan(&yes, &eligible)
	return yes, eligible, e
}
func (s Store) Enroll(ctx context.Context, user, id string, enroll bool) error {
	var valid bool
	e := s.Tx.QueryRow(ctx, "select deadline>clock_timestamp() from contests where id=$1 and not draft for share", id).Scan(&valid)
	if e != nil {
		return e
	}
	if !valid {
		return d.Conflict
	}
	if !enroll {
		_, e = s.Tx.Exec(ctx, "delete from contest_registrations where contest_id=$1 and user_id=$2", id, user)
		return e
	}
	_, ok, e := s.Registered(ctx, user, id)
	if e != nil {
		return e
	}
	if !ok {
		return d.Denied
	}
	_, e = s.Tx.Exec(ctx, `insert into contest_registrations(contest_id,user_id)values($1,$2) on conflict do nothing`, id, user)
	return e
}
func (s Store) New(ctx context.Context, c exam.Contest, paper []d.Question) (string, error) {
	if _, e := s.Tx.Exec(ctx, "select pg_advisory_xact_lock(hashtext('learning:paper'))"); e != nil {
		return "", e
	}
	if !c.Valid() || len(paper) == 0 || len(paper) > 200 {
		return "", d.Invalid
	}
	var id string
	e := s.Tx.QueryRow(ctx, `insert into contests(owner_id,name,subject,organizer,school,level,rules,rated,deadline,opens_at,closes_at,minutes,draft)
 select $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13 where $9::timestamptz>clock_timestamp() returning id`,
		c.Owner, c.Name, c.Subject, c.Organizer, c.School, c.Level, c.Rules, c.Rated, c.Deadline, c.Open, c.Close, c.Minutes, c.Draft).Scan(&id)
	if e == pgx.ErrNoRows {
		return "", d.Invalid
	}
	if e != nil {
		return "", e
	}
	for i, q := range paper {
		if q.Points <= 0 || q.Points > 10000 || exam.Round(q.Points) != q.Points {
			return "", d.Invalid
		}
		tag, e := s.Tx.Exec(ctx, `insert into contest_questions(contest_id,question_id,position,points)
 select $1,q.id,$2,$3 from learning_questions q where q.id=$4 and q.status='approved' and content->>'subject'=$5
 and (q.author=$6 or reviewer=$6 or exists(select from learning_sets where q.id=any(questions)))`, id, i, q.Points, q.ID, c.Subject, c.Owner)
		if e != nil {
			return "", e
		}
		if tag.RowsAffected() != 1 {
			return "", d.Invalid
		}
	}
	return id, nil
}
func (s Store) Open(ctx context.Context, user, id string) error {
	tag, e := s.Tx.Exec(ctx, `update contests set draft=false where owner_id=$1 and id=$2 and deadline>clock_timestamp()`, user, id)
	if e != nil {
		return e
	}
	if tag.RowsAffected() != 1 {
		return d.Conflict
	}
	return nil
}
