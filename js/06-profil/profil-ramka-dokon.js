"use strict";
// === YAGONA RAMKA DO'KONI: Banner tugmasida ochiladi ===
// 5 bo'lim: Nik / Stol / Banner / Uxaj / Uxaj Katta + Admin narx boshqaruvi
// Har bir ramkani tanlab ko'rish (live preview), 7 kunlik / 1 oylik sotib olish

let _rmkActiveCat = "nik";
let _rmkPreviewKey = null;

function _rmkGetMe() {
    if (typeof _pfGetCurrentUser === "function") return _pfGetCurrentUser();
    return (typeof GAME_STATE !== "undefined" && GAME_STATE.currentUser) ? GAME_STATE.currentUser : { name: "O'yinchi", hearts: 0 };
}
function _rmkGetState() {
    if (typeof _pfGetState === "function") return _pfGetState();
    return (typeof GAME_STATE !== "undefined" && GAME_STATE) ? GAME_STATE : {};
}
function _rmkEsc(v) {
    if (typeof _ramkaEsc === "function") return _ramkaEsc(v);
    return String(v ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function _rmkToast(msg) {
    if (typeof _ramkaToast === "function") _ramkaToast(msg);
    else if (typeof showToast === "function") showToast(msg);
}

// Pastki eski "Ramka" va "Nik Ramka" tugmalarini yashirish (bitta banner tugmasi qoladi)
function _hideDuplicateBottomFrameTabs() {
    const wrap = document.getElementById("profile-top-tabs");
    if (!wrap) return;
    const b1 = wrap.querySelector('[data-toptab="1"]');
    const b2 = wrap.querySelector('[data-toptab="2"]');
    if (b1) b1.classList.add("hidden");
    if (b2) b2.classList.add("hidden");
    const st = _rmkGetState();
    wrap.className = st.isAdmin ? "grid grid-cols-3 gap-1" : "grid grid-cols-2 gap-1";
}

function closeUnifiedFrameShop() {
    const m = document.getElementById("unified-frame-shop-modal");
    if (m) m.classList.add("hidden");
}

function _ensureUnifiedShopModal() {
    let m = document.getElementById("unified-frame-shop-modal");
    if (m) return m;
    m = document.createElement("div");
    m.id = "unified-frame-shop-modal";
    m.className = "fixed inset-0 z-[115] hidden flex items-center justify-center p-2.5 bg-black/75 backdrop-blur-sm";
    m.innerHTML = `
      <div class="w-full max-w-[410px] max-h-[88vh] flex flex-col rounded-2xl border border-pink-400/45 bg-gradient-to-b from-slate-900 via-indigo-950/95 to-slate-950 shadow-2xl text-white overflow-hidden">
        <div class="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 bg-black/25">
          <div class="flex items-center gap-2">
            <span class="text-base">💎</span>
            <div>
              <div class="text-xs font-extrabold text-pink-200 leading-tight">Ramkalar Do'koni</div>
              <div id="rmk-shop-balance" class="text-[10px] text-amber-200 font-bold">Balans: 0 ♥️</div>
            </div>
          </div>
          <button type="button" id="rmk-shop-close" class="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-sm font-bold flex items-center justify-center active:scale-95">✕</button>
        </div>
        <div id="rmk-shop-tabs" class="px-2.5 pt-2 pb-1.5 border-b border-white/10 bg-black/15"></div>
        <div id="rmk-shop-preview" class="px-3 pt-2"></div>
        <div id="rmk-shop-body" class="flex-1 overflow-y-auto px-2.5 py-2.5"></div>
      </div>
    `;
    m.addEventListener("click", (e) => {
        if (e.target === m) closeUnifiedFrameShop();
    });
    document.body.appendChild(m);
    const xBtn = m.querySelector("#rmk-shop-close");
    if (xBtn) xBtn.addEventListener("click", closeUnifiedFrameShop);
    return m;
}

function openBannerFrameShop(initialCat) {
    _hideDuplicateBottomFrameTabs();
    const valid = ["nik", "stol", "banner", "uxaj", "uxaj_outer", "admin"];
    if (initialCat && valid.includes(initialCat)) _rmkActiveCat = initialCat;
    else if (!valid.includes(_rmkActiveCat)) _rmkActiveCat = "nik";
    _rmkPreviewKey = null;
    const m = _ensureUnifiedShopModal();
    m.classList.remove("hidden");
    _renderUnifiedShop();
}

function switchUnifiedFrameCat(catId) {
    _rmkActiveCat = catId;
    _rmkPreviewKey = null;
    _renderUnifiedShop();
}

function previewUnifiedFrame(catId, key) {
    _rmkActiveCat = catId;
    _rmkPreviewKey = key;
    _renderUnifiedShop();
}

function _buildPreviewMarkup(catId, item, me) {
    const css = item.css || "";
    const name = _rmkEsc(me.name || "O'yinchi");
    const badge = item.key !== "none" ? (item.badge + " ") : "";
    if (catId === "nik") {
        return `<div class="py-3 px-2 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center"><span class="${css} text-sm">${badge}${name}</span></div>`;
    }
    if (catId === "stol") {
        return `<div class="py-2.5 flex items-center justify-center"><div class="w-16 h-16 flex items-center justify-center bg-gradient-to-br from-indigo-900 to-slate-900 text-2xl ${css}">${_rmkEsc(me.emoji || "👑")}</div></div>`;
    }
    if (catId === "banner") {
        return `<div class="h-14 rounded-xl flex items-center justify-center bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-xs font-extrabold ${css}">${badge}${name} banneri</div>`;
    }
    if (catId === "uxaj") {
        return `<div class="py-2.5 flex items-center justify-center"><div class="w-14 h-14 flex items-center justify-center bg-gradient-to-br from-pink-900 to-slate-900 text-2xl ${css}">💕</div></div>`;
    }
    return `<div class="p-2.5 rounded-2xl flex items-center gap-2.5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 ${css}"><div class="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center text-lg">💕</div><div class="text-left text-[11px] font-bold text-pink-100">Uxaj katta ramkasi<div class="text-[9px] text-slate-300">${badge}${_rmkEsc(item.name)}</div></div></div>`;
}

function buyUnifiedFrame(catId, key, days) {
    const me = _rmkGetMe();
    const st = _rmkGetState();
    const meta = getUnifiedCatMeta(catId);
    const d = Number(days) >= 30 ? 30 : 7;
    const price = key === "none" ? 0 : getUnifiedFramePrice(catId, key, d);

    if (key !== "none" && !st.isAdmin) {
        if ((Number(me.hearts) || 0) < price) {
            _rmkToast(`Yetarli ♥️ yo'q! Kerak: ${price} ♥️`);
            return;
        }
        me.hearts = (Number(me.hearts) || 0) - price;
        if (typeof syncBalanceUI === "function") syncBalanceUI();
    }

    me[meta.field] = key;
    me[meta.expField] = key === "none" ? 0 : (Date.now() + d * 24 * 60 * 60 * 1000);
    if (!Array.isArray(me[meta.ownedField])) me[meta.ownedField] = ["none"];
    if (!me[meta.ownedField].includes(key)) me[meta.ownedField].push(key);

    if (typeof _pfSyncAcrossRefs === "function") _pfSyncAcrossRefs(me, me.name);
    if (typeof _pfSave === "function") _pfSave();
    else if (typeof _ramkaSave === "function") _ramkaSave();
    if (typeof _pfSyncProfileCloud === "function") _pfSyncProfileCloud(me, me.name);
    if (typeof syncAllFramesEverywhere === "function") syncAllFramesEverywhere(me);

    const fObj = getUnifiedFramesByCat(catId).find(x => x.key === key);
    _rmkToast(key === "none" ? "✅ Standart ramkaga qaytarildi" : `✅ "${fObj ? fObj.name : key}" (${d === 30 ? "1 oylik" : "7 kunlik"}) faollashtirildi!`);
    _rmkPreviewKey = null;
    _renderUnifiedShop();
}

function _renderAdminPricePanel(bodyEl) {
    const cats = UNIFIED_FRAME_CATS;
    const rows = cats.map(c => {
        const sample = getUnifiedFramesByCat(c.id)[1] || { p7: 150, p30: 450 };
        return `
          <div class="rounded-xl bg-white/5 border border-amber-400/25 p-2.5 space-y-1.5">
            <div class="text-[11px] font-extrabold text-amber-200">${c.icon} ${c.title} (barchasiga umumiy narx)</div>
            <div class="grid grid-cols-3 gap-1.5 items-center">
              <label class="text-[9px] text-slate-300">7 kunlik ♥️
                <input type="number" min="0" id="adm-p7-${c.id}" value="${sample.p7}" class="mt-0.5 w-full rounded-lg bg-black/50 border border-white/20 px-2 py-1 text-[11px] text-white" />
              </label>
              <label class="text-[9px] text-slate-300">1 oylik ♥️
                <input type="number" min="0" id="adm-p30-${c.id}" value="${sample.p30}" class="mt-0.5 w-full rounded-lg bg-black/50 border border-white/20 px-2 py-1 text-[11px] text-white" />
              </label>
              <button type="button" onclick="saveAdminCatPrices('${c.id}')" class="mt-3 py-1.5 px-2 rounded-lg bg-amber-500/80 hover:bg-amber-400 text-slate-950 text-[10px] font-extrabold active:scale-95">Saqlash</button>
            </div>
          </div>
        `;
    }).join("");
    bodyEl.innerHTML = `
      <div class="space-y-2">
        <div class="text-[11px] font-bold text-amber-100 bg-amber-500/15 border border-amber-400/35 rounded-xl p-2">
          🛡️ Admin bo'limi: har bir bo'lim uchun 7 kunlik va 1 oylik ramka narxlarini shu yerdan belgilaysiz.
        </div>
        ${rows}
      </div>
    `;
}

function saveAdminCatPrices(catId) {
    const st = _rmkGetState();
    if (!st.isAdmin) { _rmkToast("🔒 Faqat Admin uchun!"); return; }
    const p7 = document.getElementById(`adm-p7-${catId}`)?.value ?? 150;
    const p30 = document.getElementById(`adm-p30-${catId}`)?.value ?? 450;
    setUnifiedCategoryDefaultPrices(catId, p7, p30);
    _rmkToast(`✅ "${getUnifiedCatMeta(catId).title}" narxlari saqlandi (7k: ${p7} / 30k: ${p30} ♥️)`);
}

function _renderUnifiedShop() {
    const m = _ensureUnifiedShopModal();
    const me = _rmkGetMe();
    const st = _rmkGetState();
    const balEl = m.querySelector("#rmk-shop-balance");
    const tabsEl = m.querySelector("#rmk-shop-tabs");
    const prevEl = m.querySelector("#rmk-shop-preview");
    const bodyEl = m.querySelector("#rmk-shop-body");

    if (balEl) balEl.textContent = `Balans: ${Number(me.hearts) || 0} ♥️`;
    if (tabsEl) {
        const cls = st.isAdmin ? "rmk-modal-tabs has-admin" : "rmk-modal-tabs";
        let html = UNIFIED_FRAME_CATS.map(c =>
            `<button type="button" onclick="switchUnifiedFrameCat('${c.id}')" class="rmk-tab-btn ${_rmkActiveCat === c.id ? "active" : ""}">${c.icon} ${c.label}</button>`
        ).join("");
        if (st.isAdmin) {
            html += `<button type="button" onclick="switchUnifiedFrameCat('admin')" class="rmk-tab-btn is-admin-tab ${_rmkActiveCat === "admin" ? "active" : ""}">🛡️ Admin</button>`;
        }
        tabsEl.innerHTML = `<div class="${cls}">${html}</div>`;
    }

    if (_rmkActiveCat === "admin") {
        if (prevEl) prevEl.innerHTML = "";
        if (bodyEl) _renderAdminPricePanel(bodyEl);
        return;
    }

    const meta = getUnifiedCatMeta(_rmkActiveCat);
    const items = getUnifiedFramesByCat(_rmkActiveCat);
    const equippedKey = syncFrameExpiry(me, _rmkActiveCat);
    const activeExp = Number(me[meta.expField]) || 0;
    const remTxt = activeExp > 0 ? formatRemainingFrameDays(activeExp) : "";

    if (prevEl) {
        if (_rmkPreviewKey) {
            const pItem = items.find(x => x.key === _rmkPreviewKey) || items[0];
            prevEl.innerHTML = `
              <div class="rounded-xl bg-black/45 border border-pink-400/45 p-2.5 space-y-2">
                <div class="flex items-center justify-between">
                  <div class="text-[11px] font-extrabold text-pink-100">${pItem.badge} ${_rmkEsc(pItem.name)}</div>
                  <button type="button" onclick="previewUnifiedFrame('${_rmkActiveCat}', '')" class="text-[10px] text-slate-300 px-1.5">✕</button>
                </div>
                ${_buildPreviewMarkup(_rmkActiveCat, pItem, me)}
                ${pItem.key === "none" ? `
                  <button type="button" onclick="buyUnifiedFrame('${_rmkActiveCat}', 'none', 0)" class="w-full py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold">Standartni tanlash (Bepul)</button>
                ` : `
                  <div class="grid grid-cols-2 gap-1.5">
                    <button type="button" onclick="buyUnifiedFrame('${_rmkActiveCat}', '${pItem.key}', 7)" class="py-1.5 px-2 rounded-xl bg-sky-500/30 hover:bg-sky-500/45 border border-sky-400/50 text-[10.5px] font-extrabold active:scale-95">7 kunlik • ${pItem.p7} ♥️</button>
                    <button type="button" onclick="buyUnifiedFrame('${_rmkActiveCat}', '${pItem.key}', 30)" class="py-1.5 px-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400 text-[10.5px] font-extrabold active:scale-95">1 oylik • ${pItem.p30} ♥️</button>
                  </div>
                `}
              </div>
            `;
        } else {
            prevEl.innerHTML = remTxt
                ? `<div class="text-[10px] text-emerald-300 font-bold text-center py-0.5">Faol ramka: ${_rmkEsc((items.find(x => x.key === equippedKey) || items[0]).name)} (${remTxt})</div>`
                : `<div class="text-[10px] text-slate-400 text-center py-0.5">Ko'rib chiqish uchun istalgan ramkani bosing</div>`;
        }
    }

    if (bodyEl) {
        bodyEl.innerHTML = `<div class="rmk-grid">` + items.map(it => {
            const isEq = equippedKey === it.key;
            const prevVisual = _rmkActiveCat === "banner"
                ? `<div class="rmk-prev-banner ${it.css}">${it.badge}</div>`
                : _rmkActiveCat === "uxaj_outer"
                    ? `<div class="rmk-prev-outer ${it.css}">${it.badge} Uxaj</div>`
                    : _rmkActiveCat === "nik"
                        ? `<div class="min-h-[44px] flex items-center justify-center"><span class="${it.css} text-[10px]">${it.badge} ${_rmkEsc((me.name || "Nik").slice(0, 10))}</span></div>`
                        : `<div class="rmk-prev-box ${it.css}">${it.badge}</div>`;
            return `
              <button type="button" onclick="previewUnifiedFrame('${_rmkActiveCat}', '${it.key}')" class="rmk-card ${isEq ? "is-equipped" : ""}">
                ${prevVisual}
                <div class="text-[10px] font-extrabold text-white leading-tight truncate w-full">${_rmkEsc(it.name)}</div>
                <div class="text-[8.5px] font-bold ${isEq ? "text-emerald-300" : "text-amber-200"}">
                  ${isEq ? "✓ Faol" : (it.key === "none" ? "Bepul" : `7k: ${it.p7} • 30k: ${it.p30} ♥️`)}
                </div>
              </button>
            `;
        }).join("") + `</div>`;
    }
}

// Eski funksiyalar bilan to'liq moslik
function setTableFrameCat() { openBannerFrameShop("stol"); }
function setNickFrameCat() { openBannerFrameShop("nik"); }
function openBannerFramePreview(key) { openBannerFrameShop("banner"); if (key) previewUnifiedFrame("banner", key); }
function buyBannerFrame(key, days) { buyUnifiedFrame("banner", key, days || 30); }
function openTableFramePreview(key) { openBannerFrameShop("stol"); if (key) previewUnifiedFrame("stol", key); }
function buyTableFrame(key, days) { buyUnifiedFrame("stol", key, days || 30); }
function openNickFramePreview(key) { openBannerFrameShop("nik"); if (key) previewUnifiedFrame("nik", key); }
function buyNickFrame(key, days) { buyUnifiedFrame("nik", key, days || 30); }

function selectProfileTopTab(tabNum) {
    const n = Number(tabNum) || 1;
    const st = _rmkGetState();
    const rec = typeof getProfileRecord === "function" ? getProfileRecord(_pfGetDefaultName()) : _rmkGetMe();
    if (n === 1) { openBannerFrameShop("stol"); return; }
    if (n === 2) { openBannerFrameShop("nik"); return; }
    if (n === 3 && st.isAdmin && typeof openAdminEditProfileModal === "function") {
        openAdminEditProfileModal(rec.name); return;
    }
    if (n === 4 && typeof startKickVote === "function") {
        startKickVote(rec.name); return;
    }
    if (n === 5 && typeof togglePlayerBlock === "function") {
        togglePlayerBlock(rec.name); return;
    }
}

if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", _hideDuplicateBottomFrameTabs);
    } else {
        setTimeout(_hideDuplicateBottomFrameTabs, 0);
    }
}
if (typeof window !== "undefined") {
    window.openBannerFrameShop = openBannerFrameShop;
    window.closeUnifiedFrameShop = closeUnifiedFrameShop;
    window.switchUnifiedFrameCat = switchUnifiedFrameCat;
    window.previewUnifiedFrame = previewUnifiedFrame;
    window.buyUnifiedFrame = buyUnifiedFrame;
    window.saveAdminCatPrices = saveAdminCatPrices;
}
