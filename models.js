// Dokular, silahlar, bıçaklar ve karakter modelleri: hepsi kodla çizilir.
const T = THREE, V3 = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>v<a?a:v>b?b:v;
function canvasTex(size, draw, rep=true){ const c=document.createElement('canvas'); c.width=c.height=size; draw(c.getContext('2d'),size); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; if(rep)t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=8; return t; }
function noise(g,s,n,al,cols=['#000','#fff'],sz=3){ for(let i=0;i<n;i++){ g.globalAlpha=rnd(al); g.fillStyle=pick(cols); const w=rnd(1,sz); g.fillRect(rnd(s),rnd(s),w,w);} g.globalAlpha=1; }

/* ---- geometri birleştirici: çok parça, tek çizim ---- */
class Merge{
  constructor(){ this.p=[];this.n=[];this.u=[];this.c=[]; }
  add(geo,color='#fff',mat){ const g=geo.index?geo.toNonIndexed():geo.clone(); if(mat)g.applyMatrix4(mat); if(!g.attributes.normal)g.computeVertexNormals();
    const c=new T.Color(color), P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv;
    for(let i=0;i<P.count;i++){ this.p.push(P.getX(i),P.getY(i),P.getZ(i)); this.n.push(N.getX(i),N.getY(i),N.getZ(i)); this.u.push(U?U.getX(i):0,U?U.getY(i):0); this.c.push(c.r,c.g,c.b); }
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
const bodyMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.05});
const teamMats=['#22c4d8','#ff2f2f'].map(c=>new T.MeshBasicMaterial({color:c}));
const outMat=new T.MeshBasicMaterial({color:'#ff1f2d',side:T.BackSide}); outMat.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * 0.014;'); }; // düşman çevre çizgisi
function buildChar(c){ if(charGeo[c.id])return charGeo[c.id];
  const leg=s=>{ const m=new Merge(); m.add(limb(V3(0,0,0),V3(0,-.42,-.02),.1,.075),c.leg).add(limb(V3(0,-.42,-.02),V3(0,-.8,.02),.075,.06),c.leg).add(rbox(0,-.42,-.075,.12,.14,.05),c.trim).add(rbox(0,-.85,-.035,.12,.1,.27,.03),'#141417').add(limb(V3(0,-.7,.015),V3(0,-.8,.015),.08),'#141417'); if(s>0)m.add(rbox(.1,-.16,0,.05,.17,.12),'#141417'); return m.geo(); };
  const t=new Merge(), dark='#17181c';
  t.add(ball(0,.98,0,.19,.12,.13),c.leg).add(limb(V3(0,1.0,0),V3(0,1.16,0),.155,.165),c.top).add(ball(0,1.33,.0,.225,.2,.145),c.top).add(rbox(0,1.0,0,.37,.055,.27,.015),dark).add(rbox(0,1.0,-.14,.07,.05,.02,.006),c.trim);
  t.add(rbox(0,1.3,-.12,.3,.26,.08,.03),c.id==='defne'?c.trim:dark).add(rbox(0,1.3,.13,.28,.3,.08,.03),c.id==='defne'?c.trim:dark); for(const x of[-.09,0,.09])t.add(rbox(x,1.15,-.165,.07,.1,.05,.012),c.trim);
  for(const s of[-1,1])t.add(ball(s*.225,1.42,0,.095,.085,.1),c.trim).add(rbox(s*.1,1.44,0,.05,.05,.27,.012),c.trim);
  t.add(limb(V3(0,1.45,0),V3(0,1.56,-.01),.06),c.skin);
  const h=new Merge(), sk=c.skin; // baş: yerel merkez (0,0,0), dünya y=1.66
  h.add(ball(0,0,0,.105,.13,.118,18),sk).add(ball(0,-.075,-.035,.075,.06,.075),sk).add(ball(0,-.012,-.118,.016,.024,.018,8),sk); for(const s of[-1,1])h.add(ball(s*.105,-.005,.005,.016,.03,.022,8),sk).add(ball(s*.04,.018,-.104,.019,.012,.012,8),'#fff').add(ball(s*.04,.018,-.113,.009,.011,.006,8),'#15181c').add(rbox(s*.041,.046,-.109,.045,.01,.014,.003),c.id==='ayaz'?'#aab8c2':'#22150f'); h.add(rbox(0,-.068,-.108,.045,.008,.01,.002),'#8c3f36');
  const spike=(x,y,z,rx,rz,l,r=.04,col=c.hair)=>{ const g=new T.ConeGeometry(r,l,6); g.translate(0,l/2,0); h.add(g,col,M4(x,y,z,rx,0,rz)); };
  if(c.id==='alaz'){ h.add(ball(0,.045,.022,.114,.112,.115),c.hair); for(let i=0;i<9;i++)spike((i%3-1)*.05,.1,-.06+(i/3|0)*.06,-.35+(i/3|0)*.45,(1-i%3)*.35,.13+.03*(i%2),.045,i%3===1?'#ff8a1c':c.hair); t.add(new T.TorusGeometry(.1,.045,8,16),'#ff7a1c',M4(0,1.5,0,Math.PI/2)).add(rbox(.1,1.36,.17,.09,.3,.03),'#ff7a1c'); h.add(rbox(.05,-.02,-.11,.012,.07,.012,.003),'#b05a48'); }
  if(c.id==='ayaz'){ h.add(ball(0,.02,.035,.135,.15,.125),c.top).add(new T.TorusGeometry(.115,.034,8,18),'#ffffff',M4(0,.005,-.06,.1)).add(ball(0,.085,-.06,.08,.035,.06),c.hair).add(rbox(0,.09,-.115,.17,.05,.04,.015),'#1d5f94').add(rbox(0,.09,-.137,.14,.032,.008,.003),'#8fe0ff'); t.add(new T.TorusGeometry(.12,.05,8,16),'#ffffff',M4(0,1.49,0,Math.PI/2)); }
  if(c.id==='bora'){ h.add(ball(0,.055,.025,.112,.1,.112),c.hair); for(let i=0;i<5;i++)spike(-.05+i*.025,.11,-.06+i*.01,.9,.2,.14,.035); h.add(rbox(0,.075,0,.225,.028,.245,.01),c.trim); t.add(ext([[-.0,1.5],[.02,1.5],[-.02,.62],[-.16,.55]],.42,.01),c.top,M4(0,0,.17)).add(new T.TorusGeometry(.13,.03,8,16),c.trim,M4(0,1.48,0,Math.PI/2)); h.add(ball(0,-.09,-.06,.066,.045,.055),'#2c2420'); }
  if(c.id==='gece'){ h.add(ball(0,.025,.03,.14,.16,.13),c.top); spike(0,.1,.06,.8,0,.16,.09,c.top); h.add(rbox(0,-.045,-.09,.17,.1,.08,.03),'#0d0b14'); for(const s of[-1,1])h.add(rbox(s*.042,.02,-.118,.05,.014,.012,.004),'#d9b8ff'); t.add(ball(0,1.47,.02,.2,.07,.15),c.top).add(ext([[0,1.48],[.02,1.48],[-.03,.7],[-.1,.75]],.36,.01),c.top,M4(0,0,.17)); }
  if(c.id==='defne'){ h.add(ball(0,.035,.028,.12,.125,.118),c.hair); for(let i=0;i<7;i++)h.add(ball(.09-.004*i,-.06-i*.05,.09-.01*i,.036-.002*i,.034,.034,8),c.hair); h.add(ball(.065,-.4,.03,.02,.03,.02,8),c.trim); for(let i=0;i<7;i++)h.add(ball(Math.cos(i*.45+.25)*.115,.07+.03*Math.sin(i*.45+.25),-Math.sin(i*.45+.25)*.105,.024,.012,.02,6),'#49b36f'); t.add(rbox(-.24,.98,.03,.1,.17,.2),'#8a5a32').add(limb(V3(-.22,1.05,-.05),V3(.17,1.46,-.12),.014),'#8a5a32').add(rbox(0,1.33,-.165,.03,.1,.012,.003),'#fff').add(rbox(0,1.33,-.165,.1,.03,.012,.003),'#fff'); }
  if(c.id==='cakmak'){ h.add(ball(0,.045,.012,.14,.125,.145),c.top).add(rbox(0,.045,-.11,.2,.02,.12,.008),c.top).add(rbox(0,.12,0,.05,.09,.25,.02),'#23252a'); for(const s of[-1,1])h.add(tube(.105,.135,.018,.034),'#23252a',M4(s*.042)).add(tube(.13,.139,.018,.025),'#59e0ff',M4(s*.042)); h.add(ball(0,-.06,-.105,.05,.014,.02,8),c.hair); t.add(rbox(0,1.28,.24,.32,.4,.17,.03),'#55616c').add(rbox(0,1.2,.335,.22,.14,.05),c.top).add(limb(V3(.12,1.45,.25),V3(.14,1.85,.27),.008),'#23252a').add(ball(.14,1.87,.27,.022),'#ff3b30'); }
  const a=new Merge(); // kollar: omuz merkezli (0,0,0) dünya y=1.4; silah eli (.13,-.1,-.38)
  a.add(limb(V3(.23,.0,0),V3(.27,-.2,-.12),.066,.055),c.top).add(limb(V3(.27,-.2,-.12),V3(.13,-.12,-.33),.055,.042),c.top).add(ball(.125,-.115,-.37,.045,.05,.055,10),dark);
  a.add(limb(V3(-.23,.0,0),V3(-.22,-.18,-.2),.066,.055),c.top).add(limb(V3(-.22,-.18,-.2),V3(.06,-.1,-.55),.055,.04),c.top).add(ball(.095,-.09,-.6,.045,.045,.055,10),dark).add(limb(V3(-.09,-.15,-.36),V3(-.04,-.13,-.42),.052),c.trim);
  const b=new Merge(); b.add(new T.TorusGeometry(.076,.016,6,14),'#fff',M4(.25,-.09,-.055,1.05,0,0)).add(new T.TorusGeometry(.076,.016,6,14),'#fff',M4(-.226,-.09,-.1,.8,0,0)).add(rbox(0,-.05,.18,.12,.045,.012,.004),'#fff');
  return charGeo[c.id]={L:leg(-1),R:leg(1),t:t.geo(),h:h.geo(),a:a.geo(),b:b.geo()}; }
function charMesh(c,team=0){ const G=buildChar(c), g=new T.Group(), M=(geo,p,mt=bodyMat)=>{ const m=new T.Mesh(geo,mt); m.castShadow=mt===bodyMat; p.add(m); return m; };
  const up=new T.Group(), arms=new T.Group(), gun=new T.Group(); g.add(up); const L=M(G.L,g),R=M(G.R,g); L.position.set(-.1,.9,0); R.position.set(.1,.9,0); M(G.t,up); const head=M(G.h,up); head.position.y=1.66; arms.position.y=1.4; up.add(arms); M(G.a,arms); const band=M(G.b,arms,teamMats[team]); gun.position.set(.125,-.04,-.38); arms.add(gun);
  g.userData={up,arms,L,R,head,gun,band}; return g; }
