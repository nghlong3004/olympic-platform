-- +goose Up
CREATE TABLE honors_points (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES identity_users,
    actor uuid NOT NULL REFERENCES identity_users,
    metric text NOT NULL CHECK(metric IN ('Rating','XP','Honor')),
    subject text NOT NULL DEFAULT '',
    source text NOT NULL,
    source_key text NOT NULL,
    before_score integer NOT NULL,
    delta integer NOT NULL,
    matrix boolean NOT NULL DEFAULT false,
    reversal bigint UNIQUE REFERENCES honors_points,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    UNIQUE(user_id,metric,subject,source_key)
);
CREATE INDEX honors_latest ON honors_points(user_id,metric,subject,id DESC);
CREATE VIEW honors_balances AS
    SELECT DISTINCT ON (user_id,metric,subject) user_id,metric,subject,before_score+delta score,delta,id
    FROM honors_points ORDER BY user_id,metric,subject,id DESC;

CREATE TABLE honors_equipment (
    user_id uuid PRIMARY KEY REFERENCES identity_users,
    title text NOT NULL DEFAULT '',
    frame text NOT NULL DEFAULT 'Khởi đầu',
    badges text[] NOT NULL DEFAULT '{}' CHECK(cardinality(badges)<=5)
);
CREATE TABLE honors_titles (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES identity_users,
    name text NOT NULL,
    acquired timestamptz NOT NULL DEFAULT clock_timestamp(),
    lost timestamptz
);
CREATE UNIQUE INDEX honors_owned ON honors_titles(user_id,name) WHERE lost IS NULL;
CREATE UNIQUE INDEX honors_cal_leader ON honors_titles(name) WHERE lost IS NULL AND name='Vua Giải tích';
CREATE TABLE honors_results (
    contest text NOT NULL,
    user_id uuid NOT NULL REFERENCES identity_users,
    perfect boolean NOT NULL,
    PRIMARY KEY(contest,user_id)
);
CREATE VIEW honors_profiles AS
    SELECT u.id user_id,coalesce(e.title,'') title,coalesce(e.frame,'Khởi đầu') frame,
        coalesce(e.badges,'{}') badges,coalesce(p.xp,0) xp,coalesce(p.honor,0) honor,coalesce(p.ratings,'{}') ratings
    FROM identity_users u LEFT JOIN honors_equipment e ON u.id=e.user_id
    LEFT JOIN (
        SELECT user_id,max(score) FILTER(WHERE metric='XP') xp,max(score) FILTER(WHERE metric='Honor') honor,
               jsonb_object_agg(subject,score) FILTER(WHERE metric='Rating') ratings
        FROM honors_balances GROUP BY user_id
    ) p ON p.user_id=u.id;

CREATE TABLE honors_claims (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    author uuid NOT NULL REFERENCES identity_users,
    school text NOT NULL,
    event_key text NOT NULL,
    event text NOT NULL,
    organizer text NOT NULL,
    category text NOT NULL,
    year integer NOT NULL,
    subject text NOT NULL,
    level text NOT NULL,
    prize text NOT NULL,
    recipient text NOT NULL,
    team_id text,
    members uuid[] NOT NULL CHECK(cardinality(members)>0),
    status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','verified','rejected','revoked')),
    submitted timestamptz NOT NULL DEFAULT now(),
    reviewer uuid REFERENCES identity_users,
    reviewed timestamptz,
    reason text NOT NULL DEFAULT '',
    award_id text
);
CREATE UNIQUE INDEX honors_open_claim ON honors_claims(author,event_key,coalesce(team_id,'')) WHERE status<>'revoked';
CREATE TABLE honors_evidence (
    claim_id text PRIMARY KEY REFERENCES honors_claims,
    evidence text NOT NULL
);
CREATE TABLE honors_history (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    claim_id text NOT NULL REFERENCES honors_claims,
    actor uuid NOT NULL REFERENCES identity_users,
    status text NOT NULL,
    reason text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE honors_awards (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    owner_id uuid NOT NULL REFERENCES identity_users,
    school text NOT NULL,
    event_key text NOT NULL,
    event text NOT NULL,
    organizer text NOT NULL,
    category text NOT NULL,
    year integer NOT NULL,
    subject text NOT NULL,
    level text NOT NULL,
    prize text NOT NULL,
    team_id text,
    revoked boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE honors_claims ADD FOREIGN KEY(award_id) REFERENCES honors_awards;
CREATE UNIQUE INDEX honors_team_award ON honors_awards(event_key,team_id) WHERE NOT revoked;
CREATE TABLE honors_recipients (
    award_id text NOT NULL REFERENCES honors_awards,
    user_id uuid NOT NULL REFERENCES identity_users,
    event_key text NOT NULL,
    transaction_id bigint UNIQUE NOT NULL REFERENCES honors_points,
    consent text NOT NULL CHECK(consent IN ('accepted','pending','declined')),
    revoked boolean NOT NULL DEFAULT false,
    PRIMARY KEY(award_id,user_id)
);
CREATE UNIQUE INDEX honors_verified ON honors_recipients(user_id,event_key) WHERE NOT revoked;

-- +goose Down
DROP TABLE honors_history,honors_evidence,honors_claims,honors_recipients,honors_awards;
DROP VIEW honors_profiles,honors_balances;
DROP TABLE honors_equipment,honors_titles,honors_results,honors_points;
