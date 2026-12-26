# Prépare les ciels de Sang du Fjord à partir de photos à grande plage de lumière (Poly Haven, CC0).
#   blender -b --factory-startup --python outils/atelier/cieux.py -- "<dossier hdri>" "<jeu>/donnees/mat"
# Image : 360 degrés en largeur ; en hauteur, du zénith (haut) à 6 degrés sous l'horizon (bas). Valeur rangée : racine de c/(1+c) ; le soleil est au milieu de l'image.
import bpy, sys, os, numpy as np
SRC, OUT = sys.argv[sys.argv.index('--') + 1:]
for nom, fic, k in (('ciel-soir', 'belfast_sunset_puresky.hdr', 1.), ('ciel-nues', 'kloofendal_48d_partly_cloudy_puresky.hdr', 1.)):
    im = bpy.data.images.load(os.path.join(SRC, fic)); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); a = a.reshape(h, w, 4)[::-1, :, :3]
    l = a.mean(2); j, i = np.unravel_index(np.argmax(l), l.shape); print('CIEL', nom, w, h, 'soleil u', round(i / w, 4), 'hauteur', round(90 - 180 * j / h, 1), 'max', l.max(), 'médiane haut', np.median(l[:h // 2]), 'horizon', a[int(h * .49)].mean(0), flush=True)
    a = np.roll(a, w // 2 - i, 1); N = 1024; H = int(round(h * 96 / 180)); b = a[:H]; med = np.median(b[:h // 2].mean(2)); b = b * (.45 / med) * k
    y = (np.arange(N) + .5) / N * H - .5; y0 = np.clip(np.floor(y).astype(int), 0, H - 1); y1 = np.minimum(y0 + 1, H - 1); f = (y - y0)[:, None, None]; c = b[y0] * (1 - f) + b[y1] * f
    if w > 4096: c = c.reshape(N, 4096, w // 4096, 3).mean(2)
    c = np.sqrt(c / (1 + c)); o = bpy.data.images.new(nom, c.shape[1], N); o.colorspace_settings.name = 'Non-Color'; p = np.ones((N, c.shape[1], 4), np.float32); p[..., :3] = c[::-1]; o.pixels.foreach_set(p.ravel())
    o.file_format = 'WEBP'; o.filepath_raw = os.path.join(OUT, nom + '.webp'); o.save(quality=88); print('ECRIT', nom, c.shape, os.path.getsize(o.filepath_raw) >> 10, 'Ko', flush=True); bpy.data.images.remove(o)
