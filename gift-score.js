"use strict";
// R33. The server owns a gift's debit and daily score.
// A lost response is retried with the exact same event id; never debit on the client.
window.JMGiftScore=(()=>{
 const state=()=>window.GAME_STATE?.currentUser;
 const num=x=>Number(String(x??"").replace(/^p-/,""));
 const safeId=x=>Number.isSafeInteger(x)&&x>0;
 const msg={
   invalid_request:"Sovg‘a ma’lumotini tekshiring.",
   invalid_auth:"O‘yinga qayta kiring.",
   invalid_catalog:"Sovg‘a narxini admin tekshirishi kerak.",
   gift_missing:"Sovg‘a o‘zgargan. Ro‘yxatni qayta oching.",
   table_changed:"Stol yoki o‘yinchi o‘zgargan. Qayta tanlang.",
   price_changed:"Narx o‘zgargan. Sovg‘alar ro‘yxatini qayta oching.",
   gift_locked:"Sovg‘a hali qulflangan.",
   kiss_blocked:"O‘pish qulflangan.",
   insufficient_bon:"Bon yetmaydi.",
   balance_changed:"Balans yangilandi. Hozircha Bon yechilmadi; qayta tanlang.",
   event_conflict:"Oldingi so‘rov mos kelmadi. Qayta tekshiring."
 };
 let busy=false;
 const volatile=new Map();
 const storageKey=pid=>"jm.r33.pending-gift."+pid;
 function read(pid){
  let p=volatile.get(pid);
  try{p=p||JSON.parse(localStorage.getItem(storageKey(pid)));}catch{}
  if(p&&typeof p==="object"&&typeof p.event==="string"&&
     /^[0-9a-f-]{36}$/i.test(p.event)&&typeof p.item==="string"&&
     p.item.length<=200&&Array.isArray(p.targets)&&p.targets.length>=1&&p.targets.length<=12&&
     p.targets.every(safeId)&&new Set(p.targets).size===p.targets.length&&
     Number.isSafeInteger(p.price)&&p.price>=0&&Number.isSafeInteger(p.balance)&&p.balance>=0&&Number.isSafeInteger(p.table)&&p.table>=1&&p.table<=600){
    return p;
  }
  return null;
 }
 function save(pid,p){
  if(p)volatile.set(pid,p);else volatile.delete(pid);
  try{if(p)localStorage.setItem(storageKey(pid),JSON.stringify(p));else localStorage.removeItem(storageKey(pid));}catch{}
 }
 const uuid=()=>{
  if(globalThis.crypto?.randomUUID)return crypto.randomUUID();
  if(!globalThis.crypto?.getRandomValues)return null;
  const a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;
  const h=[...a].map(n=>n.toString(16).padStart(2,"0")).join("");
  return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);
 };
 const same=(p,q)=>p.item===q.item&&p.price===q.price&&p.table===q.table&&
                      p.targets.join(",")===q.targets.join(",");
 function unchanged(key,pid){return key===window.__SHISHA_AUTH_KEY&&num(state()?.pid)===pid;}
 const notify=t=>window.showToast?.(t);
 function balance(d,key,pid){
  const b=Number(d?.balance);
  if(d?.balance==null||!Number.isSafeInteger(b)||b<0||!unchanged(key,pid))return;
  const u=state();
  u.hearts=b;u.hasServerBalance=true;
  if(!d.ok)window.jmResetBalanceSample?.();
  window.syncBalanceUI?.();window.scheduleSaveState?.();
 }
 async function request(key,p){
  const args={p_auth_key:key,p_event_id:p.event,p_item_id:p.item,p_targets:p.targets,
              p_table:p.table,p_expected_price:p.price,p_client_balance:p.balance};
  let timer;
  try{
   const call=window.sb.rpc("jm_gift33_send",args);
   return await Promise.race([
    Promise.resolve(call),
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("timeout")),8000);})
   ]);
  }finally{clearTimeout(timer);}
 }
 async function send(item,targets,price,table){
  if(busy){notify(window.JMLang.t("Oldingi sovg‘a yuborilmoqda…"));return null;}
  const key=window.__SHISHA_AUTH_KEY,pid=num(state()?.pid);
  if(!key||!safeId(pid)||!window.sb){notify(window.JMLang.t("Serverga ulanishni kuting."));return null;}
  const ids=targets.map(num).sort((a,b)=>a-b);
  const current={item:String(item?.id||""),targets:ids,price:Number(price),table:Number(table),balance:Number(state()?.hearts)};
  if(!current.item||current.item.length>200||!ids.length||ids.length>12||
     ids.some(x=>!safeId(x))||new Set(ids).size!==ids.length||
     !Number.isSafeInteger(current.price)||current.price<0||!Number.isSafeInteger(current.price*ids.length)||
     !Number.isSafeInteger(current.balance)||current.balance<0||
     !Number.isSafeInteger(current.table)||current.table<1||current.table>600){
    notify(msg.invalid_request);return null;
  }
  const old=read(pid);
  const other=!!old&&!same(old,current);
  const p=old||{...current,event:uuid()};
  if(!p.event){notify("Qurilmada xavfsiz yuborish ishlamayapti.");return null;}
  save(pid,p);busy=true;
  try{
   let data=null;
   for(let i=0;i<2;i++){
    if(!unchanged(key,pid))return null;
    try{
      const r=await request(key,p);
      if(!r.error&&r.data&&typeof r.data.ok==="boolean"){data=r.data;break;}
      if(r.error?.code==="PGRST202"||r.error?.code==="42883"){
       // RPC is not installed; no debit. Never return to the insecure old send.
       save(pid,null);notify("R33 SQL serverga hali o‘rnatilmagan.");return null;
      }
    }catch{}
    if(i===0)await new Promise(resolve=>setTimeout(resolve,300));
   }
   if(!data){notify("Natija tasdiqlanmadi. Yana bosing — takror yechilmaydi.");return null;}
   if(data.ok&&String(data.event_id)!==p.event){
    notify(window.JMLang.t("Server natijasi tekshirilmadi."));return null;
   }
   save(pid,null);
   balance(data,key,pid);
   if(!unchanged(key,pid))return null;
   if(other){
    notify(data.ok?"Oldingi sovg‘a tasdiqlandi. Yangi sovg‘ani qayta tanlang.":
                  "Oldingi sovg‘a yuborilmadi. Yangi sovg‘ani qayta tanlang.");
    return null;
   }
   if(!data.ok){notify(msg[data.error]||"Sovg‘a yuborilmadi.");return null;}
   return data;
  }finally{busy=false;}
 }
 return {send};
})();
