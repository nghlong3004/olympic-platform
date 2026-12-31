package application

import (
	"testing"

	exam "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition/domain"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

// No persistence is needed to reject a caller outside their role.
func TestRoleChecksPrecedeDatabaseAccess(t *testing.T) {
	ctx := t.Context()
	denied := func(err error) {
		t.Helper()
		if err != d.Denied {
			t.Fatalf("got %v, want access denied", err)
		}
	}
	for _, s := range []Service{NewService(nil, "", "lecturer"), NewService(nil, "test", "student"), NewService(nil, "test", "admin")} {
		_, err := s.List(ctx, true)
		denied(err)
		_, err = s.New(ctx, exam.Contest{}, nil)
		denied(err)
		denied(s.Open(ctx, "id"))
		_, err = s.Read(ctx, "id", true)
		denied(err)
		denied(s.Grade(ctx, "id", "attempt", "", nil))
		denied(s.Publish(ctx, "id", 1))
	}
	for _, s := range []Service{NewService(nil, "", "student"), NewService(nil, "test", "lecturer"), NewService(nil, "test", "admin")} {
		denied(s.Enroll(ctx, "id", true))
		_, err := s.Start(ctx, "id")
		denied(err)
		_, err = s.Current(ctx, "id")
		denied(err)
		denied(s.Update(ctx, "id", "attempt", 1, nil, true))
		denied(s.Appeal(ctx, "id", "q", "reason"))
	}
	for _, s := range []Service{NewService(nil, "", "admin"), NewService(nil, "test", "student")} {
		_, err := s.Appeals(ctx)
		denied(err)
		denied(s.Respond(ctx, "id", "reason", false))
	}
	denied(NewService(nil, "test", "lecturer").Respond(ctx, "id", "reason", true))
}
