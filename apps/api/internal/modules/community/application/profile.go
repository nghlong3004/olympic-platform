package application

import (
	"context"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

type ProfileStore interface {
	Avatar(context.Context, string) ([]byte, error)
	Profile(context.Context, string, string) (Profile, error)
	Edit(context.Context, string, domain.Edit) (string, error)
}

func (s Service) Avatar(ctx context.Context, id string) ([]byte, error) {
	return s.store.Avatar(ctx, id)
}

func (s Service) Profile(ctx context.Context, a domain.Actor, id string) (Profile, error) {
	profile, err := s.store.Profile(ctx, a.ID, id)
	if err != nil {
		return Profile{}, err
	}
	// Preserve the privacy boundary even if a different reader returns extra fields.
	if a.ID == "" || a.ID != profile.Person.ID {
		profile.LegalName, profile.RenameAfter = "", ""
		profile.DailyGoal, profile.PracticedToday, profile.Streak = nil, nil, nil
	}
	return profile, nil
}

func (s Service) Edit(ctx context.Context, a domain.Actor, e domain.Edit) (string, error) {
	if a.ID == "" {
		return "", domain.Forbidden
	}
	photo, err := decodeAvatar(e.Avatar)
	if err != nil {
		return "", err
	}
	// Name locks and the current photo token must be checked with the row locked.
	e.Photo = photo
	return s.store.Edit(ctx, a.ID, e)
}

type NoticeStore interface {
	Notices(context.Context, string) ([]Notice, error)
	Seen(context.Context, string, string) (string, error)
	MarkAll(context.Context, string) (string, error)
}

func (s Service) Notices(ctx context.Context, a domain.Actor) ([]Notice, error) {
	if a.ID == "" {
		return nil, domain.Forbidden
	}
	return s.store.Notices(ctx, a.ID)
}

func (s Service) Seen(ctx context.Context, a domain.Actor, id string) (string, error) {
	if a.ID == "" {
		return "", domain.Forbidden
	}
	return s.store.Seen(ctx, a.ID, id)
}

func (s Service) MarkAll(ctx context.Context, a domain.Actor) (string, error) {
	if a.ID == "" {
		return "", domain.Forbidden
	}
	return s.store.MarkAll(ctx, a.ID)
}
