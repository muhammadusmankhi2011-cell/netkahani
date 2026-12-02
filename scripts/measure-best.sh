#!/bin/sh
# Best of N scroll runs (fewest slow frames). The machine is shared with other
# programs, so one run can be unlucky; the best of a few is the fairest read
# of what the page itself costs.
#   scripts/measure-best.sh <label> <runs> <measure-scroll args...>
label=$1; runs=$2; shift 2
for i in $(seq 1 "$runs"); do node scripts/measure-scroll.mjs "$@" --label "$label"; done \
  | python3 -c "
import sys,json
rows=[json.loads(l) for l in sys.stdin if l.startswith('{')]
b=min(rows,key=lambda d:(d['slowFramesOver25ms']/max(1,d['frames']),d['p95Ms']))
print(b['label'],'size',b['size'],'cpu',b['cpuThrottle'],'median',b['medianMs'],'p95',b['p95Ms'],'max',b['maxMs'],'slow>25ms',b['slowFramesOver25ms'],'of',b['frames'],'bad>50ms',b['badFramesOver50ms'],'longtasks',b['longTasks'])"
