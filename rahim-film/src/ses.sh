#!/bin/sh
# sesi üret ve -16 LUFS'a getir
O=${RF_OUT:-/tmp/claude-0/s/362245636191/scratchpad/out}
python3 audio.py && ffmpeg -y -loglevel error -i $O/ses_ham.wav -af "loudnorm=I=-17:TP=-1.5:LRA=16,aresample=48000" $O/ses.wav
