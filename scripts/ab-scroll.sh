#!/bin/sh
# A/B scroll test: runs two variants alternately N times so machine noise hits both equally.
#   scripts/ab-scroll.sh <url> <from> <to> <cpu> <runs> "<css for B>"
url=$1; from=$2; to=$3; cpu=$4; runs=$5; css=$6
for i in $(seq 1 "$runs"); do
  for v in A B; do
    if [ "$v" = B ]; then extra="--css"; else extra=""; css_arg=""; fi
    if [ "$v" = B ]; then out=$(node scripts/measure-scroll.mjs "$url" --from "$from" --to "$to" --cpu "$cpu" --label B --css "$css"); else out=$(node scripts/measure-scroll.mjs "$url" --from "$from" --to "$to" --cpu "$cpu" --label A); fi
    echo "$out" | python3 -c "import sys,json; d=json.loads(sys.stdin.read()); print(d['label'],'median',d['medianMs'],'p95',d['p95Ms'],'slow',d['slowFramesOver25ms'],'of',d['frames'],'bad',d['badFramesOver50ms'])"
  done
done
