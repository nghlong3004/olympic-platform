package postgres

import (
	"context"
	"strings"
	"time"

	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/application"
	exam "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/domain"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors"
	learning "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

func (s Store) Attempts(ctx context.Context, id, user string) ([]exam.Attempt, error) {
	clause := "where a.contest_id=$1 and ($2='' or a.user_id=nullif($2,'')::uuid) order by a.score desc,a.id"
	if a.Mock(id) {
		id = strings.TrimPrefix(id, "mock-")
		clause = "where a.set_id=$1 and a.user_id=nullif($2,'')::uuid order by started_at desc limit 1"
	}
	rows, e := s.Tx.Query(ctx, `select a.id,a.user_id::text,u.display_name,a.prize,a.revision,a.started_at,a.expires_at,a.submitted_at,
 a.answers,a.marks,a.pending,a.score,a.rank,a.before_rating,a.after_rating
 from exam_attempts a join identity_users u on u.id=a.user_id `+clause+" for update of a", id, user)
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	var out []exam.Attempt
	for rows.Next() {
		var v exam.Attempt
		if e = rows.Scan(&v.ID, &v.User, &v.Name, &v.Prize, &v.Revision, &v.Started, &v.Expires, &v.Submitted, &v.Answers, &v.Marks, &v.Pending, &v.Score, &v.Rank, &v.Before, &v.After); e != nil {
			return nil, e
		}
		out = append(out, v)
	}
	return out, rows.Err()
}
func (s Store) Create(ctx context.Context, user, id string, expires time.Time) (string, error) {
	var contest, set, attempt string
	if a.Mock(id) {
		set = strings.TrimPrefix(id, "mock-")
	} else {
		contest = id
	}
	e := s.Tx.QueryRow(ctx, `insert into exam_attempts(user_id,contest_id,set_id,expires_at)
 values($1,nullif($2,''),nullif($3,''),$4) returning id`, user, contest, set, expires).Scan(&attempt)
	return attempt, e
}
func (s Store) Save(ctx context.Context, v exam.Attempt) error {
	_, e := s.Tx.Exec(ctx, `update exam_attempts set answers=$1,marks=$2,revision=$3,submitted_at=$4,pending=$5,score=$6,prize=$7 where id=$8`,
		v.Answers, v.Marks, v.Revision, v.Submitted, v.Pending, v.Score, v.Prize, v.ID)
	return e
}
func (s Store) Record(ctx context.Context, v exam.Attempt, paper []d.Question) error {
	for i, m := range v.Marks {
		if paper[i].Kind == "essay" {
			continue
		}
		_, e := s.Tx.Exec(ctx, `insert into practice_checks(user_id,question_id,correct,checked_at) values($1,$2,$3,$4)`, v.User, m.ID, m.Score != nil && *m.Score == paper[i].Points, v.Submitted)
		if e != nil {
			return e
		}
	}
	return nil
}
func (s Store) Publish(ctx context.Context, b a.Board) error {
	c := b.Contest
	results := []honors.Result{}
	for _, v := range b.Attempts {
		results = append(results, honors.Result{UserID: v.User, Score: v.Score, Perfect: v.Score == b.Total, Prize: v.Prize})
	}
	changes, e := honors.Publish(ctx, s.Tx, c.Owner, c.ID, c.Name, c.Organizer, c.Subject, c.Level, c.Open.In(learning.Vietnam).Year(), c.Rated, results)
	if e != nil {
		return e
	}
	_, e = s.Tx.Exec(ctx, `with ranked as (select id,rank() over(order by score desc) as place from exam_attempts where contest_id=$1)
 update exam_attempts a set rank=r.place from ranked r where a.id=r.id`, c.ID)
	if e != nil {
		return e
	}
	for _, v := range b.Attempts {
		if ch, ok := changes[v.User]; ok {
			_, e = s.Tx.Exec(ctx, "update exam_attempts set before_rating=$1,after_rating=$2 where id=$3", ch.Before, ch.After, v.ID)
			if e != nil {
				return e
			}
		}
		if e = s.Record(ctx, v, b.Paper); e != nil {
			return e
		}
		_, e = s.Tx.Exec(ctx, `insert into community_notifications(user_id,message,route)values($1,$2,$3)`, v.User, "Đã có kết quả "+c.Name, "/results/"+c.ID)
		if e != nil {
			return e
		}
	}
	_, e = s.Tx.Exec(ctx, "update contests set published=true where id=$1", c.ID)
	return e
}
func (s Store) Appeal(ctx context.Context, user, id, q, reason string) error {
	if !d.Text(reason, 3000) {
		return d.Invalid
	}
	tag, e := s.Tx.Exec(ctx, `insert into exam_appeals(attempt_id,question_id,reason)
 select a.id,x.question_id,$4 from exam_attempts a join contests c on c.id=a.contest_id
 join contest_questions x on x.contest_id=c.id where a.user_id=$1 and c.id=$2 and x.question_id=$3 and c.published`, user, id, q, reason)
	if e != nil {
		return e
	}
	if tag.RowsAffected() != 1 {
		return d.Denied
	}
	return nil
}

type Appeal = a.Appeal

func (s Store) Appeals(ctx context.Context, user string, admin bool) ([]Appeal, error) {
	rows, e := s.Tx.Query(ctx, `select p.id,c.name,a.id,q.content->>'text',p.reason,u.display_name,
 coalesce((select x->>'value' from jsonb_array_elements(a.answers) x where x->>'id'=p.question_id),''),
 coalesce((select x->>'comment' from jsonb_array_elements(a.marks) x where x->>'id'=p.question_id),'')
,coalesce(p.referral,'') from exam_appeals p
 join exam_attempts a on a.id=p.attempt_id join learning_questions q on q.id=p.question_id
 join identity_users u on u.id=a.user_id join contests c on c.id=a.contest_id where p.response is null and ($1 or (p.referral is not null and c.owner_id=$2)) order by c.opens_at,p.id`, admin, user)
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	var out []Appeal
	for rows.Next() {
		var p Appeal
		if e = rows.Scan(&p.ID, &p.Name, &p.Attempt, &p.Question, &p.Reason, &p.Student, &p.Answer, &p.Comment, &p.Referral); e != nil {
			return nil, e
		}
		out = append(out, p)
	}
	return out, rows.Err()
}
func (s Store) Respond(ctx context.Context, user, id, message string, admin, refer bool) error {
	if !d.Text(message, 3000) {
		return d.Invalid
	}
	if refer {
		if !admin {
			return d.Denied
		}
		var owner string
		err := s.Tx.QueryRow(ctx, `update exam_appeals p set referral=$1,referrer=$2,referred_at=clock_timestamp()
 from exam_attempts a join contests c on c.id=a.contest_id where p.id=$3 and p.attempt_id=a.id and p.response is null and p.referral is null returning c.owner_id::text`, message, user, id).Scan(&owner)
		if err != nil {
			return err
		}
		_, err = s.Tx.Exec(ctx, `insert into community_notifications(user_id,message,route)values($1,'Có khiếu nại bài thi cần xem lại','/manage/appeals')`, owner)
		return err
	}
	var student, contest string
	e := s.Tx.QueryRow(ctx, `update exam_appeals p set response=$1,resolver=$2,resolved_at=clock_timestamp() from exam_attempts a join contests c on c.id=a.contest_id where p.id=$3 and p.attempt_id=a.id and p.response is null and ($4 or (p.referral is not null and c.owner_id=$2)) returning a.user_id::text,a.contest_id`, message, user, id, admin).Scan(&student, &contest)
	if e != nil {
		return e
	}
	_, e = s.Tx.Exec(ctx, "insert into community_notifications(user_id,message,route)values($1,$2,$3)", student, "Phản hồi khiếu nại. "+message, "/results/"+contest)
	return e
}
