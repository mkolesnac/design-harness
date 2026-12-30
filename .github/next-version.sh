#!/bin/sh
# Prints the version tag the commit at HEAD gets, or nothing when it already has one.
# Run by .github/workflows/tag-version.yml on every push to main; run it by hand to see
# what the next push will be tagged. The middle number moves on every push; the others stay.
set -eu

pattern='[0-9]*.[0-9]*.[0-9]*'

if git tag --points-at HEAD --list "$pattern" | grep -q .; then
  exit 0
fi

last=$(git tag --list "$pattern" --sort=-v:refname | head -n 1)
if [ -z "$last" ]; then
  echo 1.0.0
  exit 0
fi

rest=${last#*.}
echo "${last%%.*}.$((${rest%%.*} + 1)).0"
