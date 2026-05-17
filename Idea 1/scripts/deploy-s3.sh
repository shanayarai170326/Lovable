#!/usr/bin/env bash
set -euo pipefail

if [ "${1:-}" = "--help" ] || [ "${1:-}" = "-h" ]; then
  cat <<'USAGE'
Deploy the static React build to AWS S3 and optionally invalidate CloudFront.

Required environment:
  AWS_S3_BUCKET                         Bucket name or s3://bucket-name

Optional environment:
  AWS_CLOUDFRONT_DISTRIBUTION_ID        CloudFront distribution to invalidate
  S3_BUILD_DIR                          Static build directory, defaults to dist-static

Example:
  AWS_S3_BUCKET=my-shopspot-bucket \
  AWS_CLOUDFRONT_DISTRIBUTION_ID=E1234567890 \
  npm run deploy:s3
USAGE
  exit 0
fi

BUILD_DIR="${S3_BUILD_DIR:-dist-static}"

if [ -z "${AWS_S3_BUCKET:-}" ]; then
  echo "AWS_S3_BUCKET is required. Use a bucket name or s3://bucket-name." >&2
  exit 1
fi

if [ ! -f "$BUILD_DIR/index.html" ]; then
  echo "$BUILD_DIR/index.html was not found. Run npm run build:s3 first." >&2
  exit 1
fi

case "$AWS_S3_BUCKET" in
  s3://*) BUCKET_URI="$AWS_S3_BUCKET" ;;
  *) BUCKET_URI="s3://$AWS_S3_BUCKET" ;;
esac

aws s3 sync "$BUILD_DIR/" "$BUCKET_URI" \
  --delete \
  --exclude "index.html" \
  --cache-control "public,max-age=31536000,immutable"

aws s3 cp "$BUILD_DIR/index.html" "$BUCKET_URI/index.html" \
  --cache-control "no-cache,no-store,must-revalidate" \
  --content-type "text/html"

if [ -n "${AWS_CLOUDFRONT_DISTRIBUTION_ID:-}" ]; then
  aws cloudfront create-invalidation \
    --distribution-id "$AWS_CLOUDFRONT_DISTRIBUTION_ID" \
    --paths "/*"
fi
