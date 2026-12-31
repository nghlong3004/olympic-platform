package postgres

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

func (r Repository) Publish(ctx context.Context, user string, d domain.Draft) (id string, err error) {
	err = pgx.BeginFunc(ctx, r.DB, func(tx pgx.Tx) error {
		var team string
		if d.AwardID != "" {
			err := tx.QueryRow(ctx, `select coalesce(a.team_id,'') from honors_awards a
 left join community_teams t on a.team_id=t.id
 where a.id=$1 and not a.revoked and ((a.team_id is null and a.owner_id=$2) or t.captain_id=$2) for update of a`, d.AwardID, user).Scan(&team)
			if errors.Is(err, pgx.ErrNoRows) {
				return domain.Forbidden
			}
			if err != nil {
				return err
			}
			// Locking the award serializes duplicate submissions and concurrent revocation.
			if team != "" {
				err = tx.QueryRow(ctx, "select id from community_posts where award_id=$1 and team_id=$2", d.AwardID, team).Scan(&id)
				if !errors.Is(err, pgx.ErrNoRows) {
					return err
				}
			}
		}
		return tx.QueryRow(ctx, `insert into community_posts(author_id,title,body,kind,subject,set_id,award_id,team_id)
 select $1,$2,$3,$4,$5,nullif($6,''),nullif($7,''),nullif($8,'') where $6='' or exists(select from learning_sets where id=$6)
 returning id`, user, d.Title, d.Body, d.Kind, d.Subject, d.SetID, d.AwardID, team).Scan(&id)
	})
	return id, translate(err)
}

func (r Repository) Comment(ctx context.Context, user, post, body string) (string, error) {
	var id string
	err := r.DB.QueryRow(ctx, `insert into community_comments(post_id,author_id,body)
 select id,$1,$2 from community_posts where id=$3 and not hidden returning id`, user, body, post).Scan(&id)
	return id, translate(err)
}

func (r Repository) Delete(ctx context.Context, user, id string) (string, error) {
	err := r.DB.QueryRow(ctx, `update community_comments set deleted=true where id=$1 and author_id=$2 returning id`, id, user).Scan(&id)
	return id, translate(err)
}

func (r Repository) React(ctx context.Context, user, post, kind string, active bool) (string, error) {
	sql := `delete from community_reactions where user_id=$1 and post_id=$2 and kind=$3`
	if active {
		sql = `insert into community_reactions(user_id,post_id,kind) select $1,id,$3 from community_posts
 where id=$2 and not hidden on conflict(post_id,user_id,kind) do update set kind=excluded.kind returning post_id`
		err := r.DB.QueryRow(ctx, sql, user, post, kind).Scan(&post)
		return post, translate(err)
	}
	_, err := r.DB.Exec(ctx, sql, user, post, kind)
	return post, translate(err)
}

func (r Repository) Report(ctx context.Context, user, post, comment, reason string) (string, error) {
	var id string
	err := r.DB.QueryRow(ctx, `insert into community_reports(post_id,comment_id,sender_id,reason)
 select p.id,c.id,$1,$4 from community_posts p
 left join community_comments c on c.id=$3 and c.post_id=p.id and not c.hidden and not c.deleted
 where p.id=$2 and not p.hidden and (($3='' and p.author_id<>$1) or c.author_id<>$1)
 returning id`, user, post, comment, reason).Scan(&id)
	var duplicate *pgconn.PgError
	if errors.As(err, &duplicate) && duplicate.Code == "23505" {
		return "", domain.AlreadyReported
	}
	return id, translate(err)
}

func (r Repository) Resolve(ctx context.Context, user, id, reason string, hide bool) (string, error) {
	err := pgx.BeginFunc(ctx, r.DB, func(tx pgx.Tx) error {
		var post, comment string
		err := tx.QueryRow(ctx, `update community_reports set actor_id=$1,resolved_at=now(),decision=$2,hidden=$3
 where id=$4 and actor_id is null returning post_id,coalesce(comment_id,'')`, user, reason, hide, id).Scan(&post, &comment)
		if err != nil {
			return err
		}
		if comment != "" {
			_, err = tx.Exec(ctx, "update community_comments set hidden=$1 where id=$2", hide, comment)
		} else {
			_, err = tx.Exec(ctx, "update community_posts set hidden=$1 where id=$2", hide, post)
		}
		return err
	})
	return id, translate(err)
}

func (r Repository) Seen(ctx context.Context, user, id string) (string, error) {
	err := r.DB.QueryRow(ctx, `update community_notifications set seen=true where id::text=$1 and user_id=$2 returning id::text`, id, user).Scan(&id)
	return id, translate(err)
}

func (r Repository) Edit(ctx context.Context, user string, e domain.Edit) (string, error) {
	err := pgx.BeginFunc(ctx, r.DB, func(tx pgx.Tx) error {
		var current, avatar string
		var locked bool
		err := tx.QueryRow(ctx, `select display_name,avatar,coalesce(renamed_at+interval '30 days'>now(),false) from identity_users where id=$1 for update`, user).Scan(&current, &avatar, &locked)
		if err != nil {
			return err
		}
		if len(e.Photo) > 0 {
			e.Avatar = "photo:" + uuid.NewString()
		} else if strings.HasPrefix(e.Avatar, "photo:") && e.Avatar != avatar {
			return domain.Invalid
		}
		if err = e.Validate(current); err != nil {
			return err
		}
		if e.Name != current {
			if locked {
				return domain.Locked
			}
			_, err = tx.Exec(ctx, `update identity_users set display_name=$2,renamed_at=now() where id=$1`, user, e.Name)
			var pgErr *pgconn.PgError
			if errors.As(err, &pgErr) && pgErr.Code == "23505" {
				return domain.Taken
			}
			if err != nil {
				return err
			}
		}
		_, err = tx.Exec(ctx, `update identity_users set subject=$2,bio=$3,avatar=$4,
 avatar_jpeg=case when avatar=$4 then avatar_jpeg else $5::bytea end,
 cover=coalesce($6,cover),daily_goal=coalesce($7,daily_goal) where id=$1`, user, e.Subject, e.Bio, e.Avatar, e.Photo, e.Cover, e.DailyGoal)
		return err
	})
	return user, translate(err)
}

func (r Repository) MarkAll(ctx context.Context, user string) (string, error) {
	_, err := r.DB.Exec(ctx, "update community_notifications set seen=true where user_id=$1 and not seen", user)
	return user, translate(err)
}
