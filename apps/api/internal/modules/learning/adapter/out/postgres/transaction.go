package postgres

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/json"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

func Run(ctx context.Context, pool *pgxpool.Pool, user, operation, key string, body []byte, fn func(pgx.Tx) (any, error)) ([]byte, error) {
	var result []byte
	if len(key) > 128 || len(operation) > 512 {
		return nil, d.Invalid
	}
	digest := sha256.Sum256(body)
	err := pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if key != "" {
			tag, e := tx.Exec(ctx, "insert into learning_requests(user_id,operation,request_key,digest) values($1,$2,$3,$4) on conflict do nothing", user, operation, key, digest[:])
			if e != nil {
				return e
			}
			if tag.RowsAffected() == 0 {
				var old []byte
				if e = tx.QueryRow(ctx, "select digest,result from learning_requests where user_id=$1 and operation=$2 and request_key=$3", user, operation, key).Scan(&old, &result); e != nil {
					return e
				}
				if !bytes.Equal(old, digest[:]) {
					return d.Conflict
				}
				return nil
			}
		}
		response, e := fn(tx)
		if e != nil {
			return e
		}
		result, e = json.Marshal(response)
		if e != nil {
			return e
		}
		if key != "" {
			_, e = tx.Exec(ctx, "update learning_requests set result=$1 where user_id=$2 and operation=$3 and request_key=$4", result, user, operation, key)
		}
		return e
	})
	return result, err
}
