"use strict";
(()=>{
 const defaults=["👑 Toj","🦋 Kapalak","🌹 Atirgul","💎 Olmos","🐻 Ayiqcha","🪐 Sayyora","🌸 Sakura","🦚 Tovus"].map(s=>{const [e,n]=s.split(" ");return {e,n}});
 const colors=["#b23875","#5339a3","#097881","#6b358b","#b34456","#37579a","#08746c","#843c96"];
 const admin=()=>window.GAME_STATE?.isAdmin===true&&window.ShishaOnline?.serverAdmin?.()===true;
 const key=()=> "jm.decor.wheel."+String(window.GAME_STATE?.currentUser?.pid||window.Telegram?.WebApp?.initDataUnsafe?.user?.id||"local");
 const isImage=e=>typeof e==="string"&&e.length<100000&&/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(e);
 const valid=v=>v&&typeof v.n==="string"&&v.n.trim()&&(defaults.some(d=>d.e===v.e)||isImage(v.e));
 function config(rows){
    const settings=rows.find(x=>x?.k==="jm_wheel");
    const list=Array.isArray(settings?.items)?settings.items.filter(valid).slice(0,8):[];
    return {items:(list.length>=2?list:defaults).map(x=>({e:x.e,n:x.n.slice(0,22)})),ms:[1800,3200,4700].includes(settings?.ms)?settings.ms:3200};
 }
 function el(parent,tag,cls,text){
    const e=document.createElement(tag);e.className=cls||"";
    if(text!=null)e.textContent=text;
    parent.appendChild(e);return e;
 }
 function button(p,t,f,c){const b=el(p,"button",c,t);b.type="button";b.onclick=f;return b}
 function paint(node,item){
    node.replaceChildren();node.setAttribute("aria-label",item.n);
    if(isImage(item.e)){const im=el(node,"img");im.alt=item.n;im.src=item.e}
    else node.textContent=item.e;
 }
 function saved(){try{const item=JSON.parse(localStorage.getItem(key()));return valid(item)?item:null}catch{return null}}
 function decorate(){
    const me=window.GAME_STATE?.currentUser, item=saved();
    document.querySelectorAll(".jw-pin").forEach(e=>e.remove());
    if(!item||!me)return;
    for(const c of document.querySelectorAll(".seat-card")){
        if(String(c.dataset.pid||c.dataset.id)!==String(me.pid||me.id))continue;
        const av=c.querySelector(".seat-avatar");if(av)paint(el(av,"span","jw-pin"),item);
    }
 }
 let modal,audio;
 function ticks(ms,panel){
    try{
        if(!ms||localStorage.getItem("vol_gift")==="0")return;
        audio ||= new (window.AudioContext||window.webkitAudioContext)();
        audio.resume().catch(()=>{});
        const t=performance.now();
        function tick(){
            const u=(performance.now()-t)/ms;
            if(u>=1||!panel.isConnected)return;
            const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
            osc.type="triangle";osc.frequency.value=910;
            gain.gain.setValueAtTime(.05,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.035);
            osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.04);
            setTimeout(tick,70+300*u*u);
        }
        tick();
    }catch{}
 }

 function close(){modal?.remove();modal=null}
 function panel(title){
    close();
    const root=modal=el(document.body,"div","jw");
    const p=el(root,"div","jw-panel");p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-label",title);
    root.onclick=e=>{if(e.target===root)close()};
    const h=el(p,"div","jw-head");el(h,"strong","",title);
    const exit=button(h,"✕",close);exit.setAttribute("aria-label","Yopish");exit.focus();
    return p;
 }
 document.addEventListener("keydown",e=>{if(modal&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();close()}},true);
 function sparks(ring){
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    for(let i=0;i<16;i++){
        const s=el(ring,"span","jw-spark","✦"),a=i*Math.PI/8;
        s.animate?.([{opacity:1},{transform:"translate("+Math.cos(a)*135+"px,"+Math.sin(a)*135+"px) scale(.25)",opacity:0}],{duration:740,fill:"forwards"});
        setTimeout(()=>s.remove(),800);
    }
 }
 function open(){
    const p=panel("Sovg‘a barabani");
    el(p,"p","","Bezagingizni tanlang va aylantiring. Har safar bepul.");
    const ring=el(p,"div","jw-ring"),disk=el(ring,"div","jw-disk");
    const hub=button(ring,"",spin,"jw-center");
    const result=el(p,"div","jw-result");result.setAttribute("aria-live","polite");
    const note=el(p,"p","","Bezak faqat shu qurilmada rasmingizda ko‘rinadi.");
    const go=button(p,"Aylantirish",spin,"jw-primary");
    const tools=el(p,"div","jw-tools");
    const again=button(tools,"Qayta tanlash",()=>select((index+1)%items.length));
    const clear=button(tools,"Olib tashlash",()=>{try{localStorage.removeItem(key());decorate();clear.hidden=true;note.textContent="Bezak olib tashlandi."}catch{note.textContent="Saqlashga ruxsat yo‘q."}});
    clear.hidden=!saved();
    let settings=config(window.__custom||[]),items=settings.items,index=0,angle=0,busy=false,touched=false;
    const step=()=>360/items.length;
    function select(i){
        if(busy)return;
        touched=true;index=i;
        Array.from(disk.children).forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
        paint(hub,items[i]);result.textContent=items[i].n;
        go.textContent="Aylantirish";go.onclick=spin;
    }
    function draw(){
        disk.replaceChildren();angle=0;disk.style.transform="rotate(0deg)";
        const d=step();
        disk.style.background="conic-gradient(from "+(-d/2)+"deg,"+items.map((_,i)=>colors[i]+" "+i*d+"deg "+((i+1)*d-.8)+"deg,#ffda96 "+((i+1)*d-.8)+"deg "+(i+1)*d+"deg").join(",")+")";
        items.forEach((v,i)=>{
            const b=button(disk,"",()=>select(i),"jw-item"),a=i*d*Math.PI/180;
            b.style.left=(40+34*Math.sin(a))+"%";b.style.top=(40-34*Math.cos(a))+"%";
            paint(b,v);
        });
        select(0);touched=false;
    }
    function spin(){
        if(busy)return;
        busy=true;touched=true;go.disabled=again.disabled=true;go.textContent="Aylanmoqda…";
        const from=angle;
        angle+=1080+((360-index*step()-angle%360+360)%360);
        const end="rotate("+angle+"deg)";
        const time=matchMedia("(prefers-reduced-motion: reduce)").matches?0:settings.ms;
        let done=false;
        function finish(){
            if(done||!p.isConnected)return;done=true;
            disk.style.transform=end;
            busy=false;go.disabled=again.disabled=false;
            sparks(ring);result.textContent="✨ "+items[index].n;
            go.textContent="Rasmimga qo‘yish";
            go.onclick=()=>{
                try{
                    localStorage.setItem(key(),JSON.stringify(items[index]));
                    decorate();clear.hidden=false;note.textContent="Bezak qo‘yildi. Stolga qaytib ko‘ring!";
                    go.textContent="Yana aylantirish";go.onclick=spin;
                }catch{note.textContent="Bezakni saqlab bo‘lmadi."}
            };
        }
        if(!time||!disk.animate)return finish();
        ticks(time,p);
        const anim=disk.animate([{transform:"rotate("+from+"deg)"},{transform:end}],{duration:time,easing:"cubic-bezier(.15,.62,.19,1)"});
        anim.onfinish=finish;setTimeout(finish,time+180);
    }
    draw();
    if(admin())button(tools,"Sozlash",edit);
    window.JMCatalog.read().then(rows=>{
        if(!p.isConnected||touched)return;
        settings=config(rows);items=settings.items;draw();
    }).catch(()=>{if(p.isConnected&&!touched)note.textContent="Serverga ulanilmadi. Saqlangan bezaklar ko‘rsatilmoqda."});
 }
 async function thumbnail(file){
    if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>8000000)throw Error("PNG, JPG yoki WebP, 8 MB gacha");
    const url=URL.createObjectURL(file);
    try{
        const im=new Image();im.src=url;await im.decode();
        const c=document.createElement("canvas");c.width=c.height=128;
        const k=128/Math.max(im.width,im.height),w=im.width*k,h=im.height*k;
        c.getContext("2d").drawImage(im,(128-w)/2,(128-h)/2,w,h);
        const e=c.toDataURL("image/webp",.88);if(!isImage(e))throw Error("Kichikroq rasm tanlang");return e;
    }finally{URL.revokeObjectURL(url)}
 }
 async function edit(){
    if(!admin())return;
    const p=panel("Baraban sozlamalari"),status=el(p,"p","","Yuklanmoqda…");
    let rows;
    try{rows=await window.JMCatalog.read()}catch{status.textContent="Serverga ulanilmadi";button(p,"Qayta urinish",edit);return}
    if(!p.isConnected||!admin())return;
    const {items,ms}=config(rows);
    status.textContent="2–8 ta bezak. Almashtirish uchun rasmni bosing.";
    const list=el(p,"div"),file=el(p,"input");file.type="file";file.accept="image/png,image/jpeg,image/webp";file.hidden=true;
    let target=null;
    function upload(v){target=v;file.value="";file.click()}
    const add=button(p,"＋ Rasm yuklash",()=>upload(null));
    el(p,"p","","Aylanish tezligi");
    const speed=el(p,"select");
    for(const [val,name] of [[1800,"Tez"],[3200,"O‘rtacha"],[4700,"Sekin"]]){
        const opt=el(speed,"option","",name);opt.value=val;opt.selected=val===ms;
    }
    function draw(){
        list.replaceChildren();add.disabled=items.length>=8;
        add.textContent=add.disabled?"8/8 · Almashtirish uchun rasmni bosing":"＋ Rasm yuklash";
        items.forEach((v,i)=>{
            const r=el(list,"div","jw-row");
            const icon=button(r,"",()=>upload(v));paint(icon,v);
            const name=el(r,"input");name.value=v.n;name.maxLength=22;name.oninput=()=>v.n=name.value;
            const del=button(r,"−",()=>{items.splice(i,1);draw()});del.disabled=items.length<=2;
            del.setAttribute("aria-label","Olib tashlash");
            if(i>0){const up=button(r,"↑",()=>{items.splice(i,1);items.splice(i-1,0,v);draw()});up.setAttribute("aria-label","Yuqoriga")}
        });
    }
    const save=button(p,"Saqlash",async()=>{
        if(!admin()||save.disabled)return;
        if(!items.every(valid)){status.textContent="Barcha nomlarni kiriting";p.scrollTop=0;return}
        save.disabled=true;list.inert=true;add.disabled=speed.disabled=true;
        try{
            const next=rows.filter(x=>x.k!=="jm_wheel");
            next.push({k:"jm_wheel",items,ms:Number(speed.value)});
            await window.JMCatalog.write(rows,next);
            if(p.isConnected){open();window.showToast?.("Baraban saqlandi")}
        }catch(e){status.textContent=e.message;p.scrollTop=0;list.inert=false;save.disabled=speed.disabled=false;draw()}
    },"jw-primary");
    file.onchange=async()=>{
        if(!file.files.length)return;
        save.disabled=add.disabled=true;list.inert=true;
        try{
            const f=file.files[0],e=await thumbnail(f);
            if(target)target.e=e;else if(items.length<8)items.push({e,n:f.name.replace(/\.[^.]+$/,"").slice(0,22)});
            status.textContent="O‘zgarishlarni saqlang.";
        }catch(e){status.textContent=e.message}
        finally{draw();save.disabled=false;list.inert=false}
    };
    draw();
 }
 window.JMWheel={open,edit,decorate};
})();
