#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../apps/api"
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from example"
fi
if [ ! -d node_modules ]; then
  npm install
fi
npx prisma generate || true
npm run dev
