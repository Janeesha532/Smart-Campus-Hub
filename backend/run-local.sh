#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [[ -f ".env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  source ".env.local"
  set +a
else
  echo "Missing backend/.env.local"
  exit 1
fi

mvn -Dmaven.test.skip=true spring-boot:run

