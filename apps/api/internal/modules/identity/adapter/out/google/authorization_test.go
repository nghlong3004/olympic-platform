package google

import (
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
	"time"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/oauth2"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

func TestAuthorizationExchangesAndVerifiesFixture(t *testing.T) {
	const clientID = "fixture-client"
	const secret = "fixture-secret"
	const callback = "http://localhost:5173/api/v1/auth/google/callback"
	const nonce = "test-nonce"
	const state = "test-state"
	verifier := oauth2.GenerateVerifier()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	token, err := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{
		"iss": "https://accounts.google.com", "aud": clientID, "sub": "fixture-subject",
		"email": "fixture@example.test", "email_verified": true, "nonce": nonce,
		"exp": time.Now().Add(time.Minute).Unix(), "iat": time.Now().Unix(),
	}).SignedString(key)
	if err != nil {
		t.Fatal(err)
	}
	provider := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "POST" || r.ParseForm() != nil ||
			r.PostForm.Get("code") != "fixture-code" || r.PostForm.Get("code_verifier") != verifier ||
			r.PostForm.Get("redirect_uri") != callback || r.PostForm.Get("client_secret") != secret ||
			r.PostForm.Get("client_id") != clientID || r.PostForm.Get("grant_type") != "authorization_code" {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		fmt.Fprintf(w, `{"access_token":"fixture-access","id_token":%q,"token_type":"Bearer","expires_in":60}`, token)
	}))
	defer provider.Close()
	authorization := NewAuthorization(clientID, secret, callback)
	destination, err := url.Parse(authorization.URL(state, nonce, verifier))
	if err != nil {
		t.Fatal(err)
	}
	query := destination.Query()
	if destination.Host != "accounts.google.com" || query.Get("redirect_uri") != callback ||
		query.Get("state") != state || query.Get("nonce") != nonce || query.Get("code_challenge_method") != "S256" ||
		query.Get("code_challenge") != oauth2.S256ChallengeFromVerifier(verifier) ||
		query.Get("response_type") != "code" || query.Get("scope") != "openid email profile" ||
		strings.Contains(destination.String(), secret) || query.Has("code_verifier") {
		t.Fatal("authorization parameters mismatch")
	}
	authorization.config.Endpoint.TokenURL = provider.URL
	authorization.client = provider.Client()
	raw, err := authorization.Exchange(t.Context(), "fixture-code", verifier)
	if err != nil {
		t.Fatal(err)
	}
	keys := &oidc.StaticKeySet{PublicKeys: []crypto.PublicKey{&key.PublicKey}}
	account, err := withKeys(clientID, keys).Verify(t.Context(), raw)
	if err != nil || account.Nonce != nonce {
		t.Fatal("fixture token verification failed")
	}
	fields := strings.Split(raw, ".")
	fields[2] = strings.Repeat("A", len(fields[2]))
	if _, err := withKeys(clientID, keys).Verify(t.Context(), strings.Join(fields, ".")); !errors.Is(err, domain.ErrGoogleCredential) {
		t.Fatal("invalid token signature accepted")
	}
	if _, err = authorization.Exchange(t.Context(), "fixture-code", "wrong"); !errors.Is(err, domain.ErrGoogleCredential) {
		t.Fatal("invalid PKCE exchange accepted")
	}
}
