-- +goose Up
ALTER TABLE identity_users ADD COLUMN google_subject text UNIQUE CHECK(length(google_subject) BETWEEN 1 AND 255);
CREATE TABLE identity_google_challenges (
    digest bytea PRIMARY KEY,
    expires_at timestamptz NOT NULL DEFAULT now() + interval '10 minutes'
);
CREATE INDEX identity_google_expiry ON identity_google_challenges(expires_at);

-- +goose Down
DROP TABLE identity_google_challenges;
ALTER TABLE identity_users DROP COLUMN google_subject;
