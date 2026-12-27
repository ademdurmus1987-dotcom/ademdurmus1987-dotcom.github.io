"""Var olan Panda sözlerinin tonunu değiştirmeden yavaş eşlerini hazırla."""
from pathlib import Path
import subprocess as sp, json
from concurrent.futures import ThreadPoolExecutor
base=Path(__file__).resolve().parents[1]
a=base/'audio'
ix=json.loads((a/'index.json').read_text())
ix.pop('slow',None)
packs={p:(a/(p+'.bin')).read_bytes() for p in ix if p!='#'}
words=json.loads(sp.check_output(['node','-p','JSON.stringify(Object.keys(require("./js/data").WORDS))'],cwd=base))
def slow(w):
    k='panda|en|'+w
    p=next(p for p in packs if k in ix[p])
    i,n=ix[p][k]
    raw=packs[p][i:i+n]
    return k+'|s',sp.run(['ffmpeg','-v','error','-threads','1','-f','mp3','-i','pipe:0','-af','atempo=0.76','-ar','44100','-b:a','80k','-write_xing','0','-f','mp3','pipe:1'],input=raw,capture_output=True,check=True).stdout
out=bytearray()
ix['slow']={}
with ThreadPoolExecutor(5) as pool:
    for k,v in pool.map(slow,words):
        ix['slow'][k]=[len(out),len(v)]
        out.extend(v)
(a/'slow.bin').write_bytes(out)
(a/'index.json').write_text(json.dumps(ix,separators=(',',':'),ensure_ascii=False))
