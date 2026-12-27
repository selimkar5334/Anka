// Gerçekçi insan karakterler: Microsoft Rocketbox modelleri (MIT, bkz. karakter/LISANS.txt), araclar/karakter-cevir.py ile küçültüldü.
// Oyun eskisi gibi basit parçaları (gövde, kol, bacak açıları) oynatır; buradaki "uydur" bunları gerçek iskelete, dirsek ve dize çevirir.
const Insan={ m:{},
  async yukle(id){ try{ const v='?v=13',[b,i,n]=await Promise.all([fetch('karakter/'+id+'.bin'+v).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),this.resim(id+'.webp'+v),this.resim(id+'-n.webp'+v)]);
      const hl=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl))),N=h.n; let o=4+hl; const g=new T.BufferGeometry(),P=new Int16Array(b,o,N*4),F=new Float32Array(N*3); for(let k=0;k<N;k++)for(let j=0;j<3;j++)F[k*3+j]=P[k*4+j]/32767*2.2; o+=N*8;
      g.setAttribute('position',new T.BufferAttribute(F,3)); g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o,N*4),4,true)); o+=N*4; g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,o,N*2),2,true)); o+=N*4; g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,o,N*4),4)); o+=N*4; g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,o,N*4),4,true)); o+=N*4; g.setIndex(new T.BufferAttribute(new Uint16Array(b,o,h.i),1)); g.userData.keep=1;
      const tx=(im,s)=>{ const t=new T.Texture(im); if(s)t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; t.needsUpdate=true; G.r?.initTexture(t); return t; };
      const mat=new T.MeshStandardMaterial({color:new T.Color(1.2,1.2,1.2),map:tx(i,1),normalMap:tx(n),roughness:.82,metalness:0,...(h.op?{alphaTest:.45,side:T.DoubleSide}:{})}); mat.normalScale.set(.9,.9);
      const J={},par={}; h.b.forEach(([k,p,x,y,z])=>{J[k]=V3(x,y,z);par[k]=p<0?null:h.b[p][0]}); const el={}; for(const s of'LR')el[s]={q:tabanQ(V3(...h.el[s].dir),V3(...h.el[s].palm)).invert(),grip:V3(...h.el[s].grip)};
      this.m[id]={g,mat,J,par,ad:h.b.map(q=>q[0]),el}; }catch(e){ console.warn('karakter yüklenemedi',id); } },
  resim:u=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>i.decode().then(()=>ok(i),()=>ok(i)); i.onerror=no; i.src='karakter/'+u; }),
  // hepsi birden iner; biri gelmezse o karakter eski, kodla çizilen haliyle görünür
  hepsi(){ return Promise.race([Promise.all(CHARS.map(c=>this.yukle(c.id))),new Promise(r=>setTimeout(r,20000))]); },
};
// iki yönden (ana yön, yardımcı yön) dönüş üretir
const _x=V3(),_y=V3(),_z=V3(),_m=new T.Matrix4();
function tabanQ(d,n,o=new T.Quaternion()){ _z.copy(d).normalize(); _x.crossVectors(n,_z).normalize(); _y.crossVectors(_z,_x); return o.setFromRotationMatrix(_m.makeBasis(_x,_y,_z)); }
const disMat=new T.MeshBasicMaterial({color:'#ff1f2d',side:T.BackSide}); disMat.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * 0.011;'); };
const bantGeo=new T.CylinderGeometry(.063,.059,.03,18,1,true); bantGeo.userData.keep=1; const bantMats=['#22c4d8','#ff2f2f'].map(c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));

function insanMesh(c,team=0){ const K=Insan.m[c.id],{J,par,ad,el}=K,g=new T.Group(),up=new T.Group(),arms=new T.Group(),gun=new T.Group(),O=()=>new T.Object3D(); up.add(arms); arms.add(gun); gun.position.set(.125,-.04,-.38); g.add(up);
  const B={}; for(const k of ad){ const b=B[k]=new T.Bone(); if(par[k]){ b.position.copy(J[k]).sub(J[par[k]]); B[par[k]].add(b); } else { b.position.copy(J[k]); g.add(b); } }
  const sk=new T.Skeleton(ad.map(k=>B[k]),ad.map(k=>new T.Matrix4().makeTranslation(-J[k].x,-J[k].y,-J[k].z))), mk=mt=>{ const m=new T.SkinnedMesh(K.g,mt); m.bind(sk,new T.Matrix4()); m.boundingSphere=new T.Sphere(V3(0,.9,0),1.6); g.add(m); return m; };
  const me=mk(K.mat); me.castShadow=true;
  if(team>=0)for(const s of'LR'){ const b=new T.Mesh(bantGeo,bantMats[team]),d=J[s+' Forearm'].clone().sub(J[s+' UpperArm']); b.position.copy(d).multiplyScalar(.5); if(c.id==='alaz')b.scale.set(1.2,1,1.2); b.quaternion.setFromUnitVectors(V3(0,-1,0),d.normalize()); B[s+' UpperArm'].add(b); }
  const orbs=[0,1].map(()=>{ const o=powerOrb(c,.07); o.visible=false; arms.add(o); return o; });
  const u=g.userData={up,arms,gun,orbs,L:O(),R:O(),SL:O(),SR:O(),head:O(),aL:O(),aR:O(),hold:'gun',hg:-.2,insan:1,outline(){ mk(disMat).castShadow=false; }};
  // --- eski parçaların açılarından iskelet duruşu
  const Q={},p={},tq=new T.Quaternion(),e=new T.Euler(),v=V3(),w=V3(),I=new T.Quaternion(); for(const k of ad){Q[k]=new T.Quaternion();p[k]=V3();} const rest={};
  const setE=(q,x,y,z)=>q.setFromEuler(e.set(x,y,z,'YXZ')), fk=k=>p[k].copy(J[k]).sub(J[par[k]]).applyQuaternion(Q[par[k]]).add(p[par[k]]);
  for(const s of'LR')for(const[a,b,d,arm]of[['UpperArm','Forearm','Hand',1],['Thigh','Calf','Foot',0]]){ const A=J[s+' '+a],M=J[s+' '+b],D=J[s+' '+d],U=M.clone().sub(A),F=D.clone().sub(M),n=arm?U.clone().cross(F).normalize():V3(-1,0,0); rest[s+a]={lu:U.length(),lf:F.length(),qu:tabanQ(U,n).invert(),qf:tabanQ(F,n).invert()}; }
  const d=V3(),pol=V3(),mid=V3(),n=V3(),Ud=V3(),Fd=V3();
  // iki kemikli uzuv: kök A, hedef t, dirsek/diz yönü pol. Yetişemezse t'yi yetişilen yere çeker
  const uzuv=(s,a,b,t)=>{ const r=rest[s+a],A=p[s+' '+a]; d.copy(t).sub(A); let l=d.length()||.01; d.divideScalar(l); const mx=(r.lu+r.lf)*.997; if(l>mx){ l=mx; t.copy(A).addScaledVector(d,l); } l=Math.max(l,Math.abs(r.lu-r.lf)+.05); const x=(r.lu*r.lu-r.lf*r.lf+l*l)/(2*l),h=Math.sqrt(Math.max(0,r.lu*r.lu-x*x)); pol.addScaledVector(d,-pol.dot(d)).normalize(); mid.copy(A).addScaledVector(d,x).addScaledVector(pol,h); n.crossVectors(pol,d).normalize(); Ud.copy(mid).sub(A); Fd.copy(t).sub(mid); tabanQ(Ud,n,Q[s+' '+a]).multiply(r.qu); tabanQ(Fd,n,Q[s+' '+b]).multiply(r.qf); p[s+' '+b].copy(mid); };
  const EL={ // elin tuttuğu yer, parmak yönü, avuç yönü (silah ya da kol uzayında)
    R:[V3(0,-.07,.04),V3(0,-.3,-1),V3(-1,0,.1)], L:[V3(0,-.035,0),V3(.75,.15,-.65),V3(.1,1,.1)], LP:[V3(-.025,-.085,.02),V3(.35,-.25,-1),V3(1,0,.2)], K:[V3(0,0,.062),V3(0,-.83,-.56),V3(-1,0,0)], KT:[V3(0,0,.062),V3(0,-.83,.56),V3(1,0,0)] }, hq=new T.Quaternion(),aq=new T.Quaternion(),A4=new T.Matrix4(),G4=new T.Matrix4(),t=V3(),t2=V3(),kay=V3(),ba=V3(),bb=V3();
  const kol=(s,dir,palm,dq,pw)=>{ tabanQ(v.copy(dir).applyQuaternion(dq),w.copy(palm).applyQuaternion(dq),hq).multiply(el[s].q); Q[s+' Hand'].copy(hq); t2.copy(el[s].grip).applyQuaternion(hq); t.sub(t2); kay.copy(t); pol.set(s==='L'?-.55:.6,-1,pw?.5:.25); uzuv(s,'UpperArm','Forearm',t); kay.subVectors(t,kay); };
  const uydur=()=>{ const hold=gun.visible?u.hold:'pw',kn=hold==='knife',old=clamp(g.rotation.x/1.4,0,1),bl=(hold==='gun'?-.55:hold==='pistol'?-.12:kn?-.3:0)*(1-old),U=up.rotation,pit=arms.rotation.x+U.x,pe=p.Pelvis.copy(J.Pelvis); pe.y+=up.position.y-.025;
    setE(Q.Pelvis,U.x*.5,U.y*.4+bl*.35,0);
    // bacaklar: önce açılardan ayak yerini bul, yere bastır, sonra dizi çöz
    const ft={}; let lo=9; for(const s of'LR'){ const a=s==='L'?u.L:u.R,b=s==='L'?u.SL:u.SR,D=s==='L'?-1:1; w.copy(J[s+' Thigh']).sub(J.Pelvis).applyQuaternion(Q.Pelvis); setE(tq,a.rotation.x+old*.35*(s==='L'?1:.3),0,a.rotation.z); ft[s]=J[s+' Calf'].clone().sub(J[s+' Thigh']).applyQuaternion(tq).add(w).add(pe); setE(tq,a.rotation.x+b.rotation.x-old*.5,0,a.rotation.z); ft[s].add(v.copy(J[s+' Foot']).sub(J[s+' Calf']).applyQuaternion(tq)); ft[s].z+=D*.055; ft[s].x+=D*.025; lo=Math.min(lo,ft[s].y-J[s+' Foot'].y); }
    if(!u.air&&!old&&lo>0){ const q=Math.min(lo,.2); pe.y-=q; ft.L.y-=q; ft.R.y-=q; }
    for(const s of'LR'){ fk(s+' Thigh'); const f=ft[s],ry=J[s+' Foot'].y; if(!u.air&&!old)f.y=Math.max(f.y,ry); pol.set(s==='L'?-.18:.18,0,-1).applyQuaternion(Q.Pelvis); uzuv(s,'Thigh','Calf',f); const h=f.y-ry; setE(Q[s+' Foot'],u.air?-.5:old?-.6:f.z>.02?-clamp(h*4,0,.9):f.z<-.2?clamp(.28-h*2,-.2,.25):-clamp(h*1.5,0,.4),(s==='L'?.1:-.22)+U.y*.4+bl*.2,0); Q[s+' Toe0'].copy(Q[s+' Foot']); }
    // gövde ve baş
    [['Spine',.35],['Spine1',.7],['Spine2',1]].forEach(([k,f])=>{ setE(Q[k],(U.x*1.2+pit*.28)*f,U.y*f+bl*(.35+.65*f),U.z*f); fk(k); }); setE(Q.Head,U.x+u.head.rotation.x+old*.3,U.y+u.head.rotation.y,hold==='gun'?-.09:0); Q.Neck.copy(Q.Spine2).slerp(Q.Head,.5); fk('Neck'); fk('Head');
    for(const s of'LR'){ Q[s+' Clavicle'].copy(Q.Spine2); if(s==='L'&&hold==='gun')Q[s+' Clavicle'].premultiply(setE(tq,0,-.22,0)); fk(s+' Clavicle'); fk(s+' UpperArm'); }
    // kollar: silahın bağlı olduğu nokta omuzların ortası
    setE(aq.identity(),0,0,0); aq.setFromEuler(up.rotation).multiply(tq.setFromEuler(arms.rotation)); v.addVectors(p['L UpperArm'],p['R UpperArm']).multiplyScalar(.5); v.y+=hold==='gun'?.035:.03; v.add(w.set(0,0,hold==='gun'?.13:hold==='pistol'?-.02:0).applyQuaternion(aq)).sub(up.position); arms.position.copy(v.applyQuaternion(tq.setFromEuler(up.rotation).invert()));
    up.updateMatrix(); arms.updateMatrix(); gun.updateMatrix(); A4.multiplyMatrices(up.matrix,arms.matrix); G4.multiplyMatrices(A4,gun.matrix); const gq=tq.setFromRotationMatrix(G4).clone();
    for(const s of'RL'){ const L=s==='L',D=L?-1:1,a=L?u.aL:u.aR,o=orbs[L?0:1],pw=hold==='pw',up1=clamp((a.rotation.x-(pw?.33:.03))/.75,0,1); let E,q=gq; if(pw){ E=null; ba.set(D*.2,-.2,-.33); } else if(L&&kn){ E=null; ba.set(-.19,-.2,-.3); if(u.sol)ba.add(u.sol); } else E=L?(hold==='pistol'?EL.LP:EL.L):kn?(KSTIL[u.bs]?.t?EL.KT:EL.K):EL.R;
      if(E){ t.copy(E[0]); if(E===EL.L)t.z=Math.max(-.27,u.hg); t.applyMatrix4(G4); bb.copy(E[1]); w.copy(E[2]); } else { t.copy(ba).applyMatrix4(A4); q=aq; if(pw){ bb.set(-D*.1,.45,-1); w.set(0,1,.4); } else { bb.set(.35,.75,-.5); w.set(.8,-.1,.5); } }
      if(up1>0){ ba.set(D*.14,.1,-.46); v.copy(ba).applyMatrix4(A4); t.lerp(v,up1); if(up1>.4){ bb.set(0,.75,-.7); w.set(0,.5,1); q=aq; } }
      if(old){ v.copy(p[s+' UpperArm']); v.x+=D*(L?.42:.3); v.y+=L?.12:-.4; v.z-=.08; t.lerp(v,old); }
      if(o.visible){ v.copy(t); v.applyMatrix4(w4.copy(A4).invert()); o.position.copy(v); o.position.y+=.1; o.position.z-=.05; if(up1>0||pw){} }
      v.copy(w); kol(s,bb.clone(),v.clone(),q,pw); if(kn&&!L&&!old&&kay.lengthSq()>1e-6)gun.position.add(kay.applyQuaternion(aq.clone().invert())); }
    for(const k of ad){ const b=B[k],q=par[k]; if(q)b.quaternion.copy(tq.copy(Q[q]).invert()).multiply(Q[k]); else { b.position.copy(p[k]); b.quaternion.copy(Q[k]); } } };
  const w4=new T.Matrix4(); g.updateMatrixWorld=function(f){ if(this.visible)uydur(); T.Group.prototype.updateMatrixWorld.call(this,f); }; return g; }
// elde ne var: uzun silah, tabanca, bıçak, güç
function tutus(u,w,skin){ u.hold=w?(w.m.p?'pistol':'gun'):skin==='guc'?'pw':'knife'; u.hg=w&&!w.m.p?-(w.m.L+w.m.hg*.5):-.2; u.bs=w||skin==='guc'?null:skin; u.gun.rotation.set(0,0,0); u.gun.position.set(.125,-.04,-.38); }
/* ---- ekranda görünen kendi kolların: aynı modelin kolu, eli kapalı ---- */
function kolMesh(c,s,at,dir,palm){ const K=Insan.m[c.id],key='kol'+s; if(!K[key]){ const g=K.g,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,ix=g.index.array,ok=new Set(['UpperArm','Forearm','Hand'].map(k=>K.ad.indexOf(s+' '+k))),w=i=>{ let t=0; for(let j=0;j<4;j++)if(ok.has(SI.array[i*4+j]))t+=SW.array[i*4+j]; return t>140; },mp=new Map(),p=[],n=[],u=[],I=[],o=K.J[s+' Hand'].clone(),q=K.el[s].q,v=V3();
    for(let i=0;i<ix.length;i+=3){ if(!(w(ix[i])&&w(ix[i+1])&&w(ix[i+2])))continue; for(let j=0;j<3;j++){ const k=ix[i+j]; if(!mp.has(k)){ mp.set(k,p.length/3); v.fromBufferAttribute(P,k).sub(o).sub(K.el[s].grip).applyQuaternion(q); p.push(v.x,v.y,v.z); v.fromBufferAttribute(N,k).applyQuaternion(q); n.push(v.x,v.y,v.z); u.push(U.getX(k),U.getY(k)); } I.push(mp.get(k)); } }
    const G2=K[key]=new T.BufferGeometry(); G2.setAttribute('position',new T.Float32BufferAttribute(p,3)); G2.setAttribute('normal',new T.Float32BufferAttribute(n,3)); G2.setAttribute('uv',new T.Float32BufferAttribute(u,2)); G2.setIndex(I); G2.userData.keep=1; }
  const m=new T.Mesh(K[key],K.mat); m.position.copy(at); tabanQ(dir,palm,m.quaternion); return m; }
function elKoy(R,c,g){ if(g.knife||Insan.m[c.id].elH)return; // bıçakta kollar guc.js'de
  const w=g.w,p=w.m.p; R.add(kolMesh(c,'R',V3(.0,-.075,.045),V3(-.3,.3,-1),V3(-1,-.1,.25))); R.add(p?kolMesh(c,'L',V3(-.012,-.095,.035),V3(.45,.32,-1),V3(1,0,.4)):kolMesh(c,'L',V3(-.004,-.035,-(w.m.L+w.m.hg*.5)),V3(.42,.42,-.8),V3(.55,.75,.45))); }
