package postgres

import (
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

// Read the directory, queue and audit log at the same point in time.
func (s Store) AdminOverview(ctx context.Context, sess domain.Session) (domain.AdminOverview, error) {
	var overview domain.AdminOverview
	err := pgx.BeginTxFunc(ctx, s.DB, pgx.TxOptions{IsoLevel: pgx.RepeatableRead, AccessMode: pgx.ReadOnly}, func(tx pgx.Tx) error {
		err := tx.QueryRow(ctx, `SELECT (SELECT count(DISTINCT lower(school)) FROM identity_users WHERE school<>''),
   (SELECT count(*) FROM identity_lecturer_requests WHERE status='pending'),
   (SELECT count(*) FROM identity_users WHERE created_at >= now() - interval '7 days')
   FROM identity_users u JOIN identity_sessions s ON s.user_id=u.id
   WHERE u.id=$1 AND s.id=$2 AND s.expires_at>now() AND u.role='admin'`, sess.UserID, sess.ID).Scan(&overview.Schools, &overview.Pending, &overview.NewAccounts)
		if errors.Is(err, pgx.ErrNoRows) {
			return domain.ErrForbidden
		}
		if err != nil {
			return err
		}
		rows, err := tx.Query(ctx, `SELECT role,count(*) FROM identity_users GROUP BY role ORDER BY role`)
		if err != nil {
			return err
		}
		overview.Roles, err = pgx.CollectRows(rows, pgx.RowToStructByPos[domain.RoleCount])
		if err != nil {
			return err
		}
		rows, err = tx.Query(ctx, `SELECT c.id::text,a.email,t.email,c.previous_role,c.new_role,c.previous_school,c.new_school,c.reason,c.changed_at
   FROM identity_role_changes c JOIN identity_users a ON c.actor_id=a.id JOIN identity_users t ON c.user_id=t.id
   ORDER BY c.changed_at DESC,c.id DESC LIMIT 20`)
		if err != nil {
			return err
		}
		overview.Changes, err = pgx.CollectRows(rows, pgx.RowToStructByPos[domain.AccessChange])
		return err
	})
	return overview, err
}
