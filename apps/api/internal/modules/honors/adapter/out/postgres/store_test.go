package postgres

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

type objects struct {
	files map[string][]byte
	reads int
}

func (o *objects) Put(_ context.Context, key string, b []byte) error { o.files[key] = b; return nil }
func (o *objects) Get(_ context.Context, key string) ([]byte, error) {
	o.reads++
	return o.files[key], nil
}
func (o *objects) Delete(_ context.Context, key string) error { delete(o.files, key); return nil }

func TestTransactions(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("needs TEST_DATABASE_URL")
	}
	ctx := context.Background()
	must := func(e error) {
		t.Helper()
		if e != nil {
			t.Fatal(e)
		}
	}
	config, e := pgxpool.ParseConfig(url)
	must(e)
	schema := "test_honors_" + strings.ReplaceAll(uuid.NewString(), "-", "")
	config.ConnConfig.RuntimeParams["search_path"] = schema
	db, e := pgxpool.NewWithConfig(ctx, config)
	must(e)
	defer db.Close()
	exec := func(sql string, args ...any) { t.Helper(); _, e := db.Exec(ctx, sql, args...); must(e) }
	exec("CREATE SCHEMA " + schema)
	defer exec("DROP SCHEMA " + schema + " CASCADE")
	const dir = "../../../../../../db/"
	migrations, e := filepath.Glob(dir + "migrations/0000[1-46]*.sql")
	must(e)
	for _, f := range migrations {
		data, e := os.ReadFile(f)
		must(e)
		exec(strings.Split(string(data), "-- +goose Down")[0])
	}
	users := []string{}
	for i, role := range []string{"student", "lecturer", "admin", "school_representative", "team_leader", "student"} {
		id := "00000000-0000-4000-8000-00000000000" + string(rune('1'+i))
		users = append(users, id)
		exec("INSERT INTO identity_users(id,email,display_name,password_hash,role) VALUES($1,$2,$3,'x',$4)", id, id+"@test", id, role)
	}
	for _, name := range []string{"community", "honors"} {
		data, e := os.ReadFile(dir + "seeds/" + name + ".sql")
		must(e)
		exec(string(data))
	}
	s := Store{DB: db}
	t.Run("individual standings", func(t *testing.T) {
		exec(`insert into honors_points(user_id,actor,metric,subject,source,source_key,before_score,delta)
  select id,id,'Rating','ENG','test','standings',1200,30 from identity_users where id=any($1::text[]::uuid[])`, []string{users[0], users[4]})
		f := application.StandingFilter{Metric: "Rating", Subject: "ENG", Page: 1, Size: 1}
		p, err := s.Standings(ctx, users[5], f)
		must(err)
		if len(p.Items) != 1 || p.Items[0].ID != users[0] || p.Total != 3 || p.Self == nil || p.Self.Gap != 30 || p.Self.Rank != 3 || p.Self.Page != 3 {
			t.Fatal("off-page position", p, p.Self)
		}
		f.Page = 2
		p, err = s.Standings(ctx, users[4], f)
		must(err)
		if len(p.Items) != 1 || p.Items[0].ID != users[4] || p.Items[0].Rank != 1 || p.Self == nil || p.Self.Gap != 0 || p.Self.Page != 2 {
			t.Fatal("tied page", p, p.Self)
		}
		f.Page = 1
		f.School = "PTIT"
		p, err = s.Standings(ctx, "", f)
		must(err)
		if p.Self != nil || p.Total == 0 || len(p.Schools) == 0 {
			t.Fatal("guest", p)
		}
		f.School = "not-in-scope"
		p, err = s.Standings(ctx, users[0], f)
		must(err)
		if p.Total != 0 || p.Self != nil || len(p.Items) != 0 {
			t.Fatal("out of scope", p)
		}
		exec("delete from honors_points where source_key='standings'")
	})
	user, admin, rep := users[0], users[2], users[3]
	parallel := func(fn func() error) {
		ch := make(chan error, 2)
		for range 2 {
			go func() { ch <- fn() }()
		}
		must(<-ch)
		must(<-ch)
	}
	parallel(func() error {
		return pgx.BeginFunc(ctx, db, func(tx pgx.Tx) error { _, _, e := Practice(ctx, tx, user, "Q1", "Ma trận", true); return e })
	})
	eq := domain.Equipment{Title: domain.Matrix, Frame: "Học giả", Badges: []string{domain.First, "Bền bỉ", "Khởi động", "Chăm chỉ", "Ham học"}}
	_, e = s.Collection(ctx, user, &eq)
	must(e)
	teams, e := s.Teams(ctx, "", true)
	must(e)
	if len(teams[0].Members) != 2 {
		t.Fatal("private roster")
	}
	for _, roster := range []bool{true, false} {
		teams, e = s.Teams(ctx, users[4], roster)
		must(e)
		if (len(teams[0].Members) == 3) != roster {
			t.Fatal("unexpected captain roster")
		}
	}
	_, e = s.Evidence(ctx, user, "K1")
	if e == nil {
		t.Fatal("leaked evidence")
	}
	_, e = s.Evidence(ctx, rep, "K1")
	must(e)
	parallel(func() error {
		return s.Review(ctx, rep, "K1", domain.Review{Revision: "1", Decision: "verified", Members: []string{user, users[4], users[5]}})
	})
	claims, e := s.Claims(ctx, rep, true)
	must(e)
	award := ""
	for _, c := range claims {
		if c.ID == "K1" {
			award = c.Award
		}
	}
	// A member's request points to the same normalized event and never credits twice.
	member := domain.Claim{Members: []string{user}, Team: "TEAM1", Event: " Olympic   sinh viên ", Organizer: "Hust", Subject: "ALG", Year: 2026, Category: "Đồng đội", Level: "Liên trường", Prize: "Ba", Recipient: "PTIT", Evidence: "https://example.org"}
	memberID, e := s.Submit(ctx, user, member)
	must(e)
	must(s.Review(ctx, rep, memberID, domain.Review{Revision: "1", Decision: "verified", Members: member.Members}))
	member.Members = []string{users[5]}
	if _, e = s.Submit(ctx, user, member); e == nil {
		t.Fatal("member submitted for other student")
	}
	must(s.Tag(ctx, user, award, false))
	awards, e := s.Awards(ctx, "", award)
	must(e)
	if len(awards[0].Members) > 0 {
		t.Fatal("tag leaked")
	}
	parallel(func() error {
		return s.Review(ctx, admin, "K1", domain.Review{Revision: "1", Decision: "revoked", Reason: "error"})
	})
	points, e := s.Points(ctx, user)
	must(e)
	if points[0].Delta != -100 || points[0].After != 100 || points[2].After != 1010 {
		t.Fatal(points[:3])
	}
	c := domain.Claim{Members: []string{user}, Event: "Event", Organizer: "PTIT", Subject: "CAL", Year: 2025, Category: "Cá nhân", Level: "Khoa", Prize: "Ba", Recipient: "Name", Evidence: "https://example.org"}
	id, e := s.Submit(ctx, user, c)
	must(e)
	must(s.Review(ctx, rep, id, domain.Review{Revision: "1", Decision: "rejected", Reason: "error"}))
	c.ID = id
	files := &objects{files: map[string][]byte{}}
	s.Objects = files
	c.Evidence = "data:application/pdf;base64,JVBERi0xLjcK"
	exec("ALTER TABLE honors_evidence ADD CONSTRAINT fail_insert CHECK (evidence NOT LIKE 's3:%')")
	if _, e = s.Submit(ctx, user, c); e == nil || len(files.files) != 0 {
		t.Fatal("orphaned object", e)
	}
	exec("ALTER TABLE honors_evidence DROP CONSTRAINT fail_insert")

	_, e = s.Submit(ctx, user, c)
	must(e)
	if e = s.Review(ctx, rep, id, domain.Review{Revision: "1", Decision: "rejected", Reason: "old"}); e != domain.ErrStale {
		t.Fatal("stale decision accepted", e)
	}
	retryID, e := s.Submit(ctx, user, c)
	if e != nil || retryID != id || len(files.files) != 1 {
		t.Fatal("retry created new revision", e)
	}
	exec("UPDATE identity_users SET school='OTHER' WHERE id=$1", rep)
	if _, e = s.Evidence(ctx, rep, id); e == nil || files.reads != 0 {
		t.Fatal("cross-school object access")
	}
	if e = s.Review(ctx, rep, id, domain.Review{Revision: "1", Decision: "verified", Members: []string{user}}); e == nil {
		t.Fatal("cross-school review")
	}
	b, e := s.Evidence(ctx, user, id)
	if e != nil || b != c.Evidence {
		t.Fatal("object mismatch", e)
	}
	b, e = s.Evidence(ctx, admin, id)
	if e != nil || b != c.Evidence {
		t.Fatal("admin missing access", e)
	}
	var previous string
	must(db.QueryRow(ctx, "SELECT evidence FROM honors_evidence_archive WHERE claim_id=$1", id).Scan(&previous))
	if previous != "https://example.org" {
		t.Fatal("previous object not retained")
	}
	parallel(func() error {
		return pgx.BeginFunc(ctx, db, func(tx pgx.Tx) error {
			_, e := Publish(ctx, tx, users[1], "C1", "C1", "PTIT", "CAL", "Khoa", 2026, true, []domain.Result{{UserID: user, Score: 10, Perfect: true, Prize: "Nhất"}, {UserID: users[4], Score: 5}})
			return e
		})
	})
	ranks, e := s.Ranks(ctx)
	must(e)
	if ranks[0].Score != 1240 {
		t.Fatal(ranks)
	}

	eq.Title = domain.Leader
	_, e = s.Collection(ctx, user, &eq)
	must(e)
	for _, contest := range []string{"C2", "C3"} {
		must(pgx.BeginFunc(ctx, db, func(tx pgx.Tx) error {
			_, err := Publish(ctx, tx, users[1], contest, contest, "PTIT", "CAL", "Khoa", 2026, true, []domain.Result{{UserID: user, Score: 1}, {UserID: users[4], Score: 9}})
			return err
		}))
	}
	collection, e := s.Collection(ctx, user, nil)
	must(e)
	if collection.Equipped.Title != "" {
		t.Fatal("lost title still equipped")
	}
	if _, e = s.Collection(ctx, user, &eq); e == nil {
		t.Fatal("lost title can be reequipped")
	}
	must(pgx.BeginFunc(ctx, db, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, "UPDATE identity_users SET role='lecturer' WHERE id=$1", users[4]); err != nil {
			return err
		}
		return ReconcileLeader(ctx, tx)
	}))
	var leader string
	must(db.QueryRow(ctx, "SELECT user_id::text FROM honors_titles WHERE name=$1 AND lost IS NULL", domain.Leader).Scan(&leader))
	if leader != user {
		t.Fatal("ineligible leader retained", leader)
	}
}
