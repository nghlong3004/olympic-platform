-- +goose Up
ALTER TABLE identity_role_changes
 ADD previous_school text NOT NULL DEFAULT '',
 ADD new_school text NOT NULL DEFAULT '',
 ADD reason text NOT NULL DEFAULT '';

-- +goose Down
ALTER TABLE identity_role_changes DROP previous_school, DROP new_school, DROP reason;
