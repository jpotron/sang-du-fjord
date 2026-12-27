# python3 outils/logo.py serree.png moyenne.png large.png  (photos faites par outils/logo.js) -> icones/, image de l'application Android, vignette du catalogue si son dossier est à côté
import sys, os, cv2, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def eclat(a): # un peu plus de contraste et de netteté : l'icône se regarde en petit
    f = a.astype('f4') / 255; g = f.mean(2, keepdims=True); f = g + (f - g) * 1.08; f = np.clip((f - .025) * 1.12, 0, 1) ** .92; f = f * f * (3 - 2 * f) * .35 + f * .65
    h, w = f.shape[:2]; y, x = np.mgrid[0:h, 0:w]; v = 1 - .42 * np.clip(np.hypot(x / w - .5, y / h - .45) * 1.5 - .35, 0, 1)[..., None] ** 1.4; return np.clip(f * v * 255, 0, 255).astype(np.uint8)
def taille(a, n):
    b = cv2.resize(a, (n, n), interpolation=cv2.INTER_AREA); f = cv2.GaussianBlur(b, (0, 0), .8); return cv2.addWeighted(b, 1.45, f, -.45, 0)
if __name__ == '__main__':
    s, m, l = [eclat(cv2.imread(f)) for f in sys.argv[1:4]]; I = R + '/icones/'
    cv2.imwrite(I + 'icone-192.png', taille(s, 192)); cv2.imwrite(I + 'icone-512.png', taille(s, 512)); cv2.imwrite(I + 'icone-masque-512.png', taille(m, 512)); cv2.imwrite(R + '/android/res/drawable-nodpi/scene.png', taille(l, 432))
    for c in ('/../Catalogue de jeux/icones/', '/../mes-jeux/icones/'):
        if os.path.isdir(R + c): cv2.imwrite(R + c + 'sang.webp', taille(s, 384), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print('icônes faites')
