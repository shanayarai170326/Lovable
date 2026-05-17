# AWS S3 + CloudFront static hosting

This app can be built as a static single page application for S3 and CloudFront.
Use the S3 build for hosting on S3; the default `npm run build` still creates the
TanStack Start SSR build.

## Build

```bash
npm ci
npm run build:s3
```

Upload the contents of `dist-static/` to your S3 bucket.

## Deploy with npm

The deploy script builds the React static bundle, uploads hashed assets with long
cache headers, uploads `index.html` with no-cache headers, and optionally
invalidates CloudFront.

```bash
AWS_S3_BUCKET=your-shopspot-bucket \
AWS_CLOUDFRONT_DISTRIBUTION_ID=E1234567890 \
npm run deploy:s3
```

`AWS_CLOUDFRONT_DISTRIBUTION_ID` is optional. Omit it if you only want to sync
to S3.

## Manual deploy commands

Replace the bucket and distribution IDs before running.

```bash
aws s3 sync dist-static/ s3://your-shopspot-bucket \
  --delete \
  --exclude "index.html" \
  --cache-control "public,max-age=31536000,immutable"

aws s3 cp dist-static/index.html s3://your-shopspot-bucket/index.html \
  --cache-control "no-cache,no-store,must-revalidate" \
  --content-type "text/html"

aws cloudfront create-invalidation \
  --distribution-id E1234567890 \
  --paths "/*"
```

## CloudFront settings

- Set the default root object to `index.html`.
- Configure custom error responses for `403` and `404`:
  - Response page path: `/index.html`
  - HTTP response code: `200`
- Prefer Origin Access Control for private S3 bucket access.

The `403`/`404` fallback is required so client-side routes like `/browse` and `/admin` load correctly when refreshed directly.
