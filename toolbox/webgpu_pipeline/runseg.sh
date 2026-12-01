#!/bin/bash
cd /tmp/gputest
(pgrep -f "http.server 8765" >/dev/null) || (python3 -m http.server 8765 >/dev/null 2>&1 &)
sleep 1
N=1918; S=240
for ((a=0; a<N; a+=S)); do
  b=$((a+S)); [ $b -gt $N ] && b=$N
  f=segs/seg_$(printf %05d $a).mp4
  tries=0
  while [ ! -f $f ] && [ $tries -lt 3 ]; do node drive16.mjs seg $a $b $f >> seg.log 2>&1; tries=$((tries+1)); done
done
echo ALLDONE >> seg.log
