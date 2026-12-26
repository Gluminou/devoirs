# ART-02 : masques qui effacent les pointes des coupes courtes (brosse, mèche) qui dépassent au-dessus d'un chapeau.
# Les chapeaux ont été découpés sur la coupe au carré : avec une coupe courte, des pointes montent derrière le cône
# du chapeau de magicienne ou au bord du béret. Pour chaque chapeau fermé et chaque coupe courte, le masque couvre,
# colonne par colonne, ce qui est au-dessus du haut du chapeau (quelques pixels de marge sur les côtés).
# Sortie : art/perso/item/<clé>-cut-<coupe>.webp (noir + alpha, comme les -cut.webp), lus par newlook.js (CUTH).
#
#   python3 tools/cut-courte.py            (depuis la racine du dépôt)
import numpy as np
from PIL import Image, ImageFilter

P = 'art/perso/'
HATS = ['maths-e1', 'dictee-e4', 'geo-e2', 'science-e5', 'lecture-e3']  # chapeaux qui couvrent le haut de la tête
SHORT = ['brosse', 'meche',
         # ART-33 : les coupes dessinées en code (tools/coiffures.py), garçon puis fille
         'ras', 'boucles-courtes', 'banane', 'crete', 'bol', 'mi-longs', 'afro', 'locks', 'nattes', 'macarons', 'chignon', 'pompons', 'pixie']
SIDE = 8     # marge sur les côtés : une pointe juste à côté du bord du chapeau est effacée aussi
# Coupes plus larges que la tête : effacer colonne par colonne y laisserait des morceaux de cheveux de chaque côté.
# Sous un chapeau à larges bords, tout ce qui dépasse au-dessus du bord disparaît ; les autres chapeaux se posent
# entre les macarons ou les pompons, sans rien effacer.
LARGE = ['afro', 'macarons', 'pompons']
HAUTE = ['banane', 'crete', 'chignon']  # coupes qui montent plus haut que la calotte du chapeau à hélice
BRIM = ['maths-e1', 'geo-e2']
BELOW = 3    # le masque descend un peu sous le haut du chapeau, caché par son contour


def alpha(f):
    return np.array(Image.open(f).convert('RGBA'))[..., 3]


import os
used = {}
for k in HATS:
    lay = [f for f in ('over-fixed', 'over-hair', 'over-skin')]
    hat = None
    for l in lay:
        try:
            a = alpha(f'{P}item/{k}-{l}.webp') > 40
        except FileNotFoundError:
            continue
        hat = a if hat is None else hat | a
    H, W = hat.shape
    cols = np.where(hat.any(0))[0]
    top = np.full(W, -1)
    for x in cols:
        top[x] = np.argmax(hat[:, x])
    # colonnes voisines (marge) : le haut le plus bas des colonnes proches, pour ne rien effacer sous le chapeau
    lim = np.full(W, -1)
    for x in range(W):
        near = top[max(0, x - SIDE):x + SIDE + 1]
        near = near[near >= 0]
        if len(near):
            lim[x] = near.min() if top[x] < 0 else top[x]
    ys = np.arange(H)[:, None]
    m = (ys < (lim[None, :] + BELOW)) & (lim[None, :] >= 0)
    for h in SHORT:
        # fille et garçon (art/perso/s/) : même tête, fichiers à peine différents, on prend les deux
        hair = sum((alpha(f'{P}{b}{h}-{l}.webp') > 10).astype(int) for b in ('', 's/') for l in ('hair', 'fixed')
                   if os.path.exists(f'{P}{b}{h}-{l}.webp')) > 0
        cut = m & hair
        if h in HAUTE and k == 'science-e5':  # rien non plus entre l'hélice et la calotte
            for x in cols:
                d = np.flatnonzero(np.diff(np.concatenate([[0], hat[:, x].astype(int), [0]])))
                calotte = max(zip(d[::2], d[1::2]), key=lambda r: r[1] - r[0])[0]
                cut[:calotte + BELOW, x] |= hair[:calotte + BELOW, x]
        if h in LARGE or h in HAUTE and k in BRIM:
            # hauteur du bord : le bas du chapeau, colonne par colonne, prolongé tel quel à l'extérieur
            bot = np.array([H - 1 - np.argmax(hat[::-1, x]) if top[x] >= 0 else -1 for x in range(W)])
            bot[:cols[0]], bot[cols[-1] + 1:] = bot[cols[0]], bot[cols[-1]]
            cut = ((ys < bot[None, :]) & ~hat & hair) if k in BRIM else np.zeros_like(hair)
        f = f'{P}item/{k}-cut-{h}.webp'
        if cut.sum() < 50:  # rien qui dépasse : pas de fichier
            if os.path.exists(f):
                os.remove(f)
            continue
        used.setdefault(k, []).append(h)
        img = Image.fromarray((cut * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))
        out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        out.putalpha(img)
        out.save(f, 'WEBP', lossless=True)
        print(k, h, int(cut.sum()), 'pixels effacés')
print('À recopier dans newlook.js : const CUTH=' + str(used).replace(' ', '').replace("'", '"') + ';')
