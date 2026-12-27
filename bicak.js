// Bıçak: kombo, saplama, savuşturma, atılma, döner kesik ve gösteri hareketleri; bir de teke tek "Bıçak düellosu" modu.
// Hasar ve süreler: d hareketin süresi, h vuruşun indiği an (sn), g düello hasarı, m öteki modlardaki hasar, r menzil
const KMOVE={
  kes0:{d:.36,h:.11,g:26,m:65,r:2.6}, kes1:{d:.36,h:.11,g:26,m:65,r:2.6}, kes2:{d:.52,h:.18,g:40,m:90,r:2.7},
  sapla:{d:.78,h:.3,g:55,m:120,r:3.1}, doner:{d:.62,h:.2,g:45,m:80,r:3.1},
};
const KNAMES={ q:'Atıl', e:'Savuştur', x:'Döner kesik' }, KCD={ q:2.5, e:2.2 }, DUEL_WIN=5;
// ekrandaki elin yolu: [an, x,y,z, dönüş x,y,z]; ilk ve son satır duruş
const KREST=[.21,-.19,-.47,0,0,0], KPATH={
  kes0:[[.26,.32,-.07,-.4,.3,-.55,-.6],[.52,-.13,-.17,-.6,-.12,1.05,.9]],
  kes1:[[.2,-.14,-.08,-.5,.15,1.05,.9],[.5,.36,-.15,-.58,-.1,-.7,-.5]],
  kes2:[[.3,.15,.12,-.42,1.25,0,.1],[.52,.03,-.25,-.68,-.75,.2,.2]],
  sapla:[[.34,.27,-.2,-.22,-.2,.1,0],[.48,.03,-.1,-.86,-.36,-.28,0],[.62,.04,-.11,-.82,-.34,-.26,0]],
  doner:[[.18,.36,-.1,-.4,0,-.95,-1.2],[.48,-.24,-.13,-.6,0,1.5,-1.2],[.7,.3,-.12,-.55,0,-.4,-1]],
  blok:[[.16,.03,-.09,-.42,.1,.95,1.35],[.8,.03,-.1,-.42,.1,.95,1.35]],
  goster:[[.2,.12,-.1,-.44,.1,0,0],[.8,.12,-.1,-.44,.1,0,0]],
};
Object.assign(G,{
  /* ---- oyuncunun hareketleri ---- */
  knifeStart(k){ const e=this.me,M=KMOVE[k]; if(!M)return; this.kA={k,t:this.time,d:M.d}; e.fireT=this.time+M.d*.94; e.shots=(e.shots||0)+1; Snd.whoosh(); if(e.buff.ghost>this.time)e.buff.ghost=0; if(k==='sapla'){ e.dash=this.time+.13; e.dashV=dirOf(e.yaw).multiplyScalar(this.duel?10:8); } this.late.push({t:this.time+M.h,f:()=>{ if(this.me===e&&e.alive&&!(e.stunK>this.time)&&e.guns[e.slot]?.knife)this.knifeLand(e,k); }}); },
  knifeCut(){ const now=this.time; this.combo=now-(this.comboT||-9)<1&&this.combo!==undefined?(this.combo+1)%3:0; this.comboT=now; this.knifeStart('kes'+this.combo); },
  knifeLand(e,k){ const M=KMOVE[k],o=this.eye(e),d=dirOf(e.yaw,e.pitch),dm=e.buff.dmg>this.time?2:1; let hit=0; for(const q of this.ents)if(q.alive&&this.hostile(q,e)){ const c=this.eye(q).add(V3(0,-.4,0)),to=c.sub(o),l=to.length(); if(l>M.r||!this.los(o,this.eye(q))||(k!=='doner'&&to.normalize().dot(d)<(l<1.2?.35:.62)))continue; const back=dirOf(q.yaw).dot(dirOf(e.yaw))>.45; hit++; this.puff(o.clone().addScaledVector(to.normalize(),l*.8),q.c.trim,9); this.hurt(q,(this.duel?M.g*(back?1.5:1):back?Math.max(160,M.m*1.6):M.m)*dm,e,{w:by(KNIVES,this.opt.knife).n,knife:true}); if(this.duel&&k!=='doner')e.abl.x=Math.min(9,e.abl.x+1); if(k!=='doner')break; }
    if(hit){ this.shake=Math.min(1,(this.shake||0)+.2); Snd.play(null,.4,(c,o,t)=>{Snd.n(c,o,t,.09,'bandpass',2600,900,1,1.5)}); } else { const r=this.rayW(o,d,2); if(r.t<2&&k!=='doner'){ this.puff(o.addScaledVector(d,r.t),'#ffe2a0',6,3); this.clang(null,.25); } } },
  knifeTrick(){ const e=this.me; if(this.kA||e.fireT>this.time)return; this.kA={k:'goster',t:this.time,d:1.25,n:(this.trk=((this.trk||0)+1)%3)}; Snd.click(2600,.12); setTimeout(()=>Snd.click(3000,.1),420); setTimeout(()=>Snd.click(2400,.12),950); },
  clang(p,v=.55){ Snd.play(p,v,(c,o,t)=>{ Snd.o(c,o,t,.35,'triangle',2750,2600,.5); Snd.o(c,o,t,.28,'sine',4120,4000,.35); Snd.n(c,o,t,.05,'highpass',5000,3000,.8); }); },
  // düelloda yetenek tuşlarının yerine geçen hareketler
  duelMove(s){ const e=this.me,now=this.time; if(!e?.alive||this.over||now<this.freeze||e.stunK>now)return; if(s==='x'?e.abl.x<4:now<e.abl[s]){ Snd.click(300); return; }
    if(s==='q'){ const v=e.vel.clone().setY(0); e.dash=now+.17; e.dashV=(v.length()>1?v.normalize():dirOf(e.yaw)).multiplyScalar(17); e.abl.q=now+KCD.q; this.puff(e.pos.clone().add(V3(0,.3,0)),'#e8d2b4',10,2.5); Snd.whoosh(); }
    if(s==='e'){ if(this.kA&&this.kA.k!=='goster'&&now-this.kA.t<this.kA.d*.6)return; e.blk=now+.7; e.abl.e=now+KCD.e; this.kA={k:'blok',t:now,d:.75}; e.fireT=now+.45; Snd.click(1900,.2); }
    if(s==='x'){ e.abl.x=0; this.kA=null; this.knifeStart('doner'); } UI.dirty=true; },
  // savunma tutarsa saldıran sersemler
  parry(e,b){ if(!(e.blk>this.time)||dirOf(e.yaw).dot(b.pos.clone().sub(e.pos).setY(0).normalize())<.25)return false; NET.send(['P',e.id,b.id]); this.parried(e,b); return true; },
  parried(e,b){ this.puff(this.eye(e).add(V3(0,-.25,0)).addScaledVector(dirOf(e.yaw),.6),'#ffe28a',18,5); this.clang(e.me||b.me?null:e.pos); if(this.own(b)){ b.stunK=this.time+1.15; b.fireT=Math.max(b.fireT||0,b.stunK); } if(e.me){ e.abl.e=Math.min(e.abl.e,this.time+.9); e.fireT=this.time; UI.award(40,'Savuşturdun'); this.shake=.4; } if(b.me){ this.kA=null; this.shake=.7; UI.toast('Savuşturuldu, sersemledin'); } },
  /* ---- ekrandaki el ---- */
  knifePose(R,z,v,eq){ const A=this.kA,e=this.me; let p=KREST; const m=this.vmM; m.rotation.set(.5,.35,.2); m.position.set(0,0,0); this.trail.visible=false; if(A){ const q=(this.time-A.t)/A.d; if(q>=1)this.kA=null; else { const L=[[0,...KREST],...KPATH[A.k],[1,...KREST]]; let i=0; while(q>L[i+1][0])i++; const a=L[i],b=L[i+1],u=(q-a[0])/(b[0]-a[0]),w=u*u*(3-2*u); p=a.slice(1).map((x,j)=>x+(b[j+1]-x)*w);
        if(A.k==='goster'){ const s=clamp((q-.14)/.7,0,1),S=s*s*(3-2*s); if(A.n===0)m.rotation.x+=S*Math.PI*6; if(A.n===1){ m.position.y=Math.sin(s*Math.PI)*.19; m.rotation.x-=S*Math.PI*4; } if(A.n===2){ m.rotation.y+=S*Math.PI*4; m.rotation.z+=Math.sin(s*Math.PI)*1.2; } }
        else if(KMOVE[A.k]&&A.k!=='sapla'){ const t=this.trail,o=Math.sin(clamp((q-.24)/.4,0,1)*Math.PI); t.visible=o>.02; t.material.opacity=o*.9; const dn=A.k==='kes2'; t.rotation.set(-1.32,dn?1.4:A.k==='kes1'?-.22:.22,(clamp((q-.24)/.4,0,1)-.5)*(A.k==='kes0'?1.1:-1.1)); t.position.set(dn?.05:0,dn?-.05:-.13,-.22); } } }
    if(e.stunK>this.time)p=[.26+Math.sin(this.time*30)*.012,-.27,-.36,.4,-.5,-.7]; R.position.set(p[0]+this.swX,p[1]+this.swY-eq*.25-Math.abs(Math.sin(e.ph))*.012*v+Math.sin(this.time*1.6)*.002,p[2]); R.rotation.set(p[3]-eq*.8,p[4]+this.swX*1.2,p[5]+this.swX*2); if(this.sw>0&&!A)R.position.y-=Math.sin(this.sw*Math.PI)*.14; },
  mkTrail(){ const g=new T.RingGeometry(.34,.5,40,3,Math.PI/2-1.15,2.3),P=g.attributes.position,C=[]; for(let i=0;i<P.count;i++){ const r=Math.hypot(P.getX(i),P.getY(i)),a=Math.atan2(P.getY(i),P.getX(i))-Math.PI/2,k=Math.pow(Math.max(0,Math.cos(a/1.15*Math.PI/2)),1.6)*Math.pow((r-.34)/.16,1.8); C.push(k,k,k); } g.setAttribute('color',new T.Float32BufferAttribute(C,3)); return this.trail=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(by(KNIVES,this.opt.knife).a).lerp(new T.Color('#ffffff'),.45),transparent:true,opacity:0,blending:T.AdditiveBlending,side:T.DoubleSide,depthTest:false})); },
  // öteki oyuncularda ve botlarda bıçak duruşu
  knifeBody(e,u){ const q=(this.time-(e.cutT??-9))/.42,A=u.arms.rotation; if(q<1){ A.y=(e.cutK%2?1:-1)*(1.5*q-.75)*1.5; A.x+=Math.sin(q*Math.PI)*.4; } else A.y*=.8; if(e.blk>this.time){ A.x+=.5; A.z=.45; } else A.z*=.8; if(e.stunK>this.time){ A.x-=.5; u.head.rotation.x-=.35; } },

  // iki dövüşçü birbirinin içine giremez
  ayir(e){ for(const q of this.ents)if(q!==e&&q.alive&&this.hostile(q,e)&&Math.abs(q.pos.y-e.pos.y)<1.5){ let x=e.pos.x-q.pos.x,z=e.pos.z-q.pos.z,d=Math.hypot(x,z); if(d>=1.05)continue; if(d<.01){ x=e.team?1:-1; z=0; d=1; } const X=q.pos.x+x/d*1.05,Z=q.pos.z+z/d*1.05; if(!this.blocked(X,e.pos.y+.05,Z,.32,1)){ e.pos.x=X; e.pos.z=Z; } } },
  /* ---- teke tek düello ---- */
  kRound(n){ this.round=n; this.rEnd=0; this.proj.forEach(p=>this.W.scene.remove(p.m)); this.proj=[]; this.late=[]; this.kA=null; this.combo=undefined; this.freeze=this.time+2.2; if(NET.host)this.left=60; for(const e of this.ents)if(!e.off&&this.own(e)){ e.abl.q=e.abl.e=0; e.blk=e.stunK=e.dash=0; this.spawn(e); } UI.big(n+'. tur','İlk '+DUEL_WIN+' turu alan kazanır',1.9); Snd.tone([330,440]); },
  duelSpawn(e){ const t=this.ents.filter(o=>o.team===e.team&&!o.off),i=t.indexOf(e),s=e.team===0?-1:1; e.pos.set(s*7.4,0,(i-(t.length-1)/2)*2.4); },
  duelTick(dt){ if(!NET.host||this.rEnd){ if(NET.host&&this.time>this.rEnd){ const w=this.score.findIndex(s=>s>=DUEL_WIN); w>=0?this.finish(w):this.kRound(this.round+1); } return; } if(this.time<this.freeze)return; this.left-=dt; if(this.left<=0){ const H=[0,1].map(t=>this.ents.filter(e=>e.alive&&e.team===t).reduce((a,e)=>a+e.hp,0)); if(Math.abs(H[0]-H[1])<1)this.kRound(this.round+1); else this.roundWin(H[0]>H[1]?0:1,'Süre doldu, canı çok olan aldı'); } },
  botKnife(e,dt){ const now=this.time,D=this.opt.diff,stun=e.stunK>now,fr=now<this.freeze||this.over||this.rEnd; let b=null,d=1e9; for(const q of this.ents)if(q.alive&&this.hostile(q,e)){ const l=q.pos.distanceTo(e.pos); if(l<d){d=l;b=q} } const want=V3(); let sp=[4.3,4.9,5.4][D]*(stun?.3:1); if(e.buff.slow>now)sp*=.5;
    if(b){ const y=Math.atan2(-(b.pos.x-e.pos.x),-(b.pos.z-e.pos.z)); if(!stun)this.turn(e,y,0,dt*[6,9,14][D]); e.strafe=e.strafe||1; if(rnd()<dt*.8)e.strafe*=-1; const f=dirOf(e.yaw),r=V3(-f.z,0,f.x),cut=now-(e.cutT??-9)<.4,cool=now<e.fireT; want.addScaledVector(r,e.strafe*(d<4.5?.7:.25)).addScaledVector(f,cut?(d>1.4?.8:0):d>2.7?1:cool?(d<3?-.7:0):.5); if(want.length()>1)want.normalize();
      if(!fr&&!stun){ const A=b.me?this.kA&&KMOVE[this.kA.k]?this.kA:null:now-(b.cutT??-9)<.2?b.cutT:null; if(A&&A!==e.sawA&&d<3.6){ e.sawA=A; if(now>e.abl.e&&!cut&&rnd()<[.1,.28,.48][D]){ e.blk=now+.55; e.abl.e=now+2.4; e.fireT=Math.max(e.fireT,now+.4); } }
        if(d>3.6&&d<8&&now>e.abl.q&&rnd()<dt*[.3,.7,1.2][D]){ e.dash=now+.16; e.dashV=f.clone().multiplyScalar(15); e.abl.q=now+4; }
        const off=Math.abs(((y-e.yaw+Math.PI*3)%(Math.PI*2))-Math.PI); if(d<2.4&&now>e.fireT&&off<.4&&!(e.blk>now)){ const st=rnd()<.25,w=[.4,.3,.22][D]+(st?.12:0); e.cutT=now; e.cutK=(e.cutK||0)+1; e.shots=(e.shots||0)+1; e.fireT=now+w+[1.35,.85,.5][D]*rnd(.7,1.3); Snd.whoosh(e.pos); this.late.push({t:now+w,f:()=>{ if(!e.alive||e.stunK>this.time||!b.alive||this.over)return; const to=b.pos.clone().sub(e.pos),l=to.length(); if(l<2.6&&to.normalize().dot(dirOf(e.yaw))>.55)this.hurt(b,(st?46:25)*[.65,.85,1][D],e,{w:'Bıçak',knife:true}); }}); } } }
    if(fr)want.set(0,0,0); const v=e.vel,k=Math.min(1,dt*(e.ground?11:3)); v.x+=(want.x*sp-v.x)*k; v.z+=(want.z*sp-v.z)*k; if(e.dash>now){ v.x=e.dashV.x; v.z=e.dashV.z; } this.move(e,dt); this.ayir(e); this.draw(e,dt); },
});
