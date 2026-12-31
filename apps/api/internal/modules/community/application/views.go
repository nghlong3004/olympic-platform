package application

// Read models contain the fields used by the community workflows. LegalName,
// RenameAfter and the optional practice counters are filled only for the owner.
type Ref struct{ ID, Name string }
type Author struct {
	ID, Name, School, Avatar, Title, Frame string
	Rating                                 int
}
type Comment struct {
	ID, Body, CreatedAt string
	Author              Author
	Hidden              bool
}
type Post struct {
	ID, Title, Body, Kind, Subject, CreatedAt string
	Author                                    Author
	Team, Set, Award                          Ref
	Members                                   []Ref
	Comments                                  []Comment
	Likes, CommentCount                       int
	Hidden, Liked, Saved                      bool
}
type PostOptions struct{ Sets, Awards []Ref }
type Report struct {
	ID, PostID, CommentID, Title, Sender, Reason, CreatedAt string
	Actor, Decision, ResolvedAt                             string
	Hidden                                                  bool
}
type Sidebar struct {
	Contest Ref
	OpensAt string
	Leaders []Author
}
type Notice struct {
	ID, Route, Message, CreatedAt string
	Seen                          bool
}
type Rating struct {
	Subject string
	Value   int
}
type Result struct {
	ID, Name string
	Score    float32
	Rank     int
}
type Profile struct {
	Person                                               Author
	Cover, Faculty, Bio, Subject, LegalName, RenameAfter string
	Honor, XP                                            int
	Badges                                               []string
	Ratings                                              []Rating
	Awards                                               []Ref
	Results                                              []Result
	DailyGoal, PracticedToday, Streak                    *int
}
type Team struct {
	ID, Name, School, Subject, CaptainID string
	MemberIDs, SetIDs                    []string
	Revision                             int
}
type Candidate struct {
	ID, Name, School string
	Captain          bool
}
type TeamDirectory struct {
	Teams  []Team
	People []Candidate
	Sets   []Ref
}
type Membership struct {
	ID, Name, School string
	Captain, Visible bool
}
