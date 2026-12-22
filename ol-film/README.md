# ol.
92 saniyelik three.js filmi: her şey bir çember (o) ve bir çizgiden (l) yaratılır.

- Canlı izleme (sessiz, ekran kartı gerekir): `npm i`, klasörü bir yerel sunucuyla aç, `index.html?play&k=1`
- Kareler: `node render.cjs --k 2 --workers 2 --out frames` (playwright gerekir; kaldığı yerden devam eder)
- Müzik: `python3 score.py` → `score.wav` (numpy, scipy)
- Birleştirme: `ffmpeg -framerate 30 -i frames/f%05d.jpg -i score.wav -af volume=-3dB -c:v libx264 -crf 18 -pix_fmt yuv420p ol.mp4`
