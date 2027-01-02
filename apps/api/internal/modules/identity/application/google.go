package application

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"strings"

	"golang.org/x/crypto/bcrypt"
	"golang.org/x/text/unicode/norm"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
	inport "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/port/in"
)

func normalizeGoogleAccount(acct domain.GoogleAccount) (domain.GoogleAccount, error) {
	email, err := address(acct.Email)
	if err != nil || !validText(acct.Subject, 1, 255) || !validText(acct.Nonce, 26, 64) {
		return domain.GoogleAccount{}, domain.ErrGoogleCredential
	}
	acct.Email = email
	acct.Name = strings.Join(strings.Fields(norm.NFKC.String(acct.Name)), " ")
	if !validText(acct.Name, 3, 30) {
		acct.Name = "Thành viên " + rand.Text()[:8]
	}
	return acct, nil
}

func (s *Service) IssueGoogleAuthorization(ctx context.Context, transaction, ip string) error {
	if s.google == nil {
		return domain.ErrGoogleUnavailable
	}
	if err := s.store.Allow(ctx, s.digest("google-challenge", ip), 180); err != nil {
		return err
	}
	return s.store.IssueGoogleNonce(ctx, s.digest("google-authorization", transaction))
}

func (s *Service) ConsumeGoogleAuthorization(ctx context.Context, transaction, ip string) error {
	if s.google == nil {
		return domain.ErrGoogleUnavailable
	}
	if err := s.store.Allow(ctx, s.digest("google-login", ip), 60); err != nil {
		return err
	}
	return s.store.ConsumeGoogleNonce(ctx, s.digest("google-authorization", transaction))
}

func (s *Service) GoogleAuthorizationLogin(ctx context.Context, credential, nonce string) (inport.Login, error) {
	acct, err := s.verifyGoogleAuthorization(ctx, credential, nonce)
	if err != nil {
		return inport.Login{}, err
	}
	return s.loginGoogleAccount(ctx, acct)
}

func (s *Service) verifyGoogleAuthorization(ctx context.Context, credential, nonce string) (domain.GoogleAccount, error) {
	if s.google == nil {
		return domain.GoogleAccount{}, domain.ErrGoogleUnavailable
	}
	if credential == "" || len(credential) > 7800 || !validText(nonce, 26, 64) {
		return domain.GoogleAccount{}, domain.ErrGoogleCredential
	}
	acct, err := s.google.Verify(ctx, credential)
	if err != nil || subtle.ConstantTimeCompare([]byte(nonce), []byte(acct.Nonce)) != 1 {
		return domain.GoogleAccount{}, domain.ErrGoogleCredential
	}
	acct, err = normalizeGoogleAccount(acct)
	if err != nil {
		return domain.GoogleAccount{}, err
	}
	return acct, nil
}

func (s *Service) loginGoogleAccount(ctx context.Context, acct domain.GoogleAccount) (inport.Login, error) {
	// An external email can remain verified in Google even after changing owners.
	// Only Gmail and Workspace addresses may create an account without a local OTP.
	canCreate := strings.HasSuffix(acct.Email, "@gmail.com") || acct.HostedDomain != ""
	var initial []byte
	if canCreate {
		var err error
		initial, err = bcrypt.GenerateFromPassword([]byte(rand.Text()), bcrypt.DefaultCost)
		if err != nil {
			return inport.Login{}, err
		}
	}
	u, hash, err := s.store.ResolveGoogle(ctx, acct, initial, canCreate)
	if err != nil {
		return inport.Login{}, err
	}
	return s.start(ctx, u, hash, acct.Subject)
}

func (s *Service) GoogleLinked(ctx context.Context, access string) (bool, error) {
	user, err := s.Me(ctx, access)
	if err != nil {
		return false, err
	}
	return s.store.GoogleLinked(ctx, user.ID)
}

func (s *Service) GoogleLinkSession(ctx context.Context, access string) (domain.Session, error) {
	sess, err := s.tokens.ReadAccess(access)
	if err != nil {
		return domain.Session{}, err
	}
	if _, err := s.store.Current(ctx, sess); err != nil {
		return domain.Session{}, err
	}
	return sess, nil
}

func (s *Service) GoogleAuthorizationLink(ctx context.Context, sess domain.Session, credential, nonce string) error {
	acct, err := s.verifyGoogleAuthorization(ctx, credential, nonce)
	if err != nil {
		return err
	}
	return s.store.LinkGoogle(ctx, sess, acct)
}

func (s *Service) UnlinkGoogle(ctx context.Context, access, password, ip string) error {
	sess, err := s.tokens.ReadAccess(access)
	if err != nil {
		return err
	}
	u, err := s.store.Current(ctx, sess)
	if err != nil {
		return err
	}
	if err = s.limit(ctx, "unlink-google", u.Email, ip); err != nil {
		return err
	}
	if !validPassword(password) {
		return domain.ErrGooglePassword
	}
	_, hash, err := s.store.Credentials(ctx, u.Email)
	if err != nil {
		return err
	}
	if bcrypt.CompareHashAndPassword(hash, []byte(password)) != nil {
		return domain.ErrGooglePassword
	}
	return s.store.UnlinkGoogle(ctx, sess, hash)
}
