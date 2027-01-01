"use strict";
window.JMSmiles=(()=>{
 const toast=t=>window.showToast?.(t);
 let queue=Promise.resolve();
 function call(action,qty=null,cost=null){
  const key=window.__SHISHA_AUTH_KEY;
  const task=queue.then(async()=>{
   if(!key||key!==window.__SHISHA_AUTH_KEY||!window.sb)throw Error("Ulanishni kuting");
   const {data,error}=await window.sb.rpc("jm_smile24",{p_auth_key:key,p_action:action,p_qty:qty,p_cost:cost});
   if(error||!data||key!==window.__SHISHA_AUTH_KEY)throw Error("Smayl serverini tekshiring");
   if(data.error)throw Error(({funds:"Bon yetmaydi",empty:"Smayl tugadi",stale:"Narx o‘zgardi. Qayta oching"})[data.error]||"Amal bajarilmadi");
   document.querySelectorAll(".jm-qty").forEach(e=>e.textContent="😊 "+data.qty+" ta");
   if(action==="buy"){
    window.GAME_STATE.currentUser.hearts=data.balance;
    window.syncBalanceUI?.();window.scheduleSaveState?.();
   }
   return data;
  });
  queue=task.catch(()=>{});return task;
 }
 function shop(admin=false){
  if(document.getElementById("jm-pack"))return;
  const d=document.createElement("dialog");d.id="jm-pack";
  d.innerHTML=`<style>#jm-pack{width:min(90vw,360px);box-sizing:border-box;margin:auto;background:linear-gradient(145deg,#fff9ed,#f5edff);color:#34204e;border:2px solid #ffd675;padding:18px;border-radius:24px;max-height:83dvh;overflow:auto;font:14px system-ui}#jm-pack::backdrop{background:#170c32ac}#jm-pack button,#jm-pack input{padding:10px;border-radius:12px;background:white;font-weight:700}#jm-pack section{display:flex;gap:5px;margin:10px 0}#jm-pack section button:first-child,#jm-pack form button{background:linear-gradient(#ffe79f,#ffc04c);flex:1}#jm-pack input{width:100%;box-sizing:border-box;margin:4px 0 10px}</style>
  <button style="float:right">✕</button><h2 style="font-size:18px;font-weight:850">${window.JMLang.h("Smayl paketlari")}</h2><b class="jm-qty"></b><main></main><output role="status"></output>`;
  const list=d.querySelector("main"),status=d.querySelector("output");
  d.querySelector("button").onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal();
  let busy=false;
  async function draw(a="read",q,c){
   if(busy)return;busy=true;status.textContent="…";
   try{
    const r=await call(a,q,c);list.replaceChildren();
    status.textContent=a==="buy"?"✓ "+q+" ta smayl qo‘shildi":a==="read"?"":window.JMLang.t("Saqlandi");
    for(const p of r.packs){
     const row=document.createElement("section");list.append(row);
     const b=document.createElement("button");row.append(b);b.textContent=p.qty+" ta · "+p.cost+" ♥"+(admin?" ✎":window.JMLang.t(" · Sotib olish"));
     b.onclick=()=>{if(admin){f.elements.qty.value=p.qty;f.elements.cost.value=p.cost}else draw("buy",p.qty,p.cost)};
     if(admin){const x=document.createElement("button");row.append(x);x.textContent=window.JMLang.t("Yashirish");x.onclick=()=>draw("hide",p.qty)}
    }
    if(!r.packs.length)list.textContent=window.JMLang.t("Paket yo‘q");
   }catch(e){status.textContent=e.message}finally{busy=false}
  }
  const f=document.createElement("form");
  if(admin){
   f.innerHTML=("<label>"+window.JMLang.h("Smayl soni")+"<input required name=\"qty\" type=\"number\" min=\"1\" max=\"1000000\"></label><label>Narx ♥<input required name=\"cost\" type=\"number\" min=\"1\" max=\"100000000\"></label><button>Qo‘shish / saqlash</button>");
   f.onsubmit=e=>{e.preventDefault();draw("save",+f.elements.qty.value,+f.elements.cost.value)};d.append(f);
  }
  draw();
 }
 function mount(box){
  const b=document.createElement("button");
  b.style.cssText="margin:4px 10px;padding:9px;background:#fff0c2;color:#482452;border-radius:14px;font-weight:800;flex:none";
  b.innerHTML='<span class="jm-qty">😊 …</span>　＋ Smayl sotib olish';b.onclick=()=>shop();box.append(b);
  call("read").catch(e=>toast(e.message));
 }
 return {shop,mount,async use(){try{await call("use");return true}catch(e){toast(e.message);if(e.message==="Smayl tugadi")shop();return false}}};
})();
