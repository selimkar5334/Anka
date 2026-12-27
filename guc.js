// Ekrandaki gerçek kollar (omuz, dirsek, bilek ayrı ayrı çözülür), 18 özelliğin her birine ayrı el hareketi, eldeki eşya ve ekran görüntüsü.
/* ---- kol: omuz ekranın dışında durur, el nereye giderse dirsek ona göre bükülür ---- */
function ikKol(c,s){ const K=Insan.m[c.id],key='ik'+s; if(K[key])return K[key]; const g=K.g,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,ix=g.index.array,at=['Hand','Forearm','UpperArm'].map(k=>K.ad.indexOf(s+' '+k)),q=K.el[s].q,H=K.J[s+' Hand'],loc=v=>v.clone().sub(H).sub(K.el[s].grip).applyQuaternion(q),J=[loc(H),loc(K.J[s+' Forearm']),loc(K.J[s+' UpperArm'])],mp=new Map(),p=[],n=[],u=[],I=[],si=[],sw=[],v=V3(),ax=J[0].clone().sub(J[1]),L2=ax.lengthSq();
  const wt=i=>{ const w=[0,0,0]; for(let j=0;j<4;j++){ const k=at.indexOf(SI.array[i*4+j]); if(k>=0)w[k]+=SW.array[i*4+j]; } return w; },top=i=>wt(i).reduce((a,b)=>a+b);
  for(let i=0;i<ix.length;i+=3){ if([0,1,2].some(j=>top(ix[i+j])<100))continue; for(let j=0;j<3;j++){ const k=ix[i+j]; if(!mp.has(k)){ mp.set(k,p.length/3); v.copy(loc(V3().fromBufferAttribute(P,k))); p.push(v.x,v.y,v.z); const w=wt(k),t=w[0]+w[1]+w[2],b=clamp(v.clone().sub(J[1]).dot(ax)/L2,0,1); si.push(0,1,2,3); sw.push(w[0]/t,w[1]/t*(1-b),w[2]/t,w[1]/t*b); v.fromBufferAttribute(N,k).applyQuaternion(q); n.push(v.x,v.y,v.z); u.push(U.getX(k),U.getY(k)); } I.push(mp.get(k)); } }
  const G2=new T.BufferGeometry(),A=(k,a,m)=>G2.setAttribute(k,new T.Float32BufferAttribute(a,m)); A('position',p,3); A('normal',n,3); A('uv',u,2); A('skinWeight',sw,4); G2.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4)); G2.setIndex(I); G2.userData.keep=1;
  // kemikler: el, ön kol, üst kol, bilek burulması
  const B=[0,1,2,3].map(()=>new T.Bone()),jo=[J[0],J[1],J[2],J[1]],m=new T.SkinnedMesh(G2,K.mat); B.forEach(b=>m.add(b)); m.bind(new T.Skeleton(B,jo.map(j=>new T.Matrix4().makeTranslation(-j.x,-j.y,-j.z))),new T.Matrix4()); m.frustumCulled=false; m.userData.keep=1;
  const D=s==='L'?-1:1,Uo=J[1].clone().sub(J[2]),Fo=J[0].clone().sub(J[1]),no=Uo.clone().cross(Fo).normalize(),lu=Uo.length(),lf=Fo.length(),qu=tabanQ(Uo,no,new T.Quaternion()).invert(),qf=tabanQ(Fo,no,new T.Quaternion()).invert(),fa=Fo.clone().normalize(),S=V3(),t=V3(),d=V3(),pol=V3(),mid=V3(),nn=V3(),r=new T.Quaternion(),tw=new T.Quaternion(),es=new T.Group(); m.add(es); m.userData.es=es;
  // P0: avucun ortası, q0: elin dönüşü (parmaklar +z, avuç içi +y)
  m.userData.coz=(P0,q0)=>{ B[0].quaternion.copy(q0); t.copy(J[0]).applyQuaternion(q0).add(P0); B[0].position.copy(t); es.position.copy(P0); es.quaternion.copy(q0); S.set(D*.2,-.3,.12); d.copy(t).sub(S); let l=d.length(); d.divideScalar(l); const mx=(lu+lf)*.985; let k1=1; if(l>mx){ const kay=Math.min(.1,l-mx); S.addScaledVector(d,kay); l-=kay; k1=Math.max(1,l/mx); } B[1].scale.setScalar(k1); B[2].scale.setScalar(k1); B[3].scale.setScalar(k1); const LU=lu*k1,LF=lf*k1,x=(LU*LU-LF*LF+l*l)/(2*l),h=Math.sqrt(Math.max(1e-6,LU*LU-x*x)); pol.set(D*.8,-1,.25); pol.addScaledVector(d,-pol.dot(d)).normalize(); mid.copy(S).addScaledVector(d,x).addScaledVector(pol,h); nn.crossVectors(pol,d).normalize();
    tabanQ(d.copy(mid).sub(S),nn,B[2].quaternion).multiply(qu); B[2].position.copy(S); tabanQ(d.copy(t).sub(mid),nn,B[1].quaternion).multiply(qf); B[1].position.copy(mid); B[3].position.copy(mid); r.copy(B[1].quaternion).invert().multiply(q0); const k=r.x*fa.x+r.y*fa.y+r.z*fa.z,w=r.w<0?-1:1; tw.set(fa.x*k*w,fa.y*k*w,fa.z*k*w,r.w*w).normalize(); B[3].quaternion.copy(B[1].quaternion).multiply(tw); };
  return K[key]=m; }

/* ---- el duruşları (sağ el; sol el aynalanır): yer, parmak yönü, avuç yönü ---- */
const EL_D={
  yok:[.24,-.62,-.2, 0,.4,-1, -1,0,.1], gard:[.135,-.175,-.42, -.2,.85,-.5, -.6,.2,.75], sik:[.115,-.125,-.37, -.35,.9,-.25, -.35,.1,.95], kilic:[-.17,-.235,-.37, 0,0,0, 0,0,0],
  geri:[.25,-.165,-.36, -.1,.25,-1, -.9,.3,.1], yumruk:[.05,-.1,-.62, -.1,.12,-1, -.2,-1,0], omuz:[.3,.06,-.3, .15,.95,.1, -.15,-.1,1], firlat:[.02,-.13,-.64, -.25,-.1,-1, -.3,-.9,0],
  asagi:[.18,-.25,-.42, -.1,-.5,-.85, -.8,.2,.1], yukari:[.16,.1,-.48, -.05,1,-.15, -.3,.1,1], yer:[.09,-.225,-.52, -.15,-.75,-.65, -.3,-.6,.7], capraz:[-.055,-.09,-.37, -.75,.65,-.15, .1,.15,1], ac:[.33,-.03,-.45, .55,.75,-.35, -.2,.2,1],
  agiz:[.03,-.17,-.33, -.65,.65,-.1, .1,.35,.9], alin:[.02,.055,-.34, -.75,.55,.1, .1,.1,1], tut:[.03,-.17,-.45, -.45,.6,-.6, -.4,.65,.6], bas:[.05,-.2,-.5, -.3,-.1,-1, -.35,-.9,.1], it:[.11,-.12,-.6, -.05,.45,-.9, -.1,-.6,-.7], dirsek:[.02,-.2,-.35, -.95,.3,-.1, 0,.2,1] };
// m ekran deseni, r renk, sn ekranda kalış, h gücün çıktığı an, d hareketin süresi, e eldeki eşya
const GUC={
  alazq:{m:2,r:'#ff7a26',sn:.55,h:.12,d:.5, R:[[.1,'geri'],[.36,'geri']], L:[[.1,'geri'],[.36,'geri']]},
  alaze:{m:0,r:'#ff6a1c',sn:.9,h:.27,d:.62,e:'kor', R:[[.17,'omuz'],[.3,'firlat'],[.42,'firlat']], L:[[.17,'ileri2'],[.34,'gard']]},
  alazx:{m:0,r:'#ff8a2a',sn:1.6,kal:e=>e.buff.dmg,h:.34,d:1, R:[[.2,'capraz'],[.34,'capraz'],[.5,'ac'],[.8,'ac']], L:[[.2,'capraz'],[.34,'capraz'],[.5,'ac'],[.8,'ac']],e:'alevler'},
  ayazq:{m:1,r:'#bfeaff',sn:.8,h:.25,d:.58,e:'buz', L:[[.14,'asagi'],[.28,'firlat'],[.4,'firlat']]},
  ayaze:{m:1,r:'#8fd8ff',sn:1.1,h:.3,d:.72, R:[[.17,'yer'],[.34,'yukari'],[.52,'yukari']]},
  ayazx:{m:11,r:'#e6f6ff',sn:2.2,h:.34,d:.9, R:[[.2,'yukari'],[.36,'yer'],[.6,'yer']], L:[[.2,'yukari'],[.36,'yer'],[.6,'yer']],e:'buz'},
  boraq:{m:2,r:'#dffaf6',sn:.6,h:.1,d:.48, L:[[.09,'capraz'],[.24,'ac'],[.36,'geri']], R:[[.12,'geri'],[.36,'geri']]},
  borae:{m:9,r:'#c9fff5',sn:.9,h:.2,d:.62, R:[[.12,'yukari'],[.22,'yer'],[.44,'asagi']], L:[[.12,'yukari'],[.22,'yer'],[.44,'asagi']]},
  borax:{m:10,r:'#a6f5e8',sn:1.3,h:.36,d:.9, R:[[.22,'geri'],[.38,'it'],[.64,'it']], L:[[.22,'geri'],[.38,'it'],[.64,'it']]},
  geceq:{m:3,r:'#2a2136',sn:.9,h:.26,d:.6,e:'sis', L:[[.15,'capraz'],[.29,'ac'],[.42,'ac']]},
  gecee:{m:12,r:'#7b45d8',sn:.6,kal:e=>e.buff.ghost,h:.16,d:.34, R:[[.16,'sik']], L:[[.16,'sik']]},
  gecex:{m:4,r:'#a970ff',sn:1.5,kal:()=>G.eyeT,h:.36,d:.95, R:[[.24,'alin'],[.6,'alin']], L:[[.24,'yok']]},
  defneq:{m:5,r:'#7dff9e',sn:1.2,h:.34,d:.8,e:'ot', L:[[.2,'agiz'],[.56,'agiz']]},
  defnee:{m:6,r:'#9dffc0',sn:1.2,h:.24,d:.72, R:[[.2,'dirsek'],[.5,'dirsek']], L:[[.2,'capraz'],[.5,'capraz']]},
  defnex:{m:7,r:'#6dff9a',sn:1.6,h:.34,d:.9, R:[[.2,'yukari'],[.36,'yer'],[.62,'yer']],e:'ot',L:[[.2,'gard'],[.6,'gard']]},
  cakmakq:{m:8,r:'#ff5a3a',sn:.7,h:.3,d:.66,e:'mayin', L:[[.15,'tut'],[.32,'yer'],[.44,'yer']]},
  cakmake:{m:8,r:'#ffc52e',sn:.9,h:.3,d:.78,e:'anahtar', R:[[.14,'omuz'],[.28,'bas'],[.38,'gard'],[.5,'bas'],[.6,'bas']], L:[[.18,'tut'],[.56,'tut']]},
  cakmakx:{m:13,r:'#ffb02e',sn:2.2,h:.4,d:1,e:'telsiz', L:[[.2,'agiz'],[.7,'agiz']], R:[[.3,'yok'],[.44,'yumruk'],[.7,'yumruk']]},
};
EL_D.ileri2=[.14,-.08,-.52, -.05,.5,-.85, -.6,-.4,.2];
const esyalar={}, esMat=()=>esyalar.m||(esyalar.m=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15}));
// eldeki eşya; el uzayında: parmaklar +z, avuç içi +y, tutulan şeyin ekseni x
function esya(k,c){ const g=new T.Group(),m=new Merge(); if(k==='kor'||k==='alevler'){ const o=powerOrb(c,.055); o.position.set(0,.02,.05); g.add(o); g.userData.don=o; return g; }
  if(k==='buz'){ for(const[a,b,r,h]of[[0,0,.026,.2],[.7,.3,.015,.12],[-.6,-.4,.014,.11],[.2,-.8,.012,.09]]){ const q=new T.CylinderGeometry(r*.25,r,h,6); q.translate(0,h/2+.02,0); m.add(q,'#c8f0ff',M4(0,0,.02,a,0,b-.0)); } const o=new T.Mesh(m.geo(),new T.MeshStandardMaterial({color:'#bfeaff',emissive:'#2a7fae',emissiveIntensity:.5,roughness:.08,transparent:true,opacity:.86,flatShading:true})); g.add(o); return g; }
  if(k==='sis')m.add(new T.CylinderGeometry(.03,.03,.13,18),'#3a3344',M4(0,0,.01,0,0,Math.PI/2)).add(new T.CylinderGeometry(.031,.031,.02,18),'#a970ff',M4(.03,0,.01,0,0,Math.PI/2)).add(new T.CylinderGeometry(.016,.02,.03,12),'#8d9198',M4(.08,0,.01,0,0,-Math.PI/2));
  if(k==='ot'){ for(let i=0;i<13;i++){ const a=i*2.4,l=.11+.05*(i%3)/2,q=ball(0,l,0,.017,.036,.004,8); m.add(q,['#3f8a3c','#5da84a','#2f6f33','#86c45a'][i%4],M4(-.03,0,.01,Math.sin(a)*.5,a,.9+Math.cos(a)*.5)); const sp=new T.CylinderGeometry(.0022,.003,l,5); sp.translate(0,l/2,0); m.add(sp,'#6f8a45',M4(-.03,0,.01,Math.sin(a)*.5,a,.9+Math.cos(a)*.5)); } m.add(new T.CylinderGeometry(.013,.013,.05,10),'#d8c8a0',M4(.0,0,.01,0,0,Math.PI/2)); }
  if(k==='mayin')m.add(new T.CylinderGeometry(.075,.085,.035,24),'#3b4034',M4(0,.045,.05)).add(new T.CylinderGeometry(.05,.05,.012,24),'#23261f',M4(0,.068,.05)).add(ball(0,.077,.05,.014,.009,.014,10),'#ff3a22');
  if(k==='anahtar')m.add(new T.BoxGeometry(.2,.014,.024),'#b4b9be',M4(-.03,0,.012)).add(new T.TorusGeometry(.024,.009,8,16,4.6),'#c6cbd0',M4(-.15,0,.012,Math.PI/2,0,.8));
  if(k==='telsiz')m.add(new T.BoxGeometry(.15,.036,.06),'#24272b',M4(-.03,0,.015)).add(new T.CylinderGeometry(.005,.007,.12,8),'#111',M4(-.16,0,.0,0,0,Math.PI/2)).add(new T.BoxGeometry(.045,.004,.035),'#ffc52e',M4(-.055,.019,.016)).add(ball(-.096,.018,.028,.006,.005,.006,8),'#ff3a22');
  g.add(new T.Mesh(m.geo(),esMat())); return g; }

/* ---- ekran deseni: tek dörtgen, her özelliğe ayrı çizim ---- */
const ekran=()=>{ const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uT:{value:0},uM:{value:0},uA:{value:0},uO:{value:1.6},uC:{value:new T.Color()}},vertexShader:'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',fragmentShader:`
precision highp float; varying vec2 u; uniform float uT,uA,uO; uniform int uM; uniform vec3 uC;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15; }
float ci(float x,float w){ return 1.-smoothstep(0.,w,abs(x)); }
vec2 vo(vec2 p){ vec2 i=floor(p); float a=9.,b=9.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 c=i+vec2(x,y),d=c+vec2(h(c),h(c+9.))-p; float l=dot(d,d); if(l<a){b=a;a=l;}else if(l<b)b=l; } return sqrt(vec2(a,b)); }
void main(){ vec2 p=(u-.5)*vec2(uO,1.); float r=length(p),k=length((u-.5)*vec2(1.25,1.15)),a=0.,an=atan(p.y,p.x); vec3 c=uC;
 if(uM==0){ float f=fb(vec2(p.x*5.,p.y*3.-uT*2.6)),e=max(1.-u.y*2.6,(abs(u.x-.5)*2.-.62)*1.7-u.y*.35); a=smoothstep(.12,.95,e+f*.75-.32); c=mix(vec3(.95,.16,.02),vec3(1.,.86,.36),a*a); }
 else if(uM==1){ vec2 v=vo(p*7.+n(p*4.)); float e=smoothstep(.40,.78,k+.22*(fb(p*6.)-.5)); a=e*(.28+.72*(1.-smoothstep(0.,.13,v.y-v.x))+.25*h(floor(p*90.))); c=mix(uC,vec3(1.),.35); }
 else if(uM==2){ float f=n(vec2(an*16.,r*2.5-uT*11.)); a=smoothstep(.62,.95,f)*smoothstep(.22,.75,k)*.95; c=mix(uC,vec3(1.),smoothstep(.8,1.,f)*.6); }
 else if(uM==3){ float f=fb(p*3.2+vec2(uT*.4,-uT*.25)); a=smoothstep(.3,.85,k+.6*(f-.5)); c=mix(uC,vec3(.42,.38,.5),f*.5); }
 else if(uM==4){ float q=length(p*vec2(.66,1.)),l=.5+.5*sin(an*60.+n(vec2(an*9.,2.))*9.); a=ci(q-.37,.012)*.9+ci(q-.5,.008)*.6+smoothstep(.36,.62,q)*(.18+.35*l*smoothstep(.75,.4,q)); a+=ci(fract((u.y-uT*.35)*1.)-.5,.012)*.25; }
 else if(uM==5){ for(int i=0;i<3;i++){ float z=6.+float(i)*4.; vec2 q=vec2(p.x*z+float(i)*3.7,p.y*z-uT*(2.+float(i))); vec2 g=floor(q),f=fract(q)-.5; if(h(g+float(i))>.72){ f+=vec2(sin(uT*2.+h(g)*6.)*.15,0.); float o=max(min(ci(f.x,.07)*step(abs(f.y),.24),1.),ci(f.y,.07)*step(abs(f.x),.24)); a+=o*.8*smoothstep(.15,.5,k); } } a+=smoothstep(.42,.95,k)*.4; }
 else if(uM==6){ vec2 q=p*9.,s=vec2(1.,1.732),b1=mod(q,s)-s*.5,b2=mod(q-s*.5,s)-s*.5,g=dot(b1,b1)<dot(b2,b2)?b1:b2; vec2 w=abs(g); float d=.5-max(dot(w,normalize(s)),w.x),y=n(floor(q-g)*.7+uT*1.5); a=smoothstep(.2,.62,k)*(ci(d,.05)*.9+.3*y); a+=ci(r-uT*1.3,.09)*.5; }
 else if(uM==7){ vec2 q=(u-vec2(.5,.02))*vec2(uO,2.3); float l=length(q); for(int i=0;i<3;i++)a+=ci(l-(uT-float(i)*.28)*1.5,.05)*step(float(i)*.28,uT)*.8; a+=(1.-smoothstep(0.,.55,u.y))*.35*(.6+.4*n(vec2(p.x*12.,p.y*4.-uT*3.))); }
 else if(uM==8){ vec2 g=abs(fract(p*11.)-.5); float e=smoothstep(.3,.68,k); a=e*(1.-smoothstep(0.,.05,min(g.x,g.y)))*.6*smoothstep(.1,.0,abs(p.y+.5-uT*1.6)-.22); vec2 q=abs(p); a+=step(abs(max(q.x/uO*2.,q.y*2.)-.86),.008)*step(.62,q.x/uO*2.)*step(.62,q.y*2.); a+=ci(p.y+.5-uT*1.6,.012)*.7; }
 else if(uM==9){ float x=floor(p.x*46.),f=n(vec2(x,p.y*2.2+uT*9.+h(vec2(x,1.))*9.)); a=smoothstep(.6,.95,f)*smoothstep(.12,.62,abs(p.x)*1.1)*.9; c=mix(uC,vec3(1.),.4); }
 else if(uM==10){ float f=sin(an*3.+log(r+.05)*7.+uT*9.)*.5+.5; a=pow(f,5.)*smoothstep(.2,.75,k)*(.55+.45*n(p*9.)); c=mix(uC,vec3(1.),f*.4); }
 else if(uM==11){ for(int i=0;i<3;i++){ float z=9.+float(i)*7.; vec2 q=p*z+vec2(uT*(7.+float(i)*2.),uT*3.5+float(i)*5.),g=floor(q),f=fract(q)-.5-(vec2(h(g),h(g+3.))-.5)*.5; a+=(1.-smoothstep(.03,.14,length(f*vec2(.6,1.))))*step(.5,h(g+7.))*.6; } vec2 v=vo(p*8.); a+=smoothstep(.36,.82,k)*(.45+.5*(1.-smoothstep(0.,.1,v.y-v.x))); c=mix(uC,vec3(1.),.4); }
 else if(uM==12){ float f=fb(vec2(an*1.6+uT*.25,r*3.-uT*.7)),nb=.94+.06*sin(uT*7.); a=smoothstep(.27*nb,.72,k+.34*(f-.5)); c=mix(vec3(.02,.0,.05),uC,smoothstep(.45,.85,f)*.5*(1.-smoothstep(.55,.85,k))); a*=.8; }
 else { float q=r; a=ci(q-.3,.006)+ci(q-.24,.004)*step(.5,fract(an*2.+uT*.4)); vec2 w=abs(p); a+=step(min(w.x,w.y),.0022)*step(.2,q)*step(q,.4); a*=.85; a+=smoothstep(.45,.85,k)*(.3+.3*step(.5,fract((p.x+p.y)*9.-uT*1.2)))*.8; }
 a=clamp(a,0.,1.)*uA; gl_FragColor=vec4(c,a); }`})); m.frustumCulled=false; m.renderOrder=99; m.visible=false; return m; };

const _gy=V3(),_gq=new T.Quaternion(),_gp=V3(),_gd=V3(),_ga=V3();
const elAra=(K,t,d)=>{ let a=[0,'yok'],b=null; for(const k of K){ if(k[0]>t){b=k;break} a=k; } if(!b)b=[d,'yok']; let u=clamp((t-a[0])/Math.max(.01,b[0]-a[0]),0,1); u=u*u*(3-2*u); const p=EL_D[a[1]],q=EL_D[b[1]]; return p.map((x,i)=>x+(q[i]-x)*u); };
// tutulan şeylerin kalınlığı (yarıçap, m): x bıçak kabzaları, R tabanca kabzası, L silah gövdesi, P el üstüne el, E eşya, Y boş yumruk
const KABZA={ x:{rx:.0125,ry:.0165}, balta:{rx:.012,ry:.015}, kunai:{rx:.012,ry:.012}, kelebek:{rx:.0085,ry:.023} }, TUT={ R:{rx:.015,ry:.021,tetik:1}, L:{rx:.026,ry:.024}, P:{rx:.036,ry:.034}, E:{rx:.017,ry:.017}, Y:{rx:.0055,ry:.0055} }, _kd=new T.Quaternion();
// hareketin o anında el ne kadar açık
const EL_A={ firlat:1, it:1, ac:1, yukari:.85, yer:.9, asagi:.5, yok:.5, dirsek:0, bas:.5, alin:.55 }, elAc=(K,t,d)=>{ let a=[0,'yok'],b=null; for(const k of K){ if(k[0]>t){b=k;break} a=k; } if(!b)b=[d,'yok']; const u=clamp((t-a[0])/Math.max(.01,b[0]-a[0]),0,1),x=EL_A[a[1]]||0,y=EL_A[b[1]]||0; return x+(y-x)*u; };
{ const eq0=G.equip, ct0=G.camTick, an0=G.ability;
Object.assign(G,{
  equip(s){ eq0.call(this,s); const e=this.me; this.ikl=null; if(!e||!Insan.m[e.c.id])return; this.ikl={R:elKur(e.c,'R')||ikKol(e.c,'R'),L:elKur(e.c,'L')||ikKol(e.c,'L')}; this.kel=e.guns[s]?.knife&&this.opt.knife==='kelebek'?{k:1,b:1}:null; if(this.kel)this.kelCevir(.95); for(const k in this.ikl){ const m=this.ikl[k]; m.visible=false; this.vmRoot.add(m); } if(e.guns[s]?.power)for(const h of this.pH)h.children[0].visible=false; if(!this.ekr){ this.ekr=ekran(); this.vm.add(this.ekr); } },
  ability(e,s,force){ an0.call(this,e,s,force); if(e.me&&e.c.id+s==='gecee'&&e.buff.ghost>this.time){ this.scope(false); this.bq=0; this.golP=true; e.relT=0; } },
  // gölgedeyken silah yok; ateşe basınca gölgeden çıkıp silahını çeker
  golge(e,K){ const on=e.buff.ghost>this.time,b=!!(K.fire||K.ads); if(on&&b&&!this.golP){ e.buff.ghost=0; this.held=true; } this.golP=b; if(this.golV&&!(e.buff.ghost>this.time)){ this.eqT=this.time+.35; e.fireT=Math.max(e.fireT||0,this.time+.32); Snd.click(1200,.12); } this.golV=e.buff.ghost>this.time; return this.golV; },
  camTick(dt){ ct0.call(this,dt); this.kolTick(dt); },
  kolTick(dt){ const e=this.me,E=this.ekr,I=this.ikl; if(!E)return; const now=this.time,C=this.cast,Gc=C&&GUC[e.c.id+C.s],gol=e.alive&&e.buff.ghost>now; if(C&&Gc)this.ekrG={g:Gc,t:C.t+Gc.h,done:0};
    // ekran deseni
    { const q=this.ekrG; let a=0; if(q&&e.alive&&now>=q.t){ const t=now-q.t,g=q.g,kal=g.kal?.(e)||0; a=Math.min(1,t/.08)*clamp((g.sn-t)/(g.sn*.55),0,1); if(kal>now)a=Math.max(a,(g.m===12?1:g.m===4?.45:.38)*Math.min(1,(kal-now)/.4)*Math.min(1,t/.2)); if(t>g.sn&&!(kal>now))this.ekrG=null; const u=E.material.uniforms; u.uT.value=t; u.uM.value=g.m; u.uA.value=a; u.uC.value.set(g.r).convertLinearToSRGB(); u.uO.value=this.cam.aspect; } else if(q&&!e.alive)this.ekrG=null; E.visible=a>.004; const bl=$('golge'),on=gol&&!!q; if(bl&&this.golC!==on){ this.golC=on; bl.classList.toggle('on',on); } }
    if(!I||!e.alive||!this.vmRoot.visible)return; const g=e.guns[e.slot],R=this.vmGun,knife=!!g?.knife; for(const h of this.castH)h.visible=false;
    const on=(C&&Gc)||gol; this.kolU=clamp((this.kolU||0)+(on?dt/.09:-dt/.16),0,1); if(dt===0&&on)this.kolU=1; let U=this.kolU; U=U*U*(3-2*U); if(on)this.kolG=Gc||null; const F=this.kolG,ct=C?now-C.t:(F?F.d:0); if(C&&Gc&&!C.kol){ C.kol=1; for(const s of'RL'){ I[s].userData.es.clear(); } const es=Gc.e; if(es){ const L=Gc.L&&(!Gc.R||['telsiz','mayin'].includes(es)),k=L?'L':'R'; I[k].userData.es.add(esya(es,e.c)); if(es==='alevler'||C.s==='x'&&es==='buz')I[k==='L'?'R':'L'].userData.es.add(esya(es,e.c)); if(es==='anahtar'){ const x=esya('telsiz',e.c); I.L.userData.es.add(x); } } }
    if(C&&C.done&&['kor','buz','sis','mayin'].includes(Gc?.e))for(const s of'RL')I[s].userData.es.clear(); if(!C)for(const s of'RL')I[s].userData.es.clear();
    for(const s of'RL')for(const o of I[s].userData.es.children)if(o.userData.don)o.userData.don.userData.spin.rotation.y+=dt*8;
    const as=Math.min(1,.25+this.cam.aspect*.6),nf=Math.sin(now*1.7)*.004,ti=gol?Math.sin(now*46)*.0012:0;
    for(const s of'RL'){ const D=s==='L'?-1:1,K=F&&F[s]; let p=null; if(gol&&!C){ p=[...EL_D.sik]; const w=Math.sin(e.ph)*.014*Math.min(1,Math.hypot(e.vel.x,e.vel.z)/4)*D; p[1]+=nf+w; p[2]+=w*.8; p[0]+=ti; } else if(K&&C)p=elAra(K,ct,F.d); else p=[...EL_D.yok]; if(gol&&C&&F===GUC.gecee&&ct>.16)p=[...EL_D.sik];
      _gp.set(p[0]*D*as+this.swX*.6,p[1]+this.swY*.6,p[2]); tabanQ(_gd.set(p[3]*D,p[4],p[5]),_ga.set(p[6]*D,p[7],p[8]),_gq);
      // bıçakta ve güç elinde eller duruştan harekete akar
      let vis=U>.01,bp=null; const u5=I[s].userData; if(u5.el5&&g?.w&&!g.power){ vis=true; bp=this.elSilah(R,g.w,s,u5,e); } if(knife){ vis=true; bp=s==='R'?this.elBicak(R):this.elSol(); } else if(g?.power){ vis=true; const h=this.pH[D<0?0:1],q=EL_D.gard; bp={p:h.position.clone().add(V3(0,-.035,.02)).add(R.position),q:tabanQ(V3(q[3]*D,q[4],q[5]),V3(q[6]*D,q[7],q[8]),new T.Quaternion()).slerp(tabanQ(V3(0,.25,-1),V3(-D*.5,-1,0),new T.Quaternion()),Math.sin(Math.min(1,h.userData.k)*Math.PI))}; h.userData.orb.visible=U<.5; }
      if(bp){ if(knife&&s==='L'&&!K&&!gol){ _gp.copy(bp.p); _gq.copy(bp.q); } else { _gp.lerpVectors(bp.p,_gp,U); _gq.slerpQuaternions(bp.q,_gq.clone(),U); } if(bp.yer&&u5.el5)_gy.copy(bp.yer).lerp(u5.g0,knife&&s==='L'&&!K&&!gol?0:U); } else _gp.y-=(1-U)*.35;
      I[s].visible=vis; if(vis){ u5.coz(_gp,_gq,bp?.yer&&u5.el5?_gy:undefined); if(u5.el5)u5.parmak(this.elParmak(s,u5,{knife,U,F,K,C,ct,gol,g,bp}),dt); } }
    if(knife){ this.vmM.visible=U<.45; if(U>.45)this.trail.visible=false; } else if(!g?.power){ R.position.y-=U*.5; R.rotation.x-=U*.7; } R.visible=knife||g?.power||U<.98; if(gol&&this.mz)this.mz.visible=false; },
  elBicak(R){ R.updateMatrix(); const S=KSTIL[this.opt.knife]||KSTIL.kama,ik=this.ikl.R.userData; return{p:V3(0,0,KTUT).applyMatrix4(R.matrix),q:R.quaternion.clone().multiply(KD_Q['R'+(S.t||0)].clone().invert()),yer:ik.el5?ik.kavra(this.kabza()).c:null}; },
  kabza(){ return KABZA[by(KNIVES,this.opt.knife).s]||KABZA.x; },
  // silahta: sağ el kabzada (işaret parmağı tetikte), sol el gövde altında; doldururken sol el şarjöre iner
  elSilah(R,w,s,u5,e){ R.updateMatrix(); const P=w.m.p,rl=e.relT?Math.sin(clamp(1-(e.relT-this.time)/e.relD,0,1)*Math.PI):0; if(s==='R'){ return{p:V3(0,-.068,.042).applyMatrix4(R.matrix),q:R.quaternion.clone().multiply(yonQ([0,1,-.28],[0,-.28,-1])).multiply(_kd.copy(KD_Q.R0).invert()),yer:u5.kavra(TUT.R).c,h:TUT.R}; }
    if(P)return{p:V3(-.012-rl*.03,-.088-rl*.16,.035+rl*.03).applyMatrix4(R.matrix),q:R.quaternion.clone().multiply(tabanQ(V3(.5,.35,-1),V3(1,0,.45),new T.Quaternion())),yer:u5.g0,h:TUT.P,rl};
    const z=-(w.m.L+w.m.hg*.5); return{p:V3(rl*-.02,-.004-rl*.13,z+rl*.12).applyMatrix4(R.matrix),q:R.quaternion.clone().multiply(yonQ([0,.0,-1],[1,.15,0])).multiply(_kd.copy(KD_Q.L0).invert()),yer:u5.kavra(TUT.L).c,h:TUT.L,rl}; },
  // parmakların o anki hali
  elParmak(s,u5,o){ const YU=u5.kavra(TUT.Y).p; let A=null; if(o.knife&&s==='R'){ const S=KSTIL[this.opt.knife]||KSTIL.kama,a=kAyr((this.kp||[]).slice(7).concat(0)),k=this.kA,M=k&&KMOVE[k.k],ger=M&&this.time-k.t<M.h*.6?.2:0,kl=this.kel?.hr||0; A=u5.kavra(this.kabza()).p; const T1=S.halka?[.9,.12,.9,1,1]:[.55,.5,1,1,1]; A=karis(A,PF.acik,kl>.01?[.12,.22,.8,.95,1].map(x=>x*Math.min(1,kl*1.7)):a>.01?T1.map(x=>x*a):[0,0,ger*.5,ger,ger*1.3]); }
    else if(o.knife)A=karis(YU,PF.gevsek,.45+.1*Math.sin(this.time*1.5)); else if(o.g?.power){ const h=this.pH[s==='L'?0:1]; A=karis(PF.gevsek,PF.acik,.35+.65*Math.sin(Math.min(1,h.userData.k)*Math.PI)); } else if(o.bp?.h){ A=karis(u5.kavra(o.bp.h).p,PF.acik,Math.min(.6,(o.bp.rl||0)*.9)); if(s==='R'&&this.kb>.3)A=karis(A,YU,[0,.35,0,0,0]); }
    if(o.U>.02||!A){ let B=YU; if(o.gol&&!(o.C&&o.F!==GUC.gecee))B=YU; else if(o.K&&o.C){ const es=u5.es.children.length>0,ac=elAc(o.K,o.ct,o.F.d); B=karis(es?u5.kavra(TUT.E).p:YU,PF.acik,es&&!['ac','it','firlat'].includes(o.K.at(-1)[0])?0:ac); } else B=PF.gevsek; A=A?karis(A,B,o.U):B; } return A; },
  // boştaki sol el: gardda bekler, vuruşta karşı yöne açılır
  elSol(){ const p=this.kp||[.17,-.16,-.43],S=(KSTIL[this.opt.knife]||KSTIL.kama).D,dx=clamp(p[0]-S[1],-.5,.3),dz=clamp(p[2]-S[3],-.4,.3),dy=p[1]-S[2],as=Math.min(1,.25+this.cam.aspect*.6),eq=clamp((this.eqT-this.time)/.35,0,1); return{p:V3((-.2+dx*.16-Math.max(0,-dz)*.2)*as+this.swX*.6,-.185+Math.sin(this.time*1.6+1)*.003-eq*.25+dy*.06+this.swY*.6-Math.abs(Math.cos(this.me.ph))*.008,-.42-dz*.35),q:tabanQ(V3(.4+dx*.3,.75,-.6),V3(.75,-.1,.6),new T.Quaternion())}; },
}); }
