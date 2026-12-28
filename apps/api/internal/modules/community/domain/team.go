package domain

import (
	"errors"
	"slices"
	"strings"
)

var TeamConflict = errors.New("team_conflict")

type TeamChange struct {
	ID, Name, School, Subject, Captain, Reason string
	Members, Sets                              []string
	Revision                                   int
}

func (t *TeamChange) Validate() error {
	t.Name = strings.Join(strings.Fields(t.Name), " ")
	t.Reason = strings.TrimSpace(t.Reason)
	if (t.ID == "") != (t.Revision == 0) || t.Revision < 0 || !Length(t.Name, 3, 100) || !Length(t.Reason, 1, 500) || !Subject(t.Subject) ||
		strings.TrimSpace(t.School) == "" || t.Captain == "" || !slices.Contains(t.Members, t.Captain) || t.Sets == nil {
		return Invalid
	}
	for _, list := range [][]string{t.Members, t.Sets} {
		seen := map[string]bool{}
		for _, v := range list {
			if v == "" || seen[v] {
				return Invalid
			}
			seen[v] = true
		}
	}
	return nil
}
