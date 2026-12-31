package domain

import (
	"errors"
	"strings"
	"unicode/utf8"

	"golang.org/x/text/unicode/norm"
)

var (
	Missing         = errors.New("not_found")
	AlreadyReported = errors.New("already_reported")
	Invalid         = errors.New("invalid_input")
	Forbidden       = errors.New("forbidden")
	Locked          = errors.New("rename_locked")
	Taken           = errors.New("name_taken")
)

type Actor struct{ ID, Role string }

func (a Actor) Student() bool { return a.ID != "" && (a.Role == "student" || a.Role == "team_leader") }
func (a Actor) Admin() bool   { return a.ID != "" && a.Role == "admin" }

type Draft struct{ Title, Body, Kind, Subject, AwardID, SetID string }
type Edit struct {
	Name, Avatar, Bio, Subject string
	Cover                      *string
	DailyGoal                  *int
	Photo                      []byte
}

func Subject(s string) bool { return s == "ALG" || s == "CAL" || s == "ENG" }
func Length(s string, min, max int) bool {
	n := utf8.RuneCountInString(s)
	return n >= min && n <= max && !strings.ContainsRune(s, 0)
}
func (d *Draft) Validate() error {
	d.Title = strings.TrimSpace(d.Title)
	d.Body = strings.TrimSpace(d.Body)
	if !Length(d.Title, 5, 120) || !Length(d.Body, 10, 3000) || !Subject(d.Subject) ||
		(d.Kind != "Vinh danh" && d.Kind != "Kinh nghiệm" && d.Kind != "Thảo luận") ||
		(d.Kind == "Vinh danh") != (d.AwardID != "") {
		return Invalid
	}
	return nil
}
func (e *Edit) Validate(current string) error {
	if e.Name != current {
		e.Name = norm.NFKC.String(strings.Join(strings.Fields(e.Name), " "))
	}
	e.Bio = strings.TrimSpace(e.Bio)
	if (e.Name != current && !Length(e.Name, 3, 30)) || !Length(e.Bio, 0, 160) || !Subject(e.Subject) {
		return Invalid
	}
	if e.Cover != nil && *e.Cover != "sunrise" && *e.Cover != "night" && *e.Cover != "dusk" {
		return Invalid
	}
	if e.DailyGoal != nil && (*e.DailyGoal < 1 || *e.DailyGoal > 50) {
		return Invalid
	}
	if strings.HasPrefix(e.Avatar, "photo:") && len(e.Avatar) == 42 {
		return nil
	}
	switch e.Avatar {
	case "", "owl", "mountain", "star":
		return nil
	}
	return Invalid
}
