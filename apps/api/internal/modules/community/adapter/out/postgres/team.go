package postgres

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/application"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

func (r Repository) TeamDirectory(ctx context.Context) (application.TeamDirectory, error) {
	return read[application.TeamDirectory](ctx, r, `SELECT jsonb_build_object(
 'teams',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'school',t.school,'subject',t.subject,'captainId',t.captain_id,
 'revision',t.revision,'setIds',t.set_ids,'memberIds',array(select user_id from community_members where team_id=t.id order by user_id)) order by t.school,t.name)
 from community_teams t),'[]'),
 'people',coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'name',u.display_name,'school',u.school,'captain',u.role='team_leader')
 order by u.school,u.display_name,u.id) from identity_users u where u.school<>'' and u.role in ('student','team_leader')),'[]'),
 'sets',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name) order by name) from learning_sets),'[]'))`)
}

func (r Repository) Memberships(ctx context.Context, user string) ([]application.Membership, error) {
	return read[[]application.Membership](ctx, r, `SELECT coalesce(jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'school',t.school,'visible',m.is_public,'captain',t.captain_id=$1)
 order by t.name),'[]') FROM community_members m JOIN community_teams t ON t.id=m.team_id WHERE m.user_id=$1`, user)
}
func (r Repository) Visibility(ctx context.Context, user, team string, visible bool) (string, error) {
	err := r.DB.QueryRow(ctx, `update community_members set is_public=$3 where team_id=$1 and user_id=$2 returning team_id`, team, user, visible).Scan(&team)
	return team, translate(err)
}

func (r Repository) SaveTeam(ctx context.Context, actor string, t domain.TeamChange) (string, error) {
	err := pgx.BeginFunc(ctx, r.DB, func(tx pgx.Tx) error {
		// Lock accounts in the same order as role changes. Check permissions again after waiting.
		var valid bool
		err := tx.QueryRow(ctx, `WITH accounts AS (
 select id::text,role,school from identity_users where id::text=any($1::text[]) or id::text=$2 order by id for update
 ) select exists(select from accounts where id=$2 and role='admin')
 and exists(select from accounts where id=$3 and role='team_leader')
 and (select count(*) from accounts where id=any($1::text[]) and role in ('student','team_leader') and school=$4)=cardinality($1::text[])
 and (select count(*) from learning_sets where id=any($5::text[]))=cardinality($5::text[])`, t.Members, actor, t.Captain, t.School, t.Sets).Scan(&valid)
		if err != nil {
			return err
		}
		if !valid {
			return domain.Invalid
		}
		if t.ID == "" {
			err = tx.QueryRow(ctx, `insert into community_teams(id,name,school,subject,captain_id,set_ids) values(gen_random_uuid()::text,$1,$2,$3,$4,$5) returning id`, t.Name, t.School, t.Subject, t.Captain, t.Sets).Scan(&t.ID)
		} else {
			err = tx.QueryRow(ctx, `update community_teams set name=$2,captain_id=$3,set_ids=$4,revision=revision+1
 where id=$1 and revision=$5 and school=$6 and subject=$7 returning id`, t.ID, t.Name, t.Captain, t.Sets, t.Revision, t.School, t.Subject).Scan(&t.ID)
		}
		var pg *pgconn.PgError
		if errors.Is(err, pgx.ErrNoRows) || errors.As(err, &pg) && pg.Code == "23505" {
			return domain.TeamConflict
		}
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `with removed as (
 delete from community_members where team_id=$1 and not(user_id::text=any($2::text[])) returning user_id)
 insert into community_notifications(user_id,message,route) select user_id,'Bạn không còn trong đội '||$3::text,'/teams/'||$1 from removed`, t.ID, t.Members, t.Name)
		if err != nil {
			return err
		}
		// Existing members keep their own visibility preference. New memberships are private.
		_, err = tx.Exec(ctx, `with added as (
 insert into community_members(team_id,user_id) select $1,m::uuid from unnest($2::text[]) m on conflict do nothing returning user_id)
 insert into community_notifications(user_id,message,route) select user_id,'Bạn đã được thêm vào đội '||$3::text||'. Quản lý hiển thị trong hồ sơ.','/users/'||user_id::text from added`, t.ID, t.Members, t.Name)
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `insert into community_team_changes(team_id,revision,actor_id,reason,snapshot)
 select id,revision,$2,$3,to_jsonb(t)||jsonb_build_object('members',$4::text[]) from community_teams t where id=$1`, t.ID, actor, t.Reason, t.Members)
		return err
	})
	return t.ID, err
}
