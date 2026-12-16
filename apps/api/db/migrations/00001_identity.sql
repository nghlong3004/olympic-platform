-- +goose Up
CREATE TABLE identity_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE CHECK (email = lower(email)),
    display_name text NOT NULL,
    password_hash bytea NOT NULL,
    role text NOT NULL DEFAULT 'student' CHECK (role IN ('student','team_leader','lecturer','school_representative','admin')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE identity_sessions (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
    refresh_digest bytea NOT NULL,
    expires_at timestamptz NOT NULL
);
CREATE INDEX identity_sessions_user ON identity_sessions(user_id);
CREATE INDEX identity_sessions_expiry ON identity_sessions(expires_at);

-- Unverified registrations are challenges, never accounts. Only one code per purpose is valid.
CREATE TABLE identity_challenges (
    email text NOT NULL,
    purpose text NOT NULL CHECK (purpose IN ('register','reset')),
    digest bytea NOT NULL,
    display_name text NOT NULL,
    password_hash bytea,
    attempts smallint NOT NULL DEFAULT 0,
    sent_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (email, purpose)
);
CREATE INDEX identity_challenges_age ON identity_challenges(sent_at);

CREATE TABLE identity_limits (
    bucket bytea PRIMARY KEY,
    hits integer NOT NULL,
    until_at timestamptz NOT NULL
);
CREATE INDEX identity_limits_expiry ON identity_limits(until_at);

CREATE TABLE identity_role_changes (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id uuid NOT NULL REFERENCES identity_users(id),
    user_id uuid NOT NULL REFERENCES identity_users(id),
    previous_role text NOT NULL,
    new_role text NOT NULL,
    changed_at timestamptz NOT NULL DEFAULT now(),
    CHECK (actor_id <> user_id)
);

-- +goose Down
DROP TABLE identity_role_changes, identity_limits, identity_challenges, identity_sessions, identity_users;
