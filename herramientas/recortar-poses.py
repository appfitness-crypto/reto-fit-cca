# Recorta la hoja de 8 poses de una mascota (4 columnas x 2 filas, fondo liso) para animarla.
# Uso: python3 herramientas/recortar-poses.py <mascota> hoja.png salida/poses-<mascota>.js   (requiere numpy, pillow y scipy)
# Todas las poses quedan en un lienzo de 460x540 con los pies (o el asiento) en (230,500). El parpadeo y la boca
# abierta se copian como parches sobre la pose de frente, para que el cuerpo no brinque al cambiar de cuadro.
# HOJAS: punto de apoyo (x,y) de cada pose en la hoja, en orden de lectura; hay que medirlo con cada hoja nueva.
import sys, io, base64, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi
W,H,CX,PY=460,540,230,500
HOJAS={
 'ajolote':{'frente':(226,467),'ojos':(595,467),'saluda':(955,467),'piensa':(1342,467),
            'cuerda':(224,940),'festeja':(595,922),'pulgar':(963,970),'duerme':(1357,970)},
 'gorila': {'frente':(206,464),'ojos':(589,464),'boca':(973,464),'saluda':(1355,464),
            'pesa':(206,983),'festeja':(600,944),'pulgar':(973,983),'duerme':(1358,983)}}
MID=sys.argv[1]; ANCLAS=HOJAS[MID]
im=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)
hh,ww,_=im.shape; ch,cw=hh//2,ww//4
def suave(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def recorta(k,nm):
    r,c=divmod(k,4); a=im[r*ch:(r+1)*ch,c*cw:(c+1)*cw]
    borde=np.concatenate([a[:3].reshape(-1,3),a[:,:3].reshape(-1,3),a[:,-3:].reshape(-1,3)]); bg=np.median(borde,0)
    d=np.sqrt(((a-bg)**2).sum(2))
    lab,_=ndi.label(d<15); o=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    fondo=np.isin(lab,list(o))
    # huecos encerrados (entre brazo y cuerpo, dentro de la cuerda) del color exacto del fondo
    e,n=ndi.label((d<13)&~fondo)
    if n:
        ar=ndi.sum(np.ones_like(d),e,np.arange(1,n+1)); fondo|=np.isin(e,[i+1 for i in range(n) if ar[i]>40])
    fig=~fondo; l,n=ndi.label(fig); ar=ndi.sum(fig,l,np.arange(1,n+1)); fig=np.isin(l,[i+1 for i in range(n) if ar[i]>0.03*ar.max()])
    # orilla: se estima la opacidad y se quita el tinte del fondo usando el color interior más cercano
    dentro=ndi.binary_erosion(fig,iterations=2)
    idx=ndi.distance_transform_edt(~dentro,return_distances=False,return_indices=True)
    F=a[idx[0],idx[1]]; v=F-bg; al=((a-bg)*v).sum(2)/np.maximum((v*v).sum(2),1)
    al=np.where(dentro,1,np.clip(al,0,1)*ndi.binary_dilation(fig,iterations=1)); rgb=np.where(dentro[...,None],a,F)
    if nm=='cuerda':   # la cuerda se borra: la dibuja el motor, girando
        yy,xx=np.mgrid[0:ch,0:cw]; ex=((xx+c*cw-224)/140)**2+((yy+r*ch-765)/210)**2
        al[(yy+r*ch>773)&(ex>.81)]=0
    out=np.zeros((H,W,4),np.float32); ax,ay=ANCLAS[nm]; ox,oy=CX-(ax-c*cw),PY-(ay-r*ch)
    y0,y1=max(0,oy),min(H,oy+ch); x0,x1=max(0,ox),min(W,ox+cw)
    out[y0:y1,x0:x1]=np.dstack([rgb,al*255])[y0-oy:y1-oy,x0-ox:x1-ox]
    return out
P={n:recorta(i,n) for i,n in enumerate(ANCLAS)}
def parche(base,otra,caja,escala=1,mover=(0,0)):
    """Copia una zona (rectángulo redondeado) de otra pose sobre la de frente, igualando el tono de la piel."""
    cx,cy,rx,ry=caja; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    c=[(yy-cy)/escala+cy+mover[1],(xx-cx)/escala+cx+mover[0]]
    o=np.dstack([ndi.map_coordinates(otra[...,k],c,order=1) for k in range(3)])
    r=(np.abs((xx-cx)/rx)**4+np.abs((yy-cy)/ry)**4)**.25; m=(1-suave(r,.8,1))[...,None]
    aro=(r>.85)&(r<1.05); o+=np.median(base[aro][:,:3]-o[aro],0)
    s=base.copy(); s[...,:3]=base[...,:3]*(1-m)+o*m; return s
def alinea(base,otra,caja,rango=6):
    """Desfase (dx,dy) de otra pose respecto a la de frente, comparando una zona que no cambia."""
    x0,y0,x1,y1=caja; b=base[y0:y1,x0:x1,:3]
    e,dx,dy=min((float(np.abs(b-otra[y0+v:y1+v,x0+u:x1+u,:3]).mean()),u,v) for u in range(-rango,rango+1) for v in range(-rango,rango+1))
    print('desfase',dx,dy,'error',round(e,1)); return dx,dy
f=P['frente']
if MID=='ajolote':
    P['parpadeo']=parche(f,P.pop('ojos'),(234,140,80,35),mover=(0,1))
    P['habla']=parche(f,P['cuerda'],(237,189,52,21),1.1)
if MID=='gorila':
    pelo=(150,80,280,150); o,b=P.pop('ojos'),P.pop('boca')
    P['parpadeo']=parche(f,o,(247,192,80,52),mover=alinea(f,o,pelo))
    P['habla']=parche(f,b,(259,258,66,40),mover=alinea(f,b,pelo))
# El brazo que saluda va en su propia capa ("brazo"), para que al moverse no jale la cabeza. Lo que tapaba
# (oreja o branquias) se rellena con la pose de frente, girada y movida para que coincida.
def brazo(contorno,corte,giro,de,a,zona):
    """contorno: polígono del brazo · corte: x de la unión · de→a: mismo punto en frente y en saluda · zona a rellenar"""
    s=P['saluda']; g=Image.new('L',(W*8,H*8)); ImageDraw.Draw(g).polygon([(x*8,y*8) for x,y in contorno],fill=255)
    m=np.asarray(g.filter(ImageFilter.GaussianBlur(4)).resize((W,H),Image.BOX)).astype(np.float32)/255
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    # restos de fondo entre los dedos y junto a la muñeca: claros y azulados
    x0,y0,x1,y1=zona; cerca=ndi.binary_dilation(m>.02,iterations=8)
    resto=cerca&(s[...,2]>s[...,0]+3)&(s[...,:3].min(2)>150); s[ndi.binary_dilation(resto,iterations=1),3]=0
    capa=s.copy(); capa[...,3]*=m
    cuerpo=s.copy(); cuerpo[...,3]*=1-ndi.grey_dilation(m,size=(3,3))*(1-suave(xx,corte-14,corte-4))
    c,n=np.cos(giro),np.sin(giro); ux,uy=xx-a[0],yy-a[1]; q=[-ux*n+uy*c+de[1],ux*c+uy*n+de[0]]
    pre=f.copy(); pre[...,:3]*=pre[...,3:]/255
    b=np.dstack([ndi.map_coordinates(pre[...,k],q,order=1) for k in range(4)])
    b*=((xx>x0)&(xx<x1)&(yy>y0)&(yy<y1))[...,None]
    ac=cuerpo[...,3:]/255; al=ac*255+b[...,3:]*(1-ac)
    P['saluda']=np.dstack([(cuerpo[...,:3]*ac+b[...,:3]*(1-ac))/np.maximum(al/255,1e-3),al]); P['brazo']=capa
def de_zoom(pts,ox,x0,y0): return [(x0+(x-ox)/3.75,y0+y/3.75) for x,y in pts]
if MID=='gorila':
    brazo(de_zoom([(220,135),(245,150),(262,195),(278,245),(291,265),(299,250),(304,225),(321,211),(345,208),(360,220),(367,245),(363,275),(358,300),(362,330),(366,344),(379,356),(389,376),(405,394),(440,403),(440,690),(300,660),(200,560),(140,450),(100,390),(30,320),(30,265),(70,180),(130,140)],0,30,190),147,0,(124,246),(130,252),(104,215,150,287))
if MID=='ajolote':
    brazo(de_zoom([(985,133),(1006,148),(1025,205),(1040,235),(1050,240),(1055,215),(1070,195),(1090,189),(1109,199),(1112,220),(1105,250),(1097,280),(1093,304),(1102,312),(1119,335),(1127,362),(1129,371),(1150,384),(1180,404),(1200,419),(1202,455),(1183,507),(1157,542),(1132,552),(1100,560),(1010,470),(950,400),(890,320),(840,275),(840,235),(870,227),(900,240),(933,268),(888,190),(897,164),(925,163),(945,185),(973,233),(958,165),(964,143)],750,60,110),180,.14,(197,143),(213,138),(70,120,166,215))
res={}
for n,a in P.items():
    b=io.BytesIO(); Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA').save(b,'WEBP',quality=92,method=6)
    res[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); 
open(sys.argv[3],'w').write('// Generado con herramientas/recortar-poses.py\n(window.POSES=window.POSES||{}).'+MID+'='+json.dumps(res,indent=1)+';\n')
if len(sys.argv)>4:
    S=Image.new('RGB',(W*5,H*2),'#A6E241')
    for i,(n,a) in enumerate(P.items()):
        g=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA'); S.paste(g,((i%5)*W,(i//5)*H),g)
    S.save(sys.argv[4])
