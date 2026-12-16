package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/caarlos0/env/v11"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"

	httpadapter "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/in/http"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/postgres"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/smtp"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/adapter/out/token"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/httpserver"
)

type config struct {
	Address      string `env:"HTTP_ADDR,notEmpty" envDefault:"127.0.0.1:8080"`
	DatabaseURL  string `env:"DATABASE_URL,required,notEmpty"`
	Origin       string `env:"WEB_ORIGIN" envDefault:"http://localhost:5173"`
	JWTSecret    string `env:"JWT_SECRET"`
	SMTPAddr     string `env:"SMTP_ADDR" envDefault:"127.0.0.1:1025"`
	SMTPFrom     string `env:"SMTP_FROM" envDefault:"no-reply@olympic.test"`
	SMTPUser     string `env:"SMTP_USER"`
	SMTPPassword string `env:"SMTP_PASSWORD"`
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
	store := postgres.Store{DB: pool}
	key := []byte(cfg.JWTSecret)
	service, err := application.New(store, token.New(key), mailer, key)
	if err != nil {
		return err
	}
	gin.SetMode(gin.ReleaseMode)
	router := httpserver.New(log, pool.Ping)
	httpadapter.Handler{Service: service, Origin: cfg.Origin, Secure: secure}.Mount(router)
	maintenance, stopMaintenance := context.WithCancel(ctx)
	defer stopMaintenance()
	go func() {
		ticker := time.NewTicker(15 * time.Minute)
		defer ticker.Stop()
		for {
			select {
			case <-maintenance.Done():
				return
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
