# Karakterlerin güçlerine göre kostümlerini üretir (kapşon, pelerin, miğfer sorgucu, buz, yaprak, makine çantası...). Oyunun kendisi bu dosyayı kullanmaz.
# Çalıştırma: python kostum-cevir.py <karakter klasörü>   (bpy ve numpy gerekir; önce karakter-cevir.py çalışmış olmalı)
# Kumaşlar bedenin üstünden adım adım aşağı bırakılır, böylece omza ve göğse oturur. Çıktı: <ad>-k.bin
import bpy,sys,os,json,struct
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
DIR=sys.argv[-1]; pi=np.pi; A_=np.array; unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
hexc=lambda h:A_([int(h[i:i+2],16)/255 for i in(1,3,5)])
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
rng=np.random.default_rng(7)
class Agac:  # beden parçasının arama ağacı
    def __init__(s,P,T): s.T=T; t=BVHTree.FromPolygons([tuple(p) for p in P],[tuple(map(int,q)) for q in T]); s.ray_cast=t.ray_cast; s.find_nearest=t.find_nearest
class Beden:
    def __init__(s,cid):
        b=open(f'{DIR}/{cid}.bin','rb').read(); hl=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+hl]); n=h['n']; o=4+hl
        s.P=np.frombuffer(b,'<i2',n*4,o).reshape(-1,4)[:,:3]/32767*2.2; o+=n*8+n*4+n*4; s.SI=np.frombuffer(b,'u1',n*4,o).reshape(-1,4); o+=n*4; s.SW=np.frombuffer(b,'u1',n*4,o).reshape(-1,4)/255; o+=n*4; s.I=np.frombuffer(b,'<u2',h['i'],o).reshape(-1,3).astype(int)
        s.ad=[q[0] for q in h['b']]; s.J={q[0]:A_(q[2:]) for q in h['b']}; s.tum=s.agac(lambda a:True); s.parca=[]
    def agac(s,f):
        ok=A_([f(a) for a in s.ad]); m=ok[s.SI[:,0]]; T=s.I[m[s.I].all(1)]; return Agac(s.P,T)
    def agirlik(s,P,agac=None):
        t=agac or s.tum; SI=np.zeros((len(P),4),int); SW=np.zeros((len(P),4))
        for i,p in enumerate(P):
            l,_,k,_=t.find_nearest(Vector(p)); w={}
            for v in t.T[k]:
                d=1/(np.linalg.norm(s.P[v]-A_(l))+.004)
                for a,b in zip(s.SI[v],s.SW[v]): w[a]=w.get(a,0)+b*d
            L=sorted(w.items(),key=lambda q:-q[1])[:4]; S=sum(q[1] for q in L)
            for j,(a,b) in enumerate(L): SI[i,j]=a; SW[i,j]=b/S
        return SI,SW
    def kemik(s,P,k):
        SI=np.zeros((len(P),4),int); SW=np.zeros((len(P),4)); SI[:,0]=s.ad.index(k); SW[:,0]=1; return SI,SW
    def karis(s,P,L):  # L: [(kemik, y)] yukarıdan aşağı; y'ye göre yumuşak geçiş
        SI=np.zeros((len(P),4),int); SW=np.zeros((len(P),4)); y=P[:,1]
        for i in range(len(P)):
            for j in range(len(L)-1):
                if y[i]>=L[0][1]: SI[i,0]=s.ad.index(L[0][0]); SW[i,0]=1; break
                if L[j][1]>=y[i]>=L[j+1][1]: t=ss(L[j+1][1],L[j][1],y[i]); SI[i,:2]=[s.ad.index(L[j][0]),s.ad.index(L[j+1][0])]; SW[i,:2]=[t,1-t]; break
            else: SI[i,0]=s.ad.index(L[-1][0]); SW[i,0]=1
        return SI,SW
    # parça ekle. renk (n,3) ya da '#hex'; isik 0..1; sal rüzgârda sallanma; met metal; pur pürüz; dok kumaş dokusu
    def ekle(s,P,F,skin,renk,isik=0,sal=0,met=0,pur=.85,dok=1,duz=False,uv=None,ao=True):
        P=np.asarray(P,float); F=np.asarray(F,int); n=len(P); Y=lambda v,d=1:np.broadcast_to(np.asarray(v,float),(n,d) if d>1 else (n,)).copy()
        C=Y(hexc(renk) if isinstance(renk,str) else renk,3); D=dict(C=C,E=Y(isik),S=Y(sal),M=Y(met),R=Y(pur),W=Y(dok)); SI,SW=skin(P) if callable(skin) else s.kemik(P,skin) if isinstance(skin,str) else skin
        U=uv if uv is not None else np.c_[P[:,0]+P[:,2],P[:,1]]*9
        if np.einsum('ij,ij->i',P[F[:,0]]-P.mean(0),np.cross(P[F[:,1]]-P.mean(0),P[F[:,2]]-P.mean(0))).sum()<0: F=F[:,::-1]
        if duz: k=F.reshape(-1); P=P[k]; SI=SI[k]; SW=SW[k]; U=U[k]; D={a:b[k] for a,b in D.items()}; F=np.arange(len(k)).reshape(-1,3)
        k,Fi=np.unique(F,return_inverse=True); F=Fi.reshape(-1,3); P,SI,SW,U=P[k],SI[k],SW[k],U[k]; D={a:b[k] for a,b in D.items()}
        N=np.zeros_like(P); fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
        for j in range(3): np.add.at(N,F[:,j],fn)
        N=unit(N); s.parca.append(dict(P=P,F=F,N=N,SI=SI,SW=SW,U=U,ao=ao,**D))
    def bitir(s,cid):
        L=s.parca; k=0; F=[]
        for p in L: F.append(p['F']+k); k+=len(p['P'])
        q={a:np.concatenate([p[a] for p in L]) for a in('P','N','SI','SW','U','C','E','S','M','R','W')}; F=np.concatenate(F); n=k; aom=np.concatenate([np.full(len(p['P']),p['ao']) for p in L]); assert n<65536
        # girintileri koyulaştır (ışın atarak)
        t=BVHTree.FromPolygons([tuple(p) for p in np.r_[s.P,q['P']]],[tuple(map(int,f)) for f in np.r_[s.I,F+len(s.P)]]); g=(1+5**.5)/2; K=26; yv=A_([[np.cos(2*pi*i/g)*np.sqrt(1-((i+.5)/K*2-1)**2),(i+.5)/K*2-1,np.sin(2*pi*i/g)*np.sqrt(1-((i+.5)/K*2-1)**2)] for i in range(K)]); AO=np.ones(n)
        for i in range(n):
            if not aom[i]: continue
            c=v=0
            for d in yv:
                e=float(d@q['N'][i])
                if e<.15: continue
                v+=e; o=q['P'][i]+q['N'][i]*.004+d*.003
                if t.ray_cast(Vector(o),Vector(d),.16)[0] is None: c+=e
            AO[i]=.32+.68*(c/max(v,1e-6))
        C=q['C']*AO[:,None]; H={'n':n,'i':len(F)*3}; H=json.dumps(H).encode(); H+=b' '*(-(len(H)+4)%4); w=np.round(q['SW']*255); w[:,0]+=255-w.sum(1); u8=lambda a:np.clip(np.round(a*255),0,255).astype('u1'); U=np.clip(q['U']+32,0,64)
        out=struct.pack('<I',len(H))+H+np.c_[np.round(q['P']/2.2*32767),np.zeros(n)].astype('<i2').tobytes()+np.c_[np.round(q['N']*127),np.zeros(n)].astype('i1').tobytes()+np.c_[u8(C),u8(q['E'])].tobytes()+np.c_[u8(q['S']),u8(q['M']),u8(q['R']),u8(q['W'])].tobytes()+np.round(U/64*65535).astype('<u2').tobytes()+q['SI'].astype('u1').tobytes()+w.astype('u1').tobytes()+F.astype('<u2').tobytes()
        open(f'{DIR}/{cid}-k.bin','wb').write(out); print(cid,'köşe',n,'üçgen',len(F),'KB',len(out)//1024,flush=True)
# ---- biçimler ----
def izgara(nu,nv,kapali=False):
    F=[]
    for i in range(nu if kapali else nu-1):
        for j in range(nv-1): a=i*nv+j; b=((i+1)%nu)*nv+j; F+=[[a,b,a+1],[b,b+1,a+1]]
    return A_(F)
def yumus(R,n,ku=False):  # (nu,nv,3) ızgarayı yumuşat, uç satırlar sabit
    for _ in range(n):
        Q=R.copy(); l,r=(np.roll(R,1,0),np.roll(R,-1,0)) if ku else (np.r_[R[:1],R[:-1]],np.r_[R[1:],R[-1:]]); Q[:,1:-1]=(R[:,1:-1]*2+R[:,:-2]+R[:,2:]+l[:,1:-1]+r[:,1:-1])/6; R=Q
    return R
def boru(P,r,k=8,r2=None,duz2=None):  # eğri boyunca boru; r2 verilirse yassı
    P=A_(P,float); n=len(P); T=unit(np.gradient(P,axis=0)); up=A_([0,1,0]) if duz2 is None else A_(duz2,float); V=[]; r=np.broadcast_to(r,n); r2=r if r2 is None else np.broadcast_to(r2,n)
    for i in range(n):
        x=np.cross(up,T[i]); x=x/np.linalg.norm(x) if np.linalg.norm(x)>.05 else unit(np.cross(A_([1,0,.1]),T[i])); y=np.cross(T[i],x)
        for j in range(k): a=2*pi*j/k; V.append(P[i]+x*np.cos(a)*r[i]+y*np.sin(a)*r2[i])
    F=[]
    for i in range(n-1):
        for j in range(k): a=i*k+j; b=i*k+(j+1)%k; F+=[[a,b,a+k],[b,b+k,a+k]]
    c=len(V); V+=[P[0],P[-1]]
    for j in range(k): F+=[[c,(j+1)%k,j],[c+1,(n-1)*k+j,(n-1)*k+(j+1)%k]]
    return A_(V),A_(F)
def kutu(c,h,R=np.eye(3),b=.12):  # pahlı kutu
    V=[]; F=[]; h=A_(h,float); e=min(h)*b*2
    for ax in range(3):
        for sg in(-1,1):
            u,v=(ax+1)%3,(ax+2)%3; q=[]
            for a,d in((-1,-1),(1,-1),(1,1),(-1,1)): p=np.zeros(3); p[ax]=sg*h[ax]; p[u]=a*(h[u]-e); p[v]=d*(h[v]-e); q.append(len(V)); V.append(p)
            F+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]] if sg>0 else [[q[0],q[2],q[1]],[q[0],q[3],q[2]]]
    V=A_(V); from itertools import product
    import scipy.spatial as sp
    H=sp.ConvexHull(V); F=[]
    for t,eq in zip(H.simplices,H.equations): a,b_,c_=V[t]; F.append(t if np.cross(b_-a,c_-a)@eq[:3]>0 else t[::-1])
    return V@A_(R).T+A_(c),A_(F)
def kure(c,r,n=14,m=9,R=np.eye(3)):
    V=[]; r=np.broadcast_to(r,3)
    for i in range(n):
        for j in range(m): a=2*pi*i/n; b=pi*j/(m-1); V.append([np.sin(b)*np.cos(a)*r[0],np.cos(b)*r[1],np.sin(b)*np.sin(a)*r[2]])
    return A_(V)@A_(R).T+A_(c),izgara(n,m,True)
def bak(z,y=(0,1,0)): z=unit(A_(z,float)); x=np.cross(A_(y,float),z); x=unit(x) if np.linalg.norm(x)>.05 else unit(np.cross([1,0,0],z)); return np.stack([x,np.cross(z,x),z],1)
def silindir(a,b,r,k=14,r2=None): a,b=A_(a,float),A_(b,float); return boru([a,a+(b-a)*.02,a+(b-a)*.98,b],[r*.9,r,r2 or r,(r2 or r)*.9],k)
# kapşon: yüz açıklığından enseye doğru kesitler. olc: (z, yarı en, tepe, dip)
def kapson(B,kes,renk,ic,kenar,sivri=.0,skin=None,kiv=.004):
    nu,nv=41,len(kes)*3; K=A_(kes,float); tt=np.linspace(0,len(kes)-1,nv); K=np.stack([np.interp(tt,range(len(kes)),K[:,i]) for i in range(4)],1); R=np.zeros((nu,nv,3))
    for i in range(nu):
        f=(i/(nu-1)*2-1); a=f*2.5
        for j in range(nv):
            z,w,t,d=K[j]; yc=(t*.62+d*.38); hu=t-yc; hd=yc-d; x=w*np.sin(a)*(1 if abs(a)<pi/2 else .86+.14*abs(np.sin(a))); y=yc+(hu if abs(a)<pi/2 else hd*1.24)*np.cos(a); y+=sivri*max(0,1-abs(f)*4.5)*(1-j/nv)
            k=kiv*(np.sin(f*9+j*.6)+.6*np.sin(f*17-j*.9+1))*min(1,j/4); R[i,j]=[x*(1+k*6),y+k,z+.018*abs(f)**2+(.05*max(0,abs(f)-.72)/.28 if j<nv*.5 else 0)]
    R=yumus(R,2); return R
def kabuk(R,kal,kapali=False,ic=True):  # kalınlık ver: dış + iç + kenarlar
    nu,nv=R.shape[:2]; P=R.reshape(-1,3); F=izgara(nu,nv,kapali); N=np.zeros_like(P); fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for j in range(3): np.add.at(N,F[:,j],fn)
    N=unit(N); n=len(P); V=np.r_[P,P-N*kal]; G=[*F,*(F[:,::-1]+n)] if ic else [*F]  # ic=False: görünmeyen iç yüz atılır
    e=[(i*nv,(i+1)%nu*nv,0) for i in range(nu if kapali else nu-1)]+[(i*nv+nv-1,(i+1)%nu*nv+nv-1,1) for i in range(nu if kapali else nu-1)]
    if not kapali: e+=[(j,j+1,1) for j in range(nv-1)]+[((nu-1)*nv+j,(nu-1)*nv+j+1,0) for j in range(nv-1)]
    for a,b,t in e: G+=[[a,a+n,b],[b,a+n,b+n]] if t==0 else [[a,b,a+n],[b,b+n,a+n]]
    return V,A_(G)
def yonel(P,F,ic):  # yüzler dışa baksın
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); c=P[F].mean(1); return F if ((c-ic)*fn).sum()>0 else F[:,::-1]
# kumaşı başlangıç eğrisinden aşağı bırak: her adımda bedenin dışında kalarak yer çekimiyle iner
def birak(ag,bas,dis,boy,adim,pay,acil=.12,kiv=0,kn=9,faz=0):
    nu=len(bas); nv=int(max(boy)/adim)+1 if np.ndim(boy) else int(boy/adim)+1; R=np.zeros((nu,nv,3)); boy=np.broadcast_to(boy,nu)
    for i in range(nu):
        p=A_(bas[i],float); d=unit(A_(dis[i],float)); st=boy[i]/(nv-1); R[i,0]=p
        for j in range(1,nv):
            for a in np.linspace(-1.5+acil,1.0,34):
                q=p+(d*np.cos(a)+A_([0,1,0])*np.sin(a))*st; l,nn,_,ds=ag.find_nearest(Vector(q))
                if (q-A_(l))@A_(nn)>pay or ds>.09: break
            p=q; R[i,j]=p
    R=yumus(R,5)
    if kiv:
        for i in range(nu):
            for j in range(nv): t=j/(nv-1); R[i,j]+=unit(A_(dis[i],float))*kiv*t**1.2*(1+np.cos(i/nu*2*pi*kn+faz+np.sin(i*.7)*.6))*.9
    return R
def renkler(n,taban,oyna=.06): return hexc(taban)*(1+rng.normal(0,oyna,(n,1)))
def yaprak(c,yon,ust,L,W,egim=.25):  # tek yaprak: ortası çökük, ucu sivri
    R=bak(yon,ust); V=[]; n=5
    for i in range(n):
        t=i/(n-1); w=W*np.sin(pi*min(1,t*.93+.07))**.8*(1-t*.15); y=-egim*L*t*t
        for s in(-1,0,1): V.append(R@A_([s*w,y+abs(s)*w*.35,t*L])+A_(c))
    F=izgara(n,3); return A_(V),F[:,::-1]
def kristal(c,yon,L,r): # altı yüzlü buz
    R=bak(yon); V=[[np.cos(k*pi/3)*r*q,np.sin(k*pi/3)*r*q,z] for z,q in((-L*.12,.75),(L*.66,1)) for k in range(6)]+[[r*.15,0,L]]; F=[[k,(k+1)%6,6+k] for k in range(6)]+[[(k+1)%6,6+(k+1)%6,6+k] for k in range(6)]+[[6+k,6+(k+1)%6,12] for k in range(6)]; return A_(V)@R.T+A_(c),A_(F)
govde=lambda a:a in('Pelvis','Spine','Spine1','Spine2','Neck','L Clavicle','R Clavicle','L Thigh','R Thigh')
# gövdeyi saran düzgün kabuk (kuşak, ninja üstlüğü, zırh)
def sar(B,ag,y0,y1,pay,nt=48,ny=16,a0=0,a1=2*pi,yum=6,maxr=.32):
    tam=abs(a1-a0-2*pi)<.01; T=np.linspace(a0,a1,nt,endpoint=not tam); Y=np.linspace(y1,y0,ny); r=np.full((nt,ny),np.nan)
    for i,a in enumerate(T):
        for j,y in enumerate(Y):
            d=A_([np.sin(a),0,-np.cos(a)]); c=A_([0,y,.02]); h=ag.ray_cast(Vector(c+d*maxr),Vector(-d),maxr)
            if h[0] is not None: r[i,j]=np.linalg.norm(A_(h[0])-c)
    r=np.where(np.isnan(r),np.nanmedian(r,0,keepdims=True),r)
    for _ in range(2): q=r.copy(); q[1:]=np.maximum(q[1:],r[:-1]); q[:-1]=np.maximum(q[:-1],r[1:]); r=q
    for _ in range(yum): l,k=(np.roll(r,1,0),np.roll(r,-1,0)) if tam else (np.r_[r[:1],r[:-1]],np.r_[r[1:],r[-1:]]); r=np.maximum(r*.0+(r*2+l+k)/4,0)
    r+=pay; return np.stack([np.stack([np.sin(T)*r[:,j],np.full(nt,Y[j]),-np.cos(T)*r[:,j]+.02],-1) for j in range(ny)],1),tam
def halka(ag,y,z0,pay,nt=48,a0=0,a1=2*pi,mx=.3):
    T=np.linspace(a0,a1,nt,endpoint=abs(a1-a0-2*pi)>.01); P=[]; D=[]
    for a in T:
        d=A_([np.sin(a),0,-np.cos(a)]); c=A_([0,y,z0]); h=ag.ray_cast(Vector(c+d*mx),Vector(-d),mx); r=np.linalg.norm(A_(h[0])-c) if h[0] is not None else .09; P.append(c+d*(min(r,.13)+pay)); D.append(d)
    P=A_(P)
    if abs(a1-a0-2*pi)<.01:
        for _ in range(4): P=(P*2+np.roll(P,1,0)+np.roll(P,-1,0))/4
    return P,A_(D)
def bileklik(B,s,t0,t1,r0,r1,k=16,n=6):
    a,b=B.J[s+' Forearm'],B.J[s+' Hand']; ek=B.agac(lambda q:q==s+' Forearm'); d=b-a; R=bak(d); V=np.zeros((k,n,3))
    for j in range(n):
        t=t0+(t1-t0)*j/(n-1); c=a+d*t
        for i in range(k):
            q=2*pi*i/k; o=R@A_([np.cos(q),np.sin(q),0]); h=ek.ray_cast(Vector(c+o*.12),Vector(-o),.12); r=np.linalg.norm(A_(h[0])-c) if h[0] is not None else .045; V[i,j]=c+o*(r+(r0+(r1-r0)*j/(n-1)))
    for _ in range(2): V=(V*2+np.roll(V,1,0)+np.roll(V,-1,0))/4
    return V
def omuzluk(B,s,renkf,kat=3,boy=.15,en=.085,sk=1.18,kal=.007,**k):
    sx=1 if s=='R' else -1; O=B.J[s+' UpperArm']; d=unit(B.J[s+' Forearm']-O)
    for q in range(kat):
        nu,nv=17,9; R=np.zeros((nu,nv,3)); mer=O+d*(-.035+q*.047)+A_([sx*.004,.004,0]); rr=en*(1.1-.05*q); Z=bak(d,(0,0,-1))
        for i in range(nu):
            a=(i/(nu-1)*2-1)*1.35
            for j in range(nv):
                t=j/(nv-1); r=rr*(np.sin(min(1,.18+t*.95)*pi/2)*1.0+.05*t); e=unit(A_([sx,.75,0])-d*(A_([sx,.75,0])@d)); f=np.cross(d,e); uc=1+.22*np.cos(a*2.3)*t*t; R[i,j]=mer+d*(t*boy*.52*uc)+(e*np.cos(a)+f*np.sin(a))*r
        V,F=kabuk(R,kal); F=yonel(V,F,mer-A_([sx*.02,.02,0])); t=np.tile(np.tile(np.linspace(0,1,nv),nu),2); C,E=renkf(V,t,q); SI,SW=B.kemik(V,s+' UpperArm'); SI[:,1]=B.ad.index(s+' Clavicle'); m=[.45,.2,.08][min(q,2)]; SW[:,0]=1-m; SW[:,1]=m; B.ekle(V,F,(SI,SW),C,isik=E,**k)


def serit(P,N,W,en,kal=.006):  # yüzey boyunca kayış
    P,N,W=A_(P),A_(N),A_(W); return kabuk(np.stack([P-W*en/2,P+N*kal*.4,P+W*en/2],1),kal,True)
def capraz(ag,ust,alt,en,pay=.006,n=16):  # önden aşağıdan çıkıp omzun üstünden sırta inen kayış
    yo=ust[1]-.10; P=[]; N=[]; X=lambda y:alt[0]+(ust[0]-alt[0])*min(1,(y-alt[1])/(ust[1]-alt[1])); yol=[(y,0) for y in np.linspace(alt[1],yo,n)]+[(yo,a) for a in np.linspace(0,pi,20)[1:-1]]+[(y,pi) for y in np.linspace(yo,alt[1],n)]
    for y,a in yol:
        d=A_([0,np.sin(a),-np.cos(a)]); c=A_([X(y+.10*np.sin(a)),y,.02]); h=ag.ray_cast(Vector(c+d*.35),Vector(-d),.35); P.append((A_(h[0]) if h[0] is not None else c+d*.12)+d*pay); N.append(d)
    P,N=A_(P),A_(N); r=np.linalg.norm(P-A_([0,1.2,.02]),axis=1)
    for _ in range(4): Q=P.copy(); Q[1:-1]=(P[1:-1]*2+P[:-2]+P[2:])/4; P=Q+N*.0008
    T=unit(np.gradient(P,axis=0)); W=unit(np.cross(T,N)); return kabuk(np.stack([P-W*en/2,P+N*.003,P+W*en/2],1),.006)
def uzuvsar(B,s,a,b,t0,t1,r0,r1,k=16,n=7):  # kol/bacak çevresine sargı
    A,D=B.J[s+' '+a],B.J[s+' '+b]; ek=B.agac(lambda q:q==s+' '+a); d=D-A; R=bak(d); V=np.zeros((k,n,3))
    for j in range(n):
        t=t0+(t1-t0)*j/(n-1); c=A+d*t; rr=[]
        for i in range(k):
            q=2*pi*i/k; o=R@A_([np.cos(q),np.sin(q),0]); h=ek.ray_cast(Vector(c+o*.16),Vector(-o),.16); rr.append(np.linalg.norm(A_(h[0])-c) if h[0] is not None else np.nan)
        rr=A_(rr); rr=np.where(np.isnan(rr),np.nanmean(rr) if (~np.isnan(rr)).any() else .05,rr); rr=np.maximum(rr,np.maximum(np.roll(rr,1),np.roll(rr,-1))-.002)
        for i in range(k): q=2*pi*i/k; V[i,j]=c+R@A_([np.cos(q),np.sin(q),0])*(rr[i]+r0+(r1-r0)*j/(n-1))
    for _ in range(2): V=(V*2+np.roll(V,1,0)+np.roll(V,-1,0))/4
    return V
def sargi(B,s,a,b,t0,t1,r0,r1,renk,cizgi=None,isik=0,n=9,kal=.006,**k):  # cizgi: renkli şerit satırları
    V=uzuvsar(B,s,a,b,t0,t1,r0,r1,n=n); P,F=kabuk(V,-kal,True,False); C=np.tile(hexc(renk),(len(P),1)); j=np.tile(np.tile(np.arange(n),len(V)),2); E=np.zeros(len(P))
    if cizgi:
        for q in cizgi[1]: C[j==q]=hexc(cizgi[0]); E[j==q]=isik
    B.ekle(P,F,(lambda p:B.agirlik(p,B.agac(lambda q:q in(s+' '+a,s+' '+b)))) if a=='Calf' else s+' '+a,C,isik=E,**k)
def pelerin(B,ag,y,boy,renk,kenar=None,pay=.012,kiv=.012,kn=9,z0=.01,a0=0,a1=2*pi,nt=48,acil=.12,sal=.5,uc=None,kal=.005,ic=None,isik=0,bol=.012,**k):  # omuzdan dökülen kumaş
    P,D=halka(ag,y,z0,bol,nt,a0,a1); T=np.linspace(a0,a1,nt); b=np.full(nt,boy) if np.isscalar(boy) else A_([boy(t) for t in T])
    if uc: b=b*(1+uc[0]*np.abs(np.sin(np.arange(nt)/nt*pi*uc[1])))
    R=birak(ag,P,D,b,.022,pay,acil,kiv,kn); tam=abs(a1-a0-2*pi)<.01; V,F=kabuk(R,kal,tam); nv=R.shape[1]; j=np.tile(np.tile(np.linspace(0,1,nv),nt),2); m=np.r_[np.zeros(nt*nv),np.ones(nt*nv)]
    C=hexc(renk)*(1.08-.3*j[:,None]); C[m>0]=hexc(ic or renk)*.55; E=np.zeros(len(V))
    if kenar: q=j>1-1.6/(nv-1); C[q]=hexc(kenar); E[q&(m==0)]=isik
    a,b=B.agirlik(R.reshape(-1,3),ag); w=np.zeros((len(a),len(B.ad))) # ağırlıkları yumuşat: kol kalkınca kumaş yırtılmasın
    for q in range(4): np.add.at(w,(np.arange(len(a)),a[:,q]),b[:,q])
    w=w.reshape(nt,nv,-1)
    for _ in range(14): l,r=(np.roll(w,1,0),np.roll(w,-1,0)) if tam else (np.r_[w[:1],w[:-1]],np.r_[w[1:],w[-1:]]); u,d=np.concatenate([w[:,:1],w[:,:-1]],1),np.concatenate([w[:,1:],w[:,-1:]],1); w=(w*2+l+r+u+d)/6
    w=np.tile(w.reshape(nt*nv,-1),(2,1)); a=np.argsort(-w,1)[:,:4]; b=np.take_along_axis(w,a,1); SK=(a,b/b.sum(1,keepdims=True)); B.ekle(V,F,SK,C,isik=E,sal=sal*j**1.6,**k); return R
def kuyruk(B,bas,yon,boy,en,renk,kemik,kenar=None,sal=1,n=16,dalga=.02,isik=0,kat=.004,uc=.55,**k): # sarkan kumaş şerit
    bas,yon=A_(bas,float),unit(A_(yon,float)); w=unit(np.cross(yon,[0,0,1] if abs(yon[2])<.6 else [0,1,0])); o=np.cross(w,yon); R=np.zeros((5,n,3))
    for i in range(5):
        for j in range(n): t=j/(n-1); f=i/2-1; R[i,j]=bas+yon*boy*(t-(abs(f)*.05*t))+w*f*en/2*(.6+.4*min(1,t*4)+uc*t*.3)+o*(dalga*np.sin(t*7+f*.7)*t+.004*np.cos(f*3))
    V,F=kabuk(R,kat); t=np.tile(np.tile(np.linspace(0,1,n),5),2); f=np.tile(np.repeat([1,0,0,0,1],n),2); C=np.tile(hexc(renk),(len(V),1))*(1-.2*t[:,None]); E=np.zeros(len(V))
    if kenar: q=(f>0)|(t>.95); C[q]=hexc(kenar); E[q]=isik
    B.ekle(V,F,kemik,C,isik=E,sal=sal*t**1.3,ao=False,**k)
def gozluk(B,y,z,x,r,cerceve,cam,isik,agy=None,kayis='#17181b',ry=None,egim=0,kemik='Head',bosluk=.004):
    ry=ry or r
    for s in(-1,1):
        R=bak((s*.32,egim,-1)); c=A_([s*x,y,z]); T=[c+R@A_([np.cos(a)*r,np.sin(a)*ry,0]) for a in np.linspace(0,2*pi,21)]; P,F=boru(T,.0075,7,duz2=R[:,2]); B.ekle(P,F,kemik,cerceve,met=.75,pur=.35,dok=0); P,F=kure(c,(r*.98,ry*.98,.011),16,7,R); B.ekle(P,F,kemik,cam,isik=isik,met=.1,pur=.12,dok=0,ao=False)
    P,F=boru([[-x+r*.8,y,z-.002],[0,y+.003,z-.008],[x-r*.8,y,z-.002]],.006,7); B.ekle(P,F,kemik,cerceve,met=.75,pur=.35,dok=0)
    ag=agy or B.agac(lambda a:a=='Head'); P,D=halka(ag,y,-.02,bosluk,40,.55,2*pi-.55); P[:,1]+=.012*np.sin(np.linspace(0,pi,40)); V,F=kabuk(np.stack([P-[0,.012,0],P+D*.002,P+[0,.012,0]],1),.004); B.ekle(V,F,kemik,kayis)
def kurk(B,egri,disari,r,renk,skin,boyu=.03,sik=3,kal=.013):  # kürk kenar
    egri=A_(egri); P,F=boru(egri,r,8); B.ekle(P,F,skin,renk,dok=.6)
    V=[]; G=[]; k=0
    for i in range(len(egri)):
        T=unit(egri[min(i+1,len(egri)-1)]-egri[max(i-1,0)])
        for q in range(sik*3):
            o=unit(rng.normal(size=3)+A_(disari[i])*1.1); o=unit(o-T*(o@T)*.6); c=egri[i]+o*r*.6+T*rng.normal(0,.006); R=bak(o); L=boyu*rng.uniform(.7,1.25)
            for a in range(3): V.append(c+R@A_([np.cos(a*2.094)*kal*.55,np.sin(a*2.094)*kal*.55,0]))
            V.append(c+o*L+A_([0,-.3*L,0])); G+=[[k,k+1,k+3],[k+1,k+2,k+3],[k+2,k,k+3]]; k+=4
    V=A_(V); C=np.tile(hexc(renk),(len(V),1))*np.tile([.72,.72,.72,1.12],len(V)//4)[:,None]; B.ekle(V,G,skin,np.clip(C,0,1),dok=0,ao=False)
def disli(c,yon,r,kal,n=10):  # dişli çark
    R=bak(yon); V=[]; k=n*4
    for z in(-kal,kal):
        for i in range(k): q=r*(1.18 if i%4 in(1,2) else .95); a=2*pi*i/k; V.append([np.cos(a)*q,np.sin(a)*q,z])
    V+=[[0,0,-kal],[0,0,kal]]; F=[]
    for i in range(k): j=(i+1)%k; F+=[[i,j,k+i],[j,k+j,k+i],[2*k,j,i],[2*k+1,k+i,k+j]]
    return A_(V,float)@R.T+A_(c),A_(F)
OMUZ=[('Head',1.62),('Neck',1.54),('Spine2',1.47)]
ustk=lambda a:a in('Pelvis','Spine','Spine1','Spine2','Neck','L Clavicle','R Clavicle','L UpperArm','R UpperArm')
def kap(B,kes,renk,ic,kenar,isik=0,sivri=0,kal=.008):
    R=kapson(B,kes,0,0,0,sivri); nu,nv=R.shape[:2]; V,F=kabuk(R,kal); j=np.tile(np.tile(np.arange(nv),nu),2); m=np.r_[np.zeros(nu*nv),np.ones(nu*nv)]
    P=R.reshape(-1,3); c=P.mean(0)+[0,-.05,0]
    fn=V[:nu*nv]-V[nu*nv:]; icte=m if ((P-c)*fn).sum()>0 else 1-m
    C=np.where(icte[:,None]>0,hexc(ic),hexc(renk)); q=j<1; C[q]=hexc(kenar); E=np.where(q,isik,0); B.ekle(V,F,lambda p:B.karis(p,OMUZ),C,isik=E); return R
def govdesar(B,ag,y0,y1,pay,renkf,ny=16,nt=44,kal=.005,skin=None,a0=0,a1=2*pi,yum=6,**k):
    R,t=sar(B,ag,y0,y1,pay,nt,ny,a0,a1,yum); V,F=kabuk(R,kal,t,False); C,E=renkf(V); B.ekle(V,F,skin if skin else B.agirlik(V,ag),C,isik=E,**k); return R

# ---- karakterler ----
def gece(B):  # ninja
    K,K2,M,G='#191822','#08070c','#6638bd','#272532'; ag=B.agac(govde); au=B.agac(ustk)
    def ust(V):
        C=np.tile(hexc(G),(len(V),1)); E=np.zeros(len(V)); on=V[:,2]<.02; d=V[:,0]*.9-(V[:,1]-1.2)*.62; C[on&(np.abs(d)<.022)]=hexc(M)*.75; C[on&(d>.022)]=hexc('#1d1b26'); return C,E
    govdesar(B,ag,.80,1.43,.004,ust,ny=26,nt=64)
    govdesar(B,ag,.985,1.07,.015,lambda V:(np.tile(hexc(M)*.62,(len(V),1))*(1+.12*np.sin(V[:,1]*420))[:,None],np.zeros(len(V))),ny=9)
    P,F=kure([.055,1.03,-.165],(.032,.026,.022)); B.ekle(P,F,'Spine',M)
    kuyruk(B,[.05,1.02,-.17],[.06,-1,-.04],.42,.05,M,'Pelvis',sal=.7); kuyruk(B,[.07,1.02,-.165],[.28,-1,.0],.34,.045,M,'Pelvis',sal=.8,dalga=.026)
    pelerin(B,au,1.535,lambda t:.235+.05*abs(np.cos(t)),K,M,pay=.02,kiv=.006,kn=8,uc=(.28,9),isik=.12)
    kap(B,[(-.192,.092,1.835,1.515),(-.14,.113,1.862,1.495),(-.06,.127,1.868,1.475),(.03,.128,1.855,1.465),(.10,.113,1.822,1.47),(.150,.074,1.755,1.50),(.172,.002,1.655,1.645)],K,K2,M,.12,sivri=.012)
    for s in'LR':
        sargi(B,s,'Forearm','Hand',.22,.92,.010,.006,K,(M,(2,4,6)),.0,n=11,kal=.005); sargi(B,s,'Calf','Foot',.22,.86,.017,.013,K,(M,(3,7)),0,n=13,kal=.005)
    # sırtta kılıç
    a,b=A_([-.17,1.0,.185]),A_([.17,1.50,.205]); d=unit(b-a); P,F=boru([a+(b-a)*t+A_([0,0,.012*np.sin(t*pi)]) for t in np.linspace(0,1,10)],.021,10,.013,duz2=(0,0,1)); B.ekle(P,F,'Spine2','#121118',met=.3,pur=.25,dok=0)
    P,F=kure(b+d*.012,(.036,.036,.009),14,7,bak(d)); B.ekle(P,F,'Spine2','#b9a06a',met=.9,pur=.35,dok=0)
    h=[b+d*(.02+.22*t) for t in np.linspace(0,1,23)]; P,F=boru(h,[.0165 if i%2 else .0145 for i in range(23)],8); C=np.tile(hexc(M),(len(P),1)); C[:-2][np.repeat(np.arange(23)%2==0,8)]=hexc('#1a1822'); B.ekle(P,F,'Spine2',C)
    P,F=capraz(ag,(.155,1.46),(-.15,1.02),.032,.03); B.ekle(P,F,B.agirlik(P,ag),'#121118')
def alaz(B):  # anka
    KOR,AL,KM='#ff7a1a','#ffb52e','#a3161c'; ag=B.agac(govde)
    def tuy(c,yon,ust,L,W,kemik,sal=.3,e=.75,egim=.2):
        P,F=yaprak(c,yon,ust,L,W,egim); t=np.repeat(np.linspace(0,1,5),3)[:,None]; o=np.tile([0,1,0],5)[:,None]; C=hexc(KM)*(1-t)+hexc(KOR)*t; C=C*(1-.55*o*(1-t))+hexc(AL)*.55*o*(1-t)*.6; B.ekle(P,F,kemik,np.clip(C,0,1),isik=(e*t[:,0]**1.3),sal=sal*t[:,0],dok=0,pur=.6,ao=False)
    he=B.agac(lambda a:a=='Head') # miğfer sorgucu
    for i,a in enumerate(np.linspace(-.55,1.75,13)):
        d=A_([0,np.cos(a),np.sin(a)]); c=A_([0,1.70,-.02]); h=he.ray_cast(Vector(c+d*.4),Vector(-d),.4); p=A_(h[0])-d*.008; yon=unit(d*.8+A_([0,np.cos(a+1.2),np.sin(a+1.2)])*.9); L=.085+.075*np.sin(i/12*pi)
        tuy(p,yon,(1,0,0),L,.026,'Head',.18,.85,0)
        for s in(-1,1): tuy(p+A_([s*.012,-.004,0]),unit(yon+A_([s*.22,0,0])),(1,0,0),L*.72,.02,'Head',.18,.6,0)
    def rk(V,t,q): C=hexc('#2b2324')*(1-t[:,None])+hexc(KM)*t[:,None]; k=t>.86; C[k]=hexc(KOR); return C,np.where(k,.8,0)
    for s in'LR':
        omuzluk(B,s,rk,3,.15,.092,met=.55,pur=.42,dok=.2); sargi(B,s,'Forearm','Hand',.30,.98,.012,.008,'#2b2324',(KOR,(2,8)),.8,n=11,met=.5,pur=.45,dok=.2)
        sargi(B,s,'Calf','Foot',.12,.70,.024,.018,'#2b2324',(KOR,(1,)),.8,n=9,met=.5,pur=.45,dok=.2)
    # anka kuyruğu: sırttan inen tüyler
    for k,(y,n,L,W) in enumerate([(1.42,9,.30,.034),(1.33,9,.36,.036),(1.20,9,.44,.04),(1.06,7,.50,.044)]):
        for i in range(n):
            f=(i/(n-1)*2-1); a=pi-f*(.95-.05*k); d=A_([np.sin(a),0,-np.cos(a)]); c=A_([0,y-.05*f*f,.02]); h=ag.ray_cast(Vector(c+d*.4),Vector(-d),.4)
            if h[0] is None: continue
            tuy(A_(h[0])+d*(.022-.003*k),unit(A_([f*.28,-1,.16])),d,L*(1-.25*abs(f)),W,'Spine2' if k<2 else 'Spine1' if k<3 else 'Spine',.55,.7,-.06)
    def kus(V): # göğüste anka arması
        return np.tile(hexc('#231c1e'),(len(V),1)),np.zeros(len(V))
    govdesar(B,ag,1.0,1.06,.016,kus,ny=5,met=.3)
    P,F=kure([0,1.03,-.155],(.04,.034,.014)); B.ekle(P,F,'Spine',AL,isik=.7,met=.5,pur=.3,dok=0)
def ayaz(B):  # buz
    MV,KR,BUZ='#2a5f9e','#eef4fa','#9fe0ff'; ag=B.agac(govde); au=B.agac(ustk)
    R=kap(B,[(-.165,.118,1.862,1.50),(-.12,.132,1.885,1.485),(-.05,.141,1.888,1.47),(.03,.140,1.872,1.465),(.10,.122,1.832,1.47),(.15,.080,1.76,1.50),(.172,.002,1.655,1.645)],MV,'#dfe9f2',KR)
    e=R[:,0]; ds=unit(e-A_([0,1.68,-.10])); kurk(B,e,ds,.017,KR,lambda p:B.karis(p,OMUZ),.034,3)
    pelerin(B,au,1.535,lambda t:.20+.03*abs(np.cos(t)),MV,KR,pay=.02,kiv=.005,kn=7,kal=.008,sal=.15); 
    P,D=halka(B.agac(lambda a:a in('Neck','Spine2','L Clavicle','R Clavicle')),1.515,.01,.03,44); P=np.r_[P,P[:1]]; D=np.r_[D,D[:1]]; kurk(B,P,D+[0,.3,0],.022,KR,lambda p:B.agirlik(p,ag),.032,2)
    gozluk(B,1.692,-.146,.036,.031,'#dfe8f0','#3fb4ff',.35,ry=.026)
    for s in'LR':
        sx=1 if s=='R' else -1; O=B.J[s+' UpperArm']; d=unit(B.J[s+' Forearm']-O)
        for x,z,L,r,q in((.0,0,.17,.026,0),(.035,-.045,.12,.02,.3),(.03,.05,.13,.021,.2),(-.045,.02,.11,.018,-.35),(.07,.0,.105,.018,.55),(-.03,-.05,.085,.015,-.2)):
            P,F=kristal(O+d*x+A_([sx*.02,.055,z]),(sx*(.55+q),1,z*7),L,r); C=hexc('#5fb8ee')*(1-ss(0,L,P[:,1]-P[:,1].min())[:,None])+hexc('#e9f9ff')*ss(0,L,P[:,1]-P[:,1].min())[:,None]; SI,SW=B.kemik(P,s+' UpperArm'); SI[:,1]=B.ad.index(s+' Clavicle'); SW[:,0]=.5; SW[:,1]=.5; B.ekle(P,F,(SI,SW),C,isik=.22,met=.15,pur=.12,dok=0,duz=True,ao=False)
        sargi(B,s,'Forearm','Hand',.30,.84,.012,.008,MV,(BUZ,(1,7)),.35,n=9)
        a,b=B.J[s+' Forearm'],B.J[s+' Hand']
        for t,L in((.42,.075),(.56,.062),(.69,.05)): P,F=kristal(a+(b-a)*t+A_([0,.045,.0]),unit(A_([0,1,0])-(b-a)*1.6),L,.013); B.ekle(P,F,s+' Forearm','#bdeaff',isik=.25,pur=.12,dok=0,duz=True,ao=False)
        sargi(B,s,'Calf','Foot',.42,.98,.018,.020,'#dfe7ee',(MV,(3,6)),0,n=11); V=uzuvsar(B,s,'Calf','Foot',.40,.44,.022,.022,n=2)[:,0]; V=np.r_[V,V[:1]]; kurk(B,V,unit(V-V.mean(0)),.014,KR,s+' Calf',.026,2)
    P,F=capraz(ag,(-.13,1.45),(.15,1.0),.034,.012); B.ekle(P,F,B.agirlik(P,ag),'#20303f') # dağcı ipi
    for k in range(5): T=[A_([.0+np.cos(a)*.10,1.18+np.sin(a)*.15,.185+k*.011+.01*np.cos(a*2)]) for a in np.linspace(0,2*pi,25)]; P,F=boru(T,.008,6,duz2=(0,0,1)); B.ekle(P,F,'Spine2','#58c0f0' if k%2 else '#e8eef4')
def bora(B):  # rüzgâr
    TK,BY,SR,KY='#1aa79c','#f3f5f2','#ffd34a','#23282e'; ag=B.agac(govde); au=B.agac(ustk)
    gozluk(B,1.762,-.135,.038,.031,'#c9a35a','#58f0dc',.3,ry=.025,egim=.25,kayis='#4a2f1d',bosluk=.006)
    # boyna dolanan atkı ve arkaya uçuşan uçları
    na=B.agac(lambda a:a in('Neck','Spine2','L Clavicle','R Clavicle','Head'))
    for y,r,f in((1.505,.026,0),(1.535,.023,1.7)):
        P,D=halka(na,y,.01,.018,44); P[:,1]+=.012*np.sin(np.arange(44)/44*2*pi+f); P=np.r_[P,P[:1]]; V,F=boru(P,[r*(1+.12*np.sin(i*1.3+f)) for i in range(45)],10); C=np.tile(hexc(SR),(len(V),1))*(1+.10*np.sin(np.arange(len(V))*2*pi/10*3))[:,None]; B.ekle(V,F,lambda p:B.karis(p,[('Neck',1.56),('Spine2',1.49)]),np.clip(C,0,1))
    kuyruk(B,[-.05,1.53,.13],[-.35,-.42,1],.62,.105,SR,'Spine2',BY,sal=1.5,dalga=.06,n=22); kuyruk(B,[.02,1.52,.135],[.12,-.62,1],.5,.095,SR,'Spine2',BY,sal=1.5,dalga=.055,n=20)
    # kanat gibi iki parçalı kısa pelerin
    for s in(-1,1):
        for k in range(5):
            c=A_([s*(.05+.03*k),1.44-.012*k,.125-.012*k]); kuyruk(B,c,[s*(.10+.15*k),-1,.34-.03*k],.60-.075*k,.085,[TK,BY][k%2],'Spine2',BY if k%2==0 else TK,sal=1.0,dalga=.03,n=14)
    # paraşüt kuşamı
    for q in(1,-1): P,F=capraz(ag,(q*.13,1.46),(-q*.05,.93),.036,.020); B.ekle(P,F,B.agirlik(P,ag),KY)
    govdesar(B,ag,.985,1.03,.014,lambda V:(np.tile(hexc(KY),(len(V),1)),np.zeros(len(V))),ny=5)
    P,F=kutu([0,1.20,-.158],(.034,.028,.012)); B.ekle(P,F,'Spine1','#c3c8cc',met=.9,pur=.3,dok=0); P,F=kure([0,1.20,-.172],(.017,.017,.007)); B.ekle(P,F,'Spine1','#58f0dc',isik=.6,dok=0)
    for s in'LR':
        sargi(B,s,'Calf','Foot',.30,.80,.020,.016,TK,(BY,(1,4,7)),0,n=9); sargi(B,s,'Forearm','Hand',.45,.93,.010,.007,KY,(SR,(1,7)),0,n=9)
def defne(B):  # şifacı
    YS,KY,AC,AL='#2c6b3a','#16351f','#8fd06a','#d9b765'; ag=B.agac(govde); au=B.agac(ustk); he=B.agac(lambda a:a=='Head')
    # defne tacı
    for s in(-1,1):
        for i in range(9):
            a=.22+i*.27; y=1.745-.0*i+.018*np.cos(a); d=A_([s*np.sin(a),0,-np.cos(a)]); c=A_([0,y,.055]); h=he.ray_cast(Vector(c+d*.3),Vector(-d),.3); p=A_(h[0]) if h[0] is not None else c+d*.09; tg=A_([-s*np.cos(a),0,-np.sin(a)])
            for u in(.75,-.35): P,F=yaprak(p+d*.004+A_([0,.0,0]),unit(tg+A_([0,u,0])+d*.42),d,.05,.0115,.0); t=np.tile([0,1,0],5)[:,None]; B.ekle(P,F,'Head',np.clip(hexc('#4f9a45')*(1-t)+hexc(AL)*t,0,1),dok=0,pur=.5,ao=False)
    # yapraklı pelerin, arkada uzun
    pelerin(B,au,1.52,lambda t:.21+.60*ss(1.75,2.5,min(t,2*pi-t)),YS,AL,pay=.018,kiv=.012,kn=9,z0=.05,ic=KY,sal=.9,nt=54)
    # arkaya düşmüş kapşon
    P,D=halka(B.agac(lambda a:a in('Neck','Spine2','L Clavicle','R Clavicle')),1.52,.05,.02,40,.9,2*pi-.9); f=np.sin(np.linspace(0,pi,40)); R=np.stack([P+A_([0,.012,0])+D*(.012+.028*f[:,None])*np.sin(t*pi)*1.7+A_([0,-1,0])*(t*(.03+.15*f[:,None]))+D*t*.035*f[:,None] for t in np.linspace(0,1,9)],1); V,F=kabuk(R,.006); B.ekle(V,F,lambda p:B.agirlik(p,ag),YS)
    # omuzda yaprak katları
    for k,(r,n) in enumerate(((.0,22),(.06,26))):
        P,D=halka(B.agac(lambda a:a in('Neck','Spine2','L Clavicle','R Clavicle','L UpperArm','R UpperArm')),1.52,.05,.03,n)
        for p,d in zip(P,D):
            q=p+d*(r+.016)+A_([0,-.004-r*.5,0]); l,nn,_,_=au.find_nearest(Vector(q)); q=A_(l)+A_(nn)*(.034-k*.004); yon=unit(d*1+A_([0,-.75,0])-A_(nn)*(unit(d+A_([0,-.75,0]))@A_(nn))*.8); V,F=yaprak(q,yon,A_(nn),.095,.027,.05); t=np.tile([0,1,0],5)[:,None]; B.ekle(V,F,lambda p:B.agirlik(p,au),np.clip((hexc('#3f8a3c') if k else hexc('#62b04c'))*(1-t)+hexc(AC)*t,0,1),dok=0,pur=.6,ao=False)
    P,F=kure([0,1.485,-.082],(.021,.021,.011)); B.ekle(P,F,'Spine2','#7dffa0',isik=.75,dok=0,pur=.2,ao=False); P,F=boru([A_([np.cos(a)*.024,1.485+np.sin(a)*.024,-.082]) for a in np.linspace(0,2*pi,21)],.005,6,duz2=(0,0,1)); B.ekle(P,F,'Spine2',AL,met=.85,pur=.3,dok=0)
    # ot çantası
    P,F=capraz(ag,(-.12,1.47),(.17,1.0),.034,.012); B.ekle(P,F,B.agirlik(P,ag),'#6a4526')
    c=A_([.235,.93,.02]); P,F=kutu(c,(.045,.085,.09),b=.25); B.ekle(P,F,'Pelvis','#7a5230'); P,F=kutu(c+[.012,.03,0],(.044,.06,.094),b=.25); B.ekle(P,F,'Pelvis','#8d6138'); P,F=kure(c+[.06,-.02,0],(.006,.014,.014)); B.ekle(P,F,'Pelvis',AL,met=.9,pur=.3,dok=0)
    for i in range(9): P,F=yaprak(c+[rng.uniform(-.02,.03),.075,rng.uniform(-.07,.07)],(rng.uniform(-.4,.5),1,rng.uniform(-.5,.5)),(1,0,.2),rng.uniform(.07,.12),.018,.12); B.ekle(P,F,'Pelvis',hexc(AC)*rng.uniform(.6,1),dok=0,pur=.6,ao=False)
    for i,(x,k) in enumerate(((-.10,'#7dffa0'),(-.055,'#ffcf5a'))): # şişeler
        p=A_([x,1.0,-.155]); P,F=silindir(p-[0,.034,0],p+[0,.022,0],.015,10); B.ekle(P,F,'Pelvis',k,isik=.45,pur=.1,dok=0,ao=False); P,F=silindir(p+[0,.022,0],p+[0,.038,0],.008,8); B.ekle(P,F,'Pelvis','#8d6138',dok=0)
    govdesar(B,ag,1.015,1.05,.018,lambda V:(np.tile(hexc('#6a4526'),(len(V),1)),np.zeros(len(V))),ny=4)
    for s in'LR': sargi(B,s,'Forearm','Hand',.35,.88,.010,.007,'#6a4526',(AL,(1,7)),0,n=9)
def cakmak(B):  # mühendis
    TN,ME,KO,DR='#ff7a1f','#8d959c','#2a2e33','#8a5a2f'; ag=B.agac(govde)
    gozluk(B,1.80,-.137,.040,.034,'#6b7278','#ffb030',.45,ry=.030,egim=.35,bosluk=.008)
    # sırt makinesi
    P,F=kutu([0,1.27,.215],(.135,.175,.062),b=.22); B.ekle(P,F,'Spine2',KO,met=.5,pur=.5,dok=.2); P,F=kutu([0,1.27,.272],(.105,.135,.014),b=.25); B.ekle(P,F,'Spine2',ME,met=.8,pur=.4,dok=.1)
    for s in(-1,1): P,F=silindir([s*.165,1.11,.215],[s*.165,1.40,.215],.036,16); B.ekle(P,F,'Spine2',TN,met=.45,pur=.35,dok=0); P,F=silindir([s*.165,1.40,.215],[s*.165,1.435,.215],.018,10); B.ekle(P,F,'Spine2',ME,met=.9,pur=.3,dok=0)
    for c,r,n,k in(([-.038,1.305,.292],.052,12,'#c9a35a'),([.052,1.225,.292],.036,9,ME)): P,F=disli(c,(0,0,1),r,.008,n); B.ekle(P,F,'Spine2',k,met=.9,pur=.35,dok=0,duz=True); P,F=kure(c,(.014,.014,.014)); B.ekle(P,F,'Spine2',KO,met=.7,pur=.4,dok=0)
    P,F=kure([.055,1.35,.288],(.022,.022,.010)); B.ekle(P,F,'Spine2','#ffb030',isik=.9,dok=0,ao=False)
    for i in range(3): P,F=kutu([-.03+i*0,1.175+i*.018,.287],(.045,.005,.004)); B.ekle(P,F,'Spine2',TN,isik=.7,dok=0,ao=False)
    P,F=boru([[.105,1.43,.2],[.107,1.6,.205],[.112,1.80,.215]],[.006,.004,.003],6); B.ekle(P,F,'Spine2',KO,met=.6,dok=0); P,F=kure([.112,1.805,.215],.012); B.ekle(P,F,'Spine2','#ff3b2f',isik=.9,dok=0,ao=False)
    # İngiliz anahtarı
    a,b=A_([-.13,1.05,.30]),A_([-.02,1.50,.30]); P,F=boru([a,(a+b)/2,b],.016,8,.008,duz2=(0,0,1)); B.ekle(P,F,'Spine2','#aab2b8',met=.95,pur=.28,dok=0); d=unit(b-a); w=np.cross(d,[0,0,1])
    for s in(-1,1): P,F=kutu(b+d*.035+w*s*.025,(.012,.034,.010),np.stack([w,d,[0,0,1]],1)); B.ekle(P,F,'Spine2','#aab2b8',met=.95,pur=.28,dok=0)
    P,F=kutu(b+d*.006,(.036,.014,.011),np.stack([w,d,[0,0,1]],1)); B.ekle(P,F,'Spine2','#aab2b8',met=.95,pur=.28,dok=0)
    for q in(1,-1): P,F=capraz(ag,(q*.13,1.46),(q*.10,1.02),.036,.024); B.ekle(P,F,B.agirlik(P,ag),KO)
    # alet kemeri
    govdesar(B,ag,.955,1.01,.020,lambda V:(np.tile(hexc(DR),(len(V),1)),np.zeros(len(V))),ny=5)
    P,F=kutu([0,.982,-.165],(.034,.030,.008)); B.ekle(P,F,'Pelvis','#c9a35a',met=.9,pur=.3,dok=0)
    for s in(-1,1):
        for an,h in((.62,.055),(1.35,.07)):
            d=A_([s*np.sin(an),0,-np.cos(an)]); c=A_([0,.94,.02]); q=ag.ray_cast(Vector(c+d*.4),Vector(-d),.4); p=A_(q[0])+d*.045; P,F=kutu(p,(.045,h,.026),bak(d),.25); B.ekle(P,F,'Pelvis',DR); P,F=kutu(p+d*.010+A_([0,h*.55,0]),(.047,h*.42,.024),bak(d),.25); B.ekle(P,F,'Pelvis','#a26c3a')
            if an<1:
                for i in(-1,1): t=np.cross(d,[0,1,0]); P,F=silindir(p+t*i*.02,p+t*i*.02+A_([0,h+.055,0]),.009,8); B.ekle(P,F,'Pelvis',TN if i>0 else '#e8c33a',dok=0,pur=.4); 
    def rk(V,t,q): C=np.tile(hexc(['#59616a','#6b747d','#59616a'][q]),(len(V),1)); k=t>.8; C[k]=hexc(TN); return C,np.zeros(len(V))
    omuzluk(B,'L',rk,3,.15,.092,met=.75,pur=.4,dok=.15)
    for s in'LR':
        sargi(B,s,'Forearm','Hand',.40,.90,.012,.010,KO,(TN,(1,7)),0,n=9,met=.3); P,F=kure(B.J[s+' Calf']+A_([0,-.005,-.075]),(.056,.075,.030),16,9); B.ekle(P,F,s+' Calf',KO,met=.3,pur=.5,dok=.3)
if __name__=='__main__':
    for c in(os.environ.get('TEK') or 'gece,alaz,ayaz,bora,defne,cakmak').split(','): B=Beden(c); globals()[c](B); B.bitir(c)
