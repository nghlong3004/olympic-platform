package domain

import (
	"errors"
	"time"
)

var (
	ErrInput       = errors.New("invalid input")
	ErrNameTaken   = errors.New("name_taken")
	ErrMembership  = errors.New("team_membership_role")
	ErrCredentials = errors.New("invalid credentials")
	ErrOTP         = errors.New("invalid or expired code")
	ErrSession     = errors.New("invalid session")
	ErrForbidden   = errors.New("permission denied")
	ErrNotFound    = errors.New("user not found")
	ErrLimited     = errors.New("rate limited")
)

const (
	Registration = "register"
	Reset        = "reset"
	AccessTTL    = 15 * time.Minute
	SessionTTL   = 7 * 24 * time.Hour
)

type User struct{ ID, Email, DisplayName, Role, School string }

// Listing private account data is a platform-wide permission, not a school or team permission.
func (u User) CanListUsers() bool { return u.Role == "admin" }

func (u User) CanAssignRole(target string) bool { return u.Role == "admin" && u.ID != target }

func ValidRole(role string) bool {
	switch role {
	case "student", "team_leader", "lecturer", "school_representative", "admin":
		return true
	}
	return false
}

type Challenge struct {
	Email, Purpose, DisplayName string
	Digest, PasswordHash        []byte
}

type Session struct {
	ID, UserID string
	ExpiresAt  time.Time
}

var ErrRequestConflict = errors.New("lecturer request changed")

type LecturerRequest struct {
	ID, UserID, Name, Email, School, Message, Status, Reason string
	SubmittedAt                                              time.Time
}

type RoleCount struct {
	Role  string
	Count int
}
type AccessChange struct {
	ID, Actor, Target, PreviousRole, Role, PreviousSchool, School, Reason string
	ChangedAt                                                             time.Time
}
type AdminOverview struct {
	Roles                         []RoleCount
	Schools, Pending, NewAccounts int
	Changes                       []AccessChange
}
