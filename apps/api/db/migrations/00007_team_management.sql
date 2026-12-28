-- +goose Up
ALTER TABLE community_teams ADD revision integer NOT NULL DEFAULT 1;
CREATE UNIQUE INDEX community_team_name ON community_teams (school,subject,lower(name));
CREATE INDEX community_member_teams ON community_members(user_id, team_id);
CREATE TABLE community_team_changes (
    team_id text REFERENCES community_teams,
    revision integer NOT NULL,
    actor_id uuid NOT NULL REFERENCES identity_users,
    reason text NOT NULL,
    changed_at timestamptz NOT NULL DEFAULT now(),
    snapshot jsonb NOT NULL,
    PRIMARY KEY(team_id, revision)
);

-- +goose StatementBegin
CREATE FUNCTION enforce_team_membership_role() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS (
        SELECT FROM community_teams t
        WHERE (t.captain_id = NEW.id AND (NEW.role <> 'team_leader' OR NEW.school <> t.school))
            OR ((NEW.role NOT IN ('team_leader','student') OR NEW.school <> t.school)
                AND EXISTS (SELECT FROM community_members m WHERE m.team_id=t.id AND m.user_id=NEW.id))
    ) THEN
        RAISE EXCEPTION 'Update the team roster before changing this account'
            USING ERRCODE='23514', CONSTRAINT='team_membership_role';
    END IF;
    RETURN NEW;
END;
$$;
-- +goose StatementEnd
CREATE TRIGGER community_check_assignment BEFORE UPDATE OF school,role ON identity_users
    FOR EACH ROW WHEN (OLD.school IS DISTINCT FROM NEW.school OR OLD.role IS DISTINCT FROM NEW.role)
    EXECUTE FUNCTION enforce_team_membership_role();

-- +goose Down
DROP TRIGGER community_check_assignment ON identity_users;
DROP FUNCTION enforce_team_membership_role();
DROP TABLE community_team_changes;
DROP INDEX community_member_teams, community_team_name;
ALTER TABLE community_teams DROP revision;
