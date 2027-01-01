"use strict";
/* JM · Five visual themes. UI-only; no server, pricing, or game-state writes. */
(() => {
    const sets = [
        {id:"neon", name:"1. Neon binafsha", desc:"Profil · binafsha / Bon · pushti / Lenta · neon"},
        {id:"royal", name:"2. Oltin Royal", desc:"To‘q ko‘k va oltin"},
        {id:"national", name:"3. Milliy naqsh", desc:"Qaymoq rang, feruza va zar"},
        {id:"ice", name:"4. Muzli kristall", desc:"Profil · muz / Bon va Lenta · zumrad"},
        {id:"classic", name:"5. JM Klassik", desc:"Oq va ixcham"}
    ];
    const valid = v => sets.some(s => s.id===v);
    const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
    const write = (k,v) => { try { localStorage.setItem(k,v); } catch {} };
    const account = () => {
        const id = Number(window.GAME_STATE?.currentUser?.pid);
        return Number.isSafeInteger(id) && id > 0 ? String(id) : "device";
    };
    const key = a => "jm-ui-theme-v1:" + a;
    let activeAccount = account();
    let chosen = read(key(activeAccount));
    if (!valid(chosen)) chosen = "ice";
    function paint() {
        document.documentElement.dataset.jmTheme = chosen;
        for (const el of document.querySelectorAll("[data-jm-theme-choice]")) {
            el.checked = el.value === chosen;
        }
    }
    function syncAccount() {
        const current = account();
        if (current === activeAccount) return;
        activeAccount = current;
        const stored = read(key(current));
        chosen = valid(stored) ? stored : "ice";
        paint();
    }
    function registerAccount(isNew) {
        syncAccount();
        if(isNew&&activeAccount!=="device"&&!valid(read(key(activeAccount))))set("classic");
    }
    function set(value) {
        if (!valid(value)) return false;
        syncAccount();
        chosen = value;
        write(key(activeAccount),chosen);
        paint();
        return true;
    }
    function picker() {
        syncAccount();
        return `<fieldset class="jm-theme-picker"><legend>${window.JMLang?.h("🎨 O‘yin dizayni")||"🎨 O‘yin dizayni"}</legend><div class="jm-theme-options">${sets.map(t=>`
          <label class="jm-theme-option" data-preview="${t.id}">
            <input type="radio" name="jm-ui-theme" data-jm-theme-choice value="${t.id}" ${chosen===t.id?"checked":""}>
            <span class="jm-theme-preview" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span class="jm-theme-name">${t.id==="classic"?(window.JMR46?.t("theme")||t.name):(window.JMLang?.h(t.name)||t.name)}</span><small>${t.id==="classic"?(window.JMR46?.t("themeDesc")||t.desc):(window.JMLang?.h(t.desc)||t.desc)}</small>
          </label>`).join("")}</div></fieldset>`;
    }
    function panel() {
        const title = document.getElementById("feature-modal-title");
        const dialog = document.getElementById("feature-modal-dialog");
        if (!title || !dialog) return;
        // Only these sections are themed. Leave all other feature modals alone.
        const text = title.textContent || "";
        const translated = s=>window.JMLang?.t(s)||s;
        const kind = /Bon va Paketlar/i.test(text) || text===translated("🎁 Bon va Paketlar") ? "bon" : /Lenta\s*(?:&|va)\s*Stollar/i.test(text) || text===translated("👥 Lenta & Stollar") || text===translated("📋 Lenta va Stollar") ? "lenta" : "";
        if (/^\s*(?:🏆\s*)?Reyting\s*$/i.test(text)||text===translated("🏆 Reyting")) dialog.dataset.jmRanking="1";
        else delete dialog.dataset.jmRanking;
        if (kind) dialog.dataset.jmPanel=kind;
        else delete dialog.dataset.jmPanel;
    }
    window.JMTheme = {set,picker,get:()=>chosen,syncAccount,panel,registerAccount};
    paint();
    document.addEventListener("change", ev => {
        const input=ev.target;
        if (input?.matches?.("[data-jm-theme-choice]") && input.checked) set(input.value);
    });
    function start() {
        const title=document.getElementById("feature-modal-title");
        if (title) new MutationObserver(panel).observe(title,{childList:true,characterData:true,subtree:true});
        panel();
        syncAccount();
        setInterval(syncAccount,1500);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",start,{once:true});
    else start();
})();
