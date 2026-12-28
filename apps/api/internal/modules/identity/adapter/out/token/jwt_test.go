package token

import (
	"testing"
	"time"

	"github.com/google/uuid"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

func TestTokenSeparationAndExpiry(t *testing.T) {
	start := time.Now().UTC().Truncate(time.Second)
	now := start
	j := New([]byte(uuid.NewString()))
	j.now = func() time.Time { return now }
	s := domain.Session{ID: uuid.NewString(), UserID: uuid.NewString(), ExpiresAt: start.Add(7 * 24 * time.Hour)}
	a, r, err := j.Sign(s)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = j.ReadAccess(r); err == nil {
		t.Fatal("refresh accepted as access")
	}
	if _, err = j.ReadRefresh(a); err == nil {
		t.Fatal("access accepted as refresh")
	}
	if _, err = New([]byte(uuid.NewString())).ReadAccess(a); err == nil {
		t.Fatal("wrong key accepted")
	}
	now = start.Add(899 * time.Second)
	if access, err := j.ReadAccess(a); err != nil || access.UserID != s.UserID || access.ID != s.ID {
		t.Fatalf("access: %v", err)
	}
	now = start.Add(900 * time.Second)
	if _, err = j.ReadAccess(a); err == nil {
		t.Fatal("access survived 15 minutes")
	}
	sess, err := j.ReadRefresh(r)
	if err != nil {
		t.Fatal(err)
	}
	_, rotated, err := j.Sign(sess)
	if err != nil || rotated == r {
		t.Fatal("rotation did not change JWT")
	}
	now = s.ExpiresAt.Add(-time.Second)
	if _, err = j.ReadRefresh(rotated); err != nil {
		t.Fatal(err)
	}
	now = s.ExpiresAt
	if _, err = j.ReadRefresh(rotated); err == nil {
		t.Fatal("rotation extended session beyond 7 days")
	}
}
