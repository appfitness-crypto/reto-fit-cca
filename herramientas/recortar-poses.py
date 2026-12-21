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
            'pesa':(206,983),'festeja':(600,944),'pulgar':(973,983),'duerme':(1358,983)},
 'lobo':   {'frente':(220,474),'ojos':(603,474),'boca':(987,474),'saluda':(1372,473),
            'sogas':(229,974),'festeja':(605,921),'pulgar':(993,974),'duerme':(1378,974)},
 'rinoceronte':{'frente':(214,464),'ojos':(599,464),'boca':(983,464),'saluda':(1365,467),
            'pesa':(213,976),'festeja':(600,930),'pulgar':(985,976),'duerme':(1370,973)},
 'colibri':{'frente':(222,472),'ojos':(606,472),'boca':(989,472),'saluda':(1374,472),
            'vuela':(205,945),'festeja':(592,945),'pulgar':(990,973),'duerme':(1377,973)}}
MID=sys.argv[1]; ANCLAS=HOJAS[MID]
im=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)
hh,ww,_=im.shape; ch,cw=hh//2,ww//4
def suave(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def recorta(k,nm):
    r,c=divmod(k,4); X0=max(0,c*cw-60); X1=min(ww,(c+1)*cw+60); a=im[r*ch:(r+1)*ch,X0:X1]
    borde=np.concatenate([a[:3].reshape(-1,3),a[:,:3].reshape(-1,3),a[:,-3:].reshape(-1,3)]); bg=np.median(borde,0)
    d=np.sqrt(((a-bg)**2).sum(2))
    lab,_=ndi.label(d<15); o=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    fondo=np.isin(lab,list(o))
    # huecos encerrados (entre brazo y cuerpo, dentro de la cuerda) del color exacto del fondo
    e,n=ndi.label((d<13)&~fondo)
    if n:
        ar=ndi.sum(np.ones_like(d),e,np.arange(1,n+1)); fondo|=np.isin(e,[i+1 for i in range(n) if ar[i]>40])
    fig=~fondo; l,n=ndi.label(fig); ar=ndi.sum(fig,l,np.arange(1,n+1)); cen=ndi.center_of_mass(fig,l,np.arange(1,n+1)); fig=np.isin(l,[i+1 for i in range(n) if ar[i]>0.03*ar.max() and c*cw<=cen[i][1]+X0<(c+1)*cw])
    # orilla: se estima la opacidad y se quita el tinte del fondo usando el color interior más cercano
    dentro=ndi.binary_erosion(fig,iterations=2)
    idx=ndi.distance_transform_edt(~dentro,return_distances=False,return_indices=True)
    F=a[idx[0],idx[1]]; v=F-bg; al=((a-bg)*v).sum(2)/np.maximum((v*v).sum(2),1)
    al=np.where(dentro,1,np.clip(al,0,1)*ndi.binary_dilation(fig,iterations=1)); rgb=np.where(dentro[...,None],a,F)
    if nm=='cuerda':   # la cuerda se borra: la dibuja el motor, girando
        yy,xx=np.mgrid[0:ch,0:X1-X0]; ex=((xx+X0-224)/140)**2+((yy+r*ch-765)/210)**2
        al[(yy+r*ch>773)&(ex>.81)]=0
    out=np.zeros((H,W,4),np.float32); ax,ay=ANCLAS[nm]; ox,oy=CX-(ax-X0),PY-(ay-r*ch)
    y0,y1=max(0,oy),min(H,oy+ch); x0,x1=max(0,ox),min(W,ox+X1-X0)
    out[y0:y1,x0:x1]=np.dstack([rgb,al*255])[y0-oy:y1-oy,x0-ox:x1-ox]
    return out
P={n:recorta(i,n) for i,n in enumerate(ANCLAS)}
def parche(base,otra,caja,escala=1,mover=(0,0),silueta=False):
    """Copia una zona (rectángulo redondeado) de otra pose sobre la de frente, igualando el tono de la piel."""
    cx,cy,rx,ry=caja; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    c=[(yy-cy)/escala+cy+mover[1],(xx-cx)/escala+cx+mover[0]]
    o=np.dstack([ndi.map_coordinates(otra[...,k],c,order=1) for k in range(3)])
    r=(np.abs((xx-cx)/rx)**4+np.abs((yy-cy)/ry)**4)**.25; m=(1-suave(r,.8,1))[...,None]
    aro=(r>.85)&(r<1.05); o+=np.median(base[aro][:,:3]-o[aro],0)
    s=base.copy(); s[...,:3]=base[...,:3]*(1-m)+o*m
    s[...,3:]=base[...,3:]*(1-m)+ndi.map_coordinates(otra[...,3],c,order=1)[...,None]*m if silueta else base[...,3:]; return s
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
# Alas del colibrí: se borran de cada pose y queda una sola ala limpia ("ala", la izquierda de la pose "vuela"),
# que el motor dibuja detrás del cuerpo girando desde la espalda (y volteada para el otro lado).
def poli(pts,x0,y0,k):
    g=Image.new('L',(W*4,H*4)); ImageDraw.Draw(g).polygon([((x0+x/k)*4,(y0+y/k)*4) for x,y in pts],fill=255)
    return np.asarray(g.resize((W,H),Image.BOX)).astype(np.float32)/255
if MID=='colibri':
    Z=640/180
    ALAS=[('frente',40,200,4,[(225,150),(285,203),(330,258),(385,304),(430,347),(476,398),(442,435),(414,478),(394,530),(380,575),(377,603),(340,625),(0,625),(0,40),(80,50),(180,100)]),
     ('saluda',30,210,4,[(225,140),(290,185),(345,217),(400,262),(455,302),(500,347),(540,386),(507,425),(484,480),(472,530),(457,570),(449,592),(380,615),(0,615),(0,60),(80,65),(170,95)]),
     ('pulgar',30,210,4,[(240,135),(345,187),(395,232),(450,277),(514,338),(472,362),(427,400),(397,450),(380,500),(376,556),(330,575),(0,560),(0,25),(80,30),(170,70)]),
     ('vuela',30,210,Z,[(270,105),(435,217),(470,257),(520,297),(536,303),(492,330),(470,380),(476,440),(499,495),(478,522),(462,552),(440,578),(330,582),(100,560),(0,480),(0,25),(90,28),(180,55)]),
     ('vuela',250,220,Z,[(170,263),(200,281),(235,293),(262,307),(300,321),(331,345),(345,380),(337,417),(316,447),(290,461),(255,454),(225,464),(200,470),(160,464),(125,452),(120,480),(116,520),(170,552),(270,552),(380,520),(480,400),(560,250),(577,85),(500,75),(350,150),(250,205)]),
     ('festeja',30,240,Z,[(258,116),(295,151),(345,174),(380,212),(419,245),(428,270),(445,294),(475,302),(510,326),(521,333),(513,380),(491,425),(471,470),(456,482),(440,505),(360,520),(240,502),(100,440),(0,330),(0,45),(80,50),(170,75)]),
     ('festeja',250,240,Z,[(450,58),(405,72),(362,90),(345,97),(322,126),(285,166),(250,201),(222,219),(234,229),(221,253),(195,264),(160,290),(124,313),(126,360),(123,420),(129,460),(131,485),(200,502),(330,478),(420,412),(500,330),(545,200),(540,60)])]
    HUECOS=[(108,245,157,292),(116,260,148,290),(114,254,150,284),(150,270,178,292),(0,0,0,0),(0,0,0,0),(294,248,310,264)]
    for i,(n,x0,y0,k,pts) in enumerate(ALAS):
        q=P[n]; m=poli(pts,x0,y0,k); cerca=ndi.binary_dilation(m>.02,iterations=8)
        # restos claros del fondo: solo dentro del ala y en el hueco junto a la cabeza (la playera también es clara)
        gx0,gy0,gx1,gy1=HUECOS[i]; yy,xx=np.mgrid[0:H,0:W]; zona=(m>.02)|((xx>gx0)&(xx<gx1)&(yy>gy0)&(yy<gy1))
        q[ndi.binary_dilation(zona&(q[...,2]>q[...,0]+3)&(q[...,:3].min(2)>150),iterations=1),3]=0
        if i==3:
            ala=q.copy(); ala[...,3]*=m; raiz=np.hypot(xx-166,yy-322)<24   # raíz oculta bajo el cuerpo
            tela=ndi.binary_dilation((xx>146)&(yy>290)&(ala[...,2]>75)&(ala[...,3]>0),iterations=2)   # filo de la playera que se coló
            ok=ndi.binary_erosion(ala[...,3]>250,iterations=2)&~tela; j=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True)
            t=(raiz&(ala[...,3]<250))|(tela&(ala[...,3]>0)); ala[t,:3]=ala[...,:3][j[0],j[1]][t]; ala[t,3]=255
            lisa=np.clip((ndi.gaussian_filter(ala[...,3]/255,1.6)-.5)*2.5+.5,0,1)*255; ok=ala[...,3]>200   # orilla sin dientes
            j=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); ala=np.dstack([ala[...,:3][j[0],j[1]],lisa]); P['ala']=ala
            q=P[n]
        q[...,3]*=1-ndi.grey_dilation(m,size=(3,3))
        yb,xb=np.mgrid[-3:4,-3:4]; firme=ndi.binary_dilation(ndi.binary_opening(q[...,3]>128,structure=xb*xb+yb*yb<=9),iterations=2)
        q[cerca&~firme,3]=0
CARAS={ # zona que no cambia (para alinear), parche de los ojos, parche de la boca, ¿la boca cambia la silueta?
 'lobo':((150,60,300,130),(226,198,92,54),(238,274,62,32),False),
 'rinoceronte':((140,75,220,130),(199,191,48,38),(278,261,78,44),False),
 'colibri':((120,65,260,118),(220,183,100,56),(270,213,62,54),True)}
if MID in CARAS:
    z,oj,bo,sil=CARAS[MID]; o,b=P.pop('ojos'),P.pop('boca')
    P['parpadeo']=parche(f,o,oj,mover=alinea(f,o,z,8)); P['habla']=parche(f,b,bo,mover=alinea(f,b,z,8),silueta=sil)
if MID=='lobo':   # las cuerdas de batalla se borran: las dibuja el motor, ondeando
    g=Image.new('L',(W,H)); d=ImageDraw.Draw(g)
    d.polygon([(0,240),(97,256),(99,278),(84,284),(72,293),(66,302),(58,330),(48,450),(0,450)],fill=255)
    d.polygon([(324,386),(348,390),(440,500),(440,539),(380,539),(366,490),(351,441),(343,427),(328,413)],fill=255)
    P['sogas'][np.asarray(g)>0,3]=0
# Pies del colibrí al pedalear y brazos del lobo con las cuerdas: piezas aparte, para que se muevan sin estirarse.
def cercano(img,ok):
    j=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); return img[...,:3][j[0],j[1]]
def pieza(pose,nombre,contorno,debajo,oculto=None):
    """Saca una pieza de la pose · debajo: polígono del cuerpo que tapaba (se rellena) · oculto: tramo que queda bajo otra pieza"""
    q=P[pose]; m=contorno; c=q.copy(); c[...,3]*=m
    if oculto is not None:
        # se rellena el tramo oculto y también la unión (3 px), que traía la sombra de la pieza de encima
        borde=ndi.binary_dilation(oculto>.02,iterations=3); ok=ndi.binary_erosion(c[...,3]>250,iterations=1)&~borde
        t=(oculto>0)|(borde&(c[...,3]>0)); col=ndi.gaussian_filter(cercano(c,ok),(1,1,0)); c[t,:3]=col[t]
        c[...,3]=np.maximum(c[...,3],oculto*255); une=ndi.binary_closing(c[...,3]>128,iterations=2)&borde; c[une,:3]=col[une]; c[une,3]=255
    P[nombre]=c
    # junto a la pieza el cuerpo se conserva hasta el filo (si no, queda una rayita de fondo), pero con color del cuerpo
    aro=(ndi.grey_dilation(m,size=(7,7))>.02); limpio=ndi.binary_erosion(q[...,3]>250,iterations=1)&~aro
    a=q[...,3]*(1-m); yb,xb=np.mgrid[-3:4,-3:4]
    firme=ndi.binary_dilation(ndi.binary_opening((a>128)|(debajo>.5),structure=xb*xb+yb*yb<=9),iterations=1)
    a[aro&~firme]=0; a=np.maximum(a,255*debajo)
    a=np.where(aro&firme&(q[...,3]>250)&ndi.binary_dilation(debajo>.5,iterations=5),255,a)
    t=(aro|(debajo>0))&(a>0); fondo=ndi.gaussian_filter(cercano(q,limpio),(1.5,1.5,0)); q[t,:3]=fondo[t]; q[...,3]=a
if MID=='colibri':
    g=lambda pts: poli(pts,130,350,8)
    izq=g([(300,690),(315,600),(370,530),(440,475),(520,440),(610,432),(690,448),(740,476),(768,513),(820,548),(857,600),(870,660),(853,740),(803,830),(743,900),(703,965),(664,1015),(590,1062),(480,1085),(395,1068),(338,1015),(306,942),(303,870),(312,790),(300,720)])
    der=g([(868,712),(900,690),(960,672),(1040,668),(1120,680),(1200,715),(1250,755),(1284,795),(1262,822),(1300,870),(1318,960),(1290,1045),(1190,1122),(1050,1178),(900,1222),(790,1215),(705,1155),(672,1080),(680,1010),(700,965),(743,900),(803,830),(853,745)])
    # el pie derecho se completa un poco por debajo del izquierdo
    pose=P['vuela'].copy(); oc=izq*g([(860,700),(900,690),(900,1000),(690,1060),(672,1050),(680,965),(716,875),(778,785)])
    pieza('vuela','pie2',der,g([(866,712),(880,690),(1040,655),(1200,700),(1284,790),(1262,850),(1200,890),(1000,890),(880,820)]),oculto=oc)
    pieza('vuela','pie1',izq,g([(298,690),(300,560),(520,425),(760,480),(870,640),(870,720),(700,765),(400,765)]))
if MID=='lobo':
    g=lambda pts: poli(pts,60,240,8); h=lambda pts: poli(pts,250,320,8)
    m1=g([(700,455),(800,470),(866,560),(890,680),(838,855),(700,965),(570,905),(590,893),(650,906),(742,850),(798,740),(812,640),(785,545),(735,490),(700,470)])
    m2=h([(195,375),(205,250),(318,125),(440,95),(545,135),(605,228),(580,238),(520,170),(480,155),(400,170),(313,233),(260,313),(243,383),(250,440)])
    for n,m in (('manga1',m1),('manga2',m2)): P[n]=P['sogas'].copy(); P[n][...,3]*=m
    cerca=lambda manga,brazo: manga*ndi.binary_dilation(brazo>.5,iterations=4)   # solo asoma 4 px bajo el puño: más, y se sale por el otro lado
    b1=g([(700,468),(735,488),(785,543),(814,640),(800,742),(745,853),(650,910),(588,897),(480,865),(330,780),(190,725),(70,560),(70,420),(235,305),(306,296),(304,164),(320,158),(400,162),(452,198),(497,253),(532,310),(552,370),(562,393),(600,418),(660,453)])
    pieza('sogas','brazo1',b1,g([(300,150),(320,215),(400,290),(500,350),(610,425),(700,470),(620,300),(500,150)]),oculto=cerca(m1,b1))
    b2=h([(582,236),(520,170),(480,155),(400,170),(313,233),(260,313),(243,383),(248,437),(296,480),(236,508),(213,600),(236,692),(298,753),(340,778),(410,790),(560,784),(645,790),(610,640),(590,530),(735,560),(700,430),(650,290),(606,230)])
    pieza('sogas','brazo2',b2,h([(195,420),(290,465),(420,560),(470,700),(640,800),(340,792),(225,705)]),oculto=cerca(m2,b2))
# El brazo que saluda va en su propia capa ("brazo"), para que al moverse no jale la cabeza. Lo que tapaba
# (oreja o branquias) se rellena con la pose de frente, girada y movida para que coincida.
def brazo(contorno,corte,giro=0,de=(0,0),a=(0,0),zona=(0,0,0,0),derecho=False,limpia=True,rellena=None,manga=None):
    """contorno: polígono del brazo · corte: x de la unión · de→a: mismo punto en frente y en saluda · zona a rellenar"""
    s=P['saluda']; g=Image.new('L',(W*8,H*8)); ImageDraw.Draw(g).polygon([(x*8,y*8) for x,y in contorno],fill=255)
    m=np.asarray(g.filter(ImageFilter.GaussianBlur(4)).resize((W,H),Image.BOX)).astype(np.float32)/255
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    # restos de fondo entre los dedos y junto a la muñeca: claros y azulados
    x0,y0,x1,y1=zona; cerca=ndi.binary_dilation(m>.02,iterations=8)
    resto=limpia&cerca&(s[...,2]>s[...,0]+3)&(s[...,:3].min(2)>150); s[ndi.binary_dilation(resto,iterations=1),3]=0
    capa=s.copy(); capa[...,3]*=m
    yb,xb=np.mgrid[-4:5,-4:5]; nucleo=ndi.binary_opening(capa[...,3]>128,structure=xb*xb+yb*yb<=16)   # sin rebabas de la cara
    l,n=ndi.label(nucleo); nucleo=l==1+np.argmax(ndi.sum(nucleo,l,np.arange(1,n+1))); capa[~ndi.binary_dilation(nucleo,iterations=2),3]=0
    cuerpo=s.copy(); cuerpo[...,3]*=1-ndi.grey_dilation(m,size=(3,3))*(suave(xx,corte+4,corte+14) if derecho else 1-suave(xx,corte-14,corte-4))
    if rellena:   # borde de la cara que tapaba el pulgar: se completa con el color vecino
        g=Image.new('L',(W*4,H*4)); ImageDraw.Draw(g).polygon([(x*4,y*4) for x,y in rellena],fill=255)
        z=np.asarray(g.resize((W,H),Image.BOX)).astype(np.float32); ok=(s[...,3]>250)&(m<.01)&~ndi.binary_dilation(m>.01,iterations=2)
        i=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); t=(z>0)&(cuerpo[...,3]<z)
        cuerpo[t,:3]=s[...,:3][i[0],i[1]][t]; cuerpo[t,3]=z[t]
    if derecho:   # hilitos del borde del brazo que hayan quedado en el cuerpo
        firme=ndi.binary_dilation(ndi.binary_opening(cuerpo[...,3]>128,structure=xb*xb+yb*yb<=12),iterations=2)
        cuerpo[ndi.binary_dilation(m>.02,iterations=10)&~firme,3]=0
    if manga:   # con manga, el brazo gira completo por detrás de ella: se corta justo en el borde y se le agrega un tramo oculto
        cuerpo[...,3]=np.minimum(cuerpo[...,3],s[...,3]*(1-ndi.grey_dilation(m,size=(3,3))))
        g=Image.new('L',(W*4,H*4)); ImageDraw.Draw(g).polygon([(x*4,y*4) for x,y in manga],fill=255)
        z=np.asarray(g.resize((W,H),Image.BOX)).astype(np.float32); ok=ndi.binary_erosion(capa[...,3]>250,iterations=3)
        i=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); t=(z>0)&(capa[...,3]<250)
        capa[t,:3]=s[...,:3][i[0],i[1]][t]; capa[t,3]=np.maximum(capa[t,3],z[t])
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
if MID=='lobo':
    J=lambda q: de_zoom(q,0,240,180)
    brazo(J([(216,412),(250,399),(290,380),(289,340),(293,300),(306,272),(326,267),(334,264),(341,246),(356,246),(366,290),(400,262),(450,240),(500,255),(560,330),(565,450),(480,490),(380,540),(250,612),(230,612),(216,570),(200,505),(197,450)]),292,derecho=True,limpia=False,rellena=J([(255,391),(278,374),(298,350),(314,322),(326,296),(335,270),(341,248),(280,248),(250,380)]),manga=J([(222,410),(206,450),(209,505),(224,565),(232,592),(195,590),(160,540),(145,490),(150,445),(180,415)]))
if MID=='rinoceronte':
    brazo(de_zoom([(170,368),(195,352),(215,338),(228,330),(285,290),(298,280),(303,250),(300,200),(312,172),(340,165),(380,190),(440,140),(490,150),(560,200),(570,310),(480,420),(400,470),(330,500),(250,545),(170,592)],0,240,200),285,derecho=True)
if MID=='colibri':
    brazo(de_zoom([(188,300),(220,295),(262,285),(275,260),(300,225),(297,180),(310,163),(335,160),(352,190),(400,190),(450,175),(520,260),(515,370),(420,400),(330,420),(232,478),(205,430),(180,380),(175,340)],0,240,200),290,derecho=True,manga=de_zoom([(197,304),(182,342),(188,380),(212,430),(236,466),(205,462),(165,420),(142,375),(145,335),(165,306)],0,240,200))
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
