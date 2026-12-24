#!/bin/bash
cd "$(dirname "$0")"; rm -f hs2/*; a=("$@"); i=0
for P in a b c d; do P=$P timeout 80 node h3.js "${a[@]:$i:${Q:-4}}" & i=$((i+${Q:-4})); done; wait
montage hs2/*.png -tile 3x -geometry 640x360+3+3 -quality 88 hs2/sheet.jpg
