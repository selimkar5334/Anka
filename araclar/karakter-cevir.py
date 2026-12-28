# Microsoft Rocketbox (MIT) insan modellerini oyunun okuduğu küçük biçime çevirir. Oyunun kendisi bu dosyayı kullanmaz.
# Çalıştırma: "pip install bpy pillow" kurulu bir Python ile:  python karakter-cevir.py <kaynak klasör> <çıktı klasörü>
# Kaynak klasörde her modelin kendi klasörü olmalı (.fbx ve .tga dosyaları): https://github.com/microsoft/Microsoft-Rocketbox
import bpy,sys,os,json,struct,colorsys
import numpy as np
from PIL import Image
SRC,OUT=sys.argv[-2:]
MOD={'alaz':'Male_Adult_04','ayaz':'Police_Male_04','bora':'Male_Adult_09','gece':'Male_Adult_18','defne':'Female_Adult_04','cakmak':'Police_Male_06'}
B=['Pelvis','Spine','Spine1','Spine2','Neck','Head']+[f'{s} {n}' for s in 'LR' for n in ['Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0']]
PAR={'Pelvis':None,'Spine':'Pelvis','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck'}
for s in 'LR': PAR.update({f'{s} Clavicle':'Spine2',f'{s} UpperArm':f'{s} Clavicle',f'{s} Forearm':f'{s} UpperArm',f'{s} Hand':f'{s} Forearm',f'{s} Thigh':'Pelvis',f'{s} Calf':f'{s} Thigh',f'{s} Foot':f'{s} Calf',f'{s} Toe0':f'{s} Foot'})
ATLA={'alaz':{'opacity'},'ayaz':{'pistol','equipment'}} # kullanılmayan parçalar
G=np.array([[-1,0,0],[0,0,1],[0,1,0]],float) # Blender -> oyun ekseni
unit=lambda v:v/np.linalg.norm(v)
def rot(ax,a):
    x,y,z=ax;c,s=np.cos(a),np.sin(a);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+s*K+(1-c)*K@K
def hue(im,test,h2,sat=1,val=1):
    a=np.asarray(im.convert('HSV')).astype(float);h,s,v=a[...,0]/255,a[...,1]/255,a[...,2]/255;m=test(h,s,v);h=np.where(m,h2,h);s=np.where(m,np.clip(s*sat,0,1),s);v=np.where(m,np.clip(v*val,0,1),v)
    return Image.fromarray((np.stack([h,s,v],-1)*255).astype('uint8'),'HSV').convert('RGB')
# ---- kumaş boyama: her karakterin rengi ve deseni kendi dokusuna işlenir ----
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
def gurultu(X,Y,k,tohum=0):
    r=np.random.default_rng(tohum); g=r.random((66,66)); x,y=(X*k)%64,(Y*k)%64; i,j=x.astype(int),y.astype(int); f,h=x-i,y-j; f=f*f*(3-2*f); h=h*h*(3-2*h)
    return (g[j,i]*(1-f)+g[j,i+1]*f)*(1-h)+(g[j+1,i]*(1-f)+g[j+1,i+1]*f)*h
def boya(cid,t,im):
    a=np.asarray(im.convert('RGB')).astype(float)/255; hh,ww=a.shape[:2]; Y,X=np.mgrid[0:hh,0:ww]; X=(X+.5)/ww; Y=(Y+.5)/hh; hs=np.asarray(im.convert('HSV')).astype(float)/255; H,S,V=hs[...,0],hs[...,1],hs[...,2]; L=a@[.3,.59,.11]
    c=lambda q:np.array([int(q[i:i+2],16)/255 for i in(1,3,5)])
    def ko(m,renk,gol=None): # m maskesine renk ver; gölge/kıvrım korunur
        nonlocal a; m=np.clip(m,0,1)[...,None].astype(float); g=(gol if gol is not None else np.ones_like(L))[...,None]; a=a*(1-m)+np.clip(c(renk)*g,0,1)*m
    kol=(X<.31)|(X>.69)
    if cid=='gece':
        if t=='body':
            ten=(Y>.82)&(X<.24)|(Y>.82)&(X>.76); gri=(~kol)&(Y<.83)|kol&(Y>.42)&(Y<.83)
            ko(gri&~ten,'#211f2c',.45+L*1.25); ko(ten,'#15141b',.55+L*1.2); ko((~kol|(Y>.42))&~gri&~ten|(X>.24)&(X<.42)&(Y>.70)|(X>.58)&(X<.76)&(Y>.70),'#1a1822',.4+L*.9)
            M='#6a3fc4'; g=.45+L*1.15; d=(X-.5)+(Y-.375)*.62; on=(~kol)&(Y>.40)&(Y<.60)
            ko(on&(np.abs(d-.045)<.0085),M,g); ko(on&(np.abs(d-.075)<.004),M,g)              # çapraz yaka
            for y0,y1 in((.585,.628),(.045,.088)): ko((~kol)&(X>.32)&(X<.68)&(Y>y0)&(Y<y1),M,(.40+L*1.0)*(.88+.16*np.sin(Y*900))) # kuşak
            for y in(.66,.70,.74): ko(kol&(np.abs(Y-y-.03*np.sin(X*25)*0)<.007),M,g)          # kol sargısı
            for y in(.29,.33,.37): ko(kol&(np.abs(Y-y)<.006),M,.45+L*4)
        if t=='head':
            goz=((X<.36)&(Y>.80)|(X<.21)&(Y>.56))&~((V>.5)&(S<.25)&(Y<.8)); e=((X-.5)/.135)**2+((Y-.275)/.047)**2; m=ss(.9,1.08,e)*(~goz); kv=1+.10*np.sin(Y*150+np.cos((X-.5)*9)*5)+.12*(gurultu(X,Y,30)-.5)
            ko(m,'#1b1a24',(.75+L*.9)*kv); k=(np.abs(e-1.12)<.10)&~goz; ko(k*.8,'#34303f')
    if cid=='alaz':
        if t=='body':
            el=kol&(Y>.825); kot=kol&(Y<.42); ay=((X>.23)&(X<.42)|(X>.58)&(X<.77))&(Y>.68)&(V>.12)|((X>.29)&(X<.36)|(X>.64)&(X<.71))&(Y>.84); g=.40+L*2.0; mavi=(S>.45)&((H>.45)&(H<.62)|(H>.75)&(H<.95))&~el&~ay; ast=(S<.22)&(V>.36)&~kol&~ay
            c0=~el&~kot&~mavi&~ast&~ay; ko(c0,'#26242a',.45+L*3.0); ko(kot,'#2f2b2d',.40+L*2.3); ko(mavi,'#f06a1a',.55+np.clip(L,0,.5)*1.1); ko(ast,'#d8481a',.35+L*1.0); ko(ay&(S>.3),'#f06a1a')
            m=kol&(Y>.43)&(Y<.80); xo=np.where(X<.5,X-.155,X-.845); ko(m&(np.abs(xo)<.013),'#ff8a22',.7+L*1.6); ko(m&(np.abs(np.abs(xo)-.024)<.004),'#f3ece4',.6+L*1.6)
            n=gurultu(X,Y,26,1)*.6+gurultu(X,Y,60,2)*.4; f=np.zeros_like(X)
            for q,u in((kol&(Y>.60)&(Y<.80),(.82-Y)/.16),(~kol&(X>.33)&(X<.67)&(Y<.17),(.0+Y)/.13)): f=np.where(q,1.05-u-n*.95,f)
            ko(ss(.0,.10,f),'#a3200f',g); ko(ss(.14,.26,f),'#ee5a12',g); ko(ss(.34,.52,f),'#ffb52e',g)
    if cid=='ayaz':
        if t=='body':
            pan=kol&(Y<.405); kisa=kol&(Y>.405)&(Y<.615)&(V<.45); on=kol&(Y>=.60)&~kisa&(Y<.845); el=kol&(Y>=.845); ust=(X>.32)&(X<.68)&(Y>.06)&(Y<.755); Lk=np.minimum(L,.17); ay=~kol&~ust
            ko(ust,'#e6eef4',.42+Lk*4.2); ko(kisa,'#e6eef4',.42+Lk*4.2); ko(pan,'#2a3f5c',.55+Lk*4.5); ko(on,'#1c2a3c',.55+L*.75); ko(el,'#121a24',.5+L*.9); ko(ay,'#1b2431',.5+Lk*3)
            BZ='#35b4f2'; g=.7+Lk*2; ko(kisa&(np.abs(Y-.575)<.010),BZ,g); ko(ust&(np.abs(np.abs(X-.5)-.118)<.006)&(Y>.42),BZ,g); ko(ust&(Y>.42)&(Y<.50),'#2a3f5c',.55+Lk*4.5); ko(ust&(np.abs(Y-.503)<.005),BZ,g)
            u,v=X-.5,Y-.21; r=np.hypot(u,v); th=np.arctan2(v,u); q=np.abs(((th/(np.pi/3))%1)-.5); d1=r*np.sin(np.abs(q-.5)*np.pi/3); kr=(d1<.0045)&(r<.085)  # sırtta kar tanesi
            for ro in(.045,.066): kr|=(np.abs(r-ro+np.abs(q-.5)*-.06)<.004)&(np.abs(q-.5)<.22)
            ko(kr,BZ,g); ko(on&(np.abs(Y-.70)<.006),BZ)
        if t=='head': m=ss(.95,1.15,((X-.5)/.25)**2+((Y-.36)/.245)**2)*(Y<.40); ko(m*.62,'#c3ced8',(.35+L*1.1)*(.72+.5*gurultu(X,Y,300,3)))
    if cid=='bora':
        if t=='body':
            top=(~kol)|(kol&(Y>.42)&(Y<.575)&(V<.35)&(S<.5)); p=(X>.40)&(X<.64)&(Y>.47)&(Y<.72); L2=np.clip(np.where(p|(Y>.69),np.roll(L,410,0),L),0,.3); g=.55+L2*3.2
            TK='#14a79c'; BY='#eef5f2'; ko(top&(Y<.88),'#23292f',g); yk=top&(kol|(np.abs(Y-.40)<.105+.03*np.abs(X-.5)/.18)); ko(yk&(Y<.88),TK,g)
            for y0,w in((.522,.009),(.275,.009)): ko((~kol)&(np.abs(Y-y0-(.03 if y0>.4 else -.03)*np.abs(X-.5)/.18)<w)&(X>.3)&(X<.7),BY,.85+L2) # omuz parçasının kenarı
            for q in(.095,.125,.15): ko((~kol)&(np.abs(Y-.06-q-.014*np.sin(X*26+q*30))<.005)&(X>.36)&(X<.64),TK,.8+L2)
            for q,u0,u1 in((.575,.36,.52),(.597,.38,.58),(.619,.35,.50)): ko((~kol)&(np.abs(Y-q-.010*np.sin(X*24+q*40))<.0048*np.clip((X-u0)*18,0,1)*np.clip((u1-X)*18,0,1))&(X>u0)&(X<u1),TK,.8+L2)
            kot=kol&(Y<.44); ko(kot,'#2b3138',.35+L*1.7); ko(kot&(np.abs(np.where(X<.5,X-.15,X-.85))<.007),TK,.5+L*1.2); ko(kol&(Y>.545)&(Y<.562)&(V<.4),BY)
            b=kol&(Y>.60)&(Y<.835); ko(b,'#23292f',.5+L*.8); ko(b&(np.abs(Y-.70)<.030)&(((Y*40+X*4)%1)<.5),TK,.6+L*.55)
    if cid=='defne':
        if t=='body':
            el=(Y<.27)&((X<.22)|(X>.78)); kolu=(Y>.27)&(Y<.56); govdeb=(X>.30)&(X<.70)&(Y<.735); kap=(Y>.80)&(X>.26)&(X<.72); ten=(V>.58)&(S<.55)&(X>.42)&(X<.58)&(Y>.42)&(Y<.53); cek=(kolu|govdeb|kap)&~el&~ten&(V>.13)&(S>.2)
            g=.40+L*2.5; YS='#3aa35a'; ko(cek,'#e9efe8',g); ko(cek&kap,YS,.4+L*2.3); ko(cek&(Y>.665)&(X>.3)&(X<.7),YS,.4+L*2.3); ko(cek&(Y<.045),YS,.4+L*2.3); ko(cek&((X<.075)|(X>.925)),YS,.4+L*2.3)
            ko(cek&kolu&((X<.29)|(X>.71))&(np.abs(Y-.385)<.012),YS,.45+L*2.2)
            pan=(Y>.56)&(Y<.87)&((X<.30)|(X>.70)); ko(pan|((Y>=.87)&(Y<.96)&((X<.30)|(X>.70))&(V>.30)),'#2c3a33',.35+L*1.35)
            x0,y0,b=.5,.185,.045 # sırtta defne yaprağı
            for k in range(-3,4):
                if k==0: continue
                s=1 if k>0 else -1; yy=y0+(abs(k)-2)*b*.75; u,v=(X-x0)*s,(Y-yy); r1=u*.8+v*.6; r2=-u*.6+v*.8; ko(((r1-b*.5)/(b*.55))**2+(r2/(b*.2))**2<1,YS,.45+L*2.1)
            ko((np.abs(X-x0)<b*.05)&(np.abs(Y-y0)<b*1.7),YS,.45+L*2.1)
    if cid=='cakmak':
        if t=='body':
            kot=kol&(Y<.42); bez=(S<.16)&(V>.38)&~kot; yaz=(~kol)&(X>.40)&(X<.60)&((Y>.55)&(Y<.645)|(Y>.29)&(Y<.37)); bez&=~yaz; on=kol&(Y>.615)&(Y<.845); el=kol&(Y>=.845); yel=(~kol)&(X>.30)&(X<.70)&(Y>.07)&(Y<.75)&~bez; Lk=np.where(yaz,.10,np.minimum(L,.22))
            ko(yel,'#d9792a',.42+Lk*3.6); ko(yel&yaz,'#26292e',.9+.2*gurultu(X,Y,80)); ko(bez,'#33383f',.30+L*.85); ko(on,'#33383f',.45+L*.75); ko(el,'#17191c',.5+L*.9); ko(kot,'#2f353d',.40+L*1.9)
            for y0 in(.60,.33): ko(yel&(np.abs(Y-y0)<.010)&(((X*30+Y*30)%1)<.5)&(X>.42)&(X<.58),'#ffd23e') # ikaz şeridi
            ko(kol&(np.abs(Y-.70)<.007),'#ff9a3c')
    return Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
for cid,name in MOD.items():
    if os.environ.get('TEK') and cid not in os.environ['TEK'].split(','): continue
    bpy.ops.wm.read_factory_settings(use_empty=True); d=f'{SRC}/{name}'
    bpy.ops.import_scene.fbx(filepath=f'{d}/{name}.fbx')
    arm=next(o for o in bpy.data.objects if o.type=='ARMATURE'); ob=next(o for o in bpy.data.objects if o.type=='MESH'); me=ob.data
    head={b.name.replace('Bip01 ',''):G@np.array(arm.matrix_world@b.head_local) for b in arm.data.bones}; tail={b.name.replace('Bip01 ',''):b for b in arm.data.bones}
    par0={k:(b.parent.name.replace('Bip01 ','') if b.parent else None) for k,b in tail.items()}
    M=np.array(ob.matrix_world); P=np.array([v.co for v in me.vertices]); P=(P@M[:3,:3].T+M[:3,3])@G.T
    NM=G@(M[:3,:3]/np.linalg.norm(M[:3,0])); gn=[g.name.replace('Bip01 ','') for g in ob.vertex_groups]
    W0=[[(gn[g.group],g.weight) for g in v.groups if g.weight>1e-4 and gn[g.group] in head] for v in me.vertices]
    # parmakları kavrama biçiminde bük, sonra ele bağla
    acc={k:(np.eye(3),np.zeros(3)) for k in head}; info={}
    for s in 'LR':
        hd=head[f'{s} Hand']; kn=[head[f'{s} Finger{i}'] for i in(1,2,3,4)]; dr=unit(np.mean(kn,0)-hd); lat=unit(kn[3]-kn[0]); n=unit(np.cross(dr,lat)); n=n if n@(np.array([0,hd[1]-.5,0])-hd)>0 else -n; info[s]={'dir':dr.tolist(),'palm':n.tolist(),'grip':(np.mean(kn,0)*.72+hd*.28-hd).tolist()}
        def chain(names,ax,ang):
            R,t=np.eye(3),np.zeros(3)
            for nm,a in zip(names,ang):
                p=head[nm]; q=R@p+t; r=rot(ax,a); R2=r@R; t=q-R2@p; R=R2; acc[nm]=(R,t)
        ax=unit(np.cross(dr,n))
        for i in(1,2,3,4): chain([f'{s} Finger{i}',f'{s} Finger{i}1',f'{s} Finger{i}2'],ax,[.75+.05*i,1.05,.6])
        th=unit(head[f'{s} Finger01']-head[f'{s} Finger0']); chain([f'{s} Finger0',f'{s} Finger01',f'{s} Finger02'],unit(np.cross(th,n+dr*.3)),[.35,.35,.45])
    def fold(k):
        while k not in B: k=par0[k]
        return k
    P2=np.zeros_like(P); RN=np.zeros((len(P),3,3)); SI=np.zeros((len(P),4),np.uint8); SW=np.zeros((len(P),4))
    for i,w in enumerate(W0):
        tw=sum(x for _,x in w) or 1; dd={}
        for k,x in w:
            R,t=acc[k]; P2[i]+=(R@P[i]+t)*x/tw; RN[i]+=R*x/tw; f=fold(k); dd[f]=dd.get(f,0)+x/tw
        L=sorted(dd.items(),key=lambda q:-q[1])[:4]; q=sum(x for _,x in L)
        for j,(k,x) in enumerate(L): SI[i,j]=B.index(k); SW[i,j]=x/q
    lo=P2[:,1].min(); P2[:,1]-=lo; headTop=P2[SI[:,0]==B.index('Head')][:,1]; hj=head['Head'][1]-lo; k=1.6/hj  # kafa kemiği 1.60 m: isabet bölgeleriyle aynı yükseklik
    P2*=k
    J={b:(head[b]-[0,lo,0])*k for b in B}
    for s in 'LR': info[s]['grip']=(np.array(info[s]['grip'])*k).tolist()
    # dokular tek atlas: [gövde 1024 | kafa 1024x680 / diğerleri altta]
    tag=[m.name.split('_',1)[1].replace('_acu','') for m in me.materials]; ex=[t for t in tag if t not in('body','head')]; A=Image.new('RGB',(2048,1024),'#777'); AL=Image.new('L',(2048,1024),255); N=Image.new('RGB',(2048,1024),(128,128,255)); fl=os.listdir(d); rc={}
    ex=[t for t in ex if t not in ATLA.get(cid,())]
    for t in tag:
        if t in ATLA.get(cid,()): continue
        r=(0,0,1024,1024) if t=='body' else (1024,0,1024,680) if t=='head' else (1024+ex.index(t)*1024//len(ex),680,1024//len(ex),344); rc[t]=r
        c=Image.open(f"{d}/{next(f for f in fl if f'_{t}_color' in f)}"); al=c.getchannel('A') if t=='opacity' and c.mode=='RGBA' else None; c=c.convert('RGB')
        c=boya(cid,t,c.resize((1024,1024) if t in('body','head') else c.size,Image.LANCZOS)).resize(r[2:],Image.LANCZOS)
        A.paste(c,r[:2])
        if al: AL.paste(al.resize(r[2:],Image.LANCZOS),r[:2])
        nf=[f for f in fl if f'_{t}_normal' in f]
        if nf:
            c=Image.open(f'{d}/{nf[0]}').convert('RGB').resize(r[2:],Image.LANCZOS)
            if cid=='gece' and t=='head': c.paste((128,128,255),(int(.2*r[2]),int(.335*r[3]),int(.85*r[2]),int(.78*r[3])))
            N.paste(c,r[:2])
    op='opacity' in tag and 'opacity' not in ATLA.get(cid,())
    if op: A.putalpha(AL)
    A.save(f'{OUT}/{cid}.webp',quality=84,method=6,alpha_quality=80); N.resize((1024,512),Image.LANCZOS).save(f'{OUT}/{cid}-n.webp',quality=82,method=6)
    # köşeleri doku ve normale göre ayır
    uv=me.uv_layers[0].data; cn=me.corner_normals; me.calc_loop_triangles();
    key={}; out=[]; idx=[]; oob=0
    for tr in me.loop_triangles:
        t=tag[tr.material_index]
        if t in ATLA.get(cid,()): continue
        if cid=='ayaz' and t=='head' and all(uv[l].uv[0]>.40 and uv[l].uv[1]<.075 or uv[l].uv[0]>.55 and uv[l].uv[1]<.37 for l in tr.loops): continue # bere yok
        r=rc[t]
        for li in tr.loops:
            vi=me.loops[li].vertex_index; u,v=uv[li].uv; oob+=(u<-.01 or u>1.01 or v<-.01 or v>1.01); u=u%1 if not 0<=u<=1 else u; v=v%1 if not 0<=v<=1 else v; nn=unit(RN[vi]@(NM@np.array(cn[li].vector)))
            U=(r[0]+u*r[2])/2048; Vv=1-(r[1]+(1-v)*r[3])/1024; kk=(vi,round(U*4096),round(Vv*4096),*(nn*24).round().astype(int))
            if kk not in key: key[kk]=len(out); out.append((vi,U,Vv,*nn))
            idx.append(key[kk])
    O=np.array(out); vi=O[:,0].astype(int); n=len(O); assert n<65536
    pos=np.round(P2[vi]/2.2*32767).astype('<i2'); pos=np.c_[pos,np.zeros(n,'<i2')]; nor=np.c_[np.round(O[:,3:6]*127),np.zeros(n)].astype('i1'); u=np.round(np.clip(O[:,1:3],0,1)*65535).astype('<u2'); w=np.round(SW[vi]*255); w[:,0]+=255-w.sum(1); 
    H=json.dumps({'n':n,'i':len(idx),'b':[[b,B.index(PAR[b]) if PAR[b] else -1,*[round(float(x),4) for x in J[b]]] for b in B],'el':info,'op':op},separators=(',',':')).encode(); H+=b' '*((4-(len(H)+4)%4)%4)
    open(f'{OUT}/{cid}.bin','wb').write(struct.pack('<I',len(H))+H+pos.tobytes()+nor.tobytes()+u.astype('<u2').tobytes()+SI[vi].tobytes()+w.astype('u1').tobytes()+np.array(idx,'<u2').tobytes())
    print(cid,'köşe',n,'üçgen',len(idx)//3,'boy',round(float(P2[:,1].max()),2),'uv dışı',oob,{b:[round(float(x),2) for x in J[b]] for b in('L UpperArm','L Forearm','L Hand','L Thigh','L Calf','L Foot')},info['L'])
