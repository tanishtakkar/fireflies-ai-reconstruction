#!/usr/bin/env sh
set -eu

mkdir -p /data/media

echo "Running Alembic migrations..."
alembic upgrade head

if [ "${SEED_ON_STARTUP:-true}" = "true" ]; then
  echo "Running idempotent seed..."
  python -m app.seed
fi

echo "Starting FastAPI (single worker for SQLite safety)..."
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}" --workers 1
