# ---- Stage 1: client build ----
FROM node:24-alpine AS client-build
WORKDIR /app
COPY package.json package-lock.json ./
COPY client/package.json client/
RUN --mount=type=cache,target=/root/.npm npm ci
COPY client/ client/
RUN npm run build -w client -- --base=/

# ---- Stage 2: client
FROM nginx:stable-alpine AS client
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=client-build /app/client/dist /usr/share/nginx/html
EXPOSE 80

# ---- Stage 3: api build ----
FROM python:3.14-slim AS api-build
COPY --from=ghcr.io/astral-sh/uv:0.13.10 /uv /bin/
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=0
WORKDIR /app

# Copy all project manifests before uv sync
COPY pyproject.toml uv.lock ./
COPY packages/contracts/pyproject.toml packages/contracts/
COPY packages/data-store/pyproject.toml packages/data-store/
COPY etl/pyproject.toml etl/
COPY server/pyproject.toml server/
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev --package server --no-install-workspace

# Copy backend code
COPY packages/ packages/
COPY server/ server/
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev --package server --no-editable

# ---- Stage 4: api ----
FROM python:3.14-slim AS api
RUN useradd --system --no-create-home --uid 10001 app
WORKDIR /app
COPY --from=api-build /app/.venv .venv
COPY server/src src
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1 ETL_DATA_DIR=/data
USER app
EXPOSE 8000
CMD ["uvicorn", "main:app", "--app-dir", "src", "--host", "0.0.0.0", "--port", "8000"]

