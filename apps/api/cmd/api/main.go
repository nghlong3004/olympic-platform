package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"regexp"
	"strings"
	"syscall"
	"time"

	"github.com/caarlos0/env/v11"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/bootstrap"
	community "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/adapter/in/http"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/competition"
	evidence "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors"
	honors "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/adapter/in/http"
	awards "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/adapter/out/postgres"
	httpadapter "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/in/http"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/google"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/smtp"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/token"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/application"
	outport "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/port/out"
	learning "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/adapter/in/http"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

type config struct {
	Address            string `env:"HTTP_ADDR,notEmpty" envDefault:"127.0.0.1:8080"`
	DatabaseURL        string `env:"DATABASE_URL,required,notEmpty"`
	Origin             string `env:"WEB_ORIGIN" envDefault:"http://localhost:5173"`
	JWTSecret          string `env:"JWT_SECRET"`
	ClientID           string `env:"CLIENT_ID"`
	GoogleClientID     string `env:"GOOGLE_CLIENT_ID"`
	GoogleClientSecret string `env:"GOOGLE_CLIENT_SECRET"`
	SMTPAddr           string `env:"SMTP_ADDR" envDefault:"127.0.0.1:1025"`
	SMTPFrom           string `env:"SMTP_FROM" envDefault:"no-reply@olympic.test"`
	SMTPUser           string `env:"SMTP_USER"`
	SMTPPassword       string `env:"SMTP_PASSWORD"`
}

func (c config) googleID() (string, error) {
	if strings.TrimSpace(c.GoogleClientSecret) == "" {
		return "", nil
	}
	id := c.ClientID
	if id == "" {
		id = c.GoogleClientID
	}
	if id != "" && !regexp.MustCompile(`^[a-zA-Z0-9_-]{1,200}\.apps\.googleusercontent\.com$`).MatchString(id) {
		return "", errors.New("CLIENT_ID or GOOGLE_CLIENT_ID must be a Google web client ID")
	}
	return id, nil
}

func secureOrigin(origin string) (bool, error) {
	u, err := url.Parse(origin)
	if err != nil || u.Hostname() == "" || origin != u.Scheme+"://"+u.Host {
		return false, errors.New("invalid WEB_ORIGIN")
	}
	if u.Scheme == "https" {
		return true, nil
	}
	if u.Scheme == "http" && (u.Hostname() == "localhost" || u.Hostname() == "127.0.0.1" || u.Hostname() == "::1") {
		return false, nil
	}
	return false, errors.New("WEB_ORIGIN requires HTTPS outside loopback")
}

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx, log); err != nil {
		log.Error("API stopped", "error", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, log *slog.Logger) error {
	var cfg config
	if err := env.Parse(&cfg); err != nil {
		return errors.New("invalid environment: check HTTP_ADDR and DATABASE_URL")
	}
	pool, err := pgxpool.New(ctx, cfg.DatabaseURL)
	if err != nil {
		// A PostgreSQL parse error can include credentials from the connection string.
		return errors.New("invalid DATABASE_URL")
	}
	defer pool.Close()

	if len(cfg.JWTSecret) < 32 {
		return errors.New("JWT_SECRET requires at least 32 bytes")
	}
	secure, err := secureOrigin(cfg.Origin)
	if err != nil {
		return err
	}
	mailer := smtp.Mailer{Addr: cfg.SMTPAddr, From: cfg.SMTPFrom, Username: cfg.SMTPUser, Password: cfg.SMTPPassword}
	if err = mailer.Validate(); err != nil {
		return err
	}
	store := postgres.Store{DB: pool, RoleChanged: awards.ReconcileLeader}
	key := []byte(cfg.JWTSecret)
	var provider outport.Google
	var authorization httpadapter.GoogleAuthorization
	googleID, err := cfg.googleID()
	if err != nil {
		return err
	}
	if googleID != "" {
		provider = google.New(ctx, googleID)
		authorization = google.NewAuthorization(googleID, cfg.GoogleClientSecret, cfg.Origin+httpadapter.GoogleCallbackPath)
	}
	service, err := application.New(store, token.New(key), mailer, key, provider)
	if err != nil {
		return err
	}
	gin.SetMode(gin.ReleaseMode)
	router := httpserver.New(log, pool.Ping)
	objects, err := evidence.NewEvidenceStoreFromEnv()
	if err != nil {
		return err
	}
	mount(router, pool, httpadapter.Handler{Service: service, Origin: cfg.Origin, Secure: secure, GoogleAuthorization: authorization}, objects)
	maintenance, stopMaintenance := context.WithCancel(ctx)
	defer stopMaintenance()
	go func() {
		ticker := time.NewTicker(15 * time.Minute)
		defer ticker.Stop()
		examTicker := time.NewTicker(10 * time.Second)
		defer examTicker.Stop()
		for {
			select {
			case <-maintenance.Done():
				return
			case <-examTicker.C:
				ctx, cancel := context.WithTimeout(maintenance, 9*time.Second)
				err := competition.Expire(ctx, pool)
				cancel()
				if err != nil && maintenance.Err() == nil {
					log.Error("exam expiration failed")
				}
			case <-ticker.C:
				if err := store.Prune(maintenance); err != nil && maintenance.Err() == nil {
					log.Error("identity cleanup failed")
				}
			}
		}
	}()
	srv := &http.Server{
		Addr:              cfg.Address,
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       time.Minute,
	}
	done := make(chan error, 1)
	go func() {
		log.Info("starting API", "address", srv.Addr)
		done <- srv.ListenAndServe()
	}()
	select {
	case err := <-done:
		return err
	case <-ctx.Done():
		shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if err := srv.Shutdown(shutdown); err != nil {
			_ = srv.Close()
			return err
		}
		return nil
	}
}

func mount(router *gin.Engine, pool *pgxpool.Pool, identity httpadapter.Handler, objects evidence.EvidenceStore) {
	identity.Mount(router)
	features := identity.Features(router)
	community.Mount(features, bootstrap.Community(pool))
	learning.Mount(features, bootstrap.Learning{Pool: pool})
	honors.Mount(features, bootstrap.Honors(pool, objects))
}
