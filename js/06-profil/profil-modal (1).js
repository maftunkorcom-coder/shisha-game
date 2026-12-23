"use strict";
// === Profil oynasi, ID 1 saqlanishi, BIO/status, 4 ko'rsatkich va xavfsiz tugma bog'lovi ===

function _pfGetState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    if (typeof window !== "undefined") {
        window.GAME_STATE = window.GAME_STATE || { currentUser: { id: "local-user-1", name: "O'yinchi", hearts: 0, friends: [] } };
        return window.GAME_STATE;
    }
    return { currentUser: { id: "local-user-1", name: "O'yinchi", hearts: 0, friends: [] } };
}

function _pfGetCurrentUser() {
    const st = _pfGetState();
    if (!st.currentUser || typeof st.currentUser !== "object") {
        st.currentUser = { id: "local-user-1", name: "O'yinchi", emoji: "🙂", color: "from-violet-500 to-purple-600", hearts: 0, friends: [] };
    }
    if (!Array.isArray(st.currentUser.friends)) st.currentUser.friends = [];
    return st.currentUser;
}

function _pfGetDefaultName() {
    const st = _pfGetState();
    return st.activeProfileName || _pfGetCurrentUser().name || "O'yinchi";
}

function _pfEsc(v) {
    if (typeof escapeHtml === "function") return escapeHtml(v);
    return String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _pfToast(msg) {
    if (typeof showToast === "function") showToast(msg);
    else console.info("[Toast]", msg);
}

function _pfSafeGrad(cls) {
    if (typeof safeGradientClass === "function") return safeGradientClass(cls);
    const s = String(cls || "");
    if (/^from-[a-z0-9-]+(\s+via-[a-z0-9-]+)?\s+to-[a-z0-9-]+$/i.test(s.trim())) return s.trim();
    return "from-pink-500 to-purple-600";
}

function _pfIsSafeImg(src) {
    if (typeof isSafeImageSrc === "function") return isSafeImageSrc(src);
    const s = String(src || "").trim();
    if (!s) return false;
    if (/^https?:\/\//i.test(s)) return true;
    if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(s)) return true;
    return false;
}

function _pfIsSelf(rec) {
    if (!rec) return false;
    if (typeof isSelfRecord === "function") {
        try { return Boolean(isSelfRecord(rec)); } catch (_) {}
    }
    const me = _pfGetCurrentUser();
    if (rec === me) return true;
    if (me.id && rec.id && String(rec.id) === String(me.id)) return true;
    if (me.pid && rec.pid && Number(rec.pid) === Number(me.pid)) return true;
    if (me.name && rec.name && String(rec.name).toLowerCase() === String(me.name).toLowerCase()) return true;
    return false;
}

function _pfCanEdit(rec) {
    if (!rec) return false;
    if (typeof canEditProfile === "function") {
        try { return Boolean(canEditProfile(rec)); } catch (_) {}
    }
    const st = _pfGetState();
    return Boolean(st.isAdmin || _pfIsSelf(rec));
}

function _pfIsFriend(rec) {
    if (!rec || _pfIsSelf(rec)) return false;
    const me = _pfGetCurrentUser();
    const inList = Array.isArray(me.friends) && me.friends.includes(rec.name);
    return Boolean(rec.isFriend || inList);
}


const _PF_BACKUP_KEY = "shisha_profile_backup_v1";
function _pfSaveLocalBackup(rec) {
    if (!rec) return;
    try {
        const all = JSON.parse(localStorage.getItem(_PF_BACKUP_KEY) || "{}");
        const k = String(rec.pid || rec.id || rec.name || "default").toLowerCase();
        all[k] = {
            tableFrame: rec.tableFrame || "none",
            nickFrame: rec.nickFrame || "none",
            bannerFrameKey: rec.bannerFrameKey || "default_lux",
            uxajFrame: rec.uxajFrame || "none",
            ownedUxajFrames: Array.isArray(rec.ownedUxajFrames) ? rec.ownedUxajFrames : ["none"],
            uxajLocked: Boolean(rec.uxajLocked),
            kissBlocked: Boolean(rec.kissBlocked),
            bio: rec.bio || "",
            quote: rec.quote || ""
        };
        localStorage.setItem(_PF_BACKUP_KEY, JSON.stringify(all));
    } catch (_) {}
}
function _pfRestoreLocalBackup(rec) {
    if (!rec) return rec;
    try {
        const all = JSON.parse(localStorage.getItem(_PF_BACKUP_KEY) || "{}");
        const k = String(rec.pid || rec.id || rec.name || "default").toLowerCase();
        const b = all[k];
        if (!b) return rec;
        if (b.tableFrame && b.tableFrame !== "none") rec.tableFrame = b.tableFrame;
        if (b.nickFrame && b.nickFrame !== "none") rec.nickFrame = b.nickFrame;
        if (b.bannerFrameKey && b.bannerFrameKey !== "default_lux") rec.bannerFrameKey = b.bannerFrameKey;
        if (b.uxajFrame && b.uxajFrame !== "none") rec.uxajFrame = b.uxajFrame;
        if (Array.isArray(b.ownedUxajFrames) && b.ownedUxajFrames.length) {
            rec.ownedUxajFrames = Array.from(new Set([...(rec.ownedUxajFrames || ["none"]), ...b.ownedUxajFrames]));
        }
        if (typeof b.uxajLocked === "boolean" && b.uxajLocked) rec.uxajLocked = true;
        if (typeof b.kissBlocked === "boolean" && b.kissBlocked) rec.kissBlocked = true;
        if (b.bio && !rec.bio) rec.bio = b.bio;
        if (b.quote && !rec.quote) rec.quote = b.quote;
    } catch (_) {}
    return rec;
}
window._pfSaveLocalBackup = _pfSaveLocalBackup;
window._pfRestoreLocalBackup = _pfRestoreLocalBackup;

function _pfSave() {
    try { _pfSaveLocalBackup(_pfGetCurrentUser()); } catch (_) {}
    if (typeof scheduleSaveState === "function") scheduleSaveState();
}

function _pfSyncProfileCloud(rec, oldName) {
    try {
        if (window.ShishaSync && typeof window.ShishaSync.pushProfile === "function") {
            window.ShishaSync.pushProfile(rec, oldName, true);
        }
    } catch (err) {
        console.warn("ShishaSync pushProfile warning:", err);
    }
}

function _pfFallbackNormalize(raw, idx) {
    if (typeof normalizePlayer === "function") {
        try { return normalizePlayer(raw, idx); } catch (_) {}
    }
    const base = Object.assign({
        id: "tmp-" + Date.now() + "-" + (idx || 0),
        name: "O'yinchi",
        emoji: "🙂",
        color: "from-pink-500 to-rose-500",
        pid: 800 + (idx || 0),
        level: 1,
        age: 21,
        gender: "Erkak",
        country: "O'zbekiston",
        bio: "",
        quote: "",
        statusBadge: "⭐ Faol",
        vip: false,
        top: false,
        hearts: 0,
        gifts: 0,
        wins: 0,
        rank: 99,
        likes555: 0,
        isFriend: false,
        isBlocked: false,
        uxajHolder: null,
        uxajEmpty: true,
        uxajLocked: false,
        kissBlocked: false,
        tableFrame: "none",
        nickFrame: "none",
        nickFrameExpiresAt: 0,
        bannerFrameKey: "default_lux",
        bannerFrameExpiresAt: 0,
        customAvatar: "",
        banner: ""
    }, raw || {});
    return normalizePlayerRef(base);
}

function _pfAllPlayerPools() {
    const pools = [];
    if (typeof players !== "undefined" && Array.isArray(players)) pools.push(players);
    const st = _pfGetState();
    if (Array.isArray(st.onlinePlayers)) pools.push(st.onlinePlayers);
    if (Array.isArray(st.tablePlayers)) pools.push(st.tablePlayers);
    if (Array.isArray(st.roomPlayers)) pools.push(st.roomPlayers);
    return pools;
}

function _pfSyncAcrossRefs(rec, oldName) {
    if (!rec) return;
    _pfSaveLocalBackup(rec);
    const me = _pfGetCurrentUser();
    const matchName = oldName || rec.name;
    const fields = [
        "name", "emoji", "color", "age", "gender", "country", "bio", "quote",
        "customAvatar", "banner", "tableFrame", "nickFrame", "nickFrameExpiresAt",
        "bannerFrameKey", "bannerFrameExpiresAt", "uxajHolder", "uxajEmpty",
        "uxajLocked", "kissBlocked", "likes555", "hearts", "gifts", "level",
        "vip", "top", "isBlocked", "statusBadge", "stsMetrics", "uxajFrame", "ownedUxajFrames"
    ];
    const copyFields = (dst) => {
        if (!dst || dst === rec) return;
        fields.forEach(k => {
            if (typeof rec[k] !== "undefined") dst[k] = rec[k];
        });
    };

    if (_pfIsSelf(rec) || (matchName && me.name === matchName)) {
        copyFields(me);
    }

    _pfAllPlayerPools().forEach(arr => {
        arr.forEach(p => {
            if (!p || p === rec) return;
            const sameId = rec.id && p.id && String(p.id) === String(rec.id);
            const samePid = rec.pid && p.pid && Number(p.pid) === Number(rec.pid);
            const sameName = matchName && p.name && String(p.name) === String(matchName);
            if (sameId || samePid || sameName) {
                copyFields(p);
            }
        });
    });
}

function findPlayerRecord(name) {
    if (!name) return null;
    const needle = String(name).trim();
    const needleLow = needle.toLowerCase();
    const me = _pfGetCurrentUser();

    if (
        needle === me.name ||
        needle === "Siz" ||
        needle === "ID 1" ||
        (me.id && needle === String(me.id))
    ) {
        return me;
    }

    for (const pool of _pfAllPlayerPools()) {
        const byExact = pool.find(p => p && (
            p.name === needle ||
            (p.id && String(p.id) === needle) ||
            (p.pid && String(p.pid) === needle)
        ));
        if (byExact) return byExact;
    }
    for (const pool of _pfAllPlayerPools()) {
        const byLow = pool.find(p => p && p.name && String(p.name).toLowerCase() === needleLow);
        if (byLow) return byLow;
    }
    const st = _pfGetState();
    if (st._tempProfiles && st._tempProfiles[needle]) {
        return st._tempProfiles[needle];
    }
    return null;
}

function getProfileRecord(name, emoji, color) {
    const targetName = name || _pfGetDefaultName();
    const found = findPlayerRecord(targetName);
    if (found) {
        const norm = normalizePlayerRef(found);
        const me = _pfGetCurrentUser();
        if (!_pfIsSelf(norm) && Array.isArray(me.friends) && me.friends.includes(norm.name)) {
            norm.isFriend = true;
        }
        return norm;
    }

    // Kesha saqlash: sub-tab / bio / lock bosganda o'zgarishlar yo'qolmasligi uchun
    const st = _pfGetState();
    if (!st._tempProfiles || typeof st._tempProfiles !== "object") {
        st._tempProfiles = {};
    }
    const safeLen = (typeof players !== "undefined" && Array.isArray(players)) ? players.length : 0;
    const safeRec = _pfFallbackNormalize({
        id: "tmp-" + encodeURIComponent(String(targetName)).slice(0, 24),
        name: targetName,
        emoji: emoji || "🙂",
        color: color || "from-pink-500 to-rose-500",
        pid: 800 + safeLen + Object.keys(st._tempProfiles).length
    }, safeLen);
    st._tempProfiles[targetName] = safeRec;
    return safeRec;
}

function normalizePlayerRef(rec) {
    if (!rec || typeof rec !== "object") return rec;
    if (!rec.stsMetrics || typeof rec.stsMetrics !== "object") {
        rec.stsMetrics = { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
    }
    if (!Array.isArray(rec.friends)) rec.friends = [];
    if (!Array.isArray(rec.history)) rec.history = [];
    if (!Array.isArray(rec.gallery)) rec.gallery = [];
    if (!rec.inventory || typeof rec.inventory !== "object") rec.inventory = {};
    if (typeof rec.uxajEmpty !== "boolean") rec.uxajEmpty = !rec.uxajHolder;
    if (typeof rec.likes555 !== "number") rec.likes555 = Number(rec.likes555) || 0;
    if (!rec.tableFrame) rec.tableFrame = "none";
    if (!rec.nickFrame) rec.nickFrame = "none";
    if (!rec.bannerFrameKey) rec.bannerFrameKey = "default_lux";
    return rec;
}

function openProfileByName(name) {
    const found = findPlayerRecord(name);
    const me = _pfGetCurrentUser();
    if (found) openProfileModal(found.name, found.emoji, found.color);
    else openProfileModal(name || me.name, me.emoji, me.color);
}

function openProfileModal(name, emoji, color) {
    _bindProfileDelegationOnce();
    const modal = document.getElementById("profile-modal");
    if (!modal) return;
    const st = _pfGetState();
    const rec = getProfileRecord(name || _pfGetDefaultName(), emoji, color);
    if (rec.isBlocked && !st.isAdmin && !_pfIsSelf(rec)) {
        _pfToast(`🚫 ${rec.name} bloklangan! Profilini ochib bo'lmaydi.`);
        return;
    }
    _pfRestoreLocalBackup(rec);
    st.activeProfileName = rec.name;
    closeBioEditor();

    const canEdit = _pfCanEdit(rec);
    const bannerImg = document.getElementById("modal-banner-img");
    const nameEl = document.getElementById("modal-name");
    const levelEl = document.getElementById("modal-level");
    const badgeEl = document.getElementById("modal-status-badge");
    const countryEl = document.getElementById("modal-country");
    const ageEl = document.getElementById("modal-age");
    const pidEl = document.getElementById("modal-player-id");
    const quoteEl = document.getElementById("modal-quote");
    const bioEl = document.getElementById("modal-bio");
    const bioEditBtn = document.getElementById("modal-bio-edit-btn");
    const otkazBtn = document.getElementById("modal-uxaj-otkaz-btn");
    const ramkaBtn = document.getElementById("modal-banner-ramka-btn");
    const vipEl = document.getElementById("modal-vip-badge");
    const topEl = document.getElementById("modal-top-badge");
    const friendLbl = document.getElementById("profile-friend-label");
    const adminTabBtn = document.getElementById("top-tab-admin-btn");
    const topTabsGrid = document.getElementById("profile-top-tabs");

    const srcUrl = (rec.customAvatar && _pfIsSafeImg(rec.customAvatar))
        ? rec.customAvatar
        : (rec.banner && _pfIsSafeImg(rec.banner))
            ? rec.banner
            : `https://placehold.co/640x420/261248/f472b6?text=${encodeURIComponent(rec.name || "PLAYER")}`;
    if (bannerImg) bannerImg.src = srcUrl;

    try {
        const activeNickKey = typeof syncNickFrameExpiry === "function" ? syncNickFrameExpiry(rec) : (rec.nickFrame || "none");
        const nickObj = typeof getNickFrameByKey === "function" ? getNickFrameByKey(activeNickKey) : null;
        if (nameEl) {
            nameEl.textContent = (nickObj && nickObj.badge ? nickObj.badge + " " : "") + rec.name;
            if (typeof applyNickFrameClass === "function") applyNickFrameClass(nameEl, activeNickKey);
        }
    } catch (err) {
        if (nameEl) nameEl.textContent = rec.name;
        console.warn("Nick frame warning:", err);
    }

    if (levelEl) levelEl.textContent = `Level: ${rec.level || 1}`;
    if (badgeEl) badgeEl.textContent = rec.statusBadge || "⭐ Faol";
    if (countryEl) countryEl.textContent = `🌍 ${rec.country || "O'zbekiston"}`;
    if (ageEl) ageEl.textContent = `🎂 ${rec.age || 21} yosh`;
    if (pidEl) pidEl.textContent = Number(rec.pid) > 0 ? `id.${rec.pid}` : `id.—`;
    if (quoteEl) quoteEl.textContent = rec.quote || "";
    if (bioEl) {
        bioEl.textContent = String(rec.bio || "").slice(0, 100);
        bioEl.classList.add("truncate");
        bioEl.classList.remove("whitespace-normal", "break-words");
    }
    if (bioEditBtn) bioEditBtn.classList.toggle("hidden", !canEdit);
    if (otkazBtn) otkazBtn.classList.toggle("hidden", !canEdit || rec.uxajEmpty || !rec.uxajHolder);
    if (ramkaBtn) ramkaBtn.classList.toggle("hidden", !canEdit);
    if (vipEl) vipEl.classList.toggle("hidden", !rec.vip);
    if (topEl) topEl.classList.toggle("hidden", !rec.top);
    if (friendLbl) {
        friendLbl.textContent = _pfIsSelf(rec)
            ? "Profil"
            : (_pfIsFriend(rec) ? "Do'st ✓" : "Do'stlashish");
    }

    if (adminTabBtn && topTabsGrid) {
        if (st.isAdmin) {
            adminTabBtn.classList.remove("hidden");
            topTabsGrid.className = "grid grid-cols-5 gap-1";
        } else {
            adminTabBtn.classList.add("hidden");
            topTabsGrid.className = "grid grid-cols-4 gap-1";
        }
    }

    // Birorta bo'lim xato bersa ham profil oynasi baribir ochiladi
    try { renderStatusFourMetrics(rec); } catch (e) { console.warn("metrics err:", e); }
    try { if (typeof renderUxajAndLockBoxes === "function") renderUxajAndLockBoxes(rec); } catch (e) { console.warn("uxaj err:", e); }
    try { if (typeof applyBannerFrameUI === "function") applyBannerFrameUI(rec); } catch (e) { console.warn("banner err:", e); }
    const _tc = document.getElementById("profile-top-tab-content"); if (_tc) { _tc.classList.add("hidden"); _tc.innerHTML = ""; }

    modal.classList.remove("hidden");
}

function renderStatusFourMetrics(rec) {
    const m = rec.stsMetrics || { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val ?? 0); };
    const tog = (id, hide) => { const el = document.getElementById(id); if (el) el.classList.toggle("hidden", Boolean(hide)); };
    set("modal-stat-kiss-count", m.kiss); set("modal-stat-kiss-rank", `#${m.kissRank || 999} reyting`); tog("modal-stat-kiss-top", (m.kissRank || 999) > 10);
    set("modal-stat-music-count", m.music); set("modal-stat-music-rank", `#${m.musicRank || 999} reyting`); tog("modal-stat-music-top", (m.musicRank || 999) > 10);
    set("modal-stat-smile-count", m.smile); set("modal-stat-smile-rank", `#${m.smileRank || 999} reyting`); tog("modal-stat-smile-top", (m.smileRank || 999) > 10);
    set("modal-stat-kick-count", m.kick); set("modal-stat-kick-rank", `#${m.kickRank || 999} reyting`); tog("modal-stat-kick-top", (m.kickRank || 999) > 10);
}

function inspectStatMetric(kind) {
    const rec = getProfileRecord(_pfGetDefaultName());
    const m = rec.stsMetrics || {};
    const map = {
        kiss: `💋 O'pish: ${m.kiss || 0} (#${m.kissRank || 999} reyting)`,
        music: `🎵 Muzika: ${m.music || 0} (#${m.musicRank || 999} reyting)`,
        smile: `😊 Smayl: ${m.smile || 0} (#${m.smileRank || 999} reyting)`,
        kick: `💞 Uxaj: ${m.kick || 0} (#${m.kickRank || 999} reyting)`
    };
    _pfToast(map[kind] || "Statistika");
}

// Eski HTML tugmalari bilan moslik (applyAndSelectMetric)
function applyAndSelectMetric(kind, subTabNum) {
    inspectStatMetric(kind);
    if (typeof selectProfileSubTab === "function" && Number(subTabNum) >= 1 && Number(subTabNum) <= 5) {
        selectProfileSubTab(Number(subTabNum));
    }
}

function toggleBioExpand() {
    const bioEl = document.getElementById("modal-bio");
    if (!bioEl) return;
    bioEl.classList.toggle("truncate");
    bioEl.classList.toggle("whitespace-normal");
    bioEl.classList.toggle("break-words");
}

function updateBioCharCounter() {
    const input = document.getElementById("bio-editor-input");
    const counter = document.getElementById("bio-char-counter");
    if (!input || !counter) return;
    if (input.value.length > 100) input.value = input.value.slice(0, 100);
    counter.textContent = `${input.value.length}/100`;
}

function openBioEditor() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Faqat o'z statusingizni tahrirlashingiz mumkin!"); return; }
    const box = document.getElementById("bio-editor-box");
    const input = document.getElementById("bio-editor-input");
    if (!box || !input) return;
    input.value = String(rec.bio || "").slice(0, 100);
    updateBioCharCounter();
    box.classList.remove("hidden");
    input.focus();
}

function closeBioEditor() {
    const box = document.getElementById("bio-editor-box");
    if (box) box.classList.add("hidden");
}

function saveBioStatus() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Ruxsat yo'q!"); return; }
    const input = document.getElementById("bio-editor-input");
    const bioEl = document.getElementById("modal-bio");
    if (!input || !bioEl) return;
    const trimmed = input.value.trim().slice(0, 100);
    if (!trimmed) { _pfToast("Status bo'sh bo'lmasin"); return; }
    rec.bio = trimmed;
    _pfSyncAcrossRefs(rec, rec.name);
    bioEl.textContent = trimmed;
    closeBioEditor();
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    _pfToast("✅ Status saqlandi");
}

function _safeCloseFeatureModal() {
    if (typeof closeFeatureModal === "function") {
        closeFeatureModal();
    } else {
        const m = document.getElementById("feature-modal");
        if (m) m.classList.add("hidden");
    }
}

function _safeToggleBlockFallback(name) {
    if (typeof togglePlayerBlock === "function") {
        togglePlayerBlock(name);
        return;
    }
    const rec = getProfileRecord(name);
    if (Number(rec.pid) === 1 || rec.id === "admin-1" || _pfIsSelf(rec)) {
        _pfToast("🔒 Bu foydalanuvchini bloklab bo'lmaydi!");
        return;
    }
    rec.isBlocked = !rec.isBlocked;
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    if (typeof renderChat === "function") renderChat();
    if (rec.isBlocked) {
        if (typeof closeProfileModal === "function") closeProfileModal();
        else { const m = document.getElementById("profile-modal"); if (m) m.classList.add("hidden"); }
        _pfToast(`🚫 ${rec.name} bloklandi!`);
    } else {
        if (typeof selectProfileTopTab === "function") selectProfileTopTab(5);
        _pfToast(`✅ ${rec.name} blokdan chiqarildi!`);
    }
}

function _safeStartKickFallback(name) {
    if (typeof startKickVote === "function") {
        startKickVote(name);
        return;
    }
    const rec = getProfileRecord(name);
    if (Number(rec.pid) === 1 || rec.id === "admin-1" || _pfIsSelf(rec)) {
        _pfToast("🔒 Bu foydalanuvchini chiqarib bo'lmaydi!");
        return;
    }
    if (typeof addChatMessage === "function") {
        addChatMessage({ text: `⚖️ ${_pfGetCurrentUser().name} ${rec.name} ni stoldan chiqarish so'rovini yubordi.`, isSystem: true });
    }
    _pfToast(`⚖️ ${rec.name} bo'yicha so'rov yuborildi`);
}

function _safeOpenAdminEditFallback(name) {
    if (typeof openAdminEditProfileModal === "function") {
        openAdminEditProfileModal(name);
        return;
    }
    const st = _pfGetState();
    if (!st.isAdmin) { _pfToast("🔒 Faqat Admin uchun!"); return; }
    const rec = getProfileRecord(name);
    if (typeof openProfileSettingsModal === "function") openProfileSettingsModal(rec);
}

// === YAGONA CAPTURE-PHASE DELEGATION: onclick va data-action ikki marta ishlamaydi ===
function _bindProfileDelegationOnce() {
    if (typeof document === "undefined" || window.__SHISHA_PROFILE_ACTIONS_BOUND) return;
    window.__SHISHA_PROFILE_ACTIONS_BOUND = true;

    const PROFILE_ACTIONS = new Set([
        "close-feature",
        "set-table-cat",
        "preview-table-frame",
        "buy-table-frame",
        "set-nick-cat",
        "preview-nick-frame",
        "buy-nick-frame",
        "open-banner-shop",
        "preview-banner-frame",
        "buy-banner-frame",
        "buy-uxaj-frame",
        "confirm-gift-bon",
        "save-profile-settings",
        "send-music-to",
        "open-admin-edit",
        "start-kick-vote",
        "toggle-block"
    ]);

    document.addEventListener("click", (ev) => {
        const target = ev.target;
        if (!target || typeof target.closest !== "function") return;

        // 1) Yuqori tablar (#profile-top-tabs [data-toptab])
        const topBtn = target.closest("#profile-top-tabs [data-toptab]");
        if (topBtn) {
            ev.stopImmediatePropagation();
            const n = Number(topBtn.dataset.toptab);
            if (n === 1 && typeof openSquareFrameShopModal === "function") {
                document.querySelectorAll("#profile-top-tabs .profile-subtab-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.toptab) === 1));
                openSquareFrameShopModal("table");
            } else if (n === 2 && typeof openSquareFrameShopModal === "function") {
                document.querySelectorAll("#profile-top-tabs .profile-subtab-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.toptab) === 2));
                openSquareFrameShopModal("nick");
            } else if (typeof selectProfileTopTab === "function") selectProfileTopTab(n);
            return;
        }

        // 2) Pastki tablar (#profile-subtabs [data-subtab])
        const subBtn = target.closest("#profile-subtabs [data-subtab]");
        if (subBtn) {
            ev.stopImmediatePropagation();
            const n = Number(subBtn.dataset.subtab);
            if (typeof selectProfileSubTab === "function") selectProfileSubTab(n);
            return;
        }

        // 3) data-action tugmalar (modallar, ramka do'koni, bon, sozlama, muzika)
        const actEl = target.closest("[data-action]");
        if (!actEl) return;
        if (actEl.disabled) return;
        const action = actEl.dataset.action;
        if (!PROFILE_ACTIONS.has(action)) return;

        ev.stopImmediatePropagation();
        ev.preventDefault();

        const key = actEl.dataset.key || "";
        const cat = actEl.dataset.cat || "all";
        const name = actEl.dataset.name || _pfGetDefaultName();
        const track = actEl.dataset.track || "";

        try {
            switch (action) {
                case "close-feature":
                    _safeCloseFeatureModal();
                    break;
                case "set-table-cat":
                    if (typeof setTableFrameCat === "function") setTableFrameCat(cat);
                    else { _pfGetState().tableFrameCat = cat; if (typeof selectProfileTopTab === "function") selectProfileTopTab(1); }
                    break;
                case "preview-table-frame":
                    if (typeof openTableFramePreview === "function") openTableFramePreview(key);
                    break;
                case "buy-table-frame":
                    if (typeof buyTableFrame === "function") buyTableFrame(key);
                    break;
                case "set-nick-cat":
                    if (typeof setNickFrameCat === "function") setNickFrameCat(cat);
                    else { _pfGetState().nickFrameCat = cat; if (typeof selectProfileTopTab === "function") selectProfileTopTab(2); }
                    break;
                case "preview-nick-frame":
                    if (typeof openNickFramePreview === "function") openNickFramePreview(key);
                    break;
                case "buy-nick-frame":
                    if (typeof buyNickFrame === "function") buyNickFrame(key);
                    break;
                case "open-banner-shop":
                    if (typeof openBannerFrameShop === "function") openBannerFrameShop();
                    break;
                case "preview-banner-frame":
                    if (typeof openBannerFramePreview === "function") openBannerFramePreview(key);
                    break;
                case "buy-banner-frame":
                    if (typeof buyBannerFrame === "function") buyBannerFrame(key);
                    break;
                case "buy-uxaj-frame":
                    if (typeof buyUxajFrame === "function") buyUxajFrame(key);
                    break;
                case "confirm-gift-bon":
                    if (typeof confirmGiftBon === "function") confirmGiftBon(name);
                    break;
                case "save-profile-settings":
                    if (typeof saveProfileSettings === "function") saveProfileSettings(name);
                    break;
                case "send-music-to":
                    if (typeof sendMusicToPlayer === "function") sendMusicToPlayer(name, track);
                    break;
                case "open-admin-edit":
                    _safeOpenAdminEditFallback(name);
                    break;
                case "start-kick-vote":
                    _safeStartKickFallback(name);
                    break;
                case "toggle-block":
                    _safeToggleBlockFallback(name);
                    break;
            }
        } catch (err) {
            console.error("Profile action error:", action, err);
            _pfToast("Xatolik: " + action);
        }
    }, true);
}

if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", _bindProfileDelegationOnce);
    } else {
        _bindProfileDelegationOnce();
    }
}
