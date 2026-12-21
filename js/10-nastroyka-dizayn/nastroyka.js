"use strict";
// === Nastroyka: toggle tugmalari, Lite GPU, 60 / 90 / 120 / Avto FPS qotmaslik rejimi ===
function renderSettingToggle(key, label) {
    const on = Boolean(GAME_STATE.settings && GAME_STATE.settings[key]);
    return `
        <button type="button" data-action="toggle-setting" data-key="${escapeHtml(key)}" class="w-full p-2.5 rounded-xl bg-white/5 border border-white/15 flex items-center justify-between active:scale-95 transition">
            <span class="font-bold text-slate-100">${escapeHtml(label)}</span>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${on ? "bg-emerald-500/30 text-emerald-200 border border-emerald-400/50" : "bg-rose-500/25 text-rose-200 border border-rose-400/40"}">${on ? "YOQILGAN" : "O'CHIQ"}</span>
        </button>
    `;
}

function renderFpsSelector() {
    const curMode = String((GAME_STATE.settings && GAME_STATE.settings.fpsMode) || "auto");
    const antiLagOn = GAME_STATE.settings ? (GAME_STATE.settings.autoAntiLag !== false) : true;
    const stats = (window.SHISHA_FPS && typeof window.SHISHA_FPS.getStats === "function")
        ? window.SHISHA_FPS.getStats()
        : { liveFps: 60, lowFpsActive: false, targetFps: 60 };

    const btn = (mode, title, sub) => `
        <button type="button" data-action="set-fps-mode" data-fps="${mode}" onclick="setFpsMode('${mode}')" class="fps-chip-btn ${curMode === mode ? "active" : ""}">
            ${title}<span class="fps-chip-sub">${sub}</span>
        </button>
    `;

    return `
        <div id="fps-settings-card" class="p-2.5 rounded-xl bg-white/5 border border-emerald-400/25 space-y-2">
            <div class="flex items-center justify-between gap-2">
                <div class="text-[11px] font-extrabold text-emerald-200">⚡ FPS va Qotmaslik</div>
                <span id="fps-live-badge" class="fps-live-pill ${stats.lowFpsActive || stats.liveFps < 35 ? "warn" : ""}">${stats.liveFps} FPS • ${stats.lowFpsActive ? "Yengil" : "Barqaror"}</span>
            </div>
            <div class="fps-chip-grid">
                ${btn("auto", "Avto", "Tavsiya")}
                ${btn("60", "60", "Tejamkor")}
                ${btn("90", "90", "Silliq")}
                ${btn("120", "120", "Maks")}
            </div>
            <div id="fps-mode-hint" class="text-[10px] text-slate-300 leading-snug">
                ${curMode === "auto" ? `Avto rejim faol (${stats.targetFps} FPS maqsad). Qotsa yengil rejimga o'tadi.` : `${curMode} FPS rejimi yoqilgan.`}
            </div>
            <button type="button" data-action="toggle-anti-lag" onclick="toggleAutoAntiLag()" class="w-full p-2 rounded-lg bg-black/30 border border-white/15 flex items-center justify-between active:scale-95 transition">
                <span class="text-[10.5px] font-bold text-slate-100">🛡️ Avto qotishga qarshi himoya</span>
                <span class="px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${antiLagOn ? "bg-emerald-500/30 text-emerald-200 border border-emerald-400/50" : "bg-rose-500/25 text-rose-200 border border-rose-400/40"}">${antiLagOn ? "YOQILGAN" : "O'CHIQ"}</span>
            </button>
        </div>
    `;
}

function setFpsMode(mode) {
    const clean = ["auto", "60", "90", "120"].includes(String(mode)) ? String(mode) : "auto";
    if (!GAME_STATE.settings) GAME_STATE.settings = {};
    GAME_STATE.settings.fpsMode = clean;
    if (clean === "auto") GAME_STATE.settings.autoAntiLag = true;
    applyPerfClasses();
    if (window.SHISHA_FPS && typeof window.SHISHA_FPS.applyMode === "function") {
        window.SHISHA_FPS.applyMode(clean, GAME_STATE.settings.autoAntiLag !== false);
    }
    scheduleSaveState();
    if (typeof showToast === "function") {
        showToast(clean === "auto" ? "⚡ FPS: Avto rejim yoqildi" : `⚡ FPS: ${clean} rejimi yoqildi`);
    }
    const card = document.getElementById("fps-settings-card");
    if (card && card.parentElement) {
        const tmp = document.createElement("div");
        tmp.innerHTML = renderFpsSelector();
        if (tmp.firstElementChild) card.replaceWith(tmp.firstElementChild);
    } else if (typeof openNavModal === "function") {
        openNavModal("settings");
    }
}

function toggleAutoAntiLag() {
    if (!GAME_STATE.settings) GAME_STATE.settings = {};
    GAME_STATE.settings.autoAntiLag = !(GAME_STATE.settings.autoAntiLag !== false);
    applyPerfClasses();
    if (window.SHISHA_FPS && typeof window.SHISHA_FPS.applyMode === "function") {
        window.SHISHA_FPS.applyMode(GAME_STATE.settings.fpsMode || "auto", GAME_STATE.settings.autoAntiLag);
    }
    scheduleSaveState();
    const card = document.getElementById("fps-settings-card");
    if (card) {
        const tmp = document.createElement("div");
        tmp.innerHTML = renderFpsSelector();
        if (tmp.firstElementChild) card.replaceWith(tmp.firstElementChild);
    }
}

function toggleSetting(key) {
    if (!GAME_STATE.settings || !(key in GAME_STATE.settings)) return;
    if (key === "fpsMode") {
        setFpsMode(GAME_STATE.settings.fpsMode === "auto" ? "60" : "auto");
        return;
    }
    if (key === "autoAntiLag") {
        toggleAutoAntiLag();
        return;
    }
    GAME_STATE.settings[key] = !GAME_STATE.settings[key];
    applyPerfClasses();
    scheduleSaveState();
    if (typeof openNavModal === "function") {
        openNavModal("settings");
    }
}

// Sozlama oynasi ochilganda (hatto eski open-nav-modal.js bilan ham) FPS kartochkasini avtomatik qo'shadi
(function bindFpsAutoInject() {
    function injectIfSettingsOpen() {
        const title = document.getElementById("feature-modal-title");
        const body = document.getElementById("feature-modal-body");
        if (!title || !body) return;
        const txt = String(title.textContent || "").toLowerCase();
        if (!/(nastroyka|sozlama|setting)/i.test(txt)) return;
        if (body.querySelector("#fps-settings-card")) {
            if (window.SHISHA_FPS && typeof window.SHISHA_FPS.refreshUI === "function") window.SHISHA_FPS.refreshUI();
            return;
        }
        const box = document.createElement("div");
        box.className = "mb-2";
        box.innerHTML = renderFpsSelector();
        body.prepend(box.firstElementChild);
        if (window.SHISHA_FPS && typeof window.SHISHA_FPS.refreshUI === "function") window.SHISHA_FPS.refreshUI();
    }

    function attach() {
        const modal = document.getElementById("feature-modal");
        const body = document.getElementById("feature-modal-body");
        if (!modal || !body || typeof MutationObserver === "undefined") return;
        const ob = new MutationObserver(() => {
            if (!modal.classList.contains("hidden")) {
                setTimeout(injectIfSettingsOpen, 0);
            }
        });
        ob.observe(body, { childList: true });
        ob.observe(modal, { attributes: true, attributeFilter: ["class"] });
    }

    // Minimal FPS CSS (fps-rejim.js hali index.html ga ulanmagan bo'lsa ham chiroyli chiqishi uchun)
    if (!document.getElementById("shisha-fps-styles")) {
        const st = document.createElement("style");
        st.id = "shisha-fps-styles";
        st.textContent = `
            .fps-chip-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; }
            .fps-chip-btn { padding:8px 4px; border-radius:12px; border:1px solid rgba(255,255,255,.16); background:rgba(255,255,255,.06); color:#e2e8f0; font-size:11px; font-weight:800; text-align:center; line-height:1.15; cursor:pointer; }
            .fps-chip-btn.active { background:linear-gradient(135deg,rgba(16,185,129,.38),rgba(6,182,212,.35)); border-color:rgba(52,211,153,.75); color:#ecfdf5; }
            .fps-chip-sub { display:block; font-size:8.5px; font-weight:600; opacity:.8; margin-top:2px; }
            .fps-live-pill { display:inline-flex; align-items:center; padding:2px 8px; border-radius:999px; font-size:10px; font-weight:800; background:rgba(16,185,129,.2); border:1px solid rgba(52,211,153,.45); color:#a7f3d0; }
            .fps-live-pill.warn { background:rgba(245,158,11,.22); border-color:rgba(251,191,36,.55); color:#fde68a; }
        `;
        document.head.appendChild(st);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", attach);
    } else {
        attach();
    }
})();
