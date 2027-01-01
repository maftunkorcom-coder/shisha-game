window.JMJoin=(()=>{
 let modal;
 function close(){modal?.remove();modal=null}
 function error(){if(modal)modal.querySelector('p').textContent="Tekshiruv amalga oshmadi. Qayta urinib ko‘ring."}
 const add=(p,t,v,css='')=>{const e=p.appendChild(document.createElement(t));e.textContent=v;e.style.cssText=css;return e};
 const button='display:block;width:100%;padding:15px;border-radius:16px;margin-top:12px;font-weight:750;color:white;background:#1267bd';
 function show(name,retry){
 const again=!!modal;close();
 modal=add(document.body,'dialog','','position:fixed;inset:0;margin:auto;width:min(90vw,370px);border:1px solid #ffffff44;border-radius:30px;background:linear-gradient(155deg,#31234e,#17172d);padding:28px 22px;text-align:center;color:white;box-shadow:0 24px 80px #0008');
 modal.oncancel=e=>e.preventDefault();
 add(modal,'div','JM SPIN','letter-spacing:5px;color:#ffdd98;font:bold 15px system-ui');
 add(modal,'div','➤','margin:22px auto 16px;border-radius:50%;background:linear-gradient(120deg,#60daff,#1374df);width:66px;line-height:66px;font-size:34px;transform:rotate(-32deg)');
 add(modal,'h2',window.JMLang.t("Kanalga obuna bo‘ling"),'font:bold 23px system-ui');
 add(modal,'p',again?window.JMLang.t("Obuna tasdiqlanmadi. Kanalga qo‘shilib, yana tekshiring."):window.JMLang.t("O‘yinga kirish uchun kanalga qo‘shiling va shu yerga qayting."),'margin:12px auto;color:#ded7f5');
 add(modal,'strong','@'+name,'color:#79dbff');
 const url='https://t.me/'+name;
 add(modal,'button',window.JMLang.t("Kanalga o‘tish"),button).onclick=()=>{const tg=window.Telegram?.WebApp;if(tg?.openTelegramLink)tg.openTelegramLink(url);else window.open(url,'_blank','noopener')};
 const b=add(modal,'button',window.JMLang.t("Obuna bo‘ldim · Tekshirish"),button+';background:#ffda8a;color:#302044');
 b.onclick=async()=>{b.disabled=true;b.textContent=window.JMLang.t("Tekshirilmoqda…");try{await retry()}finally{b.disabled=false;b.textContent=window.JMLang.t("Qayta tekshirish")}};
 modal.showModal()
 }
 async function edit(box){
 const msg=add(box,'p','Ochiq Telegram kanali · faqat yangi o‘yinchilar');
 const input=add(box,'input','','width:100%;margin-top:15px;padding:12px;border-radius:12px;color:#172137;background:white');input.placeholder='https://t.me/jmspingame';
 const save=add(box,'button',window.JMLang.t("Saqlash"),button),off=add(box,'button',window.JMLang.t("Talabni o‘chirish"),button+';background:#514767');
 async function call(value){
 save.disabled=off.disabled=true;
 try{
 const r=await window.sb.rpc('jm_channel18',{p_auth_key:window.__SHISHA_AUTH_KEY,p_name:value});
 if(r.error||typeof r.data!=='string')throw Error();
 input.value=r.data?'https://t.me/'+r.data:'';
 msg.textContent=r.data?'Faol · @'+r.data:window.JMLang.t("Obuna talabi o‘chiq");
 }catch{msg.textContent='Kanal sozlanmadi. SQL, bot va kanalni tekshiring.'}
 finally{save.disabled=off.disabled=false}
 }
 save.onclick=()=>{const m=input.value.trim().match(/^(?:https:\/\/t\.me\/|@)?([a-z][a-z0-9_]{4,31})\/?$/i);if(m)call(m[1]);else msg.textContent=window.JMLang.t("Ochiq kanal havolasini kiriting")};
 off.onclick=()=>call('');await call(null)
 }
 return {show,close,error,edit}
})();
