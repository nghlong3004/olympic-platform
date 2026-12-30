-- +goose Up
ALTER TABLE identity_users
 ADD avatar_jpeg bytea CHECK (octet_length(avatar_jpeg) <= 65536),
 ADD cover text NOT NULL DEFAULT 'sunrise' CHECK (cover IN ('sunrise','dusk','night')),
 ADD daily_goal integer NOT NULL DEFAULT 5 CHECK (daily_goal BETWEEN 1 AND 50);
CREATE UNIQUE INDEX profile_photos ON identity_users(avatar) WHERE avatar_jpeg IS NOT NULL;

-- +goose Down
UPDATE identity_users SET avatar='' WHERE avatar_jpeg IS NOT NULL;
ALTER TABLE identity_users DROP COLUMN avatar_jpeg, DROP COLUMN cover, DROP COLUMN daily_goal;
