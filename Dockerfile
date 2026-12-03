# syntax=docker/dockerfile:1

# Exact versions resolved from the `devEngines` ranges in package.json.
ARG NODE_VERSION
ARG PNPM_VERSION

# Use musl to avoid sharp memory leaks with the glibc allocator.
# @see https://sharp.pixelplumbing.com/install#linux-memory-allocator
FROM node:${NODE_VERSION:?required}-alpine AS build

ARG PNPM_VERSION

ENV PNPM_HOME=/home/node/.local/share/pnpm
ENV PATH="$PNPM_HOME/bin:$PATH"
RUN npm install --global "pnpm@${PNPM_VERSION:?required}"

RUN mkdir /app && chown -R node:node /app
WORKDIR /app

USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./

ENV CI=true
# Node is supplied by the base image; runtime downloads are only needed locally.
ENV PNPM_CONFIG_RUNTIME=false
RUN pnpm fetch
RUN pnpm install --frozen-lockfile --offline --ignore-scripts

COPY --chown=node:node ./ ./
RUN pnpm rebuild --pending

ARG NEXT_PUBLIC_APP_BASE_URL
ARG NEXT_PUBLIC_BOTS
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ARG NEXT_PUBLIC_MATOMO_BASE_URL
ARG NEXT_PUBLIC_MATOMO_ID
ARG NEXT_PUBLIC_REDMINE_ID
ARG NEXT_PUBLIC_TYPESENSE_API_KEY
ARG NEXT_PUBLIC_TYPESENSE_COLLECTION_NAME
ARG NEXT_PUBLIC_TYPESENSE_HOST
ARG NEXT_PUBLIC_TYPESENSE_PORT
ARG NEXT_PUBLIC_TYPESENSE_PROTOCOL

# Only validate public environment variables at build time; the rest are supplied at runtime.
ENV ENV_VALIDATION=public
ENV BUILD_MODE=standalone
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm run build

# serve
FROM node:${NODE_VERSION}-alpine AS serve

RUN mkdir /app && chown -R node:node /app
WORKDIR /app

USER node

COPY --from=build --chown=node:node /app/next.config.js ./
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static

# Ensure folder is owned by node:node when mounted as volume.
RUN mkdir -p /app/.next/cache/images

ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "server.js"]
