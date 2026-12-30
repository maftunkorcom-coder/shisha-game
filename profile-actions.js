"use strict";
window.JMActions=(()=>{
 const busy=new Set(),used=new Set();
 const user=()=>window.GAME_STATE?.currentUser;
 const notify=t=>window.showToast?.(t);
 const accepted=r=>!!r&&!r.error&&!!r.data&&r.data.ok!==false&&r.data.success!==false&&!r.data.error;
 const key=id=>"jm.love.once."+user()?.pid+"."+id;
 function seen(k){try{return used.has(k)||localStorage.getItem(k)==="1"}catch{return used.has(k)}}
 function mark(k){used.add(k);try{localStorage.setItem(k,"1")}catch{}}
 const amount=v=>Number.isSafeInteger(Number(v))&&Number(v)>=2&&Number(v)<=100000&&Number(v)%2===0;
 const price=d=>Math.max(0,Math.floor(Number(d.uxaj??d.love)||0));
 async function once(k,fn){
    if(busy.has(k))return;
    busy.add(k);
    try{return await fn()}catch{notify("Ulanish uzildi. Natijani qayta tekshiring");}finally{busy.delete(k)}
 }
 function canTake(d){return !d.uxaj_locked&&!seen(key(d.id))&&!d.already_taken}
 async function advance(before){
    if(!before?.id || before.uxaj==null)return;
    try{
        const r=await window.sb.rpc("shisha_profile_stats",{p_player_id:before.id,p_name:""});
        if(!accepted(r)||Number(r.data.id)!==Number(before.id))return;
        if(Number(r.data.uxaj)===Number(before.uxaj)){
            const ok=await window.ShishaOnline?.recordStat?.(before.id,"uxaj");
            if(!ok)notify("Uxaj hisoblagichi tasdiqlanmadi");
        }
    }catch{notify("Uxaj hisoblagichini yangilab bo‘lmadi");}
    window.jmRefreshStats?.(before.name);
 }
 async function love(d,refuse=false){
    const u=user(),target=Number(d.id),k=key(target);
    if(!u?.pid||!target||!window.__SHISHA_AUTH_KEY)return notify("Ulanishni kuting");
    if(!refuse && (!canTake(d)||target===Number(u.pid)))return notify("So‘rov yuborib bo‘lmaydi");
    if(refuse && target!==Number(u.pid))return;
    return once("love",async()=>{
        const cost=price(d);
        if(!(Number(u.hearts)>=cost))return notify("Bon yetmaydi");
        const label=refuse?"Rad etish":"I LOVE · "+(d.name||"ID "+target);
        if(!window.confirm(label+" · "+cost+" bon?"))return;
        const check=await window.sb.rpc("shisha_profile_stats",{p_player_id:target,p_name:""});
        if(!accepted(check)||Number(check.data.id)!==target||price(check.data)!==cost||
            Number(check.data.love_by||0)!==Number(d.love_by||0)||(!refuse&&!canTake(check.data))||user()!==u)
            return notify("Profil o‘zgardi. Qayta oching");
        const r=await window.sb.rpc(refuse?"shisha_refuse_love":"shisha_take_love",
          {p_auth_key:window.__SHISHA_AUTH_KEY,...(refuse?{}:{p_target:target,p_price:cost})});
        if(!accepted(r))return notify("Server tasdiqlamadi. Profilni yangilang");
        if(!refuse)mark(k);
        if(user()!==u)return;
        u.hearts=Number.isSafeInteger(r.data.balance)&&r.data.balance>=0?r.data.balance:Math.max(0,Number(u.hearts)-cost);
        window.syncBalanceUI?.();window.scheduleSaveState?.();
        await advance(check.data);window.jmRefreshStats?.(d.name||u.name);
        window.bigNotice?.("I LOVE",refuse?"Rad etildi":(d.name||"ID "+target)+" ga so‘rov yuborildi");
    });
 }
 return {advance,once,accepted,amount,price,love,canTake};
})();
