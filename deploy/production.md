# STUDIO POLE — production runbook

Ubuntu 24.04 / FirstVDS, 2 vCPU / 4 GB RAM / 60 GB NVMe. This is a proposed configuration, not a deployed or integration-tested release.

## 0. Preconditions

- Use a clean checkout in `/srv/studio-pole` owned by `poleadmin`; do not copy `.env.local` to the server.
- DNS A records `@`, `www`, `s3` → VPS IPv4. Preserve mail DNS. Remove incorrect AAAA records if IPv6 is not configured. Caddy is the only published HTTP entrypoint. UFW should allow 22/tcp, 80/tcp, 443/tcp.
- Install Docker Engine, Buildx and Compose plugin from Docker's official Ubuntu instructions: https://docs.docker.com/engine/install/ubuntu/ . Keep using sudo (docker group is root-equivalent). `sudo docker version; sudo docker compose version`.
- Repo must contain **bun.lock** and actual binary/public assets, e.g. `public/brand/logo-icon.png` and local font files. Repomix excluded these; they must exist in Git. Do not generate a new lockfile on PROD. If necessary, generate and commit it on dev before deploying.
- Set up a separate read-only Git deploy key on VPS for private repository; do not copy your SSH login private key. Use verified Git host fingerprints. Clone after adding the public deploy key in the Git provider:

```bash
sudo install -d -o "$USER" -g "$(id -gn)" -m 750 /srv/studio-pole
cd /srv/studio-pole
git clone YOUR_REPOSITORY_SSH_URL .
```

## 1. Environment

```bash
cd /srv/studio-pole
umask 077
cp -n .env.production.example .env.production
chmod 600 .env.production
nano .env.production
```

Generate **independent** secrets locally on VPS: `openssl rand -hex 32` for each of POSTGRES_ADMIN_PASSWORD, POSTGRES_PASSWORD, S3_ROOT_PASSWORD, S3_SECRET_KEY, AUTH_SECRET. Avoid using the same value. Fill ADMIN_EMAIL, SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, LEAD_NOTIFICATION_EMAIL and ACME_EMAIL. Actual SMTP host/port/credentials depend on the mail provider; 465/true or 587/false with required STARTTLS. Use single quotes in Compose dotenv for SMTP passwords containing `$` or `#`; do not source the file in shell. `DATABASE_URL` is composed from the earlier entries by Compose. If using a non-hex DB password, URL-encode it for DATABASE_URL. Do not change DB/S3 passwords in this file alone once volumes have been initialized. Rotate credentials separately on their servers. AUTH_SECRET remains stable across builds. The prod env file is ignored by Git and Docker build; only public URLs are real build args. Do not publish the output of `docker compose config`, `docker inspect` or secrets. Use `config --quiet`.

```bash
git check-ignore .env.production
bash deploy/prod.sh config --quiet
test -f bun.lock && test -f public/brand/logo-icon.png
```

## 2. First build and data initialization

Build before starting other services to reduce memory contention. This image uses Node for Next.js and Bun for package management/maintenance, and retains dependencies for Prisma CLI. No production DB credentials are passed into build. Deferred DB queries still use `use cache` at request time, not during build. Initial runtime Node V8 heap cap is 1024 MB, build 2560 MB; these are starting values, not total process RSS limits.

```bash
bash deploy/prod.sh build app
bash deploy/prod.sh up -d --wait postgres minio
bash deploy/prod.sh run --rm --no-deps minio-init
```

The `minio-init` service is in an ops profile and runs when explicitly targeted. It creates both buckets, sets public object-only GET policy, private bucket denial, expiry of `tmp/`, and restricted application user. No S3 ports or console ports published. Inspect failed init logs if any; do not start app before success. If first DB initialization fails, inspect logs; do not delete a populated volume.

### Fresh database (no existing data to transfer)

```bash
bash deploy/prod.sh run --rm --no-deps app bunx --bun prisma migrate deploy
```

The existing migrations seed prices as unpublished; publish them in dashboard. No project/media content is created by migrations.

### Alternatively: transfer existing test database and media

Use a logical `pg_dump -Fc` and copies of both S3 buckets from a **consistent** point in time. Stop writes in the source while making the paired backup. Review test data, users and leads before transferring; do not copy test credentials or personal data unintentionally. The following example restores a complete PostgreSQL dump including `_prisma_migrations`, not just table rows. The target database must be empty (do not run initial migrations first). Copy `database.dump` privately to `/srv/studio-pole/import/` and use the non-superuser DB owner:

```bash
bash deploy/prod.sh exec -T postgres sh -ec 'PGPASSWORD="$APP_DB_PASSWORD" pg_restore --exit-on-error --no-owner --no-acl -h 127.0.0.1 -U "$APP_DB_USER" -d "$POSTGRES_DB"' < import/database.dump
bash deploy/prod.sh run --rm --no-deps app bunx --bun prisma migrate deploy
```

If existing migrations differ or restore fails, stop and investigate; do not use `db push`, `migrate reset`, or edit applied migrations. `--no-owner --no-acl` ensures newly restored app objects belong to the target role (extensions requiring elevated rights may need separate handling).

Copy object trees (preserve keys) into `import/s3-public/` and `import/s3-private/`. Example for an existing backup created with rclone:

```bash
bash deploy/prod.sh run --rm --no-deps -v "$PWD/import:/import:ro" --entrypoint /bin/sh minio-init -ec '
  mc alias set local http://minio:9000 "$S3_ROOT_USER" "$S3_ROOT_PASSWORD"
  mc mirror /import/s3-public "local/$S3_PUBLIC_BUCKET"
  mc mirror /import/s3-private "local/$S3_PRIVATE_BUCKET"
'
```

This copies objects without reproducing all original object metadata; verify `Content-Type`, Cache-Control, PDF downloads and thumbnails. For metadata-preserving transfer use a tested S3-to-S3 migration tool and preserve object metadata. For a fresh DB, at least import static `site/` and required public `products/` assets; use dashboard for new projects. Exclude stale `tmp/` files unless deliberately restoring in-flight uploads. Backups and imports must not be in Git or the Docker image. Set private file permissions and remove temporary on-server copies after verification.

## 3. First administrator (fresh DB only)

The old auth-bootstrap script only exports a Better Auth instance. The new create-admin script uses that instance to hash credentials, and refuses to create another admin if one already exists. Fill ADMIN_EMAIL first. From Bash:

```bash
sudo -v
read -rsp 'Admin password (12–128 chars): ' admin_password; echo
printf '%s' "$admin_password" | bash deploy/prod.sh run --rm -T --no-deps app bun scripts/create-admin.ts
unset admin_password
```

Do not run if you restored an existing admin; verify their credentials and enable email 2FA in dashboard. Keep AUTH_SECRET stable; if restoring from dev, plan session invalidation and re-enrollment of 2FA if needed. No password in Git or persistent environment.

## 4. Start and verify

```bash
bash deploy/prod.sh run --rm --no-deps caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
bash deploy/prod.sh up -d --no-build --wait app
bash deploy/prod.sh up -d caddy
bash deploy/prod.sh ps
bash deploy/prod.sh logs --tail=100 app caddy
```

Caddy automatically obtains and renews certificates; data and config volumes persist. Test from outside VPS:

```bash
curl -I https://studiopole.ru
curl -I https://www.studiopole.ru
curl -I https://s3.studiopole.ru/pole-public/site/home/hero/day.jpg
curl -I https://s3.studiopole.ru/pole-private/test
curl -I https://s3.studiopole.ru/pole-public/
curl -I https://studiopole.ru/api/health
```

Expected: main site 200, www redirect, existing public object 200 with correct MIME, private/list/health routes 404. Upload through dashboard; verify public image and direct PDF, then Next Image optimizer (below). Test `/contacts`, delivery to both recipients, admin login, 2FA, editing and publishing projects/prices, invalidation of cache, sitemap, and 404/500 screens. Check actual DB role:

```bash
bash deploy/prod.sh exec -T postgres sh -ec 'PGPASSWORD="$APP_DB_PASSWORD" psql -h 127.0.0.1 -U "$APP_DB_USER" -d "$POSTGRES_DB" -c "SELECT current_user, rolsuper FROM pg_roles WHERE rolname=current_user;"'
bash deploy/prod.sh exec -T app node -e "fetch('https://s3.studiopole.ru/pole-public/site/home/hero/day.jpg').then(r=>console.log(r.status,r.headers.get('content-type'))).catch(e=>{console.error(e);process.exit(1)})"
curl -sS -o /dev/null -w '%{http_code}
' 'https://studiopole.ru/_next/image?url=https%3A%2F%2Fs3.studiopole.ru%2Fpole-public%2Fsite%2Fhome%2Fhero%2Fday.jpg&w=640&q=75'
sudo ss -lntup
sudo docker ps --format 'table {{.Names}}	{{.Ports}}'
sudo docker stats --no-stream
```

The external S3 hostname must resolve to the VPS public address **inside the app** and the VPS must support hairpin access. Do not set Docker aliases for this public hostname to a private IP or enable `dangerouslyAllowLocalIP` indiscriminately (Next protects the optimizer from SSRF). If the fetch/image optimization fails, diagnose routing or arrange an explicit safe origin design. This is a launch gate. The internal healthcheck verifies the DB, not S3; Docker does not automatically restart an unhealthy container solely because of the healthcheck. The `up --wait` options require a current Compose plugin. Verify from outside that 3000/5432/9000/9001 are closed; UFW alone is not protection for published Docker ports.

### Maintenance jobs

```bash
bash deploy/prod.sh exec -T app bun scripts/retry-contact-mail.ts
bash deploy/prod.sh exec -T app bun scripts/cleanup-media.ts
sudo systemctl enable --now cron
sudo install -o root -g root -m 644 deploy/cron/studio-pole /etc/cron.d/studio-pole
sudo journalctl -t studio-pole-mail -t studio-pole-media --since today
```

Mail every 5 minutes, media hourly. Cron is a single host job scheduler with shared flock; a busy run skips the next competing execution. Root-owned cron config invokes docker exec on a stable container name, with the default non-root container user. No cron secrets.

## 5. Subsequent releases (manual deploy)

Only one deployment at a time. Back up PostgreSQL and S3 outside VPS before schema changes. An example DB dump (local staging only; transfer off-server securely):

```bash
umask 077
mkdir -p backups
bash deploy/prod.sh exec -T postgres sh -ec 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "backups/db-$(date -u +%Y%m%dT%H%M%SZ).dump"
```

Back up both S3 buckets to an independent provider or workstation, preserving keys/metadata. Pause writes for a consistent DB + media snapshot; test restore. Local backups do not protect from VPS loss. No automatic external backup is configured by this patch; arrange before launch.

```bash
git status --short
git pull --ff-only
bash deploy/prod.sh config --quiet
sudo docker tag studio-pole-app:local studio-pole-app:rollback
bash deploy/prod.sh build app
# For low memory, schedule a maintenance window and stop app before build.
# For breaking schema changes stop app before migration.
bash deploy/prod.sh stop app
bash deploy/prod.sh run --rm --no-deps app bunx --bun prisma migrate deploy
bash deploy/prod.sh up -d --no-build --wait app
bash deploy/prod.sh logs --tail=80 app
```

If proxy config changed, validate first, then `bash deploy/prod.sh exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile`. A simple `restart` does not use a newly built image; `up` recreates changed services. Only update Postgres/Silo/Caddy images in separate planned operations, with backups; pull by pinned or approved tags. No zero-downtime guarantee on one VPS.

For **application-only** rollback with compatible schema:

```bash
sudo docker tag studio-pole-app:rollback studio-pole-app:local
bash deploy/prod.sh up -d --no-build --force-recreate --wait app
```

Rollback of Docker image does not undo a DB migration; restore/forward-fix according to schema compatibility. Keep backup and previous image. Do not use `docker compose down -v`, `docker system prune --volumes`, or delete volumes. Monitor disk (`docker system df`, `df -h`), RAM, CPU steal, and swap. Clean old build caches selectively only after successful release. Do not rotate secrets casually. Keep repository branch and image version consistent after rollback.

## 6. Deliberate limitations

- Standard Caddy does not include Nginx's original IP-based rate limiter. The patch sets a trusted `X-Real-IP`, retains Better Auth DB limits and adds a six-valid-submissions/minute per-IP DB limit on the contact action (HMAC hashed); it is not equivalent to edge throttling and doesn't protect from a distributed flood. Add a tested Caddy module or other edge layer if needed. Caddy must be the direct public ingress; a CDN or proxy in front requires revisiting trusted IP handling. Verify source IP and IPv6 behavior. A later cleanup policy for the DB throttle tables may be useful.
- App root is separate from database superuser, Silo root, and host root. Secrets in `.env.production` and container environment remain readable by host root/Docker administrators. A future secrets manager can replace them.
- Public S3 hostname is intentionally GET/HEAD-only and only current safe object paths; no public presigned private URLs today. When implementing downloads, prefer authenticated app streaming or a separate signed-only endpoint after testing signing host/path and authorization. Private bucket remains private.
- Single-node storage is not HA. 4 GB RAM and 60 GB disk are an initial budget. Next image caching, S3 data, logs, images and build cache share storage. Plan independent backups. Do not expose Silo console; manage with local `mc`/`docker exec`.
- Exact Next build and all container commands must be checked on the actual repository and VPS; this patch was statically checked only. Versions for Caddy and Silo selected from published tags; PostgreSQL 17 and Node 24 use maintained rolling major tags, lock to tested digests if desired.
