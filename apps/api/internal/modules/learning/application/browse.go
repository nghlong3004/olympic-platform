package application

import (
	"context"
	"strings"
	"unicode/utf8"

	d "olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/learning/domain"
)

func (s Service) Catalog(ctx context.Context) ([]Set, error) {
	return s.store.Catalog(ctx, s.actor.ID)
}

func (s Service) PracticeSet(ctx context.Context, id string) (Set, error) {
	if !d.Text(id, 512) || strings.ContainsRune(id, 0) {
		return Set{}, d.Invalid
	}
	return s.store.PracticeSet(ctx, s.actor.ID, id)
}

func (s Service) Round(ctx context.Context, mode string, count int) ([]d.Question, error) {
	if (mode != "quick" && mode != "mistakes" && mode != "daily") || (count != 5 && count != 10) {
		return nil, d.Invalid
	}
	if mode == "mistakes" && !s.actor.Student() {
		return []d.Question{}, nil
	}
	return s.store.Round(ctx, s.actor.ID, mode, count)
}

const BankPageSize = 20

type BankFilter struct {
	Subject, Search    string
	Pending, Available bool
	Page               int
	Recent             []string
}
type BankPage struct {
	Questions      []d.Question
	Total, Pending int
}

func (s Service) Page(ctx context.Context, f BankFilter) (BankPage, error) {
	if !s.actor.Lecturer() {
		return BankPage{}, d.Denied
	}
	if f.Page < 1 || f.Page > 1000000 || (f.Subject != "" && !d.Subject(f.Subject)) || utf8.RuneCountInString(f.Search) > 300 || len(f.Recent) > 20 || len(strings.Join(f.Recent, ",")) > 1024 || strings.ContainsRune(f.Search+strings.Join(f.Recent, ""), 0) {
		return BankPage{}, d.Invalid
	}
	f.Search = strings.TrimSpace(f.Search)
	return s.store.Page(ctx, s.actor.ID, f)
}
