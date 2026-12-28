package domain

import (
	"encoding/base64"
	"encoding/json"
	"math"
	"net/http"
	"net/url"
	"strings"
	"unicode/utf8"

	"golang.org/x/text/unicode/norm"
)

type Result struct {
	UserID  string
	Score   float64
	Perfect bool
	Prize   string
}
type Change struct{ Before, After int }

func Rate(results []Result, ratings map[string]int) map[string]Change {
	out := make(map[string]Change)
	for _, p := range results {
		r := ratings[p.UserID]
		total := 0.0
		for _, q := range results {
			if p.UserID == q.UserID {
				continue
			}
			actual := 0.0
			if p.Score == q.Score {
				actual = .5
			} else if p.Score > q.Score {
				actual = 1
			}
			total += actual - 1/(1+math.Pow(10, float64(ratings[q.UserID]-r)/400))
		}
		delta := 0
		if len(results) > 1 {
			delta = int(math.Floor(.5 + 80*total/float64(len(results)-1)))
		}
		out[p.UserID] = Change{r, r + delta}
	}
	return out
}

func Honor(level, prize string) int {
	rows := map[string][4]int{"Khoa": {50, 35, 20, 10}, "Trường": {100, 75, 50, 25}, "Liên trường": {200, 150, 100, 50}, "Toàn quốc": {500, 350, 250, 100}, "Quốc tế": {1000, 750, 500, 250}}
	for i, p := range []string{"Nhất", "Nhì", "Ba", "Khuyến khích"} {
		if p == prize {
			return rows[level][i]
		}
	}
	return 0
}
func EventKey(event, organizer, subject, category string, year int) string {
	normalize := func(s string) string { return norm.NFC.String(strings.ToLower(strings.Join(strings.Fields(s), " "))) }
	b, _ := json.Marshal([]any{normalize(event), normalize(organizer), subject, normalize(category), year})
	return string(b)
}
func ValidField(s string) bool {
	return strings.TrimSpace(s) != "" && utf8.RuneCountInString(s) <= 160 && !strings.ContainsRune(s, 0)
}
func ValidEvidence(s string) bool {
	if len(s) <= 2048 {
		u, e := url.Parse(s)
		if e == nil && u.Scheme == "https" && u.Hostname() != "" && u.User == nil && !strings.Contains(s, "\\") {
			return true
		}
	}
	for _, mime := range []string{"application/pdf", "image/jpeg", "image/png"} {
		if data, ok := strings.CutPrefix(s, "data:"+mime+";base64,"); ok {
			b, e := base64.StdEncoding.DecodeString(data)
			return e == nil && len(b) <= 5<<20 && http.DetectContentType(b) == mime
		}
	}
	return false
}

func EncodeEvidence(b []byte) (string, error) {
	mime := http.DetectContentType(b)
	switch mime {
	case "image/png", "image/jpeg", "application/pdf":
		return "data:" + mime + ";base64," + base64.StdEncoding.EncodeToString(b), nil
	}
	return "", ErrInvalid
}
