package honors

import (
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/adapter/out/s3"
	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
)

type EvidenceStore = application.EvidenceStore

func NewEvidenceStoreFromEnv() (EvidenceStore, error) { return s3.FromEnv() }
