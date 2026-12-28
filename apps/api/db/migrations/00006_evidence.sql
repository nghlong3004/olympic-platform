-- +goose Up
-- Keep the rejected revision's evidence for audit. Only the current revision
-- is accessible to the claimant and their currently assigned reviewers.
CREATE TABLE honors_evidence_archive (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    claim_id text NOT NULL REFERENCES honors_claims,
    evidence text NOT NULL,
    replaced_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX honors_evidence_versions ON honors_evidence_archive(claim_id,id);

-- +goose Down
DROP TABLE honors_evidence_archive;
