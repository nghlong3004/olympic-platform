// Package contract contains the HTTP boundary generated from the shared OpenAPI contract.
package contract

//go:generate go run github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@v2.9.0 -generate types,gin -package contract -o api.gen.go ../../../../../docs/api/openapi.yaml
//go:generate gofmt -w public.gen.go
