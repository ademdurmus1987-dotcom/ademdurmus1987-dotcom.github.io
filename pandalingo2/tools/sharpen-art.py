"""Küçük resimleri netleştirip büyütür (tablette bulanık görünmesinler). Çizimi değiştirmez; ücretsiz Real-ESRGAN modeli bilgisayarda çalışır.
python3 tools/sharpen-art.py <realesr-general-x4v3.onnx> <kaynak klasör> <hedef klasör> [ad…]
Bir tabakanın 16 karesi ayrı ayrı işlenir ki komşu resim kenara bulaşmasın. Kaynak, netleştirilmemiş ilk resimler olmalı: iki kez işlenen resim plastikleşir."""
import glob, os, sys
import numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
CELL, ONE = 320, 480  # tabakada kare, tek resimde kenar (piksel)

def upscale(net, rgb, tile=128, pad=12):
    H, W = rgb.shape[:2]; out = np.zeros((H * 4, W * 4, 3), np.float32); name = net.get_inputs()[0].name
    for y in range(0, H, tile):
        for x in range(0, W, tile):
            y0, x0 = max(0, y - pad), max(0, x - pad); h, w = min(tile, H - y), min(tile, W - x)
            t = rgb[y0:min(H, y + tile + pad), x0:min(W, x + tile + pad)].transpose(2, 0, 1)[None].astype(np.float32)
            o = net.run(None, {name: t})[0][0].transpose(1, 2, 0)
            out[y * 4:(y + h) * 4, x * 4:(x + w) * 4] = o[(y - y0) * 4:(y - y0 + h) * 4, (x - x0) * 4:(x - x0 + w) * 4]
    return out.clip(0, 1)

def bleed(im):
    """Saydam yerlerin rengi kenardan doldurulur; yoksa resmin çevresinde koyu çizgi kalır."""
    a = np.asarray(im).astype(np.float32) / 255; rgb, al = a[..., :3], a[..., 3:]; pre, out, w = rgb * al, rgb * al, al.copy()
    def blur(z, r): return np.stack([np.asarray(Image.fromarray((z[..., c] * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255 for c in range(z.shape[-1])], -1)
    for r in (1, 2, 4, 8, 16, 32):
        d = blur(al, r); m = (w < .02) & (d > .01); out = np.where(m, blur(pre, r) / np.maximum(d, 1e-3), out); w = np.where(m, 1, w)
    return np.where(al > .02, rgb, np.where(w > .02, out, 1)).clip(0, 1), al

def big(net, im, size):
    rgb, al = bleed(im); R = upscale(net, rgb); A = upscale(net, np.repeat(al, 3, 2)).mean(2, keepdims=True)
    o = Image.fromarray((np.concatenate([R, np.where(A < .02, 0, A)], 2) * 255 + .5).astype(np.uint8), 'RGBA')
    k = size / max(im.size); return o.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)

if __name__ == '__main__':
    model, src, dst, *names = sys.argv[1:]; so = ort.SessionOptions(); so.intra_op_num_threads = int(os.environ.get('THREADS', '2')); net = ort.InferenceSession(model, so); os.makedirs(dst, exist_ok=True)
    for f in sorted(glob.glob(src + '/*.webp')):
        n = os.path.basename(f)[:-5]; im = Image.open(f).convert('RGBA')
        if names and n not in names: continue
        if im.width == im.height and im.width >= 700:
            s = im.width // 4; o = Image.new('RGBA', (CELL * 4, CELL * 4))
            for i in range(16): x, y = i % 4, i // 4; o.paste(big(net, im.crop((x * s, y * s, (x + 1) * s, (y + 1) * s)), CELL), (x * CELL, y * CELL))
        elif max(im.size) < ONE: o = big(net, im, ONE)
        else: continue
        o.save(f'{dst}/{n}.webp', quality=84, method=6, alpha_quality=90); print(n, im.size, '→', o.size, os.path.getsize(f) >> 10, '→', os.path.getsize(f'{dst}/{n}.webp') >> 10, 'KB', flush=True)
