FROM node:26.15.1-slim@sha256:93330489917cc57bb5e8a42bed374e39b892d93bb7b8389b61e2a139f434016c AS base
RUN apt-get update && apt-get install -y openssl
RUN npm install -g pnpm@12.30.1

FROM base AS prod-deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
RUN pnpm --filter sibarifly-dashboard-api install --prod --frozen-lockfile

FROM base AS build
COPY . /app
WORKDIR /app
RUN pnpm install --frozen-lockfile
RUN pnpm run prisma-generate
ARG VITE_API_URL=/api
RUN pnpm run build:web

FROM base
WORKDIR /app/apps/api
# Keep the workspace virtual store and the API links at their original paths.
COPY --from=prod-deps /app/node_modules /app/node_modules
COPY --from=prod-deps /app/apps/api/package.json ./package.json
COPY --from=prod-deps /app/apps/api/node_modules ./node_modules
COPY apps/api/src ./src
COPY --from=build /app/apps/api/generated ./generated
COPY --from=build /app/apps/web/dist ./static/

EXPOSE 8000
CMD [ "node", "src/index.ts"]
