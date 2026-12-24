#!/usr/bin/env bash
set -euo pipefail
exec /usr/local/bin/cloudflared --config /home/rishit/.cloudflared/hospital.yml tunnel run 4e942e9f-65aa-4b5f-8e5d-89390e968d0c
