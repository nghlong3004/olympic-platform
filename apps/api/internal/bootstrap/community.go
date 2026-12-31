package bootstrap

import (
	"github.com/jackc/pgx/v5/pgxpool"

	posts "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/adapter/out/postgres"
	community "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/application"
	awards "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/adapter/out/postgres"
	honors "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
)

func Community(pool *pgxpool.Pool) community.Service {
	return community.NewService(posts.Repository{DB: pool})
}

func Honors(pool *pgxpool.Pool, objects honors.EvidenceStore) honors.Service {
	return honors.NewService(awards.Store{DB: pool, Objects: objects})
}
