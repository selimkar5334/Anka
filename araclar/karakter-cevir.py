# Microsoft Rocketbox (MIT) insan modellerini oyunun okuduğu küçük biçime çevirir. Oyunun kendisi bu dosyayı kullanmaz.
# Çalıştırma: "pip install bpy pillow" kurulu bir Python ile:  python karakter-cevir.py <kaynak klasör> <çıktı klasörü>
# Kaynak klasörde her modelin kendi klasörü olmalı (.fbx ve .tga dosyaları): https://github.com/microsoft/Microsoft-Rocketbox
import bpy,sys,os,json,struct,colorsys
import numpy as np
from PIL import Image
SRC,OUT=sys.argv[-2:]
MOD={'alaz':'Fire_Male_01','ayaz':'Male_Adult_17','bora':'Male_Adult_10','gece':'Police_Male_02','defne':'Medical_Female_03','cakmak':'Construction_Male_07'}
B=['Pelvis','Spine','Spine1','Spine2','Neck','Head']+[f'{s} {n}' for s in 'LR' for n in ['Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0']]
PAR={'Pelvis':None,'Spine':'Pelvis','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck'}
for s in 'LR': PAR.update({f'{s} Clavicle':'Spine2',f'{s} UpperArm':f'{s} Clavicle',f'{s} Forearm':f'{s} UpperArm',f'{s} Hand':f'{s} Forearm',f'{s} Thigh':'Pelvis',f'{s} Calf':f'{s} Thigh',f'{s} Foot':f'{s} Calf',f'{s} Toe0':f'{s} Foot'})
ATLA={'gece':{'helmet','opacity','equipment','pistol'}} # kostümün altında kalan parçalar (kostüm: kostum-cevir.py)
ORT={'defne':[[400,278,616,352,400,209]],'gece':[[440,252,580,326,440,330],[398,428,494,478,398,476]],'alaz':[[455,224,605,270,455,272]]} # [x0,y0,x1,y1, kopyalanacak yer]
G=np.array([[-1,0,0],[0,0,1],[0,1,0]],float) # Blender -> oyun ekseni
unit=lambda v:v/np.linalg.norm(v)
def rot(ax,a):
    x,y,z=ax;c,s=np.cos(a),np.sin(a);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+s*K+(1-c)*K@K
def hue(im,test,h2,sat=1,val=1):
    a=np.asarray(im.convert('HSV')).astype(float);h,s,v=a[...,0]/255,a[...,1]/255,a[...,2]/255;m=test(h,s,v);h=np.where(m,h2,h);s=np.where(m,np.clip(s*sat,0,1),s);v=np.where(m,np.clip(v*val,0,1),v)
    return Image.fromarray((np.stack([h,s,v],-1)*255).astype('uint8'),'HSV').convert('RGB')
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
    if cid=='ayaz':
        m=(SI[:,0]==B.index('Head'))&(P2[:,1]>1.72)&(P2[:,2]<-.12); P2[m,2]=-.12+(P2[m,2]+.12)*.08 # şapkanın siperi kapüşonun altına girsin
    J={b:(head[b]-[0,lo,0])*k for b in B}
    for s in 'LR': info[s]['grip']=(np.array(info[s]['grip'])*k).tolist()
    # dokular tek atlas: [gövde 1024 | kafa 1024x680 / diğerleri altta]
    tag=[m.name.split('_',1)[1] for m in me.materials]; ex=[t for t in tag if t not in('body','head')]; A=Image.new('RGB',(2048,1024),'#777'); AL=Image.new('L',(2048,1024),255); N=Image.new('RGB',(2048,1024),(128,128,255)); fl=os.listdir(d); rc={}
    for t in tag:
        r=(0,0,1024,1024) if t=='body' else (1024,0,1024,680) if t=='head' else (1024+ex.index(t)*1024//len(ex),680,1024//len(ex),344); rc[t]=r
        c=Image.open(f"{d}/{next(f for f in fl if f'_{t}_color' in f)}"); al=c.getchannel('A') if t=='opacity' and c.mode=='RGBA' else None; c=c.convert('RGB')
        if cid=='bora' and t=='body': c=hue(c,lambda h,s,v:((h<.03)|(h>.94))&(s>.45),.5,.95,1.0)
        if cid=='defne' and t=='body': c=hue(c,lambda h,s,v:(h>.55)&(h<.72)&(s>.35),.37,.62,.50)
        if cid=='alaz':
            if t=='helmet': c=hue(hue(c,lambda h,s,v:(s<.22)&(v>.3),.11,1,.95),lambda h,s,v:(h>.1)&(h<.2)&(s>.35),.985,1.05,.62)
            if t=='body': c=hue(hue(c,lambda h,s,v:(s<.3)&(v>.42),.04,.6,.33),lambda h,s,v:(h>.1)&(h<.2)&(s>.45),.055,1.1,1.05)
        if cid=='defne' and t=='body': c=hue(c,lambda h,s,v:(s<.16)&(v>.55),.13,1,.9); a=np.asarray(c).astype(float); q=(a.max(2)-a.min(2)<34)&(a.max(2)>135); a[q]*=[1,.86,.52]; c=Image.fromarray(a.astype('uint8'))
        if cid=='ayaz' and t=='body':
            w,h_=c.size; q=hue(c,lambda h,s,v:v>=0,.58,.35,1.45); m=Image.new('L',c.size,0)
            for z in((0,0,.305,.43),(.69,0,1,.43)): m.paste(255,(int(z[0]*w),int(z[1]*h_),int(z[2]*w),int(z[3]*h_)))
            c.paste(q,(0,0),m)
        if cid=='gece' and t=='head': # maskenin gümüş dikişini kapat (göz çevresi hariç)
            a=np.asarray(c).copy(); hh,ww=a.shape[:2]; Y,X=np.mgrid[0:hh,0:ww]; q=(a.max(2)>62)&(a.max(2).astype(int)-a.min(2)<40)&~((X>ww*.33)&(X<ww*.67)&(Y>hh*.07)&(Y<hh*.24)|(X>ww*.42)&(X<ww*.58)&(Y<hh*.12)); a[q]=[34,34,37]; c=Image.fromarray(a)
        c=c.resize(r[2:],Image.LANCZOS)
        if t=='body':
            for z in ORT.get(cid,[]): c.paste(c.crop(z[4:]+[z[4]+z[2]-z[0],z[5]+z[3]-z[1]]),z[:2])  # üniforma yazılarını kapat
        A.paste(c,r[:2])
        if al: AL.paste(al.resize(r[2:],Image.LANCZOS),r[:2])
        nf=[f for f in fl if f'_{t}_normal' in f]
        if nf:
            c=Image.open(f'{d}/{nf[0]}').convert('RGB').resize(r[2:],Image.LANCZOS)
            if t=='body':
                for z in ORT.get(cid,[]): c.paste(c.crop(z[4:]+[z[4]+z[2]-z[0],z[5]+z[3]-z[1]]),z[:2])
            N.paste(c,r[:2])
    op='opacity' in tag and 'opacity' not in ATLA.get(cid,())
    if op: A.putalpha(AL)
    A.save(f'{OUT}/{cid}.webp',quality=84,method=6,alpha_quality=80); N.resize((1024,512),Image.LANCZOS).save(f'{OUT}/{cid}-n.webp',quality=82,method=6)
    # köşeleri doku ve normale göre ayır
    uv=me.uv_layers[0].data; cn=me.corner_normals; me.calc_loop_triangles(); atla=set()
    if cid=='gece': # telsiz, kulaklık ve mikrofon ninjada olmaz: omuzdan yukarı çıkan küçük ayrı parçaları at
        par=list(range(len(P2)))
        def kok(a):
            while par[a]!=a: par[a]=par[par[a]]; a=par[a]
            return a
        _,ay=np.unique(np.round(P2*1e4).astype(int),axis=0,return_inverse=True); ay=ay.ravel(); ilk={}
        for i,a in enumerate(ay): par[kok(i)]=kok(ilk.setdefault(a,i))
        for tr in me.loop_triangles: a,b,c=tr.vertices; par[kok(b)]=kok(a); par[kok(c)]=kok(a)
        gk=np.array([kok(i) for i in range(len(P2))]); bd={me.loops[li].vertex_index for tr in me.loop_triangles if tag[tr.material_index]=='body' for li in tr.loops}
        for g_ in np.unique(gk):
            m=np.where(gk==g_)[0]
            if len(m)<200 and P2[m,1].max()>1.45 and m[0] in bd: atla|=set(m.tolist())
    key={}; out=[]; idx=[]; oob=0
    for tr in me.loop_triangles:
        t=tag[tr.material_index]; r=rc[t]
        if t in ATLA.get(cid,()) or me.loops[tr.loops[0]].vertex_index in atla: continue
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
