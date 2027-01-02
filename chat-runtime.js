"use strict";
(() => {
    const MAX_ROWS=100, TTL=3600000, GIFT_TTL=120000, GROUP_MS=8000;
    const firstSeen=new Map(), KEY="jm-chat-times-v1";
    try { for(const [id,t] of JSON.parse(localStorage.getItem(KEY)||"[]").slice(-1000)) if(typeof id==="string" && Number.isFinite(t))firstSeen.set(id,t); } catch {}
    let persistTimer=0;
    function remember(key,t){
        if(!key || firstSeen.has(key))return;
        firstSeen.set(key,t);
        while(firstSeen.size>1000)firstSeen.delete(firstSeen.keys().next().value);
        if(!persistTimer)persistTimer=setTimeout(()=>{
            persistTimer=0;
            try{localStorage.setItem(KEY,JSON.stringify([...firstSeen]));}catch{}
        },1200);
    }
    function stamp(m,now=Date.now()){
        if(Number.isFinite(m._born))return m._born;
        const raw=m.created_at??m.createdAt??m.sent_at??m.timestamp??m.ts;
        let t=typeof raw==="number" || /^\d{10,13}$/.test(String(raw||""))?Number(raw):Date.parse(raw||"");
        if(Number.isFinite(t) && t>0 && t<1e12)t*=1000;
        const key=m.id?"server:"+String(m.id):"";
        if(!Number.isFinite(t))t=firstSeen.get(key)??now;
        t=Math.min(t,now);
        if(key){remember(key,t);t=Math.min(t,firstSeen.get(key)??t);}
        m._born=t;
        return t;
    }
    const recent=(m,now=Date.now())=>!!m && now-stamp(m,now)<(m.gift||(m.isSystem&&/🎁|sovg/i.test(m.text||""))?GIFT_TTL:TTL);
    function trim(rows,now=Date.now()){
        const ordered=rows.filter(m=>recent(m,now)).sort((a,b)=>a._born-b._born);
        if(ordered.length<=MAX_ROWS)return ordered;
        const keep=new Set(ordered.filter(m=>!m.isSystem&&!m.gift).slice(-30));
        for(let i=ordered.length-1;i>=0&&keep.size<MAX_ROWS;i--)keep.add(ordered[i]);
        return ordered.filter(m=>keep.has(m));
    }
    let frame=0;
    function schedule(fn){
        if(frame)return;
        frame=requestAnimationFrame(()=>{frame=0;fn();});
    }
    const ids=new Map();
    function giftUnique(p){
        if(!p.eventId)return true;
        const key=String(p.eventId).slice(0,128);
        if(ids.has(key))return false;
        ids.set(key,Date.now());
        while(ids.size>2048)ids.delete(ids.keys().next().value);
        return true;
    }
    function lastMatch(rows,test){
        for(let i=rows.length-1;i>=0;i--)if(test(rows[i]))return rows[i];
    }
    function addGift(rows,m,now=Date.now()){
        const g=m.gift;
        if(g.batch){
            const row=lastMatch(rows,r=>r.gift?.batch===g.batch && now-r._born<GROUP_MS &&
                r.gift.fromId===g.fromId && r.gift.from===g.from && r.gift.itemId===g.itemId && r.gift.image===g.image);
            const key=g.toId||g.to;
            if(row && row.gift.people.length<12 && !row.gift.people.some(a=>a.key===key)){
                row._born=now;row.gift.people.push({...g.receiver,key,playerId:g.toId});
                row._revision=(row._revision||0)+1;
                return rows;
            }
            g.people=[{...g.receiver,key,playerId:g.toId}];
            m._born=now;rows.push(m);return trim(rows,now);
        }
        const last=lastMatch(rows,r=>r.gift && !r.gift.batch && now-r._born<GROUP_MS &&
            r.gift.from===g.from && r.gift.to===g.to && r.gift.fromId===g.fromId && r.gift.toId===g.toId &&
            r.gift.image===g.image && r.gift.itemId===g.itemId);
        if(last){last._born=now;last.gift.count+=g.count;last._revision=(last._revision||0)+1;return rows;}
        m._born=now;rows.push(m);return trim(rows,now);
    }
    function avatar(name,id){
        const table=typeof players!=="undefined" && Array.isArray(players)?players:(window.players||[]);
        const all=[window.GAME_STATE?.currentUser,...table,...(window.ONLINE_PLAYERS||[])].filter(Boolean);
        const found=id?all.find(p=>[p.pid,p.player_id,p.id].some(v=>v!=null&&String(v)===String(id))):all.find(p=>p.name===name);
        return {name:String(name||"O'yinchi").slice(0,80),emoji:String(found?.emoji||"🙂").slice(0,24),src:found?.customAvatar||found?.avatarUrl||""};
    }
    const previews=new Map();
    function paint(parent,value,placeholder,size){
        parent.textContent=placeholder;
        if(typeof value!=="string")return;
        if(value.length<=32&&!/^https?:/i.test(value)){parent.textContent=value||placeholder;return;}
        // Use a frozen thumbnail so animated gifts in chat do not add dozens of running GIFs.
        if(!/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(value) || value.length>350000)return;
        let promise=previews.get(value);
        if(!promise){
            promise=new Promise(resolve=>{
                const img=new Image();
                img.onload=()=>{
                    try{
                        const c=document.createElement("canvas");c.width=c.height=64;
                        const k=64/Math.max(img.naturalWidth||1,img.naturalHeight||1);
                        const w=(img.naturalWidth||1)*k,h=(img.naturalHeight||1)*k;
                        c.getContext("2d").drawImage(img,(64-w)/2,(64-h)/2,w,h);
                        resolve(c.toDataURL("image/png"));
                    }catch{resolve("");}
                };
                img.onerror=()=>resolve("");
                img.src=value;
            });
            previews.set(value,promise);
            if(previews.size>48)previews.delete(previews.keys().next().value);
        }
        promise.then(src=>{
            if(!src||!parent.isConnected)return;
            const img=new Image(size,size);img.alt="";img.src=src;img.decoding="async";
            parent.replaceChildren(img);
        });
    }
    function giftRow(m){
        const g=m.gift,row=document.createElement("div");row.className="chat-row-card jm-gift-row";
        function add(p,tag,cls,txt){const e=document.createElement(tag);e.className=cls;if(txt!=null)e.textContent=txt;p.appendChild(e);return e;}
        function person(p,a){
            const box=add(p,"div","jm-gift-person");
            const icon=add(box,"span","jm-gift-avatar",a.emoji);
            if(typeof a.src==="string" && /^https?:\/\//i.test(a.src)){
                const img=new Image(40,40);img.alt="";img.loading="lazy";img.decoding="async";img.onerror=()=>icon.replaceChildren(a.emoji);img.src=a.src;icon.replaceChildren(img);
            }else if(a.src)paint(icon,a.src,a.emoji,40);
            box.setAttribute("aria-label",a.name);
            box.title=a.name;
        }
        person(row,g.sender);
        const middle=add(row,"div","jm-gift-middle");
        const pic=add(middle,"span","jm-gift-picture");paint(pic,g.image,"🎁",36);
        pic.title=g.title||"Sovg‘a";
        pic.setAttribute("aria-label",pic.title);
        if(g.count>1)add(middle,"strong","jm-gift-count","×"+g.count);
        add(middle,"span","jm-gift-arrow","»");
        const recipients=add(row,"div","jm-recipients");
        for(const a of g.people||[g.receiver])person(recipients,a);
        return row;
    }
    // The receipt is recorded before visual work enters this bounded queue.
    const pending=[],running=new Set();let active=0,wake=0,epoch=0;
    const MAX_WAIT=192;
    let slowUntil=0;
    function slowFrames(){slowUntil=Date.now()+1800}
    const ceiling=()=>Date.now()<slowUntil?72:160;
    const launched=new Map();
    let next=0;
    function pump(){
        wake=0;
        if(document.hidden||!pending.length||active>=ceiling())return;
        // Give fresh recipients priority, retaining FIFO within each slot.
        let pick=0,oldest=Infinity;
        for(let i=0;i<pending.length;i++){
            const when=launched.get(pending[i].key)??-Infinity;
            if(when<oldest){oldest=when;pick=i;}
        }
        // Pack a burst more tightly without changing flight duration.
        let depth=0;
        for(const task of pending)if(task.key===pending[pick].key)depth++;
        const delay=oldest+(depth>=8?17:depth>=4?32:depth>=2?48:80)-Date.now();
        if(delay>0){wake=setTimeout(pump,delay);return;}
        const task=pending.splice(pick,1)[0];
        launched.delete(task.key);launched.set(task.key,Date.now());
        if(launched.size>96)launched.delete(launched.keys().next().value);
        active++;let done=false;
        const finish=()=>{if(done)return;done=true;clearTimeout(timeout);active--;running.delete(finish);requestPump()};
        const timeout=setTimeout(finish,6000);running.add(finish);
        next=Date.now()+(Date.now()<slowUntil?42:pending.length>=6?17:32);
        try{task(()=>finish(),()=>!done&&task.epoch===epoch&&!document.hidden)}catch{finish()}
        requestPump();
    }
    function requestPump(){if(!wake&&pending.length&&active<ceiling()&&!document.hidden)wake=setTimeout(pump,Math.max(0,next-Date.now()))}
    function visual(key,run,units=1,credit=()=>{}){
        const generation=epoch;
        const task=(finish,valid)=>run(finish,valid,task.units);
        task.units=units;task.credit=credit;
        task.epoch=generation;
        task.key=key;
        // Preserve a short sequence for each avatar. Coalesce only visual overflow.
        let count=0,first=-1;
        for(let i=0;i<pending.length;i++)if(pending[i].key===key){
            if(first<0)first=i;
            count++;
        }
        if(count>=160){
            task.units+=pending.splice(first,1)[0].units;
        }
        else if(pending.length>=MAX_WAIT){
            // Discard a redundant visual from the fullest stream, leaving
            // the last image for every sender/recipient wherever possible.
            const sizes=new Map([[key,1]]);
            let fullest=key,max=1;
            for(const t of pending){
                const n=(sizes.get(t.key)||0)+1;
                sizes.set(t.key,n);
                if(n>max){max=n;fullest=t.key}
            }
            const at=max>1?pending.findIndex(t=>t.key===fullest):0;
            const old=pending.splice(Math.max(0,at),1)[0];
            // Transfer the receipt to a real landing, never discard its count.
            const peer=old.key===key?task:pending.find(t=>t.key===old.key);
            if(peer)peer.units+=old.units;
            else setTimeout(()=>{if(epoch===old.epoch)old.credit(old.units)},2800);
        }
        pending.push(task);requestPump()
    }
    document.addEventListener("visibilitychange",()=>document.hidden?resetVisual():requestPump());
    function resetVisual(){window.JMCatalog?.clearGiftSparks?.();epoch++;launched.clear();clearTimeout(wake);wake=next=0;for(const task of pending)task.credit(task.units);pending.length=0;window.jmClearFlights?.();for(const finish of [...running])finish();document.querySelectorAll(".gift-fly,.gift-note,.jm-full-gift").forEach(e=>e.remove());}
    window.JMChat={MAX_ROWS,TTL,GIFT_TTL,stamp,recent,trim,schedule,giftUnique,addGift,avatar,giftRow,visual,resetVisual,slowFrames,
        load:()=>({active,pending:pending.length})};
})();

// Keep the composer and the latest messages in the visible mobile viewport.
;(()=>{
 const input=document.getElementById("chat-input"),shell=document.querySelector(".app-shell");
 if(!input||!shell)return;
 const viewport=window.visualViewport;
 let frame=0;
 function resize(){
    frame=0;
    const typing=document.activeElement===input;
    shell.classList.toggle("jm-writing",typing);
    if(!typing){
        shell.style.removeProperty("--jm-screen");
        shell.style.removeProperty("--jm-offset");
        return;
    }
    shell.style.setProperty("--jm-screen",Math.round(viewport?.height||innerHeight)+"px");
    shell.style.setProperty("--jm-offset",Math.round(viewport?.offsetTop||0)+"px");
    const list=document.getElementById("chat-list");
    if(list)list.scrollTop=list.scrollHeight;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(resize)}
 input.addEventListener("focus",schedule);
 input.addEventListener("blur",schedule);
 viewport?.addEventListener("resize",schedule);
 viewport?.addEventListener("scroll",schedule);
 window.addEventListener("resize",schedule);
})();
