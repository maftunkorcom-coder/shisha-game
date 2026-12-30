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
 function translate(body,m){
  const tools=el(body,"div","jt-links"),btn=el(tools,"button","jt-tr",labels[lang]),select=el(tools,"select","jt-lang");
  select.setAttribute("aria-label","Tarjima tili");
  for(const [code,title] of Object.entries(langs))el(select,"option","",title).value=code;
  select.value=lang;
  const result=el(body,"div","jt-result");result.hidden=true;
  let seq=0,shown="";
  const reset=()=>{seq++;select.value=lang;btn.textContent=labels[lang];btn.disabled=false;result.hidden=true;shown=""};
  tools.jtReset=reset;
  select.onchange=()=>{
   lang=select.value;try{localStorage.setItem("jm-chat-lang",lang)}catch{}
   document.querySelectorAll(".jt-links").forEach(t=>t.jtReset());
   btn.click();
  };
  btn.onclick=async()=>{
   if(shown===lang){result.hidden=!result.hidden;return}
   const ticket=++seq,code=lang;
   btn.disabled=true;result.hidden=false;result.textContent="…";
   try{
    const r=await window.sb.rpc("jm_translate17",{p_auth_key:window.__SHISHA_AUTH_KEY,p_room:room(),p_mid:String(m.id),p_lang:code});
    if(ticket!==seq)return;
    if(!r?.data?.text)throw Error();
    result.textContent=r.data.text;shown=code;
   }catch{
    if(ticket!==seq)return;
    result.textContent="";
    const a=el(result,"a","","Google Translate ↗");
    a.href="https://translate.google.com/?"+new URLSearchParams({sl:"auto",tl:code,text:m.text,op:"translate"});
    a.target="_blank";a.rel="noopener noreferrer";
   }finally{if(ticket===seq)btn.disabled=false}
  };
 }
 function decorate(row,m){
  const body=row.querySelector(".chat-row-body");if(!body||!m.text)return;
  const voice=/^\[voice:([a-f0-9-]{36})\]$/.exec(m.text),smile=/^\[smile:([a-zA-Z0-9_-]{1,75})\]$/.exec(m.text);
  if(!m.isSystem&&(voice||smile)){
   const content=body.lastElementChild;content.textContent="";
   if(smile){
    const draw=()=>{const item=window.JMCatalog.get("smile",null,smile[1]);
      if(item?.chat===true)window.__fxPaint(content,item.e,42);else content.textContent="😊"};
    draw();window.JMCatalog.refresh().then(draw);return;
   }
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
  if(m.id&&/\p{L}/u.test(m.text))translate(body,m);
 }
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
    b.onclick=async()=>{
      if(n!==room())return d.close();
      if(grid.inert)return;grid.inert=true;
      try{if(await window.ShishaOnline.sendChatMessage(c.base&&!c.chat?c.base:"[smile:"+c.id+"]",false))d.close();
          else say("Smayl yuborilmadi")}finally{grid.inert=false}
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
 return {decorate,cancel:()=>session?.()};
})();
