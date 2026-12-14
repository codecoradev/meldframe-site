#!/usr/bin/env bash
# Verify a site-v* tag matches the newest version heading in CHANGELOG.md.
set -euo pipefail

tag="${1:?usage: check-tag-version.sh site-vX.Y.Z}"
version="${tag#site-v}"

if [[ ! "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "::error::tag '$tag' is not site-vMAJOR.MINOR.PATCH"
  exit 1
fi

latest=$(grep -oE '^## \[[0-9]+\.[0-9]+\.[0-9]+\]' CHANGELOG.md | head -1 | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')
if [[ -z "$latest" ]]; then
  echo "::error::no version heading found in CHANGELOG.md"
  exit 1
fi

if [[ "$version" != "$latest" ]]; then
  echo "::error::tag site-v$version does not match the newest CHANGELOG version $latest"
  exit 1
fi

echo "tag site-v$version matches CHANGELOG $latest"
