// Rank sistemi: rank XP yalnızca "Savaşa gir" maçlarından gelir (arkadaş odaları sayılmaz). Her basamak 100 XP, her rankta 3 basamak; sonuncusu Anka.
const RANK_AD=[['Demir','#8b929b','#4b5159'],['Bronz','#d08a4e','#7a4420'],['Gümüş','#dfe5ea','#8b97a3'],['Altın','#ffd049','#b57708'],['Platin','#5fd9cf','#15786f'],['Elmas','#7db9ff','#2350c4'],['Yakut','#ff5a78','#96072c'],['Anka','#ffb02e','#d4152a']];
const RANK_XP=100, RANK_SON=(RANK_AD.length-1)*3, RANK_ODUL={3:['s','kilim'],6:['k','kunai'],9:['s','kaplan'],12:['k','pence'],15:['s','ejderpulu'],18:['k','hilal'],21:['k','tuy']};
const Rank={
  i(x=P.rxp||0){ return Math.min(RANK_SON,Math.floor(x/RANK_XP)); }, tier(i=this.i()){ return Math.floor(i/3); },
  ad(i=this.i()){ return RANK_AD[this.tier(i)][0]+(i<RANK_SON?' '+['I','II','III'][i%3]:''); },
  rozet(i=this.i(),b=''){ const r=RANK_AD[this.tier(i)]; return `<span class="rz ${b}" style="--a:${r[1]};--b:${r[2]}" role="img" aria-label="${this.ad(i)}"><i></i><b>${i<RANK_SON?['I','II','III'][i%3]:'A'}</b></span>`; },
  doluluk(x=P.rxp||0){ return this.i(x)>=RANK_SON?100:x%RANK_XP; },
  // rakip botların zorluğu rankla yükselir
  zor(){ const t=this.tier(); return t<2?0:t<4?1:2; },
  puan(win,kills,duel){ const p=Math.min(15,kills*(duel?3:1)),t=this.tier(); return win===null?10+Math.round(p/2):win?30+p:t<2?5+Math.round(p/3):-20+p; },
  // kaybedince XP düşebilir ama bulunduğun rankın altına inmezsin
  ekle(n){ const x=P.rxp||0,yeni=Math.max(this.tier()*3*RANK_XP,x+n); P.rxp=yeni; P.rmax=Math.max(P.rmax||0,this.i()); return{once:x,sonra:yeni,n:yeni-x,cik:this.i(yeni)>this.i(x),in:this.i(yeni)<this.i(x)}; },
  tuy:i=>200+i*50, odul(i){ const o=RANK_ODUL[i]; return o?{k:o[0],o:by(TUR[o[0]][0],o[1])}:null; },
  bekle(){ let n=0; for(let i=1;i<=(P.rmax||0);i++)if(!(P.rodul||[]).includes(i))n++; return n; },
  al(i){ P.rodul=P.rodul||[]; if(i<1||i>(P.rmax||0)||P.rodul.includes(i))return; P.rodul.push(i); P.coins+=this.tuy(i); const o=this.odul(i); if(o){ if(bende(o.k,o.o.id))P.coins+=Math.round(o.o.price*.4/10)*10; else P[TUR[o.k][1]].push(o.o.id); } save(); Snd.tone(o?[440,554,660,880]:[523,784],.3,.1); },
  sonuc(r){ return `<div class="rs">${this.rozet(undefined,'by')}<div><p><strong>${r.cik?'Rank atladın: ':r.in?'Rank düştü: ':''}${this.ad()}</strong><span>${r.n<0?'−'+-r.n:'+'+r.n} rank XP</span></p><i class="rb"><u style="width:${this.doluluk()}%"></u></i>${r.cik?'<p>Ödülün Rank sayfasında seni bekliyor.</p>':''}</div></div>`; },
  html(){ const i=this.i(),L=[]; for(let j=1;j<=RANK_SON;j++){ const o=this.odul(j),ac=j<=(P.rmax||0),al=(P.rodul||[]).includes(j); L.push(`<li class="${ac?'ac':''}${j===i?' su':''}">${this.rozet(j)}<span class="ro"><b>${this.ad(j)}</b><span class="pr">${this.tuy(j)}</span>${o?`<em>${o.o.n} ${o.k==='s'?'deseni':'bıçağı'}</em>`:''}</span>${o?cv(o.k+o.o.id):''}<button data-rodul="${j}"${ac&&!al?'':' disabled'}>${al?'Alındı':ac?'Ödülü al':'Kilitli'}</button></li>`); }
    return `<div class="side rank"><div class="panel"><div class="rs">${this.rozet(i,'by')}<div><h3>${this.ad(i)}</h3><i class="rb"><u style="width:${this.doluluk()}%"></u></i><p>${i<RANK_SON?`${this.doluluk()} / ${RANK_XP} rank XP. Sıradaki: ${this.ad(i+1)}`:`En üst ranktasın. ${P.rxp} rank XP`}</p></div></div><p class="how">Rank XP, Savaş sayfasından girdiğin maçlarda kazanılır. Kazanınca ve düşman indirince artar. Gümüşten sonra kaybedince ya da maçı yarıda bırakınca biraz düşer, ama rankının altına inmezsin.</p></div><div class="panel"><h3>Rank ödülleri</h3><ul class="rl">${L.join('')}</ul></div></div>`; } };
document.addEventListener('click',e=>{ const b=e.target.closest('[data-rodul]'); if(b){ Rank.al(+b.dataset.rodul); UI.draw(); } });
