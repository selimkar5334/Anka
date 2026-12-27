// Dokular, silahlar, bıçaklar ve karakter modelleri: hepsi kodla çizilir.
const T = THREE, V3 = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>v<a?a:v>b?b:v;
function canvasTex(size, draw, rep=true){ const c=document.createElement('canvas'); c.width=c.height=size; draw(c.getContext('2d'),size); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; if(rep)t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=8; return t; }
function noise(g,s,n,al,cols=['#000','#fff'],sz=3){ for(let i=0;i<n;i++){ g.globalAlpha=rnd(al); g.fillStyle=pick(cols); const w=rnd(1,sz); g.fillRect(rnd(s),rnd(s),w,w);} g.globalAlpha=1; }

/* ---- geometri birleştirici: çok parça, tek çizim ---- */
class Merge{
  constructor(){ this.p=[];this.n=[];this.u=[];this.c=[]; }
  add(geo,color='#fff',mat){ const g=geo.index?geo.toNonIndexed():geo.clone(); if(mat)g.applyMatrix4(mat); if(!g.attributes.normal)g.computeVertexNormals();
    const fn=typeof color==='function'?color:null, c=new T.Color(fn?'#fff':color), P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv;
    for(let i=0;i<P.count;i++){ if(fn)c.set(fn(P.getX(i),P.getY(i),P.getZ(i))); this.p.push(P.getX(i),P.getY(i),P.getZ(i)); this.n.push(N.getX(i),N.getY(i),N.getZ(i)); this.u.push(U?U.getX(i):0,U?U.getY(i):0); this.c.push(c.r,c.g,c.b); }
    return this; }
  geo(){ const g=new T.BufferGeometry(), f=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n)); f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);f('color',this.c,3); return g; }
}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V3(sx,sy,sz));
// yan profilden kalıp: x ileri, y yukarı; sonuçta ileri = -Z
function ext(pts,th,bev=.004){ const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))); const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,th-bev*2),bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:6}); g.translate(0,0,-th/2+bev); g.rotateY(Math.PI/2); const u=g.attributes.uv; for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2.6,u.getY(i)*2.6); return g; }
const tube=(x0,x1,y,r,r2=r,seg=12)=>{ const g=new T.CylinderGeometry(r2,r,x1-x0,seg); g.rotateX(-Math.PI/2); g.translate(0,y,-(x0+x1)/2); return g; };
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];

/* ---- desenler ---- */
const skinTex={}, skinMats={};
function skinMat(id){ if(skinMats[id])return skinMats[id]; const s=SKINS.find(k=>k.id===id);
  const t=skinTex[id]=canvasTex(256,(g,S)=>{ g.fillStyle=s.a; g.fillRect(0,0,S,S);
    if(s.k==='plain'){ const l=g.createLinearGradient(0,0,0,S); l.addColorStop(0,s.a); l.addColorStop(.5,s.b); l.addColorStop(1,s.a); g.fillStyle=l; g.fillRect(0,0,S,S); noise(g,S,900,.07); }
    if(s.k==='camo') for(let i=0;i<46;i++){ g.fillStyle=i%2?s.b:s.d; g.beginPath(); g.ellipse(rnd(S),rnd(S),rnd(12,44),rnd(5,14),rnd(-.4,.4),0,7); g.fill(); }
    if(s.k==='carbon') for(let y=0;y<S;y+=16)for(let x=0;x<S;x+=16){ g.fillStyle=(x+y)/16%2?s.b:'#0c0d0f'; g.fillRect(x,y,15,15); }
    if(s.k==='kilim') for(let y=0;y<S;y+=64)for(let x=0;x<S;x+=64){ const d=(r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+32,y+32-r);g.lineTo(x+32+r,y+32);g.lineTo(x+32,y+32+r);g.lineTo(x+32-r,y+32);g.fill()}; d(31,s.b);d(24,s.d);d(15,s.a);d(7,s.b); g.fillStyle=s.b; g.fillRect(x,y,64,4); }
    if(s.k==='cini') for(let y=0;y<S;y+=64)for(let x=0;x<S;x+=64){ g.save(); g.translate(x+32,y+32); for(let i=0;i<8;i++){ g.rotate(Math.PI/4); g.fillStyle=i%2?s.b:'#174a9c'; g.beginPath(); g.ellipse(0,-17,5,12,0,0,7); g.fill(); } g.fillStyle=s.d; g.beginPath(); g.arc(0,0,6,0,7); g.fill(); g.strokeStyle=s.b; g.lineWidth=2; g.strokeRect(-31,-31,62,62); g.restore(); }
    if(s.k==='ebru') for(let i=0;i<30;i++){ g.strokeStyle=[s.b,s.d,'#2aa7b8','#f4c04a'][i%4]; g.lineWidth=rnd(2,7); g.beginPath(); for(let x=-10;x<=S+10;x+=6)g.lineTo(x,i*9+Math.sin(x*Math.PI/64+i*.35)*16+Math.sin(x*Math.PI/32)*6); g.stroke(); }
    if(s.k==='crystal') for(let i=0;i<70;i++){ g.globalAlpha=.6; g.fillStyle=pick([s.a,s.b,s.d,'#5cb8f0']); const x=rnd(S),y=rnd(S); g.beginPath(); g.moveTo(x,y); g.lineTo(x+rnd(-60,60),y+rnd(-60,60)); g.lineTo(x+rnd(-60,60),y+rnd(-60,60)); g.fill(); }
    if(s.k==='stars'){ for(let i=0;i<16;i++){ const x=rnd(S),y=rnd(S),l=g.createRadialGradient(x,y,0,x,y,60); l.addColorStop(0,i%2?'#5a2ea699':'#1e6fb099'); l.addColorStop(1,'#0000'); g.fillStyle=l; g.fillRect(0,0,S,S);} noise(g,S,170,1,[s.d,'#ffe9a8'],3); }
    if(s.k==='flame') for(let i=0;i<60;i++){ const x=rnd(S),y=S-(i/60)*S*.6+20,h=rnd(40,110); g.fillStyle=['#a80d12',s.b,'#ff7a1c',s.d][i/15|0]; g.beginPath(); g.moveTo(x-12,y); g.quadraticCurveTo(x-14,y-h*.5,x+rnd(-14,14),y-h); g.quadraticCurveTo(x+14,y-h*.4,x+12,y); g.fill(); }
    g.globalAlpha=1; });
  const m=new T.MeshStandardMaterial({map:t,roughness:s.met?.24:.45,metalness:s.met||.35}); if(s.glow){ m.emissiveMap=t; m.emissive.set('#fff'); m.emissiveIntensity=s.glow*.55; } return skinMats[id]=m; }
const darkMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.55});

/* ---- silah gövdeleri ---- */
const gunGeo={};
function buildGun(w){ if(gunGeo[w.id])return gunGeo[w.id]; const m=w.m, S=new Merge(), D=new Merge(), dk='#1b1d21', mt='#5a616a'; let tip,sightY;
  if(m.p){ // tabanca ailesi
    const L=m.long?.24:.2;
    D.add(ext([[-.02,0],[-.055,-.12],[.0,-.125],[.03,-.02],[.03,0]],.03),dk);
    D.add(ext([[.028,-.045],[.075,-.045],[.08,0],[.072,0],[.068,-.038],[.034,-.038],[.03,0]],.01,.001),mt);
    if(m.p===1){ S.add(ext([[-.035,.004],[L-.02,.004],[L,.016],[L,.042],[L-.015,.048],[-.03,.048],[-.04,.036]],.032)); D.add(ext(rect(-.02,-.02,L-.015,.004),.028),dk); for(let i=0;i<5;i++)D.add(ext(rect(-.022+i*.011,.012,-.017+i*.011,.042),.0345,.001),dk);
      D.add(tube(L,L+.012+(m.bar||0)*.3,.03,.009),mt); tip=L+.02; if(m.sup){ D.add(tube(L,L+.15,.029,.019),dk); D.add(tube(L+.13,L+.155,.029,.02),mt); tip=L+.15; } if(m.long)D.add(ext(rect(-.03,-.19,.004,-.11),.024),mt);
      D.add(ext(rect(-.03,.048,-.018,.06),.022,.002),dk); D.add(ext(rect(L-.02,.048,L-.01,.058),.006,.001),'#ff5a3c'); sightY=.062; }
    if(m.p===2){ S.add(ext([[-.05,0],[.09,-.02],[.09,.05],[-.02,.055],[-.05,.035]],.05)); for(const y of[.012,.045])D.add(tube(.08,.32,y,.017),mt); S.add(ext(rect(.1,-.018,.24,.002),.04)); sightY=.07; tip=.33; }
    if(m.p===3){ S.add(ext([[-.045,.0],[.02,-.01],[.08,-.01],[.08,.058],[-.02,.06],[-.05,.035]],.026)); const cy=new T.CylinderGeometry(.031,.031,.062,8); cy.rotateX(Math.PI/2); cy.translate(0,.022,-.045); S.add(cy); D.add(tube(.08,.29,.038,.013),mt); S.add(ext(rect(.08,.045,.29,.064),.012)); D.add(ext(rect(.08,.004,.26,.022),.012),dk); D.add(ext([[-.06,.045],[-.035,.045],[-.045,.075],[-.062,.078]],.01),mt); sightY=.074; tip=.3; }
  } else {
    const L=m.L,t=m.th||.045,hg=m.hg,bx=L+hg+m.bar, y0=.03;
    S.add(ext([[-.06,-.012],[.05,-.018],[L,-.012],[L,.056],[L-.03,.066],[-.02,.066],[-.06,.05]],t));            // gövde
    D.add(ext([[.04,.012],[L*.55,.012],[L*.55,.04],[.04,.04]],t+.003,.001),dk);                                  // kovan boşluğu
    S.add(ext([[L-.005,-.004],[L+hg,.004],[L+hg,.05],[L+hg-.02,.06],[L-.005,.06]],t*.86));                         // el kundağı
    for(let i=0;i<Math.floor(hg/.04);i++) D.add(ext([[L+.02+i*.04,.018],[L+.04+i*.04,.018],[L+.046+i*.04,.036],[L+.026+i*.04,.036]],t*.9,.001),dk);
    D.add(tube(L+hg-.01,bx,y0,.011),mt); D.add(ext(rect(0,.066,L+hg*.7,.074),.02,.001),dk);                          // namlu, ray
    D.add(ext([[0,-.012],[-.045,-.125],[.002,-.13],[.045,-.014]],.032),dk);                                        // kabza
    D.add(ext([[.044,-.06],[.105,-.06],[.112,-.012],[.104,-.012],[.098,-.052],[.05,-.052],[.046,-.012]],.012,.001),mt);
    if(m.st===1) S.add(ext([[-.055,.045],[-.055,-.004],[-.15,-.02],[-.28,-.085],[-.295,-.085],[-.295,.045],[-.27,.052]],t*.8)), D.add(ext(rect(-.312,-.088,-.295,.048),t*.86),dk);
    if(m.st===2){ D.add(tube(-.26,-.05,.034,.012),mt); S.add(ext([[-.26,.055],[-.16,.05],[-.18,.012],[-.235,-.02],[-.24,-.075],[-.275,-.075],[-.275,.055]],t*.7)); }
    if(m.st===0) S.add(ext([[-.05,.066],[-.05,-.02],[-.16,-.03],[-.24,-.07],[-.255,-.07],[-.255,.06]],t));
    const mx=L*.62, mh=m.mh||.16;
    if(m.mag==='box') D.add(ext([[mx-.03,-.012],[mx+.03,-.012],[mx+.036,-mh],[mx-.018,-mh]],.026),mt);
    if(m.mag==='curve') D.add(ext([[mx-.032,-.012],[mx+.03,-.012],[mx+.042,-mh*.5],[mx+.075,-mh],[mx+.015,-mh-.018],[mx-.02,-mh*.5]],.026),mt);
    if(m.mag==='back') D.add(ext([[-.13,-.02],[-.07,-.02],[-.05,-.15],[-.105,-.16]],.028),mt);
    if(m.mag==='bigbox') D.add(ext(rect(mx-.06,-.15,mx+.06,-.01),.085),'#4a4f3a');
    if(m.mag==='drum'){ const d=new T.CylinderGeometry(.068,.068,.075,16); d.rotateZ(Math.PI/2); d.translate(0,-.075,-mx); D.add(d,mt); const e=new T.CylinderGeometry(.03,.03,.08,12); e.rotateZ(Math.PI/2); e.translate(0,-.075,-mx); D.add(e,dk); }
    if(m.mag==='tube'){ D.add(tube(L-.01,bx-.05,.002,.012),mt); S.add(ext(rect(L+.04,-.018,L+.17,.022),.046,.008)); }
    if(m.sc==='iron'){ D.add(ext([[.0,.074],[.02,.074],[.016,.1],[.006,.1]],.012),dk); D.add(ext([[bx-.03,.03],[bx-.012,.03],[bx-.016,.1],[bx-.024,.1]],.007,.001),dk); sightY=.1; }
    if(m.sc==='dot'){ for(const s of[-.02,.02])D.add(ext(rect(.05,.074,.075,.128),.005,.001),dk,M4(s)); D.add(ext(rect(.05,.122,.075,.128),.044,.001),dk); D.add(ext(rect(.03,.074,.095,.082),.036,.002),dk); D.add(new T.SphereGeometry(.0022,6,5),'#ff2a1a',M4(0,.103,-.062)); sightY=.103; }
    if(m.sc==='scope'||m.sc==='big'){ const r=m.sc==='big'?.026:.02,a=-.02,b=m.sc==='big'?.27:.2,y=.074+r+.012; D.add(tube(a+.05,b-.06,y,r*.7),dk); D.add(tube(a,a+.06,y,r,r*.75),dk); D.add(tube(b-.07,b,y,r*.75,r*1.15),dk); D.add(tube(b,b+.002,y,r),'#5fd0ff'); D.add(ext(rect(a+.07,.07,a+.09,y),.014,.001),mt); D.add(ext(rect(b-.09,.07,b-.07,y),.014,.001),mt); D.add(new T.CylinderGeometry(.009,.009,.02,8),mt,M4(0,y+r*.8,-(a+b)/2)); sightY=y; }
    if(m.sup){ D.add(tube(bx-.02,bx+.17,y0,.021),dk); D.add(tube(bx+.02,bx+.03,y0,.0225),mt); D.add(tube(bx+.12,bx+.13,y0,.0225),mt); }
    if(m.brake) D.add(tube(bx-.02,bx+.05,y0,.02,.017,6),dk);
    if(m.bolt){ D.add(tube(.01,.03,.04,.006),mt,M4(t*.5)); D.add(new T.SphereGeometry(.012,8,6),mt,M4(t*.5+.03,.02,-.02)); D.add(new T.CylinderGeometry(.005,.005,.04,6),mt,M4(t*.5+.014,.03,-.02,0,0,1.1)); }
    if(m.bi) for(const s of[-1,1])D.add(new T.CylinderGeometry(.006,.006,.17,6),mt,M4(s*.035,-.05,-(bx-.12),0,0,s*.42));
    tip=bx+(m.sup?.17:m.brake?.05:0);
  }
  return gunGeo[w.id]={S:S.geo(),D:D.geo(),tip,sightY}; }
function gunMesh(w,skin='fabrika'){ const b=buildGun(w), g=new T.Group(); g.add(new T.Mesh(b.S,skinMat(skin)),new T.Mesh(b.D,darkMat)); g.userData={tip:b.tip,sightY:b.sightY}; return g; }
const KN={ // bıçak ağzı profilleri
  kama:[[0,-.016],[.2,-.012],[.27,.004],[.2,.02],[0,.016]],
  yatagan:[[0,-.014],[.1,-.026],[.2,-.02],[.3,.016],[.31,.03],[.22,.012],[.12,.004],[0,.016]],
  hancer:[[0,-.02],[.04,-.012],[.14,-.026],[.2,-.014],[.28,.0],[.2,.014],[.14,.026],[.04,.012],[0,.02]],
  pence:[[0,-.016],[.06,-.03],[.12,-.06],[.155,-.115],[.15,-.05],[.12,.0],[.07,.018],[0,.02]],
  tuy:[[0,-.006],[.05,-.03],[.07,-.02],[.13,-.044],[.145,-.03],[.22,-.034],[.23,-.02],[.34,.008],[.24,.026],[.225,.02],[.15,.034],[.13,.024],[.06,.024],[0,.008]],
};
const knifeGeo={};
function knifeMesh(k){ if(!knifeGeo[k.id]){ const B=new Merge(),H=new Merge();
    if(k.s==='balta'){ B.add(ext([[.2,.0],[.27,.01],[.3,-.09],[.24,-.075],[.16,-.095],[.2,-.02]],.016,.005)); H.add(ext([[-.12,-.012],[.27,-.006],[.27,.018],[-.12,.014]],.022),k.b); }
    else { B.add(ext(KN[k.s],.009,.0035)); H.add(ext([[-.115,-.018],[-.06,-.012],[0,-.018],[0,.018],[-.06,.013],[-.11,.018],[-.125,0]],.024,.005),k.b); H.add(ext(rect(-.004,-.034,.01,.036),.028),k.s==='tuy'?'#ffcf4d':'#8d949c'); H.add(new T.SphereGeometry(.014,10,8),k.a,M4(0,0,.12)); if(k.s==='pence')H.add(new T.TorusGeometry(.02,.006,6,14),'#8d949c',M4(0,0,.145,0,Math.PI/2)); if(k.s==='tuy')B.add(ext([[0,-.002],[.3,.006],[0,.004]],.014,.001)); }
    const bm=new T.MeshStandardMaterial({color:k.a,roughness:.18,metalness:.75}); if(k.glow){bm.emissive.set(k.a);bm.emissiveIntensity=k.glow;bm.metalness=.3;} knifeGeo[k.id]={B:B.geo(),H:H.geo(),bm}; }
  const o=knifeGeo[k.id],g=new T.Group(); g.add(new T.Mesh(o.B,o.bm),new T.Mesh(o.H,darkMat)); g.userData={tip:.3,sightY:0}; return g; }

/* ---- karakterler ---- */
function limb(a,b,r1,r2=r1){ const d=b.clone().sub(a), l=d.length(), g=new T.CapsuleGeometry(1,1,4,10); const P=g.attributes.position; for(let i=0;i<P.count;i++){ const y=P.getY(i), up=y>0, r=up?r2:r1; P.setXYZ(i,P.getX(i)*r,up?l/2+(y-.5)*r:-l/2+(y+.5)*r,P.getZ(i)*r); } g.computeVertexNormals(); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize())); const m=a.clone().add(b).multiplyScalar(.5); g.translate(m.x,m.y,m.z); return g; }
const ball=(x,y,z,sx,sy=sx,sz=sx,seg=14)=>{ const g=new T.SphereGeometry(1,seg,Math.max(6,seg*.7|0)); g.scale(sx,sy,sz); g.translate(x,y,z); return g; };
const rbox=(x,y,z,w,h,d,b=.02)=>{ const s=new T.Shape(); s.moveTo(-w/2+b,-h/2+b); s.lineTo(w/2-b,-h/2+b); s.lineTo(w/2-b,h/2-b); s.lineTo(-w/2+b,h/2-b); const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelSize:b,bevelThickness:b,bevelSegments:2}); g.translate(x,y,z-d/2+b); return g; };
const charGeo={};
const bodyMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.03});
const teamMats=['#22c4d8','#ff2f2f'].map(c=>new T.MeshBasicMaterial({color:c}));
const POWCOL={alaz:'#ff6a1c',ayaz:'#8fe4ff',bora:'#6ff2de',gece:'#a970ff',defne:'#5dff9a',cakmak:'#ffc52e'};
const outMat=new T.MeshBasicMaterial({color:'#ff1f2d',side:T.BackSide}); outMat.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * 0.012;'); }; // düşman çevre çizgisi
// kesitlerden gövde: [y, yarı genişlik, yarı derinlik, z kayması, köşelilik]
function loft(S,seg=20){ const p=[],ix=[]; for(const[y,rx,rz,cz=0,e=1]of S)for(let i=0;i<seg;i++){ const a=i/seg*Math.PI*2,c=Math.cos(a),n=Math.sin(a); p.push(Math.sign(c)*Math.pow(Math.abs(c),e)*rx,y,Math.sign(n)*Math.pow(Math.abs(n),e)*rz+cz); } const N=S.length; for(let j=0;j<N-1;j++)for(let i=0;i<seg;i++){ const a=j*seg+i,b=j*seg+(i+1)%seg,c=a+seg,d=b+seg; ix.push(a,c,b,b,c,d); } for(const[j,f]of[[0,1],[N-1,0]]){ const k=p.length/3; p.push(0,S[j][0],S[j][3]||0); for(let i=0;i<seg;i++){ const a=j*seg+i,b=j*seg+(i+1)%seg; f?ix.push(k,a,b):ix.push(k,b,a); } } const q=new T.BufferGeometry(); q.setAttribute('position',new T.Float32BufferAttribute(p,3)); q.setIndex(ix); q.computeVertexNormals(); return q; }
const gs=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2));
// insan başı: küreden yontulur (çene, elmacık, göz çukuru, alın, dudak). Yüz -Z yönünde.
function headGeo(f,k=1){ const q=new T.SphereGeometry(1,44,34),P=q.attributes.position; for(let i=0;i<P.count;i++){ let x=P.getX(i),y=P.getY(i),z=P.getZ(i); const fr=clamp(-z*1.6,0,1),lo=Math.max(0,-y); let X=x*.083,Y=y*.122,Z=z*.102; X*=1-lo**1.5*(f?.46:.34); if(y<0)Z=Z*(1-lo*.22)-lo*(z<0?.012:-.004); if(z>0)Z*=1.04; const ax=Math.abs(X); if(z<0)Z+=fr*Math.max(0,.03-ax)*.1; Z+=fr*(.013*gs(ax,Y,.034,.012,.017,.013)-.007*gs(ax,Y,.03,.036,.03,.009)-.007*gs(ax,Y,.046,-.022,.018,.018)-.009*gs(X,Y,0,-.062,.02,.0065)-.007*gs(X,Y,0,-.074,.017,.006)+.004*gs(X,Y,0,-.068,.025,.0022)-.011*gs(X,Y,0,-.102,.022,.013)); P.setXYZ(i,X*k,Y*k,Z*k); } q.computeVertexNormals(); return q; }
// saç: başın dışına oturan kabuk; saç çizgisinin altındaki üçgenler atılır
function hairGeo(f,k,line){ const q=headGeo(f,k).toNonIndexed(),P=q.attributes.position,p=[]; const N=q.attributes.normal,n=[]; for(let i=0;i<P.count;i+=3){ const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3,z=(P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3,x=Math.abs(P.getX(i)+P.getX(i+1)+P.getX(i+2))/3; if(y>line(z,x))for(let j=0;j<3;j++){ p.push(P.getX(i+j),P.getY(i+j),P.getZ(i+j)); n.push(N.getX(i+j),N.getY(i+j),N.getZ(i+j)); } } const o=new T.BufferGeometry(); o.setAttribute('position',new T.Float32BufferAttribute(p,3)); o.setAttribute('normal',new T.Float32BufferAttribute(n,3)); return o; }
const mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
// kapalı el: avuç, dört parmak, başparmak
function fist(m,x,y,z,s,c,glove){ m.add(ball(x,y,z,.03,.043,.047,12),glove); for(let i=0;i<4;i++){ const yy=y+.03-i*.02; m.add(limb(V3(x+s*.026,yy,z-.026),V3(x+s*.006,yy-.003,z-.056),.0105,.0095),c).add(limb(V3(x+s*.006,yy-.003,z-.056),V3(x-s*.024,yy-.004,z-.044),.0095,.0085),c); } m.add(limb(V3(x-s*.016,y+.03,z+.01),V3(x-s*.026,y+.044,z-.034),.0125,.0095),c); }
function buildChar(c){ if(charGeo[c.id])return charGeo[c.id]; const F=c.id==='defne',id=c.id,sk=c.skin,dk='#1b1c21',boot='#26211f',lip=mix(sk,'#a8433f',F?.62:.34),sh=mix(sk,'#5a2618',.28),W=F?.9:1,lt=mix(c.top,'#ffffff',.12),dt=mix(c.top,'#000000',.28);
  const thigh=s=>{ const m=new Merge(); m.add(loft([[-.44,.056,.06,-.008],[-.36,.06,.066,-.008],[-.2,.076,.084,0],[-.06,.088,.096,.004],[.04,.084,.094,.004],[.07,.06,.07,0]],16),c.leg).add(rbox(0,-.425,-.062,.088,.1,.022,.01),dk).add(limb(V3(s*.05,-.02,-.06),V3(s*.075,-.3,-.02),.006),mix(c.leg,'#000000',.4)); if(s>0)m.add(loft([[-.27,.024,.045,0,.6],[-.12,.03,.06,0,.6],[-.1,.026,.05,0,.6]],12),dk,M4(.088,0,.01)).add(tube(-.075,-.02,-.12,.013),'#3b3e45',M4(.09,.02,-.03)); return m.geo(); };
  const shin=s=>{ const m=new Merge(); m.add(loft([[-.36,.042,.046,.012],[-.25,.05,.058,.014],[-.12,.06,.07,.014],[0,.057,.062,0],[.02,.045,.05,0]],16),c.leg).add(loft([[-.41,.05,.062,.006,.9],[-.32,.053,.063,.01],[-.24,.057,.066,.013],[-.225,.05,.06,.013]],16),boot).add(loft([[-.455,.052,.128,-.045,.75],[-.44,.052,.13,-.045,.75],[-.415,.048,.115,-.04,.85],[-.385,.043,.07,-.012],[-.35,.04,.05,.004]],20),boot).add(loft([[-.47,.054,.133,-.046,.72],[-.452,.055,.134,-.046,.72]],20),'#0e0e10'); for(let i=0;i<4;i++)m.add(limb(V3(-.03,-.39+i*.03,-.075+i*.018),V3(.03,-.385+i*.03,-.075+i*.018),.004),'#8d857a'); return m.geo(); };
  const t=new Merge(),fold=(y)=>y;
  t.add(loft([[.86,.12,.085,.01],[.92,.158*(F?1.04:1),.112,.006],[1.0,.15,.105,.002]],24),c.leg);
  t.add(loft([[.965,.158*(F?.98:1),.112,.002],[.985,.16*(F?.96:1),.114,.002],[1.08,.14*W,.1,.002],[1.2,.158*W,.112,-.002],[1.3,.183*W,F?.128:.12,F?-.012:-.004,.92],[1.375,.196*W,.114,.004,.92],[1.415,.186*W,.1,.006],[1.45,.14*W,.085,.01],[1.475,.092,.07,.012],[1.5,.066,.062,.01]],28),c.top);
  t.add(loft([[.955,.161,.116,.002],[1.0,.162,.117,.002]],24),dk).add(rbox(0,.978,-.119,.05,.036,.012,.004),'#a9adb3').add(rbox(-.12,.965,-.09,.06,.075,.045,.012),dt).add(rbox(.13,.965,-.07,.05,.075,.05,.012),dt);
  if(id!=='ayaz')t.add(limb(V3(0,1.0,-.108),V3(0,1.13,-.106),.005),'#c9ccd1'); // fermuar
  // hafif yelek
  const vest=F?c.trim:id==='cakmak'?'#33363d':dk; t.add(loft([[1.12,.153*W,.117,-.001],[1.16,.163*W,.123,-.002],[1.29,.19*W,F?.139:.131,F?-.012:-.004,.9],[1.345,.185*W,.127,0,.9]],28),vest); for(const s of[-1,1]){ const q=[[1.33,F?-.14:-.122],[1.385,F?-.124:-.112],[1.43,-.08],[1.452,.01],[1.42,.1],[1.33,.122]]; for(let i=0;i<5;i++)t.add(limb(V3(s*.1*W,...q[i]),V3(s*.1*W,...q[i+1]),.019),vest); } for(const x of[-.085,0,.085])t.add(rbox(x*W,1.185,-.137,.066,.085,.034,.01),mix(vest,'#ffffff',.1)).add(rbox(x*W,1.216,-.152,.067,.024,.014,.005),c.trim);
  t.add(loft([[1.43,.058,.058,.012],[1.5,.05,.052,.01],[1.6,.049,.053,.006]],18),sk); if(!['alaz','bora','ayaz'].includes(id))t.add(new T.TorusGeometry(.064,.016,8,20),dt,M4(0,1.487,.008,Math.PI/2+.16));
  // --- baş (yerel merkez y=1.66)
  const h=new Merge(), stub=!F&&id!=='gece'; h.add(headGeo(F),(x,y,z)=>{ if(stub&&y<-.035&&z<.02)return mix(sk,c.hair==='#eef4f8'?'#cfd6da':'#33241c',id==='bora'?.62:.2); if(z<-.05&&gs(Math.abs(x),y,.05,-.026,.02,.02)>.5)return mix(sk,'#d2574b',F?.2:.1); return sk; });
  h.add(loft([[-.034,.0155,.013,-.1],[-.026,.0165,.018,-.103],[-.012,.0095,.013,-.103],[.012,.007,.008,-.098],[.03,.006,.004,-.094]],12),sk); // burun
  { const rc=new T.Raycaster(),hm=new T.Mesh(headGeo(F),new T.MeshBasicMaterial()),at=(x,y,d=0)=>{ rc.set(V3(x,y,-1),V3(0,0,1)); const q=rc.intersectObject(hm)[0]; return V3(x,y,(q?q.point.z:-.08)-d); }; hm.updateMatrixWorld();
    const L=F?.0042:.0032; for(const s of[-1,1]){ h.add(limb(at(s*.001,-.0632,.0005),at(s*.011,-.0622,.0005),L,L*.95),lip).add(limb(at(s*.011,-.0622,.0005),at(s*.0225,-.0655,0),L*.95,.0012),lip).add(limb(at(0,-.0712,.0005),at(s*.012,-.0702,.0003),L*1.15,L),lip).add(limb(at(s*.012,-.0702,.0003),at(s*.0215,-.0665,0),L,.0012),lip).add(limb(at(0,-.0668,.0022),at(s*.0215,-.066,.0008),.0011),mix(lip,'#1a0808',.6)); } }
  for(const s of[-1,1]){ h.add(ball(s*.0335,.012,-.0815,.0165,.0125,.0125,14),'#f7f4ef').add(ball(s*.033,.0115,-.0905,.0072,.0072,.0045,12),{alaz:'#8a4a1e',ayaz:'#4c9bd0',bora:'#3f8f7a',gece:'#a970ff',defne:'#4d8a4a',cakmak:'#6a4526'}[id]).add(ball(s*.033,.0115,-.0938,.0036,.0036,.0024,8),'#08080a').add(ball(s*.0355,.0145,-.0955,.0013,.0013,.001,6),'#fff');
    const lid=new T.SphereGeometry(1,14,8,0,7,0,1.15); lid.scale(.0182,.0145,.0142); h.add(lid,mix(sk,sh,.35),M4(s*.0335,.012,-.0812,-.42)); h.add(limb(V3(s*.018,.0225,-.0955),V3(s*.048,.0205,-.0865),.0017),'#1a1110'); // kapak, kirpik
    const br=id==='ayaz'?'#aebac2':id==='alaz'?'#8e2414':mix(c.hair,'#000000',.2); h.add(limb(V3(s*.015,F?.04:.036,-.0985),V3(s*.036,F?.047:.042,-.095),F?.0032:.0048,F?.003:.0045),br).add(limb(V3(s*.036,F?.047:.042,-.095),V3(s*.055,F?.04:.036,-.08),F?.003:.0045,.0018),br);
    h.add(loft([[-.03,.006,.009,.012],[-.008,.009,.015,.012],[.016,.01,.019,.016],[.03,.006,.012,.018]],10),sk,M4(s*.081,0,0,0,0,-s*.14)).add(ball(s*.087,.002,.012,.004,.012,.008,8),sh); }
  const lock=(x,y,z,dx,dy,dz,r,col=c.hair)=>h.add(limb(V3(x,y,z),V3(x+dx,y+dy,z+dz),r,r*.3),col), hl=(fz,back)=>(z,x)=>z<-.02?fz-x*.25:fz+(back-fz)*clamp((z+.02)/.07,0,1);
  if(id==='alaz'){ h.add(hairGeo(F,1.055,hl(.075,-.06)),c.hair); for(let i=0;i<26;i++){ const a=(i%7-3)*.024,b=-.07+(i/7|0)*.04; lock(a,.098-Math.abs(a)*.45-(b>.02?.012:0),b,a*.35+.01,.05+.018*((i*7)%3),.02+.012*(i%3),.017,(i*5)%4===0?'#f06a1c':(i%3?c.hair:'#a81a0c')); } h.add(limb(V3(.052,.05,-.086),V3(.058,-.03,-.08),.0022),mix(sk,'#ffffff',.35)); t.add(new T.TorusGeometry(.082,.03,10,22),'#e8661c',M4(0,1.485,.006,Math.PI/2+.12)).add(loft([[1.2,.03,.012,.15],[1.3,.036,.014,.152],[1.47,.03,.02,.1]],12),'#e8661c',M4(.07)); }
  if(id==='ayaz'){ h.add(hairGeo(F,1.05,hl(.075,-.03)),c.hair); for(let i=0;i<9;i++)lock((i-4)*.016,.1,-.07,(i-4)*.004+.012,-.032,-.022,.012); h.add(hairGeo(F,1.2,(z,x)=>z<-.045?9:-.2),c.top).add(new T.TorusGeometry(.098,.021,10,26),'#f4f1ea',M4(0,.006,-.045,.12,0,0,1,1.18,1)); t.add(loft([[1.42,.15,.105,.014],[1.49,.12,.105,.018],[1.55,.098,.1,.02]],22),c.top); for(const y of[1.1,1.17,1.25,1.33,1.4])t.add(loft([[y-.012,.15+.03*(y-1.1)*3,.112,0],[y,.162+.03*(y-1.1)*2.4,.12,0],[y+.012,.15+.03*(y-1.1)*3,.112,0]],22),lt); h.add(loft([[.07,.104,.118,-.002],[.092,.1,.113,0]],24),'#1d5f94').add(rbox(-.037,.084,-.117,.056,.032,.012,.008),'#7fd6ff').add(rbox(.037,.084,-.117,.056,.032,.012,.008),'#7fd6ff'); }
  if(id==='bora'){ h.add(hairGeo(F,1.035,hl(.07,-.045)),mix(c.hair,sk,.25)).add(hairGeo(F,1.075,(z,x)=>.078+x*.2),c.hair); for(let i=0;i<16;i++)lock((i%5-2)*.021,.112,-.06+(i/5|0)*.035,.006,.012,.045,.018,i%4?c.hair:'#3a3f49'); h.add(loft([[.058,.09,.108,0],[.078,.089,.106,0]],24),c.trim); t.add(new T.TorusGeometry(.086,.026,10,22),c.trim,M4(0,1.482,.006,Math.PI/2+.12)).add(loft([[.6,.19,.012,.2],[.9,.18,.014,.17],[1.25,.165,.014,.15],[1.46,.1,.014,.1]],16),c.top); }
  if(id==='gece'){ h.add(hairGeo(F,1.2,(z,x)=>z<-.055?.09:-.2),c.top).add(loft([[-.12,.062,.075,-.024],[-.075,.074,.098,-.012],[-.035,.081,.102,-.007],[-.018,.082,.1,-.004]],24),'#14101f').add(limb(V3(-.05,-.035,-.1),V3(.05,-.035,-.1),.003),c.trim); lock(.03,.095,-.085,.02,-.04,-.012,.013); lock(.005,.098,-.09,.02,-.035,-.01,.012); t.add(loft([[1.4,.17,.12,.014],[1.47,.135,.115,.016],[1.55,.1,.105,.02]],22),c.top).add(loft([[.72,.17,.012,.19],[1.0,.18,.014,.165],[1.3,.17,.014,.145],[1.46,.11,.014,.1]],16),c.top); }
  if(id==='defne'){ h.add(hairGeo(F,1.075,hl(.07,-.085)),c.hair); for(let i=0;i<11;i++){ const a=(i-5)*.015; lock(a,.108-Math.abs(a)*.35,-.06,a*.35+(i<5?-.004:.004),-.036,-.028,.012,i%3?c.hair:'#6f3a20'); } for(const s of[-1,1])lock(s*.082,.05,-.03,s*.006,-.15,.004,.014); for(let i=0;i<10;i++)h.add(ball(.055-.002*i,-.07-i*.036,.085-.007*i,.027-.0012*i,.026,.026,10),i%2?c.hair:'#6f3a20'); h.add(ball(.036,-.43,.02,.014,.026,.014,8),c.hair).add(ball(.037,-.4,.022,.017,.008,.017,8),c.trim); for(let i=0;i<9;i++){ const a=i*.34+.2; h.add(ball(Math.cos(a)*.092,.075+.022*Math.sin(a),-Math.sin(a)*.1,.019,.007,.012,8),i%2?'#3f9d62':'#62bd82',M4()); } t.add(loft([[.88,.045,.06,0,.6],[1.02,.05,.066,0,.6],[1.04,.046,.06,0,.6]],14),'#8a5a32',M4(-.2,0,.02)).add(limb(V3(-.18,1.03,-.02),V3(.1,1.44,-.09),.011),'#8a5a32').add(rbox(.0,1.3,-.153,.018,.056,.008,.002),'#fff').add(rbox(.0,1.3,-.153,.056,.018,.008,.002),'#fff'); }
  if(id==='cakmak'){ h.add(hairGeo(F,1.05,hl(.06,-.05)),c.hair).add(hairGeo(F,1.16,(z,x)=>.05),c.top).add(loft([[.045,.1,.128,-.012,.95],[.053,.104,.142,-.022,.95],[.06,.1,.12,-.008]],26),c.top).add(rbox(0,.128,0,.03,.03,.2,.012),mix(c.top,'#000000',.2)); for(const s of[-1,1])h.add(tube(.112,.135,.083,.026,.024,16),dk,M4(s*.036)).add(tube(.134,.138,.083,.02,.02,16),'#59e0ff',M4(s*.036)); for(const s of[-1,1])h.add(limb(V3(s*.003,-.047,-.112),V3(s*.034,-.055,-.1),.008,.004),c.hair); t.add(rbox(0,1.26,.2,.27,.34,.13,.04),'#55616c').add(rbox(0,1.17,.27,.18,.13,.04,.015),c.top).add(limb(V3(.1,1.4,.2),V3(.115,1.8,.21),.005),dk).add(ball(.115,1.81,.21,.014),'#ff3b30'); }
  // --- kollar (omuz merkezli). Her kol ayrı: güç atarken kalkabilsin
  const S=.178*W, arm=(sg,el,wr,hx)=>{ const m=new Merge(),o=V3(0,0,0),d=wr.clone().sub(el),cu=el.clone().addScaledVector(d,.82); m.add(ball(-sg*.004,-.012,0,.054,.052,.058),c.top).add(limb(V3(0,-.014,0),el,.053,.044),c.top).add(ball(el.x,el.y,el.z,.045),c.top).add(limb(el,cu,.045,.036),c.top).add(limb(cu,wr,.028,.025),sk); const q=el.clone().addScaledVector(d,.72); m.add(limb(q,cu,.0385),dt); m.add(limb(o.clone().lerp(el,.42),o.clone().lerp(el,.52),.0555),c.trim); fist(m,hx.x,hx.y,hx.z,sg,sk,id==='defne'?sk:'#26272c'); return m.geo(); };
  const aR=arm(1,V3(.06,-.21,-.1),V3(-.045,-.13,-.33),V3(-.053,-.11,-.37)), aL=arm(-1,V3(-.035,-.2,-.19),V3(.235,-.115,-.535),V3(.268,-.085,-.58)); // sol el kundağı alttan tutar
  const bd=new Merge(); bd.add(new T.CylinderGeometry(.0545,.053,.024,18),'#fff'); const bk=new Merge(); bk.add(rbox(0,1.42,.125,.1,.03,.01,.003),'#fff');
  return charGeo[c.id]={L:thigh(-1),R:thigh(1),SL:shin(-1),SR:shin(1),t:t.geo(),h:h.geo(),aL,aR,bd:bd.geo(),bk:bk.geo(),S}; }
function powerOrb(c,r=.05){ const g=new T.Group(),col=POWCOL[c.id]; const a=new T.Mesh(new T.IcosahedronGeometry(r*.62,1),new T.MeshBasicMaterial({color:mix(col,'#ffffff',.28)})),b=new T.Mesh(new T.IcosahedronGeometry(r,0),new T.MeshBasicMaterial({color:col,wireframe:true,transparent:true,opacity:.8})),s=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending})); s.scale.setScalar(r*5.5); g.add(a,b,s); g.userData.spin=b; return g; }
let _gt; const glowTex=()=>_gt||(_gt=canvasTex(64,(g,S)=>{const l=g.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'#ffffffcc');l.addColorStop(.35,'#ffffff55');l.addColorStop(1,'#fff0');g.fillStyle=l;g.fillRect(0,0,S,S)},false));
// birinci şahıs açık el; avcunda karakterin gücü durur. side -1 sol, 1 sağ
function powerHand(c,side){ const g=new T.Group(),m=new Merge(),sk=c.skin,gl=c.id==='defne'?sk:'#26272c'; m.add(limb(V3(.05,-.16,.34),V3(.012,-.045,.115),.056,.041),c.top).add(limb(V3(.018,-.06,.145),V3(.012,-.045,.112),.045),mix(c.top,'#000000',.28)).add(limb(V3(.012,-.045,.115),V3(.002,-.02,.045),.027,.027),sk).add(ball(0,-.012,0,.043,.02,.05,14),gl); for(let i=0;i<4;i++){ const x=-.031+i*.021,l=[.036,.043,.045,.036][i],a=V3(x,-.008,-.04),b=V3(x*1.12,.006,-.04-l),d=V3(x*1.1,.034,-.05-l*1.32); m.add(limb(a,b,.0112,.0103),sk).add(limb(b,d,.0103,.0085),sk); } m.add(limb(V3(-.036,-.008,.012),V3(-.066,.012,-.016),.0138,.0115),sk).add(limb(V3(-.066,.012,-.016),V3(-.068,.038,-.036),.0115,.009),sk); const b=new T.Mesh(m.geo(),bodyMat); g.add(b); const o=powerOrb(c); o.position.set(0,.075,-.03); g.add(o); g.userData.orb=o; if(side<0)b.scale.x=-1; return g; }
function charMesh(c,team=0){ const G=buildChar(c), g=new T.Group(), M=(geo,p,mt=bodyMat)=>{ const m=new T.Mesh(geo,mt); m.castShadow=mt===bodyMat; p.add(m); return m; };
  const up=new T.Group(), arms=new T.Group(), gun=new T.Group(); g.add(up); const L=M(G.L,g),R=M(G.R,g); L.position.set(-.085,.9,0); R.position.set(.085,.9,0); const SL=M(G.SL,L),SR=M(G.SR,R); SL.position.y=SR.position.y=-.43; M(G.t,up); M(G.bk,up,teamMats[team]); const head=M(G.h,up); head.position.y=1.66; arms.position.y=1.4; up.add(arms); const aL=M(G.aL,arms),aR=M(G.aR,arms); aL.position.x=-G.S; aR.position.x=G.S; for(const[p,x,y,z]of[[aL,-.035,-.2,-.19],[aR,.06,-.21,-.1]]){ const q=M(G.bd,p,teamMats[team]),d=V3(x,y+.014,z); q.position.set(0,-.014,0).addScaledVector(d,.27); q.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize().negate()); } gun.position.set(.125,-.04,-.38); arms.add(gun);
  const orbs=[[aL,.268,-.02,-.6],[aR,-.053,-.04,-.42]].map(([p,x,y,z])=>{ const o=powerOrb(c,.07); o.position.set(x,y,z); o.visible=false; p.add(o); return o; });
  g.userData={up,arms,L,R,SL,SR,head,gun,aL,aR,orbs}; return g; }
