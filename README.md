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
and admin password. The API uses `DATABASE_URL`. The Prisma CLI prefers
`DIRECT_URL` when set. Check that both point to your local database.

```sh
docker compose -f docker-compose-test.yml up -d --wait db
pnpm prisma-generate
pnpm prisma-migrate
pnpm dev:all
```

Open <http://localhost:3000>. The UI uses `VITE_API_URL=/api` and proxies API
requests to port 8000. API documentation is available at
<http://localhost:8000/docs/> in development.

## Prisma 8 schema changes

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
reference so the next migration starts from the correct schema. Cloud Build uses
`prisma db migrate --no-advance-ref` to leave the checked-in reference unchanged.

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
