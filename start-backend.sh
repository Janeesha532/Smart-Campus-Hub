#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT/backend"

if [[ -f ".env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  source ".env.local"
  set +a
fi

# In-memory H2 when MySQL is not installed or credentials are wrong:
#   SMART_CAMPUS_USE_H2=1 ./start-backend.sh
# Or: SPRING_PROFILES_ACTIVE=h2 ./start-backend.sh
if [[ "${SMART_CAMPUS_USE_H2:-0}" == "1" ]]; then
  export SPRING_PROFILES_ACTIVE=h2
fi

# Default profile: port 8080 (matches frontend package.json "proxy")
exec mvn -DskipTests spring-boot:run
