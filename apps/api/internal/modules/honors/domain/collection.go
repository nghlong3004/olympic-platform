package domain

import "slices"

type Stats struct {
	XP, Solved, Matrix, Daily, Streak, First, Team, Perfect int
	Titles                                                  []string
}
type Item struct {
	Name, Kind, Rarity, Rule string
	Progress, Goal           int
}
type Equipment struct {
	Title, Frame string
	Badges       []string
}
type Collection struct {
	Equipped Equipment
	Items    []Item
	History  []string
}

const Matrix = "Bậc thầy ma trận"
const Leader = "Vua Giải tích"
const Rookie = "Tân binh"
const First = "Giải Nhất"

func (s Stats) Items() []Item {
	title := func(name string) int {
		if slices.Contains(s.Titles, name) {
			return 1
		}
		return 0
	}
	return []Item{
		{Rookie, "Danh hiệu", "Phổ thông", "Hoàn thành lần thi đầu tiên", title(Rookie), 1},
		{Matrix, "Danh hiệu", "Hiếm", "Giải đúng 100 câu ma trận", s.Matrix, 100},
		{Leader, "Danh hiệu", "Huyền thoại", "Dẫn đầu Rating Giải tích", title(Leader), 1},
		{"Khởi đầu", "Khung ảnh", "Phổ thông", "Có tài khoản", 1, 1},
		{"Học giả", "Khung ảnh", "Hiếm", "Đạt cấp 11", s.XP/100 + 1, 11},
		{First, "Huy hiệu", "Huyền thoại", "Có giải Nhất đã xác thực", s.First, 1},
		{"Bền bỉ", "Huy hiệu", "Hiếm", "Luyện tập 7 ngày liên tiếp", s.Streak, 7},
		{"Khởi động", "Huy hiệu", "Phổ thông", "Hoàn thành thử thách ngày đầu tiên", s.Daily, 1},
		{"Ham học", "Huy hiệu", "Phổ thông", "Giải đúng 10 câu", s.Solved, 10},
		{"Chăm chỉ", "Huy hiệu", "Hiếm", "Giải đúng 50 câu", s.Solved, 50},
		{"Đồng hành", "Huy hiệu", "Phổ thông", "Tham gia một đội tuyển", s.Team, 1},
		{"Toàn điểm", "Huy hiệu", "Hiếm", "Đạt điểm tối đa kỳ thi xếp hạng", s.Perfect, 1},
	}
}
func (e Equipment) Valid(items []Item) bool {
	if len(e.Badges) > 5 {
		return false
	}
	owned := map[string]string{}
	for _, i := range items {
		if i.Progress >= i.Goal {
			owned[i.Name] = i.Kind
		}
	}
	for _, b := range e.Badges {
		if owned[b] != "Huy hiệu" {
			return false
		}
		delete(owned, b)
	}
	return (e.Title == "" || owned[e.Title] == "Danh hiệu") && (e.Frame == "" || owned[e.Frame] == "Khung ảnh")
}
