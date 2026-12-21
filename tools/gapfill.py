# Garde-robe (ART-10) : les objets du dos ont été découpés sur la coupe au carré. Avec une coiffure qui laisse ce carré
# vide (brosse, mèche : headgap ; queue de cheval : gap-queue), on efface ce qui flottait là, et pour les objets qui
# passent derrière la tête (ailes, jetpack) on bouche le trou laissé par le carré : enveloppe convexe de chaque morceau,
# couleur des pixels voisins, trait foncé au bord. Écrit art/perso/[s/]item/<objet>-under-fixed-<suffixe>.webp.
#   python3 tools/gapfill.py headgap g maths-e8 science-e10
#   python3 tools/gapfill.py gap-queue q maths-e8 science-e10
import numpy as np,sys
from PIL import Image
from scipy import ndimage
from scipy.spatial import ConvexHull
from PIL import ImageDraw
def convex_hull_image(c):
  ys,xs=np.nonzero(c);P=np.c_[xs,ys];h=ConvexHull(P);im=Image.new('L',(c.shape[1],c.shape[0]),0);ImageDraw.Draw(im).polygon([tuple(map(int,P[v])) for v in h.vertices],fill=1);return np.array(im)>0
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art','perso')+'/'
MASK,SUF=sys.argv[1],sys.argv[2]
gap=np.array(Image.open(R+MASK+'.webp').convert('RGBA'))[...,3]>128
OUT=np.array([0x2B,0x1E,0x3F],float)
for d,k in [(a,b) for a in ['','s/'] for b in sys.argv[3:]]:
  src=f'{R}{d}item/{k}-under-fixed.webp';im=np.array(Image.open(src).convert('RGBA')).astype(float)
  im[gap]=0                                   # what headgap erases today
  M=im[...,3]>128;lb,n=ndimage.label(M);hull=np.zeros_like(M)
  for i in range(1,n+1):
    c=lb==i
    if c.sum()<800:continue
    hull|=convex_hull_image(c)
  near=ndimage.binary_dilation(gap,iterations=6)
  fill=hull&~M&near
  lum=im[...,:3]@[.299,.587,.114];S=ndimage.binary_erosion(M,iterations=5)&(lum>110)
  _,(iy,ix)=ndimage.distance_transform_edt(~S,return_indices=True)
  out=im.copy();out[fill]=im[iy[fill],ix[fill]];out[fill,3]=np.maximum(im[iy[fill],ix[fill],3],200)
  for ch in range(3):
    f=ndimage.median_filter(out[...,ch],11);out[...,ch]=np.where(fill,f,out[...,ch])
  # dark outline where the filled part meets nothing
  A=M|fill;edge=A&~ndimage.binary_erosion(A,iterations=4)&ndimage.binary_dilation(fill,iterations=1)
  out[edge,:3]=OUT;out[edge,3]=255
  dst=f'{R}{d}item/{k}-under-fixed-{SUF}.webp'
  Image.fromarray(out.astype(np.uint8)).save(dst,lossless=True);print(dst,int(fill.sum()),int(edge.sum()))
