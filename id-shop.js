"use strict";
window.JMIdShop=(()=>{
 const cache=new Map(),fmt=x=>Number(x).toLocaleString("ru-RU");
 const errors={auth:"O‘yinga qayta kiring",invalid:"101 dan boshlab raqam kiriting",taken:"Bu ID band",stale:"ID o‘zgardi. Qayta izlang",funds:"Bon yetarli emas"};
 async function call(p_action,p_num=null,extra={}){
  const key=window.__SHISHA_AUTH_KEY;
  if(!key||!window.sb)throw Error("Serverga ulanishni kuting");
  const {data,error}=await window.sb.rpc("jm_id20",{p_auth_key:key,p_action,p_num,...extra});
  if(error||!data||key!==window.__SHISHA_AUTH_KEY)throw Error("ID xizmatini tekshiring. Qayta izlang");
  if(data.error)throw Error(errors[data.error]||"Qayta urinib ko‘ring");
  return data;
 }
 const confirmed=new Map(),pending=new WeakMap();
 function label(id){
  let last;try{last=localStorage.getItem("jm28-display-"+id)}catch{}
  return "ID "+(confirmed.get(+id)??(last&&/^[1-9][0-9]*$/.test(last)?last:"—"));
 }
 async function badge(node,id,prefix="ID "){
  if(!node||!(Number(id)>0))return;
  const token={}; pending.set(node,token);
  for(let attempt=0;attempt<3;attempt++){
   if(pending.get(node)!==token)return;
   let entry=cache.get(+id);
   if(!entry||entry.until<Date.now()){
    entry={until:Date.now()+15000,value:call("display",+id)};
    cache.set(+id,entry);
   }
   try{
    const d=await entry.value;
    if(cache.get(+id)!==entry||pending.get(node)!==token)return;
    if(!/^[1-9][0-9]*$/.test(String(d.id)))throw Error("ID");
    confirmed.set(+id,d.id);
    try{localStorage.setItem("jm28-display-"+id,String(d.id))}catch{}
    node.textContent=prefix+d.id;
    return;
   }catch{
    if(cache.get(+id)===entry)cache.delete(+id);
    if(attempt<2)await new Promise(r=>setTimeout(r,800*(attempt+1)));
   }
  }
 }
 async function resolve(id){
  if(!Number.isSafeInteger(id)||id<1)return 0;
  return Number((await call("resolve",id)).owner);
 }
 async function mount(panel){
  const root=panel.lastElementChild;
  if(root.dataset.busy)return;
  root.innerHTML=`<style>
  .jm-id{color:#342748;font-size:13px;display:grid;gap:10px;padding-top:10px}
  .jm-id header{display:flex;justify-content:space-around;text-align:center;background:linear-gradient(115deg,#302047,#642e78);color:#fff;border-radius:16px;padding:14px 4px}
  .jm-id header div{width:49%;overflow-wrap:anywhere}.jm-id b{display:block;color:#ffe398;font-size:clamp(12px,3.7vw,17px)}
  .jm-id button,.jm-id input{padding:10px;border-radius:12px;font-weight:750}
  .jm-id button{background:#f1eafb;color:#582881}.jm-id button.primary{background:linear-gradient(120deg,#ffdf89,#ffbf52);color:#43274c}
  .jm-id button:disabled{opacity:.55}.jm-id input{font-size:16px;border:1px solid #d9c8ee;min-width:0;width:100%;background:white;color:#322341}
  </style><header><div>${window.JMLang.h("Eski ID")}<b>…</b></div><div>${window.JMLang.h("Yangi ID")}<b>…</b></div></header>
  <strong></strong><form style="display:flex;gap:6px"><input aria-label="${window.JMLang.h("Yangi ID")}" inputmode="numeric" placeholder="101 dan boshlab" required><button class="primary">${window.JMLang.h("Izlash")}</button></form>
  <div style="display:flex;gap:5px;flex-wrap:wrap">${[101,777,1234,2026,770077].map(n=>'<button>'+n+'</button>').join('')}</div>
  <small>3–15 xona · 500 ♥ dan. Maxsus raqamlar qimmatroq. Xariddan keyin oldingi chiroyli ID ishlamaydi va qayta sotilmaydi.</small>
  <output aria-live="polite">${window.JMLang.h("Tekshirilmoqda…")}</output><button hidden class="primary"></button>`;
  const [old,now]=root.querySelectorAll("b"),balance=root.querySelector("strong"),form=root.querySelector("form"),input=form.firstElementChild,out=root.querySelector("output"),buy=root.lastElementChild;
  function show(d){old.textContent=d.previous;now.textContent=d.current;balance.textContent="Balans · "+fmt(d.balance)+" ♥"}
  async function run(fn){
   if(root.dataset.busy)return;
   root.dataset.busy="1";buy.hidden=true;out.textContent=window.JMLang.t("Tekshirilmoqda…");
   const controls=root.querySelectorAll("input,button");controls.forEach(x=>x.disabled=true);
   try{await fn()}catch(e){out.textContent=e.message}finally{delete root.dataset.busy;controls.forEach(x=>x.disabled=false)}
  }
  input.oninput=()=>{buy.hidden=true;out.textContent=""};
  form.onsubmit=e=>{e.preventDefault();run(async()=>{
   const num=Number(input.value);
   if(!/^[1-9][0-9]{2,14}$/.test(input.value)||num<=100)throw Error("101 dan 15 xonagacha ID kiriting");
   const q=await call("quote",num);
   out.textContent=q.current+" → "+num+" · "+fmt(q.price)+" ♥";
   if(q.balance<q.price){out.textContent+=" · Bon yetarli emas";return}
   buy.textContent="Sotib olish · "+fmt(q.price)+" ♥";buy.hidden=false;
   buy.onclick=()=>run(async()=>{
    const d=await call("buy",num,{p_price:q.price,p_current:q.current});
    cache.clear();confirmed.clear();if(d.current&&window.GAME_STATE?.currentUser?.pid){const uid=window.GAME_STATE.currentUser.pid;confirmed.set(+uid,d.current);try{localStorage.setItem("jm28-display-"+uid,String(d.current))}catch{}}show(d);input.value="";out.textContent=window.JMLang.t("✓ Yangi ID faol");
    window.GAME_STATE.currentUser.hearts=d.balance;window.syncBalanceUI?.();window.scheduleSaveState?.();
   });
  })};
  for(const b of form.nextElementSibling.children)b.onclick=()=>{input.value=b.textContent;form.requestSubmit()};
  await run(async()=>{show(await call("me"));out.textContent=""});
 }
 return {mount,badge,resolve,label};
})();
