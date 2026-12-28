// Package competition binds the exam use cases to the caller's transaction.
package competition

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/application"
)

func ForActor(tx pgx.Tx, user, role string) application.Service {
	return application.NewService(postgres.Store{Tx: tx}, user, role)
}
func Expire(ctx context.Context, pool *pgxpool.Pool) error { return postgres.Expire(ctx, pool) }
