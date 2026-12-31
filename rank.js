"use strict";
window.JMRank=()=>{
 if(document.getElementById("jmRank"))return;
 const box=document.createElement('dialog');
 box.id='jmRank';
 box.innerHTML=`<style>
 #jmRank{width:min(94vw,410px);max-height:89dvh;overflow:auto;margin:auto;padding:0;background:#f4f8ff;color:#213157;border:none;border-radius:24px;font:14px/1.4 system-ui;box-shadow:0 16px 66px #07143588}
 #jmRank::backdrop{background:#0b1239aa}
 #jmRank header{background:linear-gradient(125deg,#193c92,#087ac5);padding:17px;color:white}
 #jmRank h2{font-size:21px;font-weight:850;margin:0}
 #jmRank section{padding:10px}
 #jmRank article{padding:10px 6px;display:flex;align-items:center;gap:7px;background:white;border-radius:14px;margin:5px 0}
 #jmRank article:nth-child(1){background:#fff0be}
 #jmRank article:nth-child(2){background:#e6eaf5}
 #jmRank article:nth-child(3){background:#ffdfce}
 #jmRank small{display:block;font-size:12px}
 #jmRank img{width:32px;height:32px;border-radius:11px;object-fit:cover}
 #jmRank aside{padding:12px;border-radius:14px;background:#e2eaff;font-weight:700}
 #jmRank button{font-weight:800;padding:8px;border-radius:12px}
 #jmRank button:disabled{opacity:.65}
 </style><header><button aria-label="Yopish" style="float:right;font-size:20px">✕</button>
 <h2>🏆 Kun faoli</h2><div>Yakuniga <strong>…</strong> · Toshkent</div>
 <p style="margin:10px 0">10 ta o‘pishdan boshlab reytingga kirasiz.<br>1 o‘pish = 1 ball · 1 sarflangan bon = 1 ball</p>
 <div style="color:#ffe189;font-weight:800">🥇 60　🥈 40　🥉 25　④ 15　⑤ 10 ♥</div>
 <small>Kecha egallagan o‘rningizdan yuqoriga chiqsangiz, sovringa yana 30 ♥ qo‘shiladi.</small></header>
 <section><aside>Yuklanmoqda…</aside>
 <button hidden style="width:100%;margin-top:8px;background:linear-gradient(#ffe192,#ffbc4c)"></button>
 <div role="status"></div><div style="margin-top:10px;font-weight:800">Bugungi TOP 20</div><main></main></section>`;
 const [close,chest]=box.querySelectorAll('button'),clock=box.querySelector('strong'),mine=box.querySelector('aside'),list=box.querySelector('main'),msg=box.querySelector('[role=status]');
 let end=0,busy=false,claimDay,key=window.__SHISHA_AUTH_KEY;
 document.body.append(box);box.showModal();close.onclick=()=>box.close();
 async function load(claim=null){
  if(busy||!box.isConnected)return;
  busy=true;chest.disabled=true;
  try{
   const {data:d,error}=await window.sb.rpc('jm_rank22',{p_auth_key:key,p_claim:claim});
   if(error||!d||key!==window.__SHISHA_AUTH_KEY)throw Error();
   if(claim){
    chest.hidden=true;
    if(d.error){msg.textContent=d.error==='paid'?'Sovrin olingan':'Muddat tugagan';return}
    window.GAME_STATE.currentUser.hearts=d.balance;window.syncBalanceUI?.();window.scheduleSaveState?.();
    msg.textContent='🎉 +'+d.reward+' ♥ balansga qo‘shildi';return;
   }
   end=Date.now()+1000*d.seconds;claimDay=d.date;
   chest.hidden=!d.prize||!!d.paid;
   chest.textContent='🧰 Kecha · '+d.rank+'-o‘rin · '+d.prize+' ♥ olish'+(d.bonus?' (+30 ichida)':'')+' · 00:00 gacha';
   const items=d.items||[],m=items.find(x=>x.mine);
   mine.textContent=m?(m.rank?'Siz · '+m.rank+'-o‘rin':'Siz · '+m.k+'/10 💋')+' · '+(m.k+m.s)+' ball':'Siz · 0/10 💋';
   list.replaceChildren();
   for(const p of items.filter(p=>p.rank&&p.rank<=20)){
    const row=document.createElement('article');
    row.innerHTML='<b style="width:24px;text-align:center"></b><div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis"></b><small></small></div><strong></strong>';
    const [place,name]=row.querySelectorAll('b');
    place.textContent=['','🥇','🥈','🥉'][p.rank]||p.rank;
    name.textContent=p.name||'O‘yinchi';
    if(p.photo?.startsWith('https://')){const img=new Image();img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();img.src=p.photo;place.after(img)}
    row.querySelector('small').textContent=p.k+' 💋 · '+p.s+' ♥';
    row.lastElementChild.textContent=(p.k+p.s)+' ⭐';
    if(p.mine)row.style.outline='2px solid #248add';
    list.append(row);
   }
   if(!list.children.length)list.textContent='Hali hech kim 10 ta o‘pish yig‘madi.';
  }catch{msg.textContent='Reyting yuklanmadi. Ulanishni tekshiring.'}
  finally{busy=false;chest.disabled=false}
 }
 chest.onclick=()=>load(claimDay);
 function tick(){
  if(!end)return;
  const t=Math.max(0,Math.ceil((end-Date.now())/1000));
  clock.textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(x=>String(x).padStart(2,'0')).join(':');
  if(!t&&!busy){end=0;chest.hidden=true;load()}
 }
 const timer=setInterval(tick,1000),refresh=setInterval(()=>{if(!document.hidden)load()},30000);
 box.onclose=()=>{clearInterval(timer);clearInterval(refresh);box.remove()};
 load().then(tick);
};
