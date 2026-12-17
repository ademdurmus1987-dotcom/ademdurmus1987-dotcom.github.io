"""
PandaLingo — hazır kayıtları panda sesine çevirir (ses rengi dönüştürme, OpenVoice V2).

Google'ın okuduğu kayıtlar (audio/en, audio/tr) telaffuzu korunarak videodaki yavru panda
sesine (tools/panda-voice-ref.flac) çevrilir ve audio/panda/{en,tr}/ altına yazılır;
audio/manifest.json bu kopyaları gösterecek şekilde güncellenir.
İngilizcede cümle arası uzun duraklamalar kısaltılır. Zaten çevrilmiş kayıtlar atlanır.

Kurulum (bir kez):
  python -m venv ov && ov/bin/pip install torch librosa soundfile wavmark huggingface_hub
  git clone https://github.com/myshell-ai/OpenVoice   (MIT lisanslı)
  huggingface myshell-ai/OpenVoiceV2 → converter/config.json, converter/checkpoint.pth
Kullanım (pandalingo klasöründe, make-audio.js'ten sonra):
  OPENVOICE_DIR=/yol/OpenVoice OPENVOICE_CKPT=/yol/converter ov/bin/python tools/panda-voice.py
Not: OpenVoice çıktıya duyulmayan bir yapay zekâ filigranı ekler.
"""
import sys, types, os, json, subprocess, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.environ.get('OPENVOICE_DIR', 'OpenVoice'))
CKPT = os.environ.get('OPENVOICE_CKPT', 'converter')
import torch
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f: f      # yeni PyTorch sürümleri için
sys.modules['openvoice.text'] = types.ModuleType('openvoice.text')        # metin okuma kısmı gerekmiyor
sys.modules['openvoice.text'].text_to_sequence = None
from openvoice.api import ToneColorConverter
import librosa

torch.set_num_threads(os.cpu_count())
c = ToneColorConverter(f'{CKPT}/config.json', device='cpu')
c.load_ckpt(f'{CKPT}/checkpoint.pth')
tgt = c.extract_se([os.path.join(ROOT, 'tools/panda-voice-ref.flac')])
man_path = os.path.join(ROOT, 'audio/manifest.json')
man = json.load(open(man_path, encoding='utf8'))
src_of = lambda key, rel: f"audio/{key.split('|')[0]}/{os.path.basename(rel)}"   # Google kaynağı
tmp = os.path.join(ROOT, 'audio/.tmp-panda'); os.makedirs(tmp, exist_ok=True)
avg = {}
PITCH = float(os.environ.get('PANDA_PITCH', '1'))
ex_path = os.path.join(ROOT, 'tools/panda-voice-excited.json')       # make-audio.js yazar
EXCITED = set(json.load(open(ex_path, encoding='utf8'))) if os.path.exists(ex_path) else set()

def lang_avg(lang):
    """Dilin uzun cümlelerinden ortalama kaynak ses rengi: her kayıt aynı ayarla çevrilir, ton kelimeden kelimeye değişmez."""
    if lang not in avg:
        longs = [os.path.join(ROOT, src_of(k, p)) for k, p in man.items() if k.startswith(lang + '|') and len(k) > 30][:25]
        avg[lang] = torch.stack([c.extract_se([f]) for f in longs]).mean(0)
    return avg[lang]

made = 0; t0 = time.time()
for key, rel in man.items():
    lang = key.split('|')[0]
    src_rel = src_of(key, rel)
    out_rel = f'audio/panda/{lang}/' + os.path.basename(rel)
    out = os.path.join(ROOT, out_rel)
    if not os.path.exists(out) or not os.path.getsize(out):
        os.makedirs(os.path.dirname(out), exist_ok=True)
        src = f'{tmp}/src.wav'
        # başa/sona kısa sessizlik: çok kısa kelimeler de dönüştürülebilsin
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(ROOT, src_rel), '-ac', '1', '-ar', '22050',
                        '-af', 'adelay=300,apad=pad_dur=0.3', src], check=True)
        se = lang_avg(lang)
        c.convert(src, se, tgt, output_path=f'{tmp}/conv.wav', tau=0.3)
        # PANDA_PITCH: genel perde çarpanı (1 = dönüştürücünün verdiği doğal panda tonu; süre değişmez)
        tone = f'rubberband=pitch={PITCH}:transients=smooth' if PITCH != 1 else 'anull'
        # dönüştürücü s/ş/f gibi hışırtılı sesleri zayıflatır: kaynağın 4,5 kHz üstünü (zamanı birebir aynı) geri kat
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{tmp}/conv.wav', '-i', src, '-filter_complex',
                        f'[0:a]{tone}[c];[1:a]highpass=f=4500:poles=2,highpass=f=4500:poles=2,volume=0.9[h];'
                        '[c][h]amix=inputs=2:duration=first:normalize=0', f'{tmp}/mix.wav'], check=True)
        os.replace(f'{tmp}/mix.wav', f'{tmp}/conv.wav')
        # baştaki/sondaki sessizliği yumuşak kırp (f, h, t gibi kısık sesler kalsın)
        trim = 'silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.06'
        af = trim
        if lang == 'en':   # cümle arasındaki uzun duraklamaları kısalt
            af += ',silenceremove=stop_periods=-1:stop_duration=0.32:stop_threshold=-50dB:stop_silence=0.22'
        if key in EXCITED:  # selamlama, övgü, kutlama: (Google'da daha hızlı okunur) biraz daha yüksek sesli
            af += ',volume=1.5dB'
        # sonu aniden kesilmesin: kısa sönüş ve nefes payı
        af += f',areverse,{trim},afade=t=in:d=0.07,areverse,afade=t=in:d=0.012,apad=pad_dur=0.1'
        af += ',loudnorm=I=-15:TP=-1.5' if key in EXCITED else ',loudnorm=I=-16:TP=-1.5'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{tmp}/conv.wav', '-af', af,
                        '-ac', '1', '-ar', '24000', '-b:a', '40k', out + '.tmp.mp3'], check=True)
        os.replace(out + '.tmp.mp3', out)
        made += 1
        if made % 25 == 0: print(f'{made} yeni  {time.time() - t0:.0f} sn', flush=True)
    man[key] = out_rel
json.dump(man, open(man_path, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
os.rmdir(tmp)
print(f'bitti: {made} yeni, manifestte {len(man)}')
