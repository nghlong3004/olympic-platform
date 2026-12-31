-- name: SearchAccounts :many
SELECT id::text AS id, email, display_name, role, school
FROM identity_users
WHERE (strpos(lower(display_name), lower(sqlc.arg(term)::text)) > 0
   OR strpos(lower(school), lower(sqlc.arg(term)::text)) > 0
   OR strpos(lower(email), lower(sqlc.arg(term)::text)) > 0)
  AND (sqlc.arg(filter_role)::text = '' OR role = sqlc.arg(filter_role)::text)
ORDER BY created_at DESC, id LIMIT 100;
