package httpadapter

import (
	"strconv"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
	dto "olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

func standings(q request, s application.Service) (dto.StandingPage, error) {
	c := q.c
	page, err := strconv.Atoi(c.DefaultQuery("page", "1"))
	if err != nil {
		return dto.StandingPage{}, domain.ErrInvalid
	}
	size, err := strconv.Atoi(c.DefaultQuery("size", "20"))
	if err != nil {
		return dto.StandingPage{}, domain.ErrInvalid
	}
	v, err := s.Standings(q, q.actor, application.StandingFilter{
		Metric: c.DefaultQuery("metric", "Rating"), Subject: c.Query("subject"), School: c.Query("school"), Page: page, Size: size,
	})
	if err != nil {
		return dto.StandingPage{}, err
	}
	result := dto.StandingPage{Page: page, Size: size, Total: v.Total, Schools: v.Schools, Items: make([]dto.Standing, len(v.Items))}
	for i, p := range v.Items {
		result.Items[i] = dto.Standing{Id: p.ID, Name: p.Name, Avatar: p.Avatar, School: p.School, Title: p.Title, Score: p.Score, Delta: p.Delta, Rank: p.Rank}
	}
	if p := v.Self; p != nil {
		result.Self = &dto.PersonalStanding{Rank: p.Rank, Score: p.Score, Gap: p.Gap, Page: p.Page}
	}
	return result, nil
}
