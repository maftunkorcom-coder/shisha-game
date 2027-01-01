"use strict";
window.JMTableChat=(()=>{
 const room=()=>Number(window.GAME_STATE?.activeTable), say=t=>window.showToast?.(t);
 const langs={uz:"O‘zbek",ru:"Русский",tr:"Türkçe",az:"Azərbaycanca",tg:"Тоҷикӣ",en:"English",ky:"Кыргызча"};
 const labels={uz:"Tarjima",ru:"Перевести",tr:"Çevir",az:"Tərcümə",tg:"Тарҷума",en:"Translate",ky:"Которуу"};
 const el=(p,tag,cls,text)=>{const e=p.appendChild(document.createElement(tag));e.className=cls;if(text!=null)e.textContent=text;if(tag==="button")e.type="button";return e};
 let lang=(window.Telegram?.WebApp?.initDataUnsafe?.user?.language_code||navigator.language||"uz").split("-")[0];
 try{lang=localStorage.getItem("jm-chat-lang")||lang}catch{}
 if(!Object.hasOwn(langs,lang))lang="uz";
 const types=["audio/webm","audio/mp4","audio/ogg"];
 async function rpc(p_cmd,params){
  const r=await window.sb.rpc("jm_room17",{p_auth_key:window.__SHISHA_AUTH_KEY,p_cmd,p_room:room(),...params});
  if(r.error||!r.data||r.data.error)throw Error("Server javob bermadi");
  return r.data;
 }
 const consentCopy={
  uz:["Tarjimaga ruxsat","Shu xabarning matni tarjima uchun Lara xizmatiga yuborilishi mumkin. Ism, ID va boshqa profil ma’lumotlari yuborilmaydi. Shaxsiy ma’lumot yozilgan xabarga ruxsat bermang.","Ruxsat berish","Ruxsatni bekor qilish","Saqlangan","Muallif hali tarjimaga ruxsat bermagan."],
  ru:["Разрешение перевода","Текст этого сообщения может быть отправлен сервису Lara для перевода. Имя, ID и данные профиля не отправляются. Не разрешайте перевод сообщений с личными данными.","Разрешить","Отозвать разрешение","Сохранено","Автор пока не разрешил перевод."],
  tr:["Çeviri izni","Bu mesajın metni çeviri için Lara hizmetine gönderilebilir. Ad, kimlik ve profil verileri gönderilmez. Kişisel bilgi içeren mesajlara izin vermeyin.","İzin ver","İzni kaldır","Kaydedildi","Yazar çeviriye henüz izin vermedi."],
  az:["Tərcümə icazəsi","Bu mesajın mətni tərcümə üçün Lara xidmətinə göndərilə bilər. Ad, ID və profil məlumatları göndərilmir. Şəxsi məlumat olan mesajlara icazə verməyin.","İcazə ver","İcazəni ləğv et","Saxlanıldı","Müəllif hələ tərcüməyə icazə verməyib."],
  tg:["Иҷозати тарҷума","Матни ин паём метавонад барои тарҷума ба Lara фиристода шавад. Ном, ID ва маълумоти профил фиристода намешаванд. Ба паёмҳои дорои маълумоти шахсӣ иҷозат надиҳед.","Иҷозат додан","Бекор кардани иҷозат","Сабт шуд","Муаллиф ҳанӯз иҷозати тарҷума надодааст."],
  ky:["Которууга уруксат","Бул билдирүүнүн тексти которуу үчүн Lara кызматына жөнөтүлүшү мүмкүн. Аты, ID жана профиль маалыматы жөнөтүлбөйт. Жеке маалымат камтылган билдирүүлөргө уруксат бербеңиз.","Уруксат берүү","Уруксатты жокко чыгаруу","Сакталды","Автор которууга азырынча уруксат берген жок."],
  en:["Translation permission","This message’s text may be sent to Lara for translation. Your name, ID and profile fields will not be sent. Do not allow translation of messages containing personal information.","Allow","Revoke permission","Saved","The sender has not allowed translation yet."]
 };
 function consentDialog(m){
  const n=room(),copy=consentCopy[lang],d=sheet(copy[0]);
  el(d,"p","jt-info",copy[1]);
  const allow=el(d,"button","jt-main",copy[2]);
  const revoke=el(d,"button","jt-main",copy[3]);
  const info=el(d,"p","jt-info","");
  const save=async value=>{
   if(n!==room())return d.close();
   allow.disabled=revoke.disabled=true;
   try{
    const r=await window.sb.rpc("jm_lara41_consent",{
     p_auth_key:window.__SHISHA_AUTH_KEY,p_room:n,p_mid:String(m.id),p_allow:value
    });
    if(r.error||typeof r.data?.allowed!=="boolean")throw Error();
    if(d.open)d.close();say(copy[4]);
   }catch{if(d.open)info.textContent="Server xatosi. Qayta urinib ko‘ring.";}
   finally{allow.disabled=revoke.disabled=false;}
  };
  allow.onclick=()=>save(true);revoke.onclick=()=>save(false);
 }
 function translate(body,m){
  const tools=el(body,"div","jt-links"),btn=el(tools,"button","jt-tr",labels[lang]),select=el(tools,"select","jt-lang");
  tools.style.flexWrap="wrap";select.setAttribute("aria-label","Tarjima tili");
  for(const [code,title] of Object.entries(langs))el(select,"option","",title).value=code;
  select.value=lang;
  let permit;
  if(m.playerId!=null&&String(m.playerId)===String(window.GAME_STATE?.currentUser?.pid)){
   permit=el(tools,"button","jt-tr",consentCopy[lang][0]);permit.onclick=()=>consentDialog(m);
  }
  const result=el(body,"div","jt-result");result.hidden=true;
  let seq=0,shown="";
  const reset=()=>{seq++;select.value=lang;btn.textContent=labels[lang];btn.disabled=false;result.hidden=true;result.textContent="";shown="";if(permit)permit.textContent=consentCopy[lang][0]};
  tools.jtReset=reset;
  result.setAttribute("aria-live","polite");
  select.onchange=()=>{
   lang=select.value;try{localStorage.setItem("jm-chat-lang",lang)}catch{}
   document.querySelectorAll(".jt-links").forEach(t=>t.jtReset());
   btn.focus();
  };
  btn.onclick=async()=>{
   if(shown===lang){reset();return}
   const ticket=++seq,code=lang,n=room();
   btn.disabled=true;result.hidden=false;result.textContent="…";
   let timer;
   try{
    const r=await Promise.race([window.sb.functions.invoke("jm-lara-chat",{body:{auth:window.__SHISHA_AUTH_KEY,room:n,mid:String(m.id),lang:code}}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("timeout")),16000)})]);
    if(ticket!==seq||room()!==n||!result.isConnected)return;
    if(typeof r?.data?.text!=="string"||!r.data.text)throw Error(r?.data?.error||"unavailable");
    result.textContent=r.data.text;shown=code;btn.textContent="✕ "+labels[lang];
   }catch(err){
    if(ticket!==seq||room()!==n||!result.isConnected)return;
    const messages={setup:"Tarjima hali sozlanmagan.",consent:consentCopy[code][5],missing:"Xabar topilmadi yoki juda uzun.",invalid:"Stolga qayta kiring.",timeout:"Tarjima vaqti tugadi.",pending:"Tarjima tayyorlanmoqda. Biroz kuting.",rate:"10 soniya kutib, qayta urinib ko‘ring.",quota:"Oylik tarjima limiti tugadi."};
    result.textContent=messages[err.message]||"Tarjima vaqtincha ishlamayapti.";
   }finally{clearTimeout(timer);if(ticket===seq)btn.disabled=false}
  };
 }
 function decorate(row,m){
  const body=row.querySelector(".chat-row-body");if(!body||!m.text)return;
  const voice=/^\[voice:([a-f0-9-]{36})\]$/.exec(m.text);
  if(!m.isSystem&&voice){
   const content=body.lastElementChild;content.textContent="";
   const play=el(content,"button","jt-play","▶ Ovozli xabar");
   play.onclick=async()=>{
    play.disabled=true;
    try{
     const clip=await rpc("play",{p_token:voice[1]});
     if(!play.isConnected||!types.includes(clip.mime))return;
     const audio=el(content,"audio","jt-audio");audio.controls=true;audio.setAttribute("controlslist","nodownload");
     audio.src="data:"+clip.mime+";base64,"+clip.data;
     audio.ontimeupdate=()=>{if(audio.currentTime>=30)audio.pause()};
     play.remove();audio.play().catch(()=>{});
    }catch{say("Ovoz ochilmadi")}finally{play.disabled=false}
   };return;
  }
  const content=body.lastElementChild;
  const tokens=/\[smile:([a-zA-Z0-9_-]{1,75})\]/g;
  const plain=String(m.text).replace(tokens,"").trim();
  if(!m.isSystem&&content&&/\[smile:[a-zA-Z0-9_-]{1,75}\]/.test(content.textContent)){
   const text=content.textContent;content.replaceChildren();
   let end=0;
   for(const match of text.matchAll(tokens)){
    if(match.index>end)content.appendChild(document.createTextNode(text.slice(end,match.index)));
    const holder=el(content,"span","jt-inline-smile","😊");
    const draw=()=>{const item=window.JMCatalog.get("smile",null,match[1]);
      if(item?.chat===true){window.__fxPaint(holder,item.e,38);holder.title=item.n||"Smayl";return true;}return false;};
    if(!draw())window.JMCatalog.refresh().then(draw);
    end=match.index+match[0].length;
   }
   if(end<text.length)content.appendChild(document.createTextNode(text.slice(end)));
  }
  if(!m.isSystem&&m.id&&/\p{L}/u.test(plain))translate(body,m);
 }
 // A chosen animation is a removable draft, never a sent message.
 const input=document.getElementById("chat-input"),tray=document.getElementById("jt-draft-smiles");
 let selected=[];
 function paintDraft(){
  tray.replaceChildren();tray.hidden=!selected.length;
  for(const item of selected){
   const b=el(tray,"button","jt-draft-chip");b.title=(item.n||"Smayl")+" · olib tashlash";
   b.setAttribute("aria-label",b.title);
   const pic=el(b,"span","jt-draft-picture");
   window.__fxPaint(pic,item.e,27);el(b,"span","jt-draft-remove","×");
   b.onclick=()=>{selected=selected.filter(x=>x!==item);paintDraft();};
  }
  input.style.setProperty("--jt-smile-padding",selected.length?((selected.length*38+10)+"px"):"11px");
 }
 function chooseSmile(item){
  if(item.id&&item.chat===true&&/^[a-zA-Z0-9_-]{1,75}$/.test(item.id)){
   if(selected.length>=2){say("Bitta xabarga 2 tagacha jonli smayl");return false;}
   const next=[...selected,item];
   const composed=[input.value.trim(),...next.map(x=>"[smile:"+x.id+"]")].filter(Boolean).join(" ");
   if(composed.length>Math.min(100,input.maxLength>0?input.maxLength:100)){say("Xabar uzun. Matnni qisqartiring.");return false;}
   selected=next;paintDraft();return true;
  }
  const v=String(item.base||item.e||"");
  if(!v||v.startsWith("data:"))return false;
  const a=input.selectionStart??input.value.length,b=input.selectionEnd??a;
  if(input.value.length-(b-a)+v.length>Math.min(100,input.maxLength>0?input.maxLength:100)){say("Xabar uzun");return false;}
  input.setRangeText(v,a,b,"end");return true;
 }
 function readDraft(){
  const raw=input.value.trim(),text=[raw,...selected.map(x=>"[smile:"+x.id+"]")].filter(Boolean).join(" ");
  if(!text)return null;
  if(text.length>Math.min(100,input.maxLength>0?input.maxLength:100)){say("Xabar uzun. Matn yoki smaylni kamaytiring.");return null;}
  return {room:room(),raw:input.value,items:selected.slice(),text};
 }
 function clearDraft(clearText=true){selected=[];if(clearText)input.value="";paintDraft();}
 function restoreDraft(draft){
  if(room()!==draft.room||input.value||selected.length)return false;
  input.value=draft.raw;selected=draft.items.slice();paintDraft();return true;
 }
 function hasDraft(){return Boolean(input.value||selected.length);}
 function sheet(title){
  const d=el(document.body,"dialog","jt-sheet"),head=el(d,"div","jt-head");
  el(head,"strong","",title);el(head,"button","","×").onclick=()=>d.close();
  d.onclose=()=>d.remove();d.showModal();return d;
 }
 async function folder(){
  const d=sheet("😊 Chat smayllari"),n=room(),grid=el(d,"div","jt-grid");
  if(window.GAME_STATE?.isAdmin&&window.ShishaOnline?.serverAdmin?.())
   el(d,"button","jt-main","＋ Smayl qo‘shish").onclick=()=>{d.close();window.openAdminMenu(undefined,"items","smile","all")};
  const draw=()=>{
   if(!d.open)return;
   grid.replaceChildren();
   const list=window.JMCatalog.chat();
   for(const c of list){
    const b=el(grid,"button","");b.title=c.n||"Smayl";
    window.__fxPaint(b,c.e,36);
    b.onclick=()=>{
      if(n!==room())return d.close();
      if(chooseSmile(c))d.close();
    };
   }
  };
  draw();await window.JMCatalog.refresh();draw();
 }
 let session=null;
 async function record(){
  if(session)return;
  const mime=window.MediaRecorder&&types.find(t=>MediaRecorder.isTypeSupported(t));
  if(!mime||!navigator.mediaDevices?.getUserMedia)return say("Mikrofon bu brauzerda ishlamaydi");
  const d=sheet("🎙 Ovozli xabar"),n=room(),msg=el(d,"p","jt-info","Mikrofon uchun ruxsat bering");
  const status=el(d,"button","jt-main","To‘xtatish");status.disabled=true;
  let stream,rec,clock,timer,url,started,ended=false;
  const release=()=>{clearInterval(clock);clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop())};
  const stop=()=>{if(ended)return;ended=true;status.disabled=true;if(rec?.state==="recording")rec.stop();release()};
  const cancel=session=()=>{stop();if(d.open)d.close();if(url)URL.revokeObjectURL(url);d.remove();if(session===cancel)session=null};
  d.onclose=cancel;d.oncancel=e=>{e.preventDefault();cancel()};
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(!d.open||n!==room()||document.hidden){release();return cancel()}
    rec=new MediaRecorder(stream,{mimeType:mime,audioBitsPerSecond:48000});
    const chunks=[];
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    rec.onerror=()=>{say("Ovoz yozilmadi");cancel()};
    rec.onstop=()=>{
      release();if(!d.open)return;
      const blob=new Blob(chunks,{type:mime});
      if(!blob.size||blob.size>524288||performance.now()-started>31500){say("Qisqaroq qayta yozing");return cancel()}
      const audio=el(d,"audio","jt-preview");audio.controls=true;audio.src=url=URL.createObjectURL(blob);
      msg.textContent="Eshitib ko‘ring. × bilan bekor qilishingiz mumkin.";
      status.disabled=false;status.textContent="Yuborish";
      const token=crypto.randomUUID();
      status.onclick=async()=>{
        if(n!==room())return cancel();
        status.disabled=true;
        try{
          const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(",")[1]);r.onerror=no;r.readAsDataURL(blob)});
          if(!d.open||room()!==n)return;
          const r=await rpc("record",{p_token:token,p_mime:mime,p_audio:data});
          if(!r.ok||!r.message)throw Error();
          if(n===room())window.ShishaOnline.publishClip(r.message,n);
          cancel();
        }catch{say("Ovoz yuborilmadi. Ulanishni tekshiring");status.disabled=false}
      };
    };
    rec.start();started=performance.now();msg.textContent="🔴 0 / 30 s";status.disabled=false;status.onclick=stop;
    timer=setTimeout(stop,30000);clock=setInterval(()=>{msg.textContent="🔴 "+Math.min(30,Math.floor((performance.now()-started)/1000))+" / 30 s"},250);
  }catch{cancel();say("Mikrofon ruxsatini tekshiring")}
 }
 document.addEventListener("visibilitychange",()=>{if(document.hidden)session?.()});
 document.getElementById("jt-mic").onclick=record;
 document.getElementById("jt-folder").onclick=folder;
 return {decorate,readDraft,clearDraft,restoreDraft,hasDraft,cancel:()=>{session?.();clearDraft(false);}};
})();
