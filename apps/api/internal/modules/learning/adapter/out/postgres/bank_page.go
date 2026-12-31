package postgres

import (
	"context"

	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/application"
	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

// Reuse the same visibility predicate as the exam and set editors. Only
// deserialize content for the current page, including authorized pinned IDs.
func (s Store) Page(ctx context.Context, user string, f a.BankFilter) (a.BankPage, error) {
	var result a.BankPage
	rows, err := s.Tx.Query(ctx, `WITH visible(id,content,pending,reserved,seen) AS ( `+bankQuery+`
 ), filtered AS (
  SELECT id FROM visible WHERE pending=$2 AND (NOT $8 OR NOT reserved) AND ($3='' OR content->>'subject'=$3)
  AND ($4='' OR strpos(lower((content->>'text')||' '||(content->>'topic')),lower($4))>0)
 ), selected AS (
  SELECT id, array_position($5::text[],id) pin FROM filtered ORDER BY pin NULLS LAST,id LIMIT $6 OFFSET $7
 )
 SELECT (SELECT count(*) FROM filtered),(SELECT count(*) FROM visible WHERE pending),v.id,v.content,v.pending,v.reserved,v.seen
 FROM (SELECT 1) base LEFT JOIN selected p ON true LEFT JOIN visible v ON v.id=p.id
 ORDER BY p.pin NULLS LAST,p.id`, user, f.Pending, f.Subject, f.Search, f.Recent, a.BankPageSize, (f.Page-1)*a.BankPageSize, f.Available)
	if err != nil {
		return result, err
	}
	defer rows.Close()
	for rows.Next() {
		var id *string
		var content *d.Content
		var pending, reserved, seen *bool
		if err = rows.Scan(&result.Total, &result.Pending, &id, &content, &pending, &reserved, &seen); err != nil {
			return result, err
		}
		if id != nil {
			result.Questions = append(result.Questions, d.Question{ID: *id, Content: *content, Pending: *pending, Reserved: *reserved, PreviouslySeen: *seen})
		}
	}
	return result, rows.Err()
}
