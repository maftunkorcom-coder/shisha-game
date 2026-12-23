"use strict";
// === Rasm/nik/banner ramka helperlari va syncAllFramesEverywhere ===

const _RAMKA_THIRTY_DAYS_MS = (typeof THIRTY_DAYS_MS !== "undefined" && Number(THIRTY_DAYS_MS) > 0)
    ? Number(THIRTY_DAYS_MS)
    : 30 * 24 * 60 * 60 * 1000;

const _FALLBACK_TABLE_FRAMES = [
    { key: "none", name: "Oddiy Skromniy", cat: "skromniy", price: 0, tag: "🌿", cls: "frame-modest-box" }
];
const _FALLBACK_NICK_FRAMES = [
    { key: "none", name: "Oddiy Skromniy", cat: "skromniy", price: 0, badge: "", cssClass: "nick-modest" }
];
const _FALLBACK_BANNER_FRAMES = [
    { key: "default_lux", name: "Zumrad-Tilla", price: 0, days: 30, cls: "bframe-default-lux", desc: "Asosiy hashamatli ramka" }
];

function _getTableFramesList() {
    return (typeof TABLE_FRAMES !== "undefined" && Array.isArray(TABLE_FRAMES) && TABLE_FRAMES.length)
        ? TABLE_FRAMES
        : _FALLBACK_TABLE_FRAMES;
}

function _getNickFramesList() {
    return (typeof NICK_FRAMES !== "undefined" && Array.isArray(NICK_FRAMES) && NICK_FRAMES.length)
        ? NICK_FRAMES
        : _FALLBACK_NICK_FRAMES;
}

function _getBannerFramesList() {
    return (typeof BANNER_FRAMES !== "undefined" && Array.isArray(BANNER_FRAMES) && BANNER_FRAMES.length)
        ? BANNER_FRAMES
        : _FALLBACK_BANNER_FRAMES;
}

function _ramkaEsc(v) {
    if (typeof escapeHtml === "function") return escapeHtml(v);
    return String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _ramkaToast(msg) {
    if (typeof showToast === "function") showToast(msg);
}

function _ramkaSave() {
    if (typeof scheduleSaveState === "function") scheduleSaveState();
}

function getTableFrameByKey(key) {
    const list = _getTableFramesList();
    return list.find(f => f.key === key) || list[0];
}

function getNickFrameByKey(key) {
    const list = _getNickFramesList();
    if (key === "neon") return list.find(f => f.cssClass === "nick-frame-neon") || list[1] || list[0];
    if (key === "gold") return list.find(f => f.cssClass === "nick-frame-gold") || list[13] || list[0];
    return list.find(f => f.key === key) || list[0];
}

function getNickFrameCssClass(frameKey) {
    if (frameKey === "neon") return "nick-frame-neon";
    if (frameKey === "gold") return "nick-frame-gold";
    const list = _getNickFramesList();
    const found = list.find(f => f.key === frameKey);
    return found ? found.cssClass : "nick-modest";
}

function syncNickFrameExpiry(rec) {
    if (!rec) return "none";
    if (rec.nickFrame && rec.nickFrame !== "none") {
        if (!rec.nickFrameExpiresAt) {
            rec.nickFrameExpiresAt = Date.now() + _RAMKA_THIRTY_DAYS_MS;
        } else if (Date.now() >= Number(rec.nickFrameExpiresAt)) {
            rec.nickFrame = "none";
            rec.nickFrameExpiresAt = 0;
            _ramkaToast(`⏳ ${rec.name || "O'yinchi"} ning 1 oylik nik ramkasi tugadi.`);
            _ramkaSave();
        }
    } else {
        rec.nickFrame = "none";
        rec.nickFrameExpiresAt = 0;
    }
    return rec.nickFrame;
}

function formatRemainingFrameDays(expiresAt) {
    const diff = Math.max(0, Number(expiresAt || 0) - Date.now());
    const days = Math.max(1, Math.ceil(diff / 86400000));
    return `${days} kun qoldi (30 kunlik)`;
}

function getPlayerNickHtml(rec, extraCls = "") {
    const activeNickKey = syncNickFrameExpiry(rec);
    const nObj = getNickFrameByKey(activeNickKey);
    const cls = getNickFrameCssClass(activeNickKey);
    const badge = (nObj && nObj.badge) ? `${_ramkaEsc(nObj.badge)} ` : "";
    const nm = rec && rec.name ? rec.name : "Player";
    return `<span class="${_ramkaEsc(cls)} ${_ramkaEsc(extraCls)}">${badge}${_ramkaEsc(nm)}</span>`;
}

function resolveBannerFrame(rec) {
    const list = _getBannerFramesList();
    const isVip = Boolean(rec && rec.vip);
    const isTop = Boolean(rec && (rec.top || Number(rec.rank || 999) === 1));
    const findB = k => list.find(f => f.key === k);

    if (isVip && isTop) {
        const f = findB("vip_top") || { key: "vip_top", name: "VIP + TOP Imperator", cls: "bframe-vip-top" };
        return { ...f, exclusive: "both", label: "👑🔥 VIP + TOP Ramka" };
    }
    if (isVip) {
        const f = findB("vip_only") || { key: "vip_only", name: "VIP Qirollik", cls: "bframe-vip-only" };
        return { ...f, exclusive: "vip", label: "👑 VIP Ramka" };
    }
    if (isTop) {
        const f = findB("top_only") || { key: "top_only", name: "TOP Chempion", cls: "bframe-top-only" };
        return { ...f, exclusive: "top", label: "🔥 TOP Ramka" };
    }

    const now = Date.now();
    if (rec && rec.bannerFrameKey && !["none", "default_lux"].includes(rec.bannerFrameKey)) {
        if (rec.bannerFrameExpiresAt && now > Number(rec.bannerFrameExpiresAt)) {
            rec.bannerFrameKey = "default_lux";
            rec.bannerFrameExpiresAt = 0;
            _ramkaSave();
        } else {
            const found = list.find(f => f.key === rec.bannerFrameKey && !f.exclusive);
            if (found) {
                const daysLeft = rec.bannerFrameExpiresAt
                    ? Math.max(1, Math.ceil((Number(rec.bannerFrameExpiresAt) - now) / 86400000))
                    : (Number(found.days) || 30);
                return { ...found, label: `💎 ${found.name} (${daysLeft}k)` };
            }
        }
    }
    const base = findB("default_lux") || { key: "default_lux", name: "Zumrad-Tilla", cls: "bframe-default-lux" };
    return { ...base, exclusive: null, label: "✨ Hashamatli Banner" };
}

function applyBannerFrameUI(rec) {
    const wrapEl = document.getElementById("profile-banner-frame-wrap");
    const tagEl = document.getElementById("modal-banner-frame-tag");
    if (!wrapEl) return;
    _getBannerFramesList().forEach(f => {
        if (f && f.cls) wrapEl.classList.remove(f.cls);
    });
    ["bframe-vip-top", "bframe-vip-only", "bframe-top-only", "bframe-default-lux"].forEach(c => wrapEl.classList.remove(c));
    const active = resolveBannerFrame(rec);
    if (active && active.cls) wrapEl.classList.add(active.cls);
    if (tagEl) tagEl.textContent = active.label;
}

function applyNickFrameClass(el, frameKey) {
    if (!el) return;
    [...el.classList]
        .filter(c => c.startsWith("nick-") || c.startsWith("pnick-"))
        .forEach(c => el.classList.remove(c));
    el.classList.add(getNickFrameCssClass(frameKey));
}

function syncAllFramesEverywhere() {
    try {
        if (typeof renderPlayers === "function") renderPlayers();
        if (typeof renderChat === "function") renderChat();
        const profModal = document.getElementById("profile-modal");
        if (profModal && !profModal.classList.contains("hidden") && typeof GAME_STATE !== "undefined" && GAME_STATE.activeProfileName) {
            const rec = typeof getProfileRecord === "function" ? getProfileRecord(GAME_STATE.activeProfileName) : null;
            if (rec) {
                const nameEl = document.getElementById("modal-name");
                if (nameEl) {
                    const activeNickKey = syncNickFrameExpiry(rec);
                    const nObj = getNickFrameByKey(activeNickKey);
                    nameEl.textContent = (nObj && nObj.badge ? nObj.badge + " " : "") + rec.name;
                    applyNickFrameClass(nameEl, activeNickKey);
                }
                applyBannerFrameUI(rec);
            }
        }
        const featModal = document.getElementById("feature-modal");
        const featTitle = document.getElementById("feature-modal-title");
        if (featModal && !featModal.classList.contains("hidden") && featTitle && featTitle.textContent.includes("Lenta")) {
            if (typeof openNavModal === "function") openNavModal("lenta");
        }
    } catch (err) {
        console.warn("syncAllFramesEverywhere warning:", err);
    }
}

// === 4-BURCHAKLI ZAMONAVIY STOL/NIK RAMKALARI VA UXAJ RAMKALARI ===
const EXTRA_SQUARE_TABLE_FRAMES = [
    { key: "sq_neon_cyber", name: "Kiber Neon", cat: "bagatiy", price: 120, tag: "💠", cls: "sq-frame-neon-cyber" },
    { key: "sq_gold_empire", name: "Oltin Imperiya", cat: "bagatiy", price: 250, tag: "👑", cls: "sq-frame-gold-empire" },
    { key: "sq_ruby_dragon", name: "Rubin Ajdar", cat: "para", price: 180, tag: "🐉", cls: "sq-frame-ruby-dragon" },
    { key: "sq_emerald_shield", name: "Zumrad Qalqon", cat: "skromniy", price: 90, tag: "🛡️", cls: "sq-frame-emerald-shield" },
    { key: "sq_amethyst_crown", name: "Ametist Toj", cat: "bagatiy", price: 200, tag: "🔮", cls: "sq-frame-amethyst-crown" },
    { key: "sq_ice_diamond", name: "Muz Olmos", cat: "skromniy", price: 140, tag: "💎", cls: "sq-frame-ice-diamond" },
    { key: "sq_aurora_x", name: "Aurora X", cat: "para", price: 320, tag: "🌌", cls: "sq-frame-aurora-x" },
    { key: "sq_obsidian_gold", name: "Obsidian Tilla", cat: "bagatiy", price: 280, tag: "⚡", cls: "sq-frame-obsidian-gold" }
];

const EXTRA_SQUARE_NICK_FRAMES = [
    { key: "nsq_cyber", name: "Kiber Neon", cat: "bagatiy", price: 120, badge: "💠", cssClass: "pnick-sq-cyber" },
    { key: "nsq_gold", name: "Oltin Imperiya", cat: "bagatiy", price: 250, badge: "👑", cssClass: "pnick-sq-gold" },
    { key: "nsq_ruby", name: "Rubin Ajdar", cat: "para", price: 180, badge: "🐉", cssClass: "pnick-sq-ruby" },
    { key: "nsq_emerald", name: "Zumrad Qalqon", cat: "skromniy", price: 90, badge: "🛡️", cssClass: "pnick-sq-emerald" },
    { key: "nsq_amethyst", name: "Ametist Toj", cat: "bagatiy", price: 200, badge: "🔮", cssClass: "pnick-sq-amethyst" },
    { key: "nsq_ice", name: "Muz Olmos", cat: "skromniy", price: 140, badge: "💎", cssClass: "pnick-sq-ice" },
    { key: "nsq_aurora", name: "Aurora X", cat: "para", price: 320, badge: "🌌", cssClass: "pnick-sq-aurora" },
    { key: "nsq_obsidian", name: "Obsidian Tilla", cat: "bagatiy", price: 280, badge: "⚡", cssClass: "pnick-sq-obsidian" }
];

const UXAJ_FRAMES = [
    { key: "none", name: "Oddiy Uxaj", price: 0, icon: "🤍", cls: "uxaj-frame-none" },
    { key: "love_neon", name: "Love Neon", price: 80, icon: "💗", cls: "uxaj-frame-love-neon" },
    { key: "gold_ring", name: "Oltin Uzuk", price: 150, icon: "💍", cls: "uxaj-frame-gold-ring" },
    { key: "ruby_heart", name: "Rubin Yurak", price: 190, icon: "❤️‍🔥", cls: "uxaj-frame-ruby-heart" },
    { key: "cyber_pulse", name: "Kiber Puls", price: 140, icon: "💠", cls: "uxaj-frame-cyber-pulse" },
    { key: "royal_diamond", name: "Qirollik Olmos", price: 300, icon: "👑", cls: "uxaj-frame-royal-diamond" },
    { key: "emerald_lux", name: "Zumrad Lux", price: 120, icon: "💚", cls: "uxaj-frame-emerald-lux" }
];

(function mergeSquareFramesIntoCatalogs() {
    try {
        if (typeof TABLE_FRAMES !== "undefined" && Array.isArray(TABLE_FRAMES)) {
            EXTRA_SQUARE_TABLE_FRAMES.forEach(f => {
                if (!TABLE_FRAMES.some(x => x && x.key === f.key)) TABLE_FRAMES.push(f);
            });
        }
        if (typeof NICK_FRAMES !== "undefined" && Array.isArray(NICK_FRAMES)) {
            EXTRA_SQUARE_NICK_FRAMES.forEach(f => {
                if (!NICK_FRAMES.some(x => x && x.key === f.key)) NICK_FRAMES.push(f);
            });
        }
    } catch (_) {}
})();

function getUxajFrameByKey(key) {
    return UXAJ_FRAMES.find(f => f.key === key) || UXAJ_FRAMES[0];
}

function applyUxajFrameClass(el, key) {
    if (!el) return;
    UXAJ_FRAMES.forEach(f => el.classList.remove(f.cls));
    const active = getUxajFrameByKey(key);
    el.classList.add(active.cls);
}

function openUxajFrameShop() {
    const rec = typeof getProfileRecord === "function" ? getProfileRecord() : null;
    if (!rec) return;
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    const currentKey = rec.uxajFrame || "none";
    const owned = Array.isArray(rec.ownedUxajFrames) ? rec.ownedUxajFrames : ["none"];
    title.textContent = "💞 Uxaj Ramkalari";
    body.innerHTML = `<div class="space-y-2.5">
        <div class="text-[11px] text-slate-300 text-center">Uxaj kartangiz uchun zamonaviy ramka tanlang. Saqlangan holat qayta kirganda o'chmaydi.</div>
        <div class="frame-shop-grid">
            ${UXAJ_FRAMES.map(f => {
                const isEquipped = f.key === currentKey;
                const isOwned = f.price === 0 || owned.includes(f.key);
                const btnText = isEquipped ? "✓ Tanlangan" : (isOwned ? "Taqish" : `${f.price} ♥️ Sotib olish`);
                return `<div class="frame-shop-card ${isEquipped ? "is-equipped" : ""}">
                    <div class="frame-shop-preview-sq ${f.cls}">${f.icon}</div>
                    <div class="text-[11px] font-extrabold text-white truncate w-full">${_ramkaEsc(f.name)}</div>
                    <button type="button" data-action="buy-uxaj-frame" data-key="${_ramkaEsc(f.key)}" class="w-full py-1.5 rounded-lg text-[10px] font-extrabold ${isEquipped ? "bg-emerald-600/80 text-white" : "bg-gradient-to-r from-pink-500 to-purple-600 text-white"}">${btnText}</button>
                </div>`;
            }).join("")}
        </div>
    </div>`;
    modal.classList.remove("hidden");
}

function buyUxajFrame(key) {
    const rec = typeof getProfileRecord === "function" ? getProfileRecord() : null;
    if (!rec) return;
    const st = typeof GAME_STATE !== "undefined" ? GAME_STATE : {};
    const me = st.currentUser || rec;
    const frame = getUxajFrameByKey(key);
    if (!frame) return;

    if (!Array.isArray(rec.ownedUxajFrames)) rec.ownedUxajFrames = ["none"];
    const isOwned = frame.price === 0 || rec.ownedUxajFrames.includes(frame.key);

    if (!isOwned) {
        if (!st.isAdmin && (Number(me.hearts) || 0) < frame.price) {
            _ramkaToast(`Yetarli ♥️ yo'q (kerak: ${frame.price} ♥️)`);
            return;
        }
        if (!st.isAdmin) me.hearts = (Number(me.hearts) || 0) - frame.price;
        rec.ownedUxajFrames.push(frame.key);
        if (typeof syncBalanceUI === "function") syncBalanceUI();
    }

    rec.uxajFrame = frame.key;
    if (typeof _pfSyncAcrossRefs === "function") _pfSyncAcrossRefs(rec, rec.name);
    if (typeof renderUxajAndLockBoxes === "function") renderUxajAndLockBoxes(rec);
    _ramkaSave();
    if (typeof _pfSyncProfileCloud === "function") _pfSyncProfileCloud(rec, rec.name);
    _ramkaToast(`✅ "${frame.name}" Uxaj ramkasi o'rnatildi!`);
    openUxajFrameShop();
}

// --- STOL / NIK RAMKA: faqat ustiga bosganda oyna ochilib, ko'rib tanlab sotib olish ---
function openSquareFrameShopModal(kind) {
    const isNick = kind === "nick";
    const list = isNick ? _getNickFramesList() : _getTableFramesList();
    const rec = typeof getProfileRecord === "function" ? getProfileRecord() : null;
    if (!rec) return;
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    const currentKey = isNick ? (rec.nickFrame || "none") : (rec.tableFrame || "none");
    title.textContent = isNick ? "🏷️ Nik Ramkalari (4 burchak)" : "🖼️ Stol Ramkalari (4 burchak)";
    body.innerHTML = `<div class="space-y-2.5">
        <div class="text-[11px] text-slate-300 text-center">Ramkani ko'rib tanlang va sotib oling — o'zgarishlar qayta kirganda o'chmaydi.</div>
        <div class="frame-shop-grid">
            ${list.map(f => {
                const eq = f.key === currentKey;
                const priceLbl = f.price > 0 ? `${f.price} ♥️` : "Bepul";
                const preview = isNick
                    ? `<div class="${_ramkaEsc(f.cssClass || "nick-modest")} text-[10px] px-2 py-1">${_ramkaEsc(f.badge || "")} ${_ramkaEsc(rec.name.slice(0, 8))}</div>`
                    : `<div class="frame-shop-preview-sq ${_ramkaEsc(f.cls || "")}">${_ramkaEsc(f.tag || "🖼️")}</div>`;
                const act = isNick ? "preview-nick-frame" : "preview-table-frame";
                return `<div class="frame-shop-card ${eq ? "is-equipped" : ""}">
                    ${preview}
                    <div class="text-[10.5px] font-extrabold text-white truncate w-full">${_ramkaEsc(f.name)}</div>
                    <div class="text-[9.5px] font-bold text-amber-200">${eq ? "✓ Taqilgan" : priceLbl}</div>
                    <button type="button" data-action="${act}" data-key="${_ramkaEsc(f.key)}" class="w-full py-1 rounded-lg text-[10px] font-extrabold bg-gradient-to-r from-cyan-500 to-purple-600 text-white">Ko'rish / Olish</button>
                </div>`;
            }).join("")}
        </div>
    </div>`;
    modal.classList.remove("hidden");
}

window.UXAJ_FRAMES = UXAJ_FRAMES;
window.getUxajFrameByKey = getUxajFrameByKey;
window.applyUxajFrameClass = applyUxajFrameClass;
window.openUxajFrameShop = openUxajFrameShop;
window.buyUxajFrame = buyUxajFrame;
window.openSquareFrameShopModal = openSquareFrameShopModal;
