"use strict";
window.JMActions=(()=>{
 const busy=new Set();
 const user=()=>window.GAME_STATE?.currentUser;
 const notify=t=>window.showToast?.(t);
 const accepted=r=>!!r&&!r.error&&!!r.data&&r.data.ok!==false&&r.data.success!==false&&!r.data.error;
 const amount=v=>Number.isSafeInteger(Number(v))&&Number(v)>=2&&Number(v)<=100000&&Number(v)%2===0;
 async function once(k,fn){
    if(busy.has(k))return;
    busy.add(k);
    try{return await fn()}catch{notify(window.JMLang.t("Ulanish uzildi. Natijani qayta tekshiring"));}finally{busy.delete(k)}
 }
 const price=d=>Number(d.next_price??(Number(d.love||0)+1));
 const canTake=d=>!d.pending&&!d.uxaj_locked&&!d.already_taken&&Number(d.love_by)!==Number(user()?.pid);
 const rpc=(p_action,p_target,extra={})=>window.sb.rpc("jm_love17",{p_auth_key:window.__SHISHA_AUTH_KEY,p_action,p_target:Number(p_target),...extra});
 async function read(id,action="read"){
   if(!Number(id)||!window.__SHISHA_AUTH_KEY)return null;
   try{
    const r=await rpc(action,id);
    if(accepted(r)&&r.data.ok===true&&Number(r.data.id)===Number(id))return r.data;
   }catch{}
   return null;
 }
 async function allowKiss(ids){
   const rows=await Promise.all([...new Set(ids)].map(async raw=>{
     const id=Number(String(raw).replace(/^p-/,""));
     if(!Number.isSafeInteger(id)||id<=0)return null;
     const current=await read(id);
     if(current)return current;
     try{
       const r=await window.sb.rpc("shisha_profile_stats",{p_player_id:id,p_name:""});
       if(accepted(r)&&Number(r.data.id)===id&&typeof r.data.kiss_blocked==="boolean")return r.data;
     }catch{}
     return null;
   }));
   if(!rows.length||rows.some(x=>!x||x.kiss_blocked)){
     notify(rows.some(x=>x?.kiss_blocked)?window.JMLang.t("O‘pish qulflangan"):"Qulf holatini tekshirib bo‘lmadi");return false;
   }
   return true;
 }
 const money=n=>Number(n).toLocaleString("fr-FR")+" ♥";
 function part(p,tag,cls,text){
   const e=p.appendChild(document.createElement(tag));e.className=cls;
   if(text!=null)e.textContent=text;
   if(tag==="button")e.type="button";
   return e;
 }
 function person(id,name,photo){
   const rows=[user(),...(window.ShishaOnline?.getCurrentTablePlayers?.()||[]),...(window.ShishaOnline?.getOnlinePlayers?.()||[])];
   const p=rows.find(r=>Number(r?.pid||r?.player_id)===Number(id));
   return {...p,name:p?.name||name||"ID "+id,photo:p?.customAvatar||p?.avatarUrl||photo||p?.avatar_url};
 }
 function nick(e,p){
   e.textContent=p.name;
   if(p.nickFrame&&p.nickFrame!=="none"&&window.getPlayerNickHtml)e.innerHTML=window.getPlayerNickHtml(p);
 }
 let dismissed="";
 function show(d,mode,photo){
   const u=user(),id=Number(d.id),own=id===Number(u?.pid),remove=mode==="remove",reply=mode==="reply",lock=["kiss","uxaj"].includes(mode);
   if(!u||!id||own!==(reply||lock||remove)||document.getElementById("jm-heart"))return;
   if(reply&&(!d.pending||!d.token))return;
   if(mode==="take"&&!canTake(d))return;
   const on=lock&&!d[mode==="kiss"?"kiss_blocked":"uxaj_locked"];
   const cost=lock?300:reply?Number(d.paid):price(d);
   const p=reply||remove?person(d.love_by,d.love_name,d.love_avatar):person(id,d.name,photo);
   const root=part(document.body,"dialog","jm-heart");root.id="jm-heart";
   const title=lock?(mode==="kiss"?"O‘pish":"Uxaj"):"I LOVE";
   root.setAttribute("aria-label",title);
   const close=()=>{if(reply)dismissed=d.token;root.remove()};
   const x=part(root,"button","jh-x","×");x.setAttribute("aria-label",window.JMLang.t("Yopish"));x.onclick=close;
   root.oncancel=e=>{e.preventDefault();close()};
   part(root,"h2","",title+(lock?"":" ♥"));
   const pic=part(root,"div","jh-pic",lock?(on?"🔒":"🔓"):p.emoji||"♥");
   if(!lock&&/^(https:|data:image\/)/.test(p.photo||"")){
     const img=part(pic,"img","");img.alt="";img.src=p.photo;img.onerror=()=>img.remove();
   }
   nick(part(root,"div","jh-name"),p);
   const desc=part(root,"div","jh-desc",lock?(on?window.JMLang.t("Qulflash"):window.JMLang.t("Qulfni ochish")):reply?"I LOVE oldi":remove?window.JMLang.t("Olib tashlash narxi"):window.JMLang.t("Olish narxi"));
   part(root,"strong","jh-price",money(cost));
   const err=part(root,"div","jh-error");err.setAttribute("role","alert");
   const buttons=part(root,"div","jh-buttons");
   const add=(label,action,fee,cls="")=>{
     const btn=part(buttons,"button",cls,label);
     btn.onclick=()=>once("heart",async()=>{
       if(!root.isConnected||user()!==u)return;
       if(!Number.isSafeInteger(fee)||fee<0||Number(u.hearts)<fee){err.textContent=window.JMLang.t("Bon yetmaydi");return}
       x.disabled=true;root.oncancel=e=>e.preventDefault();
       try{
         const r=await rpc(action,id,{p_price:fee,p_token:reply?d.token:null,p_on:lock?on:null});
         if(user()!==u){close();return}
         if(!accepted(r)||r.data.ok!==true||Number(r.data.charged)!==fee||!Number.isSafeInteger(r.data.balance)){
           err.textContent=({funds:"Bon yetmaydi",pending:"Javob kutilmoqda",locked:"Uxaj qulflangan",used:"Avval olgansiz",stale:"Profil o‘zgardi. Qayta oching"})[r?.data?.error]||"Server tasdiqlamadi. R17 ulanishini tekshiring";
           return;
         }
         u.hearts=r.data.balance;
         if(lock)u[mode==="kiss"?"kissBlocked":"uxajLocked"]=on;
         window.syncBalanceUI?.();window.scheduleSaveState?.();window.jmRefreshStats?.(d.name||u.name);
         if(action==="take"){
           buttons.remove();err.remove();desc.textContent="I LOVE oldingiz";return;
         }
         close();notify(lock?(on?window.JMLang.t("Qulflandi"):window.JMLang.t("Qulf ochildi")):remove?window.JMLang.t("Olib tashlandi"):action==="accept"?window.JMLang.t("Qabul qilindi"):window.JMLang.t("Rad etildi"));
       }catch{err.textContent=window.JMLang.t("Aloqa uzildi. Profilni tekshiring")}
       finally{x.disabled=false;root.oncancel=e=>{e.preventDefault();close()}}
     });
   };
   if(reply){add("Rad etish · "+money(cost+1),"reject",cost+1,"jh-no");add("Qabul qilish","accept",0)}
   else if(remove)add("Olib tashlash","remove",cost,"jh-no");
   else add(lock?(on?"Qulflash":"Qulfni ochish"):"Olish",mode,cost);
   root.showModal();
 }
 async function inbox(){
   const u=user();
   if(!u?.pid||document.querySelector('dialog[open],[id^="sw-q"]'))return;
   const d=await read(u.pid,"inbox");
   if(user()===u&&d?.pending&&d.token!==dismissed&&!document.hidden)show({...d,name:u.name},"reply");
 }
 return {once,accepted,amount,price,canTake,read,show,inbox,allowKiss,person,nick,money};
})();
