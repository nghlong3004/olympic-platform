package application

import (
	"bytes"
	"encoding/base64"
	"image/jpeg"
	"strings"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/community/domain"
)

// Decode only fixed-size thumbnails. Re-encoding discards metadata and trailing data.
func decodeAvatar(value string) ([]byte, error) {
	raw, upload := strings.CutPrefix(value, "data:image/jpeg;base64,")
	if !upload {
		return nil, nil
	}
	if len(value) > 65536 {
		return nil, domain.Invalid
	}
	data, err := base64.StdEncoding.DecodeString(raw)
	if err != nil {
		return nil, domain.Invalid
	}
	cfg, err := jpeg.DecodeConfig(bytes.NewReader(data))
	if err != nil || cfg.Width != 160 || cfg.Height != 160 {
		return nil, domain.Invalid
	}
	img, err := jpeg.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, domain.Invalid
	}
	var clean bytes.Buffer
	if jpeg.Encode(&clean, img, &jpeg.Options{Quality: 88}) != nil || clean.Len() > 65536 {
		return nil, domain.Invalid
	}
	return clean.Bytes(), nil
}
