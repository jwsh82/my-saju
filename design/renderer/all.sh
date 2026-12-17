node gen.mjs hi/png hi/png
i=0; for h in 1000 940 1100 920 1130 560 1000; do ./shot "$PWD/s$i.html" 1600 $h p$i.png || exit 1; i=$((i+1)); done
./shot "$PWD/depth.html" 1600 1400 o_depth.png
node stitch.mjs
