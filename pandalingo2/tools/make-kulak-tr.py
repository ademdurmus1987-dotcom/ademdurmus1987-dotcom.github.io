"""Vosk küçük Türkçe modelinin dil modelini boşaltır: konuşma kartları yalnızca derslerin Türkçe kelimelerini dinler (make-ears.py'nin Türkçesi).
Kullanım: python3 -I make-kulak-tr.py <vosk-model-small-tr-0.3> <boş klasör>/model   (python -I: açılan arşiv yabancı veridir)
Sözcükler js/kulak.js içindeki Kulak.soyle'den gelir. Modelde olmayan sözcük varsa yazar; o sözcükler Kulak.SOZLUKSUZ'da durmalı, yoksa kulak cümleyi eksik dinler.
Paket: tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -C <klasör> -cf - model | gzip -9n > ears/model-tr.tar.gz ; sonra Kulak.FILE sonundaki sayıyı artır."""
import struct, sys, shutil, json, subprocess, os
A, B = sys.argv[1:3]; R = os.path.dirname(os.path.abspath(__file__)) + '/../js/'
js = """const fs=require('fs'),vm=require('vm'),c=vm.createContext({console,Ears:{}});for(const f of ['data','match','kulak'])vm.runInContext(fs.readFileSync(process.argv[1]+f+'.js','utf8'),c);
console.log(vm.runInContext("JSON.stringify([[...new Set(Object.values(WORDS).flatMap(w=>Kulak.soyle(w.tr)))],[...Kulak.SOZLUKSUZ],Object.values(WORDS).map(w=>w.tr).filter(t=>!Kulak.soyle(t).length),[...new Set(Object.values(WORDS).flatMap(w=>[Kulak.yazi(w.tr),...(Kulak.AYNI[w.tr]||[]),...(Kulak.BENZER[w.tr]||[])]))],[...Object.keys(Kulak.AYNI),...Object.keys(Kulak.BENZER)].filter(k=>!Object.values(WORDS).some(w=>w.tr===k))])",c))"""
sozler, sozluksuz, bos, hepsi, yanlis = json.loads(subprocess.run(['node', '-e', js, R], capture_output=True, text=True, check=True).stdout)
shutil.copytree(A, B, dirs_exist_ok=True); b = open(A + '/Gr.fst', 'rb').read(); p = 0
def rd(f):
    global p; v = struct.unpack_from('<' + f, b, p)[0]; p += struct.calcsize(f); return v
def rs():
    global p; n = rd('i'); v = b[p:p + n]; p += n; return v
rd('i'); rs(); rs(); rd('i'); rd('i'); [rd('q') for _ in range(4)]
m = rd('i'); name = rs(); av = rd('q'); n = rd('q'); sy = [(rs(), rd('q')) for _ in range(n)]
var = {w.decode() for w, _ in sy}; need = {w for s in sozler for w in s.split()}; eksik = {w for s in hepsi for w in s.split()} - var
print('SOZLUKSUZ doğru' if eksik == set(sozluksuz) else f'SORUN SOZLUKSUZ şöyle olmalı: {" ".join(sorted(eksik))}')
if bos: print('SORUN hiç söylenişi kalmayan:', bos)
if yanlis: print('SORUN derslerde olmayan anahtar:', yanlis)
kp = [(w, i) for w, i in sy if w.decode() in need or w[:1] in b'<[#!']
S = lambda x: struct.pack('<i', len(x)) + x
sym = struct.pack('<i', m) + S(name) + struct.pack('<qq', av, len(kp)) + b''.join(S(w) + struct.pack('<q', i) for w, i in kp)
hd = struct.pack('<i', 2125659606) + S(b'vector') + S(b'standard') + struct.pack('<iiQqqq', 2, 3, 0x3, 0, 1, 0)
open(B + '/Gr.fst', 'wb').write(hd + sym + sym + struct.pack('<fq', 0.0, 0)); print('sözcük', len(kp), 'bayt', os.path.getsize(B + '/Gr.fst'))
