#!/bin/sh
# pw-walk — drive playwright-cli: click a button repeatedly until the page text matches.
#
# Usage:
#   design-harness pw-walk <button-label-regex> <stop-text-regex> [max-iterations] [sleep-seconds]
#
# Args:
#   button-label-regex  ERE matched against snapshot lines to pick the button to click,
#                       e.g. "Next"  or  "Continue|Skip"
#   stop-text-regex     ERE matched against document.body.innerText; the loop stops when
#                       it matches, e.g. "Your estimate|Result"
#   max-iterations      optional, default 20
#   sleep-seconds       optional, default 1  (fractions ok, e.g. 0.5)
#
# Environment:
#   PW_SESSION   the playwright-cli session to drive (-s=<name>); default the default session
#   PW           how playwright-cli is invoked (default: playwright-cli on PATH)
#
# Exit: 0 if the stop text is found; 1 if not found or no matching button to click;
# 2 used wrongly.
#
# Why this file exists: it holds the "click-until-found" loop in committed,
# reviewed code so it runs as ONE command — instead of being rebuilt inline with
# $() command substitution on every run, which a permission hook may refuse to
# auto-approve. POSIX sh, so the dispatcher's `sh` runs it anywhere.

set -u

BTN_RE=${1:-}
STOP_RE=${2:-}
MAX=${3:-20}
SLEEP=${4:-1}

if [ -z "$BTN_RE" ] || [ -z "$STOP_RE" ]; then
  echo "usage: design-harness pw-walk <button-label-regex> <stop-text-regex> [max-iterations] [sleep-seconds]" >&2
  exit 2
fi
case $MAX in
  ''|*[!0-9]*) echo "pw-walk: max-iterations must be a whole number, got $MAX" >&2; exit 2 ;;
esac

PW=${PW:-playwright-cli}
if [ -n "${PW_SESSION:-}" ]; then
  PW="$PW -s=$PW_SESSION"
fi

i=1
while [ "$i" -le "$MAX" ]; do
  TEXT=$($PW --raw eval "document.body.innerText" 2>/dev/null)
  if printf '%s\n' "$TEXT" | grep -qE "$STOP_RE"; then
    echo "FOUND at iteration $i:"
    printf '%s\n' "$TEXT" | head -20
    exit 0
  fi

  BTN=$($PW --raw snapshot 2>/dev/null | grep -E "$BTN_RE" | grep "ref=" | head -1 \
        | sed 's/.*\[ref=\(e[0-9]*\)\].*/\1/')
  if [ -z "$BTN" ]; then
    echo "iteration $i: no button matching /$BTN_RE/ on this screen — stopping" >&2
    exit 1
  fi

  echo "--- iteration $i: clicking $BTN ---"
  $PW click "$BTN" >/dev/null 2>&1
  sleep "$SLEEP"
  i=$((i + 1))
done

echo "stop text /$STOP_RE/ not found after $MAX iterations" >&2
exit 1
