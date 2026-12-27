// Otomatik eşleşme. "Savaşa gir" 10 saniye oyuncu arar: biri varsa hemen birlikte başlar, yoksa maç boş yerler botlarla dolu başlar.
// Boş yeri olan maçlar da duyurulur; sonradan arayan biri o maça botun yerine girer.
const Ses={ kayit:fetch('ses/oyun-basliyor.m4a?v=13').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null), buf:null,
  // kayıtlı "Oyun başlıyor" sesi; dosya gelmezse cihazın kendi sesi okur
  async coz(){ if(this.buf||!Snd.ctx)return; const a=await Promise.race([this.kayit,wait(1500)]); if(a)this.buf=await new Promise((ok,no)=>Snd.ctx.decodeAudioData(a.slice(0),ok,no)); },
  async basliyor(){ if(P.set.vol<=0)return; try{ const c=Snd.ctx; await this.coz(); if(c.state!=='running'){ await Promise.race([c.resume(),wait(500)]); if(c.state!=='running')throw 0; } if(!this.buf)throw 0; const s=c.createBufferSource(),g=c.createGain(); s.buffer=this.buf; g.gain.value=1.5; s.connect(g); g.connect(Snd.out); s.start(); this.son='kayıt'; }catch(e){ this.de('Oyun başlıyor'); this.son='cihaz'; } },
  hazir(){ this.coz().catch(()=>{}); if(this.buf)return; this.kayit.then(a=>{ if(!a)this.yok=1; }); if(!this.yok)return; try{ const u=new SpeechSynthesisUtterance(' '); u.volume=0; speechSynthesis.speak(u); }catch(e){} }, // iPad sesi ancak dokunuşla açar
  de(s){ try{ if(!P.set.vol)return; if(speechSynthesis.speaking)speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(s),v=speechSynthesis.getVoices().find(v=>/^tr/i.test(v.lang)); u.lang='tr-TR'; if(v)u.voice=v; u.volume=Math.min(1,P.set.vol/60); speechSynthesis.speak(u); }catch(e){} } };
const Esles={ on:false, mac:false, SURE:10, q:null, L:new Map(), no:0,
  lim:m=>m==='bicak'?2:m==='ffa'?8:10,
  hat(){ if(this.q?.mod===P.mode&&!this.q.bitti)return; this.kes(); this.L.clear(); const L=this.L; this.q=WEB.kuyruk?.(P.mode,(id,m)=>{ if(m.x)return L.delete(id); if(L.size<60||L.has(id))L.set(id,{t:performance.now(),c:/^[A-Z]{4}$/.test(m.c)?m.c:null,k:+m.k||1}); })||null; },
  kes(){ this.q?.kapat(); this.q=null; },
  basla(){ if(this.on)return; if(NET.room&&!NET.oto){ tab='ark'; UI.menu(); return; } if(NET.room)NET.leave(); this.on=true; this.basladi=false; this.no++; this.kara=new Set(); this.t0=performance.now(); this.tp=this.tb=this.tj=0; this.mes=false; Ses.hazir(); $('arab').textContent='Rakip aranıyor'; $('aram').textContent=by(MODES,P.mode).n; $('aras').textContent=0; $('vaz').style.visibility=''; show('ara'); if(NET.api&&!NET.busy)this.hat(); clearInterval(this.iv); this.iv=setInterval(()=>this.adim(),200); },
  vazgec(){ if(!this.on||this.basladi)return; this.dur(); this.kes(); if(NET.room)NET.leave(); UI.menu(); },
  dur(){ this.on=false; this.no++; clearInterval(this.iv); },
  async kat(code,make){ this.mes=true; const no=this.no; NET.oto=true; await NET.join(code,make); if(no!==this.no){ if(NET.room&&NET.code===code&&!NET.on)NET.leave(); else if(!NET.room&&!this.on)NET.oto=false; return; } this.mes=false; NET.msg=''; if(!NET.room){ this.kara.add(code); NET.oto=false; } else this.tj=performance.now(); },
  adim(){ const n=performance.now(),t=(n-this.t0)/1000,S=this.SURE; $('aras').textContent=Math.min(S,Math.floor(t)); for(const[k,o]of this.L)if(n-o.t>2500)this.L.delete(k); if(this.basladi)return; const ev=NET.room&&NET.host&&!this.mes,ps=NET.room?NET.peers().length:0,lim=this.lim(P.mode);
    if(this.q&&n-this.tp>400){ this.tp=n; this.q.yolla(ev&&ps<lim?{c:NET.code,k:ps}:NET.room||this.mes?{x:1}:{a:1}); }
    if(t>S+7)return this.yalniz(); if(this.mes)return; const od=[...this.L].filter(([,o])=>o.c&&o.k<lim&&!this.kara.has(o.c)).sort((a,b)=>b[1].k-a[1].k||(a[0]<b[0]?-1:1));
    if(!NET.room){ if(od.length)return this.kat(od[0][1].c,false); const id=this.q?.id,ar=[...this.L].filter(([,o])=>!o.c); if(this.q?.acik()&&((ar.length&&t>1.2&&ar.every(([k])=>id<k))||t>S-2.2))return this.kat(Array.from({length:4},()=>pick([...'ABCDEFGHJKLMNPRSTUVYZ'])).join(''),true); if(t>=S)this.yalniz(); return; }
    if(!ev){ if(n-this.tj>8000)this.yalniz(); return; }
    // iki kişi aynı anda ayrı oda kurduysa biri ötekine geçer
    if(ps<2&&od[0]&&od[0][0]<this.q.id){ NET.leave(); return this.kat(od[0][1].c,false); }
    if(ps>1){ this.tb=this.tb||n; if(ps>=lim||n-this.tb>1500)NET.begin(true); } else if(t>=S)NET.begin(true); },
  yalniz(){ if(NET.room)NET.leave(); this.kes(); this.duyur(()=>play({map:P.map,mode:P.mode,diff:Rank.zor()})); },
  async duyur(f){ this.basladi=true; this.mac=true; this.dur(); show('ara'); $('arab').textContent='Oyun başlıyor'; $('aras').textContent=''; $('vaz').style.visibility='hidden'; Ses.basliyor(); await wait(1700); f(); },
  // maç sürerken: ev sahibi boş yeri duyurur
  nabiz(){ if(this.on||this.basladi&&G.state!=='match')return; const h=G.mode==='bomb'?Math.max(...G.score)<3:G.left>60&&Math.max(...G.score)<32; if(!(NET.oto&&NET.on&&NET.host&&G.state==='match'&&!G.over&&G.mode!=='bicak'&&h&&NET.peers().length<this.lim(G.mode))){ if(this.q)this.kes(); return; } if(P.mode!==G.mode)P.mode=G.mode; this.hat(); this.q?.yolla({c:NET.code,k:NET.peers().length}); } };
