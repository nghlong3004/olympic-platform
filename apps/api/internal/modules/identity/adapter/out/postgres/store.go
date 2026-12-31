package postgres

import (
	"context"
	"crypto/hmac"
	"errors"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/postgres/directory"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

type Store struct {
	DB          *pgxpool.Pool
	RoleChanged func(context.Context, pgx.Tx) error
}

func (s Store) Allow(ctx context.Context, key []byte, limit int) error {
	var hits int
	err := s.DB.QueryRow(ctx, `INSERT INTO identity_limits AS l (bucket,hits,until_at)
		VALUES ($1,1,now()+interval '15 minutes') ON CONFLICT(bucket) DO UPDATE SET
		hits=CASE WHEN l.until_at<=now() THEN 1 ELSE l.hits+1 END,
		until_at=CASE WHEN l.until_at<=now() THEN excluded.until_at ELSE l.until_at END
		RETURNING hits`, key).Scan(&hits)
	if err != nil {
		return err
	}
	if hits > limit {
		return domain.ErrLimited
	}
	return nil
}

func (s Store) Issue(ctx context.Context, c domain.Challenge) (bool, error) {
	// The same 202 response covers unknown reset recipients, existing accounts and cooldowns.
	tag, err := s.DB.Exec(ctx, `INSERT INTO identity_challenges AS c (email,purpose,digest,display_name,password_hash)
		SELECT $1::text,$2::text,$3::bytea,$4::text,$5::bytea
		WHERE EXISTS (SELECT FROM identity_users WHERE email=$1) = ($2='reset')
		ON CONFLICT(email,purpose) DO UPDATE SET digest=excluded.digest, display_name=excluded.display_name,
		password_hash=excluded.password_hash, attempts=0, sent_at=now()
		WHERE c.sent_at <= now()-interval '60 seconds'`, c.Email, c.Purpose, c.Digest, c.DisplayName, c.PasswordHash)
	return tag.RowsAffected() == 1, err
}

// Count failures in the same row lock as consumption. A bad guess must commit its increment.
func (s Store) consume(ctx context.Context, email, purpose string, digest []byte, apply func(pgx.Tx, string, []byte) error) error {
	tx, err := s.DB.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var name string
	var hash, expected []byte
	err = tx.QueryRow(ctx, `UPDATE identity_challenges SET attempts=attempts+1
		WHERE email=$1 AND purpose=$2 AND attempts<5 AND sent_at>clock_timestamp()-interval '10 minutes'
		RETURNING display_name,password_hash,digest`, email, purpose).Scan(&name, &hash, &expected)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ErrOTP
	}
	if err != nil {
		return err
	}
	if !hmac.Equal(expected, digest) {
		if err = tx.Commit(ctx); err != nil {
			return err
		}
		return domain.ErrOTP
	}
	if err = apply(tx, name, hash); err != nil {
		return err
	}
	if _, err = tx.Exec(ctx, `DELETE FROM identity_challenges WHERE email=$1 AND purpose=$2`, email, purpose); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s Store) Verify(ctx context.Context, email string, digest []byte) (domain.User, []byte, error) {
	var u domain.User
	var password []byte
	err := s.consume(ctx, email, domain.Registration, digest, func(tx pgx.Tx, name string, hash []byte) error {
		password = hash
		return tx.QueryRow(ctx, `INSERT INTO identity_users(email,display_name,password_hash) VALUES ($1,$2,$3)
			RETURNING id,email,display_name,role`, email, name, hash).Scan(&u.ID, &u.Email, &u.DisplayName, &u.Role)
	})
	var conflict *pgconn.PgError
	if errors.As(err, &conflict) && conflict.ConstraintName == "identity_users_alias_key_key" {
		return u, nil, domain.ErrNameTaken
	}
	return u, password, err
}

func (s Store) ResetPassword(ctx context.Context, email string, digest, hash []byte) error {
	return s.consume(ctx, email, domain.Reset, digest, func(tx pgx.Tx, _ string, _ []byte) error {
		var id string
		if err := tx.QueryRow(ctx, `UPDATE identity_users SET password_hash=$2 WHERE email=$1 RETURNING id`, email, hash).Scan(&id); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `DELETE FROM identity_sessions WHERE user_id=$1`, id)
		return err
	})
}

func (s Store) Credentials(ctx context.Context, email string) (domain.User, []byte, error) {
	var u domain.User
	var hash []byte
	err := s.DB.QueryRow(ctx, `SELECT id,email,display_name,role,school,password_hash FROM identity_users WHERE email=$1`, email).Scan(&u.ID, &u.Email, &u.DisplayName, &u.Role, &u.School, &hash)
	if errors.Is(err, pgx.ErrNoRows) {
		err = domain.ErrCredentials
	}
	return u, hash, err
}

func (s Store) Start(ctx context.Context, sess domain.Session, password, digest []byte, subject string) error {
	// Lock against a concurrent reset: a verified but now stale password must not create a session.
	tag, err := s.DB.Exec(ctx, `INSERT INTO identity_sessions(id,user_id,refresh_digest,expires_at)
		SELECT $1::uuid,id,$3::bytea,$4::timestamptz FROM identity_users WHERE id=$2 AND password_hash=$5 AND ($6::text='' OR google_subject=$6) FOR SHARE`,
		sess.ID, sess.UserID, digest, sess.ExpiresAt, password, subject)
	if err != nil {
		return err
	}
	if tag.RowsAffected() != 1 {
		return domain.ErrCredentials
	}
	return nil
}

func (s Store) Rotate(ctx context.Context, sess domain.Session, old, next []byte) (domain.User, error) {
	tx, err := s.DB.Begin(ctx)
	if err != nil {
		return domain.User{}, err
	}
	defer tx.Rollback(ctx)
	var u domain.User
	var digest []byte
	err = tx.QueryRow(ctx, `SELECT u.id,u.email,u.display_name,u.role,u.school,s.refresh_digest
		FROM identity_sessions s JOIN identity_users u ON u.id=s.user_id
		WHERE s.id=$1 AND s.user_id=$2 AND s.expires_at>now() FOR UPDATE OF s`, sess.ID, sess.UserID).
		Scan(&u.ID, &u.Email, &u.DisplayName, &u.Role, &u.School, &digest)
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.User{}, domain.ErrSession
	}
	if err != nil {
		return domain.User{}, err
	}
	// A validly signed but superseded refresh token means the session may be compromised.
	if !hmac.Equal(old, digest) {
		if _, err = tx.Exec(ctx, `DELETE FROM identity_sessions WHERE id=$1`, sess.ID); err != nil {
			return domain.User{}, err
		}
		if err = tx.Commit(ctx); err != nil {
			return domain.User{}, err
		}
		return domain.User{}, domain.ErrSession
	}
	if _, err = tx.Exec(ctx, `UPDATE identity_sessions SET refresh_digest=$2 WHERE id=$1`, sess.ID, next); err != nil {
		return domain.User{}, err
	}
	return u, tx.Commit(ctx)
}

func (s Store) Current(ctx context.Context, sess domain.Session) (domain.User, error) {
	var u domain.User
	err := s.DB.QueryRow(ctx, `SELECT u.id,u.email,u.display_name,u.role,u.school FROM identity_sessions s
		JOIN identity_users u ON s.user_id=u.id WHERE s.id=$1 AND u.id=$2 AND s.expires_at>now()`, sess.ID, sess.UserID).
		Scan(&u.ID, &u.Email, &u.DisplayName, &u.Role, &u.School)
	if errors.Is(err, pgx.ErrNoRows) {
		err = domain.ErrSession
	}
	return u, err
}

func (s Store) Revoke(ctx context.Context, sess domain.Session) error {
	_, err := s.DB.Exec(ctx, `DELETE FROM identity_sessions WHERE id=$1 AND user_id=$2`, sess.ID, sess.UserID)
	return err
}

func (s Store) ListUsers(ctx context.Context, term, role string) ([]domain.User, error) {
	rows, err := directory.New(s.DB).SearchAccounts(ctx, directory.SearchAccountsParams{Term: term, FilterRole: role})
	if err != nil {
		return nil, err
	}
	users := make([]domain.User, 0, len(rows))
	for _, row := range rows {
		users = append(users, domain.User{ID: row.ID, Email: row.Email, DisplayName: row.DisplayName, Role: row.Role, School: row.School})
	}
	return users, nil
}

func (s Store) AssignRole(ctx context.Context, sess domain.Session, target, role string, school *string, reason string) (domain.User, error) {
	tx, err := s.DB.Begin(ctx)
	if err != nil {
		return domain.User{}, err
	}
	defer tx.Rollback(ctx)
	user, err := lockedTarget(ctx, tx, sess, target)
	if err != nil {
		return domain.User{}, err
	}
	previous := user.Role
	user, err = s.setRole(ctx, tx, sess, user, role, school, reason)
	if err != nil {
		return domain.User{}, err
	}
	if previous != role {
		status := "rejected"
		if role == "lecturer" {
			status = "approved"
		}
		_, err = tx.Exec(ctx, `UPDATE identity_lecturer_requests SET status=$2,reviewer=$3,reviewed_at=now(),reason=$4 WHERE applicant=$1 AND status='pending'`, target, status, sess.UserID, "Quản trị viên đã cập nhật vai trò trực tiếp.")
		if err != nil {
			return domain.User{}, err
		}
	}
	return user, tx.Commit(ctx)
}
func lockedTarget(ctx context.Context, tx pgx.Tx, sess domain.Session, target string) (domain.User, error) {
	// Consistent lock order also serializes two admins trying to demote each other.
	rows, err := tx.Query(ctx, `SELECT id,email,display_name,role,school FROM identity_users
		WHERE id IN ($1,$2) ORDER BY id FOR UPDATE`, sess.UserID, target)
	if err != nil {
		return domain.User{}, err
	}
	users, err := pgx.CollectRows(rows, pgx.RowToStructByPos[domain.User])
	if err != nil {
		return domain.User{}, err
	}
	var actor, user domain.User
	for _, u := range users {
		if u.ID == sess.UserID {
			actor = u
		} else {
			user = u
		}
	}
	var active bool
	err = tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM identity_sessions WHERE id=$1 AND user_id=$2 AND expires_at>now())`, sess.ID, sess.UserID).Scan(&active)
	if err != nil {
		return domain.User{}, err
	}
	if !active {
		return domain.User{}, domain.ErrSession
	}
	if !actor.CanAssignRole(target) {
		return domain.User{}, domain.ErrForbidden
	}
	if user.ID == "" {
		return domain.User{}, domain.ErrNotFound
	}
	return user, nil
}
func (s Store) setRole(ctx context.Context, tx pgx.Tx, sess domain.Session, user domain.User, role string, school *string, reason string) (domain.User, error) {
	target := user.ID
	next := user.School
	if school != nil {
		next = *school
	}
	if role == "school_representative" && next == "" {
		return domain.User{}, domain.ErrInput
	}
	if user.Role != role || next != user.School {
		if _, err := tx.Exec(ctx, `UPDATE identity_users SET role=$2,school=$3 WHERE id=$1`, target, role, next); err != nil {
			var conflict *pgconn.PgError
			if errors.As(err, &conflict) && conflict.ConstraintName == "team_membership_role" {
				return domain.User{}, domain.ErrMembership
			}
			return domain.User{}, err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM identity_sessions WHERE user_id=$1`, target); err != nil {
			return domain.User{}, err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO identity_role_changes(actor_id,user_id,previous_role,new_role,previous_school,new_school,reason) VALUES($1,$2,$3,$4,$5,$6,$7)`, sess.UserID, target, user.Role, role, user.School, next, reason); err != nil {
			return domain.User{}, err
		}
		if user.Role != role && s.RoleChanged != nil {
			if err := s.RoleChanged(ctx, tx); err != nil {
				return domain.User{}, err
			}
		}
		user.Role = role
		user.School = next
	}
	return user, nil
}

func (s Store) Prune(ctx context.Context) error {
	_, err := s.DB.Exec(ctx, `DELETE FROM identity_limits WHERE until_at<=now();
		DELETE FROM identity_google_challenges WHERE expires_at<=now();
		DELETE FROM identity_challenges WHERE sent_at<=now()-interval '10 minutes';
		DELETE FROM identity_sessions WHERE expires_at<=now()`)
	return err
}
