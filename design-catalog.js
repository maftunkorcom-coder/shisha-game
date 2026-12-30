"use strict";
(() => {
 const kinds=[["table","Stol foni"],["chat","Chat foni"],["splash","Kirish rasmi"],["nik","Nik ramkasi"],["stol","Stol ramkasi"],["banner","Banner ramkasi"],["uxaj","Uxaj ramkasi"],["uxaj_outer","Katta uxaj ramkasi"]];
 const prefixes={nik:"nf-",stol:"tf-",banner:"bf-",uxaj:"uf-",uxaj_outer:"uof-"};
 const imgOk=s=>typeof s==="string"&&s.length<=1200000&&/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(s);
 const idOk=s=>typeof s==="string"&&/^jm-[a-z0-9-]{8,48}$/.test(s);
 const valid=c=>c?.k==="design"&&idOk(c.id)&&kinds.some(([k])=>k===c.scope)&&typeof c.n==="string"&&imgOk(c.e);
 const entries=(kind,rows=window.__custom||[])=>rows.filter(x=>valid(x)&&x.scope===kind);
 const admin=()=>window.ShishaOnline?.serverAdmin?.()===true&&window.GAME_STATE?.isAdmin===true;
 const read=(k)=>{try{return localStorage.getItem(k)}catch{return null}};
 const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 const def=kind=>kind==="table"?window.JMDefaultAssets.table:kind==="splash"?window.JMDefaultAssets.splash:"";
 const globalPick=(kind,rows)=>entries(kind,rows).find(x=>x.active);
 const source=(kind,choice)=>{
    const list=entries(kind);
    return globalPick(kind)?.e||list.find(x=>x.id===choice)?.e||(kind==="splash"&&imgOk(read("jm-splash")??read("g_splash"))?(read("jm-splash")??read("g_splash")):def(kind));
 };
 const esc=s=>String(s??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 function frames(cat){
    return entries(cat).map(x=>({key:x.id,name:x.n,badge:"",tag:"Yangi",css:prefixes[cat]+x.id,p7:0,p30:0}));
 }
 let sig="",style;
 function apply(){
    const rows=(window.__custom||[]).filter(valid);
    if(rows.some(x=>x.scope==="splash")||read("jm-splash")!==null)write("jm-splash",globalPick("splash",rows)?.e||"");
    const next=JSON.stringify(rows);if(next===sig)return;sig=next;
    if(!style){style=document.createElement("style");document.head.appendChild(style);}
    style.textContent=rows.filter(x=>prefixes[x.scope]).map(x=>{
        const c="."+prefixes[x.scope]+x.id;
        return c+"{position:relative!important;overflow:visible!important;}" + c+"::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:3;background:url("+x.e+") center/100% 100% no-repeat;}";
    }).join("\n");
    window.jmApplyLook?.();window.jmRefreshProfileFrames?.();window.renderPlayers?.();
 }
 function bgGrid(kind,key){
    const active=globalPick(kind),choice=active?.id||read(key),rows=entries(kind),standard=def(kind);
    return (active?'<p class="text-xs text-center">Admin tanlagan umumiy fon</p>':'')+'<div class="grid grid-cols-3 gap-2 pt-2">'+[{id:"default",n:"Standart",e:standard},...rows].map(x=>'<button type="button" data-bg="'+key+'" data-n="'+x.id+'" '+(active?'disabled':'')+' onclick="setLook(\''+key+'\',\''+x.id+'\')" class="rounded-lg overflow-hidden border border-white/30 bg-black/40 text-[10px] font-bold">'+(x.e?'<img src="'+x.e+'" loading="lazy" alt="" style="width:100%;height:80px;object-fit:cover">':'<div style="height:80px;background:#f5f2fa"></div>')+'<span>'+esc(x.n)+((choice===x.id||(!choice&&x.id==="default"))?' ✓':'')+'</span></button>').join("")+'</div>';
 }
 async function imageFile(file,kind){
    if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>8000000)throw Error("PNG, JPG yoki WEBP (8 MB gacha)");
    const u=URL.createObjectURL(file);
    try{
        const im=new Image();im.src=u;await im.decode();
        const frame=!!prefixes[kind],max=frame?384:1100,k=Math.min(1,max/Math.max(im.width,im.height));
        const cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));
        cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);
        const data=cv.toDataURL(frame?"image/png":"image/jpeg",.78);
        if(!imgOk(data))throw Error("Rasm hajmi katta");
        return data;
    }finally{URL.revokeObjectURL(u)}
 }
 function editor(box,el,field,tile){
    const status=box.appendChild(el("p","font-size:13px","Yuklanmoqda…"));
    const select=box.appendChild(el("select",field));for(const [k,title] of kinds){let o=el("option","",title);o.value=k;select.appendChild(o)}
    const page=box.appendChild(el("div",""));
    let rows=[],busy=false,loaded=false;
    const button=(p,label,fn)=>{const b=p.appendChild(el("button",tile+";width:100%;margin:4px 0",label));b.onclick=fn;return b};
    const say=t=>status.textContent=t;
    async function load(){
        loaded=false;page.replaceChildren();say("Yuklanmoqda…");
        try{rows=await window.JMCatalog.read();loaded=true;draw();say("");}catch{say("Server katalogi yuklanmadi");button(page,"Qayta yuklash",load)}
    }
    async function save(next){
        if(!admin()||!loaded||busy)return;
        busy=true;box.inert=true;say("Saqlanmoqda…");
        try{rows=await window.JMCatalog.write(rows,next);draw();say("Saqlandi");}
        catch(e){say(e.message||"Saqlanmadi");button(page,"Qayta yuklash",load)}
        finally{busy=false;box.inert=false}
    }
    function draw(){
        if(!loaded||!box.isConnected)return;
        page.replaceChildren();const kind=select.value;
        const name=page.appendChild(el("input",field));name.placeholder="Nomi";name.maxLength=40;
        const f=page.appendChild(el("input",field));f.type="file";f.accept="image/png,image/jpeg,image/webp";
        const prev=page.appendChild(el("img","width:100%;max-height:150px;object-fit:contain"));prev.hidden=true;
        let pending;
        f.onchange=()=>{const job=pending=imageFile(f.files[0],kind).catch(e=>{say(e.message);return null});job.then(data=>{if(job===pending&&data){prev.src=data;prev.hidden=false}})};
        button(page,"＋ Yuklash",async()=>{if(!admin()||busy||!pending)return;const data=await pending;if(!data||!name.value.trim()||!f.isConnected)return say("Nomi va rasmini tanlang");if(entries(kind,rows).length>=40)return say("40 ta limit");await save([...rows,{k:"design",scope:kind,id:"jm-"+crypto.randomUUID(),n:name.value.trim(),e:data,active:false}]);});
        for(const item of entries(kind,rows)){
            const row=page.appendChild(el("div","padding:8px;border:1px solid #475569;border-radius:12px;margin-top:8px"));
            const im=row.appendChild(el("img","width:100%;max-height:110px;object-fit:contain"));im.src=item.e;im.loading="lazy";
            row.appendChild(el("div","",item.n+(item.active?" ✓":"")));
            if(!prefixes[kind])button(row,item.active?"Standartga qaytarish":"Hammaga qo‘llash",()=>save(rows.map(x=>x.k==="design"&&x.scope===kind?{...x,active:!item.active&&x.id===item.id}:x)));
            button(row,"O‘chirish",()=>{if(confirm(item.n+" o‘chirilsinmi?"))save(rows.filter(x=>!(x.k==="design"&&x.id===item.id)))});
        }
    }
    select.onchange=draw;load();
 }
 window.JMDesign={entries,frames,source,bgGrid,apply,editor,esc,read,write,globalPick};
 window.addEventListener("jm-catalog",apply);
})();
