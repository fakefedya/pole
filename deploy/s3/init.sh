#!/bin/sh
set -eu
# Run explicitly once before app startup; rerun after controlled policy changes.
[ "$S3_PUBLIC_BUCKET" = pole-public ] && [ "$S3_PRIVATE_BUCKET" = pole-private ]
[ "$S3_ACCESS_KEY" != "$S3_ROOT_USER" ]
mc alias set local http://minio:9000 "$S3_ROOT_USER" "$S3_ROOT_PASSWORD"
mc mb --ignore-existing "local/$S3_PUBLIC_BUCKET"
mc mb --ignore-existing "local/$S3_PRIVATE_BUCKET"
cat > /tmp/public-read.json <<'JSON'
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":"*","Action":"s3:GetObject","Resource":"arn:aws:s3:::pole-public/*"}]}
JSON
mc anonymous set-json /tmp/public-read.json "local/$S3_PUBLIC_BUCKET"
mc anonymous set none "local/$S3_PRIVATE_BUCKET"
# Same TTL as dev; fail closed if listing lifecycle rules fails.
if rules=$(mc ilm rule ls "local/$S3_PRIVATE_BUCKET" 2>&1); then
  if ! printf '%s\n' "$rules" | grep -q 'tmp/'; then
    mc ilm rule add "local/$S3_PRIVATE_BUCKET" --prefix 'tmp/' --expire-days 2
  fi
elif printf '%s\n' "$rules" | grep -qiE 'lifecycle configuration (does not exist|not set|is not set)'; then
  mc ilm rule add "local/$S3_PRIVATE_BUCKET" --prefix 'tmp/' --expire-days 2
else
  printf '%s\n' "$rules" >&2
  exit 1
fi
cat > /tmp/app-policy.json <<'JSON'
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":["s3:GetBucketLocation","s3:ListBucket"],"Resource":["arn:aws:s3:::pole-public","arn:aws:s3:::pole-private"]},{"Effect":"Allow","Action":["s3:GetObject","s3:PutObject","s3:DeleteObject"],"Resource":["arn:aws:s3:::pole-public/*","arn:aws:s3:::pole-private/*"]}]}
JSON
mc admin policy create local pole-app /tmp/app-policy.json
mc admin user add local "$S3_ACCESS_KEY" "$S3_SECRET_KEY"
if ! result=$(mc admin policy attach local pole-app --user "$S3_ACCESS_KEY" 2>&1); then
  if ! printf '%s\n' "$result" | grep -qiE 'no net effect|already attached'; then
    printf '%s\n' "$result" >&2
    exit 1
  fi
fi
mc alias set app http://minio:9000 "$S3_ACCESS_KEY" "$S3_SECRET_KEY"
mc ls "app/$S3_PUBLIC_BUCKET" >/dev/null
mc ls "app/$S3_PRIVATE_BUCKET" >/dev/null
