// Package bootstrap composes application services with transactional adapters.
package bootstrap

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition"
	exams "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
)

type Learning struct{ Pool *pgxpool.Pool }

// Run keeps writes, point entries and their idempotent response atomic.
func (l Learning) Run(ctx context.Context, actor application.Actor, retry application.RequestKey,
	handle func(application.Service, exams.Service) (any, error)) ([]byte, error) {
	return postgres.Run(ctx, l.Pool, actor.ID, retry, func(tx pgx.Tx) (any, error) {
		learning := application.NewService(postgres.Store{Tx: tx}, actor)
		return handle(learning, competition.ForActor(tx, actor.ID, actor.Role))
	})
}
