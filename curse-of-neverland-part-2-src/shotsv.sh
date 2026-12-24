#!/bin/bash
cd "$(dirname "$0")"; rm -f hs3/*; a=("$@"); i=0
for P in a b c d; do P=$P timeout 80 node h3v.js "${a[@]:$i:${Q:-4}}" & i=$((i+${Q:-4})); done; wait
montage hs3/*.png -tile 8x -geometry 270x480+3+3 -quality 88 hs3/sheet.jpg
