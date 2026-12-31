// Command catalog adds original practice sets to a migrated local database.
// It never creates an account, modifies a question, or resets learner progress.
package main

import (
	"bytes"
	"context"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

//go:embed lessons.json
var lessons []byte

const source = "Olympic · Tự biên soạn"
const version = "catalog-v1-"

type lesson struct {
	ID        string      `json:"id"`
	Name      string      `json:"name"`
	Subject   string      `json:"subject"`
	Topic     string      `json:"topic"`
	Goal      string      `json:"goal"`
	Minutes   int         `json:"minutes"`
	Questions []d.Content `json:"questions"`
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := run(ctx); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run(ctx context.Context) error {
	cfg, err := pgx.ParseConfig(os.Getenv("DATABASE_URL"))
	if err != nil || len(cfg.Fallbacks) != 0 || !(cfg.Host == "127.0.0.1" || (cfg.Host == "db" && cfg.Database == "olymp" && cfg.Port == 5432 && cfg.User == "olymp")) {
		return errors.New("use the local Compose API or a 127.0.0.1 development database with sslmode=disable")
	}
	sets, err := readCatalog(lessons)
	if err != nil {
		return err
	}
	db, err := pgx.ConnectConfig(ctx, cfg)
	if err != nil {
		return errors.New("cannot open the local database")
	}
	defer db.Close(ctx)
	result, err := install(ctx, db, sets)
	if err != nil {
		return fmt.Errorf("catalog rolled back: %w", err)
	}
	fmt.Printf("Catalog ready. Added %d sets and %d questions.\n", result.sets, result.questions)
	return nil
}

var validID = regexp.MustCompile(`^[a-z]+-[0-9]{2}$`)

func readCatalog(data []byte) ([]lesson, error) {
	var sets []lesson
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&sets); err != nil {
		return nil, err
	}
	if len(sets) == 0 || dec.Decode(new(any)) != io.EOF {
		return nil, errors.New("expected one non-empty catalog")
	}
	seen := make(map[string]bool)
	for i := range sets {
		s := &sets[i]
		if !validID.MatchString(s.ID) || !strings.HasPrefix(s.ID, strings.ToLower(s.Subject)+"-") || seen[s.ID] ||
			!d.Subject(s.Subject) || !d.Text(s.Name, 200) || !d.Text(s.Goal, 1000) || !d.Text(s.Topic, 100) ||
			s.Minutes < 1 || s.Minutes > 10080 || len(s.Questions) == 0 || len(s.Questions) > 200 {
			return nil, fmt.Errorf("invalid or duplicate lesson at position %d", i+1)
		}
		seen[s.ID] = true
		s.ID = version + s.ID
		for j := range s.Questions {
			q := &s.Questions[j]
			q.Subject, q.Topic = s.Subject, s.Topic
			if !q.Valid() || !d.Text(q.Hint, 1000) || !q.Correct(q.Answer) {
				return nil, fmt.Errorf("invalid question %d in %s", j+1, s.ID)
			}
		}
	}
	return sets, nil
}

type counts struct{ sets, questions int }

func install(ctx context.Context, db *pgx.Conn, sets []lesson) (counts, error) {
	var added counts
	err := pgx.BeginFunc(ctx, db, func(tx pgx.Tx) error {
		for _, s := range sets {
			ids := make([]string, len(s.Questions))
			for i, q := range s.Questions {
				id := fmt.Sprintf("%s-q%02d", s.ID, i+1)
				ids[i] = id
				tag, err := tx.Exec(ctx, `insert into learning_questions (id,editorial,status,content)
      values ($1,true,'approved',$2) on conflict (id) do nothing`, id, q)
				if err != nil {
					return err
				}
				if tag.RowsAffected() > 0 {
					added.questions++
					continue
				}
				var same bool
				err = tx.QueryRow(ctx, `select editorial and content=$2::jsonb from learning_questions where id=$1`, id, q).Scan(&same)
				if err != nil {
					return err
				}
				if !same {
					return fmt.Errorf("question %s already exists with different content or ownership", id)
				}
			}
			args := []any{s.ID, s.Name, s.Subject, s.Topic, source, s.Goal, s.Minutes, ids}
			tag, err := tx.Exec(ctx, `insert into learning_sets(id,name,subject,topic,source,goal,minutes,questions)
      values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict (id) do nothing`, args...)
			if err != nil {
				return err
			}
			if tag.RowsAffected() > 0 {
				added.sets++
				continue
			}
			var same bool
			err = tx.QueryRow(ctx, `select (name,subject,topic,source,goal,minutes,questions)=($2,$3,$4,$5,$6,$7,$8)
       from learning_sets where id=$1`, args...).Scan(&same)
			if err != nil {
				return err
			}
			if !same {
				return fmt.Errorf("set %s already exists with different content", s.ID)
			}
		}
		return nil
	})
	if err != nil {
		return counts{}, err
	}
	return added, nil
}
