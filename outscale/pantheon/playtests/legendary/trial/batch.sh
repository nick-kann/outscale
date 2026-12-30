#!/bin/bash
set -eu
pids=()
for i in 0 1 2 3; do
 node run.cjs "$1" "$i" 4 "$2" "${3:-fast}" "${4:-}" > "raw/$1.$i.json" &
 pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done
