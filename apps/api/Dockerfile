FROM golang:1.27.4-alpine AS build
WORKDIR /src
ENV CGO_ENABLED=0
RUN --mount=type=cache,target=/root/.cache/go-build \
    go install -ldflags="-s -w" -tags='no_mysql no_sqlite3 no_mssql no_clickhouse no_vertica no_ydb no_libsql' github.com/pressly/goose/v3/cmd/goose@v3.30.2
COPY go.mod go.sum ./
RUN go mod download
COPY cmd/api ./cmd/api
COPY cmd/catalog ./cmd/catalog
COPY internal ./internal
RUN --mount=type=cache,target=/root/.cache/go-build go build -ldflags="-s -w" -o /bin/api ./cmd/api && \
    go build -ldflags="-s -w" -o /bin/catalog ./cmd/catalog

FROM alpine:3
WORKDIR /app
COPY --from=build /go/bin/goose /bin/api /bin/catalog /usr/local/bin/
COPY db/migrations ./migrations
USER 10001
EXPOSE 8080
CMD ["sh", "-ec", "goose -dir migrations postgres \"$DATABASE_URL\" up && exec api"]
