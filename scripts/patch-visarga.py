"""Noto Serif Devanagari draws its visarga (ः) with a piece of headline on top.
This removes that headline contour from the visarga glyph and writes patched
copies of the Devanagari font files to src/fonts/ (the site loads those).
Usage: python3 scripts/patch-visarga.py   (needs: pip install fonttools brotli)"""
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates

SRC = 'node_modules/@fontsource/noto-serif-devanagari/files/noto-serif-devanagari-devanagari-%d-normal.woff2'
for w in (400, 500, 600):
    t = TTFont(SRC % w)
    glyf = t['glyf']
    g = glyf['uni0903']
    coords, ends, flags = g.getCoordinates(glyf)
    pts_c, flags_c, ends_c, start = [], [], [], 0
    for e in ends:
        idx = range(start, e + 1)
        if min(coords[i][1] for i in idx) < 500:   # keep the two dots; drop the contour up at headline height
            pts_c += [coords[i] for i in idx]; flags_c += [flags[i] for i in idx]; ends_c.append(len(pts_c) - 1)
        start = e + 1
    g.coordinates = GlyphCoordinates(pts_c); g.flags = bytearray(flags_c)
    g.endPtsOfContours = ends_c; g.numberOfContours = len(ends_c)
    g.program.fromBytecode(b'')
    g.recalcBounds(glyf)
    # without the bar, the old width leaves a wide gap after the dots: tighten the right side
    adv, lsb = t['hmtx']['uni0903']; t['hmtx']['uni0903'] = (g.xMax + 30, g.xMin)
    print(w, 'visarga contours', len(ends), '->', len(ends_c))
    t.flavor = 'woff2'
    t.save(f'src/fonts/noto-serif-devanagari-devanagari-{w}.woff2')
