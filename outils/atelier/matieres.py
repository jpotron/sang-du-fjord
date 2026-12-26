# Prépare les matières photo de Sang du Fjord (couleur, relief, rugosité, hauteur) avec les outils du moteur commun.
#   blender -b --factory-startup --python outils/atelier/matieres.py -- "<Jeu balai magique/assets>" "<jeu>/donnees/mat" "<Moteur commun>" "<Vertige/assets>"
# Sources : Poly Haven (CC0) et écorce EZ-Tree (MIT). Deux images par matière, voir l'en-tête de matieres.py du moteur commun.
import sys, os
SRC_, OUT_, MOTEUR, VERT = sys.argv[sys.argv.index('--') + 1:]; M_ = os.path.join(MOTEUR, 'outils', 'blender', 'matieres.py')
sys.argv = ['x', '--', SRC_, OUT_, 'aucune']; __file__ = M_; exec(compile(open(M_, encoding='utf-8').read(), M_, 'exec'))
def sortie(nom, c, n, r, qc, qd, gain=1., passe=.004):
    global ecrit; vrai = ecrit; ecrit = lambda k, a, q: vrai(k, a, qc if k.endswith('-c') else qd); sort(nom, c, n, r, 1024, qc, passe, gain); ecrit = vrai
c, n, a = trio('coast_sand_01'); sortie('boue', ton(creux(c, a, .8), .95, (.80, .74, .66)), n, a[..., 1], 80, 74, 1.25)
c, n, a = trio('forrest_ground_01'); sortie('herbe', ton(creux(c, a, .7), .85, (.86, .86, .70)), n, a[..., 1], 80, 66)
c, n = lit(VERT + '/roche.jpg', 1024), lit(VERT + '/roche-n.jpg', 1024); sortie('roche', ton(c, .8), n, np.full(c.shape[:2], .82, np.float32), 80, 72, 1.1)
c, n, a = trio('weathered_brown_planks'); sortie('planche', ton(creux(c, a), .80, (.98, 1, 1)), n, a[..., 1], 82, 72)
c = lit(EZ + '/5.jpeg', 1024); o = lit(EZ + '/4.jpeg', 1024)[..., :1]; sortie('ecorce', ton(c * (.45 + .55 * o), .72, (.92, .93, .90)), lit(EZ + '/6.jpeg', 1024), lit(EZ + '/7.jpeg', 1024)[..., 0], 78, 66)
c, n, a = trio('snow_02'); g = c.mean(2, keepdims=True); c = np.clip(.86 + (g - np.median(g)) * .55, 0, 1) * np.array([.985, .995, 1.02], np.float32); sortie('neige', np.clip(c, 0, 1), n, a[..., 1], 74, 66)
