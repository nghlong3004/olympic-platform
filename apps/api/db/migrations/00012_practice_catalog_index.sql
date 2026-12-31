-- +goose Up
-- Membership is tested using array containment, including single-answer checks.
CREATE INDEX learning_set_questions ON learning_sets USING gin(questions);
CREATE INDEX contest_question_usage ON contest_questions(question_id);
CREATE INDEX pending_question_review ON learning_questions(id) WHERE status = 'pending';

-- +goose Down
DROP INDEX pending_question_review, contest_question_usage, learning_set_questions;
