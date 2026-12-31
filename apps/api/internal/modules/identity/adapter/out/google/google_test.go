package google

import (
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"errors"
	"testing"
	"time"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/golang-jwt/jwt/v5"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

func TestGoogleIDToken(t *testing.T) {
	private, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	const id = "123-test.apps.googleusercontent.com"
	keys := &oidc.StaticKeySet{PublicKeys: []crypto.PublicKey{&private.PublicKey}}
	provider := withKeys(id, keys)
	sign := func(fields jwt.MapClaims) string {
		t.Helper()
		values := jwt.MapClaims{"iss": "https://accounts.google.com", "aud": id, "sub": "12345", "email": "teacher@example.edu", "name": "Cô Mai", "hd": "example.edu", "email_verified": true, "nonce": "once", "exp": time.Now().Add(time.Minute).Unix(), "iat": time.Now().Unix()}
		for k, v := range fields {
			values[k] = v
		}
		raw, err := jwt.NewWithClaims(jwt.SigningMethodRS256, values).SignedString(private)
		if err != nil {
			t.Fatal(err)
		}
		return raw
	}
	verified, err := provider.Verify(t.Context(), sign(nil))
	if err != nil || verified.Subject != "12345" || verified.Email != "teacher@example.edu" || verified.Nonce != "once" || verified.HostedDomain != "example.edu" || verified.Name != "Cô Mai" {
		t.Fatalf("invalid claims %v", err)
	}
	for _, claims := range []jwt.MapClaims{
		{"aud": "other"}, {"exp": time.Now().Add(-time.Hour).Unix()}, {"iss": "https://example.com"}, {"email_verified": false}, {"sub": ""}, {"nonce": ""}, {"email": ""}, {"azp": "other-client"}, {"aud": []string{id, "another-client"}},
	} {
		if _, err := provider.Verify(t.Context(), sign(claims)); !errors.Is(err, domain.ErrGoogleCredential) {
			t.Errorf("accepted invalid claims %v", claims)
		}
	}
	if _, err := provider.Verify(t.Context(), "bad-token"); !errors.Is(err, domain.ErrGoogleCredential) {
		t.Fatal("malformed token accepted")
	}
}
