package postgres

import (
	"context"
	"errors"
	"strings"

	"github.com/jackc/pgx/v5"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

type ledger struct {
	ctx context.Context
	tx  pgx.Tx
}

func (l ledger) lock(key string) error {
	_, err := l.tx.Exec(l.ctx, "SELECT pg_advisory_xact_lock(hashtextextended($1,123))", "honors:"+key)
	return err
}
func (l ledger) notify(user, message, route string) error {
	_, err := l.tx.Exec(l.ctx, "INSERT INTO community_notifications(user_id,message,route) VALUES ($1,$2,$3)", user, message, route)
	return err
}
func (l ledger) add(user, actor, metric, subject, source, key string, delta int, matrix bool, reversal *int64) (int64, error) {
	var id int64
	err := l.tx.QueryRow(l.ctx, `INSERT INTO honors_points(user_id,actor,metric,subject,source,source_key,before_score,delta,matrix,reversal)
 VALUES($1,$2,$3,$4,$5,$6,coalesce((SELECT score FROM honors_balances WHERE user_id=$1 AND metric=$3 AND subject=$4),CASE WHEN $3='Rating' THEN 1200 ELSE 0 END),$7,$8,$9)
 ON CONFLICT(user_id,metric,subject,source_key) DO NOTHING RETURNING id`, user, actor, metric, subject, source, key, delta, matrix, reversal).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, nil
	}
	return id, err
}
func (l ledger) grant(user, name string) error {
	cmd, e := l.tx.Exec(l.ctx, "INSERT INTO honors_titles(user_id,name) VALUES($1,$2) ON CONFLICT DO NOTHING", user, name)
	if e != nil || cmd.RowsAffected() == 0 {
		return e
	}
	return l.notify(user, "Bạn nhận danh hiệu "+name, "/collection")
}
func (l ledger) stats(user string) (domain.Stats, error) {
	var s domain.Stats
	err := l.tx.QueryRow(l.ctx, `WITH xp AS (SELECT * FROM honors_points WHERE user_id=$1 AND metric='XP'),
 practice AS (SELECT (checked_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date d FROM practice_checks WHERE user_id=$1 UNION SELECT (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date FROM xp WHERE source_key LIKE 'daily:%' OR source_key LIKE 'question:%'),
 days AS (SELECT d-row_number() OVER(ORDER BY d)::int grp FROM practice)
 SELECT p.xp,(SELECT count(*) FROM xp WHERE source_key LIKE 'question:%'),(SELECT count(*) FROM xp WHERE matrix),
 (SELECT count(*) FROM xp WHERE source_key LIKE 'daily:%'),coalesce((SELECT count(*) FROM days GROUP BY grp ORDER BY 1 DESC LIMIT 1),0),
 (SELECT count(*) FROM honors_recipients r JOIN honors_awards a ON a.id=r.award_id WHERE r.user_id=$1 AND NOT a.revoked AND a.prize='Nhất'),
 (SELECT count(*) FROM community_members WHERE user_id=$1),
 (SELECT count(*) FROM honors_results WHERE user_id=$1 AND perfect),
 ARRAY(SELECT name FROM honors_titles WHERE user_id=$1 AND lost IS NULL)
 FROM honors_profiles p WHERE p.user_id=$1`, user).Scan(&s.XP, &s.Solved, &s.Matrix, &s.Daily, &s.Streak, &s.First, &s.Team, &s.Perfect, &s.Titles)
	return s, err
}
func Practice(ctx context.Context, tx pgx.Tx, user, question, topic string, daily bool) (int, []string, error) {
	l := ledger{ctx, tx}
	if e := l.lock(user); e != nil {
		return 0, nil, e
	}
	old, e := l.stats(user)
	if e != nil {
		return 0, nil, e
	}
	total := 0
	id, e := l.add(user, user, "XP", "", "Giải đúng · "+topic, "question:"+question, 10, strings.Contains(strings.ToLower(topic), "ma trận"), nil)
	if e != nil {
		return 0, nil, e
	}
	if id != 0 {
		total += 10
	}
	if daily {
		var day string
		if e = tx.QueryRow(ctx, "SELECT to_char(now() AT TIME ZONE 'Asia/Ho_Chi_Minh','YYYY-MM-DD')").Scan(&day); e != nil {
			return 0, nil, e
		}
		id, e = l.add(user, user, "XP", "", "Thử thách ngày "+day, "daily:"+day, 20, false, nil)
		if e != nil {
			return 0, nil, e
		}
		if id != 0 {
			total += 20
		}
	}
	rewards := []string{}
	next, e := l.stats(user)
	if e != nil {
		return 0, nil, e
	}
	before := old.Items()
	for i, item := range next.Items() {
		if item.Progress >= item.Goal && before[i].Progress < item.Goal {
			rewards = append(rewards, item.Name)
			if item.Name == domain.Matrix {
				if e = l.grant(user, item.Name); e != nil {
					return 0, nil, e
				}
			}
		}
	}
	return total, rewards, nil
}
func Contribution(ctx context.Context, tx pgx.Tx, user, question string) error {
	l := ledger{ctx, tx}
	if e := l.lock(user); e != nil {
		return e
	}
	_, e := l.add(user, user, "XP", "", "Câu đóng góp được duyệt", "contribution:"+question, 30, false, nil)
	return e
}

// ReconcileLeader serializes eligibility changes with publication in the caller's transaction.
func ReconcileLeader(ctx context.Context, tx pgx.Tx) error {
	l := ledger{ctx, tx}
	if err := l.lock("publication"); err != nil {
		return err
	}
	return l.leader()
}

func (l ledger) leader() error {
	var old, next string
	e := l.tx.QueryRow(l.ctx, `WITH current_owner AS (SELECT user_id FROM honors_titles WHERE name=$1 AND lost IS NULL)
 SELECT coalesce((SELECT user_id::text FROM current_owner),''),coalesce((SELECT b.user_id::text FROM honors_balances b
 JOIN identity_users u ON u.id=b.user_id WHERE u.role IN ('student','team_leader') AND b.metric='Rating' AND b.subject='CAL'
 ORDER BY score DESC,(b.user_id IN (SELECT user_id FROM current_owner)) DESC,b.id LIMIT 1),'')`, domain.Leader).Scan(&old, &next)
	if e != nil || old == next {
		return e
	}
	if old != "" {
		if _, e = l.tx.Exec(l.ctx, "UPDATE honors_titles SET lost=clock_timestamp() WHERE name=$1 AND lost IS NULL", domain.Leader); e != nil {
			return e
		}
		if _, e = l.tx.Exec(l.ctx, "UPDATE honors_equipment SET title='' WHERE user_id=$1 AND title=$2", old, domain.Leader); e != nil {
			return e
		}
		if e = l.notify(old, "Bạn đã mất danh hiệu "+domain.Leader, "/collection"); e != nil {
			return e
		}
	}
	if next != "" {
		return l.grant(next, domain.Leader)
	}
	return nil
}
