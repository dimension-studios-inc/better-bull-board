# Kubernetes

Manifests live in `k8s/`. App and ingest images for this repo are built and rolled out from `main` by [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml).

## Architecture

- **PostgreSQL** (in-cluster): custom image with pg_uuidv7 (`k8s/03-postgres.yaml`)
- **Redis / Dragonfly** (external): queues and caching — not in these manifests
- **App**: Next.js UI (`deployment/bbb-app`)
- **Ingest**: Redis Streams consumer (`statefulset/bbb-ingest`)

Both app and ingest are horizontally scalable. Job and log events are partitioned with Redis Streams consumer groups; periodic maintenance uses Redis locks.

## Prerequisites

- Kubernetes cluster (`kubectl` configured)
- Ingress controller (nginx-ingress recommended)
- Cert-manager or another TLS termination path (optional)
- External Redis/Dragonfly
- Container registry for images (this repo uses `public.ecr.aws/n5q7l0s4`)

## Deploy

Copy `k8s/.env.example` to `k8s/.env` and fill in secrets, Redis and domains.

```bash
set -a && source k8s/.env && set +a
envsubst < k8s/02-secrets-configmap.yaml.template > k8s/02-secrets-configmap.yaml
kubectl apply -f k8s/
```

`k8s/06-alerts.yaml` needs the Prometheus operator: leave it out if the cluster does not run it.

Point `k8s/04-app.yaml` and `k8s/05-ingest.yaml` at your registry if you are not using the public ECR images. Postgres is pinned to the digest of its image; rebuild that image only when `.docker/db` changes — see [Docker images](docker-build.md).

`deploy.yml` does not apply the manifests. For each image it reads the commit the running image was built from (its tag) and compares it with the commit being deployed, so an image whose previous build or rollout failed is built again: when neither the package, its workspace dependencies (`turbo ls --affected`) nor the root files it is built from changed, it skips the image and keeps the running one ([`.github/scripts/image-changed.sh`](../.github/scripts/image-changed.sh)). Otherwise it builds the image, points the workload at the tag of the deployed commit (`kubectl set image`) and waits for that rollout, without waiting for the other image. A manual **Run workflow**, or a running image without a commit tag (`:latest` after applying the manifests), builds.

Apply the manifests again whenever `k8s/` changes (probes, resources…); they reference `:latest`, the last image built from `main`, until the next deploy pins a commit again.

To roll back, `kubectl rollout undo deployment/bbb-app -n better-bull-board` (and `statefulset/bbb-ingest`) returns to the previous image.

## Database migrations

Migrations are SQL files in `packages/db/drizzle`, listed in `packages/db/drizzle/meta/_journal.json`. Since `0012` they are written by hand (there are no drizzle snapshots after `0011`, so `db:generate` would produce a wrong diff): add the SQL file and its journal entry, and keep `packages/db/src/schemas` in sync.

The ingest applies them when it starts with `ENV=production` (drizzle-orm's migrator, under a Postgres advisory lock), so they reach production on the next deploy from `main`. Ingestion is paused meanwhile: events wait in the Redis Streams and are caught up afterwards. The ingest `startupProbe` allows up to 30 minutes before Kubernetes restarts the pod.

The migrator runs all pending migrations in one transaction, so an index cannot be built `CONCURRENTLY` there and blocks writes to its table while it builds. For an index on a large table such as `job_runs`, create it by hand with `CREATE INDEX CONCURRENTLY IF NOT EXISTS` before the deploy, and use `IF NOT EXISTS` in the migration.

Locally, run them with `bun run --cwd packages/db db:migrate`.

## Upgrade Postgres to a new major

A new major does not start on the data of the previous one, and changing the image alone starts an empty database. `k8s/03-postgres.yaml` keeps one directory (`subPath`) per major on the same volume, so the previous data stays there to go back to.

1. Check that the volume has room for a second copy of the database.
2. Start a temporary pod with the new image on the node of `bbb-postgres-0`, with the volume mounted on the new `subPath`.
3. Scale `bbb-app` and `bbb-ingest` to 0. Events wait in the Redis Streams meanwhile.
4. In the temporary pod, `pg_dump` from `bbb-postgres-service`, `pg_restore`, then `vacuumdb --analyze-only`. Compare the row counts of both databases.
5. Delete the temporary pod, apply `k8s/03-postgres.yaml`, and scale the app and the ingest back up.
6. Delete the previous directory after a few days.

With Docker Compose, dump the old database first, then start the new image on a new volume and restore into it.

## Verify

```bash
kubectl get pods,svc,ingress -n better-bull-board
kubectl logs -f deployment/bbb-app -n better-bull-board
kubectl logs -f statefulset/bbb-ingest -n better-bull-board
```

> This project is in early development and intended for internal use. Isolate the cluster, keep auth enabled, and do not expose it to untrusted traffic without extra controls.
