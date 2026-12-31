package httpadapter

import (
	"encoding/json"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/bootstrap"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

const testStudent = "00000000-0000-4000-8000-000000000001"
const anotherStudent = "00000000-0000-4000-8000-000000000005"

func practiceRouter(db *pgxpool.Pool) *gin.Engine {
	router := gin.New()
	router.Use(func(ctx *gin.Context) {
		if actor := ctx.GetHeader("Actor"); actor != "" {
			ctx.Set("userID", actor)
			ctx.Set("role", "student")
		}
	})
	Mount(router.Group(""), bootstrap.Learning{Pool: db})
	return router
}

func practiceRequest(t *testing.T, router *gin.Engine, user, path, payload, key string, want int) []byte {
	t.Helper()
	method := "GET"
	if payload != "" {
		method = "POST"
	}
	req := httptest.NewRequest(method, path, strings.NewReader(payload))
	req.Header.Set("Actor", user)
	if key != "" {
		req.Header.Set("Idempotency-Key", key)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != want {
		t.Errorf("%s %s got %d, want %d: %s", method, path, rec.Code, want, rec.Body.String())
	}
	return rec.Body.Bytes()
}

func preview(t *testing.T, router *gin.Engine, user string) contract.DailyPractice {
	t.Helper()
	b := practiceRequest(t, router, user, "/practice/daily", "", "", 200)
	for _, key := range []string{"answer", "hint", "solution", "tolerance", "options", "questions", "sets", "mistakes"} {
		if strings.Contains(string(b), `"`+key+`":`) {
			t.Errorf("unexpected field %s in daily preview", key)
		}
	}
	var result contract.DailyPractice
	if err := json.Unmarshal(b, &result); err != nil {
		t.Error(err)
	}
	return result
}

func TestDailyPreviewAndAtomicPractice(t *testing.T) {
	db := database(t)
	router := practiceRouter(db)
	initial := preview(t, router, "")
	if initial.Daily == nil || initial.Daily.Id != "Q1" || initial.Daily.Text == "" || initial.Completed || initial.Resume != nil {
		t.Fatalf("unexpected guest preview %+v", initial)
	}
	const check = "/practice/Q1/check"
	const correct = `{"answer":"C","daily":true}`
	practiceRequest(t, router, "", check, correct, "", 401)
	practiceRequest(t, router, testStudent, "/practice/Q2/check", `{"answer":"10","daily":true}`, "", 403)
	practiceRequest(t, router, testStudent, "/practice/Q8/check", `{"answer":"D","daily":false}`, "", 403)
	var wg sync.WaitGroup
	for _, key := range []string{"request-1", "request-2", "request-1", "request-2"} {
		wg.Go(func() {
			practiceRequest(t, router, testStudent, check, correct, key, 200)
		})
	}
	wg.Wait()
	practiceRequest(t, router, testStudent, check, `{"answer":"D","daily":true}`, "request-1", 409)
	var points, records, completed int
	err := db.QueryRow(t.Context(), `select
 (select coalesce(sum(delta),0) from honors_points where user_id=$1 and metric='XP'),
 (select count(*) from practice_checks where user_id=$1 and question_id='Q1'),
 (select count(*) from practice_completed where user_id=$1)`, testStudent).Scan(&points, &records, &completed)
	if err != nil || points != 30 || records != 2 || completed != 1 {
		t.Fatalf("XP=%d records=%d days=%d err=%v", points, records, completed, err)
	}
	self := preview(t, router, testStudent)
	if !self.Completed || self.Resume == nil || self.Resume.Id != "S1" {
		t.Fatalf("progress missing %+v", self)
	}
	for _, id := range []string{"", anotherStudent} {
		other := preview(t, router, id)
		if other.Completed || other.Resume != nil {
			t.Fatalf("leaked progress %+v", other)
		}
	}
	practiceRequest(t, router, testStudent, "/practice/Q2/check", `{"answer":"10","daily":false}`, "", 200)
	practiceRequest(t, router, testStudent, "/practice/Q3/check", `{"answer":"B","daily":false}`, "", 200)
	if v := preview(t, router, testStudent); v.Resume != nil {
		t.Fatalf("finished set offered for resume %+v", v.Resume)
	}
}

func TestDailyAssignmentRaceAndEmptyLibrary(t *testing.T) {
	db := database(t)
	router := practiceRouter(db)
	if _, err := db.Exec(t.Context(), "delete from practice_daily"); err != nil {
		t.Fatal(err)
	}
	var wg sync.WaitGroup
	ids := make([]string, 8)
	for i := range ids {
		wg.Go(func() {
			if v := preview(t, router, ""); v.Daily != nil {
				ids[i] = v.Daily.Id
			}
		})
	}
	wg.Wait()
	for _, id := range ids {
		if id == "" || id != ids[0] {
			t.Fatalf("inconsistent daily prompts %v", ids)
		}
	}
	if _, err := db.Exec(t.Context(), "delete from practice_daily; delete from learning_sets"); err != nil {
		t.Fatal(err)
	}
	if v := preview(t, router, testStudent); v.Daily != nil || v.Resume != nil || v.Completed {
		t.Fatalf("unexpected empty preview %+v", v)
	}
}

func TestPrivateRetryOnlyUntilCorrectAndForOwner(t *testing.T) {
	db := database(t)
	router := practiceRouter(db)
	if _, err := db.Exec(t.Context(), `update contests set published=true where id='C1';`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(t.Context(), `insert into practice_checks (user_id, question_id, correct) values ($1,'Q8',false)`, testStudent); err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		user     string
		expected bool
	}{{"", false}, {anotherStudent, false}, {testStudent, true}} {
		b := practiceRequest(t, router, tc.user, "/sets", "", "", 200)
		if strings.Contains(string(b), `"id":"Q8"`) != tc.expected || strings.Contains(string(b), `"solution":`) || strings.Contains(string(b), `"answer":`) {
			t.Fatalf("incorrect visibility for %q", tc.user)
		}
	}
	const action = "/practice/Q8/check"
	const body = `{"answer":"D","daily":false}`
	practiceRequest(t, router, anotherStudent, action, body, "not-owner", 403)
	practiceRequest(t, router, testStudent, action, `{"answer":"D"}`, "retry", 422)
	practiceRequest(t, router, testStudent, action, `{"answer":"D","daily":null}`, "retry", 422)
	feedback := practiceRequest(t, router, testStudent, action, body, "retry", 200)
	if !strings.Contains(string(feedback), `"correct":true`) {
		t.Fatal("expected a successful retry")
	}
	practiceRequest(t, router, testStudent, action, body, "retry", 200)
	practiceRequest(t, router, testStudent, action, body, "another", 403)
	if v := preview(t, router, testStudent); v.Resume != nil {
		t.Fatal("a private retry should not start a set")
	}
}

func TestResumeChoosesMostRecentlyTouchedUnfinishedSet(t *testing.T) {
	db := database(t)
	router := practiceRouter(db)
	for _, tc := range []struct{ id, answer, resume string }{{"Q1", "C", "S1"}, {"Q6", "A", "S3"}, {"Q6", "B", "S3"}, {"Q7", "C", "S1"}} {
		practiceRequest(t, router, testStudent, "/practice/"+tc.id+"/check", `{"answer":"`+tc.answer+`","daily":false}`, "", 200)
		if v := preview(t, router, testStudent); v.Resume == nil || v.Resume.Id != tc.resume {
			t.Fatalf("after %s expected %s, got %+v", tc.id, tc.resume, v.Resume)
		}
	}
}
