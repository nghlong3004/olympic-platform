package domain

import (
	"errors"
	"math"
	"regexp"
	"strconv"
	"strings"
	"unicode/utf8"
)

var (
	Invalid  = errors.New("invalid learning input")
	Denied   = errors.New("learning access denied")
	Conflict = errors.New("learning state changed")
	Missing  = errors.New("learning resource missing")
)

type Option struct {
	Code string `json:"code"`
	Text string `json:"text"`
}
type Content struct {
	Subject   string   `json:"subject"`
	Topic     string   `json:"topic"`
	Kind      string   `json:"kind"`
	Text      string   `json:"text"`
	Options   []Option `json:"options"`
	Answer    string   `json:"answer"`
	Tolerance float64  `json:"tolerance"`
	Rubric    string   `json:"rubric"`
	Solution  string   `json:"solution"`
	Hint      string   `json:"hint"`
}
type Question struct {
	Content
	ID, State      string
	Pending        bool
	Reserved       bool
	PreviouslySeen bool
	Points         float64
}

func Subject(s string) bool { return s == "ALG" || s == "ENG" || s == "CAL" }
func Text(s string, max int) bool {
	return strings.TrimSpace(s) != "" && utf8.RuneCountInString(s) <= max
}

var decimal = regexp.MustCompile(`^[+-]?([0-9]+([.,][0-9]*)?|[.,][0-9]+)([eE][+-]?[0-9]+)?$`)

func number(s string) (float64, bool) {
	s = strings.TrimSpace(s)
	if !decimal.MatchString(s) {
		return 0, false
	}
	n, e := strconv.ParseFloat(strings.Replace(s, ",", ".", 1), 64)
	return n, e == nil && !math.IsInf(n, 0) && !math.IsNaN(n)
}
func (q Content) Valid() bool {
	if !Subject(q.Subject) || !Text(q.Topic, 100) || !Text(q.Text, 5000) || !Text(q.Solution, 5000) || utf8.RuneCountInString(q.Hint) > 1000 {
		return false
	}
	switch q.Kind {
	case "choice":
		if len(q.Options) < 2 || len(q.Options) > 6 {
			return false
		}
		seen := map[string]bool{}
		for i, o := range q.Options {
			key := strings.ToLower(strings.TrimSpace(o.Text))
			if o.Code != string(rune('A'+i)) || !Text(o.Text, 1000) || seen[key] {
				return false
			}
			seen[key] = true
		}
	case "number":
		if q.Tolerance < 0 || math.IsInf(q.Tolerance, 0) || math.IsNaN(q.Tolerance) {
			return false
		}
	case "essay":
		return Text(q.Rubric, 5000)
	default:
		return false
	}
	return q.Accepts(q.Answer)
}
func (q Content) Accepts(a string) bool {
	if !Text(a, 5000) {
		return false
	}
	switch q.Kind {
	case "choice":
		for _, o := range q.Options {
			if a == o.Code {
				return true
			}
		}
	case "number":
		_, ok := number(a)
		return ok
	case "essay":
		return true
	}
	return false
}
func (q Content) Correct(a string) bool {
	if !q.Accepts(a) {
		return false
	}
	if q.Kind == "choice" {
		return a == q.Answer
	}
	if q.Kind != "number" {
		return false
	}
	n, _ := number(a)
	target, ok := number(q.Answer)
	return ok && math.Abs(n-target) <= q.Tolerance
}
