// Bıçak: kombo, saplama, savuşturma, atılma, döner kesik ve gösteri hareketleri; bir de teke tek "Bıçak düellosu" modu.
// Hasar ve süreler: d hareketin süresi, h vuruşun indiği an (sn), g düello hasarı, m öteki modlardaki hasar, r menzil
const KMOVE={
  kes0:{d:.4,h:.13,g:26,m:65,r:2.6}, kes1:{d:.4,h:.13,g:26,m:65,r:2.6}, kes2:{d:.56,h:.2,g:40,m:90,r:2.7},
  sapla:{d:.78,h:.3,g:55,m:120,r:3.1}, doner:{d:.62,h:.2,g:45,m:80,r:3.1},
};
const KNAMES={ q:'Atıl', e:'Savuştur', x:'Döner kesik' }, KCD={ q:2.5, e:2.2 }, DUEL_WIN=5;
// Her bıçağın kendi sallayışı. Satır: [an, el x,y,z, el dönüşü x,y,z, bıçağın elde dönüşü x,y,z]; yazılmayan dönüş 0'dır.
// d duruş, t bıçağın elde duruşu, a/b/c kombonun üç vuruşu, s saplama, g gösteri hareketleri. Hasar ve süre hepsinde aynıdır.
const PI2=Math.PI*2, KTERS=[-1.6,.25,.15], KSTIL={
  // düz ve temiz: sağdan, soldan, yukarıdan
  kama:{ d:[.21,-.19,-.47,0,0,0],
    a:[[.24,.32,-.07,-.4,.3,-.55,-.6],[.5,-.13,-.17,-.6,-.12,1.05,.9]], b:[[.2,-.14,-.08,-.5,.15,1.05,.9],[.5,.36,-.15,-.58,-.1,-.7,-.5]], c:[[.28,.15,.12,-.42,1.25,0,.1],[.52,.03,-.25,-.68,-.75,.2,.2]],
    s:[[.32,.27,-.2,-.22,-.2,.1,0],[.46,.03,-.1,-.86,-.36,-.28,0],[.62,.04,-.11,-.82,-.34,-.26,0]],
    g:[[[.15,.12,-.1,-.44,.1,0,0],[.82,.12,-.1,-.44,.1,0,0,PI2*2]],[[.2,.05,-.08,-.42,.2,.5,.4],[.5,.16,-.02,-.44,.3,-.4,-.6,PI2],[.8,.12,-.1,-.44,.1,0,0,PI2]]] },
  // kılıç gibi: omuzdan başlayan geniş, yatay biçmeler
  yatagan:{ d:[.25,-.12,-.43,.35,-.2,-.35],
    a:[[.27,.42,.12,-.34,.75,-1,-1.1],[.46,.05,-.05,-.7,.05,.3,-1],[.62,-.34,-.2,-.5,-.3,1.5,-.7]], b:[[.24,-.32,-.02,-.4,.1,1.6,1.35],[.46,.04,-.08,-.7,0,.3,1.4],[.64,.44,-.06,-.42,.1,-1.1,1.2]], c:[[.3,.34,.24,-.3,1.7,-.5,-.6],[.52,-.05,-.12,-.72,-.3,.35,-.5],[.68,-.26,-.34,-.5,-1.1,.8,-.3]],
    s:[[.34,.3,-.04,-.16,.05,.25,-1.4],[.48,.02,-.08,-.9,-.12,-.05,-1.4],[.64,.02,-.09,-.86,-.12,-.05,-1.4]],
    g:[[[.2,.2,.02,-.45,.9,-.4,-.4],[.4,-.08,-.06,-.5,0,.9,.9],[.62,.24,.02,-.45,.5,-.7,-1.2],[.82,.22,-.1,-.43,.35,-.2,-.35]],[[.16,.14,-.06,-.42,.4,0,-1.5],[.82,.14,-.06,-.42,.4,0,-1.5,0,0,PI2*2]]] },
  // eskrim: bilekten küçük çizikler, hızlı dürtmeler
  cinihancer:{ d:[.17,-.17,-.5,.1,.15,.25],
    a:[[.18,.2,-.12,-.36,.1,.1,.2],[.34,.03,-.07,-.82,0,0,.2],[.52,.12,-.1,-.6,.1,.5,.9]], b:[[.2,.1,-.05,-.5,.5,.4,1.2],[.36,.16,-.14,-.68,-.25,-.35,-.9],[.52,.2,-.17,-.6,-.2,-.5,-1]], c:[[.16,.18,-.16,-.36,0,0,.3],[.29,.08,-.05,-.8,.05,0,.3],[.42,.16,-.14,-.42,0,0,-.3],[.56,.0,-.1,-.9,-.1,0,-.3]],
    s:[[.3,.12,.02,-.22,-.1,0,1.5],[.45,0,-.05,-.92,-.12,0,1.5],[.6,0,-.06,-.88,-.12,0,-.2]],
    g:[[[.2,.05,-.02,-.46,.9,.2,.2],[.45,.05,-.02,-.46,.9,.2,.2],[.6,.14,-.12,-.62,-.1,-.4,-.8],[.82,.17,-.17,-.5,.1,.15,.25]],[[.16,.08,-.08,-.42,.3,.4,0],[.82,.08,-.08,-.42,.3,.4,0,0,0,PI2*3]]] },
  // odun yarar gibi: hep yukarıdan, ağır; ikinci vuruş yandan ağaç keser
  balta:{ d:[.24,-.2,-.42,.45,-.1,.1],
    a:[[.3,.26,.26,-.26,1.9,-.15,.1],[.5,.08,-.2,-.72,-.6,.1,0],[.66,.08,-.27,-.66,-.85,.1,0]], b:[[.28,.44,.0,-.26,.35,-1.2,-1.45],[.5,.02,-.08,-.68,0,.15,-1.5],[.66,-.24,-.12,-.52,-.1,1,-1.4]], c:[[.34,.05,.34,-.22,2.4,0,0],[.53,0,-.18,-.78,-.55,0,0],[.7,0,-.32,-.66,-1.1,0,0]],
    s:[[.34,.24,.1,-.18,1.2,0,0],[.5,.02,-.04,-.9,-.25,0,0],[.64,.04,-.24,-.5,-.5,0,0]],
    g:[[[.18,.14,-.16,-.44,.2,0,0],[.36,.14,.12,-.5,.5,0,0,-PI2*.7],[.6,.14,.12,-.5,.5,0,0,-PI2*1.5],[.8,.14,-.16,-.44,.2,0,0,-PI2*2]],[[.25,.0,-.05,-.4,.3,.9,1.2],[.5,.3,-.05,-.4,.3,-.8,-1.2],[.8,.24,-.2,-.42,.45,-.1,.1]]] },
  // ters tutulan pençe: aşağıdan yukarı kanca atar
  pence:{ t:KTERS, d:[.2,-.18,-.46,.1,.35,.2],
    a:[[.22,.3,-.27,-.42,-.5,-.4,-.8],[.46,.02,-.02,-.66,.5,.5,.5],[.6,-.12,.16,-.5,1.1,.9,1]], b:[[.2,-.16,-.27,-.44,-.5,.9,1.1],[.46,.1,-.02,-.66,.4,0,-.4],[.6,.3,.17,-.46,1,-.6,-1.1]], c:[[.28,.32,.2,-.4,.9,-.4,-1.6],[.5,.0,-.06,-.72,-.1,.5,-1.2],[.66,-.05,-.28,-.34,-.8,.5,-1]],
    s:[[.3,.34,.1,-.3,.7,-.5,-.9],[.46,.02,-.06,-.82,-.3,.2,-.6],[.64,.1,-.22,-.4,-.7,.2,-.6]],
    g:[[[.14,.1,-.1,-.42,.2,.2,.1],[.84,.1,-.1,-.42,.2,.2,.1,-PI2*4]],[[.2,-.04,-.06,-.42,.2,.9,.8],[.5,.2,-.02,-.46,.4,-.3,-.8,PI2*2],[.82,.2,-.18,-.46,.1,.35,.2,PI2*2]]] },
  // buz kazması: ters tutuş, tepeden saplar gibi iner
  buzkiran:{ t:[-1.15,.15,.1], d:[.2,-.08,-.44,.35,.15,.1],
    a:[[.26,.24,.24,-.34,1.1,-.2,-.2],[.46,.05,-.08,-.76,-.35,.15,0],[.6,.03,-.2,-.66,-.7,.15,0]], b:[[.24,-.18,.2,-.36,1,.7,.5],[.46,.1,-.08,-.74,-.3,-.1,.1],[.6,.16,-.2,-.62,-.7,-.2,.1]], c:[[.2,.1,.22,-.3,1.2,0,0],[.36,.06,-.04,-.74,-.2,0,0],[.48,.08,.16,-.4,.9,0,0],[.62,0,-.18,-.84,-.55,0,0]],
    s:[[.34,.06,.32,-.2,1.6,0,0],[.5,0,-.12,-.86,-.45,0,0],[.66,0,-.16,-.8,-.55,0,0]],
    g:[[[.2,.12,.0,-.44,.4,.1,0],[.5,.12,.06,-.46,.7,.1,0,Math.PI],[.82,.12,-.04,-.44,.35,.1,0,PI2]],[[.18,.08,-.02,-.42,.5,.5,0],[.82,.08,-.02,-.42,.5,.5,0,0,PI2*2]]] },
  // halkadan döndürülür: her vuruşun içinde pençe bir tur atar
  altinpence:{ t:KTERS, d:[.18,-.16,-.45,.1,.3,-.2],
    a:[[.18,.32,-.02,-.38,.2,-.5,-.8,PI2*.5],[.5,-.14,-.08,-.64,0,.9,.6,PI2]], b:[[.18,-.16,-.02,-.42,.2,1,.8,-PI2*.5],[.5,.3,-.1,-.62,0,-.6,-.7,-PI2]], c:[[.2,.1,.12,-.4,.8,0,0,PI2],[.42,.02,-.02,-.8,-.1,0,0,PI2*2],[.62,.1,-.2,-.6,-.5,-.3,-.5,PI2*2]],
    s:[[.34,.2,-.06,-.28,.2,0,0,PI2*2],[.48,.02,-.06,-.86,-.25,0,0,PI2*2],[.64,.04,-.08,-.82,-.25,0,0,PI2*2]],
    g:[[[.1,.1,-.08,-.42,.2,.2,.1],[.45,.1,.0,-.42,.2,.2,.1,PI2*3],[.88,.1,-.08,-.42,.2,.2,.1,PI2*6]],[[.15,.1,-.06,-.42,.2,.1,0],[.5,.1,.14,-.44,.2,.1,0,PI2*1.5,0,PI2],[.85,.1,-.08,-.42,.2,.1,0,PI2*3,0,PI2]]] },
  // tüy gibi süzülür: sekiz çizerek, hiç durmadan
  tuy:{ d:[.2,-.15,-.46,.25,.1,-.15],
    a:[[.2,.34,.06,-.42,.5,-.6,-.9],[.36,.1,-.16,-.62,-.3,.1,-.2],[.5,-.2,-.02,-.6,.3,.9,1.1],[.68,-.12,.12,-.5,.7,.6,.6]], b:[[.2,-.24,.08,-.42,.5,1,1],[.36,.02,-.16,-.62,-.3,.2,.2],[.5,.32,-.02,-.58,.3,-.6,-1],[.68,.26,.1,-.48,.6,-.4,-.6]], c:[[.18,.24,.12,-.42,.7,-.3,-1],[.32,-.12,-.02,-.62,0,.7,.2,0,0,PI2*.5],[.48,.14,-.18,-.68,-.4,-.1,.9,0,0,PI2],[.66,.12,.08,-.56,.6,-.2,0,0,0,PI2]],
    s:[[.3,.18,.06,-.3,.3,0,-1,0,0,PI2],[.46,.02,-.04,-.88,-.15,0,0,0,0,PI2*2],[.64,.05,-.02,-.8,.1,0,0,0,0,PI2*2]],
    g:[[[.2,.24,.04,-.44,.5,-.4,-.8],[.36,.04,-.12,-.48,-.1,.3,.2],[.52,-.12,.02,-.46,.4,.9,.9],[.68,.06,-.12,-.48,-.1,.2,-.2],[.84,.2,-.12,-.46,.25,.1,-.15]],[[.2,.1,-.04,-.44,.4,.1,0],[.5,.1,.16,-.46,.6,.1,0,0,PI2,PI2],[.82,.1,-.1,-.44,.3,.1,0,0,PI2*2,PI2]]] },
  // açılıp kapanan bıçak: vuruş arasında parmaklarda takla atar
  kelebek:{ d:[.19,-.18,-.47,.05,.05,.1],
    a:[[.18,.3,-.06,-.4,.2,-.4,-.5,-PI2*.6],[.34,.22,-.06,-.52,.1,-.1,-.3,-PI2],[.52,-.14,-.14,-.6,-.1,1,.8,-PI2]], b:[[.18,-.12,-.06,-.48,.2,.9,.7,PI2*.6],[.34,-.02,-.08,-.56,.1,.5,.4,PI2],[.52,.34,-.13,-.58,0,-.7,-.6,PI2]], c:[[.2,.12,.06,-.42,.5,0,0,PI2],[.34,.1,.12,-.44,.9,0,0,PI2*2],[.54,.02,-.2,-.74,-.55,.1,0,PI2*2]],
    s:[[.32,.22,-.14,-.28,0,.1,0,-PI2],[.46,.02,-.08,-.86,-.25,-.1,0,-PI2],[.64,.03,-.09,-.82,-.25,-.1,0,-PI2]],
    g:[[[.12,.1,-.08,-.42,.2,.1,0],[.3,.08,-.04,-.42,.3,.2,.3,PI2*1.5],[.5,.12,-.02,-.42,.3,-.2,-.4,PI2*1.5,0,PI2],[.85,.1,-.09,-.43,.1,0,0,PI2*4,0,PI2]],[[.15,.1,-.1,-.42,.1,0,0,-PI2],[.5,.1,.17,-.45,.2,0,0,-PI2*3],[.85,.1,-.1,-.43,.1,0,0,-PI2*5]]] },
  // gölge oku: alçaktan ve kısa; göğüs hizasında çapraz çeker
  kunai:{ t:[-1.5,.2,.1], d:[.14,-.17,-.46,.1,.6,.6],
    a:[[.18,-.14,-.14,-.46,0,1.1,1.2],[.36,.06,-.1,-.62,0,.3,1.3],[.54,.26,-.06,-.58,.1,-.4,1.2]], b:[[.18,.27,-.1,-.48,0,-.4,-1],[.36,.06,-.12,-.62,0,.2,-1.2],[.54,-.16,-.12,-.56,0,.9,-1.2]], c:[[.24,.1,-.38,-.38,-.8,.1,0],[.44,.06,-.02,-.72,.6,.1,0],[.58,.05,.2,-.54,1.3,.1,0]],
    s:[[.32,.24,-.2,-.3,-.1,.2,.5,1.5],[.46,.02,-.08,-.9,-.05,0,0,1.5],[.64,.03,-.1,-.84,-.05,0,0,1.5]],
    g:[[[.14,.08,-.1,-.42,.1,.2,.2],[.84,.08,-.1,-.42,.1,.2,.2,PI2*5]],[[.2,.1,-.12,-.42,.1,.2,0],[.42,.0,.16,-.5,.2,.2,0,PI2],[.62,.14,.12,-.48,.2,0,0,PI2*2],[.84,.1,-.14,-.42,.1,.5,.6,PI2*3]]] },
  // ay çizer: büyük tam daireler
  hilal:{ d:[.22,-.15,-.45,.2,0,-.5],
    a:[[.2,.36,-.2,-.4,-.3,-.5,-1.6],[.34,.3,.16,-.5,.7,-.4,-.8],[.48,-.06,.18,-.6,.7,.5,.4],[.62,-.24,-.14,-.52,-.2,1,1.4]], b:[[.2,-.24,-.2,-.42,-.3,1,1.7],[.34,-.18,.16,-.52,.7,.7,.8],[.48,.16,.18,-.6,.7,-.2,-.4],[.62,.36,-.14,-.48,-.2,-.7,-1.4]], c:[[.18,.34,.02,-.42,.2,-.6,-1.5],[.32,.06,.2,-.52,.9,0,-2.6],[.46,-.24,-.02,-.58,.1,.8,-4.2],[.6,.06,-.28,-.62,-.6,.1,-5.6],[.72,.26,-.14,-.5,0,-.3,-PI2-.5]],
    s:[[.32,.32,.04,-.24,.2,-.4,-1.5],[.47,.04,-.06,-.88,-.15,-.1,-1.5,0,0,-PI2],[.64,.05,-.08,-.82,-.15,-.1,-1.5,0,0,-PI2]],
    g:[[[.15,.1,-.06,-.43,.3,0,0],[.85,.1,-.06,-.43,.3,0,0,0,0,-PI2*3]],[[.18,.26,-.02,-.44,.3,-.4,-1],[.36,.08,.12,-.5,.7,0,-2.4],[.54,-.12,-.04,-.5,.1,.6,-4],[.72,.08,-.18,-.48,-.3,.1,-5.4],[.86,.22,-.15,-.45,.2,0,-PI2-.5]]] },
  // yılan: önce kıvrılır, sonra ısırır
  sahmeran:{ d:[.2,-.2,-.44,.35,.2,.15],
    a:[[.14,.3,-.12,-.4,.2,-.3,-.4],[.26,.08,-.02,-.48,.4,.4,.5],[.38,.22,-.12,-.62,0,-.3,-.4],[.52,0,-.05,-.84,-.1,.1,.3]], b:[[.14,-.06,-.1,-.42,.2,.6,.6],[.26,.2,0,-.5,.4,-.4,-.5],[.38,-.02,-.1,-.64,0,.4,.5],[.52,.16,-.12,-.8,-.15,-.3,-.5]], c:[[.2,.14,.16,-.32,.9,0,.6],[.34,.24,.12,-.38,.8,-.3,-.6],[.5,.02,-.1,-.88,-.35,0,0],[.64,.06,-.2,-.64,-.3,.2,.3]],
    s:[[.14,.26,-.08,-.3,.3,-.3,-.5],[.26,.06,-.04,-.24,.4,.4,.5],[.36,.2,-.08,-.2,.2,0,0],[.47,.01,-.05,-.92,-.15,0,.9],[.62,.02,-.07,-.88,-.15,0,-.9]],
    g:[[[.18,.26,-.1,-.42,.3,-.3,-.5],[.32,.04,-.02,-.46,.4,.5,.6],[.46,.24,.02,-.5,.4,-.4,-.6],[.6,.04,-.06,-.56,.2,.4,.6],[.72,.12,-.06,-.72,-.1,0,0],[.88,.2,-.2,-.44,.35,.2,.15]],[[.16,.1,-.08,-.42,.4,.2,0],[.84,.1,-.08,-.42,.4,.2,0,PI2,0,PI2*2]]] },
  // kor: iki eğik darbeyle çarpı çizer, sonra yere çakar
  korbicak:{ d:[.25,-.17,-.42,.3,-.15,-.15],
    a:[[.3,.4,.26,-.3,1.3,-.6,-.7],[.5,.06,-.06,-.72,-.1,.2,-.6],[.66,-.3,-.34,-.5,-.9,.9,-.5]], b:[[.28,-.32,.26,-.34,1.3,1,.8],[.5,.04,-.06,-.72,-.1,.1,.6],[.66,.4,-.34,-.46,-.9,-.6,.5]], c:[[.36,.02,.36,-.24,2,0,0,0,0,PI2],[.54,0,-.16,-.8,-.6,0,0,0,0,PI2],[.72,0,-.36,-.62,-1.3,0,0,0,0,PI2]],
    s:[[.36,.34,-.12,-.12,-.1,.2,-.8],[.5,.02,-.08,-.92,-.2,0,0],[.6,.02,-.02,-.86,.25,0,1.5],[.7,.04,-.1,-.8,-.1,0,1.5]],
    g:[[[.2,.02,.02,-.44,1.1,.2,0],[.42,.02,.02,-.44,1.1,.2,0,0,0,PI2],[.6,.3,-.1,-.5,0,-.8,-1.2,0,0,PI2],[.85,.25,-.17,-.42,.3,-.15,-.15,0,0,PI2]],[[.2,.1,-.08,-.42,.3,.1,0],[.5,.1,.2,-.46,.8,.1,0,PI2],[.8,.1,-.14,-.42,.2,.1,0,PI2*2]]] },
};
const KORTAK={ doner:[[.18,.36,-.1,-.4,0,-.95,-1.2],[.48,-.24,-.13,-.6,0,1.5,-1.2],[.7,.3,-.12,-.55,0,-.4,-1]], blok:[[.16,.03,-.09,-.42,.1,.95,1.35],[.8,.03,-.1,-.42,.1,.95,1.35]] };
// q anındaki duruş: 9 sayı (el yeri, el dönüşü, bıçağın eldeki dönüşü). Vuruşlar kesintisiz bir eğriden geçer
// Zaman eğrisi: kısa toparlanma, h anında hedeften geçen hızlı vuruş, ağır geri dönüş. t saniye; dönen değer duruş çizelgesindeki andır
const KNOK={ kes:[.24,.46,.62], sapla:[.33,.47,.64], doner:[.18,.42,.7] };
function kZaman(k,t){ const M=KMOVE[k],a=KNOK[k.slice(0,3)==='kes'?'kes':k],h=M.h,X=[0,h*.6,h,h*(k==='doner'?2:1.55),M.d+.13],Y=[0,...a,1]; if(t>=X[4])return 1; let i=0; while(t>X[i+1])i++; const s=j=>(Y[j+1]-Y[j])/(X[j+1]-X[j]),e=j=>j<=0?s(0)*.4:j>=4?0:2*s(j-1)*s(j)/(s(j-1)+s(j)),w=X[i+1]-X[i],u=(t-X[i])/w,u2=u*u,u3=u2*u; return Y[i]*(2*u3-3*u2+1)+Y[i+1]*(3*u2-2*u3)+(e(i)*(u3-2*u2+u)+e(i+1)*(u3-u2))*w; }
function kDurus(S,k,q,n=0,p0){ const Y=k==='sapla'?S.s:k==='goster'?S.g[n%S.g.length]:KORTAK[k]||S['abc'[+k.slice(3)]],nn=a=>[0,1,2,3,4,5,6,7,8,9].map(i=>a[i]||0),son=nn(Y[Y.length-1]),tur=x=>Math.round(x/PI2)*PI2,L=[p0?[0,...p0]:nn([0,...S.d]),...Y.map(nn),[1,...S.d.slice(0,5),S.d[5]+(Math.abs(son[6]-S.d[5])>5?tur(son[6]-S.d[5]):0),...son.slice(7).map(tur)]]; q=clamp(q,0,1); let i=0; while(i<L.length-2&&q>L[i+1][0])i++; const a=L[i],b=L[i+1],h=b[0]-a[0],u=(q-a[0])/h,p=L[i-1],r=L[i+2],o=[]; for(let j=1;j<10;j++){ const da=p&&k!=='blok'?(b[j]-p[j])/(b[0]-p[0]):0,db=r&&k!=='blok'?(r[j]-a[j])/(r[0]-a[0]):0,u2=u*u,u3=u2*u; o.push(a[j]*(2*u3-3*u2+1)+b[j]*(3*u2-2*u3)+(da*(u3-2*u2+u)+db*(u3-u2))*h); } o[2]-=Math.max(0,o[1]-.1)*1.1; if(o[1]<-.22)o[1]=-.22+(o[1]+.22)*.35; return o; }
const KTUT=[.5,.35,.2], _kq=new T.Quaternion(), _kr=new T.Quaternion(), _ke=new T.Euler();
// bıçağı kabzasının ortasından döndürür
function kTut(m,S,b,b0=KTUT){ const t=S.t||[0,0,0]; m.quaternion.setFromEuler(_ke.set(...b0)).multiply(_kq.setFromEuler(_ke.set(t[0]+b[0],t[1]+b[1],t[2]+b[2]))); m.position.set(0,0,.06).applyQuaternion(_kr.setFromEuler(_ke.set(...b0))).sub(V3(0,0,.06).applyQuaternion(m.quaternion)); }
const KN_IZ=26;
Object.assign(G,{
  /* ---- oyuncunun hareketleri ---- */
  knifeStart(k){ const e=this.me,M=KMOVE[k]; if(!M)return; this.kA={k,t:this.time,d:M.d,D:M.d+.13,p0:this.kSon()}; e.fireT=this.time+M.d*.94; e.shots=(e.shots||0)+1; Snd.whoosh(); if(e.buff.ghost>this.time)e.buff.ghost=0; if(k==='sapla'){ e.dash=this.time+.13; e.dashV=dirOf(e.yaw).multiplyScalar(this.duel?10:8); } this.late.push({t:this.time+M.h,f:()=>{ if(this.me===e&&e.alive&&!(e.stunK>this.time)&&e.guns[e.slot]?.knife)this.knifeLand(e,k); }}); },
  // o anki duruş, fazla turlar atılmış: yeni hareket buradan devam eder
  kSon(){ const p=this.kp; if(!p||this.kpK!==this.opt.knife)return null; const d=(KSTIL[this.opt.knife]||KSTIL.kama).d; return p.map((x,i)=>i>5?x-Math.round(x/PI2)*PI2:i===5?x-Math.round((x-d[5])/PI2)*PI2:x); },
  knifeCut(){ const now=this.time; this.combo=now-(this.comboT||-9)<1&&this.combo!==undefined?(this.combo+1)%3:0; this.comboT=now; this.knifeStart('kes'+this.combo); },
  knifeLand(e,k){ const M=KMOVE[k],o=this.eye(e),d=dirOf(e.yaw,e.pitch),dm=e.buff.dmg>this.time?2:1; let hit=0; for(const q of this.ents)if(q.alive&&this.hostile(q,e)){ const c=this.eye(q).add(V3(0,-.4,0)),to=c.sub(o),l=to.length(); if(l>M.r||!this.los(o,this.eye(q))||(k!=='doner'&&to.normalize().dot(d)<(l<1.2?.35:.62)))continue; const back=dirOf(q.yaw).dot(dirOf(e.yaw))>.45; hit++; this.puff(o.clone().addScaledVector(to.normalize(),l*.8),q.c.trim,9); this.hurt(q,(this.duel?M.g*(back?1.5:1):back?Math.max(160,M.m*1.6):M.m)*dm,e,{w:by(KNIVES,this.opt.knife).n,knife:true}); if(this.duel&&k!=='doner')e.abl.x=Math.min(9,e.abl.x+1); if(k!=='doner')break; }
    if(hit){ if(this.kA)this.kA.hs=this.time; this.shake=Math.min(1,(this.shake||0)+.35); Snd.play(null,.4,(c,o,t)=>{Snd.n(c,o,t,.09,'bandpass',2600,900,1,1.5)}); } else { const r=this.rayW(o,d,2); if(r.t<2&&k!=='doner'){ this.puff(o.addScaledVector(d,r.t),'#ffe2a0',6,3); this.clang(null,.25); } } },
  knifeTrick(){ const e=this.me; if(this.kA||e.fireT>this.time)return; this.kA={k:'goster',t:this.time,d:1.25,D:1.25,p0:this.kSon(),n:this.trk=(this.trk||0)+1}; Snd.click(2600,.12); setTimeout(()=>Snd.click(3000,.1),420); setTimeout(()=>Snd.click(2400,.12),950); },
  clang(p,v=.55){ Snd.play(p,v,(c,o,t)=>{ Snd.o(c,o,t,.35,'triangle',2750,2600,.5); Snd.o(c,o,t,.28,'sine',4120,4000,.35); Snd.n(c,o,t,.05,'highpass',5000,3000,.8); }); },
  // düelloda yetenek tuşlarının yerine geçen hareketler
  duelMove(s){ const e=this.me,now=this.time; if(!e?.alive||this.over||now<this.freeze||e.stunK>now)return; if(s==='x'?e.abl.x<4:now<e.abl[s]){ Snd.click(300); return; }
    if(s==='q'){ const v=e.vel.clone().setY(0); e.dash=now+.17; e.dashV=(v.length()>1?v.normalize():dirOf(e.yaw)).multiplyScalar(17); e.abl.q=now+KCD.q; this.puff(e.pos.clone().add(V3(0,.3,0)),'#e8d2b4',10,2.5); Snd.whoosh(); }
    if(s==='e'){ if(this.kA&&this.kA.k!=='goster'&&now-this.kA.t<this.kA.d*.6)return; e.blk=now+.7; e.abl.e=now+KCD.e; this.kA={k:'blok',t:now,d:.75,D:.75,p0:this.kSon()}; e.fireT=now+.45; Snd.click(1900,.2); }
    if(s==='x'){ e.abl.x=0; this.kA=null; this.knifeStart('doner'); } UI.dirty=true; },
  // savunma tutarsa saldıran sersemler
  parry(e,b){ if(!(e.blk>this.time)||dirOf(e.yaw).dot(b.pos.clone().sub(e.pos).setY(0).normalize())<.25)return false; NET.send(['P',e.id,b.id]); this.parried(e,b); return true; },
  parried(e,b){ this.puff(this.eye(e).add(V3(0,-.25,0)).addScaledVector(dirOf(e.yaw),.6),'#ffe28a',18,5); this.clang(e.me||b.me?null:e.pos); if(this.own(b)){ b.stunK=this.time+1.15; b.fireT=Math.max(b.fireT||0,b.stunK); } if(e.me){ e.abl.e=Math.min(e.abl.e,this.time+.9); e.fireT=this.time; UI.award(40,'Savuşturdun'); this.shake=.4; } if(b.me){ this.kA=null; this.shake=.7; UI.toast('Savuşturuldu, sersemledin'); } },
  /* ---- ekrandaki el ---- */
  knifePose(R,z,v,eq){ const A=this.kA,e=this.me,S=KSTIL[this.opt.knife]||KSTIL.kama; let p=[...S.d,0,0,0]; this.trail.visible=false; if(A){ const t=this.time-A.t-(A.hs?Math.min(.06,this.time-A.hs):0),D=A.D||A.d; if(t>=D)this.kA=null; else { p=kDurus(S,A.k,KMOVE[A.k]?kZaman(A.k,t):t/D,A.n,A.p0); if(KMOVE[A.k])this.iz(S,A,t); } }
    this.kp=p; this.kpK=this.opt.knife; { const k=this.kam||(this.kam=V3()),d=S.d,o=A&&A.k!=='goster'?1:0; k.set((p[1]-d[1])*.075*o,(p[0]-d[0])*-.05*o,(p[0]-d[0])*.13*o); }
    if(e.stunK>this.time)p=[.26+Math.sin(this.time*30)*.012,-.27,-.36,.4,-.5,-.7,0,0,0]; kTut(this.vmM,S,p.slice(6)); R.position.set(p[0]+this.swX,p[1]+this.swY-eq*.25-Math.abs(Math.sin(e.ph))*.012*v+Math.sin(this.time*1.6)*.002,p[2]); R.rotation.set(p[3]-eq*.8,p[4]+this.swX*1.2,p[5]+this.swX*2); if(this.sw>0&&!A)R.position.y-=Math.sin(this.sw*Math.PI)*.14; },
  // bıçağın gerçekten geçtiği yoldan ışık izi
  iz(S,A,q){ const t=this.trail,P=t.geometry.attributes.position,C=t.geometry.attributes.color,f=this._iz||(this._iz=new T.Group()),m=f.children[0]||f.add(new T.Object3D()).children[0],a=V3(),b=V3(); let pr=null,en=0; f.rotation.order='XYZ'; const tip=Math.max(.17,this.vmM.userData.tip||.3); for(let i=0;i<KN_IZ;i++){ const r=q-i*.0038; const p=kDurus(S,A.k,kZaman(A.k,Math.max(0,r)),A.n,A.p0); f.position.set(p[0],p[1],p[2]); f.rotation.set(p[3],p[4],p[5]); kTut(m,S,p.slice(6)); f.updateMatrixWorld(true); a.set(0,0,-tip).applyMatrix4(m.matrixWorld); b.set(0,0,-tip*.5).applyMatrix4(m.matrixWorld); const gen=pr?clamp((.13-pr.distanceTo(a))/.05,0,1):1,hz=pr?clamp((pr.distanceTo(a)-.008)/.022,0,1):0; pr=a.clone(); const k=i?Math.pow(1-i/KN_IZ,1.4)*hz*gen*(r>0&&r<A.d?1:0):0; en=Math.max(en,k); P.setXYZ(i*2,a.x,a.y,a.z); P.setXYZ(i*2+1,b.x,b.y,b.z); C.setXYZ(i*2,k,k,k); C.setXYZ(i*2+1,0,0,0); if(i===1){ C.setXYZ(0,k*.8,k*.8,k*.8); } } P.needsUpdate=C.needsUpdate=true; t.visible=en>.03; },
  mkTrail(){ const g=new T.BufferGeometry(),ix=[]; g.setAttribute('position',new T.Float32BufferAttribute(KN_IZ*6,3)); g.setAttribute('position',new T.BufferAttribute(new Float32Array(KN_IZ*6),3)); g.setAttribute('color',new T.BufferAttribute(new Float32Array(KN_IZ*6),3)); for(let i=0;i<KN_IZ-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2); g.setIndex(ix); this.trail=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(by(KNIVES,this.opt.knife).a).lerp(new T.Color('#ffffff'),.45),transparent:true,opacity:.5,blending:T.AdditiveBlending,side:T.DoubleSide,depthTest:false,depthWrite:false})); this.trail.frustumCulled=false; return this.trail; },
  // öteki oyuncularda ve botlarda bıçak duruşu
  knifeBody(e,u){ const S=KSTIL[u.bs]||KSTIL.kama,q=(this.time-(e.cutT??-9))/(e.cutD||.42),A=u.arms.rotation,bl=e.blk>this.time,g=u.gun; A.y=A.z=0; let p=[...S.d,0,0,0]; if(bl)p=kDurus(S,'blok',.4); else if(q<1){ { const k=e.cutS?'sapla':'kes'+(e.cutK||0)%3; p=kDurus(S,k,kZaman(k,q*(KMOVE[k].d+.13))); } A.y=-p[4]*.12; } if(e.stunK>this.time){ p=[.2,-.4,-.3,-.6,0,0,0,0,0]; u.head.rotation.x-=.35; }
    const k=u.kp&&q>=1?.25:1; u.kp=u.kp?u.kp.map((x,i)=>i>5?p[i]:x+(p[i]-x)*k):p; const d=u.kp; g.position.set(d[0]+.02,d[1]+.12,d[2]*1.02+.03); g.rotation.set(d[3],d[4],d[5]); if(g.children[0])kTut(g.children[0],S,d.slice(6),[.35,.1,0]); },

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
        const off=Math.abs(((y-e.yaw+Math.PI*3)%(Math.PI*2))-Math.PI); if(d<2.4&&now>e.fireT&&off<.4&&!(e.blk>now)){ const st=rnd()<.25,w=[.4,.3,.22][D]+(st?.12:0); e.cutT=now; e.cutS=st; e.cutD=w/.42; e.cutK=(e.cutK||0)+1; e.shots=(e.shots||0)+1; e.fireT=now+w+[1.35,.85,.5][D]*rnd(.7,1.3); Snd.whoosh(e.pos); this.late.push({t:now+w,f:()=>{ if(!e.alive||e.stunK>this.time||!b.alive||this.over)return; const to=b.pos.clone().sub(e.pos),l=to.length(); if(l<2.6&&to.normalize().dot(dirOf(e.yaw))>.55)this.hurt(b,(st?46:25)*[.65,.85,1][D],e,{w:'Bıçak',knife:true}); }}); } } }
    if(fr)want.set(0,0,0); const v=e.vel,k=Math.min(1,dt*(e.ground?11:3)); v.x+=(want.x*sp-v.x)*k; v.z+=(want.z*sp-v.z)*k; if(e.dash>now){ v.x=e.dashV.x; v.z=e.dashV.z; } this.move(e,dt); this.ayir(e); this.draw(e,dt); },
});
