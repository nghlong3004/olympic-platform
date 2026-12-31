package application

import (
	"context"
	"testing"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

func TestClaimPermissionsBeforeStorage(t *testing.T) {
	s := Service{}
	ctx := t.Context()
	for _, actor := range []Actor{{}, {Role: "admin"}, {Role: "school_representative"}, {ID: "s", Role: "student"}, {ID: "l", Role: "lecturer"}, {ID: "t", Role: "team_leader"}} {
		if _, err := s.Claims(ctx, actor, true); err != domain.ErrForbidden {
			t.Fatal("manage", actor, err)
		}
		if err := s.Review(ctx, actor, "C", domain.Review{Decision: "verified"}); err != domain.ErrForbidden {
			t.Fatal("verify", actor, err)
		}
	}
	rep := Actor{ID: "r", Role: "school_representative"}
	if err := s.Review(ctx, rep, "C", domain.Review{Decision: "revoked"}); err != domain.ErrForbidden {
		t.Fatal("revoke", err)
	}
	for _, actor := range []Actor{{}, {Role: "student"}, {Role: "team_leader"}, rep, {ID: "a", Role: "admin"}} {
		if _, err := s.Submit(ctx, actor, domain.Claim{}); err != domain.ErrForbidden {
			t.Fatal("submit", actor, err)
		}
	}
	if _, err := s.Claims(ctx, Actor{}, false); err != domain.ErrForbidden {
		t.Fatal("my claims", err)
	}
	if _, err := s.Evidence(ctx, Actor{Role: "admin"}, "C"); err != domain.ErrForbidden {
		t.Fatal("evidence", err)
	}
	if _, err := s.Points(ctx, Actor{}); err != domain.ErrForbidden {
		t.Fatal("points", err)
	}
	if _, err := s.Collection(ctx, Actor{}, nil); err != domain.ErrForbidden {
		t.Fatal("collection", err)
	}
	if err := s.Tag(ctx, Actor{}, "A", true); err != domain.ErrForbidden {
		t.Fatal("tag", err)
	}
}

type awardStore struct{ Store }

func (awardStore) Awards(_ context.Context, _, id string) ([]Award, error) {
	if id == "old" {
		return []Award{{Revoked: true}}, nil
	}
	return []Award{}, nil
}

func TestAwardLookup(t *testing.T) {
	s := NewService(awardStore{})
	for id, want := range map[string]error{"old": domain.ErrRevoked, "unknown": domain.ErrMissing, "": nil} {
		if _, err := s.Awards(t.Context(), Actor{}, id); err != want {
			t.Fatal(id, err)
		}
	}
}
