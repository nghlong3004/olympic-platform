package httpadapter

import (
	a "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/application"
	dto "olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

func list[T, U any](rows []T, view func(T) U) []U {
	out := make([]U, len(rows))
	for i, v := range rows {
		out[i] = view(v)
	}
	return out
}

func ref(v a.Ref) dto.CommunityRef { return dto.CommunityRef{Id: v.ID, Name: v.Name} }

func author(v a.Author) dto.PostAuthor {
	return dto.PostAuthor{Id: v.ID, Name: v.Name, School: v.School, Avatar: v.Avatar, Title: v.Title, Frame: v.Frame, Rating: v.Rating}
}

func post(v a.Post) dto.FeedPost {
	return dto.FeedPost{
		Id: v.ID, Title: v.Title, Body: v.Body, Kind: v.Kind, Subject: v.Subject, Hidden: v.Hidden, CreatedAt: v.CreatedAt,
		Author: author(v.Author), Set: ref(v.Set), Award: ref(v.Award), Team: ref(v.Team), Members: list(v.Members, ref),
		Likes: v.Likes, Liked: v.Liked, Saved: v.Saved, CommentCount: v.CommentCount,
		Comments: list(v.Comments, func(c a.Comment) dto.PostComment {
			return dto.PostComment{Id: c.ID, Author: author(c.Author), Body: c.Body, Hidden: c.Hidden, CreatedAt: c.CreatedAt}
		}),
	}
}

func report(v a.Report) dto.PostReport {
	return dto.PostReport{
		Id: v.ID, PostId: v.PostID, CommentId: v.CommentID, Title: v.Title, Sender: v.Sender, Reason: v.Reason,
		Actor: v.Actor, Decision: v.Decision, CreatedAt: v.CreatedAt, ResolvedAt: v.ResolvedAt, Hidden: v.Hidden,
	}
}

func notice(v a.Notice) dto.CommunityNotice {
	return dto.CommunityNotice{Id: v.ID, Route: v.Route, Message: v.Message, Seen: v.Seen, CreatedAt: v.CreatedAt}
}

func profile(v a.Profile) dto.PublicProfile {
	return dto.PublicProfile{
		Person: author(v.Person), Cover: &v.Cover, Faculty: v.Faculty, Bio: v.Bio, Subject: v.Subject, Honor: v.Honor, Xp: v.XP,
		Badges: v.Badges, Awards: list(v.Awards, ref), LegalName: v.LegalName, RenameAfter: v.RenameAfter,
		DailyGoal: v.DailyGoal, PracticedToday: v.PracticedToday, Streak: v.Streak,
		Ratings: list(v.Ratings, func(r a.Rating) dto.ProfileRating {
			return dto.ProfileRating{Subject: r.Subject, Value: r.Value}
		}),
		Results: list(v.Results, func(r a.Result) dto.ProfileResult {
			return dto.ProfileResult{Id: r.ID, Name: r.Name, Score: r.Score, Rank: r.Rank}
		}),
	}
}

func directory(v a.TeamDirectory) dto.TeamDirectory {
	return dto.TeamDirectory{
		Teams: list(v.Teams, func(t a.Team) dto.TeamRoster {
			return dto.TeamRoster{Id: t.ID, Name: t.Name, School: t.School, Subject: t.Subject,
				Revision: t.Revision, CaptainId: t.CaptainID, MemberIds: t.MemberIDs, SetIds: t.SetIDs}
		}),
		People: list(v.People, func(p a.Candidate) dto.TeamCandidate {
			return dto.TeamCandidate{Id: p.ID, Name: p.Name, School: p.School, Captain: p.Captain}
		}),
		Sets: list(v.Sets, ref),
	}
}

func membership(v a.Membership) dto.OwnMembership {
	return dto.OwnMembership{Id: v.ID, Name: v.Name, School: v.School, Captain: v.Captain, Visible: v.Visible}
}
