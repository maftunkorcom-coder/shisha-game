"use strict";
window.JMMail=(()=>{
 const me=()=>window.GAME_STATE?.currentUser, toast=s=>window.showToast?.(s);
 const warning="Yozishmalarni xavfsizlik uchun admin o‘qishi mumkin. Rasm va ovoz faqat suhbatdoshlarga ochiq. Shikoyat yuborilgan faylni admin tekshirishi mumkin. Media 10 kundan keyin o‘chadi.";
 const errors={funds:"2000 ♥ kerak",duplicate:"So‘rov allaqachon yuborilgan",friend:"Avval do‘stlashing",stale:"Javob berilgan",gone:"Fayl o‘chirilgan",size:"Fayl 1 MB dan katta",limit:"24 soatda 20 ta fayl yuborish mumkin",format:"Fayl formati mos emas"};
 async function call(p_cmd,args={}){
  const key=window.__SHISHA_AUTH_KEY;
  if(!key||!window.sb)throw Error("Serverga ulanishni kuting");
  const r=await window.sb.rpc("jm_mail17",{p_auth_key:key,p_cmd,...args});
  if(key!==window.__SHISHA_AUTH_KEY||r.error||!r.data||r.data.error||r.data.ok===false)
   throw Error(errors[r.data?.error]||"R17 xabarlar serverini tekshiring");
  return r.data;
 }
 async function reportCall(p_cmd,args={}){
   const key=window.__SHISHA_AUTH_KEY;
   if(!key||!window.sb)throw Error("Serverga ulanishni kuting");
   const r=await window.sb.rpc("jm_mail_report19",{p_auth_key:key,p_cmd,...args});
   if(key!==window.__SHISHA_AUTH_KEY||r.error||!r.data||r.data.error||r.data.ok===false)
     throw Error(r.data?.error==="gone"?"Fayl o‘chirilgan yoki muddati tugagan":"Media shikoyatini tekshirib bo‘lmadi · R19 SQL");
   return r.data;
 }
 function mediaNode(parent,r,play=false){
   if(!["image/jpeg",...types].includes(r.kind)||typeof r.data!=="string"||r.data.length>1398104)return;
   const img=r.kind==="image/jpeg",node=el(parent,img?"img":"audio",null,"jm-media");
   node.src="data:"+r.kind+";base64,"+r.data;
   node.draggable=false;node.oncontextmenu=e=>e.preventDefault();
   if(img){node.alt="Xabardagi rasm";node.loading="lazy";}
   else{node.controls=true;node.setAttribute("controlslist","nodownload");if(play)node.play().catch(()=>{});}
   return node;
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
   try{const r=await call("request",{p_peer:d.id});sync(r.balance);toast(window.JMLang.t("Do‘stlik so‘rovi yuborildi"));window.jmRefreshStats?.(d.name)}
   catch(e){toast(e.message)}
 }
 let checking=false,seenRefund=null,account;
 async function notice(){
  if(checking||!me()?.pid||document.hidden)return;
  checking=true;
  try{
   const pid=me().pid;
   if(account!==pid){account=pid;seenRefund=null}
   const d=await call("notice");
   void Ice26.alerts();
   if(pid!==me()?.pid)return;
   if(seenRefund!==null&&d.refund>seenRefund){sync(d.balance);if(window.GAME_STATE?.settings?.notifications!==false)toast("Do‘stlik rad etildi · "+(d.refund-seenRefund)*1500+window.JMLang.t(" ♥ qaytdi"))}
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
      JMIdShop.badge(el(row,"b",f.name+" · ID …"),f.id,f.name+" · ID ");
      el(row,"div",f.incoming?window.JMLang.t("Do‘stlik so‘rovi"):"Javob kutilmoqda · 2 000 ♥");
      if(f.incoming)for(const [a,label] of [["no","Rad etish"],["yes","Qabul qilish"]]){
       btn(row,label,async()=>{await call(a,{p_id:f.request});void Ice26.alerts();window.jmRefreshStats?.(f.name);await load()});
      }
    }
    for(const f of friends.values()){const b=btn(list,f.name+" · ID …",()=>{box.close();if(forChat)window.social.chat(f.id,f.name);else window.openOtherProfile(f.id,f.name,f.avatar)},"jm-person");b.dataset.icecount=f.id;JMIdShop.badge(b,f.id,f.name+" · ID ")} Ice26.paint();
    if(!list.childElementCount)el(list,"p",window.JMLang.t("Hali do‘st yo‘q"));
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
  el(box,"div",warning+window.JMLang.t(" Ovoz 60 soniyagacha. Kuniga 20 ta fayl, har biri 1 MB gacha."),"jm-privacy");
  const list=el(box,"div",null,"jm-thread"),tools=el(box,"div",null,"jm-tools");
  const text=el(tools,"input");text.maxLength=500;text.placeholder=window.JMLang.t("Xabar yozing…");
  let signature="",seq=0,depth=1,legacy=[],recording,stream,stopTimer,tickTimer,previewUrl,discard=false;
  const status=el(box,"div",null,"jm-rec-status");status.hidden=true;status.setAttribute("role","status");
  const clearPreview=()=>{if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}status.replaceChildren();status.hidden=true;};
  const stop=()=>{clearTimeout(stopTimer);clearInterval(tickTimer);if(recording?.state==="recording")recording.stop();stream?.getTracks().forEach(t=>t.stop());stream=null};
  const observer=new MutationObserver(()=>{if(!box.isConnected){discard=true;stop();clearPreview();box.querySelectorAll("audio").forEach(a=>a.pause());observer.disconnect()}});
  observer.observe(box.parentElement.parentElement,{childList:true});
  async function send(kind,body){
    if(!box.isConnected||!body)return;
    await call("send",{...peer,p_kind:kind,p_body:body,p_nonce:crypto.randomUUID()});
    if(kind==="text"&&text.value.trim()===body)text.value="";
    await load();list.scrollTop=list.scrollHeight;
  }
  async function upload(blob,confirmed=false){
   if(!blob||blob.size>1048576)throw Error(errors.size);
   if(!box.isConnected||(!confirmed&&!confirm(window.JMLang.t("Yuborasizmi? Fayl 10 kundan keyin o‘chadi."))))return;
   const data=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result.split(",")[1]);fr.onerror=()=>no(Error("O‘qib bo‘lmadi"));fr.readAsDataURL(blob)});
   await send(blob.type.split(";")[0],data);
  }
  const picker=el(box,"input");picker.type="file";picker.accept="image/jpeg,image/png,image/webp";picker.hidden=true;
  picker.onchange=async()=>{try{if(picker.files[0])await upload(await picture(picker.files[0]))}catch(e){toast(e.message)}finally{picker.value=""}};
  btn(tools,"📷",()=>picker.click()).setAttribute("aria-label",window.JMLang.t("Rasm tanlash"));
  const mic=btn(tools,"🎙️",async()=>{
    if(recording?.state==="recording"){stop();return;}
    const type=window.MediaRecorder&&types.find(t=>MediaRecorder.isTypeSupported(t));
    if(!type||!navigator.mediaDevices?.getUserMedia)return toast(window.JMLang.t("Bu qurilmada ovoz yozib bo‘lmaydi"));
    if(previewUrl&&!confirm(window.JMLang.t("Oldingi ovoz bekor qilinsinmi?")))return;
    clearPreview();discard=false;
    status.hidden=false;status.textContent=window.JMLang.t("Mikrofon ochilmoqda…");
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!box.isConnected){discard=true;stop();return;}
      const rec=recording=new MediaRecorder(stream,{mimeType:type,audioBitsPerSecond:48000}),parts=[];
      rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
      rec.onerror=()=>{discard=true;stop();clearPreview();toast(window.JMLang.t("Ovoz yozilmadi · Qayta urinib ko‘ring"))};
      rec.onstop=()=>{
        if(recording!==rec)return;
        stop();recording=null;mic.textContent="🎙️";mic.classList.remove("jm-recording");mic.setAttribute("aria-pressed","false");
        clearPreview();
        if(discard||!box.isConnected||!parts.length)return;
        const blob=new Blob(parts,{type});
        if(blob.size>1048576){toast(errors.size);return;}
        status.hidden=false;el(status,"b",window.JMLang.t("Ovoz tayyor · Eshitib ko‘ring"));
        const player=el(status,"audio");player.controls=true;player.setAttribute("controlslist","nodownload");previewUrl=URL.createObjectURL(blob);player.src=previewUrl;
        const actions=el(status,"div",null,"jm-rec-actions");
        btn(actions,window.JMLang.t("Yuborish"),async()=>{await upload(blob,true);clearPreview()});
        btn(actions,window.JMLang.t("Bekor qilish"),()=>{player.pause();clearPreview()});
      };
      rec.start(200);mic.textContent="⏹";mic.classList.add("jm-recording");mic.setAttribute("aria-pressed","true");
      status.replaceChildren();const line=el(status,"b","● Yozilmoqda 00:00 / 01:00","jm-record-label");
      const started=Date.now(),tick=()=>{const n=Math.min(60,Math.floor((Date.now()-started)/1000));line.textContent=window.JMLang.t("● Yozilmoqda ")+String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")+" / 01:00";};
      btn(status,window.JMLang.t("Bekor qilish"),()=>{discard=true;stop()});
      tickTimer=setInterval(tick,200);stopTimer=setTimeout(stop,60000);
    }catch{discard=true;stop();clearPreview();mic.classList.remove("jm-recording");toast(window.JMLang.t("Mikrofonga ruxsatni tekshiring"))}
  });
  mic.setAttribute("title",window.JMLang.t("60 soniyagacha"));
  mic.setAttribute("aria-label",window.JMLang.t("Ovoz yozish yoki to‘xtatish · 60 soniya"));
  mic.setAttribute("aria-pressed","false");
  const submit=btn(tools,"➤",()=>send("text",text.value.trim()));
  text.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)submit.click()};
  function row(m){
    const b=el(list,"div",null,m.mine?"jm-note mine":"jm-note");
    if(m.kind==="text")el(b,"div",m.body);
    else btn(b,m.kind==="image/jpeg"?window.JMLang.t("📷 Rasmni ochish"):window.JMLang.t("🎧 Ovozni ochish"),async button=>{
      const r=await call("media",{p_id:m.id});
      if(!button.isConnected||!["image/jpeg",...types].includes(r.kind))return;
      mediaNode(b,r,true);
      button.remove();
    });
    if(m.stamp)el(b,"small",fmt(m.stamp));
    if(m.mine&&m.id)btn(b,window.JMLang.t("O‘chirish"),async()=>{
      if(!confirm(window.JMLang.t("Ikkala tomondan o‘chirilsinmi?")))return;
      await call("delete",{p_id:m.id});b.remove();await load();
    },"jm-delete");
    if(!m.mine&&m.body)window.JMModeration.report(b,id,m.body);
    if(!m.mine&&m.kind!=="text"&&m.id)btn(b,window.JMLang.t("⚑ Shikoyat"),async button=>{
      if(!confirm(window.JMLang.t("Shu faylni admin tekshirishi uchun yuborasizmi? Admin faqat shikoyat qilingan faylni ko‘radi.")))return;
      await reportCall("report",{p_id:m.id});button.textContent=window.JMLang.t("✓ Shikoyat yuborildi");toast(window.JMLang.t("Shikoyat yuborildi"));
    },"jm-delete");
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
    if(document.hidden)return;const next=JSON.stringify([more,items]);if(next===signature)return;
    const bottom=!signature||list.scrollHeight-list.scrollTop-list.clientHeight<50,top=list.scrollTop;
    signature=next;list.replaceChildren();
    const received=items.filter(m=>!m.mine).at(-1);if(received&&!document.hidden)void Ice26.alerts(id,received.id);
    if(more)btn(list,window.JMLang.t("Avvalgi xabarlar"),async()=>{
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
  peer.placeholder=window.JMLang.t("O‘yinchi ID");peer.type="number";
  if(room){room.type="number";room.placeholder="Stol №"}
  let seq=0,before=null,query={},stack=[],reports=false;
  if(privateMode){
    const tabs=el(box,"div",null,"jm-report-tabs");
    btn(tabs,window.JMLang.t("Yozishmalar"),()=>{reports=false;before=null;stack=[];return load()});
    btn(tabs,window.JMLang.t("⚑ Media shikoyatlari"),()=>{reports=true;before=null;stack=[];return load()});
  }
  btn(filters,window.JMLang.t("Izlash"),()=>{
   query={p_peer:Number(peer.value)||null,p_room:Number(room?.value)||null};before=null;stack=[];return load();
  });
  const status=el(box,"p"),list=el(box,"div"),nav=el(box,"div");
  async function load(){
   if(!admin()||!box.isConnected)return;
   const t=++seq;
   try{
    const {items}=reports?await reportCall("list",{p_peer:query.p_peer??null,p_before:before}):await call(privateMode?"private":"public",{...query,p_before:before});
    if(!box.isConnected||t!==seq||!admin())return;
    status.textContent=(reports?window.JMLang.t("Shikoyat qilingan media · 10 kun"):privateMode?window.JMLang.t("Xabarlar"):window.JMLang.t("Stol chatlari · 24 soat"))+" · "+items.length;
    list.replaceChildren();nav.replaceChildren();
    for(const m of items){
     const row=el(list,"div",null,"jm-record");
     const target=m.b?(m.recipient||"")+" #"+m.b:"Hamma";
     el(row,"b",(m.sender||"Stol")+" #"+(m.a||"—")+" → "+target);
     el(row,"p",m.body??(m.kind==="image/jpeg"?"📷 Rasm":"🎙 Ovozli xabar"));
     el(row,"small",(m.room?window.JMLang.t("Stol ")+m.room+" · ":"")+fmt(m.stamp));
     if(reports){
       el(row,"small",window.JMLang.t(" · Shikoyat qilgan ID ")+m.reporter);
       btn(row,m.kind==="image/jpeg"?window.JMLang.t("📷 Rasmni ko‘rish"):window.JMLang.t("🎧 Ovozni eshitish"),async button=>{
         const r=await reportCall("media",{p_id:m.id});
         if(!button.isConnected||!admin())return;
         if(mediaNode(row,r))button.remove();
       });
       btn(row,window.JMLang.t("Tekshirildi"),async()=>{if(confirm(window.JMLang.t("Shikoyat yopilsinmi?"))){await reportCall("resolve",{p_id:m.id});await load()}});
     }else if(m.removed)el(row,"small",window.JMLang.t(" · O‘chirilgan"));
     else if(!privateMode)btn(row,window.JMLang.t("O‘chirish"),async()=>{
       if(!confirm(window.JMLang.t("Stol chatidan o‘chirilsinmi?")))return;
       await window.JMModeration.erase(m.room,m.mid);
       await call("hide",{p_id:m.id});await load();
     });
    }
    if(stack.length)btn(nav,window.JMLang.t("‹ Yangiroq"),()=>{before=stack.pop();return load()});
    if(items.length===50)btn(nav,"Oldingi 50 ›",()=>{stack.push(before);before=items.at(-1).id;return load()});
   }catch(e){status.textContent=e.message}
  }
  load();watch(box,async()=>{if(!before&&!reports)await load()},10000);
 }
 return {archive,request,thread,contacts,notice,status:id=>call("status",{p_peer:id}).catch(()=>null)};
})();

window.Ice26=(()=>{
 let state={},owner,serial=0,last={},ratings=new Map();
 async function rpc(p_op,p_peer=null,p_last=null){
  const p_auth_key=window.__SHISHA_AUTH_KEY;
  if(!p_auth_key)throw Error();
  const r=await window.sb.rpc("jm_profile26",{p_auth_key,p_op,p_peer,p_last});
  if(r.error||!r.data||p_auth_key!==window.__SHISHA_AUTH_KEY)throw Error();
  return r.data;
 }
 function reset(){
  const pid=window.GAME_STATE?.currentUser?.pid;
  if(owner!==pid){owner=pid;state={};last={};ratings.clear();serial++;document.querySelector("#iceAlerts")?.remove()}
 }
 function paint(){
  document.querySelectorAll("[data-icecount]").forEach(b=>{
   const key=b.dataset.icecount,n=state[key]||state.unread?.[key]||0;
   if(n)b.dataset.badge=n>99?"99+":n;else delete b.dataset.badge;
  });
 }
 function popup(key,event){
  if(!event||event.id<=(last[key]||0))return;
  last[key]=event.id;
  if(window.GAME_STATE.settings?.notifications===false)return;
  let root=document.getElementById("iceAlerts");
  if(!root){root=document.createElement("aside");root.id="iceAlerts";root.setAttribute("aria-live","polite");document.body.append(root)}
  root.querySelector("."+key)?.remove();
  const b=document.createElement("button");b.className=key;
  b.textContent=(key==="msg"?"💬 "+event.name+window.JMLang.t(" xabar yubordi"):"👥 Do‘stlik taklifi keldi · "+event.name);
  b.onclick=()=>{b.remove();if(key==="msg")window.social.chat(event.peer,event.name);else window.social.friends()};
  root.append(b);setTimeout(()=>b.remove(),6500);
 }
 async function alerts(peer,id){
  reset();const seq=++serial;
  try{
   const r=await rpc(id?"read":"alerts",peer,id);
   reset();if(seq!==serial)return;
   state=r;paint();
   for(const key of ["request","msg"])if(r[key])popup(key,r[key]);else document.querySelector("#iceAlerts ."+key)?.remove();
  }catch{}
 }
 function like(b,id,own){
  reset();b.dataset.vote=id;b.title=own?window.JMLang.t("Profil baholari"):window.JMLang.t("Profilga baho berish");
  function render(){
   const v=ratings.get(id);
   [b,...document.querySelectorAll('[data-vote="'+id+'"]')].forEach(el=>{
    el.textContent="👍 "+(v?.n??"…");el.disabled=own||!!v?.busy;
    el.setAttribute("aria-pressed",String(!!v?.liked));
   });
  }
  async function change(op){
   const v=ratings.get(id);if(v?.busy)return;
   ratings.set(id,{...v,busy:true});render();
   try{ratings.set(id,await rpc(op,id))}
   catch{ratings.set(id,v||{n:"–"});if(op!=="get")window.showToast?.(window.JMLang.t("Profil serverini tekshiring"))}
   render();
  }
  b.onclick=()=>change(ratings.get(id)?.liked?"unlike":"like");
  render();if(id&&(!ratings.has(id)||!document.querySelector('[data-vote="'+id+'"]')))change("get");
 }
 return {alerts,like,paint};
})();
