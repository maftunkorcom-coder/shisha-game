"use strict";
// === YAGONA RAMKALAR TIZIMI: 5 bo'lim x 22 zamonaviy ramka (110 ta) ===
// Nik, Stol, Banner, Uxaj (kichik), Uxaj Katta (outer box)

const _RMK_PRICES_STORAGE = "shisha_frame_prices_v1";
const _RMK_DAY_MS = 24 * 60 * 60 * 1000;
const _RMK_BASE_THEMES = [
  { slug: "neon_pink",    name: "Neon Pushti",      badge: "💖", tag: "Neon",    p7: 120, p30: 350 },
  { slug: "gold_empire",  name: "Oltin Imperiya",   badge: "👑", tag: "VIP",     p7: 250, p30: 750 },
  { slug: "cyber_cyan",   name: "Kiber Sian",       badge: "⚡", tag: "Cyber",   p7: 140, p30: 420 },
  { slug: "ruby_dragon",  name: "Yoqut Ajdar",      badge: "🐉", tag: "Fire",    p7: 200, p30: 600 },
  { slug: "emerald_lux",  name: "Zumrad Luks",      badge: "💎", tag: "Lux",     p7: 160, p30: 480 },
  { slug: "amethyst",     name: "Ametist Toj",      badge: "🔮", tag: "Royal",   p7: 180, p30: 540 },
  { slug: "ice_diamond",  name: "Muz Olmos",        badge: "❄️", tag: "Ice",     p7: 170, p30: 510 },
  { slug: "aurora_x",     name: "Aurora X",         badge: "🌌", tag: "Anim",    p7: 300, p30: 900 },
  { slug: "obsidian_gld", name: "Obsidian Oltin",   badge: "🖤", tag: "Dark",    p7: 220, p30: 660 },
  { slug: "sakura_bloom", name: "Sakura Guli",      badge: "🌸", tag: "Cute",    p7: 130, p30: 390 },
  { slug: "fire_phoenix", name: "Olovli Feniks",    badge: "🔥", tag: "Fire",    p7: 240, p30: 720 },
  { slug: "galaxy_star",  name: "Galaktika Yulduz", badge: "🌠", tag: "Anim",    p7: 280, p30: 840 },
  { slug: "matrix_code",  name: "Matritsa Yashil",  badge: "🧩", tag: "Cyber",   p7: 150, p30: 450 },
  { slug: "royal_rose",   name: "Qirollik Atirgul", badge: "🌹", tag: "Royal",   p7: 190, p30: 570 },
  { slug: "thunder_bolt", name: "Chaqmoq Volt",     badge: "🌩️", tag: "Cyber",   p7: 210, p30: 630 },
  { slug: "pearl_white",  name: "Marvarid Oq",      badge: "🤍", tag: "Lux",     p7: 160, p30: 480 },
  { slug: "sunset_vip",   name: "Quyosh Botishi",   badge: "🌅", tag: "VIP",     p7: 200, p30: 600 },
  { slug: "jade_dragon",  name: "Yashma Ajdar",     badge: "🐲", tag: "Rare",    p7: 210, p30: 630 },
  { slug: "cosmic_gold",  name: "Kosmik Oltin",     badge: "✨", tag: "Legend",  p7: 320, p30: 960 },
  { slug: "silver_elite", name: "Kumush Elita",     badge: "🥈", tag: "Classic", p7: 110, p30: 330 },
  { slug: "toxic_neon",   name: "Toksik Neon",      badge: "☢️", tag: "Neon",    p7: 160, p30: 480 },
  { slug: "velvet_crown", name: "Baxmal Toj",       badge: "🎭", tag: "Legend",  p7: 260, p30: 780 }
];

const UNIFIED_FRAME_CATS = [
    { id: "nik",        label: "Nik",        title: "Nik ramkalari",        icon: "🏷️", field: "nickFrame",      expField: "nickFrameExpiresAt",      ownedField: "ownedNickFrames",      prefix: "nf-" },
    { id: "stol",       label: "Stol",       title: "Stol ramkalari",       icon: "🪑", field: "tableFrame",     expField: "tableFrameExpiresAt",     ownedField: "ownedTableFrames",     prefix: "tf-" },
    { id: "banner",     label: "Banner",     title: "Banner ramkalari",     icon: "🖼️", field: "bannerFrameKey", expField: "bannerFrameExpiresAt",    ownedField: "ownedBannerFrames",    prefix: "bf-" },
    { id: "uxaj",       label: "Uxaj",       title: "Uxaj ramkalari",       icon: "💞", field: "uxajFrame",      expField: "uxajFrameExpiresAt",      ownedField: "ownedUxajFrames",      prefix: "uf-" },
    { id: "uxaj_outer", label: "Uxaj Katta", title: "Uxaj katta ramkalari", icon: "✨", field: "uxajOuterFrame", expField: "uxajOuterFrameExpiresAt", ownedField: "ownedUxajOuterFrames", prefix: "uof-" }
];

function _ramkaEsc(v) {
    if (typeof escapeHtml === "function") return escapeHtml(v);
    return String(v ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function _ramkaToast(msg) {
    if (typeof showToast === "function") showToast(msg);
    else console.info("[Ramka]", msg);
}
function _ramkaSave() {
    try {
        if (typeof _pfSaveLocalBackup === "function" && typeof GAME_STATE !== "undefined" && GAME_STATE.currentUser) {
            _pfSaveLocalBackup(GAME_STATE.currentUser);
        }
    } catch (_) {}
    if (typeof scheduleSaveState === "function") scheduleSaveState();
}

function _loadCustomFramePrices() {
    try {
        const raw = localStorage.getItem(_RMK_PRICES_STORAGE);
        if (raw) return JSON.parse(raw) || {};
    } catch (_) {}
    return {};
}

function _saveCustomFramePrices(map) {
    try {
        localStorage.setItem(_RMK_PRICES_STORAGE, JSON.stringify(map || {}));
    } catch (_) {}
    try {
        if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) {
            GAME_CONFIG.framePrices = map || {};
        }
    } catch (_) {}
}

function getUnifiedCatMeta(catId) {
    return UNIFIED_FRAME_CATS.find(c => c.id === catId) || UNIFIED_FRAME_CATS[0];
}

function getUnifiedFramePrice(catId, key, days) {
    const custom = _loadCustomFramePrices();
    const k = `${catId}:${key}`;
    const isMonth = Number(days) >= 30;
    if (custom[k]) {
        const v = Number(isMonth ? custom[k].p30 : custom[k].p7);
        if (Number.isFinite(v) && v >= 0) return v;
    }
    const base = _RMK_BASE_THEMES.find(t => t.slug === key);
    if (!base) return 0;
    return isMonth ? base.p30 : base.p7;
}

function setUnifiedFramePrice(catId, key, p7, p30) {
    const custom = _loadCustomFramePrices();
    const k = `${catId}:${key}`;
    custom[k] = {
        p7: Math.max(0, Math.floor(Number(p7) || 0)),
        p30: Math.max(0, Math.floor(Number(p30) || 0))
    };
    _saveCustomFramePrices(custom);
    return custom[k];
}

function setUnifiedCategoryDefaultPrices(catId, p7, p30) {
    const custom = _loadCustomFramePrices();
    const v7 = Math.max(0, Math.floor(Number(p7) || 0));
    const v30 = Math.max(0, Math.floor(Number(p30) || 0));
    _RMK_BASE_THEMES.forEach(t => {
        custom[`${catId}:${t.slug}`] = { p7: v7, p30: v30 };
    });
    _saveCustomFramePrices(custom);
}

function getUnifiedFramesByCat(catId) {
    const meta = getUnifiedCatMeta(catId);
    const noneItem = {
        key: "none",
        name: "Oddiy (Standart)",
        badge: "⚪",
        tag: "Bepul",
        css: meta.prefix + "none",
        p7: 0,
        p30: 0
    };
    const items = _RMK_BASE_THEMES.map(t => ({
        key: t.slug,
        name: t.name,
        badge: t.badge,
        tag: t.tag,
        css: meta.prefix + t.slug,
        p7: getUnifiedFramePrice(catId, t.slug, 7),
        p30: getUnifiedFramePrice(catId, t.slug, 30)
    }));
    return [noneItem, ...items];
}

function _stripPrefixClasses(el, prefix) {
    if (!el || !el.classList) return;
    Array.from(el.classList).forEach(cls => {
        if (cls.startsWith(prefix)) el.classList.remove(cls);
    });
}

function _getTableFramesList() { return getUnifiedFramesByCat("stol"); }
function _getNickFramesList() { return getUnifiedFramesByCat("nik"); }
function _getBannerFramesList() { return getUnifiedFramesByCat("banner"); }

function getTableFrameByKey(key) {
    const list = getUnifiedFramesByCat("stol");
    return list.find(f => f.key === key) || list[0];
}
function getNickFrameByKey(key) {
    const list = getUnifiedFramesByCat("nik");
    return list.find(f => f.key === key) || list[0];
}
function getUxajFrameByKey(key) {
    const list = getUnifiedFramesByCat("uxaj");
    return list.find(f => f.key === key) || list[0];
}
function getUxajOuterFrameByKey(key) {
    const list = getUnifiedFramesByCat("uxaj_outer");
    return list.find(f => f.key === key) || list[0];
}
function resolveBannerFrame(key) {
    const list = getUnifiedFramesByCat("banner");
    return list.find(f => f.key === key) || list[0];
}

function getNickFrameCssClass(key) {
    if (key && typeof key === "object") key = key.nickFrame || key.key || "none";
    if (!key || typeof key !== "string" || key === "none") return "nf-none";
    return key.startsWith("nf-") ? key : ("nf-" + key);
}

function syncFrameExpiry(rec, catId) {
    if (!rec) return "none";
    const meta = getUnifiedCatMeta(catId);
    const key = rec[meta.field] || "none";
    const exp = Number(rec[meta.expField]) || 0;
    if (key && key !== "none" && exp > 0 && Date.now() > exp) {
        rec[meta.field] = "none";
        rec[meta.expField] = 0;
        return "none";
    }
    return key;
}

function syncNickFrameExpiry(rec) {
    return syncFrameExpiry(rec, "nik");
}

function formatRemainingFrameDays(expiresAt) {
    const exp = Number(expiresAt) || 0;
    if (exp <= 0) return "";
    const diff = exp - Date.now();
    if (diff <= 0) return "Muddati tugagan";
    const days = Math.ceil(diff / _RMK_DAY_MS);
    return `${days} kun qoldi`;
}

function getPlayerNickHtml(nameOrObj, nickKey, extraCls) {
    let realName = "";
    let activeKey = "none";
    let clsExtra = typeof extraCls === "string" ? extraCls : "";

    if (nameOrObj && typeof nameOrObj === "object") {
        realName = String(nameOrObj.name || nameOrObj.displayName || nameOrObj.nick || nameOrObj.username || "O'yinchi");
        const fromObj = nameOrObj.nickFrame || nameOrObj.nickFrameKey || (nameOrObj.frame && nameOrObj.frame.nick) || "none";
        activeKey = (typeof nickKey === "string" && nickKey.trim()) ? nickKey : fromObj;
        if (typeof nickKey === "string" && !clsExtra && (nickKey.includes(" ") || nickKey.startsWith("text-") || nickKey.startsWith("px-"))) {
            clsExtra = nickKey;
            activeKey = fromObj;
        }
    } else {
        realName = String(nameOrObj ?? "");
        if (nickKey && typeof nickKey === "object") {
            activeKey = nickKey.nickFrame || nickKey.key || "none";
        } else {
            activeKey = nickKey || "none";
        }
    }

    if (typeof activeKey !== "string") activeKey = "none";
    const cleanKey = activeKey.startsWith("nf-") ? activeKey.slice(3) : activeKey;
    const obj = getNickFrameByKey(cleanKey);
    const isCustom = Boolean(cleanKey && cleanKey !== "none" && obj && obj.key !== "none");
    const css = isCustom ? obj.css : "nf-none";
    const badge = (isCustom && obj.badge) ? (obj.badge + " ") : "";
    return `<span class="${css} ${clsExtra}">${_ramkaEsc(badge + realName)}</span>`;
}

function applyNickFrameClass(el, key) {
    if (!el) return;
    _stripPrefixClasses(el, "nf-");
    _stripPrefixClasses(el, "pnick-");
    _stripPrefixClasses(el, "nick-");
    el.classList.add(key && key !== "none" ? ("nf-" + key) : "nf-none");
}

function applyTableFrameClass(el, key) {
    if (!el) return;
    _stripPrefixClasses(el, "tf-");
    _stripPrefixClasses(el, "sq-frame-");
    _stripPrefixClasses(el, "frame-");
    el.classList.add(key && key !== "none" ? ("tf-" + key) : "tf-none");
}

function applyBannerFrameUI(rec) {
    const key = syncFrameExpiry(rec, "banner");
    const bannerEl = document.querySelector(".profile-banner-frame-wrap") || document.getElementById("modal-banner-wrap") || document.querySelector(".profile-header-banner");
    if (!bannerEl) return;
    _stripPrefixClasses(bannerEl, "bf-");
    bannerEl.classList.add(key && key !== "none" ? ("bf-" + key) : "bf-none");
}

function applyUxajFrameClass(el, key) {
    if (!el) return;
    _stripPrefixClasses(el, "uf-");
    _stripPrefixClasses(el, "uxaj-frame-");
    el.classList.add(key && key !== "none" ? ("uf-" + key) : "uf-none");
}

function applyUxajOuterFrameClass(el, key) {
    if (!el) return;
    _stripPrefixClasses(el, "uof-");
    _stripPrefixClasses(el, "uxaj-frame-");
    _stripPrefixClasses(el, "uf-");
    el.classList.add(key && key !== "none" ? ("uof-" + key) : "uof-none");
}

let _rmkSyncTimer = null;
function syncAllFramesEverywhere(rec) {
    const me = rec || (typeof GAME_STATE !== "undefined" ? GAME_STATE.currentUser : null);
    if (!me) return;
    try { applyBannerFrameUI(me); } catch (_) {}
    try {
        const nameEl = document.getElementById("modal-name");
        if (nameEl && typeof GAME_STATE !== "undefined" && GAME_STATE.activeProfileName === me.name) {
            applyNickFrameClass(nameEl, syncFrameExpiry(me, "nik"));
        }
    } catch (_) {}
    try {
        const miniAv = document.getElementById("modal-mini-avatar");
        if (miniAv) {
            applyUxajFrameClass(miniAv, syncFrameExpiry(me, "uxaj"));
            const outerBox = miniAv.parentElement;
            if (outerBox) {
                outerBox.classList.add("uxaj-outer-box");
                applyUxajOuterFrameClass(outerBox, syncFrameExpiry(me, "uxaj_outer"));
            }
        }
    } catch (_) {}
    if (_rmkSyncTimer) clearTimeout(_rmkSyncTimer);
    _rmkSyncTimer = setTimeout(() => {
        _rmkSyncTimer = null;
        try { if (typeof renderTable === "function") renderTable(); } catch (_) {}
        try { if (typeof renderChat === "function") renderChat(); } catch (_) {}
        try { if (typeof renderOnlineStrip === "function") renderOnlineStrip(); } catch (_) {}
    }, 120);
}

function openUxajFrameShop() {
    if (typeof openBannerFrameShop === "function") openBannerFrameShop("uxaj");
}
function openSquareFrameShopModal(kind) {
    if (typeof openBannerFrameShop === "function") openBannerFrameShop(kind === "nick" ? "nik" : "stol");
}
function buyUxajFrame(key, days) {
    if (typeof buyUnifiedFrame === "function") buyUnifiedFrame("uxaj", key, days || 30);
}

if (typeof window !== "undefined") {
    window.UNIFIED_FRAME_CATS = UNIFIED_FRAME_CATS;
    window.getUnifiedCatMeta = getUnifiedCatMeta;
    window.getUnifiedFramesByCat = getUnifiedFramesByCat;
    window.getUnifiedFramePrice = getUnifiedFramePrice;
    window.setUnifiedFramePrice = setUnifiedFramePrice;
    window.setUnifiedCategoryDefaultPrices = setUnifiedCategoryDefaultPrices;
    window.applyTableFrameClass = applyTableFrameClass;
    window.applyUxajOuterFrameClass = applyUxajOuterFrameClass;
    window.syncFrameExpiry = syncFrameExpiry;
}
