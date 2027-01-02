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
 let busy=false,batching=true;
 const volatile=new Map();
 const storageKey=pid=>"jm.r33.pending-gift."+pid;
 function read(pid){
  let p=volatile.get(pid);
  try{p=p||JSON.parse(localStorage.getItem(storageKey(pid)));}catch{}
  if(p&&typeof p==="object"&&typeof p.event==="string"&&
     /^[0-9a-f-]{36}$/i.test(p.event)&&typeof p.item==="string"&&
     (p.more===undefined||(Array.isArray(p.more)&&p.more.length<=99&&
       p.more.every(x=>typeof x==="string"&&/^[0-9a-f-]{36}$/i.test(x))))&&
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
   const call=p.more?.length?window.sb.rpc("jm_gift52_batch",{...args,p_more:p.more}):
     window.sb.rpc("jm_gift33_send",args);
   return await Promise.race([
    Promise.resolve(call),
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("timeout")),8000);})
   ]);
  }finally{clearTimeout(timer);}
 }
 async function send(item,targets,price,table,quantity=1){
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
  if(!old&&batching&&Number.isInteger(quantity)&&quantity>1){
    const cost=current.price*ids.length;
    const amount=Math.min(100,quantity,cost?Math.max(1,Math.floor(current.balance/cost)):100);
    if(amount>1)p.more=Array.from({length:amount-1},uuid);
  }
  if(!p.event||p.more?.some(id=>!id)){notify("Qurilmada xavfsiz yuborish ishlamayapti.");return null;}
  save(pid,p);busy=true;
  try{
   let data=null;
   for(let i=0;i<2;i++){
    if(!unchanged(key,pid))return null;
    try{
      const r=await request(key,p);
      if(!r.error&&r.data&&typeof r.data.ok==="boolean"){data=r.data;break;}
      if(r.error?.code==="PGRST202"&&p.more?.length&&!old&&i===0){
       // The new endpoint was definitely absent. Only submit the first intent.
       batching=false;delete p.more;save(pid,p);i=-1;continue;
      }
      if(!p.more?.length&&(r.error?.code==="PGRST202"||r.error?.code==="42883")){
       // RPC is not installed; no debit. Never return to the insecure old send.
       save(pid,null);notify("R33 SQL serverga hali o‘rnatilmagan.");return null;
      }
    }catch{}
    if(i===0)await new Promise(resolve=>setTimeout(resolve,300));
   }
   if(!data){notify("Natija tasdiqlanmadi. Yana bosing — takror yechilmaydi.");return null;}
   const confirmed=1+(p.more?.length||0);
   if(data.ok&&(String(data.event_id)!==p.event||
      (confirmed>1&&(data.quantity!==confirmed||data.balance==null||
       !Number.isSafeInteger(Number(data.balance))||Number(data.balance)<0)))){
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
   return {...data,quantity:confirmed};
  }finally{busy=false;}
 }
 return {send,limit:()=>batching?100:1};
})();

// R50. Only one purchase can use the current server balance at a time.
// Unsent intents are session-only. R33 retains the one uncertain receipt.
window.JMGiftFlow=(()=>{
 const waiting=[];
 // A tap is an intent. Only server receipts increase the confirmed total.
 let taps=0,paid=0,lastTap=-Infinity,hideTimer=0;
 let running=false,stopButton,frame=0,generation=0,submitted=0;
 const labels={
  uz:["Navbatni to‘xtatish","Navbat to‘ldi","Navbat to‘xtadi"],
  ru:["Остановить очередь","Очередь заполнена","Очередь остановлена"],
  en:["Stop queue","Queue full","Queue stopped"],
  tr:["Sırayı durdur","Sıra dolu","Sıra durdu"],
  az:["Növbəni dayandır","Növbə doludur","Növbə dayandı"],
  tg:["Қатъи навбат","Навбат пур аст","Навбат қатъ шуд"],
  ky:["Кезекти токтотуу","Кезек толду","Кезек токтоду"]
 };
 const words=()=>labels[window.JMLang?.code]||labels.uz;
 function paint(){
  if(frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;
   const left=waiting.length-submitted;
   if(!waiting.length&&(!paid||performance.now()-lastTap>=1200)){
    stopButton?.remove();stopButton=null;return;
   }
   if(!stopButton){
    stopButton=document.createElement('button');
    stopButton.type='button';
    stopButton.style.cssText='position:fixed;left:50%;transform:translateX(-50%);white-space:nowrap;bottom:47%;z-index:9200;background:#721637;color:white;border:1px solid #fff8;border-radius:18px;padding:6px 9px;font:600 12px system-ui';
    stopButton.onclick=()=>stop(true);
    document.body.appendChild(stopButton);
   }
   stopButton.setAttribute("aria-label",words()[0]);
   stopButton.disabled=left<=0;
   stopButton.style.pointerEvents=left>0?"auto":"none";
   stopButton.textContent='🎁 ×'+taps+'   ✓ '+paid+(left>0?'   ⏹':'');
   if(!waiting.length){
    clearTimeout(hideTimer);
    hideTimer=setTimeout(paint,1250);
   }
  });
 }
 function stop(report=false){
  generation++;
  const count=Math.max(0,waiting.length-submitted);
  waiting.length=0;submitted=0;taps=paid=0;paint();
  if(count&&report)window.showToast?.(words()[2]+' · '+count);
 }
 const room=()=>Number(window.GAME_STATE.activeTable);
 const owner=()=>String(window.GAME_STATE.currentUser.pid||window.GAME_STATE.currentUser.id);
 function valid(job){
  return job.generation===generation&&!document.hidden&&!window.JMRoom?.paused&&
   job.room===room()&&job.owner===owner()&&job.auth===window.__SHISHA_AUTH_KEY;
 }
 async function drain(){
  running=true;
  try{
   while(waiting.length){
    const job=waiting[0];
    if(!valid(job)){stop(true);break}
    const limit=job.key?window.JMGiftScore.limit():1;
    let n=1;
    while(n<limit&&n<waiting.length&&waiting[n].key===job.key&&valid(waiting[n]))n++;
    submitted=n;paint();
    const result=await job.run(()=>valid(job),n);
    submitted=0;
    if(waiting[0]!==job)continue;
    if(!result){stop(true);break}
    const used=result===true?1:result;
    if(!Number.isInteger(used)||used<1){stop(true);break}
    paid+=used;waiting.splice(0,Math.min(n,used));
    if(!waiting.length)lastTap=performance.now();
   }
  }catch(error){submitted=0;console.warn('Gift queue stopped',error);stop(true)}
  finally{running=false;paint()}
 }
 function add(run,key=null){
  if(waiting.length>=5000){window.showToast?.(words()[1]);return}
  const now=performance.now();
  if(!waiting.length&&now-lastTap>1200)taps=paid=0;
  taps++;lastTap=now;
  waiting.push({run,key,room:room(),owner:owner(),auth:window.__SHISHA_AUTH_KEY,generation});
  if(!running)void drain();
  else paint();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',()=>stop());
 // Pack v20 is shipped with the app. Never substitute a changed admin image.
 const image=id=>window.JM19_GIFTS?.find(x=>x.k==='gift'&&x.id===id)?.e;
 function wire(p){
  return p.kind==='gift'&&p.itemId&&p.e&&image(p.itemId)===p.e?
   {...p,e:'🎁',pack20:true}:p;
 }
 function receive(p,show){
  if(p.pack20!==true)return show(p);
  const table=room(),account=owner();
  const render=()=>{
   if(room()===table&&owner()===account)show({...p,e:image(p.itemId)||'🎁'});
  };
  if(window.JM19_GIFTS)render();
  else window.JMCatalog.loadPack().then(render,render);
 }
 return {add,stop,wire,receive};
})();
