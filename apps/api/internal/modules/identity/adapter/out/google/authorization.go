package google

import (
	"context"
	"net/http"
	"time"

	"golang.org/x/oauth2"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/identity/domain"
)

type Authorization struct {
	config oauth2.Config
	client *http.Client
}

func NewAuthorization(clientID, secret, callback string) *Authorization {
	return &Authorization{
		config: oauth2.Config{
			ClientID: clientID, ClientSecret: secret, RedirectURL: callback,
			Scopes: []string{"openid", "email", "profile"},
			Endpoint: oauth2.Endpoint{
				AuthURL:   "https://accounts.google.com/o/oauth2/v2/auth",
				TokenURL:  "https://oauth2.googleapis.com/token",
				AuthStyle: oauth2.AuthStyleInParams,
			},
		},
		client: &http.Client{Timeout: 8 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error {
			return http.ErrUseLastResponse
		}},
	}
}

func (a *Authorization) URL(state, nonce, verifier string) string {
	return a.config.AuthCodeURL(state, oauth2.S256ChallengeOption(verifier), oauth2.SetAuthURLParam("nonce", nonce))
}

func (a *Authorization) Exchange(ctx context.Context, code, verifier string) (string, error) {
	ctx = context.WithValue(ctx, oauth2.HTTPClient, a.client)
	token, err := a.config.Exchange(ctx, code, oauth2.VerifierOption(verifier))
	if err != nil {
		// Provider errors can include token response data.
		return "", domain.ErrGoogleCredential
	}
	credential, ok := token.Extra("id_token").(string)
	if !ok || credential == "" {
		return "", domain.ErrGoogleCredential
	}
	return credential, nil
}
