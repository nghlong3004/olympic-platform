// Package honors exposes the transactional scoring boundary used by learning.
package honors

import (
	"context"

	"github.com/jackc/pgx/v5"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

type Result = domain.Result
type Change = domain.Change

func Practice(ctx context.Context, tx pgx.Tx, user, question, topic string, daily bool) (int, []string, error) {
	return postgres.Practice(ctx, tx, user, question, topic, daily)
}
func Contribution(ctx context.Context, tx pgx.Tx, user, question string) error {
	return postgres.Contribution(ctx, tx, user, question)
}
func Publish(ctx context.Context, tx pgx.Tx, actor, id, name, organizer, subject, level string, year int, rated bool, results []Result) (map[string]Change, error) {
	return postgres.Publish(ctx, tx, actor, id, name, organizer, subject, level, year, rated, results)
}
