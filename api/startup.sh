#!/bin/sh
set -e

echo "Creating database tables..."
python -c "
from app.database import engine, Base
import app.models  # noqa: F401
Base.metadata.create_all(bind=engine)
print('Tables created.')
"

echo "Syncing real Liga MX data..."
python sync.py && echo "Sync complete." || echo "Sync finished with warnings (sources may be rate-limited)."

echo "Starting FastAPI server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --log-level info
