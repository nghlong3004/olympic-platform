package main

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

func TestEditorialContent(t *testing.T) {
	sets, err := readCatalog(lessons)
	if err != nil {
		t.Fatal(err)
	}
	if len(sets) != 6 {
		t.Fatal(len(sets))
	}
	// Independently checked answers in question order.
	expected := map[string]string{
		"alg-01": "11 B 21 D 15",
		"alg-02": "4 C 3 7 C",
		"cal-01": "6 3 C 2 D",
		"cal-02": "8 C 28 A 9",
		"eng-01": "B B D A D",
		"eng-02": "A C B D C",
	}
	seen := map[string]bool{}
	for _, s := range sets {
		keys := strings.Fields(expected[strings.TrimPrefix(s.ID, version)])
		if len(s.Questions) != 5 || len(keys) != len(s.Questions) {
			t.Fatalf("unexpected lesson %s", s.ID)
		}
		for i, q := range s.Questions {
			if seen[q.Text] || !q.Correct(keys[i]) || q.Hint == "" || q.Solution == "" || q.Subject != s.Subject || q.Topic != s.Topic {
				t.Fatalf("invalid question %s-%d", s.ID, i)
			}
			seen[q.Text] = true
		}
	}
	for _, b := range []string{"null", "[]", "[{}]", string(lessons) + " {}", strings.Replace(string(lessons), `"alg-02"`, `"alg-01"`, 1), strings.Replace(string(lessons), `"11"`, `"junk"`, 1)} {
		if _, err := readCatalog([]byte(b)); err == nil {
			t.Fatal("invalid catalog accepted")
		}
	}
}

func catalogDB(t *testing.T) *pgx.Conn {
	t.Helper()
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set TEST_DATABASE_URL for catalog integration")
	}
	cfg, err := pgx.ParseConfig(dsn)
	if err != nil {
		t.Fatal("invalid test connection")
	}
	schema := pgx.Identifier{"editorial_" + uuid.NewString()}.Sanitize()
	cfg.RuntimeParams["search_path"] = schema
	db, err := pgx.ConnectConfig(t.Context(), cfg)
	if err != nil {
		t.Fatal("cannot open test database")
	}
	t.Cleanup(func() { db.Close(context.Background()) })
	exec := func(sql string) {
		t.Helper()
		if _, err := db.Exec(t.Context(), sql); err != nil {
			t.Fatal(err)
		}
	}
	exec("create schema " + schema)
	t.Cleanup(func() {
		if _, err := db.Exec(context.Background(), "drop schema "+schema+" cascade"); err != nil {
			t.Error(err)
		}
	})
	files, err := filepath.Glob("../../db/migrations/*.sql")
	if err != nil {
		t.Fatal(err)
	}
	for _, file := range files {
		b, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		up, _, _ := strings.Cut(string(b), "-- +goose Down")
		exec(up)
	}
	return db
}

func TestImportIsAtomicAndDoesNotAlterUserData(t *testing.T) {
	db := catalogDB(t)
	ctx := t.Context()
	sets, err := readCatalog(lessons)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(ctx, `insert into learning_questions(status,content) values('approved','{}')`); err == nil {
		t.Fatal("accepted anonymous user question")
	}
	if _, err := db.Exec(ctx, `insert into learning_questions(id,editorial,status,content) values('catalog-v1-eng-01-q01',true,'pending','{}')`); err == nil {
		t.Fatal("accepted pending editorial question")
	}
	if _, err := db.Exec(ctx, `insert into learning_sets(id,name,subject,topic,source,goal,minutes,questions)
   values($1,'Original','ENG','T','Owner','Goal',5,'{test}')`, sets[5].ID); err != nil {
		t.Fatal(err)
	}
	if _, err := install(ctx, db, sets); err == nil {
		t.Fatal("set id collision should roll back")
	}
	var count int
	if err := db.QueryRow(ctx, "select count(*) from learning_questions").Scan(&count); err != nil || count != 0 {
		t.Fatalf("partial import %d %v", count, err)
	}
	if tag, err := db.Exec(ctx, `update learning_sets set id='existing' where name='Original'`); err != nil || tag.RowsAffected() != 1 {
		t.Fatal("original row modified", err)
	}
	if added, err := install(ctx, db, sets); err != nil || added != (counts{6, 30}) {
		t.Fatalf("first install %+v %v", added, err)
	}
	if err := db.QueryRow(ctx, "select count(*) from identity_users").Scan(&count); err != nil || count != 0 {
		t.Fatal("created accounts", err)
	}
	if _, err := db.Exec(ctx, `insert into identity_users(email,display_name,password_hash) values ('editor@example.test','Editor','unused');
 insert into practice_checks(user_id,question_id,correct) select id,'catalog-v1-alg-01-q01',true from identity_users;`); err != nil {
		t.Fatal(err)
	}
	if added, err := install(ctx, db, sets); err != nil || added != (counts{}) {
		t.Fatalf("second install %+v %v", added, err)
	}
	sets[0].Questions[0].Text = "Changed"
	if _, err := install(ctx, db, sets); err == nil {
		t.Fatal("question id collision should roll back")
	}
	if err := db.QueryRow(ctx, `select count(*) from practice_checks a join learning_questions q on q.id=a.question_id where a.correct and q.editorial and q.author is null and q.content->>'text'<>'Changed'`).Scan(&count); err != nil || count != 1 {
		t.Fatal("practice or question changed", err)
	}
}
