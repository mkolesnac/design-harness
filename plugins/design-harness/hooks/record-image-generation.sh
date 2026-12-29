#!/usr/bin/env bash
# Image-generation spend recorder. Runs on every Bash PostToolUse and PostToolUseFailure,
# and on Stop and SessionEnd, so the common path must cost close to nothing: slurp stdin, and only pay a
# node startup when the payload mentions generate-image or a background generation is
# still queued (<main tree>/.design-harness/image-gen-pending.json).
#
# What the node worker (record-image-generation.mjs, beside this script) does: for every
# image `design-harness generate-image` reported, in the call's output or in a
# queued background task's output file, appends one line to the OpenAI spend ledger
# (<main tree>/.design-harness/openai-usage.jsonl), which `design-harness openai-usage`
# reads. generate-image keeps no record of its own, so this is the only one.
#
# A no-op in a cloud session (CLAUDE_CODE_REMOTE=true); the worker also does nothing in a
# project without design-harness.json at its root, unless the session is on a saved run. Always exits 0.
if [ "${CLAUDE_CODE_REMOTE:-}" = "true" ]; then exit 0; fi

set -uo pipefail

input=""
IFS= read -r -d '' input || true
case "$input" in
  *generate-image*) ;;
  *)
    common=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null ||
      git -C "${CLAUDE_PROJECT_DIR:-.}" rev-parse --path-format=absolute --git-common-dir 2>/dev/null) || exit 0
    [ -s "${common%/*}/.design-harness/image-gen-pending.json" ] || exit 0
    ;;
esac

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
printf '%s' "$input" | node "$script_dir/record-image-generation.mjs" || true
exit 0
