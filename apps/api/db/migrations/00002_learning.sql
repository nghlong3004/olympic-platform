-- +goose Up
-- Approved questions are immutable. A copy receives a new id.
CREATE TABLE learning_questions (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    author uuid NOT NULL REFERENCES identity_users,
    status text NOT NULL CHECK (status IN ('pending','approved','rejected')),
    reviewer uuid REFERENCES identity_users,
    reason text,
    content jsonb NOT NULL
);
CREATE TABLE learning_sets (
    id text PRIMARY KEY,
    name text NOT NULL,
    subject text NOT NULL,
    topic text NOT NULL,
    source text NOT NULL,
    goal text NOT NULL,
    minutes integer NOT NULL CHECK (minutes > 0),
    questions text[] NOT NULL CHECK (cardinality(questions)>0)
);
CREATE TABLE saved_sets (
    user_id uuid REFERENCES identity_users,
    set_id text REFERENCES learning_sets,
    PRIMARY KEY (user_id,set_id)
);
CREATE TABLE practice_checks (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES identity_users,
    question_id text NOT NULL REFERENCES learning_questions,
    correct boolean NOT NULL,
    checked_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX practice_history ON practice_checks(user_id,question_id,checked_at DESC,id DESC);
CREATE TABLE practice_daily (
    day date PRIMARY KEY,
    question_id text NOT NULL REFERENCES learning_questions
);
CREATE TABLE practice_completed (
    day date NOT NULL REFERENCES practice_daily,
    user_id uuid NOT NULL REFERENCES identity_users,
    PRIMARY KEY(day,user_id)
);
CREATE TABLE contests (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    owner_id uuid NOT NULL REFERENCES identity_users,
    name text NOT NULL,
    subject text NOT NULL,
    organizer text NOT NULL,
    school text NOT NULL DEFAULT '',
    level text NOT NULL,
    rules text NOT NULL,
    rated boolean NOT NULL,
    deadline timestamptz NOT NULL,
    opens_at timestamptz NOT NULL,
    closes_at timestamptz NOT NULL,
    minutes integer NOT NULL CHECK(minutes>0),
    draft boolean NOT NULL,
    published boolean NOT NULL DEFAULT false,
    CHECK(deadline<=opens_at AND closes_at-opens_at>=minutes*interval '1 minute')
);
CREATE TABLE contest_questions (
    contest_id text REFERENCES contests,
    question_id text REFERENCES learning_questions,
    position integer NOT NULL,
    points numeric NOT NULL CHECK(points>0),
    PRIMARY KEY(contest_id,question_id),
    UNIQUE(contest_id,position)
);
CREATE TABLE contest_registrations (
    contest_id text REFERENCES contests,
    user_id uuid REFERENCES identity_users,
    PRIMARY KEY(contest_id,user_id)
);
CREATE TABLE exam_attempts (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id uuid NOT NULL REFERENCES identity_users,
    contest_id text REFERENCES contests,
    set_id text REFERENCES learning_sets,
    started_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    expires_at timestamptz NOT NULL,
    submitted_at timestamptz,
    revision integer NOT NULL DEFAULT 0,
    answers jsonb NOT NULL DEFAULT '[]',
    marks jsonb NOT NULL DEFAULT '[]',
    pending boolean NOT NULL DEFAULT false,
    score numeric NOT NULL DEFAULT 0,
    rank integer,
    before_rating integer,
    after_rating integer,
    prize text NOT NULL DEFAULT '',
    CHECK(num_nonnulls(contest_id,set_id)=1),
    UNIQUE(contest_id,user_id)
);
CREATE UNIQUE INDEX one_active_mock ON exam_attempts(user_id,set_id) WHERE submitted_at IS NULL;
CREATE INDEX exam_expiry ON exam_attempts(expires_at) WHERE submitted_at IS NULL;
CREATE INDEX exam_history ON exam_attempts(user_id,set_id,started_at DESC);
CREATE TABLE exam_appeals (
    id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
    attempt_id text NOT NULL REFERENCES exam_attempts,
    question_id text NOT NULL REFERENCES learning_questions,
    reason text NOT NULL,
    response text,
    resolved_at timestamptz,
    resolver uuid REFERENCES identity_users,
    UNIQUE(attempt_id,question_id)
);
CREATE TABLE learning_requests (
    user_id uuid REFERENCES identity_users,
    operation text,
    request_key text,
    digest bytea NOT NULL,
    result jsonb,
    PRIMARY KEY(user_id,operation,request_key)
);
-- +goose Down
DROP TABLE learning_requests, exam_appeals, exam_attempts, contest_registrations,
    contest_questions, contests, practice_completed, practice_daily, practice_checks,
    saved_sets, learning_sets, learning_questions;
