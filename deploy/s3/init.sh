#!/bin/sh
set -eu

# Validate configuration
[ "$S3_PUBLIC_BUCKET" = pole-public ]
[ "$S3_PRIVATE_BUCKET" = pole-private ]
[ "$S3_ACCESS_KEY" != "$S3_ROOT_USER" ]

# Connect to S3
mc alias set local http://minio:9000 \
  "$S3_ROOT_USER" "$S3_ROOT_PASSWORD"

# Create buckets
mc mb --ignore-existing "local/$S3_PUBLIC_BUCKET"
mc mb --ignore-existing "local/$S3_PRIVATE_BUCKET"

# Configure public bucket permissions
cat > /tmp/public-read.json <<'JSON'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::pole-public/*"
    }
  ]
}
JSON

mc anonymous set-json \
  /tmp/public-read.json "local/$S3_PUBLIC_BUCKET"

mc anonymous set none "local/$S3_PRIVATE_BUCKET"

# Configure lifecycle without external shell utilities
if rules=$(mc ilm rule ls "local/$S3_PRIVATE_BUCKET" 2>&1); then
  case "$rules" in
    *'tmp/'*)
      printf '%s\n' "Lifecycle rule already exists"
      ;;
    *)
      mc ilm rule add "local/$S3_PRIVATE_BUCKET" \
        --prefix 'tmp/' --expire-days 2
      ;;
  esac
else
  case "$rules" in
    *'lifecycle configuration does not exist'*|\
    *'lifecycle configuration not set'*|\
    *'lifecycle configuration is not set'*)
      mc ilm rule add "local/$S3_PRIVATE_BUCKET" \
        --prefix 'tmp/' --expire-days 2
      ;;
    *)
      printf '%s\n' "$rules" >&2
      exit 1
      ;;
  esac
fi

# Configure application access policy
cat > /tmp/app-policy.json <<'JSON'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetBucketLocation",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::pole-public",
        "arn:aws:s3:::pole-private"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": [
        "arn:aws:s3:::pole-public/*",
        "arn:aws:s3:::pole-private/*"
      ]
    }
  ]
}
JSON

mc admin policy create local pole-app /tmp/app-policy.json

# Create application user
mc admin user add local "$S3_ACCESS_KEY" "$S3_SECRET_KEY"

# Attach application policy
if ! result=$(mc admin policy attach local pole-app \
  --user "$S3_ACCESS_KEY" 2>&1); then

  case "$result" in
    *'no net effect'*|*'already attached'*)
      printf '%s\n' "Application policy already attached"
      ;;
    *)
      printf '%s\n' "$result" >&2
      exit 1
      ;;
  esac
fi

# Verify application credentials
mc alias set app http://minio:9000 \
  "$S3_ACCESS_KEY" "$S3_SECRET_KEY"

mc ls "app/$S3_PUBLIC_BUCKET" >/dev/null
mc ls "app/$S3_PRIVATE_BUCKET" >/dev/null

printf '%s\n' "S3 initialization completed successfully"