package httpadapter

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"image"
	"image/jpeg"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/bootstrap"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

func database(t *testing.T) *pgxpool.Pool {
	t.Helper()
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set TEST_DATABASE_URL to run PostgreSQL integration tests")
	}
	cfg, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		t.Fatal("invalid database connection")
	}
	schema := pgx.Identifier{"community_" + uuid.NewString()}.Sanitize()
	cfg.ConnConfig.RuntimeParams["search_path"] = schema
	db, err := pgxpool.NewWithConfig(t.Context(), cfg)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(db.Close)
	run := func(sql string) {
		t.Helper()
		if _, err := db.Exec(t.Context(), sql); err != nil {
			t.Fatal(err)
		}
	}
	run("create schema " + schema)
	t.Cleanup(func() {
		if _, err := db.Exec(context.Background(), "drop schema "+schema+" cascade"); err != nil {
			t.Error(err)
		}
	})
	files, err := filepath.Glob("../../../../../../db/migrations/*.sql")
	if err != nil {
		t.Fatal(err)
	}
	for _, f := range files {
		b, err := os.ReadFile(f)
		if err != nil {
			t.Fatal(err)
		}
		up, _, _ := strings.Cut(string(b), "-- +goose Down")
		run(up)
	}
	run(`insert into identity_users(id,email,display_name,password_hash,legal_name)
 select ('00000000-0000-4000-8000-00000000000'||n)::uuid,n||'@example.test','User '||n,'','Private name' from generate_series(1,6) n;`)
	seed, err := os.ReadFile("../../../../../../db/seeds/community.sql")
	if err != nil {
		t.Fatal(err)
	}
	run("update identity_users set role='team_leader' where display_name='User 5'; update identity_users set role='admin' where display_name='User 3';update identity_users set role='school_representative' where display_name='User 4'")
	run(string(seed))
	honors, err := os.ReadFile("../../../../../../db/seeds/honors.sql")
	if err != nil {
		t.Fatal(err)
	}
	run(string(honors))
	run(`insert into honors_awards(id,owner_id,school,event_key,event,organizer,category,year,subject,level,prize,team_id)
 values('H2','00000000-0000-4000-8000-000000000005','PTIT','test','Olympic','PTIT','Đồng đội',2026,'ALG','Trường','Nhất','TEAM1');
 insert into community_notifications(user_id,message,route) values ('00000000-0000-4000-8000-000000000001','Example','/home')`)
	return db
}

func TestCommunity(t *testing.T) {
	db := database(t)
	r := gin.New()
	const prefix = "00000000-0000-4000-8000-00000000000"
	r.Use(func(c *gin.Context) {
		who := c.GetHeader("Test-User")
		if who != "" {
			c.Set("userID", prefix+who)
			role := "student"
			if who == "3" {
				role = "admin"
			}
			if who == "4" {
				role = "school_representative"
			}
			if who == "5" {
				role = "team_leader"
			}
			c.Set("role", role)
		}
	})
	Mount(r.Group(""), bootstrap.Community(db))
	call := func(who, method, url, body string, status int) string {
		t.Helper()
		w := httptest.NewRecorder()
		req := httptest.NewRequest(method, url, strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Test-User", who)
		r.ServeHTTP(w, req)
		if w.Code != status {
			t.Errorf("%s %s expected %d got %d %s", method, url, status, w.Code, w.Body.String())
		}
		return w.Body.String()
	}
	call("", "GET", "/community-sidebar", "", 200)
	call("", "GET", "/posts", "", 200)
	notes := "/posts?kind=" + url.QueryEscape("Kinh nghiệm") + "&subject=CAL"
	var list []contract.FeedPost
	if err := json.Unmarshal([]byte(call("", "GET", notes+"&search="+url.QueryEscape("GHI"), "", 200)), &list); err != nil || len(list) != 1 || list[0].Id != "P2" {
		t.Fatal("study notes must match kind, subject and search")
	}
	for _, path := range []string{notes + "&search=%25", notes + "&page=1", "/posts?kind=" + url.QueryEscape("Thảo luận") + "&subject=CAL"} {
		if call("", "GET", path, "", 200) != "[]" {
			t.Fatal("unexpected posts for " + path)
		}
	}
	call("", "GET", notes+"&feed=saved", "", 403)
	call("5", "GET", "/post-options", "", 200)
	call("", "GET", "/reports", "", 403)
	call("3", "GET", "/reports", "", 200)
	assertSeen := func(expected bool) {
		t.Helper()
		var notices []contract.CommunityNotice
		if err := json.Unmarshal([]byte(call("1", "GET", "/notifications", "", 200)), &notices); err != nil || len(notices) != 1 || notices[0].Seen != expected {
			t.Fatalf("expected one notice with seen=%v, got %+v", expected, notices)
		}
	}
	call("5", "POST", "/notifications/1/seen", "", 404)
	call("5", "POST", "/notifications/seen", "", 200)
	assertSeen(false)
	call("1", "POST", "/notifications/seen", "", 200)
	assertSeen(true)
	call("1", "POST", "/notifications/1/seen", "", 200)
	call("4", "PATCH", "/profile", `{"name":"User 4","subject":"ENG","school":"HUST","legalName":"Other"}`, 400)
	call("4", "PATCH", "/profile", `{"name":"User 4","subject":"ENG","avatar":"star","bio":"Teacher"}`, 200)
	var representative contract.PublicProfile
	if err := json.Unmarshal([]byte(call("4", "GET", "/profiles/"+prefix+"4", "", 200)), &representative); err != nil {
		t.Fatal(err)
	}
	if representative.Person.School != "PTIT" || representative.LegalName != "Private name" || representative.Subject != "ENG" {
		t.Fatal("profile edit changed verified identity")
	}
	var photo bytes.Buffer
	if err := jpeg.Encode(&photo, image.NewRGBA(image.Rect(0, 0, 160, 160)), nil); err != nil {
		t.Fatal(err)
	}
	photo.WriteString("trailing metadata")
	edit := func(avatar string, status int) {
		call("4", "PATCH", "/profile", `{"name":"User 4","subject":"ENG","dailyGoal":7,"cover":"night","avatar":"`+avatar+`"}`, status)
	}
	edit("data:image/jpeg;base64,AAAA", 400)
	edit("photo:"+uuid.NewString(), 400)
	edit("data:image/jpeg;base64,"+base64.StdEncoding.EncodeToString(photo.Bytes()), 200)
	if err := json.Unmarshal([]byte(call("4", "GET", "/profiles/"+prefix+"4", "", 200)), &representative); err != nil || representative.DailyGoal == nil || *representative.DailyGoal != 7 {
		t.Fatal("goal was not saved")
	}
	public := call("", "GET", "/profiles/"+prefix+"4", "", 200)
	for _, key := range []string{"dailyGoal", "practicedToday", "streak"} {
		if strings.Contains(public, key) {
			t.Fatal("public profile includes " + key)
		}
	}
	token := representative.Person.Avatar
	edit(token, 200)
	photoPath := "/avatars/" + strings.TrimPrefix(token, "photo:")
	data := call("", "GET", photoPath, "", 200)
	if _, err := jpeg.Decode(strings.NewReader(data)); err != nil || strings.Contains(data, "trailing metadata") {
		t.Fatal("invalid photo")
	}
	edit("owl", 200)
	call("", "GET", photoPath, "", 404)
	var post contract.FeedPost
	if err := json.Unmarshal([]byte(call("", "GET", "/posts/P1", "", 200)), &post); err != nil {
		t.Fatal(err)
	}
	if len(post.Members) != 2 || post.Award.Id != "H1" {
		t.Fatal("unexpected public team award")
	}
	for _, m := range post.Members {
		if m.Id == prefix+"1" {
			t.Fatal("declined tag disclosed")
		}
	}
	call("1", "POST", "/posts/P1/reactions", `{"kind":"save","active":true}`, 200)
	if call("6", "GET", "/posts?feed=saved", "", 200) != "[]" || !strings.Contains(call("1", "GET", "/posts?feed=saved", "", 200), "P1") {
		t.Fatal("saved post isolation")
	}
	call("1", "POST", "/posts/P1/reactions", `{"kind":"save","active":false}`, 200)
	if call("1", "GET", "/posts?feed=saved", "", 200) != "[]" {
		t.Fatal("post still saved")
	}
	profile := "/profiles/" + prefix + "1"
	call("1", "PATCH", "/profile", `{"name":"  user   2 ","subject":"ALG"}`, 409)
	call("1", "PATCH", "/profile", `{"name":"DragonMath","subject":"ALG"}`, 200)
	call("1", "PATCH", "/profile", `{"name":"DragonTest","subject":"ALG"}`, 409)
	call("1", "PATCH", "/profile", `{"name":"DragonMath","subject":"CAL","bio":"Đại số"}`, 200)
	if !strings.Contains(call("1", "GET", profile, "", 200), "Nguyễn Minh Long") || strings.Contains(call("", "GET", profile, "", 200), "Nguyễn Minh Long") {
		t.Error("legal name visibility")
	}
	draft := `{"kind":"Vinh danh","subject":"ALG","awardId":"H2","title":"Giải Nhất","body":"Kết quả năm nay"}`
	call("1", "POST", "/posts", draft, 403)
	var wg sync.WaitGroup
	var ids [2]string
	for i := range ids {
		wg.Go(func() { ids[i] = call("5", "POST", "/posts", draft, 200) })
	}
	wg.Wait()
	if ids[0] != ids[1] {
		t.Fatal("duplicate team post")
	}
	var receipt contract.PostReceipt
	if err := json.Unmarshal([]byte(ids[0]), &receipt); err != nil {
		t.Fatal(err)
	}
	path := "/posts/" + receipt.Id
	if !strings.Contains(call("", "GET", path, "", 200), "H2") {
		t.Error("missing award")
	}
	if _, err := db.Exec(t.Context(), "update honors_awards set revoked=true where id='H2'"); err != nil {
		t.Fatal(err)
	}
	if strings.Contains(call("", "GET", path, "", 200), "H2") {
		t.Error("revoked award")
	}
	for range 2 {
		call("1", "POST", path+"/reactions", `{"kind":"like","active":true}`, 200)
	}
	if err := json.Unmarshal([]byte(call("1", "GET", path, "", 200)), &post); err != nil || post.Likes != 1 || !post.Liked {
		t.Error("reaction count")
	}
	call("1", "POST", path+"/comments", `{"body":"  "}`, 400)
	call("1", "POST", path+"/comments", `{"body":" <b>Test</b> "}`, 200)
	call("1", "DELETE", "/comments/CM1", "", 404)
	call("6", "DELETE", "/comments/CM1", "", 200)
	call("1", "POST", "/posts/P3/reports", `{"reason":"Spam"}`, 404)
	call("1", "POST", "/reports/RP1", `{"reason":"Spam","hide":true}`, 403)
	call("3", "POST", "/reports/RP1", `{"reason":"Spam","hide":true}`, 200)
	call("", "GET", "/posts/P3", "", 404)
	call("3", "GET", "/posts/P3", "", 200)
	t.Run("team management", func(t *testing.T) {
		call("1", "GET", "/manage/teams", "", 403)
		call("3", "GET", "/manage/teams", "", 200)
		call("5", "POST", "/manage/teams", "{}", 403)
		call("3", "PATCH", "/memberships/TEAM1", `{"visible":true}`, 403)
		call("2", "PATCH", "/memberships/TEAM1", `{"visible":true}`, 404)
		roster := contract.TeamRoster{Name: "Đội tiếng Anh", Subject: "ENG", School: "PTIT", CaptainId: prefix + "5", MemberIds: []string{prefix + "5", prefix + "6"}, SetIds: []string{}}
		save := func(status int) string {
			b, e := json.Marshal(contract.TeamChange{Team: roster, Reason: "Đầu năm học"})
			if e != nil {
				t.Fatal(e)
			}
			return call("3", "POST", "/manage/teams", string(b), status)
		}
		roster.CaptainId = prefix + "6"
		save(400)
		roster.CaptainId = prefix + "5"
		roster.School = "HUST"
		save(400)
		roster.School = "PTIT"
		roster.SetIds = []string{"unavailable"}
		save(400)
		roster.SetIds = []string{}
		var created contract.PostReceipt
		if e := json.Unmarshal([]byte(save(200)), &created); e != nil {
			t.Fatal(e)
		}
		save(409)
		roster.Id = created.Id
		roster.Revision = 1
		if roster.Id == "" {
			t.Fatal("missing team ID")
		}
		check := func(visible bool, revision int) {
			var found bool
			var n int
			err := db.QueryRow(t.Context(), "select is_public from community_members where team_id=$1 and user_id=$2", roster.Id, prefix+"6").Scan(&found)
			if err != nil || found != visible {
				t.Fatal("roster privacy", err)
			}
			err = db.QueryRow(t.Context(), "select count(*) from community_team_changes where team_id=$1 and actor_id=$2", roster.Id, prefix+"3").Scan(&n)
			if err != nil || n != revision {
				t.Fatal("team audit", err)
			}
		}
		check(false, 1)
		call("6", "PATCH", "/memberships/"+roster.Id, `{"visible":true}`, 200)
		call("6", "GET", "/memberships", "", 200)
		roster.Name = "Đội ngoại ngữ"
		save(200)
		save(409)
		check(true, 2)
		_, e := db.Exec(t.Context(), "update identity_users set role='student' where id=$1", prefix+"5")
		if e == nil {
			t.Fatal("captain demotion should fail")
		}
		_, e = db.Exec(t.Context(), "update identity_users set school='UET' where id=$1", prefix+"6")
		if e == nil {
			t.Fatal("member school change should fail")
		}
		roster.Revision = 2
		roster.MemberIds = roster.MemberIds[:1]
		save(200)
		call("6", "PATCH", "/memberships/"+roster.Id, `{"visible":true}`, 404)
	})
}
