-- +goose Up
CREATE TABLE identity_lecturer_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 applicant uuid NOT NULL REFERENCES identity_users(id),
 school text NOT NULL CHECK (length(school) BETWEEN 2 AND 120),
 message text NOT NULL CHECK (length(message) BETWEEN 10 AND 500),
 submitted_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
 reviewer uuid REFERENCES identity_users(id),
 reviewed_at timestamptz,
 reason text NOT NULL DEFAULT '',
 CHECK (reviewer IS DISTINCT FROM applicant),
 CHECK ((status='pending' AND reviewer IS NULL AND reviewed_at IS NULL AND reason='') OR
  (status<>'pending' AND reviewer IS NOT NULL AND reviewed_at IS NOT NULL AND length(reason) BETWEEN 1 AND 500))
);
CREATE UNIQUE INDEX one_lecturer_request ON identity_lecturer_requests(applicant) WHERE status='pending';
CREATE INDEX latest_lecturer_request ON identity_lecturer_requests(applicant,submitted_at DESC);

-- +goose Down
DROP TABLE identity_lecturer_requests;
