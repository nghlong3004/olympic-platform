package postgres

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

// Publication holds a single writer lock through commit. Readers see either the old
// snapshot or every delta and award in the new one. Replays return the stored change.
func Publish(ctx context.Context, tx pgx.Tx, actor, id, name, organizer, subject, level string, year int, rated bool, results []domain.Result) (map[string]domain.Change, error) {
	l := ledger{ctx, tx}
	if e := l.lock("publication"); e != nil {
		return nil, e
	}
	ratings := map[string]int{}
	for _, p := range results {
		var n int
		if e := tx.QueryRow(ctx, "SELECT coalesce((SELECT score FROM honors_balances WHERE user_id=$1 AND metric='Rating' AND subject=$2),1200)", p.UserID, subject).Scan(&n); e != nil {
			return nil, e
		}
		ratings[p.UserID] = n
	}
	changes := domain.Rate(results, ratings)
	for _, p := range results {
		user := p.UserID
		cmd, e := tx.Exec(ctx, "INSERT INTO honors_results VALUES($1,$2,$3) ON CONFLICT DO NOTHING", id, user, rated && p.Perfect)
		if e != nil {
			return nil, e
		}
		if !rated || len(results) < 2 {
			changes[user] = domain.Change{Before: ratings[user], After: ratings[user]}
		} else {
			ch := changes[user]
			if cmd.RowsAffected() == 0 {
				e = tx.QueryRow(ctx, "SELECT before_score,before_score+delta FROM honors_points WHERE user_id=$1 AND metric='Rating' AND subject=$2 AND source_key=$3", user, subject, id).Scan(&ch.Before, &ch.After)
				changes[user] = ch
			} else {
				_, e = l.add(user, actor, "Rating", subject, name, id, ch.After-ch.Before, false, nil)
			}
			if e != nil {
				return nil, e
			}
		}
		if cmd.RowsAffected() == 0 {
			continue
		}
		if e = l.grant(user, domain.Rookie); e != nil {
			return nil, e
		}
		if p.Prize != "" {
			c := domain.Claim{Event: name, Organizer: organizer, Category: "Cá nhân", Level: level, Subject: subject, Year: year, Prize: p.Prize, Members: []string{user}}
			var school string
			if e = tx.QueryRow(ctx, "SELECT school,display_name FROM identity_users WHERE id=$1", user).Scan(&school, &c.Recipient); e != nil {
				return nil, e
			}
			award, e := l.verify(actor, user, school, c)
			if e != nil {
				return nil, e
			}
			_, e = tx.Exec(ctx, `INSERT INTO honors_claims(author,school,event_key,event,organizer,category,year,subject,level,prize,recipient,members,status,reviewer,reviewed,award_id,reason)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,ARRAY[$1::uuid],'verified',$12,now(),$13,'Kết quả chính thức')
 ON CONFLICT(author,event_key,(coalesce(team_id,''))) WHERE status<>'revoked' DO UPDATE SET status='verified',reviewer=$12,reviewed=now(),award_id=$13,reason=excluded.reason,level=$9,prize=$10`, user, school, c.Key(), name, organizer, c.Category, year, subject, level, p.Prize, c.Recipient, actor, award)
			if e != nil {
				return nil, e
			}
		}
	}
	if rated && subject == "CAL" && len(results) > 1 {
		return changes, l.leader()
	}
	return changes, nil
}

func (l ledger) verify(actor, owner, school string, c domain.Claim) (string, error) {
	key := c.Key()
	if e := l.lock("event:" + key); e != nil {
		return "", e
	}
	points := domain.Honor(c.Level, c.Prize)
	if points == 0 {
		return "", domain.ErrInvalid
	}
	var id, level, prize string
	e := l.tx.QueryRow(l.ctx, `SELECT id,level,prize FROM honors_awards WHERE event_key=$1 AND NOT revoked
 AND (team_id=$2 OR ($2='' AND team_id IS NULL AND owner_id=$3))`, key, c.Team, owner).Scan(&id, &level, &prize)
	if errors.Is(e, pgx.ErrNoRows) {
		e = l.tx.QueryRow(l.ctx, `INSERT INTO honors_awards(owner_id,school,event_key,event,organizer,category,year,subject,level,prize,team_id)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,nullif($11,'')) RETURNING id`, owner, school, key, c.Event, c.Organizer, c.Category, c.Year, c.Subject, c.Level, c.Prize, c.Team).Scan(&id)
	} else if e == nil && (level != c.Level || prize != c.Prize) {
		return "", domain.ErrConflict
	}
	if e != nil {
		return "", e
	}
	for _, user := range c.Members {
		if e = l.lock("honor:" + user); e != nil {
			return "", e
		}
		txID, err := l.add(user, actor, "Honor", "", c.Event+" · "+c.Prize, "award:"+id, points, false, nil)
		if err != nil {
			return "", err
		}
		if txID == 0 {
			continue
		}
		consent, msg := "accepted", "Bạn được xác thực giải "+c.Prize+" · "+c.Event
		if c.Team != "" {
			consent, msg = "pending", "Mời bạn gắn thẻ thành tích · "+c.Event
		}
		if _, err = l.tx.Exec(l.ctx, `INSERT INTO honors_recipients(award_id,user_id,event_key,transaction_id,consent) VALUES($1,$2,$3,$4,$5)`, id, user, key, txID, consent); err != nil {
			return "", err
		}
		if err = l.notify(user, msg, "/honors/"+id); err != nil {
			return "", err
		}
	}
	return id, nil
}

func (l ledger) revoke(actor, id, reason string) error {
	cmd, e := l.tx.Exec(l.ctx, `UPDATE honors_awards SET revoked=true WHERE id=$1 AND NOT revoked`, id)
	if e != nil || cmd.RowsAffected() == 0 {
		return e
	}
	rows, e := l.tx.Query(l.ctx, `SELECT r.user_id::text,p.id,p.delta,p.source FROM honors_recipients r JOIN honors_points p ON p.id=r.transaction_id WHERE award_id=$1 ORDER BY r.user_id`, id)
	if e != nil {
		return e
	}
	type entry struct {
		User   string
		ID     int64
		Delta  int
		Source string
	}
	entries, e := pgx.CollectRows(rows, pgx.RowToStructByPos[entry])
	if e != nil {
		return e
	}
	for _, p := range entries {
		if e = l.lock("honor:" + p.User); e != nil {
			return e
		}
		if _, e = l.add(p.User, actor, "Honor", "", "Thu hồi · "+p.Source, "revoke:"+id, -p.Delta, false, &p.ID); e != nil {
			return e
		}
		_, e = l.tx.Exec(l.ctx, `UPDATE honors_equipment SET badges=array_remove(badges,'Giải Nhất') WHERE user_id=$1 AND NOT EXISTS
 (SELECT FROM honors_recipients r JOIN honors_awards a ON a.id=r.award_id WHERE r.user_id=$1 AND NOT a.revoked AND a.prize='Nhất')`, p.User)
		if e != nil {
			return e
		}
		if e = l.notify(p.User, "Thu hồi · "+p.Source+" · "+reason, "/points"); e != nil {
			return e
		}
	}
	if _, e = l.tx.Exec(l.ctx, "UPDATE honors_recipients SET revoked=true WHERE award_id=$1", id); e != nil {
		return e
	}
	if _, e = l.tx.Exec(l.ctx, "INSERT INTO honors_history(claim_id,actor,status,reason) SELECT id,$2,'revoked',$3 FROM honors_claims WHERE award_id=$1", id, actor, reason); e != nil {
		return e
	}
	_, e = l.tx.Exec(l.ctx, "UPDATE honors_claims SET status='revoked',reviewer=$2,reason=$3,reviewed=now() WHERE award_id=$1", id, actor, reason)
	return e
}
