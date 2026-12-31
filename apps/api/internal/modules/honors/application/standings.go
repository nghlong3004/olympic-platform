package application

import (
	"context"
	"strings"
	"unicode/utf8"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

type StandingFilter struct {
	Metric, Subject, School string
	Page, Size              int
}

type Standing struct {
	ID, Name, School, Avatar, Title string
	Score, Delta, Rank              int
}

type PersonalStanding struct{ Rank, Score, Gap, Page int }

type StandingPage struct {
	Items   []Standing
	Schools []string
	Total   int
	Self    *PersonalStanding
}

func (s Service) Standings(ctx context.Context, actor Actor, f StandingFilter) (StandingPage, error) {
	if f.Page < 1 || f.Page > 1000000 || f.Size < 1 || f.Size > 20 || utf8.RuneCountInString(f.School) > 255 || strings.ContainsRune(f.School, 0) {
		return StandingPage{}, domain.ErrInvalid
	}
	switch f.Metric {
	case "Rating":
		if f.Subject == "" {
			f.Subject = "ALG"
		}
		if f.Subject != "ALG" && f.Subject != "CAL" && f.Subject != "ENG" {
			return StandingPage{}, domain.ErrInvalid
		}
	case "XP", "Honor":
		if f.Subject != "" {
			return StandingPage{}, domain.ErrInvalid
		}
	default:
		return StandingPage{}, domain.ErrInvalid
	}
	return s.store.Standings(ctx, actor.ID, f)
}
