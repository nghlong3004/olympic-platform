package postgres

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

func (s Store) LecturerRequests(ctx context.Context, u domain.User) ([]domain.LecturerRequest, error) {
	const selectRequest = `SELECT r.id,r.applicant,u.display_name,u.email,r.school,r.message,r.status,r.reason,r.submitted_at
 FROM identity_lecturer_requests r JOIN identity_users u ON u.id=r.applicant `
	query := selectRequest + `WHERE r.applicant=$1 ORDER BY r.submitted_at DESC LIMIT 1`
	if u.CanListUsers() {
		query = selectRequest + `WHERE r.status='pending' AND EXISTS(SELECT FROM identity_users WHERE id=$1 AND role='admin') ORDER BY r.submitted_at LIMIT 100`
	}
	rows, err := s.DB.Query(ctx, query, u.ID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[domain.LecturerRequest])
}

func (s Store) ApplyForTeaching(ctx context.Context, sess domain.Session, school, message string) error {
	return pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		var role string
		err := tx.QueryRow(ctx, `SELECT u.role FROM identity_users u JOIN identity_sessions s ON u.id=s.user_id
 WHERE u.id=$1 AND s.id=$2 AND s.expires_at>now() FOR UPDATE OF u`, sess.UserID, sess.ID).Scan(&role)
		if errors.Is(err, pgx.ErrNoRows) {
			return domain.ErrSession
		}
		if err != nil {
			return err
		}
		if role != "student" {
			return domain.ErrForbidden
		}
		tag, err := tx.Exec(ctx, `INSERT INTO identity_lecturer_requests(applicant,school,message) VALUES($1,$2,$3) ON CONFLICT DO NOTHING`, sess.UserID, school, message)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != 1 {
			return domain.ErrRequestConflict
		}
		_, err = tx.Exec(ctx, `INSERT INTO community_notifications(user_id,message,route)
 SELECT id,'Có yêu cầu cấp quyền giảng viên cần duyệt.','/manage/lecturers' FROM identity_users WHERE role='admin'`)
		return err
	})
}

func (s Store) ReviewLecturer(ctx context.Context, sess domain.Session, id string, approve bool, reason string) error {
	return pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		var target, school string
		// The applicant and school are immutable. Lock users in directory order before claiming the request.
		err := tx.QueryRow(ctx, `SELECT applicant,school FROM identity_lecturer_requests WHERE id=$1`, id).Scan(&target, &school)
		if errors.Is(err, pgx.ErrNoRows) {
			return domain.ErrNotFound
		}
		if err != nil {
			return err
		}
		user, err := lockedTarget(ctx, tx, sess, target)
		if err != nil {
			return err
		}
		if user.Role != "student" {
			return domain.ErrRequestConflict
		}
		status, message, route := "rejected", "Yêu cầu cấp quyền giảng viên cần bổ sung thông tin.", "/account"
		if approve {
			status, message, route = "approved", "Bạn đã được cấp quyền giảng viên.", "/manage/contests"
		}
		tag, err := tx.Exec(ctx, `UPDATE identity_lecturer_requests SET status=$2,reviewer=$3,reviewed_at=now(),reason=$4 WHERE id=$1 AND status='pending'`, id, status, sess.UserID, reason)
		if err != nil {
			return err
		}
		if tag.RowsAffected() != 1 {
			return domain.ErrRequestConflict
		}
		if approve {
			if _, err = s.setRole(ctx, tx, sess, user, "lecturer", &school, reason); err != nil {
				return err
			}
		}
		_, err = tx.Exec(ctx, `INSERT INTO community_notifications(user_id,message,route) VALUES($1,$2,$3)`, target, message, route)
		return err
	})
}
