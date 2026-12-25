#!/usr/bin/env python3
# Le contour blanc des images, dessiné UNE fois dans l'image (backlog ART-21, Glums 2026-12-25 : « il devrait être le
# même partout »). Avant, le CSS l'ajoutait avec quatre ombres décalées : autour d'une étincelle plus petite que le
# décalage, il restait des petits points, et une image qui avait déjà son contour en recevait un second.
#
#   python3 tools/contour.py            refait art/bord/ pour les images nouvelles ou changées
#   python3 tools/contour.py --tout     refait tout
#   python3 tools/contour.py --check    échoue s'il manque une image ou si une source a changé (lancé par la CI)
#
# Les originaux (art/stk, art/item, art/lw, art/ui) restent sans contour : ils servent aussi dans les questions.
# art/bord/<même chemin> est la version avec contour. art/mon, art/pet et art/theme ont déjà le leur.
# Il faut Pillow, numpy et scipy (rien pour --check).
import glob, hashlib, json, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ART = os.path.join(ROOT, 'art'); OUT = os.path.join(ART, 'bord'); LISTE = os.path.join(OUT, 'sources.json')
FAMILLES = ['stk/*', 'item/*', 'item/s/*', 'lw/*', 'ui/e-*', 'ui/ico-*', 'ui/lock-*']
TAILLE = {'lw': 256}          # côté de l'image produite ; sinon celui de la source
EPAISSEUR = .032              # rayon du contour, en part du côté de l'image (celui des monstres, art/mon)

def sources():
    return sorted(os.path.relpath(f, ART).replace(os.sep, '/') for m in FAMILLES for f in glob.glob(os.path.join(ART, m + '.webp')))
def empreinte(k):
    with open(os.path.join(ART, k), 'rb') as f: return hashlib.sha1(f.read()).hexdigest()[:12]

def dessine(k):
    import numpy as np
    from PIL import Image
    from scipy import ndimage as N
    im = Image.open(os.path.join(ART, k)).convert('RGBA'); w, h = im.size
    côté = TAILLE.get(k.split('/')[0], max(w, h)); g = côté / max(w, h); W, H = round(w * g), round(h * g)
    S = 768; e = S / max(W, H); r = EPAISSEUR * S
    im = im.resize((round(W * e), round(H * e)), Image.LANCZOS); a = np.array(im)[..., 3]
    # la place du contour autour du dessin : s'il touche presque le bord, il est un peu réduit
    ys, xs = np.nonzero(a > 40); bw, bh = np.ptp(xs) + 1, np.ptp(ys) + 1; m = r + 3
    z = min(1, (im.width - 2 * m) / bw, (im.height - 2 * m) / bh); L, T = im.size; d = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    if z < 1: d = d.resize((round(bw * z), round(bh * z)), Image.LANCZOS)
    px = min(max(xs.min() + (bw - d.width) / 2, m), L - m - d.width); py = min(max(ys.min() + (bh - d.height) / 2, m), T - m - d.height)
    im = Image.new('RGBA', (L, T), (0, 0, 0, 0)); im.paste(d, (round(px), round(py)))
    A = np.array(im); a = A[..., 3]
    # à une distance r du dessin ; les creux étroits entre deux étincelles sont comblés (dilater, puis raboter)
    p = 40; loin = N.distance_transform_edt(~np.pad(a > 110, p))
    o = (N.distance_transform_edt(loin <= r * 1.9) > r * .9) | (loin <= r)
    zones, n = N.label(~o)
    for i, s in enumerate(N.sum(~o, zones, range(1, n + 1)), 1):
        if s < (.045 * S) ** 2: o[zones == i] = True   # jours minuscules dans le blanc
    b = np.clip((N.gaussian_filter(o.astype(np.float32), r * .28) - .5) * r * .9 + .5, 0, 1)[p:-p, p:-p]
    x = (a / 255.) * (a > 12); t = x + b * (1 - x)
    c = np.where(t[..., None] > 0, (A[..., :3] * x[..., None] + 255 * (b * (1 - x))[..., None]) / np.maximum(t, 1e-4)[..., None], 255)
    f = os.path.join(OUT, k); os.makedirs(os.path.dirname(f), exist_ok=True)
    Image.fromarray(np.dstack([c, t * 255]).clip(0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS).save(f, 'WEBP', quality=86, method=4)
    return k

if __name__ == '__main__':
    vu = json.load(open(LISTE)) if os.path.exists(LISTE) else {}
    now = {k: empreinte(k) for k in sources()}
    à_faire = [k for k in now if '--tout' in sys.argv or vu.get(k) != now[k] or not os.path.exists(os.path.join(OUT, k))]
    if '--check' in sys.argv:
        en_trop = [k for k in vu if k not in now]
        if à_faire or en_trop: sys.exit('contour : lancer « python3 tools/contour.py » (' + ', '.join((à_faire + en_trop)[:8]) + ')')
        print(f'contour : {len(now)} images à jour'); sys.exit()
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor() as x: list(x.map(dessine, à_faire, chunksize=4))
    for k in vu:
        if k not in now and os.path.exists(os.path.join(OUT, k)): os.remove(os.path.join(OUT, k))
    os.makedirs(OUT, exist_ok=True)
    with open(LISTE, 'w') as f: json.dump(now, f, indent=0, sort_keys=True); f.write('\n')
    print(f'contour : {len(à_faire)} images refaites sur {len(now)}')
