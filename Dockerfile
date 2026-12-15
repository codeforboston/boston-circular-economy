# Boston Circular Economy prototype. Issue #150.
# One image for a developer desktop and for staging.
# The image holds the built client, the Node server, and a read-only
# seed copy of the listing data. No API key. No outside database.
# Boundary: the build needs the internet. Running needs it only for
# the map background (OpenFreeMap tiles).

# ---- Stage 1: install and build ----
FROM node:24-bookworm@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624 AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN --mount=type=cache,target=/root/.npm npm ci --include=dev
COPY client/ client/
COPY server/ server/
RUN cd client && ../node_modules/.bin/vite build \
 && cd ../server && ../node_modules/.bin/esbuild src/index.ts \
      --bundle --platform=node --format=esm \
      --outfile=dist/index.js --packages=external
RUN npm prune --omit=dev

# ---- Stage 2: the prototype ----
FROM node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8 AS prototype
WORKDIR /app
ENV NODE_ENV=production \
    PORT=8080 \
    SQLITE_PATH=/app/data/dev.db
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/client/dist ./client/dist
COPY --from=build /app/server/dist ./server/dist
COPY package.json ./
# Read-only seed. First start copies it to the data volume.
# Rebuilds never touch the volume. See docker-entrypoint.sh.
COPY dev.db ./seed/dev.db
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 755 /usr/local/bin/docker-entrypoint.sh \
 && chmod 444 /app/seed/dev.db \
 && sha256sum /app/seed/dev.db | cut -d' ' -f1 > /app/seed/dev.db.sha256 \
 && mkdir -p /app/data \
 && chown -R node:node /app/data
USER node
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=6 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8080)+'/ping').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server/dist/index.js"]
