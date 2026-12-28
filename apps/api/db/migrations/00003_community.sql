-- +goose Up
ALTER TABLE identity_users
    ADD school text NOT NULL DEFAULT '',
    ADD faculty text NOT NULL DEFAULT '',
    ADD legal_name text NOT NULL DEFAULT '',
    ADD subject text NOT NULL DEFAULT 'ALG',
    ADD avatar text NOT NULL DEFAULT '',
    ADD bio text NOT NULL DEFAULT '',
    ADD renamed_at timestamptz,
    ADD alias_key text GENERATED ALWAYS AS
        (lower(trim(regexp_replace(normalize(display_name,NFKC),'[[:space:]]+',' ','g')))) STORED UNIQUE;

CREATE TABLE community_teams (
    id text PRIMARY KEY,
    name text NOT NULL,
    school text NOT NULL,
    subject text NOT NULL,
    captain_id uuid NOT NULL REFERENCES identity_users,
    set_ids text[] NOT NULL DEFAULT '{}'
);
CREATE TABLE community_members (
    team_id text NOT NULL REFERENCES community_teams,
    user_id uuid NOT NULL REFERENCES identity_users,
    is_public boolean NOT NULL DEFAULT false,
    PRIMARY KEY (team_id,user_id)
);
CREATE TABLE community_notifications (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES identity_users,
    message text NOT NULL,
    route text NOT NULL,
    seen boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX community_inbox ON community_notifications(user_id,created_at DESC);

CREATE TABLE community_posts (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    author_id uuid NOT NULL REFERENCES identity_users,
    team_id text REFERENCES community_teams,
    award_id text,
    set_id text,
    subject text NOT NULL,
    kind text NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    hidden boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((kind='Vinh danh')=(award_id IS NOT NULL))
);
CREATE UNIQUE INDEX community_team_post ON community_posts(award_id) WHERE team_id IS NOT NULL;
CREATE INDEX community_feed ON community_posts(created_at DESC,id) WHERE NOT hidden;
CREATE TABLE community_reactions (
    post_id text NOT NULL REFERENCES community_posts,
    user_id uuid NOT NULL REFERENCES identity_users,
    kind text NOT NULL CHECK(kind IN ('like','save')),
    PRIMARY KEY(post_id,user_id,kind)
);
CREATE TABLE community_comments (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    post_id text NOT NULL REFERENCES community_posts,
    author_id uuid NOT NULL REFERENCES identity_users,
    body text NOT NULL,
    hidden boolean NOT NULL DEFAULT false,
    deleted boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX community_discussion ON community_comments(post_id,created_at);
CREATE TABLE community_reports (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    post_id text NOT NULL REFERENCES community_posts,
    comment_id text REFERENCES community_comments,
    sender_id uuid NOT NULL REFERENCES identity_users,
    reason text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    actor_id uuid REFERENCES identity_users,
    resolved_at timestamptz,
    decision text,
    hidden boolean,
    UNIQUE NULLS NOT DISTINCT(post_id,comment_id,sender_id)
);

-- +goose Down
DROP TABLE community_reports, community_comments, community_reactions, community_posts, community_notifications, community_members, community_teams;
ALTER TABLE identity_users DROP school,DROP faculty,DROP legal_name,DROP subject,DROP avatar,DROP bio,DROP renamed_at,DROP alias_key;
