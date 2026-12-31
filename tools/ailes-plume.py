#!/usr/bin/env python3
"""ART-37 (Glums 31/12: « Les ailes sont coupées »): « les ailes de plume » (orthographe-e3) were cut flat at y = 277 when the
layer was taken out of the generated picture. This draws the missing tip of the top feather on each side, in the
colours of the picture (the same outline, one shade, one highlight). Run once, on the girl's and the boy's layers:
    python3 tools/ailes-plume.py
It does nothing on a layer already completed. PERSO_V in newlook.js must change with it."""
from PIL import Image, ImageDraw
import sys, os
CUT, S = 277, 8                      # the flat cut; drawn 8 times bigger, then reduced
LINE, CREAM, SHADE, LIGHT = (43, 26, 61), (245, 243, 230), (211, 219, 227), (254, 254, 254)
def bez(p, *segs, n=60):             # points in quarter pixels, from (0, 190), as measured on an enlargement
    out = [p]
    for a, b, c in segs:
        for i in range(1, n + 1):
            t = i / n; u = 1 - t
            out.append(tuple(u**3*p[k] + 3*u*u*t*a[k] + 3*u*t*t*b[k] + t**3*c[k] for k in (0, 1)))
        p = c
    return out
Y = 362                              # a little under the cut: the picture's own rows next to it are blurred
OUT = bez((134, Y), ((108, 302), (92, 255), (88, 215)), ((84, 172), (112, 152), (152, 166)), ((240, 198), (350, 275), (467, Y)))
IN = bez((170, Y), ((146, 305), (130, 262), (124, 222)), ((121, 200), (132, 192), (150, 199)), ((230, 228), (315, 288), (415, Y)))
SH = bez((170, Y), ((146, 305), (130, 262), (124, 222)), ((137, 262), (170, 312), (212, Y)))
HI = bez((415, Y), ((345, 308), (290, 268), (240, 241)), ((275, 280), (320, 315), (370, Y)))
def tip(w, h, flip):
    im = Image.new('RGBA', (w * S, h * S), LINE + (0,)); d = ImageDraw.Draw(im)
    for pts, col in ((OUT, LINE), (IN, CREAM), (SH, SHADE), (HI, LIGHT)):
        q = [((x / 4), 190 + y / 4) for x, y in pts]
        if flip: q = [(722 - x, y) for x, y in q]
        d.polygon([(x * S, y * S) for x, y in q], fill=col + (255,))
    return im.resize((w, h), Image.LANCZOS)
for f in ('art/perso/item/orthographe-e3-under-fixed.webp', 'art/perso/s/item/orthographe-e3-under-fixed.webp'):
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', f); im = Image.open(f).convert('RGBA')
    if im.crop((0, 0, 170, CUT - 5)).getchannel('A').getextrema()[1] > 40: print('already complete:', f); continue
    w, h = im.size; new = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for flip in (False, True): new.alpha_composite(tip(w, h, flip))
    im.paste((0, 0, 0, 0), (0, 0, 170, CUT + 3)); im.paste((0, 0, 0, 0), (552, 0, w, CUT + 3)); new.alpha_composite(im)
    new.save(f, 'WEBP', quality=92, method=6); print('completed:', f)
