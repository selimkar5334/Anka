// Site sürümünün bağlantısı: oyuncular PeerJS (WebRTC) ile birbirine doğrudan bağlanır, hesap gerekmez.
// Odayı kuran kişi "anka-oda-KOD" adresini tutar; yeni gelen oradan oyuncu listesini alıp herkese bağlanır.
const WEB=(()=>{
  const opt=()=>({...(window.ANKA_PEER||{})}), rid=()=>'a'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>(b%36).toString(36)).join('')+Date.now().toString(36);
  let up=true;
  const openPeer=id=>new Promise((ok,no)=>{ const p=new Peer(id,opt()),t=setTimeout(()=>{p.destroy();no(new Error('timeout'))},12000); p.on('open',()=>{clearTimeout(t);ok(p)}); p.on('error',e=>{ if(!p.open){clearTimeout(t);p.destroy();no(e)} }); });
  async function join(name,make){
    const me=await openPeer(rid()), addr='anka-oda-'+name.replace('anka-',''), ps=new Map(), cons=new Map(), heard=new Map(), fns=new Set(); let mine={}, snap=[], dirty=true, dead=false, beacon=null, making=false, lastSend=0;
    const wrap=(peer,presence)=>Object.freeze({peer,by:null,isMe:peer===me.id,sameTab:peer===me.id,kind:'viewer',guest:false,presence:Object.freeze(presence),updatedAt:Date.now()});
    const upd=()=>{ snap=Object.freeze([...ps.values()]); fns.forEach(f=>f({peers:snap,joined:[],left:[],updated:[]})); }; ps.set(me.id,wrap(me.id,{})); upd();
    const drop=id=>{ cons.get(id)?.close(); cons.delete(id); heard.delete(id); if(ps.delete(id))upd(); };
    const attach=c=>{ if(cons.size>=12){c.close();return} c.on('open',()=>{ cons.set(c.peer,c); heard.set(c.peer,Date.now()); c.send({d:mine}); }); c.on('data',m=>{ if(dead||!m||typeof m!=='object')return; if(m.bye)return drop(c.peer); heard.set(c.peer,Date.now()); if(m.d&&typeof m.d==='object'&&!Array.isArray(m.d)&&JSON.stringify(m.d).length<9000){ if(!cons.has(c.peer))cons.set(c.peer,c); ps.set(c.peer,wrap(c.peer,m.d)); upd(); } }); c.on('close',()=>{ if(cons.get(c.peer)===c)drop(c.peer); }); c.on('error',()=>{}); };
    const dial=id=>{ if(id!==me.id&&!cons.has(id)&&/^a[a-z0-9]{8,30}$/.test(id))attach(me.connect(id,{reliable:false,serialization:'json'})); };
    me.on('connection',attach); me.on('disconnected',()=>{ up=false; if(!dead)setTimeout(()=>{ if(!dead&&!me.destroyed)me.reconnect(); },1500); }); me.on('open',()=>up=true); up=true;
    const light=async()=>{ if(beacon||making||dead)return; making=true; try{ const b=await openPeer(addr); if(dead)b.destroy(); else{ beacon=b; const given=new Map(); b.on('connection',c=>c.on('open',()=>{ const n=Date.now(); for(const[k,t]of given)if(n-t>9000)given.delete(k); c.send({list:[...new Set([me.id,...ps.keys(),...given.keys()])]}); given.set(c.peer,n); setTimeout(()=>c.close(),3000); })); b.on('disconnected',()=>{ b.destroy(); if(beacon===b)beacon=null; }); b.on('error',()=>{}); } }finally{ making=false; } };
    if(make){ try{ await light(); }catch(e){ dead=true; me.destroy(); throw e; } }
    else await new Promise(ok=>{ const c=me.connect(addr,{reliable:true,serialization:'json'}),t=setTimeout(ok,9000); c.on('data',m=>{ if(Array.isArray(m?.list)){ m.list.slice(0,12).forEach(i=>typeof i==='string'&&dial(i)); clearTimeout(t); ok(); } }); me.on('error',e=>{ if(e.type==='peer-unavailable'){ clearTimeout(t); ok(); } }); });
    const beat=setInterval(()=>{ const n=Date.now(); if(dirty||n-lastSend>1000){ dirty=false; lastSend=n; for(const c of cons.values())if(c.open&&(c.dataChannel?.bufferedAmount||0)<60000)c.send({d:mine}); } for(const[id,t]of heard)if(n-t>8000)drop(id); },33);
    // ev sahibi değişirse yeni ev sahibi oda adresini devralır
    const keep=setInterval(()=>{ if(NET.room!==room||NET.busy)return; if(NET.host)light().catch(()=>{}); else if(beacon){ const b=beacon; beacon=null; b.destroy(); } },2000);
    const bye=()=>{ for(const c of cons.values())if(c.open)c.send({bye:1}); beacon?.destroy(); }; addEventListener('pagehide',bye);
    const room={ name, peers:()=>snap, connected:()=>up, onPeers:f=>{fns.add(f);return()=>fns.delete(f)}, presence:async p=>{ const n={...mine}; for(const k in p)p[k]===null?delete n[k]:n[k]=JSON.parse(JSON.stringify(p[k])); mine=n; ps.set(me.id,wrap(me.id,n)); dirty=true; upd(); }, leave:async()=>{ if(dead)return; dead=true; bye(); clearInterval(beat); clearInterval(keep); removeEventListener('pagehide',bye); setTimeout(()=>me.destroy(),300); } }; return room; }
  return { peers:()=>[], onPeers:()=>()=>{}, presence:async()=>{}, connected:()=>up, join };
})();
window.claude={use:async n=>n==='room'&&window.Peer&&window.RTCPeerConnection?WEB:null};
const inviteURL=()=>location.href.split(/[?#]/)[0]+'?oda='+NET.code;
document.addEventListener('click',e=>{ if(e.target.id!=='inv')return; const b=e.target,u=inviteURL(); const done=()=>{ b.textContent='Kopyalandı'; setTimeout(()=>{b.textContent='Davet bağlantısını kopyala'},1600); }; if(navigator.share&&isTouch)navigator.share({title:'ANKA',text:'ANKA odama gel, kod: '+NET.code,url:u}).catch(()=>{}); else (navigator.clipboard?.writeText(u)||Promise.reject()).then(done,()=>{ const i=$('invu'); i.select(); document.execCommand('copy'); done(); }); });
