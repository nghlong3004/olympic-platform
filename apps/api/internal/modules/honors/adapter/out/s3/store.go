package s3

import (
	"bytes"
	"context"
	"errors"
	"io"
	"os"
	"strconv"
	"time"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"github.com/minio/minio-go/v7/pkg/s3utils"

	"olympic.humg.edu.vn/olympic-platform/apps/api/internal/modules/honors/application"
)

const maxEvidence = 5 << 20

type store struct {
	client *minio.Client
	bucket string
}

func FromEnv() (application.EvidenceStore, error) {
	endpoint, key, secret, bucket := os.Getenv("HONORS_S3_ENDPOINT"), os.Getenv("HONORS_S3_ACCESS_KEY"), os.Getenv("HONORS_S3_SECRET_KEY"), os.Getenv("HONORS_S3_BUCKET")
	region, tls := os.Getenv("HONORS_S3_REGION"), os.Getenv("HONORS_S3_SECURE")
	if endpoint == "" && key == "" && secret == "" && bucket == "" && region == "" && tls == "" {
		return nil, nil
	}
	if endpoint == "" || key == "" || secret == "" || s3utils.CheckValidBucketNameStrict(bucket) != nil {
		return nil, errors.New("incomplete or invalid honors S3 configuration")
	}
	if region == "" {
		region = "us-east-1"
	}
	secure := true
	if tls != "" {
		v, e := strconv.ParseBool(tls)
		if e != nil {
			return nil, errors.New("invalid HONORS_S3_SECURE")
		}
		secure = v
	}
	client, e := minio.New(endpoint, &minio.Options{
		Creds: credentials.NewStaticV4(key, secret, ""), Region: region, Secure: secure, BucketLookup: minio.BucketLookupPath,
	})
	if e != nil {
		return nil, errors.New("invalid honors S3 endpoint")
	}
	return &store{client, bucket}, nil
}
func (s *store) Put(ctx context.Context, key string, b []byte) error {
	ctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	if len(b) > maxEvidence {
		return errors.New("oversized evidence")
	}
	_, e := s.client.PutObject(ctx, s.bucket, key, bytes.NewReader(b), int64(len(b)), minio.PutObjectOptions{
		ContentType: "application/octet-stream", ContentDisposition: "attachment", CacheControl: "private, no-store", DisableMultipart: true, SendContentMd5: true,
	})
	return e
}
func (s *store) Get(ctx context.Context, key string) ([]byte, error) {
	ctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	obj, e := s.client.GetObject(ctx, s.bucket, key, minio.GetObjectOptions{})
	if e != nil {
		return nil, e
	}
	defer obj.Close()
	b, e := io.ReadAll(io.LimitReader(obj, maxEvidence+1))
	if len(b) > maxEvidence {
		return nil, errors.New("oversized evidence")
	}
	return b, e
}
func (s *store) Delete(ctx context.Context, key string) error {
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	return s.client.RemoveObject(ctx, s.bucket, key, minio.RemoveObjectOptions{})
}
