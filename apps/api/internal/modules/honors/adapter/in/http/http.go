package httpadapter

import (
	"context"
	"errors"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
	dto "olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

type request struct {
	context.Context
	user, role, id string
	c              *gin.Context
}

func handle(public bool, fn func(request) (any, error)) gin.HandlerFunc {
	return func(c *gin.Context) {
		r := request{c.Request.Context(), c.GetString("userID"), c.GetString("role"), c.Param("id"), c}
		c.Header("Cache-Control", "private, no-store")
		if !public && r.user == "" {
			httpserver.Problem(c, 401, "unauthenticated")
			return
		}
		body, e := fn(r)
		var dbErr *pgconn.PgError
		switch {
		case e == nil:
			c.JSON(200, body)
		case errors.Is(e, domain.ErrInvalid):
			httpserver.Problem(c, 400, "invalid_input")
		case errors.Is(e, domain.ErrForbidden):
			httpserver.Problem(c, 403, "forbidden")
		case errors.Is(e, domain.ErrRevoked):
			httpserver.Problem(c, 410, "award_revoked")
		case errors.Is(e, pgx.ErrNoRows):
			httpserver.Problem(c, 404, "not_found")
		case errors.Is(e, domain.ErrStale):
			httpserver.Problem(c, 409, "claim_changed")
		case errors.Is(e, domain.ErrConflict) || errors.As(e, &dbErr) && dbErr.Code == "23505":
			httpserver.Problem(c, 409, "duplicate_award")
		default:
			_ = c.Error(e)
			httpserver.Problem(c, 500, "internal_error")
		}
	}
}
func people(input []postgres.Person) []dto.HonorPerson {
	out := []dto.HonorPerson{}
	for _, m := range input {
		out = append(out, dto.HonorPerson{Id: m.ID, Name: m.Name, Avatar: &m.Avatar})
	}
	return out
}
func Mount(r *gin.RouterGroup, db *pgxpool.Pool, evidence ...application.EvidenceStore) {
	s := postgres.Store{DB: db}
	if len(evidence) > 0 {
		s.Objects = evidence[0]
	}
	service := application.Service{Store: s}
	awards := handle(true, func(q request) (any, error) {
		rows, e := s.Awards(q, q.user, q.id)
		if e != nil {
			return nil, e
		}
		list := []dto.HonorAward{}
		for _, a := range rows {
			ids := []string{}
			for _, p := range a.Members {
				ids = append(ids, p.ID)
			}
			list = append(list, dto.HonorAward{Id: a.ID, OwnerId: a.Owner, OwnerName: a.Name, Category: a.Category, Level: a.Level, Organizer: a.Organizer, Year: a.Year, School: a.School, Event: a.Event, Subject: a.Subject, TeamId: a.Team, Prize: a.Prize, Consent: a.Consent, Members: people(a.Members), MemberIds: ids, PostId: a.Post})
		}
		if q.id != "" {
			return list[0], nil
		}
		return list, nil
	})
	r.GET("/honors", awards)
	r.GET("/honors/:id", awards)
	r.GET("/teams", handle(true, func(q request) (any, error) {
		rows, e := s.Teams(q, q.user, q.c.Query("roster") == "true")
		list := []dto.HonorTeam{}
		for _, t := range rows {
			list = append(list, dto.HonorTeam{Id: t.ID, Name: t.Name, School: t.School, Subject: t.Subject, Captain: dto.HonorPerson{Id: t.Captain.ID, Name: t.Captain.Name, Avatar: &t.Captain.Avatar}, Joined: t.Joined, SetIds: t.Sets, Members: people(t.Members)})
		}
		return list, e
	}))
	r.POST("/honors/:id/tag", handle(false, func(q request) (any, error) {
		var t struct {
			Accept *bool `json:"accept"`
		}
		if q.c.ShouldBindJSON(&t) != nil || t.Accept == nil {
			return nil, domain.ErrInvalid
		}
		return dto.HonorRecord{Id: q.id}, s.Tag(q, q.user, q.id, *t.Accept)
	}))
	r.POST("/claims", handle(false, func(q request) (any, error) {
		var c dto.HonorClaimInput
		if q.c.ShouldBindJSON(&c) != nil {
			return nil, domain.ErrInvalid
		}
		id, e := service.Submit(q, q.user, q.role, domain.Claim{ID: c.Id, Event: c.Event, Subject: c.Subject, Year: c.Year, Organizer: c.Organizer, Level: c.Level, Category: c.Category, Recipient: c.Recipient, Prize: c.Prize, Team: c.TeamId, Members: c.MemberIds, Evidence: c.Evidence})
		return dto.HonorRecord{Id: id}, e
	}))
	r.POST("/claims/:id/review", handle(false, func(q request) (any, error) {
		var d dto.HonorReview
		if q.c.ShouldBindJSON(&d) != nil {
			return nil, domain.ErrInvalid
		}
		return dto.HonorRecord{Id: q.id}, service.Review(q, q.user, q.role, q.id, domain.Review{Revision: d.Revision, Decision: d.Decision, Reason: d.Reason, Members: d.MemberIds})
	}))
	r.GET("/claims/:id/evidence", handle(false, func(q request) (any, error) {
		data, e := s.Evidence(q, q.user, q.id)
		return dto.HonorEvidence{Evidence: data}, e
	}))
	for path, manage := range map[string]bool{"/claims": false, "/manage/claims": true} {
		r.GET(path, handle(false, func(q request) (any, error) {
			if manage && q.role != "admin" && q.role != "school_representative" {
				return nil, domain.ErrForbidden
			}
			rows, e := s.Claims(q, q.user, manage)
			list := []dto.HonorClaim{}
			for _, c := range rows {
				list = append(list, dto.HonorClaim{Revision: c.Revision, Id: c.ID, Author: c.Author, Event: c.Event, Category: c.Category, School: c.School, Subject: c.Subject, Year: c.Year, Level: c.Level, Recipient: c.Recipient, Prize: c.Prize, Organizer: c.Organizer, TeamId: c.Team, Members: people(c.Members), Points: domain.Honor(c.Level, c.Prize), Status: c.Status, Reason: c.Reason, Reviewed: c.Reviewed, Reviewer: c.Reviewer, Submitted: c.Submitted, AwardId: c.Award, Duplicates: c.Duplicates, History: c.History})
			}
			return list, e
		}))
	}
	r.GET("/rankings", handle(true, func(q request) (any, error) {
		rows, e := s.Ranks(q)
		list := []dto.HonorRanking{}
		for _, p := range rows {
			list = append(list, dto.HonorRanking{Avatar: &p.Avatar, Id: p.ID, Name: p.Name, School: p.School, Title: p.Title, Metric: p.Metric, Subject: p.Subject, Score: p.Score, Delta: p.Delta})
		}
		return list, e
	}))
	r.GET("/points", handle(false, func(q request) (any, error) {
		rows, e := s.Points(q, q.user)
		list := []dto.HonorTransaction{}
		for _, p := range rows {
			list = append(list, dto.HonorTransaction{Metric: p.Metric, Subject: p.Subject, Source: p.Source, Date: p.Date, Before: p.Before, Delta: p.Delta, After: p.After})
		}
		return list, e
	}))
	r.GET("/collection", handle(false, func(q request) (any, error) {
		c, e := s.Collection(q, q.user, nil)
		out := dto.HonorCollection{Equipped: dto.HonorEquipment{Title: c.Equipped.Title, Frame: c.Equipped.Frame, Badges: c.Equipped.Badges}, History: c.History}
		for _, i := range c.Items {
			out.Items = append(out.Items, dto.HonorItem{Name: i.Name, Kind: i.Kind, Rarity: i.Rarity, Rule: i.Rule, Progress: i.Progress, Goal: i.Goal})
		}
		return out, e
	}))
	r.POST("/collection", handle(false, func(q request) (any, error) {
		var b dto.HonorEquipment
		if q.c.ShouldBindJSON(&b) != nil || b.Badges == nil {
			return nil, domain.ErrInvalid
		}
		eq := domain.Equipment{Title: b.Title, Frame: b.Frame, Badges: b.Badges}
		_, e := s.Collection(q, q.user, &eq)
		return b, e
	}))
}
