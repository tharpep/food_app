#!/bin/bash
set -euo pipefail

# Only run in remote (Claude Code on the web) environments
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR"

# Install dependencies (pnpm install is idempotent and benefits from caching)
pnpm install

# Generate Prisma client
npx prisma generate

# Push schema to SQLite dev database
DATABASE_URL="file:./dev.db" npx prisma db push --skip-generate

# Set DATABASE_URL for the session
echo 'export DATABASE_URL="file:./dev.db"' >> "$CLAUDE_ENV_FILE"
echo 'export NEXTAUTH_SECRET="dev-secret-change-in-production"' >> "$CLAUDE_ENV_FILE"
echo 'export NEXTAUTH_URL="http://localhost:3000"' >> "$CLAUDE_ENV_FILE"
