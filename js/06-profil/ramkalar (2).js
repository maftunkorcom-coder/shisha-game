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
