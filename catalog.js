"use strict";
(() => {
 const admin=()=>window.GAME_STATE?.isAdmin===true&&window.ShishaOnline?.serverAdmin?.()===true;
 const title=k=>k==="smile"?"Smayllar":"Sovg‘alar";
 const uid=()=>Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10);
 const scope=c=>c.scope==="smile"?"smile":"gift";
 const PACK="jm19-gift-pack", LAYOUT_REV=20;
 function packSlot(id){
    const m=/^jm19-(drink|car|heritage)-(\d+)$/.exec(String(id||""));
    if(!m)return null;
    const n=Number(m[2]);
    if(n<1||n>(m[1]==="heritage"?20:12))return null;
    return m[1]==="heritage"&&(n===4||n===8)?"head":"cup";
 }
 function normalizeLayout(row){
    const slot=row.k==="gift"?packSlot(row.id):null;
    return slot&&row.layoutRev!==LAYOUT_REV?{...row,slot,layoutRev:LAYOUT_REV}:row;
 }
 let cachedRows,cachedPack,cachedMerged,packOnServer=false;
 function mergePack(rows){
    const pack=window.JM19_GIFTS;
    if(rows===cachedRows&&pack===cachedPack)return cachedMerged;
    const byId=new Map((pack||[]).filter(x=>x.k==="gift").map(x=>[x.id,x]));
    const restored=rows.map(raw=>{
       const row=normalizeLayout(raw);
       if(row.packRef===true&&byId.has(row.id)){
          const {packRef,...rest}=row;return {...rest,e:byId.get(row.id).e};
       }return row;
    });
    cachedRows=rows;cachedPack=pack;
    if(!Array.isArray(pack)||rows.some(x=>x.k==="pack"&&x.id===PACK))return cachedMerged=restored;
    const ids=new Set(restored.map(x=>x.id));
    return cachedMerged=[...pack.filter(x=>!ids.has(x.id)).map(normalizeLayout),...restored,{k:"pack",id:PACK}];
 }
 function compact(rows){
    const map=new Map((window.JM19_GIFTS||[]).filter(x=>x.k==="gift").map(x=>[x.id,x]));
    return rows.map(row=>{
       if(row.k==="gift"&&map.has(row.id)&&map.get(row.id).e===row.e){
          const {e,...rest}=row;return {...rest,packRef:true};
       }return row;
    });
 }
 const data=()=>mergePack(window.__custom||[]);
 let packPromise;
 function loadPack(){
    if(window.JM19_GIFTS)return Promise.resolve();
    if(packPromise)return packPromise;
    packPromise=new Promise((resolve,reject)=>{
       const script=document.createElement("script");
       script.src="gift-pack.js?v=20";
       script.onload=()=>{document.getElementById("fx-panel")?.refreshCatalog?.();resolve();};
       script.onerror=()=>{packPromise=null;script.remove();reject(Error("Yangi sovg‘alar yuklanmadi"));};
       document.head.appendChild(script);
    });
    return packPromise;
 }
 window.addEventListener("DOMContentLoaded",()=>setTimeout(()=>loadPack().catch(()=>{}),700),{once:true});
 const builtin={gift:[],smile:[]};
 const tabs=k=>[["base",title(k)],["prem","💎 Premium"],["gif","GIF"],...(k==="gift"?[["anim","✨ Animatsion"]]:[])].map(([id,label])=>[id,window.JMLang.t(label)]);
 function categories(k,list=data()){
    return tabs(k).concat(list.filter(c=>c.k==="cat"&&scope(c)===k).map(c=>[String(c.id),c.n]));
 }
 function entries(k,list=data()){
    const custom=list.filter(c=>c.k===k&&c.e);
    const overrides=new Map(custom.filter(c=>c.base).map(c=>[c.base,c]));
    const base=builtin[k].map(([e,p,lock],idx)=>({k,e,p,lock,base:e,cat:"base",...overrides.get(e)}));
    const items=base.concat(custom.filter(c=>!c.base));
    const valid=new Set(categories(k,list).map(t=>t[0]));
    return items.map((c,i)=>({...c,cat:valid.has(c.cat)?c.cat:c.prem?"prem":"base",order:Number.isFinite(c.order)?c.order:i,source:overrides.get(c.base)||c}))
        .sort((a,b)=>a.order-b.order);
 }
 const get=(kind,e,id)=>data().find(c=>c.k===kind&&(id?c.id===id:c.e===e));
 const make=(p,t,cls,txt)=>{const e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(t==="button")e.type="button";p.appendChild(e);return e;};
 const button=(p,text,fn,cls="jc-btn")=>{const b=make(p,"button",cls,text);b.onclick=fn;return b;};
 const image=(p,v,size=44)=>{
    const holder=make(p,"span","jc-img");holder.style.width=holder.style.height=size+"px";
    if(v)window.__fxPaint(holder,v,size);
    return holder;
 };
 const effects=[["","Effektsiz"],["✨","Uchqun"],["🎉","Konfetti"],["⭐","Yulduzlar"],["🌸","Gullar"],["❄️","Qor"],["🫧","Pufaklar"],["❤️","Yuraklar"],["💋","O‘pichlar"]];
 // One transparent layer for simultaneous gift particles. Static glyphs are rasterized once.
 const sparks=(()=>{
    let layer,ctx,frame=0;
    const groups=[],icons=new Map();
    function sprite(fx){
        if(icons.has(fx))return icons.get(fx);
        const icon=document.createElement("canvas");icon.width=icon.height=56;
        const brush=icon.getContext("2d");
        if(!brush)return null;
        brush.textAlign="center";brush.textBaseline="middle";brush.font="36px sans-serif";
        brush.fillText(fx,28,28);
        icons.set(fx,icon);return icon;
    }
    function clear(){
        if(frame)cancelAnimationFrame(frame);
        frame=0;groups.length=0;layer?.remove();layer=ctx=null;
    }
    function draw(now){
        frame=0;
        if(!ctx||document.hidden)return clear();
        const scale=Math.min(devicePixelRatio||1,1.5);
        const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale);
        if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
        ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
        for(let j=groups.length-1;j>=0;j--){
            const g=groups[j],t=Math.max(0,(now-g.start)/900);
            if(t>=1){groups.splice(j,1);continue;}
            const progress=1-(1-t)**2;
            ctx.globalAlpha=1-progress;
            const size=scale*(.3+.7*progress);
            for(const dot of g.dots){
                const a=dot.turn*progress,c=size*Math.cos(a),s=size*Math.sin(a);
                ctx.setTransform(c,s,-s,c,scale*(g.x+dot.dx*progress),scale*(g.y+dot.dy*progress));
                ctx.drawImage(g.icon,-14,-14,28,28);
            }
        }
        if(groups.length)frame=requestAnimationFrame(draw);else clear();
    }
    document.addEventListener("visibilitychange",()=>{if(document.hidden)clear()});
    function add(x,y,fx){
        const icon=sprite(fx);if(!icon)return false;
        if(!layer){
            layer=document.createElement("canvas");ctx=layer.getContext("2d");
            if(!ctx){layer=null;return false;}
            layer.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483646";
            layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);
        }
        const n=groups.length<5?10:5,dots=[];
        for(let i=0;i<n;i++){
            const a=i*2*Math.PI/n;
            dots.push({turn:i*27*Math.PI/180,dx:Math.cos(a)*(38+i*3),
                dy:fx==="❄️"?35+i*6:fx==="🫧"?-40-i*6:Math.sin(a)*(40+i*3)});
        }
        if(groups.length>=20)groups.shift();
        groups.push({icon,x,y,dots,start:performance.now()});
        if(!frame)frame=requestAnimationFrame(draw);
        return true;
    }
    return {add,clear};
 })();
 function burst(x,y,fx,gift=false){
    if(window.GAME_STATE?.settings?.animations===false||!fx||!effects.some(t=>t[0]===fx)||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
    if(gift&&sparks.add(x,y,fx))return;
    for(let i=0;i<10;i++){
        const e=make(document.body,"span","jc-particle",fx),a=i*Math.PI/5;e.style.translate="-50% -50%";e.style.zIndex="2147483646";
        e.style.left=x+"px";e.style.top=y+"px";
        const dx=Math.cos(a)*(38+i*3),dy=fx==="❄️"?35+i*6:fx==="🫧"?-40-i*6:Math.sin(a)*(40+i*3);
        e.animate?.([{transform:"scale(.3)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) rotate("+(i*27)+"deg)",opacity:0}],{duration:900,fill:"both"});
        setTimeout(()=>e.remove(),950);
    }
 }
 function motion(el,mode){
    if(el.matches?.(".fx-head,.fx-cup,.fx-fly")){el=el.querySelector("img");if(!el)return;}
    const frames={bounce:["translateY(0)","translateY(-12px)","translateY(0)"],pulse:["scale(.8)","scale(1.16)","scale(.8)"],turn:["rotate(-18deg)","rotate(18deg)","rotate(-18deg)"]};
    if(window.GAME_STATE?.settings?.animations!==false&&Object.hasOwn(frames,mode)&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
        el.animate?.(frames[mode].map(transform=>({transform})),{duration:780,iterations:3});
 }
 function effectPoint(el,face,where){
    const r=(face&&["center","top","bottom"].includes(where)?face:el).getBoundingClientRect();
    return [r.left+r.width/2,r.top+r.height*(where==="top"?0:where==="bottom"?1:.5)];
 }
 function animate(el,item,withAudio=true,face){
    const [x,y]=effectPoint(el,face,item.fxAt);
    burst(x,y,item.fx,item.k==="gift");
    motion(el,item.motion);
    if(withAudio){
        if(item.file||item.snd)window.giftSound?.(item.snd,item.file,item.id);
        else if(item.k==="gift"&&item.landingMute!==true)window.jmLandingTap?.();
    }
 }
 function visibleBottom(pixels,width,height,layout){
    const [, ,w,h,angle,tilt]=layout;
    const a=angle*Math.PI/180,dx=w*Math.sin(a)/Math.max(width,height),dy=h*Math.cos(a)*Math.cos(tilt*Math.PI/180)/Math.max(width,height);
    let low=-Infinity;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        if(pixels[4*(y*width+x)+3]<24)continue;
        low=Math.max(low,(x+.5-width/2)*dx+(y+.5-height/2)*dy);
    }
    if(!Number.isFinite(low))throw Error("Rasmda ko‘rinadigan qism topilmadi");
    return low+(Math.abs(dx)+Math.abs(dy))/2;
 }
 async function alignBottom(pic,layout){
    const img=pic.querySelector("img");
    if(!img)throw Error("Avval rasm yoki GIF tanlang");
    await img.decode();
    const canvas=document.createElement("canvas"),scale=Math.min(1,512/Math.max(img.naturalWidth,img.naturalHeight));
    const w=canvas.width=Math.max(1,Math.round(img.naturalWidth*scale)),h=canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,w,h);
    return Math.floor(62-visibleBottom(ctx.getImageData(0,0,w,h).data,w,h,layout)+1e-6);
 }
 function showSmile(to,p){
    const item=get("smile",p.e,p.itemId)||{base:p.e};
    const host=to.querySelector(".seat-avatar")||to;
    host.querySelector(".jc-reaction")?.remove();
    const e=make(host,"span","jc-reaction");
    const size=Math.round((host.clientWidth||56)*Math.min(1.3,Math.max(.5,Number(item.z)||1))*.78*.82);
    const img=image(e,p.e,size);
    img.style.fontSize=size*.83+"px";
    if(item.base===p.e && p.e.length<=32){
        const code=Array.from(p.e,ch=>ch.codePointAt(0).toString(16)).filter(h=>h!=="fe0f").join("_");
        const animated=new Image(size,size);
        animated.onload=()=>{if(img.isConnected)img.replaceChildren(animated);};
        animated.src="https://fonts.gstatic.com/s/e/notoemoji/latest/"+code+"/512.webp";
    }
    if(window.GAME_STATE?.settings?.animations!==false&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
        e.animate?.([{opacity:0,transform:"scale(.82)"},{opacity:1,transform:"scale(1)",offset:.065},{opacity:1,transform:"scale(1)",offset:.92},{opacity:0,transform:"scale(.95)"}],{duration:3500,easing:"ease-out"});
    animate(img,item,false);
    setTimeout(()=>e.remove(),3500);
 }
 let version=0;
 function publish(rows){
    version++;window.__custom=rows;window.dispatchEvent(new Event("jm-catalog"));
    document.getElementById("fx-panel")?.refreshCatalog?.();
 }
 async function fetchList(conditional=false){
    if(!window.sb)throw Error("Serverga ulanishni kuting");
    const r=await (window.JMNet40?window.JMNet40.catalog(window.sb,conditional):window.sb.rpc("shisha_get_items"));
    if(r.error||!Array.isArray(r.data)||r.data.some(c=>!c||typeof c!=="object"))throw Error("Ro‘yxat yuklanmadi");
    packOnServer=r.data.some(x=>x.k==="pack"&&x.id===PACK);
    if(!window.JM19_GIFTS&&packOnServer)await loadPack().catch(()=>{});
    return mergePack(r.data);
 }
 let freshUntil=0,refreshPending=null;
 function refresh(){
    if(document.hidden||window.JMRoom?.paused)return Promise.resolve();
    if(refreshPending)return refreshPending;
    if(Date.now()<freshUntil)return Promise.resolve();
    freshUntil=Date.now()+8000;
    const token=++version;
    refreshPending=(async()=>{
      try {const list=await fetchList(true);if(token===version&&JSON.stringify(list)!==JSON.stringify(data()))publish(list);}
      catch {freshUntil=Date.now()+30000;}
    })().finally(()=>{refreshPending=null;});
    return refreshPending;
 }
 function mount({box,head,grid,kind,target,send,kisses}){
    const smiles=kind==="smile";
    if(smiles)window.JMSmiles.mount(box);
    if(kind==="gift")loadPack().catch(()=>{});
    const bar=make(box,"div","jc-tabs");
    let cat=smiles?"base":"all";
    if(smiles){
        const shop=box.querySelector(".jm-qty")?.parentElement;
        const first=head.children[0];
        head.insertBefore(bar,first);
        if(shop){
            shop.title=window.JMLang.t("Smayl sotib olish");
            shop.setAttribute("aria-label",shop.title);
            shop.className="jm60-wallet";
            shop.replaceChildren(shop.querySelector(".jm-qty"));
            head.insertBefore(shop,first);
        }
    }
    const isAdmin=admin();
    if(isAdmin){
        const b=button(head,window.JMLang.t("⚙ Admin"),()=>{if(!admin())return;window.openAdminMenu(undefined,"items",kind,cat);},"jc-manage");
        b.title=b.textContent;b.setAttribute("aria-label",b.title);b.textContent="⚙";head.insertBefore(b,b.previousElementSibling);
    }
    function draw(){
        const cats=categories(kind),items=entries(kind);
        if(!cats.some(t=>t[0]===cat))cat=smiles?"base":"all";
        const options=smiles?[cats[0],cats[2],cats[1],...cats.slice(3)]:[["all","Hammasi"],...cats];
        bar.replaceChildren();
        for(const [key,name] of options){
            const b=button(bar,key==="all"?window.JMLang.t(name):name,()=>{cat=key;grid.scrollTop=0;draw();},"jc-tab");
            b.setAttribute("aria-pressed",String(cat===key));
            if(cat===key)queueMicrotask(()=>{if(b.isConnected)bar.scrollLeft=Math.max(0,b.offsetLeft-bar.offsetLeft-24);});
        }
        grid.querySelectorAll(".jc-item,.jc-empty").forEach(b=>b.remove());
        const visible=items.filter(c=>cat==="all"||c.cat===cat);
        if(!visible.length)make(grid,"div","jc-empty",window.JMLang.t("Bu bo‘lim hozircha bo‘sh"));
        for(const c of visible){
            const lock=kind==="smile"?0:Number(c.lock)||0,locked=kisses<lock&&!admin();
            const price=kind==="smile"?0:Math.max(0,Math.trunc(Number(c.p)||0));
            const b=button(grid,"",()=>{if(!locked)send([c.e,price,lock,c]);},"jc-item");
            b.disabled=locked;b.dataset.cat=c.cat;
            if(c.prem||c.cat==="prem")b.classList.add("jc-prem");
            if(c.n)b.title=c.n;
            const holder=image(b,c.e,40);
            if(kind==="smile"){
                const raw=holder.querySelector("img");
                if(raw){
                    const freeze=()=>{
                        if(!raw.naturalWidth||!raw.naturalHeight)return;
                        const cv=document.createElement("canvas");cv.width=cv.height=80;
                        const f=80/Math.max(raw.naturalWidth,raw.naturalHeight),w=raw.naturalWidth*f,h=raw.naturalHeight*f;
                        const ctx=cv.getContext("2d");if(!ctx)return;
                        ctx.drawImage(raw,(80-w)/2,(80-h)/2,w,h);
                        raw.replaceWith(cv);
                    };
                    if(raw.complete)freeze();else raw.addEventListener("load",freeze,{once:true});
                }
            }
            if(kind!=="smile")make(b,"small","",locked?"🔒 "+lock:"❤️ "+price);
        }
    }
    box.refreshCatalog=draw;box.showCategory=id=>{cat=id;draw();};box.dataset.kind=kind;draw();
 }
 function swap(list,k,cat,i,step){
    const all=entries(k,list),vis=all.filter(c=>cat==="all"||c.cat===cat);
    const a=vis[i],b=vis[i+step];if(!a||!b)return list;
    const pos=all.indexOf(a),other=all.indexOf(b);
    [all[pos],all[other]]=[b,a];
    const next=list.slice();
    all.forEach((c,order)=>{
        const idx=list.indexOf(c.source);
        if(idx>=0)next[idx]={...list[idx],order};
        else if(c.base && c.order!==order){const {source,...entry}=c;next.push({...entry,order});}
    });
    return next;
 }
 const clean=s=>s.toLowerCase().replace(/['‘’ʻʼ]/g,"").trim();
 function categoryChange(list,k,key,name){
    name=name.trim();
    if(!name||name.length>28)throw Error("Bo‘lim nomi 1–28 ta belgidan iborat bo‘lsin");
    if(clean(name)==="hammasi"||categories(k,list).some(([id,n])=>id!==key&&clean(n)===clean(name)))throw Error("Bu nomdagi bo‘lim bor");
    const row={k:"cat",scope:k,id:key||"c"+uid(),n:name};
    return key?list.map(c=>c.k==="cat"&&scope(c)===k&&c.id===key?{...c,n:name}:c):[...list,row];
 }
 function removeCat(list,k,key){
    return list.filter(c=>!(c.k==="cat"&&scope(c)===k&&c.id===key)).map(c=>c.k===k&&c.cat===key?{...c,cat:"base",prem:false}:c);
 }
 async function editor(win,kind="gift",category="all"){
    if(!admin())return;
    let k=kind==="smile"?"smile":"gift",cat=category||"all",list=[],saving=false,view="items",q="";
    const box=win(window.JMLang.t("Sovg‘a va smayl")),root=make(box,"div","jc-editor");
    const notify=t=>{notice.textContent=t;};
    const notice=make(root,"div","jc-msg",window.JMLang.t("Yuklanmoqda…"));notice.setAttribute("role","status");
    const page=make(root,"div");
    const tools=window.JMItemTools;
    const row=(p=page)=>make(p,"div","jc-row");
    const label=(p,t)=>make(p,"label","jc-label",t);
    const input=(p,t,v="",type="text")=>{const f=make(label(p,t),"input","jc-field");f.type=type;f.value=v;return f;};
    const select=(p,t,opts,v)=>{
        const f=make(label(p,t),"select","jc-field");
        opts.forEach(([id,name])=>{const o=make(f,"option","",name);o.value=id;});
        if(opts.some(o=>String(o[0])===String(v))) f.value=v;
        return f;
    };
    async function load(){
        notify(window.JMLang.t("Yuklanmoqda…"));page.replaceChildren();
        try {
            await loadPack();list=await fetchList();if(!box.isConnected||!admin())return;
            publish(list);draw();notify("");
        }catch(err){notify(err.message);button(page,window.JMLang.t("Qayta yuklash"),load);}
    }
    async function save(next,after){
        if(saving||!box.isConnected||!admin())return;
        saving=true;page.inert=true;notify(window.JMLang.t("Saqlanmoqda…"));
        try{
            const before=await fetchList();
            if(JSON.stringify(before)!==JSON.stringify(list)){
                notify("Ro‘yxat boshqa joyda o‘zgardi. Avval qayta yuklang.");
                if(!page.querySelector(".jc-reload"))button(page,window.JMLang.t("Qayta yuklash"),load,"jc-btn jc-reload");
                return;
            }
            if(!admin()||!box.isConnected)return;
            const r=await window.sb.rpc("shisha_set_items",{p_auth_key:window.__SHISHA_AUTH_KEY,p_items:compact(next)});
            if(r.error||r.data===false||r.data?.ok===false)throw Error("Server saqlashni rad etdi.");
            const saved=await fetchList();
            const canon=v=>JSON.stringify(v,(_,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(key=>[key,x[key]])):x);
            if(canon(saved)!==canon(next))throw Error("Saqlash tasdiqlanmadi. Ro‘yxatni qayta yuklang.");
            list=saved;publish(list);
            if(!box.isConnected)return;
            after?.();draw();notify(window.JMLang.t("Saqlandi"));
        }catch(err){notify(err.message||"Ulanish xatosi");}
        finally{saving=false;page.inert=false;}
    }
    const menu=(p,options,value,fn)=>{
        const wrap=make(p,"div","jc-tabs");
        options.forEach(([id,name])=>{
            const b=button(wrap,name,()=>fn(id),"jc-tab");b.setAttribute("aria-pressed",String(id===value));
            if(id===value)queueMicrotask(()=>{if(b.isConnected)wrap.scrollLeft=Math.max(0,b.offsetLeft-wrap.offsetLeft-24);});
        });
    };
    function arrows(parent,i,len,move){
        for(const [dir,txt] of [[-1,"↑"],[1,"↓"]]){
            const b=button(parent,txt,()=>move(dir));b.disabled=i+dir<0||i+dir>=len;
            b.setAttribute("aria-label",dir<0?window.JMLang.t("Yuqoriga"):window.JMLang.t("Pastga"));
        }
    }
    function groups(){
        const add=row(),name=input(add,window.JMLang.t("Yangi bo‘lim nomi"));name.placeholder="Masalan, Kulgili";name.maxLength=28;
        button(add,window.JMLang.t("+ Ochish"),()=>{
            try {const next=categoryChange(list,k,null,name.value);save(next,()=>{cat=next[next.length-1].id;view="items";q="";});}catch(e){notify(e.message);}
        },"jc-btn jc-primary");
        const groups=list.filter(c=>c.k==="cat"&&scope(c)===k);
        if(!groups.length)make(page,"p","jc-hint","Yangi bo‘lim oching yoki tayyor bo‘limlardan foydalaning.");
        groups.forEach((c,i)=>{
            const r=row();button(r,c.n,()=>{cat=c.id;view="items";q="";draw();},"jc-btn jc-grow");
            arrows(r,i,groups.length,dir=>{
                const next=list.slice(),a=list.indexOf(c),b=list.indexOf(groups[i+dir]);[next[a],next[b]]=[next[b],next[a]];save(next);
            });
            button(r,"✎",()=>{
                const name=window.prompt("Bo‘lim nomi",c.n);if(name===null)return;
                try{save(categoryChange(list,k,c.id,name));}catch(e){notify(e.message);}
            }).setAttribute("aria-label",window.JMLang.t("Nomini o‘zgartirish"));
            button(r,"×",()=>{
                if(window.confirm(c.n+" bo‘limi o‘chirilsinmi? Ichidagi rasmlar asosiy bo‘limga o‘tadi."))save(removeCat(list,k,c.id));
            },"jc-btn jc-danger").setAttribute("aria-label",window.JMLang.t("Bo‘limni o‘chirish"));
        });
    }
    function edit(c){
        notify("");page.replaceChildren();box.scrollTop=0;
        const top=row();button(top,window.JMLang.t("‹ Ro‘yxat"),draw);
        make(top,"strong","",c?window.JMLang.t("Tahrirlash"):k==="gift"?window.JMLang.t("Sovg‘a qo‘shish"):window.JMLang.t("Smayl qo‘shish"));
        const base=!!c?.base;
        let src=c?.e||"",pending=false;
        const sample=make(page,"div","jc-sample"),pic=image(sample,src,76);
        const name=input(page,window.JMLang.t("Nomi"),c?.n||"");name.maxLength=36;
        if(!base){
            const file=input(page,window.JMLang.t("Rasm, GIF yoki APNG"),"","file");file.accept="image/jpeg,image/png,image/gif,image/webp,image/apng,.apng";
            file.onchange=async()=>{
                const f=file.files[0];if(!f)return;
                pending=true;file.disabled=true;
                try{
                    if(f.size>8000000)throw Error("Rasm 8 MB dan kichik bo‘lsin");
                    const animated=await window.JMDesign.readAnimated(f,150000,384);
                    if(!animated&&!/^image\/(png|jpeg|webp|apng)$/.test(f.type))throw Error("JPG, PNG, WEBP, GIF yoki APNG tanlang");
                    const url=animated||await tools.picture(f);
                    const check=new Image();check.src=url;await check.decode();
                    src=url;window.__fxPaint(pic,src,76);redraw();notify("");if(!name.value)name.value=f.name.replace(/\.[^.]+$/,"").slice(0,36);
                }catch(e){notify(e.message);file.value="";}
                finally{pending=false;file.disabled=false;}
            };
        }
        const fields=make(page,"div","jc-fields");
        const group=select(fields,"Bo‘lim",categories(k,list),c?.cat||(cat==="all"?"base":cat));
        const chat=k==="smile"?select(fields,"Chat smayllariga qo‘shish",[["no","Yo‘q"],["yes","Ha"]],c?c.chat?"yes":"no":"yes"):null;
        const price=input(fields,window.JMLang.t("Narxi (bon)"),c?.p??(k==="smile"?2:0),"number");price.min="0";price.step="1";if(k==="smile"){price.value="0";price.parentElement.style.display="none";price.hidden=true;}
        const size=select(fields,"O‘lcham",[["0.75","Kichik"],["1","O‘rta"],["1.35","Katta"],...(k==="gift"?[["1.5","Katta +1"],["1.65","Katta +2"],["1.8","Katta +3"],["2","Katta +4"],["2.2","Katta +5"]]:[])],c?.z??1);
        const slot=k==="gift"?select(fields,"Joylashuv",[["head","Tepa chap"],["throw","Rasmga"],["cup","Choy"]],window.jmGiftSlot(c?.slot)):null;
        const fx=select(fields,"Effekt",effects,c?.fx);
        const move=select(fields,"Harakat",[["","Oddiy"],["bounce","Sakrash"],["pulse","Kattalashish"],["turn","Tebranish"]],c?.motion);
        const fxAt=slot?select(fields,"Effekt joyi",[["gift","Sovg‘a ustida"],["center","Rasm markazida"],["top","Rasm tepasida"],["bottom","Rasm pastida"]],c?.fxAt):null;
        const snd=select(fields,slot?"Tushgandagi ovoz":"Ovoz",[["","Ovozsiz"],...(slot?[["defaultTap","Oddiy tovush"]]:[]),...tools.sounds],c?.snd||(slot&&!c?.landingMute?"defaultTap":""));
        const saved=[...new Map(list.filter(x=>x.file).map(x=>[x.file,x])).values()];
        const prev=select(page,"Saqlangan ovoz",[["","Tanlanmagan"],...saved.map((x,i)=>[String(i),x.fileName||"MP3 "+(i+1)])],c?.file?String(saved.findIndex(x=>x.file===c.file)):"");
        const audio=input(page,"MP3 (80 KB gacha)","","file");audio.accept="audio/mpeg,.mp3";
        const sound=async()=>{
            const f=audio.files?.[0];
            if(f && (f.size>80000 || !/\.mp3$/i.test(f.name)))throw Error("80 KB gacha MP3 tanlang");
            const selected=prev.value!==""?saved[Number(prev.value)]:null;
            return {file:f?await tools.read(f):selected?.file||"",fileName:f?f.name:selected?.fileName||"",snd:snd.value==="defaultTap"?"":snd.value,...(slot?{landingMute:snd.value==="",fxAt:fxAt.value}:{})};
        };
        snd.onchange=()=>{prev.value="";audio.value="";};
        prev.onchange=()=>{audio.value="";if(prev.value!=="")snd.value=""};
        audio.onchange=()=>{if(audio.files?.length){prev.value="";snd.value=""}};
        function preview(){
            pic.style.width=pic.style.height=Math.round(76*Number(size.value))+"px";
            pic.style.fontSize=Math.round(58*Number(size.value))+"px";
            motion(pic,move.value);
        }
                let layout=null,redraw=()=>{};
        if(slot){
            const scene=make(sample,"div"),face=make(scene,"div","","JM"),holder=make(scene,"div");
            scene.style.cssText="width:190px;height:176px;position:relative;flex:none;transform-origin:center";
            sample.style.cssText="height:min(222px,32dvh);display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse,#52658d,#14203a);overflow:hidden;position:sticky;top:0;z-index:4";
            face.style.cssText="position:absolute;left:64px;top:57px;width:62px;height:62px;display:grid;place-items:center;border:2px solid #9ceeff;border-radius:9px;color:white;background:linear-gradient(145deg,#0da3cd,#34205e);font:bold 22px system-ui;box-sizing:border-box";
            const avatar=document.querySelector(".seat-card .seat-avatar img");
            if(avatar?.src){face.textContent="";const im=make(face,"img");im.src=avatar.src;im.style.cssText="width:100%;height:100%;object-fit:cover;border-radius:7px;min-height:0";}
            make(scene,"div","",window.JMLang.t("O‘yinchi")).style.cssText="position:absolute;top:122px;left:50%;transform:translateX(-50%);background:#10182f;color:white;padding:1px 5px;border-radius:4px;font-size:10px";
            holder.appendChild(pic);
            holder.style.cssText="position:absolute;touch-action:none;display:grid;place-items:center;outline:1px dashed #80ebff;cursor:move;user-select:none";
            const controls=make(page,"div");page.insertBefore(controls,fields);
            const picks=make(controls,"div","jc-fields");picks.append(slot.parentElement,size.parentElement);
            const mode=select(controls,"Rasmga tushishi",[["auto","15 joyga navbat bilan"],["fixed","Belgilangan joyda"]],c?.layout?.[0]!=null?"fixed":"auto");
            const guide=make(scene,"div");
            guide.style.cssText="position:absolute;left:10px;right:10px;top:119px;border-top:1px dashed #9ef3ff;pointer-events:none";
            const mark=make(scene,"span","","✦");
            mark.style.cssText="position:absolute;color:#ffdc64;transform:translate(-50%,-50%);text-shadow:0 1px 4px #161522;pointer-events:none;font-size:16px;z-index:8";
            slot.effectFace=face;
            fxAt.onchange=fx.onchange=()=>redraw();
            const align=button(controls,window.JMLang.t("Rasm tagiga tenglash"),async()=>{
                align.disabled=true;
                try{
                    const y=await alignBottom(pic,layout);
                    layout[1]=y;mode.value="fixed";redraw();notify("");
                }catch(e){notify(e.message)}finally{align.disabled=false}
            });
            align.style.width="100%";
            const ranges=make(controls,"div","jc-fields");
            const labels=["Chap / o‘ng","Tepa / past","Kenglik","Balandlik","Burilish","Egilish"];
            const sliders=labels.map((name,i)=>{
                const l=label(ranges,""),o=make(l,"span"),r=make(l,"input");
                r.type="range";r.min=[-24,-24,10,10,-180,-60][i];r.max=[90,86,108,108,180,60][i];r.step=1;
                r.style.cssText="width:100%;height:28px;accent-color:#54dbff;touch-action:pan-y";
                r.oninput=()=>{if(i<2)mode.value="fixed";layout[i]=+r.value;redraw()};
                return {o,r};
            });
            const defaults=()=>window.jmLayout(slot.value,c?.id,window.jmGiftSize(slot.value,+size.value));
            const reset=()=>{layout=defaults();mode.value="auto";redraw()};
            if(!src)pic.textContent="🎁";
            layout=window.jmLayout(slot.value,c?.id,window.jmGiftSize(slot.value,+size.value),c?.layout);
            redraw=()=>{
                const n=window.jmGiftSize(slot.value,+size.value);
                mode.parentElement.style.display=slot.value==="throw"?"":"none";
                if(slot.value==="throw"&&mode.value==="auto")layout[0]=layout[1]=31;
                layout=window.jmLayout(slot.value,c?.id,n,layout);
                guide.hidden=align.hidden=slot.value!=="cup";
                mark.hidden=!fx.value;
                const pos=({gift:[layout[0],layout[1]],top:[31,0],bottom:[31,62],center:[31,31]})[fxAt.value]||[31,31];
                mark.style.left=(64+pos[0])+"px";mark.style.top=(57+pos[1])+"px";
                scene.style.transform="scale("+Math.min(1.23,(sample.clientWidth||240)/190,(sample.clientHeight||222)/176)+")";
                window.jmPlace(holder,slot.value,c?.id,n,{x:64,y:57,w:62,h:62},null,layout);
                pic.style.width=pic.style.height=n+"px";pic.style.fontSize=n*.82+"px";
                sliders.forEach(({o,r},i)=>{r.value=layout[i];o.textContent=labels[i]+" "+layout[i]+(i>3?"°":" px")});
            };
            slot.onchange=reset;mode.onchange=redraw;
            size.onchange=()=>{const d=defaults();layout[2]=d[2];layout[3]=d[3];redraw()};
            button(controls,window.JMLang.t("Joylashuvni tiklash"),reset);
            let drag;
            holder.onpointerdown=e=>{e.preventDefault();holder.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,layout[0],layout[1]]};
            holder.onpointermove=e=>{
                if(!drag)return;
                const scale=scene.getBoundingClientRect().width/190;
                mode.value="fixed";layout[0]=Math.round(drag[2]+(e.clientX-drag[0])/scale);layout[1]=Math.round(drag[3]+(e.clientY-drag[1])/scale);redraw();
            };
            holder.onlostpointercapture=holder.onpointercancel=holder.onpointerup=()=>{drag=null};
            slot.readLayout=()=>slot.value==="throw"&&mode.value==="auto"?[null,null,...layout.slice(2)]:layout.slice();
            move.onchange=()=>motion(pic,move.value);
            redraw();
        }else{size.onchange=preview;move.onchange=preview;preview();}

        if(k==="gift"){
            const toggle=make(page,"label","jc-switch"),check=make(toggle,"input");check.type="checkbox";check.checked=!!c?.kiss;
            make(toggle,"span","",window.JMLang.t("💋 Hisoblagich"));toggle.dataset.kiss="1";
        }
        const actions=make(page,"div","jc-actions");
        button(actions,window.JMLang.t("▷ Sinash"),async()=>{
            try {sample.scrollIntoView?.({block:"center"});const settings=await sound();
                animate(pic,{...settings,id:c?.id,k,fx:fx.value,motion:move.value},k!=="smile",slot?.effectFace);}catch(e){notify(e.message);}
        });
        button(actions,window.JMLang.t("Saqlash"),async()=>{
            if(pending||saving)return;
            try {
                if(!src)throw Error("Rasm yoki GIF tanlang");
                const p=k==="smile"?0:Number(price.value);
                if(price.value===""||!Number.isSafeInteger(p)||p<0)throw Error("Narx butun, manfiy bo‘lmagan son bo‘lsin");
                if(list.some(x=>x.k===k&&x!==c?.source&&x.e===src))throw Error("Bu rasm allaqachon bor. Uni tahrirlang.");
                const item={...c,id:c?.id||uid(),k,e:src,n:name.value.trim(),p,cat:group.value,prem:group.value==="prem",z:Number(size.value),fx:fx.value,motion:move.value,...await sound()};
                delete item.source;
                if(chat)item.chat=chat.value==="yes";
                if(slot){item.slot=slot.value;item.layout=slot.readLayout();item.layoutRev=LAYOUT_REV;item.kiss=!!page.querySelector("[data-kiss] input")?.checked;}
                if(!c)item.order=Math.max(-1,...entries(k,list).map(x=>x.order))+1;
                const next=list.slice(),i=c?list.indexOf(c.source):-1;
                if(i>=0)next[i]=item;else next.push(item);
                await save(next,()=>{cat=item.cat;q="";box.scrollTop=0;const picker=document.getElementById("fx-panel");if(picker?.dataset.kind===k)picker.showCategory?.(cat);});
            }catch(e){notify(e.message);}
        },"jc-btn jc-primary");
    }
    function draw(){
        page.replaceChildren();notify("");
        menu(page,[["smile","😊 Smayllar"],["gift","🎁 Sovg‘alar"]],k,key=>{k=key;cat="all";q="";draw();});
        if(k==="smile")button(page,window.JMLang.t("😊 Smayl paketlari"),()=>window.JMSmiles.shop(true));
        menu(page,[["items","Ro‘yxat"],["groups","Bo‘limlar"]],view,v=>{view=v;draw();});
        if(view==="groups"){groups();return;}
        if(!categories(k,list).some(x=>x[0]===cat))cat="all";
        menu(page,[["all","Hammasi"],...categories(k,list)],cat,id=>{cat=id;q="";draw();});
        const toolsRow=row();
        if(k==="gift"&&!packOnServer&&list.some(c=>c.k==="pack"&&c.id===PACK)){
            button(page,"44 yangi sovg‘ani serverda saqlash",()=>save(list.slice()),"jc-btn jc-primary");
        }
        button(toolsRow,k==="gift"?window.JMLang.t("+ Sovg‘a"):window.JMLang.t("+ Smayl"),()=>edit(null),"jc-btn jc-primary jc-grow");
        button(toolsRow,window.JMLang.t("+ Bo‘lim"),()=>{view="groups";draw();},"jc-btn jc-grow");
        const search=input(page,window.JMLang.t("Qidirish"),q,"search");
        const results=make(page,"div");
        function show(){
            results.replaceChildren();
            const items=entries(k,list).filter(c=>cat==="all"||c.cat===cat);
            let shown=0;
            items.forEach((c,i)=>{
                if(q&&!clean((c.n||"")+" "+(c.base||"")).includes(clean(q)))return;
                shown++;
                const r=row(results);
                const b=button(r,"",()=>edit(c),"jc-entry");
                const holder=image(b,c.e,40);
            if(kind==="smile"){
                const raw=holder.querySelector("img");
                if(raw){
                    const freeze=()=>{
                        if(!raw.naturalWidth||!raw.naturalHeight)return;
                        const cv=document.createElement("canvas");cv.width=cv.height=80;
                        const f=80/Math.max(raw.naturalWidth,raw.naturalHeight),w=raw.naturalWidth*f,h=raw.naturalHeight*f;
                        const ctx=cv.getContext("2d");if(!ctx)return;
                        ctx.drawImage(raw,(80-w)/2,(80-h)/2,w,h);
                        raw.replaceWith(cv);
                    };
                    if(raw.complete)freeze();else raw.addEventListener("load",freeze,{once:true});
                }
            }
                make(b,"span","",(c.n||"№ "+(i+1))+(k==="smile"?"":" · "+(c.p||0)+" ♥"));
                if(!q)arrows(r,i,items.length,d=>save(swap(list,k,cat,i,d)));
                button(r,"✎",()=>edit(c)).setAttribute("aria-label",window.JMLang.t("Tahrirlash"));
                if(!c.base)button(r,"×",()=>{if(window.confirm("Bu element o‘chirilsinmi?"))save(list.filter(x=>x!==c.source));},"jc-btn jc-danger").setAttribute("aria-label",window.JMLang.t("O‘chirish"));
            });
            if(!shown)make(results,"p","jc-hint",q?window.JMLang.t("Topilmadi"):window.JMLang.t("Bo‘lim hozircha bo‘sh"));
        }
        search.oninput=()=>{q=search.value;show();};show();
    }
    await load();
 }
 async function write(before,next){
    if(!admin())throw Error("Ruxsat yo‘q");
    const canon=v=>JSON.stringify(v,(_,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
    if(canon(await fetchList())!==canon(before))throw Error("Ro‘yxat o‘zgardi, qayta yuklang");
    if(!admin())throw Error("Ruxsat yo‘q");
    const r=await window.sb.rpc("shisha_set_items",{p_auth_key:window.__SHISHA_AUTH_KEY,p_items:compact(next)});
    if(r.error||r.data===false||r.data?.ok===false)throw Error("Server saqlamadi");
    const result=await fetchList();if(canon(result)!==canon(next))throw Error("Serverdagi ro‘yxat tasdiqlanmadi");
    publish(result);return result;
 }
 window.JMCatalog={clearGiftSparks:sparks.clear,loadPack,chat:()=>entries("smile").filter(c=>(c.chat===true&&c.id)||(!c.id&&c.base&&!c.lock)),read:fetchList,write,editor,mount,refresh,animate,showSmile,get,packSlot,register:(k,items)=>{builtin[k]=items;}};
})();
