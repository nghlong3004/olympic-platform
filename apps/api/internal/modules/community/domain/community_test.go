package domain

import (
	"strings"
	"testing"
)

func TestDraftValidation(t *testing.T) {
	d := Draft{Title: "  Toán học  ", Body: strings.Repeat("ế", 3000), Kind: "Kinh nghiệm", Subject: "ALG"}
	if err := d.Validate(); err != nil || d.Title != "Toán học" {
		t.Fatalf("valid Unicode post rejected: %v", err)
	}
	d.Kind = "Vinh danh"
	if d.Validate() != Invalid {
		t.Error("missing award")
	}
	d.AwardID = "H1"
	if err := d.Validate(); err != nil {
		t.Fatal(err)
	}
	d.Body += "a"
	if d.Validate() != Invalid {
		t.Error("overlong post")
	}
	d.Body = "      abcde     "
	if d.Validate() != Invalid {
		t.Error("padded post")
	}
}
func TestEditValidation(t *testing.T) {
	e := Edit{Name: "  Ngô   An  ", Subject: "CAL", Bio: strings.Repeat("ơ", 160)}
	if err := e.Validate("An"); err != nil || e.Name != "Ngô An" {
		t.Fatalf("normalized name %q: %v", e.Name, err)
	}
	e.Name = "An"
	if e.Validate("An") != nil {
		t.Error("other fields should remain editable for legacy short names")
	}
	if e.Validate("Vy") != Invalid {
		t.Error("new name too short")
	}
	e.Bio += "!"
	if e.Validate("An") != Invalid {
		t.Error("overlong bio")
	}
	e.Bio = ""
	e.Avatar = "external"
	if e.Validate("An") != Invalid {
		t.Error("unknown avatar")
	}
}
