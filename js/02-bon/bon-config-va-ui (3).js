"use strict";
// ============================================================================
// === SHISHA-GAME / JmSpinGameBot: BON VA PAKETLAR v22 (OPTIMALLASHTIRILGAN) ==
// ============================================================================
// - Qotish tuzatildi: localStorage endi har 1 soniyada emas, xotiradan 15s da 1 marta yoziladi
// - Supabase so'rov spam to'xtatildi: kunlik faollik settle kuniga/5 daqiqada 1 marta ishlaydi
// - Balans yangilanishi syncBalanceUI() va scheduleSaveState() ga ulandi
// - Monotonic performance.now() taymer (2x tez sanash xatosi tuzatildi)

const SECURITY_CONFIG = {
    REQUIRE_TELEGRAM: false,
    WATERMARK_OPACITY: 0.14,
    TIMEZONE: "Asia/Tashkent",
    TZ_OFFSET_HOURS: 5,

    // 1) Faol o'yin bon (2 soat o'yinda bo'lganda)
    ACTIVE_TIMER_SECONDS: 2 * 60 * 60,
    ACTIVE_TIMER_REWARD: 100,

    // 2) Juma bon (har juma 08:00-22:00 Toshkent vaqti)
    FRIDAY_REWARD: 2500,
    FRIDAY_START_HOUR: 8,
    FRIDAY_END_HOUR: 22,

    // 3) Kunlik liga: 23:59 da ochiladi, 10 soat muddat (09:59 gacha)
    DAILY_LEAGUE_REWARD: 500,
    LEAGUE_OPEN_HOUR: 23,
    LEAGUE_OPEN_MINUTE: 59,
    LEAGUE_CLAIM_HOURS: 10,
    LEAGUE_REQUIRE_RANK_1: true,

    // 4) Kunlik faollik (TOP-15 ro'yxati, TOP-5 avto yutuq)
    ACTIVITY_LIST_LIMIT: 15,
    ACTIVITY_REWARDS: [6000, 4000, 2000, 800, 200],
    HEARTBEAT_INTERVAL_SEC: 25,

    // 5) Admin (ID 1) va Moderator Telegram lichka sozlamalari
    ADMIN_ID: "ID 1",
    ADMIN_TG_USERNAME: "Jm_1415",
    ADMIN_TG_ID: "",
    MODERATOR_ID: "Moderator",
    MODERATOR_TG_USERNAME: "",
    MODERATOR_TG_ID: "",

    ALLOWED_ADMIN_TG_IDS: [],

    // 6) Paketlar va narxlar
    USE_CONFIG_PACKAGES: true,
    BON_PACKAGES: [
        { id: "pkg_100k", hearts: 100000, bonus: "+20 000 bonus", bonusNum: 20000, price: "150 ming so'm", tier: "mythic",   featured: true },
        { id: "pkg_50k",  hearts: 50000,  bonus: "+10 000 bonus", bonusNum: 10000, price: "80 ming so'm",  tier: "legend",   featured: false },
        { id: "pkg_30k",  hearts: 30000,  bonus: "+6 000 bonus",  bonusNum: 6000,  price: "50 ming so'm",  tier: "epic",     featured: false },
        { id: "pkg_15k",  hearts: 15000,  bonus: "+4 000 bonus",  bonusNum: 4000,  price: "28 ming so'm",  tier: "rare",     featured: false },
        { id: "pkg_10k",  hearts: 10000,  bonus: "+2 000 bonus",  bonusNum: 2000,  price: "20 ming so'm",  tier: "uncommon", featured: false },
        { id: "pkg_5k",   hearts: 5000,   bonus: "+500 bonus",    bonusNum: 500,   price: "10 ming so'm",  tier: "starter",  featured: false }
    ],

    // 7) VIP tariflar va narxlar
    VIP_PACKAGES: [
        { id: "vip_7d",  label: "VIP 7 kun", fullTitle: "VIP 7 kunlik", sub: "Haftalik imtiyoz", price: "25 ming so'm", icon: "crown" },
        { id: "vip_30d", label: "VIP 1 oy",  fullTitle: "VIP 1 oylik",  sub: "Oylik imtiyoz",    price: "80 ming so'm", icon: "diamond" }
    ],

    CUSTOM_ICON_URLS: {
        mythic: "", legend: "", epic: "", rare: "", uncommon: "", starter: "",
        timer: "", activity: "", moon: "", trophy: "", crown: "", diamond: "",
        shield: "", users: ""
    },

    SUPABASE_URL: "",
    SUPABASE_ANON_KEY: "",
    SERVER_API_URL: ""
};

const BON_GUARD_KEY = "shisha_v21_bon_guard";
const BON_PRICES_KEY = "shisha_v21_bon_prices";
const BON_ACTIVITY_KEY = "shisha_v21_activity_log";
const BON_GUARD_SALT = "shisha_v21_sec_a7d2_2026";
const BON_ADMIN_PASS_MSG = "Assalomu alaykum! Buyurtma bermoqchiman:";

// ============================================================================
// === XAVFSIZ YORDAMCHI FUNKSIYALAR ===
// ============================================================================
function _bonEsc(val) {
    if (typeof escapeHtml === "function") {
        try { return escapeHtml(String(val == null ? "" : val)); } catch (_) {}
    }
    return String(val == null ? "" : val)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _bonToast(msg) {
    if (typeof showToast === "function") {
        try { showToast(msg); return; } catch (_) {}
    }
    let wrap = document.getElementById("bon-v21-toast");
    if (!wrap) {
        wrap = document.createElement("div");
        wrap.id = "bon-v21-toast";
        wrap.className = "bon-toast-pill";
        document.body.appendChild(wrap);
    }
    wrap.textContent = String(msg || "");
    wrap.classList.add("show");
    clearTimeout(wrap._t);
    wrap._t = setTimeout(function () { wrap.classList.remove("show"); }, 2600);
}

function _bonSafeUrl(url) {
    const s = String(url || "").trim();
    if (!s) return false;
    if (/^tg:\/\/user\?id=\d+$/i.test(s)) return true;
    if (typeof isSafeHttpUrl === "function") {
        try { return Boolean(isSafeHttpUrl(s)); } catch (_) {}
    }
    return /^https?:\/\//i.test(s);
}

function formatBonNum(n) {
    const v = Number(n);
    const safe = Number.isFinite(v) ? Math.floor(Math.max(0, v)) : 0;
    return String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function formatBonClock(sec) {
    const v = Number(sec);
    const s = Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
    const hh = String(Math.floor(s / 3600)).padStart(2, "0");
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return hh + ":" + mm + ":" + ss;
}

function formatDurationShort(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return h + "s " + String(m).padStart(2, "0") + "d";
    if (m > 0) return m + "d " + String(r).padStart(2, "0") + "son";
    return r + " son";
}

function fnv1aGuard(str) {
    let h = 2166136261;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
}

function _dateKeyFromTkMs(tkMs) {
    const d = new Date(tkMs);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
}

function getTashkentParts(nowMsOpt) {
    const realMs = Number.isFinite(nowMsOpt) ? nowMsOpt : Date.now();
    const tkMs = realMs + SECURITY_CONFIG.TZ_OFFSET_HOURS * 3600 * 1000;
    const d = new Date(tkMs);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return {
        nowMs: realMs,
        tkMs: tkMs,
        dateKey: _dateKeyFromTkMs(tkMs),
        prevDateKey: _dateKeyFromTkMs(tkMs - 86400 * 1000),
        weekday: days[d.getUTCDay()],
        hour: d.getUTCHours(),
        minute: d.getUTCMinutes(),
        second: d.getUTCSeconds()
    };
}

function _tkMidnightRealMs(dateKey) {
    const parts = String(dateKey || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(function (x) { return !Number.isFinite(x); })) return Date.now();
    return Date.UTC(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0) - SECURITY_CONFIG.TZ_OFFSET_HOURS * 3600 * 1000;
}

// ============================================================================
// === KUNLIK LIGA: 23:59 OCHILISH + 10 SOAT MUDDAT (09:59 GACHA) ===
// ============================================================================
function getLeagueCycleInfo(nowMsOpt) {
    const tk = getTashkentParts(nowMsOpt);
    const openOffsetMs = (SECURITY_CONFIG.LEAGUE_OPEN_HOUR * 3600 + SECURITY_CONFIG.LEAGUE_OPEN_MINUTE * 60) * 1000;
    const claimWindowMs = SECURITY_CONFIG.LEAGUE_CLAIM_HOURS * 3600 * 1000;

    const todayOpenMs = _tkMidnightRealMs(tk.dateKey) + openOffsetMs;
    const prevOpenMs = _tkMidnightRealMs(tk.prevDateKey) + openOffsetMs;
    const nextDayOpenMs = todayOpenMs + 86400 * 1000;

    if (tk.nowMs >= todayOpenMs && tk.nowMs < todayOpenMs + claimWindowMs) {
        return {
            inWindow: true,
            cycleKey: tk.dateKey,
            windowStartMs: todayOpenMs,
            windowEndMs: todayOpenMs + claimWindowMs,
            remainingClaimSec: Math.ceil((todayOpenMs + claimWindowMs - tk.nowMs) / 1000),
            nextUnlockMs: nextDayOpenMs,
            nextUnlockSec: Math.ceil((nextDayOpenMs - tk.nowMs) / 1000),
            lastExpiredKey: tk.prevDateKey
        };
    }

    if (tk.nowMs >= prevOpenMs && tk.nowMs < prevOpenMs + claimWindowMs) {
        return {
            inWindow: true,
            cycleKey: tk.prevDateKey,
            windowStartMs: prevOpenMs,
            windowEndMs: prevOpenMs + claimWindowMs,
            remainingClaimSec: Math.ceil((prevOpenMs + claimWindowMs - tk.nowMs) / 1000),
            nextUnlockMs: todayOpenMs,
            nextUnlockSec: Math.ceil((todayOpenMs - tk.nowMs) / 1000),
            lastExpiredKey: _dateKeyFromTkMs(tk.tkMs - 2 * 86400 * 1000)
        };
    }

    const targetOpenMs = tk.nowMs < todayOpenMs ? todayOpenMs : nextDayOpenMs;
    return {
        inWindow: false,
        cycleKey: tk.prevDateKey,
        windowStartMs: prevOpenMs,
        windowEndMs: prevOpenMs + claimWindowMs,
        remainingClaimSec: 0,
        nextUnlockMs: targetOpenMs,
        nextUnlockSec: Math.ceil((targetOpenMs - tk.nowMs) / 1000),
        lastExpiredKey: tk.prevDateKey
    };
}

function getSecondsUntilNextMidnightTk(nowMsOpt) {
    const tk = getTashkentParts(nowMsOpt);
    const nextMid = _tkMidnightRealMs(tk.dateKey) + 86400 * 1000;
    return Math.max(0, Math.ceil((nextMid - tk.nowMs) / 1000));
}

// ============================================================================
// === SVG IKONKALAR ===
// ============================================================================
function _bonIconImgOrSvg(key, fallbackSvg) {
    const customUrl = SECURITY_CONFIG.CUSTOM_ICON_URLS && SECURITY_CONFIG.CUSTOM_ICON_URLS[key];
    if (customUrl && _bonSafeUrl(customUrl)) {
        return '<img class="bon-ai-img" src="' + _bonEsc(customUrl) + '" alt="" loading="lazy" decoding="async">';
    }
    return fallbackSvg;
}

function getBonSvg(kind) {
    const k = String(kind || "users").toLowerCase();

    if (k === "mythic") {
        return _bonIconImgOrSvg("mythic", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="bMyBg" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#fde047" stop-opacity=".45"/><stop offset="100%" stop-color="#b45309" stop-opacity="0"/></radialGradient>
                <linearGradient id="bMy1" x1="8" y1="6" x2="38" y2="42"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
                <linearGradient id="bMy2" x1="16" y1="4" x2="34" y2="38"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#f97316"/></linearGradient>
            </defs>
            <circle cx="24" cy="24" r="21" fill="url(#bMyBg)"/>
            <path d="M10 30L16 14L24 26L19 37L10 30Z" fill="url(#bMy1)" stroke="#fef9c3" stroke-width="1"/>
            <path d="M38 30L32 14L24 26L29 37L38 30Z" fill="url(#bMy1)" stroke="#fef9c3" stroke-width="1"/>
            <path d="M24 5L33 17L24 41L15 17L24 5Z" fill="url(#bMy2)" stroke="#fff" stroke-width="1.2"/>
            <path d="M24 5L24 41M15 17H33" stroke="#fffbeb" stroke-opacity=".75" stroke-width="1"/>
            <path d="M24 16L25.8 20.2L30 22L25.8 23.8L24 28L22.2 23.8L18 22L22.2 20.2L24 16Z" fill="#ffffff"/>
            <circle cx="11" cy="12" r="1.7" fill="#fef08a"/><circle cx="38" cy="11" r="1.5" fill="#fff"/>
        </svg>`);
    }

    if (k === "legend") {
        return _bonIconImgOrSvg("legend", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="bLgBg" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#34d399" stop-opacity=".42"/><stop offset="100%" stop-color="#065f46" stop-opacity="0"/></radialGradient>
                <linearGradient id="bLg1" x1="8" y1="8" x2="40" y2="40"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="45%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient>
                <linearGradient id="bLg2" x1="12" y1="22" x2="36" y2="38"><stop offset="0%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#64748b"/></linearGradient>
            </defs>
            <circle cx="24" cy="24" r="20" fill="url(#bLgBg)"/>
            <polygon points="8,32 24,25 40,32 24,39" fill="url(#bLg2)" stroke="#e2e8f0" stroke-width="1"/>
            <polygon points="10,25 24,18 38,25 24,32" fill="url(#bLg2)" stroke="#f8fafc" stroke-width="1"/>
            <polygon points="17,11 31,11 35,17 24,26 13,17" fill="url(#bLg1)" stroke="#d1fae5" stroke-width="1.2"/>
            <path d="M13 17H35M17 11L20 17L24 26L28 17L31 11" stroke="#ecfdf5" stroke-opacity=".8" stroke-width="1"/>
            <circle cx="13" cy="35" r="3" fill="#34d399" stroke="#d1fae5" stroke-width=".9"/>
            <circle cx="35" cy="34" r="3.4" fill="#10b981" stroke="#d1fae5" stroke-width=".9"/>
            <path d="M36 9L37 11.5L39.5 12.5L37 13.5L36 16L35 13.5L32.5 12.5L35 11.5L36 9Z" fill="#a7f3d0"/>
        </svg>`);
    }

    if (k === "epic") {
        return _bonIconImgOrSvg("epic", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="bEpBg" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#38bdf8" stop-opacity=".42"/><stop offset="100%" stop-color="#1e3a8a" stop-opacity="0"/></radialGradient>
                <linearGradient id="bEp1" x1="10" y1="6" x2="36" y2="42"><stop offset="0%" stop-color="#bae6fd"/><stop offset="45%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient>
                <linearGradient id="bEp2" x1="6" y1="16" x2="26" y2="38"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#2563eb"/></linearGradient>
            </defs>
            <circle cx="24" cy="24" r="20" fill="url(#bEpBg)"/>
            <polygon points="10,33 15,17 22,28 19,38" fill="url(#bEp2)" stroke="#e0f2fe" stroke-width="1"/>
            <polygon points="38,33 33,17 26,28 29,38" fill="url(#bEp2)" stroke="#e0f2fe" stroke-width="1"/>
            <polygon points="24,6 31,19 29,39 19,39 17,19" fill="url(#bEp1)" stroke="#e0f2fe" stroke-width="1.2"/>
            <path d="M24 6V39M17 19L24 23L31 19" stroke="#f0f9ff" stroke-opacity=".75" stroke-width="1"/>
            <circle cx="37" cy="11" r="1.5" fill="#bae6fd"/>
        </svg>`);
    }

    if (k === "rare") {
        return _bonIconImgOrSvg("rare", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="bRaBg" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#c084fc" stop-opacity=".42"/><stop offset="100%" stop-color="#4c1d95" stop-opacity="0"/></radialGradient>
                <linearGradient id="bRa1" x1="12" y1="6" x2="36" y2="42"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="45%" stop-color="#a855f7"/><stop offset="100%" stop-color="#6d28d9"/></linearGradient>
            </defs>
            <circle cx="24" cy="24" r="20" fill="url(#bRaBg)"/>
            <polygon points="10,33 13,20 20,27 18,37" fill="#7c3aed" stroke="#e9d5ff" stroke-width="1"/>
            <polygon points="38,33 35,20 28,27 30,37" fill="#9333ea" stroke="#f3e8ff" stroke-width="1"/>
            <polygon points="24,7 32,16 30,37 18,37 16,16" fill="url(#bRa1)" stroke="#fae8ff" stroke-width="1.2"/>
            <path d="M24 7L24 37M16 16L24 22L32 16" stroke="#fdf4ff" stroke-opacity=".8" stroke-width="1"/>
            <circle cx="14" cy="11" r="1.4" fill="#f5d0fe"/>
        </svg>`);
    }

    if (k === "uncommon") {
        return _bonIconImgOrSvg("uncommon", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="bUnBg" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#fbbf24" stop-opacity=".38"/><stop offset="100%" stop-color="#78350f" stop-opacity="0"/></radialGradient>
                <linearGradient id="bUn1" x1="10" y1="8" x2="38" y2="38"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
            </defs>
            <circle cx="24" cy="24" r="20" fill="url(#bUnBg)"/>
            <polygon points="15,28 24,23 33,28 33,35 24,40 15,35" fill="#92400e" stroke="#fde68a" stroke-width="1"/>
            <polygon points="15,22 24,17 33,22 33,29 24,34 15,29" fill="#d97706" stroke="#fef08a" stroke-width="1"/>
            <polygon points="15,15 24,9 33,15 33,22 24,28 15,22" fill="url(#bUn1)" stroke="#fef9c3" stroke-width="1.2"/>
            <path d="M25 13L21 19H24L23 24L27 18H24L25 13Z" fill="#78350f"/>
        </svg>`);
    }

    if (k === "starter" || k === "gem") {
        return _bonIconImgOrSvg("starter", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="bSt1" x1="12" y1="10" x2="36" y2="38"><stop offset="0%" stop-color="#fed7aa"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#7c2d12"/></linearGradient>
            </defs>
            <ellipse cx="24" cy="34" rx="13" ry="5" fill="#7c2d12" stroke="#fdba74" stroke-width="1"/>
            <path d="M11 28V34C11 36.8 16.8 39 24 39C31.2 39 37 36.8 37 34V28Z" fill="#9a3412" stroke="#fdba74" stroke-width=".9"/>
            <ellipse cx="24" cy="27" rx="13" ry="5" fill="#c2410c" stroke="#fed7aa" stroke-width="1"/>
            <path d="M11 21V27C11 29.8 16.8 32 24 32C31.2 32 37 29.8 37 27V21Z" fill="#b45309" stroke="#fed7aa" stroke-width=".9"/>
            <ellipse cx="24" cy="20" rx="13" ry="5.5" fill="url(#bSt1)" stroke="#ffedd5" stroke-width="1.2"/>
            <ellipse cx="24" cy="20" rx="7" ry="2.8" stroke="#7c2d12" stroke-opacity=".55" stroke-width="1"/>
        </svg>`);
    }

    if (k === "timer") {
        return _bonIconImgOrSvg("timer", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="bTmBg" cx="50%" cy="55%" r="50%"><stop offset="0%" stop-color="#fbbf24" stop-opacity=".35"/><stop offset="100%" stop-color="#78350f" stop-opacity="0"/></radialGradient>
                <linearGradient id="bTmRing" x1="8" y1="8" x2="40" y2="42"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
            </defs>
            <circle cx="24" cy="26" r="20" fill="url(#bTmBg)"/>
            <rect x="20" y="5" width="8" height="4" rx="2" fill="url(#bTmRing)"/>
            <path d="M24 9V12M36 14L39 11" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="24" cy="26" r="14.5" fill="#1e293b" stroke="url(#bTmRing)" stroke-width="3.2"/>
            <circle cx="24" cy="26" r="10.5" stroke="#fbbf24" stroke-opacity=".3" stroke-dasharray="3 3" stroke-width="1.2"/>
            <path d="M24 26V18.5M24 26L30 29" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="24" cy="26" r="2.2" fill="#f59e0b"/>
        </svg>`);
    }

    if (k === "activity" || k === "flame") {
        return _bonIconImgOrSvg("activity", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="bAcBg" cx="50%" cy="45%" r="52%"><stop offset="0%" stop-color="#fb7185" stop-opacity=".42"/><stop offset="100%" stop-color="#9f1239" stop-opacity="0"/></radialGradient>
                <linearGradient id="bAcFl" x1="16" y1="6" x2="32" y2="30"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f97316"/><stop offset="100%" stop-color="#e11d48"/></linearGradient>
                <linearGradient id="bAcPd" x1="8" y1="30" x2="40" y2="42"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
            </defs>
            <circle cx="24" cy="24" r="20" fill="url(#bAcBg)"/>
            <path d="M24 5C29 12 34 16 32 24C30.8 28.5 27.6 31 24 31C20.4 31 17.2 28.5 16 24C14.3 17 19.5 12.5 24 5Z" fill="url(#bAcFl)" stroke="#ffedd5" stroke-width="1"/>
            <path d="M24 27.2C24 27.2 19.5 24.3 19.5 21.3C19.5 19.9 20.6 18.8 21.9 18.8C22.8 18.8 23.6 19.3 24 20C24.4 19.3 25.2 18.8 26.1 18.8C27.4 18.8 28.5 19.9 28.5 21.3C28.5 24.3 24 27.2 24 27.2Z" fill="#fff1f2"/>
            <rect x="8" y="34" width="9" height="8" rx="1.5" fill="url(#bAcPd)" stroke="#fef3c7" stroke-width=".9"/>
            <rect x="19" y="30" width="10" height="12" rx="1.5" fill="url(#bAcPd)" stroke="#fef3c7" stroke-width="1"/>
            <rect x="31" y="36" width="9" height="6" rx="1.5" fill="url(#bAcPd)" stroke="#fef3c7" stroke-width=".9"/>
            <circle cx="24" cy="36" r="2.2" fill="#fef08a"/>
        </svg>`);
    }

    if (k === "moon") {
        return _bonIconImgOrSvg("moon", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="bMnBg" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#34d399" stop-opacity=".4"/><stop offset="100%" stop-color="#064e3b" stop-opacity="0"/></radialGradient>
                <linearGradient id="bMn1" x1="10" y1="8" x2="38" y2="40"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="48%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient>
            </defs>
            <circle cx="24" cy="24" r="20" fill="url(#bMnBg)"/>
            <path d="M29 8A16 16 0 1 0 40 31A12.5 12.5 0 1 1 29 8Z" fill="url(#bMn1)" stroke="#dcfce7" stroke-width="1.2"/>
            <path d="M31 12L32.4 15.6L36 17L32.4 18.4L31 22L29.6 18.4L26 17L29.6 15.6L31 12Z" fill="#fde047"/>
            <circle cx="38" cy="22" r="1.5" fill="#fef08a"/>
            <circle cx="27" cy="25" r="1.2" fill="#d1fae5"/>
        </svg>`);
    }

    if (k === "trophy") {
        return _bonIconImgOrSvg("trophy", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="bTrG" x1="10" y1="6" x2="38" y2="42"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
                <linearGradient id="bTrB" x1="16" y1="10" x2="32" y2="28"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient>
            </defs>
            <path d="M14 11H8C8 19 11 23 16 23M34 11H40C40 19 37 23 32 23" stroke="url(#bTrG)" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M14 9H34V20C34 26 29.5 30 24 30C18.5 30 14 26 14 20V9Z" fill="url(#bTrB)" stroke="url(#bTrG)" stroke-width="2.2"/>
            <path d="M24 14L26.2 18.8L30 20L26.2 21.2L24 25.5L21.8 21.2L18 20L21.8 18.8L24 14Z" fill="#fde047"/>
            <rect x="21" y="30" width="6" height="6" fill="url(#bTrG)"/>
            <rect x="14" y="36" width="20" height="5" rx="2" fill="url(#bTrG)" stroke="#fef9c3" stroke-width="1"/>
        </svg>`);
    }

    if (k === "crown") {
        return _bonIconImgOrSvg("crown", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="bCrG" x1="8" y1="10" x2="40" y2="38"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
            </defs>
            <path d="M7 33L9 14L18 22L24 10L30 22L39 14L41 33H7Z" fill="url(#bCrG)" stroke="#fef9c3" stroke-width="1.2"/>
            <path d="M12 31L13.5 19.5L19 24.5L24 15L29 24.5L34.5 19.5L36 31H12Z" fill="#7e22ce"/>
            <rect x="8" y="33" width="32" height="6" rx="2.5" fill="url(#bCrG)" stroke="#fef9c3" stroke-width="1"/>
            <circle cx="24" cy="25" r="2.8" fill="#e879f9" stroke="#fff" stroke-width=".9"/>
            <circle cx="9" cy="13" r="2" fill="#fde047"/><circle cx="24" cy="9" r="2.4" fill="#f0abfc"/><circle cx="39" cy="13" r="2" fill="#fde047"/>
        </svg>`);
    }

    if (k === "diamond") {
        return _bonIconImgOrSvg("diamond", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="bDm1" x1="6" y1="10" x2="42" y2="40"><stop offset="0%" stop-color="#a5f3fc"/><stop offset="35%" stop-color="#c084fc"/><stop offset="70%" stop-color="#e879f9"/><stop offset="100%" stop-color="#6366f1"/></linearGradient>
            </defs>
            <polygon points="13,10 35,10 43,20 24,41 5,20" fill="url(#bDm1)" stroke="#f5d0fe" stroke-width="1.3"/>
            <path d="M5 20H43M13 10L16 20L24 41L32 20L35 10M24 10L16 20M24 10L32 20" stroke="#ffffff" stroke-opacity=".78" stroke-width="1"/>
            <path d="M37 8L38 10.5L40.5 11.5L38 12.5L37 15L36 12.5L33.5 11.5L36 10.5L37 8Z" fill="#fff"/>
        </svg>`);
    }

    if (k === "shield") {
        return _bonIconImgOrSvg("shield", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="bShG" x1="8" y1="6" x2="40" y2="42"><stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
            </defs>
            <path d="M24 5L40 11V23C40 33 33 39.5 24 43C15 39.5 8 33 8 23V11L24 5Z" fill="#0f172a" stroke="url(#bShG)" stroke-width="3"/>
            <path d="M24 9.5L35.5 14V23C35.5 30.2 30.5 35.3 24 38.2C17.5 35.3 12.5 30.2 12.5 23V14L24 9.5Z" fill="#1e293b" stroke="#22d3ee" stroke-width="1.5"/>
            <path d="M17.5 23.5L22 28L31 18.5" stroke="#67e8f9" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`);
    }

    return _bonIconImgOrSvg("users", `
        <svg class="bon-ai-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="bMo1" x1="8" y1="6" x2="40" y2="42"><stop offset="0%" stop-color="#67e8f9"/><stop offset="55%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#1e40af"/></linearGradient>
            </defs>
            <path d="M24 6L39 12V23C39 32.5 32.5 39 24 42.5C15.5 39 9 32.5 9 23V12L24 6Z" fill="#0c4a6e" stroke="url(#bMo1)" stroke-width="2.6"/>
            <circle cx="20.5" cy="20" r="4.2" fill="#e0f2fe"/>
            <path d="M14 31C14 27.6 16.9 25.5 20.5 25.5C24.1 25.5 27 27.6 27 31" fill="#bae6fd"/>
            <circle cx="29.5" cy="21" r="3.2" fill="#7dd3fc"/>
            <path d="M27.5 30.5C28 28 29.8 26.8 32 26.8C33.6 26.8 34.8 27.5 35.4 29" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/>
        </svg>`);
}

// ============================================================================
// === STATE VA FOYDALANUVCHI INTEGRATSIYASI ===
// ============================================================================
const bonStateDefault = {
    activeSeconds: 0,
    fridayClaimDate: "",
    leagueClaimDate: "",
    leagueExpiredDate: "",
    vipLabel: "",
    lastActivitySettledDate: ""
};

let _bonState = Object.assign({}, bonStateDefault);
let _clockTampered = false;
let _bonClaimBusy = { timer: false, friday: false, league: false };
let _isShieldVisible = false;
let _isInsideTelegram = false;
let _tgApp = null;
let _bonDirty = false;
let _bonSaveTicks = 0;
let _bonTickInterval = null;
let _bonHeartbeatTicks = 0;
let _bonLastPerfMs = (typeof performance !== "undefined" ? performance.now() : 0);
let _bonLastWallMs = Date.now();
let _bonLastBodyEl = null;
let _bonLastPkgsArg = null;
let _bonExternalActivityPlayers = null;
let _bonExternalLeagueWinner = null;
let _bonPriceOverrides = {};
let _bonSbClient = null;
let _bonActivityFilterDate = "";

// Xotiradagi activity kesh (localStorage ga har soniyada emas, 15s da 1 marta yoziladi!)
let _activityMemCache = null;
let _activityDirty = false;
let _activityFlushTicks = 0;
let _lastSettleCheckKey = "";
let _lastSettleCheckMs = 0;

function _getGameUser() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.currentUser) {
        return GAME_STATE.currentUser;
    }
    if (window.GAME_STATE && window.GAME_STATE.currentUser) {
        return window.GAME_STATE.currentUser;
    }
    const tgUser = _tgApp && _tgApp.initDataUnsafe && _tgApp.initDataUnsafe.user;
    if (!window.__SHISHA_BON_FALLBACK_USER) {
        window.__SHISHA_BON_FALLBACK_USER = {
            id: tgUser ? tgUser.id : 0,
            name: tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ") : "O'yinchi",
            username: tgUser && tgUser.username ? tgUser.username : "",
            hearts: 7000,
            rank: 0,
            vip: false
        };
    }
    return window.__SHISHA_BON_FALLBACK_USER;
}

function _getUserBalance(u) {
    const user = u || _getGameUser();
    if (typeof user.hearts === "number") return user.hearts;
    if (typeof user.bon === "number") return user.bon;
    if (typeof user.balance === "number") return user.balance;
    return Number(user.hearts || user.bon || user.balance || 0);
}

function _addUserBalance(delta, reason) {
    const amt = Math.floor(Number(delta) || 0);
    if (amt <= 0) return;
    const user = _getGameUser();
    if (typeof user.hearts === "number" || user.hearts !== undefined) {
        user.hearts = Math.max(0, Math.floor(Number(user.hearts) || 0) + amt);
    } else if (typeof user.bon === "number") {
        user.bon = Math.max(0, Math.floor(user.bon) + amt);
    } else if (typeof user.balance === "number") {
        user.balance = Math.max(0, Math.floor(user.balance) + amt);
    } else {
        user.hearts = amt;
    }
    try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
    try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}
    try {
        if (window.ShishaOnline && typeof window.ShishaOnline.pushSelfProfile === "function") {
            window.ShishaOnline.pushSelfProfile();
        }
    } catch (_) {}
    try {
        window.dispatchEvent(new CustomEvent("shisha:bon-balance-changed", {
            detail: { delta: amt, balance: _getUserBalance(user), reason: reason || "bon" }
        }));
    } catch (_) {}
}

function _isCurrentUserAdmin() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.isAdmin === true) {
        return true;
    }
    const tgUser = _tgApp && _tgApp.initDataUnsafe && _tgApp.initDataUnsafe.user;
    const allow = Array.isArray(SECURITY_CONFIG.ALLOWED_ADMIN_TG_IDS) ? SECURITY_CONFIG.ALLOWED_ADMIN_TG_IDS : [];
    if (allow.length > 0 && tgUser && tgUser.id) {
        return allow.map(Number).includes(Number(tgUser.id));
    }
    const admUn = String(SECURITY_CONFIG.ADMIN_TG_USERNAME || "Jm_1415").replace(/^@+/, "").trim().toLowerCase();
    const myUn = tgUser && tgUser.username ? String(tgUser.username).replace(/^@+/, "").trim().toLowerCase() : "";
    if (admUn && myUn && myUn === admUn) return true;
    if (window.ShishaOnline && typeof window.ShishaOnline.isActive === "function" && window.ShishaOnline.isActive()) return false;
    const user = _getGameUser();
    return Number(user.pid) === 1;
}

function _detectTelegram() {
    try {
        if (window.Telegram && window.Telegram.WebApp) {
            _tgApp = window.Telegram.WebApp;
            _isInsideTelegram = Boolean(_tgApp.initData || (_tgApp.initDataUnsafe && _tgApp.initDataUnsafe.user));
        }
    } catch (_) {}
}

function _loadPriceOverrides() {
    try {
        const raw = localStorage.getItem(BON_PRICES_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === "object") ? parsed : {};
    } catch (_) {
        return {};
    }
}

function _savePriceOverrides(obj) {
    _bonPriceOverrides = (obj && typeof obj === "object") ? obj : {};
    try { localStorage.setItem(BON_PRICES_KEY, JSON.stringify(_bonPriceOverrides)); } catch (_) {}
}

function getEffectivePackages(passedPkgs) {
    const source = SECURITY_CONFIG.USE_CONFIG_PACKAGES
        ? SECURITY_CONFIG.BON_PACKAGES
        : (Array.isArray(passedPkgs) && passedPkgs.length ? passedPkgs : SECURITY_CONFIG.BON_PACKAGES);

    return source
        .filter(function (p) { return Math.floor(Number(p.hearts || p.bon || p.amount) || 0) !== 2000; })
        .map(function (p, idx) {
            const heartsVal = Math.max(0, Math.floor(Number(p.hearts || p.bon || p.amount) || 0));
            const pid = String(p.id || ("pkg_" + heartsVal + "_" + idx));
            const overridePrice = _bonPriceOverrides[pid];
            let bonusTxt = String(p.bonus || "").trim();
            if (!bonusTxt && Number(p.bonusNum) > 0) bonusTxt = "+" + formatBonNum(p.bonusNum) + " bonus";
            let tier = String(p.tier || "").toLowerCase();
            if (!tier) {
                if (heartsVal >= 100000) tier = "mythic";
                else if (heartsVal >= 50000) tier = "legend";
                else if (heartsVal >= 30000) tier = "epic";
                else if (heartsVal >= 15000) tier = "rare";
                else if (heartsVal >= 10000) tier = "uncommon";
                else tier = "starter";
            }
            return {
                id: pid,
                hearts: heartsVal,
                bonus: bonusTxt,
                bonusNum: Math.max(0, Math.floor(Number(p.bonusNum) || parseInt(bonusTxt.replace(/\D+/g, ""), 10) || 0)),
                price: String(overridePrice != null && String(overridePrice).trim() ? overridePrice : (p.price || "Admin (ID 1)")).trim(),
                tier: tier,
                featured: Boolean(p.featured != null ? p.featured : (idx === 0 && heartsVal >= 50000))
            };
        });
}

function getEffectiveVipPackages() {
    return SECURITY_CONFIG.VIP_PACKAGES.map(function (v) {
        return {
            id: v.id,
            label: v.label,
            fullTitle: v.fullTitle || v.label,
            sub: v.sub || "",
            icon: v.icon || "crown",
            price: String(_bonPriceOverrides[v.id] != null && String(_bonPriceOverrides[v.id]).trim() ? _bonPriceOverrides[v.id] : (v.price || "Admin (ID 1)")).trim()
        };
    });
}

function loadBonState() {
    try {
        const raw = localStorage.getItem(BON_GUARD_KEY);
        if (!raw) return Object.assign({}, bonStateDefault);
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.d || !parsed.s) return Object.assign({}, bonStateDefault);
        const expected = fnv1aGuard(JSON.stringify(parsed.d) + "|" + BON_GUARD_SALT);
        if (parsed.s !== expected) {
            _bonToast("Bon saqlanmasi o'zgartirilgan — qayta tiklandi");
            return Object.assign({}, bonStateDefault);
        }
        const loaded = Object.assign({}, bonStateDefault, parsed.d);
        loaded.activeSeconds = Math.max(0, Math.min(SECURITY_CONFIG.ACTIVE_TIMER_SECONDS, Number(loaded.activeSeconds) || 0));
        loaded.fridayClaimDate = typeof loaded.fridayClaimDate === "string" ? loaded.fridayClaimDate : "";
        loaded.leagueClaimDate = typeof loaded.leagueClaimDate === "string" ? loaded.leagueClaimDate : "";
        loaded.leagueExpiredDate = typeof loaded.leagueExpiredDate === "string" ? loaded.leagueExpiredDate : "";
        loaded.vipLabel = typeof loaded.vipLabel === "string" ? loaded.vipLabel : "";
        loaded.lastActivitySettledDate = typeof loaded.lastActivitySettledDate === "string" ? loaded.lastActivitySettledDate : "";
        return loaded;
    } catch (_) {
        return Object.assign({}, bonStateDefault);
    }
}

function saveBonState() {
    try {
        const payload = {
            d: _bonState,
            s: fnv1aGuard(JSON.stringify(_bonState) + "|" + BON_GUARD_SALT)
        };
        localStorage.setItem(BON_GUARD_KEY, JSON.stringify(payload));
        _bonDirty = false;
    } catch (_) {}
}

// ============================================================================
// === KUNLIK FAOLLIK (RAM KESH + 15s FLUSH — LAG YO'Q!) ===
// ============================================================================
function _loadActivityStore() {
    if (_activityMemCache) return _activityMemCache;
    try {
        const raw = localStorage.getItem(BON_ACTIVITY_KEY);
        if (!raw) {
            _activityMemCache = { byDate: {}, history: [] };
            return _activityMemCache;
        }
        const parsed = JSON.parse(raw);
        _activityMemCache = {
            byDate: (parsed && parsed.byDate && typeof parsed.byDate === "object") ? parsed.byDate : {},
            history: (parsed && Array.isArray(parsed.history)) ? parsed.history : []
        };
    } catch (_) {
        _activityMemCache = { byDate: {}, history: [] };
    }
    return _activityMemCache;
}

function _flushActivityStoreNow() {
    if (!_activityMemCache || !_activityDirty) return;
    try {
        const keys = Object.keys(_activityMemCache.byDate || {}).sort();
        while (keys.length > 5) {
            delete _activityMemCache.byDate[keys.shift()];
        }
        _activityMemCache.history = (_activityMemCache.history || []).slice(0, 7);
        localStorage.setItem(BON_ACTIVITY_KEY, JSON.stringify(_activityMemCache));
        _activityDirty = false;
    } catch (_) {}
}

function _saveActivityStore(store) {
    _activityMemCache = store || _activityMemCache || { byDate: {}, history: [] };
    _activityDirty = true;
}

function _addLocalActivitySecond(dateKey, deltaSec) {
    const inc = Math.max(1, Math.min(5, Math.floor(Number(deltaSec) || 1)));
    const u = _getGameUser();
    const pid = String(u.id || u.pid || "self");
    const store = _loadActivityStore();
    if (!store.byDate[dateKey]) store.byDate[dateKey] = {};
    const prev = store.byDate[dateKey][pid] || {
        id: pid,
        name: String(u.name || "O'yinchi"),
        username: String(u.username || ""),
        seconds: 0,
        lastSeenMs: 0,
        online: true
    };
    prev.name = String(u.name || prev.name || "O'yinchi");
    prev.username = String(u.username || prev.username || "");
    prev.seconds = Math.max(0, Math.floor(Number(prev.seconds) || 0) + inc);
    prev.lastSeenMs = Date.now();
    prev.online = true;
    store.byDate[dateKey][pid] = prev;
    _activityDirty = true;
}

function _collectActivityPlayers(dateKey) {
    const rewards = SECURITY_CONFIG.ACTIVITY_REWARDS;
    const limit = Math.max(5, SECURITY_CONFIG.ACTIVITY_LIST_LIMIT || 15);
    let rows = [];

    if (Array.isArray(_bonExternalActivityPlayers) && _bonExternalActivityPlayers.length > 0 && _bonActivityFilterDate === dateKey) {
        rows = _bonExternalActivityPlayers.slice();
    } else {
        const store = _loadActivityStore();
        const map = store.byDate[dateKey] || {};
        rows = Object.keys(map).map(function (k) { return Object.assign({}, map[k]); });

        const ext = (typeof GAME_STATE !== "undefined" && GAME_STATE && (GAME_STATE.onlinePlayers || GAME_STATE.players)) || [];
        if (Array.isArray(ext)) {
            const seen = new Set(rows.map(function (r) { return String(r.id); }));
            ext.forEach(function (p) {
                if (!p) return;
                const pid = String(p.id || p.pid || "");
                if (!pid || seen.has(pid)) return;
                seen.add(pid);
                rows.push({
                    id: pid,
                    name: String(p.name || p.nick || ("O'yinchi #" + pid)),
                    username: String(p.username || ""),
                    seconds: Math.max(0, Math.floor(Number(p.onlineSeconds || p.todaySeconds || 0))),
                    lastSeenMs: Number(p.lastSeenMs || Date.now()),
                    online: Boolean(p.online !== false)
                });
            });
        }
    }

    rows.sort(function (a, b) { return (Number(b.seconds) || 0) - (Number(a.seconds) || 0); });
    return rows.slice(0, limit).map(function (r, idx) {
        return {
            rank: idx + 1,
            id: String(r.id || ""),
            name: String(r.name || "O'yinchi"),
            username: String(r.username || ""),
            seconds: Math.max(0, Math.floor(Number(r.seconds) || 0)),
            online: Boolean(r.online !== false && (Date.now() - Number(r.lastSeenMs || 0) < 90000)),
            prize: idx < rewards.length ? rewards[idx] : 0
        };
    });
}

function _checkAndSettleYesterdayActivity(force) {
    const tk = getTashkentParts();
    const prevKey = tk.prevDateKey;
    const nowMs = Date.now();

    // Spam himoyasi: 1 soniyada emas, kun o'zgarganda yoki 5 daqiqada 1 marta!
    if (!force && _lastSettleCheckKey === tk.dateKey && (nowMs - _lastSettleCheckMs < 5 * 60 * 1000)) {
        return;
    }
    _lastSettleCheckKey = tk.dateKey;
    _lastSettleCheckMs = nowMs;

    if (_getSupabaseClient()) {
        _syncActivityFromSupabase(tk.dateKey, true);
        return;
    }

    if (_bonState.lastActivitySettledDate === prevKey) return;
    const store = _loadActivityStore();
    const prevMap = store.byDate[prevKey];
    if (!prevMap || Object.keys(prevMap).length === 0) {
        _bonState.lastActivitySettledDate = prevKey;
        saveBonState();
        return;
    }

    const list = Object.keys(prevMap).map(function (k) { return Object.assign({}, prevMap[k]); })
        .sort(function (a, b) { return (Number(b.seconds) || 0) - (Number(a.seconds) || 0); })
        .slice(0, 5);

    const rewards = SECURITY_CONFIG.ACTIVITY_REWARDS;
    const myId = String(_getGameUser().id || _getGameUser().pid || "self");
    const winners = [];

    list.forEach(function (p, i) {
        const prize = rewards[i] || 0;
        if (prize <= 0 || (Number(p.seconds) || 0) <= 0) return;
        winners.push({ rank: i + 1, id: String(p.id), name: p.name, seconds: p.seconds, prize: prize });
        if (String(p.id) === myId) {
            _addUserBalance(prize, "kunlik_faollik_" + prevKey);
            _bonToast("Kunlik faollik #" + (i + 1) + " yutug'i: +" + formatBonNum(prize) + " bon balansga tushdi!");
        }
    });

    if (winners.length > 0) {
        store.history.unshift({ dateKey: prevKey, settledAt: new Date().toISOString(), winners: winners });
        _saveActivityStore(store);
        _flushActivityStoreNow();
    }

    _bonState.lastActivitySettledDate = prevKey;
    saveBonState();
}

// ============================================================================
// === TELEGRAM LICHKA HAVOLASI ===
// ============================================================================
function resolveContactUrl(username, fallbackUrl, tgId, prefillText) {
    let clean = String(username || "").trim();
    clean = clean.replace(/^https?:\/\/(?:www\.)?(?:t\.me|telegram\.me)\//i, "");
    clean = clean.replace(/^t\.me\//i, "").split(/[/?#]/)[0].replace(/^@+/, "").trim();
    const textParam = prefillText ? ("?text=" + encodeURIComponent(prefillText)) : "";

    if (clean && /^[a-zA-Z0-9_]{3,32}$/.test(clean)) {
        return "https://t.me/" + clean + textParam;
    }
    const cleanId = String(tgId || "").replace(/\D+/g, "");
    if (cleanId) {
        return "tg://user?id=" + cleanId;
    }
    if (fallbackUrl && _bonSafeUrl(fallbackUrl)) {
        return String(fallbackUrl).trim();
    }
    return "";
}

function openTelegramDirect(url) {
    if (!url || !_bonSafeUrl(url)) {
        _bonToast("Admin Telegram manzili kiritilmagan (SECURITY_CONFIG da to'ldiring)");
        return false;
    }
    try {
        if (_tgApp && /^https:\/\/t\.me\//i.test(url) && typeof _tgApp.openTelegramLink === "function") {
            _tgApp.openTelegramLink(url);
            return true;
        }
    } catch (_) {}
    try {
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { a.remove(); }, 200);
        return true;
    } catch (_) {
        window.location.href = url;
        return true;
    }
}

function _copyTextSafe(txt, okMsg) {
    const s = String(txt || "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).then(function () { _bonToast(okMsg || "Nusxa olindi!"); }).catch(function () { _copyFallback(s, okMsg); });
    } else {
        _copyFallback(s, okMsg);
    }
}

function _copyFallback(s, okMsg) {
    try {
        const ta = document.createElement("textarea");
        ta.value = s;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        _bonToast(okMsg || "Nusxa olindi!");
    } catch (_) {
        _bonToast("Matnni qo'lda belgilab nusxalang");
    }
}

// ============================================================================
// === SUPABASE / SERVER API ONLAYN ULAGICH ===
// ============================================================================
function _getSupabaseClient() {
    if (_bonSbClient) return _bonSbClient;
    if (window.sb && typeof window.sb.rpc === "function") { _bonSbClient = window.sb; return _bonSbClient; }
    if (window.supabaseClient && typeof window.supabaseClient.rpc === "function") { _bonSbClient = window.supabaseClient; return _bonSbClient; }
    if (window._supabase && typeof window._supabase.rpc === "function") { _bonSbClient = window._supabase; return _bonSbClient; }
    if (SECURITY_CONFIG.SUPABASE_URL && SECURITY_CONFIG.SUPABASE_ANON_KEY && window.supabase && typeof window.supabase.createClient === "function") {
        _bonSbClient = window.supabase.createClient(SECURITY_CONFIG.SUPABASE_URL, SECURITY_CONFIG.SUPABASE_ANON_KEY);
        return _bonSbClient;
    }
    return null;
}

async function _postServerBon(endpoint, body) {
    if (!SECURITY_CONFIG.SERVER_API_URL) return null;
    try {
        const res = await fetch(SECURITY_CONFIG.SERVER_API_URL.replace(/\/+$/, "") + endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-TG-InitData": (_tgApp && _tgApp.initData) ? _tgApp.initData : ""
            },
            body: JSON.stringify(body || {})
        });
        return await res.json();
    } catch (_) {
        return null;
    }
}

async function _sendSupabaseHeartbeat() {
    const sb = _getSupabaseClient();
    if (!sb) return;
    const u = _getGameUser();
    const tk = getTashkentParts();
    const _bonPid = (Number(u.pid) > 0) ? String(u.pid) : (u.id ? String(u.id) : "");
    if (!_bonPid) return;
    try {
        await sb.rpc("bon_v21_heartbeat", {
            p_player_id: _bonPid,
            p_name: String(u.name || "O'yinchi"),
            p_username: String(u.username || ""),
            p_add_seconds: SECURITY_CONFIG.HEARTBEAT_INTERVAL_SEC,
            p_date_key: tk.dateKey
        });
    } catch (_) {}
}

async function _syncPricesFromSupabase() {
    const sb = _getSupabaseClient();
    if (!sb) return;
    try {
        const res = await sb.from("bon_v21_prices").select("pkg_id, price_text");
        if (!res.error && Array.isArray(res.data) && res.data.length > 0) {
            const next = Object.assign({}, _bonPriceOverrides);
            res.data.forEach(function (row) {
                if (row && row.pkg_id && row.price_text) next[row.pkg_id] = String(row.price_text);
            });
            _savePriceOverrides(next);
            if (_bonLastBodyEl && _bonLastBodyEl.isConnected) renderBonSectionInto(_bonLastBodyEl, _bonLastPkgsArg);
        }
    } catch (_) {}
}

async function _syncActivityFromSupabase(dateKey, runSettle) {
    const sb = _getSupabaseClient();
    if (!sb) return;
    try {
        if (runSettle) {
            try { await sb.rpc("bon_v21_settle_daily_activity"); } catch (_) {}
        }
        const res = await sb.rpc("bon_v21_get_activity_board", {
            p_date_key: dateKey || getTashkentParts().dateKey,
            p_limit: SECURITY_CONFIG.ACTIVITY_LIST_LIMIT || 15
        });
        if (!res.error && Array.isArray(res.data)) {
            _bonActivityFilterDate = dateKey || getTashkentParts().dateKey;
            _bonExternalActivityPlayers = res.data.map(function (row) {
                return {
                    id: String(row.player_id || ""),
                    name: String(row.player_name || "O'yinchi"),
                    username: String(row.username || ""),
                    seconds: Math.max(0, Math.floor(Number(row.online_seconds) || 0)),
                    lastSeenMs: row.last_seen_at ? new Date(row.last_seen_at).getTime() : 0,
                    online: Boolean(row.is_online)
                };
            });
            updateActivityModalIfOpen(true);
        }
    } catch (_) {}
}

async function _syncLeagueWinnerFromSupabase() {
    const sb = _getSupabaseClient();
    if (!sb) return;
    const cycle = getLeagueCycleInfo();
    try {
        const res = await sb.rpc("bon_v21_get_league_state", { p_cycle_key: cycle.cycleKey });
        if (!res.error && res.data && typeof res.data === "object") {
            _bonExternalLeagueWinner = res.data;
            updateBonModalUI();
        }
    } catch (_) {}
}

// ============================================================================
// === AVTOMATIK CSS STILLAR ===
// ============================================================================
function _ensureBonStyles() {
    if (document.getElementById("bon-v21-styles")) return;
    const style = document.createElement("style");
    style.id = "bon-v21-styles";
    style.textContent = `
        .bon-wrap { display:flex; flex-direction:column; gap:10px; padding:2px 0 6px; color:#f8fafc; font-family:Inter,system-ui,-apple-system,sans-serif; }
        .bon-status-bar { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 11px; border-radius:12px; background:rgba(15,23,42,.72); border:1px solid rgba(148,163,184,.18); }
        .bon-sec-pill { display:flex; align-items:center; gap:7px; min-width:0; font-size:12px; font-weight:600; color:#e2e8f0; }
        .bon-sec-dot { width:8px; height:8px; border-radius:50%; background:#22c55e; box-shadow:0 0 8px rgba(34,197,94,.8); flex-shrink:0; }
        .bon-sec-dot.warn { background:#f59e0b; box-shadow:0 0 8px rgba(245,158,11,.8); }
        .bon-status-right { display:flex; align-items:center; gap:6px; flex-shrink:0; }
        .bon-vip-pill { font-size:11px; font-weight:700; padding:3px 9px; border-radius:999px; background:rgba(139,92,246,.2); color:#ddd6fe; border:1px solid rgba(167,139,250,.35); }
        .bon-admin-edit-btn { font-size:11px; font-weight:700; padding:3px 8px; border-radius:999px; background:rgba(245,158,11,.2); color:#fde68a; border:1px solid rgba(251,191,36,.4); cursor:pointer; }
        .bon-clock-warn { padding:8px 10px; border-radius:10px; background:rgba(127,29,29,.4); border:1px solid rgba(248,113,113,.45); color:#fecaca; font-size:11px; line-height:1.35; }
        .bon-timer-card { padding:11px; border-radius:14px; background:linear-gradient(145deg,rgba(30,41,59,.92),rgba(15,23,42,.95)); border:1px solid rgba(251,191,36,.28); box-shadow:0 8px 20px rgba(0,0,0,.22); }
        .bon-timer-top { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:9px; }
        .bon-timer-info { display:flex; align-items:center; gap:9px; min-width:0; }
        .bon-clock-val { font-size:14px; font-weight:800; color:#fde047; font-variant-numeric:tabular-nums; white-space:nowrap; }
        .bon-progress-track { height:7px; border-radius:999px; background:rgba(51,65,85,.7); overflow:hidden; margin-bottom:10px; }
        .bon-progress-fill { height:100%; width:0%; border-radius:999px; background:linear-gradient(90deg,#f59e0b,#fde047); transition:width .35s ease; }
        .bon-icon-box { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; position:relative; overflow:hidden; }
        .bon-ai-svg, .bon-ai-img { width:34px; height:34px; display:block; object-fit:contain; filter:drop-shadow(0 3px 6px rgba(0,0,0,.38)); }
        .bon-icon-box.lg { width:44px; height:44px; }
        .bon-icon-box.lg .bon-ai-svg, .bon-icon-box.lg .bon-ai-img { width:38px; height:38px; }
        .bon-icon-gold { background:linear-gradient(135deg,rgba(245,158,11,.24),rgba(120,53,15,.35)); border:1px solid rgba(251,191,36,.38); }
        .bon-icon-green { background:linear-gradient(135deg,rgba(16,185,129,.26),rgba(6,78,59,.38)); border:1px solid rgba(52,211,153,.38); }
        .bon-icon-blue { background:linear-gradient(135deg,rgba(56,189,248,.24),rgba(30,58,138,.4)); border:1px solid rgba(96,165,250,.4); }
        .bon-icon-purple { background:linear-gradient(135deg,rgba(168,85,247,.26),rgba(88,28,135,.4)); border:1px solid rgba(192,132,252,.4); }
        .bon-icon-rose { background:linear-gradient(135deg,rgba(244,63,94,.28),rgba(136,19,55,.45)); border:1px solid rgba(251,113,133,.45); }
        .bon-icon-amber { background:linear-gradient(135deg,rgba(217,119,6,.25),rgba(124,45,18,.38)); border:1px solid rgba(253,186,116,.38); }
        .bon-pkg-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
        .bon-pkg-card { text-align:left; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; gap:8px; padding:10px; border-radius:14px; background:linear-gradient(155deg,rgba(30,41,59,.9),rgba(15,23,42,.96)); border:1px solid rgba(148,163,184,.2); color:#f8fafc; transition:transform .14s ease,border-color .14s ease; }
        .bon-pkg-card:active { transform:scale(.97); }
        .bon-pkg-card.featured { grid-column:1 / -1; flex-direction:row; align-items:center; background:linear-gradient(135deg,rgba(120,53,15,.48),rgba(30,41,59,.94) 55%,rgba(15,23,42,.98)); border-color:rgba(251,191,36,.48); box-shadow:0 8px 22px rgba(245,158,11,.15); }
        .bon-pkg-card.tier-legend { border-color:rgba(52,211,153,.35); background:linear-gradient(155deg,rgba(6,78,59,.35),rgba(15,23,42,.96)); }
        .bon-pkg-card.tier-epic { border-color:rgba(56,189,248,.35); background:linear-gradient(155deg,rgba(30,58,138,.36),rgba(15,23,42,.96)); }
        .bon-pkg-card.tier-rare { border-color:rgba(192,132,252,.35); background:linear-gradient(155deg,rgba(88,28,135,.32),rgba(15,23,42,.96)); }
        .bon-pkg-card.tier-uncommon { border-color:rgba(251,191,36,.3); }
        .bon-pkg-card.tier-starter { border-color:rgba(251,146,60,.28); }
        .bon-pkg-card.activity-slot { border:1px solid rgba(251,113,133,.5); background:linear-gradient(145deg,rgba(136,19,55,.45),rgba(30,41,59,.95) 60%,rgba(15,23,42,.98)); box-shadow:0 6px 18px rgba(244,63,94,.16); }
        .bon-amount-lg { font-size:15px; font-weight:800; color:#fff; line-height:1.15; letter-spacing:-.2px; }
        .bon-price-tag { font-size:12px; font-weight:700; color:#fde047; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bon-title-sm { font-size:13px; font-weight:700; color:#f8fafc; line-height:1.2; }
        .bon-sub-sm { font-size:11px; color:#94a3b8; line-height:1.25; }
        .bon-badge-green { display:inline-flex; align-items:center; width:fit-content; padding:3px 9px; border-radius:999px; font-size:10.5px; font-weight:800; color:#ecfdf5; background:linear-gradient(90deg,#059669,#10b981); }
        .bon-badge-rose { display:inline-flex; align-items:center; width:fit-content; padding:3px 8px; border-radius:999px; font-size:10px; font-weight:800; color:#fff1f2; background:linear-gradient(90deg,#e11d48,#f97316); }
        .bon-two-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
        .bon-event-card, .bon-vip-card { display:flex; flex-direction:column; justify-content:space-between; gap:8px; padding:11px; border-radius:14px; background:rgba(15,23,42,.9); border:1px solid rgba(148,163,184,.2); }
        .bon-event-card.friday { background:linear-gradient(155deg,rgba(6,78,59,.45),rgba(15,23,42,.95)); border-color:rgba(52,211,153,.35); }
        .bon-event-card.league { background:linear-gradient(155deg,rgba(30,58,138,.48),rgba(15,23,42,.95)); border-color:rgba(96,165,250,.38); }
        .bon-vip-card { background:linear-gradient(155deg,rgba(88,28,135,.42),rgba(15,23,42,.95)); border-color:rgba(192,132,252,.38); }
        .bon-league-timer { font-size:11px; font-weight:800; color:#fde047; font-variant-numeric:tabular-nums; margin-top:2px; }
        .bon-league-timer.expired { color:#fca5a5; }
        .bon-league-timer.open { color:#86efac; }
        .bon-btn { border:none; border-radius:11px; padding:9px 11px; font-size:12px; font-weight:800; cursor:pointer; color:#fff; transition:transform .12s ease,opacity .15s ease; }
        .bon-btn:active:not(:disabled) { transform:scale(.97); }
        .bon-btn:disabled { opacity:.52; cursor:not-allowed; }
        .bon-btn-gold { background:linear-gradient(135deg,#d97706,#facc15); color:#1e293b; }
        .bon-btn-green { background:linear-gradient(135deg,#047857,#10b981); }
        .bon-btn-purple { background:linear-gradient(135deg,#7c3aed,#a855f7); }
        .bon-btn-blue { background:linear-gradient(135deg,#0284c7,#2563eb); }
        .bon-btn-ghost { background:rgba(30,41,59,.92); border:1px solid rgba(148,163,184,.3); color:#e2e8f0; }
        .bon-staff-card { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:7px; padding:12px 10px; border-radius:14px; background:linear-gradient(160deg,rgba(30,41,59,.88),rgba(15,23,42,.96)); border:1px solid rgba(148,163,184,.24); color:#f8fafc; cursor:pointer; }
        .bon-staff-card:active { transform:scale(.97); }
        .bon-staff-label { font-size:12.5px; font-weight:800; color:#f1f5f9; }
        .bon-staff-sub { font-size:10.5px; color:#94a3b8; }
        .bon-v21-overlay { position:fixed; inset:0; z-index:99999; background:rgba(2,6,23,.78); display:none; align-items:center; justify-content:center; padding:14px; }
        .bon-v21-overlay.open { display:flex; }
        .bon-v21-sheet { width:100%; max-width:410px; max-height:88vh; overflow-y:auto; background:linear-gradient(160deg,#111827,#0f172a); border:1px solid rgba(148,163,184,.28); border-radius:18px; padding:15px; color:#f8fafc; box-shadow:0 24px 60px rgba(0,0,0,.6); }
        .bon-sheet-head { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px; }
        .bon-sheet-title { font-size:16px; font-weight:800; color:#fff; display:flex; align-items:center; gap:8px; }
        .bon-sheet-close { width:32px; height:32px; border-radius:10px; border:1px solid rgba(148,163,184,.25); background:rgba(30,41,59,.85); color:#e2e8f0; font-size:18px; line-height:1; cursor:pointer; }
        .bon-order-hero { display:flex; align-items:center; gap:12px; padding:12px; border-radius:14px; background:rgba(30,41,59,.68); border:1px solid rgba(251,191,36,.32); margin-bottom:10px; }
        .bon-order-meta { display:flex; flex-direction:column; gap:6px; padding:10px 12px; border-radius:12px; background:rgba(15,23,42,.85); border:1px solid rgba(148,163,184,.18); font-size:12px; margin-bottom:12px; }
        .bon-order-row { display:flex; justify-content:space-between; gap:10px; }
        .bon-order-row span:first-child { color:#94a3b8; }
        .bon-order-row span:last-child { color:#f8fafc; font-weight:700; text-align:right; }
        .bon-act-prizes { display:grid; grid-template-columns:repeat(5,1fr); gap:5px; margin-bottom:10px; }
        .bon-act-prize-chip { text-align:center; padding:6px 3px; border-radius:10px; background:rgba(30,41,59,.8); border:1px solid rgba(251,191,36,.25); font-size:10px; font-weight:800; }
        .bon-act-prize-chip .rk { font-size:9.5px; color:#cbd5e1; display:block; margin-bottom:2px; }
        .bon-act-prize-chip .pz { color:#fde047; }
        .bon-act-prize-chip.p1 { border-color:rgba(250,204,21,.6); background:rgba(120,53,15,.45); }
        .bon-act-prize-chip.p2 { border-color:rgba(226,232,240,.5); background:rgba(51,65,85,.6); }
        .bon-act-prize-chip.p3 { border-color:rgba(251,146,60,.5); background:rgba(124,45,18,.4); }
        .bon-act-prize-chip.p5 .pz { color:#fda4af; }
        .bon-act-list { display:flex; flex-direction:column; gap:6px; margin-bottom:10px; }
        .bon-act-row { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; border-radius:11px; background:rgba(30,41,59,.55); border:1px solid rgba(148,163,184,.14); }
        .bon-act-row.top5 { border-color:rgba(251,191,36,.32); background:linear-gradient(90deg,rgba(120,53,15,.22),rgba(30,41,59,.68)); }
        .bon-act-row.me { border-color:#38bdf8; }
        .bon-act-left { display:flex; align-items:center; gap:8px; min-width:0; }
        .bon-act-rank { width:24px; height:24px; border-radius:8px; background:rgba(15,23,42,.9); display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:800; color:#fde047; flex-shrink:0; }
        .bon-act-dot { width:7px; height:7px; border-radius:50%; background:#22c55e; flex-shrink:0; }
        .bon-act-dot.off { background:#64748b; }
        .bon-act-name { font-size:12px; font-weight:700; color:#f1f5f9; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bon-act-right { text-align:right; flex-shrink:0; }
        .bon-act-time { font-size:11px; color:#cbd5e1; font-variant-numeric:tabular-nums; font-weight:600; }
        .bon-act-win { font-size:10.5px; font-weight:800; color:#34d399; }
        .bon-act-win.heart { color:#fda4af; }
        .bon-price-edit-row { display:flex; align-items:center; gap:8px; margin-bottom:8px; }
        .bon-price-edit-row label { flex:1; font-size:12px; font-weight:700; color:#e2e8f0; }
        .bon-price-edit-row input { width:155px; padding:7px 9px; border-radius:9px; border:1px solid rgba(148,163,184,.35); background:#0f172a; color:#fde047; font-size:12px; font-weight:700; outline:none; }
        .bon-toast-pill { position:fixed; left:50%; bottom:26px; transform:translateX(-50%) translateY(16px); z-index:100001; background:rgba(15,23,42,.96); border:1px solid rgba(251,191,36,.45); color:#fef08a; padding:9px 16px; border-radius:999px; font-size:12px; font-weight:700; opacity:0; pointer-events:none; transition:opacity .2s,transform .2s; max-width:90vw; text-align:center; }
        .bon-toast-pill.show { opacity:1; transform:translateX(-50%) translateY(0); }
        .truncate { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    `;
    document.head.appendChild(style);
}

// ============================================================================
// === ASOSIY UI CHIZISH ===
// ============================================================================
function renderBonSectionInto(bodyEl, pkgs) {
    if (!bodyEl) return;
    _ensureBonStyles();
    _detectTelegram();
    _bonLastBodyEl = bodyEl;
    _bonLastPkgsArg = pkgs;

    const list = getEffectivePackages(pkgs);
    const vipList = getEffectiveVipPackages();
    const isAdmin = _isCurrentUserAdmin();
    const hasOnlineDb = Boolean(_getSupabaseClient() || SECURITY_CONFIG.SERVER_API_URL);
    const secStatus = _isInsideTelegram
        ? (hasOnlineDb ? "Telegram + Onlayn faol" : "Telegram himoya faol")
        : (hasOnlineDb ? "Onlayn rejim (sinov)" : "Test rejimi (himoya faol)");
    const secDotClass = _isInsideTelegram ? "bon-sec-dot" : "bon-sec-dot warn";
    const vipText = _bonState.vipLabel || (_getGameUser().vip ? "VIP: faol" : "VIP: yo'q");
    const fridayRange = String(SECURITY_CONFIG.FRIDAY_START_HOUR).padStart(2, "0") + ":00–" + String(SECURITY_CONFIG.FRIDAY_END_HOUR).padStart(2, "0") + ":00";

    const pkgHtml = list.map(function (p) {
        const iconTint = p.tier === "legend" ? "green" : p.tier === "epic" ? "blue" : p.tier === "rare" ? "purple" : p.tier === "starter" ? "amber" : "gold";
        return `
        <button type="button" class="bon-pkg-card tier-${_bonEsc(p.tier)}${p.featured ? " featured" : ""}" data-action="bon-pick-pkg" data-pkg-id="${_bonEsc(p.id)}" data-hearts="${p.hearts}" data-bonus="${_bonEsc(p.bonus)}" data-bonus-num="${p.bonusNum}" data-price="${_bonEsc(p.price)}" data-tier="${_bonEsc(p.tier)}">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                <div class="bon-icon-box${p.featured ? " lg" : ""} bon-icon-${iconTint}">${getBonSvg(p.tier)}</div>
                <div style="min-width:0;">
                    <div class="bon-amount-lg">${_bonEsc(formatBonNum(p.hearts))} bon</div>
                    <div class="bon-price-tag">${_bonEsc(p.price)}</div>
                </div>
            </div>
            ${p.bonus ? `<div class="bon-badge-green">${_bonEsc(p.bonus)}</div>` : ""}
        </button>`;
    }).join("");

    const activityCardHtml = `
        <button type="button" class="bon-pkg-card activity-slot" data-action="bon-open-activity">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                <div class="bon-icon-box bon-icon-rose">${getBonSvg("activity")}</div>
                <div style="min-width:0;">
                    <div class="bon-title-sm" style="color:#fff1f2;">Kunlik faollik</div>
                    <div class="bon-sub-sm" id="bon-activity-card-sub" style="color:#fda4af;">TOP-5 avto yutuq</div>
                </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;width:100%;">
                <div class="bon-badge-rose">1-o'rin 6 000</div>
                <div class="bon-sub-sm" id="bon-activity-card-timer" style="color:#fde047;font-weight:700;font-variant-numeric:tabular-nums;">--:--:--</div>
            </div>
        </button>`;

    const vipHtml = vipList.map(function (v) {
        return `
        <div class="bon-vip-card">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <div class="bon-icon-box bon-icon-purple">${getBonSvg(v.icon)}</div>
                <div style="min-width:0;">
                    <div class="bon-title-sm truncate">${_bonEsc(v.label)}</div>
                    <div class="bon-price-tag" style="color:#e9d5ff;">${_bonEsc(v.price)}</div>
                </div>
            </div>
            <button type="button" class="bon-btn bon-btn-purple" data-action="bon-pick-vip" data-vip-id="${_bonEsc(v.id)}" data-vip="${_bonEsc(v.fullTitle)}" data-price="${_bonEsc(v.price)}" data-icon="${_bonEsc(v.icon)}" style="width:100%;">Olish</button>
        </div>`;
    }).join("");

    bodyEl.innerHTML = `
        <div class="bon-wrap" id="bon-section-root">
            <div class="bon-status-bar">
                <div class="bon-sec-pill">
                    <span class="${secDotClass}" id="bon-sec-dot"></span>
                    <span class="truncate" id="bon-sec-text">${_bonEsc(secStatus)}</span>
                </div>
                <div class="bon-status-right">
                    ${isAdmin ? `<button type="button" class="bon-admin-edit-btn" data-action="bon-open-price-editor">Narxlar</button>` : ""}
                    <span class="bon-vip-pill" id="bon-vip-badge">${_bonEsc(vipText)}</span>
                </div>
            </div>

            <div id="bon-clock-warn" class="bon-clock-warn" style="display:${_clockTampered && !SECURITY_CONFIG.SERVER_API_URL ? "block" : "none"};">
                Qurilma vaqtida keskin o'zgarish aniqlandi. Vaqtga bog'liq bonuslar tekshirilmaguncha cheklandi.
            </div>

            <div class="bon-timer-card">
                <div class="bon-timer-top">
                    <div class="bon-timer-info">
                        <div class="bon-icon-box bon-icon-gold">${getBonSvg("timer")}</div>
                        <div style="min-width:0;">
                            <div class="bon-title-sm">Faol o'yin bon</div>
                            <div class="bon-sub-sm">O'yinda bo'lganda sanaladi (+${_bonEsc(formatBonNum(SECURITY_CONFIG.ACTIVE_TIMER_REWARD))} bon)</div>
                        </div>
                    </div>
                    <div class="bon-clock-val" id="bon-active-timer-text">02:00:00</div>
                </div>
                <div class="bon-progress-track">
                    <div class="bon-progress-fill" id="bon-active-timer-bar"></div>
                </div>
                <div style="display:flex;gap:7px;">
                    <button type="button" class="bon-btn bon-btn-gold" id="bon-claim-timer-btn" data-action="bon-claim-timer" style="flex:1;" disabled>Jarayonda</button>
                    <button type="button" class="bon-btn bon-btn-ghost" data-action="bon-reset-timer">Qayta boshlash</button>
                </div>
            </div>

            <div class="bon-pkg-grid">${pkgHtml}${activityCardHtml}</div>

            <div class="bon-two-grid">
                <div class="bon-event-card friday">
                    <div>
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                            <div class="bon-icon-box bon-icon-green">${getBonSvg("moon")}</div>
                            <div>
                                <div class="bon-title-sm">Juma bon</div>
                                <div class="bon-sub-sm">${_bonEsc(fridayRange)}</div>
                            </div>
                        </div>
                        <div class="bon-amount-lg" style="margin-bottom:3px;">${_bonEsc(formatBonNum(SECURITY_CONFIG.FRIDAY_REWARD))} bon</div>
                        <div id="bon-friday-greet" style="font-size:10.5px;color:#86efac;font-weight:700;min-height:14px;"></div>
                    </div>
                    <button type="button" class="bon-btn bon-btn-green" id="bon-claim-friday-btn" data-action="bon-claim-friday" style="width:100%;" disabled>Juma kuni</button>
                </div>

                <div class="bon-event-card league">
                    <div>
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                            <div class="bon-icon-box bon-icon-blue">${getBonSvg("trophy")}</div>
                            <div>
                                <div class="bon-title-sm">Kunlik liga</div>
                                <div class="bon-sub-sm">1-o'rin sovrini</div>
                            </div>
                        </div>
                        <div class="bon-amount-lg" style="margin-bottom:2px;">${_bonEsc(formatBonNum(SECURITY_CONFIG.DAILY_LEAGUE_REWARD))} bon</div>
                        <div id="bon-league-status" class="bon-sub-sm" style="min-height:14px;">23:59 da ochiladi</div>
                        <div id="bon-league-timer" class="bon-league-timer">--:--:--</div>
                    </div>
                    <button type="button" class="bon-btn bon-btn-gold" id="bon-claim-league-btn" data-action="bon-claim-league" style="width:100%;" disabled>Kutilmoqda</button>
                </div>
            </div>

            <div class="bon-two-grid">${vipHtml}</div>

            <div class="bon-two-grid">
                <button type="button" class="bon-staff-card" data-action="bon-contact-admin">
                    <div class="bon-icon-box bon-icon-gold">${getBonSvg("shield")}</div>
                    <div class="bon-staff-label">Admin (${_bonEsc(SECURITY_CONFIG.ADMIN_ID)})</div>
                    <div class="bon-staff-sub">Telegram lichka</div>
                </button>
                <button type="button" class="bon-staff-card" data-action="bon-contact-mod">
                    <div class="bon-icon-box bon-icon-blue">${getBonSvg("users")}</div>
                    <div class="bon-staff-label">${_bonEsc(SECURITY_CONFIG.MODERATOR_ID)}</div>
                    <div class="bon-staff-sub">Yordam xizmati</div>
                </button>
            </div>
        </div>
    `;

    _ensureBonListeners();
    _startBonLoop();
    updateBonModalUI();
}

function updateBonModalUI() {
    const root = document.getElementById("bon-section-root");
    if (!root) {
        updateActivityModalIfOpen(false);
        return;
    }
    const timerEl = document.getElementById("bon-active-timer-text");
    const barEl = document.getElementById("bon-active-timer-bar");
    const claimTimerBtn = document.getElementById("bon-claim-timer-btn");
    const fridayGreet = document.getElementById("bon-friday-greet");
    const fridayBtn = document.getElementById("bon-claim-friday-btn");
    const leagueBtn = document.getElementById("bon-claim-league-btn");
    const leagueStatus = document.getElementById("bon-league-status");
    const leagueTimer = document.getElementById("bon-league-timer");
    const actTimer = document.getElementById("bon-activity-card-timer");
    const warnEl = document.getElementById("bon-clock-warn");
    const vipBadge = document.getElementById("bon-vip-badge");

    if (warnEl) warnEl.style.display = (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) ? "block" : "none";
    if (vipBadge) vipBadge.textContent = _bonState.vipLabel || (_getGameUser().vip ? "VIP: faol" : "VIP: yo'q");

    const totalSec = Math.max(1, SECURITY_CONFIG.ACTIVE_TIMER_SECONDS);
    const rem = Math.max(0, totalSec - _bonState.activeSeconds);
    const pct = Math.max(0, Math.min(100, (_bonState.activeSeconds / totalSec) * 100));
    if (timerEl) timerEl.textContent = formatBonClock(rem);
    if (barEl) barEl.style.width = pct.toFixed(1) + "%";
    if (claimTimerBtn) {
        const ready = rem <= 0 && !_bonClaimBusy.timer && (!_clockTampered || Boolean(SECURITY_CONFIG.SERVER_API_URL));
        claimTimerBtn.disabled = !ready;
        claimTimerBtn.textContent = _bonClaimBusy.timer
            ? "Kutilmoqda..."
            : rem <= 0
                ? ("Olish (+" + formatBonNum(SECURITY_CONFIG.ACTIVE_TIMER_REWARD) + ")")
                : (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL ? "Tekshirilmoqda" : "Jarayonda");
    }

    if (actTimer) actTimer.textContent = formatBonClock(getSecondsUntilNextMidnightTk());

    const tk = getTashkentParts();
    const isFriday = tk.weekday === "Fri";
    const inFridayWindow = isFriday && tk.hour >= SECURITY_CONFIG.FRIDAY_START_HOUR && tk.hour < SECURITY_CONFIG.FRIDAY_END_HOUR;
    const fridayClaimed = _bonState.fridayClaimDate === tk.dateKey;
    const fridayRange = String(SECURITY_CONFIG.FRIDAY_START_HOUR).padStart(2, "0") + ":00–" + String(SECURITY_CONFIG.FRIDAY_END_HOUR).padStart(2, "0") + ":00";

    if (fridayGreet) fridayGreet.textContent = isFriday ? "Juma muborak!" : "Har juma kuni";
    if (fridayBtn) {
        if (fridayClaimed) {
            fridayBtn.disabled = true;
            fridayBtn.textContent = "Olingan";
        } else if (_bonClaimBusy.friday) {
            fridayBtn.disabled = true;
            fridayBtn.textContent = "Kutilmoqda...";
        } else if (inFridayWindow && (!_clockTampered || Boolean(SECURITY_CONFIG.SERVER_API_URL))) {
            fridayBtn.disabled = false;
            fridayBtn.textContent = "Olish";
        } else {
            fridayBtn.disabled = true;
            fridayBtn.textContent = isFriday ? fridayRange : "Juma kuni";
        }
    }

    const cycle = getLeagueCycleInfo(tk.nowMs);
    const user = _getGameUser();
    const userIdStr = String(user.id || user.pid || "self");
    const isExtWinner = _bonExternalLeagueWinner && _bonExternalLeagueWinner.cycle_key === cycle.cycleKey;
    const isRank1 = isExtWinner
        ? (String(_bonExternalLeagueWinner.winner_id) === userIdStr)
        : (Number(user.rank) === 1 || !SECURITY_CONFIG.LEAGUE_REQUIRE_RANK_1);

    const alreadyClaimed = isExtWinner
        ? Boolean(_bonExternalLeagueWinner.claimed)
        : (_bonState.leagueClaimDate === cycle.cycleKey);

    const missedYesterday = !cycle.inWindow
        && _bonState.leagueClaimDate !== cycle.lastExpiredKey
        && (isExtWinner ? Boolean(_bonExternalLeagueWinner.expired) : (_bonState.leagueExpiredDate === cycle.lastExpiredKey));

    if (leagueBtn && leagueStatus && leagueTimer) {
        leagueTimer.className = "bon-league-timer";

        if (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) {
            leagueBtn.disabled = true;
            leagueBtn.textContent = "Tekshirilmoqda";
            leagueStatus.textContent = "Vaqt xatoligi";
            leagueTimer.textContent = "--:--:--";
        } else if (cycle.inWindow && isRank1 && alreadyClaimed) {
            leagueBtn.disabled = true;
            leagueBtn.textContent = "Olingan";
            leagueStatus.textContent = "Keyingi ochilish 23:59";
            leagueTimer.textContent = formatBonClock(cycle.nextUnlockSec);
        } else if (cycle.inWindow && isRank1 && !alreadyClaimed) {
            leagueBtn.disabled = Boolean(_bonClaimBusy.league);
            leagueBtn.textContent = _bonClaimBusy.league ? "Kutilmoqda..." : "Olish";
            leagueStatus.textContent = "1-o'rin! Olmasangiz kuyadi:";
            leagueTimer.className = "bon-league-timer open";
            leagueTimer.textContent = formatBonClock(cycle.remainingClaimSec);
        } else if (!cycle.inWindow && missedYesterday && isRank1) {
            leagueBtn.disabled = true;
            leagueBtn.textContent = "Kuygan";
            leagueStatus.textContent = "10 soatlik muddat tugagan";
            leagueTimer.className = "bon-league-timer expired";
            leagueTimer.textContent = "Keyingi: " + formatBonClock(cycle.nextUnlockSec);
        } else {
            leagueBtn.disabled = true;
            leagueBtn.textContent = cycle.inWindow ? "1-o'rin uchun" : "23:59 da ochiladi";
            leagueStatus.textContent = isRank1
                ? "Siz #1! Ochilishiga:"
                : ("Hozirgi o'rin: #" + (Number(user.rank) || "-") + " • Ochilishiga:");
            leagueTimer.textContent = formatBonClock(cycle.nextUnlockSec);
        }
    }

    updateActivityModalIfOpen(false);
}

// ============================================================================
// === PAKET / VIP BUYURTMA OYNASI ===
// ============================================================================
function openPackageOrderModal(opts) {
    _ensureBonStyles();
    let overlay = document.getElementById("bon-order-modal");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "bon-order-modal";
        overlay.className = "bon-v21-overlay";
        document.body.appendChild(overlay);
    }

    const user = _getGameUser();
    const playerName = String(user.name || "O'yinchi");
    const playerId = String(user.id || user.pid || "Yangi");
    const tgId = (_tgApp && _tgApp.initDataUnsafe && _tgApp.initDataUnsafe.user && _tgApp.initDataUnsafe.user.id) || "";
    const isVip = opts.kind === "vip";
    const title = isVip ? opts.title : (formatBonNum(opts.hearts) + " bon");
    const bonusTxt = isVip ? "VIP imtiyoz faollashtirish" : (opts.bonus || "Bonus yo'q");
    const totalTxt = isVip ? opts.title : (formatBonNum((Number(opts.hearts) || 0) + (Number(opts.bonusNum) || 0)) + " bon");
    const priceTxt = opts.price || "Admin bilan kelishiladi";
    const iconKey = opts.icon || opts.tier || "mythic";

    const fullMsg = [
        BON_ADMIN_PASS_MSG,
        "Buyurtma: " + title + (isVip ? "" : (opts.bonus ? " (" + opts.bonus + ")" : "")),
        "Narxi: " + priceTxt,
        "O'yinchi: " + playerName,
        "O'yin ID: " + playerId + (tgId ? (" | TG ID: " + tgId) : "")
    ].join("\n");
    const fallbackUrl = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG && GAME_CONFIG.adminTelegramUrl) ? GAME_CONFIG.adminTelegramUrl : "";
    const adminUrl = resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, fallbackUrl, SECURITY_CONFIG.ADMIN_TG_ID, fullMsg);

    overlay.innerHTML = `
        <div class="bon-v21-sheet" role="dialog" aria-modal="true">
            <div class="bon-sheet-head">
                <div class="bon-sheet-title">Buyurtmani rasmiylashtirish</div>
                <button type="button" class="bon-sheet-close" data-action="bon-close-order">×</button>
            </div>
            <div class="bon-order-hero">
                <div class="bon-icon-box lg ${isVip ? "bon-icon-purple" : "bon-icon-gold"}">${getBonSvg(iconKey)}</div>
                <div>
                    <div class="bon-amount-lg">${_bonEsc(title)}</div>
                    <div class="bon-price-tag">${_bonEsc(priceTxt)}</div>
                </div>
            </div>
            <div class="bon-order-meta">
                <div class="bon-order-row"><span>Bonus / turi</span><span style="color:#34d399;">${_bonEsc(bonusTxt)}</span></div>
                <div class="bon-order-row"><span>Jami olasiz</span><span>${_bonEsc(totalTxt)}</span></div>
                <div class="bon-order-row"><span>Sizning ID</span><span>ID ${_bonEsc(playerId)}${tgId ? " (TG: " + _bonEsc(tgId) + ")" : ""}</span></div>
                <div class="bon-order-row"><span>Ismingiz</span><span>${_bonEsc(playerName)}</span></div>
                <div class="bon-order-row"><span>Qabul qiluvchi</span><span>Admin (${_bonEsc(SECURITY_CONFIG.ADMIN_ID)})</span></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
                <a class="bon-btn bon-btn-blue" id="bon-order-tg-link" href="${_bonEsc(adminUrl || "#")}" ${adminUrl ? 'target="_blank" rel="noopener noreferrer"' : ""} style="text-align:center;text-decoration:none;display:block;">Adminga murojaat qilish (Telegram)</a>
                <button type="button" class="bon-btn bon-btn-ghost" id="bon-order-copy-btn">Buyurtma matnini nusxalash</button>
            </div>
            ${!adminUrl ? `<div class="bon-clock-warn" style="margin-top:9px;">Admin Telegram username hali kiritilmagan. <b>SECURITY_CONFIG.ADMIN_TG_USERNAME</b> yoki <b>ADMIN_TG_ID</b> ni to'ldiring.</div>` : ""}
        </div>
    `;

    overlay.classList.add("open");
    const linkEl = overlay.querySelector("#bon-order-tg-link");
    if (linkEl) {
        linkEl.addEventListener("click", function (ev) {
            ev.preventDefault();
            openTelegramDirect(adminUrl);
        });
    }
    const copyBtn = overlay.querySelector("#bon-order-copy-btn");
    if (copyBtn) {
        copyBtn.addEventListener("click", function () {
            _copyTextSafe(fullMsg, "Buyurtma matni nusxalandi — Adminga yuboring!");
        });
    }
}

// ============================================================================
// === KUNLIK FAOLLIK TOP-15 OYNASI ===
// ============================================================================
function openActivityModal() {
    _ensureBonStyles();
    let overlay = document.getElementById("bon-activity-modal");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "bon-activity-modal";
        overlay.className = "bon-v21-overlay";
        document.body.appendChild(overlay);
    }
    overlay.classList.add("open");
    _syncActivityFromSupabase(getTashkentParts().dateKey, false);
    updateActivityModalIfOpen(true);
}

function updateActivityModalIfOpen(force) {
    const overlay = document.getElementById("bon-activity-modal");
    if (!overlay || !overlay.classList.contains("open")) return;
    const tk = getTashkentParts();
    const secLeft = getSecondsUntilNextMidnightTk(tk.nowMs);
    const liveClock = overlay.querySelector("#bon-act-live-clock");
    if (!force && liveClock) {
        liveClock.textContent = formatBonClock(secLeft);
        return;
    }

    const playersList = _collectActivityPlayers(tk.dateKey);
    const myId = String(_getGameUser().id || _getGameUser().pid || "self");
    const store = _loadActivityStore();
    const lastHist = store.history && store.history[0];
    const r = SECURITY_CONFIG.ACTIVITY_REWARDS;

    const prizeChips = r.map(function (amt, i) {
        return `
        <div class="bon-act-prize-chip p${i + 1}">
            <span class="rk">${i + 1}-o'rin</span>
            <span class="pz">${formatBonNum(amt)}${i === 4 ? " ♥️" : ""}</span>
        </div>`;
    }).join("");

    const rowsHtml = playersList.length > 0 ? playersList.map(function (p) {
        return `
        <div class="bon-act-row${p.rank <= 5 ? " top5" : ""}${p.id === myId ? " me" : ""}">
            <div class="bon-act-left">
                <div class="bon-act-rank">${p.rank}</div>
                <span class="bon-act-dot${p.online ? "" : " off"}"></span>
                <div class="bon-act-name">${_bonEsc(p.name)}${p.id === myId ? " (Siz)" : ""}</div>
            </div>
            <div class="bon-act-right">
                <div class="bon-act-time">${_bonEsc(formatDurationShort(p.seconds))}</div>
                ${p.prize > 0 ? `<div class="bon-act-win${p.rank === 5 ? " heart" : ""}">+${formatBonNum(p.prize)}${p.rank === 5 ? " ♥️" : " bon"}</div>` : ""}
            </div>
        </div>`;
    }).join("") : `<div class="bon-sub-sm" style="text-align:center;padding:18px;">Hozircha bugungi faollik yozilmoqda...</div>`;

    const lastWinnersHtml = (lastHist && lastHist.winners && lastHist.winners.length) ? `
        <div style="margin-top:10px;padding-top:9px;border-top:1px solid rgba(148,163,184,.2);">
            <div class="bon-title-sm" style="margin-bottom:6px;color:#86efac;">Oxirgi g'oliblar (${_bonEsc(lastHist.dateKey)}) — balansga tushgan</div>
            ${lastHist.winners.map(function (w) {
                return `<div class="bon-order-row" style="font-size:11.5px;margin-bottom:3px;"><span>${w.rank}-o'rin: ${_bonEsc(w.name)}</span><span style="color:#fde047;">+${formatBonNum(w.prize)}${w.rank === 5 ? " ♥️" : " bon"}</span></div>`;
            }).join("")}
        </div>
    ` : "";

    overlay.innerHTML = `
        <div class="bon-v21-sheet" role="dialog" aria-modal="true">
            <div class="bon-sheet-head">
                <div class="bon-sheet-title"><span style="width:28px;height:28px;display:inline-flex;">${getBonSvg("activity")}</span> Kunlik faollik</div>
                <button type="button" class="bon-sheet-close" data-action="bon-close-activity">×</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:11px;background:rgba(136,19,55,.35);border:1px solid rgba(251,113,133,.35);margin-bottom:10px;font-size:12px;">
                <span style="color:#fecdd3;font-weight:700;">Avto yakunlanish (24 soat):</span>
                <span id="bon-act-live-clock" style="color:#fde047;font-weight:800;font-variant-numeric:tabular-nums;">${formatBonClock(secLeft)}</span>
            </div>
            <div class="bon-act-prizes">${prizeChips}</div>
            <div class="bon-sub-sm" style="margin-bottom:8px;">24 soat tugagach TOP-5 g'oliblar avtomatik aniqlanib, yutuqlar balansiga tushadi. Ro'yxatda ko'pi bilan ${SECURITY_CONFIG.ACTIVITY_LIST_LIMIT} o'yinchi ko'rsatiladi.</div>
            <div class="bon-act-list">${rowsHtml}</div>
            ${lastWinnersHtml}
            ${!_getSupabaseClient() ? `<div class="bon-sub-sm" style="margin-top:8px;color:#fbbf24;">Barcha onlayn o'yinchilar bitta reytingda ko'rinishi uchun <b>bon-supabase-v21.txt</b> ni Supabase'da ishga tushiring.</div>` : ""}
        </div>
    `;
}

// ============================================================================
// === ADMIN (ID 1) NARXLARNI O'ZGARTIRISH OYNASI ===
// ============================================================================
function openBonPriceEditor() {
    if (!_isCurrentUserAdmin()) {
        _bonToast("Faqat Admin (" + SECURITY_CONFIG.ADMIN_ID + ") narxlarni o'zgartira oladi!");
        return;
    }
    _ensureBonStyles();
    let overlay = document.getElementById("bon-price-editor-modal");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "bon-price-editor-modal";
        overlay.className = "bon-v21-overlay";
        document.body.appendChild(overlay);
    }

    const pkgs = getEffectivePackages(_bonLastPkgsArg);
    const vips = getEffectiveVipPackages();
    const rows = pkgs.map(function (p) {
        return `<div class="bon-price-edit-row"><label>${formatBonNum(p.hearts)} bon</label><input type="text" data-price-id="${_bonEsc(p.id)}" value="${_bonEsc(p.price)}" placeholder="150 ming so'm"></div>`;
    }).join("") + vips.map(function (v) {
        return `<div class="bon-price-edit-row"><label>${_bonEsc(v.label)}</label><input type="text" data-price-id="${_bonEsc(v.id)}" value="${_bonEsc(v.price)}" placeholder="80 ming so'm"></div>`;
    }).join("");

    overlay.innerHTML = `
        <div class="bon-v21-sheet" role="dialog" aria-modal="true">
            <div class="bon-sheet-head">
                <div class="bon-sheet-title">Paket narxlarini tahrirlash</div>
                <button type="button" class="bon-sheet-close" data-action="bon-close-price-editor">×</button>
            </div>
            <div class="bon-sub-sm" style="margin-bottom:10px;">Masalan: <b>150 ming so'm</b>. Saqlangach barcha paket kartochkalari darhol yangilanadi.</div>
            <div id="bon-price-inputs">${rows}</div>
            <div style="display:flex;gap:8px;margin-top:12px;">
                <button type="button" class="bon-btn bon-btn-gold" id="bon-save-prices-btn" style="flex:1;">Saqlash</button>
                <button type="button" class="bon-btn bon-btn-ghost" data-action="bon-close-price-editor">Bekor</button>
            </div>
        </div>
    `;
    overlay.classList.add("open");

    const saveBtn = overlay.querySelector("#bon-save-prices-btn");
    if (saveBtn) {
        saveBtn.addEventListener("click", async function () {
            const next = Object.assign({}, _bonPriceOverrides);
            const upserts = [];
            overlay.querySelectorAll("input[data-price-id]").forEach(function (inp) {
                const id = inp.getAttribute("data-price-id");
                const val = String(inp.value || "").trim();
                if (id && val) {
                    next[id] = val;
                    upserts.push({ pkg_id: id, price_text: val });
                }
            });
            _savePriceOverrides(next);
            const sb = _getSupabaseClient();
            if (sb && upserts.length) {
                try {
                    await sb.rpc("bon_v21_admin_save_prices", {
                        p_admin_id: String(_getGameUser().id || _getGameUser().pid || 1),
                        p_items: upserts
                    });
                } catch (_) {}
            }
            overlay.classList.remove("open");
            if (_bonLastBodyEl && _bonLastBodyEl.isConnected) renderBonSectionInto(_bonLastBodyEl, _bonLastPkgsArg);
            _bonToast("Narxlar muvaffaqiyatli saqlandi!");
        });
    }
}

// ============================================================================
// === XAVFSIZ TASDIQLASH OYNASI ===
// ============================================================================
let _safeConfirmCb = null;
function openSafeConfirm(title, body, onConfirm) {
    let modal = document.getElementById("sec-confirm-modal");
    let tEl = document.getElementById("sec-confirm-title");
    let bEl = document.getElementById("sec-confirm-body");
    if (!modal || !tEl || !bEl) {
        _ensureBonStyles();
        modal = document.createElement("div");
        modal.id = "sec-confirm-modal";
        modal.className = "bon-v21-overlay";
        modal.innerHTML = `
            <div class="bon-v21-sheet" style="max-width:340px;">
                <div class="bon-sheet-head">
                    <div class="bon-sheet-title" id="sec-confirm-title"></div>
                    <button type="button" class="bon-sheet-close" id="sec-confirm-x">×</button>
                </div>
                <div class="bon-sub-sm" id="sec-confirm-body" style="color:#e2e8f0;margin-bottom:14px;font-size:12.5px;"></div>
                <div style="display:flex;gap:8px;">
                    <button type="button" class="bon-btn bon-btn-gold" id="sec-confirm-yes" style="flex:1;">Tasdiqlash</button>
                    <button type="button" class="bon-btn bon-btn-ghost" id="sec-confirm-no">Yo'q</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        tEl = modal.querySelector("#sec-confirm-title");
        bEl = modal.querySelector("#sec-confirm-body");
        modal.querySelector("#sec-confirm-x").addEventListener("click", closeSafeConfirm);
        modal.querySelector("#sec-confirm-no").addEventListener("click", closeSafeConfirm);
        modal.querySelector("#sec-confirm-yes").addEventListener("click", function () {
            const cb = _safeConfirmCb;
            closeSafeConfirm();
            if (typeof cb === "function") cb();
        });
    }
    tEl.textContent = title || "Tasdiqlash";
    bEl.textContent = body || "";
    _safeConfirmCb = typeof onConfirm === "function" ? onConfirm : null;
    modal.classList.add("open");
}

function closeSafeConfirm() {
    const modal = document.getElementById("sec-confirm-modal");
    if (modal) modal.classList.remove("open");
    _safeConfirmCb = null;
}

// ============================================================================
// === UMUMIY CLAIM AMALLARI (BonManager bilan bitta mantiq) ===
// ============================================================================
async function claimActiveTimerBon() {
    if (_bonClaimBusy.timer) return;
    if (_bonState.activeSeconds < SECURITY_CONFIG.ACTIVE_TIMER_SECONDS) {
        _bonToast("Taymer hali tugamadi!");
        return;
    }
    if (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) {
        _bonToast("Vaqt xatoligi aniqlandi");
        return;
    }
    _bonClaimBusy.timer = true;
    updateBonModalUI();
    try {
        if (SECURITY_CONFIG.SERVER_API_URL) {
            const res = await _postServerBon("/bon/claim-timer", { playerId: _getGameUser().id });
            if (res && res.ok) {
                _bonState.activeSeconds = 0;
                saveBonState();
                _addUserBalance(res.reward || SECURITY_CONFIG.ACTIVE_TIMER_REWARD, "active_timer");
                _bonToast("+" + formatBonNum(res.reward || SECURITY_CONFIG.ACTIVE_TIMER_REWARD) + " bon qo'shildi!");
            } else {
                _bonToast((res && res.error) || "Server tasdiqlamadi");
            }
        } else {
            _bonState.activeSeconds = 0;
            saveBonState();
            _addUserBalance(SECURITY_CONFIG.ACTIVE_TIMER_REWARD, "active_timer");
            _bonToast("+" + formatBonNum(SECURITY_CONFIG.ACTIVE_TIMER_REWARD) + " bon balansingizga qo'shildi!");
        }
    } finally {
        _bonClaimBusy.timer = false;
        updateBonModalUI();
    }
}

async function claimFridayBon() {
    if (_bonClaimBusy.friday) return;
    const tk = getTashkentParts();
    if (_bonState.fridayClaimDate === tk.dateKey) { _bonToast("Bugungi Juma boni olingan"); return; }
    if (tk.weekday !== "Fri" || tk.hour < SECURITY_CONFIG.FRIDAY_START_HOUR || tk.hour >= SECURITY_CONFIG.FRIDAY_END_HOUR) {
        _bonToast("Juma boni faqat juma kuni 08:00–22:00 da ochiladi!");
        return;
    }
    if (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) {
        _bonToast("Vaqt xatoligi aniqlandi");
        return;
    }
    _bonClaimBusy.friday = true;
    updateBonModalUI();
    try {
        _bonState.fridayClaimDate = tk.dateKey;
        saveBonState();
        _addUserBalance(SECURITY_CONFIG.FRIDAY_REWARD, "friday_bon");
        _bonToast("Juma muborak! +" + formatBonNum(SECURITY_CONFIG.FRIDAY_REWARD) + " bon qo'shildi!");
    } finally {
        _bonClaimBusy.friday = false;
        updateBonModalUI();
    }
}

async function claimLeagueBon() {
    if (_bonClaimBusy.league) return;
    const cycle = getLeagueCycleInfo();
    if (!cycle.inWindow) {
        _bonToast("Kunlik liga 23:59 da ochiladi! Qoldi: " + formatBonClock(cycle.nextUnlockSec));
        return;
    }
    const user = _getGameUser();
    if (SECURITY_CONFIG.LEAGUE_REQUIRE_RANK_1 && Number(user.rank) !== 1 && !_getSupabaseClient()) {
        _bonToast("Faqat 1-o'rindagi o'yinchi ola oladi!");
        return;
    }
    if (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) {
        _bonToast("Vaqt xatoligi aniqlandi");
        return;
    }
    _bonClaimBusy.league = true;
    updateBonModalUI();
    try {
        const sb = _getSupabaseClient();
        if (sb) {
            const res = await sb.rpc("bon_v21_claim_league_prize", {
                p_player_id: String(user.id || user.pid || 1),
                p_cycle_key: cycle.cycleKey
            });
            if (!res.error && res.data && res.data.ok) {
                _bonState.leagueClaimDate = cycle.cycleKey;
                saveBonState();
                _addUserBalance(res.data.reward || SECURITY_CONFIG.DAILY_LEAGUE_REWARD, "daily_league");
                _bonToast("Tabriklaymiz! +" + formatBonNum(res.data.reward || SECURITY_CONFIG.DAILY_LEAGUE_REWARD) + " bon qo'shildi!");
                _syncLeagueWinnerFromSupabase();
            } else {
                _bonToast((res.data && res.data.message) || "Muddat o'tib ketgan yoki siz 1-o'rinda emassiz!");
            }
        } else {
            if (_bonState.leagueClaimDate === cycle.cycleKey) {
                _bonToast("Bu sovrin allaqachon olingan!");
            } else {
                _bonState.leagueClaimDate = cycle.cycleKey;
                saveBonState();
                _addUserBalance(SECURITY_CONFIG.DAILY_LEAGUE_REWARD, "daily_league");
                _bonToast("Kunlik liga 1-o'rin! +" + formatBonNum(SECURITY_CONFIG.DAILY_LEAGUE_REWARD) + " bon olindi!");
            }
        }
    } finally {
        _bonClaimBusy.league = false;
        updateBonModalUI();
    }
}

function resetActiveTimerBon() {
    if (_bonState.activeSeconds <= 0) {
        _bonToast("Taymer allaqachon 02:00:00 da");
        return;
    }
    openSafeConfirm("Taymerni qayta boshlash", "Faol o'yin bon taymeri 02:00:00 ga qaytarilsinmi?", function () {
        _bonState.activeSeconds = 0;
        saveBonState();
        updateBonModalUI();
        _bonToast("Taymer qayta boshlandi");
    });
}

// ============================================================================
// === TUGMA BOSISH HODISALARI ===
// ============================================================================
let _bonListenersBound = false;
function _ensureBonListeners() {
    if (_bonListenersBound) return;
    _bonListenersBound = true;

    document.addEventListener("click", function (ev) {
        const target = ev.target && ev.target.closest ? ev.target.closest("[data-action]") : null;
        if (!target) {
            if (ev.target && ev.target.classList && ev.target.classList.contains("bon-v21-overlay")) {
                ev.target.classList.remove("open");
            }
            return;
        }
        const act = target.getAttribute("data-action") || "";
        if (!act.startsWith("bon-")) return;

        ev.preventDefault();
        ev.stopPropagation();

        if (act === "bon-close-order") {
            const m = document.getElementById("bon-order-modal");
            if (m) m.classList.remove("open");
            return;
        }
        if (act === "bon-close-activity") {
            const m = document.getElementById("bon-activity-modal");
            if (m) m.classList.remove("open");
            return;
        }
        if (act === "bon-close-price-editor") {
            const m = document.getElementById("bon-price-editor-modal");
            if (m) m.classList.remove("open");
            return;
        }
        if (act === "bon-open-price-editor") { openBonPriceEditor(); return; }
        if (act === "bon-open-activity") { openActivityModal(); return; }

        if (act === "bon-pick-pkg") {
            openPackageOrderModal({
                kind: "pkg",
                hearts: Number(target.getAttribute("data-hearts")) || 0,
                bonus: target.getAttribute("data-bonus") || "",
                bonusNum: Number(target.getAttribute("data-bonus-num")) || 0,
                price: target.getAttribute("data-price") || "",
                tier: target.getAttribute("data-tier") || "mythic"
            });
            return;
        }

        if (act === "bon-pick-vip") {
            openPackageOrderModal({
                kind: "vip",
                title: target.getAttribute("data-vip") || "VIP",
                price: target.getAttribute("data-price") || "",
                icon: target.getAttribute("data-icon") || "crown"
            });
            return;
        }

        if (act === "bon-contact-admin") {
            const u = _getGameUser();
            const msg = "Assalomu alaykum Admin! Mening o'yin ID: " + (u.id || u.pid || "Yangi") + " (" + (u.name || "O'yinchi") + ")";
            const fb = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG && GAME_CONFIG.adminTelegramUrl) ? GAME_CONFIG.adminTelegramUrl : "";
            openTelegramDirect(resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, fb, SECURITY_CONFIG.ADMIN_TG_ID, msg));
            return;
        }
        if (act === "bon-contact-mod") {
            const u = _getGameUser();
            const msg = "Assalomu alaykum Moderator! Savolim bor (ID: " + (u.id || u.pid || "Yangi") + ")";
            openTelegramDirect(resolveContactUrl(SECURITY_CONFIG.MODERATOR_TG_USERNAME, "", SECURITY_CONFIG.MODERATOR_TG_ID, msg));
            return;
        }

        if (act === "bon-claim-timer") { claimActiveTimerBon(); return; }
        if (act === "bon-reset-timer") { resetActiveTimerBon(); return; }
        if (act === "bon-claim-friday") { claimFridayBon(); return; }
        if (act === "bon-claim-league") { claimLeagueBon(); return; }
    }, true);
}

// ============================================================================
// === YAGONA 1 SONIYALIK MONOTONIK TAYMER (LAG YO'Q, 2X SANASH YO'Q!) ===
// ============================================================================
function _startBonLoop() {
    if (_bonTickInterval) return;
    _bonLastPerfMs = (typeof performance !== "undefined" ? performance.now() : 0);
    _bonLastWallMs = Date.now();

    _bonTickInterval = setInterval(function () {
        const nowPerf = (typeof performance !== "undefined" ? performance.now() : 0);
        const nowWall = Date.now();
        const perfDeltaMs = nowPerf > 0 ? (nowPerf - _bonLastPerfMs) : (nowWall - _bonLastWallMs);
        const wallDeltaMs = nowWall - _bonLastWallMs;
        _bonLastPerfMs = nowPerf;
        _bonLastWallMs = nowWall;

        // Mobil uyqu rejimiga chidamli soat tekshiruvi
        if (wallDeltaMs < -15000 || (!document.hidden && document.hasFocus() && perfDeltaMs < 4000 && (wallDeltaMs - perfDeltaMs) > 120000)) {
            _clockTampered = true;
        }

        if (!document.hidden && !_isShieldVisible) {
            const stepSec = Math.min(2, Math.max(0.5, perfDeltaMs / 1000));
            if (_bonState.activeSeconds < SECURITY_CONFIG.ACTIVE_TIMER_SECONDS) {
                _bonState.activeSeconds = Math.min(SECURITY_CONFIG.ACTIVE_TIMER_SECONDS, _bonState.activeSeconds + stepSec);
                _bonDirty = true;
            }
            const tk = getTashkentParts(nowWall);
            _addLocalActivitySecond(tk.dateKey, Math.round(stepSec));

            _bonHeartbeatTicks++;
            if (_bonHeartbeatTicks >= SECURITY_CONFIG.HEARTBEAT_INTERVAL_SEC) {
                _bonHeartbeatTicks = 0;
                _sendSupabaseHeartbeat();
            }
        }

        const cycle = getLeagueCycleInfo(nowWall);
        if (!cycle.inWindow && _bonState.leagueClaimDate !== cycle.lastExpiredKey && _bonState.leagueExpiredDate !== cycle.lastExpiredKey) {
            _bonState.leagueExpiredDate = cycle.lastExpiredKey;
            _bonDirty = true;
        }

        // Faqat sana o'zgarganda yoki 5 daqiqada 1 marta tekshiradi
        _checkAndSettleYesterdayActivity(false);

        _bonSaveTicks++;
        if (_bonDirty && _bonSaveTicks >= 10) {
            _bonSaveTicks = 0;
            saveBonState();
        }

        _activityFlushTicks++;
        if (_activityDirty && _activityFlushTicks >= 15) {
            _activityFlushTicks = 0;
            _flushActivityStoreNow();
        }

        updateBonModalUI();
    }, 1000);
}

function _initBonModule() {
    _detectTelegram();
    _bonPriceOverrides = _loadPriceOverrides();
    _bonState = loadBonState();
    _ensureBonStyles();
    _ensureBonListeners();
    _checkAndSettleYesterdayActivity(true);
    _startBonLoop();
    _syncPricesFromSupabase();
    _syncLeagueWinnerFromSupabase();

    window.addEventListener("pagehide", function () {
        if (_bonDirty) saveBonState();
        _flushActivityStoreNow();
    });
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            if (_bonDirty) saveBonState();
            _flushActivityStoreNow();
        }
    });

    const existingRoot = document.getElementById("bon-section-root");
    if (existingRoot && existingRoot.parentElement) {
        renderBonSectionInto(existingRoot.parentElement, null);
    }
}

window.SHISHA_BON_UI = {
    version: "v22",
    config: SECURITY_CONFIG,
    render: renderBonSectionInto,
    update: updateBonModalUI,
    openActivityModal: openActivityModal,
    openPriceEditor: openBonPriceEditor,
    getLeagueCycleInfo: getLeagueCycleInfo,
    claimTimer: claimActiveTimerBon,
    claimFriday: claimFridayBon,
    claimLeague: claimLeagueBon,
    resetTimer: resetActiveTimerBon,
    setExternalActivityBoard: function (dateKey, players) {
        _bonActivityFilterDate = dateKey || getTashkentParts().dateKey;
        _bonExternalActivityPlayers = Array.isArray(players) ? players : [];
        updateActivityModalIfOpen(true);
    },
    setExternalLeagueWinner: function (obj) {
        _bonExternalLeagueWinner = obj || null;
        updateBonModalUI();
    },
    setSupabaseClient: function (client) {
        _bonSbClient = client;
        _syncPricesFromSupabase();
        _syncLeagueWinnerFromSupabase();
    }
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _initBonModule);
} else {
    _initBonModule();
}
