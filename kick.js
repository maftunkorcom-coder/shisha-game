"use strict";
window.JMKick=(()=>{
 const me=()=>window.GAME_STATE?.currentUser,room=()=>Number(window.GAME_STATE?.activeTable);
 const toast=t=>window.showToast?.(t), now=()=>performance.now();
 let locks=new Map(),live=new Map(),owner=0,table=0,vip=false,loading=false,wake=0,again=false,last=-Infinity,paying=false;
 const messages={vip:"Faqat VIP o‘yinchilar uchun",pending:"Tepish allaqachon boshlangan",expired:"Vaqt tugadi yoki o‘yinchi qoldirildi",funds:"Bon yetmaydi",room:"Bir stolda emassiz",stale:"Narx o‘zgardi. Qayta oching"};
 const seconds=end=>Math.max(0,Math.ceil((end-now())/1000));
 function blocked(n){
   const s=owner===Number(me()?.pid)?seconds(locks.get(Number(n))||0):0;
   return s?"🚪🔒 "+String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"):"";
 }
 const rooms=()=>[...locks.keys()].filter(blocked);
 async function call(action,n=room(),id=null,price=null,token=null){
   const key=window.__SHISHA_AUTH_KEY;
   if(!key||!window.sb)throw Error("Serverga ulanishni kuting");
   const r=await window.sb.rpc("jm_kick17",{p_auth_key:key,p_action:action,p_room:n,p_target:id,p_price:price,p_token:token});
   if(key!==window.__SHISHA_AUTH_KEY||r.error||!r.data?.ok)throw Error(messages[r.data?.error]||"Tepish tasdiqlanmadi. Ulanishni tekshiring");
   return r.data;
 }
 function paint(){
   document.querySelectorAll("[data-kick-room]").forEach(el=>{
     const label=blocked(el.dataset.kickRoom);
     if(el.textContent!==label)el.textContent=label;
     el.hidden=!label;
   });
   document.querySelectorAll(".seat-card[data-pid]").forEach(card=>{
     const k=table===room()&&owner===Number(me()?.pid)&&live.get(Number(card.dataset.pid));
     const box=card.querySelector(".bo-avatar-box")||card;
     let btn=card.querySelector(".jk-clock");
     if(!k){btn?.remove();card.classList.remove("jk-live");return}
     if(!btn){
       btn=document.createElement("button");btn.className="jk-clock";btn.type="button";
       card.classList.add("jk-live");
     }
     if(btn.parentElement!==box)box.appendChild(btn);
     const label=String(seconds(k.end));
     if(btn.textContent!==label)btn.textContent=label;
     btn.dataset.token=k.token;btn.setAttribute("aria-label",label+" soniya · Qoldirish "+k.price+" ♥");
   });
 }
 async function refresh(){
   if(document.hidden||!me()?.pid||!window.__SHISHA_AUTH_KEY)return;
   if(loading){again=true;return}
   loading=true;const n=room(),pid=Number(me().pid),start=now();last=start;
   try{
     const d=await call("state",n);
     if(room()!==n||pid!==Number(me()?.pid))return;
     const before=rooms().join(",");
     owner=pid;table=n;vip=d.vip;
     locks=new Map(Object.entries(d.locks).map(([r,s])=>[Number(r),start+Number(s)*1000]));
     live=new Map(d.active.map(k=>[Number(k.id),{...k,end:start+Number(k.ms)}]));
     if(rooms().join(",")!==before)window.jmKickLenta?.();
     paint();
     clearTimeout(wake);wake=0;
     if(live.size)wake=setTimeout(refresh,Math.max(60,Math.min(...[...live.values()].map(k=>k.end))-now()+60));
     if(blocked(n)){
       const next=Number(d.room);
       if(next&&next!==n&&!blocked(next)){
         const r=await window.ShishaOnline.switchTable(next);
         if(r?.ok)toast(n+"-stoldan chiqarildingiz · "+blocked(n));
       }
     }
   }catch{}finally{loading=false;if(again){again=false;setTimeout(refresh,150)}}
 }
 function mark(el,n){el.className="jk-door";el.dataset.kickRoom=String(n);el.textContent=blocked(n);el.hidden=!el.textContent}
 function modal(k,save){
   if(document.getElementById("jk-dialog"))return;
   const u=me(),n=room(),dialog=document.createElement("dialog");dialog.id="jk-dialog";
   dialog.innerHTML='<div class="jk-icon"></div><h2></h2><p></p><strong></strong><div class="jk-actions"><button></button><button></button></div>';
   const [icon,name,desc,cost,actions]=dialog.children,[cancel,ok]=actions.children;
   icon.textContent=save?"🛡️":"🥾";name.textContent=k.name;
   desc.textContent=save?window.JMLang.t("O‘yinchini stolda qoldirasizmi?"):"30 soniyadan keyin o‘yinchini 15 daqiqaga stoldan chiqarasizmi?";
   cost.textContent=k.price+" ♥";cancel.textContent=save?window.JMLang.t("Yopish"):window.JMLang.t("Qoldirish");ok.textContent=save?window.JMLang.t("Qoldirish"):window.JMLang.t("Tepish");
   dialog.setAttribute("aria-label",desc.textContent);
   dialog.onclose=()=>dialog.remove();cancel.onclick=()=>dialog.close();
   dialog.oncancel=e=>{if(paying)e.preventDefault()};
   ok.onclick=async()=>{
     if(paying||!dialog.open)return;
     if(n!==room()||u!==me()||(save&&!seconds(k.end)))return dialog.close();
     paying=ok.disabled=cancel.disabled=true;
     try{
       const d=await call(save?"save":"kick",n,k.id,k.price,k.token);
       if(u!==me()||d.charged!==k.price||!Number.isSafeInteger(d.balance))throw Error("Balansni tekshiring");
       u.hearts=d.balance;window.syncBalanceUI?.();window.scheduleSaveState?.();
       dialog.close();
       if(room()===n){
         window.closeProfileModal?.();
         if(save)live.delete(k.id);
         window.__fxSend?.({kind:"kick-refresh"});paint();
       }
       toast(save?window.JMLang.t("O‘yinchi qoldirildi"):window.JMLang.t("Tepish boshlandi · 30 soniya"));
     }catch(e){desc.textContent=e.message}
     finally{paying=ok.disabled=cancel.disabled=false;refresh()}
   };
   document.body.appendChild(dialog);dialog.showModal();
 }
 async function open(id){
   const n=room();
   try{
     const d=await call("quote",n,Number(id));
     if(n===room())modal({...d,id:Number(id)},false);
   }catch(e){toast(e.message)}
 }
 document.addEventListener("click",e=>{
   const btn=e.target.closest?.(".jk-clock");if(!btn)return;
   e.stopImmediatePropagation();e.preventDefault();
   const c=btn.closest(".seat-card"),k=live.get(Number(c?.dataset.pid));
   if(!k||k.token!==btn.dataset.token||!seconds(k.end)||table!==room())return;
   if(!vip)return toast(messages.vip);
   modal({...k,name:c.dataset.name},true);
 },true);
 setInterval(()=>{
   if(document.hidden||!me()?.pid)return;
   if(live.size||locks.size)paint();
   for(const [n,end] of locks)if(!seconds(end))locks.delete(n);
   const elapsed=now()-last;
   if(!loading&&elapsed>=((table!==room()||owner!==Number(me()?.pid))?1800:(live.size||blocked(room()))?2000:7000))refresh();
 },250);
 document.addEventListener("visibilitychange",refresh);
 let signalTimer=0;
 return {open,blocked,rooms,mark,refresh,signal(){
   if(!signalTimer)signalTimer=setTimeout(()=>{signalTimer=0;refresh()},Math.max(25,500-(now()-last)));
 }};
})();
