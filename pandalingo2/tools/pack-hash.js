/** Ses paketlerinin ve resimlerin sürümünü ve boyunu audio/index.json içindeki "#" bölümüne yazar: { dosya: [sürüm, bayt] }.
 *  Ses paketi ya da resim değişince EN SON çalıştırılır:  node tools/pack-hash.js      (--bak: yalnızca denetler) */
const fs = require('fs'), R = __dirname + '/../', F = R + 'audio/index.json', ix = JSON.parse(fs.readFileSync(F, 'utf8')), old = JSON.stringify(ix['#']);
const art = /const ART = (\d+)/.exec(fs.readFileSync(R + 'js/ui.js', 'utf8'))[1], out = {}, hash = b => require('crypto').createHash('sha1').update(b).digest('hex').slice(0, 8);
fs.readdirSync(R + 'art').filter(f => /\.webp$/.test(f)).sort().forEach(f => out['art/' + f] = [art, fs.statSync(R + 'art/' + f).size]); // resimler sayfada ?ART ile istenir (js/ui.js)
fs.readdirSync(R + 'audio').filter(f => /\.bin$/.test(f)).sort().forEach(f => { const b = fs.readFileSync(R + 'audio/' + f); out['audio/' + f] = [hash(b), b.length]; });
const same = old === JSON.stringify(out), mb = k => (Object.entries(out).filter(([f]) => f.startsWith(k)).reduce((a, x) => a + x[1][1], 0) / 1048576).toFixed(1);
if (process.argv.includes('--bak')) { console.log(same ? 'TAMAM paket sürümleri güncel' : 'SORUN paket sürümleri eski: node tools/pack-hash.js çalıştır'); process.exit(same ? 0 : 1); }
delete ix['#']; fs.writeFileSync(F, JSON.stringify({ ...ix, '#': out })); console.log(same ? 'değişmedi' : 'yazıldı', Object.keys(out).length, 'dosya · resim', mb('art/'), 'MB · ses', mb('audio/'), 'MB');
