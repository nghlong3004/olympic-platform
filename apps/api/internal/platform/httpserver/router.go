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
	// Automatic redirects bypass Gin's middleware, including the request log.
	r.RedirectTrailingSlash = false
	_ = r.SetTrustedProxies(nil)
	r.Use(func(c *gin.Context) {
		start := time.Now()
		id := uuid.NewString()
		c.Header("X-Request-ID", id)
		defer func() {
			panicked := recover() != nil
			if panicked {
				c.Abort()
				if !c.Writer.Written() {
					Problem(c, http.StatusInternalServerError, "internal_error")
				}
			}
			status := c.Writer.Status()
			level := slog.LevelInfo
			if panicked || status >= 500 {
				level = slog.LevelError
			} else if status >= 400 {
				level = slog.LevelWarn
			}
			log.LogAttrs(c.Request.Context(), level, "http request",
				slog.String("requestId", id), slog.String("method", c.Request.Method),
				slog.String("route", c.FullPath()), slog.Int("status", status),
				slog.Bool("panic", panicked), slog.String("errorCode", c.GetString("errorCode")),
				slog.Int64("durationUs", time.Since(start).Microseconds()))
		}()
		c.Next()
	})
	r.NoRoute(func(c *gin.Context) { Problem(c, http.StatusNotFound, "not_found") })
	r.NoMethod(func(c *gin.Context) { Problem(c, http.StatusMethodNotAllowed, "method_not_allowed") })
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})
	r.GET("/ready", func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()
		if err := ping(ctx); err != nil {
			Problem(c, http.StatusServiceUnavailable, "database_unavailable")
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "ready"})
	})
	return r
}

func Problem(c *gin.Context, status int, code string) {
	c.Set("errorCode", code)
	c.Header("Content-Type", "application/problem+json")
	c.AbortWithStatusJSON(status, gin.H{
		"type": "about:blank", "title": http.StatusText(status), "status": status,
		"code": code, "message": http.StatusText(status),
		"requestId": c.Writer.Header().Get("X-Request-ID"),
	})
}
