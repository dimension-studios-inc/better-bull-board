#* ---- Base stage ----
FROM node:24.23.0-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

ARG TURBO_TEAM
ARG TURBO_TOKEN
ARG TURBO_API

ENV TURBO_TEAM=$TURBO_TEAM
ENV TURBO_TOKEN=$TURBO_TOKEN
ENV TURBO_API=$TURBO_API
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV API_HOSTNAME=0.0.0.0
ENV PORT=8080

# Pin matches package.json packageManager. Node runs the build tools, bun compiles the executable.
COPY --from=oven/bun:1.5.0-alpine /usr/local/bin/bun /usr/local/bin/
RUN ln -s /usr/local/bin/bun /usr/local/bin/bunx

#* ---- Prepare stage ----
FROM base AS prepare
COPY . .
# Same turbo as package.json: bunx without a version fetches the latest.
RUN --mount=type=cache,target=/root/.cache/turbo \
  TURBO_VERSION=$(bun -p 'require("./package.json").devDependencies.turbo') \
  && bunx turbo@$TURBO_VERSION prune @better-bull-board/ingest --docker

#* ---- Installer stage (dev deps for build) ----
# `--ignore-scripts` skips the root `lefthook install` prepare hook (git/lefthook
# are not available in this image, and lefthook is a devDependency).
FROM base AS installer
COPY --from=prepare /app/out/json/ .
# No store cache mount: it restored nothing on ephemeral builders, and a mount is
# a separate filesystem, so bun copies instead of hardlinking out of its cache.
RUN bun ci --ignore-scripts
COPY --from=prepare /app/out/full/ .

#* ---- Builder stage ----
# Continues from the installer instead of copying its /app into a new stage (12 s for the app's node_modules)
FROM installer AS builder
ENV NODE_OPTIONS="--max-old-space-size=6144"
RUN --mount=type=cache,target=/root/.cache/turbo \
  bun run build:ingest

# One native executable: it starts faster and takes less memory than bun on dist.
RUN bun build --compile --aot --minify apps/ingest/dist/index.mjs --outfile /app/service

#* ---- Runtime stage ----
FROM alpine:3.24 AS runner
RUN apk add --no-cache libstdc++ libgcc ca-certificates \
  && addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 --home /home/nodeapp nodeapp
WORKDIR /app
ENV NODE_ENV=production \
  HOME=/home/nodeapp

COPY --from=builder /app/service /app/service
# Applied at startup (src/migration.ts)
COPY packages/db/drizzle packages/db/drizzle

USER nodeapp
CMD ["/app/service"]
