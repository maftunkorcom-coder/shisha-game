/* R46: localized first-run profile choices and compact chat controls. */
(()=>{"use strict";
const words={
 uz:["5. JM Klassik","Oq va ixcham","Profilni sozlash","Nik (ixtiyoriy)","Jinsingizni tanlang","Erkak","Ayol","Davom etish","Rasmni profil sozlamalarida o‘zgartirishingiz mumkin.","Bon berish","Bon so‘rash","Yopish","Chatda yozish","o‘rin","Yangi joyga o‘tdingiz","Server yangi joy ajratmadi. Bo‘sh joy bo‘lsa qayta urinib ko‘ring.","Ko‘proq o‘yinchilar","Yig‘ish","Profil saqlanmadi. Sozlamadan qayta urinib ko‘ring.","Stol"],
 ru:["5. JM Классика","Белый и компактный","Настройка профиля","Ник (необязательно)","Выберите пол","Мужской","Женский","Продолжить","Фото можно изменить в настройках профиля.","Передать бон","Попросить бон","Закрыть","Написать в чате","место","Вы пересели","Сервер не назначил другое место. Повторите, если есть свободные места.","Больше игроков","Свернуть","Профиль не сохранён. Повторите в настройках.","Стол"],
 en:["5. JM Classic","White and compact","Set up your profile","Nickname (optional)","Choose your gender","Male","Female","Continue","You can change your picture in profile settings.","Give Bon","Request Bon","Close","Write in chat","rank","You changed seats","The server did not assign a new seat. Try again if a seat is free.","More players","Show less","Profile not saved. Try again in settings.","Table"],
 tr:["5. JM Klasik","Beyaz ve sade","Profilini ayarla","Takma ad (isteğe bağlı)","Cinsiyetini seç","Erkek","Kadın","Devam et","Fotoğrafını profil ayarlarında değiştirebilirsin.","Bon ver","Bon iste","Kapat","Sohbette yaz","sıra","Yerin değişti","Sunucu yeni yer ayırmadı. Boş yer varsa tekrar dene.","Daha fazla oyuncu","Daralt","Profil kaydedilmedi. Ayarlardan tekrar dene.","Masa"],
 az:["5. JM Klassik","Ağ və yığcam","Profili qur","Ləqəb (istəyə bağlı)","Cinsini seç","Kişi","Qadın","Davam et","Şəkli profil ayarlarında dəyişə bilərsən.","Bon ver","Bon istə","Bağla","Söhbətdə yaz","yer","Yerin dəyişdi","Server yeni yer ayırmadı. Boş yer varsa yenidən yoxla.","Daha çox oyunçu","Yığ","Profil saxlanmadı. Ayarlardan təkrar yoxla.","Masa"],
 tg:["5. JM Классикӣ","Сафед ва паймон","Танзими профил","Лақаб (ихтиёрӣ)","Ҷинсро интихоб кунед","Мард","Зан","Идома","Аксро дар танзимоти профил иваз карда метавонед.","Бон додан","Бон пурсидан","Пӯшидан","Дар чат навиштан","ҷой","Ҷой иваз шуд","Сервер ҷойи нав надод. Агар ҷойи холӣ бошад, боз санҷед.","Бозигарони бештар","Ҷамъ кардан","Профил сабт нашуд. Дар танзимот боз санҷед.","Миз"],
 ky:["5. JM Классика","Ак жана чакан","Профилди жөндөө","Лакап ат (милдеттүү эмес)","Жынысыңызды тандаңыз","Эркек","Аял","Улантуу","Сүрөттү профиль жөндөөлөрүнөн өзгөртө аласыз.","Бон берүү","Бон суроо","Жабуу","Чатка жазуу","орун","Орунуңуз алмашты","Сервер жаңы орун берген жок. Бош орун болсо кайра аракет кылыңыз.","Көбүрөөк оюнчу","Жыйноо","Профиль сакталган жок. Жөндөөлөрдөн кайра аракет кылыңыз.","Стол"]
};
const keys=["theme","themeDesc","setup","nick","gender","male","female","next","photoHint","give","ask","close","writeChat","place","reseated","sameSeat","morePlayers","less","notSaved","table"];
const moreTables={uz:"Ko‘proq stollar",ru:"Больше столов",en:"More tables",tr:"Daha fazla masa",az:"Daha çox masa",tg:"Мизҳои бештар",ky:"Көбүрөөк стол"};
const compactWords={
 uz:["Barcha statistikani ko‘rsatish","Statistikani yig‘ish","i löve olish","i löve rad qilish","i Löve Bo‘sh","Bo‘sh","Olish","Soatlik bon","Kunlik faollik","Bon paketlar","VIP bo‘limi","Admin va moder","Moder"],
 ru:["Показать статистику","Свернуть статистику","i löve получить","i löve отклонить","i Löve свободно","Свободно","Получить","Почасовой бонус","Дневная активность","Пакеты бон","VIP","Админ и модератор","Модератор"],
 en:["Show all statistics","Collapse statistics","i löve take","i löve decline","i Löve empty","Empty","Take","Hourly bonus","Daily activity","Bon packages","VIP","Admin and moderator","Moderator"],
 tr:["Tüm istatistikleri göster","İstatistikleri daralt","i löve al","i löve reddet","i Löve boş","Boş","Al","Saatlik bonus","Günlük etkinlik","Bon paketleri","VIP","Yönetici ve moderatör","Moderatör"],
 az:["Bütün statistikanı göstər","Statistikanı yığ","i löve al","i löve rədd et","i Löve boş","Boş","Al","Saatlıq bonus","Gündəlik fəallıq","Bon paketləri","VIP","Admin və moderator","Moderator"],
 tg:["Нишон додани ҳамаи омор","Ҷамъ кардани омор","i löve гирифтан","i löve рад кардан","i Löve холӣ","Холӣ","Гирифтан","Бони соатӣ","Фаъолияти рӯзона","Бастаҳои бон","VIP","Админ ва модератор","Модератор"],
 ky:["Бардык статистиканы көрсөтүү","Статистиканы жыйноо","i löve алуу","i löve четке кагуу","i Löve бош","Бош","Алуу","Сааттык бонус","Күндөлүк активдүүлүк","Бон топтомдору","VIP","Админ жана модератор","Модератор"]
};
const compactKeys=["statsMore","statsLess","loveTake","loveReject","loveEmpty","empty","takeShort","hourlyBon","activityDaily","bonPackages","vipTitle","staffTitle","moderator"];
const t=k=>compactKeys.includes(k)?(compactWords[window.JMLang?.code]||compactWords.uz)[compactKeys.indexOf(k)]:k==="moreTables"?(moreTables[window.JMLang?.code]||moreTables.uz):words[window.JMLang?.code||"uz"]?.[keys.indexOf(k)]||words.uz[keys.indexOf(k)]||k;
function add(p,tag,cls,txt){const el=document.createElement(tag);el.className=cls||"";if(txt!==undefined)el.textContent=txt;p.appendChild(el);return el}
const pending=new Map(), key=id=>"jm-r46-profile-choice:"+String(id||"guest");
function prepare(id,name){
 const k=key(id);try{if(localStorage.getItem(k)==="done")return Promise.resolve(null)}catch{}
 if(pending.has(k))return pending.get(k);
 const task=new Promise(resolve=>{
  const dialog=add(document.body,"dialog","jm46-dialog jm46-setup");
  dialog.setAttribute("aria-label",t("setup"));dialog.addEventListener("cancel",e=>e.preventDefault());
  add(dialog,"h2","",t("setup"));
  const form=add(dialog,"form","jm46-form");
  const label=add(form,"label","",t("nick"));
  const nick=add(label,"input","");nick.type="text";nick.maxLength=40;nick.placeholder=name||"";nick.autocomplete="off";
  const field=add(form,"fieldset","jm46-gender");add(field,"legend","",t("gender"));
  for(const [value,caption] of [["Erkak","male"],["Ayol","female"]]){
    const choice=add(field,"label","jm46-choice");const opt=add(choice,"input","");opt.type="radio";opt.name="jm46-gender";opt.value=value;opt.required=true;add(choice,"span","",t(caption));
  }
  add(form,"p","jm46-hint",t("photoHint"));
  const submit=add(form,"button","jm46-primary",t("next"));submit.type="submit";
  form.onsubmit=e=>{e.preventDefault();const gender=form.querySelector("input[type=radio]:checked")?.value;if(!gender)return;const selected={name:nick.value.trim(),gender};dialog.close();dialog.remove();resolve(selected)};
  dialog.showModal();
 });
 pending.set(k,task);return task;
}
function confirm(id){const k=key(id);try{localStorage.setItem(k,"done")}catch{}pending.delete(k)}
function mention(name){const v=String(name||"").trim();const input=document.getElementById("chat-input");if(!v||!input)return;
 const prefix="@"+v+" ";if(!input.value.startsWith(prefix))input.value=prefix+input.value;input.dispatchEvent(new Event("input",{bubbles:true}));input.focus();input.setSelectionRange?.(input.value.length,input.value.length);
}
function tap(e){const nick=e.target.closest?.("[data-jm-mention]");if(!nick)return;const seat=nick.closest(".seat-card");if(!seat?.dataset.name)return;e.preventDefault();e.stopImmediatePropagation();mention(seat.dataset.name)}
document.addEventListener("click",tap,true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")tap(e)},true);
function bonMenu(give,ask){
 document.querySelector(".jm46-bon-menu")?.remove();
 const dialog=add(document.body,"dialog","jm46-dialog jm46-bon-menu");add(dialog,"h2","","♥ Bon");
 const finish=fn=>{dialog.close();dialog.remove();fn?.()};
 for(const [label,fn] of [["give",give],["ask",ask],["close",null]]){const b=add(dialog,"button",fn?"jm46-primary":"jm46-secondary",t(label));b.type="button";b.onclick=()=>finish(fn)}
 dialog.addEventListener("cancel",e=>{e.preventDefault();finish()});dialog.showModal()
}
function musicRow(msg,player,portrait){
 if(!msg?.isSystem)return null;
 const m=String(msg.text||"").match(/^🎵 ([\s\S]{1,120}?) → ([\s\S]{1,120}?) · ([\s\S]{1,500})$/u);if(!m)return null;
 const row=document.createElement("div");row.className="chat-row-card jm-gift-row jm-music-row";
 function person(parent,name,table=false){const p=table?null:player(name);const box=add(parent,"div","jm-gift-person");box.title=table?t("table"):name;box.setAttribute("aria-label",box.title);const icon=add(box,"span","jm-gift-avatar",p?.emoji||(table?"👥":"🙂"));const src=p&&portrait(p);if(src){const img=add(icon,"img","");img.alt="";img.loading="lazy";img.decoding="async";img.onerror=()=>icon.replaceChildren(p.emoji||"🙂");img.src=src;}return box;}
 person(row,m[1]);const middle=add(row,"div","jm-gift-middle jm-music-middle");add(middle,"span","jm-gift-picture","🎵");const title=add(middle,"span","jm-music-title",m[3]);title.title=m[3];add(middle,"span","jm-gift-arrow","»");person(row,m[2]==="o‘zi"?m[1]:m[2],m[2]==="stol");return row
}
function existingLoveFee(d,own,price){
 if(!d?.heartReady)return null;
 // Same costs as the existing read/confirmation handlers; no new action or charge.
 if(own&&!d.pending&&!d.love_by)return null;
 const n=own&&d.pending?(d.paid==null?NaN:Number(d.paid)+1):price(d);
 return Number.isSafeInteger(n)&&n>=0?n:null;
}
window.JMR46={t,prepare,confirm,mention,bonMenu,musicRow,existingLoveFee};
})();
