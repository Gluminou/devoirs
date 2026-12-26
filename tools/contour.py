#!/usr/bin/env python3
# Le contour blanc des images, dessiné UNE fois dans l'image (backlog ART-21, Glums 2026-12-25 : « il devrait être le
# même partout »). Avant, le CSS l'ajoutait avec quatre ombres décalées : autour d'une étincelle plus petite que le
# décalage, il restait des petits points, et une image qui avait déjà son contour en recevait un second.
#
#   python3 tools/contour.py            refait art/bord/ pour les images nouvelles ou changées
#   python3 tools/contour.py --tout     refait tout
#   python3 tools/contour.py --check    échoue s'il manque une image ou si une source a changé (lancé par la CI)
#   python3 tools/contour.py --mesure   mesure le contour de TOUTES les images qui en portent un (lancé par la CI)
#   python3 tools/contour.py --ajuste   ramène à la règle celles des familles PORTENT (rabote le contour, ou l'ajoute)
#
# LA RÈGLE (direction artistique ; backlog ART-32, Glums 2026-12-26 : « corriger pour l'ensemble ») : le contour fait
# entre 2,5 et 3 % de la taille du dessin, son plus grand côté. LA MESURE, la même partout (fonction mesure) : depuis
# chaque point du bord extérieur, la distance jusqu'au trait foncé le plus proche ; on garde la valeur médiane.
#
# Les originaux (art/stk, art/item, art/lw, art/ui) restent sans contour : ils servent aussi dans les questions.
# art/bord/<même chemin> est la version avec contour. Les familles PORTENT (monstres, familiers, Gribouille, icônes et
# visiteurs des thèmes) ont le leur dans l'image même. Il faut Pillow, numpy et scipy (rien pour --check).
import glob, hashlib, io, json, os, struct, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ART = os.path.join(ROOT, 'art'); OUT = os.path.join(ART, 'bord'); LISTE = os.path.join(OUT, 'sources.json')
FAMILLES = ['stk/*', 'item/*', 'item/s/*', 'lw/*', 'ui/e-*', 'ui/ico-*', 'ui/lock-*']
TAILLE = {'lw': 256}          # côté de l'image produite ; sinon celui de la source
EPAISSEUR, MIN, MAX = .0275, .025, .03   # le contour, en part du plus grand côté du dessin ; ce que la mesure accepte
PORTENT = ['mon/*', 'pet/*', 'pet/fete/*', 'guide/*', 'theme/*', 'i[0-9]-*', 't3-escargot']
SANS = ('-band.webp', '-ground.webp')    # les bandes et les sols des thèmes n'ont pas de contour
# une seule exception : le trait de cette robe est clair, la mesure ne le voit pas (contour dessiné comme les autres)
ILLISIBLES = {'bord/item/lecture-r1.webp'}

def sources():
    return sorted(os.path.relpath(f, ART).replace(os.sep, '/') for m in FAMILLES for f in glob.glob(os.path.join(ART, m + '.webp')))
def empreinte(k):
    with open(os.path.join(ART, k), 'rb') as f: return hashlib.sha1(f.read()).hexdigest()[:12]

def portent():
    return sorted(os.path.relpath(f, ART).replace(os.sep, '/') for m in PORTENT for f in glob.glob(os.path.join(ART, m + '.webp')) if not f.endswith(SANS))

def mesure(k):
    """Épaisseur du contour blanc, en part du plus grand côté du dessin. 0 = pas de contour."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage as N
    im = Image.open(os.path.join(ART, k)).convert('RGBA'); e = 768 / max(im.size)
    p = np.pad(np.asarray(im.resize((round(im.width * e), round(im.height * e)), Image.BICUBIC)), ((4, 4), (4, 4), (0, 0)))
    a = p[..., 3] > 127; dehors, _ = N.label(~a); bord = N.binary_dilation(dehors == dehors[0, 0]) & a
    trait = a & (p[..., :3].min(2) < 142); ys, xs = np.nonzero(a)
    return float(np.median(N.distance_transform_edt(~trait)[bord])) / (max(np.ptp(xs), np.ptp(ys)) + 1) if trait.any() else 0

def avec_contour(im, W, H):
    """L'image de W x H points, avec le contour blanc autour du dessin."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage as N
    S = 768; e = S / max(W, H)
    im = im.resize((round(W * e), round(H * e)), Image.LANCZOS); a = np.array(im)[..., 3]
    # la place du contour autour du dessin : s'il touche presque le bord, il est un peu réduit
    ys, xs = np.nonzero(a > 40); bw, bh = np.ptp(xs) + 1, np.ptp(ys) + 1; r = EPAISSEUR * max(bw, bh) / (1 - 2 * EPAISSEUR); m = r + 3
    z = min(1, (im.width - 2 * m) / bw, (im.height - 2 * m) / bh); L, T = im.size; d = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    if z < 1: d = d.resize((round(bw * z), round(bh * z)), Image.LANCZOS); r *= z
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
    return Image.fromarray(np.dstack([c, t * 255]).clip(0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)

def dessine(k):
    from PIL import Image
    im = Image.open(os.path.join(ART, k)).convert('RGBA'); w, h = im.size
    côté = TAILLE.get(k.split('/')[0], max(w, h)); g = côté / max(w, h)
    f = os.path.join(OUT, k); os.makedirs(os.path.dirname(f), exist_ok=True)
    avec_contour(im, round(w * g), round(h * g)).save(f, 'WEBP', quality=86, method=4)
    return k

def morceaux(b):
    i, out = 12, []
    while i + 8 <= len(b):
        n = struct.unpack('<I', b[i + 4:i + 8])[0]; out.append((b[i:i + 4], b[i + 8:i + 8 + n])); i += 8 + n + (n & 1)
    return out
def change_la_transparence(f, p):
    """Écrit la nouvelle transparence sans recompresser les couleurs : seul le morceau ALPH du fichier est remplacé."""
    from PIL import Image
    vieux = open(f, 'rb').read(); m = io.BytesIO()
    if b'ALPH' not in [c for c, _ in morceaux(vieux)]: Image.fromarray(p).save(f, 'WEBP', lossless=True, method=6); return
    Image.fromarray(p).save(m, 'WEBP', quality=60, method=6, alpha_quality=100); alpha = dict(morceaux(m.getvalue()))[b'ALPH']
    corps = b''.join(c + struct.pack('<I', len(d)) + d + b'\0' * (len(d) & 1) for c, d in ((c, alpha if c == b'ALPH' else d) for c, d in morceaux(vieux)))
    with open(f, 'wb') as h: h.write(b'RIFF' + struct.pack('<I', len(corps) + 4) + b'WEBP' + corps)

def ajuste(k):
    """Rabote le contour trop épais (le dessin ne bouge pas), ou l'ajoute s'il n'y en a pas. Rend k si l'image a changé."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage as N
    v = mesure(k); f = os.path.join(ART, k)
    if MIN <= v <= MAX: return None
    im = Image.open(f).convert('RGBA')
    if v < .005: avec_contour(im, *im.size).save(f, 'WEBP', quality=92, method=6); return k
    if v < MIN: sys.exit(f'{k} : contour trop fin ({v:.1%}), à refaire à partir du dessin sans contour')
    p = np.array(im); S = max(2, round(1024 / max(im.size))); g = im.resize((im.width * S, im.height * S), Image.BICUBIC); q = np.pad(np.asarray(g), ((S, S), (S, S), (0, 0)))
    plein = q[..., 3] > 127; ys, xs = np.nonzero(plein); D = max(np.ptp(xs), np.ptp(ys)) + 1
    trous, n = N.label(~plein); plein_ = plein.copy()   # les petits jours d'origine ne s'agrandissent pas
    for i, t in enumerate(N.sum(~plein, trous, range(1, n + 1)), 1):
        if i != trous[0, 0] and t < (.06 * D) ** 2: plein_[trous == i] = True
    r = (v - EPAISSEUR) * D / (1 - 2 * EPAISSEUR)      # ce qui part, sachant que le dessin rétrécit d'autant
    reste = N.gaussian_filter(N.distance_transform_edt(plein_), S * .6) - r
    trait = plein & (q[..., :3].min(2) < 142)          # jamais plus près du trait que l'épaisseur voulue
    garde = N.gaussian_filter(EPAISSEUR * D * .9 - N.distance_transform_edt(~trait), S * .6)
    a = np.clip(np.maximum(reste, garde) / S + .5, 0, 1)
    jours, n = N.label(a < .5); jours[jours == jours[0, 0]] = 0        # raboter ne perce pas de petits trous dans le blanc
    for i in range(1, n + 1):
        t = jours == i
        if t.any() and plein[t].all(): a[N.binary_dilation(t, iterations=S)] = 1
    a = a[S:-S, S:-S]
    p[..., 3] = np.minimum(p[..., 3], np.asarray(Image.fromarray((a * 255).astype('uint8')).resize(im.size, Image.BOX)))
    change_la_transparence(f, p); return k

if __name__ == '__main__':
    vu = json.load(open(LISTE)) if os.path.exists(LISTE) else {}
    now = {k: empreinte(k) for k in sources()}
    à_faire = [k for k in now if '--tout' in sys.argv or vu.get(k) != now[k] or not os.path.exists(os.path.join(OUT, k))]
    if '--check' in sys.argv:
        en_trop = [k for k in vu if k not in now]
        if à_faire or en_trop: sys.exit('contour : lancer « python3 tools/contour.py » (' + ', '.join((à_faire + en_trop)[:8]) + ')')
        print(f'contour : {len(now)} images à jour'); sys.exit()
    from concurrent.futures import ProcessPoolExecutor
    if '--mesure' in sys.argv or '--ajuste' in sys.argv:
        L = portent()
        with ProcessPoolExecutor() as x:
            if '--ajuste' in sys.argv: print(f'contour : {sum(1 for k in x.map(ajuste, L, chunksize=4) if k)} images ajustées sur {len(L)}'); sys.exit()
            L += ['bord/' + k for k in now]; R = {k: v for k, v in zip(L, x.map(mesure, L, chunksize=8)) if k not in ILLISIBLES}
        faux = [f'{k} : {v:.1%}' for k, v in R.items() if not MIN <= v <= MAX]
        if faux: sys.exit(f'contour hors de la règle (entre {MIN:.1%} et {MAX:.1%} de la taille du dessin), lancer « python3 tools/contour.py --ajuste » :\n' + '\n'.join(faux))
        print(f'contour : {len(R)} images mesurées, de {min(R.values()):.2%} à {max(R.values()):.2%} de la taille du dessin'); sys.exit()
    with ProcessPoolExecutor() as x: list(x.map(dessine, à_faire, chunksize=4))
    for k in vu:
        if k not in now and os.path.exists(os.path.join(OUT, k)): os.remove(os.path.join(OUT, k))
    os.makedirs(OUT, exist_ok=True)
    with open(LISTE, 'w') as f: json.dump(now, f, indent=0, sort_keys=True); f.write('\n')
    print(f'contour : {len(à_faire)} images refaites sur {len(now)}')
