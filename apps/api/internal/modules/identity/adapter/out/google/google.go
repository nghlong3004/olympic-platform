package google

import (
	"context"
	"net/http"
	"time"

	"github.com/coreos/go-oidc/v3/oidc"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

// Cache Google's rotating public keys across sessions. The discovery endpoint and
// key location are fixed by the provider, never supplied in a credential.
func New(ctx context.Context, clientID string) *Provider {
	ctx = oidc.ClientContext(ctx, &http.Client{Timeout: 5 * time.Second})
	return withKeys(clientID, oidc.NewRemoteKeySet(ctx, "https://www.googleapis.com/oauth2/v3/certs"))
}

type Provider struct {
	clientID string
	verifier *oidc.IDTokenVerifier
}

func withKeys(clientID string, keys oidc.KeySet) *Provider {
	return &Provider{clientID: clientID, verifier: oidc.NewVerifier("https://accounts.google.com", keys, &oidc.Config{ClientID: clientID, SupportedSigningAlgs: []string{oidc.RS256}})}
}

func (p *Provider) ClientID() string { return p.clientID }

func (p *Provider) Verify(ctx context.Context, raw string) (domain.GoogleAccount, error) {
	token, err := p.verifier.Verify(ctx, raw)
	if err != nil || len(token.Audience) != 1 || token.Subject == "" || token.Nonce == "" || token.IssuedAt.IsZero() || token.IssuedAt.After(time.Now().Add(time.Minute)) {
		return domain.GoogleAccount{}, domain.ErrGoogleCredential
	}
	var claims struct {
		Email           string `json:"email"`
		Verified        bool   `json:"email_verified"`
		Name            string `json:"name"`
		HostedDomain    string `json:"hd"`
		AuthorizedParty string `json:"azp"`
	}
	if token.Claims(&claims) != nil || !claims.Verified || claims.Email == "" || (claims.AuthorizedParty != "" && claims.AuthorizedParty != p.clientID) {
		return domain.GoogleAccount{}, domain.ErrGoogleCredential
	}
	return domain.GoogleAccount{Subject: token.Subject, Email: claims.Email, HostedDomain: claims.HostedDomain, Name: claims.Name, Nonce: token.Nonce}, nil
}
