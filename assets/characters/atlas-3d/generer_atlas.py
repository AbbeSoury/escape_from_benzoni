"""Fabrique les atlas des personnages pour le jeu 3D, à partir des sprites existants.

Le détourage d'origine a effacé une partie du short et des jambes, mais les couleurs
sont encore présentes sous la transparence : on les récupère, on retire les pixels
isolés, on rend le short (rouge brique) et le maillot (crème) lisibles, et on refait
un contour net. Les fichiers d'origine ne sont pas modifiés.

Usage, depuis la racine du dépôt : python3 assets/characters/atlas-3d/generer_atlas.py
Affiche le tableau CADRES à coller dans jeu3d/src/rendu/personnages.js.
"""
import json
import os
from collections import deque

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(ICI)
CONTOUR = (39, 20, 17)

PLANCHES = {
    'philippe': [('face', 'sprites/philippe_direction_front', None), ('dos', 'sprites/philippe_direction_back', None),
                 ('profil', 'sprites/philippe_direction_profile_left', None),
                 ('marche', 'animations/philippe_walk_%02d', 7), ('course', 'animations/philippe_run_%02d', 7),
                 ('geste', 'animations/philippe_gesture_%02d', 5)],
    'jacques': [('face', 'sprites/jacques_direction_front', None), ('dos', 'sprites/jacques_direction_back', None),
                ('profil', 'sprites/jacques_direction_profile_left', None),
                ('marche', 'animations/jacques_walk_%02d', 7), ('rire', 'animations/jacques_laugh_%02d', 5),
                ('lancer', 'animations/jacques_throw_%02d', 6)],
}


def composantes(m):
    h, w = m.shape
    vu = np.zeros_like(m, int)
    listes = []
    for y in range(h):
        for x in range(w):
            if m[y, x] and not vu[y, x]:
                n = len(listes) + 1
                vu[y, x] = n
                q, c = deque([(y, x)]), []
                while q:
                    a, b = q.popleft()
                    c.append((a, b))
                    for i in (-1, 0, 1):
                        for j in (-1, 0, 1):
                            p, r = a + i, b + j
                            if 0 <= p < h and 0 <= r < w and m[p, r] and not vu[p, r]:
                                vu[p, r] = n
                                q.append((p, r))
                listes.append(c)
    return listes


def boucher(m):
    """Remplit les trous fermés."""
    h, w = m.shape
    dehors = np.zeros_like(m)
    q = deque([(y, x) for y in range(h) for x in range(w) if (y in (0, h - 1) or x in (0, w - 1)) and not m[y, x]])
    for p in q:
        dehors[p] = True
    while q:
        y, x = q.popleft()
        for a, b in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= a < h and 0 <= b < w and not m[a, b] and not dehors[a, b]:
                dehors[a, b] = True
                q.append((a, b))
    return ~dehors


def dilater(m):
    r = m.copy()
    r[1:] |= m[:-1]; r[:-1] |= m[1:]; r[:, 1:] |= m[:, :-1]; r[:, :-1] |= m[:, 1:]
    return r


def nettoyer(chemin, grand):
    a = np.array(Image.open(chemin).convert('RGBA')).astype(int)
    a = np.pad(a, ((2, 2), (2, 2), (0, 0)))
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a[..., :3].max(2)
    # 1. Corps : tout ce qui se détache du fond brun presque noir, short compris.
    corps = (mx > 62) | ((mx > 40) & (b >= r - 3))
    buste = np.arange(a.shape[0])[:, None] < a.shape[0] * .7
    corps |= (a[..., 3] > 0) & buste  # les cheveux sombres étaient bien détourés
    if chemin.endswith('philippe_gesture_05.png'):
        corps[:, 41:] = False  # morceau d'une image voisine de la planche
    if chemin.endswith('jacques_throw_06.png'):
        corps[:12, :17] = corps[:20, :11] = False  # traits de vitesse collés aux cheveux
    comps = sorted(composantes(corps), key=len, reverse=True)
    m = np.zeros_like(corps)
    for y, x in comps[0]:
        m[y, x] = True
    cx = np.nonzero(m)[1]
    for c in comps[1:]:  # chaussures détachées, sous le corps
        ys = np.array([p[0] for p in c]); xs = np.array([p[1] for p in c])
        bas = np.nonzero(m)[0].max()
        if len(c) >= (40 if grand else 6) and ys.mean() > m.shape[0] * .72 and cx.min() - 1 <= xs.mean() <= cx.max() + 1:
            for y, x in c:
                m[y, x] = True
    # 2. Repère la ceinture : bande rouge saturée au milieu du corps.
    rouge = m & (r > 105) & (g < r * .42) & (b < r * .42)
    haut, bas = np.nonzero(m)[0].min(), np.nonzero(m)[0].max()
    H = bas - haut + 1
    zone = np.zeros_like(m); zone[haut + int(H * .62):haut + int(H * .86)] = True
    ly = np.nonzero((rouge & zone).sum(1) >= (18 if grand else 7))[0]
    ceinture = ly.max()
    # 3. Referme les jambes ligne par ligne entre la ceinture et les chaussures.
    m = boucher(m)
    out = a[..., :3].copy()
    genou = ceinture + max(1, round((bas - ceinture) * .5))
    cheville = bas - round(H * .085)
    lum = mx / 255
    for y in range(ceinture + 1, bas + 1):
        for x in range(m.shape[1]):
            if not m[y, x]:
                continue
            sombre = mx[y, x] < 105 or b[y, x] > r[y, x] * .75 and mx[y, x] < 150
            if not sombre:
                continue
            if y <= genou:    # short rouge brique
                k = .62 + .75 * lum[y, x]
                out[y, x] = np.clip(np.array((168, 50, 37)) * k * 1.12, 0, 255)
            elif y <= cheville:  # jambes
                k = .58 + .8 * lum[y, x]
                out[y, x] = np.clip(np.array((222, 128, 66)) * k, 0, 255)
    # 4. Maillot crème : le séparer de la peau, orangée.
    torse = np.zeros_like(m); torse[haut + int(H * .40):ceinture + 1] = True
    tissu = m & torse & (r > 150) & (b > r * .47)
    # taches isolées au milieu du tissu : elles se lisaient comme de la peau nue
    if not grand:
        for c in composantes(m & torse & ~tissu):
            ys = [p[0] for p in c]
            if len(c) <= 14 and min(ys) > haut + H * .5:
                voisins = [(y + i, x + j) for y, x in c for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))]
                if sum(tissu[v] for v in voisins if v not in c) >= .75 * len([v for v in voisins if v not in c]):
                    for y, x in c:
                        tissu[y, x] = True
                        out[y, x] = (236, 205, 165)
    ty = np.nonzero(tissu)
    if len(ty[0]):
        l = (out[ty] @ np.array((.3, .59, .11))) / 255
        cible = np.stack([l * 262, l * 255, l * 232], 1)
        out[ty] = np.clip(out[ty] * .22 + cible * .78 + 10, 0, 255)
    # 5. Contour net d'un pixel.
    bord = dilater(m) & ~m
    if grand:
        bord = dilater(m | bord) & ~m
    out[bord] = CONTOUR
    m2 = m | bord
    # dans le corps, le noir pur devient brun
    nuit = m2 & (out.max(2) < 30)
    out[nuit] = CONTOUR
    res = np.dstack([out, m2 * 255]).astype(np.uint8)
    ys, xs = np.nonzero(m2)
    res = res[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # centre horizontal : milieu du bassin
    lig = m2[ceinture - 2:ceinture + 1].any(0).nonzero()[0]
    centre = (lig.min() + lig.max()) / 2 - xs.min()
    return res, centre, ceinture - ys.min(), genou - ys.min()


def pas(img, centre, genou, cote, leve):
    """Vue de face ou de dos : lève une jambe, pour un pas."""
    r = img.copy()
    c = int(round(centre))
    x = slice(0, c) if cote < 0 else slice(c, None)
    morceau = img[genou:, x].copy()
    r[genou:, x] = 0
    h = morceau.shape[0]
    cible = r[genou - leve:genou - leve + h, x]
    plein = morceau[..., 3] > 0
    cible[plein] = morceau[plein]
    return r


def main():
    tout = {}
    for nom, liste in PLANCHES.items():
        cadres = []
        for anim, modele, n in liste:
            for i in range(1, (n or 1) + 1):
                f = os.path.join(BASE, nom, (modele % i if n else modele) + '.png')
                img, centre, ceinture, genou = nettoyer(f, n is None)
                cadres.append([anim, img, centre])
                if anim in ('face', 'dos'):
                    for cote in (-1, 1):
                        cadres.append([anim + 'Pas', pas(img, centre, genou, cote, 6), centre])
        L, x, y, h = 1024, 2, 2, 0
        pos = []
        for anim, img, centre in cadres:
            if x + img.shape[1] + 2 > L:
                x, y, h = 2, y + h + 3, 0
            pos.append((x, y)); x += img.shape[1] + 3; h = max(h, img.shape[0])
        A = np.zeros((256 if y + h + 2 <= 256 else 512, L, 4), np.uint8)
        d = {}
        for (anim, img, centre), (x, y) in zip(cadres, pos):
            A[y:y + img.shape[0], x:x + img.shape[1]] = img
            d.setdefault(anim, []).append([x, y, img.shape[1], img.shape[0], round(float(centre), 1)])
        Image.fromarray(A).save(os.path.join(ICI, nom + '_atlas.png'), optimize=True)
        tout[nom] = {'taille': [L, A.shape[0]], 'cadres': d}
    print(json.dumps(tout))


main()
