"""
PandaLingo — yeşil arka planlı panda videolarını oyuna hazırlar.

Her klip için:
  - yeşil arka plan silinir (eşik, videonun kendi yeşiline göre ayarlanır) ve yeşil yansıma temizlenir,
  - panda tüm kliplerde aynı boy ve konuma oturtulur (ayakta duruşta 520 px, ayaklar altta),
  - çıktı 512x1280 H.264: üst yarı renk, alt yarı saydamlık (oyun WebGL ile birleştirir),
  - kliplerin kare sayısı ve oynatma bilgileri vid/meta.json dosyasına yazılır,
  - yedek resimler (video yüklenemezse) aynı pandadan img/ altına PNG olarak çıkarılır.

Kullanım:  python3 tools/make-video.py   (kaynak listesi aşağıda)
Gerekenler: ffmpeg, numpy, Pillow
"""
import json, os, subprocess
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.environ.get('VID_SRC', os.path.join(ROOT, 'sources'))
OUT_W, OUT_H, STAND_H, FOOT = 512, 640, 520, 628

# ad: (kaynak dosya, başlangıç sn, bitiş sn, döngü mü)
CLIPS = {
    'idle':      ('827a7923-1000275530.mp4', 4.333, 9.0, True),
    'talk':      ('a5947c1c-1000275540.mp4', 0, None, True),
    'happy':     ('c7af5a2a-1000275544.mp4', 0, 2.5, True),
    'thinking':  ('3044581f-1000275546.mp4', 0, None, True),
    'celebrate': ('c9f0976e-1000275547.mp4', 0, None, True),
    'hello':     ('d3bdbff8-1000275548.mp4', 0, None, True),
}
# yedek resimler: (klip, saniye)
STILLS = {'idle': ('idle', 0), 'happy': ('happy', 0.55), 'thinking': ('thinking', 2.0), 'encourage': ('hello', 1.0)}


def read_frames(path, ss, to):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss)]
    if to: cmd += ['-to', str(to)]
    cmd += ['-i', path, '-an', '-vf', 'fps=24,scale=1280:720', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 720, 1280, 3)


def key(f, lim):
    im = f.astype(np.float32); R, G, B = im[..., 0], im[..., 1], im[..., 2]
    d = G - np.maximum(R, B)
    lo, hi = lim
    a = 1 - np.clip((d - lo) / (hi - lo), 0, 1)
    G2 = np.minimum(G, np.maximum(R, B) + 6)            # yeşil yansımayı bastır
    return np.dstack([R, G2, B, a * 255]).clip(0, 255).astype(np.uint8)


def limits(f):
    im = f.astype(np.float32); d = im[..., 1] - np.maximum(im[..., 0], im[..., 2])
    bgd = np.median(np.concatenate([d[:, :60].ravel(), d[:, -60:].ravel()]))
    return bgd * .35, bgd * .75


def bbox(alpha):
    ys, xs = np.where(alpha > 127)
    return xs.min(), xs.max(), ys.min(), ys.max()


def main():
    os.makedirs(os.path.join(ROOT, 'vid'), exist_ok=True)
    meta = {'w': OUT_W, 'h': OUT_H, 'standH': STAND_H / OUT_H, 'clips': {}}
    os.makedirs(os.path.join(ROOT, 'img'), exist_ok=True)
    firsts = {}
    for name, (fn, ss, to, loop) in CLIPS.items():
        fr = read_frames(os.path.join(SRC, fn), ss, to)
        lim = limits(fr[0])
        k0 = key(fr[0], lim); x0, x1, y0, y1 = bbox(k0[..., 3])
        s = STAND_H / (y1 - y0); cx = (x0 + x1) / 2
        ox, oy = OUT_W / 2 - cx * s, FOOT - y1 * s
        sw, sh = round(1280 * s), round(720 * s)
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OUT_W}x{OUT_H * 2}',
                                '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                                '-movflags', '+faststart', os.path.join(ROOT, 'vid', name + '.mp4')], stdin=subprocess.PIPE)
        frames_out = {}
        needed = {int(t * 24) for clip,t in STILLS.values() if clip == name}
        for index, f in enumerate(fr):
            im = Image.fromarray(key(f, lim), 'RGBA').resize((sw, sh), Image.LANCZOS)
            canvas = Image.new('RGBA', (OUT_W, OUT_H), (0, 0, 0, 0))
            canvas.alpha_composite(im.crop((max(0, -round(ox)), max(0, -round(oy)), sw, sh)), (max(0, round(ox)), max(0, round(oy))))
            arr = np.asarray(canvas)
            a = arr[..., 3]
            rgb = arr[..., :3].copy(); rgb[a < 8] = (200, 225, 240)          # saydam yerler nötr renk (sıkıştırma taşmasın)
            packed = np.vstack([rgb, np.repeat(a[..., None], 3, -1)])
            enc.stdin.write(packed.tobytes())
            if index in needed: frames_out[index] = arr
        enc.stdin.close()
        if enc.wait() != 0:
            raise RuntimeError(f'{name}: ffmpeg kodlama hatası')
        meta['clips'][name] = {'src': f'vid/{name}.mp4', 'frames': len(fr), 'fps': 24, 'loop': loop}
        firsts[name] = frames_out
        size = os.path.getsize(os.path.join(ROOT, 'vid', name + '.mp4'))
        print(f'{name:10s} {len(fr):3d} kare  ölçek {s:.3f}  {size // 1024} KB')
    # yedek resimler (video çalışmazsa)
    for pose, (clip, t) in STILLS.items():
        fr = firsts[clip][int(t * 24)]
        Image.fromarray(fr, 'RGBA').save(os.path.join(ROOT, 'img', f'panda_{pose}.png'), optimize=True)
    json.dump(meta, open(os.path.join(ROOT, 'vid', 'meta.json'), 'w'), separators=(',', ':'))
    print('meta.json yazıldı')


if __name__ == '__main__':
    main()
