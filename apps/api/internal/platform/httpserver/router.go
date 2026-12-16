package httpserver

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func New(log *slog.Logger, ping func(context.Context) error) *gin.Engine {
	r := gin.New()
	r.HandleMethodNotAllowed = true
	r.Use(func(c *gin.Context) {
		start := time.Now()
		id := uuid.NewString()
		c.Header("X-Request-ID", id)
		defer func() {
			if recover() != nil {
				log.Error("handler panic", "requestId", id)
				if !c.Writer.Written() {
					problem(c, http.StatusInternalServerError, "internal_error")
				}
			}
			log.Info("http request", "requestId", id, "method", c.Request.Method,
				"route", c.FullPath(), "status", c.Writer.Status(), "duration", time.Since(start))
		}()
		c.Next()
	})
	r.NoRoute(func(c *gin.Context) { problem(c, http.StatusNotFound, "not_found") })
	r.NoMethod(func(c *gin.Context) { problem(c, http.StatusMethodNotAllowed, "method_not_allowed") })
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})
	r.GET("/ready", func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()
		if err := ping(ctx); err != nil {
			problem(c, http.StatusServiceUnavailable, "database_unavailable")
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "ready"})
	})
	return r
}

func problem(c *gin.Context, status int, code string) {
	c.Header("Content-Type", "application/problem+json")
	c.AbortWithStatusJSON(status, gin.H{
		"type": "about:blank", "title": http.StatusText(status), "status": status,
		"code": code, "message": http.StatusText(status),
		"requestId": c.Writer.Header().Get("X-Request-ID"),
	})
}
