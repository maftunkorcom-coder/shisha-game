"use strict";
window.JMMail=(()=>{
 const me=()=>window.GAME_STATE?.currentUser, toast=s=>window.showToast?.(s);
 const warning="Yozishmalarni xavfsizlik uchun admin o‘qishi mumkin. Rasm va ovoz faqat suhbatdoshlarga ochiq, 10 kundan keyin o‘chadi.";
 const errors={funds:"2000 ♥ kerak",duplicate:"So‘rov allaqachon yuborilgan",friend:"Avval do‘stlashing",stale:"Javob berilgan",gone:"Fayl o‘chirilgan",size:"Fayl 1 MB dan katta",limit:"24 soatda 20 ta fayl yuborish mumkin",format:"Fayl formati mos emas"};
 async function call(p_cmd,args={}){
  const key=window.__SHISHA_AUTH_KEY;
  if(!key||!window.sb)throw Error("Serverga ulanishni kuting");
  const r=await window.sb.rpc("jm_mail17",{p_auth_key:key,p_cmd,...args});
  if(key!==window.__SHISHA_AUTH_KEY||r.error||!r.data||r.data.error||r.data.ok===false)
   throw Error(errors[r.data?.error]||"R17 xabarlar serverini tekshiring");
  return r.data;
 }
 function el(p,tag,text,cls=""){
  const b=p.appendChild(document.createElement(tag));b.className=cls;if(text!=null)b.textContent=text;return b;
 }
 function btn(p,text,fn,cls=""){
  const b=el(p,"button",text,cls);b.type="button";
  b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn(b)}catch(e){toast(e.message)}finally{b.disabled=false}};
  return b;
 }
 function watch(box,fn,delay){
  const timer=setInterval(()=>{if(!box.isConnected)clearInterval(timer);else if(!document.hidden)fn().catch(e=>toast(e.message))},delay);
 }
 const fmt=t=>new Date(t).toLocaleString("uz-UZ",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
 const sync=n=>{if(Number.isSafeInteger(n)&&n>=0){me().hearts=n;window.syncBalanceUI?.();window.scheduleSaveState?.()}};
 async function request(d){
   if(!d.id||!(Number(me()?.hearts)>=2000))return toast("Do‘stlashish uchun 2 000 ♥ kerak");
   if(!confirm(d.name+" bilan do‘stlashish uchun 2 000 ♥ yechiladi. Rad etilsa 1 500 ♥ qaytadi. Yuborasizmi?"))return;
   try{const r=await call("request",{p_peer:d.id});sync(r.balance);toast("Do‘stlik so‘rovi yuborildi");window.jmRefreshStats?.(d.name)}
   catch(e){toast(e.message)}
 }
 let checking=false,notified="",seenRefund=null,account;
 async function notice(){
  if(checking||!me()?.pid||document.hidden)return;
  checking=true;
  try{
   const pid=me().pid;
   if(account!==pid){account=pid;notified="";seenRefund=null}
   const d=await call("notice");
   if(pid!==me()?.pid)return;
   if(d.waiting&&notified!==d.waiting){notified=d.waiting;toast("Do‘stlik so‘rovi · Profil → Do‘stlar")}
   if(seenRefund!==null&&d.refund>seenRefund){sync(d.balance);toast("Do‘stlik rad etildi · "+(d.refund-seenRefund)*1500+" ♥ qaytdi")}
   seenRefund=d.refund;
  }catch{}finally{checking=false}
 }
 async function contacts(box,forChat){
  box.classList.add("jm-mail");
  const list=el(box,"div"),old=await window.sb.rpc("shisha_my_friends",{p_auth_key:window.__SHISHA_AUTH_KEY});
  let sig,seq=0;
  async function load(){
    const i=++seq;let data;
    try{data=(await call("contacts")).items}catch(e){if(!old.data)throw e;data=[]}
    if(!box.isConnected||i!==seq)return;
    const key=JSON.stringify(data);if(key===sig)return;sig=key;
    const friends=new Map((Array.isArray(old.data)?old.data:[]).map(f=>[Number(f.id),f]));
    list.replaceChildren();
    for(const f of data){
      if(f.status==="yes"){friends.set(Number(f.id),f);continue}
      const row=el(list,"div",null,"jm-note");
      el(row,"b",f.name+" · ID "+f.id);
      el(row,"div",f.incoming?"Do‘stlik so‘rovi":"Javob kutilmoqda · 2 000 ♥");
      if(f.incoming)for(const [a,label] of [["no","Rad etish"],["yes","Qabul qilish"]]){
       btn(row,label,async()=>{await call(a,{p_id:f.request});window.jmRefreshStats?.(f.name);await load()});
      }
    }
    for(const f of friends.values())btn(list,f.name+" · ID "+f.id,()=>{box.close();if(forChat)window.social.chat(f.id,f.name);else window.openOtherProfile(f.id,f.name,f.avatar)},"jm-person");
    if(!list.childElementCount)el(list,"p","Hali do‘st yo‘q");
  }
  await load();watch(box,load,8000);
 }
 const types=["audio/webm","audio/mp4","audio/ogg"];
 async function picture(file){
   if(!file||file.size>16*1024*1024||!/^image\/(jpeg|webp|png)$/i.test(file.type))throw Error("JPG, PNG yoki WebP tanlang (16 MB gacha)");
   const im=await createImageBitmap(file);
   const c=document.createElement("canvas"),s=Math.min(1,1280/Math.max(im.width,im.height));
   c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
   c.getContext("2d").drawImage(im,0,0,c.width,c.height);im.close();
   return new Promise(resolve=>c.toBlob(resolve,"image/jpeg",.78));
 }
 async function thread(box,id){
  box.classList.add("jm-mail");const peer={p_peer:id};
  el(box,"div",warning+" Ovoz 60 soniyagacha. Kuniga 20 ta fayl, har biri 1 MB gacha.","jm-privacy");
  const list=el(box,"div",null,"jm-thread"),tools=el(box,"div",null,"jm-tools");
  const text=el(tools,"input");text.maxLength=500;text.placeholder="Xabar yozing…";
  let signature="",seq=0,depth=1,legacy=[],recording,stream,stopTimer;
  const stop=()=>{clearTimeout(stopTimer);if(recording?.state==="recording")recording.stop();stream?.getTracks().forEach(t=>t.stop())};
  const observer=new MutationObserver(()=>{if(!box.isConnected){stop();box.querySelectorAll("audio").forEach(a=>a.pause());observer.disconnect()}});
  observer.observe(box.parentElement.parentElement,{childList:true});
  async function send(kind,body){
    if(!box.isConnected||!body)return;
    await call("send",{...peer,p_kind:kind,p_body:body,p_nonce:crypto.randomUUID()});
    if(kind==="text"&&text.value.trim()===body)text.value="";
    await load();list.scrollTop=list.scrollHeight;
  }
  async function upload(blob){
   if(!blob||blob.size>1048576)throw Error(errors.size);
   if(!box.isConnected||!confirm("Yuborasizmi? Fayl 10 kundan keyin o‘chadi."))return;
   const data=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result.split(",")[1]);fr.onerror=()=>no(Error("O‘qib bo‘lmadi"));fr.readAsDataURL(blob)});
   await send(blob.type.split(";")[0],data);
  }
  const picker=el(box,"input");picker.type="file";picker.accept="image/jpeg,image/png,image/webp";picker.hidden=true;
  picker.onchange=async()=>{try{if(picker.files[0])await upload(await picture(picker.files[0]))}catch(e){toast(e.message)}finally{picker.value=""}};
  btn(tools,"📷",()=>picker.click()).setAttribute("aria-label","Rasm tanlash");
  const mic=btn(tools,"🎙️",async()=>{
    if(recording?.state==="recording")return stop();
    const type=window.MediaRecorder&&types.find(t=>MediaRecorder.isTypeSupported(t));
    if(!type||!navigator.mediaDevices?.getUserMedia)return toast("Bu qurilmada ovoz yozib bo‘lmaydi");
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!box.isConnected)return stop();
      const rec=recording=new MediaRecorder(stream,{mimeType:type,audioBitsPerSecond:48000}),parts=[];
      rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
      rec.onstop=()=>{if(recording!==rec)return;stop();mic.textContent="🎙️";if(parts.length)upload(new Blob(parts,{type})).catch(e=>toast(e.message))};
      rec.start();mic.textContent="⏹";stopTimer=setTimeout(stop,60000);
    }catch{stop();toast("Mikrofonga ruxsatni tekshiring")}
  });
  mic.setAttribute("title","60 soniyagacha");
  mic.setAttribute("aria-label","Ovoz yozish yoki to‘xtatish · 60 soniya");
  const submit=btn(tools,"➤",()=>send("text",text.value.trim()));
  text.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)submit.click()};
  function row(m){
    const b=el(list,"div",null,m.mine?"jm-note mine":"jm-note");
    if(m.kind==="text")el(b,"div",m.body);
    else btn(b,m.kind==="image/jpeg"?"📷 Rasmni ochish":"🎧 Ovozni ochish",async button=>{
      const r=await call("media",{p_id:m.id});
      if(!button.isConnected||!["image/jpeg",...types].includes(r.kind))return;
      const img=r.kind==="image/jpeg",node=el(b,img?"img":"audio");
      node.src="data:"+r.kind+";base64,"+r.data;node.draggable=false;node.oncontextmenu=e=>e.preventDefault();
      if(!img){node.controls=true;node.setAttribute("controlslist","nodownload");node.play().catch(()=>{})}
      button.remove();
    });
    if(m.stamp)el(b,"small",fmt(m.stamp));
    if(m.mine&&m.id)btn(b,"O‘chirish",async()=>{
      if(!confirm("Ikkala tomondan o‘chirilsinmi?"))return;
      await call("delete",{p_id:m.id});b.remove();await load();
    },"jm-delete");
    if(!m.mine&&m.body)window.JMModeration.report(b,id,m.body);
  }
  async function load(){
    const ticket=++seq;
    let items=[],more=false;
    for(let page=0;page<depth;page++){
      const result=await call("thread",{...peer,p_before:items[0]?.id??null});
      if(!box.isConnected||ticket!==seq)return;
      items=result.items.concat(items);more=result.items.length===40;
      if(!more)break;
    }
    if(!box.isConnected||seq!==ticket)return;
    const next=JSON.stringify([more,items]);if(next===signature)return;
    const bottom=!signature||list.scrollHeight-list.scrollTop-list.clientHeight<50,top=list.scrollTop;
    signature=next;list.replaceChildren();
    if(more)btn(list,"Avvalgi xabarlar",async()=>{
      const h=list.scrollHeight;depth++;await load();list.scrollTop=list.scrollHeight-h;
    });
    else legacy.forEach(row);
    items.forEach(row);list.scrollTop=bottom?list.scrollHeight:top;
  }
  const past=await window.sb.rpc("shisha_msgs",{p_auth_key:window.__SHISHA_AUTH_KEY,p_other:id});
  if(Array.isArray(past.data))legacy=past.data.map(m=>({mine:m.mine,kind:"text",body:m.text}));
  await load();watch(box,load,6000);
 }
 function archive(box,privateMode){
  const admin=()=>window.GAME_STATE?.isAdmin===true&&window.ShishaOnline?.serverAdmin?.()===true;
  if(!admin())return;
  box.classList.add("jm-archive");
  const filters=el(box,"div"),peer=el(filters,"input"),room=privateMode?null:el(filters,"input");
  peer.placeholder="O‘yinchi ID";peer.type="number";
  if(room){room.type="number";room.placeholder="Stol №"}
  let seq=0,before=null,query={},stack=[];
  btn(filters,"Izlash",()=>{
   query={p_peer:Number(peer.value)||null,p_room:Number(room?.value)||null};before=null;stack=[];return load();
  });
  const status=el(box,"p"),list=el(box,"div"),nav=el(box,"div");
  async function load(){
   if(!admin()||!box.isConnected)return;
   const t=++seq;
   try{
    const {items}=await call(privateMode?"private":"public",{...query,p_before:before});
    if(!box.isConnected||t!==seq||!admin())return;
    status.textContent=(privateMode?"Xabarlar":"Stol chatlari · 24 soat")+" · "+items.length;
    list.replaceChildren();nav.replaceChildren();
    for(const m of items){
     const row=el(list,"div",null,"jm-record");
     const target=m.b?(m.recipient||"")+" #"+m.b:"Hamma";
     el(row,"b",(m.sender||"Stol")+" #"+(m.a||"—")+" → "+target);
     el(row,"p",m.body??(m.kind==="image/jpeg"?"📷 Rasm":"🎙 Ovozli xabar"));
     el(row,"small",(m.room?"Stol "+m.room+" · ":"")+fmt(m.stamp));
     if(m.removed)el(row,"small"," · O‘chirilgan");
     else if(!privateMode)btn(row,"O‘chirish",async()=>{
       if(!confirm("Stol chatidan o‘chirilsinmi?"))return;
       await window.JMModeration.erase(m.room,m.mid);
       await call("hide",{p_id:m.id});await load();
     });
    }
    if(stack.length)btn(nav,"‹ Yangiroq",()=>{before=stack.pop();return load()});
    if(items.length===50)btn(nav,"Oldingi 50 ›",()=>{stack.push(before);before=items.at(-1).id;return load()});
   }catch(e){status.textContent=e.message}
  }
  load();watch(box,async()=>{if(!before)await load()},10000);
 }
 return {archive,request,thread,contacts,notice,status:id=>call("status",{p_peer:id}).catch(()=>null)};
})();
