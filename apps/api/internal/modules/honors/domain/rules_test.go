package domain

import "testing"

func TestRate(t *testing.T) {
	rows := []Result{{UserID: "a", Score: 10}, {UserID: "b", Score: 8}, {UserID: "c", Score: 6}, {UserID: "d", Score: 4}}
	ratings := map[string]int{"a": 1200, "b": 1200, "c": 1200, "d": 1200}
	scores := Rate(rows, ratings)
	for user, want := range map[string]int{"a": 1240, "b": 1213, "c": 1187, "d": 1160} {
		if scores[user].After != want || scores[user].Before != ratings[user] {
			t.Fatal(scores)
		}
	}
	if Rate(rows[:1], ratings)["a"].After != 1200 {
		t.Fatal("one result changed rating")
	}
	rows[0].Score = 8
	if Rate(rows[:2], ratings)["a"].After != 1200 {
		t.Fatal("tie changed rating")
	}
}
func TestConsentIndependentEligibility(t *testing.T) {
	items := Stats{First: 1, Team: 1, Solved: 50, Daily: 7, Streak: 7}.Items()
	e := Equipment{Badges: []string{First, "Bền bỉ", "Ham học", "Chăm chỉ", "Đồng hành"}}
	if !e.Valid(items) {
		t.Fatal("valid badges rejected")
	}
	e.Badges = append(e.Badges, "Khởi động")
	if e.Valid(items) {
		t.Fatal("six badges allowed")
	}
	e.Badges = []string{First, First}
	if e.Valid(items) {
		t.Fatal("repeat allowed")
	}
	e.Badges = []string{"Toàn điểm"}
	if e.Valid(items) {
		t.Fatal("locked badge allowed")
	}
}
func TestClaimRules(t *testing.T) {
	if EventKey(" Hội   thi ", "ABC", "CAL", "A", 2026) != EventKey("hội thi", "abc", "CAL", "a", 2026) {
		t.Fatal("key mismatch")
	}
	if Honor("Liên trường", "Ba") != 100 {
		t.Fatal("incorrect Honor")
	}
	for _, bad := range []string{"http://example.org", "https://", "https://user:password@example.org", "data:image/png;base64,AAAA", "data:text/html;base64,AAAA"} {
		if ValidEvidence(bad) {
			t.Fatalf("accepted %q", bad)
		}
	}
	if !ValidEvidence("https://example.org/award") {
		t.Fatal("valid evidence rejected")
	}
}
