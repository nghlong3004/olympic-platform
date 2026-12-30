package httpadapter

import (
	"encoding/json"
	"errors"
	"io"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

func actor(c *gin.Context) domain.Actor {
	return domain.Actor{ID: c.GetString("userID"), Role: c.GetString("role")}
}
func fail(c *gin.Context, err error) {
	var pg *pgconn.PgError
	switch {
	case errors.Is(err, domain.Invalid):
		httpserver.Problem(c, 400, err.Error())
	case errors.Is(err, domain.Forbidden):
		httpserver.Problem(c, 403, err.Error())
	case errors.Is(err, pgx.ErrNoRows):
		httpserver.Problem(c, 404, "not_found")
	case errors.Is(err, domain.TeamConflict), errors.Is(err, domain.Locked), errors.Is(err, domain.Taken):
		httpserver.Problem(c, 409, err.Error())
	case errors.As(err, &pg) && pg.Code == "23505":
		httpserver.Problem(c, 409, "already_reported")
	default:
		httpserver.Problem(c, 500, "internal_error")
	}
}
func read(f func(*gin.Context) (json.RawMessage, error)) gin.HandlerFunc {
	return func(c *gin.Context) {
		b, err := f(c)
		if err != nil {
			fail(c, err)
			return
		}
		c.Data(200, "application/json", b)
	}
}
func write(f func(*gin.Context) (string, error)) gin.HandlerFunc {
	return func(c *gin.Context) {
		if actor(c).ID == "" {
			httpserver.Problem(c, 401, "unauthorized")
			return
		}
		id, err := f(c)
		if err != nil {
			fail(c, err)
			return
		}
		c.JSON(200, contract.PostReceipt{Id: id})
	}
}
func body[T any](f func(*gin.Context, T) (string, error)) gin.HandlerFunc {
	return write(func(c *gin.Context) (string, error) {
		var req T
		decoder := json.NewDecoder(c.Request.Body)
		decoder.DisallowUnknownFields()
		if decoder.Decode(&req) != nil || decoder.Decode(new(any)) != io.EOF {
			return "", domain.Invalid
		}
		return f(c, req)
	})
}

func Mount(r *gin.RouterGroup, db *pgxpool.Pool) {
	repo := postgres.Repository{DB: db}
	s := application.Service{Store: repo}
	r.GET("/manage/teams", read(func(c *gin.Context) (json.RawMessage, error) {
		if !actor(c).Admin() {
			return nil, domain.Forbidden
		}
		return repo.TeamDirectory(c.Request.Context())
	}))
	r.POST("/manage/teams", body(func(c *gin.Context, d contract.TeamChange) (string, error) {
		t := d.Team
		return application.ChangeTeam(c.Request.Context(), repo, actor(c), domain.TeamChange{ID: t.Id, Name: t.Name, School: t.School, Subject: t.Subject, Captain: t.CaptainId, Members: t.MemberIds, Sets: t.SetIds, Revision: t.Revision, Reason: d.Reason})
	}))
	r.GET("/memberships", read(func(c *gin.Context) (json.RawMessage, error) {
		if !actor(c).Student() {
			return nil, domain.Forbidden
		}
		return repo.Memberships(c.Request.Context(), actor(c).ID)
	}))
	r.PATCH("/memberships/:id", body(func(c *gin.Context, d contract.RosterVisibility) (string, error) {
		if !actor(c).Student() {
			return "", domain.Forbidden
		}
		return repo.Visibility(c.Request.Context(), actor(c).ID, c.Param("id"), d.Visible)
	}))
	r.GET("/posts", read(func(c *gin.Context) (json.RawMessage, error) {
		page, err := strconv.Atoi(c.DefaultQuery("page", "0"))
		if err != nil || page < 0 || page > 1000000 {
			return nil, domain.Invalid
		}
		if c.Query("feed") == "saved" && actor(c).ID == "" {
			return nil, domain.Forbidden
		}
		return repo.Feed(c.Request.Context(), actor(c), postgres.FeedFilter{
			Feed: c.Query("feed"), Author: c.Query("author"), Team: c.Query("team"), Page: page,
			Kind: c.Query("kind"), Subject: c.Query("subject"), Search: c.Query("search"),
		})
	}))
	r.GET("/posts/:id", read(func(c *gin.Context) (json.RawMessage, error) {
		return repo.Post(c.Request.Context(), actor(c), c.Param("id"))
	}))
	r.GET("/post-options", read(func(c *gin.Context) (json.RawMessage, error) {
		if !actor(c).Student() {
			return nil, domain.Forbidden
		}
		return repo.Options(c.Request.Context(), actor(c).ID)
	}))
	r.GET("/reports", read(func(c *gin.Context) (json.RawMessage, error) {
		if !actor(c).Admin() {
			return nil, domain.Forbidden
		}
		return repo.Reports(c.Request.Context())
	}))
	r.GET("/notifications", read(func(c *gin.Context) (json.RawMessage, error) {
		if actor(c).ID == "" {
			return nil, domain.Forbidden
		}
		return repo.Notices(c.Request.Context(), actor(c).ID)
	}))
	r.GET("/avatars/:id", func(c *gin.Context) {
		data, err := repo.Avatar(c.Request.Context(), c.Param("id"))
		if err != nil {
			fail(c, err)
			return
		}
		c.Header("X-Content-Type-Options", "nosniff")
		c.Data(200, "image/jpeg", data)
	})
	r.POST("/notifications/seen", write(func(c *gin.Context) (string, error) {
		return repo.MarkAll(c.Request.Context(), actor(c).ID)
	}))
	r.GET("/profiles/:id", read(func(c *gin.Context) (json.RawMessage, error) {
		return repo.Profile(c.Request.Context(), actor(c).ID, c.Param("id"))
	}))
	r.GET("/community-sidebar", read(func(c *gin.Context) (json.RawMessage, error) {
		subject := c.DefaultQuery("subject", "ALG")
		if !domain.Subject(subject) {
			return nil, domain.Invalid
		}
		return repo.Sidebar(c.Request.Context(), subject)
	}))
	r.POST("/posts", body(func(c *gin.Context, d contract.PostDraft) (string, error) {
		return s.Publish(c.Request.Context(), actor(c), domain.Draft{Title: d.Title, Body: d.Body, Kind: d.Kind, Subject: d.Subject, SetID: d.SetId, AwardID: d.AwardId})
	}))
	r.POST("/posts/:id/comments", body(func(c *gin.Context, d contract.NewComment) (string, error) {
		return s.Comment(c.Request.Context(), actor(c), c.Param("id"), d.Body)
	}))
	r.DELETE("/comments/:id", write(func(c *gin.Context) (string, error) { return s.Delete(c.Request.Context(), actor(c), c.Param("id")) }))
	r.POST("/posts/:id/reactions", body(func(c *gin.Context, d contract.PostReaction) (string, error) {
		return s.React(c.Request.Context(), actor(c), c.Param("id"), d.Kind, d.Active)
	}))
	r.POST("/posts/:id/reports", body(func(c *gin.Context, d contract.NewReport) (string, error) {
		return s.Report(c.Request.Context(), actor(c), c.Param("id"), d.CommentId, d.Reason)
	}))
	r.POST("/reports/:id", body(func(c *gin.Context, d contract.ReportDecision) (string, error) {
		return s.Resolve(c.Request.Context(), actor(c), c.Param("id"), d.Reason, d.Hide)
	}))
	r.POST("/notifications/:id/seen", write(func(c *gin.Context) (string, error) {
		return repo.Seen(c.Request.Context(), actor(c).ID, c.Param("id"))
	}))
	r.PATCH("/profile", body(func(c *gin.Context, d contract.ProfileEdit) (string, error) {
		photo, err := application.Avatar(d.Avatar)
		if err != nil {
			return "", err
		}
		return repo.Edit(c.Request.Context(), actor(c).ID, domain.Edit{Name: d.Name, Avatar: d.Avatar, Bio: d.Bio, Subject: d.Subject, Cover: d.Cover, DailyGoal: d.DailyGoal, Photo: photo})
	}))
}
