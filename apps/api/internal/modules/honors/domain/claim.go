package domain

import (
	"errors"
	"slices"
	"strings"
	"time"
)

var ErrMissing = errors.New("not_found")
var ErrInvalid = errors.New("invalid")
var ErrForbidden = errors.New("forbidden")
var ErrStale = errors.New("stale claim revision")
var ErrConflict = errors.New("duplicate")
var ErrRevoked = errors.New("revoked")

type Claim struct {
	ID, Event, Subject, Organizer, Category, Level, Prize, Recipient, Team, Evidence string
	Year                                                                             int
	Members                                                                          []string
}

func (c Claim) Key() string { return EventKey(c.Event, c.Organizer, c.Subject, c.Category, c.Year) }
func (c Claim) Valid() bool {
	for _, s := range []string{c.Event, c.Organizer, c.Category, c.Recipient} {
		if !ValidField(s) {
			return false
		}
	}
	return c.Year >= 1900 && c.Year <= time.Now().UTC().Add(7*time.Hour).Year() && Honor(c.Level, c.Prize) > 0 && slices.Contains([]string{"ALG", "CAL", "ENG"}, c.Subject) && len(c.Members) > 0 && len(c.Members) <= 100 && ValidEvidence(c.Evidence)
}

type Review struct {
	Decision, Reason, Revision string
	Members                    []string
}

func (r Review) Valid() bool {
	return r.Revision != "" && slices.Contains([]string{"verified", "revoked", "rejected"}, r.Decision) && len(r.Reason) <= 3000 && (r.Decision == "verified" && len(r.Members) > 0 || r.Decision != "verified" && strings.TrimSpace(r.Reason) != "")
}
