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
SHORT = ['brosse', 'meche']
SIDE = 8     # marge sur les côtés : une pointe juste à côté du bord du chapeau est effacée aussi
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
        hair = sum((alpha(f'{P}{b}{h}-{l}.webp') > 10).astype(int) for b in ('', 's/') for l in ('hair', 'fixed')) > 0
        cut = m & hair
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
