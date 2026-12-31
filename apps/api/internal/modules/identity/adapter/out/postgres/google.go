package postgres

import (
	"context"
	"crypto/rand"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

func (s Store) IssueGoogleNonce(ctx context.Context, digest []byte) error {
	_, err := s.DB.Exec(ctx, `INSERT INTO identity_google_challenges(digest) VALUES($1)`, digest)
	return err
}

func (s Store) ConsumeGoogleNonce(ctx context.Context, digest []byte) error {
	tag, err := s.DB.Exec(ctx, `DELETE FROM identity_google_challenges WHERE digest=$1 AND expires_at>clock_timestamp()`, digest)
	if err != nil {
		return err
	}
	if tag.RowsAffected() != 1 {
		return domain.ErrGoogleCredential
	}
	return nil
}

func (s Store) ResolveGoogle(ctx context.Context, acct domain.GoogleAccount, initial []byte, canCreate bool) (domain.User, []byte, error) {
	var user domain.User
	var hash []byte
	err := pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		// A matching email never implies consent to link a different subject.
		find := func() error {
			var subject string
			err := tx.QueryRow(ctx, `SELECT id,email,display_name,role,school,password_hash,coalesce(google_subject,'') FROM identity_users
    WHERE google_subject=$1 OR email=$2 ORDER BY (google_subject=$1) DESC NULLS LAST LIMIT 1`, acct.Subject, acct.Email).Scan(&user.ID, &user.Email, &user.DisplayName, &user.Role, &user.School, &hash, &subject)
			if err != nil {
				return err
			}
			if subject != acct.Subject || user.Email != acct.Email {
				return domain.ErrGoogleLinkRequired
			}
			return nil
		}
		if err := find(); !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		if !canCreate {
			return domain.ErrGoogleLocalEmail
		}
		// Lock in the same order as verification. A registration OTP issued before this
		// creation must not authorize a different credential later.
		if _, err := tx.Exec(ctx, `DELETE FROM identity_challenges WHERE email=$1 AND purpose='register'`, acct.Email); err != nil {
			return err
		}
		for _, name := range []string{acct.Name, "Thành viên " + rand.Text()[:10]} {
			tag, err := tx.Exec(ctx, `INSERT INTO identity_users(email,display_name,password_hash,google_subject)
    VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING`, acct.Email, name, initial, acct.Subject)
			if err != nil {
				return err
			}
			if tag.RowsAffected() == 1 {
				break
			}
		}
		err := find()
		if errors.Is(err, pgx.ErrNoRows) {
			return domain.ErrNameTaken
		}
		return err
	})
	return user, hash, err
}

func (s Store) GoogleLinked(ctx context.Context, id string) (bool, error) {
	var linked bool
	err := s.DB.QueryRow(ctx, `SELECT google_subject IS NOT NULL FROM identity_users WHERE id=$1`, id).Scan(&linked)
	return linked, err
}

func (s Store) LinkGoogle(ctx context.Context, sess domain.Session, acct domain.GoogleAccount) error {
	return pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		var email string
		var linked bool
		err := tx.QueryRow(ctx, `SELECT u.email,u.google_subject IS NOT NULL FROM identity_users u JOIN identity_sessions s ON s.user_id=u.id
   WHERE s.id=$1 AND u.id=$2 AND s.expires_at>now() FOR UPDATE OF u`, sess.ID, sess.UserID).Scan(&email, &linked)
		if errors.Is(err, pgx.ErrNoRows) {
			return domain.ErrSession
		}
		if err != nil {
			return err
		}
		if email != acct.Email {
			return domain.ErrForbidden
		}
		if linked {
			return domain.ErrGoogleConflict
		}
		_, err = tx.Exec(ctx, `UPDATE identity_users SET google_subject=$2 WHERE id=$1`, sess.UserID, acct.Subject)
		var conflict *pgconn.PgError
		if errors.As(err, &conflict) && conflict.Code == "23505" {
			return domain.ErrGoogleConflict
		}
		return err
	})
}

func (s Store) UnlinkGoogle(ctx context.Context, sess domain.Session, hash []byte) error {
	return pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `UPDATE identity_users SET google_subject=NULL
   WHERE id=$1 AND google_subject IS NOT NULL AND password_hash=$2
   AND EXISTS(SELECT FROM identity_sessions WHERE id=$3 AND user_id=$1 AND expires_at>now())`, sess.UserID, hash, sess.ID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != 1 {
			return domain.ErrGoogleConflict
		}
		_, err = tx.Exec(ctx, `DELETE FROM identity_sessions WHERE user_id=$1 AND id<>$2`, sess.UserID, sess.ID)
		return err
	})
}
