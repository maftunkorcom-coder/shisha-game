"use strict";
(()=>{
 const admin=()=>window.GAME_STATE?.isAdmin===true&&window.ShishaOnline?.serverAdmin?.()===true;
 const room=()=>Number(window.GAME_STATE?.activeTable)||1;
 const notify=t=>window.showToast?.(t);
 async function call(cmd,t=0,ref="",body=""){
    if(!window.sb||!window.__SHISHA_AUTH_KEY)throw Error("Serverga ulanmagan");
    const r=await window.sb.rpc("jm_chat16",{p_auth_key:window.__SHISHA_AUTH_KEY,p_cmd:cmd,p_room:t,p_ref:String(ref),p_body:body});
    if(r.error||r.data==null)throw Error(r.error?.message||"Server javob bermadi");
    return r.data;
 }
 let checking=false,delay=0;
 const seen=new Map();
 function remove(t,ids){
    const now=Date.now();
    for(const [k,expiry] of seen)if(expiry<now)seen.delete(k);
    for(const id of ids)seen.set(t+"/"+id,now+3600000);
    if(t!==room()||!ids.length)return;
    const next=chatMessages.filter(m=>!m.id||!seen.has(t+"/"+m.id));
    if(next.length!==chatMessages.length){chatMessages=next;renderChat()}
 }
 async function sync(){
    if(checking||document.hidden||Date.now()<delay||!window.__SHISHA_AUTH_KEY||!chatMessages.some(m=>m.id))return;
    checking=true;
    const t=room();
    try{const ids=await call("removed",t);if(Array.isArray(ids))remove(t,ids)}
    catch{delay=Date.now()+60000}finally{checking=false}
 }
 setInterval(sync,8000);
 window.addEventListener("jm-return",sync);
 const make=(p,tag,text,style="")=>{const e=document.createElement(tag);e.style.cssText=style;e.textContent=text;p.appendChild(e);return e};
 const btn=(p,text,fn)=>{const b=make(p,"button",text,"padding:9px 11px;border-radius:10px;background:#334665;color:white;font-weight:700;margin:3px");b.type="button";b.onclick=fn;return b};
 function report(row,id,text){
    const b=btn(row,window.JMLang.t("⚑ Shikoyat"),async()=>{
        if(!confirm("Faqat shu xabar va ikkala o‘yinchi ID raqami adminga yuborilsinmi?"))return;
        b.disabled=true;
        try{if(await call("report",0,id,text)!==true)throw Error();notify(window.JMLang.t("Shikoyat yuborildi"));b.textContent=window.JMLang.t("Yuborildi")}
        catch{b.disabled=false;notify("Tasdiqlanmadi. 20 soniyadan keyin qayta urining.")} 
    });
    b.style.cssText="display:block;font-size:11px;color:#8a244c;margin-top:5px;font-weight:bold";
 }
 function panel(box,reports=false){
    if(!admin())return;
    let current=room(),seq=0,busy=false;
    if(!reports){
        const input=make(box,"input","","width:90px;padding:10px;color:white;background:#132342;border:1px solid #657290;border-radius:10px");
        input.type="number";input.value=current;input.min=1;input.max=600;
        btn(box,window.JMLang.t("Stolni ochish"),()=>{const n=Number(input.value);if(!Number.isInteger(n)||n<1||n>600)return notify("Stol 1–600");current=n;load()});
    }
    btn(box,window.JMLang.t("↻ Yangilash"),()=>load());
    const status=make(box,"p","","margin:10px 0;color:#ffe19b"),list=make(box,"div","");
    async function load(auto=false){
        if(!box.isConnected||!admin()||(auto&&busy))return;
        const ticket=++seq,t=current;busy=true;
        if(!auto){list.replaceChildren();status.textContent=window.JMLang.t("Yuklanmoqda…")}
        try{
            const data=await call(reports?"reports":"list",t);
            if(ticket!==seq||!box.isConnected||!admin())return;
            if(!Array.isArray(data))throw Error();
            status.textContent=(reports?window.JMLang.t("Shikoyatlar"):window.JMLang.t("Stol ")+t+" · 10 daqiqa")+" · "+data.length;
            list.replaceChildren();
            for(const m of data){
                const r=make(list,"div","","border-radius:14px;background:#202d46;margin:8px 0;padding:12px;overflow-wrap:anywhere");
                make(r,"strong",reports?"ID "+m.reporter+" shikoyati · ID "+m.other_id:(m.sender_name||"Stol")+" · ID "+(m.player_id||"—"));
                make(r,"p",reports?m.body:m.text,"margin:7px 0;white-space:pre-wrap");
                make(r,"small",new Date(m.sent_at||m.created_at).toLocaleTimeString());
                const b=btn(r,reports?window.JMLang.t("Yakunlash"):window.JMLang.t("O‘chirish"),async()=>{
                    if(!admin()||!confirm(reports?"Shikoyat yozuvi o‘chirilsinmi?":window.JMLang.t("Shu xabar barcha o‘yinchilar uchun o‘chirilsinmi?")))return;
                    b.disabled=true;
                    try{
                        if(await call(reports?"resolve":"delete",t,reports?m.id:m.mid)!==true)throw Error();
                        if(!reports)remove(t,[m.mid]);
                        await load();
                    }catch{notify(window.JMLang.t("O‘chirilmadi. Yangilang."));b.disabled=false}
                });
            }
        }catch{if(ticket===seq)status.textContent="Yuklanmadi. R16 SQL va admin huquqini tekshiring."}
        finally{if(ticket===seq)busy=false}
    }
    load();
    const timer=setInterval(()=>{if(!box.isConnected||!admin())clearInterval(timer);else if(!document.hidden)load(true)},10000);
 }
 window.JMModeration={panel,report,async erase(t,id){
    if(!admin()||await call("delete",t,id)!==true)throw Error("Xabar o‘chirilmadi");
    remove(t,[id]);
 },removed:id=>(seen.get(room()+"/"+id)||0)>Date.now()};
})();
