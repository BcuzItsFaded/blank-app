#!/bin/bash
cd "$(dirname "$0")"
c=(0 720 1440 2160 2880)
for i in 0 1 2 3; do node render4.js p$i.mp4 ${c[$i]} ${c[$((i+1))]} > r$i.log 2>&1 & done; wait
tail -qn1 r?.log
