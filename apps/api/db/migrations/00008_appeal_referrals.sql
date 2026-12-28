-- +goose Up
ALTER TABLE exam_appeals
    ADD referral text,
    ADD referrer uuid REFERENCES identity_users,
    ADD referred_at timestamptz;

-- +goose Down
ALTER TABLE exam_appeals DROP referral, DROP referrer, DROP referred_at;
