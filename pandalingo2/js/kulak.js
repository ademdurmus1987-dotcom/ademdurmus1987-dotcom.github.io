/* Panda'nın Türkçe kulağı: konuşma kartlarında çocuğun söylediği Türkçe kelimeyi tanır. İngilizce kulak gibi telefonun içinde çalışır, ses hiçbir yere gönderilmez.
   Model: vosk-model-small-tr-0.3 (Apache-2.0), tools/make-kulak-tr.py ile küçültüldü. Yalnızca kartlar açıkken bellekte durur. */
const Kulak = Object.assign(Object.create(Ears), {
  model: null, state: 'off', job: null, IZ: 'kulak', FILE: 'ears/model-tr.tar.gz?1', // sözcükler değişince (AYNI, BENZER ya da yeni ders) make-kulak-tr.py çalıştırılır, sondaki sayı artar
  /** Çocuğun aynı anlamda söyleyebileceği sözler. Anahtar: WORDS içindeki Türkçesi */
  AYNI: Object.fromEntries(`Merhaba:selam|Selam:merhaba|Hoşça kal:hoşça kalın,güle güle,görüşürüz|Hoş geldin:hoş geldiniz|isim:ad,adı|erkek çocuk:erkek,oğlan|kız çocuk:kız|iyi:iyiyim|teşekkür ederim:teşekkürler,sağ ol|oyun alanı:oyun parkı|kitap okumak:kitap oku,okumak|yazmak:yaz,yazı yazmak|kurşun kalem:kalem|ayağa kalk:kalk|otur:oturmak|dinle:dinlemek|bak:bakmak|aç:açmak|kapat:kapatmak|dokun:dokunmak|pastel boya:boya|çizmek:çiz,resim çizmek|hayvan bıyığı:bıyık|mont:kaban|aç (karnı aç):aç,acıkmış,acıktım|uykulu:uykum var,uykusu var|yorgun:yoruldum|sıcak:sıcak hava|yağmur yağıyor:yağmur|kar yağıyor:kar|koşmak:koş|zıplamak:zıpla|yüzmek:yüz|oynamak:oyna,oyun oynamak|anne:annem|baba:babam|kız kardeş:abla,ablam|erkek kardeş:abi,ağabey|büyükanne:anne anne,baba anne|büyükbaba:dede,dedem|büyük:kocaman|küçük:minik|uzun (boylu):uzun,uzun boylu|kısa (boylu):kısa,kısa boylu|oyuncak ayı:ayı|pasta:kek|kız evlat:kız,kızım|oğul:oğlum,oğlan|oturma odası:salon|yemek odası:yemek yenen oda|evcil hayvan:hayvan|yatağın üstünde:yatakta|çantanın içinde:çantada|kapı zili:zil|oyuncak ev:bebek evi|dans etmek:dans et,dans|şarkı söylemek:şarkı söyle,şarkı|portakallar:portakal|öğle yemeği:öğlen yemeği|araba:otomobil|nefis:lezzetli,çok lezzetli|ayakkabı:ayakkabılar|çorap:çoraplar|saç:saçlar|makas:makaslar`.split('|').map(x => { const [k, v] = x.split(':'); return [k, v.split(',')]; })),
  /** Modelin sözlüğünde olmayan kelimeler: kulağın onları nasıl yazdığı. Kayıtlarla ve üç ayrı Türkçe sesle ölçüldü (tools/test/kulak-tr.cjs) */
  BENZER: Object.fromEntries(`kantin:kentin,kantinde,kan tim,kan tüm|silgi:sil gi,sil ki,bilgi,sevgi,sergi|pastel boya:pasta boya,pastayı boya,pasta al boya,pas tel boya,postal boya,pas ver boya|kalemtıraş:kalem tıraş,kalem traş,kalan tıraş,kalan traş|yapıştırıcı:yatıştırıcı,yapıştır acı,yapıştır|uykulu:uyku lu,uyku|zıplamak:zıpla mak,zıpla bak,zayıflamak|büyükanne:büyük anne,büyük annem,büyükada ne|büyükbaba:büyük baba,büyük babam|kaplumbağa:tatlım ba,tatlım bak,kaplan da,kapının da,kalp lamba,kablo bağı,katılım ba|pati:patik,fatih,parti|hayvan bıyığı:hayvan bıyık,hayvan bıyıklı,hayvan büyü,hayvan büyüğü|yatağın üstünde:yatağan üstünde,yatın üstünde,yatan üstünde,yatağa üstünde|kâsenin içinde:kas senin içinde|ağaçta:ağaç da,ağaç ta,ağaçtan,aç da,ağaçlar|kapı zili:kapı zile,kapı zil,kapa zile,kapı z ile|portakallar:portakal lar,portakal ı lar,portakal var|hayvanat bahçesi:hayvan at bahçesi,hayvan hat bahçesi,hayvan bahçesi,hayvan ad bahçesi|kelebek:quebec,kelebekli,kelebekler,köstebek|marul:mario,mara,mar,mal`.split('|').map(x => { const [k, v] = x.split(':'); return [k, v.split(',')]; })),
  /** Beklenen → çeldirici yapılmayanlar. Türkçede “ağaç” ile “aç” neredeyse aynı söylenir */
  KARISIR: { 'aç': ['ağaç', 'ağaçta', 'saç'], 'aç (karnı aç)': ['ağaç', 'ağaçta', 'saç'], 'ağaç': ['aç', 'aç (karnı aç)'] },
  yazi: t => t.replace(/\(.*\)/, '').toLocaleLowerCase('tr').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/[^a-zçğıöşü ]/g, ' ').replace(/\s+/g, ' ').trim(),
  /** Bir Türkçe karşılığın kabul edilen bütün söylenişleri. SOZLUKSUZ: modelde bulunmayan sözcükler, araç yazar */
  soyle(tr) { return (this.yol ||= {})[tr] ||= [...new Set([this.yazi(tr), ...(this.AYNI[tr] || []), ...(this.BENZER[tr] || [])])].filter(x => !x.split(' ').some(w => this.SOZLUKSUZ.has(w))); },
  SOZLUKSUZ: new Set('ağaçta büyükanne büyükbaba bıyığı hayvanat kalemtıraş kantin kaplumbağa kelebek marul pastel pati portakallar silgi uykulu yapıştırıcı yatağın zili zıplamak'.split(' ')),
  /** Dinlenen sözler: beklenen (üç kez yazılır ki kısa sözler “anlaşılmadı” sayılmasın), sesi en yakın on kelime, rastgele otuz kelime */
  liste(tr) {
    const T = this.soyle(tr), ben = this.yazi(tr), O = [...new Set(Object.values(WORDS).map(w => w.tr))].filter(x => !this.KARISIR[tr]?.includes(x) && !this.soyle(x).some(y => T.includes(y))), uzak = x => { const y = this.yazi(x); return editDistance(y, ben) / Math.max(y.length, ben.length); }, sira = O.map(x => [uzak(x), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return [T, [...T, ...T, ...T, ...[...sira.slice(0, 10), ...shuffle(sira.slice(10)).slice(0, 30)].flatMap(x => this.soyle(x)), '[unk]']];
  },
  /** [hız, baştaki sessizlik, sondaki sessizlik]: ince çocuk sesi birkaç perdede, kısa sözler geniş boşlukla denenir */
  TUR: [[1, 8000, 12800], [.86, 8000, 12800], [.75, 8000, 12800], [1, 3200, 6400], [.8, 3200, 6400], [.66, 8000, 12800]],
  async check(pcm, rate, { tr }, dead = () => false) {
    const base = await this.duz(pcm, rate), [T, G] = this.liste(tr), heard = [];
    for (const [r, on, son] of this.TUR) { if (dead()) break; const h = await this.run(this.tune(base, r, on, son), G); if (T.includes(h)) return { ok: true, heard: [h] }; if (h) heard.push(h); if (heard.length > 2 && new Set(heard).size === 1) break; } // üç kez aynı başka söz: çocuk onu söylemiştir
    return { heard };
  },
  /** Kartlar açılınca tutulur, kapanınca bellekten çıkar; dosya cihazda kalır, bir dahaki açılış hızlıdır. acan: açık kart ekranı sayısı */
  acan: 0, tut() { this.acan++; return this.load(); },
  async birak() { this.acan--; await this.job; if (this.acan > 0 || !this.model) return; const m = this.model; this.model = this.job = null; this.state = 'off'; try { m.terminate(); } catch (_) {} },
});
