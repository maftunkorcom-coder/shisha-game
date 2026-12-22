"use strict";
// === Runtime o'zgaruvchilar, GAME_STATE, localStorage saqlash, balans UI, egalik ===
let GAME_CONFIG = deepClone(DEFAULT_CONFIG);
let PACKAGES = deepClone(DEFAULT_PACKAGES);
let SEASON_FREE = buildDefaultSeasonRewards(false);
let SEASON_PAID = buildDefaultSeasonRewards(true);
let BANNER_FRAMES = deepClone(DEFAULT_BANNER_FRAMES);
let TABLE_FRAMES = deepClone(DEFAULT_TABLE_FRAMES);
let NICK_FRAMES = deepClone(DEFAULT_NICK_FRAMES);
let players = []; // Faqat real onlayn o'yinchilar (Supabase orqali yuklanadi)
let initialMessages = [];
let barabanPrizes = deepClone(DEFAULT_BARABAN_PRIZES);
let ratingData = deepClone(DEFAULT_RATING_DATA);
let YT_POPULAR_TRACKS = deepClone(DEFAULT_YT_POPULAR);
let chatMessages = [];

const STORAGE_KEY_V19 = "shisha_oyini_v19_online_db";
const STARTING_BONUS_KEY = "shisha_v19_start_bonus_given";

const GAME_STATE = {
    isAdmin: false, // HAR DOIM oddiy o'yinchi sifatida ochiladi!
    currentUser: normalizePlayer(DEFAULT_CURRENT_USER, 0),
    activeTable: 1,
    tables: {},
    activeSeasonTab: "free",
    activeRatingTab: "O'pish",
    claimedFreeDays: new Set(),
    claimedPaidDays: new Set(),
    settings: {
        sound: true,
        animations: true,
        notifications: true,
        liteMode: DEFAULT_CONFIG.liteModeDefault,
        fpsMode: DEFAULT_CONFIG.fpsMode || "auto",
        autoAntiLag: true
    },
    lastChatSentAt: 0,
    currentRotation: 0,
    isSpinning: false,
    isPlayingKlip: true,
    barabanRotation: 0,
    isBarabanSpinning: false,
    barabanHideTimer: null,
    activeProfileName: "",
    activeProfileTopTab: 1,
    activeProfileSubTab: 1,
    tableFrameCat: "all",
    nickFrameCat: "all",
    dmThreads: {},
    activeDmTarget: "",
    activeMusicOwner: "",
    activeMusicTrack: "",
    klipActive: false,
    klipMode: "video",
    klipZoom: 1,
    _klipBadgeTimer: null,
    _pendingGalleryAvatar: "",
    _pendingAdminAvatar: "",
    kickVote: null,
    activeAdminTab: "general",
    adminSearchQuery: "",
    adminPinFailCount: 0,
    adminPinLockUntil: 0,
    _subTapCount: 0,
    _subTapTimer: null
};

// === YANGI O'YINCHIGA 1 MARTA 7 000 BON BERISH ===
function ensureStartingBonusOnce(isBrandNewSnapshot) {
    const u = GAME_STATE.currentUser;
    if (!u) return false;
    const bonusAmt = Math.max(0, Math.floor(Number(GAME_CONFIG.startingBonusHearts) || 7000));
    if (bonusAmt <= 0) return false;

    let alreadyFlag = false;
    try {
        alreadyFlag = localStorage.getItem(STARTING_BONUS_KEY) === "1";
    } catch (_) {}

    if (u.startingBonusClaimed === true || alreadyFlag) {
        u.startingBonusClaimed = true;
        return false;
    }

    const curHearts = Math.max(0, Math.floor(Number(u.hearts) || 0));
    const hasHistory = Array.isArray(u.history) && u.history.length > 0;
    const hasInventory = u.inventory && typeof u.inventory === "object" && Object.keys(u.inventory).length > 0;
    const hasActivity = hasHistory || hasInventory || (Number(u.gifts) || 0) > 0 || (Number(u.wins) || 0) > 0;

    // Yangi profil yoki eski xato tufayli 0 bon bilan qolgan bo'sh profil -> 7 000 bon
    if (isBrandNewSnapshot || (curHearts === 0 && !hasActivity)) {
        u.hearts = bonusAmt;
    }
    u.startingBonusClaimed = true;
    try { localStorage.setItem(STARTING_BONUS_KEY, "1"); } catch (_) {}
    if (!Array.isArray(u.musicList)) u.musicList = [];
    return true;
}

// === DEBOUNCED SAQLASH (qotmaslik + quota himoyasi) ===
let _saveTimer = null;
function buildSnapshot() {
    return {
        v: 20,
        config: GAME_CONFIG,
        packages: PACKAGES,
        seasonFree: SEASON_FREE,
        seasonPaid: SEASON_PAID,
        bannerFrames: BANNER_FRAMES,
        tableFrames: TABLE_FRAMES,
        nickFrames: NICK_FRAMES,
        players: [],
        initialMessages: [],
        barabanPrizes,
        ratingData,
        ytPopular: YT_POPULAR_TRACKS,
        currentUser: GAME_STATE.currentUser,
        activeTable: GAME_STATE.activeTable,
        claimedFreeDays: Array.from(GAME_STATE.claimedFreeDays),
        claimedPaidDays: Array.from(GAME_STATE.claimedPaidDays),
        settings: GAME_STATE.settings,
        dmThreads: GAME_STATE.dmThreads
    };
}

function saveGameStateNow() {
    try {
        const payload = JSON.stringify(buildSnapshot());
        localStorage.setItem(STORAGE_KEY_V19, payload);
        return true;
    } catch (e) {
        console.warn("Storage save error:", e);
        showToast("⚠️ Xotira to'lgan! Katta rasmlarni kichraytiring.");
        return false;
    }
}

function scheduleSaveState() {
    clearTimeout(_saveTimer);
    _saveTimer = setTimeout(() => {
        _saveTimer = null;
        saveGameStateNow();
    }, 320);
}

// Chiqib ketishda 320ms kutmasdan darhol saqlash
function flushPendingStateSave() {
    if (_saveTimer) {
        clearTimeout(_saveTimer);
        _saveTimer = null;
        saveGameStateNow();
    }
}
window.addEventListener("pagehide", flushPendingStateSave);
window.addEventListener("beforeunload", flushPendingStateSave);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushPendingStateSave();
});

function applyLoadedSnapshot(data) {
    if (!data || typeof data !== "object") return;
    if (data.config && typeof data.config === "object") {
        GAME_CONFIG = Object.assign(deepClone(DEFAULT_CONFIG), deepClone(data.config));
        GAME_CONFIG.spinExchange = Object.assign(deepClone(DEFAULT_CONFIG.spinExchange), data.config.spinExchange || {});
        GAME_CONFIG.lockPrices = Object.assign(deepClone(DEFAULT_CONFIG.lockPrices), data.config.lockPrices || {});
        if (!Array.isArray(GAME_CONFIG.newsList)) GAME_CONFIG.newsList = deepClone(DEFAULT_CONFIG.newsList);
        if (!Array.isArray(GAME_CONFIG.musicTracks)) GAME_CONFIG.musicTracks = deepClone(DEFAULT_CONFIG.musicTracks);
        if (!GAME_CONFIG.adminPinHash || typeof GAME_CONFIG.adminPinHash !== "string") GAME_CONFIG.adminPinHash = DEFAULT_ADMIN_HASH;
        if (GAME_CONFIG.adminTelegramUrl && !isSafeHttpUrl(GAME_CONFIG.adminTelegramUrl)) GAME_CONFIG.adminTelegramUrl = DEFAULT_CONFIG.adminTelegramUrl;
        if (GAME_CONFIG.ytProxySearchUrl) {
            const _yp = String(GAME_CONFIG.ytProxySearchUrl).trim();
            if (!(/^\/api\/[A-Za-z0-9_./-]*$/.test(_yp) && !_yp.includes("..")) && !isSafeHttpUrl(_yp)) {
                GAME_CONFIG.ytProxySearchUrl = "";
            } else {
                GAME_CONFIG.ytProxySearchUrl = _yp;
            }
        }
        if (!Number.isFinite(Number(data.config.ytClipCostHearts))) GAME_CONFIG.ytClipCostHearts = 10;
        if (!Number.isFinite(Number(data.config.ytMusicCostHearts))) GAME_CONFIG.ytMusicCostHearts = 6;
        if (!Number.isFinite(Number(data.config.startingBonusHearts))) GAME_CONFIG.startingBonusHearts = 7000;
        if (!Number.isFinite(Number(data.config.chatGiftTtlMs))) GAME_CONFIG.chatGiftTtlMs = 5000;
    }
    if (Array.isArray(data.packages) && data.packages.length) {
        const isOldDefaults = data.packages.length === 5 && data.packages.every((p, i) => p && p.id === ("p" + (i + 1)));
        PACKAGES = isOldDefaults ? deepClone(DEFAULT_PACKAGES) : deepClone(data.packages);
    }
    if (Array.isArray(data.seasonFree) && data.seasonFree.length === 30) SEASON_FREE = deepClone(data.seasonFree);
    if (Array.isArray(data.seasonPaid) && data.seasonPaid.length === 30) SEASON_PAID = deepClone(data.seasonPaid);
    if (Array.isArray(data.bannerFrames) && data.bannerFrames.length) BANNER_FRAMES = deepClone(data.bannerFrames);
    if (Array.isArray(data.tableFrames) && data.tableFrames.length) TABLE_FRAMES = deepClone(data.tableFrames);
    if (Array.isArray(data.nickFrames) && data.nickFrames.length) NICK_FRAMES = deepClone(data.nickFrames);
    players = [];
    initialMessages = [];
    if (Array.isArray(data.barabanPrizes) && data.barabanPrizes.length >= 2) barabanPrizes = deepClone(data.barabanPrizes);
    if (data.ratingData && typeof data.ratingData === "object" && Object.keys(data.ratingData).length) ratingData = deepClone(data.ratingData);
    if (Array.isArray(data.ytPopular)) YT_POPULAR_TRACKS = deepClone(data.ytPopular);
    if (data.currentUser && typeof data.currentUser === "object") {
        const rawUser = deepClone(data.currentUser);
        const norm = normalizePlayer(rawUser, 0);
        norm.id = norm.id ? String(norm.id) : "";
        norm.pid = Number(norm.pid) || 0;
        norm.tgId = rawUser.tgId ? String(rawUser.tgId) : "";
        norm.startingBonusClaimed = Boolean(rawUser.startingBonusClaimed);
        norm.musicList = Array.isArray(rawUser.musicList) ? rawUser.musicList : [];
        GAME_STATE.currentUser = norm;
    }
    if (Number(data.activeTable) >= 1 && Number(data.activeTable) <= 99) GAME_STATE.activeTable = Number(data.activeTable);
    if (Array.isArray(data.claimedFreeDays)) GAME_STATE.claimedFreeDays = new Set(data.claimedFreeDays.map(Number));
    if (Array.isArray(data.claimedPaidDays)) GAME_STATE.claimedPaidDays = new Set(data.claimedPaidDays.map(Number));
    if (data.settings && typeof data.settings === "object") {
        GAME_STATE.settings = Object.assign({
            sound: true,
            animations: true,
            notifications: true,
            liteMode: DEFAULT_CONFIG.liteModeDefault,
            fpsMode: "auto",
            autoAntiLag: true
        }, data.settings);
        const fm = String(GAME_STATE.settings.fpsMode || "auto");
        GAME_STATE.settings.fpsMode = ["auto", "60", "90", "120"].includes(fm) ? fm : "auto";
        GAME_STATE.settings.autoAntiLag = GAME_STATE.settings.autoAntiLag !== false;
    }
    if (data.dmThreads && typeof data.dmThreads === "object") GAME_STATE.dmThreads = deepClone(data.dmThreads);

    if (ensureStartingBonusOnce(false)) {
        scheduleSaveState();
    }
}

function loadGameState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY_V19);
        if (!raw) {
            if (ensureStartingBonusOnce(true)) {
                saveGameStateNow();
            }
            return;
        }
        applyLoadedSnapshot(JSON.parse(raw));
    } catch (e) {
        console.warn("Storage load failed:", e);
        if (ensureStartingBonusOnce(true)) {
            scheduleSaveState();
        }
    }
}

function getDailyBonUsed() {
    try {
        const obj = JSON.parse(localStorage.getItem(BON_LIMIT_KEY) || "{}");
        return obj.date === todayKey() ? (Number(obj.used) || 0) : 0;
    } catch (_) { return 0; }
}

function addDailyBonUsed(amt) {
    try {
        const cur = getDailyBonUsed();
        localStorage.setItem(BON_LIMIT_KEY, JSON.stringify({ date: todayKey(), used: cur + amt }));
    } catch (_) {}
}

// === XAVFSIZLIK: EGALIK & ADMIN (Profil egasi 100% ishlata olishi uchun kuchaytirildi) ===
function isSelfRecord(rec) {
    if (!rec) return false;
    const me = GAME_STATE.currentUser;
    if (!me) return false;
    if (rec === me) return true;
    if (rec.isSelf === true) return true;

    const myId = me.id ? String(me.id).trim() : "";
    const recId = rec.id ? String(rec.id).trim() : "";
    if (myId && recId) {
        return myId === recId;
    }

    const myPid = Number(me.pid) || 0;
    const recPid = Number(rec.pid) || 0;
    if (myPid > 0 && recPid > 0) {
        return myPid === recPid;
    }

    const myTg = me.tgId ? String(me.tgId).trim() : "";
    const recTg = rec.tgId ? String(rec.tgId).trim() : "";
    if (myTg && recTg) {
        return myTg === recTg;
    }

    // Telegram WebApp foydalanuvchisi bilan solishtirish
    try {
        const tgUser = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user;
        if (tgUser && tgUser.id && recTg && String(tgUser.id) === recTg) return true;
    } catch (_) {}

    const myUn = String(me.username || "").replace(/^@+/, "").trim().toLowerCase();
    const recUn = String(rec.username || "").replace(/^@+/, "").trim().toLowerCase();
    if (myUn && recUn && myUn === recUn) {
        return true;
    }

    // Offline / Supabase ulanmagan paytda ism bo'yicha aniqlash (agar zid ID/PID bo'lmasa)
    const hasConflictId = (myId && recId && myId !== recId) || (myPid > 0 && recPid > 0 && myPid !== recPid);
    if (!hasConflictId && me.name && rec.name && String(rec.name).trim() === String(me.name).trim()) {
        return true;
    }
    return false;
}

function canEditProfile(rec) {
    return Boolean(GAME_STATE.isAdmin || isSelfRecord(rec));
}

function applyPerfClasses() {
    if (!document.body) return;
    const s = GAME_STATE.settings || {};
    const fpsMode = ["auto", "60", "90", "120"].includes(String(s.fpsMode)) ? String(s.fpsMode) : "auto";
    document.body.classList.toggle("lite-mode", Boolean(s.liteMode));
    document.body.classList.toggle("reduce-motion", !s.animations);
    document.body.classList.remove("fps-auto", "fps-60", "fps-90", "fps-120");
    document.body.classList.add("fps-" + fpsMode);
    if (document.documentElement) {
        document.documentElement.dataset.fps = fpsMode;
    }
    if (window.SHISHA_FPS && typeof window.SHISHA_FPS.applyMode === "function") {
        window.SHISHA_FPS.applyMode(fpsMode, s.autoAntiLag !== false);
    }
}

function applyGlobalConfigUI() {
    document.title = GAME_CONFIG.gameTitle || "Shisha O'yini";
    const pref = document.getElementById("sub-prefix");
    if (pref) pref.textContent = GAME_CONFIG.subtitlePrefix || "Stol";
    const inp = document.getElementById("chat-input");
    if (inp) {
        inp.maxLength = Math.max(10, Math.min(300, Number(GAME_CONFIG.chatMaxLength) || 100));
        inp.placeholder = GAME_CONFIG.chatPlaceholder || "Yozish xabar...";
    }
    const pill = document.getElementById("admin-active-pill");
    if (pill) pill.classList.toggle("hidden", !GAME_STATE.isAdmin);
    applyPerfClasses();
    if (typeof restartAutoStatsTimer === "function") {
        restartAutoStatsTimer();
    }
    syncBalanceUI();
}

function showToast(msg) {
    try {
        const box = document.getElementById("toast-box");
        if (!box) return;
        box.textContent = String(msg ?? "");
        box.classList.remove("hidden");
        clearTimeout(box._timer);
        box._timer = setTimeout(() => box.classList.add("hidden"), 2500);
    } catch (_) {}
}

function syncBalanceUI() {
    const navHearts = document.getElementById("nav-hearts-count");
    const subHearts = document.getElementById("sub-hearts");
    const subSpins = document.getElementById("sub-spins");
    const subTable = document.getElementById("sub-table");
    if (navHearts) navHearts.textContent = String(GAME_STATE.currentUser.hearts);
    if (subHearts) subHearts.textContent = String(GAME_STATE.currentUser.hearts);
    if (subSpins) subSpins.textContent = String(GAME_STATE.currentUser.barabanSpins);
    if (subTable) subTable.textContent = String(GAME_STATE.activeTable);
}
