"""Vosk küçük İngilizce modelinin dil modelini boşaltır: uygulama yalnızca kendi sözcüklerini dinler.
Kullanım: make-ears.py <kaynak model> <hedef>/model <data.js> [ek metinler…]
Ek metin (ör. MEB program sayfaları) verilirse içindeki sözler, ayrıca bütün sözlerin çoğulları da listeye girer: yeni ders eklenince 27 MB yeniden inmesin.
Tanımayı değiştirmez, kulak her soruda yalnızca o sorunun sözlerini dinler (js/audio.js grammar).
Paket: tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -C <hedef> -cf - model | gzip -9n > ears/model.tar.gz ; sonra Ears.FILE sonundaki sayıyı artır."""
import struct,sys,shutil,json,subprocess,re,os
A,B=sys.argv[1:3];shutil.copytree(A,B,dirs_exist_ok=True);b=open(A+'/graph/Gr.fst','rb').read();p=65
def rd(f):
    global p;v=struct.unpack_from('<'+f,b,p)[0];p+=struct.calcsize(f);return v
def rs():
    global p;n=rd('i');v=b[p:p+n];p+=n;return v
def table():
    m=rd('i');name=rs();av=rd('q');n=rd('q');return m,name,av,[(rs(),rd('q')) for _ in range(n)]
table();m,name,av,sy=table()
js="const d=require('%s');const s=new Set();const t=x=>x.toLowerCase().replace(/[’]/g,\"'\").replace(/-/g,' ').replace(/[^a-z' ]/g,' ').split(/\\s+/).forEach(w=>w&&s.add(w));d.allClips().forEach(c=>c[2]==='en'&&t(c[3]));console.log(JSON.stringify([...s]))"%(os.path.abspath(sys.argv[3]))
need=set(json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout))|set('i run iron iran a the an oh um yes no hello bye'.split())
have={w.decode() for w,_ in sy};print('sözlükte olmayan:',sorted(need-have))
for f in sys.argv[4:]:need|=set(re.findall(r"[a-z]+(?:'[a-z]+)?",open(f,encoding='utf8').read().lower().replace('’',"'")))
if sys.argv[4:]:need|={w+x for w in need for x in('s','es')}
kp=[(w,i) for w,i in sy if w.decode() in need or w[:1] in b'<[#!']
S=lambda x:struct.pack('<i',len(x))+x
sym=struct.pack('<i',m)+S(name)+struct.pack('<qq',av,len(kp))+b''.join(S(w)+struct.pack('<q',i) for w,i in kp)
hd=struct.pack('<i',2125659606)+S(b'vector')+S(b'standard')+struct.pack('<iiQqqq',2,3,0x3,0,1,0)
open(B+'/graph/Gr.fst','wb').write(hd+sym+sym+struct.pack('<fq',0.0,0));print('sözcük',len(kp),'bayt',os.path.getsize(B+'/graph/Gr.fst'))
