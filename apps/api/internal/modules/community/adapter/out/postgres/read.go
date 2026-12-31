package postgres

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"

	"github.com/jackc/pgx/v5/pgxpool"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

type Repository struct{ DB *pgxpool.Pool }

// Decode the selected projection only. Never return an opaque SQL JSON
// document directly to the HTTP client.
func read[T any](ctx context.Context, r Repository, sql string, args ...any) (T, error) {
	var value T
	err := r.DB.QueryRow(ctx, sql, args...).Scan(&value)
	return value, translate(err)
}

func translate(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.Missing
	}
	return err
}

// Resolve the current equipment and consent for visible authors only. The
// feed and its optional comments share this CTE. Materializing it would
// build profile JSON for every account before applying the page limit.
const people = `WITH people AS NOT MATERIALIZED (
 SELECT u.id, jsonb_build_object('id',u.id,'name',u.display_name,'school',u.school,'avatar',u.avatar,
 'title',coalesce(h.title,''),'frame',coalesce(h.frame,''),'rating',coalesce((h.ratings->>u.subject)::int,1200)) AS person
 FROM identity_users u LEFT JOIN honors_profiles h ON h.user_id=u.id
) `
const awards = `jsonb_build_object('id',a.id,'name',concat(a.event,' ',a.year,' · Giải ',a.prize))`
const posts = `SELECT jsonb_build_object(
'id',p.id,'title',p.title,'body',p.body,'kind',p.kind,'subject',p.subject,'hidden',p.hidden,'createdAt',p.created_at,
'author',u.person,'team',jsonb_build_object('id',coalesce(t.id,''),'name',coalesce(t.name,'')),
'set',jsonb_build_object('id',coalesce(s.id,''),'name',coalesce(s.name,'')),
'award',case when a.id is null then '{"id":"","name":""}'::jsonb else ` + awards + ` end,
'members',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'name',m.display_name) order by m.display_name)
 from honors_recipients v join identity_users m on v.user_id=m.id where v.award_id=a.id and not v.revoked and v.consent='accepted'),'[]'),
'likes',(select count(*) from community_reactions where post_id=p.id and kind='like'),
'liked',exists(select from community_reactions where post_id=p.id and kind='like' and user_id=nullif($1,'')::uuid),
'saved',exists(select from community_reactions where post_id=p.id and kind='save' and user_id=nullif($1,'')::uuid),
'commentCount',(select count(*) from community_comments where post_id=p.id and not hidden and not deleted),
'comments',case when $2='' then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object(
 'id',c.id,'body',c.body,'createdAt',c.created_at,'author',w.person,'hidden',c.hidden) order by c.created_at)
 from community_comments c join people w on w.id=c.author_id
 where c.post_id=p.id and not c.deleted and (not c.hidden or $3)),'[]') end
) AS entry FROM community_posts p
JOIN people u ON u.id=p.author_id
LEFT JOIN community_teams t ON t.id=p.team_id
LEFT JOIN learning_sets s ON s.id=p.set_id
LEFT JOIN honors_awards a ON a.id=p.award_id AND NOT a.revoked
WHERE (NOT p.hidden OR ($2<>'' AND $3)) `

func (r Repository) Post(ctx context.Context, who domain.Actor, id string) (application.Post, error) {
	return read[application.Post](ctx, r, people+posts+"AND p.id=$2", who.ID, id, who.Admin())
}

func (r Repository) Feed(ctx context.Context, who domain.Actor, f application.FeedFilter) ([]application.Post, error) {
	return read[[]application.Post](ctx, r, people+`SELECT coalesce(jsonb_agg(entry),'[]') FROM (`+posts+`
 AND ($4='' OR p.author_id::text=$4) AND ($5='' OR p.team_id=$5)
 AND ($6<>'honors' OR p.kind='Vinh danh')
 AND ($6<>'saved' OR EXISTS(SELECT FROM community_reactions WHERE post_id=p.id AND kind='save' AND user_id=nullif($1,'')::uuid))
 AND ($7='' OR p.kind=$7) AND ($8='' OR p.subject=$8)
 AND ($9='' OR strpos(lower(p.title),lower($9))>0 OR strpos(lower(p.body),lower($9))>0)
 ORDER BY p.created_at DESC,p.id LIMIT 20 OFFSET $10) entries`, who.ID, "", false, f.Author, f.Team, f.Feed, f.Kind, f.Subject, f.Search, f.Page*20)
}

func (r Repository) Options(ctx context.Context, user string) (application.PostOptions, error) {
	return read[application.PostOptions](ctx, r, `SELECT jsonb_build_object(
 'sets',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name) order by name) from learning_sets),'[]'),
 'awards',coalesce((select jsonb_agg(`+awards+` order by a.year desc) from honors_awards a
 left join community_teams t on a.team_id=t.id
 where not a.revoked and ((a.team_id is null and a.owner_id=$1) or t.captain_id=$1)),'[]'))`, user)
}

func (r Repository) Profile(ctx context.Context, viewer, id string) (application.Profile, error) {
	return read[application.Profile](ctx, r, people+`SELECT jsonb_build_object(
 'person',p.person,'cover',u.cover,'faculty',u.faculty,'bio',u.bio,'subject',u.subject,'badges',coalesce(h.badges,'{}'),
 'honor',coalesce(h.honor,0),'xp',coalesce(h.xp,0),
 'ratings',(select jsonb_agg(jsonb_build_object('subject',s,'value',coalesce((h.ratings->>s)::int,1200))) from unnest(array['ALG','CAL','ENG']) s),
 'awards',coalesce((select jsonb_agg(`+awards+` order by a.year desc) from honors_awards a
 join honors_recipients v on v.award_id=a.id
 where not a.revoked and not v.revoked and v.user_id=u.id and v.consent='accepted'),'[]'),
 'results',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'score',coalesce(e.score,0),'rank',coalesce(e.rank,0)) order by c.opens_at desc)
 from exam_attempts e join contests c on e.contest_id=c.id where c.published and not c.draft and e.submitted_at is not null and e.user_id=u.id),'[]'),
 'legalName',case when u.id::text=$1 then u.legal_name else '' end,
 'renameAfter',case when u.id::text=$1 and u.renamed_at + interval '30 days'>now() then to_jsonb(u.renamed_at+interval '30 days') else '""'::jsonb end)
 || case when u.id::text=$1 then (
 WITH days AS (select (checked_at at time zone 'Asia/Ho_Chi_Minh')::date d,count(distinct question_id) total from practice_checks where user_id=u.id group by 1),
 runs AS (select d,total,d+row_number() over(order by d desc)::int as grp from days),
 clock AS (select (now() at time zone 'Asia/Ho_Chi_Minh')::date today)
 select jsonb_build_object('dailyGoal',u.daily_goal,'practicedToday',coalesce((select total from days where d=today),0),
 'streak',(select count(*) from runs where grp=(select max(d)+1 from days) and grp>=today)) from clock
 ) else '{}'::jsonb end
 FROM identity_users u JOIN people p ON u.id=p.id LEFT JOIN honors_profiles h ON h.user_id=u.id WHERE u.id::text=$2`, viewer, id)
}

func (r Repository) Sidebar(ctx context.Context, subject string) (application.Sidebar, error) {
	return read[application.Sidebar](ctx, r, people+`, upcoming AS (select id,name,opens_at from contests where not draft and opens_at>now() order by opens_at limit 1),
 leaders AS (select p.person || jsonb_build_object('rating',coalesce((h.ratings->>$1::text)::int,1200)) as leader
 from people p join identity_users u on u.id=p.id left join honors_profiles h on h.user_id=p.id
 where u.role in ('student','team_leader') order by coalesce((h.ratings->>$1::text)::int,1200) desc,u.id limit 3)
 SELECT jsonb_build_object('contest',jsonb_build_object('id',coalesce((select id from upcoming),''),'name',coalesce((select name from upcoming),'')),
 'opensAt',coalesce((select to_jsonb(opens_at) from upcoming),'""'),'leaders',coalesce((select jsonb_agg(leader) from leaders),'[]'))`, subject)
}

func (r Repository) Notices(ctx context.Context, user string) ([]application.Notice, error) {
	return read[[]application.Notice](ctx, r, `SELECT coalesce(jsonb_agg(jsonb_build_object('id',id::text,'route',route,'message',message,'seen',seen,'createdAt',created_at)
 order by created_at desc,id desc),'[]') FROM community_notifications WHERE user_id=$1`, user)
}

func (r Repository) Reports(ctx context.Context) ([]application.Report, error) {
	return read[[]application.Report](ctx, r, `SELECT coalesce(jsonb_agg(jsonb_build_object('id',r.id,'postId',p.id,'title',p.title,'commentId',coalesce(r.comment_id,''),
 'sender',u.display_name,'reason',r.reason,'createdAt',r.created_at,'actor',coalesce(a.display_name,''),
 'decision',coalesce(r.decision,''),'resolvedAt',coalesce(to_jsonb(r.resolved_at),'""'),'hidden',coalesce(r.hidden,false))
 order by r.resolved_at nulls first,r.created_at desc),'[]')
 FROM community_reports r JOIN community_posts p on r.post_id=p.id JOIN identity_users u on r.sender_id=u.id
 LEFT JOIN identity_users a on r.actor_id=a.id`)
}

func (r Repository) Avatar(ctx context.Context, id string) ([]byte, error) {
	var data []byte
	err := r.DB.QueryRow(ctx, "select avatar_jpeg from identity_users where avatar=$1 and avatar_jpeg is not null", "photo:"+id).Scan(&data)
	return data, translate(err)
}
