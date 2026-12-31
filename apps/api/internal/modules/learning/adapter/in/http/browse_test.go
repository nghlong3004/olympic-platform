package httpadapter

import (
	"encoding/json"
	"strings"
	"testing"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/platform/contract"
)

func TestPracticeReads(t *testing.T) {
	db := database(t)
	r := practiceRouter(db)
	get := func(user, path string, target any) {
		t.Helper()
		body := practiceRequest(t, r, user, path, "", "", 200)
		for _, private := range []string{"answer", "solution", "rubric", "tolerance", "previouslySeen"} {
			if strings.Contains(string(body), `"`+private+`":`) {
				t.Fatalf("%s exposed %s", path, private)
			}
		}
		if err := json.Unmarshal(body, target); err != nil {
			t.Fatal(err)
		}
	}
	var catalog contract.PracticeCatalog
	get("", "/practice/catalog", &catalog)
	if len(catalog.Sets) != 3 || catalog.Sets[0].Questions[0].Id != "Q1" {
		t.Fatal(catalog)
	}
	var set contract.PracticeSet
	get("", "/sets/S1", &set)
	if len(set.Questions) != 3 || set.Questions[1].Id != "Q2" || set.Questions[1].Text == "" {
		t.Fatal(set)
	}
	practiceRequest(t, r, "", "/sets/not-found", "", "", 404)
	for _, path := range []string{"/practice/round", "/practice/round?mode=quick&count=6", "/practice/round?mode=private"} {
		practiceRequest(t, r, testStudent, path, "", "", 422)
	}
	var round contract.QuestionList
	get("", "/practice/round?mode=daily", &round)
	if len(round.Questions) != 1 || round.Questions[0].Id != "Q1" {
		t.Fatal(round)
	}
	_, err := db.Exec(t.Context(), `insert into practice_checks(user_id,question_id,correct) values ($1,'Q3',false), ($1,'Q8',false), ($1,'Q1',true)`, testStudent)
	if err != nil {
		t.Fatal(err)
	}
	get(testStudent, "/practice/round?mode=quick", &round)
	if len(round.Questions) != 5 || round.Questions[0].Id != "Q3" {
		t.Fatal(round)
	}
	get(testStudent, "/practice/round?mode=quick&count=10", &round)
	// Q4 belongs to the unpublished C2 paper and Q8 is private.
	if len(round.Questions) != 6 || round.Questions[5].Id != "Q1" {
		t.Fatal(round)
	}
	for _, q := range round.Questions {
		if q.Id == "Q4" || q.Id == "Q8" {
			t.Fatal("reserved question in quick round", q.Id)
		}
	}
	for _, viewer := range []string{"", anotherStudent, testStudent} {
		get(viewer, "/practice/round?mode=mistakes", &round)
		if viewer == testStudent {
			if len(round.Questions) != 2 || round.Questions[1].Id != "Q8" {
				t.Fatal(round)
			}
		} else if len(round.Questions) != 0 {
			t.Fatal("leaked mistakes", viewer)
		}
	}
}
