#!/usr/bin/env bash
# CI's checks with quiet output: "ok <step>" or the failure's last 40 lines. --build adds `next build`.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
export SKIP_ENV_VALIDATION=1 NEXT_TELEMETRY_DISABLED=1 BETTER_AUTH_SECRET=ci-build-placeholder-not-a-secret
names=(biome tsc test); cmds=("bunx biome ci ./src" "bun run tsc" "bun run test")
[[ ${1:-} == --build ]] && { names+=(build); cmds+=("bun run build"); }
fail=0
for i in "${!names[@]}"; do
  if out=$(${cmds[$i]} 2>&1); then echo "ok ${names[$i]}"; else echo "FAIL ${names[$i]}:"; tail -40 <<<"$out"; fail=1; fi
done
exit $fail
