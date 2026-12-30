package postgres

import (
	"context"

	"github.com/jackc/pgx/v5"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/domain"
)

func list[T any](ctx context.Context, s Store, query string, args ...any) ([]T, error) {
	rows, e := s.DB.Query(ctx, query, args...)
	if e != nil {
		return nil, e
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[T])
}

type Person struct{ ID, Name, Avatar string }
type Team struct {
	ID, Name, Subject, School string
	Captain                   Person
	Members                   []Person
	Sets                      []string
	Joined                    bool
}
type Award struct {
	ID, Event, Subject, Organizer, Category, Level, Owner, Name, Team, School, Prize, Consent, Post string
	Year                                                                                            int
	Members                                                                                         []Person
	Revoked                                                                                         bool
}
type Claim struct {
	ID, Event, Subject, Organizer, Category, Level, Prize, Recipient, Team, Status, Reason, Reviewer, Submitted, Reviewed, School, Author, Award, Revision string
	Year                                                                                                                                                   int
	Members                                                                                                                                                []Person
	Duplicates, History                                                                                                                                    []string
}
type Rank struct {
	ID, Name, School, Title, Metric, Subject string
	Score, Delta                             int
	Avatar                                   string
}
type Point struct {
	Metric, Subject, Source, Date string
	Before, Delta, After          int
}

func (s Store) Teams(ctx context.Context, user string, roster bool) ([]Team, error) {
	return list[Team](ctx, s, `SELECT t.id,t.name,t.subject,t.school,jsonb_build_object('id',u.id,'name',u.display_name,'avatar',u.avatar),
 coalesce((SELECT jsonb_agg(jsonb_build_object('id',m.user_id,'name',p.display_name,'avatar',p.avatar) ORDER BY p.display_name) FROM community_members m JOIN identity_users p ON p.id=m.user_id
 WHERE m.team_id=t.id AND (m.is_public OR ($2 AND (t.captain_id::text=$1 OR m.user_id::text=$1)))),'[]'),t.set_ids,
 EXISTS(SELECT FROM community_members WHERE team_id=t.id AND user_id::text=$1)
 FROM community_teams t JOIN identity_users u ON u.id=t.captain_id ORDER BY t.name`, user, roster)
}
func (s Store) Awards(ctx context.Context, user, id string) ([]Award, error) {
	rows, e := list[Award](ctx, s, `SELECT a.id,a.event,a.subject,a.organizer,a.category,a.level,coalesce(t.captain_id,a.owner_id)::text,coalesce(t.name,u.display_name),coalesce(a.team_id,''),a.school,a.prize,
 coalesce((SELECT consent FROM honors_recipients WHERE award_id=a.id AND user_id::text=$1),''),
 coalesce((SELECT id FROM community_posts WHERE award_id=a.id AND NOT hidden ORDER BY created_at DESC LIMIT 1),''),
 a.year,coalesce((SELECT jsonb_agg(jsonb_build_object('id',r.user_id,'name',p.display_name,'avatar',p.avatar) ORDER BY p.display_name) FROM honors_recipients r JOIN identity_users p ON p.id=r.user_id WHERE r.award_id=a.id AND r.consent='accepted'),'[]'),a.revoked
 FROM honors_awards a JOIN identity_users u ON u.id=a.owner_id LEFT JOIN community_teams t ON t.id=a.team_id WHERE ($2='' AND NOT a.revoked) OR a.id=$2 ORDER BY a.created_at DESC`, user, id)
	if e == nil && id != "" {
		if len(rows) == 0 {
			return nil, pgx.ErrNoRows
		}
		if rows[0].Revoked {
			return nil, domain.ErrRevoked
		}
	}
	return rows, e
}
func (s Store) Claims(ctx context.Context, user string, manage bool) ([]Claim, error) {
	filter := "c.author=viewer.id"
	if manage {
		filter = authorized
	}
	return list[Claim](ctx, s, `SELECT c.id,c.event,c.subject,c.organizer,c.category,c.level,c.prize,c.recipient,coalesce(c.team_id,''),c.status,c.reason,coalesce(reviewer.display_name,''),c.submitted::text,coalesce(c.reviewed::text,''),c.school,author.display_name,coalesce(c.award_id,''),(SELECT (count(*)+1)::text FROM honors_evidence_archive WHERE claim_id=c.id),c.year,
 (SELECT jsonb_agg(jsonb_build_object('id',u.id,'name',CASE WHEN $2 OR u.id=viewer.id THEN coalesce(nullif(u.legal_name,''),u.display_name) ELSE u.display_name END) ORDER BY u.display_name) FROM identity_users u WHERE u.id=ANY(c.members)),
 ARRAY(SELECT d.id FROM honors_claims d WHERE d.id<>c.id AND d.event_key=c.event_key AND (d.members&&c.members OR d.team_id=c.team_id) AND ($2 AND (viewer.role='admin' OR viewer.school=d.school) OR d.author=viewer.id)),
 ARRAY(SELECT h.status||' · '||u.display_name||' · '||to_char(h.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh','DD/MM/YYYY HH24:MI')||' '||h.reason FROM honors_history h JOIN identity_users u ON u.id=h.actor WHERE h.claim_id=c.id ORDER BY h.id DESC)
 FROM honors_claims c JOIN identity_users viewer ON viewer.id=$1 JOIN identity_users author ON author.id=c.author LEFT JOIN identity_users reviewer ON reviewer.id=c.reviewer WHERE `+filter+" ORDER BY c.submitted DESC", user, manage)
}
func (s Store) Ranks(ctx context.Context) ([]Rank, error) {
	return list[Rank](ctx, s, `SELECT u.id::text,u.display_name,u.school,coalesce(e.title,''),k.metric,k.subject,coalesce(b.score,base),coalesce(b.delta,0),u.avatar
 FROM identity_users u CROSS JOIN (VALUES ('Rating','ALG',1200),('Rating','CAL',1200),('Rating','ENG',1200),('XP','',0),('Honor','',0)) k(metric,subject,base)
 LEFT JOIN honors_balances b ON b.user_id=u.id AND b.metric=k.metric AND b.subject=k.subject LEFT JOIN honors_equipment e ON e.user_id=u.id
 WHERE u.role IN ('student','team_leader') ORDER BY 7 DESC,u.id`)
}
func (s Store) Points(ctx context.Context, user string) ([]Point, error) {
	return list[Point](ctx, s, "SELECT metric,subject,source,created_at::text,before_score,delta,before_score+delta FROM honors_points WHERE user_id=$1 ORDER BY id DESC", user)
}
