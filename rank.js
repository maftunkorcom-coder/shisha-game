"use strict";
window.JMRank=()=>{
 if(document.getElementById("jmRank"))return;
 const box=document.createElement('dialog');
 box.id='jmRank';
 box.setAttribute("aria-labelledby","jmRankTitle");
 box.innerHTML=`<header class="jm-ice-daily-head">
 <button class="jm-ice-rank-close" type="button" aria-label="${window.JMLang.h("Yopish")}">✕</button>
 <h2 id="jmRankTitle">${window.JMLang.h("🏆 Kun faoli")}</h2>
 <div class="jm-ice-countdown">${window.JMLang.h("Yakuniga ")}<strong>…</strong>${window.JMLang.h(" · Toshkent")}</div>
 <details class="jm-ice-rules">
 <summary><span aria-hidden="true">📊</span>${window.JMLang.h(" Kunlik faollik · Hisoblash qoidalari")}</summary>
 <div><p>${window.JMLang.h("10 ta o‘pishdan boshlab reytingga kirasiz.")}<br>${window.JMLang.h("1 o‘pish = 1 ball · 1 yuborilgan sovg‘a = 1 ball")}</p>
 <small>${window.JMLang.h("Sovg‘aning narxi ballga ta’sir qilmaydi. O‘zingizga sovg‘a yuborish hisoblanmaydi.")}</small>
 <p class="jm-ice-daily-prizes">🥇 60 · 🥈 40 · 🥉 25 · ④ 15 · ⑤ 10 ♥</p>
 <small>${window.JMLang.h("Kecha egallagan o‘rningizdan yuqoriga chiqsangiz, sovringa yana 30 ♥ qo‘shiladi.")}</small></div>
 </details></header>
 <section class="jm-ice-daily-body">
 <aside class="jm-ice-self-result">${window.JMLang.h("Yuklanmoqda…")}</aside>
 <button type="button" class="jm-ice-daily-claim" hidden></button>
 <div class="jm-ice-message" role="status"></div>
 <h3 class="jm-ice-list-heading">${window.JMLang.h("Bugungi TOP 20")}</h3>
 <main class="jm-ice-ranking-list"></main></section>`;
 const close=box.querySelector('.jm-ice-rank-close'),chest=box.querySelector('.jm-ice-daily-claim'),clock=box.querySelector('.jm-ice-countdown strong'),mine=box.querySelector('aside'),list=box.querySelector('main'),msg=box.querySelector('[role=status]');
 let end=0,busy=false,claimDay,key=window.__SHISHA_AUTH_KEY;
 const count=x=>Math.max(0,Number.isFinite(Number(x))?Math.trunc(Number(x)):0);
 const points=p=>count(p.k)+count(p.g);
 function el(parent,tag,cls,value){
  const n=document.createElement(tag);n.className=cls;
  if(value!=null)n.textContent=value;parent.appendChild(n);return n;
 }
 document.body.append(box);box.showModal();close.onclick=()=>box.close();
 async function load(claim=null){
  if(busy||!box.isConnected)return;
  busy=true;chest.disabled=true;
  if(!claim)msg.textContent="";
  try{
   const {data:d,error}=await window.sb.rpc('jm_rank22',{p_auth_key:key,p_claim:claim});
   if(error||!d||key!==window.__SHISHA_AUTH_KEY||!box.isConnected)throw Error();
   if(claim){
    chest.hidden=true;
    if(d.error){msg.textContent=d.error==='paid'?window.JMLang.t("Sovrin olingan"):window.JMLang.t("Muddat tugagan");return}
    window.GAME_STATE.currentUser.hearts=d.balance;window.syncBalanceUI?.();window.scheduleSaveState?.();
    msg.textContent='🎉 +'+d.reward+window.JMLang.t(" ♥ balansga qo‘shildi");return;
   }
   if(d.score_version!==33){
    mine.textContent="R33 SQL o‘rnatilishini kuting";
    list.replaceChildren();chest.hidden=true;
    msg.textContent="Eski sarflangan Bon hisobi ko‘rsatilmaydi.";return;
   }
   end=Date.now()+1000*count(d.seconds);claimDay=d.date;
   chest.hidden=!d.prize||!!d.paid;
   chest.textContent='🧰 Kecha · '+d.rank+'-o‘rin · '+d.prize+window.JMLang.t(" ♥ olish")+(d.bonus?' (+30 ichida)':'')+window.JMLang.t(" · 00:00 gacha");
   const started=Date.parse(d.gift_count_since||"");
   if(Number.isFinite(started)&&count(d.seconds)>0&&
      started>=end-86400000&&started<end)
    msg.textContent="Bugungi sovg‘alar yangi hisob ishga tushgan vaqtdan boshlab sanaladi.";
   const items=Array.isArray(d.items)?d.items:[],m=items.find(x=>x.mine);
   mine.textContent=m?(m.rank?'Siz · '+m.rank+window.JMLang.t("-o‘rin"):'Siz · '+count(m.k)+'/10 💋')+' · '+points(m)+window.JMLang.t(" ball"):'Siz · 0/10 💋';
   list.replaceChildren();
   for(const p of items.filter(p=>p.rank&&p.rank<=20)){
    const row=el(list,'article','jm-ice-ranking-row');
    if(p.mine)row.classList.add('is-mine');
    const rank=count(p.rank),medal=el(row,'span','jm-ice-medal',rank);
    if(rank<=3)medal.dataset.medal=String(rank);
    const av=el(row,'span','jm-ice-rank-avatar','🙂');
    if(typeof p.photo==="string"&&p.photo.startsWith('https://')){
      const img=new Image();img.referrerPolicy='no-referrer';img.alt='';
      img.onload=()=>{av.textContent="";av.appendChild(img)};
      img.src=p.photo;
    }
    const text=el(row,'div','jm-ice-rank-name');
    el(text,'b','',p.name||'O‘yinchi');
    el(text,'small','jm-ice-breakdown',count(p.k)+' 💋 · '+count(p.g)+' 🎁');
    el(row,'strong','jm-ice-rank-value',points(p)+window.JMLang.t(" ball"));
   }
   if(!list.children.length)list.textContent='Hali hech kim 10 ta o‘pish yig‘madi.';
  }catch{msg.textContent=window.JMLang.t("Reyting yuklanmadi. Ulanishni tekshiring.")}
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
