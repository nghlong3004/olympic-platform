package token

import (
	"crypto/hmac"
	"crypto/sha256"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

const issuer = "olympic-api"

type JWT struct {
	key []byte
	now func() time.Time
}

type claims struct {
	jwt.RegisteredClaims
	SessionID string `json:"sid"`
}

func New(key []byte) *JWT { return &JWT{key: key, now: time.Now} }

func (j *JWT) signingKey(kind string) []byte {
	mac := hmac.New(sha256.New, j.key)
	mac.Write([]byte("jwt/v1/" + kind))
	return mac.Sum(nil)
}

func (j *JWT) Sign(s domain.Session) (string, string, error) {
	now := j.now()
	sign := func(kind string, expires time.Time) (string, error) {
		c := claims{SessionID: s.ID, RegisteredClaims: jwt.RegisteredClaims{
			Issuer: issuer, Subject: s.UserID, Audience: jwt.ClaimStrings{kind}, ID: uuid.NewString(),
			IssuedAt: jwt.NewNumericDate(now), ExpiresAt: jwt.NewNumericDate(expires),
		}}
		return jwt.NewWithClaims(jwt.SigningMethodHS256, c).SignedString(j.signingKey(kind))
	}
	access, err := sign("access", now.Add(domain.AccessTTL))
	if err != nil {
		return "", "", err
	}
	refresh, err := sign("refresh", s.ExpiresAt)
	return access, refresh, err
}

func (j *JWT) ReadAccess(raw string) (domain.Session, error)  { return j.read(raw, "access") }
func (j *JWT) ReadRefresh(raw string) (domain.Session, error) { return j.read(raw, "refresh") }

func (j *JWT) read(raw, kind string) (domain.Session, error) {
	var c claims
	if raw == "" || len(raw) > 4096 {
		return domain.Session{}, domain.ErrSession
	}
	_, err := jwt.ParseWithClaims(raw, &c, func(*jwt.Token) (any, error) { return j.signingKey(kind), nil },
		jwt.WithValidMethods([]string{"HS256"}), jwt.WithIssuer(issuer), jwt.WithAudience(kind),
		jwt.WithExpirationRequired(), jwt.WithIssuedAt(), jwt.WithTimeFunc(j.now), jwt.WithStrictDecoding())
	if err != nil || c.IssuedAt == nil || c.ID == "" || uuid.Validate(c.Subject) != nil || uuid.Validate(c.SessionID) != nil {
		return domain.Session{}, domain.ErrSession
	}
	return domain.Session{ID: c.SessionID, UserID: c.Subject, ExpiresAt: c.ExpiresAt.Time}, nil
}
