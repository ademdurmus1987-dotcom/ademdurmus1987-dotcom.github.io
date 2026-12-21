"""Fredoka'da ş Ş ğ Ğ İ yok. Fredoka'nın kendi parçalarından (s + çengel, g + kavis, I + nokta) üretir → fonts/panda-tr-<ağırlık>.woff2
Fredoka SIL OFL 1.1 lisanslıdır; türetilen dosya farklı adla (Panda TR) aynı lisansla dağıtılır."""
import math, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.fontBuilder import FontBuilder
D = os.path.join(os.path.dirname(__file__), '../fonts/')
for w in (500, 600, 700):
    f = instancer.instantiateVariableFont(TTFont(D + 'fredoka-latin-wght-normal.woff2'), {'wght': w}); gs = f.getGlyphSet(); cm = f.getBestCmap()
    def rec(ch):
        p = DecomposingRecordingPen(gs); gs[cm[ord(ch)]].draw(p); out = [[]]
        for op in p.value:
            out[-1].append(op)
            if op[0] in ('closePath', 'endPath'): out.append([])
        return [c for c in out if c]
    def box(cs):
        b = BoundsPen(None); [getattr(b, o)(*a) for c in cs for o, a in c]; return b.bounds
    def put(pen, cs, dx=0, dy=0):
        t = TransformPen(pen, (1, 0, 0, 1, dx, dy)); [getattr(t, o)(*a) for c in cs for o, a in c]
    idot = max(rec('i'), key=lambda c: box([c])[1]); db = box([idot]); gap = db[1] - box([min(rec('i'), key=lambda c: box([c])[1])])[3]
    ced = rec('\u00b8'); cb = box(ced); cc = rec('ç'); 
    def breve(pen, cx, y, half, th):
        # yuvarlak uçlu kavis
        pts = []; R = half; k = .62; r = th / 2; n = 16
        arc = lambda q, s: ((R + s * r) * math.cos(q), (R * k + s * r) * math.sin(q))
        A0, A1 = math.radians(192), math.radians(348)
        for i in range(n + 1): pts.append(arc(A0 + (A1 - A0) * i / n, 1))
        e = arc(A1, 0); pts += [(e[0] + r * math.cos(t), e[1] + r * math.sin(t)) for t in [A1 + math.pi * j / 8 for j in range(1, 8)]]
        for i in range(n, -1, -1): pts.append(arc(A0 + (A1 - A0) * i / n, -1))
        e = arc(A0, 0); pts += [(e[0] - r * math.cos(t), e[1] - r * math.sin(t)) for t in [A0 + math.pi * j / 8 for j in range(1, 8)]]
        lo = min(p[1] for p in pts); pts = [(round(cx + a), round(b - lo + y)) for a, b in pts][::-1]
        pen.moveTo(pts[0]); [pen.lineTo(p) for p in pts[1:]]; pen.closePath()
    G = {'.notdef': TTGlyphPen(None).glyph()}; M = {'.notdef': (500, 0)}; C = {}
    for name, ch, code in (('scedilla', 's', 0x15f), ('Scedilla', 'S', 0x15e), ('gbreve', 'g', 0x11f), ('Gbreve', 'G', 0x11e), ('Idot', 'I', 0x130)):
        cs = rec(ch); b = box(cs); cx = (b[0] + b[2]) / 2; pen = TTGlyphPen(None); put(pen, cs)
        if ch in 'sS': put(pen, ced, cx - (cb[0] + cb[2]) / 2, 0)
        elif ch in 'gG': breve(pen, cx, b[3] + gap * .8, (db[2] - db[0]) * .98, (db[2] - db[0]) * .62)
        else: put(pen, [idot], cx - (db[0] + db[2]) / 2, b[3] + gap * .8 - db[1])
        G[name] = pen.glyph(); M[name] = (gs[cm[ord(ch)]].width, 0); C[code] = name
    fb = FontBuilder(f['head'].unitsPerEm, isTTF=True); fb.setupGlyphOrder(list(G)); fb.setupCharacterMap(C); fb.setupGlyf(G)
    M = {n: (a, getattr(fb.font['glyf'][n], 'xMin', 0) or 0) for n, (a, _) in M.items()}; fb.setupHorizontalMetrics(M)
    h = f['hhea']; fb.setupHorizontalHeader(ascent=h.ascent, descent=h.descent, lineGap=h.lineGap); o = f['OS/2']
    fb.setupOS2(sTypoAscender=o.sTypoAscender, sTypoDescender=o.sTypoDescender, sTypoLineGap=o.sTypoLineGap, usWinAscent=o.usWinAscent, usWinDescent=o.usWinDescent, usWeightClass=w, fsSelection=o.fsSelection)
    fb.setupNameTable({'familyName': 'Panda TR', 'styleName': str(w), 'copyright': 'Derived from Fredoka. Copyright The Fredoka Project Authors.', 'licenseDescription': 'SIL Open Font License 1.1', 'licenseInfoURL': 'https://openfontlicense.org'}); fb.setupPost()
    fb.font.flavor = 'woff2'; fb.save(D + f'panda-tr-{w}.woff2'); print(w, os.path.getsize(D + f'panda-tr-{w}.woff2'))
