package postgres

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/application"
)

func Expire(ctx context.Context, pool *pgxpool.Pool) error {
	rows, e := pool.Query(ctx, `select user_id::text,coalesce(contest_id,'mock-'||set_id) from exam_attempts
 where submitted_at is null and expires_at<=clock_timestamp() order by expires_at limit 200`)
	if e != nil {
		return e
	}
	jobs, e := pgx.CollectRows(rows, pgx.RowToStructByPos[struct{ User, ID string }])
	if e != nil {
		return e
	}
	for _, job := range jobs {
		e = pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error { _, err := a.Current(ctx, Store{Tx: tx}, job.User, job.ID); return err })
		if e != nil {
			return e
		}
	}
	return nil
}
