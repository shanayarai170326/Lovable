# AWS S3 + CloudFront static hosting

This app can be built as a static single page application for S3 and CloudFront.

## Build

```bash
npm ci
npm run build:aws
```

Upload the contents of `dist-static/` to your S3 bucket.

## Example deploy commands

Replace the bucket and distribution IDs before running.

```bash
AWS_BUCKET=s3://your-shopspot-bucket
CLOUDFRONT_DISTRIBUTION_ID=E1234567890

aws s3 sync dist-static/ "$AWS_BUCKET" \
  --delete \
  --exclude "index.html" \
  --cache-control "public,max-age=31536000,immutable"

aws s3 cp dist-static/index.html "$AWS_BUCKET/index.html" \
  --cache-control "no-cache,no-store,must-revalidate" \
  --content-type "text/html"

aws cloudfront create-invalidation \
  --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
  --paths "/*"
```

## CloudFront settings

- Set the default root object to `index.html`.
- Configure custom error responses for `403` and `404`:
  - Response page path: `/index.html`
  - HTTP response code: `200`
- Prefer Origin Access Control for private S3 bucket access.

The `403`/`404` fallback is required so client-side routes like `/browse` and `/admin` load correctly when refreshed directly.
