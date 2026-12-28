package domain

import "testing"

func TestNumericAnswer(t *testing.T) {
	q := Content{Kind: "number", Answer: "2.5", Tolerance: .001}
	for _, s := range []string{"2,5", "+2.500", "2.499", "2.501", "25e-1"} {
		if !q.Correct(s) {
			t.Errorf("rejected %q", s)
		}
	}
	for _, s := range []string{"NaN", "0xff", "inf", "1e99999", "2,5,0", "", "2.5011"} {
		if q.Correct(s) {
			t.Errorf("accepted %q", s)
		}
	}
}
func TestOptions(t *testing.T) {
	q := Content{Subject: "ENG", Kind: "choice", Topic: "Grammar", Text: "I ___ here.", Options: []Option{{Code: "A", Text: "am"}, {Code: "B", Text: "is"}}, Answer: "A", Solution: "I am"}
	if !q.Valid() || !q.Correct("A") || q.Correct("B") {
		t.Fatal("choice answer mismatch")
	}
	q.Options[1].Text = " AM "
	if q.Valid() {
		t.Fatal("duplicate choice")
	}
}
