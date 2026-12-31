package httpadapter

import (
	"context"
	"encoding/json"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/bootstrap"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition"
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
	schema := pgx.Identifier{"learning_" + uuid.NewString()}.Sanitize()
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
 select ('00000000-0000-4000-8000-00000000000'||n)::uuid,n||'@example.test','User '||n,'','Private name' from generate_series(1,7) n;`)
	seed, err := os.ReadFile("../../../../../../db/seeds/learning.sql")
	if err != nil {
		t.Fatal(err)
	}
	run(string(seed))
	return db
}
func TestExamLifecycle(t *testing.T) {
	db := database(t)
	r := gin.New()
	r.Use(func(c *gin.Context) {
		if id := c.GetHeader("Actor"); id != "" {
			c.Set("userID", "00000000-0000-4000-8000-00000000000"+id)
			role := "student"
			if id == "3" {
				role = "admin"
			}
			if id == "2" || id == "4" {
				role = "lecturer"
			}
			c.Set("role", role)
		}
	})
	Mount(r.Group(""), bootstrap.Learning{Pool: db})
	call := func(actor, path, body, key string, code int) string {
		t.Helper()
		method := "POST"
		if body == "" {
			method = "GET"
		}
		if strings.HasPrefix(path, "/exams/") && body != "" && !strings.HasSuffix(path, "/submit") && !strings.HasSuffix(path, "/start") {
			method = "PUT"
		}
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		req.Header.Set("Actor", actor)
		req.Header.Set("Idempotency-Key", key)
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != code {
			t.Errorf("%s %s got %d %s", method, path, w.Code, w.Body.String())
		}
		return w.Body.String()
	}
	exec := func(sql string) {
		if _, e := db.Exec(t.Context(), sql); e != nil {
			t.Fatal(e)
		}
	}
	call("", "/sets", "", "", 200)
	call("1", "/questions", "", "", 403)
	call("2", "/questions", "", "", 200)
	call("1", "/questions/page", "", "", 403)
	call("2", "/questions/page?page=0", "", "", 422)
	call("2", "/questions/page?subject=invalid", "", "", 422)
	call("2", "/questions/page?pending=maybe", "", "", 422)
	var page contract.QuestionPage
	if err := json.Unmarshal([]byte(call("2", "/questions/page?subject=ALG&available=true&recent=Q3,Q2", "", "", 200)), &page); err != nil || len(page.Questions) != 3 || page.Questions[0].Id != "Q3" || page.Questions[0].Answer == nil {
		t.Fatal("unexpected question page", page, err)
	}
	if err := json.Unmarshal([]byte(call("2", "/questions/page?search=nonexistent", "", "", 200)), &page); err != nil || page.Total != 0 || len(page.Questions) != 0 {
		t.Fatal("expected empty search", err, page)
	}
	call("1", "/contests", "", "", 200)
	call("2", "/manage/contests", "", "", 200)
	if s := call("1", "/results/C2", "", "", 200); strings.Contains(s, "score") || strings.Contains(s, "solution") {
		t.Error(s)
	}
	call("2", "/manage/contests/C2/publish", `{"count":1}`, "", 409)
	call("2", "/manage/contests/C2/grade", `{"attempt":"N1","marks":[{"id":"Q11","score":5,"comment":""}]}`, "", 200)
	call("2", "/manage/contests/C2/publish", `{"count":1}`, "", 200)
	if s := call("1", "/results/C2", "", "", 200); !strings.Contains(s, `"score":10`) {
		t.Error(s)
	}
	exec(`insert into honors_points(user_id,actor,metric,source,source_key,before_score,delta,matrix)
 select id,id,'XP','Historical','question:fixture-'||n,(n-1)*10,case when n=99 then 0 else 10 end,true
 from identity_users cross join generate_series(1,99) n where id='00000000-0000-4000-8000-000000000001' order by n`)
	for _, tc := range []struct{ body, xp string }{{`{"answer":"C","daily":false}`, `"xp":10`}, {`{"answer":"C","daily":true}`, `"xp":20`}, {`{"answer":"C","daily":true}`, `"xp":0`}} {
		if s := call("1", "/practice/Q1/check", tc.body, "", 200); !strings.Contains(s, tc.xp) {
			t.Error(s)
		}
	}
	var xp int
	var granted bool
	if e := db.QueryRow(t.Context(), `select xp,exists(select from honors_titles where user_id=p.user_id and name='Bậc thầy ma trận') from honors_profiles p where user_id='00000000-0000-4000-8000-000000000001'`).Scan(&xp, &granted); e != nil || xp != 1010 || !granted {
		t.Fatal("AT01", xp, granted, e)
	}
	call("7", "/contests/C1/registration", `{"registered":true}`, "", 200)
	call("1", "/practice/Q8/check", `{"answer":"D","daily":false}`, "", 403)
	call("1", "/contests/C1/registration", `{"registered":true}`, "", 200)
	call("1", "/exams/C1/start", "{}", "", 409)
	exec("update contests set deadline=now()-interval '2 minutes',opens_at=now()-interval '1 minute' where id='C1'")
	call("1", "/exams/C1/start", "{}", "", 200)
	room := call("1", "/exams/C1", "", "", 200)
	if strings.Contains(room, "solution") || strings.Contains(room, `"answer":`) {
		t.Error(room)
	}
	var v contract.ExamRoom
	if e := json.Unmarshal([]byte(room), &v); e != nil {
		t.Fatal(e)
	}
	payload := `{"attempt":"` + v.Attempt + `","revision":0,"answers":[{"id":"Q8","value":"D"},{"id":"Q9","value":"6"},{"id":"Q10","value":"2,5"}]}`
	var wg sync.WaitGroup
	for i := range 2 {
		wg.Go(func() { call("1", "/exams/C1/submit", payload, string(rune('a'+i)), 200) })
	}
	wg.Wait()
	call("1", "/exams/C1/submit", "{}", "a", 409)
	for _, pair := range []struct{ user, items string }{
		{"5", `[{"id":"Q8","value":"D"},{"id":"Q10","value":"2.5"}]`},
		{"6", `[{"id":"Q8","value":"D"},{"id":"Q9","value":"6"}]`},
		{"7", `[{"id":"Q8","value":"D"}]`},
	} {
		call(pair.user, "/exams/C1/start", "{}", "", 200)
		if e := json.Unmarshal([]byte(call(pair.user, "/exams/C1", "", "", 200)), &v); e != nil {
			t.Fatal(e)
		}
		body := `{"attempt":"` + v.Attempt + `","revision":0,"answers":` + pair.items + `}`
		if pair.user == "7" {
			call(pair.user, "/exams/C1", body, "", 200)
		} else {
			call(pair.user, "/exams/C1/submit", body, "", 200)
		}
	}
	exec("update exam_attempts set expires_at=now()-interval '1 second' where submitted_at is null")
	if e := competition.Expire(t.Context(), db); e != nil {
		t.Fatal(e)
	}
	if s := call("7", "/results/C1", "", "", 200); !strings.Contains(s, `"answered":1`) {
		t.Error(s)
	}
	call("5", "/results/C1", "", "", 200)
	exec("update contests set deadline=now()-interval '2 hours',opens_at=now()-interval '1 hour',closes_at=now() where id='C1'")
	for range 2 {
		wg.Go(func() { call("2", "/manage/contests/C1/publish", `{"count":4}`, "", 200) })
	}
	wg.Wait()
	for i, actor := range []string{"1", "5", "6", "7"} {
		var board contract.ExamBoard
		if err := json.Unmarshal([]byte(call(actor, "/results/C1", "", "", 200)), &board); err != nil {
			t.Fatal(err)
		}
		if len(board.Entries) != 4 || board.Mine == nil || *board.Mine.After != []int{1240, 1213, 1187, 1160}[i] || *board.Mine.Rank != i+1 {
			t.Fatal("AT03", actor, board)
		}
	}
	if s := call("", "/results/C1", "", "", 200); strings.Contains(s, "solution") || strings.Contains(s, "answers") {
		t.Error(s)
	}

	call("1", "/results/C1/appeals", `{"question":"Q9","reason":"Kiểm tra lại"}`, "", 200)
	if strings.Contains(call("2", "/manage/appeals", "", "", 200), "Kiểm tra lại") {
		t.Fatal("unassigned lecturer saw appeal")
	}
	var appeals contract.ExamAppeals
	if e := json.Unmarshal([]byte(call("3", "/manage/appeals", "", "", 200)), &appeals); e != nil || len(appeals.Appeals) != 1 || appeals.Appeals[0].Student != "User 1" {
		t.Fatal(e)
	}
	appealPath := "/manage/appeals/" + appeals.Appeals[0].Id
	call("2", appealPath, `{"message":"test"}`, "", 404)
	call("3", appealPath, `{"message":"Cần xem lại","refer":true}`, "", 200)
	call("4", appealPath, `{"message":"test"}`, "", 404)
	if !strings.Contains(call("2", "/manage/appeals", "", "", 200), "Cần xem lại") {
		t.Fatal("missing referral")
	}
	call("2", appealPath, `{"message":"Đã kiểm tra."}`, "", 200)
	call("3", appealPath, `{"message":"test"}`, "", 404)
	var resolved bool
	if err := db.QueryRow(t.Context(), "select resolved_at is not null from exam_appeals where id=$1", appeals.Appeals[0].Id).Scan(&resolved); err != nil || !resolved {
		t.Fatal("missing resolution time", err)
	}
	call("4", "/manage/contests/C1/grade", "", "", 403)
	call("1", "/sets/S1", `{"saved":true}`, "", 200)
	call("1", "/exams/mock-S1/start", "{}", "", 200)
	if e := json.Unmarshal([]byte(call("1", "/exams/mock-S1", "", "", 200)), &v); e != nil {
		t.Fatal(e)
	}
	draft := `{"attempt":"` + v.Attempt + `","revision":0,"answers":[{"id":"Q1","value":"C","flagged":true}]}`
	call("1", "/exams/mock-S1", draft, "", 200)
	call("1", "/exams/mock-S1", draft, "", 409)
	if s := call("1", "/exams/mock-S1", "", "", 200); !strings.Contains(s, `"flagged":true`) {
		t.Error(s)
	}
	call("1", "/exams/mock-S1/submit", strings.Replace(draft, "revision\":0", "revision\":1", 1), "", 200)
	if s := call("1", "/results/mock-S1", "", "", 200); !strings.Contains(s, `"score":1`) {
		t.Error(s)
	}
	call("1", "/exams/mock-S1/start", "{}", "", 200)
	if s := call("1", "/exams/mock-S1", "", "", 200); strings.Contains(s, v.Attempt) {
		t.Error(s)
	}
	var receipt contract.LearningReceipt
	extract := func(s string) string {
		if e := json.Unmarshal([]byte(s), &receipt); e != nil || receipt.Id == "" {
			t.Fatal(s)
		}
		return receipt.Id
	}
	question := extract(call("1", "/questions", `{"subject":"ALG","topic":"Ma trận","text":"Bậc của ma trận đơn vị cấp 3?","kind":"number","answer":"3","solution":"Bằng cấp ma trận."}`, "", 200))
	if s := call("2", "/manage/contests", "", "", 200); !strings.Contains(s, `"pendingQuestions":1`) {
		t.Fatal("missing contribution count")
	}
	if s := call("1", "/contests", "", "", 200); strings.Contains(s, "pendingQuestions") {
		t.Fatal("private queue count was public")
	}
	call("2", "/questions/"+question+"/review", `{"reason":"missing decision"}`, "", 422)
	call("2", "/questions/"+question+"/review", `{"approve":true,"reason":""}`, "", 200)
	var bank contract.QuestionList
	if e := json.Unmarshal([]byte(call("2", "/questions", "", "", 200)), &bank); e != nil {
		t.Fatal(e)
	}
	seen := map[string]bool{}
	for _, q := range bank.Questions {
		if q.PreviouslySeen != nil && *q.PreviouslySeen {
			seen[q.Id] = true
		}
	}
	if !seen[question] || !seen["Q1"] || !seen["Q8"] {
		t.Fatal("missing prior exposure indicators")
	}
	call("2", "/questions/"+question+"/review", `{"approve":true,"reason":""}`, "", 409)
	now := time.Now()
	spec := contract.ExamSpec{Name: "Thi thử nghiệm", Rated: true, Organizer: "PTIT", Subject: "ALG", School: "PTIT", Level: "Trường", Rules: "Một lượt", Minutes: 30, Deadline: stamp(now.Add(time.Hour)), Open: stamp(now.Add(2 * time.Hour)), Close: stamp(now.Add(3 * time.Hour))}
	creation, e := json.Marshal(contract.ContestDraft{Draft: true, Spec: spec, Paper: []contract.PaperItem{{Id: question, Points: 4.5}}})
	if e != nil {
		t.Fatal(e)
	}
	created := extract(call("2", "/manage/contests", string(creation), "create", 200))
	call("2", "/manage/contests", string(creation), "other", 422)
	if s := call("", "/contests", "", "", 200); strings.Contains(s, created) {
		t.Fatal("draft visible")
	}
	call("2", "/manage/contests/"+created+"/open", "{}", "", 200)
	if s := call("", "/contests", "", "", 200); !strings.Contains(s, created) {
		t.Fatal("missing newly opened contest")
	}
	call("1", "/contests/"+created+"/registration", `{"registered":true}`, "", 403)

	newSet := `{"name":"Ứng dụng","subject":"ALG","topic":"Ma trận","goal":"Ôn luyện","minutes":15,"questions":["Q1"]}`
	call("1", "/sets", newSet, "", 403)
	call("2", "/sets", strings.Replace(newSet, "Q1", question, 1), "", 422)
	call("2", "/sets", newSet, "", 200)
	if s := call("", "/sets", "", "", 200); !strings.Contains(s, "Ứng dụng") {
		t.Error("missing practice set")
	}

	exec("update identity_users set school='PTIT' where id='00000000-0000-4000-8000-000000000001'")
	call("1", "/contests/"+created+"/registration", `{"registered":true}`, "", 200)
	exec("update contests set deadline=now()-interval '2 minutes',opens_at=now()-interval '1 minute' where not published")
	call("1", "/exams/"+created+"/start", "{}", "", 200)
	if e := json.Unmarshal([]byte(call("1", "/exams/"+created, "", "", 200)), &v); e != nil {
		t.Fatal(e)
	}
	call("1", "/exams/"+created+"/submit", `{"attempt":"`+v.Attempt+`","revision":0,"answers":[{"id":"`+question+`","value":"3"}]}`, "", 200)
	exec("update contests set deadline=now()-interval '2 hours',opens_at=now()-interval '1 hour',closes_at=now() where not published")
	call("2", "/manage/contests/"+created+"/grade", `{"attempt":"`+v.Attempt+`","marks":[],"prize":"Nhất"}`, "", 200)
	call("2", "/manage/contests/"+created+"/publish", `{"count":1}`, "", 200)
	var board contract.ExamBoard
	if e := json.Unmarshal([]byte(call("1", "/results/"+created, "", "", 200)), &board); e != nil {
		t.Fatal(e)
	}
	if board.Mine == nil || *board.Mine.Before != 1240 || *board.Mine.After != 1240 || *board.Mine.Prize != "Nhất" {
		t.Error("AT10", board)
	}
}
