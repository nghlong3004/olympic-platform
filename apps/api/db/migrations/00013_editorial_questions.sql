-- +goose Up
-- Editorial exercises have a stable source and never impersonate a user.
ALTER TABLE learning_questions
    ALTER COLUMN author DROP NOT NULL,
    ADD COLUMN editorial boolean NOT NULL DEFAULT false,
    ADD CONSTRAINT learning_question_source CHECK (
        (NOT editorial AND author IS NOT NULL)
        OR (editorial AND author IS NULL AND reviewer IS NULL AND status = 'approved'
            AND id ~ '^catalog-v[0-9]+-[a-z]+-[0-9]+-q[0-9]+$')
    );

-- +goose Down
-- Refuse downgrade if an imported exercise remains. Keep attempts and XP intact.
ALTER TABLE learning_questions ALTER COLUMN author SET NOT NULL;
ALTER TABLE learning_questions DROP CONSTRAINT learning_question_source, DROP COLUMN editorial;
