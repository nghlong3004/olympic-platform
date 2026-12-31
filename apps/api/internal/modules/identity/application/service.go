package application

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"fmt"
	"math/big"
	"net/mail"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"golang.org/x/text/unicode/norm"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	inport "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/port/in"
	outport "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/port/out"
)

type Service struct {
	google     outport.Google
	store      outport.Store
	tokens     outport.Tokens
	mail       outport.Mailer
	key, dummy []byte
}

func New(store outport.Store, tokens outport.Tokens, mailer outport.Mailer, key []byte, google outport.Google) (*Service, error) {
	// Unknown accounts still incur one password comparison.
	dummy, err := bcrypt.GenerateFromPassword([]byte(uuid.NewString()), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}
	return &Service{google: google, store: store, tokens: tokens, mail: mailer, key: key, dummy: dummy}, nil
}

func address(raw string) (string, error) {
	email := strings.ToLower(strings.TrimSpace(raw))
	a, err := mail.ParseAddress(email)
	if err != nil || a.Address != email || len(email) > 254 || len(email) != utf8.RuneCountInString(email) || strings.ContainsAny(email, "\r\n\x00") {
		return "", domain.ErrInput
	}
	return email, nil
}

func validPassword(p string) bool {
	return len(p) <= 72 && utf8.RuneCountInString(p) >= 12 && strings.TrimSpace(p) != ""
}

func (s *Service) digest(parts ...string) []byte {
	m := hmac.New(sha256.New, s.key)
	m.Write([]byte(strings.Join(parts, "\x00")))
	return m.Sum(nil)
}

func (s *Service) limit(ctx context.Context, action, email, ip string) error {
	if err := s.store.Allow(ctx, s.digest("ip", action, ip), 60); err != nil {
		return err
	}
	return s.store.Allow(ctx, s.digest("email", action, email), 10)
}

func (s *Service) Register(ctx context.Context, raw, password, name, ip string) error {
	email, err := address(raw)
	name = strings.Join(strings.Fields(norm.NFKC.String(name)), " ")
	if err != nil || !validPassword(password) || utf8.RuneCountInString(name) < 3 || utf8.RuneCountInString(name) > 30 || strings.ContainsRune(name, 0) {
		return domain.ErrInput
	}
	if err = s.limit(ctx, domain.Registration, email, ip); err != nil {
		return err
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	return s.issue(ctx, domain.Challenge{Email: email, Purpose: domain.Registration, DisplayName: name, PasswordHash: hash}, password)
}

func (s *Service) Forgot(ctx context.Context, raw, ip string) error {
	email, err := address(raw)
	if err != nil {
		return err
	}
	if err = s.limit(ctx, domain.Reset, email, ip); err != nil {
		return err
	}
	return s.issue(ctx, domain.Challenge{Email: email, Purpose: domain.Reset}, "")
}

func (s *Service) issue(ctx context.Context, c domain.Challenge, password string) error {
	n, err := rand.Int(rand.Reader, big.NewInt(1000000))
	if err != nil {
		return err
	}
	code := fmt.Sprintf("%06d", n)
	// Bind verification to the password chosen by this registrant, even during resend cooldown.
	c.Digest = s.digest("otp", c.Purpose, c.Email, code, password)
	send, err := s.store.Issue(ctx, c)
	if err != nil || !send {
		return err
	}
	return s.mail.SendCode(ctx, c.Email, c.Purpose, code)
}

func (s *Service) Verify(ctx context.Context, raw, otp, password string) (inport.Login, error) {
	email, err := address(raw)
	if err != nil || len(otp) != 6 {
		return inport.Login{}, domain.ErrOTP
	}
	u, hash, err := s.store.Verify(ctx, email, s.digest("otp", domain.Registration, email, otp, password))
	if err != nil {
		return inport.Login{}, err
	}
	return s.start(ctx, u, hash, "")
}

func (s *Service) Reset(ctx context.Context, raw, otp, password, ip string) error {
	email, err := address(raw)
	if err != nil || !validPassword(password) {
		return domain.ErrInput
	}
	if len(otp) != 6 {
		return domain.ErrOTP
	}
	if err = s.limit(ctx, "set-password", email, ip); err != nil {
		return err
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	return s.store.ResetPassword(ctx, email, s.digest("otp", domain.Reset, email, otp, ""), hash)
}

func (s *Service) Login(ctx context.Context, raw, password, ip string) (inport.Login, error) {
	email, err := address(raw)
	if err != nil || len(password) > 72 {
		return inport.Login{}, domain.ErrCredentials
	}
	if err = s.limit(ctx, "login", email, ip); err != nil {
		return inport.Login{}, err
	}
	u, hash, err := s.store.Credentials(ctx, email)
	if errors.Is(err, domain.ErrCredentials) {
		hash = s.dummy
	} else if err != nil {
		return inport.Login{}, err
	}
	if bcrypt.CompareHashAndPassword(hash, []byte(password)) != nil || err != nil {
		return inport.Login{}, domain.ErrCredentials
	}
	return s.start(ctx, u, hash, "")
}

func (s *Service) start(ctx context.Context, u domain.User, hash []byte, subject string) (inport.Login, error) {
	sess := domain.Session{ID: uuid.NewString(), UserID: u.ID, ExpiresAt: time.Now().UTC().Truncate(time.Second).Add(domain.SessionTTL)}
	a, r, err := s.tokens.Sign(sess)
	if err != nil {
		return inport.Login{}, err
	}
	if err = s.store.Start(ctx, sess, hash, s.digest("refresh", r), subject); err != nil {
		return inport.Login{}, err
	}
	return inport.Login{User: u, Access: a, Refresh: r, ExpiresAt: sess.ExpiresAt}, nil
}

func (s *Service) Refresh(ctx context.Context, raw string) (inport.Login, error) {
	sess, err := s.tokens.ReadRefresh(raw)
	if err != nil {
		return inport.Login{}, err
	}
	a, r, err := s.tokens.Sign(sess)
	if err != nil {
		return inport.Login{}, err
	}
	u, err := s.store.Rotate(ctx, sess, s.digest("refresh", raw), s.digest("refresh", r))
	if err != nil {
		return inport.Login{}, err
	}
	return inport.Login{User: u, Access: a, Refresh: r, ExpiresAt: sess.ExpiresAt}, nil
}

func (s *Service) Logout(ctx context.Context, raw string) error {
	sess, err := s.tokens.ReadRefresh(raw)
	if err != nil {
		return nil
	}
	return s.store.Revoke(ctx, sess)
}

func (s *Service) Me(ctx context.Context, access string) (domain.User, error) {
	sess, err := s.tokens.ReadAccess(access)
	if err != nil {
		return domain.User{}, err
	}
	return s.store.Current(ctx, sess)
}

func (s *Service) ListUsers(ctx context.Context, access, term, role string) ([]domain.User, error) {
	u, err := s.Me(ctx, access)
	if err != nil {
		return nil, err
	}
	if !u.CanListUsers() {
		return nil, domain.ErrForbidden
	}
	term = strings.TrimSpace(term)
	if (role != "" && !domain.ValidRole(role)) || utf8.RuneCountInString(term) > 100 || strings.ContainsRune(term, 0) {
		return nil, domain.ErrInput
	}
	return s.store.ListUsers(ctx, term, role)
}

func (s *Service) AssignRole(ctx context.Context, access, target, role string, school *string, reason string) (domain.User, error) {
	sess, err := s.tokens.ReadAccess(access)
	if err != nil {
		return domain.User{}, err
	}
	id, err := uuid.Parse(target)
	if err != nil || !domain.ValidRole(role) {
		return domain.User{}, domain.ErrInput
	}
	// Authorize against a locked account in the same transaction as the change.
	reason = strings.TrimSpace(reason)
	if reason == "" || utf8.RuneCountInString(reason) > 500 || strings.ContainsRune(reason, 0) {
		return domain.User{}, domain.ErrInput
	}
	if school != nil {
		name := strings.TrimSpace(*school)
		if utf8.RuneCountInString(name) > 120 || strings.ContainsRune(name, 0) {
			return domain.User{}, domain.ErrInput
		}
		school = &name
	}
	return s.store.AssignRole(ctx, sess, id.String(), role, school, reason)
}

func (s *Service) LecturerRequests(ctx context.Context, access string) ([]domain.LecturerRequest, error) {
	user, err := s.Me(ctx, access)
	if err != nil {
		return nil, err
	}
	return s.store.LecturerRequests(ctx, user)
}
func validText(value string, min, max int) bool {
	n := utf8.RuneCountInString(value)
	return n >= min && n <= max && !strings.ContainsRune(value, 0)
}
func (s *Service) ApplyForTeaching(ctx context.Context, access, school, message string) error {
	sess, err := s.tokens.ReadAccess(access)
	if err != nil {
		return err
	}
	school, message = strings.TrimSpace(school), strings.TrimSpace(message)
	if !validText(school, 2, 120) || !validText(message, 10, 500) {
		return domain.ErrInput
	}
	return s.store.ApplyForTeaching(ctx, sess, school, message)
}
func (s *Service) ReviewLecturer(ctx context.Context, access, id string, approve bool, reason string) error {
	sess, err := s.tokens.ReadAccess(access)
	if err != nil {
		return err
	}
	reason = strings.TrimSpace(reason)
	key, err := uuid.Parse(id)
	if err != nil || !validText(reason, 1, 500) {
		return domain.ErrInput
	}
	actor, err := s.store.Current(ctx, sess)
	if err != nil {
		return err
	}
	if !actor.CanListUsers() {
		return domain.ErrForbidden
	}
	return s.store.ReviewLecturer(ctx, sess, key.String(), approve, reason)
}

func (s *Service) AdminOverview(ctx context.Context, access string) (domain.AdminOverview, error) {
	sess, err := s.tokens.ReadAccess(access)
	if err != nil {
		return domain.AdminOverview{}, err
	}
	user, err := s.store.Current(ctx, sess)
	if err != nil {
		return domain.AdminOverview{}, err
	}
	if !user.CanListUsers() {
		return domain.AdminOverview{}, domain.ErrForbidden
	}
	return s.store.AdminOverview(ctx, sess)
}
