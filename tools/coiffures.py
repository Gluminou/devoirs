# Coiffures dessinées en code (ART-33, Glums 26/12) : 8 coupes de garçon et 5 de fille, ajoutées aux 7 premières.
# Chaque coupe est un dessin SVG posé sur la figure de la coupe « brosse » (tête, corps et habits inchangés), puis
# séparé en cinq calques recolorables, comme les autres coiffures : peau, cheveux, habit (gris), fixe, reflets.
# Sortie : art/perso/s/<coupe>-*.webp pour un garçon (T-shirt et short), art/perso/<coupe>-*.webp pour une fille (robe).
#
#   python3 tools/coiffures.py [coupe ...]     (depuis la racine du dépôt ; Pillow, numpy et Google Chrome)
#
# Puis, si une silhouette a changé : python3 tools/cut-courte.py (chapeaux), et changer PERSO_V dans newlook.js.
import math,base64,io,sys,subprocess,os,re,tempfile
from PIL import Image
import numpy as np
P='art/perso/s/'
COV=0      # 1 : ombres à plat, pour mesurer ce que couvre chaque couleur
LITE='#fff' # couleur des reflets, None : sans reflets
INK='#1C1130';SW=10
def b64(i):
    b=io.BytesIO();i.save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def base(sk,of,girl=False):
    o=Image.new('RGBA',(740,854))
    for k,c in (('skin',sk),('dress',of),('fixed',None),('light',None)):
        if k=='light' and not LITE:continue
        a=np.array(Image.open((P[:-2] if girl else P)+f'brosse-{k}.webp').convert('RGBA')).astype(float)
        if c and COV:a[...,:3]=255
        if k=='light' and LITE!='#fff':a[...,:3]=0
        if c:a[...,:3]*=np.array([int(c[i:i+2],16) for i in(1,3,5)])/255
        if k in('fixed','light'):
            m=np.ones(a.shape[:2],bool);m[:308]=False
            if k=='fixed':m[276:308,262:450]=True
            m[300:336,205:236]=False;m[300:336,488:516]=False
            m[290:398,150:217]=False;m[290:398,506:570]=False
            a[...,3]*=m
        if k=='skin':
            a[:200,:,3]=0
            a[205:276,232:486,:3]=np.array([int(sk[i:i+2],16) for i in(1,3,5)]);a[276:284,232:486][a[276:284,232:486][...,3]>0]=[int(sk[i:i+2],16) for i in(1,3,5)]+[255]
            a[:,:215,3][290:398]=0;a[:,507:,3][290:398]=0
        o.alpha_composite(Image.fromarray(a.astype('uint8')))
    return b64(o)
def scal(pts,k=.62,sw=1):
    s=f'M{pts[0][0]} {pts[0][1]}';x,y=pts[0]
    for u,v in pts[1:]:
        r=math.hypot(u-x,v-y)*k;s+=f' A{r:.1f} {r:.1f} 0 0 {sw} {u} {v}';x,y=u,v
    return s
def add(pts,k,sw,first=False):
    return scal(pts,k,sw).split(' ',2)[2] if not first else scal(pts,k,sw)
def ring(cx,cy,rx,ry,a0,a1,n):
    return [(round(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)),1),round(cy+ry*math.sin(math.radians(a0+(a1-a0)*i/n)),1)) for i in range(n+1)]
HEAD='M221 336 C214 215 262 140 361 140 C460 140 510 215 501 336'
C={}
# front: closed path ; back: closed path behind the head ; shade: areas (clipped to the hair) ; lines: strokes ; hi: highlight strokes ; dots
o=[(214,306),(190,262),(192,212),(222,168),(272,136),(332,118),(394,118),(450,138),(500,170),(530,214),(532,262),(508,306)]
i=[(498,262),(456,244),(410,254),(362,240),(312,254),(266,244),(224,264)]
C['boucles-courtes']=dict(n='Bouclés courts',front=scal(o,.6)+' L498 262 '+add(i,.62,1)+' Z',
 shade='M224 264 '+add([(224,264),(266,244),(312,254),(362,240),(410,254),(456,244),(498,262)],.62,0)+' L498 228 Q361 200 224 230 Z M508 306 L532 262 L530 214 L512 196 Q516 250 494 270 Z',
 lines=['M262 178 q-26 4 -22 26 q6 14 20 4','M330 156 q-24 8 -14 28 q10 10 20 0','M404 158 q26 4 20 26 q-8 12 -20 2','M468 190 q24 10 14 30 q-10 10 -18 0','M296 214 q18 -14 30 4','M388 214 q14 -16 30 0','M222 226 q-10 14 2 24'],
 hi=['M206 212 Q220 172 276 148 Q306 132 334 130'],dots=[(236,190,12,6,-40)])
a=ring(361,232,196,172,142,398,15)
C['afro']=dict(n='Afro',back=scal(a,.56)+' Z',front=scal(ring(361,232,196,172,176,364,11),.56)+' L501 300 Q498 238 440 226 Q361 212 282 226 Q224 238 221 300 L165 244 Z',nofrontstroke=1,
 edge='M221 330 C218 246 252 224 300 220 Q361 214 422 220 C470 224 504 246 501 336',
 shade='M501 300 Q498 238 440 226 Q361 212 282 226 Q224 238 221 300 L214 280 Q226 212 290 206 Q361 194 432 206 Q500 214 512 300 Z M540 330 Q584 250 540 160 Q600 200 566 330 Z',
 lines=['M250 150 q14 -14 28 0','M330 108 q14 -14 28 0','M410 120 q14 -14 28 0','M476 172 q14 -14 28 0','M290 180 q14 -14 28 0','M388 172 q14 -14 28 0','M212 214 q14 -14 28 0','M196 280 q12 -12 24 0','M506 246 q12 -12 24 0'],
 hi=['M178 214 Q186 150 252 104 Q290 82 330 76'],dots=[(212,168,16,8,-48),(236,140,6,4,-40)])
C['bol']=dict(n='Coupe au bol',front='M196 338 C176 200 238 112 361 112 C484 112 546 200 526 338 Q512 346 498 336 L496 254 Q361 272 226 254 L224 336 Q210 346 196 338 Z',
 shade='M226 254 Q361 272 496 254 L496 232 Q361 252 226 232 Z M498 340 L496 270 Q520 210 486 160 Q560 220 530 346 Z',
 lines=['M300 212 Q292 236 293 258','M432 212 Q438 236 436 258','M344 116 Q352 134 376 138'],
 hi=['M208 262 Q208 166 296 132 Q326 122 344 122'],dots=[(262,176,17,8,-42),(290,154,6,5,-30)])
C['crete']=dict(n='Crête',front='M214 314 L208 262 C206 222 224 192 258 178 C250 156 252 138 262 122 L280 134 C282 106 296 84 318 68 L330 94 C346 72 372 58 402 56 L402 84 C424 76 446 80 462 92 L450 114 C466 124 474 146 464 176 C500 194 516 224 514 262 L508 314 L496 310 L490 262 Q474 236 448 232 C440 248 424 256 408 258 L406 240 C392 254 372 262 352 260 L352 242 C334 252 312 254 296 246 L300 230 Q288 236 276 234 Q246 240 232 262 L226 312 Z',
 shade='M208 262 C206 222 224 192 258 178 L276 234 Q246 240 232 262 L226 318 L212 318 Z M464 176 C500 194 516 224 514 262 L508 318 L494 314 L490 262 Q474 236 448 232 Z M276 234 L300 230 L296 246 C312 254 334 252 352 242 L352 260 C372 262 392 254 406 240 L408 258 C424 256 440 248 448 232 L446 206 C420 224 340 232 276 210 Z',
 lines=['M258 178 Q258 212 276 234','M464 176 Q464 208 448 232','M316 112 Q302 146 312 182','M368 98 Q350 140 358 180','M420 108 Q404 142 408 176'],
 hi=['M268 146 L288 156 Q292 122 310 98'],dots=[(286,186,13,7,-60)])
C['mi-longs']=dict(n='Mi-longs décoiffés',back='M204 240 C178 300 176 350 186 392 L170 412 L198 414 C202 432 214 444 232 452 L240 434 L482 434 L492 452 C508 444 520 432 524 414 L552 412 L536 392 C546 350 544 300 518 240 Z',backdark=1,
 front='M190 392 C166 330 168 226 214 172 C244 134 292 116 340 114 L326 94 Q358 92 380 112 L388 96 Q408 104 414 118 C450 124 482 142 504 168 C554 224 556 330 532 392 L522 366 L508 384 C502 340 506 292 488 264 C456 252 424 230 404 192 C388 238 330 270 258 264 L274 244 C238 264 222 296 214 384 L200 366 Z',
 shade='M258 264 C330 270 388 238 404 192 C424 230 456 252 488 264 L484 238 C450 226 424 200 408 158 C388 214 330 246 274 244 Z M532 392 L522 366 L508 384 C502 340 506 292 494 266 Q532 236 504 176 Q572 250 532 392 Z',
 lines=['M404 192 Q408 156 394 130','M240 216 Q212 244 206 298','M490 214 Q518 246 518 300','M330 226 Q356 208 366 184'],
 hi=['M190 280 Q188 212 230 170 Q280 130 344 126'],dots=[(252,184,17,8,-42),(280,162,6,5,-30)])
C['banane']=dict(n='En arrière',front='M212 316 L206 250 C204 214 212 196 226 180 C206 120 262 66 340 78 C420 58 520 92 508 168 L520 200 C524 228 520 270 512 316 L496 314 L490 256 Q480 224 446 218 C380 236 300 226 262 206 Q234 224 232 256 L226 314 Z',
 shade='M446 218 C380 236 300 226 262 206 L250 190 C310 208 390 210 462 184 L496 230 Q480 222 446 218 Z M206 250 L212 320 L226 316 L232 256 Q234 224 262 206 L236 196 Q208 214 206 250 Z M520 200 L514 320 L494 316 L490 256 Q480 224 446 218 L480 196 Z',
 lines=['M262 206 Q240 194 226 180','M446 218 Q486 200 508 168','M286 184 Q280 136 326 112','M346 190 Q344 142 392 112','M410 180 Q418 144 452 126'],
 hi=['M236 162 Q232 106 290 92 Q316 86 338 92'],dots=[(262,140,15,7,-62)])
C['ras']=dict(n='Très courts',front='M214 316 L208 268 C204 184 262 132 361 132 C460 132 518 184 514 268 L508 316 L496 312 L492 262 L470 236 Q361 214 252 236 L230 262 L226 312 Z',
 shade='M208 262 C206 230 214 210 226 194 L252 236 L230 262 L226 318 L212 318 Z M514 262 C516 230 508 210 496 194 L470 236 L492 262 L496 318 L510 318 Z',
 lines=[],hi=['M222 220 Q234 168 300 150 Q330 143 350 143'],dots=[(270,186,15,7,-38),(296,170,6,4,-30)])
def lock(x,y,l,w=17,t=0):
    return f'<g transform="rotate({t} {x} {y})"><path d="M{x-w} {y} L{x-w} {y+l} A{w} {w} 0 0 0 {x+w} {y+l} L{x+w} {y} Z" fill="HAIR" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/><path d="M{x-w+7} {y+l*.45} q{w-7} 9 {2*w-14} 0 M{x-w+7} {y+l*.85} q{w-7} 9 {2*w-14} 0" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/></g>'
C['locks']=dict(n='Petites locks',front='M202 232 C202 150 262 112 361 112 C460 112 520 150 520 232 Q500 206 480 200 Q361 176 242 200 Q222 206 202 232 Z',
 extra=''.join(lock(x,y,l,18,t) for x,y,l,t in [(212,204,92,6),(510,204,92,-6),(240,186,66,5),(482,186,66,-5),(276,178,58,3),(446,178,58,-3),(312,174,62,1),(410,174,62,-1),(361,172,58,0)]),
 shade='',lines=['M294 128 Q278 150 276 178','M341 116 Q328 146 328 176','M384 116 Q396 146 394 176','M431 128 Q444 150 446 178','M246 150 Q228 170 224 200','M478 150 Q494 170 498 200'],
 over=1,hi=['M222 196 Q238 150 292 134'],dots=[(306,152,6,11,14)])
CAP='M196 322 C174 210 244 132 355 132 C380 132 402 140 418 152 C486 158 536 222 526 322 L509 318 L506 288 C462 276 428 250 415 214 C400 240 360 272 300 272 L308 238 C280 264 246 280 212 288 L212 318 Z'
CAPS='M212 288 C246 280 280 264 308 238 L302 250 L300 272 C360 272 400 240 415 214 C428 250 462 276 506 288 L503 268 C462 256 430 226 416 188 C396 226 356 254 312 252 L314 220 C280 246 246 262 212 268 Z M526 322 L506 318 L506 288 Q528 230 488 170 Q560 220 526 322 Z'
SLICK='M208 318 C188 196 262 134 361 134 C460 134 534 196 514 318 L498 300 C496 246 440 214 361 214 C282 214 226 246 224 300 Z'
SLICKS='M224 300 C226 246 282 214 361 214 C440 214 496 246 498 300 L500 262 C486 220 430 194 361 194 C292 194 236 220 222 262 Z M514 318 L498 300 Q524 230 480 166 Q552 220 514 318 Z'
PINK='#F0559A'
ST=f'stroke="{INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"'
def tie(x,y,rx=20,ry=12,r=0):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({r} {x} {y})" fill="{PINK}" {ST}/>'
def glint(x,y,a,b,r):return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" transform="rotate({r} {x} {y})" fill="LITE" fill-opacity=".6"/>'
def bun(x,y,r,m=1):
    q=f'<circle cx="{x}" cy="{y}" r="{r}" fill="HAIR"/><path d="M{x+r*.55} {y-r*.83} A{r} {r} 0 0 1 {x-r*.3} {y+r*.95} A{r*1.15} {r*1.15} 0 0 0 {x+r*.55} {y-r*.83} Z" fill="SHADE"/><circle cx="{x}" cy="{y}" r="{r}" fill="none" {ST}/>'
    q+=f'<path d="M{x-r*.5} {y+r*.3} Q{x-r*.1} {y-r*.55} {x+r*.5} {y-r*.2} M{x-r*.05} {y+r*.45} Q{x+r*.2} {y+r*.05} {x+r*.55} {y+r*.2}" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    return q+glint(x-r*.5,y-r*.42,r*.22,r*.12,-45)
def puff(x,y,r,a):
    p=scal(ring(x,y,r,r,a,a+360,11),.58)+' Z'
    q=f'<path d="{p}" fill="HAIR"/><path d="{p}" fill="none" {ST}/>'
    for u,v in ((-.35,-.1),(.15,-.4),(.2,.2),(-.2,.42)):q+=f'<path d="M{x+u*r-11:.0f} {y+v*r:.0f} q11 -12 22 0" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    return q+glint(x-r*.5,y-r*.52,11,6,-45)
def braid(x,y,m):
    q=f'<path d="M{x-17} {y+116} Q{x-26} {y+136} {x-m*7} {y+152} Q{x+24} {y+136} {x+17} {y+116} Z" fill="HAIR" {ST}/>'+tie(x,y+114,20,10)
    for i in (2,1,0):
        yy=y+i*36;w=28-i*2.5
        q+=f'<path d="M{x} {yy+39} C{x-w-7} {yy+30} {x-w-7} {yy-7} {x-w*.5} {yy-7} Q{x} {yy-7} {x} {yy+9} Q{x} {yy-7} {x+w*.5} {yy-7} C{x+w+7} {yy-7} {x+w+7} {yy+30} {x} {yy+39} Z" fill="HAIR" {ST}/><path d="M{x} {yy+9} L{x} {yy+25}" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    return q+glint(x-14,y+12,5,9,20)+tie(x+m*6,y-8,17,11,-m*28)
capd=dict(girl=1,front=CAP,shade=CAPS,lines=[],hi=['M208 262 Q206 172 296 150 Q330 144 352 144'],dots=[(258,196,16,8,-42),(284,176,6,5,-30)])
C['nattes']=dict(capd,n='Deux nattes',post=braid(196,396,1)+braid(526,396,-1))
C['macarons']=dict(capd,n='Deux chignons',pre=bun(228,136,54)+bun(494,136,54),mid=tie(256,166,24,11,-42)+tie(470,168,24,11,42),dots=[(250,212,16,8,-42)],hi=['M208 262 Q208 220 226 196'])
C['chignon']=dict(girl=1,n='Chignon haut',front=SLICK,shade=SLICKS,pre=bun(361,90,60),mid=tie(361,140,38,12),lines=['M300 156 Q264 180 250 218','M422 156 Q458 180 472 218'],hi=['M212 254 Q218 190 284 160'],dots=[(262,190,13,7,-42)])
C['pompons']=dict(girl=1,n='Deux pompons',front=SLICK,shade=SLICKS,pre=puff(178,150,78,10)+puff(544,150,78,10),mid=tie(226,192,26,12,-52)+tie(496,192,26,12,52),lines=['M361 138 Q356 176 361 210','M286 156 Q262 186 262 224','M436 156 Q460 186 460 224'],hi=['M278 152 Q306 144 338 144'],dots=[(312,166,12,6,-18)])
C['pixie']=dict(girl=1,n='Courts avec barrette',front='M200 338 L190 312 C168 206 240 126 356 126 C392 126 420 134 440 150 L462 140 L460 162 C518 190 544 246 528 312 L518 340 L506 318 L494 326 L496 262 C450 250 420 226 402 190 C376 236 312 262 238 260 L252 244 C234 256 226 276 226 326 L214 316 Z',
 shade='M238 260 C312 262 376 236 402 190 C420 226 450 250 496 262 L496 240 C452 226 426 200 404 162 C376 212 316 240 252 244 Z M518 344 L494 330 L496 262 Q524 220 478 172 Q560 230 518 344 Z',
 lines=['M402 190 Q404 162 392 142','M300 214 Q340 198 360 172'],hi=['M204 262 Q204 170 292 146 Q324 138 346 138'],dots=[(252,194,16,8,-42),(280,172,6,5,-30)],
 post=f'<g transform="rotate(38 462 212)"><rect x="432" y="201" width="60" height="21" rx="10" fill="{PINK}" {ST}/><circle cx="446" cy="211" r="3.5" fill="LITE" fill-opacity=".7"/></g>')
def mul(c,k):
    if COV:k=1
    return '#%02x%02x%02x'%tuple(int(int(c[i:i+2],16)*k) for i in(1,3,5))
def svg(k,hc='#4A3020',sk='#F1C7A1',of='#3D8BF2',w=740,view='0 0 740 854'):
    d=C[k];u=k+hc[1:]+sk[1:];S=mul(hc,.75);b=base(sk,of,d.get('girl'));st=f'stroke="{INK}" stroke-width="{SW}" stroke-linejoin="round" stroke-linecap="round"'
    s=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" viewBox="{view}"><defs><clipPath id="h{u}"><path d="{d["front"]}"/></clipPath><clipPath id="f{u}"><path d="{HEAD} Z"/></clipPath></defs>'
    R=lambda q:q.replace('HAIR',hc).replace('SHADE',S)
    s+=R(d.get('pre',''))
    if d.get('back'):s+=f'<path d="{d["back"]}" fill="{S if d.get("backdark") else hc}" {st}/>'
    ear=lambda x,q:f'<ellipse cx="{x}" cy="343" rx="35" ry="37" fill="{sk}" {st}/><ellipse cx="{x+q*2}" cy="344" rx="13" ry="18" fill="{mul(sk,.86)}"/>'
    s+=ear(214,-1)+ear(508,1)+f'<path d="M221 330 L501 330 L496 390 L228 390 Z" fill="{sk}"/>'
    s+=f'<image href="{b}" width="740" height="854"/><path d="{HEAD} Z" fill="{sk}"/>'
    s+=f'<image href="{b}" width="740" height="854"/>'
    s+=f'<path d="M224 372 C218 340 219 280 226 240 M498 372 C504 340 503 280 496 240" fill="none" {st}/>'
    if not d.get('edge'):s+=f'<g clip-path="url(#f{u})"><path d="{d["front"]}" transform="translate(4 13)" fill="{mul(sk,.86)}"/></g><image href="{b}" width="740" height="854" clip-path="url(#b{u})"/><clipPath id="b{u}"><rect x="258" y="274" width="196" height="40"/></clipPath>'
    else:s+=f'<path d="{d["edge"]}" transform="translate(0 0)" fill="none" stroke="{mul(sk,.86)}" stroke-width="26" clip-path="url(#f{u})"/><path d="M224 372 C218 340 219 300 224 275 M498 372 C504 340 503 300 498 275" fill="none" {st}/>'
    F=f'<path d="{d["front"]}" fill="{hc}"/><g clip-path="url(#h{u})"><path d="{d["shade"]}" fill="{S}"/></g>'
    s+=F
    if d.get('extra') :s+=d['extra'].replace('HAIR',hc)
    if d.get('nofrontstroke'):s+=f'<path d="{d["edge"]}" fill="none" {st}/><path d="{d["back"].replace(" Z","")}" fill="none" {st}/>'
    else:
        if d.get('over'):s+=f'<path d="{d["front"]}" fill="{hc}" stroke="none"/><path d="M196 224 C202 150 262 112 361 112 C460 112 520 150 526 224" fill="none" {st}/>'
        else:s+=f'<path d="{d["front"]}" fill="none" {st}/>'
    s+=''.join(f'<path d="{l}" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>' for l in d['lines'])
    s+=''.join(f'<path d="{l}" fill="none" stroke="LITE" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/>' for l in d['hi'])
    s+=''.join(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b_}" transform="rotate({r} {x} {y})" fill="LITE" fill-opacity=".6"/>' for x,y,a,b_,r in d['dots'])
    s+=R(d.get('mid',''))+R(d.get('post',''))
    s+='</svg>'
    return s.replace('="LITE"',f'="{LITE or "none"}"')
GARCON=['ras','boucles-courtes','banane','crete','bol','mi-longs','afro','locks']
FILLE=['nattes','macarons','chignon','pompons','pixie']
def page(k):
    """Cinq rendus de la coupe côte à côte : couleurs, noir, couvertures à plat, reflets blancs, reflets noirs."""
    global COV,LITE
    N='#000000';T=('#00ff00','#ff0000','#0000ff');v=[] # cheveux vert, peau rouge, habit bleu
    for COV,LITE,c in ((0,None,T),(0,None,(N,N,N)),(1,None,T),(0,'#fff',(N,N,N)),(0,'#000',(N,N,N))):v.append(svg(k,*c))
    COV=0;LITE='#fff'
    # les identifiants de découpe se répètent d'un rendu à l'autre : un numéro par rendu
    v=[re.sub(r'(id="|url\(#)([hfb])',lambda m,i=i:f'{m[1]}r{i}{m[2]}',x) for i,x in enumerate(v)]
    return v
def rendu(v):
    with tempfile.TemporaryDirectory() as d:
        open(d+'/p.html','w').write('<meta charset=utf-8><body style="margin:0;display:flex">'+''.join(v))
        subprocess.run([os.environ.get('CHROME','google-chrome'),'--headless','--no-sandbox','--hide-scrollbars','--default-background-color=00000000','--force-device-scale-factor=1',f'--window-size={740*len(v)},854','--screenshot='+d+'/p.png','file://'+d+'/p.html'],capture_output=True,timeout=90)
        a=np.array(Image.open(d+'/p.png').convert('RGBA')).astype(float)/255
    a[...,:3]*=a[...,3:]
    return [a[:,i*740:(i+1)*740] for i in range(len(v))]
def voisin(g,r=3):
    """le plus grand voisin à r pixels"""
    p=np.pad(g.astype(float),r);h,w=g.shape
    p=np.max([p[:,r+x:r+x+w] for x in range(-r,r+1)],0);return np.max([p[r+y:r+y+h] for y in range(-r,r+1)],0)
def calques(v):
    col,noir,cov,l1,l0=rendu(v);T=noir[...,3];n0=noir[...,:3]
    W=np.clip(col[...,:3]-n0,0,1);C=np.clip(cov[...,:3]-n0,0,1);af=np.clip(T-C.sum(2),0,1)
    af[af<.03]=0;af[af>.97]=1;out={}
    for i,nom in enumerate(('skin','hair','dress')):
        c=C[...,i];g=np.where(c>.6,W[...,i]/np.maximum(c,.01),0)
        for _ in range(4): # au bord du trait, la teinte du voisin
            g=np.where(g>0,g,voisin(g,1))
        a=np.where(c>.02,np.clip(c/np.maximum(1-af,.02),0,1),0);a[a>.97]=1
        # petits trous entre l'aplat et le trait (figure d'origine) : l'aplat passe dessous
        a=np.where((T<.97)&(g>0)&(voisin(c>.6)>0),1,a)
        out[nom]=np.dstack([np.clip(g,0,1)]*3+[a])
    out['fixed']=np.dstack([np.where(af[...,None]>0,np.clip(n0/np.maximum(af,.02)[...,None],0,1),0),af])
    out['light']=np.dstack([np.ones_like(T)]*3+[np.clip((l1-l0)[...,:3].mean(2),0,1)])
    return {n:Image.fromarray((x*255).round().astype('uint8')) for n,x in out.items()}
def fabrique(k,v):
    D='art/perso/' if k in FILLE else 'art/perso/s/'
    for n,i in calques(v).items():i.save(f'{D}{k}-{n}.webp','WEBP',lossless=True,method=6)
    return D+k
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    ks=sys.argv[1:] or GARCON+FILLE;vs=[page(k) for k in ks]
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(fabrique,ks,vs):print(r)
