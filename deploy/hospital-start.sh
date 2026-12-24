#!/usr/bin/env bash
set -euo pipefail
cd /home/rishit/Hospital-Template
set -a
. ./.env
set +a
export NODE_ENV=production
export HOST=127.0.0.1
export PORT=3020
exec node .output/server/index.mjs
