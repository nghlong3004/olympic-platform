// Command seed initializes an empty, migrated development database on loopback.
package main

import (
	"context"
	"fmt"
	"os"
	"time"

	"github.com/jackc/pgx/v5"
	"golang.org/x/crypto/bcrypt"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := run(ctx); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
func run(ctx context.Context) error {
	password := os.Getenv("SEED_PASSWORD")
	cfg, err := pgx.ParseConfig(os.Getenv("DATABASE_URL"))
	if err != nil || cfg.Host != "127.0.0.1" || len(cfg.Fallbacks) > 0 || len(password) < 16 || len(password) > 72 {
		return fmt.Errorf("use 127.0.0.1, sslmode=disable and a random SEED_PASSWORD (16–72 bytes)")
	}
	db, err := pgx.ConnectConfig(ctx, cfg)
	if err != nil {
		return fmt.Errorf("cannot open development database")
	}
	defer db.Close(ctx)
	return pgx.BeginFunc(ctx, db, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, "LOCK TABLE identity_users IN SHARE ROW EXCLUSIVE MODE"); err != nil {
			return err
		}
		var used bool
		if err := tx.QueryRow(ctx, "SELECT EXISTS(SELECT 1 FROM identity_users)").Scan(&used); err != nil || used {
			return fmt.Errorf("seed requires an empty migrated database")
		}
		for i, u := range []struct{ email, name, role string }{
			{"dragon", "Dragon", "student"}, {"mai", "Cô Mai", "lecturer"}, {"admin", "Quản trị viên", "admin"}, {"ptit", "Đại diện PTIT", "school_representative"}, {"an", "An", "team_leader"}, {"vy", "Vy", "student"}, {"binh", "Bình", "student"},
		} {
			hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
			if err != nil {
				return err
			}
			id := fmt.Sprintf("00000000-0000-4000-8000-%012d", i+1)
			if _, err = tx.Exec(ctx, "INSERT INTO identity_users(id,email,display_name,role,password_hash) VALUES ($1,$2,$3,$4,$5)", id, u.email+"@example.test", u.name, u.role, hash); err != nil {
				return err
			}
		}
		for _, file := range []string{"learning", "community", "honors"} {
			script, err := os.ReadFile("db/seeds/" + file + ".sql")
			if err != nil {
				return err
			}
			if _, err := tx.Exec(ctx, string(script)); err != nil {
				return fmt.Errorf("%s fixtures: %w", file, err)
			}
		}
		return nil
	})
}
