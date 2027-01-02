package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	httpadapter "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/in/http"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/token"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

func testDB(t *testing.T) *pgxpool.Pool {
	t.Helper()
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set TEST_DATABASE_URL to run PostgreSQL integration tests")
	}
	cfg, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		t.Fatal("invalid TEST_DATABASE_URL")
	}
	schema := pgx.Identifier{"auth_" + uuid.NewString()}.Sanitize()
	cfg.ConnConfig.RuntimeParams["search_path"] = schema
	db, err := pgxpool.NewWithConfig(t.Context(), cfg)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(db.Close)
	if _, err = db.Exec(t.Context(), "CREATE SCHEMA "+schema); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if _, err := db.Exec(context.Background(), "DROP SCHEMA "+schema+" CASCADE"); err != nil {
			t.Error(err)
		}
	})
	for _, name := range []string{"00001_identity", "00003_community", "00005_role_audit", "00010_lecturer_requests", "00011_google_identity"} {
		sql, err := os.ReadFile("../../db/migrations/" + name + ".sql")
		if err != nil {
			t.Fatal(err)
		}
		up, _, ok := strings.Cut(string(sql), "-- +goose Down")
		if !ok {
			t.Fatal("missing down migration")
		}
		if _, err = db.Exec(t.Context(), up); err != nil {
			t.Fatal(err)
		}
	}
	return db
}

type testMailbox struct {
	last  string
	count int
}

func (m *testMailbox) SendCode(_ context.Context, _, _, code string) error {
	m.last = code
	m.count++
	return nil
}

func TestIdentityFlow(t *testing.T) {
	db := testDB(t)
	store := postgres.Store{DB: db}
	key := []byte(uuid.NewString())
	mail := &testMailbox{}
	service, err := application.New(store, token.New(key), mail, key, nil)
	if err != nil {
		t.Fatal(err)
	}
	gin.SetMode(gin.TestMode)
	r := httpserver.New(slog.New(slog.DiscardHandler), db.Ping)
	const origin = "http://localhost:5173"
	httpadapter.Handler{Service: service, Origin: origin}.Mount(r)
	request := func(path, body, access, refresh string) *httptest.ResponseRecorder {
		method := "POST"
		if body == "" {
			method = "GET"
		} else if strings.HasSuffix(path, "/role") {
			method = "PATCH"
		}
		req := httptest.NewRequest(method, "/api/v1/"+path, strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Origin", origin)
		req.Header.Set("X-CSRF-Protection", "1")
		if access != "" {
			req.Header.Set("Authorization", "Bearer "+access)
		}
		if refresh != "" {
			req.AddCookie(&http.Cookie{Name: "refresh_token", Value: refresh})
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w
	}
	call := func(status int, path, body, access, refresh string) *httptest.ResponseRecorder {
		t.Helper()
		w := request(path, body, access, refresh)
		if w.Code != status {
			t.Fatalf("%s: got %d, want %d", path, w.Code, status)
		}
		return w
	}
	pair := func(w *httptest.ResponseRecorder) (string, string) {
		t.Helper()
		var response struct{ AccessToken string }
		if json.Unmarshal(w.Body.Bytes(), &response) != nil || response.AccessToken == "" || len(w.Result().Cookies()) != 1 {
			t.Fatal("missing session")
		}
		return response.AccessToken, w.Result().Cookies()[0].Value
	}
	update := func(query string) {
		t.Helper()
		if _, err := db.Exec(t.Context(), query); err != nil {
			t.Fatal(err)
		}
	}
	const email = `{"email":"user@example.test"}`
	const register = `{"email":"USER@example.test","password":"original-password","displayName":"An An"}`
	const login = `{"email":"user@example.test","password":"original-password"}`
	verify := func(code string) string {
		return fmt.Sprintf(`{"email":"user@example.test","otp":%q,"password":"original-password"}`, code)
	}
	call(401, "auth/me", "", "", "")
	if call(200, "auth/providers", "", "", "").Body.String() != `{"googleRedirect":false}` {
		t.Fatal("Google unexpectedly enabled")
	}
	call(503, "auth/google/authorize", `{"mode":"login"}`, "", "")
	call(503, "account/google/authorize", "{}", "", "")
	call(404, "auth/google", `{"credential":"x"}`, "", "")
	call(401, "account/google", "", "", "")
	call(202, "auth/forgot-password", email, "", "")
	if mail.count != 0 {
		t.Fatal("sent code for unknown account")
	}
	call(202, "auth/register", register, "", "")
	call(202, "auth/register", register, "", "")
	if mail.count != 1 || len(mail.last) != 6 {
		t.Fatal("missing code or cooldown")
	}
	call(401, "auth/login", login, "", "")
	for i := 0; i < 5; i++ {
		call(422, "auth/verify-email", verify("xxxxxx"), "", "")
	}
	call(422, "auth/verify-email", verify(mail.last), "", "")
	update(`UPDATE identity_challenges SET sent_at=now()-interval '2 minutes'`)
	call(202, "auth/register", register, "", "")
	update(`UPDATE identity_challenges SET sent_at=now()-interval '11 minutes'`)
	call(422, "auth/verify-email", verify(mail.last), "", "")
	call(202, "auth/register", register, "", "")
	call(422, "auth/verify-email", strings.Replace(verify(mail.last), "original-password", "different-password", 1), "", "")
	a, rt := pair(call(200, "auth/verify-email", verify(mail.last), "", ""))
	call(422, "auth/verify-email", verify(mail.last), "", "")
	call(202, "auth/register", register, "", "")
	if mail.count != 3 {
		t.Fatal("unexpected email count")
	}
	call(200, "auth/me", "", a, "")
	call(403, "admin/users", "", a, "")
	update(`UPDATE identity_users SET role='admin'`)
	list := call(200, "admin/users", "", a, "")
	if strings.Contains(list.Body.String(), "password") {
		t.Fatal("private field in user list")
	}
	actor, err := service.Me(t.Context(), a)
	if err != nil {
		t.Fatal(err)
	}
	call(403, "admin/users/"+actor.ID+"/role", `{"role":"student","reason":"test"}`, a, "")
	call(202, "auth/register", strings.NewReplacer("USER@", "duplicate@", "An An", "AN   an").Replace(register), "", "")
	call(409, "auth/verify-email", strings.Replace(verify(mail.last), "user@", "duplicate@", 1), "", "")
	call(202, "auth/register", strings.NewReplacer("USER@", "other@", "An An", "Anh").Replace(register), "", "")
	otherAccess, otherCookie := pair(call(200, "auth/verify-email", strings.Replace(verify(mail.last), "user@", "other@", 1), "", ""))
	target, err := service.Me(t.Context(), otherAccess)
	if err != nil {
		t.Fatal(err)
	}
	path := "admin/users/" + target.ID + "/role"
	call(403, "admin/users/"+actor.ID+"/role", `{"role":"admin","reason":"test"}`, otherAccess, "")
	call(422, path, `{"role":"lecturer"}`, a, "")
	call(422, path, `{"role":"owner"}`, a, "")
	call(404, "admin/users/"+uuid.NewString()+"/role", `{"role":"student","reason":"test"}`, a, "")
	call(422, path, `{"role":"school_representative","reason":"test"}`, a, "")
	const applicationPath = "lecturer-requests"
	const applicationBody = `{"school":"PTIT","message":"Lecturer in applied algebra"}`
	call(401, applicationPath, "", "", "")
	call(403, applicationPath, applicationBody, a, "")
	call(422, applicationPath, `{"school":"PTIT","message":"Too short"}`, otherAccess, "")
	call(422, applicationPath, `{"role":"admin","school":"PTIT","message":"Lecturer in applied algebra"}`, otherAccess, "")
	call(201, applicationPath, applicationBody, otherAccess, "")
	call(409, applicationPath, applicationBody, otherAccess, "")
	if user, err := service.Me(t.Context(), otherAccess); err != nil || user.Role != "student" || user.School != "" {
		t.Fatal("application bypassed verification")
	}
	var queue []struct{ ID, Status, Message string }
	pending := func() string {
		t.Helper()
		if err := json.Unmarshal(call(200, applicationPath, "", a, "").Body.Bytes(), &queue); err != nil || len(queue) != 1 || queue[0].Status != "pending" {
			t.Fatal("missing pending application")
		}
		return applicationPath + "/" + queue[0].ID + "/review"
	}
	review := pending()
	const accept = `{"approve":true,"reason":"Verified"}`
	call(403, "admin/overview", "", otherAccess, "")
	call(401, "admin/overview", "", "", "")
	if !strings.Contains(call(200, "admin/overview", "", a, "").Body.String(), `"pending":1`) {
		t.Fatal("missing pending request")
	}
	call(403, review, accept, otherAccess, "")
	call(422, review, `{"approve":true,"reason":" "}`, a, "")
	call(422, review, `{"reason":"missing decision"}`, a, "")
	call(204, review, `{"approve":false,"reason":"Need department"}`, a, "")
	call(409, review, accept, a, "")
	if !strings.Contains(call(200, applicationPath, "", otherAccess, "").Body.String(), "Need department") {
		t.Fatal("applicant missing reason")
	}
	call(201, applicationPath, applicationBody, otherAccess, "")
	review = pending()
	call(204, review, accept, a, "")
	call(409, review, accept, a, "")
	if call(200, applicationPath, "", a, "").Body.String() != "[]" {
		t.Fatal("reviewed request still in queue")
	}
	call(200, path, `{"role":"lecturer","school":"PTIT","reason":"Verified"}`, a, "")
	call(422, "admin/users?role=invalid", "", a, "")
	overview := call(200, "admin/overview", "", a, "").Body.String()
	for _, v := range []string{`"pending":0`, `"role":"lecturer"`, `"reason":"Verified"`, `"schools":1`} {
		if !strings.Contains(overview, v) {
			t.Errorf("missing %s from %s", v, overview)
		}
	}
	if strings.Contains(call(200, "admin/users?role=admin", "", a, "").Body.String(), target.ID) {
		t.Fatal("incorrect role filter")
	}
	filtered := call(200, "admin/users?q=pti&role=lecturer", "", a, "")
	if !strings.Contains(filtered.Body.String(), target.ID) || strings.Contains(filtered.Body.String(), actor.ID) {
		t.Fatal("school search failed")
	}
	call(401, "auth/me", "", otherAccess, "")
	call(401, "auth/refresh", "{}", "", otherCookie)
	var changes int
	if err := db.QueryRow(t.Context(), `SELECT count(*) FROM identity_role_changes WHERE actor_id=$1 AND user_id=$2 AND new_role='lecturer' AND reason='Verified' AND new_school='PTIT'`, actor.ID, target.ID).Scan(&changes); err != nil || changes != 1 {
		t.Fatalf("role audit: %d, %v", changes, err)
	}
	update(`UPDATE identity_users SET role='lecturer'`)
	call(403, "admin/users", "", a, "")
	call(401, "auth/me", "", rt, "")
	call(401, "auth/refresh", "{}", "", a)
	rotated, newRT := pair(call(200, "auth/refresh", "{}", "", rt))
	if newRT == rt {
		t.Fatal("refresh was not rotated")
	}
	call(401, "auth/refresh", "{}", "", rt)
	call(401, "auth/me", "", rotated, "")
	call(401, "auth/refresh", "{}", "", newRT)
	a, rt = pair(call(200, "auth/login", login, "", ""))
	b, other := pair(call(200, "auth/login", login, "", ""))
	call(202, "auth/forgot-password", email, "", "")
	reset := fmt.Sprintf(`{"email":"user@example.test","otp":%q,"password":"replacement-password"}`, mail.last)
	call(204, "auth/reset-password", reset, "", "")
	call(422, "auth/reset-password", reset, "", "")
	call(401, "auth/me", "", a, "")
	call(401, "auth/me", "", b, "")
	call(401, "auth/refresh", "{}", "", rt)
	call(401, "auth/refresh", "{}", "", other)
	call(401, "auth/login", login, "", "")
	const newLogin = `{"email":"user@example.test","password":"replacement-password"}`
	a, rt = pair(call(200, "auth/login", newLogin, "", ""))
	w := call(204, "auth/logout", "{}", "", rt)
	if len(w.Result().Cookies()) != 1 || w.Result().Cookies()[0].MaxAge != -1 {
		t.Fatal("logout did not expire cookie")
	}
	call(401, "auth/me", "", a, "")
	call(401, "auth/refresh", "{}", "", rt)
	_, rt = pair(call(200, "auth/login", newLogin, "", ""))
	results := make(chan int, 2)
	for i := 0; i < 2; i++ {
		go func() { results <- request("auth/refresh", "{}", "", rt).Code }()
	}
	first, second := <-results, <-results
	if !(first == 200 && second == 401 || first == 401 && second == 200) {
		t.Fatalf("concurrent rotation: %d %d", first, second)
	}
	for i := 0; i < 4; i++ {
		call(401, "auth/login", login, "", "")
	}
	call(429, "auth/login", login, "", "")
}
