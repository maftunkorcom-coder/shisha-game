"use strict";
(() => {
    const allowed = () => window.GAME_STATE?.isAdmin === true && window.ShishaOnline?.serverAdmin?.()===true;
    const byId = id => document.getElementById(id);
    const el = (tag, css, txt) => {
        const e = document.createElement(tag);
        e.style.cssText = css || "";
        if (txt != null) e.textContent = txt;
        if (tag==="button") e.type="button";
        return e;
    };
    const field="width:100%;padding:11px;margin:5px 0;border-radius:12px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:16px";
    const tile="padding:14px 8px;border-radius:14px;background:#1e293b;color:#fff;font-weight:750;font-size:14px";
    const say = msg => window.showToast?.(msg);
    let pid,query="",scroll=0,home=false;
    function close() {
        byId("adm-win")?.remove();
        if(byId("sa-overlay")?.classList.contains("open")) window.ShishaAdmin?.close();
    }
    window.jmAdminClose=close;
    function win(title, main=false) {
        if(!allowed()) throw Error("Admin access required");
        close();home=main;
        const back=el("div");back.id="adm-win";
        const box=back.appendChild(el("div"));box.className="jm-admin-card";
        box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label",title);
        const head=box.appendChild(el("div"));head.className="jm-admin-head";
        if(!main){
            const prev=head.appendChild(el("button","",window.JMLang.t("‹ Menyu")));
            prev.onclick=backToMenu;
        }
        head.appendChild(el("strong","",title));
        const x=head.appendChild(el("button","","✕"));x.setAttribute("aria-label",window.JMLang.t("Yopish"));x.onclick=close;
        document.body.appendChild(back);
        return box;
    }
    function backToMenu(){
        if (!allowed()) {close();return;}
        render();
    }
    window.jmAdminBack=backToMenu;
    const tab = key => () => {
        if(!allowed() || !window.ShishaAdmin?.isAdmin()) return say(window.JMLang.t("Ruxsat yo‘q"));
        close();window.ShishaAdmin.open(key);
    };
    function moderator(){
        const box=win(window.JMLang.t("Moderator"));
        box.appendChild(el("p","margin:8px 0 14px",window.JMLang.t("O‘yinchi ID ")+pid));
        const target=pid;
        for (const on of [true,false]){
            const label=on?"Moderator qilish":"Moderatorlikni olish";
            const b=box.appendChild(el("button",tile+";width:100%;margin-bottom:10px;background:"+(on?"#047857":"#9f1239"),label));
            b.onclick=async()=>{
                if(!allowed()||!box.isConnected||box.dataset.busy==="1") return;
                if(!window.confirm("ID "+target+" · "+label+"?")) return;
                box.dataset.busy="1";
                try {
                    const r=await window.sb.rpc("shisha_set_role",{p_auth_key:window.__SHISHA_AUTH_KEY,p_player_id:target,p_moder:on});
                    say(r.error || r.data===false || r.data?.ok===false?window.JMLang.t("Saqlanmadi"):window.JMLang.t("Saqlandi"));
                } catch {say(window.JMLang.t("Ulanish xatosi"));}
                finally {delete box.dataset.busy;}
            };
        }
    }
    const items=(kind="gift",cat="all")=>window.itemsWindow(win,el,field,tile,kind,cat);
    function render(){
        const box=win(window.JMLang.t("Admin panel"),true);
        const extra=window.adminExtra(win,el,field,tile);
        if(pid) box.appendChild(el("div","color:#fcd372;font-size:14px;margin:4px 0 10px",window.JMLang.t("O‘yinchi ID ")+pid));
        const search=box.appendChild(el("input",field));
        search.type="search";search.placeholder=window.JMLang.t("Bo‘lim qidirish");search.value=query;
        search.setAttribute("aria-label",search.placeholder);
        const sections=[];
        function group(title, links){
            title=window.JMLang.t(title);
            const block=box.appendChild(el("section"));
            block.appendChild(el("h3","",title));
            const grid=block.appendChild(el("div"));grid.className="jm-admin-grid";
            const buttons=links.map(([label,run])=>{
                label=window.JMLang.t(label);
                const b=grid.appendChild(el("button","",label));
                b.onclick=async()=>{
                    if(!allowed() || !b.isConnected || b.disabled) return;
                    scroll=box.scrollTop;b.disabled=true;
                    try {await run();} catch {say(window.JMLang.t("Bo‘limni ochib bo‘lmadi"));}
                    finally {b.disabled=false;}
                };
                return b;
            });
            sections.push({block,buttons,title});
        }
        const player=[["👥 O‘yinchilar",tab("players")],["🎁 Berish va ID",()=>extra.give(pid)],["📜 Bon tarixi",()=>extra.history(pid)],["🚫 Ban boshqaruvi",()=>extra.ban(pid)],["📋 Ban ro‘yxati",()=>extra.banned()]];
        if(pid)player.unshift(["✏️ Profilni tahrirlash",()=>{close();window.ShishaAdmin.openAdminEditProfileModal(pid);}],["🛡 Moderator",moderator]);
        group(window.JMLang.t("O‘yinchilar"),player);
        group(window.JMLang.t("Xabarlar"), [
            ["💬 Stol chatlari · 24 soat",()=>window.JMMail.archive(win(window.JMLang.t("Stol chatlari")),false)],
            ["✉️ Xabarlar",()=>window.JMMail.archive(win(window.JMLang.t("Xabarlar")),true)],
            ["⚑ Shikoyatlar",()=>window.JMModeration.panel(win(window.JMLang.t("Shikoyatlar")),true)],
            ["📢 E’lon yuborish",tab("broadcast")],["📰 Yangilik va qoidalar",tab("content")]]);
        group(window.JMLang.t("O‘yin"), [["🪑 Stol va musiqa",tab("tables")],["🎨 Fon, kirish rasmi va ramkalar",()=>extra.design()],["🎞 GIF / APNG ramkalar",()=>extra.design("stol")],["😊 Chat smayllari",()=>items("smile","gif")],["🎁 Sovg‘a va smayl yuklash",items]]);
        group(window.JMLang.t("Bon va VIP"),[["💎 Paket va narxlar",tab("economy")],["⏱ Faollik bonusi",()=>window.activeBonusWindow(win,el,field,tile)]]);
        group(window.JMLang.t("Boshqaruv"),[["📢 Obuna kanali",()=>window.JMJoin.edit(win(window.JMLang.t("Obuna kanali")))],["🛡 Mansab va huquqlar",()=>window.JMStaff.open(win(window.JMLang.t("Mansab va huquqlar")),el,field,tile,pid)],["📊 Statistika",tab("dashboard")],["⚙️ Tizim",tab("system")]]);
        const empty=box.appendChild(el("p","padding:16px 0;text-align:center",window.JMLang.t("Bo‘lim topilmadi")));
        const clean=s=>s.toLowerCase().replace(/['‘’`ʻʼ]/g,"").trim();
        search.oninput=()=>{
            query=search.value;const term=clean(query);
            for(const {block,buttons,title} of sections){
                buttons.forEach(b=>b.hidden=!clean(title+" "+b.textContent).includes(term));
                block.hidden=buttons.every(b=>b.hidden);
            }
            empty.hidden=sections.some(s=>!s.block.hidden);
        };
        search.oninput();box.scrollTop=scroll;
    }
    window.openAdminMenu=(id,section,kind,cat)=>{
        if(!allowed()) return;
        window.closeFeatureModal?.();window.closeProfileModal?.();
        pid=Number.isSafeInteger(Number(id))&&Number(id)>0?Number(id):undefined;
        query="";scroll=0;
        if(section==="items"){document.getElementById("fx-panel")?.clearMarks?.(); return items(kind,cat);}
        render();
    };
    document.addEventListener("keydown",e=>{
        if(e.key!=="Escape" || e.defaultPrevented)return;
        if(byId("sa-overlay")?.classList.contains("open") || (byId("adm-win")&&!home))backToMenu();
        else if(byId("adm-win"))close();
        else return;
        e.preventDefault();e.stopPropagation();
    },true);
})();
