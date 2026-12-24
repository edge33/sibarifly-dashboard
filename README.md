# SibariFly-dashboard

A flight log for SibariFly: pilots record aircraft arrivals and departures, and
administrators sign in to view and manage flight records.

- `apps/web`: React and TypeScript frontend, built with Vite.
- `apps/api`: Fastify API with JWT authentication and PostgreSQL via Prisma.

Both apps share a pnpm workspace and ship in one container, with the API serving
the built frontend.

## Local development

Use the Node version in `.nvmrc` and the pnpm version in `package.json`. Run commands
from the repository root.

```sh
pnpm install --frozen-lockfile
cp apps/api/.env.sample apps/api/.env
cp apps/web/.env.sample apps/web/.env
```

Configure the API environment file with your PostgreSQL connection, JWT secrets,
and admin password. To start a local database, use
`docker compose -f docker-compose-test.yml up -d db`.

```sh
pnpm prisma-generate
pnpm prisma-migrate
pnpm dev:all
```

Open <http://localhost:3000>. The UI uses `VITE_API_URL=/api` and proxies API
requests to port 8000. API documentation is available at
<http://localhost:8000/docs/> in development.

## Local PostgreSQL volumes

Both Compose files use the `db19` volume mounted at `/var/lib/postgresql`.
An older `db` volume stays intact but Compose will start with an empty database
on the new volume. If you need existing records, restore a logical backup from
the previous PostgreSQL version into the empty database **before** running
`pnpm prisma-migrate`. Follow the existing database rollout below. Keep the
original volume until you have verified the restored records.

## Prisma 8 rollout

For an **empty database**, run the local development commands above. For an
**existing Prisma 7 database**, complete the following steps once per environment
before its first Prisma 8 deployment. The development build runs on merge to
main, so prepare that database before merging.

1. Back up the database and apply any pending migrations from the previous
   Prisma 7 release using that release's `pnpm prisma-migrate`.
2. From this baseline revision, install dependencies and run `pnpm prisma-generate`.
   Confirm the target database. The CLI prefers `DIRECT_URL` over `DATABASE_URL`
   in the API environment. The running API uses `DATABASE_URL`.
3. Run the following from the workspace root. Stop on schema mismatches.
   The migration should report no operations on the signed database.

```sh
pnpm --dir apps/api exec prisma db sign --no-advance-ref
pnpm prisma-migrate
pnpm --dir apps/api exec prisma db verify
```

## Subsequent schema changes

Start with a disposable local database that has all committed migrations
applied. Confirm that `DIRECT_URL` (or `DATABASE_URL` if unset) points to it.
Edit `apps/api/prisma/schema.prisma`, then generate the contract and plan the
migration from the workspace root. Replace `add_field` with a descriptive name.

```sh
pnpm prisma-generate
pnpm --dir apps/api exec prisma migration plan --name add_field
```

Review the planned operations before applying them locally.

```sh
pnpm prisma-migrate
pnpm --dir apps/api exec prisma db verify
```

Commit the schema, the contract in `apps/api/src/prisma`, and the changes in
`apps/api/migrations` together. Check that `apps/api/migrations/app/refs/db.json`
points to the new contract. Applying the migration locally advances this
reference so the next migration starts from the correct schema. CI leaves it
unchanged. The old `apps/api/prisma/migrations` SQL is historical only.

## Database integration test

Set `TEST_DATABASE_URL` to a migrated disposable PostgreSQL database to include
the event persistence test in `pnpm test:coverage`. The test inserts two rows.
PR checks run it against a fresh PostgreSQL service.

## Commands

```sh
pnpm dev              # API only
pnpm dev:web          # Frontend only
pnpm lint             # Check both apps
pnpm typecheck        # API typecheck
pnpm test:coverage    # API tests (loads apps/api/.env.test)
pnpm build:web        # Frontend typecheck and production build
```

## Container

```sh
docker build -t sibarifly-dashboard .
docker run --rm -p 8000:8000 --env-file apps/api/.env \
  -e ENVIRONMENT=production sibarifly-dashboard
```

Use a database URL reachable from the container. The image builds the frontend
with `VITE_API_URL=/api`; apply database migrations separately with
`pnpm prisma-migrate` before starting it.
