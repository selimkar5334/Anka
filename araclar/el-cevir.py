# Rocketbox modellerinin kollarını PARMAK KEMİKLERİYLE çıkarır (ekranda görünen eller). Oyunun kendisi bu dosyayı kullanmaz.
# Çalıştırma: python el-cevir.py <kaynak klasör> <çıktı klasörü>   (bpy, numpy ve pillow gerekir; karakter-cevir.py ile aynı kaynak)
# Çıktı <ad>-el.bin: el uzayında (köken bilek, +z parmak yönü, +y avuç içi) iki kol; doku yerleri karakter dokusuyla aynıdır.
import bpy,sys,os,json,struct
import numpy as np
SRC,OUT=sys.argv[-2:]
MOD={'alaz':'Male_Adult_04','ayaz':'Police_Male_04','bora':'Male_Adult_09','gece':'Male_Adult_18','defne':'Female_Adult_04','cakmak':'Police_Male_06'}
G=np.array([[-1,0,0],[0,0,1],[0,1,0]],float); unit=lambda v:v/np.linalg.norm(v)
KB=['UpperArm','Forearm','Hand']+[f'Finger{i}{j}' for i in range(5) for j in('','1','2')]
for cid,name in MOD.items():
    if os.environ.get('TEK') and cid!=os.environ['TEK']: continue
    bpy.ops.wm.read_factory_settings(use_empty=True); d=f'{SRC}/{name}'; bpy.ops.import_scene.fbx(filepath=f'{d}/{name}.fbx')
    arm=next(o for o in bpy.data.objects if o.type=='ARMATURE'); ob=next(o for o in bpy.data.objects if o.type=='MESH')
    head={b.name.replace('Bip01 ',''):G@np.array(arm.matrix_world@b.head_local) for b in arm.data.bones}; par={b.name.replace('Bip01 ',''):(b.parent.name.replace('Bip01 ','') if b.parent else None) for b in arm.data.bones}
    lo=min((G@np.array(ob.matrix_world@v.co))[1] for v in ob.data.vertices); k=1.6/(head['Head'][1]-lo)
    # yakından bakılacağı için bir kat inceltilir
    for m in list(ob.modifiers): ob.modifiers.remove(m)
    bpy.context.view_layer.objects.active=ob; md=ob.modifiers.new('s','SUBSURF'); md.levels=1; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.ops.object.modifier_apply(modifier='s')
    me=ob.data; me.shade_smooth(); M=np.array(ob.matrix_world); P=np.array([v.co for v in me.vertices]); P=(P@M[:3,:3].T+M[:3,3])@G.T; NM=G@(M[:3,:3]/np.linalg.norm(M[:3,0])); gn=[g.name.replace('Bip01 ','') for g in ob.vertex_groups]; VN=np.array([v.normal for v in me.vertices])@NM.T
    tag=[m.name.split('_',1)[1].replace('_acu','') for m in me.materials]; ex=[t for t in tag if t not in('body','head','pistol','equipment') and not(cid=='alaz' and t=='opacity')]; rc={t:(0,0,1024,1024) if t=='body' else (1024,0,1024,680) if t=='head' else (1024+ex.index(t)*1024//len(ex),680,1024//len(ex),344) for t in tag if t not in('pistol','equipment') and not(cid=='alaz' and t=='opacity')}
    me.calc_loop_triangles(); uv=me.uv_layers[0].data; hdr={}; blob=b''
    for s in 'RL':
        hd=head[f'{s} Hand']; kn=[head[f'{s} Finger{i}'] for i in(1,2,3,4)]; z=unit(np.mean(kn,0)-hd); lat=unit(kn[3]-kn[0]); n=unit(np.cross(z,lat)); n=n if n@(np.array([0,hd[1]-.5,0])-hd)>0 else -n; x=unit(np.cross(n,z)); y=np.cross(z,x); A=np.array([x,y,z]); L=lambda p:(A@(np.asarray(p)-hd).T).T*k
        def fold(b):
            while b and b.replace(s+' ','',1) not in KB: b=par.get(b)
            return KB.index(b.replace(s+' ','',1)) if b and b.startswith(s+' ') else -1
        W={}
        for v in me.vertices:
            w={}; t=0
            for g in v.groups:
                if g.weight<1e-4 or gn[g.group] not in head: continue
                t+=g.weight; b=fold(gn[g.group])
                if b>=0: w[b]=w.get(b,0)+g.weight
            if t and sum(w.values())/t>.35: W[v.index]=w
        key={}; vs=[]; ix=[]
        for tr in me.loop_triangles:
            if not all(v in W for v in tr.vertices): continue
            r=rc[tag[tr.material_index]]
            for li in tr.loops:
                vi=me.loops[li].vertex_index; u,v=uv[li].uv; u=u%1 if not 0<=u<=1 else u; v=v%1 if not 0<=v<=1 else v; U=(r[0]+u*r[2])/2048; V=1-(r[1]+(1-v)*r[3])/1024; kk=(vi,round(U*4096),round(V*4096))
                if kk not in key: key[kk]=len(vs); vs.append((vi,U,V))
                ix.append(key[kk])
        vi=np.array([a[0] for a in vs]); Q=L(P[vi]); NN=VN[vi]@A.T; SI=np.zeros((len(vi),4),np.uint8); SW=np.zeros((len(vi),4))
        for i,q in enumerate(vi):
            t=sorted(W[q].items(),key=lambda a:-a[1])[:4]; S=sum(a[1] for a in t)
            for j,(b,w) in enumerate(t): SI[i,j]=b; SW[i,j]=w/S
        J=[L(head[f'{s} {b}']) for b in KB]; mb=SI[:,0]; tips=[]
        for f in range(5):
            b=3+f*3+2; e=unit(J[b]-J[b-1]); m=mb==b; tips.append(J[b]+e*float(((Q[m]-J[b])@e).max()))
        kz=float(np.mean([J[3+i*3][2] for i in(1,2,3,4)])); m=(abs(Q[:,2]-kz*.8)<.012)&(abs(Q[:,0])<.03)&(mb>=2); py=float(np.percentile(Q[m][:,1],92))
        fr=[float(np.median(np.linalg.norm(np.cross(Q[mb==3+f*3+1]-J[3+f*3+1],unit(J[3+f*3+2]-J[3+f*3+1])),axis=1))) for f in range(5)]
        w=np.round(SW*255); w[:,0]+=255-w.sum(1); hdr[s]={'n':len(vi),'i':len(ix),'J':[[round(float(a),5) for a in j] for j in J],'tip':[[round(float(a),5) for a in j] for j in tips],'py':round(py,4),'fr':[round(a,4) for a in fr]}
        blob+=np.c_[np.round(Q/.8*32767),np.zeros(len(vi))].astype('<i2').tobytes()+np.c_[np.round(np.clip(NN,-1,1)*127),np.zeros(len(vi))].astype('i1').tobytes()+np.round(np.clip(np.array(vs)[:,1:],0,1)*65535).astype('<u2').tobytes()+SI.tobytes()+w.astype('u1').tobytes()+np.array(ix,'<u2').tobytes(); blob+=b'\0'*(-len(blob)%4)
        print(cid,s,'köşe',len(vi),'üçgen',len(ix)//3,'avuç',hdr[s]['py'],'parmak',hdr[s]['fr'],'uzak',round(float(np.abs(Q).max()),2),'bilek-parmak',round(kz,3),'yan',[round(float(J[3+i*3][0]),3) for i in range(5)],flush=True)
    H=json.dumps(hdr,separators=(',',':')).encode(); H+=b' '*(-(len(H)+4)%4); open(f'{OUT}/{cid}-el.bin','wb').write(struct.pack('<I',len(H))+H+blob)
