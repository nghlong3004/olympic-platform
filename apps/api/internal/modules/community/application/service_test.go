package application

import (
	"context"
	"testing"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

func TestRejectBeforeStorage(t *testing.T) {
	ctx := t.Context()
	s := Service{}
	guest := domain.Actor{}
	student := domain.Actor{ID: "u", Role: "student"}
	for _, actor := range []domain.Actor{guest, student, {ID: "l", Role: "lecturer"}, {Role: "admin"}} {
		if _, err := s.TeamDirectory(ctx, actor); err != domain.Forbidden {
			t.Fatal("directory", actor, err)
		}
		if _, err := s.ChangeTeam(ctx, actor, domain.TeamChange{}); err != domain.Forbidden {
			t.Fatal("edit roster", actor, err)
		}
		if _, err := s.Reports(ctx, actor); err != domain.Forbidden {
			t.Fatal("reports", actor, err)
		}
	}
	for _, actor := range []domain.Actor{guest, {ID: "a", Role: "admin"}, {ID: "l", Role: "lecturer"}, {Role: "student"}} {
		if _, err := s.Memberships(ctx, actor); err != domain.Forbidden {
			t.Fatal("memberships", actor, err)
		}
		if _, err := s.Visibility(ctx, actor, "T1", true); err != domain.Forbidden {
			t.Fatal("roster privacy", actor, err)
		}
		if _, err := s.Options(ctx, actor); err != domain.Forbidden {
			t.Fatal("options", actor, err)
		}
		if _, err := s.Publish(ctx, actor, domain.Draft{}); err != domain.Forbidden {
			t.Fatal("publish", actor, err)
		}
	}
	if _, err := s.Feed(ctx, guest, FeedFilter{Feed: "saved"}); err != domain.Forbidden {
		t.Fatal("saved posts", err)
	}
	if _, err := s.Feed(ctx, guest, FeedFilter{Page: -1}); err != domain.Invalid {
		t.Fatal("negative page", err)
	}
	if _, err := s.Sidebar(ctx, "unknown"); err != domain.Invalid {
		t.Fatal("subject", err)
	}
	if _, err := s.Notices(ctx, guest); err != domain.Forbidden {
		t.Fatal("notices", err)
	}
	if _, err := s.MarkAll(ctx, guest); err != domain.Forbidden {
		t.Fatal("mark all", err)
	}
	if _, err := s.Seen(ctx, guest, "1"); err != domain.Forbidden {
		t.Fatal("mark one", err)
	}
	if _, err := s.Edit(ctx, guest, domain.Edit{}); err != domain.Forbidden {
		t.Fatal("profile", err)
	}
	if _, err := s.Edit(ctx, student, domain.Edit{Avatar: "data:image/jpeg;base64,invalid"}); err != domain.Invalid {
		t.Fatal("invalid upload", err)
	}
}

type profileStore struct{ Store }

func (profileStore) Profile(_ context.Context, _, id string) (Profile, error) {
	goal, today, streak := 5, 3, 7
	return Profile{Person: Author{ID: id, Name: "Public"}, LegalName: "Private", RenameAfter: "later", DailyGoal: &goal, PracticedToday: &today, Streak: &streak}, nil
}

func TestProfilePrivateFieldsOnlyForOwner(t *testing.T) {
	s := NewService(profileStore{})
	for _, viewer := range []domain.Actor{{}, {ID: "other", Role: "admin"}, {ID: "owner", Role: "student"}} {
		p, err := s.Profile(t.Context(), viewer, "owner")
		if err != nil || p.Person.Name != "Public" {
			t.Fatal(err, p)
		}
		own := viewer.ID == "owner"
		if (p.LegalName != "") != own || (p.RenameAfter != "") != own || (p.DailyGoal != nil) != own || (p.PracticedToday != nil) != own || (p.Streak != nil) != own {
			t.Fatal("unexpected owner fields", viewer, p)
		}
	}
}
