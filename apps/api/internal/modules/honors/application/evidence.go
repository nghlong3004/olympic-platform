package application

import "context"

// EvidenceStore operates on private objects only. A nil store keeps evidence in
// PostgreSQL. References are generated server-side and never sent to clients.
type EvidenceStore interface {
	Put(context.Context, string, []byte) error
	Get(context.Context, string) ([]byte, error)
	Delete(context.Context, string) error
}
