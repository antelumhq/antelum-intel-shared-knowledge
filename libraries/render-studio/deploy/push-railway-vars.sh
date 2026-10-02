#!/usr/bin/env bash
# Push RENDER Studio's secrets into the LINKED Railway service.
#
# Run AFTER:  railway login  &&  railway init (or railway link)  &&  railway up
#   (the service must exist first - "railway up" creates it)
# Then:       bash deploy/push-railway-vars.sh
#   ...and one more "railway up" (or redeploy) to apply.
#
# Reads values from env.local and deploy/studio-password.txt (both gitignored, never committed).
set -euo pipefail
cd "$(dirname "$0")/.."

ENVF="env.local"
PWF="deploy/studio-password.txt"

getval(){ # getval KEY FILE  -> prints the value or nothing
  [ -f "$2" ] || return 0
  grep -E "^$1=" "$2" | head -1 | cut -d= -f2- | sed "s/^[\"']//; s/[\"']$//"
}

FAL=$(getval FAL_KEY "$ENVF")
OR=$(getval OPENROUTER_API_KEY "$ENVF")
ORIDEAS=$(getval OPENROUTER_IDEAS_MODEL "$ENVF")
BKEY=$(getval BLOTATO_API_KEY "$ENVF")
BIG=$(getval BLOTATO_IG_ACCOUNT_ID "$ENVF")
SUSER=$(getval STUDIO_USER "$PWF"); [ -z "$SUSER" ] && SUSER="client"
SPASS=$(getval STUDIO_PASSWORD "$PWF")

miss=""
[ -z "$FAL" ]   && miss="$miss FAL_KEY"
[ -z "$OR" ]    && miss="$miss OPENROUTER_API_KEY"
[ -z "$SPASS" ] && miss="$miss STUDIO_PASSWORD"
if [ -n "$miss" ]; then
  echo "Missing required values:$miss"
  echo "  - API keys come from env.local"
  echo "  - STUDIO_USER / STUDIO_PASSWORD come from deploy/studio-password.txt"
  echo "    Create that file with two lines, for example:"
  echo "      STUDIO_USER=client"
  echo "      STUDIO_PASSWORD=a-strong-password"
  exit 1
fi

set_var(){ railway variable set "$1=$2" --skip-deploys >/dev/null && echo "  set $1"; }

echo "Setting variables on the linked Railway service..."
set_var FAL_KEY            "$FAL"
set_var OPENROUTER_API_KEY "$OR"
[ -n "$ORIDEAS" ] && set_var OPENROUTER_IDEAS_MODEL "$ORIDEAS"
[ -n "$BKEY" ]    && set_var BLOTATO_API_KEY        "$BKEY"
[ -n "$BIG" ]     && set_var BLOTATO_IG_ACCOUNT_ID  "$BIG"
set_var STUDIO_USER        "$SUSER"
set_var STUDIO_PASSWORD    "$SPASS"
echo "Done. Now run:  railway up    to redeploy with the variables applied."
