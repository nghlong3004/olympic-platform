package postgres

import (
	"context"

	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
)

// Keep the page, the learner's position and the gap on the same snapshot.
// Rank by score only. Use the stable ID order solely to locate pages within ties.
func (s Store) Standings(ctx context.Context, user string, f a.StandingFilter) (a.StandingPage, error) {
	var result a.StandingPage
	base := 0
	if f.Metric == "Rating" {
		base = 1200
	}
	err := s.DB.QueryRow(ctx, `WITH scores AS (
  SELECT u.id,coalesce(b.score,$1::int) score,coalesce(b.delta,0) delta
  FROM identity_users u LEFT JOIN honors_balances b ON b.user_id=u.id AND b.metric=$2 AND b.subject=$3
  WHERE u.role IN ('student','team_leader') AND ($4='' OR u.school=$4)
 ), ranked AS (
  SELECT id,score,delta,rank() OVER (ORDER BY score DESC) rank,
   row_number() OVER (ORDER BY score DESC,id) pos FROM scores
 ), selected AS (
  SELECT * FROM ranked WHERE pos>$5 AND pos<=$5+$6
 )
 SELECT (SELECT count(*) FROM scores),
  ARRAY(SELECT DISTINCT school FROM identity_users WHERE role IN ('student','team_leader') AND school<>'' ORDER BY school),
  (SELECT jsonb_build_object('rank',r.rank,'score',r.score,'page',1+(pos-1)/$6,
   'gap',coalesce((SELECT min(score) FROM scores WHERE score>r.score)-r.score,0))
   FROM ranked r WHERE id=nullif($7,'')::uuid),
  (SELECT coalesce(jsonb_agg(jsonb_build_object('id',r.id,'name',u.display_name,'avatar',u.avatar,'school',u.school,
   'title',coalesce(e.title,''),'score',r.score,'delta',r.delta,'rank',r.rank) ORDER BY r.pos),'[]')
   FROM selected r JOIN identity_users u ON u.id=r.id LEFT JOIN honors_equipment e ON e.user_id=r.id)`,
		base, f.Metric, f.Subject, f.School, (f.Page-1)*f.Size, f.Size, user).
		Scan(&result.Total, &result.Schools, &result.Self, &result.Items)
	return result, translate(err)
}
