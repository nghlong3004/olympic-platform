package postgres

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

func Run(ctx context.Context, pool *pgxpool.Pool, user string, retry a.RequestKey, fn func(pgx.Tx) (any, error)) ([]byte, error) {
	var result []byte
	operation, key := retry.Operation, retry.Key
	if len(key) > 128 || len(operation) > 512 {
		return nil, d.Invalid
	}
	err := pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if key != "" {
			tag, e := tx.Exec(ctx, "insert into learning_requests(user_id,operation,request_key,digest) values($1,$2,$3,$4) on conflict do nothing", user, operation, key, retry.Digest)
			if e != nil {
				return e
			}
			if tag.RowsAffected() == 0 {
				var old []byte
				if e = tx.QueryRow(ctx, "select digest,result from learning_requests where user_id=$1 and operation=$2 and request_key=$3", user, operation, key).Scan(&old, &result); e != nil {
					return e
				}
				if !bytes.Equal(old, retry.Digest) {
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
	return result, storageError(err)
}

func storageError(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return d.Missing
	}
	var p *pgconn.PgError
	if errors.As(err, &p) {
		switch p.Code {
		case "23505", "40001", "40P01":
			return d.Conflict
		case "23503", "23514", "22001", "22003", "22P02":
			return d.Invalid
		}
	}
	return err
}
