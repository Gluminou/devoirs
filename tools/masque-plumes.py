#!/usr/bin/env python3
"""ART-42: « le masque à plumes » (orthographe-e9) was cut flat at x = 195 and y = 175 when the layer was taken out of the
generated picture: half of its feathers and the left ribbon were missing. Its wardrobe picture (art/item) is the same drawing,
whole, 1.79 times smaller and turned by 8 degrees: it is laid back under the worn layer, exactly in place (P, measured by
matching the two), without its sparkles and its loose feather. Free, nothing is generated. The smile drawn in the
layers (its line, and the skin around it) covered her own mouth on every face, so the happy face had two mouths and the sad one
smiled: it moves to two layers of its own (-calm-), shown on the calm face only (newlook.js). Run once:
    python3 tools/masque-plumes.py
It does nothing on a layer already completed. PERSO_V in newlook.js must change with it."""
from PIL import Image, ImageDraw, ImageFilter
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
WORN, ICON = 'art/perso/item/orthographe-e9-over-fixed.webp', 'art/item/orthographe-e9.webp'
P = (0.55313, 0.075126, 81.8086, -0.0783405, 0.562317, 130.4495)   # worn (x - 245.7, y - 273.6) -> icon
CX, CY, X0, Y0, S = 245.7, 273.6, 195, 175, 4
worn = Image.open(WORN).convert('RGBA'); w, h = worn.size
if worn.getchannel('A').getbbox()[0] < X0 - 5: raise SystemExit('already complete: ' + WORN)
icon = Image.open(ICON).convert('RGBA')
# the mask alone: what holds together with its middle (the sparkles and the loose feather do not)
solid = icon.getchannel('A').point(lambda v: 255 if v > 60 else 0)
ImageDraw.floodfill(solid, (140, 140), 128)
keep = solid.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(5))
icon.putalpha(Image.composite(icon.getchannel('A'), Image.new('L', icon.size, 0), keep))
# colours under transparent pixels: premultiplied, so that no dark or light line shows on the edge
pre = Image.new('RGBA', icon.size, (43, 26, 61, 0)); pre.paste(icon, (0, 0), icon.getchannel('A').point(lambda v: 255 if v > 0 else 0))
a, b, c, d, e, f = P; c = c - a * CX - b * CY; f = f - d * CX - e * CY
big = pre.transform((w * S, h * S), Image.AFFINE, (a / S, b / S, c, d / S, e / S, f), Image.BICUBIC)
whole = big.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 40, 2))
# the worn layer, without its cut edges (blurred) and the piece of loose feather
clear = (0, 0, 0, 0)
worn.paste(clear, (0, 0, w, Y0 + 6)); worn.paste(clear, (0, 0, X0 + 5, h)); worn.paste(clear, (288, 0, 313, 185))
def smile(im, box, k):                # the smile leaves the layer for its own
    out = Image.new('RGBA', im.size, clear); out.paste(im.crop(box), box[:2]); im.paste(clear, box)
    out.save(WORN.replace('over-fixed', 'calm-' + k), 'WEBP', quality=92, method=6)
smile(worn, (322, 392, 400, h), 'fixed')
whole.alpha_composite(worn)
SKIN = WORN.replace('fixed', 'skin'); skin = Image.open(SKIN).convert('RGBA'); smile(skin, (322, 382, 402, h), 'skin'); skin.save(SKIN, 'WEBP', quality=92, method=6)
whole.save(WORN, 'WEBP', quality=92, method=6); print('completed:', WORN)
