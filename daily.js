"use strict";
window.JMDaily=(()=>{
 const prizes=[5,10,15,20,25,30,40];
 let pending=false,timer,until=0,account,tries=0;
 function show(day,award){
  document.getElementById("jmDaily")?.remove();
  const box=document.createElement("dialog");
  box.id="jmDaily";
  box.setAttribute("aria-labelledby","dailyTitle");
  box.innerHTML=`<style>
  #jmDaily{box-sizing:border-box;width:min(92vw,380px);max-height:92dvh;overflow:auto;margin:auto;border:1px solid #f5ce86;border-radius:26px;padding:22px 16px;color:white;text-align:center;background:radial-gradient(ellipse at 50% 20%,#80409d,transparent 55%),linear-gradient(155deg,#382260,#181133);box-shadow:0 16px 60px #16072f77;font:14px/1.4 system-ui}
  #jmDaily::backdrop{background:#120a27a8}
  #jmDaily h2{font-size:21px;font-weight:800;margin:0}
  #jmDaily section{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:16px 0}
  #jmDaily section div{border-radius:13px;padding:9px 0;background:#ffffff10;border:1px solid #ffffff25;font-size:11px}
  #jmDaily section div:last-child{grid-column:span 2;background-image:linear-gradient(110deg,#ffa95430,#f7186d36)}
  #jmDaily b{display:block;font-size:16px}
  #jmDaily section .past{color:#8bf5d7}
  #jmDaily section .now{background-color:#ffdd8b;color:#45203d;border-color:#fff2ca;box-shadow:0 0 14px #ffbd4855}
  #jmDaily button{width:100%;border-radius:16px;background:linear-gradient(#ffe6a3,#ffb646);color:#411938;font-size:17px;font-weight:850;padding:13px;margin-top:16px}
  </style><h2 id="dailyTitle">${window.JMLang.h("Kunlik sovg‘a")}</h2>
  <div style="font-size:52px;line-height:1.3">🎁</div>
  <div style="font-size:30px;font-weight:900;color:#ffdb87">+${award} ♥</div>
  ${day}-kun sovg‘asi balansga qo‘shildi
  <section>${prizes.map((p,i)=>`<div class="${i+1===day?'now':i<day?'past':''}">${i<day?'✓ ':''}${i+1}-kun<b>${i===6?'👑 ':''}${p} ♥</b></div>`).join("")}</section>
  <div style="color:#e6d9ff;font-size:13px">${day===7?'7 kun yakunlandi! Ertaga yana 1-kundan boshlaysiz.':'Ertaga +'+prizes[day]+' ♥ oling. Bir kunni o‘tkazib yuborsangiz, hisob 1-kundan boshlanadi.'}</div>
  <button type="button">Oldim ✓</button>`;
  box.querySelector("button").onclick=()=>box.close();
  box.onclose=()=>box.remove();
  document.body.append(box);box.showModal();
 }
 async function check(){
  const online=window.ShishaOnline;
  if(document.hidden||pending||!online?.isConnected())return;
  const key=online.getAuthKey(),u=window.GAME_STATE?.currentUser;
  if(!key||!u?.pid)return;
  if(account===key&&Date.now()<until)return;
  pending=true;clearTimeout(timer);
  try{
   const {data,error}=await online.getClient().rpc("jm_daily21",{p_auth_key:key});
   if(error||!data||!Number.isFinite(Date.parse(data.reset_at)))throw Error("Daily unavailable");
   if(key!==online.getAuthKey()||u.pid!==window.GAME_STATE.currentUser.pid)return;
   account=key;tries=0;until=Date.parse(data.reset_at);
   timer=setTimeout(check,Math.min(86401000,Math.max(60000,until-Date.now()+1000)));
   if(data.award>0&&prizes[data.day-1]===data.award){
    window.GAME_STATE.currentUser.hearts=data.balance;
    window.syncBalanceUI?.();window.scheduleSaveState?.();
    show(data.day,data.award);
   }
  }catch(e){console.warn("JM Daily",e.message);if(++tries<=3)timer=setTimeout(check,tries*15000)}
  finally{pending=false}
 }
 document.addEventListener("visibilitychange",check);
 window.addEventListener("pageshow",check);
 window.addEventListener("online",check);
 return check;
})();
