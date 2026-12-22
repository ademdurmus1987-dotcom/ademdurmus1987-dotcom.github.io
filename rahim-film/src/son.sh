#!/bin/sh
# Son render: 1920x1080, sahne sahne; çökerse kaldığı kareden devam eder
O=${RF_OUT:-/tmp/claude-0/s/362245636191/scratchpad/out}; cd "$(dirname "$0")"
for s in ${1:-s1 s2 s3 s4 s5 s6 s7}; do
  for k in 1 2 3 4 5 6 7 8; do
    python3 render.py son 1920 1 $s >> $O/son_$s.log 2>&1 && break
    echo "YENIDEN $s $k" >> $O/son.log; sleep 5
  done
  tail -1 $O/son_$s.log | grep -q BITTI && echo "SAHNE $s TAMAM $(date +%H:%M)" >> $O/son.log || echo "SAHNE $s HATA" >> $O/son.log
done
echo "HEPSI BITTI" >> $O/son.log
