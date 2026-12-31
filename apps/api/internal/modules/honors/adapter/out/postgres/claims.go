package postgres

import (
	"context"
	"encoding/base64"
	"errors"
	"log/slog"
	"slices"
	"strings"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

type Store struct {
	DB      *pgxpool.Pool
	Objects application.EvidenceStore
}

func (s Store) Submit(ctx context.Context, user string, c domain.Claim) (string, error) {
	id := c.ID
	var object string
	var committing bool
	err := pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		l := ledger{ctx, tx}
		if e := l.lock("claim:" + user); e != nil {
			return e
		}
		var school string
		if e := tx.QueryRow(ctx, "SELECT school FROM identity_users WHERE id=$1", user).Scan(&school); e != nil {
			return e
		}
		if c.Team != "" {
			var captain string
			var valid bool
			e := tx.QueryRow(ctx, `SELECT captain_id::text,school,(SELECT count(*) FROM community_members WHERE team_id=t.id AND user_id::text=ANY($3::text[]))=cardinality($3::text[])
 FROM community_teams t WHERE id=$1 AND subject=$2`, c.Team, c.Subject, c.Members).Scan(&captain, &school, &valid)
			if e != nil {
				return e
			}
			if !valid || captain != user && (len(c.Members) != 1 || c.Members[0] != user) {
				return domain.ErrForbidden
			}
		}
		var existing, existingStatus string
		e := tx.QueryRow(ctx, `SELECT id,status FROM honors_claims WHERE author=$1 AND event_key=$2 AND coalesce(team_id,'')=$3 AND status<>'revoked'`, user, c.Key(), c.Team).Scan(&existing, &existingStatus)
		if e == nil && (id != existing || existingStatus != "rejected") {
			id = existing
			return nil
		}
		if e != nil && !errors.Is(e, pgx.ErrNoRows) {
			return e
		}
		args := []any{user, school, c.Key(), c.Event, c.Organizer, c.Category, c.Year, c.Subject, c.Level, c.Prize, c.Recipient, c.Team, c.Members}
		if id == "" {
			e = tx.QueryRow(ctx, `INSERT INTO honors_claims(author,school,event_key,event,organizer,category,year,subject,level,prize,recipient,team_id,members)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,nullif($12,''),$13::text[]::uuid[]) RETURNING id`, args...).Scan(&id)
		} else {
			e = tx.QueryRow(ctx, `UPDATE honors_claims SET school=$2,event_key=$3,event=$4,organizer=$5,category=$6,year=$7,subject=$8,level=$9,prize=$10,
 recipient=$11,team_id=nullif($12,''),members=$13::text[]::uuid[],status='pending',submitted=now(),reviewer=NULL,reviewed=NULL,reason=''
 WHERE author=$1 AND id=$14 AND status='rejected' RETURNING id`, append(args, id)...).Scan(&id)
		}
		if e != nil {
			return e
		}
		if _, e = tx.Exec(ctx, "INSERT INTO honors_evidence_archive(claim_id,evidence) SELECT claim_id,evidence FROM honors_evidence WHERE claim_id=$1", id); e != nil {
			return e
		}
		if s.Objects != nil && strings.HasPrefix(c.Evidence, "data:") {
			_, payload, _ := strings.Cut(c.Evidence, ",")
			b, err := base64.StdEncoding.DecodeString(payload)
			if err != nil {
				return domain.ErrInvalid
			}
			object = "evidence/" + uuid.NewString()
			if e = s.Objects.Put(ctx, object, b); e != nil {
				return e
			}
			c.Evidence = "s3:" + object
		}
		if _, e = tx.Exec(ctx, "INSERT INTO honors_evidence VALUES($1,$2) ON CONFLICT(claim_id) DO UPDATE SET evidence=excluded.evidence", id, c.Evidence); e != nil {
			return e
		}
		_, e = tx.Exec(ctx, "INSERT INTO honors_history(claim_id,actor,status,reason) VALUES($1,$2,'pending','')", id, user)
		committing = e == nil
		return e
	})
	// A failed COMMIT may have reached the database. Do not remove the
	// referenced object unless rollback is certain.
	if err != nil && object != "" && (!committing || errors.Is(err, pgx.ErrTxCommitRollback)) {
		if e := s.Objects.Delete(context.WithoutCancel(ctx), object); e != nil {
			slog.Warn("failed to remove rolled-back evidence object", "object", object)
		}
	}
	return id, translate(err)
}

const authorized = `(viewer.role='admin' OR (viewer.role='school_representative' AND viewer.school<>'' AND viewer.school=c.school))`

func (s Store) Review(ctx context.Context, user, id string, r domain.Review) error {
	err := pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		l := ledger{ctx, tx}
		if e := l.lock("publication"); e != nil {
			return e
		}
		var c domain.Claim
		var status, author, owner, school, award, role, revision string
		e := tx.QueryRow(ctx, `SELECT c.event,c.organizer,c.year,c.category,c.subject,c.level,c.prize,coalesce(c.team_id,''),c.members::text[],c.status,c.author::text,
 coalesce(t.captain_id,c.author)::text,c.school,coalesce(c.award_id,''),viewer.role FROM honors_claims c JOIN identity_users viewer ON viewer.id=$1
 LEFT JOIN community_teams t ON t.id=c.team_id WHERE c.id=$2 AND `+authorized+` FOR UPDATE OF c`, user, id).Scan(&c.Event, &c.Organizer, &c.Year, &c.Category, &c.Subject, &c.Level, &c.Prize, &c.Team, &c.Members, &status, &author, &owner, &school, &award, &role)
		if e != nil {
			return e
		}
		// Read the revision after locking, so a concurrent resubmission cannot
		// attach this decision to evidence the reviewer has not inspected.
		if e = tx.QueryRow(ctx, "SELECT (count(*)+1)::text FROM honors_evidence_archive WHERE claim_id=$1", id).Scan(&revision); e != nil {
			return e
		}
		if r.Revision != revision {
			return domain.ErrStale
		}
		if r.Decision == status {
			return nil
		}
		if r.Decision == "revoked" {
			if role != "admin" || status != "verified" {
				return domain.ErrForbidden
			}
			return l.revoke(user, award, r.Reason)
		}
		if status != "pending" {
			return domain.ErrConflict
		}
		if author == user || slices.Contains(c.Members, user) {
			return domain.ErrForbidden
		}
		if r.Decision == "verified" {
			for _, member := range r.Members {
				if !slices.Contains(c.Members, member) {
					return domain.ErrInvalid
				}
			}
			c.Members = slices.Compact(r.Members)
			award, e = l.verify(user, owner, school, c)
			if e != nil {
				return e
			}
		}
		if _, e = tx.Exec(ctx, `UPDATE honors_claims SET status=$2,reviewer=$3,reason=$4,reviewed=now(),award_id=nullif($5,'') WHERE id=$1`, id, r.Decision, user, r.Reason, award); e != nil {
			return e
		}
		if _, e = tx.Exec(ctx, "INSERT INTO honors_history(claim_id,actor,status,reason) VALUES($1,$2,$3,$4)", id, user, r.Decision, r.Reason); e != nil {
			return e
		}
		message := "Hồ sơ bị từ chối · " + r.Reason
		if award != "" {
			message = "Hồ sơ đã xác thực · " + c.Event
		}
		return l.notify(author, message, "/claims?sent="+id)
	})
	return translate(err)
}
func (s Store) Evidence(ctx context.Context, user, id string) (string, error) {
	var evidence string
	e := s.DB.QueryRow(ctx, `SELECT e.evidence FROM honors_evidence e JOIN honors_claims c ON c.id=e.claim_id JOIN identity_users viewer ON viewer.id=$1 WHERE c.id=$2 AND (c.author=$1 OR `+authorized+")", user, id).Scan(&evidence)
	if e != nil {
		return "", translate(e)
	}
	if key, ok := strings.CutPrefix(evidence, "s3:"); ok {
		if s.Objects == nil || !strings.HasPrefix(key, "evidence/") {
			return "", errors.New("missing evidence store")
		}
		b, err := s.Objects.Get(ctx, key)
		if err != nil {
			return "", err
		}
		return domain.EncodeEvidence(b)
	}
	return evidence, nil
}
func (s Store) Tag(ctx context.Context, user, id string, accept bool) error {
	consent := "declined"
	if accept {
		consent = "accepted"
	}
	cmd, e := s.DB.Exec(ctx, "UPDATE honors_recipients SET consent=$3 WHERE user_id=$1 AND award_id=$2 AND consent IN ('pending',$3) AND NOT revoked", user, id, consent)
	if e == nil && cmd.RowsAffected() == 0 {
		return domain.ErrForbidden
	}
	return e
}
func (s Store) Collection(ctx context.Context, user string, save *domain.Equipment) (domain.Collection, error) {
	var c domain.Collection
	e := pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		l := ledger{ctx, tx}
		if save != nil {
			if e := l.lock("publication"); e != nil {
				return e
			}
		}
		stats, e := l.stats(user)
		if e != nil {
			return e
		}
		c.Items = stats.Items()
		if save != nil {
			if !save.Valid(c.Items) {
				return domain.ErrInvalid
			}
			_, e = tx.Exec(ctx, `INSERT INTO honors_equipment VALUES($1,$2,$3,$4) ON CONFLICT(user_id) DO UPDATE SET title=$2,frame=$3,badges=$4`, user, save.Title, save.Frame, save.Badges)
			if e != nil {
				return e
			}
		}
		return tx.QueryRow(ctx, `SELECT title,frame,badges,ARRAY(SELECT name||' · Nhận '||to_char(acquired AT TIME ZONE 'Asia/Ho_Chi_Minh','DD/MM/YYYY HH24:MI')||
 coalesce(' · Mất '||to_char(lost AT TIME ZONE 'Asia/Ho_Chi_Minh','DD/MM/YYYY HH24:MI'),'') FROM honors_titles WHERE user_id=$1 ORDER BY id DESC)
 FROM honors_profiles WHERE user_id=$1`, user).Scan(&c.Equipped.Title, &c.Equipped.Frame, &c.Equipped.Badges, &c.History)
	})
	return c, translate(e)
}
