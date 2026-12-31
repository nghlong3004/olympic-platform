package application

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
