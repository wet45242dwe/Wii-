#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $(basename "$0") <note title>" >&2
  exit 1
fi

title="$*"
slug=$(printf '%s' "$title" | tr '[:upper:]' '[:lower:]' | tr -cs 'a-z0-9' '-')
slug=${slug%-}

date_stamp=$(date +%Y-%m-%d)
output_dir="docs"
output_file="${output_dir}/${date_stamp}-${slug}.md"

mkdir -p "$output_dir"

if [[ -e "$output_file" ]]; then
  echo "Error: ${output_file} already exists." >&2
  exit 1
fi

cat <<NOTE > "$output_file"
# ${title}

## Summary

## Sources

NOTE

echo "Created ${output_file}"
