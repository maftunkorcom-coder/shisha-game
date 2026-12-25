;

;/* ===== js/01-core/sha256.js ===== */
"use strict";
// === Pure-JS SHA-256 xeshlash ===
        // === XAVFSIZLIK: PURE-JS SHA-256 (mobil file:// va HTTPS da birdek ishlaydi) ===
        function sha256Hex(ascii) {
            function rrot(v, a) { return (v >>> a) | (v << (32 - a)); }
            const bytes = (typeof TextEncoder === "function") ? Array.from(new TextEncoder().encode(String(ascii))) : Array.from(unescape(encodeURIComponent(String(ascii)))).map(c => c.charCodeAt(0));
            const bitLen = bytes.length * 8;
            const K = [
                0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
                0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
                0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
                0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
                0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
                0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
                0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
                0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
            ];
            let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
            bytes.push(0x80);
            while ((bytes.length % 64) !== 56) bytes.push(0);
            const hi = Math.floor(bitLen / 0x100000000);
            const lo = bitLen >>> 0;
            for (let i = 3; i >= 0; i--) bytes.push((hi >>> (i * 8)) & 0xff);
            for (let i = 3; i >= 0; i--) bytes.push((lo >>> (i * 8)) & 0xff);
            const w = new Array(64);
            for (let i = 0; i < bytes.length; i += 64) {
                for (let j = 0; j < 16; j++) {
                    w[j] = ((bytes[i+j*4]<<24)|(bytes[i+j*4+1]<<16)|(bytes[i+j*4+2]<<8)|(bytes[i+j*4+3])) >>> 0;
                }
                for (let j = 16; j < 64; j++) {
                    const s0 = (rrot(w[j-15],7)^rrot(w[j-15],18)^(w[j-15]>>>3))>>>0;
                    const s1 = (rrot(w[j-2],17)^rrot(w[j-2],19)^(w[j-2]>>>10))>>>0;
                    w[j] = (w[j-16]+s0+w[j-7]+s1)>>>0;
                }
                let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
                for (let j = 0; j < 64; j++) {
                    const S1 = (rrot(e,6)^rrot(e,11)^rrot(e,25))>>>0;
                    const ch = ((e&f)^((~e)&g))>>>0;
                    const t1 = (h+S1+ch+K[j]+w[j])>>>0;
                    const S0 = (rrot(a,2)^rrot(a,13)^rrot(a,22))>>>0;
                    const maj = ((a&b)^(a&c)^(b&c))>>>0;
                    const t2 = (S0+maj)>>>0;
                    h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
                }
                h0=(h0+a)>>>0; h1=(h1+b)>>>0; h2=(h2+c)>>>0; h3=(h3+d)>>>0;
                h4=(h4+e)>>>0; h5=(h5+f)>>>0; h6=(h6+g)>>>0; h7=(h7+h)>>>0;
            }
            return [h0,h1,h2,h3,h4,h5,h6,h7].map(x => x.toString(16).padStart(8,"0")).join("");
        }

;/* ===== js/01-core/config-va-boshlangich.js ===== */
"use strict";
// === Saqlash kalitlari, DEFAULT_CONFIG, paketlar, sezon, 40+40 ramka, YT ===
const DB_KEY = "shisha_oyini_v18_db";
const PRESENCE_STORAGE_KEY = "shisha_presence_v18";
const BON_LIMIT_KEY = "shisha_v18_daily_bon";
const ADMIN_SALT = "shisha_v18_auth_salt_k9x2::";
const DEFAULT_ADMIN_HASH = "53e649c64aa8ca9f269e2f3791485c3483a7f0e26f07ab34664c900cc0f7c825";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const TABLE_FRAME_CATS = ["all", "skromniy", "bagatiy", "para"];
const NICK_FRAME_CATS = ["all", "skromniy", "bagatiy", "para"];

const DEFAULT_CONFIG = {
    gameTitle: "Shisha O'yini",
    subtitlePrefix: "Stol",
    adminTelegramUrl: "https://t.me/Jm_1415",
    chatPlaceholder: "Yozish xabar...",
    chatMaxLength: 100,
    chatCooldownMs: 1200,
    chatHistoryMax: 24,
    chatGiftTtlMs: 5000,
    defaultMixTrack: "Yulduz Usmonova — Sog'indingmi?",
    defaultMixSender: "",
    startingBonusHearts: 7000,
    spinExchange: { spinsPerPack: 20, heartsCost: 100 },
    lockPrices: { uxajLock: 30, kissBlock: 25 },
    dailyBonLimit: 10000,
    bonReceivePercent: 50,
    ytCostHearts: 10,
    ytClipCostHearts: 10,
    ytMusicCostHearts: 6,
    ytCooldownSec: 60,
    ytProxySearchUrl: "",
    presenceGraceMin: 10,
    fpsMode: "auto",
    autoAntiLag: true,
    liteModeDefault: (typeof window !== "undefined") && (window.innerWidth <= 768 || (navigator.hardwareConcurrency || 4) <= 4),
    autoStatsEnabled: false,
    autoStatsIntervalSec: 25,
    newsList: [
        "Yangi 30 kunlik Sezon mukofotlari ishga tushdi!",
        "Baraban bo'limida 15 ta yangi sovg'a qo'shildi.",
        "Yangi o'yinchilarga 7 000 bon start bonusi beriladi!"
    ],
    rulesText: "Chatda hurmat bilan muloqot qiling. Spam, haqorat va reklama tarqatish taqiqlanadi.",
    musicTracks: [
        "Jasur Umirov — Kumushim",
        "Yulduz Usmonova — Sog'indingmi?",
        "Ozodbek Nazarbekov — Mendirman o'sha",
        "Shohruhxon — Yulduzlar"
    ],
    adminPinHash: DEFAULT_ADMIN_HASH
};

const DEFAULT_PACKAGES = [
    { id: "b100k", hearts: 100000, price: "Admin (ID 1)", bonus: "+20 000 bonus" },
    { id: "b50k",  hearts: 50000,  price: "Admin (ID 1)", bonus: "+10 000 bonus" },
    { id: "b30k",  hearts: 30000,  price: "Admin (ID 1)", bonus: "+6 000 bonus" },
    { id: "b15k",  hearts: 15000,  price: "Admin (ID 1)", bonus: "+4 000 bonus" },
    { id: "b10k",  hearts: 10000,  price: "Admin (ID 1)", bonus: "+2 000 bonus" },
    { id: "b5k",   hearts: 5000,   price: "Admin (ID 1)", bonus: "+500 bonus" }
];

function buildDefaultSeasonRewards(isPaid) {
    const arr = [];
    for (let d = 1; d <= 30; d++) {
        if (isPaid) {
            arr.push({ day: d, label: d % 5 === 0 ? `${d * 15} ♥️ + 👑` : `${d * 4} ♥️`, type: "hearts", amount: d % 5 === 0 ? d * 15 : d * 4 });
        } else {
            arr.push(d % 5 === 0
                ? { day: d, label: `${d * 5} ♥️`, type: "hearts", amount: d * 5 }
                : { day: d, label: `${d} Chipta`, type: "spins", amount: d }
            );
        }
    }
    return arr;
}

const DEFAULT_CURRENT_USER = {
    id: "",
    pid: 0,
    tgId: "",
    username: "",
    role: "user",
    name: "O'yinchi",
    gender: "Erkak",
    age: 20,
    country: "O'zbekiston",
    city: "",
    emoji: "🙂",
    color: "from-violet-500 to-purple-600",
    hearts: 7000,
    startingBonusClaimed: false,
    barabanSpins: 5,
    hasPaidSeason: false,
    tableFrame: "none",
    nickFrame: "none",
    nickFrameExpiresAt: 0,
    bannerFrameKey: "default_lux",
    bannerFrameExpiresAt: 0,
    level: 1,
    statusBadge: "🆕 Yangi",
    quote: "",
    bio: "",
    banner: "https://placehold.co/640x420/261248/f472b6?text=SHISHA+OYINI",
    customAvatar: "",
    vip: false,
    top: false,
    gifts: 0,
    wins: 0,
    rank: 0,
    collection: "0/12 buyum",
    likes555: 0,
    isFriend: false,
    isBlocked: false,
    uxajHolder: null,
    uxajEmpty: true,
    uxajLocked: false,
    kissBlocked: false,
    friends: [],
    history: [],
    gallery: [],
    musicList: [],
    inventory: {},
    stsMetrics: { kiss: 0, kissRank: 0, music: 0, musicRank: 0, smile: 0, smileRank: 0, kick: 0, kickRank: 0 }
};

const DEFAULT_PLAYERS = []; // Faqat real onlayn o'yinchilar!

const DEFAULT_MESSAGES = []; // Soxta chat xabarlari olib tashlandi!

const DEFAULT_BARABAN_PRIZES = [
    { id: 1,  label: "10 ♥️",    type: "hearts", amount: 10,  color: "#ec4899" },
    { id: 2,  label: "1 Chipta", type: "spins",  amount: 1,   color: "#8b5cf6" },
    { id: 3,  label: "25 ♥️",    type: "hearts", amount: 25,  color: "#3b82f6" },
    { id: 4,  label: "Atirgul",  type: "gift",   amount: 1,   color: "#f43f5e" },
    { id: 5,  label: "50 ♥️",    type: "hearts", amount: 50,  color: "#06b6d4" },
    { id: 6,  label: "Stiker",   type: "gift",   amount: 1,   color: "#a855f7" },
    { id: 7,  label: "15 ♥️",    type: "hearts", amount: 15,  color: "#10b981" },
    { id: 8,  label: "2 Chipta", type: "spins",  amount: 2,   color: "#f59e0b" },
    { id: 9,  label: "100 ♥️",   type: "hearts", amount: 100, color: "#ef4444" },
    { id: 10, label: "Yurakcha", type: "gift",   amount: 1,   color: "#ec4899" },
    { id: 11, label: "5 ♥️",     type: "hearts", amount: 5,   color: "#6366f1" },
    { id: 12, label: "Toj 👑",   type: "gift",   amount: 1,   color: "#eab308" },
    { id: 13, label: "30 ♥️",    type: "hearts", amount: 30,  color: "#14b8a6" },
    { id: 14, label: "3 Chipta", type: "spins",  amount: 3,   color: "#8b5cf6" },
    { id: 15, label: "200 ♥️",   type: "hearts", amount: 200, color: "#f97316" }
];

const DEFAULT_RATING_DATA = {
    "O'pish": [],
    "Muzika": [],
    "Smayl": [],
    "Uxaj": [],
    "Tepish": []
};

const DEFAULT_BANNER_FRAMES = [
    { key: "default_lux", name: "Zumrad-Tilla (Hashamatli)", price: 0,   days: 30, cls: "bframe-default-lux", desc: "Standart hashamatli ramka (bepul asos)" },
    { key: "neon",        name: "Neon Galaktika",            price: 120, days: 30, cls: "bframe-neon",        desc: "30 kunlik yaltiraydigan neon ramka" },
    { key: "fire",        name: "Olovli Ajdar",              price: 150, days: 30, cls: "bframe-fire",        desc: "30 kunlik alangali premium ramka" },
    { key: "gold",        name: "Imperator Oltin",           price: 180, days: 30, cls: "bframe-gold",        desc: "30 kunlik tilla saroy ramkasi" },
    { key: "ice",         name: "Muz Kristali",              price: 140, days: 30, cls: "bframe-ice",         desc: "30 kunlik muzli premium ramka" },
    { key: "rose",        name: "Atirgul Saroyi",            price: 165, days: 30, cls: "bframe-rose",        desc: "30 kunlik romantik premium ramka" },
    { key: "vip_only",    name: "VIP Qirollik Ramkasi",      price: 0,   days: 30, cls: "bframe-vip-only",    exclusive: "vip",  desc: "Faqat VIP yoqqan o'yinchi uchun" },
    { key: "top_only",    name: "TOP Chempion Ramkasi",      price: 0,   days: 30, cls: "bframe-top-only",    exclusive: "top",  desc: "Faqat TOP reytingdagi o'yinchi uchun" },
    { key: "vip_top",     name: "VIP + TOP Imperator",       price: 0,   days: 30, cls: "bframe-vip-top",     exclusive: "both", desc: "VIP va TOP ikkalasi ham bo'lsa maxsus ramka" }
];

const DEFAULT_YT_POPULAR = [
    { id: "dQw4w9WgXcQ", title: "Afshin Azari - Ölürəm Sənə (Yeni 2026)", duration: "03:09" },
    { id: "kJQP7kiw5Fk", title: "Sibel Can & Eypio - KIYAMAM (Official)", duration: "02:28" },
    { id: "RgKAFK5djSk", title: "EGOR KREED & ARTIK & ASTI - KARMA", duration: "02:59" },
    { id: "OPf0YbXqDm0", title: "Zaur Quluzade & Xatire Qarabagli - O Sensen", duration: "03:37" },
    { id: "3JZ_D3ELwOQ", title: "BLOK3 & Hadise - We Wouldnt Work", duration: "06:53" },
    { id: "CevxZvSJLk8", title: "Zivert - GAZ (Official 2026)", duration: "03:05" }
];

function buildFortyTableFrames() {
    const list = [
        { key: "none", name: "Oddiy", cat: "skromniy", price: 0, tag: "", cls: "border-2 border-white/40 rounded-md", anim: "" }
    ];
    const names = [
        ["Oltin Nur", "bagatiy", 120, "👑"], ["Kiber Udar", "bagatiy", 145, "⚡"], ["Olmos Shu'la", "bagatiy", 190, "💎"],
        ["Atirgul Nuri", "para", 130, "🌹"], ["Olov Udar", "skromniy", 95, "🔥"], ["Qalqon Nur", "skromniy", 85, "🪖"],
        ["Zumrad Shu'la", "bagatiy", 175, "💚"], ["Juftlik Udar", "para", 160, "💞"], ["Rubin Nur", "bagatiy", 210, "🩸"],
        ["Muz Shu'la", "skromniy", 75, "❄️"], ["Sulton Nur", "bagatiy", 240, "🏰"], ["Nikoh Udar", "para", 185, "💍"],
        ["Soya Nur", "skromniy", 65, "🖤"], ["Safir Shu'la", "bagatiy", 165, "🌊"], ["Bahor Nur", "para", 110, "🌸"],
        ["Bronza Udar", "skromniy", 90, "⚔️"], ["Kosmos Nur", "bagatiy", 260, "🌌"], ["Asal Shu'la", "para", 140, "🍯"],
        ["Zarhal Nur", "bagatiy", 225, "🪙"], ["Imperator Nur", "bagatiy", 300, "🔱"], ["Plazma Udar", "bagatiy", 275, "💠"],
        ["Lazer Shu'la", "bagatiy", 250, "🔮"], ["Oqshom Nur", "para", 155, "🌙"], ["Qoyalar Udar", "skromniy", 105, "🪨"],
        ["Aurora Nur", "bagatiy", 290, "🌈"], ["Yurak Udar", "para", 195, "💓"], ["Vorteks Nur", "bagatiy", 320, "🌀"],
        ["Omega Shu'la", "bagatiy", 350, "✨"]
    ];
    names.forEach(([label, cat, price, tag], idx) => {
        const n = idx + 1;
        list.push({ key: `ptf_${n}`, name: `${n}. ${label}`, cat, price, tag, cls: `pframe-${n}`, anim: "" });
    });
    return list;
}

function buildFortyNickFrames() {
    const list = [
        { key: "none", name: "Oddiy", cat: "skromniy", price: 0, badge: "", cssClass: "nick-modest", anim: "" }
    ];
    const names = [
        ["Oltin Udar", "bagatiy", 90, "👑"], ["Kiber Udar", "bagatiy", 110, "⚡"], ["Olmos Udar", "bagatiy", 140, "💎"],
        ["Atirgul Udar", "para", 100, "🌹"], ["Olov Udar", "skromniy", 75, "🔥"], ["Qalqon Udar", "skromniy", 65, "🪖"],
        ["Zumrad Udar", "bagatiy", 130, "💚"], ["Juftlik Udar", "para", 120, "💞"], ["Rubin Udar", "bagatiy", 155, "🩸"],
        ["Muz Udar", "skromniy", 55, "❄️"], ["Sulton Udar", "bagatiy", 175, "🏰"], ["Nikoh Udar", "para", 135, "💍"],
        ["Soya Udar", "skromniy", 50, "🖤"], ["Safir Udar", "bagatiy", 125, "🌊"], ["Bahor Udar", "para", 85, "🌸"],
        ["Bronza Udar", "skromniy", 70, "⚔️"], ["Kosmos Udar", "bagatiy", 195, "🌌"], ["Asal Udar", "para", 105, "🍯"],
        ["Zarhal Udar", "bagatiy", 165, "🪙"], ["Imperator Udar", "bagatiy", 220, "🔱"], ["Plazma Udar", "bagatiy", 210, "💠"],
        ["Lazer Udar", "bagatiy", 190, "🔮"], ["Oqshom Udar", "para", 115, "🌙"], ["Qoyalar Udar", "skromniy", 80, "🪨"],
        ["Aurora Udar", "bagatiy", 235, "🌈"], ["Yurak Udar", "para", 150, "💓"], ["Vorteks Udar", "bagatiy", 250, "🌀"],
        ["Omega Udar", "bagatiy", 280, "✨"]
    ];
    names.forEach(([label, cat, price, badge], idx) => {
        const n = idx + 1;
        list.push({ key: `pnf_${n}`, name: `${n}. ${label}`, cat, price, badge, cssClass: `pnick-${n}`, anim: "" });
    });

    const plainNames = [
        ["Oddiy Kulrang", "skromniy", 15, ""], ["Osmon Rang", "skromniy", 20, ""],
        ["Tilla Chiziq", "skromniy", 25, ""], ["Binafsha Tinch", "skromniy", 20, ""],
        ["Yashil Barg", "skromniy", 20, ""], ["Pushti Sokin", "para", 25, ""],
        ["Sariq Soddalik", "skromniy", 15, ""], ["Shtrix Oddiy", "skromniy", 18, ""],
        ["Firuza Tinch", "skromniy", 22, ""], ["Indigo Oddiy", "skromniy", 20, ""]
    ];
    plainNames.forEach(([label, cat, price, badge], idx) => {
        const n = idx + 1;
        list.push({ key: `pnf_plain_${n}`, name: `P${n}. ${label}`, cat, price, badge, cssClass: `pnick-plain-${n}`, anim: "" });
    });
    return list;
}

const DEFAULT_TABLE_FRAMES = buildFortyTableFrames();
const DEFAULT_NICK_FRAMES = buildFortyNickFrames();

;/* ===== js/01-core/xavfsiz-yordamchilar.js ===== */
"use strict";
// === deepClone, escapeHtml, URL/rasm filtrlar, normalizePlayer ===
        function deepClone(obj) {
            return JSON.parse(JSON.stringify(obj));
        }

        function escapeHtml(str) {
            return String(str ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        }

        function isSafeHttpUrl(url) {
            if (!url || typeof url !== "string") return false;
            try {
                const u = new URL(url.trim());
                return u.protocol === "https:" || u.protocol === "http:";
            } catch (_) { return false; }
        }

        function isSafeImageSrc(src) {
            if (!src || typeof src !== "string") return false;
            const s = src.trim();
            if (/^javascript:/i.test(s) || /^data:image\/svg\+xml/i.test(s)) return false;
            if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(s)) return true;
            return isSafeHttpUrl(s);
        }

        function safeGradientClass(cls) {
            const s = String(cls || "").trim();
            if (/^[a-z0-9\-\s]+$/i.test(s) && s.includes("from-")) return s;
            return "from-pink-500 to-rose-500";
        }

        function safeHexColor(c, fallback = "#ec4899") {
            const s = String(c || "").trim();
            return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
        }

        function todayKey() {
            const d = new Date();
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        }

        function normalizePlayer(p, idx = 0) {
            const def = deepClone(DEFAULT_CURRENT_USER);
            const merged = Object.assign(def, deepClone(p || {}));
            if (!merged.stsMetrics || typeof merged.stsMetrics !== "object") {
                merged.stsMetrics = { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
            }
            if (!Array.isArray(merged.friends)) merged.friends = [];
            if (!Array.isArray(merged.history)) merged.history = [];
            if (!Array.isArray(merged.gallery)) merged.gallery = [];
            if (!merged.inventory || typeof merged.inventory !== "object") merged.inventory = {};
            if (typeof merged.id === "undefined") merged.id = idx;
            merged.pid = Number(merged.pid) || (idx + 788);
            merged.age = Number(merged.age) || 21;
            merged.level = Number(merged.level) || 1;
            merged.hearts = Math.max(0, Number(merged.hearts) || 0);
            merged.gifts = Math.max(0, Number(merged.gifts) || 0);
            merged.wins = Math.max(0, Number(merged.wins) || 0);
            merged.rank = Math.max(1, Number(merged.rank) || 99);
            merged.likes555 = Math.max(0, Number(merged.likes555) || 0);
            merged.color = safeGradientClass(merged.color);
            merged.tableFrame = merged.tableFrame || "none";
            merged.nickFrame = merged.nickFrame || "none";
            merged.bannerFrameKey = merged.bannerFrameKey || "default_lux";
            if (!merged.gender) {
                const girls = new Set(["Malika","Nilufar","Madina","Zarina","Sevara","Diyora"]);
                merged.gender = girls.has(merged.name) ? "Ayol" : "Erkak";
            }
            if (typeof merged.uxajEmpty !== "boolean") merged.uxajEmpty = !merged.uxajHolder;
            if (merged.customAvatar && !isSafeImageSrc(merged.customAvatar)) merged.customAvatar = "";
            if (merged.banner && !isSafeImageSrc(merged.banner)) merged.banner = "";
            return merged;
        }

;/* ===== js/01-core/holat-va-saqlash.js ===== */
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

;/* ===== js/14-admin/admin-kirish.js ===== */
"use strict";
// === Yashirin PIN orqali Admin kirish va chiqish (100% tekshirilgan versiya) ===
const PIN_LOCK_KEY = "shisha_v19_pin_lock";
const ADMIN_CFG_PIN_KEY = "shisha_v19_admin_pin_hash";

function _akGetState() {
  if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
  return window.GAME_STATE || (window.GAME_STATE = {
    isAdmin: false,
    adminPinFailCount: 0,
    adminPinLockUntil: 0,
    currentUser: { pid: 0, name: "O'yinchi" }
  });
}

function _akGetConfig() {
  if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) return GAME_CONFIG;
  return window.GAME_CONFIG || (window.GAME_CONFIG = {});
}

function _akToast(msg) {
  if (typeof window.showToast === "function") {
    try { window.showToast(msg); return; } catch (_) {}
  }
  if (typeof showToast === "function") {
    try { showToast(msg); return; } catch (_) {}
  }
}

// Standart UTF-8 SHA-256 (global sha256Hex topilmasa ishlaydi)
function _akSha256Fallback(str) {
  const bytes = typeof TextEncoder !== "undefined" ? Array.from(new TextEncoder().encode(String(str))) :
    Array.from(unescape(encodeURIComponent(String(str))), ch => ch.charCodeAt(0));
  const words = [];
  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] = (words[i >> 2] || 0) | ((bytes[i] & 0xff) << (24 - (i % 4) * 8));
  }
  const bitLen = bytes.length * 8;
  words[bitLen >> 5] = (words[bitLen >> 5] || 0) | (0x80 << (24 - (bitLen % 32)));
  words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;

  const K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  let H0 = 0x6a09e667, H1 = 0xbb67ae85, H2 = 0x3c6ef372, H3 = 0xa54ff53a,
      H4 = 0x510e527f, H5 = 0x9b05688c, H6 = 0x1f83d9ab, H7 = 0x5be0cd19;
  const W = new Array(64);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < words.length; i += 16) {
    for (let t = 0; t < 16; t++) W[t] = words[i + t] | 0;
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
      const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
    }
    let a = H0, b = H1, c = H2, d = H3, e = H4, f = H5, g = H6, h = H7;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ ((~e) & g);
      const temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    H0 = (H0 + a) | 0; H1 = (H1 + b) | 0; H2 = (H2 + c) | 0; H3 = (H3 + d) | 0;
    H4 = (H4 + e) | 0; H5 = (H5 + f) | 0; H6 = (H6 + g) | 0; H7 = (H7 + h) | 0;
  }
  const hex = n => ((n >>> 0).toString(16)).padStart(8, "0");
  return hex(H0) + hex(H1) + hex(H2) + hex(H3) + hex(H4) + hex(H5) + hex(H6) + hex(H7);
}

function hashAdminPin(pinRaw) {
  const salt = (typeof ADMIN_SALT !== "undefined" ? String(ADMIN_SALT) : (window.ADMIN_SALT ? String(window.ADMIN_SALT) : ""));
  const input = salt + String(pinRaw || "").trim();
  if (typeof sha256Hex === "function") return sha256Hex(input);
  if (typeof window.sha256Hex === "function") return window.sha256Hex(input);
  return _akSha256Fallback(input);
}

function _akGetSavedPinHash() {
  const cfg = _akGetConfig();
  try {
    const saved = localStorage.getItem(ADMIN_CFG_PIN_KEY);
    if (saved && /^[a-f0-9]{64}$/i.test(saved.trim())) return saved.trim().toLowerCase();
  } catch (_) {}
  return String(cfg.adminPinHash || "").trim().toLowerCase();
}

function loadPinLockState() {
  const gs = _akGetState();
  try {
    const raw = localStorage.getItem(PIN_LOCK_KEY);
    if (!raw) {
      gs.adminPinFailCount = Math.max(0, Number(gs.adminPinFailCount) || 0);
      gs.adminPinLockUntil = Math.max(0, Number(gs.adminPinLockUntil) || 0);
      return;
    }
    const d = JSON.parse(raw);
    if (d && typeof d === "object") {
      gs.adminPinFailCount = Math.max(0, Number(d.fail) || 0);
      gs.adminPinLockUntil = Math.max(0, Number(d.until) || 0);
    }
  } catch (_) {}
}

function savePinLockState() {
  const gs = _akGetState();
  try {
    localStorage.setItem(PIN_LOCK_KEY, JSON.stringify({
      fail: Math.max(0, Number(gs.adminPinFailCount) || 0),
      until: Math.max(0, Number(gs.adminPinLockUntil) || 0)
    }));
  } catch (_) {}
}

function isAdminIdentityAllowed() {
  const allowList = (typeof SECURITY_CONFIG !== "undefined" && Array.isArray(SECURITY_CONFIG.ALLOWED_ADMIN_TG_IDS))
    ? SECURITY_CONFIG.ALLOWED_ADMIN_TG_IDS.map(String).filter(Boolean)
    : [];
  const tg = window.Telegram && window.Telegram.WebApp;
  const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
  if (allowList.length > 0) {
    if (!tg || !tg.initData || !tgUser) return false;
    return allowList.includes(String(tgUser.id));
  }
  const gs = _akGetState();
  const u = gs.currentUser || {};
  return Number(u.pid) === 1 || u.id === "admin-1" || u.role === "admin" || gs.isAdmin === true;
}

function _akOpenAdminPanelModal() {
  const modal = document.getElementById("feature-modal");
  const title = document.getElementById("feature-modal-title");
  const body = document.getElementById("feature-modal-body");
  if (typeof window.openNavModal === "function") {
    try {
      window.openNavModal("admin");
      if (modal && !modal.classList.contains("hidden")) return;
    } catch (_) {}
  }
  if (typeof openNavModal === "function") {
    try {
      openNavModal("admin");
      if (modal && !modal.classList.contains("hidden")) return;
    } catch (_) {}
  }
  if (modal && body && typeof window.renderAdminPanel === "function") {
    if (title) title.textContent = "🛡 ID 1 Admin Panel";
    window.renderAdminPanel(body);
    modal.classList.remove("hidden");
  }
}

function openAdminPinModal() {
  if (!isAdminIdentityAllowed()) {
    return;
  }
  const gs = _akGetState();
  if (gs.isAdmin) {
    _akOpenAdminPanelModal();
    return;
  }
  loadPinLockState();
  const m = document.getElementById("admin-pin-modal");
  const inp = document.getElementById("admin-pin-input");
  const err = document.getElementById("admin-pin-error");
  if (err) { err.textContent = ""; err.classList.add("hidden"); }
  if (inp) inp.value = "";
  if (m) {
    m.classList.remove("hidden");
    const form = m.querySelector("form");
    if (form && !form._akBound) {
      form._akBound = true;
      form.addEventListener("submit", submitAdminPin);
    }
  }
  setTimeout(() => { if (inp) inp.focus(); }, 60);
}

function closeAdminPinModal() {
  const m = document.getElementById("admin-pin-modal");
  if (m) m.classList.add("hidden");
}

function verifyAdminPin(pinRaw) {
  const expected = _akGetSavedPinHash();
  if (!expected) return false;
  const hash = String(hashAdminPin(pinRaw) || "").toLowerCase();
  return hash === expected;
}

function submitAdminPin(event) {
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  if (!isAdminIdentityAllowed()) {
    closeAdminPinModal();
    return;
  }
  loadPinLockState();
  const gs = _akGetState();
  const inp = document.getElementById("admin-pin-input");
  const err = document.getElementById("admin-pin-error");
  if (!inp || !err) return;

  const expected = _akGetSavedPinHash();
  if (!expected) {
    err.textContent = "Admin PIN hash sozlanmagan!";
    err.classList.remove("hidden");
    return;
  }

  const now = Date.now();
  const lockUntil = Number(gs.adminPinLockUntil) || 0;
  if (now < lockUntil) {
    const sec = Math.ceil((lockUntil - now) / 1000);
    err.textContent = `Ko'p xato urinish. ${sec} soniya kuting.`;
    err.classList.remove("hidden");
    return;
  }
  const val = inp.value.trim();
  if (!val) return;
  if (verifyAdminPin(val)) {
    gs.isAdmin = true;
    gs.adminPinFailCount = 0;
    gs.adminPinLockUntil = 0;
    savePinLockState();
    closeAdminPinModal();
    if (typeof window.renderTopNav === "function") try { window.renderTopNav(); } catch (_) {}
    if (typeof window.applyGlobalConfigUI === "function") try { window.applyGlobalConfigUI(); } catch (_) {}
    _akToast("🛡 ID 1 Admin rejimi yoqildi");
    _akOpenAdminPanelModal();
  } else {
    gs.adminPinFailCount = (Number(gs.adminPinFailCount) || 0) + 1;
    inp.value = "";
    if (gs.adminPinFailCount >= 5) {
      gs.adminPinLockUntil = now + 30000;
      gs.adminPinFailCount = 0;
      err.textContent = "5 marta xato! 30 soniyaga bloklandi.";
    } else {
      err.textContent = `PIN noto'g'ri (${gs.adminPinFailCount}/5)`;
    }
    savePinLockState();
    err.classList.remove("hidden");
  }
}

function logoutAdminMode() {
  const gs = _akGetState();
  gs.isAdmin = false;
  if (typeof window.closeFeatureModal === "function") try { window.closeFeatureModal(); } catch (_) {}
  if (typeof window.closeProfileModal === "function") try { window.closeProfileModal(); } catch (_) {}
  if (typeof window.renderTopNav === "function") try { window.renderTopNav(); } catch (_) {}
  if (typeof window.applyGlobalConfigUI === "function") try { window.applyGlobalConfigUI(); } catch (_) {}
  _akToast("O'yinchi rejimiga qaytildi");
}

// Agar localStorage'da yangilangan PIN hash bo'lsa, yuklanishda GAME_CONFIG ga yozib qo'yamiz
try {
  const _savedHash = localStorage.getItem(ADMIN_CFG_PIN_KEY);
  if (_savedHash && /^[a-f0-9]{64}$/i.test(_savedHash.trim())) {
    const _cfg = _akGetConfig();
    _cfg.adminPinHash = _savedHash.trim().toLowerCase();
  }
} catch (_) {}

window.hashAdminPin = hashAdminPin;
window.loadPinLockState = loadPinLockState;
window.savePinLockState = savePinLockState;
window.isAdminIdentityAllowed = isAdminIdentityAllowed;
window.openAdminPinModal = openAdminPinModal;
window.closeAdminPinModal = closeAdminPinModal;
window.verifyAdminPin = verifyAdminPin;
window.submitAdminPin = submitAdminPin;
window.logoutAdminMode = logoutAdminMode;

;/* ===== js/01-core/data-service.js ===== */
"use strict";
// === DataService qatlami va yuqori navigatsiya (renderTopNav) ===
        // === DATA SERVICE ===
        const DataService = {
            async fetchPackages() { return PACKAGES; },
            async exchangeHeartsForSpins(user) {
                const { spinsPerPack, heartsCost } = GAME_CONFIG.spinExchange;
                if (user.hearts < heartsCost) return { ok: false, error: `Yetarli ♥️ yo'q (kerak: ${heartsCost} ♥️)` };
                user.hearts -= heartsCost;
                user.barabanSpins += Number(spinsPerPack) || 0;
                scheduleSaveState();
                return { ok: true, hearts: user.hearts, spins: user.barabanSpins };
            },
            async logSpinPrize(prize) {
                const amt = Math.max(1, Number(prize.amount) || 1);
                if (prize.type === "hearts") {
                    GAME_STATE.currentUser.hearts += amt;
                } else if (prize.type === "spins") {
                    GAME_STATE.currentUser.barabanSpins += amt;
                } else {
                    if (!GAME_STATE.currentUser.inventory) GAME_STATE.currentUser.inventory = {};
                    GAME_STATE.currentUser.inventory[prize.label] = (Number(GAME_STATE.currentUser.inventory[prize.label]) || 0) + amt;
                    GAME_STATE.currentUser.gifts = (Number(GAME_STATE.currentUser.gifts) || 0) + amt;
                }
                scheduleSaveState();
                return true;
            },
            async sendBroadcast(text) {
                const msg = `[ADMIN]: ${text}`;
                if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                    const ok = await window.ShishaOnline.sendChatMessage(msg, true);
                    if (ok) return true;
                }
                addChatMessage({ text: msg, isSystem: true });
                return true;
            }
        };

        // === TOP NAV (Admin faqat kirgan payt ko'rinadi: 7 yoki 8 ustun) ===
        function renderTopNav() {
            const container = document.getElementById("top-nav");
            if (!container) return;
            const allItems = [
                { id: "hearts",   label: `${GAME_STATE.currentUser.hearts}`, title: "Paketlar", isBalance: true },
                { id: "season",   label: "Sezon",  title: "Sezon (30 kun)" },
                { id: "baraban",  label: "🎡",     title: "Baraban" },
                { id: "rating",   label: "🏆",     title: "Reyting" },
                { id: "menu",     label: "☰",      title: "Yangiliklar & H/K" },
                { id: "settings", label: "⚙",      title: "Nastroyka" },
                { id: "admin",    label: "🛡",     title: "Admin Panel", adminOnly: true },
                { id: "lenta",    label: `${GAME_STATE.activeTable}`, title: "Lenta / Stollar", isTableBadge: true }
            ];
            const items = allItems.filter(it => !it.adminOnly || GAME_STATE.isAdmin === true);
            const SIDE = ["season", "baraban", "rating"];
    container.className = "flex items-stretch";
    let side = document.getElementById("side-nav");
    if (!side) {
        side = document.createElement("div"); side.id = "side-nav";
        container.parentNode.appendChild(side);
    }
    side.innerHTML = allItems.filter(it => SIDE.includes(it.id)).map(it => `<button type="button" data-action="open-nav" data-id="${it.id}" title="${escapeHtml(it.title)}"><b>${it.id === "season" ? "📅" : it.label}</b><small>${it.id === "season" ? "Sezon" : it.id === "baraban" ? "Baraban" : "Reyting"}</small></button>`).join("");
    container.innerHTML = items.filter(it => !SIDE.includes(it.id)).map(item => {
                if (item.isBalance) {
                    return `<button type="button" data-action="open-nav" data-id="${escapeHtml(item.id)}" class="nav-tab py-1 flex flex-col items-center justify-center leading-none text-[9px] font-extrabold text-white active:scale-95" title="${escapeHtml(item.title)}"><span style="font-size:17px">♥️</span><span id="nav-hearts-count">${GAME_STATE.currentUser.hearts}</span></button>`;
                }
                if (item.isTableBadge) {
                    return `<button type="button" data-action="open-nav" data-id="${escapeHtml(item.id)}" class="nav-tab py-1.5 flex items-center justify-center hover:bg-white/10 active:scale-95" title="${escapeHtml(item.title)}"><span class="w-6 h-6 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 border border-white/60 text-white text-[11px] font-extrabold flex items-center justify-center shadow">${GAME_STATE.activeTable}</span></button>`;
                }
                return `<button type="button" data-action="open-nav" data-id="${escapeHtml(item.id)}" class="nav-tab py-2 px-0.5 flex items-center justify-center text-[11px] font-extrabold text-slate-100 hover:bg-white/10 active:scale-95" title="${escapeHtml(item.title)}">${escapeHtml(item.label)}</button>`;
            }).join("");
            syncBalanceUI();
        }

;/* ===== js/06-profil/ramkalar.js ===== */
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
    if (!key || key === "none") return { cls: "tf-orn-base", anim: "" };
    if (String(key).indexOf("orn-") === 0) return { cls: "tf-" + key, anim: "" };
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
    // Bitta ramka: tanlangani bo'lsa standart ramka olib tashlanadi
    _stripPrefixClasses(bannerEl, "bframe-");
    if (!key || key === "none" || key === "default_lux") bannerEl.classList.add("bframe-default-lux");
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

;/* ===== js/03-stol/stol-va-shisha.js ===== */
"use strict";
// === 12 o'rinli stol (renderPlayers) va shisha aylantirish (spinBottle) ===
// Tuzatishlar:
//   - Barcha global helper funksiyalarga xavfsiz tekshiruvlar qo'shildi
//   - Bo'sh slotlar deterministik (pid/id bo'yicha) taqsimlanadi — barcha mijozlarda bir xil joy
//   - .winner-ring 12 soniyalik yangilanishda o'chib ketmaydi (lastWinnerId saqlanadi)
//   - Masofadan (isRemote) kelgan g'olib topilmasa, tasodifiy boshqa o'yinchi tanlanmaydi

const _FALLBACK_SEAT_COORDS = [
    { x: 15, y: 17, angle: 315 }, { x: 38, y: 12, angle: 342 },
    { x: 62, y: 12, angle: 18 },  { x: 85, y: 17, angle: 45 },
    { x: 90, y: 39, angle: 76 },  { x: 90, y: 61, angle: 104 },
    { x: 85, y: 83, angle: 135 }, { x: 62, y: 88, angle: 162 },
    { x: 38, y: 88, angle: 198 }, { x: 15, y: 83, angle: 225 },
    { x: 10, y: 61, angle: 256 }, { x: 10, y: 39, angle: 284 }
];

function _stolEsc(str) {
    if (typeof escapeHtml === "function") return escapeHtml(str);
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _stolSafeImg(url) {
    if (typeof isSafeImageSrc === "function") return isSafeImageSrc(url);
    const u = String(url || "").trim();
    if (/^https:\/\/[^\s<>"']+$/i.test(u) && u.length <= 1000) return true;
    if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(u) && u.length <= 250000) return true;
    return false;
}

function _stolSafeGrad(cls) {
    if (typeof safeGradientClass === "function") return safeGradientClass(cls);
    const s = String(cls || "").trim();
    return /^from-[a-z0-9-]+(\s+via-[a-z0-9-]+)?\s+to-[a-z0-9-]+$/i.test(s) ? s : "from-pink-500 to-purple-600";
}

function _stolFrameCls(frameKey) {
    if (typeof getTableFrameByKey === "function") {
        const fObj = getTableFrameByKey(frameKey || "none");
        if (fObj) return `${fObj.cls || ""} ${fObj.anim || ""}`.trim();
    }
    return "border-2 border-white/40";
}

function _stolNickHtml(p) {
    if (typeof getPlayerNickHtml === "function") {
        try { return getPlayerNickHtml(p, "text-[9px] px-1.5 py-[1px]"); } catch (_) {}
    }
    return _stolEsc(p && p.name ? p.name : "O'yinchi");
}

function _stolToast(msg) {
    if (typeof showToast === "function") try { showToast(msg); } catch (_) {}
}

function _stolCssEscape(val) {
    const s = String(val == null ? "" : val);
    if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(s);
    return s.replace(/([^\w-])/g, "\\$1");
}

function _resolveSeatPosByIndex(seatIndex) {
    const i = Math.max(0, Math.min(11, Number(seatIndex) || 0));
    if (window.ShishaOnline && typeof window.ShishaOnline.getSeatPosition === "function") {
        return window.ShishaOnline.getSeatPosition(i + 1, i);
    }
    return _FALLBACK_SEAT_COORDS[i];
}

function _getStolPlayersArr() {
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    if (Array.isArray(window.players)) return window.players;
    return [];
}

function _getStolGS() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = {});
}

function renderPlayers() {
    const table = document.getElementById("game-table");
    if (!table) return;
    const gs = _getStolGS();
    const frag = document.createDocumentFragment();

    table.querySelectorAll(".seat-slot, .empty-seat, .empty-seat-slot").forEach(el => el.remove());

    const rawList = _getStolPlayersArr().filter(p => p && p.name);
    const usedSlots = new Set();
    const unassigned = [];

    // 1) Serverdan aniq va to'qnashmaydigan slot bilan kelgan o'yinchilar
    rawList.forEach(p => {
        const slotNum = Number(p.seatSlot);
        if (Number.isInteger(slotNum) && slotNum >= 1 && slotNum <= 12 && !usedSlots.has(slotNum)) {
            usedSlots.add(slotNum);
            p.seatSlot = slotNum;
        } else {
            unassigned.push(p);
        }
    });

    // 2) Qolganlarga deterministik tartibda (pid -> id -> name) bo'sh slot beramiz
    unassigned.sort((a, b) => {
        const ka = Number(a.pid) > 0 ? String(Number(a.pid)).padStart(10, "0") : ("z:" + String(a.id || a.name));
        const kb = Number(b.pid) > 0 ? String(Number(b.pid)).padStart(10, "0") : ("z:" + String(b.id || b.name));
        return ka.localeCompare(kb);
    });
    unassigned.forEach((p, idx) => {
        let slotNum = 0;
        for (let s = 1; s <= 12; s++) {
            if (!usedSlots.has(s)) { slotNum = s; break; }
        }
        if (!slotNum) slotNum = (idx % 12) + 1;
        usedSlots.add(slotNum);
        p.seatSlot = slotNum;
    });

    const lastWinnerId = gs.lastWinnerId ? String(gs.lastWinnerId) : "";

    rawList.forEach(p => {
        const slotNum = Math.max(1, Math.min(12, Number(p.seatSlot) || 1));
        const pos = _resolveSeatPosByIndex(slotNum - 1);
        const x = Math.max(5, Math.min(95, Number(pos.x)));
        const y = Math.max(7, Math.min(93, Number(pos.y)));
        p.x = x;
        p.y = y;
        p.angle = pos.angle;

        const slot = document.createElement("div");
        slot.className = "seat-slot";
        slot.style.left = `${x}%`;
        slot.style.top = `${y}%`;
        slot.style.zIndex = String(10 + slotNum);

        const avatarFrameCls = _stolFrameCls(p.tableFrame || "none");
        const safeColor = _stolSafeGrad(p.color);
        const safeName = _stolEsc(p.name);
        const safeId = _stolEsc(p.id);
        const safeEmoji = _stolEsc(p.emoji || "🙂");
        const safePid = Number(p.pid) > 0 ? String(Number(p.pid)) : "";
        const isWinner = lastWinnerId && String(p.id) === lastWinnerId;
        const seatMedia = (p.customAvatar && _stolSafeImg(p.customAvatar))
            ? `<img src="${_stolEsc(p.customAvatar)}" alt="${safeName}" loading="lazy" decoding="async" class="w-full h-full object-cover rounded-[inherit]" />`
            : `<span>${safeEmoji}</span>`;

        slot.innerHTML = `
            <div class="seat-card flex flex-col items-center cursor-pointer" id="seat-${safeId}" data-action="open-profile" data-name="${safeName}" data-id="${safeId}" data-pid="${_stolEsc(safePid)}" title="${safeName}${safePid ? ' (ID ' + safePid + ')' : ''}">
                <div class="seat-avatar relative w-[62px] h-[62px] overflow-hidden bg-gradient-to-br ${safeColor} ${_stolEsc(avatarFrameCls)} ${isWinner ? "winner-ring" : ""} flex items-center justify-center text-3xl shadow-lg transition-all duration-300">
                    ${seatMedia}
                </div>
                <div class="seat-name -mt-[7px] relative z-20 max-w-[82px] text-center truncate transition-all duration-300">
                    ${_stolNickHtml(p)}
                </div>
            </div>
        `;
        frag.appendChild(slot);
    });

    table.appendChild(frag);
}

let _spinFinishTimer = null;

function spinBottle(forcedWinnerId, isRemote) {
    const gs = _getStolGS();
    const list = _getStolPlayersArr();
    if (gs.isSpinning) return;
    if (!isRemote && list.length < 2) {
        _stolToast("Stolda kamida 2 ta o'yinchi kerak!");
        return;
    }

    let winner = null;
    if (forcedWinnerId) {
        const target = String(forcedWinnerId);
        winner = list.find(p =>
            p && (
                String(p.id) === target ||
                (Number(p.pid) > 0 && ("p-" + p.pid) === target) ||
                (Number(p.pid) > 0 && String(p.pid) === target)
            )
        );
        // Masofadan kelgan g'olib ushbu mijozda topilmasa, boshqa random o'yinchini tanlamaymiz!
        if (!winner) {
            if (isRemote) return;
        }
    }
    if (!winner) {
        if (isRemote || list.length === 0) return;
        winner = list[Math.floor(Math.random() * list.length)];
    }

    const bottle = document.getElementById("bottle");
    if (!bottle) return;

    gs.isSpinning = true;
    gs.lastWinnerId = "";
    document.querySelectorAll(".seat-avatar.winner-ring").forEach(el => el.classList.remove("winner-ring"));
    bottle.classList.add("is-spinning");

    if (!isRemote && window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.broadcastSpin(winner);
    }

    const curRot = Number(gs.currentRotation) || 0;
    const curMod = ((curRot % 360) + 360) % 360;
    const delta = ((Number(winner.angle) || 0) - curMod + 360) % 360;
    gs.currentRotation = curRot + 360 * 5 + delta;
    bottle.style.transform = `rotate(${gs.currentRotation}deg)`;

    clearTimeout(_spinFinishTimer);
    _spinFinishTimer = setTimeout(() => {
        try {
            bottle.classList.remove("is-spinning");
            gs.lastWinnerId = String(winner.id || "");
            const winSeat = document.querySelector(`#seat-${_stolCssEscape(winner.id)} .seat-avatar`);
            if (winSeat) winSeat.classList.add("winner-ring");
            if (winner.stsMetrics) winner.stsMetrics.kiss = (Number(winner.stsMetrics.kiss) || 0) + 1;
            if (!isRemote) {
                const msgText = `🍾 Shisha "${winner.name}" ga to'xtadi! 💋`;
                if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                    window.ShishaOnline.sendChatMessage(msgText, true);
                    if (Number(winner.pid) > 0) window.ShishaOnline.recordStat(winner.pid, "kiss");
                } else if (typeof addChatMessage === "function") {
                    addChatMessage({ text: msgText, isSystem: true });
                }
                if (typeof scheduleSaveState === "function") try { scheduleSaveState(); } catch (_) {}
            }
        } finally {
            gs.isSpinning = false;
        }
    }, 4050);
}

;/* ===== js/05-chat/chat-render.js ===== */
"use strict";
// === Chat qatorlarini chizish va incremental append ===
        function buildChatRowElement(msg) {
            const maxLen = Math.max(10, Number(GAME_CONFIG.chatMaxLength) || 100);
            const row = document.createElement("div");
            if (msg.isSystem) {
                row.className = "chat-row-card chat-row-sys";
                row.innerHTML = `
                    <div class="w-8 h-8 rounded-md bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-base flex-shrink-0 border border-pink-300/50">🍾</div>
                    <div class="chat-row-divider"></div>
                    <div class="chat-row-body font-bold text-pink-100">${escapeHtml(String(msg.text || "").slice(0, maxLen + 40))}</div>
                `;
                return row;
            }
            const senderRec = findPlayerRecord(msg.sender);
            const safeSender = escapeHtml(msg.sender);
            const safeTarget = msg.target ? escapeHtml(msg.target) : "";
            const safeColor = safeGradientClass((senderRec && senderRec.color) || msg.color);
            const safeEmoji = escapeHtml((senderRec && senderRec.emoji) || msg.emoji || "🙂");
            const activeNickKey = senderRec ? syncNickFrameExpiry(senderRec) : "none";
            const nickFrameCls = getNickFrameCssClass(activeNickKey);
            const nickObj = senderRec ? getNickFrameByKey(activeNickKey) : null;
            const nickBadge = (nickObj && nickObj.badge) ? `${escapeHtml(nickObj.badge)} ` : "";
            const fObj = senderRec ? getTableFrameByKey(senderRec.tableFrame || "none") : null;
            const avatarFrameCls = fObj ? `${fObj.cls} ${fObj.anim || ""}` : "border border-white/40";
            const avatarMedia = (senderRec && senderRec.customAvatar && isSafeImageSrc(senderRec.customAvatar))
                ? `<img src="${escapeHtml(senderRec.customAvatar)}" alt="${safeSender}" loading="lazy" decoding="async" class="w-full h-full object-cover" />`
                : safeEmoji;
            const targetBadge = safeTarget
                ? `<span class="text-pink-300 font-extrabold text-[10px]">→</span><button type="button" data-action="reply-player" data-name="${safeTarget}" class="px-1.5 py-[1px] rounded bg-cyan-500/20 border border-cyan-300/45 text-cyan-100 text-[9.5px] font-bold truncate max-w-[78px]">${safeTarget}</button>`
                : "";

            row.className = "chat-row-card";
            row.innerHTML = `
                <button type="button" data-action="open-profile" data-name="${safeSender}" class="relative w-8 h-8 rounded-md overflow-hidden bg-gradient-to-br ${safeColor} ${escapeHtml(avatarFrameCls)} flex items-center justify-center text-lg flex-shrink-0 active:scale-95 transition" title="${safeSender} profilini ko'rish">
                    ${avatarMedia}
                </button>
                <div class="chat-row-divider"></div>
                <div class="chat-row-body">
                    <button type="button" data-action="reply-player" data-name="${safeSender}" class="${escapeHtml(nickFrameCls)} truncate max-w-[92px] active:scale-95 transition">
                        <span class="truncate">${nickBadge}${safeSender}</span>
                    </button>
                    ${targetBadge}
                    <span class="text-slate-100 break-words">${escapeHtml(String(msg.text || "").slice(0, maxLen))}</span>
                </div>
            `;
            return row;
        }

        function renderChat() {
            const list = document.getElementById("chat-list");
            if (!list) return;
            const frag = document.createDocumentFragment();
            chatMessages.forEach(msg => {
                if (!msg.isSystem) {
                    const rec = findPlayerRecord(msg.sender);
                    if (rec && rec.isBlocked) return;
                }
                frag.appendChild(buildChatRowElement(msg));
            });
            list.innerHTML = "";
            list.appendChild(frag);
            list.scrollTop = list.scrollHeight;
        }

        function resetChatOnEmptyTable() {
            chatMessages = [];
            const list = document.getElementById("chat-list");
            if (list) list.innerHTML = "";
            showToast("Stolda odam qolmadi — chat tozalandi");
        }

        function addChatMessage(msg) {
            const maxHist = Math.max(8, Math.min(100, Number(GAME_CONFIG.chatHistoryMax) || 24));
            chatMessages.push(msg);
            const list = document.getElementById("chat-list");
            if (chatMessages.length > maxHist) {
                chatMessages = chatMessages.slice(-maxHist);
                if (list) {
                    while (list.children.length >= maxHist && list.firstChild) list.removeChild(list.firstChild);
                }
            }
            if (list) {
                const blocked = !msg.isSystem && (() => { const r = findPlayerRecord(msg.sender); return r && r.isBlocked; })();
                if (!blocked) {
                    list.appendChild(buildChatRowElement(msg));
                    list.scrollTop = list.scrollHeight;
                }
            }
        }

        function replyToPlayer(name) {
            const input = document.getElementById("chat-input");
            if (!input) return;
            input.value = `@${String(name ?? "")} `;
            input.focus();
        }

;/* ===== js/06-profil/profil-modal.js ===== */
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
    const key = window.__SHISHA_AUTH_KEY;
    const av = String((rec && rec.customAvatar) || "");
    if (window.sb && key && /^(data:image|https:)/.test(av) && av.length <= 120000) {
        window.sb.rpc("shisha_set_avatar", { p_auth_key: key, p_avatar: av }).then(r => {
            if (r && r.error && typeof showToast === "function") showToast("Rasm serverga saqlanmadi");
        });
    }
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
    set("modal-stat-kick-count", Number(rec.likes555) || 0); set("modal-stat-kick-rank", `#${m.kickRank || 999} reyting`); tog("modal-stat-kick-top", (m.kickRank || 999) > 10);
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

;/* ===== js/06-profil/profil-ramka-dokon.js ===== */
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

function saveFramesToServer(me) {
    const key = window.__SHISHA_AUTH_KEY;
    if (!window.sb || !key) return;
    const frames = {};
    if (me.ownedBg) frames.ownedBg = me.ownedBg;
    UNIFIED_FRAME_CATS.forEach(c => {
        [c.field, c.expField, c.ownedField].forEach(f => { if (me[f] !== undefined) frames[f] = me[f]; });
    });
    window.sb.rpc("shisha_set_frames", { p_auth_key: key, p_frames: frames }).then(r => {
        if (r && r.error && typeof showToast === "function") showToast("Ramka serverga saqlanmadi");
    });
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
    saveFramesToServer(me);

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

;/* ===== js/06-profil/shaxsiy-profil-dm.js ===== */
"use strict";
// === Shaxsiy chat (DM) va Bon berish oynasi ===

function _dmTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function _safeGetDailyBonUsed() {
    if (typeof getDailyBonUsed === "function") {
        try { return Math.max(0, Number(getDailyBonUsed()) || 0); } catch (_) {}
    }
    try {
        const raw = localStorage.getItem("shisha_daily_bon_" + _dmTodayKey());
        return Math.max(0, Number(raw) || 0);
    } catch (_) {
        const st = _pfGetState();
        return Math.max(0, Number(st.dailyBonGiven) || 0);
    }
}

function _safeAddDailyBonUsed(amt) {
    if (typeof addDailyBonUsed === "function") {
        try { addDailyBonUsed(amt); return; } catch (_) {}
    }
    const next = _safeGetDailyBonUsed() + Number(amt || 0);
    try {
        localStorage.setItem("shisha_daily_bon_" + _dmTodayKey(), String(next));
    } catch (_) {
        _pfGetState().dailyBonGiven = next;
    }
}

function ensureDmStore(name) {
    const st = _pfGetState();
    if (!st.dmThreads || typeof st.dmThreads !== "object") st.dmThreads = {};
    const key = name || "unknown";
    if (!Array.isArray(st.dmThreads[key])) {
        st.dmThreads[key] = [];
    }
    return st.dmThreads[key];
}

function openDmModal(rec) {
    if (!rec || !rec.name) return;
    const st = _pfGetState();
    st.activeDmTarget = rec.name;
    ensureDmStore(rec.name);
    const modal = document.getElementById("dm-chat-modal");
    const title = document.getElementById("dm-target-name");
    const av = document.getElementById("dm-target-emoji");
    if (title) title.textContent = rec.name;
    if (av) {
        av.className = `w-8 h-8 rounded-full bg-gradient-to-br ${_pfSafeGrad(rec.color)} border border-white/40 flex items-center justify-center text-base flex-shrink-0 overflow-hidden`;
        if (rec.customAvatar && _pfIsSafeImg(rec.customAvatar)) {
            av.innerHTML = `<img src="${_pfEsc(rec.customAvatar)}" alt="" class="w-full h-full object-cover" />`;
        } else {
            av.textContent = rec.emoji || "🙂";
        }
    }
    renderDmMessages();
    if (modal) modal.classList.remove("hidden");
    const inp = document.getElementById("dm-chat-input");
    if (inp) setTimeout(() => inp.focus(), 60);
}

function closeDmModal() {
    const modal = document.getElementById("dm-chat-modal");
    if (modal) modal.classList.add("hidden");
}

function renderDmMessages() {
    const box = document.getElementById("dm-messages-list");
    if (!box) return;
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const target = st.activeDmTarget;
    if (!target) {
        box.innerHTML = `<div class="text-center text-[11px] text-slate-400 py-8">Xabar yozish uchun o'yinchini tanlang</div>`;
        return;
    }
    const list = ensureDmStore(target);
    if (!list.length) {
        box.innerHTML = `<div class="text-center text-[11px] text-slate-400 py-8">Hali xabar yo'q. Birinchi bo'lib yozing!</div>`;
        return;
    }
    box.innerHTML = list.map(m => {
        const sender = m.sender || m.from || "";
        const mine = sender === me.name || sender === "Siz";
        return `
            <div class="flex ${mine ? "justify-end" : "justify-start"}">
                <div class="max-w-[82%] px-2.5 py-1.5 rounded-xl text-[11px] leading-snug ${mine ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white" : "bg-white/10 text-slate-100 border border-white/10"}">
                    <div>${_pfEsc(m.text)}</div>
                    <div class="text-[8.5px] opacity-70 mt-0.5 text-right">${_pfEsc(m.time || "")}</div>
                </div>
            </div>
        `;
    }).join("");
    box.scrollTop = box.scrollHeight;
}

let _lastDmSentMs = 0;

function sendDmMessage(event) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    const nowMs = Date.now();
    if (nowMs - _lastDmSentMs < 300) return;

    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const target = st.activeDmTarget;
    if (!target) { _pfToast("Avval suhbatdoshni tanlang!"); return; }

    const inp = document.getElementById("dm-chat-input");
    if (!inp) return;
    const maxLen = Math.max(10, Number((typeof GAME_CONFIG !== "undefined" && GAME_CONFIG && GAME_CONFIG.chatMaxLength) || 100));
    const txt = inp.value.trim().slice(0, maxLen);
    if (!txt) return;

    _lastDmSentMs = nowMs;
    const now = new Date();
    const msg = { sender: me.name, text: txt, time: now.toTimeString().slice(0, 5), ts: nowMs };
    const store = ensureDmStore(target);
    store.push(msg);
    inp.value = "";
    if (store.length > 60) store.splice(0, store.length - 60);
    _pfSave();
    renderDmMessages();

    // Real-time online yetkazish
    try {
        if (window.ShishaSync && typeof window.ShishaSync.sendDm === "function") {
            window.ShishaSync.sendDm(target, msg);
        }
    } catch (err) {
        console.warn("ShishaSync sendDm warning:", err);
    }
}

// Boshqa onlayn o'yinchidan kelgan DM ni qabul qilish uchun hook
window.__receiveIncomingDm = function (fromName, msgObj) {
    if (!fromName || !msgObj || !msgObj.text) return;
    const store = ensureDmStore(fromName);
    store.push({
        sender: fromName,
        text: String(msgObj.text).slice(0, 200),
        time: msgObj.time || new Date().toTimeString().slice(0, 5),
        ts: msgObj.ts || Date.now()
    });
    if (store.length > 60) store.splice(0, store.length - 60);
    _pfSave();

    const st = _pfGetState();
    const modal = document.getElementById("dm-chat-modal");
    if (modal && !modal.classList.contains("hidden") && st.activeDmTarget === fromName) {
        renderDmMessages();
    } else {
        _pfToast(`💬 ${fromName}: ${String(msgObj.text).slice(0, 32)}`);
    }
};

function openGiftBonModal(rec) {
    const st = _pfGetState();
    if (_pfIsSelf(rec) && !st.isAdmin) {
        _pfToast("O'zingizga bon yubora olmaysiz!");
        return;
    }
    const used = _safeGetDailyBonUsed();
    const cfg = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) ? GAME_CONFIG : {};
    const limit = Math.max(0, Number(cfg.dailyBonLimit) || 10000);
    const pct = Math.max(1, Math.min(100, Number(cfg.bonReceivePercent) || 50));
    const remaining = Math.max(0, limit - used);
    const minAmt = pct === 50 ? 2 : 1;
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    title.textContent = `♥️ Bon berish — ${rec.name}`;
    body.innerHTML = `
        <div class="space-y-2.5 text-xs">
            <div class="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-100 leading-relaxed">
                Sizdan yechilgan bonning <strong>${pct}%</strong> qismi <strong>${_pfEsc(rec.name)}</strong> hisobiga o'tadi.
                ${pct === 50 ? "Faqat juft son kiriting (masalan: 10 → 5)." : ""}
                <div class="mt-1 text-[10.5px] text-amber-200 font-bold">Kunlik limit: ${used} / ${limit} (Qoldi: ${remaining} ♥️)</div>
            </div>
            ${remaining < minAmt
                ? `<div class="p-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-100 font-bold text-center">Bugungi kunlik limit tugadi</div>`
                : `<input id="gift-bon-amount" type="number" min="${minAmt}" max="${remaining}" step="${pct === 50 ? "2" : "1"}" placeholder="Miqdor kiriting..." class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white font-bold outline-none">`
            }
            <div id="gift-bon-preview" class="text-[10.5px] text-cyan-200 font-bold"></div>
            <div class="flex gap-2">
                <button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-white/10 text-slate-200 font-bold">Bekor</button>
                <button type="button" ${remaining < minAmt ? "disabled" : ""} data-action="confirm-gift-bon" data-name="${_pfEsc(rec.name)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-extrabold disabled:opacity-40">Yuborish</button>
            </div>
        </div>
    `;
    modal.classList.remove("hidden");
    const amtEl = document.getElementById("gift-bon-amount");
    const prevEl = document.getElementById("gift-bon-preview");
    if (amtEl && prevEl) {
        amtEl.addEventListener("input", () => {
            const v = Math.floor(Number(amtEl.value) || 0);
            prevEl.textContent = v > 0 ? `Sizdan: -${v} ♥️ • ${rec.name} ga: +${Math.floor(v * pct / 100)} ♥️` : "";
        });
    }
}

function confirmGiftBon(targetName) {
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(targetName);
    if (_pfIsSelf(rec) && !st.isAdmin) { _pfToast("O'zingizga bon yubora olmaysiz!"); return; }
    const inp = document.getElementById("gift-bon-amount");
    const raw = Number(inp ? inp.value : 0);
    const cfg = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) ? GAME_CONFIG : {};
    const pct = Math.max(1, Math.min(100, Number(cfg.bonReceivePercent) || 50));
    const minAmt = pct === 50 ? 2 : 1;

    if (!Number.isInteger(raw) || raw < minAmt) { _pfToast(`Kamida ${minAmt} butun son kiriting!`); return; }
    if (pct === 50 && raw % 2 !== 0) { _pfToast("50% qoidada faqat juft son kiriting (masalan: 10)!"); return; }
    const limit = Math.max(0, Number(cfg.dailyBonLimit) || 10000);
    const used = _safeGetDailyBonUsed();
    if (used + raw > limit) { _pfToast(`Kunlik limit (${limit}) dan oshib ketdi!`); return; }
    if ((Number(me.hearts) || 0) < raw) { _pfToast(`Yetarli ♥️ yo'q! Balans: ${Number(me.hearts) || 0}`); return; }
    const received = Math.floor(raw * pct / 100);
    if (received <= 0) { _pfToast("Yuborish miqdori juda kichik!"); return; }

    me.hearts = (Number(me.hearts) || 0) - raw;
    rec.hearts = (Number(rec.hearts) || 0) + received;
    rec.gifts = (Number(rec.gifts) || 0) + received;
    _safeAddDailyBonUsed(raw);
    _pfSyncAcrossRefs(rec, rec.name);
    if (typeof syncBalanceUI === "function") syncBalanceUI();
    _pfSave();
    _pfSyncProfileCloud(me, me.name);

    try {
        if (window.ShishaSync && typeof window.ShishaSync.sendBonGift === "function") {
            window.ShishaSync.sendBonGift(rec, raw, received);
        }
    } catch (err) {
        console.warn("ShishaSync sendBonGift warning:", err);
    }

    if (typeof addChatMessage === "function") {
        addChatMessage({ text: `♥️ ${me.name} → ${rec.name} ga ${received} bon yubordi (-${raw} ♥️)!`, isSystem: true });
    }
    _safeCloseFeatureModal();
    _pfToast(`✅ ${rec.name} ga +${received} ♥️ o'tdi!`);
}

;/* ===== js/06-profil/profil-sozlamalari.js ===== */
"use strict";
// === Xavfsiz rasm yuklash, profil sozlamalari, ism o'zgartirish, muzika sovg'a ===

const _FALLBACK_MUSIC_TRACKS = [
    "Yulduz Usmonova — Sog'indingmi?",
    "Jasur Umirov — Kumushim",
    "Ozodbek Nazarbekov — Mendirman o'sha",
    "Shohruhxon — Yulduzlar",
    "Eldido — Seni deb"
];

function handleSafeImageUpload(file, callback) {
    if (!file) return;
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(String(file.type || "").toLowerCase())) {
        _pfToast("❌ Faqat JPG, PNG yoki WebP rasm ruxsat etiladi!");
        return;
    }
    if (file.size > 8 * 1024 * 1024) {
        _pfToast("❌ Rasm hajmi 8 MB dan kichik bo'lsin!");
        return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            // Telefon va onlayn sinxron uchun ixcham 360px JPEG
            const maxDim = 360;
            let w = img.naturalWidth || img.width;
            let h = img.naturalHeight || img.height;
            if (!w || !h) { _pfToast("Rasm o'qib bo'lmadi!"); return; }
            if (w > maxDim || h > maxDim) {
                const scale = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * scale);
                h = Math.round(h * scale);
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#18102e";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const compressed = canvas.toDataURL("image/jpeg", 0.72);
            callback(compressed);
        };
        img.onerror = function () { _pfToast("Rasm formati xato!"); };
        img.src = e.target.result;
    };
    reader.onerror = function () { _pfToast("Fayl o'qishda xatolik!"); };
    reader.readAsDataURL(file);
}

function openProfileSettingsModal(rec) {
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Faqat o'z profilingizni sozlashingiz mumkin!"); return; }
    const st = _pfGetState();
    st._pendingGalleryAvatar = "";
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    const previewSrc = (rec.customAvatar && _pfIsSafeImg(rec.customAvatar))
        ? rec.customAvatar
        : (rec.banner && _pfIsSafeImg(rec.banner))
            ? rec.banner
            : `https://placehold.co/320x200/261248/f472b6?text=${encodeURIComponent(rec.name)}`;

    title.textContent = `⚙️ Profil Sozlamalari — ${rec.name}`;
    body.innerHTML = `
        <div class="space-y-2.5 text-xs">
            <div class="flex items-center gap-2.5 p-2 rounded-xl bg-white/5 border border-white/10">
                <img id="settings-avatar-preview" src="${_pfEsc(previewSrc)}" alt="" class="w-12 h-12 rounded-xl object-cover border border-pink-400/50" />
                <label class="flex-1 py-2 px-3 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 text-center font-bold cursor-pointer active:scale-95 transition">
                    📷 Galereyadan rasm
                    <input id="settings-gallery-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
                </label>
            </div>
            <div>
                <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Nik (ism)</label>
                <input id="set-prof-nick" type="text" maxlength="20" value="${_pfEsc(rec.name)}" class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-1.5 text-white outline-none">
            </div>
            <div class="grid grid-cols-2 gap-2">
                <div>
                    <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Yosh</label>
                    <input id="set-prof-age" type="number" min="12" max="99" value="${_pfEsc(rec.age || 21)}" class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-1.5 text-white outline-none">
                </div>
                <div>
                    <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Jinsi</label>
                    <select id="set-prof-gender" class="adm-input w-full bg-slate-900 border border-white/20 rounded-xl px-2.5 py-1.5 text-white outline-none">
                        <option value="Ayol" ${rec.gender === "Ayol" ? "selected" : ""}>Ayol</option>
                        <option value="Erkak" ${rec.gender === "Erkak" ? "selected" : ""}>Erkak</option>
                    </select>
                </div>
            </div>
            <div>
                <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Davlat</label>
                <input id="set-prof-country" type="text" maxlength="28" value="${_pfEsc(rec.country || "O'zbekiston")}" class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-1.5 text-white outline-none">
            </div>
            <div>
                <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Maqola / qisqa iqtibos</label>
                <input id="set-prof-quote" type="text" maxlength="90" value="${_pfEsc(rec.quote || "")}" placeholder="Profil rasmi ostida ko'rinadi..." class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-1.5 text-white outline-none">
            </div>
            <div class="flex gap-2 pt-1">
                <button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-white/10 text-slate-200 font-bold">Bekor</button>
                <button type="button" data-action="save-profile-settings" data-name="${_pfEsc(rec.name)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 text-white font-extrabold">Saqlash</button>
            </div>
        </div>
    `;
    modal.classList.remove("hidden");

    const fileEl = document.getElementById("settings-gallery-file");
    if (fileEl) {
        fileEl.addEventListener("change", (ev) => {
            const f = ev.target && ev.target.files ? ev.target.files[0] : null;
            handleSafeImageUpload(f, (dataUrl) => {
                st._pendingGalleryAvatar = dataUrl;
                const prev = document.getElementById("settings-avatar-preview");
                if (prev) prev.src = dataUrl;
                _pfToast("Rasm siqildi — Saqlashni bosing");
            });
        });
    }
}

function propagatePlayerRename(oldName, newName) {
    if (!oldName || !newName || oldName === newName) return;
    const st = _pfGetState();
    const me = _pfGetCurrentUser();

    _pfAllPlayerPools().forEach(arr => {
        arr.forEach(p => {
            if (!p) return;
            if (p.uxajHolder === oldName) p.uxajHolder = newName;
            if (Array.isArray(p.friends)) p.friends = p.friends.map(f => f === oldName ? newName : f);
        });
    });

    if (me.name === oldName) me.name = newName;
    if (me.uxajHolder === oldName) me.uxajHolder = newName;
    if (Array.isArray(me.friends)) me.friends = me.friends.map(f => f === oldName ? newName : f);

    if (st.dmThreads && st.dmThreads[oldName] && !st.dmThreads[newName]) {
        st.dmThreads[newName] = st.dmThreads[oldName];
        delete st.dmThreads[oldName];
    }
    if (st._tempProfiles && st._tempProfiles[oldName] && !st._tempProfiles[newName]) {
        st._tempProfiles[newName] = st._tempProfiles[oldName];
        delete st._tempProfiles[oldName];
    }
    if (st.activeDmTarget === oldName) st.activeDmTarget = newName;
    if (st.activeMusicOwner === oldName) st.activeMusicOwner = newName;
    if (typeof chatMessages !== "undefined" && Array.isArray(chatMessages)) {
        chatMessages.forEach(m => {
            if (!m) return;
            if (m.sender === oldName) m.sender = newName;
            if (m.target === oldName) m.target = newName;
        });
    }
    if (st.activeProfileName === oldName) st.activeProfileName = newName;
}

function saveProfileSettings(oldName) {
    const st = _pfGetState();
    const rec = getProfileRecord(oldName);
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Ruxsat yo'q!"); return; }

    const nickEl = document.getElementById("set-prof-nick");
    const ageEl = document.getElementById("set-prof-age");
    const genderEl = document.getElementById("set-prof-gender");
    const countryEl = document.getElementById("set-prof-country");
    const quoteEl = document.getElementById("set-prof-quote");

    const newNick = (nickEl ? nickEl.value.trim() : rec.name).slice(0, 20);
    if (!newNick) { _pfToast("Nik bo'sh bo'lmasin!"); return; }
    if (newNick !== oldName) {
        const clash = findPlayerRecord(newNick);
        if (clash && clash !== rec && !(_pfIsSelf(clash) && _pfIsSelf(rec))) {
            _pfToast("Bu nik band! Boshqa nik yozing.");
            return;
        }
    }

    rec.name = newNick;
    rec.age = Math.max(12, Math.min(99, Number(ageEl ? ageEl.value : rec.age) || 21));
    if (genderEl) rec.gender = genderEl.value;
    if (countryEl) rec.country = countryEl.value.trim().slice(0, 28) || "O'zbekiston";
    if (quoteEl) rec.quote = quoteEl.value.trim().slice(0, 90);
    if (st._pendingGalleryAvatar) {
        rec.customAvatar = st._pendingGalleryAvatar;
        rec.banner = st._pendingGalleryAvatar;
        st._pendingGalleryAvatar = "";
    }

    propagatePlayerRename(oldName, newNick);
    _pfSyncAcrossRefs(rec, oldName);

    const nObj = typeof getNickFrameByKey === "function" && typeof syncNickFrameExpiry === "function"
        ? getNickFrameByKey(syncNickFrameExpiry(rec))
        : null;
    const nameEl = document.getElementById("modal-name");
    if (nameEl) nameEl.textContent = (nObj && nObj.badge ? nObj.badge + " " : "") + rec.name;
    const ageBox = document.getElementById("modal-age");
    if (ageBox) ageBox.textContent = `🎂 ${rec.age} yosh`;
    const cBox = document.getElementById("modal-country");
    if (cBox) cBox.textContent = `🌍 ${rec.country}`;
    const qBox = document.getElementById("modal-quote");
    if (qBox) qBox.textContent = rec.quote || "";
    const bImg = document.getElementById("modal-banner-img");
    if (bImg && rec.customAvatar && _pfIsSafeImg(rec.customAvatar)) bImg.src = rec.customAvatar;

    _pfSave();
    _pfSyncProfileCloud(rec, oldName);
    if (typeof renderPlayers === "function") renderPlayers();
    if (typeof renderChat === "function") renderChat();
    _safeCloseFeatureModal();
    _pfToast("✅ Profil sozlamalari saqlandi!");
}

function openMusicDedicateModal(rec) {
    const cfgTracks = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG && Array.isArray(GAME_CONFIG.musicTracks) && GAME_CONFIG.musicTracks.length)
        ? GAME_CONFIG.musicTracks
        : ((typeof DEFAULT_CONFIG !== "undefined" && DEFAULT_CONFIG && Array.isArray(DEFAULT_CONFIG.musicTracks) && DEFAULT_CONFIG.musicTracks.length)
            ? DEFAULT_CONFIG.musicTracks
            : _FALLBACK_MUSIC_TRACKS);

    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    title.textContent = `🎵 Muzika yuborish — ${rec.name}`;
    body.innerHTML = `
        <div class="space-y-2 text-xs">
            ${cfgTracks.map(t => `
                <button type="button" data-action="send-music-to" data-name="${_pfEsc(rec.name)}" data-track="${_pfEsc(t)}" class="w-full p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 flex items-center justify-between text-left active:scale-95 transition">
                    <span class="font-bold text-white truncate">🎶 ${_pfEsc(t)}</span>
                    <span class="text-[10px] font-extrabold text-purple-300 shrink-0 ml-2">Qo'yish</span>
                </button>
            `).join("")}
        </div>
    `;
    modal.classList.remove("hidden");
}

function sendMusicToPlayer(targetName, trackName) {
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    st.activeMusicOwner = targetName;
    st.activeMusicTrack = trackName;
    if (me.stsMetrics) me.stsMetrics.music = (Number(me.stsMetrics.music) || 0) + 1;
    const rec = getProfileRecord(targetName);
    if (rec && !_pfIsSelf(rec) && rec.stsMetrics) {
        rec.stsMetrics.music = (Number(rec.stsMetrics.music) || 0) + 1;
    }
    try {
        if (typeof triggerKlipBroadcast === "function") {
            triggerKlipBroadcast(trackName, me.name, "cassette");
        }
    } catch (err) {
        console.warn("triggerKlipBroadcast warning:", err);
    }
    try {
        if (window.ShishaSync && typeof window.ShishaSync.sendMusic === "function") {
            window.ShishaSync.sendMusic(targetName, trackName);
        }
    } catch (_) {}

    if (typeof addChatMessage === "function") {
        addChatMessage({ text: `🎵 ${me.name} ${targetName} ga "${trackName}" muzika sovg'a qildi!`, isSystem: true });
    }
    _pfSave();
    _safeCloseFeatureModal();
    _pfToast(`🎵 ${targetName} ga muzika qo'yildi!`);
}

;/* ===== js/03-stol/chiqarish-va-blok.js ===== */
"use strict";
// === Stoldan chiqarish ovoz berishi (kick vote) va bloklash (js/03-stol/chiqarish-va-blok.js) ===
// Tuzatishlar:
//   - Qidiruv ism bilan emas, birinchi navbatda pid / id bo'yicha amalga oshiriladi
//   - Bloklangan o'yinchilar localStorage'da saqlanadi (12 soniyalik yangilanishda o'chmaydi)
//   - Onlayn rejimda ovoz berish stol bo'yicha Realtime Broadcast bilan ulashiladi
//   - Chiqarilgan o'yinchi stoldan 2 daqiqa chetlatiladi va tizim xabari serverga yuboriladi

const _BLOCK_STORE_KEY = "shisha_blocked_players_v1";
let _kickVoteTimer = null;
let _kickListenerBound = false;

function _kickGS() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = {});
}

function _kickPlayersArr() {
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    if (Array.isArray(window.players)) return window.players;
    return [];
}

function _kickToast(msg) {
    if (typeof showToast === "function") try { showToast(msg); } catch (_) {}
}

function _kickAddSystemMsg(text) {
    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.sendChatMessage(text, true);
    } else if (typeof addChatMessage === "function") {
        addChatMessage({ text, isSystem: true });
    }
}

function _loadBlockedStore() {
    try {
        const raw = localStorage.getItem(_BLOCK_STORE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

function _saveBlockedStore(list) {
    try { localStorage.setItem(_BLOCK_STORE_KEY, JSON.stringify(Array.from(new Set(list)))); } catch (_) {}
}

function _blockKeysForRef(ref) {
    const keys = [];
    if (!ref) return keys;
    if (typeof ref === "string") {
        const clean = ref.trim();
        if (clean) keys.push("name:" + clean.toLowerCase());
        return keys;
    }
    const pid = Number(ref.pid || ref.player_id || 0);
    if (pid > 0) keys.push("pid:" + pid);
    const id = String(ref.id || "").trim();
    if (id && id !== "me" && id !== "guest") keys.push("id:" + id);
    // Faqat pid va id bo'lmasa ism bilan bloklaymiz (bir xil nikli boshqalarga tegmasligi uchun)
    if (!keys.length && ref.name) keys.push("name:" + String(ref.name).trim().toLowerCase());
    return keys;
}

window.isPlayerBlocked = function (ref) {
    const keys = _blockKeysForRef(ref);
    if (!keys.length) return false;
    const store = _loadBlockedStore();
    return keys.some(k => store.includes(k));
};

function _isProtectedAdmin(rec) {
    if (!rec) return false;
    return Number(rec.pid) === 1 || String(rec.id) === "admin-1" || String(rec.role) === "admin";
}

function _findPlayerRecord(targetName, targetId, targetPid) {
    const arr = _kickPlayersArr();
    const pid = Number(targetPid) || 0;
    const id = targetId ? String(targetId) : "";
    const name = targetName ? String(targetName) : "";

    let found = null;
    if (pid > 0) found = arr.find(p => p && Number(p.pid) === pid);
    if (!found && id) found = arr.find(p => p && String(p.id) === id);
    if (!found && name) found = arr.find(p => p && String(p.name) === name);
    if (found) return found;

    if (typeof getProfileRecord === "function" && name) {
        try {
            const rec = getProfileRecord(name);
            if (rec) return rec;
        } catch (_) {}
    }
    return { name: name || "O'yinchi", id: id || "", pid: pid };
}

function _myVoterKey() {
    const me = _kickGS().currentUser || {};
    if (Number(me.pid) > 0) return "pid:" + Number(me.pid);
    if (me.id) return "id:" + String(me.id);
    return "name:" + String(me.name || "me").toLowerCase();
}

function _updateKickModalUI(v) {
    const modal = document.getElementById("kick-vote-modal");
    const desc = document.getElementById("kick-vote-target-text");
    const stayEl = document.getElementById("kick-vote-stay-count");
    const outEl = document.getElementById("kick-vote-out-count");
    if (!v) {
        if (modal) modal.classList.add("hidden");
        return;
    }
    if (desc) desc.textContent = `"${v.target}" stoldan chiqarilsinmi?`;
    if (stayEl) stayEl.textContent = String(Number(v.stay) || 0);
    if (outEl) outEl.textContent = String(Number(v.out) || 0);
    if (modal) modal.classList.remove("hidden");
}

function _finalizeKickVote(fromRemoteResult) {
    clearTimeout(_kickVoteTimer);
    _kickVoteTimer = null;
    const gs = _kickGS();
    const v = gs.kickVote;
    const modal = document.getElementById("kick-vote-modal");
    if (modal) modal.classList.add("hidden");
    if (!v || v.finalized) return;
    v.finalized = true;

    const outCount = Number(v.out) || 0;
    const stayCount = Number(v.stay) || 0;
    const kicked = outCount > stayCount;
    const arr = _kickPlayersArr();
    const idx = arr.findIndex(p =>
        p && (
            (Number(v.targetPid) > 0 && Number(p.pid) === Number(v.targetPid)) ||
            (v.targetId && String(p.id) === String(v.targetId)) ||
            (!v.targetPid && !v.targetId && p.name === v.target)
        )
    );

    if (kicked) {
        const me = gs.currentUser || {};
        const isMeTarget = (Number(v.targetPid) > 0 && Number(me.pid) === Number(v.targetPid))
            || (v.targetId && String(me.id) === String(v.targetId))
            || (!v.targetPid && !v.targetId && me.name === v.target);

        if (idx !== -1 && !_isProtectedAdmin(arr[idx])) {
            arr.splice(idx, 1);
            if (typeof renderPlayers === "function") renderPlayers();
            if (typeof closeProfileModal === "function") try { closeProfileModal(); } catch (_) {}
            if (typeof scheduleSaveState === "function") try { scheduleSaveState(); } catch (_) {}
        }

        if (window.ShishaOnline && typeof window.ShishaOnline.markKickedOnTable === "function") {
            window.ShishaOnline.markKickedOnTable(v.tableNum || gs.activeTable || 1, v.targetPid, v.targetId, 120000);
        }

        if (me.stsMetrics && v.votedChoice === "out") {
            me.stsMetrics.kick = (Number(me.stsMetrics.kick) || 0) + 1;
        }

        if (!fromRemoteResult && v.isInitiator) {
            _kickAddSystemMsg(`⚖️ Ovoz berish yakuni: ${v.target} stoldan chiqarildi (${outCount}:${stayCount}).`);
            if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                window.ShishaOnline.broadcastEvent("kick_vote", {
                    type: "result",
                    voteId: v.voteId,
                    tableNum: v.tableNum,
                    target: v.target,
                    targetId: v.targetId,
                    targetPid: v.targetPid,
                    out: outCount,
                    stay: stayCount
                });
            }
        }

        if (isMeTarget) {
            _kickToast(`Siz Stol #${v.tableNum || gs.activeTable || 1} dan ovoz berish bilan chiqarildingiz!`);
            if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                const fallbackT = (Number(v.tableNum || gs.activeTable || 1) === 1) ? 2 : 1;
                setTimeout(() => { window.ShishaOnline.switchTable(fallbackT); }, 500);
            }
        } else {
            _kickToast(`${v.target} stoldan chiqarildi (${outCount}:${stayCount})!`);
        }
    } else {
        if (!fromRemoteResult && v.isInitiator) {
            _kickAddSystemMsg(`⚖️ Ovoz berish yakuni: ${v.target} stolda qoldi (${outCount}:${stayCount}).`);
            if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                window.ShishaOnline.broadcastEvent("kick_vote", {
                    type: "result",
                    voteId: v.voteId,
                    tableNum: v.tableNum,
                    target: v.target,
                    targetId: v.targetId,
                    targetPid: v.targetPid,
                    out: outCount,
                    stay: stayCount
                });
            }
        }
        _kickToast(`${v.target} stolda qoldi (${outCount}:${stayCount})!`);
    }

    gs.kickVote = null;
}

function _recalcAndMaybeFinish() {
    const v = _kickGS().kickVote;
    if (!v || v.finalized) return;
    _updateKickModalUI(v);
    const totalVotes = (Number(v.out) || 0) + (Number(v.stay) || 0);
    if (!v.isOnline) {
        setTimeout(() => _finalizeKickVote(false), 420);
        return;
    }
    const eligible = Math.max(1, _kickPlayersArr().length - 1);
    if (totalVotes >= eligible) {
        setTimeout(() => _finalizeKickVote(false), 420);
    }
}

function startKickVote(targetName, targetId, targetPid) {
    const rec = _findPlayerRecord(targetName, targetId, targetPid);
    if (_isProtectedAdmin(rec)) {
        _kickToast("ID 1 ni stoldan chiqarib bo'lmaydi!");
        return;
    }
    const gs = _kickGS();
    const isOnline = Boolean(window.ShishaOnline && window.ShishaOnline.isConnected());
    const tableNum = Number(gs.activeTable) || 1;
    const voteId = "kv_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);

    gs.kickVote = {
        voteId,
        tableNum,
        target: rec.name || targetName,
        targetId: String(rec.id || targetId || ""),
        targetPid: Number(rec.pid || targetPid || 0),
        out: 0,
        stay: 0,
        voted: false,
        votedChoice: "",
        voters: {},
        isOnline,
        isInitiator: true,
        finalized: false
    };

    _updateKickModalUI(gs.kickVote);

    if (isOnline) {
        window.ShishaOnline.broadcastEvent("kick_vote", {
            type: "start",
            voteId,
            tableNum,
            target: gs.kickVote.target,
            targetId: gs.kickVote.targetId,
            targetPid: gs.kickVote.targetPid
        });
        clearTimeout(_kickVoteTimer);
        _kickVoteTimer = setTimeout(() => _finalizeKickVote(false), 12000);
    }
}

function castKickVote(choice) {
    const gs = _kickGS();
    const v = gs.kickVote;
    const modal = document.getElementById("kick-vote-modal");
    if (!v || v.finalized || v.voted) {
        if (modal && !v) modal.classList.add("hidden");
        return;
    }
    const voterKey = _myVoterKey();
    if (v.voters && v.voters[voterKey]) return;

    const normalized = choice === "out" ? "out" : "stay";
    v.voted = true;
    v.votedChoice = normalized;
    if (!v.voters) v.voters = {};
    v.voters[voterKey] = normalized;
    if (normalized === "out") v.out += 1;
    else v.stay += 1;

    if (v.isOnline && window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.broadcastEvent("kick_vote", {
            type: "cast",
            voteId: v.voteId,
            voterKey,
            choice: normalized
        });
    }
    _recalcAndMaybeFinish();
}

function togglePlayerBlock(targetName, targetId, targetPid) {
    const rec = _findPlayerRecord(targetName, targetId, targetPid);
    if (_isProtectedAdmin(rec)) {
        _kickToast("ID 1 ni bloklab bo'lmaydi!");
        return;
    }
    const keys = _blockKeysForRef(rec);
    const store = _loadBlockedStore();
    const currentlyBlocked = keys.some(k => store.includes(k)) || Boolean(rec.isBlocked);
    const nextBlocked = !currentlyBlocked;

    let nextStore = store.filter(k => !keys.includes(k));
    if (nextBlocked) nextStore = nextStore.concat(keys);
    _saveBlockedStore(nextStore);

    rec.isBlocked = nextBlocked;
    _kickPlayersArr().forEach(p => {
        if (!p) return;
        const match = (Number(rec.pid) > 0 && Number(p.pid) === Number(rec.pid))
            || (rec.id && String(p.id) === String(rec.id))
            || (!rec.pid && !rec.id && p.name === rec.name);
        if (match) p.isBlocked = nextBlocked;
    });

    if (typeof scheduleSaveState === "function") try { scheduleSaveState(); } catch (_) {}
    if (typeof renderChat === "function") try { renderChat(); } catch (_) {}
    if (nextBlocked) {
        if (typeof closeProfileModal === "function") try { closeProfileModal(); } catch (_) {}
        _kickToast(`🚫 ${rec.name} bloklandi.`);
    } else {
        if (typeof selectProfileTopTab === "function") try { selectProfileTopTab(5); } catch (_) {}
        _kickToast(`✅ ${rec.name} blokdan ochildi.`);
    }
}

function _bindKickRealtimeListener() {
    if (_kickListenerBound) return;
    if (!window.ShishaOnline || typeof window.ShishaOnline.onTableEvent !== "function") return;
    _kickListenerBound = true;
    window.ShishaOnline.onTableEvent("kick_vote", (payload) => {
        if (!payload || !payload.type) return;
        const gs = _kickGS();

        if (payload.type === "start") {
            const myT = Number(gs.activeTable) || 1;
            if (payload.tableNum && Number(payload.tableNum) !== myT) return;
            const me = gs.currentUser || {};
            const isTargetMe = (Number(payload.targetPid) > 0 && Number(me.pid) === Number(payload.targetPid))
                || (payload.targetId && String(me.id) === String(payload.targetId));
            if (isTargetMe) {
                _kickToast(`⚖️ Sizni stoldan chiqarish bo'yicha ovoz berish boshlandi!`);
                return;
            }
            if (gs.kickVote && !gs.kickVote.finalized) return;
            gs.kickVote = {
                voteId: payload.voteId,
                tableNum: Number(payload.tableNum) || myT,
                target: String(payload.target || "O'yinchi"),
                targetId: String(payload.targetId || ""),
                targetPid: Number(payload.targetPid || 0),
                out: 0,
                stay: 0,
                voted: false,
                votedChoice: "",
                voters: {},
                isOnline: true,
                isInitiator: false,
                finalized: false
            };
            _updateKickModalUI(gs.kickVote);
            clearTimeout(_kickVoteTimer);
            _kickVoteTimer = setTimeout(() => _finalizeKickVote(true), 12500);
            return;
        }

        if (payload.type === "cast") {
            const v = gs.kickVote;
            if (!v || v.finalized || v.voteId !== payload.voteId) return;
            const vk = String(payload.voterKey || "");
            if (!vk || v.voters[vk]) return;
            v.voters[vk] = payload.choice === "out" ? "out" : "stay";
            if (v.voters[vk] === "out") v.out += 1;
            else v.stay += 1;
            _recalcAndMaybeFinish();
            return;
        }

        if (payload.type === "result") {
            const v = gs.kickVote;
            if (!v || v.voteId !== payload.voteId || v.finalized) return;
            v.out = Number(payload.out) || v.out;
            v.stay = Number(payload.stay) || v.stay;
            _finalizeKickVote(true);
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _bindKickRealtimeListener);
} else {
    _bindKickRealtimeListener();
}

;/* ===== js/06-profil/uxaj-va-qulflar.js ===== */
"use strict";
// === Uxaj, qulflar, 555, do'stlashish, harakatlar tarixi va action modali ===

const _UXAJ_HISTORY_KEY = "shisha_action_history_v1";

function _uxEsc(v) {
    if (typeof _pfEsc === "function") return _pfEsc(v);
    if (typeof escapeHtml === "function") return escapeHtml(v);
    return String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _uxTimeNow() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function _uxSafeCall(fnName, ...args) {
    try {
        const fn = window[fnName];
        if (typeof fn === "function") return fn(...args);
    } catch (err) {
        console.warn(`[uxaj-safe] ${fnName} err:`, err);
    }
    return undefined;
}

function _getHistoryStorageKey(rec) {
    return String((rec && (rec.pid || rec.id || rec.name)) || "default").toLowerCase();
}

function _loadActionHistory(rec) {
    if (!rec) return [];
    if (!Array.isArray(rec.history)) rec.history = [];
    try {
        const all = JSON.parse(localStorage.getItem(_UXAJ_HISTORY_KEY) || "{}");
        const saved = all[_getHistoryStorageKey(rec)];
        if (Array.isArray(saved) && saved.length > rec.history.length) {
            rec.history = saved.slice(0, 100);
        }
    } catch (_) {}
    return rec.history;
}

function _saveActionHistory(rec) {
    if (!rec || !Array.isArray(rec.history)) return;
    try {
        const all = JSON.parse(localStorage.getItem(_UXAJ_HISTORY_KEY) || "{}");
        all[_getHistoryStorageKey(rec)] = rec.history.slice(0, 100);
        localStorage.setItem(_UXAJ_HISTORY_KEY, JSON.stringify(all));
    } catch (_) {}
}

function _logProfileAction(rec, type, text, actorName) {
    if (!rec) return;
    _loadActionHistory(rec);
    const me = (typeof _pfGetCurrentUser === "function") ? _pfGetCurrentUser() : { name: "O'yinchi" };
    const entry = {
        type: String(type || "action"),
        actor: String(actorName || me.name || "O'yinchi"),
        target: String(rec.name || "O'yinchi"),
        text: String(text || ""),
        time: _uxTimeNow(),
        ts: Date.now()
    };
    rec.history.unshift(entry);
    if (rec.history.length > 100) rec.history = rec.history.slice(0, 100);
    _saveActionHistory(rec);
    return entry;
}

function closeUxajActionModal() {
    const el = document.getElementById("uxaj-action-modal");
    if (el) el.classList.add("hidden");
}

function _ensureUxajActionModal() {
    let el = document.getElementById("uxaj-action-modal");
    if (el) return el;
    el = document.createElement("div");
    el.id = "uxaj-action-modal";
    el.className = "fixed inset-0 z-[120] hidden flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm";
    el.innerHTML = `
      <div class="w-full max-w-[330px] rounded-2xl border border-pink-400/50 bg-gradient-to-b from-slate-900 via-indigo-950/95 to-slate-950 p-4 shadow-2xl text-white relative">
        <button type="button" id="uxaj-act-x" aria-label="Yopish" class="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 text-sm font-bold flex items-center justify-center active:scale-95 transition">✕</button>
        <div class="text-center pr-6 pl-6">
          <div id="uxaj-act-icon" class="text-3xl mb-1">💞</div>
          <h3 id="uxaj-act-title" class="text-sm font-extrabold text-pink-200">Uxaj harakati</h3>
          <p id="uxaj-act-msg" class="mt-1.5 text-xs text-slate-100 leading-relaxed"></p>
          <div id="uxaj-act-counter" class="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-400/40 text-[11px] font-extrabold text-pink-100"></div>
        </div>
        <div id="uxaj-act-log" class="mt-3 max-h-28 overflow-y-auto space-y-1 rounded-xl bg-black/35 border border-white/10 p-2 text-[10px] text-slate-300"></div>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <button type="button" id="uxaj-act-repeat" class="py-2 px-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white text-xs font-extrabold shadow-md active:scale-95 transition">
            💞 Yana olish
          </button>
          <button type="button" id="uxaj-act-close" class="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-xs font-bold active:scale-95 transition">
            Oynani yopish
          </button>
        </div>
      </div>
    `;
    el.addEventListener("click", (e) => {
        if (e.target === el) closeUxajActionModal();
    });
    document.body.appendChild(el);
    const xBtn = el.querySelector("#uxaj-act-x");
    const cBtn = el.querySelector("#uxaj-act-close");
    if (xBtn) xBtn.addEventListener("click", closeUxajActionModal);
    if (cBtn) cBtn.addEventListener("click", closeUxajActionModal);
    return el;
}

function openUxajActionModal(opts) {
    const o = opts || {};
    const el = _ensureUxajActionModal();
    const iconEl = el.querySelector("#uxaj-act-icon");
    const titleEl = el.querySelector("#uxaj-act-title");
    const msgEl = el.querySelector("#uxaj-act-msg");
    const cntEl = el.querySelector("#uxaj-act-counter");
    const logEl = el.querySelector("#uxaj-act-log");
    const repBtn = el.querySelector("#uxaj-act-repeat");

    if (iconEl) iconEl.textContent = o.icon || "💞";
    if (titleEl) titleEl.textContent = o.title || "Uxaj harakati";
    if (msgEl) msgEl.textContent = o.message || "";
    if (cntEl) {
        if (typeof o.count === "number") {
            cntEl.classList.remove("hidden");
            cntEl.textContent = `Jami: ${o.count}`;
        } else {
            cntEl.classList.add("hidden");
        }
    }
    if (logEl) {
        const list = Array.isArray(o.history) ? o.history.slice(0, 6) : [];
        if (list.length) {
            logEl.classList.remove("hidden");
            logEl.innerHTML = list.map(item =>
                `<div class="flex items-start justify-between gap-2 border-b border-white/5 pb-0.5 last:border-0 last:pb-0">
                    <span class="text-slate-200">${_uxEsc(item.text || "")}</span>
                    <span class="text-[9px] text-slate-400 flex-shrink-0">${_uxEsc(item.time || "")}</span>
                </div>`
            ).join("");
        } else {
            logEl.classList.add("hidden");
            logEl.innerHTML = "";
        }
    }
    if (repBtn) {
        const showRepeat = Boolean(o.showRepeat);
        repBtn.classList.toggle("hidden", !showRepeat);
        repBtn.textContent = o.repeatLabel || "💞 Yana olish";
        repBtn.onclick = () => {
            if (typeof o.onRepeat === "function") o.onRepeat();
        };
        const closeBtn = el.querySelector("#uxaj-act-close");
        if (closeBtn && closeBtn.parentElement) {
            closeBtn.parentElement.className = showRepeat ? "mt-3 grid grid-cols-2 gap-2" : "mt-3 grid grid-cols-1 gap-2";
        }
    }
    el.classList.remove("hidden");
}

function _getLockPrice(key, fallback) {
    try {
        if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG && GAME_CONFIG.lockPrices) {
            const v = Number(GAME_CONFIG.lockPrices[key]);
            if (Number.isFinite(v) && v >= 0) return v;
        }
    } catch (_) {}
    return fallback;
}

function openUxajHolderProfile() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!rec.uxajHolder || rec.uxajEmpty) { _pfToast("Hozircha I Love egasi yo'q!"); return; }
    _uxSafeCall("openProfileByName", rec.uxajHolder);
}

function declineUxajHolder() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Faqat profil egasi Otkaz qila oladi!"); return; }
    if (!rec.uxajHolder || rec.uxajEmpty) { _pfToast("Hozircha I Love egasi yo'q!"); return; }
    const old = rec.uxajHolder;
    rec.uxajHolder = null;
    rec.uxajEmpty = true;
    const msg = `💔 ${rec.name} "${old}" ning I Love juftligini bekor qildi.`;
    _logProfileAction(rec, "uxaj_decline", msg, rec.name);
    _pfSyncAcrossRefs(rec, rec.name);
    renderUxajAndLockBoxes(rec);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    if (typeof addChatMessage === "function") {
        addChatMessage({ text: msg, isSystem: true });
    }
    _pfToast(`"${old}" dan otkaz qilindi`);
    openUxajActionModal({
        icon: "💔",
        title: "Otkaz qilindi",
        message: `${rec.name} "${old}" dan I Love ni bekor qildi.`,
        count: Number(rec.likes555) || 0,
        showRepeat: false,
        history: rec.history
    });
}

// Eski HTML tugmalari bilan moslik
function toggleUxajEmpty() {
    declineUxajHolder();
}

function incrementProfile555() {
    const rec = getProfileRecord(_pfGetDefaultName());
    const me = _pfGetCurrentUser();

    // Bo'sh bo'lsa o'yinchi I Love o'rnini egallashi mumkin
    if (rec.uxajEmpty || !rec.uxajHolder) {
        if (rec.uxajLocked) { _pfToast("🔒 Bu profilda Uxaj qulflangan!"); return; }
        if (_pfIsSelf(rec)) { _pfToast("O'z profilingizga I Love olib bo'lmaydi!"); return; }
        rec.uxajHolder = me.name;
        rec.uxajEmpty = false;
        rec.likes555 = (Number(rec.likes555) || 0) + 1;
        if (!rec.stsMetrics) rec.stsMetrics = { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
        rec.stsMetrics.kick = (Number(rec.stsMetrics.kick) || 0) + 1;
        const msg = `💞 ${me.name} ${rec.name} dan Uxaj (I Love) oldi!`;
        _logProfileAction(rec, "uxaj_take", `${msg} (#${rec.likes555})`, me.name);
        _pfSyncAcrossRefs(rec, rec.name);
        renderUxajAndLockBoxes(rec);
        try { renderStatusFourMetrics(rec); } catch (_) {}
        _pfSave();
        _pfSyncProfileCloud(rec, rec.name);
        if (typeof addChatMessage === "function") {
            addChatMessage({ text: `${msg} (${rec.likes555})`, isSystem: true });
        }
        _pfToast(`💞 ${rec.name} ga I Love olindi! (${rec.likes555})`);
        openUxajActionModal({
            icon: "💞",
            title: "Uxaj olindi!",
            message: `${me.name} ${rec.name} ga Uxaj (I Love) oldi!`,
            count: rec.likes555,
            showRepeat: true,
            repeatLabel: `💞 Yana olish (${rec.likes555 + 1})`,
            onRepeat: incrementProfile555,
            history: rec.history
        });
        return;
    }

    const prevHolder = rec.uxajHolder;
    rec.likes555 = (Number(rec.likes555) || 0) + 1;
    if (!rec.stsMetrics) rec.stsMetrics = { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
    rec.stsMetrics.kick = (Number(rec.stsMetrics.kick) || 0) + 1;
    const c = document.getElementById("modal-555-count");
    const nxt = document.getElementById("modal-uxaj-next-count");
    if (c) c.textContent = String(rec.likes555);
    if (nxt) nxt.textContent = String(rec.likes555 + 1);
    const msg = `❤️ ${me.name} ${rec.name} ga I Love berdi! (Oldingi egasi: ${prevHolder})`;
    _logProfileAction(rec, "uxaj_like", `❤️ ${me.name} → ${rec.name} I Love (#${rec.likes555})`, me.name);
    _pfSyncAcrossRefs(rec, rec.name);
    try { renderStatusFourMetrics(rec); } catch (_) {}
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    if (typeof addChatMessage === "function") {
        addChatMessage({ text: `❤️ ${me.name} ${rec.name} ga I Love bosdi! (${rec.likes555})`, isSystem: true });
    }
    _pfToast(`❤️ 555 bosildi! Jami: ${rec.likes555}`);
    openUxajActionModal({
        icon: "❤️",
        title: "I Love yozildi!",
        message: `${me.name} ${rec.name} ga I Love bosdi! (Uxaj egasi: ${prevHolder})`,
        count: rec.likes555,
        showRepeat: true,
        repeatLabel: `❤️ Yana olish (${rec.likes555 + 1})`,
        onRepeat: incrementProfile555,
        history: rec.history
    });
}

function toggleProfileFriend() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (_pfIsSelf(rec)) { _pfToast("Bu o'zingizning profilingiz!"); return; }
    const me = _pfGetCurrentUser();
    if (!Array.isArray(me.friends)) me.friends = [];
    const currentlyFriend = _pfIsFriend(rec);
    const nextState = !currentlyFriend;

    rec.isFriend = nextState;
    if (nextState) {
        if (!me.friends.includes(rec.name)) me.friends.push(rec.name);
        if (Array.isArray(rec.friends) && !rec.friends.includes(me.name)) rec.friends.push(me.name);
    } else {
        me.friends = me.friends.filter(f => f !== rec.name);
        if (Array.isArray(rec.friends)) rec.friends = rec.friends.filter(f => f !== me.name);
    }

    const logText = nextState
        ? `🤝 ${me.name} va ${rec.name} do'stlashdi.`
        : `👋 ${me.name} ${rec.name} ni do'stlikdan chiqardi.`;
    _logProfileAction(rec, nextState ? "friend_add" : "friend_remove", logText, me.name);

    const lbl = document.getElementById("profile-friend-label");
    if (lbl) lbl.textContent = nextState ? "Do'st ✓" : "Do'stlashish";
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(me, me.name);
    _pfSyncProfileCloud(rec, rec.name);
    _pfToast(nextState ? `✅ ${rec.name} bilan do'stlashdingiz!` : `Do'stlikdan chiqarildi: ${rec.name}`);
}

function selectProfileSubTab(tabNum) {
    const st = _pfGetState();
    const num = Number(tabNum) || 1;
    const rec = getProfileRecord(_pfGetDefaultName());

    const highlight = (activeNum) => {
        st.activeProfileSubTab = activeNum;
        document.querySelectorAll("#profile-subtabs .profile-subtab-btn").forEach(btn => {
            btn.classList.toggle("active", Number(btn.dataset.subtab) === activeNum);
        });
    };

    if (num === 1) {
        highlight(1);
        toggleProfileFriend();
    } else if (num === 2) {
        if (_pfIsSelf(rec) && !st.isAdmin) {
            _pfToast("O'zingizga shaxsiy xabar yozib bo'lmaydi!");
            return;
        }
        if (!_pfIsFriend(rec) && !st.isAdmin && !_pfIsSelf(rec)) {
            _pfToast("🔒 Shaxsiy xabar yozish uchun avval Do'stlashish tugmasini bosing!");
            return;
        }
        highlight(2);
        if (typeof openDmModal === "function") openDmModal(rec);
    } else if (num === 3) {
        highlight(3);
        if (typeof openGiftBonModal === "function") openGiftBonModal(rec);
    } else if (num === 4) {
        if (!_pfCanEdit(rec)) {
            _pfToast("🔒 Faqat o'z profilingizni sozlashingiz mumkin!");
            return;
        }
        highlight(4);
        if (typeof openProfileSettingsModal === "function") openProfileSettingsModal(rec);
    } else if (num === 5) {
        highlight(5);
        window.__ytDedicateTarget = rec && rec.name ? rec.name : "";
        if (typeof openYtMusicModal === "function") {
            openYtMusicModal("popular");
            if (window.__ytDedicateTarget) _pfToast(`🎵 ${window.__ytDedicateTarget} uchun YouTube klip tanlang`);
        } else if (typeof openMusicDedicateModal === "function") {
            openMusicDedicateModal(rec);
        }
    }
}

function renderUxajAndLockBoxes(rec) {
    _loadActionHistory(rec);
    const miniAv = document.getElementById("modal-mini-avatar");
    const uxajTitle = document.getElementById("modal-uxaj-title");
    const holderName = document.getElementById("modal-uxaj-holder");
    const rankEl = document.getElementById("modal-uxaj-rank");
    const otkazBtn = document.getElementById("modal-uxaj-otkaz-btn");
    const btnTake = document.getElementById("btn-take-uxaj");
    const btnLabel = document.getElementById("modal-uxaj-btn-label");
    const nextCount = document.getElementById("modal-uxaj-next-count");
    const likes555 = document.getElementById("modal-555-count");
    const btnUxaj = document.getElementById("btn-lock-uxaj");
    const lblUxaj = document.getElementById("lbl-lock-uxaj");
    const btnKiss = document.getElementById("btn-lock-kiss");
    const lblKiss = document.getElementById("lbl-lock-kiss");
    const uPrice = _getLockPrice("uxajLock", 30);
    const kPrice = _getLockPrice("kissBlock", 25);
    const baseCount = Number(rec.likes555) || 0;

    if (rec.uxajEmpty || !rec.uxajHolder) {
        if (miniAv) {
            miniAv.className = "w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/15 flex items-center justify-center text-2xl font-extrabold text-slate-400 flex-shrink-0 shadow-md transition-all duration-300 active:scale-95 overflow-hidden";
            miniAv.textContent = rec.uxajLocked ? "🔒" : "🤍";
            miniAv.title = rec.uxajLocked ? "Uxaj qulflangan" : "I Love olish uchun bosing";
        }
        if (uxajTitle) uxajTitle.textContent = rec.uxajLocked ? "Qulflangan" : "Bo'sh";
        if (holderName) holderName.textContent = "";
        if (rankEl) rankEl.textContent = rec.uxajLocked ? "Egasi qulflagan" : "Hozircha egasi yo'q";
        if (otkazBtn) otkazBtn.classList.add("hidden");
        if (btnTake) btnTake.classList.remove("opacity-60");
        if (btnLabel) btnLabel.textContent = rec.uxajLocked ? "🔒 Yopiq" : "I Love olish";
    } else {
        const hObj = findPlayerRecord(rec.uxajHolder);
        if (miniAv) {
            const grad = hObj ? _pfSafeGrad(hObj.color) : "from-emerald-900 to-slate-900";
            miniAv.className = `w-14 h-14 rounded-2xl bg-gradient-to-br ${grad} border border-emerald-400/40 flex items-center justify-center text-2xl font-extrabold text-white flex-shrink-0 shadow-md transition-all duration-300 active:scale-95 overflow-hidden`;
            if (hObj && hObj.customAvatar && _pfIsSafeImg(hObj.customAvatar)) {
                miniAv.innerHTML = `<img src="${_pfEsc(hObj.customAvatar)}" alt="" class="w-full h-full object-cover" />`;
            } else {
                miniAv.textContent = hObj ? (hObj.emoji || "💕") : "💕";
            }
            miniAv.title = `${rec.uxajHolder} profilini ochish`;
        }
        if (uxajTitle) uxajTitle.textContent = "I Love ";
        if (holderName) holderName.textContent = rec.uxajHolder;
        if (rankEl) rankEl.textContent = (hObj && hObj.rank) ? `${hObj.rank} reyting` : "";
        if (otkazBtn) otkazBtn.classList.toggle("hidden", !_pfCanEdit(rec));
        if (btnTake) btnTake.classList.remove("opacity-60");
        if (btnLabel) btnLabel.textContent = "I Love";
    }

    if (likes555) likes555.textContent = String(baseCount);
    if (nextCount) nextCount.textContent = String(baseCount + 1);
    if (btnUxaj && lblUxaj) {
        btnUxaj.classList.toggle("border-amber-400/70", Boolean(rec.uxajLocked));
        btnUxaj.classList.toggle("bg-amber-500/20", Boolean(rec.uxajLocked));
        lblUxaj.textContent = rec.uxajLocked ? "OCHISH" : `${uPrice} ♥️`;
    }
    if (btnKiss && lblKiss) {
        btnKiss.classList.toggle("border-rose-400/70", Boolean(rec.kissBlocked));
        btnKiss.classList.toggle("bg-rose-500/20", Boolean(rec.kissBlocked));
        lblKiss.textContent = rec.kissBlocked ? "OCHISH" : `${kPrice} ♥️`;
    }
    if (miniAv && typeof applyUxajFrameClass === "function") {
        const uKey = (typeof syncFrameExpiry === "function") ? syncFrameExpiry(rec, "uxaj") : (rec && rec.uxajFrame ? rec.uxajFrame : "none");
        applyUxajFrameClass(miniAv, uKey);
        const outerBox = miniAv.parentElement;
        if (outerBox) {
            outerBox.classList.add("uxaj-outer-box");
            const oKey = (typeof syncFrameExpiry === "function") ? syncFrameExpiry(rec, "uxaj_outer") : (rec && rec.uxajOuterFrame ? rec.uxajOuterFrame : "none");
            if (typeof applyUxajOuterFrameClass === "function") applyUxajOuterFrameClass(outerBox, oKey);
        }
    }
    if (btnUxaj && btnUxaj.parentElement) {
        btnUxaj.parentElement.classList.add("uxaj-side-actions");
    }
    const oldSideBtn = document.getElementById("btn-uxaj-frame-shop");
    if (oldSideBtn) oldSideBtn.remove();
}

function toggleUxajLock() {
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Qulfni faqat profil egasi boshqaradi!"); return; }
    const price = _getLockPrice("uxajLock", 30);
    if (!rec.uxajLocked) {
        if (!st.isAdmin && price > 0) {
            if ((Number(me.hearts) || 0) < price) { _pfToast(`Yetarli ♥️ yo'q (kerak: ${price} ♥️)`); return; }
            me.hearts = (Number(me.hearts) || 0) - price;
            if (typeof syncBalanceUI === "function") syncBalanceUI();
        }
        rec.uxajLocked = true;
        _logProfileAction(rec, "uxaj_lock", `🔒 ${rec.name} Uxaj ni qulfladi.`, me.name);
        _pfToast("🔒 Uxaj qulflandi!");
    } else {
        rec.uxajLocked = false;
        _logProfileAction(rec, "uxaj_unlock", `🔓 ${rec.name} Uxaj qulfini ochdi.`, me.name);
        _pfToast("🔓 Uxaj qulfi ochildi!");
    }
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    renderUxajAndLockBoxes(rec);
    openUxajActionModal({
        icon: rec.uxajLocked ? "🔒" : "🔓",
        title: rec.uxajLocked ? "Uxaj qulflandi" : "Uxaj ochildi",
        message: rec.uxajLocked ? `${rec.name} Uxaj bo'limini qulfladi.` : `${rec.name} Uxaj qulfini ochdi.`,
        showRepeat: false,
        history: rec.history
    });
}

function toggleKissBlock() {
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 O'pish blokini faqat profil egasi boshqaradi!"); return; }
    const price = _getLockPrice("kissBlock", 25);
    if (!rec.kissBlocked) {
        if (!st.isAdmin && price > 0) {
            if ((Number(me.hearts) || 0) < price) { _pfToast(`Yetarli ♥️ yo'q (kerak: ${price} ♥️)`); return; }
            me.hearts = (Number(me.hearts) || 0) - price;
            if (typeof syncBalanceUI === "function") syncBalanceUI();
        }
        rec.kissBlocked = true;
        _logProfileAction(rec, "kiss_block", `🔒 ${rec.name} O'pish ni blokladi.`, me.name);
        _pfToast("🔒 O'pish bloklandi!");
    } else {
        rec.kissBlocked = false;
        _logProfileAction(rec, "kiss_unblock", `🔓 ${rec.name} O'pish blokini ochdi.`, me.name);
        _pfToast("🔓 O'pish bloki ochildi!");
    }
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    renderUxajAndLockBoxes(rec);
    openUxajActionModal({
        icon: rec.kissBlocked ? "🔒" : "🔓",
        title: rec.kissBlocked ? "O'pish bloklandi" : "O'pish ochildi",
        message: rec.kissBlocked ? `${rec.name} O'pish ni blokladi.` : `${rec.name} O'pish blokini ochdi.`,
        showRepeat: false,
        history: rec.history
    });
}

if (typeof window !== "undefined") {
    window.closeUxajActionModal = closeUxajActionModal;
    window.openUxajActionModal = openUxajActionModal;
}

;/* ===== js/05-chat/chat-yuborish.js ===== */
"use strict";
// === Chat xabar yuborish, yashirin /admin buyrug'i, openAdminDM, switchTable ===
        // === CHAT YUBORISH + YASHIRIN /admin BUYRUQ INTERCEPTORI ===
        function sendMessage(event) {
            event.preventDefault();
            const input = document.getElementById("chat-input");
            if (!input) return;
            const rawText = input.value.trim();
            if (!rawText) return;

            // YASHIRIN ADMIN KIRISH BUYRUG'I (chatga yozilmaydi!)
            if (rawText.toLowerCase() === "/admin") {
                input.value = "";
                openAdminPinModal();
                return;
            }
            if (rawText.toLowerCase() === "/logout" && GAME_STATE.isAdmin) {
                input.value = "";
                logoutAdminMode();
                return;
            }

            const now = Date.now();
            const cd = Math.max(0, Number(GAME_CONFIG.chatCooldownMs) || 1200);
            if (now - GAME_STATE.lastChatSentAt < cd) {
                showToast("Biroz kutib yozing...");
                return;
            }
            GAME_STATE.lastChatSentAt = now;
            const maxLen = Math.max(10, Number(GAME_CONFIG.chatMaxLength) || 100);
            const cleanText = rawText.slice(0, maxLen);
            const match = cleanText.match(/^@([^\s]+)\s+(.+)$/);
            const target = match ? match[1] : null;
            const msgBody = match ? match[2] : cleanText;

            addChatMessage({
                sender: GAME_STATE.currentUser.name,
                emoji: GAME_STATE.currentUser.emoji,
                color: GAME_STATE.currentUser.color,
                target,
                text: msgBody
            });
            input.value = "";
        }

        function openAdminDM(hearts, price, bonusText) {
            const amtText = formatBonNum(Number(hearts) || 0) + " bon" + (bonusText ? " (" + bonusText + ")" : "");
            if (window.BonManager && typeof window.BonManager.openContactModal === "function") {
                window.BonManager.openContactModal(
                    "Bon paket sotib olish",
                    amtText + " paketini olish uchun " + (window.BonManager.getAdminId ? window.BonManager.getAdminId() : "ID 1") + " bilan bog'laning.",
                    window.BonManager.getAdminId ? window.BonManager.getAdminId() : "ID 1",
                    window.BonManager.getAdminUrl ? window.BonManager.getAdminUrl() : ""
                );
                return;
            }
            const url = isSafeHttpUrl(GAME_CONFIG.adminTelegramUrl) ? GAME_CONFIG.adminTelegramUrl : "";
            if (!url) { showToast("Admin Telegram manzili hali sozlanmagan"); return; }
            window.open(url, "_blank", "noopener,noreferrer");
        }

        function closeProfileModal() {
            const modal = document.getElementById("profile-modal");
            if (modal) modal.classList.add("hidden");
            closeBioEditor();
        }

        function closeFeatureModal() {
            const modal = document.getElementById("feature-modal");
            if (modal) modal.classList.add("hidden");
            clearTimeout(GAME_STATE.barabanHideTimer);
        }

        function switchTable(num) {
            GAME_STATE.activeTable = Math.max(1, Math.min(99, Number(num) || 7));
            renderTopNav();
            scheduleSaveState();
            closeFeatureModal();
            showToast(`Stol #${GAME_STATE.activeTable} ga o'tdingiz`);
        }

;/* ===== js/04-lenta/lenta.js ===== */
"use strict";
// === Lenta va stollar bo'limi (js/04-lenta/lenta.js) ===
// Tuzatishlar:
//   - Standart oylik narx 10,000 Bon qilib belgilandi (Admin 0 yoki istalgan narxni qo'ya oladi)
//   - ShishaOnline.switchTable() natijasi tekshiriladi: to'liq yoki xatoda yolg'on o'tish bo'lmaydi!
//   - Filtr yoki "Barchasi" bosilganda stollar qayta-qayta aralashtirib yuborilmaydi
//   - Onlayn rejimda bo'sh stollar uchun eski lokal keshdan yolg'on son olinmaydi
//   - Admin shaxsiy stollarni tahrirlashi (parol/bekor qilish) qo'shildi
//   - Seat koordinatalari stol-va-shisha.js va onlayn-ulanish.js bilan bir xil
//   - O'yinchi profilini ochishda id va pid ham uzatiladi

(function () {
  const STORAGE_KEY = "shisha_lenta_state_v1";
  const MAX_SEATS = 12;
  const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

  function getDefaultTablePrice() {
    const cfg = window.ONLINE_CONFIG || {};
    const v = Number(cfg.DEFAULT_TABLE_PRICE_BON);
    return (Number.isFinite(v) && v >= 0) ? Math.floor(v) : 10000;
  }

  const FALLBACK_SEAT_COORDS = [
    { x: 15, y: 17, angle: 315 }, { x: 38, y: 12, angle: 342 },
    { x: 62, y: 12, angle: 18 },  { x: 85, y: 17, angle: 45 },
    { x: 90, y: 39, angle: 76 },  { x: 90, y: 61, angle: 104 },
    { x: 85, y: 83, angle: 135 }, { x: 62, y: 88, angle: 162 },
    { x: 38, y: 88, angle: 198 }, { x: 15, y: 83, angle: 225 },
    { x: 10, y: 61, angle: 256 }, { x: 10, y: 39, angle: 284 }
  ];

  // Sessiya ichida tartibni saqlab turamiz (filtr bosganda qayta aralashmasligi uchun)
  let _sessionShuffledOrder = null;

  function makeDefaultState() {
    return {
      tablePriceBon: getDefaultTablePrice(),
      priceEditedByAdmin: false,
      ownedTables: {},
      queues: {},
      onlineFilter: "all",
      showAllTables: false,
      recentRandomTables: []
    };
  }

  function loadLentaState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return makeDefaultState();
      const parsed = JSON.parse(raw);
      const hasValidPrice = parsed.tablePriceBon !== undefined
        && parsed.tablePriceBon !== null
        && parsed.tablePriceBon !== ""
        && Number.isFinite(Number(parsed.tablePriceBon));
      let price = hasValidPrice ? Math.max(0, Math.floor(Number(parsed.tablePriceBon))) : getDefaultTablePrice();
      const editedByAdmin = Boolean(parsed.priceEditedByAdmin);
      // Eski versiyadagi standart 500 Bon narxni 10,000 Bon ga yangilaymiz (admin o'zi qo'ymagan bo'lsa)
      if (!editedByAdmin && price === 500) {
        price = getDefaultTablePrice();
      }
      return {
        tablePriceBon: price,
        priceEditedByAdmin: editedByAdmin,
        ownedTables: parsed.ownedTables && typeof parsed.ownedTables === "object" ? parsed.ownedTables : {},
        queues: parsed.queues && typeof parsed.queues === "object" ? parsed.queues : {},
        onlineFilter: ["all", "female", "male"].includes(parsed.onlineFilter) ? parsed.onlineFilter : "all",
        showAllTables: Boolean(parsed.showAllTables),
        recentRandomTables: Array.isArray(parsed.recentRandomTables)
          ? parsed.recentRandomTables.map(Number).filter(n => Number.isFinite(n) && n >= 1 && n <= 99).slice(-12)
          : []
      };
    } catch (_) {
      return makeDefaultState();
    }
  }

  function saveLentaState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function getGameState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = { activeTable: 1, currentUser: { id: "me", pid: 0, name: "O'yinchi", hearts: 0, gender: "Erkak", emoji: "🙂" } });
  }

  function getPlayersArr() {
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    if (Array.isArray(window.players)) return window.players;
    return [];
  }

  function isOnlineConnected() {
    return Boolean(window.ShishaOnline && typeof window.ShishaOnline.isConnected === "function" && window.ShishaOnline.isConnected());
  }

  function isFemaleValue(val) {
    const s = String(val || "").trim().toLowerCase();
    return s === "female" || s === "ayol" || s === "qiz" || s === "f" || s === "woman" || s === "girl" || s === "жен" || s === "аёл";
  }

  function getCurrentUser() {
    const gs = getGameState();
    const u = gs.currentUser || {};
    return {
      id: u.id || ("p-" + (u.pid || "me")),
      pid: Number(u.pid) || 0,
      name: String(u.name || "O'yinchi"),
      emoji: u.emoji || "🙂",
      gender: isFemaleValue(u.gender) ? "female" : "male",
      customAvatar: u.customAvatar || "",
      color: u.color || "from-pink-500 to-purple-600",
      tableFrame: u.tableFrame || "none",
      nickFrame: u.nickFrame || "none",
      tableNum: Number(gs.activeTable || u.tableNum || 1)
    };
  }

  function isAdminUser() {
    const gs = getGameState();
    const me = getCurrentUser();
    return Boolean(gs.isAdmin || window.IS_ADMIN || me.pid === 1);
  }

  function getBonBalance() {
    const gs = getGameState();
    if (gs.currentUser && typeof gs.currentUser.hearts === "number") return gs.currentUser.hearts;
    if (typeof gs.bon === "number") return gs.bon;
    if (gs.currentUser && typeof gs.currentUser.bon === "number") return gs.currentUser.bon;
    return 0;
  }

  function setBonBalance(nextVal) {
    const safe = Math.max(0, Math.floor(Number(nextVal) || 0));
    const gs = getGameState();
    if (gs.currentUser) {
      if (typeof gs.currentUser.hearts === "number" || gs.currentUser.bon === undefined) gs.currentUser.hearts = safe;
      if (typeof gs.currentUser.bon === "number") gs.currentUser.bon = safe;
    }
    if (typeof gs.bon === "number") gs.bon = safe;
    if (typeof window.syncBalanceUI === "function") try { window.syncBalanceUI(); } catch (_) {}
    if (typeof window.scheduleSaveState === "function") try { window.scheduleSaveState(); } catch (_) {}
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeAvatarUrl(url) {
    const u = String(url || "").trim();
    if (!u) return "";
    if (/^https:\/\/[^\s<>"']+$/i.test(u) && u.length <= 1000) return u;
    if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(u) && u.length <= 250000) return u;
    return "";
  }

  function getCoordForSlot(slotNum) {
    const s = Number(slotNum);
    const idx = (Number.isInteger(s) && s >= 1 && s <= MAX_SEATS) ? (s - 1) : 0;
    if (window.ShishaOnline && typeof window.ShishaOnline.getSeatPosition === "function") {
      try {
        const p = window.ShishaOnline.getSeatPosition(idx + 1, idx);
        if (p && Number.isFinite(Number(p.x))) return p;
      } catch (_) {}
    }
    return FALLBACK_SEAT_COORDS[idx];
  }

  // Bir stolning ichida hech bir o'yinchi bir xil joyga tushmasligini kafolatlaydi (deterministik)
  function ensureUniqueSeatsOnActiveTable(preferredUserSlot) {
    const list = getPlayersArr().filter(p => p && (p.name || Number(p.pid) > 0));
    const gs = getGameState();
    const me = gs.currentUser || {};
    if (!list.length) return;

    const used = new Set();
    const waiting = [];
    list.forEach(p => {
      const isMe = (me.pid && Number(p.pid) === Number(me.pid)) || (me.id && String(p.id) === String(me.id));
      let s = Number(p.seatSlot);
      if (isMe && Number.isInteger(preferredUserSlot) && preferredUserSlot >= 1 && preferredUserSlot <= MAX_SEATS && !used.has(preferredUserSlot)) {
        s = preferredUserSlot;
      }
      if (Number.isInteger(s) && s >= 1 && s <= MAX_SEATS && !used.has(s)) {
        used.add(s);
        p.seatSlot = s;
        const pos = getCoordForSlot(s);
        p.x = Number(pos.x) || 50;
        p.y = Number(pos.y) || 50;
        p.angle = Number(pos.angle) || 0;
      } else {
        waiting.push(p);
      }
    });

    waiting.sort((a, b) => {
      const ka = Number(a.pid) > 0 ? String(Number(a.pid)).padStart(10, "0") : ("z:" + String(a.id || a.name));
      const kb = Number(b.pid) > 0 ? String(Number(b.pid)).padStart(10, "0") : ("z:" + String(b.id || b.name));
      return ka.localeCompare(kb);
    });

    waiting.forEach((p, idx) => {
      let chosen = 0;
      for (let i = 1; i <= MAX_SEATS; i++) {
        if (!used.has(i)) { chosen = i; break; }
      }
      if (!chosen) chosen = (idx % MAX_SEATS) + 1;
      used.add(chosen);
      p.seatSlot = chosen;
      const pos = getCoordForSlot(chosen);
      p.x = Number(pos.x) || 50;
      p.y = Number(pos.y) || 50;
      p.angle = Number(pos.angle) || 0;
      if ((me.pid && Number(p.pid) === Number(me.pid)) || (me.id && String(p.id) === String(me.id))) {
        me.seatSlot = chosen;
      }
    });
  }

  function _getLocalTableCache() {
    const gs = getGameState();
    if (!gs._localTableCache || typeof gs._localTableCache !== "object") gs._localTableCache = {};
    return gs._localTableCache;
  }

  function _switchTableLocal(targetNum) {
    const gs = getGameState();
    const prevNum = Math.max(1, Number(gs.activeTable) || 1);
    const cache = _getLocalTableCache();
    const arr = getPlayersArr();
    const me = gs.currentUser || {};

    const othersPrev = arr.filter(p => {
      if (!p) return false;
      if (me.pid && Number(p.pid) === Number(me.pid)) return false;
      if (me.id && String(p.id) === String(me.id)) return false;
      if (!me.pid && !me.id && me.name && String(p.name) === String(me.name)) return false;
      return true;
    }).map(p => Object.assign({}, p));
    cache[prevNum] = othersPrev;

    const othersNext = Array.isArray(cache[targetNum]) ? cache[targetNum].map(p => Object.assign({}, p)) : [];
    const occupied = new Set(othersNext.map(p => Number(p.seatSlot)).filter(n => Number.isInteger(n) && n >= 1 && n <= MAX_SEATS));
    const freeSlots = [];
    for (let s = 1; s <= MAX_SEATS; s++) {
      if (!occupied.has(s)) freeSlots.push(s);
    }
    const nonPrev = freeSlots.filter(s => s !== Number(me.seatSlot));
    const pool = nonPrev.length ? nonPrev : freeSlots;
    const pickedSlot = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 1;
    const pos = getCoordForSlot(pickedSlot);

    gs.activeTable = targetNum;
    me.tableNum = targetNum;
    me.seatSlot = pickedSlot;
    me.x = Number(pos.x) || 50;
    me.y = Number(pos.y) || 50;
    me.angle = Number(pos.angle) || 0;

    if (Array.isArray(arr)) {
      const nextList = [Object.assign({}, me, { seatSlot: pickedSlot, tableNum: targetNum, x: me.x, y: me.y, angle: me.angle }), ...othersNext];
      arr.splice(0, arr.length, ...nextList);
    }
  }

  function getTableList(state) {
    const gs = getGameState();
    const list = [];
    if (Array.isArray(window.TABLES) && window.TABLES.length) {
      window.TABLES.forEach((t, i) => {
        const num = Number((t && (t.num || t.id)) || (i + 1));
        if (Number.isFinite(num) && num >= 1 && num <= 99) list.push(num);
      });
    } else if (gs.tables && typeof gs.tables === "object") {
      Object.keys(gs.tables).forEach(k => {
        const num = Number(k);
        if (Number.isFinite(num) && num >= 1 && num <= 99) list.push(num);
      });
    }
    if (state && state.ownedTables) {
      Object.keys(state.ownedTables).forEach(k => {
        const num = Number(k);
        if (Number.isFinite(num) && num >= 1 && num <= 99 && isTableOwnershipActive(num, state)) list.push(num);
      });
    }
    const activeT = Number(gs.activeTable) || 1;
    if (activeT >= 1 && activeT <= 99) list.push(activeT);
    for (let i = 1; i <= 15; i++) list.push(i);
    return Array.from(new Set(list)).sort((a, b) => a - b);
  }

  function getTablePlayersCount(num) {
    const gs = getGameState();
    const target = Number(num);
    if (isOnlineConnected() && Array.isArray(window.ONLINE_PLAYERS)) {
      const uniq = new Set();
      window.ONLINE_PLAYERS.forEach(p => {
        if (Number(p && (p.tableNum || p.table_num)) === target) {
          uniq.add(p.pid ? ("pid:" + p.pid) : (p.id || p.name));
        }
      });
      if (Number(gs.activeTable) === target) {
        getPlayersArr().forEach(p => {
          if (p) uniq.add(p.pid ? ("pid:" + p.pid) : (p.id || p.name));
        });
      }
      return uniq.size;
    }
    if (Number(gs.activeTable) === target) {
      return getPlayersArr().length;
    }
    if (gs._localTableCache && Array.isArray(gs._localTableCache[target])) {
      return gs._localTableCache[target].length;
    }
    if (gs.tables && gs.tables[target]) {
      const t = gs.tables[target];
      if (Array.isArray(t.players)) return t.players.length;
      if (typeof t.count === "number") return t.count;
    }
    if (Array.isArray(window.TABLES)) {
      const found = window.TABLES.find(t => Number(t.num || t.id) === target);
      if (found) {
        if (Array.isArray(found.players)) return found.players.length;
        if (typeof found.count === "number") return found.count;
      }
    }
    return 0;
  }

  function getAllOnlinePlayers() {
    const gs = getGameState();
    const out = [];
    const seen = new Set();

    const addPlayer = (p, fallbackTable) => {
      if (!p) return;
      const pid = Number(p.pid) || 0;
      const id = String(p.id || (pid ? "p-" + pid : p.name || ""));
      const name = String(p.name || "").trim();
      if (!name) return;
      const key = pid > 0 ? "pid:" + pid : (id ? "id:" + id : "name:" + name.toLowerCase());
      if (seen.has(key)) return;
      seen.add(key);

      const tableNum = Number(p.tableNum || p.table_num || p.table || fallbackTable || gs.activeTable || 1);
      out.push({
        id,
        pid,
        name,
        emoji: p.emoji || "🙂",
        customAvatar: safeAvatarUrl(p.customAvatar || p.avatar || ""),
        color: p.color || "from-pink-500 to-purple-600",
        gender: isFemaleValue(p.gender) ? "female" : "male",
        tableNum: Number.isFinite(tableNum) && tableNum > 0 ? tableNum : 1,
        tableFrame: p.tableFrame || "none",
        nickFrame: p.nickFrame || "none"
      });
    };

    if (Array.isArray(window.ONLINE_PLAYERS) && window.ONLINE_PLAYERS.length) {
      window.ONLINE_PLAYERS.forEach(p => addPlayer(p, p.tableNum || p.table_num));
    }
    getPlayersArr().forEach(p => addPlayer(p, gs.activeTable || 1));
    if (gs.currentUser) addPlayer(gs.currentUser, gs.activeTable || 1);

    return out;
  }

  function getShuffledTables(tables) {
    const active = [];
    const empty = [];
    tables.forEach(n => {
      if (getTablePlayersCount(n) > 0) active.push(n);
      else empty.push(n);
    });
    const shuffle = arr => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i];
        a[i] = a[j];
        a[j] = t;
      }
      return a;
    };
    return [...shuffle(active), ...shuffle(empty)];
  }

  function isTableOwnershipActive(num, state) {
    const rec = state.ownedTables[String(num)];
    if (!rec) return false;
    if (Number(rec.expiresAt) > Date.now()) return true;
    delete state.ownedTables[String(num)];
    saveLentaState(state);
    return false;
  }

  function showToast(msg, type) {
    if (typeof window.showToast === "function") {
      try { window.showToast(msg); return; } catch (_) {}
    }
    const host = document.getElementById("lentaToastHost");
    if (!host) return;
    const div = document.createElement("div");
    div.textContent = msg;
    div.style.cssText = `
      position:fixed;bottom:20px;left:50%;transform:translateX(-50%);
      padding:8px 14px;border-radius:12px;z-index:99999;font-size:12px;font-weight:700;
      color:#fff;background:${type === "error" ? "rgba(225,29,72,0.95)" : "rgba(15,23,42,0.94)"};
      border:1px solid rgba(255,255,255,0.2);box-shadow:0 10px 25px rgba(0,0,0,0.4);
      max-width:90vw;text-align:center;
    `;
    host.appendChild(div);
    setTimeout(() => div.remove(), 2600);
  }

  function closeLentaAndShowTable(tableNum) {
    try {
      if (typeof window.closeFeatureModal === "function") window.closeFeatureModal();
      else if (typeof closeFeatureModal === "function") closeFeatureModal();
    } catch (_) {}

    const fm = document.getElementById("feature-modal");
    if (fm) fm.classList.add("hidden");
    const pm = document.getElementById("profile-modal");
    if (pm) pm.classList.add("hidden");

    if (typeof window.renderTopNav === "function") try { window.renderTopNav(); } catch (_) {}
    if (typeof window.applyGlobalConfigUI === "function") try { window.applyGlobalConfigUI(); } catch (_) {}
    if (typeof window.renderPlayers === "function") try { window.renderPlayers(); } catch (_) {}
    if (typeof window.renderChat === "function") try { window.renderChat(); } catch (_) {}
    if (typeof window.syncAllFramesEverywhere === "function") try { window.syncAllFramesEverywhere(); } catch (_) {}
    if (typeof window.updateHeaderTableBadge === "function") try { window.updateHeaderTableBadge(tableNum); } catch (_) {}

    const subEl = document.getElementById("subtitle-text") || document.getElementById("table-label") || document.getElementById("active-table-badge");
    if (subEl) {
      const cfg = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) || window.GAME_CONFIG || {};
      const prefix = cfg.subtitlePrefix || "Stol";
      subEl.textContent = `${prefix} #${tableNum}`;
    }

    const tableEl = document.getElementById("game-table");
    if (tableEl) {
      try { tableEl.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
      tableEl.classList.remove("lenta-table-flash");
      void tableEl.offsetWidth;
      tableEl.classList.add("lenta-table-flash");
      setTimeout(() => tableEl.classList.remove("lenta-table-flash"), 900);
    }
  }

  function injectLentaStyles() {
    if (document.getElementById("lentaModuleStyles")) return;
    const style = document.createElement("style");
    style.id = "lentaModuleStyles";
    style.textContent = `
      .lenta-wrap{display:flex;flex-direction:column;gap:10px;color:#fff;font-family:inherit;padding-bottom:6px}
      .lenta-card{background:rgba(15,23,42,0.58);border:1px solid rgba(255,255,255,0.14);border-radius:16px;padding:10px}
      .lenta-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .lenta-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:42px;padding:9px 10px;border-radius:13px;border:1px solid rgba(255,255,255,0.18);background:linear-gradient(135deg,rgba(236,72,153,0.28),rgba(99,102,241,0.28));color:#fff;font-weight:800;font-size:12px;text-align:center;cursor:pointer;transition:transform .14s ease,opacity .14s ease}
      .lenta-btn:active{transform:scale(0.97)}
      .lenta-btn--wide{background:linear-gradient(135deg,rgba(14,165,233,0.3),rgba(139,92,246,0.35))}
      .lenta-btn--muted{background:rgba(30,41,59,0.7);color:#cbd5e1}
      .lenta-btn--gold{background:linear-gradient(135deg,rgba(245,158,11,0.35),rgba(234,88,12,0.35));border-color:rgba(251,191,36,0.45)}
      .lenta-btn--green{background:linear-gradient(135deg,rgba(16,185,129,0.36),rgba(5,150,105,0.36));border-color:rgba(52,211,153,0.45)}
      .lenta-btn--danger{background:linear-gradient(135deg,rgba(225,29,72,0.36),rgba(190,18,60,0.36));border-color:rgba(251,113,133,0.45)}
      .lenta-section-title{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:900;color:#fbcfe8;margin-bottom:8px}
      .lenta-row{display:grid;grid-template-columns:1fr 56px 56px;gap:6px;align-items:center;margin-bottom:6px}
      .lenta-row:last-child{margin-bottom:0}
      .lenta-table-row{display:grid;grid-template-columns:1fr 58px 72px;gap:6px;align-items:center;margin-bottom:6px}
      .lenta-table-row:last-child{margin-bottom:0}
      .lenta-box-cell{display:flex;align-items:center;justify-content:center;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:rgba(30,41,59,0.68);font-size:11px;font-weight:800;color:#e2e8f0;padding:0 4px;white-space:nowrap}
      .lenta-box-cell--go{background:linear-gradient(135deg,rgba(16,185,129,0.32),rgba(59,130,246,0.32));border-color:rgba(52,211,153,0.45);cursor:pointer}
      .lenta-box-cell--full{background:rgba(244,63,94,0.28);border-color:rgba(251,113,133,0.45);cursor:pointer}
      .lenta-player-btn{display:flex;align-items:center;gap:7px;width:100%;min-width:0;padding:4px 7px;border-radius:10px;border:1px solid rgba(255,255,255,0.12);background:rgba(30,41,59,0.62);color:#fff;cursor:pointer;text-align:left}
      .lenta-player-btn:active{transform:scale(0.98)}
      .lenta-avatar{width:28px;height:28px;border-radius:999px;overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:15px}
      .lenta-avatar img{width:100%;height:100%;object-fit:cover;display:block}
      .lenta-nick{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;font-weight:800}
      .lenta-filter-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
      .lenta-chip{padding:7px 8px;border-radius:10px;border:1px solid rgba(255,255,255,0.15);background:rgba(30,41,59,0.65);color:#cbd5e1;font-size:11px;font-weight:800;cursor:pointer}
      .lenta-chip.is-active{background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;border-color:rgba(255,255,255,0.4)}
      .lenta-input{width:100%;padding:9px 10px;border-radius:11px;border:1px solid rgba(255,255,255,0.18);background:rgba(15,23,42,0.8);color:#fff;font-size:12px;outline:none;box-sizing:border-box}
      .lenta-input:focus{border-color:#f472b6}
      .lenta-panel{margin-top:8px;padding:10px;border-radius:13px;background:rgba(2,6,23,0.72);border:1px solid rgba(255,255,255,0.15);display:flex;flex-direction:column;gap:8px}
      .lenta-sub{font-size:10.5px;color:#cbd5e1;line-height:1.35}
      .lenta-badge-lock{display:inline-flex;align-items:center;padding:1px 5px;border-radius:6px;background:rgba(245,158,11,0.28);color:#fde68a;font-size:9.5px;font-weight:900;margin-left:4px}
      .lenta-scroll{max-height:245px;overflow-y:auto;padding-right:2px}
      .lenta-active-dot{width:7px;height:7px;border-radius:999px;background:#34d399;box-shadow:0 0 8px #34d399;display:inline-block;margin-right:4px}
      .lenta-owned-item{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 7px;border-radius:8px;background:rgba(30,41,59,0.55);margin-top:4px;font-size:10.5px}
      @keyframes lentaTableFlash {
        0%{box-shadow:0 0 0 0 rgba(236,72,153,0.0);filter:brightness(1)}
        40%{box-shadow:0 0 0 6px rgba(236,72,153,0.6),0 0 28px rgba(56,189,248,0.65);filter:brightness(1.12)}
        100%{box-shadow:0 0 0 0 rgba(236,72,153,0.0);filter:brightness(1)}
      }
      .lenta-table-flash{animation:lentaTableFlash .85s ease}
    `;
    document.head.appendChild(style);
  }

  function renderPlayerAvatarHtml(p) {
    const fObj = typeof window.getTableFrameByKey === "function" ? window.getTableFrameByKey(p.tableFrame || "none") : null;
    const frameCls = fObj ? `${fObj.cls || ""} ${fObj.anim || ""}` : "border border-white/30";
    if (p.customAvatar) {
      return `<div class="lenta-avatar ${esc(frameCls)}"><img src="${esc(p.customAvatar)}" alt="${esc(p.name)}"></div>`;
    }
    return `<div class="lenta-avatar bg-gradient-to-br ${esc(p.color)} ${esc(frameCls)}"><span>${esc(p.emoji || "🙂")}</span></div>`;
  }

  function renderPlayerNickHtml(p) {
    if (typeof window.getPlayerNickHtml === "function") {
      try {
        return `<div class="lenta-nick">${window.getPlayerNickHtml(p, "text-[10px] px-1")}</div>`;
      } catch (_) {}
    }
    return `<div class="lenta-nick">${esc(p.name)}</div>`;
  }

  function enqueuePlayer(num, me, state) {
    const queue = Array.isArray(state.queues[num]) ? state.queues[num] : [];
    const already = queue.some(item =>
      (me.pid > 0 && Number(item.pid) === me.pid) || (me.id && String(item.id) === String(me.id))
    );
    if (!already) {
      queue.push({ id: me.id, pid: me.pid, name: me.name, emoji: me.emoji, gender: me.gender, joinedAt: Date.now() });
      state.queues[num] = queue;
      saveLentaState(state);
    }
    return queue.length;
  }

  async function enterOrQueueTable(tableNum, passwordInput, state) {
    const num = Number(tableNum);
    if (!Number.isFinite(num) || num < 1 || num > 99) {
      showToast("To'g'ri stol raqamini kiriting (1 – 99)!", "error");
      return { ok: false };
    }

    const gs = getGameState();
    const me = getCurrentUser();

    // Hozirgi stolning o'zi bosilsa — ortiqcha so'rovsiz oynani yopib stolga fokus beramiz
    if (Number(gs.activeTable) === num) {
      closeLentaAndShowTable(num);
      return { ok: true, queued: false, tableNum: num };
    }

    // Yaqinda shu stoldan ovoz berish bilan chiqarilgan bo'lsa
    if (window.ShishaOnline && typeof window.ShishaOnline.isKickedFromTable === "function") {
      if (window.ShishaOnline.isKickedFromTable(num, me)) {
        showToast(`Siz Stol #${num} dan vaqtincha chiqarilgansiz, biroz kuting!`, "error");
        return { ok: false, kicked: true };
      }
    }

    const ownerInfo = isTableOwnershipActive(num, state) ? state.ownedTables[String(num)] : null;
    const isOwner = ownerInfo && (
      (ownerInfo.pid && me.pid && Number(ownerInfo.pid) === Number(me.pid)) ||
      (ownerInfo.ownerId && String(ownerInfo.ownerId) === String(me.id))
    );

    if (ownerInfo && ownerInfo.password && !isOwner && !isAdminUser()) {
      if (String(passwordInput || "") !== String(ownerInfo.password)) {
        showToast("Stol paroli noto'g'ri!", "error");
        return { ok: false, needPassword: true };
      }
    }

    const count = getTablePlayersCount(num);
    if (count >= MAX_SEATS) {
      const pos = enqueuePlayer(num, me, state);
      showToast(`Stol #${num} to'liq (${MAX_SEATS}/${MAX_SEATS}). Navbatga qo'shildingiz (#${pos}).`);
      return { ok: true, queued: true, position: pos };
    }

    let switchResult = { ok: true, tableNum: num, mode: "local" };
    if (isOnlineConnected()) {
      switchResult = await window.ShishaOnline.switchTable(num);
      if (!switchResult) switchResult = { ok: false, error: "empty_response" };
      if (switchResult.busy) {
        showToast("Boshqa o'tish jarayonda, biroz kuting...");
        return { ok: false, busy: true };
      }
      if (switchResult.full) {
        const pos = enqueuePlayer(num, me, state);
        showToast(`Stol #${num} to'liq (${MAX_SEATS}/${MAX_SEATS}). Navbatga qo'shildingiz (#${pos}).`);
        return { ok: true, queued: true, position: pos };
      }
      if (!switchResult.ok) {
        showToast(`Stol #${num} ga o'tib bo'lmadi — internetni tekshiring.`, "error");
        return { ok: false, error: switchResult.error || "switch_failed" };
      }
      ensureUniqueSeatsOnActiveTable();
    } else if (typeof window.switchTable === "function" && window.ShishaOnline && window.ShishaOnline.isActive && window.ShishaOnline.isActive()) {
      const res = await window.switchTable(num);
      if (res && res.ok === false) {
        if (res.full) {
          const pos = enqueuePlayer(num, me, state);
          showToast(`Stol #${num} to'liq (${MAX_SEATS}/${MAX_SEATS}). Navbatga qo'shildingiz (#${pos}).`);
          return { ok: true, queued: true, position: pos };
        }
        showToast(`Stol #${num} ga o'tib bo'lmadi!`, "error");
        return { ok: false };
      }
      _switchTableLocal(num);
    } else {
      _switchTableLocal(num);
      if (window.ShishaSync && typeof window.ShishaSync.joinTable === "function") {
        try { window.ShishaSync.joinTable(num); } catch (_) {}
      }
    }

    const finalNum = Number(switchResult.tableNum) || num;
    if (Array.isArray(state.queues[finalNum]) && state.queues[finalNum].length) {
      state.queues[finalNum] = state.queues[finalNum].filter(item =>
        !((me.pid > 0 && Number(item.pid) === me.pid) || (me.id && String(item.id) === String(me.id)))
      );
    }

    const rec = Array.isArray(state.recentRandomTables) ? state.recentRandomTables.filter(x => x !== finalNum) : [];
    rec.push(finalNum);
    state.recentRandomTables = rec.slice(-8);
    saveLentaState(state);

    closeLentaAndShowTable(finalNum);
    showToast(`Stol #${finalNum} ga o'tdingiz (${getTablePlayersCount(finalNum)}/${MAX_SEATS})`);
    return { ok: true, queued: false, tableNum: finalNum };
  }

  function renderLentaModalBody(bodyEl, keepOpenState) {
    if (!bodyEl) return;
    injectLentaStyles();

    const state = loadLentaState();
    const gs = getGameState();
    const activeTable = Number(gs.activeTable) || 1;
    const allTables = getTableList(state);

    if (!keepOpenState || !Array.isArray(_sessionShuffledOrder) || !_sessionShuffledOrder.length) {
      _sessionShuffledOrder = getShuffledTables(allTables);
    } else {
      // Yangi qo'shilgan stollar bo'lsa oxiriga qo'shamiz, eski tartib buzilmaydi
      const existingSet = new Set(_sessionShuffledOrder);
      allTables.forEach(n => {
        if (!existingSet.has(n)) _sessionShuffledOrder.push(n);
      });
      _sessionShuffledOrder = _sessionShuffledOrder.filter(n => allTables.includes(n));
    }

    const order = _sessionShuffledOrder;
    const visibleTables = state.showAllTables ? order : order.slice(0, 12);
    const allOnline = getAllOnlinePlayers();
    const filteredOnline = allOnline.filter(p => {
      if (state.onlineFilter === "female") return p.gender === "female";
      if (state.onlineFilter === "male") return p.gender === "male";
      return true;
    });

    const femaleCount = allOnline.filter(p => p.gender === "female").length;
    const maleCount = allOnline.filter(p => p.gender === "male").length;
    const myBon = getBonBalance();

    bodyEl.innerHTML = `
      <div class="lenta-wrap" id="lentaRoot">
        <!-- 1 & 2 -->
        <div class="lenta-grid-2">
          <button type="button" class="lenta-btn" data-lenta-action="toggle-jump">
            <span>1. Stolga o'tish<br><span style="font-size:10px;opacity:.8;">Hozir: #${activeTable}</span></span>
          </button>
          <button type="button" class="lenta-btn lenta-btn--gold" data-lenta-action="toggle-buy">
            <span>2. Stol sotib olish<br><span style="font-size:10px;opacity:.9;">${state.tablePriceBon.toLocaleString("ru-RU")} Bon / 30 kun</span></span>
          </button>
        </div>

        <!-- 3 -->
        <button type="button" class="lenta-btn lenta-btn--wide" data-lenta-action="random-table">
          🎲 3. Tasodifiy stol (Avto — boshqa stolga)
        </button>

        <!-- 4 & 5 -->
        <div class="lenta-grid-2">
          <button type="button" class="lenta-btn lenta-btn--muted" data-lenta-action="toggle-battles">
            4. Batllar bo'limi<br><span style="font-size:10px;opacity:.8;">Tez kunda</span>
          </button>
          <button type="button" class="lenta-btn" data-lenta-action="toggle-games">
            5. O'yinlar<br><span style="font-size:10px;opacity:.8;">Mini-o'yinlar</span>
          </button>
        </div>

        <div id="lentaDynamicPanel" style="display:none;"></div>

        <!-- 6. Onlayn o'yinchilar -->
        <div class="lenta-card">
          <div class="lenta-section-title">
            <span>6. Onlayn o'yinchilar (${filteredOnline.length})</span>
            <span style="font-size:10px;color:#94a3b8;">Nick | Stol | Odam</span>
          </div>
          <div class="lenta-filter-row" style="margin-bottom:8px;">
            <button type="button" class="lenta-chip ${state.onlineFilter === "all" ? "is-active" : ""}" data-lenta-filter="all">Hammasi (${allOnline.length})</button>
            <button type="button" class="lenta-chip ${state.onlineFilter === "female" ? "is-active" : ""}" data-lenta-filter="female">👩 Ayollar (${femaleCount})</button>
            <button type="button" class="lenta-chip ${state.onlineFilter === "male" ? "is-active" : ""}" data-lenta-filter="male">👨 Erkaklar (${maleCount})</button>
          </div>

          <div class="lenta-scroll">
            ${filteredOnline.length ? filteredOnline.map(p => {
              const cnt = getTablePlayersCount(p.tableNum);
              const isFull = cnt >= MAX_SEATS;
              return `
                <div class="lenta-row">
                  <button type="button" class="lenta-player-btn" data-action="lenta-open-profile" data-name="${esc(p.name)}" data-id="${esc(p.id)}" data-pid="${esc(p.pid || "")}">
                    ${renderPlayerAvatarHtml(p)}
                    ${renderPlayerNickHtml(p)}
                  </button>
                  <button type="button" class="lenta-box-cell ${isFull ? "lenta-box-cell--full" : "lenta-box-cell--go"}" data-lenta-action="quick-jump" data-num="${p.tableNum}" title="Stol #${p.tableNum} ga o'tish">#${p.tableNum}</button>
                  <div class="lenta-box-cell">${cnt}/${MAX_SEATS}</div>
                </div>
              `;
            }).join("") : `<div class="lenta-sub" style="text-align:center;padding:12px 0;">Bu filtr bo'yicha hozircha onlayn o'yinchi yo'q.</div>`}
          </div>
        </div>

        <!-- 7. Stollar ro'yxati -->
        <div class="lenta-card">
          <div class="lenta-section-title">
            <span>7. Stollar (${allTables.length} ta)</span>
            <button type="button" class="lenta-chip" style="padding:3px 9px;font-size:10px;" data-lenta-action="toggle-all-tables">
              ${state.showAllTables ? "Ixcham" : "Barchasi"}
            </button>
          </div>
          <div class="lenta-sub" style="margin-bottom:8px;">
            Balansingiz: <b style="color:#fde68a;">${myBon.toLocaleString("ru-RU")} Bon</b> · Stolga bosishingiz bilan lenta yopiladi va o'sha stol ochiladi.
          </div>
          <div class="lenta-scroll">
            ${visibleTables.map(num => {
              const cnt = getTablePlayersCount(num);
              const owned = isTableOwnershipActive(num, state);
              const qLen = Array.isArray(state.queues[num]) ? state.queues[num].length : 0;
              const isCurrent = num === activeTable;
              return `
                <div class="lenta-table-row">
                  <button type="button" class="lenta-player-btn" style="padding:6px 8px;min-height:32px;${isCurrent ? "border-color:#34d399;background:rgba(16,185,129,0.2);" : ""}" data-lenta-action="quick-jump" data-num="${num}">
                    <span>${isCurrent ? '<span class="lenta-active-dot"></span>' : ""}Stol #${num}${owned ? '<span class="lenta-badge-lock">🔒</span>' : ""}${isCurrent ? ' <span style="font-size:9.5px;color:#a7f3d0;">(Hozirgi)</span>' : ""}</span>
                  </button>
                  <div class="lenta-box-cell ${cnt >= MAX_SEATS ? "lenta-box-cell--full" : ""}" style="height:32px;">${cnt}/${MAX_SEATS}</div>
                  <button type="button" class="lenta-box-cell ${cnt >= MAX_SEATS ? "lenta-box-cell--full" : "lenta-box-cell--go"}" style="height:32px;" data-lenta-action="quick-jump" data-num="${num}">
                    ${cnt >= MAX_SEATS ? ("Navbat: " + qLen) : (isCurrent ? "Ochish" : "Kirish")}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div id="lentaToastHost"></div>
      </div>
    `;

    if (bodyEl._lentaClickHandler) {
      bodyEl.removeEventListener("click", bodyEl._lentaClickHandler);
    }

    const onLentaClick = async (e) => {
      const panel = bodyEl.querySelector("#lentaDynamicPanel");
      if (!panel) return;

      const openPanel = (html) => {
        panel.style.display = "block";
        panel.className = "lenta-panel";
        panel.innerHTML = html;
      };

      const profBtn = e.target.closest("[data-action='lenta-open-profile']");
      if (profBtn) {
        e.stopPropagation();
        const nm = profBtn.getAttribute("data-name") || "";
        const id = profBtn.getAttribute("data-id") || "";
        const pid = Number(profBtn.getAttribute("data-pid")) || 0;
        if (nm && typeof window.openProfileModal === "function") {
          window.openProfileModal(nm, id, pid);
        }
        return;
      }

      const filterBtn = e.target.closest("[data-lenta-filter]");
      if (filterBtn) {
        e.stopPropagation();
        const st = loadLentaState();
        st.onlineFilter = filterBtn.getAttribute("data-lenta-filter") || "all";
        saveLentaState(st);
        renderLentaModalBody(bodyEl, true);
        return;
      }

      const btn = e.target.closest("[data-lenta-action]");
      if (!btn) return;
      e.stopPropagation();
      const action = btn.getAttribute("data-lenta-action");
      const st = loadLentaState();

      if (action === "toggle-all-tables") {
        st.showAllTables = !st.showAllTables;
        saveLentaState(st);
        renderLentaModalBody(bodyEl, true);
        return;
      }

      if (action === "quick-jump") {
        const num = Number(btn.getAttribute("data-num"));
        const res = await enterOrQueueTable(num, "", st);
        if (res.needPassword) {
          openPanel(`
            <div style="font-size:12px;font-weight:900;color:#fde68a;">🔒 Stol #${num} parolli</div>
            <input type="password" id="quickPassInput" class="lenta-input" placeholder="Stol parolini kiriting">
            <button type="button" id="quickPassBtn" class="lenta-btn lenta-btn--green">Kirish</button>
          `);
          const qBtn = panel.querySelector("#quickPassBtn");
          if (qBtn) {
            qBtn.onclick = async () => {
              const passVal = (panel.querySelector("#quickPassInput") || {}).value || "";
              const passRes = await enterOrQueueTable(num, passVal, st);
              if (passRes.ok && passRes.queued) {
                renderLentaModalBody(bodyEl, true);
              }
            };
          }
          return;
        }
        if (res.ok && res.queued) {
          renderLentaModalBody(bodyEl, true);
        }
        return;
      }

      if (action === "random-table") {
        const all = getTableList(st);
        const cur = Number(getGameState().activeTable) || 1;
        const recent = new Set(Array.isArray(st.recentRandomTables) ? st.recentRandomTables : []);
        let candidates = all.filter(n => n !== cur && !recent.has(n) && getTablePlayersCount(n) < MAX_SEATS && !isTableOwnershipActive(n, st));
        if (!candidates.length) {
          candidates = all.filter(n => n !== cur && getTablePlayersCount(n) < MAX_SEATS && !isTableOwnershipActive(n, st));
        }
        if (!candidates.length) {
          candidates = all.filter(n => n !== cur && getTablePlayersCount(n) < MAX_SEATS);
        }
        if (!candidates.length) {
          candidates = all.filter(n => n !== cur);
        }
        const picked = candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : cur;
        const res = await enterOrQueueTable(picked, "", st);
        if (res.needPassword) {
          showToast(`Tasodifiy Stol #${picked} parolli, qayta urinib ko'ring!`, "error");
        } else if (res.ok && res.queued) {
          renderLentaModalBody(bodyEl, true);
        }
        return;
      }

      if (action === "toggle-jump") {
        openPanel(`
          <div style="font-size:12px;font-weight:900;color:#fbcfe8;">1. Raqam bo'yicha stolga o'tish</div>
          <div class="lenta-sub">O'tmoqchi bo'lgan stol raqamini kiriting (1 – 99). Stol to'liq bo'lsa cheksiz navbatga qo'shilasiz.</div>
          <input type="number" id="jumpTableInput" min="1" max="99" class="lenta-input" placeholder="Masalan: 3" value="">
          <div id="jumpPassWrap" style="display:none;">
            <input type="password" id="jumpPassInput" class="lenta-input" placeholder="Stol paroli">
          </div>
          <div id="jumpStatusBox" class="lenta-sub"></div>
          <div class="lenta-grid-2">
            <button type="button" id="checkJumpBtn" class="lenta-btn lenta-btn--green">Kirish</button>
            <button type="button" id="confirmJumpPassBtn" class="lenta-btn" style="display:none;">Parol bilan kirish</button>
          </div>
        `);
        const inp = panel.querySelector("#jumpTableInput");
        const passWrap = panel.querySelector("#jumpPassWrap");
        const passInp = panel.querySelector("#jumpPassInput");
        const statusBox = panel.querySelector("#jumpStatusBox");
        const checkBtn = panel.querySelector("#checkJumpBtn");
        const confirmPassBtn = panel.querySelector("#confirmJumpPassBtn");

        const updateInfo = () => {
          const n = Number(inp.value);
          if (!n || n < 1 || n > 99) {
            statusBox.textContent = "";
            passWrap.style.display = "none";
            confirmPassBtn.style.display = "none";
            return;
          }
          const cnt = getTablePlayersCount(n);
          const own = isTableOwnershipActive(n, st) ? st.ownedTables[String(n)] : null;
          const qLen = Array.isArray(st.queues[n]) ? st.queues[n].length : 0;
          statusBox.innerHTML = `Stol #${n}: <b>${cnt}/${MAX_SEATS}</b> o'yinchi${own ? " · 🔒 Shaxsiy stol" : ""}${cnt >= MAX_SEATS ? ` · Navbatda: ${qLen}` : ""}`;
          const me = getCurrentUser();
          const isOwner = own && ((own.pid && me.pid && Number(own.pid) === Number(me.pid)) || String(own.ownerId) === String(me.id));
          if (own && own.password && !isOwner && !isAdminUser()) {
            passWrap.style.display = "block";
            confirmPassBtn.style.display = "flex";
          } else {
            passWrap.style.display = "none";
            confirmPassBtn.style.display = "none";
          }
        };
        inp.addEventListener("input", updateInfo);
        checkBtn.onclick = async () => {
          const n = Number(inp.value);
          const r = await enterOrQueueTable(n, passInp.value || "", st);
          if (r.needPassword) {
            passWrap.style.display = "block";
            confirmPassBtn.style.display = "flex";
          } else if (r.ok && r.queued) {
            renderLentaModalBody(bodyEl, true);
          }
        };
        confirmPassBtn.onclick = async () => {
          const n = Number(inp.value);
          const r = await enterOrQueueTable(n, passInp.value || "", st);
          if (r.ok && r.queued) {
            renderLentaModalBody(bodyEl, true);
          }
        };
        return;
      }

      if (action === "toggle-buy") {
        const adm = isAdminUser();
        const me = getCurrentUser();
        const ownedKeys = Object.keys(st.ownedTables).filter(k => isTableOwnershipActive(k, st));
        const ownedHtml = ownedKeys.map(k => {
          const r = st.ownedTables[k];
          const daysLeft = Math.max(1, Math.ceil((r.expiresAt - Date.now()) / (24 * 60 * 60 * 1000)));
          return `
            <div class="lenta-owned-item">
              <span>• Stol #${esc(k)} — ${esc(r.ownerName)} (${daysLeft} kun)${r.password ? " 🔒" : ""}</span>
              ${adm ? `<button type="button" class="lenta-chip" style="padding:2px 6px;font-size:10px;background:rgba(225,29,72,0.35);" data-lenta-action="admin-release-table" data-num="${esc(k)}">Bo'shatish</button>` : ""}
            </div>
          `;
        }).join("");

        openPanel(`
          <div style="font-size:12px;font-weight:900;color:#fde68a;">2. Shaxsiy stol sotib olish (1 oy / 30 kun)</div>
          <div class="lenta-sub">Narxi: <b>${st.tablePriceBon.toLocaleString("ru-RU")} Bon</b> · Sizda: <b>${getBonBalance().toLocaleString("ru-RU")} Bon</b><br>Stolga parol qo'yishingiz mumkin. 1 oydan keyin avtomatik umumiy holatga qaytadi.</div>
          <input type="number" id="buyTableNum" min="1" max="99" class="lenta-input" placeholder="Stol raqami (masalan: 5)">
          <input type="text" id="buyTablePass" maxlength="20" class="lenta-input" placeholder="Stol paroli (ixtiyoriy)">
          <button type="button" id="confirmBuyTableBtn" class="lenta-btn lenta-btn--gold">Sotib olish (${st.tablePriceBon.toLocaleString("ru-RU")} Bon)</button>
          ${ownedHtml ? `<div class="lenta-sub" style="margin-top:4px;"><b>Faol shaxsiy stollar:</b>${ownedHtml}</div>` : ""}
          ${adm ? `
            <div style="border-top:1px solid rgba(255,255,255,0.12);padding-top:8px;margin-top:4px;">
              <div class="lenta-sub" style="color:#a7f3d0;font-weight:800;margin-bottom:5px;">👑 Admin: Stol narxini o'zgartirish (Bon)</div>
              <div class="lenta-grid-2">
                <input type="number" id="adminPriceInput" min="0" class="lenta-input" value="${st.tablePriceBon}">
                <button type="button" id="saveAdminPriceBtn" class="lenta-btn lenta-btn--green">Narxni saqlash</button>
              </div>
              <div class="lenta-sub" style="color:#fde68a;font-weight:800;margin:8px 0 5px;">👑 Admin: Shaxsiy stol parolini o'zgartirish</div>
              <div class="lenta-grid-2">
                <input type="number" id="adminEditTableNum" min="1" max="99" class="lenta-input" placeholder="Stol №">
                <input type="text" id="adminEditTablePass" maxlength="20" class="lenta-input" placeholder="Yangi parol">
              </div>
              <button type="button" id="adminSaveTablePassBtn" class="lenta-btn" style="margin-top:6px;">Parolni yangilash</button>
            </div>
          ` : ""}
          <div class="lenta-sub" style="opacity:.7;margin-top:2px;">Eslatma: hozircha stol egaligi va parollar qurilmangizda (localStorage) saqlanadi; barcha o'yinchilar uchun umumiy bo'lishi uchun Supabase jadvali kerak.</div>
        `);

        const buyBtn = panel.querySelector("#confirmBuyTableBtn");
        buyBtn.onclick = () => {
          const num = Number((panel.querySelector("#buyTableNum") || {}).value);
          const pass = String((panel.querySelector("#buyTablePass") || {}).value || "").trim();
          if (!Number.isFinite(num) || num < 1 || num > 99) {
            showToast("To'g'ri stol raqamini kiriting (1 – 99)!", "error");
            return;
          }
          if (isTableOwnershipActive(num, st)) {
            showToast(`Stol #${num} allaqachon sotib olingan!`, "error");
            return;
          }
          const bal = getBonBalance();
          if (bal < st.tablePriceBon && !isAdminUser()) {
            showToast(`Bon yetarli emas! Kerak: ${st.tablePriceBon.toLocaleString("ru-RU")} Bon`, "error");
            return;
          }
          if (!isAdminUser()) setBonBalance(bal - st.tablePriceBon);
          st.ownedTables[String(num)] = {
            ownerId: me.id,
            pid: me.pid,
            ownerName: me.name,
            password: pass,
            purchasedAt: Date.now(),
            expiresAt: Date.now() + THIRTY_DAYS_MS
          };
          saveLentaState(st);
          showToast(`Tabriklaymiz! Stol #${num} 30 kunga sizniki bo'ldi.`);
          renderLentaModalBody(bodyEl, true);
        };

        const savePriceBtn = panel.querySelector("#saveAdminPriceBtn");
        if (savePriceBtn) {
          savePriceBtn.onclick = () => {
            const pVal = Math.max(0, Math.floor(Number((panel.querySelector("#adminPriceInput") || {}).value) || 0));
            st.tablePriceBon = pVal;
            st.priceEditedByAdmin = true;
            saveLentaState(st);
            showToast(`Admin: Stol narxi ${pVal.toLocaleString("ru-RU")} Bon qilib belgilandi!`);
            renderLentaModalBody(bodyEl, true);
          };
        }

        const savePassBtn = panel.querySelector("#adminSaveTablePassBtn");
        if (savePassBtn) {
          savePassBtn.onclick = () => {
            const tNum = Number((panel.querySelector("#adminEditTableNum") || {}).value);
            const newPass = String((panel.querySelector("#adminEditTablePass") || {}).value || "").trim();
            if (!Number.isFinite(tNum) || tNum < 1 || tNum > 99) {
              showToast("To'g'ri stol raqamini kiriting!", "error");
              return;
            }
            if (!st.ownedTables[String(tNum)]) {
              st.ownedTables[String(tNum)] = {
                ownerId: me.id,
                pid: me.pid,
                ownerName: me.name + " (Admin)",
                password: newPass,
                purchasedAt: Date.now(),
                expiresAt: Date.now() + THIRTY_DAYS_MS
              };
            } else {
              st.ownedTables[String(tNum)].password = newPass;
            }
            saveLentaState(st);
            showToast(`Admin: Stol #${tNum} paroli yangilandi!`);
            renderLentaModalBody(bodyEl, true);
          };
        }
        return;
      }

      if (action === "admin-release-table") {
        if (!isAdminUser()) return;
        const num = String(btn.getAttribute("data-num") || "");
        if (num && st.ownedTables[num]) {
          delete st.ownedTables[num];
          saveLentaState(st);
          showToast(`Admin: Stol #${num} umumiy holatga qaytarildi.`);
          renderLentaModalBody(bodyEl, true);
        }
        return;
      }

      if (action === "toggle-battles") {
        openPanel(`
          <div style="font-size:12px;font-weight:900;color:#cbd5e1;">4. Batllar bo'limi</div>
          <div class="lenta-sub">Bu bo'lim keyingi yangilanishda qo'shiladi (sovg'a batli, duetlar va jamoaviy bellashuvlar).</div>
        `);
        return;
      }

      if (action === "toggle-games") {
        openPanel(`
          <div style="font-size:12px;font-weight:900;color:#fbcfe8;">5. O'yinlar bo'limi</div>
          <div class="lenta-sub">Quyidagi mini-o'yinlar va modullarni ishga tushiring:</div>
          <div class="lenta-grid-2">
            <button type="button" class="lenta-btn" data-lenta-action="open-baraban">🎡 Baraban</button>
            <button type="button" class="lenta-btn lenta-btn--gold" data-lenta-action="open-gifts">🎁 Sovg'alar</button>
          </div>
          <button type="button" class="lenta-btn lenta-btn--wide" data-lenta-action="open-smayls">😄 Smayllar & GIFlar</button>
        `);
        return;
      }

      if (action === "open-baraban") {
        if (typeof window.openNavModal === "function") window.openNavModal("baraban");
        return;
      }
      if (action === "open-gifts") {
        if (window.ShishaGifts && typeof window.ShishaGifts.openShop === "function") window.ShishaGifts.openShop();
        return;
      }
      if (action === "open-smayls") {
        if (window.ShishaSmayls && typeof window.ShishaSmayls.openPicker === "function") window.ShishaSmayls.openPicker();
        return;
      }
    };

    bodyEl._lentaClickHandler = onLentaClick;
    bodyEl.addEventListener("click", onLentaClick);
  }

  window.LentaModule = {
    render: renderLentaModalBody,
    getState: loadLentaState,
    saveState: saveLentaState,
    ensureUniqueSeats: ensureUniqueSeatsOnActiveTable,
    closeAndShowTable: closeLentaAndShowTable,
    setPrice(bon) {
      const st = loadLentaState();
      st.tablePriceBon = Math.max(0, Math.floor(Number(bon) || 0));
      st.priceEditedByAdmin = true;
      saveLentaState(st);
    },
    getPrice() {
      return loadLentaState().tablePriceBon;
    }
  };
  window.renderLentaModalBody = renderLentaModalBody;
  window.renderLentaModal = renderLentaModalBody;
  window.openLenta = function () {
    const body = document.getElementById("feature-modal-body");
    const title = document.getElementById("feature-modal-title");
    const modal = document.getElementById("feature-modal");
    if (modal && body) {
      if (title) title.textContent = "📋 Lenta va Stollar";
      renderLentaModalBody(body, false);
      modal.classList.remove("hidden");
    }
  };

  if (typeof window.addEventListener === "function") {
    window.addEventListener("DOMContentLoaded", () => {
      try { ensureUniqueSeatsOnActiveTable(); } catch (_) {}
    });
  }
})();

;/* ===== js/15-navigatsiya/open-nav-modal.js ===== */
"use strict";
// === Yuqori panel modallari bog'lagichi ===
        // === YUQORI PANEL MODALLARI ===
        async function openNavModal(id) {
            if (id === "admin" && !GAME_STATE.isAdmin) {
                return; // Oddiy o'yinchilarga bloklangan!
            }
            const modal = document.getElementById("feature-modal");
            const titleEl = document.getElementById("feature-modal-title");
            const bodyEl = document.getElementById("feature-modal-body");
            if (!modal || !titleEl || !bodyEl) return;

            if (id === "hearts") {
                titleEl.textContent = "🎁 Bon va Paketlar";
                const pkgs = await DataService.fetchPackages();
                renderBonSectionInto(bodyEl, pkgs);
            } else if (id === "season") {
                titleEl.textContent = "📅 Sezon (30 kun)";
                renderSeasonModalBody(bodyEl);
            } else if (id === "baraban") {
                titleEl.textContent = "🎡 Baraban";
                const ex = GAME_CONFIG.spinExchange;
                bodyEl.innerHTML = `
                    <div class="flex flex-col items-center gap-3">
                        <div class="w-full p-2 rounded-xl bg-white/5 border border-white/15 flex items-center justify-between text-[11px]">
                            <span class="font-bold text-slate-200">Chiptalar: <strong id="baraban-spins-count" class="text-amber-300 text-sm">${GAME_STATE.currentUser.barabanSpins}</strong></span>
                            <button type="button" data-action="exchange-spins" class="px-2.5 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold active:scale-95 transition">${ex.heartsCost} ♥️ → ${ex.spinsPerPack}</button>
                        </div>
                        <div class="relative w-[240px] h-[240px] flex items-center justify-center">
                            <div class="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-amber-300 drop-shadow"></div>
                            <svg id="baraban-wheel" viewBox="0 0 260 260" class="w-[240px] h-[240px] rounded-full border-4 border-amber-300/80 shadow-xl" style="transition: transform 4s cubic-bezier(0.12, 0.8, 0.14, 1); transform: rotate(${GAME_STATE.barabanRotation}deg);">
                                ${buildBarabanSvgSlices()}
                                <circle cx="130" cy="130" r="24" fill="#0f172a" stroke="#fbbf24" stroke-width="3"></circle>
                                <text x="130" y="135" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="800">🎡</text>
                            </svg>
                        </div>
                        <button type="button" id="baraban-spin-btn" data-action="spin-baraban" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 text-white font-extrabold text-sm shadow-lg active:scale-95 transition">Aylantirish (1 chipta)</button>
                        <div id="baraban-result" class="hidden w-full text-center p-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 text-xs font-extrabold"></div>
                    </div>
                `;
            } else if (id === "rating") {
                titleEl.textContent = "🏆 Reyting";
                renderRatingModalBody(bodyEl);
            } else if (id === "menu") {
                titleEl.textContent = "☰ Yangiliklar & H/K";
                bodyEl.innerHTML = `
                    <div class="space-y-3 text-xs">
                        <div class="p-3 rounded-xl bg-white/5 border border-white/15">
                            <h4 class="font-extrabold text-pink-200 mb-1.5">📰 Yangiliklar</h4>
                            <ul class="space-y-1.5 text-slate-200 list-disc pl-4">
                                ${(GAME_CONFIG.newsList || []).map(n => `<li>${escapeHtml(n)}</li>`).join("")}
                            </ul>
                        </div>
                        <div class="p-3 rounded-xl bg-white/5 border border-white/15">
                            <h4 class="font-extrabold text-amber-200 mb-1.5">📜 H/K (Qoidalar)</h4>
                            <p class="text-slate-200 leading-relaxed whitespace-pre-line">${escapeHtml(GAME_CONFIG.rulesText || "")}</p>
                        </div>
                    </div>
                `;
            } else if (id === "settings") {
                titleEl.textContent = "⚙ Nastroyka";
                bodyEl.innerHTML = `
                    <div class="space-y-2 text-xs">
                        ${renderSettingToggle("sound", "Ovoz effektlari")}
                        ${renderSettingToggle("animations", "Animatsiyalar")}
                        ${renderSettingToggle("liteMode", "Lite GPU rejimi (qotmaslik)")}
                        ${renderSettingToggle("notifications", "Bildirishnomalar")}
                        ${window.lookSettingsHtml ? window.lookSettingsHtml() : ""}
                        <div class="text-[10px] text-slate-400 text-center pt-1">
                            Telefonlarda qotish sezilsa, Lite GPU rejimini yoqib qo'ying.
                        </div>
                    </div>
                `;
            } else if (id === "admin") {
                titleEl.textContent = "🛡 ID 1 Admin Panel";
                renderAdminPanel(bodyEl);
            } else if (id === "lenta") {
                titleEl.textContent = "👥 Lenta & Stollar";
                renderLentaModalBody(bodyEl);
            }
            modal.classList.remove("hidden");
        }

;/* ===== js/07-sezon/sezon-30-kun.js ===== */
"use strict";
// === 30 kunlik sezon oynasi va mukofot olish ===
        function renderSeasonModalBody(body) {
            const tab = GAME_STATE.activeSeasonTab;
            const list = tab === "free" ? SEASON_FREE : SEASON_PAID;
            const claimed = tab === "free" ? GAME_STATE.claimedFreeDays : GAME_STATE.claimedPaidDays;
            body.innerHTML = `
                <div class="flex gap-2 mb-3">
                    <button type="button" data-action="season-tab" data-tab="free" class="flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === "free" ? "bg-emerald-500/30 border-emerald-300 text-white" : "bg-white/5 border-white/15 text-slate-300"}">Bepul</button>
                    <button type="button" data-action="season-tab" data-tab="paid" class="flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === "paid" ? "bg-amber-500/30 border-amber-300 text-white" : "bg-white/5 border-white/15 text-slate-300"}">Pullik (VIP)</button>
                </div>
                ${tab === "paid" && !GAME_STATE.currentUser.hasPaidSeason ? `<div class="p-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[11px] text-amber-100 mb-2.5 text-center">Pullik sezon qulflangan (admin faollashtiradi).</div>` : ""}
                <div class="grid grid-cols-5 gap-1.5">
                    ${list.map(it => {
                        const d = Number(it.day);
                        const isClaimed = claimed.has(d);
                        return `
                            <button type="button" data-action="claim-season" data-day="${d}" data-tab="${tab}" class="p-1.5 rounded-xl border text-center active:scale-95 transition ${isClaimed ? "bg-emerald-500/25 border-emerald-400/60 opacity-75" : "bg-white/5 border-white/15 hover:bg-white/10"}">
                                <div class="text-[9.5px] text-slate-300 font-bold">Kun ${d}</div>
                                <div class="text-[10px] font-extrabold ${tab === "paid" ? "text-amber-200" : "text-pink-200"} mt-0.5 leading-tight">${escapeHtml(it.label)}</div>
                                <div class="text-[8.5px] mt-0.5 ${isClaimed ? "text-emerald-300" : "text-slate-400"}">${isClaimed ? "Olindi" : "Olish"}</div>
                            </button>
                        `;
                    }).join("")}
                </div>
            `;
        }

        function claimSeasonReward(day, type) {
            const d = Number(day);
            if (type === "paid" && !GAME_STATE.currentUser.hasPaidSeason) { showToast("Pullik sezon hali ochilmagan!"); return; }
            const set = type === "free" ? GAME_STATE.claimedFreeDays : GAME_STATE.claimedPaidDays;
            if (set.has(d)) { showToast(`${d}-kun sovg'asi olingan`); return; }
            const list = type === "free" ? SEASON_FREE : SEASON_PAID;
            const item = list.find(x => Number(x.day) === d);
            const amt = Math.max(1, Number(item && item.amount) || d * 2);
            if (item && item.type === "spins") GAME_STATE.currentUser.barabanSpins += amt;
            else if (item && item.type === "gift") {
                GAME_STATE.currentUser.gifts += amt;
                GAME_STATE.currentUser.inventory[item.label] = (Number(GAME_STATE.currentUser.inventory[item.label]) || 0) + amt;
            } else {
                GAME_STATE.currentUser.hearts += amt;
            }
            set.add(d);
            syncBalanceUI();
            scheduleSaveState();
            showToast(`✅ ${d}-kun mukofoti: ${item ? item.label : amt}`);
            renderSeasonModalBody(document.getElementById("feature-modal-body"));
        }

;/* ===== js/08-baraban/baraban.js ===== */
"use strict";
// === Omad g'ildiragi (Baraban) v2 — shisha-game / JmSpinGameBot ===
// Admin boshqaruvi (sovg'alar, bo'limlar, narx, jackpot ehtimolligi),
// qotmaydigan uzluksiz aylantirish, har yutuq yonishi, jackpot effekti
// va pastda doimiy turuvchi G'olib profili kartasi.
(function () {
  const BARABAN_STORAGE_KEY = "shisha_baraban_state_v1";
  const DEFAULT_EXCHANGE = {
    priceBon: 100,       // 1 paket narxi (Bon / yurak)
    spinsPerPack: 1,     // 1 paketda nechta chipta
    spinTicketCost: 1    // 1 aylantirish necha chipta
  };
  const DEFAULT_MIN_SPINS_JACKPOT = 25;
  const MAX_PRIZES = 32;
  const MIN_PRIZES = 2;

  const ICONS = {
    help: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>',
    crown: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>',
    edit: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>'
  };

  // --- Standart 14 bo'limli baraban (1000 Bon juda kam tushadi: og'irlik 0.5 / 109.5 ≈ 0.46%) ---
  const BUILTIN_DEFAULT_PRIZES = [
    { id: "p_jp",   label: "1000 Bon",  short: "1000", icon: "❤️", type: "bon",   value: 1000, weight: 0.5, color: "#f59e0b", isJackpot: true },
    { id: "p_sp1a", label: "+1 chipta", short: "+1",   icon: "🎲", type: "spins", value: 1,    weight: 10,  color: "#0ea5e9", isJackpot: false },
    { id: "p_b3a",  label: "3 Bon",     short: "3",    icon: "❤️", type: "bon",   value: 3,    weight: 17,  color: "#0f766e", isJackpot: false },
    { id: "p_b5a",  label: "5 Bon",     short: "5",    icon: "🪙", type: "bon",   value: 5,    weight: 15,  color: "#10b981", isJackpot: false },
    { id: "p_ks3",  label: "3 O'pish",  short: "3",    icon: "💋", type: "kiss",  value: 3,    weight: 8,   color: "#0d9488", isJackpot: false },
    { id: "p_b25a", label: "25 Bon",    short: "25",   icon: "❤️", type: "bon",   value: 25,   weight: 7,   color: "#059669", isJackpot: false },
    { id: "p_b10",  label: "10 Bon",    short: "10",   icon: "🪙", type: "bon",   value: 10,   weight: 13,  color: "#14b8a6", isJackpot: false },
    { id: "p_x2",   label: "x2 Bonus",  short: "x2",   icon: "⭐", type: "x2",    value: 2,    weight: 4,   color: "#8b5cf6", isJackpot: false },
    { id: "p_sp1b", label: "+1 chipta", short: "+1",   icon: "🎲", type: "spins", value: 1,    weight: 9,   color: "#0284c7", isJackpot: false },
    { id: "p_b100", label: "100 Bon",   short: "100",  icon: "🔥", type: "bon",   value: 100,  weight: 2,   color: "#ec4899", isJackpot: false },
    { id: "p_sp3",  label: "+3 chipta", short: "+3",   icon: "🎁", type: "spins", value: 3,    weight: 3,   color: "#6366f1", isJackpot: false },
    { id: "p_b25b", label: "25 Bon",    short: "25",   icon: "🪙", type: "bon",   value: 25,   weight: 6,   color: "#0f766e", isJackpot: false },
    { id: "p_em3",  label: "3 Stiker",  short: "3",    icon: "😊", type: "emoji", value: 3,    weight: 5,   color: "#0d9488", isJackpot: false },
    { id: "p_b5b",  label: "5 Bon",     short: "5",    icon: "❤️", type: "bon",   value: 5,    weight: 10,  color: "#10b981", isJackpot: false }
  ];

  // --- Ichki holat ---
  let stateCache = null;
  let currentContainer = null;
  let activeDrawer = null;     // null | "buy" | "help" | "admin"
  let adminTab = "prizes";     // "prizes" | "settings"
  let editingPrizeId = null;   // null | "NEW" | prizeId
  let activeSpinToken = 0;     // Anti-freeze va double-finish himoyasi
  let finishTimerId = null;
  let lastWinSliceIndex = -1;
  let confettiRafId = null;

  function cloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeEscape(str) {
    if (typeof window.escapeHtml === "function") return window.escapeHtml(String(str ?? ""));
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeColor(color, fallback) {
    const fb = fallback || "#10b981";
    if (typeof window.safeHexColor === "function") {
      try { return window.safeHexColor(color, fb); } catch (_) {}
    }
    const s = String(color || "").trim();
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(s)) return s;
    return fb;
  }

  function safeImgUrl(val) {
    if (typeof val !== "string") return "";
    const s = val.trim();
    if (!s) return "";
    if (/^(https?:\/\/|data:image\/[a-zA-Z0-9+.-]+;base64,|\/|\.\/|\.\.\/)/i.test(s)) return s;
    if (/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(s) && !/[\s<>"'`]/.test(s)) return s;
    return "";
  }

  function toast(msg, type) {
    if (typeof window.showToast === "function") {
      try { window.showToast(msg, type); return; } catch (_) {}
    }
    const host = (currentContainer && currentContainer.querySelector("#brbToastHost")) || document.getElementById("brbToastHost");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "brb-toast " + (type ? "brb-toast--" + type : "");
    el.textContent = msg;
    host.innerHTML = "";
    host.appendChild(el);
    clearTimeout(host._t);
    host._t = setTimeout(() => el.remove(), 2900);
  }

  function genId() {
    return "p_" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  }

  function inferPrizeMeta(raw, idx) {
    const o = raw && typeof raw === "object" ? raw : {};
    const label = String(o.label || o.name || o.title || "Sovg'a").trim();
    const numMatch = label.match(/(\d+)/);
    const val = Number.isFinite(Number(o.value ?? o.amount)) && Number(o.value ?? o.amount) > 0
      ? Math.floor(Number(o.value ?? o.amount))
      : (numMatch ? Math.floor(Number(numMatch[1])) : 1);

    let type = String(o.type || "").toLowerCase().trim();
    if (!["bon", "spins", "kiss", "emoji", "x2", "gift", "custom"].includes(type)) {
      if (/chipta|spin|imkon/i.test(label)) type = "spins";
      else if (/x2|ikkibarobar|double/i.test(label)) type = "x2";
      else if (/o['`’]?pish|kiss|lab/i.test(label)) type = "kiss";
      else if (/stiker|emoji/i.test(label)) type = "emoji";
      else if (/bon|yurak|heart|coin|tanga/i.test(label) || /^\d+$/.test(label)) type = "bon";
      else type = "custom";
    }

    const icon = String(o.icon || o.emoji || (
      type === "bon" ? (val >= 1000 ? "❤️" : val >= 100 ? "🔥" : "🪙") :
      type === "spins" ? "🎲" :
      type === "kiss" ? "💋" :
      type === "x2" ? "⭐" :
      type === "emoji" ? "😊" : "🎁"
    )).trim();

    const isJackpot = Boolean(o.isJackpot) || (type === "bon" && val >= 1000 && o.isJackpot !== false);
    const weight = Number(o.weight);
    const safeWeight = Number.isFinite(weight) && weight > 0
      ? weight
      : (isJackpot ? 0.5 : (type === "bon" && val >= 100 ? 2 : 10));
    const shortTxt = String(o.short || (
      type === "x2" ? "x2" :
      type === "spins" ? `+${val}` :
      numMatch ? numMatch[1] : label.slice(0, 6)
    )).trim().slice(0, 8);

    const defaultPalette = ["#0f766e", "#10b981", "#059669", "#14b8a6", "#0d9488"];
    return {
      id: String(o.id || `p_${idx ?? 0}_${genId()}`),
      label: label.slice(0, 28),
      short: shortTxt,
      icon,
      type,
      value: val,
      weight: Math.max(0.1, Math.min(1000, Math.round(safeWeight * 100) / 100)),
      color: safeColor(o.color, isJackpot ? "#f59e0b" : defaultPalette[(idx ?? 0) % defaultPalette.length]),
      isJackpot
    };
  }

  function getExternalGameState() {
    if (!window.GAME_STATE) {
      window.GAME_STATE = {
        activeTable: 1,
        bon: 500,
        isBarabanSpinning: false,
        barabanRotation: 0,
        currentUser: { id: 1, name: "Admin", emoji: "😎", gender: "male", barabanSpins: 5, bon: 500 }
      };
    }
    const gs = window.GAME_STATE;
    if (!gs.currentUser && gs.user) gs.currentUser = gs.user;
    if (!gs.currentUser) {
      gs.currentUser = { id: 1, name: "O'yinchi", emoji: "🙂", gender: "male", barabanSpins: 0 };
    }
    if (!Number.isFinite(Number(gs.currentUser.barabanSpins))) gs.currentUser.barabanSpins = 0;
    if (!Number.isFinite(Number(gs.barabanRotation))) gs.barabanRotation = 0;
    return gs;
  }

  function getExternalDefaultConfigExchange() {
    const gc = window.GAME_CONFIG && window.GAME_CONFIG.spinExchange ? window.GAME_CONFIG.spinExchange : {};
    const price = Number(gc.priceBon ?? gc.heartsCost ?? gc.bonCost ?? gc.cost ?? gc.price ?? DEFAULT_EXCHANGE.priceBon);
    const spins = Number(gc.spinsPerPack ?? gc.spins ?? DEFAULT_EXCHANGE.spinsPerPack);
    return {
      priceBon: Number.isFinite(price) && price > 0 ? Math.floor(price) : DEFAULT_EXCHANGE.priceBon,
      spinsPerPack: Number.isFinite(spins) && spins > 0 ? Math.floor(spins) : DEFAULT_EXCHANGE.spinsPerPack,
      spinTicketCost: DEFAULT_EXCHANGE.spinTicketCost
    };
  }

  function applyConfigExchangeToGame(ex) {
    if (!window.GAME_CONFIG) window.GAME_CONFIG = {};
    const prev = window.GAME_CONFIG.spinExchange || {};
    window.GAME_CONFIG.spinExchange = {
      ...prev,
      priceBon: ex.priceBon,
      heartsCost: ex.priceBon,
      bonCost: ex.priceBon,
      cost: ex.priceBon,
      price: ex.priceBon,
      hearts: ex.priceBon,
      spinsPerPack: ex.spinsPerPack,
      spins: ex.spinsPerPack,
      spinTicketCost: ex.spinTicketCost
    };
  }

  function loadState(force) {
    if (stateCache && !force) return stateCache;
    const extDefEx = getExternalDefaultConfigExchange();
    const fallback = {
      prizes: cloneSafe(BUILTIN_DEFAULT_PRIZES),
      exchange: { ...extDefEx },
      jackpotWinner: null,
      totalSpins: 0,
      spinsSinceJackpot: 0,
      minSpinsForJackpot: DEFAULT_MIN_SPINS_JACKPOT,
      x2Pending: false,
      history: []
    };

    try {
      const raw = localStorage.getItem(BARABAN_STORAGE_KEY);
      if (!raw) {
        stateCache = fallback;
        syncGlobalPrizes(stateCache.prizes);
        applyConfigExchangeToGame(stateCache.exchange);
        return stateCache;
      }
      const parsed = JSON.parse(raw);
      const prizesArr = Array.isArray(parsed.prizes) && parsed.prizes.length >= MIN_PRIZES
        ? parsed.prizes.slice(0, MAX_PRIZES).map((p, i) => inferPrizeMeta(p, i))
        : cloneSafe(BUILTIN_DEFAULT_PRIZES);

      const exRaw = parsed.exchange && typeof parsed.exchange === "object" ? parsed.exchange : {};
      const exchange = {
        priceBon: Number(exRaw.priceBon) > 0 ? Math.floor(Number(exRaw.priceBon)) : extDefEx.priceBon,
        spinsPerPack: Number(exRaw.spinsPerPack) > 0 ? Math.floor(Number(exRaw.spinsPerPack)) : extDefEx.spinsPerPack,
        spinTicketCost: Number(exRaw.spinTicketCost) > 0 ? Math.floor(Number(exRaw.spinTicketCost)) : 1
      };

      stateCache = {
        prizes: prizesArr,
        exchange,
        jackpotWinner: parsed.jackpotWinner && typeof parsed.jackpotWinner === "object" ? parsed.jackpotWinner : null,
        totalSpins: Math.max(0, Math.floor(Number(parsed.totalSpins) || 0)),
        spinsSinceJackpot: Math.max(0, Math.floor(Number(parsed.spinsSinceJackpot) || 0)),
        minSpinsForJackpot: Number.isFinite(Number(parsed.minSpinsForJackpot))
          ? Math.max(0, Math.floor(Number(parsed.minSpinsForJackpot)))
          : DEFAULT_MIN_SPINS_JACKPOT,
        x2Pending: Boolean(parsed.x2Pending),
        history: Array.isArray(parsed.history) ? parsed.history.slice(0, 12) : []
      };
    } catch (_) {
      stateCache = fallback;
    }

    syncGlobalPrizes(stateCache.prizes);
    applyConfigExchangeToGame(stateCache.exchange);
    return stateCache;
  }

  function saveState(st) {
    stateCache = st;
    syncGlobalPrizes(st.prizes);
    applyConfigExchangeToGame(st.exchange);
    try {
      localStorage.setItem(BARABAN_STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function syncGlobalPrizes(list) {
    try { window.barabanPrizes = list; } catch (_) {}
    try {
      if (typeof barabanPrizes !== "undefined" && Array.isArray(barabanPrizes)) {
        barabanPrizes.length = 0;
        for (const item of list) barabanPrizes.push(item);
      }
    } catch (_) {}
  }

  // --- Foydalanuvchi, balans, admin va ramka yordamchilari ---
  function getTelegramUser() {
    try {
      return window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe
        ? window.Telegram.WebApp.initDataUnsafe.user || null
        : null;
    } catch (_) {
      return null;
    }
  }

  function resolveFramePreset(rawKey) {
    if (!rawKey) return "";
    const k = String(rawKey).toLowerCase();
    if (/gold|oltin|royal|crown|king|vip|premium/.test(k)) return "gold";
    if (/rainbow|kamalak|rgb|holo/.test(k)) return "rainbow";
    if (/fire|olov|flame|lava|red|qizil/.test(k)) return "fire";
    if (/ice|muz|diamond|cyan|aqua|blue/.test(k)) return "ice";
    if (/neon|cyber|violet|purple|binafsha/.test(k)) return "neon";
    if (/rose|pink|pushti|heart|yurak|sakura/.test(k)) return "rose";
    if (/emerald|green|yashil|mint/.test(k)) return "emerald";
    return "";
  }

  function getCurrentUserSnapshot() {
    const gs = getExternalGameState();
    const u = gs.currentUser || gs.user || {};
    const tg = getTelegramUser();
    const id = u.id ?? u.userId ?? (tg && tg.id) ?? 1;
    const name = String(u.name || u.nick || u.username || (tg && [tg.first_name, tg.last_name].filter(Boolean).join(" ")) || "O'yinchi").trim();
    const photoCandidates = [u.photoUrl, u.photo_url, u.avatarUrl, u.avatar_url, u.avatar, u.photo, u.img, tg && tg.photo_url];
    let photoUrl = "";
    for (const c of photoCandidates) {
      const valid = safeImgUrl(c);
      if (valid) { photoUrl = valid; break; }
    }
    const emojiRaw = (typeof u.emoji === "string" && u.emoji.trim()) ? u.emoji.trim() :
      ((typeof u.avatar === "string" && !safeImgUrl(u.avatar) && u.avatar.trim().length <= 8) ? u.avatar.trim() : "🙂");
    const rawFrame = u.avatarFrame || u.avatar_frame || u.frame || u.ramka || "";
    const frameUrl = safeImgUrl(u.frameUrl || u.frame_url || (typeof rawFrame === "string" ? rawFrame : "") || (rawFrame && rawFrame.url) || "");
    const frameKey = frameUrl ? "" : String((rawFrame && typeof rawFrame === "object") ? (rawFrame.id || rawFrame.key || rawFrame.name || "") : rawFrame).toLowerCase();
    const nickFrameKey = String(u.nickFrame || u.nick_frame || u.nameFrame || frameKey || "").toLowerCase();

    return {
      id,
      name,
      emoji: emojiRaw,
      photoUrl,
      frameKey,
      frameUrl,
      nickFrameKey,
      role: u.role || (Number(id) === 1 ? "admin" : "user")
    };
  }

  function isAdminUser() {
    const u = getCurrentUserSnapshot();
    return Number(u.id) === 1 || u.role === "admin" || Boolean(window.IS_ADMIN);
  }

  function getBalance() {
    const gs = getExternalGameState();
    const u = gs.currentUser || {};
    if (typeof u.bon === "number") return u.bon;
    if (typeof u.hearts === "number") return u.hearts;
    if (typeof gs.bon === "number") return gs.bon;
    if (typeof gs.hearts === "number") return gs.hearts;
    return 0;
  }

  function setBalance(nextVal) {
    const gs = getExternalGameState();
    const val = Math.max(0, Math.floor(Number(nextVal) || 0));
    if (gs.currentUser) {
      if (typeof gs.currentUser.bon === "number" || typeof gs.currentUser.hearts !== "number") {
        gs.currentUser.bon = val;
      }
      if (typeof gs.currentUser.hearts === "number") {
        gs.currentUser.hearts = val;
      }
    }
    if (typeof gs.bon === "number") gs.bon = val;
    if (typeof gs.hearts === "number") gs.hearts = val;
    callSyncBalance();
  }

  function getSpins() {
    const gs = getExternalGameState();
    return Math.max(0, Math.floor(Number(gs.currentUser && gs.currentUser.barabanSpins) || 0));
  }

  function setSpins(nextVal) {
    const gs = getExternalGameState();
    const val = Math.max(0, Math.floor(Number(nextVal) || 0));
    if (gs.currentUser) gs.currentUser.barabanSpins = val;
    callSyncBalance();
  }

  function callSyncBalance() {
    if (typeof window.syncBalanceUI === "function") {
      try { window.syncBalanceUI(); } catch (_) {}
    }
    if (typeof window.updateBonDisplay === "function") {
      try { window.updateBonDisplay(getBalance()); } catch (_) {}
    }
    const spinsEl = document.getElementById("baraban-spins-count");
    if (spinsEl) spinsEl.textContent = String(getSpins());
    const bonEl = document.getElementById("brbBonCount");
    if (bonEl) bonEl.textContent = getBalance().toLocaleString();
  }

  function withTimeout(promise, ms) {
    return new Promise((resolve) => {
      let settled = false;
      const t = setTimeout(() => { if (!settled) { settled = true; resolve({ timedOut: true }); } }, ms);
      Promise.resolve(promise).then(
        (res) => { if (!settled) { settled = true; clearTimeout(t); resolve({ ok: true, res }); } },
        (err) => { if (!settled) { settled = true; clearTimeout(t); resolve({ ok: false, err }); } }
      );
    });
  }

  // --- Weighted Random (1000 Bon osonlikcha tushmaydi!) ---
  function getEffectiveWeights(state) {
    const list = state.prizes;
    const jpLocked = state.minSpinsForJackpot > 0 && state.spinsSinceJackpot < state.minSpinsForJackpot;
    return list.map((p) => {
      if (p.isJackpot && jpLocked) return 0;
      const w = Number(p.weight);
      return Number.isFinite(w) && w > 0 ? w : 1;
    });
  }

  function getChancePercentMap(list) {
    const total = list.reduce((sum, p) => sum + (Number(p.weight) > 0 ? Number(p.weight) : 0), 0);
    if (total <= 0) return list.map(() => 0);
    return list.map((p) => ((Number(p.weight) > 0 ? Number(p.weight) : 0) / total) * 100);
  }

  function pickWeightedIndex(state) {
    const weights = getEffectiveWeights(state);
    const total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) {
      return Math.floor(Math.random() * state.prizes.length);
    }
    let roll = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      if (weights[i] <= 0) continue;
      roll -= weights[i];
      if (roll <= 0) return i;
    }
    for (let i = weights.length - 1; i >= 0; i--) {
      if (weights[i] > 0) return i;
    }
    return 0;
  }

  // --- SVG Wheel Generator (yangi 300x300 ham, eski 260x260 DOM ham mos!) ---
  function buildBarabanSvgSlices(customList, highlightIdx, forceNewGeom) {
    const st = loadState();
    const list = Array.isArray(customList) && customList.length >= 2 ? customList : st.prizes;
    const n = list.length;
    const angle = 360 / n;
    const isNew = Boolean(forceNewGeom || document.querySelector(".brb-stage"));
    const cx = isNew ? 150 : 130;
    const cy = isNew ? 150 : 130;
    const r = isNew ? 140 : 124;
    const icoSize = n >= 18 ? 14 : (n >= 14 ? 17 : 20);
    const txtSize = n >= 20 ? 9 : (n >= 15 ? 10.5 : (n >= 12 ? 12 : 13.5));

    return list.map((p, i) => {
      const startA = ((i * angle - 90) * Math.PI) / 180;
      const endA = (((i + 1) * angle - 90) * Math.PI) / 180;
      const x1 = cx + r * Math.cos(startA), y1 = cy + r * Math.sin(startA);
      const x2 = cx + r * Math.cos(endA), y2 = cy + r * Math.sin(endA);
      const largeArc = angle > 180 ? 1 : 0;
      const mid = i * angle + angle / 2;
      const fillCol = safeColor(p.color, p.isJackpot ? "#f59e0b" : "#10b981");
      const shortTxt = safeEscape(String(p.short || p.label || "").slice(0, 8));
      const ico = safeEscape(String(p.icon || "🎁"));
      const textRot = mid >= 180 ? 90 : -90;
      const isWin = i === highlightIdx;
      const isJp = Boolean(p.isJackpot);

      if (!isNew) {
        return `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${fillCol}" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"></path>
          <g transform="rotate(${mid.toFixed(2)} ${cx} ${cy})"><text x="${cx}" y="38" text-anchor="middle" fill="#fff" font-size="${n > 12 ? "9.5" : "11"}" font-weight="800" transform="rotate(-90 ${cx} 38)">${safeEscape(String(p.label || "").slice(0, 12))}</text></g>`;
      }

      return `<g class="brb-slice ${isJp ? "is-jackpot" : ""} ${isWin ? "is-win-glow" : ""}" id="brb-slice-${i}" data-slice-idx="${i}">
        <path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z"
              fill="${isJp ? "url(#brbJpGrad)" : fillCol}"
              stroke="rgba(255,255,255,0.42)" stroke-width="${isJp ? 1.8 : 1.15}"></path>
        <g transform="rotate(${mid.toFixed(2)} ${cx} ${cy})">
          <text x="${cx}" y="38" text-anchor="middle" dominant-baseline="central" font-size="${icoSize}" style="pointer-events:none;">${ico}</text>
          <text x="${cx}" y="76" text-anchor="middle" dominant-baseline="central"
                fill="${isJp ? "#fff7ed" : "#ffffff"}" font-size="${txtSize}" font-weight="900"
                transform="rotate(${textRot} ${cx} 76)"
                style="pointer-events:none;paint-order:stroke;stroke:rgba(0,0,0,0.45);stroke-width:2.5px;">${shortTxt}</text>
        </g>
      </g>`;
    }).join("");
  }

  function buildRimLightsHtml() {
    const dots = [];
    const total = 16;
    const cx = 150, cy = 150, r = 146;
    for (let i = 0; i < total; i++) {
      const a = ((i * (360 / total)) * Math.PI) / 180;
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      dots.push(`<circle class="brb-led ${i % 2 === 0 ? "is-a" : "is-b"}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4"></circle>`);
    }
    return dots.join("");
  }

  // --- Yutuqni hisoblash va berish (double-grant himoyasi bilan!) ---
  async function grantPrizeToPlayer(rawPrize, state) {
    const me = getCurrentUserSnapshot();
    const gs = getExternalGameState();
    const multiplier = (state.x2Pending && rawPrize.type !== "x2" && !rawPrize.isJackpot) ? 2 : 1;
    if (multiplier === 2) state.x2Pending = false;

    const prize = {
      ...rawPrize,
      awardedValue: rawPrize.type === "x2" ? 2 : Math.floor((Number(rawPrize.value) || 1) * multiplier),
      multiplier
    };
    const displayLabel = multiplier === 2
      ? `${prize.awardedValue} ${prize.type === "bon" ? "Bon" : prize.type === "spins" ? "chipta" : prize.label} (x2!)`
      : prize.label;

    const beforeBon = getBalance();
    const beforeSpins = getSpins();
    let handledByDataService = false;

    if (window.DataService && typeof window.DataService.logSpinPrize === "function") {
      const res = await withTimeout(
        window.DataService.logSpinPrize({ ...prize, value: prize.awardedValue, amount: prize.awardedValue, label: displayLabel }),
        2400
      );
      if (res.ok && !res.timedOut) {
        const afterBon = getBalance();
        const afterSpins = getSpins();
        if (afterBon !== beforeBon || afterSpins !== beforeSpins) {
          handledByDataService = true;
        }
      }
    }

    if (!handledByDataService) {
      if (prize.type === "bon") {
        setBalance(beforeBon + prize.awardedValue);
      } else if (prize.type === "spins") {
        setSpins(beforeSpins + prize.awardedValue);
      } else if (prize.type === "x2") {
        state.x2Pending = true;
      } else if (prize.type === "kiss") {
        const u = gs.currentUser;
        if (u) u.kisses = (Number(u.kisses) || 0) + prize.awardedValue;
      } else if (prize.type === "emoji") {
        const u = gs.currentUser;
        if (u) u.emojiGifts = (Number(u.emojiGifts) || 0) + prize.awardedValue;
      }
    } else if (prize.type === "x2") {
      state.x2Pending = true;
    }

    state.totalSpins += 1;
    if (prize.isJackpot) {
      state.spinsSinceJackpot = 0;
      const winnerObj = {
        ...me,
        prizeLabel: displayLabel,
        value: prize.awardedValue,
        wonAt: Date.now()
      };
      state.jackpotWinner = winnerObj;
      try {
        window.dispatchEvent(new CustomEvent("shisha:jackpotWon", { detail: winnerObj }));
      } catch (_) {}
      if (typeof window.onBarabanJackpot === "function") {
        try { window.onBarabanJackpot(winnerObj); } catch (_) {}
      }
      if (window.socket && typeof window.socket.emit === "function") {
        try { window.socket.emit("baraban:jackpot", winnerObj); } catch (_) {}
      }
    } else {
      state.spinsSinceJackpot += 1;
    }

    state.history.unshift({
      label: displayLabel,
      icon: prize.icon,
      type: prize.type,
      isJackpot: Boolean(prize.isJackpot),
      at: Date.now()
    });
    if (state.history.length > 10) state.history = state.history.slice(0, 10);
    saveState(state);

    try {
      window.dispatchEvent(new CustomEvent("shisha:barabanPrize", { detail: { prize, displayLabel, user: me } }));
    } catch (_) {}

    callSyncBalance();
    return { prize, displayLabel, isJackpot: Boolean(prize.isJackpot), winner: prize.isJackpot ? state.jackpotWinner : null };
  }

  // --- Chipta sotib olish (Admin belgilagan narxda!) ---
  async function exchangeForSpins(packCount) {
    const packs = Math.max(1, Math.floor(Number(packCount) || 1));
    const st = loadState();
    const totalCost = st.exchange.priceBon * packs;
    const totalSpins = st.exchange.spinsPerPack * packs;

    const beforeBon = getBalance();
    const beforeSpins = getSpins();

    if (beforeBon < totalCost) {
      toast(`Bon yetarli emas! Kerak: ${totalCost.toLocaleString()} Bon.`, "error");
      return { ok: false, error: "Bon yetarli emas" };
    }

    let handled = false;
    if (window.DataService && typeof window.DataService.exchangeHeartsForSpins === "function" && packs === 1) {
      const r = await withTimeout(
        window.DataService.exchangeHeartsForSpins(getExternalGameState().currentUser, { cost: totalCost, spins: totalSpins, packs }),
        2400
      );
      if (r.ok && !r.timedOut && r.res && r.res.ok) {
        const afterBon = getBalance();
        const afterSpins = getSpins();
        if (afterBon !== beforeBon || afterSpins !== beforeSpins) {
          handled = true;
        }
      }
    }

    if (!handled) {
      setBalance(beforeBon - totalCost);
      setSpins(beforeSpins + totalSpins);
    }

    callSyncBalance();
    try {
      window.dispatchEvent(new CustomEvent("shisha:ticketsBought", { detail: { packs, cost: totalCost, spins: totalSpins } }));
    } catch (_) {}
    if (typeof window.onBarabanTicketPurchase === "function") {
      try { window.onBarabanTicketPurchase({ packs, cost: totalCost, spins: totalSpins }); } catch (_) {}
    }

    toast(`+${totalSpins} chipta qo'shildi! (-${totalCost.toLocaleString()} Bon)`);
    if (currentContainer && document.body.contains(currentContainer)) {
      refreshDynamicParts(currentContainer);
    }
    return { ok: true, spins: getSpins(), added: totalSpins, cost: totalCost };
  }

  // --- Asosiy Aylantirish (qotmaydigan, cheksiz ketma-ket ishlaydi!) ---
  function spinBaraban() {
    const gs = getExternalGameState();
    const st = loadState();
    if (gs.isBarabanSpinning) return;

    const needTickets = Math.max(1, Number(st.exchange.spinTicketCost) || 1);
    if (getSpins() < needTickets) {
      toast(`Chipta yetarli emas (${needTickets} ta kerak)!`, "warn");
      if (currentContainer && document.body.contains(currentContainer)) {
        activeDrawer = "buy";
        updateDrawerArea(currentContainer);
      }
      return;
    }

    const wheel = document.getElementById("baraban-wheel");
    const btn = document.getElementById("baraban-spin-btn");
    const resultEl = document.getElementById("baraban-result");
    const stageEl = document.querySelector(".brb-stage");
    const pointerEl = document.querySelector(".brb-pointer");
    if (!wheel || !btn) return;

    const list = st.prizes;
    if (list.length < MIN_PRIZES) return;

    if (lastWinSliceIndex >= 0) {
      const prevWin = document.getElementById(`brb-slice-${lastWinSliceIndex}`);
      if (prevWin) prevWin.classList.remove("is-win-glow");
      lastWinSliceIndex = -1;
    }

    gs.isBarabanSpinning = true;
    const myToken = ++activeSpinToken;
    setSpins(getSpins() - needTickets);
    btn.disabled = true;
    btn.classList.add("is-spinning");
    btn.textContent = "Aylanmoqda...";
    if (resultEl) {
      resultEl.classList.remove("is-visible", "is-jackpot-res");
      resultEl.classList.add("hidden");
    }

    const idx = pickWeightedIndex(st);
    const sector = 360 / list.length;
    const isLeftPointer = stageEl && stageEl.getAttribute("data-pointer") === "left";
    const pointerAngle = isLeftPointer ? 270 : 0; // Left 9 o'clock = 270° | Legacy Top = 0°
    const mid = idx * sector + sector / 2;
    const jitter = (Math.random() - 0.5) * (sector * 0.45);
    const targetMod = (pointerAngle - (mid + jitter) + 720) % 360;
    const curMod = ((gs.barabanRotation % 360) + 360) % 360;
    const delta = (targetMod - curMod + 360) % 360;

    gs.barabanRotation += 360 * 5 + delta;
    wheel.classList.add("is-spinning");
    wheel.style.transform = `translate3d(0,0,0) rotate(${gs.barabanRotation.toFixed(2)}deg)`;

    let finalized = false;
    async function finalizeSpin() {
      if (finalized || myToken !== activeSpinToken) return;
      finalized = true;
      clearTimeout(finishTimerId);
      finishTimerId = null;
      wheel.removeEventListener("transitionend", onEnd);
      wheel.classList.remove("is-spinning");

      if (pointerEl) {
        pointerEl.classList.remove("is-hit");
        void pointerEl.offsetWidth;
        pointerEl.classList.add("is-hit");
      }

      lastWinSliceIndex = idx;
      const winSlice = document.getElementById(`brb-slice-${idx}`);
      if (winSlice) winSlice.classList.add("is-win-glow");

      let granted;
      try {
        granted = await grantPrizeToPlayer(list[idx], st);
      } catch (_) {
        granted = { prize: list[idx], displayLabel: list[idx].label, isJackpot: Boolean(list[idx].isJackpot), winner: null };
      }

      if (resultEl) {
        resultEl.innerHTML = granted.isJackpot
          ? `👑 KATTA YUTUQ! ${safeEscape(granted.displayLabel)}!`
          : `✨ Siz yutdingiz: <b>${safeEscape(granted.prize.icon)} ${safeEscape(granted.displayLabel)}</b>`;
        resultEl.classList.remove("hidden");
        resultEl.classList.add("is-visible");
        if (granted.isJackpot) resultEl.classList.add("is-jackpot-res");
      }

      toast(granted.isJackpot ? `👑 JACKPOT! ${granted.displayLabel}!` : `🎉 Yutuq: ${granted.displayLabel}`);

      if (granted.isJackpot && granted.winner) {
        launchJackpotCelebration(granted.winner, false);
      }

      // Darhol keyingi aylantirishga ochish (qotmaslik kafolati!)
      gs.isBarabanSpinning = false;
      btn.disabled = false;
      btn.classList.remove("is-spinning");
      btn.textContent = "Aylantirish";

      if (currentContainer && document.body.contains(currentContainer)) {
        refreshDynamicParts(currentContainer);
        if (granted.isJackpot) {
          const wCard = currentContainer.querySelector("#brbWinnerCard");
          if (wCard) {
            wCard.classList.add("is-just-won");
            setTimeout(() => wCard.classList.remove("is-just-won"), 2200);
          }
        }
      }
    }

    function onEnd(e) {
      if (e.target === wheel && e.propertyName === "transform") {
        finalizeSpin();
      }
    }

    wheel.addEventListener("transitionend", onEnd);
    finishTimerId = setTimeout(finalizeSpin, 3650);
  }

  // --- Jackpot Tabriklash Effekti (engil Canvas konfetti + overlay) ---
  function renderAvatarBadge(user, sizeCls) {
    const u = user || {};
    const preset = resolveFramePreset(u.frameKey);
    const frameCls = preset ? `brb-frame--${preset}` : "";
    const initial = safeEscape((u.name || "?").trim().charAt(0).toUpperCase() || "?");
    return `
      <span class="brb-avatar brb-avatar--${sizeCls || "sm"} ${frameCls}">
        <span class="brb-avatar-inner">
          ${u.photoUrl
            ? `<img class="brb-avatar-img" src="${safeEscape(u.photoUrl)}" alt="${safeEscape(u.name)}" referrerpolicy="no-referrer" />
               <span class="brb-avatar-fb" style="display:none;">${safeEscape(u.emoji || initial)}</span>`
            : `<span class="brb-avatar-fb">${safeEscape(u.emoji || initial)}</span>`
          }
        </span>
        ${u.frameUrl ? `<img class="brb-avatar-frame-img" src="${safeEscape(u.frameUrl)}" alt="" />` : ""}
      </span>
    `;
  }

  function stopConfetti() {
    if (confettiRafId) {
      cancelAnimationFrame(confettiRafId);
      confettiRafId = null;
    }
    const oldCanvas = document.getElementById("brbConfettiCanvas");
    if (oldCanvas) oldCanvas.remove();
  }

  function startConfetti(durationMs) {
    stopConfetti();
    const canvas = document.createElement("canvas");
    canvas.id = "brbConfettiCanvas";
    canvas.className = "brb-confetti-canvas";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const colors = ["#fbbf24", "#f472b6", "#34d399", "#38bdf8", "#a855f7", "#fef08a", "#fb7185"];
    const count = 72;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.4,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 4.2,
      vy: 2.5 + Math.random() * 4.2,
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 10,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const startTime = performance.now();
    const maxTime = durationMs || 4600;

    function tick(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const fade = elapsed > maxTime - 900 ? Math.max(0, (maxTime - elapsed) / 900) : 1;
      ctx.globalAlpha = fade;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.rot += p.vr;
        if (p.y > window.innerHeight + 30 && elapsed < maxTime - 1500) {
          p.y = -20;
          p.x = Math.random() * window.innerWidth;
          p.vy = 2.5 + Math.random() * 3.5;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (elapsed < maxTime) {
        confettiRafId = requestAnimationFrame(tick);
      } else {
        stopConfetti();
      }
    }
    confettiRafId = requestAnimationFrame(tick);
  }

  function launchJackpotCelebration(winner, isPreview) {
    startConfetti(4800);
    const prev = document.getElementById("brbJackpotOverlay");
    if (prev) prev.remove();

    const overlay = document.createElement("div");
    overlay.id = "brbJackpotOverlay";
    overlay.className = "brb-jp-overlay";
    overlay.innerHTML = `
      <div class="brb-jp-card" role="dialog" aria-modal="true">
        <div class="brb-jp-crown">👑</div>
        <div class="brb-jp-badge">${isPreview ? "SINOV EFFEKTI" : "TABRIKLAYMIZ!"}</div>
        <div class="brb-jp-title">KATTA YUTUQ!</div>
        <div class="brb-jp-avatar-wrap">${renderAvatarBadge(winner, "lg")}</div>
        <div class="brb-jp-name">${safeEscape(winner.name || "O'yinchi")}</div>
        <div class="brb-jp-prize">❤️ ${safeEscape(winner.prizeLabel || "1000 Bon")}</div>
        <div class="brb-jp-sub">
          ${isPreview
            ? "Bu sinov ko'rinishi — haqiqiy yutuqda profil pastdagi G'olib kartasiga tushadi."
            : "Profilingiz pastdagi G'olib bo'limiga joylandi! O'yinni bemalol davom ettirishingiz mumkin."}
        </div>
        <button type="button" class="brb-jp-btn" id="brbJpContinueBtn">Davom etish</button>
      </div>
    `;
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.id === "brbJpContinueBtn") {
        overlay.classList.add("is-closing");
        setTimeout(() => {
          overlay.remove();
          const wCard = document.getElementById("brbWinnerCard");
          if (wCard && typeof wCard.scrollIntoView === "function") {
            wCard.scrollIntoView({ behavior: "smooth", block: "end" });
          }
        }, 180);
      }
    });
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add("is-open"));
  }

  // --- CSS dizayn (dark glassmorphism + oltin baraban) ---
  function injectStyles() {
    if (document.getElementById("brbCustomStylesV2")) return;
    const style = document.createElement("style");
    style.id = "brbCustomStylesV2";
    style.textContent = `
      .brb-modal-overlay {
        position: fixed; inset: 0; z-index: 9998;
        background: rgba(5, 8, 17, 0.8);
        backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
        padding: 10px; opacity: 0; pointer-events: none;
        transition: opacity .15s ease;
      }
      .brb-modal-overlay.is-open { opacity: 1; pointer-events: auto; }
      .brb-modal-sheet {
        width: 100%; max-width: 430px; max-height: 92vh;
        display: flex; flex-direction: column;
        background: linear-gradient(180deg, #121a2d 0%, #0b101d 100%);
        border: 1px solid rgba(251, 191, 36, .24);
        border-radius: 22px;
        box-shadow: 0 24px 60px rgba(0,0,0,.65);
        overflow: hidden;
      }
      .brb-modal-body {
        padding: 10px 12px 12px;
        overflow-y: auto; -webkit-overflow-scrolling: touch;
      }

      .brb-wrap {
        display: flex; flex-direction: column; gap: 9px;
        color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .brb-wrap * { box-sizing: border-box; }

      .brb-topbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .brb-title {
        font-size: 16px; font-weight: 900;
        background: linear-gradient(90deg, #fef08a, #f59e0b);
        -webkit-background-clip: text; background-clip: text; color: transparent;
      }
      .brb-icon-group { display: flex; align-items: center; gap: 6px; }
      .brb-ico-btn {
        width: 31px; height: 31px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,.15);
        background: rgba(255,255,255,.07);
        color: #e2e8f0; display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; -webkit-tap-highlight-color: transparent;
      }
      .brb-ico-btn.is-active { border-color: #fbbf24; color: #fde047; background: rgba(245,158,11,.18); }
      .brb-ico-btn--admin { border-color: rgba(56,189,248,.4); color: #7dd3fc; }

      .brb-stats-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 7px 10px; border-radius: 14px;
        background: rgba(20, 27, 45, .86);
        border: 1px solid rgba(255,255,255,.09);
      }
      .brb-chances-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 800; color: #e2e8f0; }
      .brb-chances-badge {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 3px 4px 3px 8px; border-radius: 999px;
        background: rgba(15, 23, 42, .92);
        border: 1px solid rgba(52,211,153,.4);
        color: #fff; font-weight: 900; font-size: 12.5px;
      }
      .brb-plus-btn {
        width: 22px; height: 22px; border-radius: 50%; border: 0; cursor: pointer;
        background: linear-gradient(135deg, #22c55e, #059669);
        color: #fff; display: inline-flex; align-items: center; justify-content: center;
      }
      .brb-plus-btn:active { transform: scale(.9); }
      .brb-bon-pill {
        padding: 4px 10px; border-radius: 999px;
        background: rgba(244, 63, 94, .14);
        border: 1px solid rgba(251, 113, 133, .38);
        color: #fecdd3; font-size: 12px; font-weight: 800;
      }

      .brb-drawer {
        padding: 11px; border-radius: 15px;
        background: rgba(10, 16, 30, .97);
        border: 1px solid rgba(251, 191, 36, .38);
        display: flex; flex-direction: column; gap: 8px;
        animation: brbSlide .15s ease-out;
      }
      @keyframes brbSlide {
        from { opacity: 0; transform: translateY(-5px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .brb-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .brb-drawer-title { font-size: 12.5px; font-weight: 800; color: #fde047; }
      .brb-note { font-size: 11px; color: #cbd5e1; line-height: 1.45; }
      .brb-pack-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .brb-pack-btn {
        padding: 8px 6px; border-radius: 11px;
        border: 1px solid rgba(52,211,153,.4);
        background: linear-gradient(145deg, rgba(16,185,129,.2), rgba(5,150,105,.12));
        color: #ecfdf5; text-align: center; cursor: pointer;
        font-size: 11.5px; font-weight: 800;
      }
      .brb-pack-btn span { display: block; font-size: 10px; color: #fde68a; margin-top: 2px; font-weight: 700; }
      .brb-pack-btn:active { transform: scale(.95); }

      .brb-stage {
        position: relative; width: 286px; height: 286px;
        margin: 2px auto;
        display: flex; align-items: center; justify-content: center;
      }
      .brb-wheel-glow {
        position: absolute; inset: 8px; border-radius: 50%;
        background: radial-gradient(circle, rgba(251,191,36,.16) 0%, rgba(16,185,129,.12) 55%, transparent 72%);
        pointer-events: none;
      }
      .brb-wheel-svg {
        width: 282px; height: 282px; display: block; border-radius: 50%;
        will-change: transform;
        transform: translate3d(0,0,0) rotate(0deg);
        transition: transform 3.35s cubic-bezier(0.12, 0.78, 0.14, 1);
        filter: drop-shadow(0 10px 22px rgba(0,0,0,.5));
      }
      .brb-wheel-svg.is-spinning { filter: drop-shadow(0 12px 26px rgba(251,191,36,.28)); }

      .brb-led { fill: #fef9c3; }
      .brb-led.is-a { animation: brbLedBlink 1.1s infinite alternate; }
      .brb-led.is-b { animation: brbLedBlink 1.1s .55s infinite alternate; }
      @keyframes brbLedBlink {
        from { opacity: .45; fill: #fde047; }
        to   { opacity: 1;   fill: #ffffff; }
      }

      .brb-slice.is-win-glow path {
        stroke: #ffffff !important; stroke-width: 3px !important;
        filter: brightness(1.38) drop-shadow(0 0 10px #fde047);
        animation: brbSlicePulse .65s ease-in-out infinite alternate;
      }
      @keyframes brbSlicePulse {
        from { filter: brightness(1.22); }
        to   { filter: brightness(1.62); }
      }

      .brb-hub-btn {
        position: absolute; width: 58px; height: 58px; border-radius: 50%;
        border: 3.5px solid #f59e0b;
        background: radial-gradient(circle at 35% 30%, #ffffff, #e2e8f0 65%, #cbd5e1 100%);
        box-shadow: 0 4px 16px rgba(0,0,0,.5), inset 0 2px 4px rgba(255,255,255,.9);
        display: flex; align-items: center; justify-content: center;
        font-size: 26px; cursor: pointer; z-index: 4;
        -webkit-tap-highlight-color: transparent;
      }
      .brb-hub-btn:active { transform: scale(.92); }

      .brb-pointer {
        position: absolute; left: -10px; top: 50%;
        transform: translateY(-50%);
        width: 44px; height: 42px; z-index: 6; pointer-events: none;
        filter: drop-shadow(0 4px 8px rgba(0,0,0,.55));
      }
      .brb-pointer.is-hit { animation: brbPointerBounce .35s ease; }
      @keyframes brbPointerBounce {
        0% { transform: translateY(-50%) scale(1); }
        45% { transform: translateY(-50%) translateX(5px) scale(1.1); }
        100% { transform: translateY(-50%) scale(1); }
      }

      .brb-result {
        text-align: center; padding: 7px 12px; border-radius: 12px;
        font-size: 13px; font-weight: 800;
        background: linear-gradient(90deg, rgba(16,185,129,.22), rgba(245,158,11,.25), rgba(16,185,129,.22));
        border: 1px solid rgba(251,191,36,.65);
        color: #fef9c3;
        box-shadow: 0 0 16px rgba(251,191,36,.28);
        animation: brbResultGlow .8s ease-in-out infinite alternate;
      }
      .brb-result.hidden { display: none; }
      .brb-result.is-jackpot-res {
        background: linear-gradient(90deg, #f59e0b, #ec4899, #f59e0b);
        color: #fff; font-size: 14px;
      }
      @keyframes brbResultGlow {
        from { box-shadow: 0 0 10px rgba(251,191,36,.22); }
        to   { box-shadow: 0 0 22px rgba(251,191,36,.52); }
      }

      .brb-controls { display: flex; flex-direction: column; align-items: center; gap: 6px; }
      .brb-price-line { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 700; color: #cbd5e1; }
      .brb-x2-tag {
        padding: 2px 7px; border-radius: 999px;
        background: rgba(139,92,246,.3); border: 1px solid #a78bfa;
        color: #ede9fe; font-size: 10.5px; font-weight: 800;
      }
      .brb-spin-btn {
        width: 100%; max-width: 240px; padding: 11px 18px; border-radius: 14px;
        border: 1px solid rgba(255,255,255,.32);
        background: linear-gradient(135deg, #84cc16 0%, #10b981 100%);
        color: #052e16; font-size: 15px; font-weight: 900;
        box-shadow: 0 8px 20px rgba(16,185,129,.35);
        cursor: pointer; -webkit-tap-highlight-color: transparent;
        transition: transform .1s ease, filter .15s ease;
      }
      .brb-spin-btn:active { transform: scale(.96); }
      .brb-spin-btn:disabled { opacity: .65; filter: saturate(.65); cursor: not-allowed; }

      .brb-winner-card {
        display: flex; align-items: center; gap: 10px;
        padding: 8px 10px; border-radius: 14px;
        background: linear-gradient(135deg, rgba(245,158,11,.14), rgba(15,23,42,.92));
        border: 1px solid rgba(251,191,36,.42);
        cursor: pointer; -webkit-tap-highlight-color: transparent;
      }
      .brb-winner-card.is-just-won {
        box-shadow: 0 0 26px rgba(251,191,36,.75);
        border-color: #fef08a;
        animation: brbResultGlow .55s ease-in-out infinite alternate;
      }
      .brb-winner-card.is-empty {
        border-style: dashed; border-color: rgba(148,163,184,.3);
        background: rgba(15,23,42,.7); cursor: default;
      }
      .brb-winner-body { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 2px; }
      .brb-winner-lbl { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 900; color: #fde047; }
      .brb-winner-txt { font-size: 11.5px; color: #f8fafc; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .brb-winner-time { font-size: 10px; color: #94a3b8; font-weight: 600; }

      .brb-avatar {
        position: relative; display: inline-flex; align-items: center; justify-content: center;
        border-radius: 50%; padding: 2px; flex-shrink: 0;
        background: linear-gradient(135deg, #fde047, #f59e0b);
      }
      .brb-avatar--sm { width: 42px; height: 42px; }
      .brb-avatar--lg { width: 78px; height: 78px; padding: 3.5px; }
      .brb-avatar-inner {
        width: 100%; height: 100%; border-radius: 50%; overflow: hidden; background: #1e293b;
        display: flex; align-items: center; justify-content: center;
      }
      .brb-avatar-img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .brb-avatar-fb { font-size: 18px; line-height: 1; }
      .brb-avatar--lg .brb-avatar-fb { font-size: 36px; }
      .brb-avatar-frame-img { position: absolute; inset: -14%; width: 128%; height: 128%; object-fit: contain; pointer-events: none; }
      .brb-frame--neon { background: linear-gradient(135deg, #a855f7, #ec4899); }
      .brb-frame--ice  { background: linear-gradient(135deg, #67e8f9, #3b82f6); }
      .brb-frame--rose { background: linear-gradient(135deg, #fb7185, #ec4899); }
      .brb-frame--fire { background: linear-gradient(135deg, #ef4444, #f97316, #fde047); }
      .brb-frame--emerald { background: linear-gradient(135deg, #34d399, #10b981); }
      .brb-frame--rainbow { background: conic-gradient(#f43f5e, #f59e0b, #22c55e, #3b82f6, #a855f7, #f43f5e); }

      .brb-tabs { display: flex; gap: 5px; }
      .brb-tab {
        flex: 1; padding: 6px 8px; border-radius: 9px; font-size: 11px; font-weight: 800;
        border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.04);
        color: #94a3b8; cursor: pointer;
      }
      .brb-tab.is-active { background: rgba(56,189,248,.22); border-color: #38bdf8; color: #fff; }
      .brb-admin-list { max-height: 210px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; }
      .brb-admin-row {
        display: flex; align-items: center; gap: 6px; padding: 6px 7px; border-radius: 10px;
        background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08);
      }
      .brb-swatch { width: 14px; height: 14px; border-radius: 4px; flex-shrink: 0; border: 1px solid rgba(255,255,255,.35); }
      .brb-admin-info { min-width: 0; flex: 1; }
      .brb-admin-name { font-size: 11.5px; font-weight: 800; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .brb-admin-meta { font-size: 10px; color: #94a3b8; font-weight: 600; }
      .brb-mini-btn {
        width: 26px; height: 26px; border-radius: 7px;
        border: 1px solid rgba(255,255,255,.14); background: rgba(30,41,59,.9);
        color: #e2e8f0; display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; flex-shrink: 0;
      }
      .brb-mini-btn--del { color: #fda4af; border-color: rgba(244,63,94,.3); }
      .brb-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .brb-field { display: flex; flex-direction: column; gap: 3px; }
      .brb-field label { font-size: 10px; color: #94a3b8; font-weight: 700; }
      .brb-input {
        width: 100%; padding: 7px 8px; border-radius: 9px;
        border: 1px solid rgba(255,255,255,.18); background: rgba(15,23,42,.95);
        color: #fff; font-size: 11.5px; outline: none;
      }
      .brb-input:focus { border-color: #fbbf24; }
      .brb-btn {
        padding: 8px 10px; border-radius: 10px; font-size: 11.5px; font-weight: 800;
        border: 1px solid rgba(255,255,255,.16); background: rgba(30,41,59,.95);
        color: #fff; cursor: pointer;
      }
      .brb-btn--gold { background: linear-gradient(135deg, #f59e0b, #d97706); color: #111827; border-color: rgba(255,255,255,.3); }
      .brb-btn--pink { background: linear-gradient(135deg, #ec4899, #8b5cf6); border-color: rgba(255,255,255,.3); }

      .brb-confetti-canvas { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 10020; }
      .brb-jp-overlay {
        position: fixed; inset: 0; z-index: 10015;
        background: rgba(5, 8, 17, .76);
        backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center; padding: 18px;
        opacity: 0; transition: opacity .18s ease;
      }
      .brb-jp-overlay.is-open { opacity: 1; }
      .brb-jp-overlay.is-closing { opacity: 0; }
      .brb-jp-card {
        width: 100%; max-width: 330px; padding: 22px 18px 18px; border-radius: 24px;
        background: radial-gradient(circle at top, #451a03 0%, #171e31 58%, #0b101d 100%);
        border: 2px solid #fbbf24;
        box-shadow: 0 0 42px rgba(251,191,36,.45), 0 22px 50px rgba(0,0,0,.7);
        text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px;
        transform: scale(.9); transition: transform .22s cubic-bezier(.18,.89,.32,1.28);
      }
      .brb-jp-overlay.is-open .brb-jp-card { transform: scale(1); }
      .brb-jp-crown { font-size: 40px; line-height: 1; }
      .brb-jp-badge {
        padding: 3px 10px; border-radius: 999px;
        background: rgba(251,191,36,.2); border: 1px solid #fbbf24;
        color: #fde047; font-size: 10.5px; font-weight: 900; letter-spacing: .06em;
      }
      .brb-jp-title { font-size: 22px; font-weight: 900; color: #fff; }
      .brb-jp-avatar-wrap { margin: 4px 0; }
      .brb-jp-name { font-size: 16px; font-weight: 900; color: #fef08a; }
      .brb-jp-prize {
        padding: 6px 14px; border-radius: 999px;
        background: linear-gradient(135deg, #f59e0b, #ec4899);
        color: #fff; font-size: 15px; font-weight: 900;
        box-shadow: 0 0 18px rgba(236,72,153,.45);
      }
      .brb-jp-sub { font-size: 11.5px; color: #cbd5e1; line-height: 1.4; }
      .brb-jp-btn {
        width: 100%; margin-top: 6px; padding: 11px; border-radius: 13px; border: 0;
        background: linear-gradient(135deg, #22c55e, #059669);
        color: #fff; font-size: 14px; font-weight: 900; cursor: pointer;
      }

      #brbToastHost { position: sticky; bottom: 2px; z-index: 50; pointer-events: none; }
      .brb-toast {
        padding: 8px 11px; border-radius: 10px; font-size: 11.5px; font-weight: 700;
        text-align: center; background: rgba(15,23,42,.97);
        border: 1px solid rgba(52,211,153,.6); color: #ecfdf5;
      }
      .brb-toast--error { border-color: rgba(248,113,113,.75); color: #fef2f2; }
      .brb-toast--warn  { border-color: rgba(251,191,36,.75); color: #fef3c7; }
    `;
    document.head.appendChild(style);
  }

  function formatTimeShort(ts) {
    if (!ts) return "";
    try {
      const d = new Date(Number(ts));
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (_) {
      return "";
    }
  }

  function buildWinnerCardHtml(state) {
    const w = state.jackpotWinner;
    if (!w) {
      return `
        <div class="brb-winner-card is-empty" id="brbWinnerCard">
          <div class="brb-avatar brb-avatar--sm"><span class="brb-avatar-inner"><span class="brb-avatar-fb">👑</span></span></div>
          <div class="brb-winner-body">
            <span class="brb-winner-lbl">G'olib</span>
            <span class="brb-winner-txt">Hali katta yutuq olinmagan — birinchi bo'ling!</span>
          </div>
        </div>
      `;
    }
    return `
      <div class="brb-winner-card" id="brbWinnerCard" data-brb-action="open-winner-profile" title="Profilni ko'rish">
        ${renderAvatarBadge(w, "sm")}
        <div class="brb-winner-body">
          <span class="brb-winner-lbl">${ICONS.crown} G'olib</span>
          <span class="brb-winner-txt">${safeEscape(w.name)} katta yutuq oldi: ❤️ ${safeEscape(w.prizeLabel || "1000 Bon")}</span>
          ${w.wonAt ? `<span class="brb-winner-time">Oxirgi yutuq: ${formatTimeShort(w.wonAt)}</span>` : ""}
        </div>
      </div>
    `;
  }

  function buildAdminPrizeFormHtml(state) {
    const editing = editingPrizeId === "NEW"
      ? { id: "", label: "", short: "", icon: "🪙", type: "bon", value: 15, weight: 8, color: "#10b981", isJackpot: false }
      : state.prizes.find(p => p.id === editingPrizeId);
    if (!editing) return "";

    return `
      <div style="padding:8px;border-radius:11px;background:rgba(255,255,255,.04);border:1px solid rgba(56,189,248,.35);display:flex;flex-direction:column;gap:6px;">
        <div class="brb-note" style="color:#7dd3fc;"><b>${editingPrizeId === "NEW" ? "Yangi sovg'a qo'shish" : "Sovg'ani tahrirlash"}</b></div>
        <div class="brb-form-grid">
          <div class="brb-field">
            <label>Nomi (masalan: 50 Bon)</label>
            <input id="brbEditLabel" class="brb-input" maxlength="26" value="${safeEscape(editing.label)}" placeholder="50 Bon" />
          </div>
          <div class="brb-field">
            <label>Qisqa (barabanda)</label>
            <input id="brbEditShort" class="brb-input" maxlength="8" value="${safeEscape(editing.short)}" placeholder="50" />
          </div>
          <div class="brb-field">
            <label>Turi</label>
            <select id="brbEditType" class="brb-input">
              <option value="bon" ${editing.type === "bon" ? "selected" : ""}>Bon / Yurak</option>
              <option value="spins" ${editing.type === "spins" ? "selected" : ""}>Chipta</option>
              <option value="kiss" ${editing.type === "kiss" ? "selected" : ""}>O'pish</option>
              <option value="emoji" ${editing.type === "emoji" ? "selected" : ""}>Emoji / Stiker</option>
              <option value="x2" ${editing.type === "x2" ? "selected" : ""}>x2 Bonus</option>
              <option value="gift" ${editing.type === "gift" ? "selected" : ""}>Maxsus sovg'a</option>
            </select>
          </div>
          <div class="brb-field">
            <label>Soni / Miqdori</label>
            <input id="brbEditValue" type="number" min="1" class="brb-input" value="${editing.value}" />
          </div>
          <div class="brb-field">
            <label>Emoji</label>
            <input id="brbEditIcon" class="brb-input" maxlength="6" value="${safeEscape(editing.icon)}" placeholder="🪙" />
          </div>
          <div class="brb-field">
            <label>Ehtimollik (og'irlik)</label>
            <input id="brbEditWeight" type="number" min="0.1" max="500" step="0.1" class="brb-input" value="${editing.weight}" />
          </div>
          <div class="brb-field">
            <label>Bo'lim rangi</label>
            <input id="brbEditColor" type="color" class="brb-input" style="height:32px;padding:2px;" value="${safeColor(editing.color, "#10b981")}" />
          </div>
          <div class="brb-field" style="justify-content:center;">
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;color:#fde047;margin-top:14px;">
              <input id="brbEditJackpot" type="checkbox" ${editing.isJackpot ? "checked" : ""} />
              Katta yutuq (Jackpot)
            </label>
          </div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="brb-btn brb-btn--gold" data-brb-action="save-prize" style="flex:1;">Saqlash</button>
          <button type="button" class="brb-btn" data-brb-action="cancel-edit-prize">Bekor</button>
        </div>
      </div>
    `;
  }

  function buildDrawerHtml(state) {
    if (activeDrawer === "help") {
      return `
        <div class="brb-drawer-head">
          <span class="brb-drawer-title">Qanday o'ynaladi?</span>
          <button type="button" class="brb-mini-btn" data-brb-action="close-drawer">${ICONS.close}</button>
        </div>
        <div class="brb-note">
          • <b>«Aylantirish»</b> yoki markazdagi yurakni bosing — baraban aylanadi va yutuq darhol hisobingizga qo'shiladi.<br>
          • <b>Chipta (+)</b> tugmasi orqali <b>${state.exchange.priceBon.toLocaleString()} Bon</b> evaziga <b>${state.exchange.spinsPerPack} ta</b> chipta olasiz.<br>
          • <b>x2 Bonus</b> keyingi oddiy yutuqni 2 barobar ko'paytiradi (katta yutuqqa qo'llanilmaydi).<br>
          • <b>Katta yutuq (1000 Bon)</b> juda kam tushadi! Uni yutgan o'yinchi keyingi g'olib chiqquncha pastki <b>G'olib</b> kartasida turadi.
        </div>
      `;
    }

    if (activeDrawer === "buy") {
      const p1 = state.exchange.priceBon;
      const s1 = state.exchange.spinsPerPack;
      return `
        <div class="brb-drawer-head">
          <span class="brb-drawer-title">Chipta sotib olish</span>
          <button type="button" class="brb-mini-btn" data-brb-action="close-drawer">${ICONS.close}</button>
        </div>
        <div class="brb-note">
          1 paket: <b>${s1} ta chipta</b> = <b style="color:#fde047;">${p1.toLocaleString()} Bon</b> •
          Balansingiz: <b style="color:#6ee7b7;">${getBalance().toLocaleString()} Bon</b>
        </div>
        <div class="brb-pack-grid">
          <button type="button" class="brb-pack-btn" data-brb-action="buy-pack" data-packs="1">
            +${s1} chipta<span>${p1.toLocaleString()} Bon</span>
          </button>
          <button type="button" class="brb-pack-btn" data-brb-action="buy-pack" data-packs="5">
            +${s1 * 5} chipta<span>${(p1 * 5).toLocaleString()} Bon</span>
          </button>
          <button type="button" class="brb-pack-btn" data-brb-action="buy-pack" data-packs="10">
            +${s1 * 10} chipta<span>${(p1 * 10).toLocaleString()} Bon</span>
          </button>
        </div>
      `;
    }

    if (activeDrawer === "admin" && isAdminUser()) {
      const percents = getChancePercentMap(state.prizes);
      const listHtml = state.prizes.map((p, i) => `
        <div class="brb-admin-row">
          <span class="brb-swatch" style="background:${safeColor(p.color)};"></span>
          <div class="brb-admin-info">
            <div class="brb-admin-name">${p.isJackpot ? "👑 " : ""}${safeEscape(p.icon)} ${safeEscape(p.label)}</div>
            <div class="brb-admin-meta">Turi: ${safeEscape(p.type)} • Og'irlik: ${p.weight} (~${percents[i].toFixed(percents[i] < 1 ? 2 : 1)}%)</div>
          </div>
          <button type="button" class="brb-mini-btn" data-brb-action="edit-prize" data-id="${safeEscape(p.id)}" title="Tahrirlash">${ICONS.edit}</button>
          <button type="button" class="brb-mini-btn" data-brb-action="dup-prize" data-id="${safeEscape(p.id)}" title="Bo'limni ko'paytirish (nusxa)">${ICONS.copy}</button>
          <button type="button" class="brb-mini-btn brb-mini-btn--del" data-brb-action="del-prize" data-id="${safeEscape(p.id)}" title="O'chirish">${ICONS.trash}</button>
        </div>
      `).join("");

      return `
        <div class="brb-drawer-head">
          <span class="brb-drawer-title">Admin boshqaruvi (ID 1)</span>
          <button type="button" class="brb-mini-btn" data-brb-action="close-drawer">${ICONS.close}</button>
        </div>
        <div class="brb-tabs">
          <button type="button" class="brb-tab ${adminTab === "prizes" ? "is-active" : ""}" data-brb-action="admin-tab" data-tab="prizes">Sovg'alar (${state.prizes.length})</button>
          <button type="button" class="brb-tab ${adminTab === "settings" ? "is-active" : ""}" data-brb-action="admin-tab" data-tab="settings">Narx & Jackpot</button>
        </div>
        ${adminTab === "prizes" ? `
          <div style="display:flex;gap:6px;">
            <button type="button" class="brb-btn brb-btn--gold" data-brb-action="new-prize" style="flex:1;">+ Sovg'a qo'shish</button>
            <button type="button" class="brb-btn" data-brb-action="reset-prizes">Standart (14)</button>
          </div>
          ${editingPrizeId ? buildAdminPrizeFormHtml(state) : ""}
          <div class="brb-admin-list">${listHtml}</div>
          <div class="brb-note">Maksimal ${MAX_PRIZES} ta bo'lim. Nusxa tugmasi bo'lim sonini ko'paytiradi. 1000 Bon og'irligini <b>0.1–1</b> atrofida ushlang.</div>
        ` : `
          <div class="brb-form-grid">
            <div class="brb-field">
              <label>1 paket narxi (Bon)</label>
              <input id="brbSetPrice" type="number" min="1" class="brb-input" value="${state.exchange.priceBon}" />
            </div>
            <div class="brb-field">
              <label>1 paketdagi chipta soni</label>
              <input id="brbSetPackSpins" type="number" min="1" class="brb-input" value="${state.exchange.spinsPerPack}" />
            </div>
            <div class="brb-field">
              <label>1 aylantirish narxi (chipta)</label>
              <input id="brbSetSpinCost" type="number" min="1" class="brb-input" value="${state.exchange.spinTicketCost}" />
            </div>
            <div class="brb-field">
              <label>Jackpot oralig'i (min aylantirish)</label>
              <input id="brbSetJpMin" type="number" min="0" class="brb-input" value="${state.minSpinsForJackpot}" />
            </div>
          </div>
          <button type="button" class="brb-btn brb-btn--gold" data-brb-action="save-settings">Narx va qoidalarni saqlash</button>
          <div class="brb-note">Jami aylantirishlar: <b>${state.totalSpins}</b> • Jackpotdan beri: <b>${state.spinsSinceJackpot}</b></div>
          <button type="button" class="brb-btn brb-btn--pink" data-brb-action="preview-jackpot">🎉 Jackpot effektini sinash</button>
        `}
      `;
    }
    return "";
  }

  function updateDrawerArea(bodyEl) {
    const st = loadState();
    const el = bodyEl.querySelector("#brbDrawerArea");
    if (!el) return;
    if (!activeDrawer || (activeDrawer === "admin" && !isAdminUser())) {
      el.style.display = "none";
      el.className = "";
      el.innerHTML = "";
    } else {
      el.style.display = "flex";
      el.className = "brb-drawer";
      el.innerHTML = buildDrawerHtml(st);
    }
    bodyEl.querySelector('[data-brb-action="toggle-help"]')?.classList.toggle("is-active", activeDrawer === "help");
    bodyEl.querySelector('[data-brb-action="toggle-admin"]')?.classList.toggle("is-active", activeDrawer === "admin");
  }

  function refreshDynamicParts(bodyEl) {
    if (!bodyEl) return;
    const st = loadState();
    const spinsEl = bodyEl.querySelector("#baraban-spins-count");
    if (spinsEl) spinsEl.textContent = String(getSpins());
    const bonEl = bodyEl.querySelector("#brbBonCount");
    if (bonEl) bonEl.textContent = getBalance().toLocaleString();
    const costEl = bodyEl.querySelector("#brbSpinCostTxt");
    if (costEl) costEl.textContent = `${st.exchange.spinTicketCost} chipta`;
    const x2El = bodyEl.querySelector("#brbX2Tag");
    if (x2El) x2El.style.display = st.x2Pending ? "inline-flex" : "none";
    const winnerSlot = bodyEl.querySelector("#brbWinnerSlot");
    if (winnerSlot) winnerSlot.innerHTML = buildWinnerCardHtml(st);
    updateDrawerArea(bodyEl);
  }

  function rerenderWheelSlices(bodyEl) {
    const st = loadState();
    const slicesG = bodyEl.querySelector("#baraban-slices");
    if (slicesG) slicesG.innerHTML = buildBarabanSvgSlices(st.prizes, lastWinSliceIndex, true);
  }

  // --- Yagona doimiy event delegation ---
  function bindEvents(bodyEl) {
    if (bodyEl.dataset.brbBound === "1") return;
    bodyEl.dataset.brbBound = "1";

    bodyEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-brb-close]")) {
        closeBarabanModal();
        return;
      }

      const st = loadState();
      const btn = e.target.closest("[data-brb-action]");
      if (!btn) return;
      const act = btn.getAttribute("data-brb-action");

      if (act === "spin") {
        spinBaraban();
        return;
      }

      if (act === "close-drawer") {
        activeDrawer = null;
        editingPrizeId = null;
        updateDrawerArea(bodyEl);
        return;
      }

      if (act === "toggle-help") {
        activeDrawer = activeDrawer === "help" ? null : "help";
        updateDrawerArea(bodyEl);
        return;
      }

      if (act === "toggle-buy") {
        activeDrawer = activeDrawer === "buy" ? null : "buy";
        updateDrawerArea(bodyEl);
        return;
      }

      if (act === "toggle-admin") {
        if (!isAdminUser()) return;
        activeDrawer = activeDrawer === "admin" ? null : "admin";
        editingPrizeId = null;
        updateDrawerArea(bodyEl);
        return;
      }

      if (act === "buy-pack") {
        const packs = Number(btn.getAttribute("data-packs")) || 1;
        exchangeForSpins(packs);
        return;
      }

      if (act === "open-winner-profile") {
        const w = st.jackpotWinner;
        if (!w) return;
        if (typeof window.openPlayerProfile === "function") {
          try { window.openPlayerProfile(w); return; } catch (_) {}
        }
        toast(`👑 G'olib: ${w.name} — ${w.prizeLabel || "1000 Bon"}`);
        return;
      }

      // === Admin amallari ===
      if (!isAdminUser()) return;

      if (act === "admin-tab") {
        adminTab = btn.getAttribute("data-tab") || "prizes";
        editingPrizeId = null;
        updateDrawerArea(bodyEl);
        return;
      }

      if (act === "new-prize") {
        if (st.prizes.length >= MAX_PRIZES) {
          toast(`Ko'pi bilan ${MAX_PRIZES} ta bo'lim bo'lishi mumkin!`, "warn");
          return;
        }
        editingPrizeId = "NEW";
        updateDrawerArea(bodyEl);
        return;
      }

      if (act === "edit-prize") {
        editingPrizeId = btn.getAttribute("data-id");
        updateDrawerArea(bodyEl);
        return;
      }

      if (act === "cancel-edit-prize") {
        editingPrizeId = null;
        updateDrawerArea(bodyEl);
        return;
      }

      if (act === "save-prize") {
        const label = String(bodyEl.querySelector("#brbEditLabel")?.value || "").trim();
        const short = String(bodyEl.querySelector("#brbEditShort")?.value || "").trim();
        const type = String(bodyEl.querySelector("#brbEditType")?.value || "bon");
        const value = Math.max(1, Math.floor(Number(bodyEl.querySelector("#brbEditValue")?.value) || 1));
        const icon = String(bodyEl.querySelector("#brbEditIcon")?.value || "🪙").trim();
        const weight = Math.max(0.1, Math.min(500, Number(bodyEl.querySelector("#brbEditWeight")?.value) || 1));
        const color = safeColor(bodyEl.querySelector("#brbEditColor")?.value, "#10b981");
        const isJackpot = Boolean(bodyEl.querySelector("#brbEditJackpot")?.checked);

        if (!label) {
          toast("Sovg'a nomini kiriting!", "error");
          return;
        }

        const entry = inferPrizeMeta({
          id: editingPrizeId === "NEW" ? genId() : editingPrizeId,
          label,
          short: short || (type === "x2" ? "x2" : String(value)),
          type, value, icon, weight, color, isJackpot
        }, st.prizes.length);

        if (editingPrizeId === "NEW") {
          st.prizes.push(entry);
          toast(`+${entry.label} bo'limi qo'shildi!`);
        } else {
          const i = st.prizes.findIndex(p => p.id === editingPrizeId);
          if (i >= 0) st.prizes[i] = entry;
          toast(`${entry.label} yangilandi!`);
        }

        lastWinSliceIndex = -1;
        editingPrizeId = null;
        saveState(st);
        rerenderWheelSlices(bodyEl);
        refreshDynamicParts(bodyEl);
        return;
      }

      if (act === "dup-prize") {
        if (st.prizes.length >= MAX_PRIZES) {
          toast(`Ko'pi bilan ${MAX_PRIZES} ta bo'lim bo'lishi mumkin!`, "warn");
          return;
        }
        const id = btn.getAttribute("data-id");
        const orig = st.prizes.find(p => p.id === id);
        if (!orig) return;
        st.prizes.push({ ...cloneSafe(orig), id: genId() });
        lastWinSliceIndex = -1;
        saveState(st);
        rerenderWheelSlices(bodyEl);
        refreshDynamicParts(bodyEl);
        toast(`"${orig.label}" nusxasi qo'shildi (${st.prizes.length} bo'lim).`);
        return;
      }

      if (act === "del-prize") {
        if (st.prizes.length <= MIN_PRIZES) {
          toast(`Barabanda kamida ${MIN_PRIZES} ta bo'lim qolishi shart!`, "warn");
          return;
        }
        const id = btn.getAttribute("data-id");
        st.prizes = st.prizes.filter(p => p.id !== id);
        lastWinSliceIndex = -1;
        saveState(st);
        rerenderWheelSlices(bodyEl);
        refreshDynamicParts(bodyEl);
        toast("Bo'lim o'chirildi.");
        return;
      }

      if (act === "reset-prizes") {
        st.prizes = cloneSafe(BUILTIN_DEFAULT_PRIZES);
        lastWinSliceIndex = -1;
        editingPrizeId = null;
        saveState(st);
        rerenderWheelSlices(bodyEl);
        refreshDynamicParts(bodyEl);
        toast("Standart 14 ta bo'lim tiklandi.");
        return;
      }

      if (act === "save-settings") {
        const price = Math.max(1, Math.floor(Number(bodyEl.querySelector("#brbSetPrice")?.value) || 100));
        const packSpins = Math.max(1, Math.floor(Number(bodyEl.querySelector("#brbSetPackSpins")?.value) || 1));
        const spinCost = Math.max(1, Math.floor(Number(bodyEl.querySelector("#brbSetSpinCost")?.value) || 1));
        const jpMin = Math.max(0, Math.floor(Number(bodyEl.querySelector("#brbSetJpMin")?.value) || 0));

        st.exchange = { priceBon: price, spinsPerPack: packSpins, spinTicketCost: spinCost };
        st.minSpinsForJackpot = jpMin;
        saveState(st);
        refreshDynamicParts(bodyEl);
        toast(`Narx saqlandi: ${price.toLocaleString()} Bon = ${packSpins} chipta.`);
        return;
      }

      if (act === "preview-jackpot") {
        launchJackpotCelebration({
          ...getCurrentUserSnapshot(),
          prizeLabel: "1000 Bon"
        }, true);
      }
    });

    bodyEl.addEventListener("error", (e) => {
      const img = e.target;
      if (!img || img.tagName !== "IMG") return;
      if (img.classList.contains("brb-avatar-img")) {
        img.style.display = "none";
        const fb = img.parentElement && img.parentElement.querySelector(".brb-avatar-fb");
        if (fb) fb.style.display = "inline";
      } else if (img.classList.contains("brb-avatar-frame-img")) {
        img.remove();
      }
    }, true);
  }

  // --- Asosiy Render ---
  function renderBarabanModalBody(bodyEl) {
    if (!bodyEl) return;
    currentContainer = bodyEl;
    injectStyles();

    const gs = getExternalGameState();
    if (gs.isBarabanSpinning && !finishTimerId) {
      gs.isBarabanSpinning = false;
    }

    const st = loadState();
    const curRot = Number(gs.barabanRotation) || 0;

    bodyEl.innerHTML = `
      <div class="brb-wrap" id="brbRoot">
        <div class="brb-topbar">
          <button type="button" class="brb-ico-btn" data-brb-action="toggle-help" aria-label="Yordam">${ICONS.help}</button>
          <span class="brb-title">Omad g'ildiragi</span>
          <div class="brb-icon-group">
            ${isAdminUser() ? `<button type="button" class="brb-ico-btn brb-ico-btn--admin" data-brb-action="toggle-admin" aria-label="Admin sozlamalari">${ICONS.gear}</button>` : ""}
            <button type="button" class="brb-ico-btn" data-brb-close="1" aria-label="Yopish">${ICONS.close}</button>
          </div>
        </div>

        <div class="brb-stats-row">
          <div class="brb-chances-pill">
            <span>Imkoniyat:</span>
            <span class="brb-chances-badge">
              <span>🎲</span>
              <span id="baraban-spins-count">${getSpins()}</span>
              <button type="button" class="brb-plus-btn" data-brb-action="toggle-buy" aria-label="Chipta olish">${ICONS.plus}</button>
            </span>
          </div>
          <span class="brb-bon-pill">❤️ <span id="brbBonCount">${getBalance().toLocaleString()}</span> Bon</span>
        </div>

        <div id="brbDrawerArea" style="display:none;"></div>

        <div class="brb-stage" data-pointer="left">
          <div class="brb-wheel-glow"></div>
          <svg id="baraban-wheel" class="brb-wheel-svg" viewBox="0 0 300 300" style="transform: translate3d(0,0,0) rotate(${curRot.toFixed(2)}deg);">
            <defs>
              <linearGradient id="brbGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="45%" stop-color="#f59e0b"/>
                <stop offset="100%" stop-color="#b45309"/>
              </linearGradient>
              <linearGradient id="brbJpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fbbf24"/>
                <stop offset="55%" stop-color="#f97316"/>
                <stop offset="100%" stop-color="#dc2626"/>
              </linearGradient>
            </defs>
            <circle cx="150" cy="150" r="149" fill="url(#brbGoldRim)"></circle>
            <circle cx="150" cy="150" r="141" fill="#0f172a"></circle>
            <g id="baraban-slices">${buildBarabanSvgSlices(st.prizes, lastWinSliceIndex, true)}</g>
            ${buildRimLightsHtml()}
          </svg>
          <button type="button" class="brb-hub-btn" data-brb-action="spin" aria-label="Aylantirish">🤍</button>
          <svg class="brb-pointer" viewBox="0 0 48 44" aria-hidden="true">
            <defs>
              <linearGradient id="brbArrowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="50%" stop-color="#f59e0b"/>
                <stop offset="100%" stop-color="#b45309"/>
              </linearGradient>
            </defs>
            <path d="M4 22 L20 6 L20 14 L44 22 L20 30 L20 38 Z" fill="url(#brbArrowGrad)" stroke="#78350f" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M18 16 L36 22 L18 28 Z" fill="#fff7ed"/>
          </svg>
        </div>

        <div id="baraban-result" class="brb-result hidden"></div>

        <div class="brb-controls">
          <div class="brb-price-line">
            ${ICONS.ticket} Narx: <b id="brbSpinCostTxt">${st.exchange.spinTicketCost} chipta</b>
            <span class="brb-x2-tag" id="brbX2Tag" style="display:${st.x2Pending ? "inline-flex" : "none"};">x2 FAOL!</span>
          </div>
          <button type="button" id="baraban-spin-btn" class="brb-spin-btn" data-brb-action="spin">Aylantirish</button>
        </div>

        <div id="brbWinnerSlot">${buildWinnerCardHtml(st)}</div>
        <div id="brbToastHost"></div>
      </div>
    `;

    bindEvents(bodyEl);
    updateDrawerArea(bodyEl);
  }

  function ensureFallbackModal() {
    let overlay = document.getElementById("brbAutoModalOverlay");
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "brbAutoModalOverlay";
    overlay.className = "brb-modal-overlay";
    overlay.innerHTML = `
      <div class="brb-modal-sheet" role="dialog" aria-modal="true" aria-label="Omad g'ildiragi">
        <div class="brb-modal-body" id="brbAutoModalBody"></div>
      </div>
    `;
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeBarabanModal();
    });
    document.body.appendChild(overlay);
    return overlay;
  }

  function openBarabanModal() {
    injectStyles();
    const existingBody = document.getElementById("barabanModalBody") || document.getElementById("baraban-modal-body");
    const existingModal = document.getElementById("barabanModal") || document.getElementById("baraban-modal") ||
      (existingBody && existingBody.closest(".modal, .modal-overlay, [role='dialog']"));
    if (existingBody && existingModal) {
      renderBarabanModalBody(existingBody);
      existingModal.style.display = "flex";
      existingModal.classList.add("is-open", "open", "active", "show");
      return;
    }
    const overlay = ensureFallbackModal();
    renderBarabanModalBody(overlay.querySelector("#brbAutoModalBody"));
    requestAnimationFrame(() => overlay.classList.add("is-open"));
  }

  function closeBarabanModal() {
    const auto = document.getElementById("brbAutoModalOverlay");
    if (auto) auto.classList.remove("is-open");
    for (const id of ["barabanModal", "baraban-modal"]) {
      const m = document.getElementById(id);
      if (m) m.classList.remove("is-open", "open", "active", "show");
    }
  }

  function bindOpenButton(selectorOrEl) {
    const el = typeof selectorOrEl === "string" ? document.querySelector(selectorOrEl) : selectorOrEl;
    if (!el || el.dataset.brbOpenBound === "1") return false;
    el.dataset.brbOpenBound = "1";
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openBarabanModal();
    });
    return true;
  }

  function syncJackpotWinner(winnerObj) {
    if (!winnerObj || typeof winnerObj !== "object") return;
    const st = loadState();
    st.jackpotWinner = {
      id: winnerObj.id ?? 0,
      name: String(winnerObj.name || "O'yinchi"),
      emoji: winnerObj.emoji || "🙂",
      photoUrl: safeImgUrl(winnerObj.photoUrl || winnerObj.photo_url || winnerObj.avatar || ""),
      frameKey: String(winnerObj.frameKey || winnerObj.frame || "").toLowerCase(),
      frameUrl: safeImgUrl(winnerObj.frameUrl || ""),
      prizeLabel: String(winnerObj.prizeLabel || "1000 Bon"),
      value: Number(winnerObj.value) || 1000,
      wonAt: Number(winnerObj.wonAt) || Date.now()
    };
    saveState(st);
    if (currentContainer && document.body.contains(currentContainer)) {
      const slot = currentContainer.querySelector("#brbWinnerSlot");
      if (slot) slot.innerHTML = buildWinnerCardHtml(st);
    }
  }

  window.addEventListener("storage", (e) => {
    if (e.key === BARABAN_STORAGE_KEY) {
      loadState(true);
      if (currentContainer && document.body.contains(currentContainer)) {
        rerenderWheelSlices(currentContainer);
        refreshDynamicParts(currentContainer);
      }
    }
  });

  // --- Ishga tushirish va Global eksportlar ---
  loadState();
  window.buildBarabanSvgSlices = buildBarabanSvgSlices;
  window.exchangeForSpins = exchangeForSpins;
  window.spinBaraban = spinBaraban;
  window.renderBarabanModalBody = renderBarabanModalBody;
  window.openBarabanModal = openBarabanModal;
  window.openBaraban = openBarabanModal;
  window.closeBarabanModal = closeBarabanModal;

  window.BarabanModule = {
    loadState,
    saveState,
    spin: spinBaraban,
    exchangeForSpins,
    open: openBarabanModal,
    close: closeBarabanModal,
    render: renderBarabanModalBody,
    bindOpenButton,
    syncJackpotWinner,
    previewJackpot: () => launchJackpotCelebration({ ...getCurrentUserSnapshot(), prizeLabel: "1000 Bon" }, true),
    getChancePercents: () => {
      const st = loadState();
      const pcts = getChancePercentMap(st.prizes);
      return st.prizes.map((p, i) => ({ id: p.id, label: p.label, weight: p.weight, percent: Number(pcts[i].toFixed(2)) }));
    }
  };
})();

;/* ===== js/09-reyting-liga/reyting.js ===== */
"use strict";
// === Reyting oynasi ===
        function renderRatingModalBody(body) {
            const tabs = Object.keys(ratingData);
            if (!tabs.includes(GAME_STATE.activeRatingTab)) GAME_STATE.activeRatingTab = tabs[0] || "";
            const rows = ratingData[GAME_STATE.activeRatingTab] || [];
            body.innerHTML = `
                <div class="flex gap-1.5 overflow-x-auto modal-scroll pb-1.5 mb-2.5">
                    ${tabs.map(t => `<button type="button" data-action="rating-tab" data-tab="${escapeHtml(t)}" class="px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap border ${GAME_STATE.activeRatingTab === t ? "bg-pink-500/35 border-pink-300 text-white" : "bg-white/5 border-white/15 text-slate-300"}">${escapeHtml(t)}</button>`).join("")}
                </div>
                <div class="space-y-1.5">
                    ${rows.map((r, i) => `
                        <div class="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                            <div class="flex items-center gap-2">
                                <span class="w-5 text-center font-extrabold ${i === 0 ? "text-amber-300" : i === 1 ? "text-slate-200" : "text-orange-300"}">${i + 1}</span>
                                <span>${escapeHtml(r.emoji)}</span>
                                <span class="font-bold text-white">${escapeHtml(r.name)}</span>
                            </div>
                            <span class="font-extrabold text-pink-200">${Number(r.score) || 0}</span>
                        </div>
                    `).join("")}
                </div>
            `;
        }

;/* ===== js/10-nastroyka-dizayn/fps-rejim.js ===== */
"use strict";
// === Shisha O'yini: 60 / 90 / 120 / Avto FPS va Qotishga qarshi himoya dvigateli ===
(function initFpsEngine() {
    const VALID_MODES = ["auto", "60", "90", "120"];
    const state = {
        mode: "auto",
        autoAntiLag: true,
        targetFps: 60,
        targetFrameMs: 1000 / 60,
        liveFps: 60,
        lowFpsActive: false,
        _lowStreak: 0,
        _highStreak: 0,
        _frames: 0,
        _sampleStart: 0,
        _rafId: 0,
        _lastNotifyMs: 0,
        _frameMarks: Object.create(null)
    };

    function ensureFpsStyles() {
        if (document.getElementById("shisha-fps-styles")) return;
        const st = document.createElement("style");
        st.id = "shisha-fps-styles";
        st.textContent = `
            /* Avto qotishga qarshi yengil rejim (FPS tushib ketganda avtomatik yoqiladi) */
            body.auto-low-fps .backdrop-blur-md,
            body.auto-low-fps .backdrop-blur-sm,
            body.lite-mode .backdrop-blur-md,
            body.lite-mode .backdrop-blur-sm {
                -webkit-backdrop-filter: none !important;
                backdrop-filter: none !important;
            }
            body.auto-low-fps .pulse-ring {
                animation: none !important;
                opacity: .3 !important;
            }
            body.auto-low-fps .glass {
                box-shadow: 0 6px 16px rgba(0, 0, 0, .35) !important;
            }
            body.fps-120 #bottle,
            body.fps-90 #bottle,
            body.fps-60 #bottle {
                will-change: transform;
                transform: translateZ(0);
            }
            body.fps-60 .eq-bar { animation-duration: .85s !important; }
            body.fps-90 .eq-bar { animation-duration: .70s !important; }
            body.fps-120 .eq-bar { animation-duration: .58s !important; }
            .fps-chip-grid {
                display: grid;
                grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 6px;
            }
            .fps-chip-btn {
                padding: 8px 4px;
                border-radius: 12px;
                border: 1px solid rgba(255, 255, 255, .16);
                background: rgba(255, 255, 255, .06);
                color: #e2e8f0;
                font-size: 11px;
                font-weight: 800;
                text-align: center;
                line-height: 1.15;
                transition: transform .12s ease, border-color .15s ease, background .15s ease;
                cursor: pointer;
            }
            .fps-chip-btn:active { transform: scale(.94); }
            .fps-chip-btn.active {
                background: linear-gradient(135deg, rgba(16, 185, 129, .38), rgba(6, 182, 212, .35));
                border-color: rgba(52, 211, 153, .75);
                color: #ecfdf5;
                box-shadow: 0 0 12px rgba(16, 185, 129, .28);
            }
            .fps-chip-sub {
                display: block;
                font-size: 8.5px;
                font-weight: 600;
                opacity: .8;
                margin-top: 2px;
            }
            .fps-live-pill {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 2px 8px;
                border-radius: 999px;
                font-size: 10px;
                font-weight: 800;
                font-variant-numeric: tabular-nums;
                background: rgba(16, 185, 129, .2);
                border: 1px solid rgba(52, 211, 153, .45);
                color: #a7f3d0;
            }
            .fps-live-pill.warn {
                background: rgba(245, 158, 11, .22);
                border-color: rgba(251, 191, 36, .55);
                color: #fde68a;
            }
        `;
        document.head.appendChild(st);
    }

    function detectAutoTargetFps() {
        const mem = Number(navigator.deviceMemory) || 4;
        const cores = Number(navigator.hardwareConcurrency) || 4;
        if (cores <= 4 || mem <= 3) return 60;
        if (state.liveFps >= 100) return 120;
        if (state.liveFps >= 75) return 90;
        return 60;
    }

    function applyClasses() {
        if (!document.body) return;
        document.body.classList.remove("fps-auto", "fps-60", "fps-90", "fps-120");
        document.body.classList.add("fps-" + state.mode);
        document.body.classList.toggle("auto-low-fps", Boolean(state.lowFpsActive));
        if (document.documentElement) {
            document.documentElement.dataset.fps = state.mode;
            document.documentElement.style.setProperty("--shisha-target-fps", String(state.targetFps));
        }
    }

    function refreshLiveBadges() {
        const badge = document.getElementById("fps-live-badge");
        if (badge) {
            const label = state.lowFpsActive ? "Yengil" : "Barqaror";
            badge.textContent = `${state.liveFps} FPS • ${label}`;
            badge.classList.toggle("warn", state.lowFpsActive || state.liveFps < 35);
        }
        const hint = document.getElementById("fps-mode-hint");
        if (hint) {
            const map = {
                auto: `Avto rejim faol (${state.targetFps} FPS maqsad). Qotsa yengil rejimga o'tadi.`,
                "60": "60 FPS — batareyani tejaydi va barcha telefonlarda silliq ishlaydi.",
                "90": "90 FPS — tezkor ekranlar uchun yumshoqroq animatsiya.",
                "120": "120 FPS — maksimal tezlik (kuchli telefonlar uchun)."
            };
            hint.textContent = map[state.mode] || map.auto;
        }
    }

    function setLowFpsGuard(enable) {
        if (state.lowFpsActive === enable) return;
        state.lowFpsActive = enable;
        applyClasses();
        refreshLiveBadges();
        const now = Date.now();
        if (enable && now - state._lastNotifyMs > 60000 && typeof showToast === "function") {
            state._lastNotifyMs = now;
            showToast("⚡ Qotishni oldini olish uchun yengil rejim yoqildi");
        }
    }

    function applyMode(mode, autoAntiLag) {
        const m = VALID_MODES.includes(String(mode)) ? String(mode) : "auto";
        state.mode = m;
        if (typeof autoAntiLag === "boolean") state.autoAntiLag = autoAntiLag;
        state.targetFps = m === "auto" ? detectAutoTargetFps() : Number(m);
        state.targetFrameMs = 1000 / Math.max(30, state.targetFps);
        if (!state.autoAntiLag && m !== "auto") {
            state.lowFpsActive = false;
            state._lowStreak = 0;
        }
        ensureFpsStyles();
        applyClasses();
        refreshLiveBadges();
    }

    function sampleTick(now) {
        if (document.hidden) {
            state._frames = 0;
            state._sampleStart = now;
            state._rafId = requestAnimationFrame(sampleTick);
            return;
        }
        if (!state._sampleStart) state._sampleStart = now;
        state._frames += 1;
        const elapsed = now - state._sampleStart;

        // Har 2 soniyada 1 marta hisoblash (deyarli 0% CPU sarfi)
        if (elapsed >= 2000) {
            const measured = Math.round((state._frames * 1000) / elapsed);
            state.liveFps = Math.max(1, Math.min(165, measured));
            state._frames = 0;
            state._sampleStart = now;

            if (state.mode === "auto") {
                state.targetFps = detectAutoTargetFps();
                state.targetFrameMs = 1000 / Math.max(30, state.targetFps);
            }

            if (state.autoAntiLag || state.mode === "auto") {
                if (state.liveFps < 28) {
                    state._lowStreak += 1;
                    state._highStreak = 0;
                    if (state._lowStreak >= 2) setLowFpsGuard(true);
                } else if (state.liveFps >= 48) {
                    state._highStreak += 1;
                    state._lowStreak = 0;
                    if (state._highStreak >= 3) setLowFpsGuard(false);
                } else {
                    state._lowStreak = 0;
                    state._highStreak = 0;
                }
            }
            refreshLiveBadges();
        }
        state._rafId = requestAnimationFrame(sampleTick);
    }

    function startMonitor() {
        if (state._rafId) return;
        ensureFpsStyles();
        state._sampleStart = 0;
        state._frames = 0;
        state._rafId = requestAnimationFrame(sampleTick);
    }

    function shouldRenderFrame(key, nowMs) {
        const now = Number.isFinite(nowMs) ? nowMs : performance.now();
        const prev = state._frameMarks[key] || 0;
        if ((now - prev) + 0.5 < state.targetFrameMs) return false;
        state._frameMarks[key] = now;
        return true;
    }

    function initFromGameState() {
        const s = (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.settings) ? GAME_STATE.settings : {};
        applyMode(s.fpsMode || "auto", s.autoAntiLag !== false);
        startMonitor();
    }

    window.SHISHA_FPS = {
        applyMode,
        shouldRenderFrame,
        getStats: function () {
            return {
                mode: state.mode,
                autoAntiLag: state.autoAntiLag,
                targetFps: state.targetFps,
                liveFps: state.liveFps,
                lowFpsActive: state.lowFpsActive
            };
        },
        refreshUI: refreshLiveBadges,
        forceLiteGuard: setLowFpsGuard
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initFromGameState);
    } else {
        initFromGameState();
    }
})();

;/* ===== js/10-nastroyka-dizayn/nastroyka.js ===== */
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

;/* ===== js/14-admin/admin-panel.js ===== */
(function () {
  "use strict";

  // =========================================================================
  // SHISHA-GAME • MUKAMMAL ADMIN PANEL (v2.2 — Realtime Popup & Live Sync)
  // Fayl manzili: js/14-admin/admin-panel.js
  // index.html ulanishi: js/14-admin/admin-panel.js?v=24
  //
  // YANGILIKLAR (v2.2):
  //   - Global Realtime kanal (`shisha-global-events`): o'yinchi sahifani
  //     yangilamasdan ham Bon, VIP, TOP, SMS/tabrik va banner darhol tushadi!
  //   - Har bir admin sovg'asi / bon / VIP / tabrik ekran o'rtasida chiroyli
  //     oyna (popup modal) bo'lib ochilib ko'rsatiladi.
  //   - Tepada muhrlangan banner (SMS) ni yo'qotish uchun alohida
  //     "❌ Bannerni o'chirish" tugmasi qo'shildi va barcha o'yinchilardan
  //     real-vaqt rejimida darhol o'chadi.
  // =========================================================================

  const STORAGE_KEY = "shisha_admin_panel_data_v2";
  const ADMIN_TG_ID = "7695625048";
  const ADMIN_USERNAME = "jm_1415";
  const ADMIN_DISPLAY_NAME = "亗⊙🅙🅜⊙亗";
  const ADMIN_GAME_ID = 1;
  const GLOBAL_EVENT_CHANNEL = "shisha-global-events";

  const DEFAULT_DATA = {
    economy: {
      bonSymbol: "♥",
      newPlayerBon: 7000,
      clipPrice: 10,
      musicPrice: 6,
      spinPrice: 50,
      privateTablePrice: 500,
      renamePrice: 100,
      vip7PriceSum: "50 000 so'm",
      vip30PriceSum: "150 000 so'm",
      bonGiftFeePercent: 0
    },
    dailyLeague: {
      enabled: true,
      endTime: "23:59",
      claimHours: 10,
      rewards: [6000, 4000, 2000, 800, 200]
    },
    packages: [
      { id: "pkg_1", title: "Kichik paket", bon: 5000, price: "25 000 so'm", badge: "" },
      { id: "pkg_2", title: "O'rta paket", bon: 15000, price: "65 000 so'm", badge: "HIT" },
      { id: "pkg_3", title: "Katta paket", bon: 40000, price: "150 000 so'm", badge: "TOP" },
      { id: "pkg_4", title: "VIP paket", bon: 100000, price: "320 000 so'm", badge: "BEST" }
    ],
    smiles: [
      { id: "sm_1", name: "Yurak", icon: "❤️", price: 0, vipOnly: false, active: true },
      { id: "sm_2", name: "Olov", icon: "🔥", price: 5, vipOnly: false, active: true },
      { id: "sm_3", name: "Toj", icon: "👑", price: 20, vipOnly: true, active: true },
      { id: "sm_4", name: "Shampan", icon: "🍾", price: 50, vipOnly: false, active: true },
      { id: "sm_5", name: "Olmos", icon: "💎", price: 100, vipOnly: true, active: true },
      { id: "sm_6", name: "O'pich", icon: "💋", price: 10, vipOnly: false, active: true },
      { id: "sm_7", name: "Atirgul", icon: "🌹", price: 15, vipOnly: false, active: true },
      { id: "sm_8", name: "Musiqa", icon: "🎵", price: 8, vipOnly: false, active: true }
    ],
    gifts: [
      { id: "gf_1", name: "Atirgul guldastasi", icon: "💐", price: 50, active: true },
      { id: "gf_2", name: "Teddy ayiqcha", icon: "🧸", price: 150, active: true },
      { id: "gf_3", name: "Oltin uzuk", icon: "💍", price: 500, active: true },
      { id: "gf_4", name: "Sport avtomobil", icon: "🏎️", price: 2000, active: true },
      { id: "gf_5", name: "Shaxsiy samolyot", icon: "✈️", price: 5000, active: true },
      { id: "gf_6", name: "Qirollik toji", icon: "👑", price: 10000, active: true }
    ],
    barabanPrizes: [
      { id: "bp_1", label: "50 Bon", type: "bon", value: 50, weight: 30, color: "#2b6cb0" },
      { id: "bp_2", label: "100 Bon", type: "bon", value: 100, weight: 22, color: "#2f855a" },
      { id: "bp_3", label: "200 Bon", type: "bon", value: 200, weight: 15, color: "#b7791f" },
      { id: "bp_4", label: "500 Bon", type: "bon", value: 500, weight: 6, color: "#9b2c2c" },
      { id: "bp_5", label: "1000 JACKPOT", type: "bon", value: 1000, weight: 1, color: "#744210" },
      { id: "bp_6", label: "Bo'sh (Omad)", type: "none", value: 0, weight: 20, color: "#4a5568" },
      { id: "bp_7", label: "1 kun VIP", type: "vip", value: 1, weight: 2, color: "#6b46c1" },
      { id: "bp_8", label: "+1 Spin", type: "spin", value: 1, weight: 4, color: "#0987a0" }
    ],
    privateTables: [
      { id: "pt_1", tableNum: 101, name: "VIP Lounge", password: "", ownerId: 1, maxSeats: 12, status: "active" }
    ],
    defaultTracks: [
      { id: "tr_1", title: "O'zbek xit — Chill Mix", url: "" },
      { id: "tr_2", title: "Kechki klub — Deep Bass", url: "" }
    ],
    content: {
      welcomeMessage: "Shisha-Game o'yiniga xush kelibsiz! Do'stlar bilan zavqlaning.",
      rulesText: "1. Hurmatni saqlang.\n2. Reklama va spam taqiqlanadi.\n3. Admin qarori yakuniy.",
      newsText: "Yangi Kunlik Liga ishga tushdi! Har kuni 23:59 da sovrinlar tarqatiladi.",
      supportContact: "@Jm_1415",
      globalBannerText: "",
      globalBannerActive: false
    },
    system: {
      maintenanceMode: false,
      maintenanceText: "Texnik ishlar ketmoqda. Tez orada qaytamiz!",
      registrationOpen: true,
      globalChatOpen: true,
      giftsEnabled: true,
      youtubeEnabled: true,
      barabanEnabled: true,
      defaultFps: 60,
      liteGpuMode: false
    },
    broadcastHistory: [],
    actionLogs: [],
    playerOverrides: {}
  };

  let ADMIN_DATA = loadData();
  let currentTab = "dashboard";
  let selectedPlayerKey = null;
  let searchQuery = "";
  let remotePlayersCache = [];
  let lastSupabaseStatus = { ok: false, text: "Tekshirilmagan", count: 0, table: "" };
  let lastConfigSyncStatus = { ok: false, text: "Hali sinxronlanmagan", updatedAt: "", error: "" };
  let lastPlayerSyncError = "";
  let configRpcReady = null;
  let _configSaveTimer = null;
  let _configSaving = false;
  let _configSavePending = false;
  let _hasLoadedRemoteConfig = false;
  let _configLoadInFlight = false;
  let _missingConfigRpcWarned = false;
  let _panelOpen = false;
  let _editingItemId = null;

  // Realtime kanal holati
  let _globalChannel = null;
  let _globalChannelReady = false;
  let _seenEventIds = new Set();
  let _popupQueue = [];
  let _popupShowing = false;

  // =========================================================================
  // 1. SAQLASH & MERGE
  // =========================================================================
  function clone(v) {
    try { return JSON.parse(JSON.stringify(v)); } catch (_) { return v; }
  }

  function mergeDefaults(def, saved) {
    const out = clone(def);
    if (!saved || typeof saved !== "object") return out;
    Object.keys(saved).forEach((k) => {
      if (Array.isArray(def[k])) {
        out[k] = Array.isArray(saved[k]) ? clone(saved[k]) : clone(def[k]);
      } else if (def[k] && typeof def[k] === "object") {
        out[k] = Object.assign({}, clone(def[k]), saved[k]);
      } else {
        out[k] = saved[k];
      }
    });
    return out;
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return mergeDefaults(DEFAULT_DATA, JSON.parse(raw));
    } catch (_) {}
    return clone(DEFAULT_DATA);
  }

  function saveData(reason, opts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ADMIN_DATA));
    } catch (_) {}
    applyConfigToGlobals();
    if (reason) addLog(reason);
    if (opts && opts.immediate) {
      return syncConfigToSupabase(true, Boolean(opts.toast));
    }
    scheduleConfigSync();
    return Promise.resolve({ ok: true, queued: true });
  }

  function addLog(text) {
    const ts = new Date().toLocaleString("uz-UZ", { hour12: false });
    ADMIN_DATA.actionLogs.unshift({ ts, text: String(text) });
    if (ADMIN_DATA.actionLogs.length > 100) ADMIN_DATA.actionLogs.length = 100;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ADMIN_DATA));
    } catch (_) {}
  }

  function applyConfigToGlobals() {
    window.GAME_CONFIG = window.GAME_CONFIG || {};
    const gc = window.GAME_CONFIG;
    gc.newPlayerBon = Number(ADMIN_DATA.economy.newPlayerBon) || 7000;
    gc.clipPrice = Number(ADMIN_DATA.economy.clipPrice) || 10;
    gc.musicPrice = Number(ADMIN_DATA.economy.musicPrice) || 6;
    gc.spinPrice = Number(ADMIN_DATA.economy.spinPrice) || 50;
    gc.privateTablePrice = Number(ADMIN_DATA.economy.privateTablePrice) || 500;
    gc.renamePrice = Number(ADMIN_DATA.economy.renamePrice) || 100;
    gc.vip7PriceSum = ADMIN_DATA.economy.vip7PriceSum;
    gc.vip30PriceSum = ADMIN_DATA.economy.vip30PriceSum;
    gc.bonPackages = clone(ADMIN_DATA.packages);
    gc.smilesCatalog = clone(ADMIN_DATA.smiles);
    gc.giftsCatalog = clone(ADMIN_DATA.gifts);
    gc.barabanPrizes = clone(ADMIN_DATA.barabanPrizes);
    gc.dailyLeague = clone(ADMIN_DATA.dailyLeague);
    gc.content = clone(ADMIN_DATA.content);
    gc.system = clone(ADMIN_DATA.system);
    gc.defaultTracks = clone(ADMIN_DATA.defaultTracks);
    gc.privateTables = clone(ADMIN_DATA.privateTables);
    window.SHISHA_ADMIN_CONFIG = ADMIN_DATA;

    if (ADMIN_DATA.system.maintenanceMode && !checkIsAdmin()) {
      syncMaintenanceBanner();
    } else {
      const m = document.getElementById("sa-maintenance-screen");
      if (m) m.remove();
    }
    syncGlobalBanner();
  }

  // =========================================================================
  // 2. XAVFSIZLIK & IDENTIFIKATSIYA
  // =========================================================================
  function getGS() {
    return window.GAME_STATE || (typeof GAME_STATE !== "undefined" ? GAME_STATE : null);
  }

  function getLocalPlayers() {
    if (Array.isArray(window.players)) return window.players;
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    const gs = getGS();
    if (gs && Array.isArray(gs.players)) return gs.players;
    return [];
  }

  function getCurrentUser() {
    const gs = getGS();
    if (gs && gs.currentUser) return gs.currentUser;
    const list = getLocalPlayers();
    return list.find((p) => p && (p.isMe || p.isSelf)) || null;
  }

  function getActiveTable() {
    const gs = getGS();
    return Math.max(1, Number(gs && gs.activeTable) || 1);
  }

  function getTelegramUser() {
    try {
      const tg = window.Telegram && window.Telegram.WebApp;
      return (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user : null;
    } catch (_) {
      return null;
    }
  }

  function getSupabaseClient() {
    try {
      if (window.ShishaOnline && typeof window.ShishaOnline.getClient === "function") {
        const c0 = window.ShishaOnline.getClient();
        if (c0 && typeof c0.rpc === "function") return c0;
      }
    } catch (_) {}
    const candidates = [
      window.sb,
      window.supabaseClient,
      window.sbClient,
      window.supabaseDb,
      window.dbClient,
      window._supabase,
      window.supa,
      window.supabase
    ];
    for (const c of candidates) {
      if (c && typeof c.rpc === "function") return c;
    }
    return null;
  }

  function getAuthKey() {
    const api = window.ShishaOnline;
    if (api) {
      try {
        if (typeof api.getAuthKey === "function") {
          const k = api.getAuthKey();
          if (typeof k === "string" && k.trim().length >= 6) return k.trim();
        }
      } catch (_) {}
      if (typeof api.authKey === "string" && api.authKey.trim().length >= 6) {
        return api.authKey.trim();
      }
    }
    if (typeof window.__SHISHA_AUTH_KEY === "string" && window.__SHISHA_AUTH_KEY.trim().length >= 6) {
      return window.__SHISHA_AUTH_KEY.trim();
    }
    const gs = getGS();
    const cu = getCurrentUser();
    const direct = [gs && gs.authKey, gs && gs.auth_key, cu && cu.authKey, cu && cu.auth_key];
    for (const k of direct) {
      if (typeof k === "string" && k.trim().length >= 6) return k.trim();
    }
    try {
      const exactKeys = ["shisha_auth_key", "shisha_online_auth_key", "shisha_player_auth_key", "shisha_session_key"];
      for (const ek of exactKeys) {
        const val = localStorage.getItem(ek);
        if (val && val.trim().length >= 6 && !/\s/.test(val.trim())) return val.trim();
      }
    } catch (_) {}
    return "";
  }

  function isMissingRpcError(err) {
    if (!err) return false;
    const code = String(err.code || "");
    const msg = String(err.message || err || "");
    return code === "42883" || code === "PGRST202" || /could not find the function|does not exist/i.test(msg);
  }

  function fmtErr(err) {
    if (!err) return "Noma'lum xato";
    if (typeof err === "string") return err;
    return String(err.message || err.error_description || err.code || JSON.stringify(err));
  }

  function checkIsAdmin() {
    try {
      if (window.ShishaAdminAuth && typeof window.ShishaAdminAuth.isAdmin === "function") {
        if (window.ShishaAdminAuth.isAdmin()) return true;
      }
    } catch (_) {}

    const tg = getTelegramUser();
    if (tg) {
      if (String(tg.id) === ADMIN_TG_ID) return true;
      if (tg.username && String(tg.username).replace(/^@/, "").toLowerCase() === ADMIN_USERNAME) return true;
    }

    const cu = getCurrentUser();
    if (cu) {
      const cuId = Number(cu.id);
      const cuPid = Number(cu.pid || cu.player_id);
      const cuTgId = String(cu.telegramId || cu.tgId || cu.tg_id || "");
      const cuUser = String(cu.username || cu.tgUsername || cu.tg_username || "").replace(/^@/, "").toLowerCase();
      if (cuId === ADMIN_GAME_ID || cuPid === ADMIN_GAME_ID) return true;
      if (cuTgId === ADMIN_TG_ID) return true;
      if (cuUser === ADMIN_USERNAME) return true;
      if (cu.isAdmin === true || cu.role === "admin") return true;
      if (String(cu.name || "").trim() === ADMIN_DISPLAY_NAME) return true;
    }

    try {
      const host = location.hostname || "";
      if (!tg && (host === "" || host === "localhost" || host === "127.0.0.1")) return true;
    } catch (_) {}
    return false;
  }

  function isSelfRecord(rec) {
    if (!rec) return false;
    const cu = getCurrentUser();
    if (!cu) return false;
    if (rec === cu) return true;
    const myPid = Number(cu.pid || cu.player_id) || 0;
    const rPid = Number(rec.pid || rec.player_id) || 0;
    if (myPid > 0 && rPid > 0) return myPid === rPid;
    if (cu.id != null && rec.id != null && String(cu.id) === String(rec.id)) return true;
    if (cu.name && rec.name && String(cu.name).trim().toLowerCase() === String(rec.name).trim().toLowerCase()) return true;
    return false;
  }

  function isTargetCurrentUser(payload) {
    if (!payload) return false;
    const cu = getCurrentUser();
    if (!cu) return false;
    const myPid = Number(cu.pid || cu.player_id) || 0;
    const targetPid = Number(payload.targetPid) || 0;
    if (myPid > 0 && targetPid > 0 && myPid === targetPid) return true;
    const myKey = getPlayerKey(cu);
    if (myKey && payload.targetKey && myKey === payload.targetKey) return true;
    const tg = getTelegramUser();
    if (tg && payload.targetTgId && String(tg.id) === String(payload.targetTgId)) return true;
    return false;
  }

  function toast(msg) {
    if (typeof window.showToast === "function") {
      try { window.showToast(msg); return; } catch (_) {}
    }
    let el = document.getElementById("sa-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "sa-toast";
      el.style.cssText = "position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,.96);color:#fff;padding:10px 16px;border-radius:12px;border:1px solid rgba(251,191,36,.5);font:600 13px/1.35 system-ui,sans-serif;z-index:9999999;max-width:90vw;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.5);transition:opacity .25s;";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = "1";
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = "0"; }, 3200);
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function num(v) {
    return (Number(v) || 0).toLocaleString("ru-RU");
  }

  function getBal(p) {
    if (!p) return 0;
    return Number(p.bon != null ? p.bon : (p.hearts != null ? p.hearts : (p.balance != null ? p.balance : 0))) || 0;
  }

  function getRemoteRawBal(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (raw.bon != null) return Number(raw.bon) || 0;
    if (raw.hearts != null) return Number(raw.hearts) || 0;
    if (raw.balance != null) return Number(raw.balance) || 0;
    return null;
  }

  function setBalLocal(p, val) {
    const v = Math.max(0, Math.round(Number(val) || 0));
    if (!p) return v;
    p.bon = v;
    p.hearts = v;
    if (p.balance != null) p.balance = v;
    return v;
  }

  function getPlayerKey(p) {
    if (!p) return "";
    if (p.pid != null && Number(p.pid) > 0) return "pid:" + p.pid;
    if (p.player_id != null && Number(p.player_id) > 0) return "pid:" + p.player_id;
    if (p.id != null && p.id !== "") return "id:" + p.id;
    if (p.telegramId || p.tgId || p.tg_id) return "tg:" + (p.telegramId || p.tgId || p.tg_id);
    if (p.username) return "u:" + String(p.username).toLowerCase();
    return "n:" + String(p.name || "").toLowerCase();
  }

  function getPlayerDisplayId(p) {
    if (!p) return "—";
    if (p.pid != null && Number(p.pid) > 0) return String(p.pid);
    if (p.player_id != null && Number(p.player_id) > 0) return String(p.player_id);
    if (p.id != null && p.id !== "") return String(p.id);
    return "—";
  }

  function getPlayerNumericPid(p) {
    if (!p) return 0;
    const pid = Number(p.pid || p.player_id || 0);
    if (pid > 0) return pid;
    const idn = Number(p.id);
    return Number.isFinite(idn) && idn > 0 ? idn : 0;
  }

  function isVip(p) {
    if (!p) return false;
    if (p.vip === true || p.isVip === true || p.is_vip === true) {
      if (p.vipUntil && Number(p.vipUntil) > 0 && Number(p.vipUntil) < Date.now()) return false;
      return true;
    }
    if (p.vipUntil && Number(p.vipUntil) > Date.now()) return true;
    return false;
  }

  function getVipText(p) {
    if (!isVip(p)) return "Yo'q";
    if (p.vipUntil && Number(p.vipUntil) > Date.now()) {
      const days = Math.ceil((Number(p.vipUntil) - Date.now()) / 86400000);
      return `Faol (${days} kun)`;
    }
    return "Faol (cheksiz)";
  }

  // =========================================================================
  // 2.5 REAL-TIME GLOBAL KANAL VA SOVG'A / TABRIK OYNASI (POPUP)
  // =========================================================================
  function injectPopupStyles() {
    if (document.getElementById("sa-popup-style")) return;
    const st = document.createElement("style");
    st.id = "sa-popup-style";
    st.textContent = `
      @keyframes saPopIn {
        0% { transform: scale(.78) translateY(18px); opacity: 0; }
        100% { transform: scale(1) translateY(0); opacity: 1; }
      }
      @keyframes saIconBounce {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.16) rotate(4deg); }
      }
      #sa-reward-overlay {
        position: fixed; inset: 0; z-index: 1000000;
        background: rgba(5, 8, 18, .78); backdrop-filter: blur(6px);
        display: none; align-items: center; justify-content: center;
        padding: 18px; font-family: system-ui, -apple-system, sans-serif;
      }
      #sa-reward-overlay.open { display: flex; }
      .sa-reward-card {
        width: 100%; max-width: 340px;
        background: linear-gradient(160deg, #1e1b4b 0%, #0f172a 55%, #1c1917 100%);
        border: 2px solid rgba(251, 191, 36, .75);
        border-radius: 22px; padding: 22px 18px 18px; text-align: center;
        box-shadow: 0 20px 55px rgba(0,0,0,.7), 0 0 36px rgba(245,158,11,.32);
        animation: saPopIn .28s cubic-bezier(.22,1,.36,1);
        color: #f8fafc;
      }
      .sa-reward-icon {
        font-size: 56px; line-height: 1; margin-bottom: 10px;
        display: inline-block; animation: saIconBounce 1.4s ease-in-out infinite;
        filter: drop-shadow(0 6px 14px rgba(251,191,36,.45));
      }
      .sa-reward-badge {
        display: inline-block; padding: 3px 10px; border-radius: 999px;
        background: rgba(245,158,11,.2); border: 1px solid rgba(251,191,36,.5);
        color: #fde68a; font-size: 10.5px; font-weight: 800; letter-spacing: .5px;
        text-transform: uppercase; margin-bottom: 8px;
      }
      .sa-reward-title {
        font-size: 19px; font-weight: 900; color: #fbbf24; margin: 0 0 8px; line-height: 1.25;
      }
      .sa-reward-amount {
        display: inline-block; padding: 6px 16px; border-radius: 12px;
        background: rgba(16,185,129,.18); border: 1px solid rgba(52,211,153,.55);
        color: #6ee7b7; font-size: 18px; font-weight: 900; margin: 4px 0 10px;
      }
      .sa-reward-amount.neg {
        background: rgba(239,68,68,.18); border-color: rgba(248,113,113,.55); color: #fca5a5;
      }
      .sa-reward-text {
        font-size: 13.5px; color: #e2e8f0; line-height: 1.45; margin: 0 0 14px;
        word-break: break-word; white-space: pre-line;
      }
      .sa-reward-from {
        font-size: 11px; color: #94a3b8; margin-bottom: 14px;
      }
      .sa-reward-btn {
        width: 100%; padding: 11px 16px; border-radius: 12px; border: 1px solid #fde68a;
        background: linear-gradient(135deg, #f59e0b, #d97706); color: #111827;
        font-size: 14px; font-weight: 900; cursor: pointer;
        box-shadow: 0 6px 18px rgba(245,158,11,.35);
      }
      .sa-reward-btn:active { transform: scale(.97); }
    `;
    document.head.appendChild(st);
  }

  function showRewardPopup(opts) {
    if (!opts) return;
    _popupQueue.push(opts);
    if (!_popupShowing) _flushPopupQueue();
  }

  function _flushPopupQueue() {
    if (_popupQueue.length === 0) {
      _popupShowing = false;
      return;
    }
    _popupShowing = true;
    injectPopupStyles();
    const o = _popupQueue.shift();

    let ov = document.getElementById("sa-reward-overlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "sa-reward-overlay";
      ov.innerHTML = `<div class="sa-reward-card" id="sa-reward-card"></div>`;
      document.body.appendChild(ov);
    }
    const card = document.getElementById("sa-reward-card");
    const isNeg = o.amountText && String(o.amountText).trim().startsWith("-");
    card.innerHTML = `
      <div class="sa-reward-icon">${esc(o.icon || "🎁")}</div>
      <div><span class="sa-reward-badge">${esc(o.badge || "ADMIN XABARI")}</span></div>
      <h3 class="sa-reward-title">${esc(o.title || "Tabriklaymiz!")}</h3>
      ${o.amountText ? `<div class="sa-reward-amount ${isNeg ? "neg" : ""}">${esc(o.amountText)}</div>` : ""}
      ${o.text ? `<p class="sa-reward-text">${esc(o.text)}</p>` : ""}
      <div class="sa-reward-from">Kimdan: <b style="color:#fbbf24;">👑 ${esc(ADMIN_DISPLAY_NAME)} (@${esc(ADMIN_USERNAME)})</b></div>
      <button type="button" class="sa-reward-btn" id="sa-reward-ok">${esc(o.btnText || "Ajoyib! Qabul qilish")}</button>
    `;
    ov.classList.add("open");

    const close = () => {
      ov.classList.remove("open");
      setTimeout(_flushPopupQueue, 180);
    };
    const okBtn = document.getElementById("sa-reward-ok");
    if (okBtn) okBtn.onclick = close;
    ov.onclick = (e) => { if (e.target === ov) close(); };
  }

  function setupGlobalRealtime() {
    if (_globalChannel) return;
    const sb = getSupabaseClient();
    if (!sb || typeof sb.channel !== "function") return;

    try {
      _globalChannel = sb.channel(GLOBAL_EVENT_CHANNEL, {
        config: { broadcast: { self: false } }
      });

      _globalChannel
        .on("broadcast", { event: "admin_event" }, (msg) => {
          const payload = msg && msg.payload;
          if (!payload) return;
          handleIncomingAdminEvent(payload);
        })
        .subscribe((status) => {
          _globalChannelReady = (status === "SUBSCRIBED");
          updateHeaderStatusPill();
        });
    } catch (e) {
      console.warn("Global realtime channel error:", e);
    }
  }

  function broadcastGlobalEvent(payload) {
    setupGlobalRealtime();
    const eventObj = Object.assign({}, payload, {
      id: "ev_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8),
      ts: Date.now()
    });
    if (!_globalChannel) return false;
    try {
      _globalChannel.send({
        type: "broadcast",
        event: "admin_event",
        payload: eventObj
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  function handleIncomingAdminEvent(p) {
    if (!p || !p.kind) return;
    if (p.id) {
      if (_seenEventIds.has(p.id)) return;
      _seenEventIds.add(p.id);
      if (_seenEventIds.size > 150) {
        const first = _seenEventIds.values().next().value;
        _seenEventIds.delete(first);
      }
    }

    const cu = getCurrentUser();
    const sym = (ADMIN_DATA.economy && ADMIN_DATA.economy.bonSymbol) || "♥";

    // 1) Shaxsiy Bon berildi / olindi
    if (p.kind === "bon") {
      if (isTargetCurrentUser(p) && cu) {
        const nextBal = Number(p.newBalance);
        if (Number.isFinite(nextBal) && nextBal >= 0) {
          setBalLocal(cu, nextBal);
        } else {
          setBalLocal(cu, getBal(cu) + (Number(p.amount) || 0));
        }
        refreshGameUI();
        const delta = Number(p.amount) || 0;
        showRewardPopup({
          icon: delta >= 0 ? "🎁" : "📉",
          badge: "ADMIN SOVG'ASI",
          title: delta >= 0 ? "Sizga Bon yuborildi!" : "Balans yangilandi",
          amountText: `${delta >= 0 ? "+" : ""}${num(delta)} ${sym}`,
          text: p.text || (delta >= 0 ? `Yangi balansingiz: ${num(getBal(cu))} ${sym}` : `Joriy balansingiz: ${num(getBal(cu))} ${sym}`),
          btnText: "Tushunarli"
        });
      }
      if (window.ShishaOnline && typeof window.ShishaOnline.refreshAllOnline === "function") {
        window.ShishaOnline.refreshAllOnline();
      }
    }

    // 2) Hammaga ommaviy Bon
    else if (p.kind === "mass_bon") {
      const amt = Number(p.amount) || 0;
      if (cu && amt > 0) {
        setBalLocal(cu, getBal(cu) + amt);
        refreshGameUI();
      }
      showRewardPopup({
        icon: "🎉",
        badge: "OMMAVIY SOVG'A",
        title: "Barchaga Bon tarqatildi!",
        amountText: `+${num(amt)} ${sym}`,
        text: p.text || "Tabriklaymiz! Sovg'angiz hisobingizga darhol tushdi.",
        btnText: "Ajoyib! Rahmat"
      });
      if (window.ShishaOnline && typeof window.ShishaOnline.refreshAllOnline === "function") {
        window.ShishaOnline.refreshAllOnline();
      }
    }

    // 3) VIP berildi / olib tashlandi
    else if (p.kind === "vip") {
      if (isTargetCurrentUser(p) && cu) {
        const vip = Boolean(p.vip);
        cu.vip = vip;
        cu.isVip = vip;
        cu.vipUntil = Number(p.vipUntil) || 0;
        refreshGameUI();
        showRewardPopup({
          icon: vip ? "👑" : "ℹ️",
          badge: "VIP HOLATI",
          title: vip ? "Sizga VIP berildi!" : "VIP muddati o'zgardi",
          text: vip
            ? (Number(p.days) < 0 ? "Sizga cheksiz VIP maqomi berildi! Tabriklaymiz!" : `Sizga ${p.days} kunlik VIP maqomi berildi!`)
            : "VIP maqomingiz admin tomonidan olib tashlandi.",
          btnText: "Zo'r!"
        });
      }
    }

    // 4) TOP bayroq
    else if (p.kind === "top") {
      if (isTargetCurrentUser(p) && cu) {
        const top = Boolean(p.top);
        cu.top = top;
        cu.isTop = top;
        refreshGameUI();
        showRewardPopup({
          icon: top ? "🏆" : "ℹ️",
          badge: "TOP MAQOMI",
          title: top ? "Siz TOP o'yinchi bo'ldingiz!" : "TOP maqomi o'chirildi",
          text: top ? "Tabriklaymiz! Profilingizda TOP belgisi yoqildi." : "Admin TOP belgisini olib tashladi.",
          btnText: "OK"
        });
      }
    }

    // 5) Admin SMS / Tabrik
    else if (p.kind === "sms") {
      const clean = String(p.text || "").trim();
      if (clean) {
        postAdminChat(clean, false);
        showRewardPopup({
          icon: "📢",
          badge: "ADMIN E'LONI",
          title: "Muhim xabar!",
          text: clean,
          btnText: "O'qidim"
        });
      }
    }

    // 6) Yuqori bannerni qo'yish yoki o'chirish
    else if (p.kind === "banner") {
      ADMIN_DATA.content.globalBannerActive = Boolean(p.active);
      ADMIN_DATA.content.globalBannerText = String(p.text || "");
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ADMIN_DATA)); } catch (_) {}
      syncGlobalBanner();
      if (p.active && p.text) {
        toast("📌 Yangi e'lon: " + p.text);
      }
    }

    // 7) Umumiy config yangilandi
    else if (p.kind === "config") {
      loadConfigFromSupabase(true);
    }
  }

  // =========================================================================
  // 3. SUPABASE INTEGRATSIYASI
  // =========================================================================
  function updateHeaderStatusPill() {
    const pill = document.getElementById("sa-sb-status");
    if (!pill) return;
    const sb = getSupabaseClient();
    const hasKey = Boolean(getAuthKey());
    if (!sb) {
      pill.textContent = "🟡 Lokal";
      pill.className = "sa-status-pill";
    } else if (configRpcReady === false) {
      pill.textContent = "🟡 SQL kerak";
      pill.className = "sa-status-pill";
    } else if (sb && lastSupabaseStatus.ok && hasKey && lastConfigSyncStatus.ok) {
      pill.textContent = _globalChannelReady ? "🟢 Live Sync" : "🟢 DB Sync";
      pill.className = "sa-status-pill ok";
    } else if (sb && lastSupabaseStatus.ok) {
      pill.textContent = "🟢 RPC ✓";
      pill.className = "sa-status-pill ok";
    } else {
      pill.textContent = "🟡 Ulanmoqda";
      pill.className = "sa-status-pill";
    }
  }

  async function testSupabaseConnection() {
    const sb = getSupabaseClient();
    if (!sb) {
      lastSupabaseStatus = { ok: false, text: "Supabase mijoz topilmadi", count: 0, table: "" };
      updateHeaderStatusPill();
      return lastSupabaseStatus;
    }
    try {
      const res = await sb.rpc("shisha_get_all_online");
      if (res.error) {
        lastSupabaseStatus = { ok: false, text: "shisha_get_all_online xato: " + fmtErr(res.error), count: 0, table: "shisha_get_all_online" };
        updateHeaderStatusPill();
        return lastSupabaseStatus;
      }
      const list = extractRpcRows(res.data);
      const cfgRes = await sb.rpc("shisha_get_public_config");
      if (cfgRes.error && isMissingRpcError(cfgRes.error)) {
        configRpcReady = false;
      } else if (!cfgRes.error) {
        configRpcReady = true;
      }
      lastSupabaseStatus = { ok: true, text: `Ulangan (shisha_get_all_online: ${list.length} ta)`, count: list.length, table: "shisha_get_all_online" };
      setupGlobalRealtime();
      updateHeaderStatusPill();
      return lastSupabaseStatus;
    } catch (err) {
      lastSupabaseStatus = { ok: false, text: "Xato: " + fmtErr(err), count: 0, table: "" };
      updateHeaderStatusPill();
      return lastSupabaseStatus;
    }
  }

  function extractRpcRows(data) {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object") {
      if (Array.isArray(data.players)) return data.players;
      if (Array.isArray(data.rows)) return data.rows;
      if (Array.isArray(data.items)) return data.items;
      if (Array.isArray(data.data)) return data.data;
    }
    return [];
  }

  function normalizeRemotePlayer(row) {
    if (!row || typeof row !== "object") return null;
    const pid = Number(row.pid != null ? row.pid : (row.player_id != null ? row.player_id : row.id)) || 0;
    const idVal = pid > 0 ? pid : (row.id != null ? row.id : "");
    const rawBal = row.bon != null ? row.bon : (row.hearts != null ? row.hearts : (row.balance != null ? row.balance : 0));
    return {
      id: idVal,
      pid: pid,
      telegramId: row.tg_id || row.telegram_id || row.telegramId || "",
      username: row.tg_username || row.username || "",
      name: row.name || row.full_name || row.nick || row.username || ("ID " + (idVal || "?")),
      emoji: row.emoji || "👤",
      customAvatar: row.avatar_url || row.photo_url || row.customAvatar || "",
      banner: row.banner_url || row.banner || "",
      bon: Number(rawBal) || 0,
      hearts: Number(rawBal) || 0,
      vip: Boolean(row.vip || row.is_vip || (row.vip_until && new Date(row.vip_until).getTime() > Date.now())),
      vipUntil: row.vip_until ? new Date(row.vip_until).getTime() : 0,
      top: Boolean(row.top || row.is_top),
      isBlocked: Boolean(row.is_blocked || row.is_banned || row.banned),
      statusBadge: row.status_badge || row.statusBadge || "",
      level: Number(row.level) || 1,
      likes555: Number(row.likes555 != null ? row.likes555 : row.likes) || 0,
      gifts: Number(row.gifts != null ? row.gifts : row.gifts_received) || 0,
      wins: Number(row.wins) || 0,
      bio: row.bio || "",
      quote: row.quote || "",
      country: row.country || row.city || "",
      age: Number(row.age) || 0,
      gender: row.gender || "",
      tableNum: Number(row.table_num || row.tableNum) || 0,
      seatSlot: row.seat_slot != null ? row.seat_slot : null,
      barabanSpins: Number(row.baraban_spins != null ? row.baraban_spins : row.spins) || 0,
      stsMetrics: row.sts_metrics || row.stsMetrics || null,
      _remote: true,
      _raw: clone(row)
    };
  }

  async function loadPlayersFromSupabase(silent) {
    const sb = getSupabaseClient();
    if (!sb) {
      if (!silent) toast("Supabase mijoz topilmadi — lokal ro'yxat ko'rsatilmoqda");
      return [];
    }
    try {
      const mergedMap = new Map();
      const allRes = await sb.rpc("shisha_get_all_online");
      if (allRes.error) {
        lastSupabaseStatus = { ok: false, text: fmtErr(allRes.error), count: 0, table: "shisha_get_all_online" };
        if (!silent) toast("⚠️ O'yinchilar olinmadi: " + fmtErr(allRes.error));
        updateHeaderStatusPill();
        return remotePlayersCache;
      }
      extractRpcRows(allRes.data).forEach((row) => {
        const norm = normalizeRemotePlayer(row);
        if (!norm) return;
        const k = getPlayerKey(norm);
        if (k) mergedMap.set(k, norm);
      });

      const tblRes = await sb.rpc("shisha_get_table_players", { p_table_num: getActiveTable() });
      if (!tblRes.error) {
        extractRpcRows(tblRes.data).forEach((row) => {
          const norm = normalizeRemotePlayer(row);
          if (!norm) return;
          const k = getPlayerKey(norm);
          if (!k) return;
          const prev = mergedMap.get(k);
          if (prev) {
            mergedMap.set(k, Object.assign({}, prev, norm, { _raw: Object.assign({}, prev._raw, norm._raw) }));
          } else {
            mergedMap.set(k, norm);
          }
        });
      }

      remotePlayersCache = Array.from(mergedMap.values());
      lastSupabaseStatus = { ok: true, text: `Ulangan (shisha_get_all_online: ${remotePlayersCache.length} ta)`, count: remotePlayersCache.length, table: "shisha_get_all_online" };
      updateHeaderStatusPill();
      if (!silent) toast(`✅ Supabase'dan ${remotePlayersCache.length} ta o'yinchi yuklandi`);
      if (_panelOpen && (currentTab === "players" || currentTab === "dashboard")) renderBody();
      return remotePlayersCache;
    } catch (err) {
      lastSupabaseStatus = { ok: false, text: "Xato: " + fmtErr(err), count: 0, table: "" };
      if (!silent) toast("⚠️ O'yinchilar yuklash xatosi: " + fmtErr(err));
      updateHeaderStatusPill();
      return [];
    }
  }

  async function loadConfigFromSupabase(force) {
    if (_configLoadInFlight) return false;
    if (_hasLoadedRemoteConfig && !force) return true;
    const sb = getSupabaseClient();
    if (!sb) return false;

    _configLoadInFlight = true;
    try {
      const authKey = getAuthKey();
      const isAdm = checkIsAdmin();
      if (isAdm && authKey) {
        const res = await sb.rpc("shisha_get_admin_config", { p_auth_key: authKey });
        if (res.error && isMissingRpcError(res.error)) {
          configRpcReady = false;
          updateHeaderStatusPill();
          return false;
        }
        if (res.data && res.data.ok === true) {
          configRpcReady = true;
          const srvData = res.data.data;
          if (srvData && typeof srvData === "object" && Object.keys(srvData).length > 0) {
            ADMIN_DATA = mergeDefaults(DEFAULT_DATA, srvData);
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ADMIN_DATA)); } catch (_) {}
            applyConfigToGlobals();
            applyPlayerOverrides();
            refreshGameUI();
            if (_panelOpen) renderBody();
          }
          lastConfigSyncStatus = {
            ok: true,
            text: "Bazadan yuklandi ✓",
            updatedAt: res.data.updated_at ? new Date(res.data.updated_at).toLocaleString("uz-UZ", { hour12: false }) : "",
            error: ""
          };
          _hasLoadedRemoteConfig = true;
          updateHeaderStatusPill();
          return true;
        }
      }

      const pubRes = await sb.rpc("shisha_get_public_config");
      if (pubRes.error) {
        if (isMissingRpcError(pubRes.error)) configRpcReady = false;
        updateHeaderStatusPill();
        return false;
      }
      configRpcReady = true;
      if (pubRes.data && typeof pubRes.data === "object" && Object.keys(pubRes.data).length > 0) {
        ["economy", "dailyLeague", "packages", "smiles", "gifts", "barabanPrizes", "defaultTracks", "content", "system"].forEach((k) => {
          if (pubRes.data[k] !== undefined) {
            if (Array.isArray(DEFAULT_DATA[k])) {
              if (Array.isArray(pubRes.data[k]) && pubRes.data[k].length > 0) ADMIN_DATA[k] = clone(pubRes.data[k]);
            } else if (DEFAULT_DATA[k] && typeof DEFAULT_DATA[k] === "object") {
              ADMIN_DATA[k] = Object.assign({}, clone(DEFAULT_DATA[k]), pubRes.data[k]);
            }
          }
        });
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ADMIN_DATA)); } catch (_) {}
        applyConfigToGlobals();
        refreshGameUI();
        if (_panelOpen) renderBody();
      }
      _hasLoadedRemoteConfig = true;
      updateHeaderStatusPill();
      return true;
    } catch (err) {
      lastConfigSyncStatus = { ok: false, text: "Xato", updatedAt: "", error: fmtErr(err) };
      updateHeaderStatusPill();
      return false;
    } finally {
      _configLoadInFlight = false;
    }
  }

  function scheduleConfigSync() {
    if (_configSaveTimer) clearTimeout(_configSaveTimer);
    _configSaveTimer = setTimeout(() => {
      _configSaveTimer = null;
      syncConfigToSupabase(false, false);
    }, 450);
  }

  function flushConfigSync() {
    if (_configSaveTimer) {
      clearTimeout(_configSaveTimer);
      _configSaveTimer = null;
      syncConfigToSupabase(true, false);
    }
  }

  async function syncConfigToSupabase(immediate, showFeedback) {
    if (configRpcReady === false && !immediate) return { ok: false, error: "missing_rpc" };
    if (_configSaving) { _configSavePending = true; return { ok: true, queued: true }; }
    const sb = getSupabaseClient();
    if (!sb) {
      lastConfigSyncStatus = { ok: false, text: "Supabase mijoz topilmadi", updatedAt: "", error: "no_client" };
      updateHeaderStatusPill();
      if (showFeedback) toast("⚠️ Supabase ulanmagan — faqat lokal saqlandi");
      return { ok: false, error: "no_client" };
    }
    const authKey = getAuthKey();
    if (!authKey) {
      lastConfigSyncStatus = { ok: false, text: "auth_key topilmadi", updatedAt: "", error: "no_auth_key" };
      updateHeaderStatusPill();
      if (showFeedback) toast("⚠️ Admin auth_key topilmadi — lokal saqlandi");
      return { ok: false, error: "no_auth_key" };
    }

    _configSaving = true;
    try {
      const res = await sb.rpc("shisha_save_admin_config", { p_auth_key: authKey, p_data: ADMIN_DATA });
      if (res.error) {
        if (isMissingRpcError(res.error)) configRpcReady = false;
        lastConfigSyncStatus = { ok: false, text: "Saqlash xatosi", updatedAt: "", error: fmtErr(res.error) };
        if (showFeedback) toast("❌ Bazaga saqlanmadi: " + fmtErr(res.error));
        updateHeaderStatusPill();
        return { ok: false, error: fmtErr(res.error) };
      }
      if (res.data && res.data.ok === false) {
        const errCode = String(res.data.error || "failed");
        lastConfigSyncStatus = { ok: false, text: "Xato: " + errCode, updatedAt: "", error: errCode };
        if (showFeedback) toast("❌ Bazaga saqlanmadi: " + errCode);
        updateHeaderStatusPill();
        return { ok: false, error: errCode };
      }
      configRpcReady = true;
      _hasLoadedRemoteConfig = true;
      lastConfigSyncStatus = {
        ok: true,
        text: "Bazaga saqlandi ✓",
        updatedAt: res.data && res.data.updated_at ? new Date(res.data.updated_at).toLocaleString("uz-UZ", { hour12: false }) : new Date().toLocaleTimeString("uz-UZ", { hour12: false }),
        error: ""
      };
      // Barcha o'yinchilarga config yangilanganini jonli bildiramiz
      broadcastGlobalEvent({ kind: "config" });
      updateHeaderStatusPill();
      if (showFeedback) toast("☁️ Sozlamalar Supabase bazasiga saqlandi ✓");
      return { ok: true };
    } catch (err) {
      lastConfigSyncStatus = { ok: false, text: "Tarmoq xatosi", updatedAt: "", error: fmtErr(err) };
      if (showFeedback) toast("❌ Tarmoq xatosi: " + fmtErr(err));
      updateHeaderStatusPill();
      return { ok: false, error: fmtErr(err) };
    } finally {
      _configSaving = false;
      if (_configSavePending) {
        _configSavePending = false;
        setTimeout(() => syncConfigToSupabase(false, false), 150);
      }
    }
  }

  async function syncPlayerToSupabase(rec, fields, meta) {
    const sb = getSupabaseClient();
    if (!sb) return { ok: false, localOnly: true, error: "Supabase mijoz topilmadi", notes: [] };
    const authKey = getAuthKey();
    const targetPid = getPlayerNumericPid(rec);
    const errors = [];
    const successes = [];
    const notes = [];
    if (!authKey) return { ok: false, localOnly: true, error: "Admin auth_key topilmadi", notes: [] };

    if (fields && ("bon" in fields || "hearts" in fields)) {
      let delta = 0;
      if (meta && typeof meta.bonDelta === "number") delta = Math.trunc(meta.bonDelta);
      else {
        const rawBal = getRemoteRawBal(rec._raw);
        if (rawBal !== null) delta = Math.trunc(Number(fields.bon != null ? fields.bon : fields.hearts) - rawBal);
      }
      if (delta !== 0) {
        if (!(targetPid > 0)) errors.push("O'yinchining server pid si yo'q");
        else {
          try {
            const res = await sb.rpc("shisha_admin_give_bon", { p_auth_key: authKey, p_target_pid: targetPid, p_amount: delta });
            if (res.error) errors.push("shisha_admin_give_bon: " + fmtErr(res.error));
            else if (res.data && res.data.ok === false) errors.push("shisha_admin_give_bon: " + String(res.data.error || "rad etildi"));
            else {
              successes.push("bon");
              if (rec._raw && typeof rec._raw === "object") {
                const base = getRemoteRawBal(rec._raw);
                const nextBal = Math.max(0, (base != null ? base : 0) + delta);
                if ("bon" in rec._raw) rec._raw.bon = nextBal;
                if ("hearts" in rec._raw) rec._raw.hearts = nextBal;
                if ("balance" in rec._raw) rec._raw.balance = nextBal;
              }
            }
          } catch (e) { errors.push("shisha_admin_give_bon: " + fmtErr(e)); }
        }
      }
    }

    if (fields && ("vip" in fields || "top" in fields)) {
      if (!(targetPid > 0)) errors.push("O'yinchining server pid si yo'q");
      else {
        try {
          const res = await sb.rpc("shisha_admin_set_flags", {
            p_auth_key: authKey,
            p_target_pid: targetPid,
            p_vip: "vip" in fields ? Boolean(fields.vip) : isVip(rec),
            p_top: "top" in fields ? Boolean(fields.top) : Boolean(rec.top)
          });
          if (res.error) errors.push("shisha_admin_set_flags: " + fmtErr(res.error));
          else if (res.data && res.data.ok === false) errors.push("shisha_admin_set_flags: " + String(res.data.error || "rad etildi"));
          else successes.push("flags");
        } catch (e) { errors.push("shisha_admin_set_flags: " + fmtErr(e)); }
      }
    }

    const profileFields = ["name", "bio", "quote", "country", "age", "gender", "customAvatar", "banner"];
    if (fields && profileFields.some((k) => k in fields) && isSelfRecord(rec)) {
      const patch = {};
      if ("name" in fields) patch.name = String(fields.name || "").slice(0, 24);
      if ("bio" in fields) patch.bio = String(fields.bio || "").slice(0, 100);
      if ("quote" in fields) patch.quote = String(fields.quote || "").slice(0, 120);
      if ("country" in fields) patch.country = String(fields.country || "").slice(0, 40);
      if ("age" in fields && Number(fields.age) > 0) patch.age = Number(fields.age);
      if ("gender" in fields && fields.gender) patch.gender = String(fields.gender);
      if ("customAvatar" in fields && fields.customAvatar) patch.avatar_url = String(fields.customAvatar);
      if ("banner" in fields && fields.banner) patch.banner_url = String(fields.banner);
      try {
        const res = await sb.rpc("shisha_save_profile", { p_auth_key: authKey, p_patch: patch });
        if (res.error) errors.push("shisha_save_profile: " + fmtErr(res.error));
        else if (res.data && res.data.ok === false) errors.push("shisha_save_profile: " + String(res.data.error || "rad etildi"));
        else successes.push("profile");
      } catch (e) { errors.push("shisha_save_profile: " + fmtErr(e)); }
    }

    lastPlayerSyncError = errors.join(" | ");
    return { ok: errors.length === 0 && (successes.length > 0 || notes.length > 0), rpcOk: errors.length === 0 && successes.length > 0, error: errors.join(" | "), notes, successes };
  }

  async function sendBroadcastToSupabase(msgText, msgType) {
    const sb = getSupabaseClient();
    const authKey = getAuthKey();
    if (!sb || !authKey) return { ok: false, error: !sb ? "no_client" : "no_auth_key" };
    try {
      const res = await sb.rpc("shisha_send_message", {
        p_auth_key: authKey,
        p_table_num: getActiveTable(),
        p_text: msgText,
        p_is_system: true
      });
      if (res.error) return { ok: false, error: fmtErr(res.error) };
      if (res.data && res.data.ok === false) return { ok: false, error: String(res.data.error || "rad etildi") };
      return { ok: true };
    } catch (err) {
      return { ok: false, error: fmtErr(err) };
    }
  }

  function postAdminChat(text, sendOnline) {
    const clean = String(text || "").trim();
    if (!clean) return Promise.resolve({ ok: false });
    const fullText = `(админ) ${clean}`;
    try {
      if (typeof window.addChatMessage === "function") {
        window.addChatMessage({
          sender: ADMIN_DISPLAY_NAME,
          text: fullText,
          isAdmin: true,
          isSystem: false,
          adminLink: "https://t.me/" + ADMIN_USERNAME
        });
      }
    } catch (_) {}

    if (sendOnline !== false) {
      return sendBroadcastToSupabase(fullText, "admin");
    }
    return Promise.resolve({ ok: true });
  }

  function refreshGameUI() {
    try { if (typeof window.syncBalanceUI === "function") window.syncBalanceUI(); } catch (_) {}
    try { if (typeof window.updateBalanceUI === "function") window.updateBalanceUI(); } catch (_) {}
    try { if (typeof window.renderPlayers === "function") window.renderPlayers(); } catch (_) {}
    try { if (typeof window.renderTable === "function") window.renderTable(); } catch (_) {}
    try { if (typeof window.syncAllFramesEverywhere === "function") window.syncAllFramesEverywhere(); } catch (_) {}
    try { if (typeof window.scheduleSaveState === "function") window.scheduleSaveState(); } catch (_) {}
  }

  function syncGlobalBanner() {
    let b = document.getElementById("sa-global-banner");
    if (!ADMIN_DATA.content.globalBannerActive || !String(ADMIN_DATA.content.globalBannerText || "").trim()) {
      if (b) b.remove();
      return;
    }
    if (!b) {
      b = document.createElement("div");
      b.id = "sa-global-banner";
      b.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:99990;background:linear-gradient(90deg,#92400e,#d97706,#92400e);color:#fff;padding:7px 34px 7px 12px;font:700 12px/1.3 system-ui,sans-serif;text-align:center;box-shadow:0 2px 12px rgba(0,0,0,.4);cursor:pointer;";
      document.body.appendChild(b);
    }
    b.innerHTML = `📢 ${esc(ADMIN_DATA.content.globalBannerText)} <span style="position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:14px;opacity:.9;">✕</span>`;
    b.onclick = () => b.remove();
  }

  function syncMaintenanceBanner() {
    let m = document.getElementById("sa-maintenance-screen");
    if (!m) {
      m = document.createElement("div");
      m.id = "sa-maintenance-screen";
      m.style.cssText = "position:fixed;inset:0;z-index:99995;background:rgba(10,14,24,.97);color:#f8fafc;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:system-ui,sans-serif;";
      document.body.appendChild(m);
    }
    m.innerHTML = `<div style="font-size:48px;margin-bottom:12px;">🛠️</div>
      <h2 style="margin:0 0 8px;font-size:20px;color:#fbbf24;">Texnik ishlar</h2>
      <p style="margin:0 0 18px;font-size:14px;color:#cbd5e1;max-width:340px;">${esc(ADMIN_DATA.system.maintenanceText)}</p>
      <a href="https://t.me/${esc(ADMIN_USERNAME)}" target="_blank" style="color:#38bdf8;font-weight:700;text-decoration:none;">Bog'lanish: @${esc(ADMIN_USERNAME)}</a>`;
  }

  // =========================================================================
  // 4. O'YINCHILARNI BIRLASHTIRISH & QIDIRISH
  // =========================================================================
  function getAllPlayersMerged() {
    const map = new Map();
    const push = (p) => {
      if (!p || typeof p !== "object") return;
      const k = getPlayerKey(p);
      if (!k) return;
      if (!map.has(k)) map.set(k, p);
      else if (p._remote && !map.get(k)._remote) map.set(k, p);
    };
    const cu = getCurrentUser();
    if (cu) push(cu);
    getLocalPlayers().forEach(push);
    remotePlayersCache.forEach(push);

    Object.keys(ADMIN_DATA.playerOverrides || {}).forEach((k) => {
      const ov = ADMIN_DATA.playerOverrides[k];
      if (!ov) return;
      if (map.has(k)) {
        const target = map.get(k);
        const safeOv = clone(ov);
        if (target._remote) { delete safeOv.bon; delete safeOv.hearts; delete safeOv.balance; }
        Object.assign(target, safeOv);
      } else {
        map.set(k, Object.assign({}, ov));
      }
    });

    const uniq = new Map(); map.forEach((p, k) => { const id = String(getPlayerDisplayId(p) || k); if (!uniq.has(id) || (p._remote && !uniq.get(id)._remote)) uniq.set(id, p); });
        return Array.from(uniq.values()).sort((a, b) => {
      const aAdm = getPlayerDisplayId(a) === "1" ? -1 : 0;
      const bAdm = getPlayerDisplayId(b) === "1" ? -1 : 0;
      if (aAdm !== bAdm) return aAdm - bAdm;
      return getBal(b) - getBal(a);
    });
  }

  function applyPlayerOverrides() {
    const apply = (p) => {
      if (!p) return;
      const k = getPlayerKey(p);
      const ov = ADMIN_DATA.playerOverrides && ADMIN_DATA.playerOverrides[k];
      if (!ov) return;
      const safeOv = clone(ov);
      if (p._remote) { delete safeOv.bon; delete safeOv.hearts; delete safeOv.balance; }
      Object.assign(p, safeOv);
    };
    apply(getCurrentUser());
    getLocalPlayers().forEach(apply);
  }

  function findPlayerByQuery(q) {
    const s = String(q || "").trim();
    if (!s) return null;
    const sl = s.replace(/^@/, "").toLowerCase();
    const list = getAllPlayersMerged();
    return (
      list.find((p) => getPlayerDisplayId(p) === s) ||
      list.find((p) => String(p.telegramId || p.tgId || p.tg_id || "") === s) ||
      list.find((p) => String(p.username || "").replace(/^@/, "").toLowerCase() === sl) ||
      list.find((p) => String(p.name || "").toLowerCase() === sl) ||
      list.find((p) => String(p.name || "").toLowerCase().includes(sl)) ||
      null
    );
  }

  function saveOverride(p, fieldsObj, opts) {
    const k = getPlayerKey(p);
    if (!k) return;
    ADMIN_DATA.playerOverrides = ADMIN_DATA.playerOverrides || {};
    ADMIN_DATA.playerOverrides[k] = Object.assign({}, ADMIN_DATA.playerOverrides[k] || {}, fieldsObj, {
      name: p.name, id: p.id, pid: p.pid || p.id,
      telegramId: p.telegramId || p.tgId || p.tg_id || "", username: p.username || ""
    });
    if (opts && opts.skipBonOverride) {
      delete ADMIN_DATA.playerOverrides[k].bon;
      delete ADMIN_DATA.playerOverrides[k].hearts;
      delete ADMIN_DATA.playerOverrides[k].balance;
    }
    saveData(null, opts && opts.immediate ? { immediate: true } : undefined);
  }

  // =========================================================================
  // 5. O'YINCHI AMALLARI (Real-time Broadcast + Popup bilan)
  // =========================================================================
  async function modifyPlayerBon(targetRec, mode, amount, announce, customText) {
    if (!targetRec) { toast("O'yinchi topilmadi!"); return false; }
    const amt = Math.round(Number(amount) || 0);
    if (amt < 0 || (mode !== "set" && amt === 0)) { toast("To'g'ri miqdor kiriting!"); return false; }

    const oldBal = getBal(targetRec);
    let newBal = oldBal;
    if (mode === "add") newBal = oldBal + amt;
    else if (mode === "sub") newBal = Math.max(0, oldBal - amt);
    else if (mode === "set") newBal = Math.max(0, amt);

    const delta = newBal - oldBal;
    const sb = getSupabaseClient();
    const targetPid = getPlayerNumericPid(targetRec);
    let statusTag = "";

    if (sb && targetPid > 0 && delta !== 0) {
      const sbRes = await syncPlayerToSupabase(targetRec, { bon: newBal, hearts: newBal }, { bonDelta: delta });
      if (sbRes.rpcOk) statusTag = " (Supabase ✓)";
      else if (sbRes.localOnly) statusTag = " (⚠️ Lokal: " + sbRes.error + ")";
      else {
        toast("❌ Bazaga saqlanmadi: " + sbRes.error);
        addLog(`XATO Bon [${targetRec.name}]: ${sbRes.error}`);
        return false;
      }
    }

    setBalLocal(targetRec, newBal);
    const cu = getCurrentUser();
    if (cu && getPlayerKey(cu) === getPlayerKey(targetRec)) setBalLocal(cu, newBal);
    getLocalPlayers().forEach((lp) => {
      if (getPlayerKey(lp) === getPlayerKey(targetRec)) setBalLocal(lp, newBal);
    });

    if (statusTag.includes("Supabase ✓")) saveOverride(targetRec, { updatedAt: Date.now() }, { skipBonOverride: true });
    else saveOverride(targetRec, { bon: newBal, hearts: newBal });
    refreshGameUI();

    const sign = delta >= 0 ? `+${num(delta)}` : `${num(delta)}`;
    addLog(`Bon: ${targetRec.name} (#${getPlayerDisplayId(targetRec)}) ${num(oldBal)} → ${num(newBal)} (${sign})${statusTag}`);

    const msgText = customText && customText.trim()
      ? customText.trim()
      : (delta >= 0
          ? `${targetRec.name} ga ${num(delta)} ${ADMIN_DATA.economy.bonSymbol} Bon berildi!`
          : `${targetRec.name} dan ${num(Math.abs(delta))} ${ADMIN_DATA.economy.bonSymbol} Bon olindi.`);

    // Jonli broadcast: o'yinchi sahifani yangilamasdan darhol oladi va oynasi ochiladi!
    broadcastGlobalEvent({
      kind: "bon",
      targetPid: targetPid,
      targetKey: getPlayerKey(targetRec),
      targetTgId: String(targetRec.telegramId || targetRec.tgId || targetRec.tg_id || ""),
      amount: delta,
      newBalance: newBal,
      text: customText && customText.trim() ? customText.trim() : ""
    });

    // Agar admin o'ziga yuborgan bo'lsa, o'zida ham darhol ko'rinsin
    if (isSelfRecord(targetRec)) {
      showRewardPopup({
        icon: delta >= 0 ? "🎁" : "📉",
        badge: "HISOB YANGILANDI",
        title: delta >= 0 ? "Bon qo'shildi!" : "Bon ayirildi",
        amountText: `${sign} ${ADMIN_DATA.economy.bonSymbol}`,
        text: `Yangi balansingiz: ${num(newBal)} ${ADMIN_DATA.economy.bonSymbol}`,
        btnText: "OK"
      });
    }

    if (announce) postAdminChat(msgText, true);
    toast(`✅ ${targetRec.name}: ${num(newBal)} Bon${statusTag}`);
    if (_panelOpen) renderBody();
    return true;
  }

  async function setPlayerVip(targetRec, days) {
    if (!targetRec) return false;
    const d = Number(days) || 0;
    const vip = d !== 0;
    const vipUntil = d > 0 ? Date.now() + d * 86400000 : 0;

    const sb = getSupabaseClient();
    const targetPid = getPlayerNumericPid(targetRec);
    let statusTag = "";
    if (sb && targetPid > 0) {
      const sbRes = await syncPlayerToSupabase(targetRec, { vip, top: Boolean(targetRec.top) });
      if (sbRes.rpcOk) statusTag = " (Supabase ✓)";
      else if (sbRes.localOnly) statusTag = " (⚠️ Lokal: " + sbRes.error + ")";
      else { toast("❌ VIP bazaga yozilmadi: " + sbRes.error); return false; }
    }

    targetRec.vip = vip; targetRec.isVip = vip; targetRec.vipUntil = vipUntil;
    const cu = getCurrentUser();
    if (cu && getPlayerKey(cu) === getPlayerKey(targetRec)) { cu.vip = vip; cu.isVip = vip; cu.vipUntil = vipUntil; }
    saveOverride(targetRec, { vip, isVip: vip, vipUntil }, { immediate: true });
    refreshGameUI();

    broadcastGlobalEvent({
      kind: "vip",
      targetPid,
      targetKey: getPlayerKey(targetRec),
      targetTgId: String(targetRec.telegramId || targetRec.tgId || targetRec.tg_id || ""),
      vip,
      vipUntil,
      days: d
    });

    const lbl = d === 0 ? "VIP olib tashlandi" : (d < 0 ? "VIP cheksiz berildi" : `VIP ${d} kunga berildi`);
    addLog(`${targetRec.name}: ${lbl}${statusTag}`);
    if (vip) postAdminChat(`${targetRec.name} ga ${d < 0 ? "cheksiz" : d + " kunlik"} VIP berildi! 👑`, true);
    toast(`👑 ${targetRec.name}: ${lbl}${statusTag}`);
    if (_panelOpen) renderBody();
    return true;
  }

  async function togglePlayerTop(targetRec) {
    if (!targetRec) return false;
    const next = !Boolean(targetRec.top);
    const sb = getSupabaseClient();
    const targetPid = getPlayerNumericPid(targetRec);
    let statusTag = "";
    if (sb && targetPid > 0) {
      const sbRes = await syncPlayerToSupabase(targetRec, { top: next, vip: isVip(targetRec) });
      if (sbRes.rpcOk) statusTag = " (Supabase ✓)";
      else if (sbRes.localOnly) statusTag = " (⚠️ Lokal: " + sbRes.error + ")";
      else { toast("❌ TOP bazaga yozilmadi: " + sbRes.error); return false; }
    }
    targetRec.top = next; targetRec.isTop = next;
    const cu = getCurrentUser();
    if (cu && getPlayerKey(cu) === getPlayerKey(targetRec)) { cu.top = next; cu.isTop = next; }
    saveOverride(targetRec, { top: next, isTop: next }, { immediate: true });
    refreshGameUI();

    broadcastGlobalEvent({
      kind: "top",
      targetPid,
      targetKey: getPlayerKey(targetRec),
      targetTgId: String(targetRec.telegramId || targetRec.tgId || targetRec.tg_id || ""),
      top: next
    });

    addLog(`${targetRec.name}: TOP ${next ? "yoqildi" : "o'chirildi"}${statusTag}`);
    toast(`🏆 ${targetRec.name}: TOP ${next ? "yoqildi" : "o'chirildi"}${statusTag}`);
    if (_panelOpen) renderBody();
    return true;
  }

  async function togglePlayerBlockAdmin(targetRec) {
    if (!targetRec) return;
    if (getPlayerDisplayId(targetRec) === "1") { toast("Admin (ID 1) ni bloklab bo'lmaydi!"); return; }
    const next = !Boolean(targetRec.isBlocked);
    targetRec.isBlocked = next; targetRec.is_blocked = next;
    saveOverride(targetRec, { isBlocked: next, is_blocked: next }, { immediate: true });
    refreshGameUI();
    addLog(`${targetRec.name}: ${next ? "BLOKLANDI" : "BLOKDAN CHIQARILDI"}`);
    toast(`${next ? "🚫 Bloklandi" : "✅ Blokdan chiqarildi"}: ${targetRec.name}`);
    if (_panelOpen) renderBody();
  }

  // =========================================================================
  // 6. CSS
  // =========================================================================
  function injectStyles() {
    if (document.getElementById("shisha-admin-v2-style")) return;
    const st = document.createElement("style");
    st.id = "shisha-admin-v2-style";
    st.textContent = `
      #sa-fab { position: fixed; right: 12px; bottom: 86px; z-index: 99980; width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(145deg, #f59e0b, #b45309); border: 2px solid #fde68a; color: #111827; font-size: 21px; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 20px rgba(0,0,0,.55), 0 0 14px rgba(245,158,11,.45); cursor: pointer; touch-action: manipulation; user-select: none; }
      #sa-fab:active { transform: scale(.93); }
      #sa-overlay { position: fixed; inset: 0; z-index: 99999; background: rgba(6, 9, 16, .92); backdrop-filter: blur(8px); display: none; flex-direction: column; font-family: system-ui, -apple-system, sans-serif; color: #f1f5f9; }
      #sa-overlay.open { display: flex; }
      .sa-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: linear-gradient(90deg, #111827, #1f2937); border-bottom: 1px solid rgba(251,191,36,.35); flex-shrink: 0; }
      .sa-title { font-size: 16px; font-weight: 800; color: #fbbf24; display: flex; align-items: center; gap: 6px; }
      .sa-status-pill { font-size: 11px; padding: 3px 8px; border-radius: 999px; background: rgba(234,179,8,.18); color: #fde047; border: 1px solid rgba(234,179,8,.4); }
      .sa-status-pill.ok { background: rgba(16,185,129,.2); color: #6ee7b7; border-color: rgba(16,185,129,.45); }
      .sa-close { width: 34px; height: 34px; border-radius: 10px; border: 1px solid rgba(255,255,255,.15); background: rgba(255,255,255,.08); color: #fff; font-size: 18px; cursor: pointer; }
      .sa-tabs { display: flex; gap: 6px; padding: 8px 10px; overflow-x: auto; flex-shrink: 0; background: #0f172a; border-bottom: 1px solid rgba(255,255,255,.08); scrollbar-width: none; }
      .sa-tabs::-webkit-scrollbar { display: none; }
      .sa-tab { white-space: nowrap; padding: 8px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.04); color: #cbd5e1; font-size: 12px; font-weight: 700; cursor: pointer; }
      .sa-tab.active { background: linear-gradient(135deg, #f59e0b, #d97706); color: #0f172a; border-color: #fde68a; }
      .sa-body { flex: 1; overflow-y: auto; padding: 12px; -webkit-overflow-scrolling: touch; }
      .sa-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
      .sa-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .sa-card { background: #111827; border: 1px solid rgba(255,255,255,.09); border-radius: 14px; padding: 12px; margin-bottom: 10px; }
      .sa-card h3 { margin: 0 0 8px; font-size: 14px; color: #fbbf24; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .sa-stat { background: linear-gradient(145deg, #1e293b, #0f172a); border: 1px solid rgba(251,191,36,.2); border-radius: 12px; padding: 10px; }
      .sa-stat .l { font-size: 11px; color: #94a3b8; }
      .sa-stat .v { font-size: 18px; font-weight: 800; color: #f8fafc; margin-top: 2px; }
      .sa-label { display: block; font-size: 11px; color: #94a3b8; margin: 8px 0 4px; font-weight: 600; }
      .sa-input, .sa-select, .sa-textarea { width: 100%; box-sizing: border-box; background: #0b1220; color: #f8fafc; border: 1px solid rgba(148,163,184,.3); border-radius: 10px; padding: 9px 10px; font-size: 13px; outline: none; font-family: inherit; }
      .sa-input:focus, .sa-textarea:focus, .sa-select:focus { border-color: #fbbf24; }
      .sa-textarea { min-height: 70px; resize: vertical; }
      .sa-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; padding: 9px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,.15); background: #1f2937; color: #f8fafc; font-size: 12px; font-weight: 700; cursor: pointer; touch-action: manipulation; }
      .sa-btn:active { transform: scale(.97); }
      .sa-btn.gold { background: linear-gradient(135deg, #f59e0b, #d97706); color: #111827; border-color: #fde68a; }
      .sa-btn.green { background: #059669; color: #fff; border-color: #34d399; }
      .sa-btn.red { background: #b91c1c; color: #fff; border-color: #f87171; }
      .sa-btn.blue { background: #2563eb; color: #fff; border-color: #60a5fa; }
      .sa-btn.purple { background: #7c3aed; color: #fff; border-color: #a78bfa; }
      .sa-btn.sm { padding: 6px 9px; font-size: 11px; border-radius: 8px; }
      .sa-btn.block { width: 100%; }
      .sa-row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
      .sa-row-between { display: flex; gap: 8px; align-items: center; justify-content: space-between; flex-wrap: wrap; }
      .sa-player-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 10px; border-radius: 11px; background: #0b1220; border: 1px solid rgba(255,255,255,.08); margin-bottom: 6px; cursor: pointer; }
      .sa-player-item.selected { border-color: #fbbf24; background: rgba(245,158,11,.12); }
      .sa-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; background: #1e293b; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; border: 1px solid rgba(251,191,36,.35); }
      .sa-badge { font-size: 10px; padding: 2px 6px; border-radius: 6px; font-weight: 700; }
      .sa-badge.vip { background: rgba(234,179,8,.22); color: #fde047; }
      .sa-badge.top { background: rgba(56,189,248,.22); color: #7dd3fc; }
      .sa-badge.ban { background: rgba(239,68,68,.25); color: #fca5a5; }
      .sa-badge.adm { background: rgba(168,85,247,.28); color: #d8b4fe; }
      .sa-switch-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 0; border-bottom: 1px solid rgba(255,255,255,.06); font-size: 13px; }
      .sa-switch-row:last-child { border-bottom: 0; }
      .sa-toggle { position: relative; width: 44px; height: 24px; border-radius: 999px; background: #334155; border: 0; cursor: pointer; transition: .2s; flex-shrink: 0; }
      .sa-toggle::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: .2s; }
      .sa-toggle.on { background: #10b981; }
      .sa-toggle.on::after { left: 23px; }
      .sa-list-item { background: #0b1220; border: 1px solid rgba(255,255,255,.08); border-radius: 10px; padding: 8px 10px; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .sa-muted { font-size: 11px; color: #94a3b8; }
      .sa-warn { font-size: 11px; color: #fde047; }
      .sa-err { font-size: 11px; color: #fca5a5; }
      .sa-divider { height: 1px; background: rgba(255,255,255,.08); margin: 10px 0; }
    `;
    document.head.appendChild(st);
  }

  // =========================================================================
  // 7. ASOSIY UI
  // =========================================================================
  const TABS = [
    { id: "dashboard", label: "📊 Asosiy" },
    { id: "players", label: "👥 O'yinchilar" },
    { id: "broadcast", label: "💬 SMS/E'lon" },
    { id: "economy", label: "💎 Bon/VIP" },
    { id: "shop", label: "🎁 Smayl/Sovg'a" },
    { id: "baraban", label: "🎡 Baraban" },
    { id: "tables", label: "🪑 Stol/Musiqa" },
    { id: "content", label: "📰 Kontent" },
    { id: "system", label: "⚙️ Tizim" }
  ];

  function createUI() {
    if (!document.getElementById("sa-fab")) {
      const fab = document.createElement("button");
      fab.id = "sa-fab"; fab.type = "button"; fab.title = "Admin Panel"; fab.innerHTML = "👑";
      fab.onclick = () => openPanel("dashboard");
      document.body.appendChild(fab);
    }
    if (!document.getElementById("sa-overlay")) {
      const ov = document.createElement("div");
      ov.id = "sa-overlay";
      ov.innerHTML = `
        <div class="sa-header">
          <div class="sa-title">👑 Admin Panel <span id="sa-sb-status" class="sa-status-pill">🟡 Ulanmoqda</span></div>
          <button class="sa-close" id="sa-close-btn" type="button">✕</button>
        </div>
        <div class="sa-tabs" id="sa-tabs"></div>
        <div class="sa-body" id="sa-body"></div>
      `;
      document.body.appendChild(ov);
      document.getElementById("sa-close-btn").onclick = closePanel;
      bindBodyEvents();
    }
    updateHeaderStatusPill();
  }

  function renderTabs() {
    const wrap = document.getElementById("sa-tabs");
    if (!wrap) return;
    wrap.innerHTML = TABS.map((t) =>
      `<button type="button" class="sa-tab ${currentTab === t.id ? "active" : ""}" data-sa-tab="${t.id}">${t.label}</button>`
    ).join("");
    wrap.querySelectorAll("[data-sa-tab]").forEach((btn) => {
      btn.onclick = () => { currentTab = btn.getAttribute("data-sa-tab"); renderTabs(); renderBody(); };
    });
  }

  function openPanel(tabId) {
    if (!checkIsAdmin()) { toast("⛔ Bu bo'lim faqat Admin (ID 1) uchun!"); return; }
    injectStyles(); createUI();
    if (tabId) currentTab = tabId;
    _panelOpen = true;
    document.getElementById("sa-overlay").classList.add("open");
    renderTabs(); renderBody();
    testSupabaseConnection().then(() => { loadConfigFromSupabase(false); loadPlayersFromSupabase(true); updateHeaderStatusPill(); });
  }

  function closePanel() {
    _panelOpen = false;
    flushConfigSync();
    const ov = document.getElementById("sa-overlay");
    if (ov) ov.classList.remove("open");
  }

  // =========================================================================
  // 8. TABLAR RENDERLARI
  // =========================================================================
  function renderBody() {
    const body = document.getElementById("sa-body");
    if (!body) return;
    if (currentTab === "dashboard") body.innerHTML = renderDashboard();
    else if (currentTab === "players") body.innerHTML = renderPlayersTab();
    else if (currentTab === "broadcast") body.innerHTML = renderBroadcastTab();
    else if (currentTab === "economy") body.innerHTML = renderEconomyTab();
    else if (currentTab === "shop") body.innerHTML = renderShopTab();
    else if (currentTab === "baraban") body.innerHTML = renderBarabanTab();
    else if (currentTab === "tables") body.innerHTML = renderTablesTab();
    else if (currentTab === "content") body.innerHTML = renderContentTab();
    else if (currentTab === "system") body.innerHTML = renderSystemTab();
    updateHeaderStatusPill();
  }

  function renderDashboard() {
    const all = getAllPlayersMerged();
    const cu = getCurrentUser();
    const totalBon = all.reduce((s, p) => s + getBal(p), 0);
    const vipCount = all.filter(isVip).length;
    const banCount = all.filter((p) => p.isBlocked).length;
    return `
      <div class="sa-grid-2" style="margin-bottom:10px;">
        <div class="sa-stat"><div class="l">Jami o'yinchilar</div><div class="v">${num(all.length)}</div></div>
        <div class="sa-stat"><div class="l">Jami Bon aylanmasi</div><div class="v" style="color:#fbbf24;">${num(totalBon)}</div></div>
        <div class="sa-stat"><div class="l">VIP o'yinchilar</div><div class="v" style="color:#fde047;">${num(vipCount)}</div></div>
        <div class="sa-stat"><div class="l">Bloklanganlar</div><div class="v" style="color:#f87171;">${num(banCount)}</div></div>
      </div>
      <div class="sa-card">
        <h3><span>👑 Mening hisobim (Admin ID 1)</span><span class="sa-badge adm">${esc(ADMIN_DISPLAY_NAME)}</span></h3>
        <div class="sa-muted" style="margin-bottom:8px;">Balans: <b style="color:#fbbf24;font-size:15px;">${num(getBal(cu))} ${esc(ADMIN_DATA.economy.bonSymbol)}</b> • VIP: <b>${esc(getVipText(cu))}</b></div>
        <div class="sa-grid-3" style="margin-bottom:8px;">
          <button class="sa-btn gold sm" data-sa-action="self-bon" data-amt="1000">+1 000 Bon</button>
          <button class="sa-btn gold sm" data-sa-action="self-bon" data-amt="10000">+10 000 Bon</button>
          <button class="sa-btn gold sm" data-sa-action="self-bon" data-amt="100000">+100 000 Bon</button>
          <button class="sa-btn purple sm" data-sa-action="self-vip" data-days="7">VIP 7 kun</button>
          <button class="sa-btn purple sm" data-sa-action="self-vip" data-days="-1">VIP Cheksiz</button>
          <button class="sa-btn blue sm" data-sa-action="self-add-spins" data-amt="10">+10 Spin</button>
        </div>
        <div class="sa-row">
          <input class="sa-input" id="sa-self-custom-bon" type="number" placeholder="O'zingizga Bon miqdori" style="flex:1;">
          <button class="sa-btn green sm" data-sa-action="self-bon-custom-add">+</button>
          <button class="sa-btn red sm" data-sa-action="self-bon-custom-sub">-</button>
        </div>
      </div>
      <div class="sa-card">
        <h3>⚡ Tezkor boshqaruv</h3>
        <div class="sa-grid-2">
          <button class="sa-btn gold" data-sa-goto="broadcast">📢 Hammaga SMS</button>
          <button class="sa-btn green" data-sa-goto="players">👥 O'yinchilar</button>
          <button class="sa-btn purple" data-sa-goto="economy">💎 Narx/VIP</button>
          <button class="sa-btn blue" data-sa-action="refresh-all">🔄 Bazadan yangilash</button>
        </div>
      </div>
      <div class="sa-card">
        <h3><span>📜 Oxirgi amallar</span><button class="sa-btn sm" data-sa-goto="system">Barchasi</button></h3>
        ${ADMIN_DATA.actionLogs.slice(0, 6).map((l) => `<div class="sa-muted" style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,.05);"><b>[${esc(l.ts)}]</b> ${esc(l.text)}</div>`).join("") || `<div class="sa-muted">Hali amallar yo'q.</div>`}
      </div>
    `;
  }

  function renderPlayersTab() {
    const all = getAllPlayersMerged();
    const ql = searchQuery.trim().replace(/^@/, "").toLowerCase();
    const filtered = !ql ? all : all.filter((p) => (
      getPlayerDisplayId(p).includes(ql) ||
      String(p.telegramId || p.tgId || p.tg_id || "").includes(ql) ||
      String(p.username || "").toLowerCase().includes(ql) ||
      String(p.name || "").toLowerCase().includes(ql)
    ));
    const selected = selectedPlayerKey ? all.find((p) => getPlayerKey(p) === selectedPlayerKey) || filtered[0] : filtered[0];

    const detailHtml = selected ? `
      <div class="sa-card" style="border-color:rgba(251,191,36,.45);">
        <div class="sa-row-between" style="margin-bottom:8px;">
          <div class="sa-row">
            ${selected.customAvatar ? `<img class="sa-avatar" src="${esc(selected.customAvatar)}" alt="">` : `<div class="sa-avatar">${esc(selected.emoji || "👤")}</div>`}
            <div>
              <div style="font-weight:800;font-size:15px;">${esc(selected.name)} ${getPlayerDisplayId(selected) === "1" ? `<span class="sa-badge adm">ADMIN</span>` : ""} ${isVip(selected) ? `<span class="sa-badge vip">VIP</span>` : ""} ${selected.top ? `<span class="sa-badge top">TOP</span>` : ""} ${selected.isBlocked ? `<span class="sa-badge ban">BAN</span>` : ""}</div>
              <div class="sa-muted">ID: <b>${esc(getPlayerDisplayId(selected))}</b> • TG: <b>${esc(selected.telegramId || selected.tgId || "—")}</b> • ${selected._remote ? "🌐 Server" : "📱 Lokal"}</div>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:16px;font-weight:800;color:#fbbf24;">${num(getBal(selected))} ${esc(ADMIN_DATA.economy.bonSymbol)}</div>
            <div class="sa-muted">VIP: ${esc(getVipText(selected))}</div>
          </div>
        </div>
        <label class="sa-label">💰 Bon balansini boshqarish</label>
        <div class="sa-row" style="margin-bottom:6px;">
          <input class="sa-input" id="sa-p-bon-amt" type="number" placeholder="Miqdor (masalan 5000)" style="flex:1;">
        </div>
        <div class="sa-grid-3" style="margin-bottom:8px;">
          <button class="sa-btn green sm" data-sa-action="p-bon-add">+ Qo'shish</button>
          <button class="sa-btn red sm" data-sa-action="p-bon-sub">- Ayirish</button>
          <button class="sa-btn gold sm" data-sa-action="p-bon-set">= Aniq qo'yish</button>
        </div>
        <div class="sa-row" style="margin-bottom:8px;">
          <button class="sa-btn sm" data-sa-action="p-bon-quick" data-amt="500">+500</button>
          <button class="sa-btn sm" data-sa-action="p-bon-quick" data-amt="2000">+2 000</button>
          <button class="sa-btn sm" data-sa-action="p-bon-quick" data-amt="10000">+10 000</button>
          <label class="sa-muted" style="display:flex;align-items:center;gap:4px;margin-left:auto;"><input type="checkbox" id="sa-p-bon-announce" checked> Chatda e'lon</label>
        </div>
        <div class="sa-divider"></div>
        <label class="sa-label">👑 VIP, TOP va Blok</label>
        <div class="sa-grid-3" style="margin-bottom:6px;">
          <button class="sa-btn purple sm" data-sa-action="p-vip" data-days="7">VIP 7 kun</button>
          <button class="sa-btn purple sm" data-sa-action="p-vip" data-days="30">VIP 30 kun</button>
          <button class="sa-btn purple sm" data-sa-action="p-vip" data-days="-1">VIP ∞</button>
          <button class="sa-btn sm" data-sa-action="p-vip" data-days="0">VIP o'chir</button>
          <button class="sa-btn blue sm" data-sa-action="p-toggle-top">${selected.top ? "TOP o'chir" : "TOP yoq"}</button>
          <button class="sa-btn ${selected.isBlocked ? "green" : "red"} sm" data-sa-action="p-toggle-ban">${selected.isBlocked ? "Blokdan chiqar" : "🚫 Bloklash"}</button>
        </div>
        <div class="sa-divider"></div>
        <label class="sa-label">✏️ Profil va statistika tahriri</label>
        <div class="sa-grid-2">
          <div><label class="sa-label">Ism / Nik</label><input class="sa-input" id="sa-pe-name" value="${esc(selected.name || "")}"></div>
          <div><label class="sa-label">O'yin ID (pid)</label><input class="sa-input" id="sa-pe-pid" value="${esc(getPlayerDisplayId(selected) === "—" ? "" : getPlayerDisplayId(selected))}"></div>
          <div><label class="sa-label">Daraja (Level)</label><input class="sa-input" id="sa-pe-level" type="number" value="${esc(selected.level || 1)}"></div>
          <div><label class="sa-label">Baraban Spinlari</label><input class="sa-input" id="sa-pe-spins" type="number" value="${esc(selected.barabanSpins || 0)}"></div>
          <div><label class="sa-label">555 Layklar</label><input class="sa-input" id="sa-pe-likes" type="number" value="${esc(selected.likes555 || 0)}"></div>
          <div><label class="sa-label">Sovg'alar</label><input class="sa-input" id="sa-pe-gifts" type="number" value="${esc(selected.gifts || 0)}"></div>
          <div><label class="sa-label">Mamlakat</label><input class="sa-input" id="sa-pe-country" value="${esc(selected.country || "")}"></div>
          <div><label class="sa-label">Avatar URL</label><input class="sa-input" id="sa-pe-avatar" value="${esc(selected.customAvatar || "")}"></div>
        </div>
        <label class="sa-label">Bio</label><input class="sa-input" id="sa-pe-bio" value="${esc(selected.bio || "")}">
        <label class="sa-label">Status / Iqtibos</label><input class="sa-input" id="sa-pe-quote" value="${esc(selected.quote || "")}">
        <div class="sa-grid-2" style="margin-top:8px;">
          <div><label class="sa-label">O'pichlar (sts)</label><input class="sa-input" id="sa-pe-kiss" type="number" value="${esc((selected.stsMetrics && selected.stsMetrics.kiss) || 0)}"></div>
          <div><label class="sa-label">G'amxo'rlik (sts)</label><input class="sa-input" id="sa-pe-care" type="number" value="${esc((selected.stsMetrics && selected.stsMetrics.care) || 0)}"></div>
        </div>
        <button class="sa-btn gold block" style="margin-top:10px;" data-sa-action="save-player-edit">💾 O'yinchi o'zgarishlarini saqlash</button>
      </div>
    ` : "";

    return `
      <div class="sa-card">
        <div class="sa-row" style="margin-bottom:8px;">
          <input class="sa-input" id="sa-p-search" value="${esc(searchQuery)}" placeholder="ID, TG ID, @username yoki ism..." style="flex:1;">
          <button class="sa-btn blue sm" data-sa-action="refresh-players">🔄</button>
        </div>
        <div style="max-height:220px;overflow-y:auto;">
          ${filtered.map((p) => {
            const pk = getPlayerKey(p);
            const isSel = selected && getPlayerKey(selected) === pk;
            return `<div class="sa-player-item ${isSel ? "selected" : ""}" data-sa-select-player="${esc(pk)}">
              <div class="sa-row" style="min-width:0;">
                <div class="sa-avatar" style="width:32px;height:32px;font-size:15px;">${p.customAvatar ? `<img src="${esc(p.customAvatar)}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : esc(p.emoji || "👤")}</div>
                <div style="min-width:0;">
                  <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.name)} ${isVip(p) ? "👑" : ""} ${p.isBlocked ? "🚫" : ""}</div>
                  <div class="sa-muted">ID: ${esc(getPlayerDisplayId(p))} ${p.username ? "• @" + esc(String(p.username).replace(/^@/, "")) : ""} ${p._remote ? "• 🌐" : ""}</div>
                </div>
              </div>
              <div style="font-size:12px;font-weight:800;color:#fbbf24;white-space:nowrap;">${num(getBal(p))}</div>
            </div>`;
          }).join("") || `<div class="sa-muted">O'yinchi topilmadi.</div>`}
        </div>
      </div>
      ${detailHtml}
    `;
  }

  function renderBroadcastTab() {
    const hasBanner = Boolean(ADMIN_DATA.content.globalBannerActive && String(ADMIN_DATA.content.globalBannerText || "").trim());
    return `
      <div class="sa-card">
        <h3>📢 Chatga xabar va barcha ekranlarga popup yuborish</h3>
        <div class="sa-muted" style="margin-bottom:6px;">Yuborilgan xabar chatda <b>(админ)</b> belgisi bilan chiqadi va barcha o'yinchilar ekranida <b>oyna (popup)</b> bo'lib ochiladi.</div>
        <textarea class="sa-textarea" id="sa-bc-text" placeholder="E'lon yoki tabrik matnini yozing..."></textarea>
        <div class="sa-grid-2" style="margin-top:8px;">
          <button class="sa-btn gold" data-sa-action="send-admin-sms">📤 Hammaga yuborish</button>
          <button class="sa-btn blue" data-sa-action="set-top-banner">📌 Yuqoriga muhrlash</button>
        </div>
        ${hasBanner ? `
          <div style="margin-top:10px;padding:9px 10px;border-radius:10px;background:rgba(217,119,6,.15);border:1px solid rgba(251,191,36,.45);">
            <div class="sa-muted" style="color:#fde68a;margin-bottom:6px;">Hozir muhrlangan SMS: <b>${esc(ADMIN_DATA.content.globalBannerText)}</b></div>
            <button class="sa-btn red block sm" data-sa-action="clear-top-banner">❌ Muhrlangan SMS ni o'chirish</button>
          </div>
        ` : `<button class="sa-btn red block sm" style="margin-top:8px;opacity:.6;" data-sa-action="clear-top-banner">❌ Muhrlangan SMS ni o'chirish</button>`}
      </div>

      <div class="sa-card">
        <h3>🎁 Hammaga ommaviy Bon tarqatish</h3>
        <div class="sa-grid-2">
          <div><label class="sa-label">Har bir o'yinchiga Bon</label><input class="sa-input" id="sa-mass-bon" type="number" value="500"></div>
          <div><label class="sa-label">Tabrik matni</label><input class="sa-input" id="sa-mass-text" value="Bayram muborak! Hammaga sovg'a Bon!"></div>
        </div>
        <button class="sa-btn green block" style="margin-top:10px;" data-sa-action="mass-bon-confirm">🎉 Barchaga Bon tarqatish</button>
      </div>

      <div class="sa-card">
        <h3>📜 Yuborilgan SMS tarixi</h3>
        ${ADMIN_DATA.broadcastHistory.slice(0, 15).map((h) => `<div class="sa-list-item"><div><div style="font-size:13px;">${esc(h.text)}</div><div class="sa-muted">${esc(h.ts)} • ${esc(h.kind)}</div></div></div>`).join("") || `<div class="sa-muted">Hali xabar yuborilmagan.</div>`}
      </div>
    `;
  }

  function renderEconomyTab() {
    const e = ADMIN_DATA.economy;
    const dl = ADMIN_DATA.dailyLeague;
    return `
      <div class="sa-card">
        <h3>⚙️ Asosiy narxlar va iqtisodiyot</h3>
        <div class="sa-grid-2">
          <div><label class="sa-label">Yangi o'yinchi Bon</label><input class="sa-input" id="sa-ec-newbon" type="number" value="${esc(e.newPlayerBon)}"></div>
          <div><label class="sa-label">Klip qo'yish narxi</label><input class="sa-input" id="sa-ec-clip" type="number" value="${esc(e.clipPrice)}"></div>
          <div><label class="sa-label">Musiqa qo'yish narxi</label><input class="sa-input" id="sa-ec-music" type="number" value="${esc(e.musicPrice)}"></div>
          <div><label class="sa-label">Baraban spin narxi</label><input class="sa-input" id="sa-ec-spin" type="number" value="${esc(e.spinPrice)}"></div>
          <div><label class="sa-label">Parolli stol narxi</label><input class="sa-input" id="sa-ec-ptable" type="number" value="${esc(e.privateTablePrice)}"></div>
          <div><label class="sa-label">Nik o'zgartirish narxi</label><input class="sa-input" id="sa-ec-rename" type="number" value="${esc(e.renamePrice)}"></div>
          <div><label class="sa-label">VIP 7 kun narxi (so'm)</label><input class="sa-input" id="sa-ec-vip7" value="${esc(e.vip7PriceSum)}"></div>
          <div><label class="sa-label">VIP 1 oy narxi (so'm)</label><input class="sa-input" id="sa-ec-vip30" value="${esc(e.vip30PriceSum)}"></div>
        </div>
        <button class="sa-btn gold block" style="margin-top:10px;" data-sa-action="save-economy">💾 Narxlarni saqlash</button>
      </div>
      <div class="sa-card">
        <h3>🏆 Kunlik liga sozlamalari</h3>
        <div class="sa-switch-row"><span>Liga faol</span><button class="sa-toggle ${dl.enabled ? "on" : ""}" data-sa-toggle="league-enabled"></button></div>
        <div class="sa-grid-2">
          <div><label class="sa-label">Tugash vaqti</label><input class="sa-input" id="sa-dl-end" value="${esc(dl.endTime)}"></div>
          <div><label class="sa-label">Mukofot olish (soat)</label><input class="sa-input" id="sa-dl-claim" type="number" value="${esc(dl.claimHours)}"></div>
        </div>
        <label class="sa-label">Sovrinlar (vergul bilan)</label>
        <input class="sa-input" id="sa-dl-rewards" value="${esc((dl.rewards || []).join(", "))}">
        <button class="sa-btn gold block" style="margin-top:10px;" data-sa-action="save-league">💾 Ligani saqlash</button>
      </div>
      <div class="sa-card">
        <h3>💎 Bon paketlari</h3>
        ${ADMIN_DATA.packages.map((pk, idx) => `
          <div class="sa-list-item">
            <div style="flex:1;">
              <div style="font-weight:700;font-size:13px;">${esc(pk.title)} ${pk.badge ? `<span class="sa-badge vip">${esc(pk.badge)}</span>` : ""}</div>
              <div class="sa-muted">${num(pk.bon)} Bon — <b>${esc(pk.price)}</b></div>
            </div>
            <button class="sa-btn sm blue" data-sa-action="edit-pkg" data-idx="${idx}">✏️</button>
            <button class="sa-btn sm red" data-sa-action="del-pkg" data-idx="${idx}">🗑️</button>
          </div>
        `).join("")}
        <div class="sa-divider"></div>
        <div class="sa-grid-2">
          <input class="sa-input" id="sa-pkg-title" placeholder="Paket nomi">
          <input class="sa-input" id="sa-pkg-bon" type="number" placeholder="Bon soni">
          <input class="sa-input" id="sa-pkg-price" placeholder="Narxi (150 000 so'm)">
          <input class="sa-input" id="sa-pkg-badge" placeholder="Belgi (TOP/HIT)">
        </div>
        <button class="sa-btn green block" style="margin-top:8px;" data-sa-action="save-pkg">➕ Paket qo'shish / yangilash</button>
      </div>
    `;
  }

  function renderShopTab() {
    return `
      <div class="sa-card">
        <h3>😄 Smayllar (${ADMIN_DATA.smiles.length})</h3>
        ${ADMIN_DATA.smiles.map((s, idx) => `<div class="sa-list-item"><div style="font-size:14px;"><b>${esc(s.icon)}</b> ${esc(s.name)} <span class="sa-muted">• ${num(s.price)} Bon ${s.vipOnly ? "• 👑VIP" : ""} ${!s.active ? "• ⛔" : ""}</span></div><div class="sa-row"><button class="sa-btn sm" data-sa-action="toggle-smile" data-idx="${idx}">${s.active ? "O'chir" : "Yoq"}</button><button class="sa-btn sm red" data-sa-action="del-smile" data-idx="${idx}">🗑️</button></div></div>`).join("")}
        <div class="sa-divider"></div>
        <div class="sa-grid-3"><input class="sa-input" id="sa-sm-icon" placeholder="Emoji"><input class="sa-input" id="sa-sm-name" placeholder="Nomi"><input class="sa-input" id="sa-sm-price" type="number" placeholder="Narx"></div>
        <div class="sa-row-between" style="margin-top:8px;"><label class="sa-muted"><input type="checkbox" id="sa-sm-vip"> Faqat VIP</label><button class="sa-btn green sm" data-sa-action="add-smile">➕ Qo'shish</button></div>
      </div>
      <div class="sa-card">
        <h3>🎁 Sovg'alar (${ADMIN_DATA.gifts.length})</h3>
        ${ADMIN_DATA.gifts.map((g, idx) => `<div class="sa-list-item"><div style="font-size:14px;"><b>${esc(g.icon)}</b> ${esc(g.name)} <span class="sa-muted">• ${num(g.price)} Bon ${!g.active ? "• ⛔" : ""}</span></div><div class="sa-row"><button class="sa-btn sm" data-sa-action="toggle-gift" data-idx="${idx}">${g.active ? "O'chir" : "Yoq"}</button><button class="sa-btn sm red" data-sa-action="del-gift" data-idx="${idx}">🗑️</button></div></div>`).join("")}
        <div class="sa-divider"></div>
        <div class="sa-grid-3"><input class="sa-input" id="sa-gf-icon" placeholder="Emoji"><input class="sa-input" id="sa-gf-name" placeholder="Nomi"><input class="sa-input" id="sa-gf-price" type="number" placeholder="Narx"></div>
        <button class="sa-btn green block" style="margin-top:8px;" data-sa-action="add-gift">➕ Sovg'a qo'shish</button>
      </div>
    `;
  }

  function renderBarabanTab() {
    const totalWeight = ADMIN_DATA.barabanPrizes.reduce((s, x) => s + (Number(x.weight) || 0), 0) || 1;
    return `
      <div class="sa-card">
        <h3>🎡 Omad barabani yutuqlari</h3>
        ${ADMIN_DATA.barabanPrizes.map((b, idx) => {
          const pct = ((Number(b.weight) || 0) / totalWeight * 100).toFixed(1);
          return `<div class="sa-list-item"><div style="flex:1;"><div style="font-size:13px;font-weight:700;"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${esc(b.color)};margin-right:6px;"></span>${esc(b.label)}</div><div class="sa-muted">${esc(b.type)} • ${esc(b.value)} • <b>${pct}%</b></div></div><button class="sa-btn sm red" data-sa-action="del-bp" data-idx="${idx}">🗑️</button></div>`;
        }).join("")}
        <div class="sa-divider"></div>
        <div class="sa-grid-2">
          <input class="sa-input" id="sa-bp-label" placeholder="Nomi (500 Bon)">
          <select class="sa-select" id="sa-bp-type"><option value="bon">Bon</option><option value="vip">VIP (kun)</option><option value="spin">+Spin</option><option value="none">Bo'sh</option></select>
          <input class="sa-input" id="sa-bp-val" type="number" placeholder="Qiymat">
          <input class="sa-input" id="sa-bp-weight" type="number" placeholder="Og'irlik">
        </div>
        <button class="sa-btn gold block" style="margin-top:8px;" data-sa-action="add-bp">➕ Yutuq qo'shish</button>
      </div>
    `;
  }

  function renderTablesTab() {
    return `
      <div class="sa-card">
        <h3>🪑 Yopiq stollar (${ADMIN_DATA.privateTables.length})</h3>
        ${ADMIN_DATA.privateTables.map((t, idx) => `<div class="sa-list-item"><div><div style="font-size:13px;font-weight:700;">#${esc(t.tableNum)} ${esc(t.name)}</div><div class="sa-muted">Parol: <b>${esc(t.password || "Yo'q")}</b></div></div><button class="sa-btn sm red" data-sa-action="del-pt" data-idx="${idx}">🗑️</button></div>`).join("")}
        <div class="sa-grid-3" style="margin-top:8px;"><input class="sa-input" id="sa-pt-num" type="number" placeholder="№"><input class="sa-input" id="sa-pt-name" placeholder="Stol nomi"><input class="sa-input" id="sa-pt-pass" placeholder="Parol"></div>
        <button class="sa-btn green block" style="margin-top:8px;" data-sa-action="add-pt">➕ Yopiq stol ochish</button>
      </div>
      <div class="sa-card">
        <h3>🎵 Standart musiqa treklari</h3>
        ${ADMIN_DATA.defaultTracks.map((tr, idx) => `<div class="sa-list-item"><div style="min-width:0;flex:1;"><div style="font-size:13px;font-weight:700;">${esc(tr.title)}</div><div class="sa-muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(tr.url || "URL yo'q")}</div></div><button class="sa-btn sm red" data-sa-action="del-tr" data-idx="${idx}">🗑️</button></div>`).join("")}
        <input class="sa-input" id="sa-tr-title" placeholder="Trek nomi" style="margin-top:6px;">
        <input class="sa-input" id="sa-tr-url" placeholder="Audio/YouTube havola" style="margin-top:6px;">
        <button class="sa-btn blue block" style="margin-top:8px;" data-sa-action="add-tr">➕ Trek qo'shish</button>
      </div>
    `;
  }

  function renderContentTab() {
    const c = ADMIN_DATA.content;
    return `
      <div class="sa-card">
        <h3>📰 O'yin matnlari va banner</h3>
        <div class="sa-switch-row"><span>Yuqori muhrlangan SMS bannerni yoqish</span><button class="sa-toggle ${c.globalBannerActive ? "on" : ""}" data-sa-toggle="banner-active"></button></div>
        <label class="sa-label">Banner matni</label>
        <input class="sa-input" id="sa-ct-banner" value="${esc(c.globalBannerText || "")}">
        <button class="sa-btn red block sm" style="margin-top:6px;" data-sa-action="clear-top-banner">❌ Muhrlangan SMS ni butunlay o'chirish</button>
        <label class="sa-label">Salomlashish xabari</label><textarea class="sa-textarea" id="sa-ct-welcome">${esc(c.welcomeMessage || "")}</textarea>
        <label class="sa-label">O'yin qoidalari</label><textarea class="sa-textarea" id="sa-ct-rules">${esc(c.rulesText || "")}</textarea>
        <label class="sa-label">Yangiliklar</label><textarea class="sa-textarea" id="sa-ct-news">${esc(c.newsText || "")}</textarea>
        <label class="sa-label">Qo'llab-quvvatlash aloqa</label><input class="sa-input" id="sa-ct-support" value="${esc(c.supportContact || "")}">
        <button class="sa-btn gold block" style="margin-top:10px;" data-sa-action="save-content">💾 Kontentni saqlash</button>
      </div>
    `;
  }

  function renderSystemTab() {
    const s = ADMIN_DATA.system;
    const sb = getSupabaseClient();
    const hasAuthKey = Boolean(getAuthKey());
    const tg = getTelegramUser();
    const rpcLabel = configRpcReady === true ? "✅ Tayyor (shisha_admin_store)" : (configRpcReady === false ? "⚠️ SQL kerak" : "Tekshirilmagan");

    return `
      <div class="sa-card">
        <h3>🛠️ Tizim kalitlari</h3>
        <div class="sa-switch-row"><span>Texnik ishlar rejimi</span><button class="sa-toggle ${s.maintenanceMode ? "on" : ""}" data-sa-toggle="sys-maint"></button></div>
        <div class="sa-switch-row"><span>Yangi o'yinchi ro'yxatdan o'tishi</span><button class="sa-toggle ${s.registrationOpen ? "on" : ""}" data-sa-toggle="sys-reg"></button></div>
        <div class="sa-switch-row"><span>Global chat ochiq</span><button class="sa-toggle ${s.globalChatOpen ? "on" : ""}" data-sa-toggle="sys-chat"></button></div>
        <div class="sa-switch-row"><span>Sovg'alar tizimi</span><button class="sa-toggle ${s.giftsEnabled ? "on" : ""}" data-sa-toggle="sys-gifts"></button></div>
        <div class="sa-switch-row"><span>YouTube musiqa / klip</span><button class="sa-toggle ${s.youtubeEnabled ? "on" : ""}" data-sa-toggle="sys-yt"></button></div>
        <div class="sa-switch-row"><span>Omad barabani</span><button class="sa-toggle ${s.barabanEnabled ? "on" : ""}" data-sa-toggle="sys-baraban"></button></div>
        <div class="sa-switch-row"><span>Lite GPU rejimi</span><button class="sa-toggle ${s.liteGpuMode ? "on" : ""}" data-sa-toggle="sys-litegpu"></button></div>
        <label class="sa-label">Texnik ishlar matni</label><input class="sa-input" id="sa-sys-mtext" value="${esc(s.maintenanceText)}">
        <label class="sa-label">Standart FPS</label>
        <select class="sa-select" id="sa-sys-fps"><option value="60" ${Number(s.defaultFps) === 60 ? "selected" : ""}>60 FPS</option><option value="90" ${Number(s.defaultFps) === 90 ? "selected" : ""}>90 FPS</option><option value="120" ${Number(s.defaultFps) === 120 ? "selected" : ""}>120 FPS</option></select>
        <button class="sa-btn gold block" style="margin-top:10px;" data-sa-action="save-sys">💾 Tizimni saqlash</button>
      </div>
      <div class="sa-card">
        <h3>🩺 Diagnostika</h3>
        <div class="sa-muted" style="line-height:1.8;">
          • Telegram WebApp: <b>${tg ? `✅ (${esc(tg.id)} / @${esc(tg.username || "—")})` : "⚠️ Brauzer rejimi"}</b><br>
          • Admin ruxsati: <b>${checkIsAdmin() ? "✅ Ha (ID 1)" : "⛔ Yo'q"}</b><br>
          • Supabase mijoz: <b>${sb ? "✅ Topildi" : "❌ Topilmadi"}</b><br>
          • Admin auth_key: <b>${hasAuthKey ? "✅ Topildi" : "⚠️ Topilmadi"}</b><br>
          • Realtime kanal: <b>${_globalChannelReady ? "✅ Live ulandi (shisha-global-events)" : "🟡 Ulanmoqda..."}</b><br>
          • Config RPC: <b>${rpcLabel}</b><br>
          • Oxirgi Config sync: <b>${esc(lastConfigSyncStatus.text)}</b> ${lastConfigSyncStatus.updatedAt ? `(${esc(lastConfigSyncStatus.updatedAt)})` : ""}<br>
          • Supabase o'yinchilar: <b>${esc(lastSupabaseStatus.text)}</b>
        </div>
        <div class="sa-grid-2" style="margin-top:8px;">
          <button class="sa-btn blue" data-sa-action="test-sb">🔍 Tekshirish</button>
          <button class="sa-btn green" data-sa-action="force-sync-config">☁️ Bazaga sinxronlash</button>
        </div>
      </div>
      <div class="sa-card">
        <h3>💾 Zaxira nusxa (JSON)</h3>
        <div class="sa-grid-2">
          <button class="sa-btn green" data-sa-action="export-json">⬇️ Yuklab olish</button>
          <button class="sa-btn red" data-sa-action="reset-data">♻️ Standartga qaytarish</button>
        </div>
        <textarea class="sa-textarea" id="sa-import-json" placeholder="Zaxira JSON..." style="margin-top:8px;"></textarea>
        <button class="sa-btn blue block" style="margin-top:6px;" data-sa-action="import-json">⬆️ JSON dan tiklash</button>
      </div>
    `;
  }

  // =========================================================================
  // 9. HODISALAR
  // =========================================================================
  function getSelectedPlayer() {
    const all = getAllPlayersMerged();
    if (selectedPlayerKey) {
      const found = all.find((p) => getPlayerKey(p) === selectedPlayerKey);
      if (found) return found;
    }
    return all[0] || null;
  }

  function bindBodyEvents() {
    const saBodyEl = document.getElementById("sa-body");
    if (!saBodyEl) return;

    saBodyEl.addEventListener("input", (ev) => {
      if (ev.target && ev.target.id === "sa-p-search") {
        searchQuery = ev.target.value;
        renderBody();
        const inp = document.getElementById("sa-p-search");
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }
    });

    saBodyEl.addEventListener("click", async (ev) => {
      const gotoBtn = ev.target.closest("[data-sa-goto]");
      if (gotoBtn) { currentTab = gotoBtn.getAttribute("data-sa-goto"); renderTabs(); renderBody(); return; }

      const selItem = ev.target.closest("[data-sa-select-player]");
      if (selItem) { selectedPlayerKey = selItem.getAttribute("data-sa-select-player"); renderBody(); return; }

      const toggleBtn = ev.target.closest("[data-sa-toggle]");
      if (toggleBtn) {
        const key = toggleBtn.getAttribute("data-sa-toggle");
        if (key === "league-enabled") ADMIN_DATA.dailyLeague.enabled = !ADMIN_DATA.dailyLeague.enabled;
        else if (key === "banner-active") {
          ADMIN_DATA.content.globalBannerActive = !ADMIN_DATA.content.globalBannerActive;
          broadcastGlobalEvent({ kind: "banner", active: ADMIN_DATA.content.globalBannerActive, text: ADMIN_DATA.content.globalBannerText });
        }
        else if (key === "sys-maint") ADMIN_DATA.system.maintenanceMode = !ADMIN_DATA.system.maintenanceMode;
        else if (key === "sys-reg") ADMIN_DATA.system.registrationOpen = !ADMIN_DATA.system.registrationOpen;
        else if (key === "sys-chat") ADMIN_DATA.system.globalChatOpen = !ADMIN_DATA.system.globalChatOpen;
        else if (key === "sys-gifts") ADMIN_DATA.system.giftsEnabled = !ADMIN_DATA.system.giftsEnabled;
        else if (key === "sys-yt") ADMIN_DATA.system.youtubeEnabled = !ADMIN_DATA.system.youtubeEnabled;
        else if (key === "sys-baraban") ADMIN_DATA.system.barabanEnabled = !ADMIN_DATA.system.barabanEnabled;
        else if (key === "sys-litegpu") ADMIN_DATA.system.liteGpuMode = !ADMIN_DATA.system.liteGpuMode;
        await saveData("Kalit o'zgartirildi: " + key, { immediate: true, toast: true });
        renderBody();
        return;
      }

      const btn = ev.target.closest("[data-sa-action]");
      if (!btn) return;
      const act = btn.getAttribute("data-sa-action");
      const cu = getCurrentUser();

      if (act === "self-bon") await modifyPlayerBon(cu, "add", Number(btn.getAttribute("data-amt")), false);
      else if (act === "self-bon-custom-add") await modifyPlayerBon(cu, "add", Number((document.getElementById("sa-self-custom-bon") || {}).value), false);
      else if (act === "self-bon-custom-sub") await modifyPlayerBon(cu, "sub", Number((document.getElementById("sa-self-custom-bon") || {}).value), false);
      else if (act === "self-vip") await setPlayerVip(cu, Number(btn.getAttribute("data-days")));
      else if (act === "self-add-spins") {
        if (!cu) return;
        const inc = Number(btn.getAttribute("data-amt")) || 1;
        cu.barabanSpins = (Number(cu.barabanSpins) || 0) + inc;
        saveOverride(cu, { barabanSpins: cu.barabanSpins }, { immediate: true });
        refreshGameUI();
        toast(`🎡 +${inc} spin qo'shildi`);
        renderBody();
      } else if (act === "refresh-all") {
        await testSupabaseConnection(); await loadConfigFromSupabase(true); await loadPlayersFromSupabase(false); renderBody();
      } else if (act === "refresh-players") await loadPlayersFromSupabase(false);
      else if (act === "p-bon-add" || act === "p-bon-sub" || act === "p-bon-set") {
        const sp = getSelectedPlayer();
        const amt = Number((document.getElementById("sa-p-bon-amt") || {}).value);
        const ann = Boolean((document.getElementById("sa-p-bon-announce") || {}).checked);
        await modifyPlayerBon(sp, act === "p-bon-add" ? "add" : (act === "p-bon-sub" ? "sub" : "set"), amt, ann);
      } else if (act === "p-bon-quick") {
        const sp = getSelectedPlayer();
        const ann = Boolean((document.getElementById("sa-p-bon-announce") || {}).checked);
        await modifyPlayerBon(sp, "add", Number(btn.getAttribute("data-amt")), ann);
      } else if (act === "p-vip") await setPlayerVip(getSelectedPlayer(), Number(btn.getAttribute("data-days")));
      else if (act === "p-toggle-top") await togglePlayerTop(getSelectedPlayer());
      else if (act === "p-toggle-ban") await togglePlayerBlockAdmin(getSelectedPlayer());
      else if (act === "save-player-edit") {
        const sp = getSelectedPlayer();
        if (!sp) return;
        const val = (id) => (document.getElementById(id) || {}).value;
        const fields = {
          name: String(val("sa-pe-name") || sp.name).trim(),
          pid: Number(val("sa-pe-pid")) || sp.pid || sp.id,
          level: Number(val("sa-pe-level")) || 1,
          barabanSpins: Number(val("sa-pe-spins")) || 0,
          likes555: Number(val("sa-pe-likes")) || 0,
          gifts: Number(val("sa-pe-gifts")) || 0,
          country: String(val("sa-pe-country") || "").trim(),
          customAvatar: String(val("sa-pe-avatar") || "").trim(),
          bio: String(val("sa-pe-bio") || "").trim(),
          quote: String(val("sa-pe-quote") || "").trim(),
          stsMetrics: Object.assign({}, sp.stsMetrics || {}, { kiss: Number(val("sa-pe-kiss")) || 0, care: Number(val("sa-pe-care")) || 0 })
        };
        Object.assign(sp, fields);
        saveOverride(sp, fields, { immediate: true });
        refreshGameUI();
        await syncPlayerToSupabase(sp, fields);
        toast(`✅ ${fields.name} saqlandi`);
        renderBody();
      }
      // --- SMS / E'lon / Banner ---
      else if (act === "send-admin-sms") {
        const txt = String((document.getElementById("sa-bc-text") || {}).value || "").trim();
        if (!txt) { toast("Matn kiriting!"); return; }
        await postAdminChat(txt, true);
        broadcastGlobalEvent({ kind: "sms", text: txt });
        ADMIN_DATA.broadcastHistory.unshift({ ts: new Date().toLocaleString("uz-UZ", { hour12: false }), kind: "SMS + Popup", text: txt });
        await saveData("Admin SMS yuborildi: " + txt.slice(0, 40), { immediate: true });
        toast("📢 Xabar hammaga darhol yuborildi!");
        renderBody();
      } else if (act === "set-top-banner") {
        const txt = String((document.getElementById("sa-bc-text") || {}).value || "").trim();
        if (!txt) { toast("Matn kiriting!"); return; }
        ADMIN_DATA.content.globalBannerText = txt;
        ADMIN_DATA.content.globalBannerActive = true;
        broadcastGlobalEvent({ kind: "banner", active: true, text: txt });
        await saveData("Yuqori banner muhrlandi", { immediate: true, toast: true });
        toast("📌 Banner hammaga muhrlandi!");
        renderBody();
      } else if (act === "clear-top-banner") {
        ADMIN_DATA.content.globalBannerText = "";
        ADMIN_DATA.content.globalBannerActive = false;
        broadcastGlobalEvent({ kind: "banner", active: false, text: "" });
        await saveData("Yuqori banner o'chirildi", { immediate: true, toast: true });
        toast("✅ Muhrlangan SMS o'chirildi!");
        renderBody();
      } else if (act === "mass-bon-confirm") {
        const amt = Math.round(Number((document.getElementById("sa-mass-bon") || {}).value) || 0);
        const msg = String((document.getElementById("sa-mass-text") || {}).value || "").trim();
        if (amt <= 0) { toast("Musbat miqdor kiriting!"); return; }
        const sb = getSupabaseClient();
        const authKey = getAuthKey();
        if (sb && authKey) {
          const bRes = await sb.rpc("shisha_admin_broadcast_bon", { p_auth_key: authKey, p_amount: amt });
          if (bRes.error) { toast("❌ Xato: " + fmtErr(bRes.error)); return; }
          if (bRes.data && bRes.data.ok === false) { toast("❌ Rad etildi: " + String(bRes.data.error)); return; }
          await loadPlayersFromSupabase(true);
          refreshGameUI();
          broadcastGlobalEvent({ kind: "mass_bon", amount: amt, text: msg || "Bayram muborak! Hammaga sovg'a Bon!" });
          showRewardPopup({
            icon: "🎉",
            badge: "OMMAVIY SOVG'A",
            title: "Barchaga Bon tarqatildi!",
            amountText: `+${num(amt)} ${ADMIN_DATA.economy.bonSymbol}`,
            text: msg || "Hammaga darhol tushdi!",
            btnText: "Zo'r!"
          });
          if (msg) await postAdminChat(`${msg} (+${num(amt)} ${ADMIN_DATA.economy.bonSymbol})`, true);
          ADMIN_DATA.broadcastHistory.unshift({ ts: new Date().toLocaleString("uz-UZ", { hour12: false }), kind: "Ommaviy Bon + Popup", text: `+${num(amt)} Bon — ${msg}` });
          await saveData(`Ommaviy Bon: +${amt}`, { immediate: true });
          toast(`🎉 Hammaga +${num(amt)} Bon darhol yuborildi!`);
          renderBody();
        } else {
          toast("⚠️ Supabase ulanmagan!");
        }
      }
      else if (act === "save-economy") {
        ADMIN_DATA.economy.newPlayerBon = Number(document.getElementById("sa-ec-newbon").value) || 0;
        ADMIN_DATA.economy.clipPrice = Number(document.getElementById("sa-ec-clip").value) || 0;
        ADMIN_DATA.economy.musicPrice = Number(document.getElementById("sa-ec-music").value) || 0;
        ADMIN_DATA.economy.spinPrice = Number(document.getElementById("sa-ec-spin").value) || 0;
        ADMIN_DATA.economy.privateTablePrice = Number(document.getElementById("sa-ec-ptable").value) || 0;
        ADMIN_DATA.economy.renamePrice = Number(document.getElementById("sa-ec-rename").value) || 0;
        ADMIN_DATA.economy.vip7PriceSum = document.getElementById("sa-ec-vip7").value.trim();
        ADMIN_DATA.economy.vip30PriceSum = document.getElementById("sa-ec-vip30").value.trim();
        await saveData("Iqtisodiyot yangilandi", { immediate: true, toast: true });
      } else if (act === "save-league") {
        ADMIN_DATA.dailyLeague.endTime = document.getElementById("sa-dl-end").value.trim() || "23:59";
        ADMIN_DATA.dailyLeague.claimHours = Number(document.getElementById("sa-dl-claim").value) || 10;
        ADMIN_DATA.dailyLeague.rewards = document.getElementById("sa-dl-rewards").value.split(",").map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n) && n >= 0);
        await saveData("Kunlik liga saqlandi", { immediate: true, toast: true });
      } else if (act === "edit-pkg") {
        const pk = ADMIN_DATA.packages[Number(btn.getAttribute("data-idx"))];
        if (!pk) return;
        _editingItemId = pk.id;
        document.getElementById("sa-pkg-title").value = pk.title;
        document.getElementById("sa-pkg-bon").value = pk.bon;
        document.getElementById("sa-pkg-price").value = pk.price;
        document.getElementById("sa-pkg-badge").value = pk.badge || "";
      } else if (act === "del-pkg") { ADMIN_DATA.packages.splice(Number(btn.getAttribute("data-idx")), 1); await saveData("Paket o'chirildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "save-pkg") {
        const title = document.getElementById("sa-pkg-title").value.trim();
        const bon = Number(document.getElementById("sa-pkg-bon").value) || 0;
        const price = document.getElementById("sa-pkg-price").value.trim();
        const badge = document.getElementById("sa-pkg-badge").value.trim();
        if (!title || bon <= 0 || !price) { toast("Barcha maydonlarni to'ldiring!"); return; }
        if (_editingItemId) { const found = ADMIN_DATA.packages.find((x) => x.id === _editingItemId); if (found) Object.assign(found, { title, bon, price, badge }); _editingItemId = null; }
        else ADMIN_DATA.packages.push({ id: "pkg_" + Date.now(), title, bon, price, badge });
        await saveData("Paket saqlandi: " + title, { immediate: true, toast: true }); renderBody();
      } else if (act === "toggle-smile") { const sm = ADMIN_DATA.smiles[Number(btn.getAttribute("data-idx"))]; if (sm) sm.active = !sm.active; await saveData("Smayl o'zgartirildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "del-smile") { ADMIN_DATA.smiles.splice(Number(btn.getAttribute("data-idx")), 1); await saveData("Smayl o'chirildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "add-smile") { const name = document.getElementById("sa-sm-name").value.trim(); if (!name) return; ADMIN_DATA.smiles.push({ id: "sm_" + Date.now(), icon: document.getElementById("sa-sm-icon").value.trim() || "✨", name, price: Number(document.getElementById("sa-sm-price").value) || 0, vipOnly: document.getElementById("sa-sm-vip").checked, active: true }); await saveData("Smayl qo'shildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "toggle-gift") { const gf = ADMIN_DATA.gifts[Number(btn.getAttribute("data-idx"))]; if (gf) gf.active = !gf.active; await saveData("Sovg'a o'zgartirildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "del-gift") { ADMIN_DATA.gifts.splice(Number(btn.getAttribute("data-idx")), 1); await saveData("Sovg'a o'chirildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "add-gift") { const name = document.getElementById("sa-gf-name").value.trim(); if (!name) return; ADMIN_DATA.gifts.push({ id: "gf_" + Date.now(), icon: document.getElementById("sa-gf-icon").value.trim() || "🎁", name, price: Number(document.getElementById("sa-gf-price").value) || 0, active: true }); await saveData("Sovg'a qo'shildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "del-bp") { ADMIN_DATA.barabanPrizes.splice(Number(btn.getAttribute("data-idx")), 1); await saveData("Yutuq o'chirildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "add-bp") { const label = document.getElementById("sa-bp-label").value.trim(); if (!label) return; ADMIN_DATA.barabanPrizes.push({ id: "bp_" + Date.now(), label, type: document.getElementById("sa-bp-type").value, value: Number(document.getElementById("sa-bp-val").value) || 0, weight: Math.max(1, Number(document.getElementById("sa-bp-weight").value) || 1), color: "#2b6cb0" }); await saveData("Yutuq qo'shildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "del-pt") { ADMIN_DATA.privateTables.splice(Number(btn.getAttribute("data-idx")), 1); await saveData("Stol o'chirildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "add-pt") { const tableNum = Number(document.getElementById("sa-pt-num").value) || 100 + ADMIN_DATA.privateTables.length + 1; ADMIN_DATA.privateTables.push({ id: "pt_" + Date.now(), tableNum, name: document.getElementById("sa-pt-name").value.trim() || ("Stol #" + tableNum), password: document.getElementById("sa-pt-pass").value.trim(), ownerId: 1, maxSeats: 12, status: "active" }); await saveData("Stol ochildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "del-tr") { ADMIN_DATA.defaultTracks.splice(Number(btn.getAttribute("data-idx")), 1); await saveData("Trek o'chirildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "add-tr") { const title = document.getElementById("sa-tr-title").value.trim(); if (!title) return; ADMIN_DATA.defaultTracks.push({ id: "tr_" + Date.now(), title, url: document.getElementById("sa-tr-url").value.trim() }); await saveData("Trek qo'shildi", { immediate: true, toast: true }); renderBody(); }
      else if (act === "save-content") {
        ADMIN_DATA.content.globalBannerText = document.getElementById("sa-ct-banner").value.trim();
        ADMIN_DATA.content.welcomeMessage = document.getElementById("sa-ct-welcome").value;
        ADMIN_DATA.content.rulesText = document.getElementById("sa-ct-rules").value;
        ADMIN_DATA.content.newsText = document.getElementById("sa-ct-news").value;
        ADMIN_DATA.content.supportContact = document.getElementById("sa-ct-support").value.trim();
        broadcastGlobalEvent({ kind: "banner", active: ADMIN_DATA.content.globalBannerActive, text: ADMIN_DATA.content.globalBannerText });
        await saveData("Kontent yangilandi", { immediate: true, toast: true });
      } else if (act === "save-sys") {
        ADMIN_DATA.system.maintenanceText = document.getElementById("sa-sys-mtext").value.trim();
        ADMIN_DATA.system.defaultFps = Number(document.getElementById("sa-sys-fps").value) || 60;
        await saveData("Tizim saqlandi", { immediate: true, toast: true });
      } else if (act === "test-sb") { const res = await testSupabaseConnection(); toast(res.ok ? "✅ " + res.text : "❌ " + res.text); renderBody(); }
      else if (act === "force-sync-config") { const res = await syncConfigToSupabase(true, true); if (res.ok) await loadPlayersFromSupabase(true); renderBody(); }
      else if (act === "export-json") {
        const blob = new Blob([JSON.stringify(ADMIN_DATA, null, 2)], { type: "application/json" });
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
        a.download = "shisha-admin-backup-" + new Date().toISOString().slice(0, 10) + ".json"; a.click();
      } else if (act === "import-json") {
        try { ADMIN_DATA = mergeDefaults(DEFAULT_DATA, JSON.parse(document.getElementById("sa-import-json").value)); await saveData("JSON dan tiklandi", { immediate: true, toast: true }); renderBody(); }
        catch (_) { toast("❌ JSON noto'g'ri!"); }
      } else if (act === "reset-data") {
        if (!confirm("Standartga qaytarishni tasdiqlaysizmi?")) return;
        ADMIN_DATA = clone(DEFAULT_DATA); await saveData("Standartga qaytarildi", { immediate: true, toast: true }); renderBody();
      }
    });
  }

  // =========================================================================
  // 10. TASHQI API
  // =========================================================================
  window.ShishaAdmin = {
    open: openPanel,
    close: closePanel,
    isAdmin: checkIsAdmin,
    getConfig: () => ADMIN_DATA,
    showRewardPopup: showRewardPopup,
    broadcastGlobalEvent: broadcastGlobalEvent,
    loadConfigFromSupabase: loadConfigFromSupabase,
    syncConfigToSupabase: syncConfigToSupabase,
    modifyPlayerBon: modifyPlayerBon,
    setPlayerVip: setPlayerVip,
    postAdminChat: postAdminChat,
    refreshPlayers: loadPlayersFromSupabase,
    openAdminEditProfileModal: function (targetOrName) {
      const q = targetOrName && typeof targetOrName === "object" ? (targetOrName.pid || targetOrName.id || targetOrName.name) : targetOrName;
      const found = findPlayerByQuery(q);
      if (found) selectedPlayerKey = getPlayerKey(found);
      openPanel("players");
    },
    isPlayerBlocked: function (p) {
      if (!p) return false;
      const k = getPlayerKey(p);
      return Boolean(p.isBlocked || (ADMIN_DATA.playerOverrides[k] && ADMIN_DATA.playerOverrides[k].isBlocked));
    }
  };
  window.openAdminEditProfileModal = window.ShishaAdmin.openAdminEditProfileModal;

  // =========================================================================
  // 11. ISHGA TUSHIRISH (Hamma o'yinchilar uchun Realtime ulanish)
  // =========================================================================
  function boot() {
    applyConfigToGlobals();
    applyPlayerOverrides();
    window.addEventListener("pagehide", flushConfigSync);
    window.addEventListener("beforeunload", flushConfigSync);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushConfigSync();
    });
    if (checkIsAdmin()) { injectStyles(); createUI(); }
    [400, 1200, 3000, 6000].forEach((ms) => {
      setTimeout(() => {
        if (getSupabaseClient()) {
          setupGlobalRealtime();
          if (!_hasLoadedRemoteConfig) loadConfigFromSupabase(false);
        }
        if (checkIsAdmin()) { injectStyles(); createUI(); updateHeaderStatusPill(); }
      }, ms);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

;/* ===== js/13-muzika-yt/klip-overlay.js ===== */
"use strict";
// === Klip video/kasseta overlay, real YouTube iframe pleer, zoom, burchak doki va jonli sinxron ===
// GitHub joylashuvi: js/13-muzika-yt/klip-overlay.js

const KLIP_YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const KLIP_SYNC_CHANNEL_NAME = "shisha-klip-sync-v1";
const KLIP_POPULAR_KEY_FALLBACK = "shisha_v18_yt_popular";
const KLIP_TAB_ID = "klip-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);

let _klipVideoId = "";
let _klipLoadedVideoId = "";
let _klipStartedAt = 0;
let _klipElapsedBeforePause = 0;
let _klipActiveTableSeen = 0;
let _klipMuted = false;
let _klipSb = null;
let _klipSbChannel = null;
let _klipSbSubscribed = false;
let _klipSyncRetries = 0;
let _klipSyncTimer = null;
let _klipBc = null;
const _klipPendingBroadcasts = [];
const _klipSeenMsgs = new Set();

function _klipState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    if (!window.GAME_STATE) window.GAME_STATE = { activeTable: 1, currentUser: { name: "Stol" } };
    return window.GAME_STATE;
}

function _klipConfig() {
    if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) return GAME_CONFIG;
    return window.GAME_CONFIG || {};
}

function _klipEsc(str) {
    if (typeof escapeHtml === "function") return escapeHtml(String(str == null ? "" : str));
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _klipToast(msg) {
    try {
        if (typeof showToast === "function") showToast(msg);
    } catch (_) {}
}

function _klipFindPlayer(name) {
    try {
        if (typeof findPlayerRecord === "function") return findPlayerRecord(name);
    } catch (_) {}
    return null;
}

function _klipSafeAddChat(text) {
    try {
        if (typeof addChatMessage === "function") {
            addChatMessage({ text: String(text || ""), isSystem: true });
        }
    } catch (_) {}
}

function _klipOpenExternal(url) {
    const clean = String(url || "").trim();
    if (!/^https:\/\/[^\s<>"']+$/i.test(clean)) return;
    try {
        if (window.Telegram && window.Telegram.WebApp && typeof window.Telegram.WebApp.openLink === "function") {
            window.Telegram.WebApp.openLink(clean);
            return;
        }
    } catch (_) {}
    try {
        window.open(clean, "_blank", "noopener,noreferrer");
    } catch (_) {}
}

function extractYtVideoId(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (KLIP_YT_ID_RE.test(s)) return s;

    const m = s.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|music\.youtube\.com\/watch\?(?:[^#\s]*&)?v=)([A-Za-z0-9_-]{11})(?=[&#?/\s]|$)/i);
    if (m && m[1]) return m[1];

    const m2 = s.match(/https?:\/\/[^\s]*?(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/i);
    if (m2 && m2[1]) return m2[1];

    return "";
}

function _klipLookupIdByTitle(title) {
    const low = String(title || "").trim().toLowerCase();
    if (!low) return "";
    const pools = [];
    if (typeof YT_POPULAR_TRACKS !== "undefined" && Array.isArray(YT_POPULAR_TRACKS)) {
        pools.push(YT_POPULAR_TRACKS);
    }
    try {
        const saved = JSON.parse(localStorage.getItem(KLIP_POPULAR_KEY_FALLBACK) || "[]");
        if (Array.isArray(saved)) pools.push(saved);
    } catch (_) {}
    try {
        const rec = JSON.parse(localStorage.getItem("shisha_v18_yt_recent") || "[]");
        if (Array.isArray(rec)) pools.push(rec);
    } catch (_) {}
    for (let p = 0; p < pools.length; p++) {
        const arr = pools[p];
        for (let i = 0; i < arr.length; i++) {
            const it = arr[i];
            if (!it || !it.title) continue;
            if (String(it.title).trim().toLowerCase() === low) {
                const id = extractYtVideoId(it.id);
                if (id) return id;
            }
        }
    }
    return "";
}

function _ensureKlipStyles() {
    if (document.getElementById("klip-yt-overlay-styles")) return;
    const style = document.createElement("style");
    style.id = "klip-yt-overlay-styles";
    style.textContent = [
        "/* Klip overlay real YouTube player styles */",
        "#klip-overlay-card.klip-audio-alive {",
        "  display: block !important;",
        "  position: fixed !important;",
        "  right: 1px !important;",
        "  bottom: 1px !important;",
        "  width: 2px !important;",
        "  height: 2px !important;",
        "  min-width: 0 !important;",
        "  min-height: 0 !important;",
        "  padding: 0 !important;",
        "  margin: 0 !important;",
        "  border: 0 !important;",
        "  opacity: 0.002 !important;",
        "  pointer-events: none !important;",
        "  overflow: hidden !important;",
        "  z-index: -1 !important;",
        "}",
        "#klip-overlay-card.klip-has-yt {",
        "  height: auto !important;",
        "  min-width: 170px !important;",
        "  max-height: 82vh !important;",
        "  overflow: hidden !important;",
        "}",
        "#klip-overlay-card.klip-has-yt.zoom-2x {",
        "  width: min(86vw, 320px) !important;",
        "  max-width: min(88vw, 340px) !important;",
        "}",
        "#klip-overlay-card.klip-has-yt.zoom-3x {",
        "  width: min(94vw, 420px) !important;",
        "  max-width: min(94vw, 440px) !important;",
        "}",
        "#klip-video-view.klip-has-yt {",
        "  display: flex !important;",
        "  flex-direction: column !important;",
        "  height: auto !important;",
        "  min-height: 0 !important;",
        "  gap: 3px !important;",
        "}",
        "#klip-yt-stage {",
        "  position: relative;",
        "  width: 100%;",
        "  aspect-ratio: 16 / 9;",
        "  min-height: 92px;",
        "  background: #000;",
        "  border-radius: 8px;",
        "  overflow: hidden;",
        "  flex: 0 0 auto;",
        "  z-index: 2;",
        "}",
        "#klip-yt-stage.hidden {",
        "  display: none !important;",
        "}",
        "#klip-yt-iframe {",
        "  position: absolute;",
        "  inset: 0;",
        "  width: 100%;",
        "  height: 100%;",
        "  border: 0;",
        "  display: block;",
        "  background: #000;",
        "}",
        "#klip-yt-controls {",
        "  position: absolute;",
        "  top: 4px;",
        "  left: 4px;",
        "  z-index: 6;",
        "  display: flex;",
        "  align-items: center;",
        "  gap: 3px;",
        "  pointer-events: auto;",
        "}",
        ".klip-yt-mini-btn {",
        "  appearance: none;",
        "  border: 1px solid rgba(255,255,255,0.28);",
        "  background: rgba(15, 23, 42, 0.78);",
        "  color: #fff;",
        "  width: 22px;",
        "  height: 22px;",
        "  border-radius: 999px;",
        "  font-size: 11px;",
        "  line-height: 1;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  padding: 0;",
        "  cursor: pointer;",
        "  backdrop-filter: blur(4px);",
        "}",
        ".klip-yt-mini-btn:active {",
        "  transform: scale(0.92);",
        "}",
        "#klip-yt-fallback {",
        "  display: flex;",
        "  flex-direction: column;",
        "  align-items: center;",
        "  justify-content: center;",
        "  gap: 6px;",
        "  padding: 10px 8px;",
        "  border-radius: 8px;",
        "  background: rgba(15, 23, 42, 0.85);",
        "  color: #e2e8f0;",
        "  text-align: center;",
        "  font-size: 11px;",
        "}",
        "#klip-yt-fallback.hidden {",
        "  display: none !important;",
        "}",
        "#klip-yt-pick-btn {",
        "  appearance: none;",
        "  border: 1px solid rgba(244,63,94,0.6);",
        "  background: rgba(244,63,94,0.25);",
        "  color: #fff;",
        "  border-radius: 8px;",
        "  padding: 4px 10px;",
        "  font-size: 10.5px;",
        "  font-weight: 700;",
        "  cursor: pointer;",
        "}",
        "#klip-yt-now-title {",
        "  font-size: 10px;",
        "  line-height: 1.2;",
        "  color: #f8fafc;",
        "  font-weight: 700;",
        "  white-space: nowrap;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  padding: 1px 4px 0;",
        "  opacity: 0.92;",
        "}",
        "#klip-yt-now-title.hidden {",
        "  display: none !important;",
        "}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(style);
}

function _buildYtEmbedUrl(videoId, startSec) {
    const params = [
        "autoplay=1",
        "playsinline=1",
        "rel=0",
        "modestbranding=1",
        "enablejsapi=1",
        "controls=1",
        "fs=1"
    ];
    const start = Math.max(0, Math.floor(Number(startSec) || 0));
    if (start > 2 && start < 7200) params.push("start=" + start);
    try {
        if (window.location && /^https?:\/\//i.test(window.location.origin)) {
            params.push("origin=" + encodeURIComponent(window.location.origin));
        }
    } catch (_) {}
    if (_klipMuted) params.push("mute=1");
    return "https://www.youtube.com/embed/" + encodeURIComponent(videoId) + "?" + params.join("&");
}

function _ensureKlipStageDom() {
    _ensureKlipStyles();
    const videoView = document.getElementById("klip-video-view");
    if (!videoView) return null;

    let stage = document.getElementById("klip-yt-stage");
    if (!stage) {
        stage = document.createElement("div");
        stage.id = "klip-yt-stage";
        stage.className = "hidden";

        const controls = document.createElement("div");
        controls.id = "klip-yt-controls";
        controls.innerHTML = [
            '<button type="button" id="klip-yt-mute-btn" class="klip-yt-mini-btn" title="Ovoz" aria-label="Ovoz">🔊</button>',
            '<button type="button" id="klip-yt-ext-btn" class="klip-yt-mini-btn" title="YouTube\'da ochish" aria-label="YouTube\'da ochish">↗</button>',
            '<button type="button" id="klip-yt-stop-btn" class="klip-yt-mini-btn" title="To\'xtatish" aria-label="To\'xtatish">✕</button>'
        ].join("");
        stage.appendChild(controls);

        const firstChild = videoView.firstElementChild;
        if (firstChild && firstChild.nextSibling) {
            videoView.insertBefore(stage, firstChild.nextSibling);
        } else {
            videoView.appendChild(stage);
        }

        document.getElementById("klip-yt-mute-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleKlipMute();
        });
        document.getElementById("klip-yt-ext-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            openCurrentKlipOnYouTube();
        });
        document.getElementById("klip-yt-stop-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            stopKlipVideo();
        });
    }

    let nowTitle = document.getElementById("klip-yt-now-title");
    if (!nowTitle) {
        nowTitle = document.createElement("div");
        nowTitle.id = "klip-yt-now-title";
        nowTitle.className = "hidden";
        stage.insertAdjacentElement("afterend", nowTitle);
    }

    let fallback = document.getElementById("klip-yt-fallback");
    if (!fallback) {
        fallback = document.createElement("div");
        fallback.id = "klip-yt-fallback";
        fallback.className = "hidden";
        fallback.innerHTML = '<div>🎬 Video klip tanlanmagan</div><button type="button" id="klip-yt-pick-btn">YouTube klip tanlash</button>';
        stage.insertAdjacentElement("afterend", fallback);
        document.getElementById("klip-yt-pick-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof openYtMusicModal === "function") openYtMusicModal("popular");
        });
    }

    return { stage, fallback, nowTitle };
}

function _postYtCommand(funcName) {
    const iframe = document.getElementById("klip-yt-iframe");
    if (!iframe || !iframe.contentWindow) return;
    try {
        iframe.contentWindow.postMessage(
            JSON.stringify({ event: "command", func: funcName, args: [] }),
            "https://www.youtube.com"
        );
    } catch (_) {}
}

function _mountOrUpdateYtIframe(videoId, shouldPlay, startSec) {
    const dom = _ensureKlipStageDom();
    if (!dom) return;
    const { stage, fallback, nowTitle } = dom;
    const st = _klipState();

    if (!KLIP_YT_ID_RE.test(videoId)) {
        const old = document.getElementById("klip-yt-iframe");
        if (old) {
            try { old.src = "about:blank"; } catch (_) {}
            old.remove();
        }
        _klipLoadedVideoId = "";
        stage.classList.add("hidden");
        if (nowTitle) nowTitle.classList.add("hidden");
        if (fallback) fallback.classList.remove("hidden");
        return;
    }

    if (fallback) fallback.classList.add("hidden");
    stage.classList.remove("hidden");
    if (nowTitle) {
        nowTitle.textContent = st.activeMusicTrack || "YouTube klip";
        nowTitle.classList.remove("hidden");
    }

    let iframe = document.getElementById("klip-yt-iframe");
    if (!iframe || _klipLoadedVideoId !== videoId) {
        if (iframe) iframe.remove();
        iframe = document.createElement("iframe");
        iframe.id = "klip-yt-iframe";
        iframe.title = String(st.activeMusicTrack || "YouTube klip");
        iframe.setAttribute("frameborder", "0");
        iframe.setAttribute("allowfullscreen", "");
        iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen; accelerometer; gyroscope");
        iframe.src = _buildYtEmbedUrl(videoId, startSec);
        stage.insertBefore(iframe, stage.firstChild);
        _klipLoadedVideoId = videoId;
        if (!shouldPlay) {
            setTimeout(() => _postYtCommand("pauseVideo"), 800);
        }
    } else {
        _postYtCommand(shouldPlay ? "playVideo" : "pauseVideo");
    }

    const muteBtn = document.getElementById("klip-yt-mute-btn");
    if (muteBtn) muteBtn.textContent = _klipMuted ? "🔇" : "🔊";
}

function _clearYtIframe() {
    const iframe = document.getElementById("klip-yt-iframe");
    if (iframe) {
        try { iframe.src = "about:blank"; } catch (_) {}
        iframe.remove();
    }
    _klipLoadedVideoId = "";
    const stage = document.getElementById("klip-yt-stage");
    const fallback = document.getElementById("klip-yt-fallback");
    const nowTitle = document.getElementById("klip-yt-now-title");
    if (stage) stage.classList.add("hidden");
    if (fallback) fallback.classList.add("hidden");
    if (nowTitle) nowTitle.classList.add("hidden");
}

function toggleKlipMute() {
    _klipMuted = !_klipMuted;
    _postYtCommand(_klipMuted ? "mute" : "unMute");
    const muteBtn = document.getElementById("klip-yt-mute-btn");
    if (muteBtn) muteBtn.textContent = _klipMuted ? "🔇" : "🔊";
    _klipToast(_klipMuted ? "🔇 Klip ovozi o'chirildi" : "🔊 Klip ovozi yoqildi");
}

function openCurrentKlipOnYouTube() {
    const id = extractYtVideoId(_klipVideoId || _klipState().activeMusicVideoId || "");
    if (!id) {
        if (typeof openYtMusicModal === "function") openYtMusicModal("popular");
        return;
    }
    _klipOpenExternal("https://www.youtube.com/watch?v=" + encodeURIComponent(id));
}

function stopKlipVideo(opts) {
    const st = _klipState();
    const curTable = Number(st.activeTable) || 1;
    const hadVideo = Boolean(_klipVideoId || st.activeMusicVideoId);
    const skipBc = Boolean(opts && opts.skipBroadcast);
    _postYtCommand("stopVideo");
    _clearYtIframe();
    _klipVideoId = "";
    _klipStartedAt = 0;
    _klipElapsedBeforePause = 0;
    st.activeMusicVideoId = "";
    st.isPlayingKlip = false;
    st.klipActive = false;
    st.klipMode = "dock";
    st.klipZoom = 1;
    syncKlipVisibilityUI();
    if (!skipBc && hadVideo) {
        _broadcastKlipEvent({
            tableId: curTable,
            action: "stop"
        });
    }
}

function syncKlipVisibilityUI(startSecOpt) {
    _ensureKlipStyles();
    const st = _klipState();
    const cfg = _klipConfig();

    const curTable = Number(st.activeTable) || 1;
    if (_klipActiveTableSeen && _klipActiveTableSeen !== curTable) {
        // Stol o'zgarsa eski stol klipini to'xtatib, yangi stoldan so'raymiz
        _klipActiveTableSeen = curTable;
        _clearYtIframe();
        _klipVideoId = "";
        _klipStartedAt = 0;
        _klipElapsedBeforePause = 0;
        st.activeMusicVideoId = "";
        st.isPlayingKlip = false;
        st.klipActive = false;
        st.klipMode = "dock";
        _requestTableKlipSync();
    } else if (!_klipActiveTableSeen) {
        _klipActiveTableSeen = curTable;
    }

    const card = document.getElementById("klip-overlay-card");
    const dock = document.getElementById("klip-corner-dock");
    const videoView = document.getElementById("klip-video-view");
    const cassetteView = document.getElementById("klip-cassette-view");
    const senderAvatar = document.getElementById("klip-sender-avatar");
    const senderName = document.getElementById("klip-sender-name");
    const zoomBtn = document.getElementById("klip-zoom-btn");
    const eq = document.getElementById("equalizer");
    const videoIcon = document.getElementById("klip-icon");
    const cassSender = document.getElementById("klip-cassette-sender");
    const cassTrack = document.getElementById("klip-cassette-track");
    const cassIcon = document.getElementById("klip-cassette-icon");

    const active = Boolean(st.klipActive);
    const mode = st.klipMode || "video";
    const zoom = Number(st.klipZoom) || 1;
    const playing = Boolean(st.isPlayingKlip);
    const txt = st.activeMusicTrack || cfg.defaultMixTrack || "Musiqa";
    const who = st.activeMusicOwner || (st.currentUser && st.currentUser.name) || "Stol";
    const senderObj = _klipFindPlayer(who);
    const currentVideoId = extractYtVideoId(_klipVideoId || st.activeMusicVideoId || "");

    if (currentVideoId) _klipVideoId = currentVideoId;

    if (senderAvatar) senderAvatar.textContent = senderObj ? (senderObj.emoji || "🎵") : "🎵";
    if (senderName) senderName.textContent = who;
    if (cassSender) cassSender.textContent = who;
    if (cassTrack) cassTrack.textContent = txt;
    if (zoomBtn) zoomBtn.textContent = zoom === 1 ? "X2" : (zoom === 2 ? "X3" : "X1");
    if (eq) eq.classList.toggle("playing", active && playing);
    if (cassetteView) cassetteView.classList.toggle("playing", active && playing);
    if (videoIcon) videoIcon.textContent = playing ? "⏸" : "▶";
    if (cassIcon) cassIcon.textContent = playing ? "⏸" : "▶";

    if (!active || mode === "dock") {
        if (dock) dock.classList.remove("hidden");
        if (card) {
            card.classList.remove("zoom-2x", "zoom-3x");
            if (active && playing && currentVideoId) {
                card.classList.remove("hidden");
                card.classList.add("klip-audio-alive");
                if (videoView) videoView.classList.remove("hidden");
                if (cassetteView) cassetteView.classList.add("hidden");
                _mountOrUpdateYtIframe(currentVideoId, true, startSecOpt);
            } else {
                card.classList.remove("klip-audio-alive", "klip-has-yt");
                card.classList.add("hidden");
                if (currentVideoId && _klipLoadedVideoId === currentVideoId) {
                    _postYtCommand("pauseVideo");
                }
            }
        }
        return;
    }

    if (dock) dock.classList.add("hidden");
    const isCassette = mode === "cassette";
    if (card) {
        card.classList.remove("hidden", "klip-audio-alive");
        card.classList.toggle("zoom-2x", zoom === 2);
        card.classList.toggle("zoom-3x", zoom === 3);
        card.classList.toggle("klip-has-yt", !isCassette && Boolean(currentVideoId));
    }
    if (videoView) {
        videoView.classList.toggle("hidden", isCassette);
        videoView.classList.toggle("klip-has-yt", !isCassette && Boolean(currentVideoId));
    }
    if (cassetteView) cassetteView.classList.toggle("hidden", !isCassette);

    if (isCassette) {
        if (!currentVideoId && _klipLoadedVideoId) _clearYtIframe();
        else if (currentVideoId) _mountOrUpdateYtIframe(currentVideoId, playing, startSecOpt);
    } else {
        _mountOrUpdateYtIframe(currentVideoId, playing, startSecOpt);
    }
}

function cycleKlipZoom() {
    const st = _klipState();
    if (!st.klipActive || st.klipMode === "dock") {
        st.klipActive = true;
        st.klipMode = "video";
        st.klipZoom = 1;
    } else {
        st.klipZoom = st.klipZoom === 1 ? 2 : (st.klipZoom === 2 ? 3 : 1);
    }
    syncKlipVisibilityUI();
}

function minimizeKlipToDock() {
    const st = _klipState();
    st.klipActive = true;
    st.klipMode = "dock";
    st.klipZoom = 1;
    syncKlipVisibilityUI();
}

function _recordKlipMsgId(id) {
    if (!id) return true;
    if (_klipSeenMsgs.has(id)) return false;
    _klipSeenMsgs.add(id);
    if (_klipSeenMsgs.size > 150) {
        const first = _klipSeenMsgs.values().next().value;
        _klipSeenMsgs.delete(first);
    }
    return true;
}

function _detectKlipSupabase() {
    try {
        if (window.ShishaOnline && typeof window.ShishaOnline.getClient === "function") {
            const c = window.ShishaOnline.getClient();
            if (c && typeof c.channel === "function") return c;
        }
    } catch (_) {}
    const cands = [window.sb, window.supabaseClient, window.supabaseDb, window.dbClient, window.supabase];
    for (let i = 0; i < cands.length; i++) {
        if (cands[i] && typeof cands[i].channel === "function") return cands[i];
    }
    return null;
}

function _sendKlipPacket(eventName, payload) {
    const msg = Object.assign({
        msgId: "klip_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
        fromTabId: KLIP_TAB_ID,
        ts: Date.now()
    }, payload);
    _recordKlipMsgId(msg.msgId);

    try {
        if (_klipBc) _klipBc.postMessage({ event: eventName, payload: msg });
    } catch (_) {}

    if (_klipSbChannel && _klipSbSubscribed) {
        try {
            const p = _klipSbChannel.send({ type: "broadcast", event: eventName, payload: msg });
            if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
    } else if (eventName === "yt_clip") {
        _klipPendingBroadcasts.push({ event: eventName, payload: msg });
        if (_klipPendingBroadcasts.length > 5) _klipPendingBroadcasts.shift();
        _initKlipRealtimeSync();
    }
}

function _flushKlipPending() {
    if (!_klipSbChannel || !_klipSbSubscribed || !_klipPendingBroadcasts.length) return;
    const items = _klipPendingBroadcasts.splice(0, _klipPendingBroadcasts.length);
    items.forEach(item => {
        try {
            const p = _klipSbChannel.send({ type: "broadcast", event: item.event, payload: item.payload });
            if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
    });
}

function _broadcastKlipEvent(payload) {
    _sendKlipPacket("yt_clip", payload);
}

function _requestTableKlipSync() {
    const st = _klipState();
    _sendKlipPacket("yt_clip_req", { tableId: Number(st.activeTable) || 1 });
}

function _handleIncomingKlipEvent(payload) {
    if (!payload || typeof payload !== "object") return;
    if (payload.fromTabId && payload.fromTabId === KLIP_TAB_ID) return;
    if (payload.msgId && !_recordKlipMsgId(payload.msgId)) return;

    const st = _klipState();
    const myTable = Number(st.activeTable) || 1;
    if (payload.tableId !== undefined && Number(payload.tableId) !== myTable) return;

    const action = String(payload.action || "start").toLowerCase();
    if (action === "stop") {
        stopKlipVideo({ skipBroadcast: true });
        return;
    }

    if (action === "pause") {
        const pVid = extractYtVideoId(payload.videoId || "");
        if (pVid && _klipVideoId && pVid !== _klipVideoId) return;
        if (st.klipActive && st.isPlayingKlip) {
            if (Number.isFinite(Number(payload.startSec))) {
                _klipElapsedBeforePause = Math.max(0, Math.floor(Number(payload.startSec)));
            } else if (_klipStartedAt) {
                _klipElapsedBeforePause = Math.max(0, Math.floor((Date.now() - _klipStartedAt) / 1000));
            }
            st.isPlayingKlip = false;
            syncKlipVisibilityUI();
        }
        return;
    }

    const vid = extractYtVideoId(payload.videoId || "");
    if (!vid) return;

    const title = String(payload.title || st.activeMusicTrack || "YouTube klip").slice(0, 140);
    const sender = String(payload.sender || st.activeMusicOwner || "O'yinchi").slice(0, 60);
    const startSec = Math.max(0, Math.floor(Number(payload.startSec) || 0));

    if (action === "play" && _klipVideoId === vid && st.klipActive) {
        _klipElapsedBeforePause = startSec;
        _klipStartedAt = Date.now() - startSec * 1000;
        st.isPlayingKlip = true;
        syncKlipVisibilityUI(startSec);
        return;
    }

    // Agar bu kech qo'shilgan o'yinchi uchun javob bo'lsa va bizda shu klip allaqachon o'ynayotgan bo'lsa qayta boshlamaymiz
    if (payload.isSyncReply && _klipVideoId === vid && st.isPlayingKlip) return;

    triggerKlipBroadcast(title, sender, payload.mode === "cassette" ? "cassette" : "video", vid, {
        skipBroadcast: true,
        startSec: startSec
    });
    if (!payload.isSyncReply) {
        _klipSafeAddChat(`▶ ${sender} YouTube klip qo'ydi: "${title}"`);
    }
}

function _handleIncomingKlipSyncReq(payload) {
    if (!payload || typeof payload !== "object") return;
    if (payload.fromTabId && payload.fromTabId === KLIP_TAB_ID) return;
    if (payload.msgId && !_recordKlipMsgId(payload.msgId)) return;

    const st = _klipState();
    const myTable = Number(st.activeTable) || 1;
    if (Number(payload.tableId) !== myTable) return;

    const curVid = extractYtVideoId(_klipVideoId || st.activeMusicVideoId || "");
    if (!curVid || !st.isPlayingKlip || !_klipStartedAt) return;
    const elapsedSec = Math.floor((Date.now() - _klipStartedAt) / 1000);
    if (elapsedSec < 0 || elapsedSec > 600) return;

    _sendKlipPacket("yt_clip", {
        tableId: myTable,
        action: "start",
        videoId: curVid,
        title: String(st.activeMusicTrack || "YouTube klip").slice(0, 140),
        sender: String(st.activeMusicOwner || "Stol").slice(0, 60),
        mode: st.klipMode === "cassette" ? "cassette" : "video",
        startSec: elapsedSec,
        isSyncReply: true
    });
}

function _initKlipRealtimeSync() {
    if (!_klipBc && typeof BroadcastChannel !== "undefined") {
        try {
            _klipBc = new BroadcastChannel(KLIP_SYNC_CHANNEL_NAME);
            _klipBc.onmessage = (ev) => {
                if (!ev || !ev.data) return;
                if (ev.data.event === "yt_clip_req") _handleIncomingKlipSyncReq(ev.data.payload);
                else if (ev.data.event === "yt_clip") _handleIncomingKlipEvent(ev.data.payload);
                else _handleIncomingKlipEvent(ev.data);
            };
        } catch (_) {}
    }

    const sb = _detectKlipSupabase();
    if (!sb) {
        if (_klipSyncRetries < 30 && !_klipSyncTimer) {
            _klipSyncRetries++;
            _klipSyncTimer = setTimeout(() => { _klipSyncTimer = null; _initKlipRealtimeSync(); }, 2000);
        }
        return;
    }

    if (_klipSb === sb && _klipSbChannel && _klipSbSubscribed) return;
    if (_klipSbChannel && _klipSb && typeof _klipSb.removeChannel === "function") {
        try { _klipSb.removeChannel(_klipSbChannel); } catch (_) {}
    }
    _klipSb = sb;
    _klipSbSubscribed = false;

    try {
        _klipSbChannel = _klipSb.channel(KLIP_SYNC_CHANNEL_NAME, {
            config: { broadcast: { self: false } }
        });
        _klipSbChannel
            .on("broadcast", { event: "yt_clip" }, (ev) => {
                if (ev && ev.payload) _handleIncomingKlipEvent(ev.payload);
            })
            .on("broadcast", { event: "yt_clip_req" }, (ev) => {
                if (ev && ev.payload) _handleIncomingKlipSyncReq(ev.payload);
            })
            .subscribe((status) => {
                _klipSbSubscribed = (status === "SUBSCRIBED");
                if (_klipSbSubscribed) {
                    _flushKlipPending();
                    if (!_klipVideoId) _requestTableKlipSync();
                } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
                    if (!_klipSyncTimer) {
                        _klipSyncTimer = setTimeout(() => { _klipSyncTimer = null; _initKlipRealtimeSync(); }, 4000);
                    }
                }
            });
    } catch (_) {
        _klipSbChannel = null;
    }
}

function setKlipSupabaseClient(client) {
    if (client && typeof client.channel === "function") {
        _klipSb = null;
        _klipSbSubscribed = false;
        window.sb = window.sb || client;
        _initKlipRealtimeSync();
    }
}

function triggerKlipBroadcast(trackName, senderName, mode = "video", videoId = "", opts = null) {
    const st = _klipState();
    const cfg = _klipConfig();
    const cleanTrack = String(trackName || "").trim() || cfg.defaultMixTrack || "Musiqa";
    const cleanSender = String(senderName || "").trim() || (st.currentUser && st.currentUser.name) || "Stol";

    let resolvedId = extractYtVideoId(videoId);
    if (!resolvedId) resolvedId = extractYtVideoId(cleanTrack);
    if (!resolvedId && mode === "video") resolvedId = _klipLookupIdByTitle(cleanTrack);

    const safeMode = mode === "cassette" ? (resolvedId ? "video" : "cassette") : "video";
    const startSec = (opts && Number(opts.startSec) > 0) ? Math.floor(Number(opts.startSec)) : 0;

    st.activeMusicTrack = cleanTrack;
    st.activeMusicOwner = cleanSender;
    st.isPlayingKlip = true;
    st.klipActive = true;
    st.klipMode = safeMode;
    st.klipZoom = 1;
    _klipActiveTableSeen = Number(st.activeTable) || 1;

    if (resolvedId) {
        _klipVideoId = resolvedId;
        _klipElapsedBeforePause = startSec;
        _klipStartedAt = Date.now() - startSec * 1000;
        st.activeMusicVideoId = resolvedId;
    } else if (safeMode === "cassette") {
        _clearYtIframe();
        _klipVideoId = "";
        _klipStartedAt = 0;
        _klipElapsedBeforePause = 0;
        st.activeMusicVideoId = "";
    }

    syncKlipVisibilityUI(startSec);

    const skipBc = Boolean(opts && opts.skipBroadcast);
    if (!skipBc && resolvedId) {
        _broadcastKlipEvent({
            tableId: _klipActiveTableSeen,
            action: "start",
            videoId: resolvedId,
            title: cleanTrack.slice(0, 140),
            sender: cleanSender.slice(0, 60),
            mode: safeMode,
            startSec: startSec
        });
    }
}

function toggleKlip() {
    const st = _klipState();
    const cfg = _klipConfig();
    const existingVid = extractYtVideoId(_klipVideoId || st.activeMusicVideoId || "");

    if (!st.klipActive) {
        if (existingVid) {
            triggerKlipBroadcast(st.activeMusicTrack || "YouTube klip", st.activeMusicOwner || (st.currentUser && st.currentUser.name) || "Stol", "video", existingVid, { skipBroadcast: true });
        } else {
            triggerKlipBroadcast(cfg.defaultMixTrack || "Musiqa", cfg.defaultMixSender || "Stol", "cassette");
        }
        return;
    }
    if (st.klipMode === "dock") {
        st.klipMode = existingVid ? "video" : (st.activeMusicTrack && st.activeMusicTrack !== cfg.defaultMixTrack ? "video" : "cassette");
        st.isPlayingKlip = true;
        syncKlipVisibilityUI();
        return;
    }
    st.isPlayingKlip = !st.isPlayingKlip;
    if (existingVid) {
        if (!st.isPlayingKlip) {
            _klipElapsedBeforePause = _klipStartedAt ? Math.max(0, Math.floor((Date.now() - _klipStartedAt) / 1000)) : _klipElapsedBeforePause;
            syncKlipVisibilityUI();
            _broadcastKlipEvent({
                tableId: Number(st.activeTable) || 1,
                action: "pause",
                videoId: existingVid,
                startSec: _klipElapsedBeforePause
            });
        } else {
            _klipStartedAt = Date.now() - _klipElapsedBeforePause * 1000;
            syncKlipVisibilityUI(_klipElapsedBeforePause);
            _broadcastKlipEvent({
                tableId: Number(st.activeTable) || 1,
                action: "play",
                videoId: existingVid,
                title: String(st.activeMusicTrack || "YouTube klip").slice(0, 140),
                sender: String(st.activeMusicOwner || "Stol").slice(0, 60),
                startSec: _klipElapsedBeforePause
            });
        }
        return;
    }
    syncKlipVisibilityUI();
}

// Global eksport
window.extractYtVideoId = extractYtVideoId;
window.syncKlipVisibilityUI = syncKlipVisibilityUI;
window.cycleKlipZoom = cycleKlipZoom;
window.minimizeKlipToDock = minimizeKlipToDock;
window.triggerKlipBroadcast = triggerKlipBroadcast;
window.toggleKlip = toggleKlip;
window.toggleKlipMute = toggleKlipMute;
window.stopKlipVideo = stopKlipVideo;
window.openCurrentKlipOnYouTube = openCurrentKlipOnYouTube;
window.setKlipSupabaseClient = setKlipSupabaseClient;
window.requestCurrentTableKlip = _requestTableKlipSync;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _initKlipRealtimeSync);
} else {
    _initKlipRealtimeSync();
}

;/* ===== js/03-stol/presence.js ===== */
"use strict";
// === Onlayn presence kuzatuvi (js/03-stol/presence.js) ===
// Haqiqiy onlayn holat js/18-onlayn/onlayn-ulanish.js (Supabase Presence) orqali ishlaydi.

const _SAFE_PRESENCE_KEY = (typeof PRESENCE_STORAGE_KEY !== "undefined" && PRESENCE_STORAGE_KEY)
    ? PRESENCE_STORAGE_KEY
    : "shisha_presence_store_v1";

function getPresenceStore() {
    try { return JSON.parse(localStorage.getItem(_SAFE_PRESENCE_KEY) || "{}"); } catch (_) { return {}; }
}

function savePresenceStore(store) {
    try { localStorage.setItem(_SAFE_PRESENCE_KEY, JSON.stringify(store)); } catch (_) {}
}

function markPlayerActive(nameOrId) {
    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.heartbeat();
        return;
    }
    if (!nameOrId) return;
    const store = getPresenceStore();
    store[String(nameOrId)] = { lastSeen: Date.now(), pendingExitAt: null };
    savePresenceStore(store);
}

function handleExplicitExit(nameOrId) {
    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.leave();
        return;
    }
    if (!nameOrId) return;
    const store = getPresenceStore();
    if (!store[String(nameOrId)]) store[String(nameOrId)] = {};
    store[String(nameOrId)].pendingExitAt = Date.now();
    store[String(nameOrId)].lastSeen = Date.now();
    savePresenceStore(store);
}

function checkExpiredPresence() {
    if (document.hidden) return;
    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
        // Agar so'nggi 5 soniyada yangilangan bo'lsa ortiqcha so'rov yubormaymiz
        const lastAt = typeof window.ShishaOnline.getLastRefreshAt === "function"
            ? Number(window.ShishaOnline.getLastRefreshAt()) || 0
            : 0;
        if (Date.now() - lastAt < 5000) return;
        const activeT = (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.activeTable)
            || (window.GAME_STATE && window.GAME_STATE.activeTable)
            || 1;
        window.ShishaOnline.refreshTablePlayers(activeT);
        window.ShishaOnline.refreshAllOnline();
    }
}

// Soxta statistika oshiruvchi taymer o'chirildi (faqat real o'yin harakatlari yoziladi!)
let _autoStatsTimer = null;
function restartAutoStatsTimer() {
    if (_autoStatsTimer) { clearInterval(_autoStatsTimer); _autoStatsTimer = null; }
}

;/* ===== js/13-muzika-yt/yt-modal.js ===== */
"use strict";
// === YouTube musiqa modali: qidiruv, istalgan YouTube link/ID, sevimlilar, tarix, lock taymer ===
// === YOUTUBE MUSIC MODAL (HTML/CSS bilan 100% mos, 0 narx/cooldown bugi tuzatilgan) ===

const YT_RECENT_KEY = "shisha_v18_yt_recent";
const YT_POPULAR_KEY = "shisha_v18_yt_popular";
const YT_FAVS_KEY = "shisha_v18_yt_favorites";

let _ytTab = "popular";
let _ytItems = [];
let _ytNextToken = "";
let _ytLoading = false;
let _ytReqSeq = 0;
let _ytSearchTimer = null;
let _ytSelectedItem = null;
let _ytLockUntilCache = 0;
let _ytLockTimer = null;
let _ytLastProxyError = "";

function _ytState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    if (!window.GAME_STATE) window.GAME_STATE = { activeTable: 1, isAdmin: false, currentUser: { name: "O'yinchi", hearts: 0 } };
    return window.GAME_STATE;
}

function _ytConfig() {
    if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) return GAME_CONFIG;
    return window.GAME_CONFIG || {};
}

function _ytEsc(str) {
    if (typeof escapeHtml === "function") return escapeHtml(String(str == null ? "" : str));
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _ytSafeHttp(u) {
    if (typeof isSafeHttpUrl === "function") {
        try { return Boolean(isSafeHttpUrl(u)); } catch (_) {}
    }
    return /^https?:\/\/[^\s<>"']+$/i.test(String(u || "").trim());
}

function _ytSafeProxyUrl(u) {
    const s = String(u || "").trim();
    if (!s) return "";
    if (/^\/api\/[A-Za-z0-9_./-]*$/.test(s) && !s.includes("..")) return s;
    return _ytSafeHttp(s) ? s : "";
}

function _decodeYtText(s) {
    return String(s == null ? "" : s)
        .replace(/&#(\d+);/g, (_, n) => {
            const code = Number(n);
            return Number.isFinite(code) ? String.fromCodePoint(code) : "";
        })
        .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
            const code = parseInt(h, 16);
            return Number.isFinite(code) ? String.fromCodePoint(code) : "";
        })
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
}

function _ytToast(msg) {
    try {
        if (typeof showToast === "function") showToast(msg);
    } catch (_) {}
}

function _ytOpenExternal(url) {
    const clean = String(url || "").trim();
    if (!/^https:\/\/[^\s<>"']+$/i.test(clean)) return;
    try {
        if (window.Telegram && window.Telegram.WebApp && typeof window.Telegram.WebApp.openLink === "function") {
            window.Telegram.WebApp.openLink(clean);
            return;
        }
    } catch (_) {}
    try {
        window.open(clean, "_blank", "noopener,noreferrer");
    } catch (_) {}
}

function _ytExtractId(raw) {
    if (typeof extractYtVideoId === "function") {
        try {
            const id = extractYtVideoId(raw);
            if (id) return id;
        } catch (_) {}
    }
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|music\.youtube\.com\/watch\?(?:[^#\s]*&)?v=)([A-Za-z0-9_-]{11})(?=[&#?/\s]|$)/i);
    if (m && m[1]) return m[1];
    return "";
}

function _ytIsUrlLike(raw) {
    return /https?:\/\/|youtu\.be|youtube\.com/i.test(String(raw || ""));
}

function _ytNormalizeItem(it) {
    if (!it || typeof it !== "object") return null;
    // Turli API formatlarini (o'zimizniki, YouTube Data API v3, Piped, Invidious) qo'llab-quvvatlash
    let rawId = it.id;
    if (rawId && typeof rawId === "object") rawId = rawId.videoId || "";
    if (!rawId && it.videoId) rawId = it.videoId;
    if (!rawId && it.url) rawId = it.url;
    const id = _ytExtractId(rawId);
    if (!id) return null;

    const rawTitle = _decodeYtText(it.title || (it.snippet && it.snippet.title) || `YouTube video (${id})`).trim();
    const author = _decodeYtText(it.author || it.uploaderName || (it.snippet && it.snippet.channelTitle) || "").trim();
    let dur = "";
    if (typeof it.duration === "string" && it.duration.trim()) {
        dur = it.duration.trim();
    } else if (typeof it.duration === "number" && it.duration > 0) {
        dur = _ytFormatSec(it.duration);
    } else if (typeof it.lengthSeconds === "number" && it.lengthSeconds > 0) {
        dur = _ytFormatSec(it.lengthSeconds);
    } else {
        dur = "YT";
    }
    return {
        id,
        title: rawTitle || `YouTube video (${id})`,
        author,
        duration: dur
    };
}

function _ytFormatSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

function getYtCost() {
    const raw = _ytConfig().ytCostHearts;
    if (raw === undefined || raw === null || raw === "") return 9;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 9;
}

function getYtCooldownSec() {
    const raw = _ytConfig().ytCooldownSec;
    if (raw === undefined || raw === null || raw === "") return 60;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 60;
}

function _ytBasePopularTracks() {
    if (typeof YT_POPULAR_TRACKS !== "undefined" && Array.isArray(YT_POPULAR_TRACKS)) {
        return YT_POPULAR_TRACKS;
    }
    if (Array.isArray(window.YT_POPULAR_TRACKS)) return window.YT_POPULAR_TRACKS;
    return [];
}

function _ytMergeUnique(lists) {
    const merged = [];
    const seen = new Set();
    lists.forEach(arr => {
        if (!Array.isArray(arr)) return;
        arr.forEach(raw => {
            const it = _ytNormalizeItem(raw);
            if (it && !seen.has(it.id)) {
                seen.add(it.id);
                merged.push(it);
            }
        });
    });
    return merged;
}

function getYtLockKey() {
    return `shisha_v18_table_${_ytState().activeTable || 1}_yt_lock`;
}

function refreshYtLockCache() {
    try {
        _ytLockUntilCache = Number(localStorage.getItem(getYtLockKey()) || 0) || 0;
    } catch (_) {
        _ytLockUntilCache = 0;
    }
}

function getYtRemainingMs() {
    return Math.max(0, _ytLockUntilCache - Date.now());
}

function stopYtLockTimer() {
    if (_ytLockTimer) {
        clearInterval(_ytLockTimer);
        _ytLockTimer = null;
    }
}

function startYtLockTimerIfNeeded() {
    stopYtLockTimer();
    const bd = document.getElementById("smBackdrop");
    const cb = document.getElementById("smCBackdrop");
    const isOpen = (bd && bd.classList.contains("open")) || (cb && cb.classList.contains("open"));
    if (!isOpen) return;
    syncYtLockUI();
    if (getYtRemainingMs() > 0) {
        _ytLockTimer = setInterval(() => {
            syncYtLockUI();
            if (getYtRemainingMs() <= 0) stopYtLockTimer();
        }, 1000);
    }
}

function syncYtLockUI() {
    const remMs = getYtRemainingMs();
    const sec = Math.ceil(remMs / 1000);
    const badge = document.getElementById("smLockBadge");
    const putBtn = document.getElementById("smPut");
    const cost = getYtCost();
    const isAdm = Boolean(_ytState().isAdmin);

    if (remMs > 0) {
        if (badge) { badge.classList.add("on"); badge.textContent = `⏳ ${sec}s`; }
        if (putBtn) { putBtn.disabled = true; putBtn.textContent = `${sec} s kuting`; }
    } else {
        if (badge) badge.classList.remove("on");
        if (putBtn) {
            putBtn.disabled = false;
            putBtn.textContent = (isAdm || cost === 0) ? "Qo'yish" : `Qo'yish (${cost} ♥️)`;
        }
    }
}

function ytReadArr(key) {
    try {
        const v = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(v) ? v : [];
    } catch (_) {
        return [];
    }
}

function ytWriteArr(key, val) {
    try {
        localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
}

function ytIsFavorite(id) {
    const clean = _ytExtractId(id);
    if (!clean) return false;
    return ytReadArr(YT_FAVS_KEY).some(x => x && _ytExtractId(x.id) === clean);
}

function toggleYtFavorite(id) {
    const cleanId = _ytExtractId(id);
    if (!cleanId) return;
    const pool = _ytMergeUnique([
        _ytItems,
        _ytBasePopularTracks(),
        ytReadArr(YT_POPULAR_KEY),
        ytReadArr(YT_RECENT_KEY),
        ytReadArr(YT_FAVS_KEY)
    ]);
    const item = pool.find(x => x && x.id === cleanId);
    if (!item) return;

    let favs = _ytMergeUnique([ytReadArr(YT_FAVS_KEY)]);
    const exists = favs.some(x => x && x.id === cleanId);
    if (exists) {
        favs = favs.filter(x => x && x.id !== cleanId);
        _ytToast("Sevimlilardan olib tashlandi");
    } else {
        favs.unshift(item);
        _ytToast("★ Sevimlilarga qo'shildi");
    }
    ytWriteArr(YT_FAVS_KEY, favs.slice(0, 50));

    if (_ytTab === "favorites") {
        _ytItems = favs;
        const emptyEl = document.getElementById("smEmpty");
        if (emptyEl) {
            emptyEl.style.display = _ytItems.length ? "none" : "block";
            emptyEl.textContent = "Sevimlilar ro'yxati bo'sh.";
        }
    }
    renderYtGrid();
}

function ytThumb(id) {
    const clean = _ytExtractId(id);
    return clean ? `https://i.ytimg.com/vi/${clean}/mqdefault.jpg` : "";
}

async function _ytFetchOEmbed(videoId) {
    const clean = _ytExtractId(videoId);
    if (!clean) return null;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
    try {
        const url = `https://www.youtube.com/oembed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + clean)}&format=json`;
        const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
        if (!res.ok) return null;
        const data = await res.json();
        if (!data || !data.title) return null;
        return {
            id: clean,
            title: _decodeYtText(data.title).trim(),
            author: _decodeYtText(data.author_name || "").trim(),
            duration: "YT"
        };
    } catch (_) {
        return null;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

async function _ytProxyFetch(proxyUrl, query, token) {
    const sep = proxyUrl.includes("?") ? "&" : "?";
    const url = `${proxyUrl}${sep}q=${encodeURIComponent(query)}&limit=15${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 9000) : null;
    try {
        const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
        let data = null;
        try {
            data = await res.json();
        } catch (_) {
            data = null;
        }
        if (!res.ok) {
            const code = (data && data.code) ? String(data.code) : `HTTP_${res.status}`;
            let msg = (data && data.error) ? String(data.error) : "";
            if (code === "MISSING_KEY") {
                msg = "Vercel Environment Variables ichida YT_API_KEY sozlanmagan";
            } else if (code === "quotaExceeded") {
                msg = "YouTube API kunlik limiti tugagan";
            } else if (res.status === 404 && /^\/api\//.test(proxyUrl)) {
                msg = "Bu saytda /api/yt-search topilmadi. GitHub Pages ishlatsangiz Admin Panel -> YT Proxy URL ga https://<vercel-saytingiz>.vercel.app/api/yt-search yozing";
            } else if (!msg) {
                msg = `YouTube qidiruv server xatosi (${res.status})`;
            }
            const err = new Error(msg);
            err.code = code;
            err.status = res.status;
            throw err;
        }
        const rawList = Array.isArray(data)
            ? data
            : (data && Array.isArray(data.items) ? data.items : (data && Array.isArray(data.videos) ? data.videos : []));
        return {
            items: _ytMergeUnique([rawList]),
            nextPageToken: (data && (data.nextPageToken || data.nextpage)) ? String(data.nextPageToken || data.nextpage) : ""
        };
    } catch (err) {
        if (err && err.name === "AbortError") {
            const tErr = new Error("YouTube qidiruv serveri javob bermadi (vaqt tugadi)");
            tErr.code = "TIMEOUT";
            throw tErr;
        }
        throw err;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

function _ytLocalSearch(query) {
    const low = String(query || "").trim().toLowerCase();
    const pool = _ytMergeUnique([
        _ytBasePopularTracks(),
        ytReadArr(YT_POPULAR_KEY),
        ytReadArr(YT_FAVS_KEY),
        ytReadArr(YT_RECENT_KEY)
    ]);
    if (!low) return pool;
    return pool.filter(t => {
        const hay = `${t.title || ""} ${t.author || ""}`.toLowerCase();
        return hay.includes(low);
    });
}

async function ytGlobalSearch(query, token = "") {
    _ytLastProxyError = "";
    const q = String(query || "").trim();
    if (!q) {
        return { items: _ytLocalSearch(""), nextPageToken: "" };
    }

    // 1) Foydalanuvchi YouTube havola yoki 11-belgili ID tashlagan bo'lsa — darhol o'qiymiz!
    const extractedId = _ytExtractId(q);
    if (extractedId && (_ytIsUrlLike(q) || /^[A-Za-z0-9_-]{11}$/.test(q))) {
        const meta = await _ytFetchOEmbed(extractedId);
        const directItem = meta || {
            id: extractedId,
            title: `YouTube video (${extractedId})`,
            author: "",
            duration: "YT"
        };
        if (_ytIsUrlLike(q)) {
            return { items: [directItem], nextPageToken: "" };
        }
        const localHits = _ytLocalSearch(q);
        if (meta) {
            return { items: _ytMergeUnique([[directItem], localHits]), nextPageToken: "" };
        }
        if (localHits.length) {
            return { items: _ytMergeUnique([localHits, [directItem]]), nextPageToken: "" };
        }
        return { items: [directItem], nextPageToken: "" };
    }

    // 2) Admin Panelda YT Proxy URL sozlangan bo'lsa (nisbiy /api/yt-search ham, to'liq https://... ham ishlaydi)
    const configuredProxy = _ytSafeProxyUrl(_ytConfig().ytProxySearchUrl);
    const isVercelHost = typeof window !== "undefined" && window.location && /\.vercel\.app$/i.test(window.location.hostname || "");
    const proxyUrl = configuredProxy || (isVercelHost ? "/api/yt-search" : "");
    if (proxyUrl) {
        try {
            const proxyRes = await _ytProxyFetch(proxyUrl, q, token);
            if (proxyRes.items.length || token) return proxyRes;
        } catch (err) {
            _ytLastProxyError = (err && err.message) ? String(err.message) : "YouTube qidiruv xatosi";
            if (!configuredProxy && err && err.status === 404) {
                _ytLastProxyError = "";
            }
            try { console.warn("[YT Search]", err); } catch (_) {}
        }
    }

    // 3) Proxy bo'lmasa yoki xato bersa — lokal katalog, sevimlilar va tarixdan qidiruv
    return { items: _ytLocalSearch(q), nextPageToken: "" };
}

function _bindYtSearchExtras() {
    const qEl = document.getElementById("smQuery");
    if (!qEl) return;
    if (!qEl.placeholder || !/link|havola/i.test(qEl.placeholder)) {
        qEl.placeholder = "YouTube link (youtu.be / watch?v=) yoki nom...";
    }
    if (qEl._ytExtrasBound) return;
    qEl._ytExtrasBound = true;

    qEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            clearTimeout(_ytSearchTimer);
            loadYtItems(true);
        }
    });
    qEl.addEventListener("paste", () => {
        setTimeout(() => {
            const clr = document.getElementById("smClear");
            if (clr) clr.classList.toggle("on", Boolean(qEl.value.trim()));
            if (_ytExtractId(qEl.value)) {
                clearTimeout(_ytSearchTimer);
                loadYtItems(true);
            }
        }, 40);
    });
}

function openYtMusicModal(initialTab = "popular") {
    const bd = document.getElementById("smBackdrop");
    if (bd) bd.classList.add("open");
    _bindYtSearchExtras();
    refreshYtLockCache();
    switchYtTab(initialTab);
    startYtLockTimerIfNeeded();
}

function closeYtMusicModal() {
    window.__ytDedicateTarget = "";
    const bd = document.getElementById("smBackdrop");
    if (bd) bd.classList.remove("open");
    const cb = document.getElementById("smCBackdrop");
    if (!cb || !cb.classList.contains("open")) stopYtLockTimer();
}

function switchYtTab(tabName) {
    const safeTab = ["popular", "favorites", "history", "search"].includes(tabName) ? tabName : "popular";
    _ytTab = safeTab;
    document.querySelectorAll(".sm-tab").forEach(t => {
        t.classList.toggle("active", t.dataset.ytTab === safeTab);
    });
    const headingMap = {
        popular: "Ommabop kliplar",
        favorites: "Sevimli musiqalar",
        history: "Yaqinda qo'yilganlar",
        search: "YouTube link yoki nom qidirish"
    };
    const headEl = document.getElementById("smHeading");
    if (headEl) headEl.textContent = headingMap[safeTab] || "Musiqa";
    const searchBox = document.getElementById("smSearchBox");
    if (searchBox) searchBox.style.display = safeTab === "search" ? "flex" : "none";
    const qEl = document.getElementById("smQuery");
    if (qEl && safeTab !== "search") qEl.value = "";
    const clr = document.getElementById("smClear");
    if (clr) clr.classList.toggle("on", Boolean(qEl && qEl.value.trim()));
    _bindYtSearchExtras();
    loadYtItems(true);
    if (safeTab === "search" && qEl) setTimeout(() => { try { qEl.focus(); } catch (_) {} }, 60);
}

function _renderYtEmptyWithHelper(emptyEl, queryText) {
    if (!emptyEl) return;
    emptyEl.style.display = "block";
    if (_ytTab === "favorites") {
        emptyEl.textContent = "Sevimlilar ro'yxati bo'sh. Klip ustidagi ★ tugmasini bosing.";
        return;
    }
    if (_ytTab === "history") {
        emptyEl.textContent = "Hali qo'yilgan musiqa yo'q.";
        return;
    }
    if (_ytTab === "search" && queryText) {
        const searchUrl = "https://www.youtube.com/results?search_query=" + encodeURIComponent(queryText);
        const errHtml = _ytLastProxyError
            ? `<div style="margin-bottom:6px;padding:5px 8px;border-radius:8px;background:rgba(239,68,68,.18);border:1px solid rgba(239,68,68,.45);color:#fecaca;font-size:10.5px;">⚠️ ${_ytEsc(_ytLastProxyError)}</div>`
            : "";
        emptyEl.innerHTML = [
            '<div style="line-height:1.45;">',
            errHtml,
            'Topilmadi. Istalgan <b>YouTube linkini</b> (youtu.be/... yoki youtube.com/watch?v=...) shu qidiruvga tashlang — klip darhol ochiladi!',
            '<div style="margin-top:8px;">',
            `<button type="button" id="smOpenYtSearchBtn" style="border:1px solid rgba(244,63,94,.6);background:rgba(244,63,94,.22);color:#fff;border-radius:8px;padding:6px 12px;font-size:11.5px;font-weight:700;cursor:pointer;">YouTube'dan topish ↗</button>`,
            '</div></div>'
        ].join("");
        const btn = document.getElementById("smOpenYtSearchBtn");
        if (btn) {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                _ytOpenExternal(searchUrl);
            });
        }
        return;
    }
    emptyEl.textContent = _ytTab === "search"
        ? "Istalgan YouTube video linkini (https://youtu.be/...) yoki 11-belgili ID sini yuqoriga joylashtiring."
        : "Hozircha ommabop kliplar ro'yxati bo'sh. «Qidiruv» bo'limida YouTube link tashlab qo'yishingiz mumkin.";
}

async function loadYtItems(reset = true) {
    const reqId = ++_ytReqSeq;
    const queryEl = document.getElementById("smQuery");
    const q = (_ytTab === "search" && queryEl) ? queryEl.value.trim() : "";
    const grid = document.getElementById("smGrid");
    const emptyEl = document.getElementById("smEmpty");
    const moreBtn = document.getElementById("smMore");

    if (reset) {
        _ytItems = [];
        _ytNextToken = "";
        if (grid) grid.innerHTML = "";
    }
    _ytLoading = true;
    if (emptyEl) {
        emptyEl.style.display = "block";
        emptyEl.textContent = "Yuklanmoqda...";
    }
    if (moreBtn) moreBtn.style.display = "none";

    try {
        let nextToken = "";
        let resultItems = [];

        if (_ytTab === "search") {
            const data = await ytGlobalSearch(q, reset ? "" : _ytNextToken);
            resultItems = reset ? (data.items || []) : _ytMergeUnique([_ytItems, data.items || []]);
            nextToken = data.nextPageToken || "";
        } else if (_ytTab === "popular") {
            resultItems = _ytMergeUnique([_ytBasePopularTracks(), ytReadArr(YT_POPULAR_KEY)]);
        } else if (_ytTab === "favorites") {
            resultItems = _ytMergeUnique([ytReadArr(YT_FAVS_KEY)]);
        } else {
            resultItems = _ytMergeUnique([ytReadArr(YT_RECENT_KEY)]);
        }

        // Eski so'rov kech qaytsa yangi natijani bosib ketmasin
        if (reqId !== _ytReqSeq) return;

        _ytItems = resultItems;
        _ytNextToken = nextToken;
        renderYtGrid();

        if (emptyEl) {
            if (_ytItems.length) {
                emptyEl.style.display = "none";
            } else {
                _renderYtEmptyWithHelper(emptyEl, q);
            }
        }
        if (moreBtn) moreBtn.style.display = _ytNextToken ? "block" : "none";
    } catch (_) {
        if (reqId !== _ytReqSeq) return;
        if (emptyEl) _renderYtEmptyWithHelper(emptyEl, q);
    } finally {
        if (reqId === _ytReqSeq) _ytLoading = false;
    }
}

function renderYtGrid() {
    const grid = document.getElementById("smGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const favSet = new Set(
        ytReadArr(YT_FAVS_KEY).map(x => x && _ytExtractId(x.id)).filter(Boolean)
    );
    const frag = document.createDocumentFragment();
    _ytItems.forEach((it, idx) => {
        if (!it || !it.id) return;
        const cleanId = _ytExtractId(it.id);
        if (!cleanId) return;
        const isFav = favSet.has(cleanId);
        const card = document.createElement("div");
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        card.className = "sm-card";
        card.dataset.action = "yt-pick";
        card.dataset.idx = String(idx);
        card.innerHTML = `
            <div class="sm-thumb">
                <img src="${_ytEsc(ytThumb(cleanId))}" alt="" loading="lazy" decoding="async" />
                <button type="button" class="sm-star${isFav ? " on" : ""}" data-action="yt-fav" data-id="${_ytEsc(cleanId)}" data-stop-prop="1" aria-label="Sevimlilarga">${isFav ? "★" : "☆"}</button>
                <span class="sm-dur">${_ytEsc(it.duration || "YT")}</span>
            </div>
            <div class="sm-ctitle">${_ytEsc(it.title || "")}</div>
        `;
        frag.appendChild(card);
    });
    grid.appendChild(frag);
}

function onYtSearchInput() {
    const s = document.getElementById("smQuery");
    const clr = document.getElementById("smClear");
    if (clr && s) clr.classList.toggle("on", Boolean(s.value.trim()));
    clearTimeout(_ytSearchTimer);
    const delay = (s && _ytIsUrlLike(s.value)) ? 80 : 300;
    _ytSearchTimer = setTimeout(() => loadYtItems(true), delay);
}

function clearYtSearch() {
    const s = document.getElementById("smQuery");
    if (s) s.value = "";
    const clr = document.getElementById("smClear");
    if (clr) clr.classList.remove("on");
    clearTimeout(_ytSearchTimer);
    loadYtItems(true);
}

function openYtConfirm(item) {
    const norm = _ytNormalizeItem(item);
    if (!norm) {
        _ytToast("Noto'g'ri YouTube video havolasi");
        return;
    }
    _ytSelectedItem = norm;
    const cost = getYtCost();
    const isAdm = Boolean(_ytState().isAdmin);
    const tImg = document.getElementById("smCImg");
    const tTxt = document.getElementById("smCText");
    if (tImg) tImg.src = ytThumb(norm.id);
    if (tTxt) {
        const priceLabel = (isAdm || cost === 0) ? "Bepul" : `${cost} ♥️ evaziga`;
        const target = String(window.__ytDedicateTarget || "").trim();
        tTxt.textContent = target
            ? `${norm.title} • ${norm.duration || "YT"} — ${target} ga bag'ishlab ${priceLabel} qo'yishni xohlaysizmi?`
            : `${norm.title} • ${norm.duration || "YT"} — ${priceLabel} ushbu klipni qo'yishni xohlaysizmi?`;
    }
    const cb = document.getElementById("smCBackdrop");
    if (cb) cb.classList.add("open");
    refreshYtLockCache();
    startYtLockTimerIfNeeded();
}

function closeYtConfirm() {
    const cb = document.getElementById("smCBackdrop");
    if (cb) cb.classList.remove("open");
    const bd = document.getElementById("smBackdrop");
    if (!bd || !bd.classList.contains("open")) stopYtLockTimer();
}

function confirmPutYtMusic() {
    if (!_ytSelectedItem) return;
    const item = _ytNormalizeItem(_ytSelectedItem);
    if (!item) {
        _ytSelectedItem = null;
        _ytToast("Noto'g'ri YouTube video ID");
        closeYtConfirm();
        return;
    }

    refreshYtLockCache();
    if (getYtRemainingMs() > 0) {
        syncYtLockUI();
        return;
    }

    const st = _ytState();
    const me = st.currentUser || (st.currentUser = { name: "O'yinchi", hearts: 0 });
    const cost = getYtCost();
    const curHearts = Number(me.hearts) || 0;
    const isAdm = Boolean(st.isAdmin);

    if (!isAdm && cost > 0 && curHearts < cost) {
        _ytToast(`Yetarli ♥️ yo'q (kerak: ${cost} ♥️)`);
        return;
    }

    // Ikki marta yechib ketmasligi uchun darhol tozalaymiz
    _ytSelectedItem = null;

    if (!isAdm && cost > 0) {
        me.hearts = curHearts - cost;
    }

    const cdSec = getYtCooldownSec();
    _ytLockUntilCache = Date.now() + cdSec * 1000;
    try {
        localStorage.setItem(getYtLockKey(), String(_ytLockUntilCache));
    } catch (_) {}

    if (me.stsMetrics) {
        me.stsMetrics.music = (Number(me.stsMetrics.music) || 0) + 1;
    }

    // Yaqinda qo'yilganlar tarixiga saqlash
    const recent = _ytMergeUnique([[item], ytReadArr(YT_RECENT_KEY)]);
    ytWriteArr(YT_RECENT_KEY, recent.slice(0, 30));

    st.activeMusicVideoId = item.id;
    st.activeMusicTrack = item.title;
    st.activeMusicOwner = me.name || "O'yinchi";

    try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
    try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}

    // Real YouTube video klipni ishga tushiramiz (videoId 4-argument sifatida uzatiladi!)
    if (typeof triggerKlipBroadcast === "function") {
        triggerKlipBroadcast(item.title, me.name || "O'yinchi", "video", item.id);
    }

    const costTxt = (isAdm || cost === 0) ? "bepul" : `-${cost} ♥️`;
    try {
        const target = String(window.__ytDedicateTarget || "").trim();
        if (typeof addChatMessage === "function") {
            addChatMessage({
                text: target
                    ? `🎵 ${me.name || "O'yinchi"} → ${target} ga YouTube klip qo'ydi: "${item.title}" (${costTxt})`
                    : `▶ ${me.name || "O'yinchi"} YouTube klip qo'ydi: "${item.title}" (${costTxt})`,
                isSystem: true
            });
        }
        window.__ytDedicateTarget = "";
    } catch (_) {}

    closeYtConfirm();
    closeYtMusicModal();
    _ytToast(`🎶 Klip qo'yildi (${costTxt})`);
}

// Global eksport
window.getYtCost = getYtCost;
window.getYtCooldownSec = getYtCooldownSec;
window.getYtLockKey = getYtLockKey;
window.refreshYtLockCache = refreshYtLockCache;
window.getYtRemainingMs = getYtRemainingMs;
window.stopYtLockTimer = stopYtLockTimer;
window.startYtLockTimerIfNeeded = startYtLockTimerIfNeeded;
window.syncYtLockUI = syncYtLockUI;
window.ytReadArr = ytReadArr;
window.ytWriteArr = ytWriteArr;
window.ytIsFavorite = ytIsFavorite;
window.toggleYtFavorite = toggleYtFavorite;
window.ytThumb = ytThumb;
window.ytGlobalSearch = ytGlobalSearch;
window.openYtMusicModal = openYtMusicModal;
window.closeYtMusicModal = closeYtMusicModal;
window.switchYtTab = switchYtTab;
window.loadYtItems = loadYtItems;
window.renderYtGrid = renderYtGrid;
window.onYtSearchInput = onYtSearchInput;
window.clearYtSearch = clearYtSearch;
window.openYtConfirm = openYtConfirm;
window.closeYtConfirm = closeYtConfirm;
window.confirmPutYtMusic = confirmPutYtMusic;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _bindYtSearchExtras);
} else {
    _bindYtSearchExtras();
}

;/* ===== js/05-chat/chat-stil.js ===== */
"use strict";
// === Chat stil bo'limi (kelajakda chat pufakchalari, shrift va rang stillari uchun) ===
// Bu fayl hozircha ataylab bo'sh — mavjud o'yinga hech qanday ta'sir qilmaydi.
// Keyinchalik shu bo'limga tegishli kodlarni to'g'ridan-to'g'ri shu faylga yozasiz.

;/* ===== js/05-chat/chat-foni.js ===== */
"use strict";
// === Chat foni bo'limi (kelajakda chat fon rasmlari va gradient mavzulari uchun) ===
// Bu fayl hozircha ataylab bo'sh — mavjud o'yinga hech qanday ta'sir qilmaydi.
// Keyinchalik shu bo'limga tegishli kodlarni to'g'ridan-to'g'ri shu faylga yozasiz.

;/* ===== js/09-reyting-liga/liga.js ===== */
"use strict";
// === Liga bo'limi (kelajakda kunlik/haftalik ligalar va sovrinlar mantig'i uchun) ===
// Bu fayl hozircha ataylab bo'sh — mavjud o'yinga hech qanday ta'sir qilmaydi.
// Keyinchalik shu bo'limga tegishli kodlarni to'g'ridan-to'g'ri shu faylga yozasiz.

;/* ===== js/10-nastroyka-dizayn/oyin-dizayni.js ===== */
"use strict";
// === O'yin dizayni bo'limi (kelajakda tema/rang/fon almashtirgich uchun) ===
// Bu fayl hozircha ataylab bo'sh — mavjud o'yinga hech qanday ta'sir qilmaydi.
// Keyinchalik shu bo'limga tegishli kodlarni to'g'ridan-to'g'ri shu faylga yozasiz.

;/* ===== js/11-qoidalar/kirishda-qoidalar.js ===== */
"use strict";
// === O'yinga kirishda qoidalar modali (kelajakda birinchi kirishda chiquvchi oyna uchun) ===
// Bu fayl hozircha ataylab bo'sh — mavjud o'yinga hech qanday ta'sir qilmaydi.
// Keyinchalik shu bo'limga tegishli kodlarni to'g'ridan-to'g'ri shu faylga yozasiz.

;/* ===== js/12-smayl-sovga/smayllar-va-giflar.js ===== */
"use strict";
// === Smayllar va Animatsion GIFlar moduli (o'z profilini bosganda chiqadi va rasmida kichkina bo'lib harakatlanadi) ===
(function () {
  const STORE_KEY = "shisha_smayl_gif_v1";

  // 36 ta boy animatsion GIF-style smayllar + partikllar (0 KB tashqi yuklama, 100% telefonda ishlaydi!)
  const DEFAULT_SMILES = [
    // Sevgi & O'pish
    { id: "kiss_blow", emoji: "😘", label: "O'pich", cat: "love", anim: "sg-anim-kiss", fx: ["💋", "💕"] },
    { id: "lips", emoji: "💋", label: "Lablar", cat: "love", anim: "sg-anim-pulse", fx: ["✨", "❤️"] },
    { id: "heart_fire", emoji: "❤️‍🔥", label: "Olovli yurak", cat: "love", anim: "sg-anim-heart", fx: ["🔥", "💖"] },
    { id: "smiling_hearts", emoji: "🥰", label: "Sevgi", cat: "love", anim: "sg-anim-float", fx: ["💕", "💗"] },
    { id: "heart_hands", emoji: "🫶", label: "Yurakcha", cat: "love", anim: "sg-anim-bounce", fx: ["💗", "✨"] },
    { id: "rose", emoji: "🌹", label: "Atirgul", cat: "love", anim: "sg-anim-swing", fx: ["🌸", "✨"] },
    { id: "love_letter", emoji: "💌", label: "Xat", cat: "love", anim: "sg-anim-float", fx: ["💕", "⭐"] },
    { id: "two_hearts", emoji: "💕", label: "Juft yurak", cat: "love", anim: "sg-anim-heart", fx: ["💓", "✨"] },
    { id: "spark_heart", emoji: "💖", label: "Yaltiroq yurak", cat: "love", anim: "sg-anim-sparkle", fx: ["✨", "💎"] },

    // Kayfiyat
    { id: "laugh", emoji: "😂", label: "Kulgu", cat: "mood", anim: "sg-anim-laugh", fx: ["💧", "✨"] },
    { id: "rofl", emoji: "🤣", label: "Qattiq kulgu", cat: "mood", anim: "sg-anim-spin-wiggle", fx: ["😂", "⭐"] },
    { id: "heart_eyes", emoji: "😍", label: "Oshiq", cat: "mood", anim: "sg-anim-bounce", fx: ["❤️", "✨"] },
    { id: "cool", emoji: "😎", label: "Klass", cat: "mood", anim: "sg-anim-swing", fx: ["⚡", "✨"] },
    { id: "plead", emoji: "🥺", label: "Erka", cat: "mood", anim: "sg-anim-pulse", fx: ["💧", "💕"] },
    { id: "wink_tongue", emoji: "😜", label: "Sho'x", cat: "mood", anim: "sg-anim-dance", fx: ["🎉", "✨"] },
    { id: "star_struck", emoji: "🤩", label: "Vau!", cat: "mood", anim: "sg-anim-sparkle", fx: ["⭐", "🌟"] },
    { id: "mind_blown", emoji: "🤯", label: "Bombs", cat: "mood", anim: "sg-anim-shake", fx: ["💥", "🔥"] },
    { id: "cry", emoji: "😭", label: "Yig'i", cat: "mood", anim: "sg-anim-shake", fx: ["💧", "💔"] },
    { id: "shy", emoji: "🙈", label: "Uyatchan", cat: "mood", anim: "sg-anim-swing", fx: ["🌸", "💕"] },
    { id: "sleep", emoji: "😴", label: "Uyqu", cat: "mood", anim: "sg-anim-float", fx: ["💤", "⭐"] },
    { id: "think", emoji: "🤔", label: "O'y", cat: "mood", anim: "sg-anim-swing", fx: ["❓", "💡"] },
    { id: "hug", emoji: "🤗", label: "Quchoq", cat: "mood", anim: "sg-anim-bounce", fx: ["💛", "✨"] },

    // VIP & Aksiya
    { id: "fire", emoji: "🔥", label: "Olov", cat: "vip", anim: "sg-anim-fire", fx: ["✨", "💥"] },
    { id: "crown", emoji: "👑", label: "Toj VIP", cat: "vip", anim: "sg-anim-sparkle", fx: ["✨", "💎"] },
    { id: "diamond", emoji: "💎", label: "Brilyant", cat: "vip", anim: "sg-anim-spin", fx: ["✨", "🌟"] },
    { id: "party", emoji: "🥳", label: "Bayram", cat: "vip", anim: "sg-anim-dance", fx: ["🎊", "🎈"] },
    { id: "tada", emoji: "🎉", label: "Tabrik", cat: "vip", anim: "sg-anim-zoom", fx: ["✨", "🎊"] },
    { id: "rocket", emoji: "🚀", label: "Raketa", cat: "vip", anim: "sg-anim-rocket", fx: ["🔥", "⭐"] },
    { id: "money", emoji: "💸", label: "Pul yomg'iri", cat: "vip", anim: "sg-anim-float", fx: ["💵", "✨"] },
    { id: "champagne", emoji: "🍾", label: "Shampan", cat: "vip", anim: "sg-anim-shake", fx: ["🥂", "✨"] },
    { id: "clap", emoji: "👏", label: "Qarsak", cat: "vip", anim: "sg-anim-bounce", fx: ["✨", "🔥"] },
    { id: "smoke", emoji: "💨", label: "Shisha tutun", cat: "vip", anim: "sg-anim-smoke", fx: ["☁️", "✨"] },
    { id: "music", emoji: "🎶", label: "Musiqa", cat: "vip", anim: "sg-anim-dance", fx: ["🎵", "✨"] },
    { id: "trophy", emoji: "🏆", label: "Chempion", cat: "vip", anim: "sg-anim-sparkle", fx: ["⭐", "✨"] },
    { id: "lightning", emoji: "⚡", label: "Chaqmoq", cat: "vip", anim: "sg-anim-shake", fx: ["💥", "✨"] },
    { id: "magic", emoji: "✨", label: "Sehrli", cat: "vip", anim: "sg-anim-sparkle", fx: ["🌟", "💫"] },
    { id: "smile", emoji: "😊", label: "Tabassum", cat: "mood", anim: "sg-anim-bounce", fx: ["✨", "💫"] },
    { id: "grin", emoji: "😁", label: "Xursand", cat: "mood", anim: "sg-anim-laugh", fx: ["✨", "💫"] },
    { id: "wink", emoji: "😉", label: "Ko'z qisish", cat: "mood", anim: "sg-anim-swing", fx: ["✨", "💫"] },
    { id: "yum", emoji: "😋", label: "Mazali", cat: "mood", anim: "sg-anim-dance", fx: ["✨", "💫"] },
    { id: "angry", emoji: "😡", label: "Jahl", cat: "mood", anim: "sg-anim-shake", fx: ["✨", "💫"] },
    { id: "shock", emoji: "😱", label: "Qo'rquv", cat: "mood", anim: "sg-anim-shake", fx: ["✨", "💫"] },
    { id: "angel", emoji: "😇", label: "Farishta", cat: "mood", anim: "sg-anim-float", fx: ["✨", "💫"] },
    { id: "devil", emoji: "😈", label: "Shayton", cat: "mood", anim: "sg-anim-swing", fx: ["✨", "💫"] },
    { id: "clown", emoji: "🤡", label: "Masxaraboz", cat: "mood", anim: "sg-anim-spin-wiggle", fx: ["✨", "💫"] },
    { id: "salute", emoji: "🫡", label: "Xo'p bo'ladi", cat: "mood", anim: "sg-anim-bounce", fx: ["✨", "💫"] },
    { id: "thumbs", emoji: "👍", label: "Zo'r", cat: "vip", anim: "sg-anim-zoom", fx: ["✨", "💫"] },
    { id: "handshake", emoji: "🤝", label: "Kelishdik", cat: "vip", anim: "sg-anim-shake", fx: ["✨", "💫"] },
    { id: "balloon", emoji: "🎈", label: "Shar", cat: "vip", anim: "sg-anim-float", fx: ["✨", "💫"] },
    { id: "gift", emoji: "🎁", label: "Sovg'a", cat: "vip", anim: "sg-anim-zoom", fx: ["✨", "💫"] }
  ];

  const DEFAULT_DATA = {
    durationSec: 8,
    favorites: ["kiss_blow", "heart_fire", "laugh", "crown", "fire", "smoke"],
    recent: [],
    pinnedSelf: null, // o'z rasmi ustida doimiy harakatlanuvchi mini GIF
    customGifs: []    // Admin qo'shgan tashqi https:// .gif / .webp URLlar
  };

  const _activeByKey = new Map(); // key -> { item, expiresAt, targetName, targetPid }
  let _watchTimer = null;
  let _pickerTargetName = "";

  function _esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function _safeGifUrl(u) {
    const s = String(u || "").trim();
    if (!s) return "";
    if (/^https:\/\/[^\s<>"']+$/i.test(s) && s.length <= 800) return s;
    return "";
  }

  function _getState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = { currentUser: { name: "O'yinchi", pid: 0 } });
  }

  function _getMe() {
    const gs = _getState();
    return gs.currentUser || { name: "O'yinchi", pid: 0 };
  }

  function _toast(msg) {
    if (typeof window.showToast === "function") try { window.showToast(msg); return; } catch (_) {}
  }

  function _loadData() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_DATA);
      const d = JSON.parse(raw);
      return {
        durationSec: Math.max(3, Math.min(30, Number(d.durationSec) || 8)),
        favorites: Array.isArray(d.favorites) ? d.favorites.slice(0, 12) : DEFAULT_DATA.favorites.slice(),
        recent: Array.isArray(d.recent) ? d.recent.slice(0, 12) : [],
        pinnedSelf: null,
        customGifs: Array.isArray(d.customGifs) ? d.customGifs.filter(g => g && g.id && _safeGifUrl(g.url)) : []
      };
    } catch (_) {
      return Object.assign({}, DEFAULT_DATA);
    }
  }

  function _saveData(d) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (_) {}
  }

  function _getAllItems() {
    const d = _loadData();
    const custom = d.customGifs.map(g => ({
      id: g.id,
      emoji: g.emoji || "🎬",
      url: _safeGifUrl(g.url),
      label: g.label || "GIF",
      cat: "custom",
      anim: "sg-anim-pulse",
      fx: ["✨", "💫"],
      isCustomGif: true
    }));
    return [...custom, ...DEFAULT_SMILES];
  }

  function _findItemById(id) {
    return _getAllItems().find(x => x.id === id) || null;
  }

  function _isSelfName(name) {
    const me = _getMe();
    const nm = String(name || "").trim().toLowerCase();
    return Boolean(nm && me.name && nm === String(me.name).trim().toLowerCase());
  }

  function _injectStyles() {
    if (document.getElementById("shishaSmaylGifStyles")) return;
    const st = document.createElement("style");
    st.id = "shishaSmaylGifStyles";
    st.textContent = `
      @keyframes sgBounce { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-6px) scale(1.16)} }
      @keyframes sgPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.25)} }
      @keyframes sgHeart { 0%,100%{transform:scale(1)} 20%{transform:scale(1.28)} 40%{transform:scale(0.96)} 60%{transform:scale(1.22)} }
      @keyframes sgKiss { 0%,100%{transform:scale(1) rotate(0)} 35%{transform:scale(1.22) rotate(-10deg)} 70%{transform:scale(1.1) rotate(8deg)} }
      @keyframes sgLaugh { 0%,100%{transform:rotate(0) translateY(0)} 25%{transform:rotate(-14deg) translateY(-3px)} 75%{transform:rotate(14deg) translateY(-2px)} }
      @keyframes sgShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px) rotate(-6deg)} 40%{transform:translateX(4px) rotate(6deg)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
      @keyframes sgSwing { 0%,100%{transform:rotate(-12deg)} 50%{transform:rotate(12deg)} }
      @keyframes sgFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
      @keyframes sgSpin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
      @keyframes sgSpinWiggle { 0%,100%{transform:rotate(-15deg) scale(1)} 50%{transform:rotate(15deg) scale(1.2)} }
      @keyframes sgFire { 0%,100%{transform:scale(1) skewX(0)} 33%{transform:scale(1.18,1.25) skewX(-5deg)} 66%{transform:scale(1.1,1.2) skewX(5deg)} }
      @keyframes sgSparkle { 0%,100%{transform:scale(1);filter:brightness(1)} 50%{transform:scale(1.24);filter:brightness(1.38) drop-shadow(0 0 8px rgba(250,204,21,0.9))} }
      @keyframes sgZoom { 0%,100%{transform:scale(0.92)} 50%{transform:scale(1.28)} }
      @keyframes sgDance { 0%,100%{transform:translateY(0) rotate(-8deg)} 25%{transform:translateY(-4px) rotate(8deg)} 50%{transform:translateY(0) rotate(-6deg) scale(1.12)} 75%{transform:translateY(-3px) rotate(6deg)} }
      @keyframes sgRocket { 0%,100%{transform:translate(0,0)} 50%{transform:translate(3px,-6px) scale(1.12)} }
      @keyframes sgSmoke { 0%,100%{transform:translateY(0) scale(0.95);opacity:0.9} 50%{transform:translateY(-5px) scale(1.2);opacity:1} }
      @keyframes sgFxOrbit {
        0%{opacity:0;transform:translate(0,0) scale(0.4)}
        25%{opacity:1;transform:translate(var(--fx-x),var(--fx-y)) scale(0.95)}
        100%{opacity:0;transform:translate(calc(var(--fx-x)*1.6),calc(var(--fx-y)*1.7 - 10px)) scale(0.5)}
      }
      @keyframes sgPopIn { 0%{transform:scale(0.2);opacity:0} 65%{transform:scale(1.15);opacity:1} 100%{transform:scale(1);opacity:1} }

      .sg-anim-bounce{animation:sgBounce .95s ease-in-out infinite}
      .sg-anim-pulse{animation:sgPulse 1.05s ease-in-out infinite}
      .sg-anim-heart{animation:sgHeart 1.1s ease-in-out infinite}
      .sg-anim-kiss{animation:sgKiss 1.2s ease-in-out infinite}
      .sg-anim-laugh{animation:sgLaugh .55s ease-in-out infinite}
      .sg-anim-shake{animation:sgShake .65s ease-in-out infinite}
      .sg-anim-swing{animation:sgSwing 1.3s ease-in-out infinite}
      .sg-anim-float{animation:sgFloat 1.5s ease-in-out infinite}
      .sg-anim-spin{animation:sgSpin 2.6s linear infinite}
      .sg-anim-spin-wiggle{animation:sgSpinWiggle .9s ease-in-out infinite}
      .sg-anim-fire{animation:sgFire .7s ease-in-out infinite}
      .sg-anim-sparkle{animation:sgSparkle 1.15s ease-in-out infinite}
      .sg-anim-zoom{animation:sgZoom 1.0s ease-in-out infinite}
      .sg-anim-dance{animation:sgDance .9s ease-in-out infinite}
      .sg-anim-rocket{animation:sgRocket 1.1s ease-in-out infinite}
      .sg-anim-smoke{animation:sgSmoke 1.4s ease-in-out infinite}

      /* Stol avatarining rasmida kichkina bo'lib harakatlanuvchi GIF nishoni */
      .sg-avatar-badge{
        position:absolute;right:-6px;top:-6px;z-index:35;
        width:30px;height:30px;border-radius:999px;
        background:radial-gradient(circle at 30% 30%,rgba(255,255,255,0.32),rgba(15,23,42,0.82));
        border:1.5px solid rgba(255,255,255,0.65);
        box-shadow:0 4px 12px rgba(0,0,0,0.5),0 0 10px rgba(236,72,153,0.45);
        display:flex;align-items:center;justify-content:center;
        pointer-events:none;animation:sgPopIn .3s ease-out;
      }
      .sg-avatar-badge .sg-glyph{font-size:17px;line-height:1;display:inline-block}
      .sg-avatar-badge img{width:24px;height:24px;border-radius:999px;object-fit:cover;display:block}
      .sg-avatar-badge .sg-fx{
        position:absolute;font-size:9px;pointer-events:none;left:50%;top:50%;
        animation:sgFxOrbit 1.45s ease-out infinite;
      }
      .sg-avatar-badge.is-pinned{
        width:24px;height:24px;right:-4px;bottom:14px;top:auto;
        border-color:rgba(250,204,21,0.75);
      }
      .sg-avatar-badge.is-pinned .sg-glyph{font-size:14px}

      /* Profil modal rasmi ustidagi mini GIF nishoni */
      .sg-banner-gif{
        position:absolute;left:10px;bottom:10px;z-index:30;
        width:48px;height:48px;border-radius:14px;
        background:rgba(15,23,42,0.72);backdrop-filter:blur(6px);
        border:1.5px solid rgba(255,255,255,0.45);
        box-shadow:0 6px 18px rgba(0,0,0,0.45),0 0 14px rgba(236,72,153,0.4);
        display:flex;align-items:center;justify-content:center;pointer-events:none;
        animation:sgPopIn .3s ease-out;
      }
      .sg-banner-gif .sg-glyph{font-size:28px;line-height:1;display:inline-block}
      .sg-banner-gif img{width:40px;height:40px;border-radius:10px;object-fit:cover;display:block}
      .sg-banner-gif .sg-fx{position:absolute;font-size:12px;left:50%;top:50%;pointer-events:none;animation:sgFxOrbit 1.5s ease-out infinite}

      /* To'liq Smayl & GIF modal oynasi */
      #sg-picker-backdrop{
        position:fixed;inset:0;z-index:9990;background:rgba(2,6,23,0.76);
        backdrop-filter:blur(6px);display:none;align-items:flex-end;justify-content:center;padding:10px;
      }
      #sg-picker-backdrop.open{display:flex}
      .sg-sheet{
        width:100%;max-width:440px;max-height:78vh;display:flex;flex-direction:column;gap:8px;
        background:linear-gradient(180deg,#1e1b4b,#0f172a);color:#fff;
        border:1px solid rgba(244,114,182,0.35);border-radius:20px;padding:12px;
        box-shadow:0 20px 50px rgba(0,0,0,0.65);
      }
      .sg-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .sg-bar-btn{
        padding:4px 8px;border-radius:9px;border:1px solid rgba(255,255,255,0.2);
        background:rgba(236,72,153,0.32);color:#fff;font-size:10px;font-weight:800;cursor:pointer;
      }
      .sg-bar-btn--ghost{background:rgba(30,41,59,0.7);color:#cbd5e1}
      .sg-sheet-tabs{display:flex;gap:5px;overflow-x:auto;padding-bottom:2px}
      .sg-tab{
        flex:0 0 auto;padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);
        background:rgba(30,41,59,0.75);color:#cbd5e1;font-size:11px;font-weight:800;cursor:pointer;
      }
      .sg-tab.active{background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;border-color:rgba(255,255,255,0.4)}
      .sg-grid{
        display:grid;grid-template-columns:repeat(4,1fr);gap:7px;overflow-y:auto;padding:2px;max-height:46vh;
      }
      .sg-card{
        display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
        padding:8px 4px;border-radius:13px;border:1px solid rgba(255,255,255,0.13);
        background:rgba(30,41,59,0.58);color:#fff;cursor:pointer;transition:transform .12s ease,border-color .12s ease;
      }
      .sg-card:active{transform:scale(0.94);border-color:#f472b6}
      .sg-card .sg-g{font-size:26px;line-height:1.1;display:inline-block}
      .sg-card img{width:38px;height:38px;border-radius:9px;object-fit:cover;display:block}
      .sg-card .sg-lbl{font-size:9.5px;font-weight:700;color:#e2e8f0;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sg-pin-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:11px;background:rgba(15,23,42,0.7);border:1px solid rgba(255,255,255,0.12);font-size:11px}

      /* Kichkina qalqib chiquvchi 😄 tugmasi (stolda tezkor ochish uchun) */
      #sg-float-trigger{
        position:fixed;right:12px;bottom:84px;z-index:850;
        width:44px;height:44px;border-radius:999px;
        background:linear-gradient(135deg,#ec4899,#8b5cf6);
        border:2px solid rgba(255,255,255,0.45);color:#fff;font-size:22px;
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 6px 18px rgba(236,72,153,0.45);cursor:pointer;
      }
      #sg-float-trigger:active{transform:scale(0.92)}
      #sg-picker-backdrop{z-index:100000}
      #sg-burst{position:fixed;z-index:100001;pointer-events:none;display:flex;align-items:center;justify-content:center;line-height:1;animation:sgOnce 2.2s ease forwards}
      #sg-burst span{display:inline-block}
      #sg-burst img{width:100%;height:100%;object-fit:contain}
      @keyframes sgOnce { 0%{opacity:0;transform:scale(0.2)} 15%{opacity:1;transform:scale(1.15)} 25%,80%{opacity:1;transform:scale(1)} 100%{opacity:0;transform:scale(1.3)} }
    `;
    document.head.appendChild(st);
  }

  function _renderInnerGlyphHtml(item) {
    if (item.isCustomGif && item.url) {
      return `<img src="${_esc(item.url)}" alt="${_esc(item.label)}" loading="lazy">`;
    }
    return `<span class="sg-glyph ${_esc(item.anim || "sg-anim-bounce")}">${_esc(item.emoji || "✨")}</span>`;
  }

  function _renderBadgeEl(item, isPinned, extraCls) {
    const div = document.createElement("div");
    div.className = `sg-avatar-badge ${isPinned ? "is-pinned" : ""} ${extraCls || ""}`;
    const fx = Array.isArray(item.fx) ? item.fx : ["✨", "💕"];
    div.innerHTML = `
      ${_renderInnerGlyphHtml(item)}
      <span class="sg-fx" style="--fx-x:-16px;--fx-y:-12px;animation-delay:0s">${_esc(fx[0] || "✨")}</span>
      <span class="sg-fx" style="--fx-x:16px;--fx-y:-10px;animation-delay:.5s">${_esc(fx[1] || "💕")}</span>
    `;
    return div;
  }

  function _renderBannerBadge(item) {
    const div = document.createElement("div");
    div.className = "sg-banner-gif";
    const fx = Array.isArray(item.fx) ? item.fx : ["✨", "💕"];
    div.innerHTML = `
      ${_renderInnerGlyphHtml(item)}
      <span class="sg-fx" style="--fx-x:-22px;--fx-y:-18px;animation-delay:0s">${_esc(fx[0] || "✨")}</span>
      <span class="sg-fx" style="--fx-x:22px;--fx-y:-16px;animation-delay:.45s">${_esc(fx[1] || "💕")}</span>
    `;
    return div;
  }

  function _getActiveItemFor(name, pid) {
    const now = Date.now();
    const lowName = String(name || "").trim().toLowerCase();
    for (const [k, rec] of _activeByKey.entries()) {
      if (rec.expiresAt <= now) { _activeByKey.delete(k); continue; }
      if (pid && Number(rec.targetPid) > 0 && Number(rec.targetPid) === Number(pid)) return { item: rec.item, pinned: false };
      if (lowName && String(rec.targetName || "").trim().toLowerCase() === lowName) return { item: rec.item, pinned: false };
    }
    // O'zimiz uchun doimiy qo'yilgan mini GIF bo'lsa — har doim rasmida kichkina bo'lib harakatlanadi
    const d = _loadData();
    if (d.pinnedSelf && _isSelfName(name)) {
      return { item: d.pinnedSelf, pinned: true };
    }
    return null;
  }

  function _syncBadgesOnTableAndProfile() {
    // 1) Stoldagi barcha o'yinchilar avatarlariga
    const cards = document.querySelectorAll(".seat-card");
    cards.forEach(card => {
      card.querySelectorAll(".sg-avatar-badge").forEach(el => el.remove());
      const nm = card.getAttribute("data-name") || "";
      const pid = Number(card.getAttribute("data-pid")) || 0;
      const found = _getActiveItemFor(nm, pid);
      if (found && found.item) {
        if (!card.style.position) card.style.position = "relative";
        card.appendChild(_renderBadgeEl(found.item, found.pinned));
      }
    });

    // 2) Profil oynasi rasmi ustiga (#modal-banner-img konteyneri)
    const bannerImg = document.getElementById("modal-banner-img");
    if (bannerImg && bannerImg.parentElement) {
      const wrap = bannerImg.parentElement;
      wrap.querySelectorAll(".sg-banner-gif").forEach(el => el.remove());
      const gs = _getState();
      const activeProf = gs.activeProfileName || "";
      if (activeProf) {
        const found = _getActiveItemFor(activeProf, 0);
        if (found && found.item) {
          const cs = window.getComputedStyle(wrap);
          if (cs.position === "static") wrap.style.position = "relative";
          wrap.appendChild(_renderBannerBadge(found.item));
        }
      }
    }
  }

  function _ensureWatchTimer() {
    if (_watchTimer) return;
    _watchTimer = setInterval(() => {
      const now = Date.now();
      for (const [k, rec] of _activeByKey.entries()) {
        if (rec.expiresAt <= now) _activeByKey.delete(k);
      }
      _syncBadgesOnTableAndProfile();
      const d = _loadData();
      if (_activeByKey.size === 0 && !d.pinnedSelf) {
        clearInterval(_watchTimer);
        _watchTimer = null;
      }
    }, 1000);
  }

  function _burst(item) {
    let el = document.getElementById("modal-banner-img");
    let r = el && el.getBoundingClientRect();
    if (el && (!r.width || !r.height) && el.parentElement) r = el.parentElement.getBoundingClientRect();
    if (!r || !r.width || !r.height) {
      r = { left: window.innerWidth / 2 - 80, top: window.innerHeight / 2 - 80, width: 160, height: 160 };
    }
    const size = Math.min(r.width, r.height);
    const old = document.getElementById("sg-burst");
    if (old) old.remove();
    const box = document.createElement("div");
    box.id = "sg-burst";
    box.style.cssText = `left:${r.left + r.width / 2 - size / 2}px;top:${r.top + r.height / 2 - size / 2}px;width:${size}px;height:${size}px;font-size:${size * 0.75}px`;
    box.innerHTML = item.isCustomGif && item.url
      ? `<img src="${_esc(item.url)}" alt="">`
      : `<span class="${_esc(item.anim)}">${_esc(item.emoji)}</span>`;
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2200);
  }

  function playOnAvatar(targetName, itemOrId) {
    _injectStyles();
    const item = typeof itemOrId === "string" ? _findItemById(itemOrId) : itemOrId;
    if (!item) return;
    const opts = arguments[2];
    const me = _getMe();
    const finalName = String(targetName || me.name || "O'yinchi").trim();
    const d = _loadData();
    const pinMode = false;
    _burst(item);

    // Yaqinda ishlatilganlar ro'yxatini yangilaymiz
    d.recent = [item.id, ...(d.recent || []).filter(x => x !== item.id)].slice(0, 12);
    _saveData(d);

    // Profil statistikasini oshirish
    if (me.stsMetrics) me.stsMetrics.smile = (Number(me.stsMetrics.smile) || 0) + 1;

    if (!(opts && opts.silent)) {
      const txt = _isSelfName(finalName)
        ? `${item.emoji} ${me.name}: "${item.label}" qo'ydi!`
        : `${item.emoji} ${me.name} → ${finalName} ga "${item.label}" yubordi!`;
      if (typeof window.addChatMessage === "function") {
        try { window.addChatMessage({ text: txt, isSystem: true }); } catch (_) {}
      }
      if (window.ShishaOnline && typeof window.ShishaOnline.sendChatMessage === "function" && window.ShishaOnline.isConnected && window.ShishaOnline.isConnected()) {
        try { window.ShishaOnline.sendChatMessage(txt, true); } catch (_) {}
      }
      _toast(pinMode ? `${item.emoji} "${item.label}" rasmingizda doimiy harakatlanadi!` : `${item.emoji} "${item.label}"`);
    }
  }

  function clearPinnedSelf() {
    const d = _loadData();
    d.pinnedSelf = null;
    _saveData(d);
    _syncBadgesOnTableAndProfile();
    _toast("Doimiy GIF olib tashlandi");
  }

  // Profil ichidagi "Smayl va GIFlarim" paneli olib tashlangan
  function _injectProfileBar() {
    const modal = document.getElementById("profile-modal");
    if (!modal) return;
    const old = modal.querySelector("#shisha-smayl-profile-bar");
    if (old) old.remove();
  }

  function _ensurePickerDom() {
    _injectStyles();
    let bd = document.getElementById("sg-picker-backdrop");
    if (bd) return bd;
    bd = document.createElement("div");
    bd.id = "sg-picker-backdrop";
    bd.innerHTML = `
      <div class="sg-sheet" role="dialog" aria-label="Smayllar va GIFlar">
        <div class="sg-sheet-head">
          <div style="font-size:14px;font-weight:900;color:#fbcfe8;">😄 Smayllar va Animatsion GIFlar</div>
          <button type="button" id="sg-close-btn" class="sg-bar-btn sg-bar-btn--ghost">✕ Yopish</button>
        </div>
        <div id="sg-target-lbl" style="font-size:11px;color:#cbd5e1;"></div>
        <label class="sg-pin-row" id="sg-pin-wrap">
          <span>📌 O'z rasmimda doimiy harakatlanib tursin</span>
          <input type="checkbox" id="sg-pin-check">
        </label>
        <div class="sg-sheet-tabs" id="sg-tabs">
          <button type="button" class="sg-tab active" data-sg-cat="all">Barchasi</button>
          <button type="button" class="sg-tab" data-sg-cat="love">Sevgi & O'pish</button>
          <button type="button" class="sg-tab" data-sg-cat="mood">Kayfiyat</button>
          <button type="button" class="sg-tab" data-sg-cat="vip">VIP & Aksiya</button>
          <button type="button" class="sg-tab" data-sg-cat="custom">Custom GIF</button>
        </div>
        <div class="sg-grid" id="sg-grid"></div>
      </div>
    `;
    document.body.appendChild(bd);

    bd.addEventListener("click", (ev) => {
      if (ev.target === bd) { closePicker(); return; }
      const cBtn = ev.target.closest("#sg-close-btn");
      if (cBtn) { closePicker(); return; }
      const tab = ev.target.closest("[data-sg-cat]");
      if (tab) {
        bd.querySelectorAll(".sg-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        _renderPickerGrid(tab.getAttribute("data-sg-cat") || "all");
        return;
      }
      const card = ev.target.closest("[data-sg-pick]");
      if (card) {
        const id = card.getAttribute("data-sg-pick");
        const pinChk = bd.querySelector("#sg-pin-check");
        const pin = Boolean(pinChk && pinChk.checked && _isSelfName(_pickerTargetName));
        playOnAvatar(_pickerTargetName, id, { pin });
        if (_isSelfName(_pickerTargetName)) _injectProfileBar(_pickerTargetName);
        closePicker();
      }
    });
    return bd;
  }

  function _renderPickerGrid(cat) {
    const grid = document.getElementById("sg-grid");
    if (!grid) return;
    const items = _getAllItems().filter(x => cat === "all" || x.cat === cat);
    if (!items.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:12px;padding:18px 8px;">Bu bo'limda hozircha GIF yo'q. Admin Panel → Sovg'a/GIF bo'limidan URL qo'shishingiz mumkin.</div>`;
      return;
    }
    grid.innerHTML = items.map(it => `
      <button type="button" class="sg-card" data-sg-pick="${_esc(it.id)}">
        ${it.isCustomGif && it.url
          ? `<img src="${_esc(it.url)}" alt="${_esc(it.label)}" loading="lazy">`
          : `<span class="sg-g">${_esc(it.emoji)}</span>`}
        <span class="sg-lbl">${_esc(it.label)}</span>
      </button>
    `).join("");
  }

  function openPicker(targetName) {
    const bd = _ensurePickerDom();
    const me = _getMe();
    _pickerTargetName = String(targetName || (_getState().activeProfileName) || me.name || "O'yinchi");
    const isSelf = _isSelfName(_pickerTargetName);
    const lbl = bd.querySelector("#sg-target-lbl");
    if (lbl) lbl.textContent = isSelf ? "Smaylni bosing — rasmingiz ustida bir marta harakatlanadi" : `${_pickerTargetName} ga animatsion GIF yuborish`;
    const pinWrap = bd.querySelector("#sg-pin-wrap");
    if (pinWrap) pinWrap.style.display = "none";
    bd.querySelectorAll(".sg-tab").forEach(t => t.classList.toggle("active", t.getAttribute("data-sg-cat") === "all"));
    _renderPickerGrid("all");
    bd.classList.add("open");
  }

  function closePicker() {
    const bd = document.getElementById("sg-picker-backdrop");
    if (bd) bd.classList.remove("open");
  }

  function _ensureFloatingTrigger() {
    if (document.getElementById("sg-float-trigger")) return;
    if (!document.getElementById("game-table")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "sg-float-trigger";
    btn.title = "Smayllar va GIFlar";
    btn.textContent = "😄";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openPicker(_getMe().name);
    });
    document.body.appendChild(btn);
  }

  // openProfileModal va renderPlayers ni xavfsiz o'rash (bir marta!)
  function _installHooks() {
    if (typeof window.openProfileModal === "function" && !window.openProfileModal._sgWrapped) {
      const origOpen = window.openProfileModal;
      const wrapped = function (name, emoji, color) {
        const res = origOpen.apply(this, arguments);
        setTimeout(() => {
          _injectProfileBar();
          _syncBadgesOnTableAndProfile();
        }, 30);
        return res;
      };
      wrapped._sgWrapped = true;
      window.openProfileModal = wrapped;
    }

    if (typeof window.renderPlayers === "function" && !window.renderPlayers._sgWrapped) {
      const origRender = window.renderPlayers;
      const wrappedRender = function () {
        const res = origRender.apply(this, arguments);
        _syncBadgesOnTableAndProfile();
        return res;
      };
      wrappedRender._sgWrapped = true;
      window.renderPlayers = wrappedRender;
    }
  }

  // Profil rasmi bosilganda smayllar bo'limi ochiladi
  document.addEventListener("click", (e) => {
    const modal = document.getElementById("profile-modal");
    const img = document.getElementById("modal-banner-img");
    if (!modal || !img || !modal.contains(e.target)) return;
    if (e.target.closest("button, a, input, label, #shisha-smayl-profile-bar")) return;
    let r = img.getBoundingClientRect();
    if (!r.width && img.parentElement) r = img.parentElement.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    e.preventDefault();
    e.stopPropagation();
    openPicker(_getState().activeProfileName || _getMe().name);
  }, true);

  function init() {
    _injectStyles();
    _ensureFloatingTrigger();
    _installHooks();
    _syncBadgesOnTableAndProfile();
    const d = _loadData();
    if (d.pinnedSelf) _ensureWatchTimer();
    // Agar boshqa skriptlar kechroq yuklansa, yana bir bor hook qilamiz
    setTimeout(() => { _installHooks(); _ensureFloatingTrigger(); _syncBadgesOnTableAndProfile(); }, 600);
    setTimeout(() => { _installHooks(); _syncBadgesOnTableAndProfile(); }, 1800);
  }

  window.ShishaSmayls = {
    openPicker,
    closePicker,
    playOnAvatar,
    clearPinnedSelf,
    syncBadges: _syncBadgesOnTableAndProfile,
    getAll: _getAllItems,
    getConfig: _loadData,
    setDuration(sec) {
      const d = _loadData();
      d.durationSec = Math.max(3, Math.min(30, Math.floor(Number(sec) || 8)));
      _saveData(d);
    },
    addCustomGif(label, url, emoji) {
      const safeUrl = _safeGifUrl(url);
      if (!safeUrl) return { ok: false, error: "URL https:// bilan boshlanishi kerak!" };
      const d = _loadData();
      const id = "cgif_" + Date.now();
      d.customGifs.unshift({ id, label: String(label || "GIF").slice(0, 24), url: safeUrl, emoji: String(emoji || "🎬").slice(0, 4) });
      _saveData(d);
      return { ok: true, id };
    },
    removeCustomGif(id) {
      const d = _loadData();
      d.customGifs = d.customGifs.filter(x => x.id !== id);
      if (d.pinnedSelf && d.pinnedSelf.id === id) d.pinnedSelf = null;
      _saveData(d);
      _syncBadgesOnTableAndProfile();
    }
  };
  window.openSmaylPicker = openPicker;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

;/* ===== js/12-smayl-sovga/sovgalar.js ===== */
"use strict";
// === Sovg'alar bo'limi (chiroyli joylashgan do'kon va yuborish animatsiyasi) ===
(function () {
  const STORE_KEY = "shisha_sovgalar_v1";

  const RARITY_META = {
    common: { label: "Oddiy", color: "#94a3b8", bg: "rgba(148,163,184,0.16)", border: "rgba(148,163,184,0.38)" },
    rare:   { label: "Noyob", color: "#38bdf8", bg: "rgba(56,189,248,0.16)", border: "rgba(56,189,248,0.48)" },
    epic:   { label: "Epik",  color: "#c084fc", bg: "rgba(192,132,252,0.18)", border: "rgba(192,132,252,0.52)" },
    vip:    { label: "VIP",   color: "#fbbf24", bg: "rgba(251,191,36,0.2)",  border: "rgba(251,191,36,0.62)" }
  };

  const DEFAULT_GIFTS = [
    // Romantik
    { id: "rose_1",     name: "Atirgul",        icon: "🌹", price: 10,  cat: "love", rarity: "common", desc: "Chiroyli qizil atirgul" },
    { id: "bouquet",    name: "Guldasta",       icon: "💐", price: 35,  cat: "love", rarity: "rare",   desc: "Xushbo'y gullar to'plami" },
    { id: "roses_101",  name: "101 Atirgul",    icon: "🌺", price: 120, cat: "love", rarity: "epic",   desc: "Eng nafis romantik sovg'a" },
    { id: "chocolate",  name: "Shokolad",       icon: "🍫", price: 15,  cat: "love", rarity: "common", desc: "Shirin lahzalar uchun" },
    { id: "teddy",      name: "Ayiqcha",        icon: "🧸", price: 45,  cat: "love", rarity: "rare",   desc: "Yumshoq mehr ramzi" },
    { id: "heart_box",  name: "Sevgi xati",     icon: "💌", price: 25,  cat: "love", rarity: "common", desc: "Samimiy dil izhori" },
    { id: "lips_vip",   name: "O'pich sovg'a",  icon: "💋", price: 50,  cat: "love", rarity: "rare",   desc: "Issiq salom va o'pich" },
    { id: "cupid",      name: "Yurakcha o'q",   icon: "💘", price: 90,  cat: "love", rarity: "epic",   desc: "Muhabbat belgisi" },

    // VIP & Luks
    { id: "ring_gold",  name: "Brilyant uzuk",  icon: "💍", price: 250, cat: "vip",  rarity: "vip",    desc: "Shohona olmos uzuk" },
    { id: "crown_gold", name: "Oltin toj",      icon: "👑", price: 300, cat: "vip",  rarity: "vip",    desc: "Qirol va qirolichalarga" },
    { id: "diamond",    name: "Sof olmos",      icon: "💎", price: 180, cat: "vip",  rarity: "epic",   desc: "Qimmatbaho tosh" },
    { id: "sportcar",   name: "Sportkar",       icon: "🏎️", price: 450, cat: "vip",  rarity: "vip",    desc: "Tezkor luks avtomobil" },
    { id: "yacht",      name: "Yaxta",          icon: "🛥️", price: 600, cat: "vip",  rarity: "vip",    desc: "Dengiz sayohati uchun" },
    { id: "plane",      name: "VIP samolyot",   icon: "🛩️", price: 850, cat: "vip",  rarity: "vip",    desc: "Shaxsiy havo kemasi" },
    { id: "castle",     name: "Saroy",          icon: "🏰", price: 1000,cat: "vip",  rarity: "vip",    desc: "Eng oliy qirollik sovg'asi" },
    { id: "champagne",  name: "Shampan",        icon: "🍾", price: 110, cat: "vip",  rarity: "epic",   desc: "Bayramona kayfiyat" },

    // Kafe & Shisha
    { id: "shisha_vip", name: "Shisha Mix",     icon: "💨", price: 30,  cat: "cafe", rarity: "rare",   desc: "Stol uchun maxsus shisha" },
    { id: "coffee",     name: "Kofe",           icon: "☕", price: 8,   cat: "cafe", rarity: "common", desc: "Issiq xushbo'y qahva" },
    { id: "cocktail",   name: "Kokteyl",        icon: "🍹", price: 20,  cat: "cafe", rarity: "common", desc: "Muzdek tropik ichimlik" },
    { id: "cake",       name: "Tort",           icon: "🎂", price: 40,  cat: "cafe", rarity: "rare",   desc: "Bayram dasturxoni" },
    { id: "icecream",   name: "Muzqaymoq",      icon: "🍦", price: 12,  cat: "cafe", rarity: "common", desc: "Shirin sovg'a" },
    { id: "pizza",      name: "Pitsa",          icon: "🍕", price: 25,  cat: "cafe", rarity: "common", desc: "Do'stlar bilan bo'lishing" },

    // Qiziqarli
    { id: "fireworks",  name: "Mushak",         icon: "🎆", price: 65,  cat: "fun",  rarity: "rare",   desc: "Yorqin salyut shousi" },
    { id: "mic_gold",   name: "Oltin mikrofon", icon: "🎤", price: 80,  cat: "fun",  rarity: "epic",   desc: "Stol yulduzi uchun" },
    { id: "star_lucky", name: "Omad yulduzi",   icon: "🌟", price: 55,  cat: "fun",  rarity: "rare",   desc: "Barakali tilak" },
    { id: "butterfly",  name: "Kapalak",        icon: "🦋", price: 22,  cat: "fun",  rarity: "common", desc: "Nozik go'zallik" },
    { id: "lamp",       name: "Sehrli lampa",   icon: "🪔", price: 140, cat: "fun",  rarity: "epic",   desc: "Tilaklar ijobat bo'lsin" },
    { id: "fire_boost", name: "Olov zarba",     icon: "🔥", price: 40,  cat: "fun",  rarity: "rare",   desc: "Kuchli energiya" }
  ];

  function _esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function _getState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = { currentUser: { name: "O'yinchi", hearts: 0 } });
  }

  function _getPlayers() {
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    if (Array.isArray(window.players)) return window.players;
    return [];
  }

  function _toast(msg) {
    if (typeof window.showToast === "function") try { window.showToast(msg); return; } catch (_) {}
  }

  function _loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { priceOverrides: {}, hiddenIds: [], customGifts: [], received: {} };
      const d = JSON.parse(raw);
      return {
        priceOverrides: d.priceOverrides && typeof d.priceOverrides === "object" ? d.priceOverrides : {},
        hiddenIds: Array.isArray(d.hiddenIds) ? d.hiddenIds : [],
        customGifts: Array.isArray(d.customGifts) ? d.customGifts : [],
        received: d.received && typeof d.received === "object" ? d.received : {}
      };
    } catch (_) {
      return { priceOverrides: {}, hiddenIds: [], customGifts: [], received: {} };
    }
  }

  function _saveStore(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function getCatalog(includeHidden) {
    const st = _loadStore();
    const base = [...DEFAULT_GIFTS, ...st.customGifts].map(g => {
      const ov = st.priceOverrides[g.id];
      return Object.assign({}, g, {
        price: (ov && typeof ov.price === "number") ? Math.max(0, ov.price) : Math.max(0, Number(g.price) || 0),
        name: (ov && ov.name) ? ov.name : g.name,
        hidden: st.hiddenIds.includes(g.id),
        isCustom: !DEFAULT_GIFTS.some(d => d.id === g.id)
      });
    });
    return includeHidden ? base : base.filter(g => !g.hidden);
  }

  function getReceivedFor(playerName) {
    const st = _loadStore();
    const key = String(playerName || "").trim().toLowerCase();
    return Array.isArray(st.received[key]) ? st.received[key] : [];
  }

  function _getBon() {
    const u = _getState().currentUser || {};
    return typeof u.hearts === "number" ? u.hearts : 0;
  }

  function _setBon(val) {
    const u = _getState().currentUser || {};
    u.hearts = Math.max(0, Math.floor(Number(val) || 0));
    if (typeof window.syncBalanceUI === "function") try { window.syncBalanceUI(); } catch (_) {}
    if (typeof window.scheduleSaveState === "function") try { window.scheduleSaveState(); } catch (_) {}
  }

  function _injectStyles() {
    if (document.getElementById("shishaSovgalarStyles")) return;
    const st = document.createElement("style");
    st.id = "shishaSovgalarStyles";
    st.textContent = `
      /* Do'kon modal */
      #sgf-backdrop{
        position:fixed;inset:0;z-index:9985;background:rgba(2,6,23,0.78);
        backdrop-filter:blur(7px);display:none;align-items:center;justify-content:center;padding:10px;
      }
      #sgf-backdrop.open{display:flex}
      .sgf-modal{
        width:100%;max-width:460px;max-height:86vh;display:flex;flex-direction:column;gap:9px;
        background:linear-gradient(180deg,#231144 0%,#0f172a 100%);
        border:1px solid rgba(251,191,36,0.38);border-radius:22px;padding:13px;color:#fff;
        box-shadow:0 24px 60px rgba(0,0,0,0.68);
      }
      .sgf-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .sgf-bal{
        display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;
        background:rgba(236,72,153,0.22);border:1px solid rgba(244,114,182,0.45);
        font-size:11px;font-weight:900;color:#fbcfe8;
      }
      .sgf-close{
        padding:5px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.2);
        background:rgba(30,41,59,0.75);color:#fff;font-size:11px;font-weight:800;cursor:pointer;
      }
      .sgf-target-row{display:flex;align-items:center;gap:6px}
      .sgf-select{
        flex:1;padding:7px 10px;border-radius:11px;border:1px solid rgba(255,255,255,0.18);
        background:rgba(15,23,42,0.86);color:#fff;font-size:12px;font-weight:700;outline:none;
      }
      .sgf-tabs{display:flex;gap:5px;overflow-x:auto;padding-bottom:2px}
      .sgf-tabs::-webkit-scrollbar{display:none}
      .sgf-tab{
        flex:0 0 auto;padding:6px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);
        background:rgba(30,41,59,0.72);color:#cbd5e1;font-size:11px;font-weight:800;cursor:pointer;
      }
      .sgf-tab.active{background:linear-gradient(135deg,#f59e0b,#ec4899);color:#fff;border-color:rgba(255,255,255,0.4)}
      .sgf-grid{
        display:grid;grid-template-columns:repeat(3,1fr);gap:8px;overflow-y:auto;padding:2px;max-height:54vh;
      }
      @keyframes sgfFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
      .sgf-card{
        position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
        gap:4px;padding:10px 6px 8px;border-radius:16px;text-align:center;cursor:pointer;
        transition:transform .14s ease,box-shadow .14s ease;
        background:linear-gradient(160deg,rgba(30,41,59,0.82),rgba(15,23,42,0.9));
        border:1px solid rgba(255,255,255,0.16);
      }
      .sgf-card:active{transform:scale(0.95)}
      .sgf-rar{
        position:absolute;top:5px;right:5px;font-size:8px;font-weight:900;padding:1.5px 5px;
        border-radius:999px;text-transform:uppercase;letter-spacing:0.3px;
      }
      .sgf-stage{
        width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;
        font-size:32px;background:radial-gradient(circle,rgba(255,255,255,0.14),transparent 70%);
      }
      .sgf-card:hover .sgf-stage,.sgf-card:active .sgf-stage{animation:sgfFloat .8s ease-in-out infinite}
      .sgf-name{font-size:10.5px;font-weight:800;color:#f8fafc;line-height:1.15}
      .sgf-price{
        display:inline-flex;align-items:center;gap:2px;padding:3px 8px;border-radius:999px;
        background:rgba(236,72,153,0.22);border:1px solid rgba(244,114,182,0.42);
        font-size:10px;font-weight:900;color:#fde68a;width:100%;justify-content:center;
      }

      /* Yuborishda markazdagi bayramona animatsiya */
      @keyframes sgfCelebrate {
        0%{transform:translate(-50%,-30%) scale(0.35);opacity:0}
        20%{transform:translate(-50%,-50%) scale(1.12);opacity:1}
        75%{transform:translate(-50%,-54%) scale(1);opacity:1}
        100%{transform:translate(-50%,-72%) scale(0.85);opacity:0}
      }
      #sgf-celebration{
        position:fixed;left:50%;top:48%;z-index:10050;pointer-events:none;
        display:flex;flex-direction:column;align-items:center;gap:8px;
        padding:18px 24px;border-radius:26px;text-align:center;
        background:radial-gradient(circle,rgba(251,191,36,0.28),rgba(15,23,42,0.92));
        border:2px solid rgba(251,191,36,0.68);
        box-shadow:0 20px 50px rgba(0,0,0,0.6),0 0 36px rgba(236,72,153,0.45);
        animation:sgfCelebrate 2.7s ease forwards;
      }
      #sgf-celebration .big{font-size:66px;line-height:1;filter:drop-shadow(0 0 18px rgba(251,191,36,0.75))}
      #sgf-celebration .cap{font-size:13px;font-weight:900;color:#fff;max-width:240px}
      #sgf-celebration .sub{font-size:11px;font-weight:700;color:#fde68a}

      /* Stol yonidagi qulay 🎁 tugma */
      #sgf-float-trigger{
        position:fixed;right:12px;bottom:136px;z-index:849;
        width:44px;height:44px;border-radius:999px;
        background:linear-gradient(135deg,#f59e0b,#ec4899);
        border:2px solid rgba(255,255,255,0.45);color:#fff;font-size:21px;
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 6px 18px rgba(245,158,11,0.45);cursor:pointer;
      }
      #sgf-float-trigger:active{transform:scale(0.92)}
    `;
    document.head.appendChild(st);
  }

  function _showCelebration(gift, fromName, toName) {
    _injectStyles();
    const old = document.getElementById("sgf-celebration");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "sgf-celebration";
    el.innerHTML = `
      <div class="big">${_esc(gift.icon)}</div>
      <div class="cap">${_esc(fromName)} → ${_esc(toName)}</div>
      <div class="sub">"${_esc(gift.name)}" sovg'a qilindi! ✨</div>
    `;
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 2750);
  }

  function sendGift(giftId, targetName) {
    const gift = getCatalog(true).find(g => g.id === giftId);
    if (!gift) { _toast("Sovg'a topilmadi!"); return false; }

    const gs = _getState();
    const me = gs.currentUser || { name: "O'yinchi", hearts: 0 };
    const to = String(targetName || gs.activeProfileName || me.name).trim();
    const price = Math.max(0, Number(gift.price) || 0);

    if (!gs.isAdmin && _getBon() < price) {
      _toast(`Yetarli Bon yo'q! Kerak: ${price} ♥️`);
      return false;
    }
    if (!gs.isAdmin && price > 0) _setBon(_getBon() - price);

    // Qabul qiluvchining vitrinasiga saqlash
    const st = _loadStore();
    const key = to.toLowerCase();
    if (!Array.isArray(st.received[key])) st.received[key] = [];
    st.received[key].unshift({
      giftId: gift.id,
      name: gift.name,
      icon: gift.icon,
      rarity: gift.rarity || "common",
      from: me.name || "O'yinchi",
      at: Date.now()
    });
    if (st.received[key].length > 120) st.received[key] = st.received[key].slice(0, 120);
    _saveStore(st);

    // O'yin profil recordidagi gifts sonini oshiramiz
    if (typeof window.findPlayerRecord === "function") {
      try {
        const rec = window.findPlayerRecord(to);
        if (rec) rec.gifts = (Number(rec.gifts) || 0) + 1;
      } catch (_) {}
    }

    _showCelebration(gift, me.name || "O'yinchi", to);
    const chatTxt = `🎁 ${me.name || "O'yinchi"} → ${to} ga "${gift.icon} ${gift.name}" sovg'a qildi!`;
    if (typeof window.addChatMessage === "function") {
      try { window.addChatMessage({ text: chatTxt, isSystem: true }); } catch (_) {}
    }
    if (window.ShishaOnline && typeof window.ShishaOnline.sendChatMessage === "function" && window.ShishaOnline.isConnected && window.ShishaOnline.isConnected()) {
      try { window.ShishaOnline.sendChatMessage(chatTxt, true); } catch (_) {}
    }
    if (typeof window.scheduleSaveState === "function") try { window.scheduleSaveState(); } catch (_) {}

    const balEl = document.getElementById("sgf-bal-val");
    if (balEl) balEl.textContent = String(_getBon());
    return true;
  }

  // Profil ichidagi "Sovg'alar vitrinasi" bo'limi olib tashlangan
  function _injectProfileShowcase() {
    const modal = document.getElementById("profile-modal");
    if (!modal) return;
    const old = modal.querySelector("#shisha-gift-profile-box");
    if (old) old.remove();
  }

  function _ensureShopDom() {
    _injectStyles();
    let bd = document.getElementById("sgf-backdrop");
    if (bd) return bd;
    bd = document.createElement("div");
    bd.id = "sgf-backdrop";
    bd.innerHTML = `
      <div class="sgf-modal" role="dialog" aria-label="Sovg'alar do'koni">
        <div class="sgf-head">
          <div style="font-size:15px;font-weight:900;color:#fde68a;">🎁 Sovg'alar do'koni</div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="sgf-bal">♥️ <span id="sgf-bal-val">0</span></span>
            <button type="button" class="sgf-close" id="sgf-close-btn">✕</button>
          </div>
        </div>
        <div class="sgf-target-row">
          <span style="font-size:11px;font-weight:800;color:#cbd5e1;white-space:nowrap;">Kimga:</span>
          <select id="sgf-target-sel" class="sgf-select"></select>
        </div>
        <div class="sgf-tabs" id="sgf-tabs">
          <button type="button" class="sgf-tab active" data-sgf-cat="all">Barchasi</button>
          <button type="button" class="sgf-tab" data-sgf-cat="love">Romantik</button>
          <button type="button" class="sgf-tab" data-sgf-cat="vip">VIP & Luks</button>
          <button type="button" class="sgf-tab" data-sgf-cat="cafe">Kafe & Shisha</button>
          <button type="button" class="sgf-tab" data-sgf-cat="fun">Qiziqarli</button>
        </div>
        <div class="sgf-grid" id="sgf-grid"></div>
      </div>
    `;
    document.body.appendChild(bd);

    bd.addEventListener("click", (ev) => {
      if (ev.target === bd) { closeShop(); return; }
      if (ev.target.closest("#sgf-close-btn")) { closeShop(); return; }
      const tab = ev.target.closest("[data-sgf-cat]");
      if (tab) {
        bd.querySelectorAll(".sgf-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        _renderGrid(tab.getAttribute("data-sgf-cat") || "all");
        return;
      }
      const card = ev.target.closest("[data-sgf-buy]");
      if (card) {
        const gid = card.getAttribute("data-sgf-buy");
        const sel = bd.querySelector("#sgf-target-sel");
        const target = sel ? sel.value : (_getState().currentUser || {}).name;
        if (sendGift(gid, target)) {
          closeShop();
        }
      }
    });
    return bd;
  }

  function _renderGrid(cat) {
    const grid = document.getElementById("sgf-grid");
    if (!grid) return;
    const list = getCatalog(false).filter(g => cat === "all" || g.cat === cat);
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:12px;padding:24px 0;">Bu bo'limda sovg'alar yo'q</div>`;
      return;
    }
    grid.innerHTML = list.map(g => {
      const rm = RARITY_META[g.rarity] || RARITY_META.common;
      return `
        <button type="button" class="sgf-card" data-sgf-buy="${_esc(g.id)}" style="border-color:${rm.border};" title="${_esc(g.desc || g.name)}">
          <span class="sgf-rar" style="color:${rm.color};background:${rm.bg};border:1px solid ${rm.border}">${rm.label}</span>
          <div class="sgf-stage">${_esc(g.icon)}</div>
          <div class="sgf-name">${_esc(g.name)}</div>
          <div class="sgf-price">♥️ ${Number(g.price) || 0}</div>
        </button>
      `;
    }).join("");
  }

  function openShop(targetName) {
    const bd = _ensureShopDom();
    const gs = _getState();
    const me = gs.currentUser || { name: "O'yinchi" };
    const preferred = String(targetName || gs.activeProfileName || me.name);

    // Kimga yuborish ro'yxati
    const names = new Set();
    if (preferred) names.add(preferred);
    _getPlayers().forEach(p => { if (p && p.name) names.add(p.name); });
    if (Array.isArray(window.ONLINE_PLAYERS)) {
      window.ONLINE_PLAYERS.forEach(p => { if (p && p.name) names.add(p.name); });
    }
    if (me.name) names.add(me.name);

    const sel = bd.querySelector("#sgf-target-sel");
    if (sel) {
      sel.innerHTML = Array.from(names).map(n => `<option value="${_esc(n)}" ${n === preferred ? "selected" : ""}>${_esc(n)}${n === me.name ? " (O'zim)" : ""}</option>`).join("");
    }
    const balEl = bd.querySelector("#sgf-bal-val");
    if (balEl) balEl.textContent = String(_getBon());
    bd.querySelectorAll(".sgf-tab").forEach(t => t.classList.toggle("active", t.getAttribute("data-sgf-cat") === "all"));
    _renderGrid("all");
    bd.classList.add("open");
  }

  function closeShop() {
    const bd = document.getElementById("sgf-backdrop");
    if (bd) bd.classList.remove("open");
  }

  function _ensureFloatingTrigger() {
    if (document.getElementById("sgf-float-trigger")) return;
    if (!document.getElementById("game-table")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "sgf-float-trigger";
    btn.title = "Sovg'alar do'koni";
    btn.textContent = "🎁";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openShop();
    });
    document.body.appendChild(btn);
  }

  function _installHooks() {
    if (typeof window.openProfileModal === "function" && !window.openProfileModal._sgfWrapped) {
      const origOpen = window.openProfileModal;
      const wrapped = function () {
        const res = origOpen.apply(this, arguments);
        setTimeout(() => {
          _injectProfileShowcase();
        }, 45);
        return res;
      };
      wrapped._sgfWrapped = true;
      window.openProfileModal = wrapped;
    }
  }

  function init() {
    _injectStyles();
    _ensureFloatingTrigger();
    _installHooks();
    setTimeout(() => { _installHooks(); _ensureFloatingTrigger(); }, 650);
    setTimeout(() => { _installHooks(); }, 1850);
  }

  window.ShishaGifts = {
    openShop,
    closeShop,
    sendGift,
    getCatalog,
    getReceivedFor,
    updateGift(id, patch) {
      const st = _loadStore();
      if (!st.priceOverrides[id]) st.priceOverrides[id] = {};
      if (patch.price !== undefined) st.priceOverrides[id].price = Math.max(0, Math.floor(Number(patch.price) || 0));
      if (patch.name !== undefined) st.priceOverrides[id].name = String(patch.name).trim().slice(0, 28);
      if (patch.hidden !== undefined) {
        if (patch.hidden && !st.hiddenIds.includes(id)) st.hiddenIds.push(id);
        if (!patch.hidden) st.hiddenIds = st.hiddenIds.filter(x => x !== id);
      }
      _saveStore(st);
    },
    addCustomGift(name, icon, price, cat, rarity) {
      const st = _loadStore();
      const id = "cgift_" + Date.now();
      st.customGifts.push({
        id,
        name: String(name || "Sovg'a").trim().slice(0, 28),
        icon: String(icon || "🎁").trim().slice(0, 6),
        price: Math.max(0, Math.floor(Number(price) || 50)),
        cat: ["love", "vip", "cafe", "fun"].includes(cat) ? cat : "fun",
        rarity: ["common", "rare", "epic", "vip"].includes(rarity) ? rarity : "rare",
        desc: "Admin qo'shgan sovg'a"
      });
      _saveStore(st);
      return { ok: true, id };
    },
    deleteCustomGift(id) {
      const st = _loadStore();
      st.customGifts = st.customGifts.filter(g => g.id !== id);
      delete st.priceOverrides[id];
      st.hiddenIds = st.hiddenIds.filter(x => x !== id);
      _saveStore(st);
    }
  };
  window.openSovgalarModal = openShop;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

;/* ===== js/01-core/hodisalar.js ===== */
"use strict";
// === Yagona xavfsiz event delegation (data-action click listener) ===
        // === YAGONA XAVFSIZ EVENT DELEGATION (nol inline XSS!) ===
        document.addEventListener("click", (ev) => {
            const stopEl = ev.target.closest("[data-stop-prop]");
            const el = ev.target.closest("[data-action]");
            if (!el) return;
            if (stopEl && !stopEl.contains(el)) return;
            const act = el.dataset.action;

            switch (act) {
                case "open-nav": openNavModal(el.dataset.id); break;
                case "open-admin-panel": if (GAME_STATE.isAdmin) openNavModal("admin"); break;
                case "close-admin-pin": closeAdminPinModal(); break;
                case "close-feature": closeFeatureModal(); break;
                case "open-profile": openProfileByName(el.dataset.name); break;
                case "lenta-open-profile": closeFeatureModal(); openProfileByName(el.dataset.name); break;
                case "reply-player": replyToPlayer(el.dataset.name); break;
                case "play-default-mix": triggerKlipBroadcast(GAME_CONFIG.defaultMixTrack, GAME_CONFIG.defaultMixSender, "cassette"); break;
                case "open-banner-shop": openBannerFrameShop(); break;
                case "preview-banner-frame": openBannerFramePreview(el.dataset.key); break;
                case "buy-banner-frame": buyBannerFrame(el.dataset.key); break;
                case "set-table-cat": GAME_STATE.tableFrameCat = el.dataset.cat; selectProfileTopTab(1); break;
                case "preview-table-frame": openTableFramePreview(el.dataset.key); break;
                case "buy-table-frame": buyTableFrame(el.dataset.key); break;
                case "set-nick-cat": GAME_STATE.nickFrameCat = el.dataset.cat; selectProfileTopTab(2); break;
                case "preview-nick-frame": openNickFramePreview(el.dataset.key); break;
                case "buy-nick-frame": buyNickFrame(el.dataset.key); break;
                case "open-admin-edit": openAdminEditProfileModal(el.dataset.name); break;
                case "start-kick-vote": startKickVote(el.dataset.name); break;
                case "toggle-block": togglePlayerBlock(el.dataset.name); break;
                case "confirm-gift-bon": confirmGiftBon(el.dataset.name); break;
                case "save-profile-settings": saveProfileSettings(el.dataset.name); break;
                case "send-music-to": sendMusicToPlayer(el.dataset.name, el.dataset.track); break;
                case "season-tab": GAME_STATE.activeSeasonTab = el.dataset.tab; renderSeasonModalBody(document.getElementById("feature-modal-body")); break;
                case "claim-season": claimSeasonReward(el.dataset.day, el.dataset.tab); break;
                case "exchange-spins": exchangeForSpins(); break;
                case "spin-baraban": spinBaraban(); break;
                case "rating-tab": GAME_STATE.activeRatingTab = el.dataset.tab; renderRatingModalBody(document.getElementById("feature-modal-body")); break;
                case "toggle-setting": toggleSetting(el.dataset.key); break;
                case "switch-table": switchTable(el.dataset.num); break;
                case "yt-pick": {
                    const it = _ytItems[Number(el.dataset.idx)];
                    if (it) openYtConfirm(it);
                    break;
                }
                case "yt-fav":
                    toggleYtFavorite(el.dataset.id);
                    break;
                // === ADMIN PANEL ACTIONS ===
                case "adm-tab":
                    if (!GAME_STATE.isAdmin) break;
                    GAME_STATE.activeAdminTab = el.dataset.tab;
                    renderAdminPanel(document.getElementById("feature-modal-body"));
                    break;
                case "adm-broadcast": {
                    if (!GAME_STATE.isAdmin) break;
                    const t = document.getElementById("adm-broadcast-text")?.value.trim();
                    if (!t) { showToast("Xabar matnini yozing!"); break; }
                    DataService.sendBroadcast(t);
                    const bEl = document.getElementById("adm-broadcast-text"); if (bEl) bEl.value = "";
                    showToast("E'lon yuborildi!");
                    break;
                }
                case "adm-clear-chat":
                    if (!GAME_STATE.isAdmin) break;
                    chatMessages = [];
                    renderChat();
                    showToast("Chat tozalandi");
                    break;
                case "adm-save-general":
                    if (GAME_STATE.isAdmin) saveAdminGeneralTab();
                    break;
                case "adm-add-player":
                    if (GAME_STATE.isAdmin) addNewAdminPlayer();
                    break;
                case "bon-claim-timer":
                    if (window.BonManager) window.BonManager.claimTimer();
                    break;
                case "bon-reset-timer":
                    if (window.BonManager) window.BonManager.resetTimer();
                    break;
                case "bon-claim-friday":
                    if (window.BonManager) window.BonManager.claimFriday();
                    break;
                case "bon-claim-league":
                    if (window.BonManager) window.BonManager.claimLeague();
                    break;
                case "bon-pick-pkg":
                    if (window.BonManager) window.BonManager.openPackagePrompt(Number(el.dataset.hearts) || 0, el.dataset.bonus || "", el.dataset.price || "");
                    break;
                case "bon-pick-vip":
                    if (window.BonManager) window.BonManager.openVipPrompt(el.dataset.vip || "VIP");
                    break;
                case "bon-contact-admin":
                    if (window.BonManager) window.BonManager.openAdminContact();
                    break;
                case "bon-contact-mod":
                    if (window.BonManager) window.BonManager.openModeratorContact();
                    break;
                case "adm-del-player":
                    if (GAME_STATE.isAdmin) {
                        const targetName = el.dataset.name;
                        openSafeConfirm("O'yinchini o'chirish", `"${targetName}" ni o'chirishni tasdiqlaysizmi?`, () => deleteAdminPlayer(targetName));
                    }
                    break;
                case "adm-back-players":
                    if (!GAME_STATE.isAdmin) break;
                    GAME_STATE.activeAdminTab = "players";
                    openNavModal("admin");
                    break;
                case "adm-save-player":
                    if (GAME_STATE.isAdmin) saveAdminProfileEdit(el.dataset.name);
                    break;
                case "adm-add-pkg":
                    if (!GAME_STATE.isAdmin) break;
                    PACKAGES.push({ id: "p-" + Date.now(), hearts: 500, price: "60 000 so'm", bonus: "" });
                    renderAdminEconomyTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-del-pkg":
                    if (!GAME_STATE.isAdmin) break;
                    PACKAGES.splice(Number(el.dataset.idx), 1);
                    renderAdminEconomyTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-save-pkgs":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-pkg-i]").forEach(inp => {
                        const i = Number(inp.dataset.pkgI), f = inp.dataset.pkgF;
                        if (PACKAGES[i]) PACKAGES[i][f] = f === "hearts" ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    scheduleSaveState();
                    showToast("✅ Paketlar saqlandi!");
                    break;
                case "adm-save-season":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-sf-i]").forEach(inp => {
                        const i = Number(inp.dataset.sfI), f = inp.dataset.sfF;
                        if (SEASON_FREE[i]) SEASON_FREE[i][f] = f === "amount" ? Math.max(1, Number(inp.value) || 1) : inp.value.trim();
                    });
                    document.querySelectorAll("[data-sp-i]").forEach(inp => {
                        const i = Number(inp.dataset.spI), f = inp.dataset.spF;
                        if (SEASON_PAID[i]) SEASON_PAID[i][f] = f === "amount" ? Math.max(1, Number(inp.value) || 1) : inp.value.trim();
                    });
                    scheduleSaveState();
                    showToast("✅ Sezon mukofotlari saqlandi!");
                    break;
                case "adm-add-baraban":
                    if (!GAME_STATE.isAdmin) break;
                    barabanPrizes.push({ label: "100 ♥️", type: "hearts", amount: 100, color: "#ec4899" });
                    renderAdminBarabanTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-del-baraban":
                    if (!GAME_STATE.isAdmin) break;
                    if (barabanPrizes.length <= 2) { showToast("Kamida 2 ta sektor bo'lishi shart!"); break; }
                    barabanPrizes.splice(Number(el.dataset.idx), 1);
                    renderAdminBarabanTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-save-baraban":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-br-i]").forEach(inp => {
                        const i = Number(inp.dataset.brI), f = inp.dataset.brF;
                        if (!barabanPrizes[i]) return;
                        if (f === "amount") barabanPrizes[i][f] = Math.max(1, Number(inp.value) || 1);
                        else if (f === "color") barabanPrizes[i][f] = safeHexColor(inp.value);
                        else barabanPrizes[i][f] = inp.value.trim();
                    });
                    scheduleSaveState();
                    showToast("✅ Baraban saqlandi!");
                    break;
                case "adm-add-rating-row":
                    if (!GAME_STATE.isAdmin) break;
                    if (!ratingData[el.dataset.cat]) ratingData[el.dataset.cat] = [];
                    ratingData[el.dataset.cat].push({ name: "Yangi", emoji: "⭐", score: 100 });
                    renderAdminBarabanTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-del-rating-row":
                    if (!GAME_STATE.isAdmin) break;
                    ratingData[el.dataset.cat]?.splice(Number(el.dataset.idx), 1);
                    renderAdminBarabanTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-save-rating":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-rt-cat]").forEach(inp => {
                        const cat = inp.dataset.rtCat, i = Number(inp.dataset.rtI), f = inp.dataset.rtF;
                        if (!ratingData[cat] || !ratingData[cat][i]) return;
                        ratingData[cat][i][f] = f === "score" ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    scheduleSaveState();
                    showToast("✅ Reyting saqlandi!");
                    break;
                case "adm-save-frames":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-bf-i]").forEach(inp => {
                        const i = Number(inp.dataset.bfI), f = inp.dataset.bfF;
                        if (!BANNER_FRAMES[i]) return;
                        BANNER_FRAMES[i][f] = (f === "price" || f === "days") ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    document.querySelectorAll("[data-tf-i]").forEach(inp => {
                        const i = Number(inp.dataset.tfI), f = inp.dataset.tfF;
                        if (!TABLE_FRAMES[i]) return;
                        TABLE_FRAMES[i][f] = f === "price" ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    document.querySelectorAll("[data-nf-i]").forEach(inp => {
                        const i = Number(inp.dataset.nfI), f = inp.dataset.nfF;
                        if (!NICK_FRAMES[i]) return;
                        NICK_FRAMES[i][f] = f === "price" ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    scheduleSaveState();
                    syncAllFramesEverywhere();
                    showToast("✅ Barcha ramkalar yangilandi!");
                    break;
                case "adm-add-yt":
                    if (!GAME_STATE.isAdmin) break;
                    YT_POPULAR_TRACKS.push({ id: "dQw4w9WgXcQ", title: "Yangi trek", duration: "03:00" });
                    renderAdminFramesTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-del-yt":
                    if (!GAME_STATE.isAdmin) break;
                    YT_POPULAR_TRACKS.splice(Number(el.dataset.idx), 1);
                    renderAdminFramesTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-save-yt": {
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-yt-i]").forEach(inp => {
                        const i = Number(inp.dataset.ytI), f = inp.dataset.ytF;
                        if (YT_POPULAR_TRACKS[i]) YT_POPULAR_TRACKS[i][f] = inp.value.trim();
                    });
                    const mt = document.getElementById("adm-music-tracks");
                    if (mt) GAME_CONFIG.musicTracks = mt.value.split("\n").map(s => s.trim()).filter(Boolean);
                    scheduleSaveState();
                    showToast("✅ YouTube & Muzika saqlandi!");
                    break;
                }
                case "adm-change-pin": {
                    if (!GAME_STATE.isAdmin) break;
                    const oldP = document.getElementById("adm-pin-old")?.value.trim() || "";
                    const newP = document.getElementById("adm-pin-new")?.value.trim() || "";
                    if (!verifyAdminPin(oldP)) { showToast("Amaldagi PIN noto'g'ri!"); break; }
                    if (!/^\d{4,12}$/.test(newP)) { showToast("Yangi PIN 4–12 raqamdan iborat bo'lsin!"); break; }
                    GAME_CONFIG.adminPinHash = sha256Hex(ADMIN_SALT + newP);
                    saveGameStateNow();
                    showToast("✅ Admin PIN muvaffaqiyatli o'zgartirildi!");
                    break;
                }
                case "adm-export-json":
                    if (GAME_STATE.isAdmin) exportAdminJson();
                    break;
                case "adm-import-json":
                    if (GAME_STATE.isAdmin) document.getElementById("admin-import-file")?.click();
                    break;
                case "adm-logout":
                    logoutAdminMode();
                    break;
                case "adm-factory-reset":
                    if (!GAME_STATE.isAdmin) break;
                    openSafeConfirm("Standart holatga qaytarish", "Barcha o'zgarishlar o'chib, standart holatga qaytadi. Davom etasizmi?", () => {
                        try {
                            localStorage.removeItem(DB_KEY);
                            localStorage.removeItem("shisha_v19_bon_guard");
                        } catch (_) {}
                        location.reload();
                    });
                    break;
            }
        });

;/* ===== js/18-onlayn/onlayn-config.js ===== */
"use strict";
// ============================================================================
// === SHISHA-GAME: ONLAYN SOZLAMALAR (js/18-onlayn/onlayn-config.js) ===
// GitHub'ga yuklashda `js/18-onlayn/onlayn-config.js` nomida saqlang.
// ============================================================================

window.ONLINE_CONFIG = {
    // Onlayn rejimni yoqish
    ENABLED: true,

    // Supabase -> Settings -> API Keys dan olingan Project URL va publishable/anon kalit
    // MUHIM: service_role (secret) kalitini HECH QACHON bu yerga qo'ymang!
    SUPABASE_URL: "https://aenlfqeuafzprpmpxyvq.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_k4DcsUU3r34QAt3WMzVWmg_U4S4Lqxn",

    // Admin (ID 1) sozlamalari (@ belgisiz!)
    ADMIN_TG_USERNAME: "Jm_1415",
    // Xavfsizlik uchun o'zingizning raqamli Telegram ID raqamingizni shu yerga qo'shing:
    // Masalan: [123456789]
    ADMIN_TG_IDS: [],

    // Test paytida false tursin (brauzerda ham sinash mumkin).
    // Hamma uchun faqat Telegram bot orqali ochayotganda true qiling!
    REQUIRE_TELEGRAM: false,

    // Oddiy brauzerda test qilganda vaqtinchalik mehmon ID yaratish
    ALLOW_GUEST_BROWSER_TEST: true,

    // Asosiy stol, maksimal o'rinlar va shaxsiy stol oylik narxi (Bon)
    DEFAULT_TABLE: 1,
    MAX_SEATS: 12,
    DEFAULT_TABLE_PRICE_BON: 10000,

    // Onlayn signal (Heartbeat) va zaxira yangilash oralig'i (soniya)
    HEARTBEAT_SEC: 25,
    POLL_FALLBACK_SEC: 12
};

;/* ===== js/18-onlayn/onlayn-ulanish.js ===== */
"use strict";
// ============================================================================
// === SHISHA-GAME: SUPABASE + REALTIME ONLAYN MODUL (v2.2 — auth_key export fix) ===
// GitHub'ga yuklashda `js/18-onlayn/onlayn-ulanish.js` nomida saqlang.
// Tuzatishlar:
//   - _authKey endi window.__SHISHA_AUTH_KEY va window.ShishaOnline.getAuthKey() orqali eksport qilinadi
//   - _applyCurrentUser endi DB da hearts=0 bo'lsa lokal balansni (7000+) 0 ga tushirmaydi
//   - _setCurrentTablePlayers / _rebuildOnlinePlayers o'z avataridagi hearts=0 ni lokal qiymat bilan moslaydi
//   - syncProfilePatch endi { ok: true, player } / { ok: false, error } qaytaradi (profil-realtime-sync.js bilan mos)
//   - Offline/fallback rejimda hearts: 0 va spins: 5 qattiq yozilmaydi
//   - switchTable endi har doim aniq natija ({ ok, full, busy, error }) qaytaradi
//   - Presence va DB ma'lumotlari miltillamasdan birlashtiriladi (mehmonlar urishmaydi)
//   - Polling paytida eski stol ma'lumoti yangi stolni bosib yubormaydi
//   - Blok, do'st va .winner-ring kabi lokal holatlar yangilanishda o'chib ketmaydi
//   - kick_vote kabi real-vaqt voqealar uchun broadcastEvent / onTableEvent qo'shildi
//   - pagehide / visibilitychange orqali chiqish va darhol yangilanish qo'shildi
//   - syncProfilePatch endi _trackPresence() ni darhol yangilaydi
//   - Base64 (<= 250KB) va https:// avatarlar to'g'ri qo'llab-quvvatlanadi
// ============================================================================

(function () {
    const SEAT_POSITIONS = [
        { x: 15, y: 17, angle: 315 },
        { x: 38, y: 12, angle: 342 },
        { x: 62, y: 12, angle: 18 },
        { x: 85, y: 17, angle: 45 },
        { x: 90, y: 39, angle: 76 },
        { x: 90, y: 61, angle: 104 },
        { x: 85, y: 83, angle: 135 },
        { x: 62, y: 88, angle: 162 },
        { x: 38, y: 88, angle: 198 },
        { x: 15, y: 83, angle: 225 },
        { x: 10, y: 61, angle: 256 },
        { x: 10, y: 39, angle: 284 }
    ];

    const AVATAR_COLORS = [
        "from-pink-500 to-rose-500",
        "from-blue-500 to-cyan-500",
        "from-fuchsia-500 to-purple-500",
        "from-amber-500 to-orange-500",
        "from-emerald-500 to-teal-600",
        "from-violet-500 to-purple-600",
        "from-sky-500 to-indigo-600",
        "from-rose-400 to-pink-600"
    ];

    const GUEST_KEY_STORAGE = "shisha_v19_guest_auth_key";
    const GUEST_NAME_STORAGE = "shisha_v19_guest_name";
    const MAX_SEEN_MSG_IDS = 500;
    const KICK_COOLDOWN_MS = 120 * 1000;

    const CFG = window.ONLINE_CONFIG || {};
    let _sb = null;
    let _authKey = "";
    let _tgUser = null;
    let _tgInitData = "";
    let _initializing = false;
    let _started = false;
    let _registered = false;
    let _presenceChannel = null;
    let _tableChannel = null;
    let _activeChannelTable = 0;
    let _hbTimer = null;
    let _pollTimer = null;
    let _seenMsgIds = new Set();
    let _switchingTable = false;
    let _chatHooked = false;
    let _lifecycleBound = false;
    let _lentaBridgeBound = false;
    let _lastRefreshAt = 0;
    let _tableReqSeq = 0;
    let _msgReqSeq = 0;
    let _leavingSent = false;

    // DB va Presence qatlamlari alohida saqlanadi (miltillashni to'xtatish uchun)
    let _dbOnlineRows = [];
    let _presenceRows = [];

    // Boshqa modullar (chiqarish-va-blok.js va b.) obuna bo'ladigan jadval voqealari
    const _customEventHandlers = Object.create(null);

    function _getConfig() {
        return window.ONLINE_CONFIG || CFG;
    }

    function _getSb() {
        if (_sb) return _sb;
        if (window.sb && typeof window.sb.rpc === "function") {
            _sb = window.sb;
            return _sb;
        }
        const c = _getConfig();
        const url = String(c.SUPABASE_URL || "").trim();
        const key = String(c.SUPABASE_ANON_KEY || "").trim();
        if (!url || !key) return null;
        if (window.supabase && typeof window.supabase.createClient === "function") {
            try {
                _sb = window.supabase.createClient(url, key, {
                    realtime: { params: { eventsPerSecond: 10 } }
                });
                window.sb = _sb;
                return _sb;
            } catch (e) {
                console.warn("Supabase createClient xatosi:", e);
                return null;
            }
        }
        return null;
    }

    // Darhol window.sb ni tayyorlab qo'yamiz (bon-config-va-ui.js ham shuni oladi)
    _getSb();

    function _readTgUser() {
        try {
            const wa = window.Telegram && window.Telegram.WebApp;
            if (!wa) return null;
            try { wa.ready(); } catch (_) {}
            try { wa.expand(); } catch (_) {}
            _tgInitData = String(wa.initData || "");
            const u = wa.initDataUnsafe && wa.initDataUnsafe.user;
            return (u && u.id) ? u : null;
        } catch (_) {
            return null;
        }
    }

    function _isLocalAdminUsername(tgUser) {
        if (!tgUser) return false;
        const c = _getConfig();
        const allowIds = Array.isArray(c.ADMIN_TG_IDS) ? c.ADMIN_TG_IDS.map(String) : [];
        if (allowIds.length > 0 && allowIds.includes(String(tgUser.id))) return true;
        const targetUn = String(c.ADMIN_TG_USERNAME || "Jm_1415").replace(/^@+/, "").trim().toLowerCase();
        const myUn = String(tgUser.username || "").replace(/^@+/, "").trim().toLowerCase();
        return Boolean(targetUn && myUn && myUn === targetUn);
    }

    function _getOrCreateGuestKey() {
        try {
            let k = localStorage.getItem(GUEST_KEY_STORAGE);
            if (k && k.length >= 10) return k;
            const rand = (window.crypto && crypto.randomUUID)
                ? crypto.randomUUID()
                : (Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 12));
            k = "guest:" + rand;
            localStorage.setItem(GUEST_KEY_STORAGE, k);
            return k;
        } catch (_) {
            return "guest:" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
        }
    }

    function _getGuestDisplayName() {
        try {
            let n = localStorage.getItem(GUEST_NAME_STORAGE);
            if (n) return n;
            const num = Math.floor(100 + Math.random() * 899);
            n = "Mehmon " + num;
            localStorage.setItem(GUEST_NAME_STORAGE, n);
            return n;
        } catch (_) {
            return "O'yinchi";
        }
    }

    function _pickSeatCoord(seatSlot, idx) {
        const s = Number(seatSlot);
        const posIdx = (Number.isFinite(s) && s >= 1 && s <= 12) ? (s - 1) : (Math.max(0, Number(idx) || 0) % SEAT_POSITIONS.length);
        return SEAT_POSITIONS[posIdx];
    }

    function _pickColor(pid, rawColor) {
        if (rawColor && String(rawColor).startsWith("from-")) return rawColor;
        const n = Math.abs(Number(pid) || 0);
        return AVATAR_COLORS[n % AVATAR_COLORS.length];
    }

    function _safeAvatar(url, forPresence) {
        const u = String(url || "").trim();
        if (!u) return "";
        if (/^https:\/\/[^\s<>"']+$/i.test(u) && u.length <= 1000) return u;
        if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(u)) {
            if (!forPresence && u.length <= 250000) return u;
            if (forPresence && u.length <= 120000) return u;
        }
        return "";
    }

    function _playerIdentityKey(rowOrPlayer) {
        if (!rowOrPlayer) return "";
        const pid = Number(rowOrPlayer.player_id || rowOrPlayer.pid || 0);
        if (pid > 0) return "pid:" + pid;
        const id = String(rowOrPlayer.id || "").trim();
        if (id && id !== "guest" && id !== "me") return "id:" + id;
        const ak = String(rowOrPlayer.presence_key || rowOrPlayer.auth_key || "").trim();
        if (ak) return "pk:" + ak;
        const name = String(rowOrPlayer.name || "").trim().toLowerCase();
        return name ? ("name:" + name) : "";
    }

    function _getBlockedFlag(mapped) {
        try {
            if (typeof window.isPlayerBlocked === "function") {
                return Boolean(window.isPlayerBlocked(mapped));
            }
        } catch (_) {}
        return false;
    }

    function _isKickedFromTable(tableNum, rowOrPlayer) {
        const gs = window.GAME_STATE;
        if (!gs || !gs.kickedFromTable) return false;
        const map = gs.kickedFromTable[String(Number(tableNum) || 1)];
        if (!map || typeof map !== "object") return false;
        const now = Date.now();
        const pid = Number(rowOrPlayer.player_id || rowOrPlayer.pid || 0);
        const id = String(rowOrPlayer.id || (pid > 0 ? "p-" + pid : ""));
        const checks = [];
        if (pid > 0) checks.push("pid:" + pid);
        if (id) checks.push("id:" + id);
        for (const k of checks) {
            if (Number(map[k]) > now) return true;
            if (map[k] && Number(map[k]) <= now) delete map[k];
        }
        return false;
    }

    function _markKickedOnTable(tableNum, targetPid, targetId, durationMs) {
        if (typeof GAME_STATE === "undefined" || !GAME_STATE) return;
        if (!GAME_STATE.kickedFromTable || typeof GAME_STATE.kickedFromTable !== "object") {
            GAME_STATE.kickedFromTable = {};
        }
        const tk = String(Number(tableNum) || Number(GAME_STATE.activeTable) || 1);
        if (!GAME_STATE.kickedFromTable[tk]) GAME_STATE.kickedFromTable[tk] = {};
        const until = Date.now() + (Number(durationMs) || KICK_COOLDOWN_MS);
        const pid = Number(targetPid) || 0;
        if (pid > 0) GAME_STATE.kickedFromTable[tk]["pid:" + pid] = until;
        if (targetId) GAME_STATE.kickedFromTable[tk]["id:" + String(targetId)] = until;
    }

    function _syncLocalBalancesToSelf(p) {
        if (!p || typeof GAME_STATE === "undefined" || !GAME_STATE || !GAME_STATE.currentUser) return;
        const me = GAME_STATE.currentUser;
        const mePid = Number(me.pid) || 0;
        const meId = String(me.id || "");
        const isMe = (mePid > 0 && Number(p.pid) === mePid) || (meId && String(p.id) === meId);
        if (!isMe) return;
        if ((Number(p.hearts) || 0) === 0 && (Number(me.hearts) || 0) > 0) p.hearts = Number(me.hearts);
        if ((Number(p.gifts) || 0) === 0 && (Number(me.gifts) || 0) > 0) p.gifts = Number(me.gifts);
        if ((Number(p.wins) || 0) === 0 && (Number(me.wins) || 0) > 0) p.wins = Number(me.wins);
        if ((Number(p.likes555) || 0) === 0 && (Number(me.likes555) || 0) > 0) p.likes555 = Number(me.likes555);
    }

    function _mapDbPlayer(row, idx) {
        const pid = Number(row.player_id || row.pid || 0);
        const slot = Number(row.seat_slot || 0) || null;
        const coord = _pickSeatCoord(slot, idx);
        const stats = (row.stats_json && typeof row.stats_json === "object") ? row.stats_json : {};
        const avatarUrl = _safeAvatar(row.avatar_url || row.customAvatar, false);
        const name = String(row.name || "O'yinchi").trim() || "O'yinchi";
        const idVal = pid > 0 ? ("p-" + pid) : String(row.id || row.presence_key || ("guest-" + idx));
        const banner = avatarUrl || ("https://placehold.co/640x420/261248/f472b6?text=" + encodeURIComponent("ID " + (pid || "")));
        const raw = {
            id: idVal,
            pid: pid,
            username: String(row.tg_username || row.username || ""),
            role: String(row.role || "user"),
            name: name,
            emoji: String(row.emoji || "🙂"),
            gender: String(row.gender || "Erkak"),
            age: Number(row.age) || 20,
            country: String(row.country || "O'zbekiston"),
            city: String(row.city || ""),
            color: _pickColor(pid, row.color),
            x: coord.x,
            y: coord.y,
            angle: coord.angle,
            seatSlot: slot,
            tableNum: Number(row.table_num || row.tableNum || (window.GAME_STATE && GAME_STATE.activeTable) || 1),
            customAvatar: avatarUrl,
            banner: banner,
            hearts: Number(row.hearts) || 0,
            barabanSpins: Number(row.spins) || 0,
            vip: Boolean(row.vip),
            top: Boolean(row.top),
            level: Number(row.level) || 1,
            statusBadge: String(row.status_badge || (pid === 1 ? "⭐ ID 1" : "🆕 Yangi")),
            quote: String(row.quote || ""),
            bio: String(row.bio || ""),
            tableFrame: String(row.table_frame || row.tableFrame || "none"),
            nickFrame: String(row.nick_frame || row.nickFrame || "none"),
            bannerFrameKey: String(row.banner_frame_key || "default_lux"),
            uxajFrame: String(row.uxaj_frame || row.uxajFrame || "none"),
            ownedUxajFrames: Array.isArray(row.ownedUxajFrames) ? row.ownedUxajFrames : ["none"],
            likes555: Number(stats.uxaj || row.likes555) || 0,
            gifts: Number(row.gifts) || 0,
            wins: Number(row.wins) || 0,
            rank: Number(row.rank) || 0,
            collection: String(row.collection || "0/12 buyum"),
            isFriend: Boolean(row.isFriend),
            isBlocked: Boolean(row.isBlocked),
            uxajHolder: row.uxajHolder || null,
            uxajEmpty: row.uxajEmpty !== undefined ? Boolean(row.uxajEmpty) : true,
            uxajLocked: Boolean(row.uxajLocked),
            kissBlocked: Boolean(row.kissBlocked),
            friends: Array.isArray(row.friends) ? row.friends : [],
            history: Array.isArray(row.history) ? row.history : [],
            gallery: Array.isArray(row.gallery) ? row.gallery : [],
            inventory: (row.inventory && typeof row.inventory === "object") ? row.inventory : {},
            isOnline: row.is_online !== false,
            stsMetrics: {
                kiss: Number(stats.kiss || (row.stsMetrics && row.stsMetrics.kiss)) || 0,
                kissRank: 0,
                music: Number(stats.music || (row.stsMetrics && row.stsMetrics.music)) || 0,
                musicRank: 0,
                smile: Number(stats.smile || (row.stsMetrics && row.stsMetrics.smile)) || 0,
                smileRank: 0,
                kick: Number(stats.kick || (row.stsMetrics && row.stsMetrics.kick)) || 0,
                kickRank: 0
            }
        };
        const out = (typeof normalizePlayer === "function")
            ? Object.assign({}, raw, normalizePlayer(raw, idx), {
                id: raw.id,
                pid: raw.pid,
                x: raw.x,
                y: raw.y,
                angle: raw.angle,
                seatSlot: raw.seatSlot,
                tableNum: raw.tableNum,
                role: raw.role,
                username: raw.username,
                customAvatar: raw.customAvatar,
                isOnline: raw.isOnline
            })
            : raw;
        // Sotib olingan ramkalar serverdan (muddati o'tgani o'chadi)
        const fr = (row.frames && typeof row.frames === "object") ? row.frames : {};
        Object.assign(out, fr);
        if (row.custom_avatar) out.customAvatar = row.custom_avatar;
        UNIFIED_FRAME_CATS.forEach(c => {
            if (fr[c.expField] && Number(fr[c.expField]) < Date.now()) {
                out[c.field] = c.id === "banner" ? "default_lux" : "none";
                out[c.expField] = 0;
            }
        });
        if (_getBlockedFlag(out)) out.isBlocked = true;
        return out;
    }

    function _applyCurrentUser(mapped, isServerAdmin) {
        if (typeof GAME_STATE === "undefined" || !GAME_STATE) return;
        const prev = GAME_STATE.currentUser || {};
        const prevPid = Number(prev.pid) || 0;
        const nextPid = Number(mapped.pid) || 0;
        const sameOrBinding = (!prevPid || !nextPid || prevPid === nextPid);

        const prevHearts = Math.max(0, Math.floor(Number(prev.hearts) || 0));
        const dbHearts = Math.max(0, Math.floor(Number(mapped.hearts) || 0));
        const keepHearts = (sameOrBinding && dbHearts === 0 && prevHearts > 0) ? prevHearts : dbHearts;
        if (sameOrBinding && dbHearts === 0 && prevHearts > 0) {
            window.__SHISHA_DB_HEARTS_ZERO = true;
        }

        const prevGifts = Math.max(0, Math.floor(Number(prev.gifts) || 0));
        const dbGifts = Math.max(0, Math.floor(Number(mapped.gifts) || 0));
        const prevWins = Math.max(0, Math.floor(Number(prev.wins) || 0));
        const dbWins = Math.max(0, Math.floor(Number(mapped.wins) || 0));
        const prevLikes = Math.max(0, Math.floor(Number(prev.likes555) || 0));
        const dbLikes = Math.max(0, Math.floor(Number(mapped.likes555) || 0));

        GAME_STATE.currentUser = Object.assign({}, prev, mapped, {
            hearts: keepHearts,
            gifts: (sameOrBinding && dbGifts === 0 && prevGifts > 0) ? prevGifts : dbGifts,
            wins: (sameOrBinding && dbWins === 0 && prevWins > 0) ? prevWins : dbWins,
            likes555: (sameOrBinding && dbLikes === 0 && prevLikes > 0) ? prevLikes : dbLikes,
            inventory: prev.inventory || mapped.inventory || {},
            friends: Array.isArray(prev.friends) ? prev.friends : [],
            history: Array.isArray(prev.history) ? prev.history : [],
            gallery: Array.isArray(prev.gallery) ? prev.gallery : []
        });
        GAME_STATE.isAdmin = Boolean(isServerAdmin);
        window.IS_ADMIN = Boolean(isServerAdmin);
        window.CURRENT_USER = GAME_STATE.currentUser;
        if (mapped.tableNum >= 1 && mapped.tableNum <= 99) {
            GAME_STATE.activeTable = mapped.tableNum;
        }
        try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
        try { if (typeof applyGlobalConfigUI === "function") applyGlobalConfigUI(); } catch (_) {}
        try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
        try { if (typeof updateHeaderTableBadge === "function") updateHeaderTableBadge(GAME_STATE.activeTable); } catch (_) {}
    }

    // DB va Presence qatlamlarini miltillamasdan birlashtirish
    function _rebuildOnlinePlayers() {
        const merged = new Map();

        // 1) DB dan kelgan to'liq profillar (bazaviy haqiqat)
        _dbOnlineRows.forEach((row, idx) => {
            const key = _playerIdentityKey(row);
            if (!key) return;
            const mapped = _mapDbPlayer(row, idx);
            _syncLocalBalancesToSelf(mapped);
            merged.set(key, mapped);
        });

        // 2) Realtime Presence dan kelgan jonli ma'lumotlar (ustiga birlashtiramiz)
        _presenceRows.forEach((entry, idx) => {
            const key = _playerIdentityKey(entry);
            if (!key) return;
            const prev = merged.get(key);
            if (prev) {
                const liveTable = Number(entry.table_num || entry.tableNum);
                const liveSlot = Number(entry.seat_slot || entry.seatSlot);
                if (Number.isFinite(liveTable) && liveTable >= 1 && liveTable <= 99) prev.tableNum = liveTable;
                if (Number.isFinite(liveSlot) && liveSlot >= 1 && liveSlot <= 12) prev.seatSlot = liveSlot;
                if (entry.name) prev.name = String(entry.name);
                if (entry.emoji) prev.emoji = String(entry.emoji);
                if (entry.gender) prev.gender = String(entry.gender);
                if (entry.table_frame) prev.tableFrame = String(entry.table_frame);
                if (entry.nick_frame) prev.nickFrame = String(entry.nick_frame);
                const liveAv = _safeAvatar(entry.avatar_url, false);
                if (liveAv) prev.customAvatar = liveAv;
                prev.isOnline = true;
                _syncLocalBalancesToSelf(prev);
            } else {
                const mapped = _mapDbPlayer(entry, _dbOnlineRows.length + idx);
                _syncLocalBalancesToSelf(mapped);
                merged.set(key, mapped);
            }
        });

        const list = Array.from(merged.values());
        window.ONLINE_PLAYERS = list;
        if (typeof GAME_STATE !== "undefined" && GAME_STATE) {
            const tablesMap = {};
            for (const p of list) {
                const t = Number(p.tableNum) || 1;
                if (!tablesMap[t]) tablesMap[t] = { players: [] };
                tablesMap[t].players.push(p);
            }
            GAME_STATE.tables = tablesMap;
        }
    }

    function _mergeWithExistingPlayer(nextP, existingMap) {
        const key = _playerIdentityKey(nextP);
        const prev = key ? existingMap.get(key) : null;
        if (prev) {
            nextP.isFriend = Boolean(prev.isFriend || nextP.isFriend);
            nextP.isBlocked = Boolean(prev.isBlocked || nextP.isBlocked || _getBlockedFlag(nextP));
            nextP.uxajHolder = prev.uxajHolder != null ? prev.uxajHolder : nextP.uxajHolder;
            nextP.uxajEmpty = prev.uxajEmpty !== undefined ? prev.uxajEmpty : nextP.uxajEmpty;
            nextP.uxajLocked = Boolean(prev.uxajLocked || nextP.uxajLocked);
            if (prev.uxajFrame && prev.uxajFrame !== "none" && (!nextP.uxajFrame || nextP.uxajFrame === "none")) nextP.uxajFrame = prev.uxajFrame;
            if (Array.isArray(prev.ownedUxajFrames) && prev.ownedUxajFrames.length > 1) nextP.ownedUxajFrames = Array.from(new Set([...(nextP.ownedUxajFrames || ["none"]), ...prev.ownedUxajFrames]));
            nextP.kissBlocked = Boolean(prev.kissBlocked || nextP.kissBlocked);
            if (!nextP.customAvatar && prev.customAvatar && !String(prev.customAvatar).startsWith("https://placehold.co")) {
                nextP.customAvatar = prev.customAvatar;
            }
            if (Array.isArray(prev.friends) && prev.friends.length && !nextP.friends.length) nextP.friends = prev.friends;
            if (Array.isArray(prev.history) && prev.history.length && !nextP.history.length) nextP.history = prev.history;
            if (Array.isArray(prev.gallery) && prev.gallery.length && !nextP.gallery.length) nextP.gallery = prev.gallery;
            if (prev.stsMetrics && nextP.stsMetrics) {
                nextP.stsMetrics.kiss = Math.max(Number(nextP.stsMetrics.kiss) || 0, Number(prev.stsMetrics.kiss) || 0);
                nextP.stsMetrics.music = Math.max(Number(nextP.stsMetrics.music) || 0, Number(prev.stsMetrics.music) || 0);
                nextP.stsMetrics.smile = Math.max(Number(nextP.stsMetrics.smile) || 0, Number(prev.stsMetrics.smile) || 0);
                nextP.stsMetrics.kick = Math.max(Number(nextP.stsMetrics.kick) || 0, Number(prev.stsMetrics.kick) || 0);
            }
        } else if (_getBlockedFlag(nextP)) {
            nextP.isBlocked = true;
        }
        return nextP;
    }

    function _setCurrentTablePlayers(rows, tableNumOverride) {
        const activeT = Number(tableNumOverride || (window.GAME_STATE && GAME_STATE.activeTable) || 1);
        const targetArr = (typeof players !== "undefined" && Array.isArray(players))
            ? players
            : (Array.isArray(window.players) ? window.players : []);

        const existingMap = new Map();
        targetArr.forEach(p => {
            const k = _playerIdentityKey(p);
            if (k) existingMap.set(k, p);
        });

        const me = (window.GAME_STATE && GAME_STATE.currentUser) || {};
        const mePid = Number(me.pid) || 0;
        const meId = String(me.id || "");

        const mapped = (Array.isArray(rows) ? rows : [])
            .map((r, i) => _mergeWithExistingPlayer(_mapDbPlayer(r, i), existingMap))
            .filter(p => {
                const isMe = (mePid > 0 && Number(p.pid) === mePid) || (meId && String(p.id) === meId);
                if (isMe) {
                    _syncLocalBalancesToSelf(p);
                    return true;
                }
                return !_isKickedFromTable(activeT, p);
            });

        if (typeof players !== "undefined" && Array.isArray(players)) {
            players.length = 0;
            for (const p of mapped) players.push(p);
            window.players = players;
        } else {
            window.players = mapped.slice();
        }
        try { if (typeof renderPlayers === "function") renderPlayers(); } catch (_) {}
    }

    function _appendServerMessage(msg) {
        if (!msg) return;
        const mid = msg.id != null ? String(msg.id) : "";
        if (mid && _seenMsgIds.has(mid)) return;
        if (mid) {
            _seenMsgIds.add(mid);
            if (_seenMsgIds.size > MAX_SEEN_MSG_IDS) {
                const first = _seenMsgIds.values().next().value;
                if (first !== undefined) _seenMsgIds.delete(first);
            }
        }
        const item = {
            id: mid,
            sender: String(msg.sender_name || msg.sender || "O'yinchi"),
            emoji: String(msg.emoji || "💬"),
            color: String(msg.color || "from-violet-500 to-purple-600"),
            text: String(msg.text || ""),
            isSystem: Boolean(msg.is_system || msg.isSystem),
            playerId: msg.player_id || null
        };
        if (!item.text) return;
        if (!item.isSystem && typeof window.isPlayerBlocked === "function") {
            if (window.isPlayerBlocked({ pid: item.playerId, name: item.sender })) return;
        }
        if (typeof addChatMessage === "function") {
            addChatMessage(item);
        } else if (typeof chatMessages !== "undefined" && Array.isArray(chatMessages)) {
            chatMessages.push(item);
            if (typeof renderChat === "function") renderChat();
        }
    }

    function _clearChatForTable() {
        _seenMsgIds = new Set();
        if (typeof chatMessages !== "undefined" && Array.isArray(chatMessages)) {
            chatMessages.length = 0;
        }
        try { if (typeof renderChat === "function") renderChat(); } catch (_) {}
    }

    function _showGate(show) {
        const gate = document.getElementById("tg-only-gate");
        if (gate) gate.style.display = show ? "flex" : "none";
    }

    async function refreshTablePlayers(tableNum) {
        const sb = _getSb();
        if (!sb) return false;
        const t = Number(tableNum || (window.GAME_STATE && GAME_STATE.activeTable) || 1);
        const seq = ++_tableReqSeq;
        try {
            const { data, error } = await sb.rpc("shisha_get_table_players", { p_table_num: t });
            if (seq !== _tableReqSeq) return false;
            const currentT = Number((window.GAME_STATE && GAME_STATE.activeTable) || t);
            if (t !== currentT) return false;
            if (!error && Array.isArray(data)) {
                _lastRefreshAt = Date.now();
                _setCurrentTablePlayers(data, t);
                return true;
            }
        } catch (e) {
            console.warn("Table players load error:", e);
        }
        return false;
    }

    async function refreshAllOnline() {
        const sb = _getSb();
        if (!sb) return false;
        try {
            const { data, error } = await sb.rpc("shisha_get_all_online");
            if (!error && Array.isArray(data)) {
                _lastRefreshAt = Date.now();
                _dbOnlineRows = data;
                _rebuildOnlinePlayers();
                return true;
            }
        } catch (_) {}
        return false;
    }

    async function refreshTableMessages(tableNum) {
        const sb = _getSb();
        if (!sb) return false;
        const t = Number(tableNum || (window.GAME_STATE && GAME_STATE.activeTable) || 1);
        const seq = ++_msgReqSeq;
        try {
            const { data, error } = await sb.rpc("shisha_get_messages", { p_table_num: t, p_limit: 24 });
            if (seq !== _msgReqSeq) return false;
            const currentT = Number((window.GAME_STATE && GAME_STATE.activeTable) || t);
            if (t !== currentT) return false;
            if (!error && Array.isArray(data)) {
                _clearChatForTable();
                for (const m of data) _appendServerMessage(m);
                return true;
            }
        } catch (_) {}
        return false;
    }

    function _getPresenceKey() {
        const me = (window.GAME_STATE && window.GAME_STATE.currentUser) || {};
        if (Number(me.pid) > 0) return "pid:" + Number(me.pid);
        if (me.id && me.id !== "guest" && me.id !== "me") return "id:" + String(me.id);
        return "tmp:" + Math.random().toString(36).slice(2, 10);
    }

    function _mergePresenceState() {
        if (!_presenceChannel) return;
        try {
            const st = _presenceChannel.presenceState();
            const list = [];
            const seen = new Set();
            Object.keys(st).forEach(k => {
                (st[k] || []).forEach(entry => {
                    const normalized = Object.assign({}, entry, { presence_key: k });
                    const idKey = _playerIdentityKey(normalized) || k;
                    if (seen.has(idKey)) return;
                    seen.add(idKey);
                    list.push(normalized);
                });
            });
            _presenceRows = list;
            _rebuildOnlinePlayers();
        } catch (_) {}
    }

    function _setupGlobalPresence() {
        const sb = _getSb();
        if (!sb || _presenceChannel) return;
        const presenceKey = _getPresenceKey();
        _presenceChannel = sb.channel("shisha-online-all", {
            config: { presence: { key: presenceKey } }
        });
        _presenceChannel
            .on("presence", { event: "sync" }, _mergePresenceState)
            .on("presence", { event: "join" }, _mergePresenceState)
            .on("presence", { event: "leave" }, _mergePresenceState)
            .subscribe(async (status) => {
                if (status === "SUBSCRIBED") {
                    await _trackPresence();
                }
            });
    }

    async function _trackPresence() {
        if (!_presenceChannel || typeof GAME_STATE === "undefined" || !GAME_STATE.currentUser) return;
        const u = GAME_STATE.currentUser;
        try {
            await _presenceChannel.track({
                player_id: Number(u.pid) || 0,
                id: String(u.id || ""),
                presence_key: _getPresenceKey(),
                tg_username: String(u.username || ""),
                role: GAME_STATE.isAdmin ? "admin" : "user",
                name: String(u.name || "O'yinchi"),
                emoji: String(u.emoji || "🙂"),
                gender: String(u.gender || "Erkak"),
                avatar_url: _safeAvatar(u.customAvatar, true),
                table_num: Number(GAME_STATE.activeTable) || 1,
                seat_slot: Number(u.seatSlot) || null,
                table_frame: String(u.tableFrame || "none"),
                nick_frame: String(u.nickFrame || "none"),
                is_online: true
            });
        } catch (_) {}
    }

    function _dispatchCustomEvent(eventName, payload) {
        const handlers = _customEventHandlers[eventName];
        if (!Array.isArray(handlers) || !handlers.length) return;
        handlers.slice().forEach(fn => {
            try { fn(payload); } catch (e) { console.warn("Table event handler error:", eventName, e); }
        });
    }

    function _subscribeTableChannel(tableNum) {
        const sb = _getSb();
        if (!sb) return;
        const t = Number(tableNum || 1);
        if (_tableChannel && _activeChannelTable === t) return;
        if (_tableChannel) {
            try { sb.removeChannel(_tableChannel); } catch (_) {}
            _tableChannel = null;
        }
        _activeChannelTable = t;
        _tableChannel = sb.channel("shisha-table-" + t, {
            config: { broadcast: { self: false } }
        });

        _tableChannel
            .on("broadcast", { event: "chat" }, (ev) => {
                if (ev && ev.payload) _appendServerMessage(ev.payload);
            })
            .on("broadcast", { event: "fx" }, (ev) => { if (window.__fxShow) window.__fxShow((ev && ev.payload) || {}); })
            .on("broadcast", { event: "spin" }, (ev) => {
                const p = ev && ev.payload;
                if (!p) return;
                if (typeof window.spinBottle === "function") {
                    const targetId = p.winnerId || (Number(p.winnerPid) > 0 ? ("p-" + p.winnerPid) : "");
                    if (targetId) window.spinBottle(targetId, true);
                }
            })
            .on("broadcast", { event: "refresh" }, () => {
                if (_switchingTable) return;
                refreshTablePlayers(t);
                refreshAllOnline();
            })
            .on("broadcast", { event: "kick_vote" }, (ev) => {
                if (ev && ev.payload) _dispatchCustomEvent("kick_vote", ev.payload);
            })
            .subscribe((status) => {
                if (status === "SUBSCRIBED") {
                    _notifyTableRefresh(t);
                }
            });
    }

    function _notifyTableRefresh(tableNum) {
        if (!_tableChannel || _activeChannelTable !== Number(tableNum)) return;
        try {
            _tableChannel.send({
                type: "broadcast",
                event: "refresh",
                payload: { ts: Date.now() }
            });
        } catch (_) {}
    }

    window.__fxSend = function (p) { broadcastEvent("fx", p); };
    function broadcastEvent(eventName, payload) {
        if (!_tableChannel || !eventName) return false;
        try {
            _tableChannel.send({
                type: "broadcast",
                event: String(eventName),
                payload: payload || {}
            });
            return true;
        } catch (_) {
            return false;
        }
    }

    function onTableEvent(eventName, handler) {
        if (!eventName || typeof handler !== "function") return;
        if (!_customEventHandlers[eventName]) _customEventHandlers[eventName] = [];
        if (!_customEventHandlers[eventName].includes(handler)) {
            _customEventHandlers[eventName].push(handler);
        }
    }

    async function sendChatMessage(rawText, isSystem) {
        const txt = String(rawText || "").trim();
        if (!txt) return false;
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) return false;
        const t = Number((window.GAME_STATE && GAME_STATE.activeTable) || 1);
        try {
            const { data, error } = await sb.rpc("shisha_send_message", {
                p_auth_key: _authKey,
                p_table_num: t,
                p_text: txt,
                p_is_system: Boolean(isSystem)
            });
            if (error || !data || !data.ok || !data.message) return false;
            _appendServerMessage(data.message);
            if (_tableChannel) {
                try {
                    _tableChannel.send({
                        type: "broadcast",
                        event: "chat",
                        payload: data.message
                    });
                } catch (_) {}
            }
            return true;
        } catch (_) {
            return false;
        }
    }

    function _hookChatForm() {
        if (_chatHooked) return;
        const form = document.getElementById("chat-form");
        if (!form) return;
        _chatHooked = true;
        form.removeAttribute("onsubmit");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!_registered || !_getSb()) {
                if (typeof window.sendMessage === "function") window.sendMessage(e);
                return;
            }
            const inp = document.getElementById("chat-input");
            if (!inp) return;
            const txt = String(inp.value || "").trim();
            if (!txt) return;
            const now = Date.now();
            const cd = (typeof GAME_CONFIG !== "undefined" && Number(GAME_CONFIG.chatCooldownMs)) || 1200;
            if (typeof GAME_STATE !== "undefined" && now - (GAME_STATE.lastChatSentAt || 0) < cd) {
                if (typeof showToast === "function") showToast("Biroz kuting...");
                return;
            }
            if (typeof GAME_STATE !== "undefined") GAME_STATE.lastChatSentAt = now;
            inp.value = "";
            const ok = await sendChatMessage(txt, false);
            if (!ok && typeof showToast === "function") {
                showToast("Xabar yuborilmadi — internetni tekshiring.");
            }
        });
    }

    function broadcastSpin(winner) {
        if (!_tableChannel || !winner) return false;
        return broadcastEvent("spin", {
            winnerId: String(winner.id || ""),
            winnerPid: Number(winner.pid) || 0,
            winnerName: String(winner.name || "")
        });
    }

    async function recordStat(targetPid, metric) {
        const sb = _getSb();
        if (!sb || !targetPid || Number(targetPid) <= 0) return false;
        try {
            const { error } = await sb.rpc("shisha_record_stat", {
                p_target_player_id: Number(targetPid),
                p_metric: String(metric || "")
            });
            return !error;
        } catch (_) {
            return false;
        }
    }

    async function syncProfilePatch(patch) {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) {
            return { ok: false, error: "not_connected" };
        }
        if (!patch || typeof patch !== "object") {
            return { ok: false, error: "invalid_patch" };
        }
        try {
            const { data, error } = await sb.rpc("shisha_save_profile", {
                p_auth_key: _authKey,
                p_patch: patch
            });
            if (error) {
                return { ok: false, error: error.message || "server_error" };
            }
            if (data && data.ok && data.player) {
                if (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.currentUser) {
                    const mapped = _mapDbPlayer(data.player, 0);
                    Object.assign(GAME_STATE.currentUser, {
                        name: mapped.name,
                        emoji: mapped.emoji,
                        gender: mapped.gender,
                        age: mapped.age,
                        country: mapped.country,
                        city: mapped.city,
                        customAvatar: (mapped.customAvatar && _safeAvatar(mapped.customAvatar, false)) ? mapped.customAvatar : (GAME_STATE.currentUser.customAvatar || ""),
                        quote: mapped.quote,
                        bio: mapped.bio,
                        tableFrame: (mapped.tableFrame && mapped.tableFrame !== "none") ? mapped.tableFrame : (GAME_STATE.currentUser.tableFrame || "none"),
                        nickFrame: (mapped.nickFrame && mapped.nickFrame !== "none") ? mapped.nickFrame : (GAME_STATE.currentUser.nickFrame || "none"),
                        bannerFrameKey: (mapped.bannerFrameKey && mapped.bannerFrameKey !== "default_lux") ? mapped.bannerFrameKey : (GAME_STATE.currentUser.bannerFrameKey || "default_lux"),
                        uxajFrame: (mapped.uxajFrame && mapped.uxajFrame !== "none") ? mapped.uxajFrame : (GAME_STATE.currentUser.uxajFrame || "none")
                    });
                }
                await _trackPresence();
                _notifyTableRefresh((window.GAME_STATE && GAME_STATE.activeTable) || 1);
                return { ok: true, player: data.player };
            }
            if (data && data.error) {
                return { ok: false, error: String(data.error) };
            }
            return { ok: false, error: "save_failed" };
        } catch (err) {
            return { ok: false, error: (err && err.message) ? err.message : "network_error" };
        }
    }

    async function switchTable(nextTableNum) {
        const num = Math.max(1, Math.min(99, Number(nextTableNum) || 1));
        if (_switchingTable) {
            return { ok: false, busy: true, tableNum: num };
        }
        _switchingTable = true;
        try {
            const sb = _getSb();
            if (!sb || !_registered || !_authKey) {
                if (typeof GAME_STATE !== "undefined") {
                    GAME_STATE.activeTable = num;
                    if (GAME_STATE.currentUser) {
                        GAME_STATE.currentUser.tableNum = num;
                    }
                    try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
                    try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                    try { if (typeof updateHeaderTableBadge === "function") updateHeaderTableBadge(num); } catch (_) {}
                }
                return { ok: true, tableNum: num, mode: "local" };
            }

            const prevTable = Number((window.GAME_STATE && GAME_STATE.activeTable) || 1);
            const { data, error } = await sb.rpc("shisha_join_table", {
                p_auth_key: _authKey,
                p_table_num: num
            });
            if (error || !data) {
                return {
                    ok: false,
                    tableNum: prevTable,
                    error: (error && error.message) || "server_error",
                    mode: "online"
                };
            }
            if (data.full) {
                return {
                    ok: false,
                    full: true,
                    tableNum: num,
                    mode: "online"
                };
            }
            if (!data.ok) {
                return {
                    ok: false,
                    tableNum: prevTable,
                    error: String(data.error || "join_rejected"),
                    mode: "online"
                };
            }

            const finalTable = Number(data.table_num) || num;
            if (typeof GAME_STATE !== "undefined") {
                GAME_STATE.activeTable = finalTable;
                if (GAME_STATE.currentUser) {
                    GAME_STATE.currentUser.seatSlot = data.seat_slot || GAME_STATE.currentUser.seatSlot || null;
                    GAME_STATE.currentUser.tableNum = finalTable;
                }
            }
            // Eski so'rovlarni bekor qilamiz
            _tableReqSeq++;
            _msgReqSeq++;
            if (Array.isArray(data.players)) {
                _setCurrentTablePlayers(data.players, finalTable);
            } else {
                await refreshTablePlayers(finalTable);
            }
            _subscribeTableChannel(finalTable);
            await Promise.all([
                refreshTableMessages(finalTable),
                _trackPresence(),
                refreshAllOnline()
            ]);
            try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
            try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
            try { if (typeof updateHeaderTableBadge === "function") updateHeaderTableBadge(finalTable); } catch (_) {}
            if (prevTable !== finalTable) _notifyTableRefresh(prevTable);
            _notifyTableRefresh(finalTable);
            return {
                ok: true,
                tableNum: finalTable,
                seatSlot: data.seat_slot || null,
                mode: "online"
            };
        } catch (e) {
            console.warn("switchTable xatosi:", e);
            return { ok: false, error: (e && e.message) || "network_error", tableNum: num, mode: "online" };
        } finally {
            _switchingTable = false;
        }
    }

    async function heartbeat() {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) return false;
        _leavingSent = false;
        const u = (window.GAME_STATE && GAME_STATE.currentUser) || {};
        try {
            await sb.rpc("shisha_heartbeat", {
                p_auth_key: _authKey,
                p_table_num: Number((window.GAME_STATE && GAME_STATE.activeTable) || 1),
                p_name: String(u.name || ""),
                p_avatar_url: _safeAvatar(u.customAvatar, true),
                p_table_frame: String(u.tableFrame || "none"),
                p_nick_frame: String(u.nickFrame || "none")
            });
            await _trackPresence();
            return true;
        } catch (_) {
            return false;
        }
    }

    function _sendLeaveKeepalive() {
        if (!_registered || !_authKey || _leavingSent) return;
        const c = _getConfig();
        const url = String(c.SUPABASE_URL || "").trim().replace(/\/+$/, "");
        const key = String(c.SUPABASE_ANON_KEY || "").trim();
        if (!url || !key || typeof fetch !== "function") return;
        _leavingSent = true;
        try {
            fetch(url + "/rest/v1/rpc/shisha_leave_game", {
                method: "POST",
                keepalive: true,
                headers: {
                    "Content-Type": "application/json",
                    "apikey": key,
                    "Authorization": "Bearer " + key
                },
                body: JSON.stringify({ p_auth_key: _authKey })
            }).catch(() => {});
        } catch (_) {}
    }

    async function leave() {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) return;
        const t = Number((window.GAME_STATE && GAME_STATE.activeTable) || 1);
        _leavingSent = true;
        try {
            if (_presenceChannel) {
                try { await _presenceChannel.untrack(); } catch (_) {}
            }
            await sb.rpc("shisha_leave_game", { p_auth_key: _authKey });
            _notifyTableRefresh(t);
        } catch (_) {}
    }

    function _bindLifecycleHandlers() {
        if (_lifecycleBound) return;
        _lifecycleBound = true;
        window.addEventListener("pagehide", () => {
            try { if (_presenceChannel) _presenceChannel.untrack(); } catch (_) {}
        });
        document.addEventListener("visibilitychange", () => {
            if (!document.hidden && _registered && !_switchingTable) {
                heartbeat();
                refreshTablePlayers((window.GAME_STATE && GAME_STATE.activeTable) || 1);
                refreshAllOnline();
            }
        });
    }

    function _bindLentaBridge() {
        if (_lentaBridgeBound) return;
        _lentaBridgeBound = true;
        if (typeof window.switchTable !== "function") {
            window.switchTable = function (num) {
                return switchTable(num);
            };
        }
        window.addEventListener("shisha:tableChanged", (e) => {
            const nextT = e && e.detail && Number(e.detail.tableNum);
            if (!nextT || !_registered || _switchingTable) return;
            if (nextT !== _activeChannelTable) {
                switchTable(nextT);
            }
        });
    }

    function _startTimers() {
        const c = _getConfig();
        const hbMs = Math.max(10, Number(c.HEARTBEAT_SEC) || 25) * 1000;
        const pollMs = Math.max(6, Number(c.POLL_FALLBACK_SEC) || 12) * 1000;
        clearInterval(_hbTimer);
        clearInterval(_pollTimer);
        _hbTimer = setInterval(() => {
            if (!document.hidden && _registered) heartbeat();
        }, hbMs);
        _pollTimer = setInterval(() => {
            if (!document.hidden && _registered && !_switchingTable) {
                refreshTablePlayers((window.GAME_STATE && GAME_STATE.activeTable) || 1);
                refreshAllOnline();
            }
        }, pollMs);
    }

    async function init() {
        if (_registered || _initializing) return;
        _initializing = true;
        try {
            const c = _getConfig();
            _hookChatForm();
            _bindLentaBridge();
            _bindLifecycleHandlers();

            _tgUser = _readTgUser();
            if (c.REQUIRE_TELEGRAM && !_tgUser) {
                _showGate(true);
                _started = true;
                return;
            }
            _showGate(false);

            const defaultTable = Math.max(1, Math.min(99, Number(c.DEFAULT_TABLE) || 1));
            const tgId = _tgUser ? String(_tgUser.id) : "";
            const tgUsername = _tgUser ? String(_tgUser.username || "") : "";
            const displayName = _tgUser
                ? ([_tgUser.first_name, _tgUser.last_name].filter(Boolean).join(" ").trim() || _tgUser.username || ("User " + tgId.slice(-4)))
                : _getGuestDisplayName();
            const _savedCustomAv = (() => {
                const cur = (window.GAME_STATE && GAME_STATE.currentUser && GAME_STATE.currentUser.customAvatar) || "";
                if (cur && !String(cur).startsWith("https://placehold.co") && _safeAvatar(cur, false)) return cur;
                try {
                    const keys = Object.keys(localStorage).filter(k => k.includes("shisha") || k.includes("profile") || k.includes("backup"));
                    for (const k of keys) {
                        const raw = localStorage.getItem(k);
                        if (!raw || raw[0] !== "{") continue;
                        const obj = JSON.parse(raw);
                        const cand = (obj && (obj.customAvatar || (obj.currentUser && obj.currentUser.customAvatar))) || "";
                        if (cand && !String(cand).startsWith("https://placehold.co") && _safeAvatar(cand, false)) return cand;
                    }
                } catch (_) {}
                return "";
            })();
            const avatarUrl = _savedCustomAv || ((_tgUser && _safeAvatar(_tgUser.photo_url, false)) ? _tgUser.photo_url : "");
            const preferredGender = (window.GAME_STATE && GAME_STATE.currentUser && window.GAME_STATE.currentUser.gender)
                ? String(window.GAME_STATE.currentUser.gender)
                : "Erkak";
            _authKey = _tgUser ? ("tg:" + tgId) : (c.ALLOW_GUEST_BROWSER_TEST !== false ? _getOrCreateGuestKey() : "");
            window.__SHISHA_AUTH_KEY = _authKey;

            const sb = _getSb();
            if (!c.ENABLED || !sb || !_authKey) {
                if (!_started) {
                    const isLocalAdm = _isLocalAdminUsername(_tgUser);
                    const prevMe = (window.GAME_STATE && GAME_STATE.currentUser) || {};
                    const fallbackHearts = Math.max(0, Math.floor(Number(prevMe.hearts) || 0));
                    const fallbackSpins = Number.isFinite(Number(prevMe.barabanSpins))
                        ? Math.max(0, Math.floor(Number(prevMe.barabanSpins)))
                        : 5;
                    const fallbackRow = {
                        player_id: isLocalAdm ? 1 : 0,
                        tg_username: tgUsername,
                        role: isLocalAdm ? "admin" : "user",
                        name: displayName,
                        emoji: isLocalAdm ? "👑" : "🙂",
                        gender: preferredGender,
                        avatar_url: avatarUrl,
                        hearts: fallbackHearts,
                        spins: fallbackSpins,
                        status_badge: isLocalAdm ? "⭐ ID 1" : "🆕 Yangi",
                        table_num: defaultTable,
                        seat_slot: 1,
                        is_online: true
                    };
                    const meMapped = _mapDbPlayer(fallbackRow, 0);
                    _applyCurrentUser(meMapped, isLocalAdm);
                    _setCurrentTablePlayers([fallbackRow], defaultTable);
                    _dbOnlineRows = [fallbackRow];
                    _rebuildOnlinePlayers();
                    if (typeof showToast === "function" && (!c.SUPABASE_URL || !c.SUPABASE_ANON_KEY)) {
                        showToast("Onlayn uchun onlayn-config.js ga Supabase URL/Key kiriting");
                    }
                }
                // Supabase CDN kech yuklansa qayta urinish imkoniyati qoladi
                _started = false;
                return;
            }

            const { data, error } = await sb.rpc("shisha_register_player", {
                p_auth_key: _authKey,
                p_tg_id: tgId,
                p_tg_username: tgUsername,
                p_name: displayName,
                p_avatar_url: avatarUrl,
                p_emoji: _isLocalAdminUsername(_tgUser) ? "👑" : "🙂",
                p_gender: preferredGender,
                p_country: "O'zbekiston",
                p_table_num: defaultTable,
                p_init_data: _tgInitData
            });
            if (error || !data || !data.ok || !data.player) {
                console.warn("shisha_register_player xatosi:", error || data);
                if (typeof showToast === "function") showToast("Serverga ulanib bo'lmadi: " + ((data && data.error) || (error && error.message) || "noma'lum"));
                return;
            }

            // Server bergan maxfiy kalit (Telegram imzosi tekshirilgandan keyin)
            if (data.auth_key) { _authKey = data.auth_key; window.__SHISHA_AUTH_KEY = _authKey; }
            _registered = true;
            _started = true;
            const meRow = data.player;
            const isSrvAdmin = String(meRow.role || "") === "admin";
            const meMapped = _mapDbPlayer(meRow, 0);
            _applyCurrentUser(meMapped, isSrvAdmin);

            const myTable = Number(meRow.table_num) || defaultTable;
            await Promise.all([
                refreshTablePlayers(myTable),
                refreshAllOnline(),
                refreshTableMessages(myTable)
            ]);
            _setupGlobalPresence();
            _subscribeTableChannel(myTable);
            _startTimers();

            if (data.is_new && typeof showToast === "function") {
                showToast("Xush kelibsiz! Sizning ID: " + meRow.player_id);
            }
        } catch (e) {
            console.warn("ShishaOnline init error:", e);
        } finally {
            _initializing = false;
        }
    }

    window.ShishaOnline = {
        SEAT_POSITIONS: SEAT_POSITIONS,
        init: init,
        retryInit: init,
        isActive: function () { return Boolean(_getSb()); },
        isConnected: function () { return Boolean(_registered && _getSb()); },
        getClient: _getSb,
        getAuthKey: function () { return _authKey; },
        getSeatPosition: _pickSeatCoord,
        getLastRefreshAt: function () { return _lastRefreshAt; },
        getCurrentTablePlayers: function () {
            return (typeof players !== "undefined" && Array.isArray(players)) ? players.slice() : (Array.isArray(window.players) ? window.players.slice() : []);
        },
        getOnlinePlayers: function () {
            return Array.isArray(window.ONLINE_PLAYERS) ? window.ONLINE_PLAYERS.slice() : [];
        },
        hasTgInitData: function () { return Boolean(_tgInitData); },
        refreshTablePlayers: refreshTablePlayers,
        refreshAllOnline: refreshAllOnline,
        switchTable: switchTable,
        sendChatMessage: sendChatMessage,
        broadcastSpin: broadcastSpin,
        broadcastEvent: broadcastEvent,
        onTableEvent: onTableEvent,
        markKickedOnTable: _markKickedOnTable,
        isKickedFromTable: _isKickedFromTable,
        recordStat: recordStat,
        syncProfilePatch: syncProfilePatch,
        heartbeat: heartbeat,
        leave: leave
    };
})();

;/* ===== js/06-profil/profil-realtime-sync.js ===== */
"use strict";
// ============================================================================
// === SHISHA-GAME: PROFIL REAL-TAYM SINXRON v1.1 (onlayn-ulanish.js MOS) ===
// Joylashuvi: js/06-profil/profil-realtime-sync.js
// index.html ulanishi: js/18-onlayn/onlayn-ulanish.js dan KEYIN qo'shiladi:
//   <script src="js/06-profil/profil-realtime-sync.js?v=2"></script>
//
// TUZATISHLAR (v1.1):
//   - Chiqib qayta kirganda bio/profil yo'qolishi tuzatildi:
//       * pagehide / visibilitychange / beforeunload da kutilayotgan saqlash
//         darhol Supabase ga yuboriladi (280ms kutmasdan).
//       * Ulanish hali tayyor bo'lmasa saqlash o'chirib yuborilmaydi — navbatga
//         qo'yilib, Supabase ulanishi bilan avtomatik yuboriladi.
//       * pushProfile(rec, oldName, true) orqali darhol saqlash qo'llab-quvvatlanadi.
//   - Bon sovg'a: onlayn baza ulangan, ammo sendBonGift/shisha_gift_bon
//     bo'lmasa yolg'on "yuborildi" demaydi — balansni qaytarib aniq xabar beradi.
// ============================================================================

(function () {
    const SB_CHANNEL_NAME = "shisha-profile-events-v1";
    const BC_CHANNEL_NAME = "shisha_profile_events_bc_v1";
    const MAX_AVATAR_BROADCAST_LEN = 36000;
    const MAX_SEEN_IDS = 240;
    const _TAB_ID = "t-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);

    let _sb = null;
    let _channel = null;
    let _channelReady = false;
    let _bc = null;
    let _seenIds = new Set();
    let _seenOrder = [];
    let _lastSavedProfileHash = "";
    let _profileSaveTimer = null;
    let _pendingProfileRec = null;
    let _pendingRetryRec = null;
    let _saveInFlight = false;
    let _onlineRetryTimer = null;

    // === Yordamchi funksiyalar ===

    function _getState() {
        if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
        window.GAME_STATE = window.GAME_STATE || { activeTable: 1, currentUser: { id: "local-user", name: "O'yinchi" } };
        return window.GAME_STATE;
    }

    function _getMe() {
        const st = _getState();
        if (!st.currentUser || typeof st.currentUser !== "object") {
            st.currentUser = { id: "local-user", name: "O'yinchi" };
        }
        return st.currentUser;
    }

    function _getActiveTable() {
        return Math.max(1, Number(_getState().activeTable) || 1);
    }

    function _getOnlineApi() {
        return (typeof window.ShishaOnline === "object" && window.ShishaOnline) ? window.ShishaOnline : null;
    }

    function _isOnlineDbConnected() {
        const api = _getOnlineApi();
        return Boolean(api && typeof api.isConnected === "function" && api.isConnected());
    }

    function _detectSupabaseClient() {
        const api = _getOnlineApi();
        if (api && typeof api.getClient === "function") {
            try {
                const c0 = api.getClient();
                if (c0 && typeof c0.channel === "function" && typeof c0.removeChannel === "function") return c0;
            } catch (_) {}
        }
        const candidates = [window.sb, window.supabaseClient, window.supabaseDb, window.dbClient, window.supabase];
        for (let i = 0; i < candidates.length; i++) {
            const c = candidates[i];
            if (c && typeof c.channel === "function" && typeof c.removeChannel === "function") return c;
        }
        return null;
    }

    function _toast(msg) {
        if (typeof showToast === "function") {
            try { showToast(msg); return; } catch (_) {}
        }
        console.info("[ShishaSync]", msg);
    }

    function _todayKey() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    function _normName(v) {
        return String(v || "").trim().toLowerCase();
    }

    function _makeEventId() {
        return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
    }

    function _markSeen(key) {
        if (!key) return false;
        if (_seenIds.has(key)) return true;
        _seenIds.add(key);
        _seenOrder.push(key);
        if (_seenOrder.length > MAX_SEEN_IDS) {
            const old = _seenOrder.shift();
            if (old) _seenIds.delete(old);
        }
        return false;
    }

    function _safeAvatarForBroadcast(src) {
        const s = String(src || "").trim();
        if (!s) return "";
        if (/^https:\/\/[^\s<>"']+$/i.test(s) && s.length <= 1000) return s;
        if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= MAX_AVATAR_BROADCAST_LEN) return s;
        return "";
    }

    function _getSenderIdentity() {
        const me = _getMe();
        let id = me.id ? String(me.id) : "";
        if (!id) {
            try {
                id = sessionStorage.getItem("shisha_sync_uid") || "";
                if (!id) {
                    id = "s-" + Math.random().toString(36).slice(2, 10);
                    sessionStorage.setItem("shisha_sync_uid", id);
                }
            } catch (_) {
                id = "s-" + Math.random().toString(36).slice(2, 10);
            }
        }
        return {
            id: id,
            pid: Number(me.pid) || 0,
            name: String(me.name || "O'yinchi").slice(0, 24)
        };
    }

    function _isSelfRecord(rec) {
        if (!rec) return false;
        const me = _getMe();
        if (rec === me) return true;
        const myPid = Number(me.pid) || 0;
        const recPid = Number(rec.pid) || 0;
        if (myPid > 0 && recPid > 0) return myPid === recPid;
        if (me.id && rec.id && String(me.id) === String(rec.id)) return true;
        if (me.name && rec.name && _normName(me.name) === _normName(rec.name)) return true;
        return false;
    }

    function _isFromSelf(evt) {
        if (!evt) return true;
        if (evt.fromTabId && evt.fromTabId === _TAB_ID) return true;
        const me = _getSenderIdentity();
        if (Number(evt.fromPid) > 0 && me.pid > 0 && Number(evt.fromPid) === me.pid) return true;
        const fId = evt.fromId ? String(evt.fromId) : "";
        if (fId && me.id && fId === String(me.id) && !fId.startsWith("local-")) return true;
        return false;
    }

    function _isTargetMe(evt) {
        if (!evt) return false;
        const me = _getSenderIdentity();
        const tPid = Number(evt.targetPid) || 0;
        if (tPid > 0 && me.pid > 0) return tPid === me.pid;
        if (evt.targetId && me.id && String(evt.targetId) === String(me.id) && !String(evt.targetId).startsWith("local-")) {
            return true;
        }
        const tName = _normName(evt.targetName || evt.target);
        return Boolean(tName && me.name && tName === _normName(me.name));
    }

    function _allKnownPlayers() {
        const out = [];
        if (typeof players !== "undefined" && Array.isArray(players)) {
            for (let i = 0; i < players.length; i++) {
                if (players[i]) out.push(players[i]);
            }
        }
        if (Array.isArray(window.ONLINE_PLAYERS)) {
            for (let i = 0; i < window.ONLINE_PLAYERS.length; i++) {
                if (window.ONLINE_PLAYERS[i]) out.push(window.ONLINE_PLAYERS[i]);
            }
        }
        const me = _getMe();
        if (me) out.push(me);
        return out;
    }

    function _resolveTargetMeta(targetOrName) {
        if (targetOrName && typeof targetOrName === "object") {
            return {
                id: targetOrName.id ? String(targetOrName.id) : "",
                pid: Number(targetOrName.pid || targetOrName.player_id || 0) || 0,
                name: String(targetOrName.name || "").slice(0, 24)
            };
        }
        const targetStr = String(targetOrName || "").trim();
        const targetNorm = _normName(targetStr);
        const list = _allKnownPlayers();
        for (let i = 0; i < list.length; i++) {
            const p = list[i];
            if (p && _normName(p.name) === targetNorm) {
                return {
                    id: p.id ? String(p.id) : "",
                    pid: Number(p.pid || p.player_id || 0) || 0,
                    name: String(p.name || targetStr).slice(0, 24)
                };
            }
        }
        return { id: "", pid: 0, name: targetStr.slice(0, 24) };
    }

    function _buildProfileBroadcastPayload(rec) {
        const src = rec || _getMe();
        const payload = {
            id: src.id ? String(src.id) : "",
            pid: Number(src.pid || src.player_id || 0) || 0,
            name: String(src.name || "O'yinchi").slice(0, 24),
            emoji: String(src.emoji || "🙂").slice(0, 12),
            color: String(src.color || ""),
            level: Number(src.level) || 1,
            age: Number(src.age) || 20,
            gender: String(src.gender || "Erkak"),
            country: String(src.country || "O'zbekiston").slice(0, 40),
            city: String(src.city || "").slice(0, 40),
            bio: String(src.bio || "").slice(0, 100),
            quote: String(src.quote || "").slice(0, 120),
            statusBadge: String(src.statusBadge || ""),
            likes555: Number(src.likes555) || 0,
            uxajHolder: src.uxajHolder || null,
            uxajEmpty: typeof src.uxajEmpty === "boolean" ? src.uxajEmpty : !src.uxajHolder,
            uxajLocked: Boolean(src.uxajLocked),
            kissBlocked: Boolean(src.kissBlocked),
            tableFrame: String(src.tableFrame || "none"),
            nickFrame: String(src.nickFrame || "none"),
            nickFrameExpiresAt: Number(src.nickFrameExpiresAt) || 0,
            bannerFrameKey: String(src.bannerFrameKey || "default_lux"),
            bannerFrameExpiresAt: Number(src.bannerFrameExpiresAt) || 0
        };
        const safeAv = _safeAvatarForBroadcast(src.customAvatar || src.avatar_url);
        if (safeAv) payload.customAvatar = safeAv;
        const safeBanner = _safeAvatarForBroadcast(src.banner || src.banner_url);
        if (safeBanner) payload.banner = safeBanner;
        return payload;
    }

    function _profileDbHash(rec) {
        const src = rec || {};
        return JSON.stringify([
            String(src.name || "").trim(),
            Number(src.age) || 20,
            String(src.gender || ""),
            String(src.bio || ""),
            String(src.quote || ""),
            String(src.city || ""),
            String(src.country || ""),
            String(src.emoji || ""),
            String(src.customAvatar || src.avatar_url || "").length,
            String(src.customAvatar || src.avatar_url || "").slice(0, 80),
            String(src.banner || src.banner_url || "").length,
            String(src.banner || src.banner_url || "").slice(0, 80),
            String(src.tableFrame || src.table_frame || "none"),
            String(src.nickFrame || src.nick_frame || "none"),
            Number(src.nickFrameExpiresAt || src.nick_frame_expires_at || 0),
            String(src.bannerFrameKey || src.banner_frame_key || "default_lux"),
            Number(src.bannerFrameExpiresAt || src.banner_frame_expires_at || 0)
        ]);
    }

    function _patchPlayerInPlace(arr, payload, oldName) {
        if (!Array.isArray(arr) || !payload) return false;
        const pPid = Number(payload.pid) || 0;
        const pId = payload.id ? String(payload.id) : "";
        const oldNorm = _normName(oldName);
        const newNorm = _normName(payload.name);

        let updated = false;
        for (let i = 0; i < arr.length; i++) {
            const p = arr[i];
            if (!p) continue;
            const match =
                (pPid > 0 && Number(p.pid) === pPid) ||
                (pId && p.id && String(p.id) === pId && !pId.startsWith("local-")) ||
                (oldNorm && _normName(p.name) === oldNorm) ||
                (newNorm && _normName(p.name) === newNorm);
            if (!match) continue;

            const keepX = p.x, keepY = p.y, keepAngle = p.angle;
            const keepSlot = p.seatSlot, keepTable = p.tableNum;
            const keepHearts = p.hearts, keepIsFriend = p.isFriend;
            const keepColor = payload.color ? payload.color : p.color;

            Object.assign(p, payload, {
                color: keepColor,
                x: keepX,
                y: keepY,
                angle: keepAngle,
                seatSlot: keepSlot,
                tableNum: keepTable,
                hearts: keepHearts,
                isFriend: keepIsFriend
            });
            updated = true;
        }
        return updated;
    }

    function _rollbackDailyBonUsed(amt) {
        const dec = Math.max(0, Number(amt) || 0);
        if (!dec) return;
        try {
            const key = "shisha_daily_bon_" + _todayKey();
            const raw = localStorage.getItem(key);
            if (raw != null) {
                const cur = Math.max(0, Number(raw) || 0);
                localStorage.setItem(key, String(Math.max(0, cur - dec)));
            }
        } catch (_) {}
        const st = _getState();
        if (typeof st.dailyBonGiven === "number") {
            st.dailyBonGiven = Math.max(0, st.dailyBonGiven - dec);
        }
    }

    function _humanGiftError(code) {
        const s = String(code || "");
        if (/could not find the function|PGRST202|42883/i.test(s)) {
            return "Bazada shisha_gift_bon funksiyasi hali yo'q! Balans qaytarildi.";
        }
        switch (s) {
            case "insufficient_bon": return "Serverda yetarli Bon yo'q!";
            case "receiver_not_found": return "Qabul qiluvchi bazadan topilmadi!";
            case "self_gift_forbidden": return "O'zingizga Bon yubora olmaysiz!";
            case "min_amount_2": return "Kamida 2 Bon yuborish kerak!";
            case "amount_too_small": return "Yuborish miqdori juda kichik!";
            case "sender_not_found": return "Profilingiz serverda topilmadi!";
            default: return "Bon yuborishda server xatosi: " + (s || "noma'lum");
        }
    }

    function _rollbackBonGiftLocal(rec, amount, recv) {
        const me = _getMe();
        me.hearts = (Number(me.hearts) || 0) + amount;
        if (rec) {
            rec.hearts = Math.max(0, (Number(rec.hearts) || 0) - recv);
            rec.gifts = Math.max(0, (Number(rec.gifts) || 0) - recv);
        }
        if (rec !== me && _isSelfRecord(rec)) {
            me.hearts = Math.max(0, (Number(me.hearts) || 0) - recv);
            me.gifts = Math.max(0, (Number(me.gifts) || 0) - recv);
        }
        _rollbackDailyBonUsed(amount);
        try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
        try { if (typeof renderPlayers === "function") renderPlayers(); } catch (_) {}
        try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}
    }

    // === Kiruvchi hodisalarni qayta ishlash ===

    function _handleIncomingEvent(evt) {
        if (!evt || typeof evt !== "object" || !evt.type) return;
        if (_isFromSelf(evt)) return;
        if (evt.eid && _markSeen(String(evt.eid))) return;

        if (evt.type === "profile_update" && evt.payload) {
            let changed = false;
            if (typeof players !== "undefined" && Array.isArray(players)) {
                changed = _patchPlayerInPlace(players, evt.payload, evt.oldName) || changed;
            }
            if (Array.isArray(window.ONLINE_PLAYERS)) {
                _patchPlayerInPlace(window.ONLINE_PLAYERS, evt.payload, evt.oldName);
            }
            if (changed) {
                try {
                    if (typeof syncAllFramesEverywhere === "function") syncAllFramesEverywhere();
                    else if (typeof renderPlayers === "function") renderPlayers();
                } catch (_) {}
            }
            return;
        }

        if (evt.type === "dm_message" && evt.msg && evt.msg.text) {
            if (!_isTargetMe(evt)) return;
            const sig = `dm|${evt.fromPid || evt.fromId || evt.fromName}|${evt.msg.ts || ""}|${evt.msg.text}`;
            if (_markSeen(sig)) return;
            const fromName = String(evt.fromName || "O'yinchi");
            if (typeof window.__receiveIncomingDm === "function") {
                try {
                    window.__receiveIncomingDm(fromName, {
                        sender: fromName,
                        text: String(evt.msg.text).slice(0, 200),
                        time: evt.msg.time || new Date().toTimeString().slice(0, 5),
                        ts: Number(evt.msg.ts) || Date.now()
                    });
                } catch (err) {
                    console.warn("ShishaSync __receiveIncomingDm xatosi:", err);
                }
            } else {
                _toast(`💬 ${fromName}: ${String(evt.msg.text).slice(0, 32)}`);
            }
            return;
        }

        if (evt.type === "bon_gift_notify") {
            if (!_isTargetMe(evt)) return;
            const recv = Math.max(0, Math.floor(Number(evt.received) || 0));
            const fromName = String(evt.fromName || "O'yinchi");
            if (!recv) return;

            if (evt.dbSynced) {
                const api = _getOnlineApi();
                if (api && typeof api.refreshTablePlayers === "function") {
                    api.refreshTablePlayers(_getActiveTable());
                }
                if (api && typeof api.refreshAllOnline === "function") {
                    api.refreshAllOnline();
                }
            } else {
                const me = _getMe();
                me.hearts = (Number(me.hearts) || 0) + recv;
                me.gifts = (Number(me.gifts) || 0) + recv;
                try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}
            }

            _toast(`🎁 ${fromName} sizga +${recv} ♥️ Bon yubordi!`);
            if (typeof addChatMessage === "function") {
                try {
                    addChatMessage({ text: `🎁 ${fromName} sizga +${recv} ♥️ Bon yubordi!`, isSystem: true });
                } catch (_) {}
            }
            return;
        }

        if (evt.type === "music_dedicate" && evt.track) {
            if (Number(evt.tableId) !== _getActiveTable()) return;
            const fromName = String(evt.fromName || "O'yinchi");
            const targetName = String(evt.targetName || evt.target || "stolga");
            const trackName = String(evt.track).slice(0, 120);
            const st = _getState();
            st.activeMusicOwner = targetName;
            st.activeMusicTrack = trackName;
            try {
                if (typeof triggerKlipBroadcast === "function") {
                    triggerKlipBroadcast(trackName, fromName, "cassette");
                }
            } catch (_) {}
            try {
                if (typeof addChatMessage === "function") {
                    addChatMessage({ text: `🎵 ${fromName} ${targetName} ga "${trackName}" muzika qo'ydi!`, isSystem: true });
                }
            } catch (_) {}
        }
    }

    // === Jo'natish ===

    function _sendPacket(type, extra) {
        const sender = _getSenderIdentity();
        const eid = _makeEventId();
        _markSeen(eid);
        const packet = Object.assign({
            type: type,
            eid: eid,
            fromTabId: _TAB_ID,
            fromId: sender.id,
            fromPid: sender.pid,
            fromName: sender.name,
            tableId: _getActiveTable(),
            ts: Date.now()
        }, extra || {});

        if (_bc) {
            try { _bc.postMessage(packet); } catch (_) {}
        }
        if (_channel && _channelReady) {
            try {
                const p = _channel.send({
                    type: "broadcast",
                    event: "profile_evt",
                    payload: packet
                });
                if (p && typeof p.catch === "function") p.catch(() => {});
            } catch (_) {}
        }
        return packet;
    }

    // === Kanallarga ulanish (presence YO'Q!) ===

    function _bindBroadcastChannel() {
        if (_bc || typeof BroadcastChannel === "undefined") return;
        try {
            _bc = new BroadcastChannel(BC_CHANNEL_NAME);
            _bc.onmessage = function (e) {
                _handleIncomingEvent(e && e.data);
            };
        } catch (_) {}
    }

    function _connectSupabase(client) {
        if (!client || typeof client.channel !== "function" || _sb === client) return;
        if (_channel && _sb && typeof _sb.removeChannel === "function") {
            try { _sb.removeChannel(_channel); } catch (_) {}
        }
        _sb = client;
        _channelReady = false;
        try {
            _channel = _sb.channel(SB_CHANNEL_NAME, {
                config: { broadcast: { self: false } }
            });
            _channel
                .on("broadcast", { event: "profile_evt" }, function (ev) {
                    _handleIncomingEvent(ev && ev.payload);
                })
                .subscribe(function (status) {
                    _channelReady = (status === "SUBSCRIBED");
                    if (_channelReady && _pendingRetryRec) {
                        _flushSelfDbSave();
                    }
                });
        } catch (err) {
            console.warn("ShishaSync channel error:", err);
        }
    }

    // === Profilni bazaga xavfsiz & kafolatli saqlash (chiqib ketishda yo'qolmaydi) ===

    function _ensureRetryLoop() {
        if (_onlineRetryTimer) return;
        _onlineRetryTimer = setInterval(function () {
            if (!_pendingRetryRec) {
                clearInterval(_onlineRetryTimer);
                _onlineRetryTimer = null;
                return;
            }
            if (_isOnlineDbConnected()) {
                _flushSelfDbSave();
            }
        }, 1500);
    }

    async function _flushSelfDbSave() {
        if (_profileSaveTimer) {
            clearTimeout(_profileSaveTimer);
            _profileSaveTimer = null;
        }
        const target = _pendingProfileRec || _pendingRetryRec;
        if (!target) return;

        if (!_isOnlineDbConnected()) {
            _pendingRetryRec = target;
            _pendingProfileRec = null;
            _ensureRetryLoop();
            return;
        }

        const api = _getOnlineApi();
        if (!api || typeof api.syncProfilePatch !== "function") {
            console.warn("ShishaSync: ShishaOnline.syncProfilePatch topilmadi!");
            return;
        }

        const h = _profileDbHash(target);
        if (h === _lastSavedProfileHash) {
            _pendingProfileRec = null;
            _pendingRetryRec = null;
            return;
        }

        if (_saveInFlight) {
            _pendingRetryRec = target;
            return;
        }

        _pendingProfileRec = null;
        _pendingRetryRec = null;
        _saveInFlight = true;

        try {
            const res = await api.syncProfilePatch(target);
            if (res && res.ok) {
                _lastSavedProfileHash = _profileDbHash(_getMe());
            } else if (res && res.error === "name_taken") {
                _toast("⚠️ Bu nik serverda band! Boshqa nik kiriting.");
                if (typeof api.refreshTablePlayers === "function") {
                    api.refreshTablePlayers(_getActiveTable());
                }
            } else if (res && res.error === "not_connected") {
                _pendingRetryRec = target;
                _ensureRetryLoop();
            } else {
                const errTxt = (res && res.error) ? String(res.error) : "saqlanmadi";
                console.warn("ShishaSync DB save warning:", errTxt);
                _toast("⚠️ Profil bazaga saqlanmadi: " + errTxt);
            }
        } catch (err) {
            _pendingRetryRec = target;
            _ensureRetryLoop();
            console.warn("ShishaSync DB save error:", err);
        } finally {
            _saveInFlight = false;
            if (_pendingProfileRec) {
                _flushSelfDbSave();
            }
        }
    }

    function _scheduleSelfDbSave(rec, immediate) {
        _pendingProfileRec = rec;
        if (immediate) {
            _flushSelfDbSave();
            return;
        }
        if (_profileSaveTimer) clearTimeout(_profileSaveTimer);
        _profileSaveTimer = setTimeout(function () {
            _flushSelfDbSave();
        }, 120);
    }

    // === Ochiq API (06-profil/* bilan 100% mos) ===

    window.ShishaSync = {
        setSupabaseClient: function (client) {
            _connectSupabase(client);
            if (_pendingRetryRec) _flushSelfDbSave();
        },

        isConnected: function () {
            return Boolean(_channelReady || _isOnlineDbConnected());
        },

        getStatus: function () {
            return {
                channel: SB_CHANNEL_NAME,
                channelReady: _channelReady,
                dbConnected: _isOnlineDbConnected(),
                localBroadcast: Boolean(_bc),
                pendingSave: Boolean(_pendingProfileRec || _pendingRetryRec)
            };
        },

        flushPending: function () {
            return _flushSelfDbSave();
        },

        // Profil o'zgarganda DB (faqat o'zi uchun) va jonli broadcast yuboradi
        pushProfile: function (rec, oldName, immediate) {
            const src = rec || _getMe();
            const isSelf = _isSelfRecord(src);

            if (isSelf) {
                _scheduleSelfDbSave(src, immediate !== false);
            }

            const payload = _buildProfileBroadcastPayload(src);
            _sendPacket("profile_update", {
                payload: payload,
                oldName: String(oldName || payload.name).slice(0, 24)
            });
        },

        // Shaxsiy xabar (DM)
        sendDm: function (target, msg) {
            if (!msg || !msg.text) return;
            const tMeta = _resolveTargetMeta(target);
            if (!tMeta.name && !tMeta.pid) return;
            _sendPacket("dm_message", {
                target: tMeta.name,
                targetName: tMeta.name,
                targetId: tMeta.id,
                targetPid: tMeta.pid,
                msg: {
                    text: String(msg.text).slice(0, 200),
                    time: msg.time || new Date().toTimeString().slice(0, 5),
                    ts: Number(msg.ts) || Date.now()
                }
            });
        },

        // Bon sovg'a: onlayn bo'lsa Supabase RPC orqali (yo'q bo'lsa yolg'on ko'rsatmaydi!)
        sendBonGift: function (rec, raw, received) {
            const amount = Math.trunc(Number(raw) || 0);
            const recv = Math.trunc(Number(received) || 0);
            if (!rec || amount <= 0 || recv <= 0) return;

            const tMeta = _resolveTargetMeta(rec);
            const cfg = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) ? GAME_CONFIG : {};
            const pct = Math.max(1, Math.min(100, Number(cfg.bonReceivePercent) || Math.round((recv / amount) * 100) || 50));

            const api = _getOnlineApi();
            if (_isOnlineDbConnected()) {
                if (!api || typeof api.sendBonGift !== "function") {
                    _rollbackBonGiftLocal(rec, amount, recv);
                    _toast("⚠️ Serverda Bon o'tkazish funksiyasi (shisha_gift_bon) ulanmagan! Balans qaytarildi.");
                    return;
                }
                if (!(tMeta.pid > 0)) {
                    _rollbackBonGiftLocal(rec, amount, recv);
                    _toast("⚠️ Qabul qiluvchi o'yinchining server ID si topilmadi! Balans qaytarildi.");
                    return;
                }
                api.sendBonGift(tMeta.pid, amount, pct).then(function (res) {
                    if (res && res.ok) {
                        try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                        try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}
                        _sendPacket("bon_gift_notify", {
                            target: tMeta.name,
                            targetName: tMeta.name,
                            targetId: tMeta.id,
                            targetPid: tMeta.pid,
                            raw: amount,
                            received: Number(res.received) || recv,
                            dbSynced: true
                        });
                    } else {
                        _rollbackBonGiftLocal(rec, amount, recv);
                        if (typeof api.refreshTablePlayers === "function") {
                            api.refreshTablePlayers(_getActiveTable());
                        }
                        _toast("⚠️ " + _humanGiftError(res && res.error));
                    }
                }).catch(function (err) {
                    _rollbackBonGiftLocal(rec, amount, recv);
                    if (typeof api.refreshTablePlayers === "function") {
                        api.refreshTablePlayers(_getActiveTable());
                    }
                    _toast("⚠️ " + _humanGiftError(err && err.message ? err.message : "Internet xatosi"));
                });
                return;
            }

            // Supabase umuman ulanmagan bo'lsa lokal sinov
            _sendPacket("bon_gift_notify", {
                target: tMeta.name,
                targetName: tMeta.name,
                targetId: tMeta.id,
                targetPid: tMeta.pid,
                raw: amount,
                received: recv,
                dbSynced: false
            });
        },

        // Muzika sovg'asi (bir stoldagi o'yinchilarga)
        sendMusic: function (target, track) {
            if (!track) return;
            const targetName = (target && typeof target === "object") ? String(target.name || "") : String(target || "");
            _sendPacket("music_dedicate", {
                target: targetName.slice(0, 24),
                targetName: targetName.slice(0, 24),
                track: String(track).slice(0, 120)
            });
        },

        sendChat: function (msg) {
            const api = _getOnlineApi();
            if (api && typeof api.sendChatMessage === "function" && msg && msg.text) {
                return api.sendChatMessage(msg.text, Boolean(msg.isSystem));
            }
            return Promise.resolve(false);
        },

        getCurrentTable: function () {
            return _getActiveTable();
        }
    };

    function _bindLifecycleFlush() {
        window.addEventListener("pagehide", function () { _flushSelfDbSave(); });
        window.addEventListener("beforeunload", function () { _flushSelfDbSave(); });
        window.addEventListener("online", function () { if (_pendingRetryRec) _flushSelfDbSave(); });
        document.addEventListener("visibilitychange", function () {
            if (document.visibilityState === "hidden") _flushSelfDbSave();
        });
    }

    function _init() {
        _bindBroadcastChannel();
        _bindLifecycleFlush();
        const found = _detectSupabaseClient();
        if (found) {
            _connectSupabase(found);
            return;
        }
        let tries = 0;
        const timer = setInterval(function () {
            tries += 1;
            const sb = _detectSupabaseClient();
            if (sb) {
                clearInterval(timer);
                _connectSupabase(sb);
                if (_pendingRetryRec) _flushSelfDbSave();
            } else if (tries >= 30) {
                clearInterval(timer);
            }
        }, 1000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", _init);
    } else {
        _init();
    }
})();

;/* ===== js/01-core/ishga-tushirish.js ===== */
"use strict";
// === initShishaGame va DOMContentLoaded ishga tushirish ===
        // === INIT ===
        function initShishaGame() {
            loadGameState();
            loadPinLockState();
            chatMessages = initialMessages.slice();
            renderTopNav();
            renderPlayers();
            renderChat();
            applyGlobalConfigUI();
            syncKlipVisibilityUI();
            if (window.ShishaOnline && typeof window.ShishaOnline.init === "function") {
                window.ShishaOnline.init();
            } else {
                markPlayerActive(GAME_STATE.currentUser.name);
            }

            // Yashirin Admin trigger #1: #section-subtitle ga 5 marta tez bosish
            const sub = document.getElementById("section-subtitle");
            if (sub) {
                sub.addEventListener("click", (e) => {
                    if (e.target.closest("#admin-active-pill")) return;
                    GAME_STATE._subTapCount += 1;
                    clearTimeout(GAME_STATE._subTapTimer);
                    GAME_STATE._subTapTimer = setTimeout(() => { GAME_STATE._subTapCount = 0; }, 2200);
                    if (GAME_STATE._subTapCount >= 5) {
                        GAME_STATE._subTapCount = 0;
                        openAdminPinModal();
                    }
                });
            }

            // Yashirin Admin trigger #2: Ctrl+Shift+A (desktop)
            document.addEventListener("keydown", (e) => {
                if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
                    e.preventDefault();
                    openAdminPinModal();
                } else if (e.key === "Escape") {
                    closeAdminPinModal();
                } else if ((e.key === "Enter" || e.key === " ") && e.target && e.target.classList && e.target.classList.contains("sm-card")) {
                    e.preventDefault();
                    e.target.click();
                }
            });

            // Admin PIN form
            const pinForm = document.getElementById("admin-pin-form");
            if (pinForm) pinForm.addEventListener("submit", submitAdminPin);

            // Admin JSON import
            const imp = document.getElementById("admin-import-file");
            if (imp && typeof handleAdminImportFile === "function") imp.addEventListener("change", handleAdminImportFile);

            // Passive YT scroll listener
            const smBody = document.getElementById("smBody");
            if (smBody) {
                smBody.addEventListener("scroll", () => {
                    if (_ytNextToken && !_ytLoading && smBody.scrollTop + smBody.clientHeight >= smBody.scrollHeight - 100) {
                        loadYtItems(false);
                    }
                }, { passive: true });
            }

            // Tab hidden pause (batareya va CPU tejash)
            document.addEventListener("visibilitychange", () => {
                document.body.classList.toggle("tab-hidden", document.hidden);
                if (!document.hidden) {
                    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                        window.ShishaOnline.heartbeat();
                        window.ShishaOnline.refreshTablePlayers(GAME_STATE.activeTable);
                    } else {
                        markPlayerActive(GAME_STATE.currentUser.name);
                        checkExpiredPresence();
                    }
                } else {
                    saveGameStateNow();
                }
            });

            const onExitCleanup = () => {
                if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                    window.ShishaOnline.leave();
                } else {
                    handleExplicitExit(GAME_STATE.currentUser.name);
                }
                saveGameStateNow();
            };
            window.addEventListener("pagehide", saveGameStateNow);

            setInterval(checkExpiredPresence, 60000);
        }

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", initShishaGame);
        } else {
            initShishaGame();
        }

;/* ===== js/02-bon/bon-config-va-ui.js ===== */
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

;/* ===== js/02-bon/bon-va-himoya.js ===== */
"use strict";
// === Telegram himoya qalqoni, GameSecurity va BonManager (v22 — dublikat taymer olib tashlandi) ===
(function initSecurityAndBonModule() {
    const shield = document.getElementById("tg-security-shield");
    const gate = document.getElementById("tg-only-gate");
    const contactModal = document.getElementById("sec-contact-modal");
    const confirmModal = document.getElementById("sec-confirm-modal");
    let currentContactUrl = "";
    let playerTag = "ID:" + (GAME_STATE.currentUser.pid || GAME_STATE.currentUser.id || "Yangi") + " " + (GAME_STATE.currentUser.name || "Siz");
    let hasEverFocused = document.hasFocus();
    let blurDebounce = null;
    let suppressBlurUntil = 0;

    function showShield() {
        if (!shield) return;
        _isShieldVisible = true;
        shield.style.display = "flex";
    }
    function hideShield() {
        if (!shield) return;
        if (!document.hidden) {
            _isShieldVisible = false;
            shield.style.display = "none";
        }
    }

    function isMediaOrModalActive() {
        const ae = document.activeElement;
        if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT" || ae.tagName === "IFRAME")) {
            return true;
        }
        const klip = document.getElementById("klip-overlay-card");
        if (klip && !klip.classList.contains("hidden")) return true;
        const yt = document.getElementById("smBackdrop");
        if (yt && (yt.classList.contains("open") || yt.style.display === "flex")) return true;
        return false;
    }

    // Confirm modal listeners
    document.getElementById("sec-confirm-ok-btn")?.addEventListener("click", () => {
        const cb = _safeConfirmCb;
        closeSafeConfirm();
        if (cb) cb();
    });
    document.getElementById("sec-confirm-cancel-btn")?.addEventListener("click", closeSafeConfirm);
    confirmModal?.addEventListener("click", (e) => {
        if (e.target === confirmModal) closeSafeConfirm();
    });

    // Contact modal listeners
    function openContactModal(title, body, targetId, tgUrl) {
        if (!contactModal) return;
        const tEl = document.getElementById("sec-contact-title");
        const bEl = document.getElementById("sec-contact-body");
        const idEl = document.getElementById("sec-contact-target-id");
        const tgBtn = document.getElementById("sec-open-tg-btn");
        if (tEl) tEl.textContent = title || "Bog'lanish";
        if (bEl) bEl.textContent = body || "";
        if (idEl) idEl.textContent = targetId || SECURITY_CONFIG.ADMIN_ID;
        currentContactUrl = tgUrl && isSafeHttpUrl(tgUrl) ? tgUrl : "";
        if (tgBtn) tgBtn.style.display = currentContactUrl ? "inline-flex" : "none";
        contactModal.classList.add("open");
    }
    function closeContactModal() {
        contactModal?.classList.remove("open");
    }
    document.getElementById("sec-copy-id-btn")?.addEventListener("click", () => {
        const txt = document.getElementById("sec-contact-target-id")?.textContent || SECURITY_CONFIG.ADMIN_ID;
        const legacyCopy = () => {
            try {
                const ta = document.createElement("textarea");
                ta.value = txt;
                ta.setAttribute("readonly", "");
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.focus();
                ta.select();
                const ok = document.execCommand("copy");
                document.body.removeChild(ta);
                showToast(ok ? (txt + " nusxalandi") : txt);
            } catch (_) {
                showToast(txt);
            }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(() => showToast(txt + " nusxalandi")).catch(legacyCopy);
        } else {
            legacyCopy();
        }
    });
    document.getElementById("sec-open-tg-btn")?.addEventListener("click", () => {
        if (!currentContactUrl) return;
        suppressBlurUntil = Date.now() + 2500;
        if (_tgApp && typeof _tgApp.openTelegramLink === "function" && currentContactUrl.startsWith("https://t.me/")) {
            _tgApp.openTelegramLink(currentContactUrl);
        } else {
            window.open(currentContactUrl, "_blank", "noopener,noreferrer");
        }
    });
    document.getElementById("sec-close-contact-btn")?.addEventListener("click", closeContactModal);
    contactModal?.addEventListener("click", (e) => {
        if (e.target === contactModal) closeContactModal();
    });

    // Fayl tanlash / Telegram havola paytida qalqon chiqmasligi uchun
    document.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest('input[type="file"], label, [data-action="adm-import-json"], iframe, .klip-overlay-card, #smBackdrop')) {
            suppressBlurUntil = Date.now() + 4000;
        }
    }, true);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            if (typeof saveBonState === "function") saveBonState();
            showShield();
        } else {
            hideShield();
        }
    });
    window.addEventListener("focus", () => {
        hasEverFocused = true;
        clearTimeout(blurDebounce);
        hideShield();
    });
    window.addEventListener("blur", () => {
        if (!hasEverFocused) return;
        if (Date.now() < suppressBlurUntil) return;
        if (isMediaOrModalActive()) return;
        clearTimeout(blurDebounce);
        blurDebounce = setTimeout(() => {
            if (!document.hasFocus() && Date.now() >= suppressBlurUntil && !isMediaOrModalActive()) {
                showShield();
            }
        }, 450);
    });
    window.addEventListener("pagehide", () => {
        if (typeof saveBonState === "function") saveBonState();
    });
    shield?.addEventListener("click", hideShield);

    // Nusxalash / o'ng tugma / skrinshot tugmalari himoyasi
    const isEditable = (el) => el && el.closest && el.closest('input, textarea, select, [contenteditable="true"], .allow-copy');
    document.addEventListener("contextmenu", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
    document.addEventListener("dragstart", (e) => { if (e.target && (e.target.tagName === "IMG" || e.target.tagName === "SVG")) e.preventDefault(); });
    document.addEventListener("copy", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
    document.addEventListener("cut", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
    document.addEventListener("keydown", (e) => {
        const key = (e.key || "").toLowerCase();
        const ctrlOrMeta = e.ctrlKey || e.metaKey;
        const blocked =
            e.key === "PrintScreen" ||
            e.key === "F12" ||
            (ctrlOrMeta && ["s", "p", "u"].includes(key)) ||
            (ctrlOrMeta && e.shiftKey && ["i", "j", "c", "s"].includes(key));
        if (blocked) {
            e.preventDefault();
            showShield();
            if (e.key === "PrintScreen" && navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText("").catch(() => {});
            }
            setTimeout(hideShield, 1600);
        }
    });

    // Yengil suv belgisi (60s da 1 marta yangilanadi — qotish bermaydi)
    let restoringDom = false;
    function ensureWatermarkLayer() {
        let layer = document.getElementById("tg-watermark-layer");
        if (!layer) {
            layer = document.createElement("div");
            layer.id = "tg-watermark-layer";
            layer.setAttribute("aria-hidden", "true");
            document.body.appendChild(layer);
            attachAttrObserver(layer, () => {
                if (layer.style.display === "none" || layer.style.visibility === "hidden" || Number(layer.style.opacity) < 0.9) {
                    updateWatermark();
                }
            });
        }
        layer.style.display = "block";
        layer.style.visibility = "visible";
        layer.style.opacity = "1";
        layer.style.pointerEvents = "none";
        layer.style.position = "fixed";
        layer.style.inset = "0";
        layer.style.zIndex = "9990";
        return layer;
    }

    function updateWatermark() {
        if (document.hidden) return;
        restoringDom = true;
        try {
            const layer = ensureWatermarkLayer();
            const now = new Date();
            const stamp =
                String(now.getHours()).padStart(2, "0") + ":" +
                String(now.getMinutes()).padStart(2, "0") + " " +
                String(now.getDate()).padStart(2, "0") + "." +
                String(now.getMonth() + 1).padStart(2, "0");
            const canvas = document.createElement("canvas");
            canvas.width = 230;
            canvas.height = 140;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate((-24 * Math.PI) / 180);
            ctx.font = "600 11.5px sans-serif";
            ctx.fillStyle = "rgba(200, 210, 225, " + SECURITY_CONFIG.WATERMARK_OPACITY + ")";
            ctx.textAlign = "center";
            ctx.fillText(playerTag, 0, -5);
            ctx.font = "500 10.5px sans-serif";
            ctx.fillText(stamp, 0, 10);
            layer.style.backgroundImage = "url(" + canvas.toDataURL("image/png") + ")";
            layer.style.backgroundPosition = Math.floor(Math.random() * 44) + "px " + Math.floor(Math.random() * 34) + "px";
        } finally {
            restoringDom = false;
        }
    }

    function attachAttrObserver(node, onTamper) {
        if (!node || typeof MutationObserver === "undefined") return;
        const ob = new MutationObserver(() => {
            if (restoringDom) return;
            restoringDom = true;
            try { onTamper(); } finally { restoringDom = false; }
        });
        ob.observe(node, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
    }

    if (typeof MutationObserver !== "undefined") {
        const bodyChildObs = new MutationObserver(() => {
            if (restoringDom) return;
            restoringDom = true;
            try {
                if (!document.getElementById("tg-watermark-layer")) updateWatermark();
                if (shield && !document.getElementById("tg-security-shield")) document.body.appendChild(shield);
                if (gate && !document.getElementById("tg-only-gate")) document.body.appendChild(gate);
            } finally {
                restoringDom = false;
            }
        });
        bodyChildObs.observe(document.body, { childList: true, subtree: false });

        const initWm = document.getElementById("tg-watermark-layer");
        attachAttrObserver(initWm, () => {
            if (initWm.style.display === "none" || initWm.style.visibility === "hidden" || Number(initWm.style.opacity) < 0.9) {
                updateWatermark();
            }
        });
        attachAttrObserver(shield, () => {
            if (_isShieldVisible && shield.style.display !== "flex") shield.style.display = "flex";
        });
        attachAttrObserver(gate, () => {
            if (SECURITY_CONFIG.REQUIRE_TELEGRAM && !_isInsideTelegram && gate.style.display !== "flex") {
                gate.style.display = "flex";
            }
        });
    }

    // Telegram WebApp SDK bog'lash
    let _tgBound = false;
    function bindTelegramSdk() {
        if (_tgBound) return;
        const tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
        if (!tg) return;
        _tgBound = true;
        _tgApp = tg;
        _isInsideTelegram = Boolean(tg.initData && tg.initData.length > 0);
        if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
            const u = tg.initDataUnsafe.user;
            if (GAME_STATE && GAME_STATE.currentUser && !GAME_STATE.currentUser.tgId) {
                GAME_STATE.currentUser.tgId = String(u.id);
            }
            playerTag = "ID:" + u.id + (u.username ? " @" + u.username : "");
            updateWatermark();
        }
        try {
            if (typeof tg.ready === "function") tg.ready();
            if (typeof tg.expand === "function") tg.expand();
            if (typeof tg.disableVerticalSwipes === "function") tg.disableVerticalSwipes();
            if (typeof tg.enableClosingConfirmation === "function") tg.enableClosingConfirmation();
            if (typeof tg.onEvent === "function") {
                tg.onEvent("deactivated", showShield);
                tg.onEvent("activated", hideShield);
            }
        } catch (_) {}
        if (SECURITY_CONFIG.REQUIRE_TELEGRAM && !_isInsideTelegram && gate) {
            gate.style.display = "flex";
        }
        const secTxt = document.getElementById("bon-sec-text");
        const secDot = document.getElementById("bon-sec-dot");
        if (secTxt) secTxt.textContent = _isInsideTelegram ? "Telegram himoya faol" : "Test rejimi (himoya faol)";
        if (secDot) secDot.classList.toggle("warn", !_isInsideTelegram);
    }

    bindTelegramSdk();
    window.addEventListener("load", () => {
        bindTelegramSdk();
        if (SECURITY_CONFIG.REQUIRE_TELEGRAM && !_isInsideTelegram && gate) {
            gate.style.display = "flex";
        }
    });

    // Watermark: 60s da 1 marta (batareya va CPU tejaladi)
    updateWatermark();
    setInterval(updateWatermark, 60000);

    // BonManager endi SHISHA_BON_UI ga ulanadi — 2x taymer sanash yo'q!
    window.GameSecurity = {
        setPlayer: function (id, username) {
            playerTag = "ID:" + String(id) + (username ? " @" + String(username).replace(/^@/, "") : "");
            updateWatermark();
        },
        getInitData: function () { return (_tgApp && _tgApp.initData) ? _tgApp.initData : ""; },
        isTelegram: function () { return _isInsideTelegram; },
        isShieldActive: function () { return _isShieldVisible; }
    };

    window.BonManager = {
        getState: function () { return Object.assign({}, _bonState); },
        getAdminId: function () { return SECURITY_CONFIG.ADMIN_ID; },
        getAdminUrl: function () { return resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, GAME_CONFIG.adminTelegramUrl); },
        openContactModal: openContactModal,
        openPackagePrompt: function (heartsVal, bonusTxt, priceTxt) {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.openPriceEditor === "function" && typeof openPackageOrderModal === "function") {
                openPackageOrderModal({
                    kind: "pkg",
                    hearts: Number(heartsVal) || 0,
                    bonus: bonusTxt || "",
                    bonusNum: parseInt(String(bonusTxt || "").replace(/\D+/g, ""), 10) || 0,
                    price: priceTxt || "Admin (ID 1)",
                    tier: Number(heartsVal) >= 100000 ? "mythic" : Number(heartsVal) >= 50000 ? "legend" : "epic"
                });
                return;
            }
            const msg = formatBonNum(heartsVal) + " bon" + (bonusTxt ? " (" + bonusTxt + ")" : "") +
                " paketini olish uchun " + SECURITY_CONFIG.ADMIN_ID + " bilan bog'laning." +
                (priceTxt && priceTxt !== "Admin (ID 1)" ? " Narx: " + priceTxt + "." : "");
            openContactModal(
                "Bon paket sotib olish",
                msg,
                SECURITY_CONFIG.ADMIN_ID,
                resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, GAME_CONFIG.adminTelegramUrl)
            );
        },
        openVipPrompt: function (vipName) {
            openContactModal(
                vipName + " faollashtirish",
                vipName + " maqomini olish uchun " + SECURITY_CONFIG.ADMIN_ID + " bilan bog'laning.",
                SECURITY_CONFIG.ADMIN_ID,
                resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, GAME_CONFIG.adminTelegramUrl)
            );
        },
        openAdminContact: function () {
            openContactModal(
                "Admin bilan bog'lanish",
                "Bon paketlar, VIP va texnik masalalar bo'yicha " + SECURITY_CONFIG.ADMIN_ID + " ga murojaat qiling.",
                SECURITY_CONFIG.ADMIN_ID,
                resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, GAME_CONFIG.adminTelegramUrl)
            );
        },
        openModeratorContact: function () {
            openContactModal(
                "Moderator bilan bog'lanish",
                "O'yin tartibi va savollar bo'yicha Moderator ga murojaat qiling.",
                SECURITY_CONFIG.MODERATOR_ID,
                resolveContactUrl(SECURITY_CONFIG.MODERATOR_TG_USERNAME, "")
            );
        },
        resetTimer: function () {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.resetTimer === "function") {
                return window.SHISHA_BON_UI.resetTimer();
            }
        },
        claimTimer: function () {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.claimTimer === "function") {
                return window.SHISHA_BON_UI.claimTimer();
            }
        },
        claimFriday: function () {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.claimFriday === "function") {
                return window.SHISHA_BON_UI.claimFriday();
            }
        },
        claimLeague: function () {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.claimLeague === "function") {
                return window.SHISHA_BON_UI.claimLeague();
            }
        }
    };
})();

;/* ===== js/17-butilka-opish/butilka-opish.js ===== */
"use strict";
/* ==========================================================================
   Shisha-game — Premium Butelka va Strelka, Avto-aylanish (10s),
   Qiz <-> Bola juftligi, Ixcham markaziy oyna, Rad qilish / O'pish,
   Profilga +1 va tepa-o'ng sanagich.
   Joylashuv: js/17-butilka-opish/butilka-opish.js
   Eski CSS/JS fayllarga tegmasdan ishlaydi.
   ========================================================================== */
(function () {
    if (window.__BO_MODULE_LOADED__) return;
    window.__BO_MODULE_LOADED__ = true;

    const BO_CONFIG = {
        AUTO_SPIN_ENABLED: true,    // Navbat kelganda butelka o'zi aylanishini yoqish
        AUTO_SPIN_SECONDS: 10,      // Necha soniyada o'zi aylanishi
        WAIT_SECONDS: 10,           // O'rtada tanlov kutish vaqti (soniya)
        SPIN_DURATION_MS: 3950,     // Butelka aylanish davomiyligi (CSS 3.85s ga mos)
        PRE_CHOICE_HOLD_MS: 480,    // Strelka kimga tushganini ko'rsatib turish vaqti
        MOVE_TO_CENTER_MS: 400,     // O'rtaga chiqish va joyiga qaytish tezligi
        RESULT_HOLD_MS: 850,        // Natija ko'rinib turish vaqti
        SPIN_FULL_TURNS: 5,         // To'liq aylanishlar soni
        STRICT_OWN_TURN: false,     // Supabase ulanganda true qiling (faqat navbat egasi aylantiradi)
        MULTIPLAYER_MODE: false,    // Supabase ulanganda true qiling (ikkala o'yinchi ham bosishini kutadi)
        CHOICE_TITLE: "Tanlovingiz",
        BTN_REFUSE: "Rad qilish",
        BTN_KISS: "O'pish"
    };

    const RING_RADIUS = 48;
    const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

    const boState = {
        turnPlayerId: null,
        isChoiceOpen: false,
        resolving: false,
        timerId: null,
        timeLeft: BO_CONFIG.WAIT_SECONDS,
        autoSpinTimerId: null,
        autoSpinLeft: BO_CONFIG.AUTO_SPIN_SECONDS,
        consecutiveAutoSkips: 0,
        spinner: null,
        target: null,
        choices: { spinner: null, target: null },
        genderOverrides: Object.create(null),
        observer: null,
        decorateTimer: null,
        stageEl: null
    };

    /* -------------------- 1. YORDAMCHI FUNKSIYALAR -------------------- */
    function getPlayers() {
        try {
            if (typeof players !== "undefined" && Array.isArray(players)) return players;
        } catch (e) {}
        return Array.isArray(window.players) ? window.players : [];
    }

    function getGameState() {
        try {
            if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
        } catch (e) {}
        if (!window.GAME_STATE) window.GAME_STATE = { isSpinning: false, currentRotation: 0 };
        return window.GAME_STATE;
    }

    function safeToast(msg) {
        if (typeof window.showToast === "function") {
            window.showToast(msg);
        }
    }

    function safeChat(text) {
        if (typeof window.addChatMessage === "function") {
            window.addChatMessage({ text: text, isSystem: true });
        }
    }

    function safeSave() {
        if (typeof window.scheduleSaveState === "function") {
            window.scheduleSaveState();
        }
    }

    function safeCssEscape(val) {
        const s = String(val == null ? "" : val);
        if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(s);
        return s.replace(/([^\w-])/g, "\\$1");
    }

    function findSeatEl(playerId) {
        return document.getElementById("seat-" + String(playerId));
    }

    function findPlayerById(id) {
        const list = getPlayers();
        const key = String(id);
        for (let i = 0; i < list.length; i++) {
            if (String(list[i].id) === key) return list[i];
        }
        return null;
    }

    function getMyPlayerId() {
        const gs = getGameState();
        if (gs.currentUserId != null) return String(gs.currentUserId);
        if (gs.myPlayerId != null) return String(gs.myPlayerId);
        if (gs.currentUser && gs.currentUser.id != null) return String(gs.currentUser.id);
        const list = getPlayers();
        return list.length ? String(list[0].id) : null;
    }

    function isSafeImg(src) {
        if (!src) return false;
        if (typeof window.isSafeImageSrc === "function") return window.isSafeImageSrc(src);
        return /^(https?:|data:image\/|blob:|\/|\.{1,2}\/|[a-zA-Z0-9_-]+\/)/.test(String(src));
    }

    function safeGrad(cls) {
        if (typeof window.safeGradientClass === "function") return window.safeGradientClass(cls);
        return String(cls || "from-pink-500 to-purple-600");
    }

    function getFrameClass(p) {
        if (typeof window.getTableFrameByKey === "function") {
            const fObj = window.getTableFrameByKey((p && p.tableFrame) || "none");
            return fObj ? (String(fObj.cls || "") + " " + String(fObj.anim || "")).trim() : "border-2 border-white/40";
        }
        return "border-2 border-white/40";
    }

    function tableKiss(id, add) {
        const t = Number(typeof GAME_STATE !== "undefined" && GAME_STATE.activeTable) || 1;
        if (!window.__tableKiss || window.__tableKiss.t !== t) window.__tableKiss = { t: t, n: {} };
        const n = window.__tableKiss.n;
        if (add) n[id] = (n[id] || 0) + 1;
        return n[id] || 0;
    }

    function getKissCount(p) {
        if (!p) return 0;
        if (p.stsMetrics && p.stsMetrics.kiss != null) {
            return Math.max(0, Number(p.stsMetrics.kiss) || 0);
        }
        if (p.kiss != null) return Math.max(0, Number(p.kiss) || 0);
        return 0;
    }

    function addKissToPlayer(p) {
        if (!p) return { added: false, blocked: false, count: 0 };
        if (p.kissBlocked === true) {
            return { added: false, blocked: true, count: getKissCount(p) };
        }
        if (!p.stsMetrics || typeof p.stsMetrics !== "object") {
            p.stsMetrics = {};
        }
        const nextVal = (Number(p.stsMetrics.kiss) || 0) + 1;
        p.stsMetrics.kiss = nextVal;
        tableKiss(p.id, true);
        updateKissBadgeEverywhere(p.id, nextVal, p.name);
        return { added: true, blocked: false, count: nextVal };
    }

    function updateKissBadgeEverywhere(playerId, count, playerName) {
        const safeCount = String(Math.max(0, Number(count) || 0));
        const badges = document.querySelectorAll('.bo-kiss-badge[data-bo-kiss-for="' + safeCssEscape(playerId) + '"]');
        for (let i = 0; i < badges.length; i++) {
            const n = tableKiss(playerId);
            badges[i].textContent = String(n);
            badges[i].style.display = n ? "" : "none";
        }
        const profileModal = document.getElementById("profile-modal");
        if (profileModal && !profileModal.classList.contains("hidden")) {
            const idEl = document.getElementById("modal-player-id");
            const nameEl = document.getElementById("modal-name");
            const modalKissEl = document.getElementById("modal-stat-kiss-count");
            if (modalKissEl) {
                const idText = idEl ? String(idEl.textContent || "") : "";
                const nameText = nameEl ? String(nameEl.textContent || "").trim() : "";
                const idMatch = idText && new RegExp("(^|\\D)" + String(playerId).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\D|$)").test(idText);
                const nameMatch = playerName && nameText === String(playerName).trim();
                if (idMatch || nameMatch) {
                    modalKissEl.textContent = safeCount;
                }
            }
        }
    }

    /* -------------------- 2. JINSNI ANIQLASH (QIZ <-> BOLA) -------------------- */
    const FEMALE_VALUES = {
        "f": 1, "female": 1, "girl": 1, "woman": 1, "lady": 1, "w": 1,
        "qiz": 1, "ayol": 1, "qizbola": 1, "qiz bola": 1,
        "аёл": 1, "қиз": 1, "қиз бола": 1, "киз": 1, "киз бола": 1,
        "ж": 1, "жен": 1, "женский": 1, "девушка": 1, "девочка": 1
    };
    const MALE_VALUES = {
        "m": 1, "male": 1, "boy": 1, "man": 1, "guy": 1,
        "bola": 1, "yigit": 1, "erkak": 1, "ogil": 1, "o'g'il": 1,
        "эркак": 1, "бола": 1, "йигит": 1, "ўғил": 1, "угил": 1,
        "м": 1, "муж": 1, "мужской": 1, "парень": 1, "мальчик": 1
    };
    const FEMALE_EMOJIS = ["👩", "👧", "💃", "👸", "👰", "🧕", "👱‍♀️", "🙋‍♀️", "💁‍♀️", "🙆‍♀️", "🙇‍♀️", "👩‍"];
    const MALE_EMOJIS = ["👨", "👦", "🕺", "🤴", "🧔", "🤵", "👱‍♂️", "🙋‍♂️", "💁‍♂️", "🙆‍♂️", "🙇‍♂️", "👨‍"];

    const FEMALE_NAMES = {
        malika: 1, madina: 1, sevara: 1, nilufar: 1, dilnoza: 1, dildora: 1,
        dilafruz: 1, guli: 1, gulnora: 1, gulmira: 1, gulchexra: 1, zarnigor: 1,
        ziyoda: 1, zarina: 1, umida: 1, nozima: 1, nigora: 1, kamola: 1,
        shahlo: 1, shahzoda: 1, shaxzoda: 1, asila: 1, aziza: 1, amina: 1,
        amani: 1, mubina: 1, mohira: 1, munisa: 1, rayhon: 1, roziya: 1,
        laylo: 1, lola: 1, laziza: 1, nafisa: 1, noila: 1, nargiza: 1,
        oydin: 1, oysha: 1, farida: 1, feruza: 1, fotima: 1, husnora: 1,
        halima: 1, zuhra: 1, sabina: 1, sabi: 1, safiya: 1, samira: 1,
        sanam: 1, saodat: 1, maftuna: 1, marjona: 1, mohlaroyim: 1, pari: 1,
        ifora: 1, iforim: 1, darya: 1, anna: 1, elena: 1, olga: 1, alina: 1,
        dina: 1, mila: 1, yulduz: 1, palmira: 1, qiz: 1, girl: 1,
        sevinch: 1, shirin: 1, komila: 1, jasmina: 1, gulbahor: 1, durdona: 1,
        muxlisa: 1, muslima: 1, soliha: 1, shukrona: 1, sarvinoz: 1, ruxshona: 1,
        diyora: 1, "диёра": 1,
        "малика": 1, "мадина": 1, "севара": 1, "нилуфар": 1, "дилноза": 1,
        "гулмира": 1, "зиёда": 1, "зарина": 1, "нигора": 1, "камола": 1,
        "шахло": 1, "азиза": 1, "амина": 1, "муниса": 1, "райхон": 1,
        "лола": 1, "нафиса": 1, "наргиза": 1, "феруза": 1, "сабина": 1,
        "мафтуна": 1, "маржона": 1, "пари": 1, "севинч": 1, "ширин": 1, "жасмина": 1
    };
    const MALE_NAMES = {
        jasur: 1, jamshid: 1, javohir: 1, jalol: 1, jahongir: 1, umar: 1,
        ulugbek: 1, temur: 1, timur: 1, bobur: 1, behruz: 1, bekzod: 1,
        bilol: 1, doniyor: 1, davron: 1, dilshod: 1, diyor: 1, elyor: 1,
        elmurod: 1, farrux: 1, farruh: 1, firdavs: 1, hamza: 1, hasan: 1,
        husan: 1, ibrohim: 1, islombek: 1, islom: 1, ismail: 1, komil: 1,
        karimov: 1, kamron: 1, laziz: 1, mansur: 1, miraziz: 1, murod: 1,
        mustafo: 1, nodir: 1, nurbek: 1, otabek: 1, olim: 1, qudrat: 1,
        rahim: 1, rustam: 1, ravshan: 1, sardor: 1, sarvar: 1, sherzod: 1,
        shoxrux: 1, shohrux: 1, shuhrat: 1, sobir: 1, suhrob: 1, tohir: 1,
        umed: 1, usmon: 1, valijon: 1, xurshid: 1, xuligan: 1, yusuf: 1,
        zafar: 1, zoir: 1, ali: 1, aziz: 1, amir: 1, akmal: 1, alisher: 1,
        anvar: 1, arslon: 1, asad: 1, asror: 1, botir: 1, doston: 1,
        erkin: 1, ilyos: 1, muxtor: 1, odil: 1, sanjar: 1, shavkat: 1,
        tagaev: 1, mentol: 1, daryabaev: 1, palmer: 1, bola: 1, yigit: 1, boy: 1,
        abbos: 1, abror: 1, akbar: 1, azamat: 1, bahriddin: 1, bunyod: 1,
        mirjalol: 1, muhammad: 1, navroz: 1, oqil: 1, shohruh: 1, ulug: 1,
        "жасур": 1, "жамшид": 1, "жавохир": 1, "умар": 1, "темур": 1,
        "бобур": 1, "бехруз": 1, "бекзод": 1, "дониёр": 1, "даврон": 1,
        "дилшод": 1, "диёр": 1, "элёр": 1, "фаррух": 1, "хасан": 1,
        "хусан": 1, "ислом": 1, "камрон": 1, "мурод": 1, "нодир": 1,
        "отабек": 1, "рустам": 1, "сардор": 1, "сарвар": 1, "шерзод": 1,
        "шухрат": 1, "алишер": 1, "анвар": 1, "достон": 1, "санжар": 1,
        "юсуф": 1, "зафар": 1, "азиз": 1, "амир": 1, "акмал": 1, "али": 1
    };

    function getPlayerGender(p) {
        if (!p) return "";
        const idKey = String(p.id);
        if (boState.genderOverrides[idKey]) return boState.genderOverrides[idKey];

        const rawFields = [p.gender, p.sex, p.jins, p.jinsi, p.g];
        for (let i = 0; i < rawFields.length; i++) {
            const v = String(rawFields[i] == null ? "" : rawFields[i]).trim().toLowerCase();
            if (!v) continue;
            if (FEMALE_VALUES[v]) return "f";
            if (MALE_VALUES[v]) return "m";
        }
        if (p.isFemale === true) return "f";
        if (p.isMale === true) return "m";

        const em = String(p.emoji || "");
        if (em) {
            for (let i = 0; i < FEMALE_EMOJIS.length; i++) {
                if (em.indexOf(FEMALE_EMOJIS[i]) !== -1) return "f";
            }
            for (let i = 0; i < MALE_EMOJIS.length; i++) {
                if (em.indexOf(MALE_EMOJIS[i]) !== -1) return "m";
            }
        }

        const cleanName = String(p.name || "").trim().toLowerCase();
        if (cleanName) {
            const splitRe = new RegExp("[^a-z\\u0400-\\u04ff']+", "i");
            const tokens = cleanName.split(splitRe);
            for (let i = 0; i < tokens.length; i++) {
                const tok = tokens[i];
                if (!tok) continue;
                if (FEMALE_NAMES[tok]) return "f";
                if (MALE_NAMES[tok]) return "m";
            }
        }
        return "";
    }

    function isOppositeGender(a, b) {
        const ga = getPlayerGender(a);
        const gb = getPlayerGender(b);
        return (ga === "m" && gb === "f") || (ga === "f" && gb === "m");
    }

    window.boSetPlayerGender = function (playerId, gender) {
        const v = String(gender == null ? "" : gender).trim().toLowerCase();
        if (FEMALE_VALUES[v]) boState.genderOverrides[String(playerId)] = "f";
        else if (MALE_VALUES[v]) boState.genderOverrides[String(playerId)] = "m";
        else delete boState.genderOverrides[String(playerId)];
    };

    /* -------------------- 3. PREMIUM CSS STILLAR -------------------- */
    function injectStyles() {
        if (document.getElementById("bo-module-styles")) return;
        const style = document.createElement("style");
        style.id = "bo-module-styles";
        style.textContent = [
            /* Asosiy avatar qutisi va sanagichlar */
            ".bo-avatar-box{position:relative;width:62px;height:62px;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-sizing:border-box;}",
            ".bo-kiss-badge{position:absolute;top:-6px;right:-6px;z-index:26;min-width:19px;height:17px;padding:0 4px;border-radius:999px;background:linear-gradient(135deg,#f43f5e,#be123c);border:1.5px solid #ffffff;color:#ffffff;font-size:9.5px;font-weight:800;line-height:1;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.5);pointer-events:none;font-variant-numeric:tabular-nums;}",
            ".bo-turn-badge{position:absolute;bottom:-4px;left:-6px;z-index:25;width:19px;height:19px;border-radius:999px;background:linear-gradient(145deg,#0f172a,#1e293b);border:1.5px solid #fbbf24;font-size:10px;display:none;align-items:center;justify-content:center;box-shadow:0 0 8px rgba(251,191,36,0.55),0 2px 6px rgba(0,0,0,0.55);pointer-events:none;}",
            ".seat-card.bo-is-turn .bo-turn-badge{display:inline-flex;}",
            ".seat-card.bo-is-turn .seat-avatar{outline:2px solid rgba(251,191,36,0.9);outline-offset:1px;box-shadow:0 0 14px rgba(251,191,36,0.42);}",

            /* Eski Aylantirish tugmasini va eski pushti halqani butunlay yashirish */
            "#spin-btn,.spin-btn,#game-table .bottle-zone .pulse-ring,.bo-hidden-legacy{display:none !important;visibility:hidden !important;pointer-events:none !important;}",

            /* Markaziy Premium Butelka Zonasi — stolning aynan matematik markazida */
            "#game-table .bottle-zone.bo-premium-zone{position:absolute !important;left:50% !important;top:50% !important;right:auto !important;bottom:auto !important;width:112px !important;height:112px !important;margin:0 !important;padding:0 !important;transform:translate(-50%,-50%) !important;display:flex !important;align-items:center !important;justify-content:center !important;z-index:16 !important;pointer-events:none !important;transition:opacity 0.25s ease !important;}",
            "#game-table .bottle-zone.bo-premium-zone > div{position:relative !important;width:112px !important;height:112px !important;display:flex !important;align-items:center !important;justify-content:center !important;}",

            /* Shaffof oltin-ko'k kompas halqa va 10s progress */
            ".bo-hub-ring{position:absolute !important;left:50% !important;top:50% !important;width:108px !important;height:108px !important;transform:translate(-50%,-50%) !important;border-radius:50%;background:radial-gradient(circle,rgba(15,23,42,0.58) 0%,rgba(15,23,42,0.22) 66%,rgba(251,191,36,0.06) 100%);box-shadow:0 0 22px rgba(56,189,248,0.18),inset 0 0 14px rgba(255,255,255,0.06);border:1px solid rgba(251,191,36,0.26);display:flex;align-items:center;justify-content:center;pointer-events:auto !important;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;z-index:1;transition:transform 0.12s ease,box-shadow 0.25s ease,border-color 0.25s ease;}",
            ".bo-hub-ring:active{transform:translate(-50%,-50%) scale(0.95) !important;}",
            ".bo-hub-ring-svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);pointer-events:none;}",
            ".bo-ring-progress{transition:stroke-dashoffset 0.9s linear,stroke 0.3s ease;}",
            ".bo-hub-ring.is-urgent .bo-ring-progress{stroke:#fbbf24;filter:drop-shadow(0 0 6px rgba(251,191,36,0.95));}",
            ".bo-hub-ring.is-spinning{box-shadow:0 0 30px rgba(251,191,36,0.42),inset 0 0 18px rgba(52,211,153,0.2);border-color:rgba(251,191,36,0.58);}",

            /* Premium SVG Butelka (mavjud <svg id="bottle"> ni bezash, ichma-ich SVG yo'q!) */
            "#bottle.bo-premium-bottle{position:relative !important;width:54px !important;height:108px !important;display:block !important;overflow:visible !important;background:none !important;border:0 !important;transform-origin:50% 50% !important;cursor:pointer !important;pointer-events:auto !important;-webkit-tap-highlight-color:transparent;touch-action:manipulation;z-index:3 !important;filter:drop-shadow(0 5px 12px rgba(0,0,0,0.65)) drop-shadow(0 0 10px rgba(16,185,129,0.22)) !important;transition:transform 3.85s cubic-bezier(0.12,0.85,0.22,1) !important;will-change:transform;}",
            ".bo-bottle-tip-group{transform-origin:50px 14px;transition:filter 0.25s ease,transform 0.25s ease;}",
            "#bottle.bo-premium-bottle.bo-bottle-winner .bo-bottle-tip-group{filter:drop-shadow(0 0 10px #fde047) drop-shadow(0 0 18px #f59e0b);transform:scale(1.22);}",
            "#bottle.bo-premium-bottle.is-idle-pulse .bo-bottle-tip-group{animation:boTipPulse 1.5s ease-in-out infinite;}",

            /* Halqa ostidagi ixcham navbat + 10s ko'rsatkich ("Aylantirish" yozuvisiz) */
            ".bo-turn-pill{position:absolute !important;left:50% !important;top:calc(100% + 4px) !important;transform:translateX(-50%) !important;display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.84);border:1px solid rgba(251,191,36,0.38);color:#f8fafc;font-size:9.5px;font-weight:700;line-height:1.3;max-width:136px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 3px 10px rgba(0,0,0,0.48);pointer-events:none;z-index:4;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);}",
            ".bo-turn-pill-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:86px;}",
            ".bo-turn-pill-sec{color:#38bdf8;font-weight:800;font-variant-numeric:tabular-nums;flex-shrink:0;}",
            ".bo-turn-pill.is-urgent{border-color:rgba(251,191,36,0.9);box-shadow:0 0 10px rgba(251,191,36,0.42);}",
            ".bo-turn-pill.is-urgent .bo-turn-pill-sec{color:#fde047;}",

            /* Ixcham Markaziy Tanlov Oynasi (o'yinchilarni yopmaydi!) */
            ".bo-center-stage{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;pointer-events:none;box-sizing:border-box;}",
            ".bo-panel{position:relative;box-sizing:border-box;pointer-events:auto;width:min(194px,calc(100% - 144px));min-width:166px;max-width:206px;padding:15px 9px 9px;border-radius:16px;display:flex;flex-direction:column;align-items:center;background:transparent;border:1px solid transparent;box-shadow:none;transition:background 0.28s ease,border-color 0.28s ease,box-shadow 0.28s ease;}",
            ".bo-panel.is-ready{background:linear-gradient(160deg,rgba(15,23,42,0.90),rgba(36,16,58,0.90));border-color:rgba(251,191,36,0.46);box-shadow:0 12px 28px rgba(0,0,0,0.62),inset 0 1px 0 rgba(255,255,255,0.18),0 0 18px rgba(236,72,153,0.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}",
            ".bo-choice-title{position:relative;z-index:4;font-size:9.5px;font-weight:800;color:#fde68a;letter-spacing:0.5px;text-transform:uppercase;text-shadow:0 1px 5px rgba(0,0,0,0.8);margin-bottom:6px;text-align:center;line-height:1.05;transition:opacity 0.2s ease;}",
            ".bo-pair-row{position:relative;z-index:4;display:flex;align-items:center;justify-content:center;gap:5px;width:100%;box-sizing:border-box;}",
            ".bo-pair-card{display:flex;flex-direction:column;align-items:center;width:56px;flex-shrink:0;will-change:transform;transition:transform " + BO_CONFIG.MOVE_TO_CENTER_MS + "ms cubic-bezier(0.22,1,0.36,1),opacity 0.25s ease;}",
            ".bo-pair-avatar-wrap{position:relative;width:50px;height:50px;display:flex;align-items:center;justify-content:center;}",
            ".bo-pair-avatar{width:50px;height:50px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:24px;border-radius:11px;box-shadow:0 5px 14px rgba(0,0,0,0.55);}",
            ".bo-pair-avatar img{width:100%;height:100%;object-fit:cover;border-radius:inherit;}",
            ".bo-pair-card .bo-kiss-badge{min-width:16px;height:14px;padding:0 3px;font-size:8px;top:-4px;right:-4px;border-width:1.2px;}",
            ".bo-pair-name{margin-top:2px;max-width:56px;text-align:center;font-size:8.5px;font-weight:700;color:#f8fafc;text-shadow:0 1px 3px rgba(0,0,0,0.95);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.05;}",

            /* Tepada va pastda bir xil Premium Yashil O'pish Strelkalari + Taymer */
            ".bo-pair-mid{width:38px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;transition:opacity 0.2s ease;}",
            ".bo-arc-arrow{position:absolute;left:50%;width:168px;height:48px;pointer-events:none;overflow:visible;z-index:6;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.5)) drop-shadow(0 0 8px rgba(74,222,128,0.45));transition:opacity 0.25s ease,filter 0.25s ease;}",
            ".bo-arc-top{top:-13px;transform:translateX(-50%);}",
            ".bo-arc-bottom{top:-35px;transform:translateX(-50%) rotate(180deg);}",
            ".bo-arc-med{transform-origin:84px 12.5px;animation:boArcMedPulse 2.2s ease-in-out infinite;}",
            ".bo-arc-spark{animation:boArcSparkle 1.8s ease-in-out infinite;}",
            ".bo-arc-spark.s2{animation-delay:0.9s;}",
            ".bo-arc-arrow.is-hidden-state{opacity:0 !important;pointer-events:none;transform:translateX(-50%) scale(0.72);}",
            ".bo-arc-bottom.is-hidden-state{transform:translateX(-50%) rotate(180deg) scale(0.72);}",
            ".bo-arc-arrow.is-pending{opacity:0.95;animation:boArcReach 0.9s ease-in-out infinite;}",
            ".bo-arc-bottom.is-pending{animation:boArcReachBot 0.9s ease-in-out infinite;}",
            ".bo-arc-arrow.is-kiss{opacity:1;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.48)) drop-shadow(0 0 14px rgba(74,222,128,0.95)) drop-shadow(0 0 10px rgba(244,63,94,0.72));}",
            ".bo-arc-arrow.is-kiss .bo-arc-med{animation:boArcMedPulse 0.68s ease-in-out infinite;}",
            ".bo-arc-arrow.is-refuse{opacity:0.96;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.52)) drop-shadow(0 0 12px rgba(239,68,68,0.85));}",
            ".bo-arc-arrow.is-refuse .bo-arc-med,.bo-arc-arrow.is-refuse .bo-arc-spark{animation:none;}",            ".bo-arc-arrow.is-timeout{opacity:0.32;filter:grayscale(0.65);}",
            ".bo-arc-arrow.is-timeout .bo-arc-med,.bo-arc-arrow.is-timeout .bo-arc-spark{animation:none;}",
            ".bo-timer-num{min-width:26px;height:20px;padding:0 5px;border-radius:999px;background:rgba(15,23,42,0.78);border:1px solid rgba(255,255,255,0.18);display:inline-flex;align-items:center;justify-content:center;text-align:center;font-size:12px;font-weight:800;color:#ffffff;font-variant-numeric:tabular-nums;line-height:1;text-shadow:0 1px 4px rgba(0,0,0,0.85);transition:color 0.2s ease,border-color 0.2s ease,transform 0.2s ease;}",
            ".bo-timer-num.is-urgent{color:#fde047;border-color:rgba(251,191,36,0.85);box-shadow:0 0 8px rgba(251,191,36,0.45);transform:scale(1.06);}",

            /* Ixcham va Chiroyli Rad qilish / O'pish tugmalari */
            ".bo-actions-row{position:relative;z-index:5;display:flex;align-items:center;justify-content:center;gap:6px;margin-top:31px;width:100%;transition:opacity 0.2s ease;}",
            ".bo-btn{flex:1;min-width:0;height:29px;padding:0 4px;border:1px solid rgba(255,255,255,0.22);border-radius:9px;font-size:10px;font-weight:800;color:#ffffff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap;letter-spacing:0.1px;box-shadow:0 4px 10px rgba(0,0,0,0.35),inset 0 1px 0 rgba(255,255,255,0.2);transition:transform 0.1s ease,opacity 0.15s ease;-webkit-tap-highlight-color:transparent;}",
            ".bo-btn:active{transform:scale(0.95);}",
            ".bo-btn:disabled{opacity:0.55;cursor:not-allowed;}",
            ".bo-btn-refuse{background:linear-gradient(135deg,#ef4444,#be123c);}",
            ".bo-btn-kiss{background:linear-gradient(135deg,#22c55e,#15803d);}",
            ".bo-btn-ico{font-size:10px;line-height:1;}",

            /* Natija yozuvi (bo'sh bo'lganda joy olmaydi) */
            ".bo-result-note{margin-top:6px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.75);font-size:10px;font-weight:800;color:#fde68a;text-shadow:0 1px 4px rgba(0,0,0,0.9);text-align:center;line-height:1.3;}",
            ".bo-result-note:empty{display:none;margin-top:0;padding:0;}",

            ".bo-ui-hidden{opacity:0 !important;pointer-events:none !important;}",
            ".seat-avatar.bo-winner-glow{outline:2.5px solid #fde047 !important;outline-offset:2px !important;box-shadow:0 0 18px rgba(253,224,71,0.85),0 0 8px rgba(236,72,153,0.65) !important;}",

            "@keyframes boTipPulse{0%,100%{opacity:0.92;transform:scale(1);}50%{opacity:1;transform:scale(1.16);}}",
            "@keyframes boArcMedPulse{0%,100%{transform:scale(1);}50%{transform:scale(1.1);}}",
            "@keyframes boArcSparkle{0%,100%{opacity:0.25;}50%{opacity:1;}}",
            "@keyframes boArcReach{0%,100%{transform:translateX(-50%) scale(0.94);}50%{transform:translateX(-50%) scale(1.03);}}",
            "@keyframes boArcReachBot{0%,100%{transform:translateX(-50%) rotate(180deg) scale(0.94);}50%{transform:translateX(-50%) rotate(180deg) scale(1.03);}}"
        ].join("\n");
        document.head.appendChild(style);
    }

    /* -------------------- 4. PREMIUM SVG GRAFIKALAR -------------------- */
    /* viewBox="0 0 100 200" — index.html dagi mavjud <svg id="bottle"> ga 100% mos */
    function getPremiumBottleInnerSvg() {
        return [
            '<defs>',
            '  <linearGradient id="boArrowGold" x1="0" y1="0" x2="0" y2="1">',
            '    <stop offset="0%" stop-color="#fef9c3"/>',
            '    <stop offset="55%" stop-color="#facc15"/>',
            '    <stop offset="100%" stop-color="#d97706"/>',
            '  </linearGradient>',
            '  <linearGradient id="boCapGold" x1="0" y1="0" x2="1" y2="0">',
            '    <stop offset="0%" stop-color="#92400e"/>',
            '    <stop offset="28%" stop-color="#fde68a"/>',
            '    <stop offset="62%" stop-color="#f59e0b"/>',
            '    <stop offset="100%" stop-color="#78350f"/>',
            '  </linearGradient>',
            '  <linearGradient id="boGlassBody" x1="0" y1="0" x2="1" y2="0">',
            '    <stop offset="0%" stop-color="#022c22"/>',
            '    <stop offset="20%" stop-color="#10b981"/>',
            '    <stop offset="48%" stop-color="#059669"/>',
            '    <stop offset="80%" stop-color="#064e3b"/>',
            '    <stop offset="100%" stop-color="#011e17"/>',
            '  </linearGradient>',
            '  <linearGradient id="boGlassSheen" x1="0" y1="0" x2="1" y2="0">',
            '    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.62"/>',
            '    <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>',
            '  </linearGradient>',
            '  <linearGradient id="boLabelBg" x1="0" y1="0" x2="0" y2="1">',
            '    <stop offset="0%" stop-color="#1e293b"/>',
            '    <stop offset="100%" stop-color="#0f172a"/>',
            '  </linearGradient>',
            '</defs>',
            /* Oltin yo'nalish strelkasi (0deg = yuqori o'yinchi) */
            '<g class="bo-bottle-tip-group">',
            '  <polygon points="50,2 67,25 56,21.5 56,31 44,31 44,21.5 33,25" fill="url(#boArrowGold)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>',
            '  <polygon points="50,5 56,17.5 50,15" fill="#ffffff" opacity="0.65"/>',
            '</g>',
            /* Oltin qopqoq va bo'yin halqasi */
            '<rect x="40" y="34" width="20" height="14" rx="4" fill="url(#boCapGold)" stroke="#451a03" stroke-width="1.2"/>',
            '<rect x="38" y="47" width="24" height="6.5" rx="3" fill="url(#boCapGold)"/>',
            /* Shisha bo'yni va yumaloq yelka tanasi */
            '<path d="M40.5 53 L40.5 72 C40.5 85 22 94 22 112 L22 176 C22 186 30 191 50 191 C70 191 78 186 78 176 L78 112 C78 94 59.5 85 59.5 72 L59.5 53 Z" fill="url(#boGlassBody)" stroke="#6ee7b7" stroke-opacity="0.62" stroke-width="1.6"/>',
            /* Bo'yin oltin folga bezagi */
            '<path d="M39.5 70 Q50 75 60.5 70 L60.5 78 Q50 83 39.5 78 Z" fill="url(#boCapGold)" opacity="0.94"/>',
            /* Yaltiroq 3D shisha refleksi */
            '<path d="M31 112 C31 99 44 90 44 75 L44 56 L48.5 56 L48.5 75 C48.5 91 36.5 100 36.5 113 L36.5 174 C36.5 179 34 181 31 179 Z" fill="url(#boGlassSheen)"/>',
            '<path d="M70 115 L70 172" stroke="#a7f3d0" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"/>',
            /* Premium oltin hoshiyali etiketka */
            '<rect x="26" y="119" width="48" height="40" rx="8" fill="url(#boLabelBg)" stroke="url(#boCapGold)" stroke-width="2"/>',
            '<rect x="30" y="123" width="40" height="32" rx="5.2" fill="none" stroke="#fde68a" stroke-opacity="0.38" stroke-width="1"/>',
            /* Etiketka markazidagi oltin romb */
            '<polygon points="50,128 60.5,139 50,150 39.5,139" fill="url(#boArrowGold)"/>',
            '<polygon points="50,132.5 56,139 50,145.5 44,139" fill="#0f172a"/>',
            '<circle cx="50" cy="139" r="2.6" fill="#fef08a"/>',
            /* Taglik yaltirashi */
            '<path d="M29 178 Q50 187 71 178" fill="none" stroke="#a7f3d0" stroke-opacity="0.48" stroke-width="2.2" stroke-linecap="round"/>'
        ].join("");
    }

    function getHubRingSvg() {
        let ticks = "";
        for (let i = 0; i < 12; i++) {
            const ang = (i * 30) * Math.PI / 180;
            const cx = 54 + Math.cos(ang) * 43;
            const cy = 54 + Math.sin(ang) * 43;
            ticks += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="1.2" fill="#fde68a" opacity="0.48"/>';
        }
        return [
            '<svg class="bo-hub-ring-svg" viewBox="0 0 108 108" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
            '  <defs>',
            '    <linearGradient id="boRingGrad" x1="0" y1="0" x2="1" y2="1">',
            '      <stop offset="0%" stop-color="#38bdf8"/>',
            '      <stop offset="50%" stop-color="#ec4899"/>',
            '      <stop offset="100%" stop-color="#fbbf24"/>',
            '    </linearGradient>',
            '  </defs>',
            '  <circle cx="54" cy="54" r="' + RING_RADIUS + '" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.6"/>',
            ticks,
            '  <circle id="bo-ring-progress" class="bo-ring-progress" cx="54" cy="54" r="' + RING_RADIUS + '" fill="none" stroke="url(#boRingGrad)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="' + RING_CIRCUMFERENCE.toFixed(2) + '" stroke-dashoffset="0"/>',
            '</svg>'
        ].join("");
    }

    function getKissArrowSvg(isBottom, mode) {
        const state = mode || "hidden";
        const s = isBottom ? "b" : "t";
        const baseCls = isBottom ? "bo-arc-arrow bo-arc-bottom" : "bo-arc-arrow bo-arc-top";
        const stateCls =
            state === "kiss" ? " is-kiss" :
            state === "refuse" ? " is-refuse" :
            state === "timeout" ? " is-timeout" :
            state === "pending" ? " is-pending" : " is-hidden-state bo-ui-hidden";
        const lipsFlip = isBottom ? ' transform="rotate(180 84 12.5)"' : "";

        let bodyGrad = [
            '    <linearGradient id="boArcBody-' + s + '" x1="0%" y1="100%" x2="100%" y2="0%">',
            '      <stop offset="0%" stop-color="#22c55e"/>',
            '      <stop offset="30%" stop-color="#65dc3c"/>',
            '      <stop offset="55%" stop-color="#a3e635"/>',
            '      <stop offset="82%" stop-color="#4ade80"/>',
            '      <stop offset="100%" stop-color="#16a34a"/>',
            '    </linearGradient>',
            '    <linearGradient id="boArcHead-' + s + '" x1="0%" y1="0%" x2="100%" y2="100%">',
            '      <stop offset="0%" stop-color="#bef264"/>',
            '      <stop offset="48%" stop-color="#58d63a"/>',
            '      <stop offset="100%" stop-color="#15803d"/>',
            '    </linearGradient>',
            '    <radialGradient id="boArcMed-' + s + '" cx="36%" cy="28%" r="72%">',
            '      <stop offset="0%" stop-color="#ecfccb"/>',
            '      <stop offset="34%" stop-color="#76e03f"/>',
            '      <stop offset="76%" stop-color="#22c55e"/>',
            '      <stop offset="100%" stop-color="#15803d"/>',
            '    </radialGradient>'
        ].join("\n");

        if (state === "refuse") {
            bodyGrad = [
                '    <linearGradient id="boArcBody-' + s + '" x1="0%" y1="100%" x2="100%" y2="0%">',
                '      <stop offset="0%" stop-color="#ef4444"/>',
                '      <stop offset="55%" stop-color="#f43f5e"/>',
                '      <stop offset="100%" stop-color="#be123c"/>',
                '    </linearGradient>',
                '    <linearGradient id="boArcHead-' + s + '" x1="0%" y1="0%" x2="100%" y2="100%">',
                '      <stop offset="0%" stop-color="#fda4af"/>',
                '      <stop offset="50%" stop-color="#ef4444"/>',
                '      <stop offset="100%" stop-color="#9f1239"/>',
                '    </linearGradient>',
                '    <radialGradient id="boArcMed-' + s + '" cx="36%" cy="28%" r="72%">',
                '      <stop offset="0%" stop-color="#ffe4e6"/>',
                '      <stop offset="40%" stop-color="#f43f5e"/>',
                '      <stop offset="100%" stop-color="#9f1239"/>',
                '    </radialGradient>'
            ].join("\n");
        } else if (state === "pending") {
            bodyGrad = [
                '    <linearGradient id="boArcBody-' + s + '" x1="0%" y1="100%" x2="100%" y2="0%">',
                '      <stop offset="0%" stop-color="#4ade80"/>',
                '      <stop offset="55%" stop-color="#86efac"/>',
                '      <stop offset="100%" stop-color="#22c55e"/>',
                '    </linearGradient>',
                '    <linearGradient id="boArcHead-' + s + '" x1="0%" y1="0%" x2="100%" y2="100%">',
                '      <stop offset="0%" stop-color="#dcfce7"/>',
                '      <stop offset="55%" stop-color="#4ade80"/>',
                '      <stop offset="100%" stop-color="#16a34a"/>',
                '    </linearGradient>',
                '    <radialGradient id="boArcMed-' + s + '" cx="36%" cy="28%" r="72%">',
                '      <stop offset="0%" stop-color="#f0fdf4"/>',
                '      <stop offset="45%" stop-color="#4ade80"/>',
                '      <stop offset="100%" stop-color="#15803d"/>',
                '    </radialGradient>'
            ].join("\n");
        }

        const centerSymbol =
            state === "refuse"
                ? [
                    '      <line x1="80" y1="8.5" x2="88" y2="16.5" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>',
                    '      <line x1="88" y1="8.5" x2="80" y2="16.5" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>'
                ].join("\n")
                : [
                    '    <g' + lipsFlip + '>',
                    '      <g transform="translate(84,12.5)">',
                    '        <path d="M -6.1 0.1 C -5.0 -2.1 -3.1 -3.7 -1.5 -3.4 C -0.7 -3.2 -0.3 -2.6 0 -2.2 C 0.3 -2.6 0.7 -3.2 1.5 -3.4 C 3.1 -3.7 5.0 -2.1 6.1 0.1 C 4.7 2.8 2.5 3.9 0 3.9 C -2.5 3.9 -4.7 2.8 -6.1 0.1 Z" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>',
                    '        <path d="M -6.1 0.1 C -5.0 -2.1 -3.1 -3.7 -1.5 -3.4 C -0.7 -3.2 -0.3 -2.6 0 -2.2 C 0.3 -2.6 0.7 -3.2 1.5 -3.4 C 3.1 -3.7 5.0 -2.1 6.1 0.1 C 4.1 0.5 1.9 0.0 0 0.25 C -1.9 0.0 -4.1 0.5 -6.1 0.1 Z" fill="url(#boLipTop-' + s + ')"/>',
                    '        <path d="M -6.1 0.1 C -4.7 2.8 -2.5 3.9 0 3.9 C 2.5 3.9 4.7 2.8 6.1 0.1 C 4.1 0.75 1.9 1.05 0 0.8 C -1.9 1.05 -4.1 0.75 -6.1 0.1 Z" fill="url(#boLipBot-' + s + ')"/>',
                    '        <path d="M -4.2 0.15 Q 0 1.0 4.2 0.15" fill="none" stroke="#7f1d1d" stroke-width="0.65" stroke-linecap="round"/>',
                    '        <ellipse cx="-1.6" cy="2.15" rx="1.6" ry="0.58" fill="rgba(255,255,255,0.82)"/>',
                    '        <ellipse cx="1.7" cy="2.25" rx="0.72" ry="0.36" fill="rgba(255,255,255,0.65)"/>',
                    '      </g>',
                    '    </g>'
                ].join("\n");

        return [
            '<svg class="' + baseCls + stateCls + '" data-bo-arrow-side="' + (isBottom ? "bottom" : "top") + '" viewBox="0 0 168 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
            '  <defs>',
            bodyGrad,
            '    <linearGradient id="boLipTop-' + s + '" x1="0%" y1="0%" x2="0%" y2="100%">',
            '      <stop offset="0%" stop-color="#ff4d7e"/>',
            '      <stop offset="100%" stop-color="#dc2626"/>',
            '    </linearGradient>',
            '    <linearGradient id="boLipBot-' + s + '" x1="0%" y1="0%" x2="0%" y2="100%">',
            '      <stop offset="0%" stop-color="#f43f5e"/>',
            '      <stop offset="100%" stop-color="#9f1239"/>',
            '    </linearGradient>',
            '  </defs>',
            '  <path d="M 27.72 36.00 A 58.0 31.0 0 0 1 137.78 31.89" fill="none" stroke="#ffffff" stroke-width="9.50" stroke-linecap="round"/>',
            '  <polygon points="144.53,37.91 140.22,23.59 137.29,31.01 130.01,34.30" fill="#ffffff" stroke="#ffffff" stroke-width="3.70" stroke-linejoin="round"/>',
            '  <path d="M 27.72 36.00 A 58.0 31.0 0 0 1 137.78 31.89" fill="none" stroke="url(#boArcBody-' + s + ')" stroke-width="5.80" stroke-linecap="round"/>',
            '  <polygon points="144.53,37.91 140.22,23.59 137.29,31.01 130.01,34.30" fill="url(#boArcHead-' + s + ')" stroke="url(#boArcHead-' + s + ')" stroke-width="1.2" stroke-linejoin="round"/>',
            '  <path d="M 31.50 32.85 L 33.92 30.07 L 36.91 27.42 L 40.43 24.92 L 44.44 22.62 L 48.91 20.55 L 53.77 18.73 L 58.98 17.19 L 64.47 15.94" fill="none" stroke="rgba(21,128,61,0.34)" stroke-width="1.35" stroke-linecap="round"/>',
            '  <path d="M 101.65 15.59 L 107.22 16.74 L 112.53 18.18 L 117.51 19.91 L 122.12 21.90 L 126.29 24.13 L 129.97 26.57 L 133.14 29.17" fill="none" stroke="rgba(21,128,61,0.34)" stroke-width="1.35" stroke-linecap="round"/>',
            '  <path d="M 29.07 31.01 L 31.76 27.92 L 35.02 25.03 L 38.79 22.35 L 43.04 19.91 L 47.73 17.73 L 52.81 15.84 L 58.21 14.23 L 63.89 12.95" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="1.35" stroke-linecap="round"/>',
            '  <path d="M 102.17 12.59 L 107.93 13.77 L 113.43 15.27 L 118.62 17.07 L 123.44 19.16 L 127.84 21.51 L 131.78 24.11 L 135.21 26.94" fill="none" stroke="rgba(255,255,255,0.66)" stroke-width="1.35" stroke-linecap="round"/>',
            '  <g class="bo-arc-med">',
            '    <circle cx="84" cy="12.5" r="10.8" fill="#ffffff"/>',
            '    <circle cx="84" cy="12.5" r="8.7" fill="url(#boArcMed-' + s + ')"/>',
            '    <circle cx="84" cy="12.5" r="7.5" fill="none" stroke="rgba(255,255,255,0.58)" stroke-width="0.9"/>',
            centerSymbol,
            '  </g>',
            '  <path class="bo-arc-spark" d="M 55 8.5 L 55.8 10.6 L 57.9 11.4 L 55.8 12.2 L 55 14.3 L 54.2 12.2 L 52.1 11.4 L 54.2 10.6 Z" fill="#fef08a"/>',
            '  <path class="bo-arc-spark s2" d="M 113 9.2 L 113.7 11.0 L 115.5 11.7 L 113.7 12.4 L 113 14.2 L 112.3 12.4 L 110.5 11.7 L 112.3 11.0 Z" fill="#fef08a"/>',
            '</svg>'
        ].join("\n");
    }

    function syncChoiceArrows(topMode, botMode) {
        const stage = boState.stageEl;
        if (!stage) return;
        const panel = stage.querySelector(".bo-panel");
        const topHolder = document.getElementById("bo-arc-top-holder");
        const botHolder = document.getElementById("bo-arc-bot-holder");
        if (topHolder) topHolder.innerHTML = getKissArrowSvg(false, topMode || "hidden");
        if (botHolder) botHolder.innerHTML = getKissArrowSvg(true, botMode || "hidden");
        if (panel) {
            panel.classList.toggle("is-kiss", topMode === "kiss" && botMode === "kiss");
            panel.classList.toggle("is-refuse", topMode === "refuse" || botMode === "refuse");
        }
    }

    function hideLegacySpinText(zone) {
        const spinBtn = document.getElementById("spin-btn");
        if (spinBtn) spinBtn.classList.add("bo-hidden-legacy");
        if (!zone) return;
        const nodes = zone.querySelectorAll("button, span, label");
        for (let i = 0; i < nodes.length; i++) {
            const el = nodes[i];
            if (el.id === "bottle" || el.id === "bo-hub-ring" || el.id === "bo-turn-pill") continue;
            if (el.closest(".bo-turn-pill") || el.closest("#bottle")) continue;
            const txt = String(el.textContent || "").trim();
            if (el.tagName === "BUTTON" || (el.children.length === 0 && /aylantir|spin/i.test(txt))) {
                el.classList.add("bo-hidden-legacy");
            }
        }
    }

    function enhanceBottleUI() {
        const table = document.getElementById("game-table");
        if (!table) return;
        const bottle = document.getElementById("bottle");
        if (!bottle) return;
        const zone = bottle.closest(".bottle-zone") || table.querySelector(".bottle-zone");
        if (!zone) return;

        zone.classList.add("bo-premium-zone");
        hideLegacySpinText(zone);

        const holder = bottle.parentElement || zone;

        let hub = document.getElementById("bo-hub-ring");
        if (!hub || hub.parentElement !== holder) {
            if (hub && hub.parentElement) hub.parentElement.removeChild(hub);
            hub = document.createElement("div");
            hub.id = "bo-hub-ring";
            hub.className = "bo-hub-ring";
            hub.setAttribute("role", "button");
            hub.setAttribute("aria-label", "Butelkani aylantirish");
            hub.innerHTML = getHubRingSvg();
            hub.addEventListener("click", function (ev) {
                ev.stopPropagation();
                boSpinBottle({ isAuto: false });
            });
            holder.insertBefore(hub, bottle);
        }

        if (bottle.dataset.boSkinned !== "1") {
            bottle.dataset.boSkinned = "1";
            bottle.classList.add("bo-premium-bottle");
            bottle.setAttribute("viewBox", "0 0 100 200");
            bottle.innerHTML = getPremiumBottleInnerSvg();
            if (!bottle.getAttribute("onclick")) {
                bottle.addEventListener("click", function (ev) {
                    ev.stopPropagation();
                    boSpinBottle({ isAuto: false });
                });
            }
        }

        let pill = document.getElementById("bo-turn-pill");
        if (!pill || pill.parentElement !== zone) {
            if (pill && pill.parentElement) pill.parentElement.removeChild(pill);
            pill = document.createElement("div");
            pill.id = "bo-turn-pill";
            pill.className = "bo-turn-pill";
            pill.innerHTML = '<span>🍾</span><span id="bo-turn-pill-name" class="bo-turn-pill-name"></span><span id="bo-turn-pill-sec" class="bo-turn-pill-sec"></span>';
            zone.appendChild(pill);
        }

        const oldLbl = document.getElementById("bo-turn-label");
        if (oldLbl && oldLbl.parentNode) oldLbl.parentNode.removeChild(oldLbl);

        zone.dataset.boDecorated = "1";
        updateTurnUI();
        updateAutoSpinUI();
    }

    /* -------------------- 5. NAVBAT, STOL VA 10s AVTO-AYLANISH -------------------- */
    function ensureTurnPlayer() {
        const list = getPlayers();
        if (!list.length) {
            boState.turnPlayerId = null;
            return null;
        }
        if (boState.turnPlayerId != null) {
            const existing = findPlayerById(boState.turnPlayerId);
            if (existing) return existing;
        }
        boState.turnPlayerId = String(list[0].id);
        return list[0];
    }

    function advanceTurn(preferredPlayerId) {
        const list = getPlayers();
        if (!list.length) {
            boState.turnPlayerId = null;
            updateTurnUI();
            return null;
        }
        if (preferredPlayerId != null) {
            const found = findPlayerById(preferredPlayerId);
            if (found) {
                boState.turnPlayerId = String(found.id);
                updateTurnUI();
                return found;
            }
        }
        let idx = -1;
        for (let i = 0; i < list.length; i++) {
            if (String(list[i].id) === String(boState.turnPlayerId)) {
                idx = i;
                break;
            }
        }
        const nextPlayer = list[(idx + 1) % list.length];
        boState.turnPlayerId = String(nextPlayer.id);
        updateTurnUI();
        return nextPlayer;
    }

    function updateTurnUI() {
        const turnPlayer = ensureTurnPlayer();
        const cards = document.querySelectorAll(".seat-card");
        for (let i = 0; i < cards.length; i++) {
            const card = cards[i];
            const isTurn = turnPlayer && card.id === ("seat-" + String(turnPlayer.id));
            card.classList.toggle("bo-is-turn", Boolean(isTurn));
        }
        const pill = document.getElementById("bo-turn-pill");
        const nameEl = document.getElementById("bo-turn-pill-name");
        if (pill && nameEl) {
            nameEl.textContent = turnPlayer ? String(turnPlayer.name || "") : "";
            pill.style.display = turnPlayer ? "inline-flex" : "none";
        }
        const bottle = document.getElementById("bottle");
        const gs = getGameState();
        if (bottle) {
            bottle.classList.toggle("is-idle-pulse", Boolean(turnPlayer && !gs.isSpinning && !boState.isChoiceOpen));
        }
    }

    function updateAutoSpinUI() {
        const secEl = document.getElementById("bo-turn-pill-sec");
        const pill = document.getElementById("bo-turn-pill");
        const hub = document.getElementById("bo-hub-ring");
        const progress = document.getElementById("bo-ring-progress");
        const gs = getGameState();

        const active = Boolean(boState.autoSpinTimerId && !gs.isSpinning && !boState.isChoiceOpen);
        const total = Math.max(1, BO_CONFIG.AUTO_SPIN_SECONDS);
        const left = Math.max(0, Math.min(total, boState.autoSpinLeft));
        const urgent = active && left <= 3;

        if (secEl) {
            secEl.textContent = active ? ("· " + String(left) + "s") : "";
        }
        if (pill) {
            pill.classList.toggle("is-urgent", urgent);
        }
        if (hub) {
            hub.classList.toggle("is-urgent", urgent);
            hub.classList.toggle("is-spinning", Boolean(gs.isSpinning));
        }
        if (progress) {
            const offset = active ? RING_CIRCUMFERENCE * (1 - left / total) : 0;
            progress.style.strokeDashoffset = offset.toFixed(2);
        }
    }

    function cancelAutoSpin() {
        if (boState.autoSpinTimerId) {
            clearInterval(boState.autoSpinTimerId);
            boState.autoSpinTimerId = null;
        }
        updateAutoSpinUI();
    }

    function scheduleAutoSpin() {
        cancelAutoSpin();
        if (!BO_CONFIG.AUTO_SPIN_ENABLED) return;
        const gs = getGameState();
        if (gs.isSpinning || boState.isChoiceOpen) return;
        const list = getPlayers();
        if (list.length < 2) return;
        const spinner = ensureTurnPlayer();
        if (!spinner) return;
        if (BO_CONFIG.STRICT_OWN_TURN && String(spinner.id) !== String(getMyPlayerId())) {
            updateAutoSpinUI();
            return;
        }

        boState.autoSpinLeft = BO_CONFIG.AUTO_SPIN_SECONDS;
        boState.autoSpinTimerId = setInterval(function () {
            const curGs = getGameState();
            if (curGs.isSpinning || boState.isChoiceOpen || !BO_CONFIG.AUTO_SPIN_ENABLED) {
                cancelAutoSpin();
                return;
            }
            boState.autoSpinLeft -= 1;
            updateAutoSpinUI();
            if (boState.autoSpinLeft <= 0) {
                cancelAutoSpin();
                boSpinBottle({ isAuto: true });
            }
        }, 1000);
        updateAutoSpinUI();
    }

    function decorateSeat(slot, player) {
        if (!slot || !player) return;
        const card = slot.querySelector(".seat-card");
        if (!card) return;
        const avatar = card.querySelector(".seat-avatar");
        if (!avatar) return;

        let box = avatar.parentElement;
        if (!box || !box.classList.contains("bo-avatar-box")) {
            box = document.createElement("div");
            box.className = "bo-avatar-box";
            card.insertBefore(box, avatar);
            box.appendChild(avatar);
        }

        let badge = box.querySelector(".bo-kiss-badge");
        if (!badge) {
            badge = document.createElement("span");
            badge.className = "bo-kiss-badge";
            box.appendChild(badge);
        }
        badge.setAttribute("data-bo-kiss-for", String(player.id));
        badge.textContent = String(tableKiss(player.id));
        badge.style.display = tableKiss(player.id) ? "" : "none";

        let turnBadge = box.querySelector(".bo-turn-badge");
        if (!turnBadge) {
            turnBadge = document.createElement("span");
            turnBadge.className = "bo-turn-badge";
            turnBadge.setAttribute("title", "Aylantirish navbati");
            turnBadge.textContent = "🍾";
            box.appendChild(turnBadge);
        }

        slot.dataset.boDecorated = "1";
    }

    function decorateAllSeats() {
        const table = document.getElementById("game-table");
        if (!table) return;
        const list = getPlayers();
        for (let i = 0; i < list.length; i++) {
            const p = list[i];
            const card = findSeatEl(p.id);
            if (!card) continue;
            const slot = card.closest(".seat-slot");
            if (slot) decorateSeat(slot, p);
        }
        enhanceBottleUI();
        if (!boState.autoSpinTimerId && !getGameState().isSpinning && !boState.isChoiceOpen && list.length >= 2) {
            scheduleAutoSpin();
        }
    }

    function scheduleDecorate() {
        if (boState.decorateTimer) return;
        boState.decorateTimer = setTimeout(function () {
            boState.decorateTimer = null;
            decorateAllSeats();
        }, 20);
    }

    function startObserver() {
        const table = document.getElementById("game-table");
        if (!table || boState.observer || typeof MutationObserver === "undefined") return;
        boState.observer = new MutationObserver(function (mutations) {
            for (let i = 0; i < mutations.length; i++) {
                const added = mutations[i].addedNodes;
                for (let j = 0; j < added.length; j++) {
                    const n = added[j];
                    if (n && n.nodeType === 1 && n.classList && (n.classList.contains("seat-slot") || n.classList.contains("bottle-zone")) && n.dataset.boDecorated !== "1") {
                        scheduleDecorate();
                        return;
                    }
                }
            }
        });
        boState.observer.observe(table, { childList: true });
    }

    /* -------------------- 6. BUTELKA AYLANTIRISH -------------------- */
    function boSpinBottle(opts) {
        const isAuto = Boolean(opts && opts.isAuto);
        const gs = getGameState();
        if (gs.isSpinning || boState.isChoiceOpen) return;

        const list = getPlayers();
        if (list.length < 2) {
            safeToast("Stolda kamida 2 ta o'yinchi kerak!");
            cancelAutoSpin();
            return;
        }

        const spinner = ensureTurnPlayer();
        if (!spinner) return;

        if (BO_CONFIG.STRICT_OWN_TURN && String(spinner.id) !== String(getMyPlayerId())) {
            if (!isAuto) safeToast("Hozir " + spinner.name + " ning aylantirish navbati!");
            return;
        }

        const spinnerGender = getPlayerGender(spinner);
        if (!spinnerGender) {
            safeToast(spinner.name + " jinsi belgilanmagan!");
            safeChat("🍾 " + spinner.name + " jinsi aniqlanmadi. Navbat keyingi o'yinchiga o'tdi.");
            advanceTurn(null);
            if (isAuto) {
                boState.consecutiveAutoSkips += 1;
                if (boState.consecutiveAutoSkips < list.length) scheduleAutoSpin();
            } else {
                boState.consecutiveAutoSkips = 0;
                scheduleAutoSpin();
            }
            return;
        }

        const candidates = [];
        for (let i = 0; i < list.length; i++) {
            const cand = list[i];
            if (String(cand.id) === String(spinner.id)) continue;
            if (isOppositeGender(spinner, cand)) {
                candidates.push(cand);
            }
        }

        if (!candidates.length) {
            safeToast("Stolda qarama-qarshi jinsdagi o'yinchi yo'q!");
            safeChat("🍾 " + spinner.name + " uchun stolda qarama-qarshi jinsdagi o'yinchi topilmadi.");
            advanceTurn(null);
            if (isAuto) {
                boState.consecutiveAutoSkips += 1;
                if (boState.consecutiveAutoSkips < list.length) scheduleAutoSpin();
            } else {
                boState.consecutiveAutoSkips = 0;
                scheduleAutoSpin();
            }
            return;
        }

        const bottle = document.getElementById("bottle");
        if (!bottle) return;

        cancelAutoSpin();
        boState.consecutiveAutoSkips = 0;

        const target = candidates[Math.floor(Math.random() * candidates.length)];
        gs.isSpinning = true;

        const oldRings = document.querySelectorAll(".seat-avatar.winner-ring,.seat-avatar.bo-winner-glow");
        for (let i = 0; i < oldRings.length; i++) {
            oldRings[i].classList.remove("winner-ring", "bo-winner-glow");
        }

        bottle.classList.remove("bo-bottle-winner", "is-idle-pulse");
        bottle.classList.add("is-spinning");
        updateAutoSpinUI();

        const curRot = Number(gs.currentRotation) || 0;
        const curMod = ((curRot % 360) + 360) % 360;
        const targetAngle = Number(target.angle) || 0;
        const delta = (targetAngle - curMod + 360) % 360;
        gs.currentRotation = curRot + 360 * BO_CONFIG.SPIN_FULL_TURNS + delta;
        bottle.style.transform = "rotate(" + gs.currentRotation + "deg)";

        setTimeout(function () {
            bottle.classList.remove("is-spinning");
            bottle.classList.add("bo-bottle-winner");
            const tCard = findSeatEl(target.id);
            const tAv = tCard ? tCard.querySelector(".seat-avatar") : null;
            if (tAv) tAv.classList.add("winner-ring", "bo-winner-glow");

            setTimeout(function () {
                bottle.classList.remove("bo-bottle-winner");
                if (tAv) tAv.classList.remove("bo-winner-glow");
                openCenterChoice(spinner, target);
            }, BO_CONFIG.PRE_CHOICE_HOLD_MS);
        }, BO_CONFIG.SPIN_DURATION_MS);
    }

    /* -------------------- 7. IXCHAM O'RTAGA CHIQISH VA STRELKA -------------------- */
    function buildCenterCard(player) {
        const card = document.createElement("div");
        card.className = "bo-pair-card";

        const wrap = document.createElement("div");
        wrap.className = "bo-pair-avatar-wrap";

        const avatar = document.createElement("div");
        const grad = safeGrad(player.color);
        const frameCls = getFrameClass(player);
        avatar.className = "bo-pair-avatar bg-gradient-to-br " + grad + " " + frameCls;

        if (player.customAvatar && isSafeImg(player.customAvatar)) {
            const img = document.createElement("img");
            img.src = player.customAvatar;
            img.alt = String(player.name || "");
            avatar.appendChild(img);
        } else {
            const sp = document.createElement("span");
            sp.textContent = String(player.emoji || "🙂");
            avatar.appendChild(sp);
        }

        const badge = document.createElement("span");
        badge.className = "bo-kiss-badge";
        badge.setAttribute("data-bo-kiss-for", String(player.id));
        badge.textContent = String(tableKiss(player.id));
        badge.style.display = tableKiss(player.id) ? "" : "none";

        wrap.appendChild(avatar);
        wrap.appendChild(badge);

        const nameEl = document.createElement("div");
        nameEl.className = "bo-pair-name";
        nameEl.textContent = String(player.name || "");

        card.appendChild(wrap);
        card.appendChild(nameEl);
        return card;
    }

    function getSeatDelta(seatId, targetEl) {
        const seatCard = findSeatEl(seatId);
        const box = seatCard ? (seatCard.querySelector(".bo-avatar-box") || seatCard.querySelector(".seat-avatar") || seatCard) : null;
        if (!box || !targetEl) return { dx: 0, dy: 0 };
        const fromRect = box.getBoundingClientRect();
        const toRect = targetEl.getBoundingClientRect();
        if (!fromRect.width || !toRect.width) return { dx: 0, dy: 0 };
        return {
            dx: (fromRect.left + fromRect.width / 2) - (toRect.left + toRect.width / 2),
            dy: (fromRect.top + fromRect.height / 2) - (toRect.top + toRect.height / 2)
        };
    }

    function openCenterChoice(spinner, target) {
        const table = document.getElementById("game-table");
        if (!table) {
            finishAndReset(target);
            return;
        }

        cancelAutoSpin();
        boState.isChoiceOpen = true;
        boState.resolving = false;
        boState.spinner = spinner;
        boState.target = target;
        boState.choices = { spinner: null, target: null };
        boState.timeLeft = BO_CONFIG.WAIT_SECONDS;

        const bottleZone = table.querySelector(".bottle-zone");
        if (bottleZone) bottleZone.classList.add("bo-ui-hidden");

        const stage = document.createElement("div");
        stage.id = "bo-center-stage";
        stage.className = "bo-center-stage";

        const panel = document.createElement("div");
        panel.id = "bo-panel";
        panel.className = "bo-panel";

        const title = document.createElement("div");
        title.className = "bo-choice-title bo-ui-hidden";
        title.textContent = BO_CONFIG.CHOICE_TITLE;

        const pairRow = document.createElement("div");
        pairRow.className = "bo-pair-row";

        const leftCard = buildCenterCard(spinner);

        const mid = document.createElement("div");
        mid.id = "bo-pair-mid";
        mid.className = "bo-pair-mid bo-ui-hidden";

        const timerEl = document.createElement("div");
        timerEl.id = "bo-timer-num";
        timerEl.className = "bo-timer-num";
        timerEl.textContent = String(boState.timeLeft);

        mid.appendChild(timerEl);

        const rightCard = buildCenterCard(target);

        pairRow.appendChild(leftCard);
        pairRow.appendChild(mid);
        pairRow.appendChild(rightCard);

        const actions = document.createElement("div");
        actions.className = "bo-actions-row bo-ui-hidden";

        const btnRefuse = document.createElement("button");
        btnRefuse.type = "button";
        btnRefuse.id = "bo-btn-refuse";
        btnRefuse.className = "bo-btn bo-btn-refuse";
        btnRefuse.innerHTML = '<span class="bo-btn-ico">✕</span><span>' + BO_CONFIG.BTN_REFUSE + '</span>';
        btnRefuse.addEventListener("click", function () {
            onUserChoice("refuse");
        });

        const btnKiss = document.createElement("button");
        btnKiss.type = "button";
        btnKiss.id = "bo-btn-kiss";
        btnKiss.className = "bo-btn bo-btn-kiss";
        btnKiss.innerHTML = '<span class="bo-btn-ico">💋</span><span>' + BO_CONFIG.BTN_KISS + '</span>';
        btnKiss.addEventListener("click", function () {
            onUserChoice("kiss");
        });

        const topArrowHolder = document.createElement("div");
        topArrowHolder.id = "bo-arc-top-holder";
        topArrowHolder.innerHTML = getKissArrowSvg(false, "hidden");

        const botArrowHolder = document.createElement("div");
        botArrowHolder.id = "bo-arc-bot-holder";
        botArrowHolder.innerHTML = getKissArrowSvg(true, "hidden");

        actions.appendChild(botArrowHolder);
        actions.appendChild(btnRefuse);
        actions.appendChild(btnKiss);

        const resultNote = document.createElement("div");
        resultNote.id = "bo-result-note";
        resultNote.className = "bo-result-note";

        panel.appendChild(topArrowHolder);
        panel.appendChild(title);
        panel.appendChild(pairRow);
        panel.appendChild(actions);
        panel.appendChild(resultNote);
        stage.appendChild(panel);
        table.appendChild(stage);
        boState.stageEl = stage;

        const sCardEl = findSeatEl(spinner.id);
        const tCardEl = findSeatEl(target.id);
        const sSlot = sCardEl ? sCardEl.closest(".seat-slot") : null;
        const tSlot = tCardEl ? tCardEl.closest(".seat-slot") : null;
        if (sSlot) sSlot.style.visibility = "hidden";
        if (tSlot) tSlot.style.visibility = "hidden";

        const leftWrap = leftCard.querySelector(".bo-pair-avatar-wrap");
        const rightWrap = rightCard.querySelector(".bo-pair-avatar-wrap");
        const leftDelta = getSeatDelta(spinner.id, leftWrap);
        const rightDelta = getSeatDelta(target.id, rightWrap);

        leftCard.style.transition = "none";
        rightCard.style.transition = "none";
        leftCard.style.transform = "translate(" + leftDelta.dx + "px," + leftDelta.dy + "px) scale(0.95)";
        rightCard.style.transform = "translate(" + rightDelta.dx + "px," + rightDelta.dy + "px) scale(0.95)";

        void stage.offsetHeight;

        leftCard.style.transition = "";
        rightCard.style.transition = "";
        requestAnimationFrame(function () {
            leftCard.style.transform = "translate(0px,0px) scale(1)";
            rightCard.style.transform = "translate(0px,0px) scale(1)";
        });

        setTimeout(function () {
            if (!boState.isChoiceOpen || boState.resolving) return;
            panel.classList.add("is-ready");
            title.classList.remove("bo-ui-hidden");
            mid.classList.remove("bo-ui-hidden");
            actions.classList.remove("bo-ui-hidden");
            syncChoiceArrows("hidden", "hidden");
            startCountdown();
        }, Math.min(BO_CONFIG.MOVE_TO_CENTER_MS, 420));
    }

    function startCountdown() {
        clearTimer();
        boState.timerId = setInterval(function () {
            if (!boState.isChoiceOpen || boState.resolving) {
                clearTimer();
                return;
            }
            boState.timeLeft -= 1;
            const timerEl = document.getElementById("bo-timer-num");
            if (timerEl) {
                timerEl.textContent = String(Math.max(0, boState.timeLeft));
                timerEl.classList.toggle("is-urgent", boState.timeLeft <= 3);
            }
            if (boState.timeLeft <= 0) {
                clearTimer();
                resolveChoice("timeout");
            }
        }, 1000);
    }

    function clearTimer() {
        if (boState.timerId) {
            clearInterval(boState.timerId);
            boState.timerId = null;
        }
    }

    function onUserChoice(choice) {
        if (!boState.isChoiceOpen || boState.resolving) return;
        if (!BO_CONFIG.MULTIPLAYER_MODE) {
            resolveChoice(choice);
            return;
        }
        const myId = getMyPlayerId();
        window.boSetPlayerChoice(myId, choice);
    }

    window.boSetPlayerChoice = function (playerId, choice) {
        if (!boState.isChoiceOpen || boState.resolving) return;
        const pid = String(playerId);
        if (boState.spinner && String(boState.spinner.id) === pid) {
            boState.choices.spinner = choice;
        } else if (boState.target && String(boState.target.id) === pid) {
            boState.choices.target = choice;
        } else {
            return;
        }
        if (choice === "refuse") {
            resolveChoice("refuse");
            return;
        }
        if (boState.choices.spinner === "kiss" && boState.choices.target === "kiss") {
            resolveChoice("kiss");
            return;
        }
        const topMode = boState.choices.spinner === "kiss" ? "pending" : "hidden";
        const botMode = boState.choices.target === "kiss" ? "pending" : "hidden";
        syncChoiceArrows(topMode, botMode);
        const note = document.getElementById("bo-result-note");
        if (note) note.textContent = "Sherik kutilmoqda...";
    };

    function resolveChoice(outcome) {
        if (!boState.isChoiceOpen || boState.resolving) return;
        boState.resolving = true;
        clearTimer();

        const btnRefuse = document.getElementById("bo-btn-refuse");
        const btnKiss = document.getElementById("bo-btn-kiss");
        if (btnRefuse) btnRefuse.disabled = true;
        if (btnKiss) btnKiss.disabled = true;

        const spinner = boState.spinner;
        const target = boState.target;
        const panel = document.getElementById("bo-panel");
        const note = document.getElementById("bo-result-note");
        const mid = document.getElementById("bo-pair-mid");

        if (outcome === "kiss") {
            syncChoiceArrows("kiss", "kiss");
            if (mid) mid.classList.add("is-kiss");
            const resA = addKissToPlayer(spinner);
            const resB = addKissToPlayer(target);
            if (resA.added && resB.added) {
                if (note) note.textContent = "💋 O'pishdi (+1)";
                safeChat("💋 " + spinner.name + " va " + target.name + " o'pishdi (+1)!");
            } else if (resA.added || resB.added) {
                const who = resA.added ? spinner.name : target.name;
                if (note) note.textContent = "💋 " + who + " (+1)";
                safeChat("💋 " + who + " profiliga +1 o'pish qo'shildi.");
            } else {
                if (note) note.textContent = "O'pish yopiq";
                safeChat("💋 " + spinner.name + " va " + target.name + " — o'pish qulfi faol.");
            }
            safeSave();
        } else if (outcome === "refuse") {
            const refusedSpinner = boState.choices.spinner === "refuse";
            const refusedTarget = boState.choices.target === "refuse";
            syncChoiceArrows(refusedSpinner ? "refuse" : "hidden", refusedTarget || !refusedSpinner ? "refuse" : "hidden");
            if (mid) mid.classList.add("is-refuse");
            if (note) note.textContent = "Rad qilindi";
            safeChat("🍾 " + spinner.name + " va " + target.name + " — rad qilindi.");
        } else {
            syncChoiceArrows("timeout", "timeout");
            if (mid) mid.classList.add("is-refuse");
            if (note) note.textContent = "Vaqt tugadi";
            safeChat("🍾 " + spinner.name + " va " + target.name + " — 10 soniya tugadi.");
        }

        setTimeout(function () {
            animateBackAndFinish(spinner, target);
        }, BO_CONFIG.RESULT_HOLD_MS);
    }

    function animateBackAndFinish(spinner, target) {
        const stage = boState.stageEl;
        const table = document.getElementById("game-table");
        if (!stage || !table) {
            finishAndReset(target);
            return;
        }

        const panel = stage.querySelector(".bo-panel");
        const title = stage.querySelector(".bo-choice-title");
        const mid = stage.querySelector(".bo-pair-mid");
        const actions = stage.querySelector(".bo-actions-row");
        const note = stage.querySelector(".bo-result-note");
        if (panel) panel.classList.remove("is-ready");
        if (title) title.classList.add("bo-ui-hidden");
        if (mid) mid.classList.add("bo-ui-hidden");
        if (actions) actions.classList.add("bo-ui-hidden");
        if (note) note.classList.add("bo-ui-hidden");
        const arrows = stage.querySelectorAll(".bo-arc-arrow");
        for (let i = 0; i < arrows.length; i++) {
            arrows[i].classList.add("bo-ui-hidden");
        }

        const cards = stage.querySelectorAll(".bo-pair-card");
        if (cards[0] && spinner) {
            const leftDelta = getSeatDelta(spinner.id, cards[0].querySelector(".bo-pair-avatar-wrap"));
            cards[0].style.transform = "translate(" + leftDelta.dx + "px," + leftDelta.dy + "px) scale(0.95)";
        }
        if (cards[1] && target) {
            const rightDelta = getSeatDelta(target.id, cards[1].querySelector(".bo-pair-avatar-wrap"));
            cards[1].style.transform = "translate(" + rightDelta.dx + "px," + rightDelta.dy + "px) scale(0.95)";
        }

        setTimeout(function () {
            finishAndReset(target);
        }, BO_CONFIG.MOVE_TO_CENTER_MS + 30);
    }

    function finishAndReset(nextTurnPlayer) {
        clearTimer();

        const hiddenSlots = document.querySelectorAll('#game-table .seat-slot[style*="hidden"]');
        for (let i = 0; i < hiddenSlots.length; i++) {
            hiddenSlots[i].style.visibility = "";
        }

        if (boState.stageEl && boState.stageEl.parentNode) {
            boState.stageEl.parentNode.removeChild(boState.stageEl);
        }
        boState.stageEl = null;

        const bottleZone = document.querySelector("#game-table .bottle-zone");
        if (bottleZone) bottleZone.classList.remove("bo-ui-hidden");

        const oldRings = document.querySelectorAll(".seat-avatar.winner-ring,.seat-avatar.bo-winner-glow");
        for (let i = 0; i < oldRings.length; i++) {
            oldRings[i].classList.remove("winner-ring", "bo-winner-glow");
        }

        boState.isChoiceOpen = false;
        boState.resolving = false;
        boState.spinner = null;
        boState.target = null;

        const gs = getGameState();
        gs.isSpinning = false;

        advanceTurn(nextTurnPlayer ? nextTurnPlayer.id : null);
        enhanceBottleUI();
        scheduleAutoSpin();
    }

    /* -------------------- 8. ULASH (ESKI FAYLLARGA TEGMASDAN) -------------------- */
    function hookGameFunctions() {
        if (typeof window.renderPlayers === "function" && !window.renderPlayers.__boWrapped) {
            const origRender = window.renderPlayers;
            const wrappedRender = function () {
                const res = origRender.apply(this, arguments);
                decorateAllSeats();
                return res;
            };
            wrappedRender.__boWrapped = true;
            window.renderPlayers = wrappedRender;
        }
        window.spinBottle = boSpinBottle;
    }

    function init() {
        injectStyles();
        hookGameFunctions();
        startObserver();
        decorateAllSeats();
        enhanceBottleUI();
        scheduleAutoSpin();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();

;/* ===== js/13-muzika-yt/yt-chat-search.js ===== */
/* === SHISHA O'YINI: CHATDA YOUTUBE QIDIRUV + STOLDAGI HAMMAGA SINXRON KLIP (v38 — AVTO-O'CHISH + BEMALOL QIDIRISH + 60s TAYMER FAQAT 10 ♥️ BOSGANDA) ===
   Yangilanishlar (v37):
   1. Pauza bosilganda video qorayib/yo'qolib ketmaydi:
      Oldingi versiyada iframe o'chirib yuborilayotgani uchun orqa fon qora bo'lib qolardi.
      Endi pauza YouTube IFrame API orqali ("pauseVideo") to'g'ridan-to'g'ri ishlaydi — video aynan o'sha kadrda qotib turadi!
   2. Ekran lipirlashi (flicker) tuzatildi:
      "transition" va qayta-qayta iframe qayta yaratilish (re-mount) olib tashlandi; "backdrop-filter" va og'ir GPU redraw qatlamlari yengillashtirildi.
   3. Ovoz baland/past (mute/unMute/setVolume) endi aniq ishlaydi:
      YouTube iframe'ga "origin" parametri qo'shildi va har bir harakatda YouTube "listening" handshaki yuboriladi.
   4. X1 va X2 balandligi (tepa-past) biroz kattaroq qilindi (ko'p emas, chiroyli proporsiyada):
      - X1: 204px kenglik x 82px balandlik (oldin 68px edi).
      - X2: 282px kenglik x 128px balandlik (oldin 112px edi).
*/
(function () {
    "use strict";

    // Klip qo'yish narxi (♥️ / yurak)
    var KLIP_PRICE_BON = 10;

    // Klip qo'yish orasidagi kutish vaqti (soniyada)
    var KLIP_COOLDOWN_SEC = 60;

    // YouTube Data API v3 kalitingiz
    var YT_API_KEY = window.YT_API_KEY || "AIzaSyD2l2H5ePGQAmWOiwW8ipjTzc_YkOi34Ww";

    var PIPED_INSTANCES = [
        "https://pipedapi.kavin.rocks",
        "https://pipedapi.tokhmi.xyz",
        "https://pipedapi.adminforge.de"
    ];

    var INVIDIOUS_INSTANCES = [
        "https://inv.nadeko.net",
        "https://invidious.nerdvpn.de",
        "https://yt.artemislena.eu"
    ];

    var DEFAULT_POPULAR = [
        { id: "dQw4w9WgXcQ", title: "Rick Astley - Never Gonna Give You Up", author: "Rick Astley", duration: "3:33" },
        { id: "9bZkp7q19f0", title: "PSY - GANGNAM STYLE", author: "officialpsy", duration: "4:12" },
        { id: "kJQP7kiw5Fk", title: "Luis Fonsi - Despacito ft. Daddy Yankee", author: "Luis Fonsi", duration: "4:41" },
        { id: "fJ9rUzIMcZQ", title: "Queen - Bohemian Rhapsody", author: "Queen Official", duration: "5:59" },
        { id: "JGwWNGJdvx8", title: "Ed Sheeran - Shape of You", author: "Ed Sheeran", duration: "4:23" },
        { id: "OPf0YbXqDm0", title: "Mark Ronson - Uptown Funk ft. Bruno Mars", author: "Mark Ronson", duration: "4:30" }
    ];

    var state = {
        tab: "popular",
        query: "",
        items: [],
        pendingItem: null,
        searchTimer: null,
        currentVideoId: null,
        currentTitle: "",
        currentAuthor: "",
        currentSender: "",
        currentSenderAvatar: "",
        currentStartedAt: 0,
        lastClipAt: 0,
        isPlaying: false,
        isMinimized: false,
        isMuted: false,
        isX2: false,
        volPopupOpen: false,
        volume: 85,
        pauseFadeTimer: null,
        cooldownInterval: null,
        autoCloseTimer: null,
        currentDurationSec: 0,
        favorites: loadStore("shisha_yt_favs", []),
        history: loadStore("shisha_yt_hist", []),
        seenEventIds: new Set(),
        ytChannel: null,
        ytChannelTable: 0,
        tableEventBound: false,
        watcherTimer: null
    };

    function getCooldownRemainingSec() {
        var last = Number(state.lastClipAt) || 0;
        if (!last) return 0;
        var elapsed = (Date.now() - last) / 1000;
        var rem = Math.ceil(KLIP_COOLDOWN_SEC - elapsed);
        return rem > 0 ? rem : 0;
    }

    function getGameState() {
        try {
            if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
        } catch (e) {}
        if (window.GAME_STATE) return window.GAME_STATE;
        return null;
    }

    function getCurrentUserObj() {
        var gs = getGameState();
        if (gs && gs.currentUser) return gs.currentUser;
        if (window.currentUser) return window.currentUser;
        if (window.me) return window.me;
        return null;
    }

    function getMySenderAvatar() {
        var me = getCurrentUserObj();
        if (me) {
            if (me.avatar) return String(me.avatar);
            if (me.photo) return String(me.photo);
            if (me.photoUrl) return String(me.photoUrl);
            if (me.photo_url) return String(me.photo_url);
            if (me.img) return String(me.img);
        }
        if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
            return window.Telegram.WebApp.initDataUnsafe.user.photo_url || "";
        }
        return "";
    }

    function injectStyles() {
        if (document.getElementById("yt-v37-style")) return;
        var old36 = document.getElementById("yt-v36-style");
        if (old36) old36.remove();

        var st = document.createElement("style");
        st.id = "yt-v37-style";
        st.textContent =
            /* Modals z-index */
            "#smBackdrop { z-index: 99999 !important; }\n" +
            "#smCBackdrop { z-index: 100000 !important; }\n" +
            "#smBackdrop .sm-modal, #smCBackdrop .sm-confirm { position: relative; z-index: 100001 !important; }\n" +

            /* Eski chat pastidagi 2-chi YT tugmasini va chatdagi smayl/sovg'a tugmalarini yashirish */
            "#chat-yt-quick-btn,\n" +
            "#chat-gift-btn, #chat-smile-btn, #chat-emoji-btn,\n" +
            ".chat-gift-btn, .chat-smile-btn, .chat-emoji-btn,\n" +
            ".yt-v34-hidden-btn { display: none !important; }\n" +

            /* Tepadagi YT tugmasiga chiroyli YouTube dizayni */
            ".yt-pretty-top-btn {\n" +
            "  display: inline-flex !important; align-items: center !important; justify-content: center !important;\n" +
            "  gap: 4px !important; padding: 5px 10px !important; border-radius: 9999px !important;\n" +
            "  background: linear-gradient(135deg, #ff1e38 0%, #b91c1c 100%) !important;\n" +
            "  border: 1px solid rgba(255,255,255,0.45) !important;\n" +
            "  box-shadow: 0 3px 10px rgba(220,38,38,0.45) !important;\n" +
            "  color: #fff !important; font-size: 11px !important; font-weight: 800 !important;\n" +
            "  cursor: pointer !important;\n" +
            "}\n" +
            ".yt-pretty-top-btn:active { transform: scale(0.93) !important; }\n" +
            ".yt-pretty-top-btn svg { width: 18px; height: 18px; display: block; flex-shrink: 0; }\n" +

            /* === 10 ♥️ OGOHLANTIRISH / TASDIQLASH OYNASI === */
            "#yt-v33-confirm-bd {\n" +
            "  position: fixed; inset: 0; z-index: 100050; display: none;\n" +
            "  align-items: center; justify-content: center; padding: 16px;\n" +
            "  background: rgba(10, 6, 22, 0.78);\n" +
            "}\n" +
            "#yt-v33-confirm-bd.open { display: flex; }\n" +
            ".yt-v33-confirm-box {\n" +
            "  width: 100%; max-width: 340px; border-radius: 20px; overflow: hidden;\n" +
            "  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);\n" +
            "  border: 2px solid #84cc16; box-shadow: 0 20px 50px rgba(0,0,0,0.45);\n" +
            "  padding: 16px; text-align: center; font-family: inherit;\n" +
            "}\n" +
            ".yt-v33-confirm-badge {\n" +
            "  display: inline-flex; align-items: center; gap: 6px;\n" +
            "  background: #fef3c7; color: #b45309; border: 1px solid #fcd34d;\n" +
            "  padding: 5px 12px; border-radius: 9999px; font-size: 12px; font-weight: 800;\n" +
            "  margin-bottom: 10px;\n" +
            "}\n" +
            ".yt-v33-confirm-title {\n" +
            "  font-size: 17px; font-weight: 900; color: #111827; margin: 0 0 10px 0;\n" +
            "}\n" +
            ".yt-v33-confirm-thumb {\n" +
            "  width: 100%; height: 145px; object-fit: cover; border-radius: 12px;\n" +
            "  background: #111827; display: block; margin-bottom: 10px;\n" +
            "}\n" +
            ".yt-v33-confirm-song {\n" +
            "  font-size: 13px; font-weight: 700; color: #1f2937; margin-bottom: 6px;\n" +
            "  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;\n" +
            "}\n" +
            ".yt-v33-confirm-bal {\n" +
            "  font-size: 12px; font-weight: 700; color: #4b5563; margin-bottom: 14px;\n" +
            "}\n" +
            ".yt-v33-confirm-bal b { color: #dc2626; }\n" +
            ".yt-v33-confirm-actions { display: flex; gap: 10px; }\n" +
            ".yt-v33-btn-no {\n" +
            "  flex: 1; padding: 11px 10px; border-radius: 12px; border: 2px solid #cbd5e1;\n" +
            "  background: #ffffff; color: #334155; font-size: 13px; font-weight: 800; cursor: pointer;\n" +
            "}\n" +
            ".yt-v33-btn-yes {\n" +
            "  flex: 1.3; padding: 11px 10px; border-radius: 12px; border: 0;\n" +
            "  background: linear-gradient(135deg, #65a30d 0%, #4d7c0f 100%);\n" +
            "  color: #ffffff; font-size: 13px; font-weight: 800; cursor: pointer;\n" +
            "  box-shadow: 0 4px 12px rgba(77,124,15,0.35);\n" +
            "}\n" +

            /* === JONLI 60 SONIYA TAYMER OYNASI (COOLDOWN MODAL) === */
            "#yt-v36-cd-bd {\n" +
            "  position: fixed; inset: 0; z-index: 100060; display: none;\n" +
            "  align-items: center; justify-content: center; padding: 16px;\n" +
            "  background: rgba(10, 6, 22, 0.78);\n" +
            "}\n" +
            "#yt-v36-cd-bd.open { display: flex; }\n" +
            ".yt-v36-cd-box {\n" +
            "  width: 100%; max-width: 280px; border-radius: 20px; padding: 18px 16px;\n" +
            "  background: #ffffff; box-shadow: 0 20px 50px rgba(0,0,0,0.45);\n" +
            "  text-align: center; border: 2px solid #ef4444;\n" +
            "}\n" +
            ".yt-v36-cd-title { font-size: 15px; font-weight: 800; color: #111827; margin-bottom: 10px; }\n" +
            ".yt-v36-cd-num {\n" +
            "  font-size: 38px; font-weight: 900; color: #dc2626; line-height: 1;\n" +
            "  font-variant-numeric: tabular-nums; margin-bottom: 6px;\n" +
            "}\n" +
            ".yt-v36-cd-sub { font-size: 12px; font-weight: 600; color: #6b7280; margin-bottom: 14px; }\n" +
            ".yt-v36-cd-btn {\n" +
            "  width: 100%; padding: 10px; border-radius: 12px; border: 0;\n" +
            "  background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff;\n" +
            "  font-size: 13px; font-weight: 800; cursor: pointer;\n" +
            "}\n" +

            /* === OQ RAMKASIZ, LIPIRLAMAYDIGAN KLIP PLEYER (X1: 204x82 | X2: 282x128) === */
            "#klip-overlay-card {\n" +
            "  width: 204px !important;\n" +
            "  max-width: 60vw !important;\n" +
            "  height: 82px !important;\n" +
            "  min-height: 0 !important;\n" +
            "  max-height: 82px !important;\n" +
            "  padding: 0 !important;\n" +
            "  margin: 0 !important;\n" +
            "  top: 6px !important;\n" +
            "  right: 6px !important;\n" +
            "  bottom: auto !important;\n" +
            "  left: auto !important;\n" +
            "  border-radius: 14px 8px 8px 14px !important;\n" +
            "  background: transparent !important;\n" +
            "  border: 0 !important;\n" +
            "  box-shadow: 0 5px 16px rgba(0, 0, 0, 0.34) !important;\n" +
            "  overflow: visible !important;\n" +
            "  display: block !important;\n" +
            "  box-sizing: border-box !important;\n" +
            "  transform: translateZ(0) !important;\n" +
            "  will-change: auto !important;\n" +
            "}\n" +
            "#klip-overlay-card.yt-v37-x2 {\n" +
            "  width: 282px !important;\n" +
            "  max-width: 84vw !important;\n" +
            "  height: 128px !important;\n" +
            "  max-height: 128px !important;\n" +
            "}\n" +
            "#klip-overlay-card.hidden { display: none !important; }\n" +
            "#klip-overlay-card > *:not(#yt-v37-shell):not(#yt-v37-vol-pop) { display: none !important; }\n" +

            "#yt-v37-shell {\n" +
            "  position: relative; display: flex; flex-direction: row; align-items: stretch;\n" +
            "  width: 100%; height: 100%; border-radius: 14px 8px 8px 14px;\n" +
            "  overflow: hidden; background: #140f24;\n" +
            "}\n" +

            /* Chap qism: bosiladigan dumaloq avatar + kichik YT belgisi + jonli cooldown */
            ".yt-v37-avatar-col {\n" +
            "  width: 58px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;\n" +
            "  background: rgba(255,255,255,0.96); padding: 4px; box-sizing: border-box;\n" +
            "  cursor: pointer; position: relative;\n" +
            "}\n" +
            "#klip-overlay-card.yt-v37-x2 .yt-v37-avatar-col { width: 68px; }\n" +
            ".yt-v37-avatar-ring {\n" +
            "  position: relative; width: 48px; height: 48px; border-radius: 50%; padding: 2px;\n" +
            "  background: conic-gradient(#ef4444 0deg 110deg, #e5e7eb 110deg 360deg);\n" +
            "  display: flex; align-items: center; justify-content: center; box-sizing: border-box;\n" +
            "}\n" +
            "#klip-overlay-card.yt-v37-x2 .yt-v37-avatar-ring { width: 56px; height: 56px; }\n" +
            ".yt-v37-avatar-inner {\n" +
            "  width: 100%; height: 100%; border-radius: 50%; overflow: hidden;\n" +
            "  background: linear-gradient(135deg,#6366f1,#a855f7);\n" +
            "  display: flex; align-items: center; justify-content: center;\n" +
            "  color: #fff; font-size: 16px; font-weight: 800;\n" +
            "}\n" +
            ".yt-v37-avatar-inner img { width: 100%; height: 100%; object-fit: cover; display: block; }\n" +
            ".yt-v37-av-yt-badge {\n" +
            "  position: absolute; right: -2px; bottom: -2px; min-width: 19px; height: 14px; padding: 0 3px;\n" +
            "  border-radius: 4px; background: #dc2626; border: 1.5px solid #ffffff;\n" +
            "  display: flex; align-items: center; justify-content: center;\n" +
            "  box-shadow: 0 2px 5px rgba(0,0,0,0.28); pointer-events: none;\n" +
            "  color: #fff; font-size: 8px; font-weight: 900; line-height: 1;\n" +
            "}\n" +
            ".yt-v37-av-yt-badge svg { width: 8px; height: 8px; fill: #ffffff; display: block; }\n" +

            /* O'ng qism: video ramkani 100% egallaydi */
            ".yt-v37-video-col {\n" +
            "  position: relative; flex: 1; height: 100%; background: #140f24; overflow: hidden;\n" +
            "}\n" +
            ".yt-v37-video-col iframe.yt-live-frame {\n" +
            "  position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; background: #140f24;\n" +
            "}\n" +

            /* Video ustidagi bosish qatlami (pauza tugmasini chiqarish uchun) */
            ".yt-v37-tap-zone {\n" +
            "  position: absolute; inset: 0; z-index: 4; background: transparent; cursor: pointer;\n" +
            "}\n" +

            /* Video ichidagi markaziy Pauza/Play tugmasi */
            ".yt-v37-center-play {\n" +
            "  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);\n" +
            "  z-index: 6; width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.45);\n" +
            "  background: rgba(0, 0, 0, 0.58); color: #ffffff; font-size: 13px;\n" +
            "  display: flex; align-items: center; justify-content: center; cursor: pointer;\n" +
            "  opacity: 0; pointer-events: none;\n" +
            "}\n" +
            ".yt-v37-center-play.show {\n" +
            "  opacity: 1; pointer-events: auto;\n" +
            "}\n" +

            /* Video ichidagi burchak tugmalari: X (tepa-o'ng), X2 (pastki-o'ng), Ovoz (pastki-chap) */
            ".yt-v37-ov-btn {\n" +
            "  position: absolute; z-index: 8; border: 0; cursor: pointer;\n" +
            "  background: rgba(0, 0, 0, 0.58); color: #ffffff;\n" +
            "  display: inline-flex; align-items: center; justify-content: center;\n" +
            "  padding: 0; line-height: 1;\n" +
            "}\n" +
            ".yt-v37-ov-btn:active { transform: scale(0.92); }\n" +
            ".yt-v37-ov-close {\n" +
            "  top: 4px; right: 4px; width: 19px; height: 19px; border-radius: 50%; font-size: 13px; font-weight: 800;\n" +
            "}\n" +
            ".yt-v37-ov-x2 {\n" +
            "  bottom: 4px; right: 4px; height: 18px; padding: 0 5px; border-radius: 5px;\n" +
            "  font-size: 9px; font-weight: 900;\n" +
            "}\n" +
            ".yt-v37-ov-x2.active {\n" +
            "  background: #4f46e5;\n" +
            "}\n" +
            ".yt-v37-ov-vol {\n" +
            "  bottom: 4px; left: 4px; width: 21px; height: 21px; border-radius: 50%;\n" +
            "}\n" +

            /* Qalqib chiquvchi ixcham ovoz slayderi (faqat tugmani bosganda chiqadi) */
            "#yt-v37-vol-pop {\n" +
            "  position: absolute; top: calc(100% + 5px); right: 0; z-index: 80;\n" +
            "  display: none; align-items: center; gap: 6px;\n" +
            "  padding: 6px 10px; border-radius: 9999px;\n" +
            "  background: rgba(17, 24, 39, 0.94); border: 1px solid rgba(255,255,255,0.25);\n" +
            "  box-shadow: 0 6px 16px rgba(0,0,0,0.4);\n" +
            "}\n" +
            "#yt-v37-vol-pop.open { display: flex; }\n" +
            ".yt-v37-pop-mute {\n" +
            "  width: 22px; height: 22px; border: 0; background: transparent; color: #fff;\n" +
            "  display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;\n" +
            "}\n" +
            ".yt-v37-pop-slider {\n" +
            "  -webkit-appearance: none; appearance: none; width: 96px; height: 4px;\n" +
            "  border-radius: 9999px; background: rgba(255,255,255,0.32); outline: none; cursor: pointer;\n" +
            "}\n" +
            ".yt-v37-pop-slider::-webkit-slider-thumb {\n" +
            "  -webkit-appearance: none; appearance: none; width: 14px; height: 14px;\n" +
            "  border-radius: 50%; background: #ef4444; border: 2px solid #ffffff; cursor: pointer;\n" +
            "}\n" +

            /* === YOPILGANDA JOYIDA TURADIGAN YT IKONKA (DOCK TUGMA) === */
            "#yt-v37-dock-btn {\n" +
            "  position: absolute; top: 8px; right: 8px; z-index: 65;\n" +
            "  display: none; align-items: center; justify-content: center; gap: 4px;\n" +
            "  height: 32px; padding: 0 10px; border-radius: 9999px;\n" +
            "  background: linear-gradient(135deg, #ff1e38 0%, #b91c1c 100%);\n" +
            "  border: 1.5px solid rgba(255,255,255,0.85);\n" +
            "  box-shadow: 0 4px 14px rgba(220,38,38,0.48);\n" +
            "  color: #ffffff; font-size: 11px; font-weight: 900; cursor: pointer;\n" +
            "}\n" +
            "#yt-v37-dock-btn.show { display: inline-flex; }\n" +
            "#yt-v37-dock-btn svg { width: 16px; height: 16px; display: block; flex-shrink: 0; }\n" +

            /* Telegram WebView autoplay unlock qatlami */
            ".yt-tap-unlock {\n" +
            "  position: absolute; inset: 0; z-index: 7; display: flex; align-items: center; justify-content: center;\n" +
            "  background: rgba(15,10,30,0.45); color: #fff; font-size: 10px; font-weight: 800;\n" +
            "  border: 0; cursor: pointer;\n" +
            "}\n" +
            ".yt-tap-unlock span {\n" +
            "  background: linear-gradient(135deg,#dc2626,#991b1b); padding: 4px 9px; border-radius: 9999px;\n" +
            "  box-shadow: 0 3px 10px rgba(0,0,0,0.45); border: 1px solid rgba(254,202,202,0.6);\n" +
            "}\n";
        document.head.appendChild(st);
    }

    function loadStore(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function saveStore(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
        } catch (e) {}
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function decodeHtmlEntities(str) {
        if (!str) return "";
        var txt = document.createElement("textarea");
        txt.innerHTML = String(str);
        return txt.value;
    }


    function parseDurationToSec(durStr) {
        if (!durStr) return 0;
        if (typeof durStr === "number" && !isNaN(durStr) && durStr > 0) return Math.floor(durStr);
        var parts = String(durStr).trim().split(":").map(function (p) { return parseInt(p, 10) || 0; });
        if (parts.length === 2) return parts[0] * 60 + parts[1];
        if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
        return 0;
    }

    function clearAutoCloseTimer() {
        if (state.autoCloseTimer) {
            clearTimeout(state.autoCloseTimer);
            state.autoCloseTimer = null;
        }
    }

    function closeKlipCompletely() {
        clearAutoCloseTimer();
        toggleVolPopup(false);
        state.isPlaying = false;
        state.isMinimized = false;
        state.currentVideoId = null;
        state.currentTitle = "";
        state.currentAuthor = "";
        state.currentDurationSec = 0;

        var videoCol = document.getElementById("yt-v37-video-col");
        if (videoCol) {
            var oldFrame = videoCol.querySelector("iframe.yt-live-frame");
            if (oldFrame) oldFrame.remove();
            var oldTap = videoCol.querySelector(".yt-tap-unlock");
            if (oldTap) oldTap.remove();
        }

        var card = document.getElementById("klip-overlay-card");
        if (card) card.classList.add("hidden");

        var dock = ensureDockButton();
        dock.classList.remove("show");
        updateLiveCooldownUI();
    }

    function scheduleAutoClose(durationSec, elapsedSec) {
        clearAutoCloseTimer();
        var total = Math.floor(Number(durationSec) || 0);
        // Agar klip davomiyligi noma'lum bo'lsa, default 5 daqiqa (300s) dan keyin o'chsin
        if (total <= 0) total = 300;
        var elapsed = Math.max(0, Math.floor(Number(elapsedSec) || 0));
        var remainingMs = Math.max(1000, (total - elapsed + 2) * 1000);
        state.currentDurationSec = total;
        state.autoCloseTimer = setTimeout(function () {
            closeKlipCompletely();
        }, remainingMs);
    }

    function fetchDurationFromYtApi(videoId) {
        if (!YT_API_KEY || !videoId) return Promise.resolve(0);
        var url = "https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=" +
            encodeURIComponent(videoId) + "&key=" + encodeURIComponent(YT_API_KEY);
        return fetchWithTimeout(url, 4500).then(function (data) {
            var it = data && data.items && data.items[0];
            var iso = it && it.contentDetails && it.contentDetails.duration;
            if (!iso) return 0;
            var m = String(iso).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
            if (!m) return 0;
            var h = parseInt(m[1] || "0", 10);
            var min = parseInt(m[2] || "0", 10);
            var s = parseInt(m[3] || "0", 10);
            return h * 3600 + min * 60 + s;
        }).catch(function () { return 0; });
    }

    function formatDuration(sec) {
        sec = Number(sec);
        if (!sec || isNaN(sec) || sec <= 0) return "";
        var m = Math.floor(sec / 60);
        var s = Math.floor(sec % 60);
        return m + ":" + (s < 10 ? "0" : "") + s;
    }

    function extractYoutubeId(text) {
        if (!text) return null;
        var s = String(text).trim();
        if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
        var m = s.match(/(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        return m ? m[1] : null;
    }

    function getActiveTableNum() {
        var gs = getGameState();
        if (gs && Number(gs.activeTable) > 0) {
            return Number(gs.activeTable);
        }
        return 1;
    }

    function getMySenderName() {
        var me = getCurrentUserObj();
        if (me && me.name) return me.name;
        if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
            return window.Telegram.WebApp.initDataUnsafe.user.first_name || "O'yinchi";
        }
        return "Men";
    }

    function getMySenderPid() {
        var me = getCurrentUserObj();
        if (me && Number(me.pid) > 0) return Number(me.pid);
        return 0;
    }

    function getCurrentBonBalance() {
        var me = getCurrentUserObj();
        if (me && typeof me.hearts !== "undefined") {
            return Number(me.hearts) || 0;
        }
        return 0;
    }

    function deductBonForClip(amount) {
        var me = getCurrentUserObj();
        if (!me) {
            return { ok: false, balance: 0, msg: "Foydalanuvchi ma'lumotlari topilmadi!" };
        }
        var current = Number(me.hearts) || 0;
        if (current < amount) {
            return {
                ok: false,
                balance: current,
                msg: "Klip qo'yish uchun " + amount + " ♥️ kerak! Sizda: " + current + " ♥️."
            };
        }
        var next = current - amount;
        me.hearts = next;

        try {
            if (typeof saveState === "function") saveState();
            else if (typeof window.saveState === "function") window.saveState();
        } catch (e) {}

        try {
            if (typeof updateHeader === "function") updateHeader();
            else if (typeof window.updateHeader === "function") window.updateHeader();
            else if (typeof renderHeader === "function") renderHeader();
            else if (typeof window.renderHeader === "function") window.renderHeader();
            else if (typeof updateBalanceUI === "function") updateBalanceUI();
            else if (typeof window.updateBalanceUI === "function") window.updateBalanceUI();
            else if (typeof renderUI === "function") renderUI();
            else if (typeof window.renderUI === "function") window.renderUI();
        } catch (e) {}

        try {
            var syncFn = (typeof window.syncProfilePatch === "function" && window.syncProfilePatch) ||
                         (window.ONLINE && typeof window.ONLINE.syncProfilePatch === "function" && window.ONLINE.syncProfilePatch) ||
                         null;
            if (syncFn) {
                syncFn({ hearts: next });
            }
        } catch (e) {
            console.warn("Balans sync xatosi:", e);
        }

        return { ok: true, balance: next };
    }

    function showAlert(msg) {
        if (window.Telegram && window.Telegram.WebApp && typeof window.Telegram.WebApp.showAlert === "function") {
            try {
                window.Telegram.WebApp.showAlert(msg);
                return;
            } catch (e) {}
        }
        alert(msg);
    }

    /* === JONLI 60 SONIYA TAYMER OYNASI === */
    function ensureCooldownModal() {
        var bd = document.getElementById("yt-v36-cd-bd");
        if (bd) return bd;
        bd = document.createElement("div");
        bd.id = "yt-v36-cd-bd";
        bd.innerHTML =
            '<div class="yt-v36-cd-box" role="dialog" aria-modal="true">' +
                '<div class="yt-v36-cd-title">⏳ Kutish vaqti</div>' +
                '<div class="yt-v36-cd-num" id="yt-v36-cd-num">60s</div>' +
                '<div class="yt-v36-cd-sub">Keyingi klipni shu vaqtdan keyin qo\'yishingiz mumkin.</div>' +
                '<button type="button" class="yt-v36-cd-btn" id="yt-v36-cd-ok">Yopish</button>' +
            '</div>';
        document.body.appendChild(bd);
        bd.onclick = function (e) {
            if (e.target === bd) closeCooldownModal();
        };
        document.getElementById("yt-v36-cd-ok").onclick = closeCooldownModal;
        return bd;
    }

    function closeCooldownModal() {
        var bd = document.getElementById("yt-v36-cd-bd");
        if (bd) bd.classList.remove("open");
    }

    function showCooldownModal() {
        injectStyles();
        var bd = ensureCooldownModal();
        bd.classList.add("open");
        updateLiveCooldownUI();
    }

    function updateLiveCooldownUI() {
        var rem = getCooldownRemainingSec();

        var numEl = document.getElementById("yt-v36-cd-num");
        if (numEl) {
            numEl.textContent = rem > 0 ? (rem + "s") : "Tayyor!";
        }
        if (rem <= 0) {
            closeCooldownModal();
        }

        var badge = document.getElementById("yt-v37-av-badge");
        if (badge) {
            if (rem > 0) {
                badge.textContent = rem + "s";
            } else {
                badge.innerHTML = '<svg viewBox="0 0 10 10"><polygon points="2.5,1.5 8.5,5 2.5,8.5"/></svg>';
            }
        }

        var dockSpan = document.querySelector("#yt-v37-dock-btn span");
        if (dockSpan) {
            dockSpan.textContent = rem > 0 ? (rem + "s") : "YT";
        }
    }

    function startCooldownTicker() {
        if (state.cooldownInterval) return;
        state.cooldownInterval = setInterval(updateLiveCooldownUI, 500);
    }

    function rememberEventId(eid) {
        if (!eid) return true;
        if (state.seenEventIds.has(eid)) return false;
        state.seenEventIds.add(eid);
        if (state.seenEventIds.size > 200) {
            var first = state.seenEventIds.values().next().value;
            state.seenEventIds.delete(first);
        }
        return true;
    }

    function fetchWithTimeout(url, ms) {
        var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms || 5500) : null;
        return fetch(url, ctrl ? { signal: ctrl.signal } : {})
            .then(function (r) {
                if (timer) clearTimeout(timer);
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.json();
            })
            .catch(function (err) {
                if (timer) clearTimeout(timer);
                throw err;
            });
    }

    function searchYouTubeApi(query) {
        if (!YT_API_KEY) return Promise.reject(new Error("No API key"));
        var url = "https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&q=" +
            encodeURIComponent(query) + "&key=" + encodeURIComponent(YT_API_KEY);
        return fetchWithTimeout(url, 6000).then(function (data) {
            if (!data || !Array.isArray(data.items)) throw new Error("Bad YT API response");
            return data.items
                .filter(function (it) { return it.id && it.id.videoId; })
                .map(function (it) {
                    return {
                        id: it.id.videoId,
                        title: decodeHtmlEntities((it.snippet && it.snippet.title) || "YouTube Video"),
                        author: decodeHtmlEntities((it.snippet && it.snippet.channelTitle) || ""),
                        duration: ""
                    };
                });
        });
    }

    function searchPiped(query) {
        var idx = 0;
        function tryNext() {
            if (idx >= PIPED_INSTANCES.length) return Promise.reject(new Error("All Piped failed"));
            var base = PIPED_INSTANCES[idx++];
            var url = base + "/search?q=" + encodeURIComponent(query) + "&filter=music_videos";
            return fetchWithTimeout(url, 5000).then(function (data) {
                var list = (data && data.items) || [];
                var out = [];
                for (var i = 0; i < list.length; i++) {
                    var it = list[i];
                    if (it.type && it.type !== "stream") continue;
                    var id = extractYoutubeId(it.url || "");
                    if (!id) continue;
                    out.push({
                        id: id,
                        title: decodeHtmlEntities(it.title || "YouTube Video"),
                        author: decodeHtmlEntities(it.uploaderName || ""),
                        duration: formatDuration(it.duration)
                    });
                }
                if (out.length === 0) throw new Error("Empty Piped result");
                return out;
            }).catch(tryNext);
        }
        return tryNext();
    }

    function searchInvidious(query) {
        var idx = 0;
        function tryNext() {
            if (idx >= INVIDIOUS_INSTANCES.length) return Promise.reject(new Error("All Invidious failed"));
            var base = INVIDIOUS_INSTANCES[idx++];
            var url = base + "/api/v1/search?type=video&q=" + encodeURIComponent(query);
            return fetchWithTimeout(url, 5000).then(function (data) {
                if (!Array.isArray(data) || data.length === 0) throw new Error("Empty Invidious result");
                var out = [];
                for (var i = 0; i < data.length; i++) {
                    var it = data[i];
                    if (!it.videoId) continue;
                    out.push({
                        id: it.videoId,
                        title: decodeHtmlEntities(it.title || "YouTube Video"),
                        author: decodeHtmlEntities(it.author || ""),
                        duration: formatDuration(it.lengthSeconds)
                    });
                }
                if (out.length === 0) throw new Error("Empty Invidious videos");
                return out;
            }).catch(tryNext);
        }
        return tryNext();
    }

    function smartSearch(query) {
        var directId = extractYoutubeId(query);
        if (directId) {
            return Promise.resolve([{
                id: directId,
                title: "YouTube klip (" + directId + ")",
                author: "Havola orqali",
                duration: ""
            }]);
        }
        return searchYouTubeApi(query)
            .catch(function () { return searchPiped(query); })
            .catch(function () { return searchInvidious(query); });
    }

    function isFav(id) {
        return state.favorites.some(function (x) { return x.id === id; });
    }

    function toggleFav(item, ev) {
        if (ev) ev.stopPropagation();
        var i = state.favorites.findIndex(function (x) { return x.id === item.id; });
        if (i >= 0) {
            state.favorites.splice(i, 1);
        } else {
            state.favorites.unshift(item);
            if (state.favorites.length > 50) state.favorites.pop();
        }
        saveStore("shisha_yt_favs", state.favorites);
        renderGrid(state.tab === "favorites" ? state.favorites : state.items);
    }

    function renderGrid(list) {
        var grid = document.getElementById("smGrid");
        var empty = document.getElementById("smEmpty");
        if (!grid) return;
        grid.innerHTML = "";

        if (!list || list.length === 0) {
            if (empty) {
                empty.style.display = "block";
                empty.textContent = state.tab === "search"
                    ? "Klip topilmadi. Boshqa nom yozing yoki YouTube havola (link) tashlang."
                    : "Ro'yxat bo'sh";
            }
            return;
        }
        if (empty) empty.style.display = "none";

        list.forEach(function (item) {
            var card = document.createElement("div");
            card.className = "sm-card";
            var thumb = "https://i.ytimg.com/vi/" + encodeURIComponent(item.id) + "/hqdefault.jpg";
            var favClass = isFav(item.id) ? "sm-star on" : "sm-star";

            card.innerHTML =
                '<div class="sm-thumb">' +
                    '<img src="' + thumb + '" alt="" loading="lazy">' +
                    '<button type="button" class="' + favClass + '" title="Sevimlilarga">★</button>' +
                    (item.duration ? '<span class="sm-dur">' + escapeHtml(item.duration) + '</span>' : '') +
                '</div>' +
                '<div class="sm-ctitle">' + escapeHtml(item.title) + '</div>';

            var starBtn = card.querySelector(".sm-star");
            if (starBtn) {
                starBtn.onclick = function (e) { toggleFav(item, e); };
            }
            card.onclick = function () { openYtConfirm(item); };
            grid.appendChild(card);
        });
    }

    function hideChatGiftAndSmileButtons() {
        var btns = document.querySelectorAll("button, a, div[role='button']");
        var winH = window.innerHeight || 800;
        var winW = window.innerWidth || 400;

        for (var i = 0; i < btns.length; i++) {
            var el = btns[i];
            if (el.classList.contains("yt-v34-hidden-btn")) continue;
            if (el.closest("#smBackdrop") || el.closest("#yt-v33-confirm-bd") || el.closest("#yt-v36-cd-bd") || el.closest("#klip-overlay-card") || el.id === "yt-v37-dock-btn") continue;

            var txt = (el.textContent || "").trim();
            var oc = (el.getAttribute("onclick") || "").toLowerCase();
            var id = (el.id || "").toLowerCase();
            var cls = (typeof el.className === "string" ? el.className : "").toLowerCase();

            var isGiftOrSmileAction =
                id.indexOf("chat-gift") >= 0 || id.indexOf("chat-smile") >= 0 || id.indexOf("chat-emoji") >= 0 ||
                cls.indexOf("chat-gift") >= 0 || cls.indexOf("chat-smile") >= 0 || cls.indexOf("chat-emoji") >= 0 ||
                ((oc.indexOf("opengift") >= 0 || oc.indexOf("opensmile") >= 0 || oc.indexOf("openemoji") >= 0 || oc.indexOf("togglesmile") >= 0 || oc.indexOf("toggleemoji") >= 0) &&
                 !el.closest("header") && !el.closest("nav"));

            var isGiftOrSmileEmoji =
                txt === "🎁" || txt === "😊" || txt === "😄" || txt === "😃" || txt === "😀" || txt === "☺️" || txt === "🙂";

            if (isGiftOrSmileAction || isGiftOrSmileEmoji) {
                var r = el.getBoundingClientRect();
                if (r.width > 0 && r.width <= 72 && r.height <= 72 && r.top > winH * 0.45 && r.right > winW * 0.65) {
                    el.classList.add("yt-v34-hidden-btn");
                    el.style.setProperty("display", "none", "important");
                } else if (isGiftOrSmileAction) {
                    el.classList.add("yt-v34-hidden-btn");
                    el.style.setProperty("display", "none", "important");
                }
            }
        }
    }

    // === 10 ♥️ OGOHLANTIRISH OYNASI ===
    function ensureCustomConfirmModal() {
        var bd = document.getElementById("yt-v33-confirm-bd");
        if (bd) return bd;

        bd = document.createElement("div");
        bd.id = "yt-v33-confirm-bd";
        bd.innerHTML =
            '<div class="yt-v33-confirm-box" role="dialog" aria-modal="true">' +
                '<div class="yt-v33-confirm-badge">⚠️ Ogohlantirish</div>' +
                '<h3 class="yt-v33-confirm-title">' + KLIP_PRICE_BON + ' ♥️ ga qo\'yasizmi?</h3>' +
                '<img id="yt-v33-c-img" class="yt-v33-confirm-thumb" src="" alt="">' +
                '<div id="yt-v33-c-song" class="yt-v33-confirm-song"></div>' +
                '<div id="yt-v33-c-bal" class="yt-v33-confirm-bal"></div>' +
                '<div class="yt-v33-confirm-actions">' +
                    '<button type="button" id="yt-v33-c-no" class="yt-v33-btn-no">Yo\'q</button>' +
                    '<button type="button" id="yt-v33-c-yes" class="yt-v33-btn-yes">Ha, qo\'yish (' + KLIP_PRICE_BON + ' ♥️)</button>' +
                '</div>' +
            '</div>';

        document.body.appendChild(bd);

        bd.onclick = function (e) {
            if (e.target === bd) closeYtConfirm();
        };
        document.getElementById("yt-v33-c-no").onclick = function () {
            closeYtConfirm();
        };
        document.getElementById("yt-v33-c-yes").onclick = function () {
            confirmPutYtMusic();
        };
        return bd;
    }

    function openYtConfirm(item) {
        injectStyles();

        state.pendingItem = item;
        var bd = ensureCustomConfirmModal();
        var img = document.getElementById("yt-v33-c-img");
        var song = document.getElementById("yt-v33-c-song");
        var balEl = document.getElementById("yt-v33-c-bal");
        var yesBtn = document.getElementById("yt-v33-c-yes");

        var titleEl = bd.querySelector(".yt-v33-confirm-title");
        if (titleEl) titleEl.textContent = KLIP_PRICE_BON + " ♥️ ga qo'yasizmi?";
        if (img) img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(item.id) + "/hqdefault.jpg";
        if (song) song.textContent = (item.title || "YouTube klip") + (item.author ? " — " + item.author : "");

        var bal = getCurrentBonBalance();
        if (balEl) {
            if (bal < KLIP_PRICE_BON) {
                balEl.innerHTML = 'Sizda: <b>' + bal + ' ♥️</b> (yetarli emas!)';
            } else {
                balEl.innerHTML = 'Narxi: <b>' + KLIP_PRICE_BON + ' ♥️</b> • Sizda: ' + bal + ' ♥️';
            }
        }
        if (yesBtn) {
            yesBtn.textContent = "Ha, qo'yish (" + KLIP_PRICE_BON + " ♥️)";
        }

        var oldCb = document.getElementById("smCBackdrop");
        if (oldCb) oldCb.classList.remove("open");

        bd.classList.add("open");
    }

    function closeYtConfirm() {
        var bd = document.getElementById("yt-v33-confirm-bd");
        if (bd) bd.classList.remove("open");
        var oldCb = document.getElementById("smCBackdrop");
        if (oldCb) oldCb.classList.remove("open");
        state.pendingItem = null;
    }

    function postClipToChat(item, senderName) {
        var chatList = document.getElementById("chat-list");
        if (!chatList) return;
        var sender = senderName || getMySenderName();
        var row = document.createElement("div");
        row.className = "chat-row-card chat-row-sys";
        row.innerHTML =
            '<div class="w-8 h-8 rounded-full bg-rose-500/30 flex items-center justify-center text-sm flex-shrink-0">🎵</div>' +
            '<div class="chat-row-divider"></div>' +
            '<div class="chat-row-body">' +
                '<span class="font-extrabold text-pink-200">' + escapeHtml(sender) + ':</span> ' +
                '<span class="text-white">YouTube klip qo\'ydi (' + KLIP_PRICE_BON + ' ♥️) — ' + escapeHtml(item.title || "Klip") + '</span>' +
            '</div>';
        chatList.appendChild(row);
        chatList.scrollTop = chatList.scrollHeight;
    }

    function buildEmbedUrl(videoId, startSec) {
        var s = Math.max(0, Math.floor(Number(startSec) || 0));
        var origin = "";
        try {
            if (window.location && window.location.origin && /^https?:\/\//i.test(window.location.origin)) {
                origin = "&origin=" + encodeURIComponent(window.location.origin);
            }
        } catch (e) {}
        return "https://www.youtube.com/embed/" + encodeURIComponent(videoId) +
            "?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&controls=0&iv_load_policy=3" +
            origin +
            (s > 2 ? "&start=" + s : "");
    }

    function sendYtListeningHandshake() {
        var frame = document.querySelector("#yt-v37-video-col iframe.yt-live-frame");
        if (!frame || !frame.contentWindow) return;
        try {
            frame.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*");
        } catch (e) {}
    }

    function sendYtCommand(funcName, args) {
        var frame = document.querySelector("#yt-v37-video-col iframe.yt-live-frame");
        if (!frame || !frame.contentWindow) return;
        try {
            frame.contentWindow.postMessage(JSON.stringify({
                event: "command",
                func: funcName,
                args: args || []
            }), "*");
        } catch (e) {}
    }

    function getSpeakerSvg(muted, size) {
        var sz = size || 12;
        if (muted) {
            return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M11 5L6 9H2v6h4l5 4V5z" fill="#fff" stroke="#fff"/>' +
                '<line x1="22" y1="9" x2="16" y2="15" stroke="#ef4444"/>' +
                '<line x1="16" y1="9" x2="22" y2="15" stroke="#ef4444"/>' +
                '</svg>';
        }
        return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M11 5L6 9H2v6h4l5 4V5z" fill="#fff" stroke="#fff"/>' +
            '<path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="#fff"/>' +
            '</svg>';
    }

    function ensureDockButton() {
        var card = document.getElementById("klip-overlay-card");
        var parent = (card && card.parentElement) ? card.parentElement : document.body;
        var dock = document.getElementById("yt-v37-dock-btn");
        if (dock) {
            if (dock.parentElement !== parent) parent.appendChild(dock);
            return dock;
        }
        var old36 = document.getElementById("yt-v36-dock-btn");
        if (old36) old36.remove();

        dock = document.createElement("button");
        dock.id = "yt-v37-dock-btn";
        dock.type = "button";
        dock.title = "YouTube klip";
        dock.innerHTML =
            '<svg viewBox="0 0 24 24" aria-hidden="true">' +
                '<rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#ffffff"/>' +
                '<polygon points="10,8.5 16.5,12 10,15.5" fill="#dc2626"/>' +
            '</svg>' +
            '<span>YT</span>';
        dock.onclick = function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (state.currentVideoId) {
                restoreKlipFromDock();
            } else {
                openYtMusicModal("search");
            }
        };
        parent.appendChild(dock);
        return dock;
    }

    function flashCenterPlayButton(keepVisible) {
        var btn = document.getElementById("yt-v37-center-play");
        if (!btn) return;
        btn.textContent = state.isPlaying ? "⏸" : "▶";
        btn.classList.add("show");
        clearTimeout(state.pauseFadeTimer);
        if (!keepVisible && state.isPlaying) {
            state.pauseFadeTimer = setTimeout(function () {
                btn.classList.remove("show");
            }, 2200);
        }
    }

    function toggleVolPopup(forceState) {
        var pop = document.getElementById("yt-v37-vol-pop");
        if (!pop) return;
        state.volPopupOpen = typeof forceState === "boolean" ? forceState : !state.volPopupOpen;
        pop.classList.toggle("open", state.volPopupOpen);
    }

    function ensurePlayerShell() {
        var card = document.getElementById("klip-overlay-card");
        if (!card) return null;

        ["yt-v32-shell", "yt-v34-shell", "yt-v35-shell", "yt-v36-shell", "yt-v36-vol-pop"].forEach(function (id) {
            var old = document.getElementById(id);
            if (old) old.remove();
        });

        var shell = document.getElementById("yt-v37-shell");
        if (shell) return shell;

        shell = document.createElement("div");
        shell.id = "yt-v37-shell";
        shell.innerHTML =
            '<div class="yt-v37-avatar-col" id="yt-v37-avatar-col" title="YouTube klip qo\'yish">' +
                '<div class="yt-v37-avatar-ring">' +
                    '<div class="yt-v37-avatar-inner" id="yt-v37-avatar">♪</div>' +
                    '<span class="yt-v37-av-yt-badge" id="yt-v37-av-badge" aria-hidden="true">' +
                        '<svg viewBox="0 0 10 10"><polygon points="2.5,1.5 8.5,5 2.5,8.5"/></svg>' +
                    '</span>' +
                '</div>' +
            '</div>' +
            '<div class="yt-v37-video-col" id="yt-v37-video-col">' +
                '<div class="yt-v37-tap-zone" id="yt-v37-tap-zone"></div>' +
                '<button type="button" class="yt-v37-center-play" id="yt-v37-center-play" title="Pauza/Davom">⏸</button>' +
                '<button type="button" class="yt-v37-ov-btn yt-v37-ov-close" id="yt-v37-close-btn" title="Yig\'ish">×</button>' +
                '<button type="button" class="yt-v37-ov-btn yt-v37-ov-vol" id="yt-v37-vol-btn" title="Ovoz">' + getSpeakerSvg(false, 12) + '</button>' +
                '<button type="button" class="yt-v37-ov-btn yt-v37-ov-x2" id="yt-v37-x2-btn" title="O\'lcham (X1 / X2)">X2</button>' +
            '</div>';

        card.appendChild(shell);

        var pop = document.getElementById("yt-v37-vol-pop");
        if (!pop) {
            pop = document.createElement("div");
            pop.id = "yt-v37-vol-pop";
            pop.innerHTML =
                '<button type="button" class="yt-v37-pop-mute" id="yt-v37-pop-mute" title="Ovoz o\'chirish/yoqish">' + getSpeakerSvg(false, 14) + '</button>' +
                '<input type="range" class="yt-v37-pop-slider" id="yt-v37-vol-slider" min="0" max="100" value="85">';
            card.appendChild(pop);
        }

        document.getElementById("yt-v37-avatar-col").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup(false);
            openYtMusicModal("search");
        };

        document.getElementById("yt-v37-tap-zone").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup(false);
            flashCenterPlayButton(!state.isPlaying);
        };

        document.getElementById("yt-v37-center-play").onclick = function (e) {
            e.stopPropagation();
            toggleKlip();
        };

        document.getElementById("yt-v37-vol-btn").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup();
        };

        document.getElementById("yt-v37-pop-mute").onclick = function (e) {
            e.stopPropagation();
            state.isMuted = !state.isMuted;
            this.innerHTML = getSpeakerSvg(state.isMuted, 14);
            var vb = document.getElementById("yt-v37-vol-btn");
            if (vb) vb.innerHTML = getSpeakerSvg(state.isMuted, 12);
            sendYtListeningHandshake();
            if (state.isMuted) {
                sendYtCommand("mute");
            } else {
                sendYtCommand("unMute");
                sendYtCommand("setVolume", [state.volume]);
            }
        };

        document.getElementById("yt-v37-vol-slider").oninput = function (e) {
            e.stopPropagation();
            var val = Number(this.value) || 0;
            state.volume = val;
            state.isMuted = (val === 0);
            sendYtListeningHandshake();
            if (state.isMuted) {
                sendYtCommand("mute");
            } else {
                sendYtCommand("unMute");
                sendYtCommand("setVolume", [val]);
            }
            var pm = document.getElementById("yt-v37-pop-mute");
            if (pm) pm.innerHTML = getSpeakerSvg(state.isMuted, 14);
            var vb = document.getElementById("yt-v37-vol-btn");
            if (vb) vb.innerHTML = getSpeakerSvg(state.isMuted, 12);
        };

        document.getElementById("yt-v37-x2-btn").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup(false);
            cycleKlipZoom();
        };

        document.getElementById("yt-v37-close-btn").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup(false);
            minimizeKlipToDock();
        };

        if (!window._ytV37DocClickBound) {
            window._ytV37DocClickBound = true;
            document.addEventListener("click", function (ev) {
                if (!state.volPopupOpen) return;
                if (ev.target && (ev.target.closest("#yt-v37-vol-pop") || ev.target.closest("#yt-v37-vol-btn"))) return;
                toggleVolPopup(false);
            });
        }

        return shell;
    }

    function updateShellAvatar(senderName, avatarUrl) {
        var box = document.getElementById("yt-v37-avatar");
        if (!box) return;
        if (avatarUrl) {
            box.innerHTML = '<img src="' + escapeHtml(avatarUrl) + '" alt="" onerror="this.remove();">';
            return;
        }
        var letter = (String(senderName || "♪").trim().charAt(0) || "♪").toUpperCase();
        box.textContent = letter;
    }

    function mountIframe(videoCol, videoId, startSec) {
        var oldFrame = videoCol.querySelector("iframe.yt-live-frame");
        if (oldFrame && oldFrame.getAttribute("data-vid") === String(videoId)) {
            sendYtListeningHandshake();
            sendYtCommand("playVideo");
            return;
        }
        if (oldFrame) oldFrame.remove();

        var iframe = document.createElement("iframe");
        iframe.className = "yt-live-frame";
        iframe.setAttribute("data-vid", String(videoId));
        iframe.src = buildEmbedUrl(videoId, startSec);
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;
        iframe.onload = function () {
            setTimeout(function () {
                sendYtListeningHandshake();
                sendYtCommand("setVolume", [state.volume]);
                if (state.isMuted) sendYtCommand("mute");
            }, 400);
        };
        videoCol.insertBefore(iframe, videoCol.firstChild);
    }

    function applyZoomUi() {
        var card = document.getElementById("klip-overlay-card");
        var btn = document.getElementById("yt-v37-x2-btn");
        if (card) {
            card.classList.remove("zoom-2x", "zoom-3x", "yt-v35-x2", "yt-v36-x2");
            card.classList.toggle("yt-v37-x2", !!state.isX2);
        }
        if (btn) {
            btn.classList.toggle("active", !!state.isX2);
            btn.textContent = state.isX2 ? "X1" : "X2";
        }
    }

    function playClipOnOverlay(item, senderName, opts) {
        if (!item || !item.id) return;
        opts = opts || {};
        var sender = senderName || getMySenderName();
        var avatar = opts.avatar || "";
        var startSec = Math.max(0, Math.floor(Number(opts.startSec) || 0));

        state.currentVideoId = item.id;
        state.currentTitle = item.title || "";
        state.currentAuthor = item.author || "";
        state.currentSender = sender;
        state.currentSenderAvatar = avatar;
        state.currentStartedAt = opts.startedAt || (Date.now() - startSec * 1000);
        if (state.currentStartedAt > state.lastClipAt) {
            state.lastClipAt = state.currentStartedAt;
        }
        state.isPlaying = true;
        state.isMinimized = false;

        var card = document.getElementById("klip-overlay-card");
        if (!card) return;
        ensurePlayerShell();
        applyZoomUi();
        card.classList.remove("hidden");

        var dock = ensureDockButton();
        dock.classList.remove("show");

        hideChatGiftAndSmileButtons();
        updateShellAvatar(sender, avatar);
        updateLiveCooldownUI();

        var videoCol = document.getElementById("yt-v37-video-col");
        if (videoCol) {
            mountIframe(videoCol, item.id, startSec);

            var oldTap = videoCol.querySelector(".yt-tap-unlock");
            if (oldTap) oldTap.remove();

            if (opts.needTap) {
                var tapBtn = document.createElement("button");
                tapBtn.type = "button";
                tapBtn.className = "yt-tap-unlock";
                tapBtn.innerHTML = "<span>▶ Yoqish</span>";
                tapBtn.onclick = function (e) {
                    e.stopPropagation();
                    tapBtn.remove();
                    sendYtListeningHandshake();
                    sendYtCommand("playVideo");
                    sendYtCommand("setVolume", [state.volume]);
                    if (state.isMuted) sendYtCommand("mute");
                };
                videoCol.appendChild(tapBtn);
            }
        }

        var cp = document.getElementById("yt-v37-center-play");
        if (cp) {
            cp.textContent = "⏸";
            cp.classList.remove("show");
        }

        // Pauza bosilgan bo'lsa ham klip o'z vaqti tugaganda ekrandan avtomatik o'chadi!
        var durSec = parseDurationToSec(item.duration || opts.duration || 0);
        if (durSec > 0) {
            scheduleAutoClose(durSec, startSec);
        } else {
            scheduleAutoClose(300, startSec);
            var vidSnapshot = item.id;
            fetchDurationFromYtApi(item.id).then(function (apiSec) {
                if (apiSec > 0 && state.currentVideoId === vidSnapshot) {
                    var elapNow = Math.max(0, Math.floor((Date.now() - state.currentStartedAt) / 1000));
                    scheduleAutoClose(apiSec, elapNow);
                }
            });
        }
    }

    function upgradeTopYtButton() {
        injectStyles();

        var oldBottom = document.getElementById("chat-yt-quick-btn");
        if (oldBottom) oldBottom.remove();

        var btns = document.querySelectorAll("button");
        for (var i = 0; i < btns.length; i++) {
            var b = btns[i];
            if (b.id === "chat-yt-quick-btn" || b.id === "yt-v37-dock-btn" || b.classList.contains("yt-pretty-top-btn")) continue;
            var txt = (b.textContent || "").trim().toUpperCase();
            var oc = b.getAttribute("onclick") || "";
            if (txt === "YT" || txt === "▶ YT" || txt === "▸ YT" || txt === "► YT" || oc.indexOf("openYtMusicModal") >= 0) {
                b.classList.add("yt-pretty-top-btn");
                b.innerHTML =
                    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
                        '<rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#ffffff"/>' +
                        '<polygon points="10,8.5 16.5,12 10,15.5" fill="#dc2626"/>' +
                    '</svg>' +
                    '<span>YT</span>';
                b.title = "YouTube klip qidirish (" + KLIP_PRICE_BON + " ♥️)";
                b.onclick = function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    openYtMusicModal("search");
                };
            }
        }
    }

    function handleIncomingYtClip(payload, isLateSync) {
        if (!payload || !payload.id) return;
        var myTable = getActiveTableNum();
        if (payload.tableNum && Number(payload.tableNum) !== myTable) return;

        if (isLateSync && state.isPlaying && state.currentVideoId === String(payload.id)) return;

        var eid = payload.eventId || (payload.id + "_" + (payload.ts || ""));
        if (!isLateSync && !rememberEventId(eid)) return;

        var startedAt = Number(payload.startedAt || payload.ts || Date.now());
        if (startedAt > state.lastClipAt) state.lastClipAt = startedAt;
        var elapsedSec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));

        var item = {
            id: String(payload.id),
            title: String(payload.title || "YouTube Video"),
            author: String(payload.author || ""),
            duration: String(payload.duration || "")
        };
        var sender = String(payload.sender || "O'yinchi");
        var avatar = String(payload.avatar || "");

        playClipOnOverlay(item, sender, {
            avatar: avatar,
            duration: item.duration || "",
            startSec: elapsedSec,
            startedAt: startedAt,
            needTap: true
        });

        if (!isLateSync) {
            postClipToChat(item, sender);
        }
    }

    function sendActiveClipReply(targetTable) {
        if (!state.currentVideoId) return;
        var tNum = getActiveTableNum();
        if (targetTable && Number(targetTable) !== tNum) return;

        var ch = ensureSupabaseYtChannel();
        if (!ch || typeof ch.send !== "function") return;

        var payload = {
            eventId: "sync_" + state.currentVideoId + "_" + state.currentStartedAt,
            id: state.currentVideoId,
            title: state.currentTitle || "YouTube Video",
            author: state.currentAuthor || "",
            duration: state.currentDurationSec || "",
            sender: state.currentSender || "O'yinchi",
            avatar: state.currentSenderAvatar || "",
            tableNum: tNum,
            startedAt: state.currentStartedAt || Date.now(),
            ts: Date.now(),
            isSync: true
        };

        try {
            ch.send({ type: "broadcast", event: "yt_klip_sync", payload: payload });
        } catch (e) {}
    }

    function askActiveClipFromTable() {
        var ch = state.ytChannel;
        if (!ch || typeof ch.send !== "function") return;
        try {
            ch.send({
                type: "broadcast",
                event: "yt_klip_ask",
                payload: {
                    tableNum: getActiveTableNum(),
                    pid: getMySenderPid(),
                    ts: Date.now()
                }
            });
        } catch (e) {}
    }

    function ensureSupabaseYtChannel() {
        var sb = window.sb;
        if (!sb || typeof sb.channel !== "function") return null;
        var tNum = getActiveTableNum();
        if (state.ytChannel && state.ytChannelTable === tNum) return state.ytChannel;

        if (state.ytChannel) {
            try {
                if (typeof sb.removeChannel === "function") sb.removeChannel(state.ytChannel);
                else if (typeof state.ytChannel.unsubscribe === "function") state.ytChannel.unsubscribe();
            } catch (e) {}
            state.ytChannel = null;
        }

        state.ytChannelTable = tNum;
        try {
            var ch = sb.channel("shisha_yt_table_" + tNum, {
                config: { broadcast: { self: false, ack: false } }
            });
            ch.on("broadcast", { event: "yt_klip" }, function (msg) {
                var data = (msg && msg.payload) ? msg.payload : msg;
                handleIncomingYtClip(data, false);
            });
            ch.on("broadcast", { event: "yt_klip_ask" }, function (msg) {
                var data = (msg && msg.payload) ? msg.payload : msg;
                sendActiveClipReply(data && data.tableNum);
            });
            ch.on("broadcast", { event: "yt_klip_sync" }, function (msg) {
                var data = (msg && msg.payload) ? msg.payload : msg;
                handleIncomingYtClip(data, true);
            });
            ch.subscribe(function (status) {
                if (status === "SUBSCRIBED") {
                    setTimeout(askActiveClipFromTable, 300);
                }
            });
            state.ytChannel = ch;
            return ch;
        } catch (e) {
            console.warn("YT Realtime kanal xatosi:", e);
            return null;
        }
    }

    function bindOnlineTableEventHook() {
        if (state.tableEventBound) return;
        var fn = (typeof window.onTableEvent === "function" && window.onTableEvent) ||
                 (window.ONLINE && typeof window.ONLINE.onTableEvent === "function" && window.ONLINE.onTableEvent) ||
                 null;
        if (!fn) return;
        try {
            fn("yt_klip", function (data) { handleIncomingYtClip(data, false); });
            fn("yt_klip_ask", function (data) { sendActiveClipReply(data && data.tableNum); });
            fn("yt_klip_sync", function (data) { handleIncomingYtClip(data, true); });
            state.tableEventBound = true;
        } catch (e) {}
    }

    function broadcastClipToTable(item, startedAt, avatar) {
        var tNum = getActiveTableNum();
        var ts = startedAt || Date.now();
        var sender = getMySenderName();
        var eventId = item.id + "_" + ts + "_" + Math.random().toString(36).slice(2, 7);
        rememberEventId(eventId);

        var payload = {
            eventId: eventId,
            id: item.id,
            title: item.title || "YouTube Video",
            author: item.author || "",
            duration: item.duration || "",
            sender: sender,
            avatar: avatar || "",
            pid: getMySenderPid(),
            tableNum: tNum,
            startedAt: ts,
            ts: ts
        };

        var ch = ensureSupabaseYtChannel();
        if (ch && typeof ch.send === "function") {
            try {
                ch.send({ type: "broadcast", event: "yt_klip", payload: payload });
            } catch (e) {
                console.warn("YT broadcast send xatosi:", e);
            }
        }

        try {
            if (typeof window.broadcastEvent === "function") {
                window.broadcastEvent("yt_klip", payload);
            } else if (window.ONLINE && typeof window.ONLINE.broadcastEvent === "function") {
                window.ONLINE.broadcastEvent("yt_klip", payload);
            }
        } catch (e) {}

        if (typeof window.onYtClipSelected === "function") {
            try { window.onYtClipSelected(payload); } catch (e) {}
        }
        if (typeof window.broadcastKlip === "function") {
            try { window.broadcastKlip(payload); } catch (e) {}
        }
    }

    function startSyncWatcher() {
        if (state.watcherTimer) return;
        ensureSupabaseYtChannel();
        bindOnlineTableEventHook();
        upgradeTopYtButton();
        hideChatGiftAndSmileButtons();
        ensureDockButton();
        startCooldownTicker();
        state.watcherTimer = setInterval(function () {
            ensureSupabaseYtChannel();
            bindOnlineTableEventHook();
            upgradeTopYtButton();
            hideChatGiftAndSmileButtons();
            ensureDockButton();
        }, 2500);
    }

    function confirmPutYtMusic() {
        if (!state.pendingItem) return;

        if (getCooldownRemainingSec() > 0) {
            closeYtConfirm();
            showCooldownModal();
            return;
        }

        var item = state.pendingItem;

        var charge = deductBonForClip(KLIP_PRICE_BON);
        if (!charge.ok) {
            showAlert(charge.msg);
            return;
        }

        state.history = state.history.filter(function (x) { return x.id !== item.id; });
        state.history.unshift(item);
        if (state.history.length > 30) state.history.pop();
        saveStore("shisha_yt_hist", state.history);

        closeYtConfirm();
        closeYtMusicModal();

        var myName = getMySenderName();
        var myAvatar = getMySenderAvatar();
        var startedAt = Date.now();
        state.lastClipAt = startedAt;
        updateLiveCooldownUI();
        playClipOnOverlay(item, myName, { avatar: myAvatar, startSec: 0, startedAt: startedAt, needTap: false });
        postClipToChat(item, myName);
        broadcastClipToTable(item, startedAt, myAvatar);
    }

    function switchYtTab(tab) {
        state.tab = tab || "popular";
        var btns = document.querySelectorAll(".sm-tab");
        btns.forEach(function (b) {
            b.classList.toggle("active", b.getAttribute("data-yt-tab") === state.tab);
        });
        var box = document.getElementById("smSearchBox");
        var head = document.getElementById("smHeading");
        var more = document.getElementById("smMore");
        if (more) more.style.display = "none";

        if (state.tab === "search") {
            if (box) box.style.display = "flex";
            if (head) head.textContent = "YouTube qidiruv (" + KLIP_PRICE_BON + " ♥️)";
            var qInput = document.getElementById("smQuery");
            if (qInput) setTimeout(function () { qInput.focus(); }, 60);
            renderGrid(state.items);
        } else if (state.tab === "favorites") {
            if (box) box.style.display = "none";
            if (head) head.textContent = "Sevimli kliplar";
            renderGrid(state.favorites);
        } else if (state.tab === "history") {
            if (box) box.style.display = "none";
            if (head) head.textContent = "Oxirgi qo'yilganlar";
            renderGrid(state.history);
        } else {
            if (box) box.style.display = "none";
            if (head) head.textContent = "Mashhur kliplar (" + KLIP_PRICE_BON + " ♥️)";
            state.items = DEFAULT_POPULAR.slice();
            renderGrid(state.items);
        }
    }

    function openYtMusicModal(tab) {
        injectStyles();
        var bd = document.getElementById("smBackdrop");
        if (bd) bd.classList.add("open");
        switchYtTab(tab || "search");
    }

    function closeYtMusicModal() {
        var bd = document.getElementById("smBackdrop");
        if (bd) bd.classList.remove("open");
    }

    function doSearch(q) {
        var empty = document.getElementById("smEmpty");
        var grid = document.getElementById("smGrid");
        if (!q) {
            state.items = [];
            renderGrid([]);
            return;
        }
        if (grid) grid.innerHTML = "";
        if (empty) {
            empty.style.display = "block";
            empty.textContent = "Qidirilmoqda...";
        }
        smartSearch(q)
            .then(function (results) {
                state.items = results;
                renderGrid(results);
            })
            .catch(function () {
                if (empty) {
                    empty.style.display = "block";
                    empty.innerHTML =
                        "Hozircha qidiruv serverlari band. YouTube linkini shu yerga tashlang yoki " +
                        '<a href="https://m.youtube.com/results?search_query=' + encodeURIComponent(q) +
                        '" target="_blank" rel="noopener" style="color:#16a34a;font-weight:800;text-decoration:underline;">YouTube\'da ochish</a>.';
                }
            });
    }

    function onYtSearchInput() {
        var input = document.getElementById("smQuery");
        var clr = document.getElementById("smClear");
        var q = input ? input.value.trim() : "";
        if (clr) clr.classList.toggle("on", q.length > 0);
        clearTimeout(state.searchTimer);
        state.searchTimer = setTimeout(function () {
            if (state.tab !== "search") return;
            doSearch(q);
        }, 450);
    }

    function clearYtSearch() {
        var input = document.getElementById("smQuery");
        var clr = document.getElementById("smClear");
        if (input) input.value = "";
        if (clr) clr.classList.remove("on");
        state.items = [];
        renderGrid([]);
    }

    function minimizeKlipToDock() {
        state.isMinimized = true;
        toggleVolPopup(false);
        var card = document.getElementById("klip-overlay-card");
        if (card) card.classList.add("hidden");
        var dock = ensureDockButton();
        dock.classList.add("show");
        updateLiveCooldownUI();
    }

    function restoreKlipFromDock() {
        if (!state.currentVideoId) {
            openYtMusicModal("search");
            return;
        }
        var card = document.getElementById("klip-overlay-card");
        if (card) card.classList.remove("hidden");
        var dock = ensureDockButton();
        dock.classList.remove("show");
        sendYtListeningHandshake();
        if (state.isPlaying) {
            sendYtCommand("playVideo");
        }
    }

    function cycleKlipZoom() {
        state.isX2 = !state.isX2;
        applyZoomUi();
    }

    /* Pauza bosilganda iframe o'chirilmaydi — video o'sha kadrda qotib turadi! */
    function toggleKlip() {
        if (!state.currentVideoId) return;
        sendYtListeningHandshake();
        if (state.isPlaying) {
            state.isPlaying = false;
            sendYtCommand("pauseVideo");
            flashCenterPlayButton(true);
        } else {
            state.isPlaying = true;
            sendYtCommand("playVideo");
            flashCenterPlayButton(false);
        }
    }

    window.openYtMusicModal = openYtMusicModal;
    window.closeYtMusicModal = closeYtMusicModal;
    window.switchYtTab = switchYtTab;
    window.onYtSearchInput = onYtSearchInput;
    window.clearYtSearch = clearYtSearch;
    window.confirmPutYtMusic = confirmPutYtMusic;
    window.closeYtConfirm = closeYtConfirm;
    window.minimizeKlipToDock = minimizeKlipToDock;
    window.restoreKlipFromDock = restoreKlipFromDock;
    window.cycleKlipZoom = cycleKlipZoom;
    window.toggleKlip = toggleKlip;
    window.closeKlipCompletely = closeKlipCompletely;
    window.loadYtItems = function () { doSearch((document.getElementById("smQuery") || {}).value || ""); };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () {
            injectStyles();
            upgradeTopYtButton();
            hideChatGiftAndSmileButtons();
            ensureDockButton();
            startSyncWatcher();
        });
    } else {
        injectStyles();
        upgradeTopYtButton();
        hideChatGiftAndSmileButtons();
        ensureDockButton();
        startSyncWatcher();
    }
})();

;/* ===== dizayn va chat fonlari ===== */
(function () {
    const get = k => { try { return Number(localStorage.getItem(k)) || 0; } catch (_) { return 0; } };
    const svg = (b, w, h) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${b}</svg>`)}")`;
    const pat = (ch, c) => svg(`<text x='12' y='28' font-size='18' fill='${c}' fill-opacity='.22'>${ch}</text><text x='42' y='56' font-size='11' fill='${c}' fill-opacity='.18'>${ch}</text>`, 64, 64);
    // [fayl raqami, nom]; 5-rasm bepul standart, qolganlari 5000
    const BG = [[1,"Sariq"],[2,"Dengiz"],[3,"Kristall"],[4,"Yuraklar"],[5,"Yulduzli tun"],[6,"Yashil"],[7,"Olov"],[8,"Yog'och"]];
    const FREE = 8, PRICE = 5000;
    const url = n => `url('fon${n}.jpg')`;
    const me = () => (typeof GAME_STATE !== "undefined" && GAME_STATE.currentUser) || {};
    const admin = () => typeof GAME_STATE !== "undefined" && GAME_STATE.isAdmin;
    const owns = n => n === FREE || admin() || (me().ownedBg || []).includes(n);
    function apply() {
        let el = document.getElementById("look-style");
        if (!el) { el = document.createElement("style"); el.id = "look-style"; document.head.appendChild(el); }
        const t = get("bg_table") || FREE, c = get("bg_chat") || FREE;
        el.textContent = `body,.app-shell{background:#0b0714 ${url(t)} center top/cover no-repeat fixed!important}#section-subtitle{display:none!important}
#top-nav{background:transparent!important;border:0!important;gap:4px;padding:4px}#top-nav>*{border:0!important;border-radius:14px;background:rgba(0,0,0,.45)!important;font-size:15px!important}
.app-shell>section{background:transparent!important}#chat-list{background:#0b0714 ${url(c)} center/cover no-repeat!important}#chat-list .chat-row-card{background:rgba(0,0,0,.45)!important}
.seat-name{text-shadow:0 1px 2px #000,0 0 3px #000}`;
    }
    window.setLook = function (k, n) {
        if (!owns(n)) {
            const u = me();
            if ((Number(u.hearts) || 0) < PRICE) { if (window.showToast) showToast("5000 ♥️ kerak"); if (typeof openNavModal === "function") openNavModal("hearts"); return; }
            if (!window.confirm || window.confirm("Fonni 5000 ♥️ ga sotib olasizmi?")) {
                u.hearts -= PRICE; u.ownedBg = (u.ownedBg || []).concat(n);
                if (window.syncBalanceUI) window.syncBalanceUI();
                if (window.scheduleSaveState) window.scheduleSaveState();
                if (typeof saveFramesToServer === "function") saveFramesToServer(u);
            } else return;
        }
        try { localStorage.setItem(k, String(n)); } catch (_) {}
        apply();
        document.querySelectorAll(`[data-bg="${k}"]`).forEach(x => x.lastElementChild.textContent = Number(x.dataset.n) === n ? "✓ Tanlangan" : owns(Number(x.dataset.n)) ? "Sizniki" : PRICE + " ♥️");
    };
    const vol = k => { try { const v = localStorage.getItem(k); return v === null ? 100 : Number(v); } catch (_) { return 100; } };
    function musicVolume() {
        const v = vol("vol_music");
        document.querySelectorAll("audio,video").forEach(m => { m.volume = v / 100; });
        document.querySelectorAll('iframe[src*="youtube"]').forEach(f => {
            const send = (func, args) => f.contentWindow && f.contentWindow.postMessage(JSON.stringify({ event: "command", func: func, args: args || [] }), "*");
            send("setVolume", [v]); send(v ? "unMute" : "mute");
        });
    }
    document.addEventListener("load", e => { if (e.target && e.target.tagName === "IFRAME") setTimeout(musicVolume, 1200); }, true);
    window.setVol = function (k, v) { try { localStorage.setItem(k, String(v)); } catch (_) {} if (k === "vol_music") musicVolume(); };
    // Chat stillari: [nom, orqa fon, hoshiya, matn, burchak]
    const CHAT = [["Standart"],["Oq bulut","#fff","#ddd","#222",18],["Pushti","#ffe0ec","#ff7aa8","#5a1030",18],["Moviy","#e0f0ff","#5aa9ff","#0b2a55",18],["Yalpiz","#dcfce7","#34d399","#064e3b",18],["Limon","#fef9c3","#facc15","#4a3b00",10],["Lavanda","#ede9fe","#8b5cf6","#2e1065",22],["Shaftoli","#ffedd5","#fb923c","#5a2500",14],
        ["Tungi shisha","rgba(0,0,0,.6)","rgba(255,255,255,.25)","#fff",14],["Qora oltin","#111","#d4af37","#ffe9a8",8],["Bordo","#4a0d1c","#f0c98a","#ffe8c8",16],["Zumrad","#06372c","#34d399","#d1fae5",16],["Neon pushti","#1a0b2e","#ff2fb3","#ffd6f2",20],["Neon ko'k","#061a2e","#22d3ee","#d5fbff",20],["Olov","linear-gradient(90deg,#b91c1c,#f59e0b)","#fde68a","#fff",16],["Okean","linear-gradient(90deg,#1e3a8a,#0d9488)","#a5f3fc","#fff",16],["Binafsha","linear-gradient(90deg,#6d28d9,#db2777)","#f5d0fe","#fff",22],["To'rtburchak","rgba(20,20,30,.75)","#94a3b8","#fff",3]];
    const GAME = [["Standart"],["Oltin","#d4af37"],["Pushti","#ff5fa2"],["Moviy","#38bdf8"],["Zumrad","#34d399"],["Olov","#fb923c"],["Binafsha","#a78bfa"],["Kumush","#e2e8f0"],["Qizil","#f43f5e"]];
    function applyStyles() {
        let el = document.getElementById("style-pick");
        if (!el) { el = document.createElement("style"); el.id = "style-pick"; document.head.appendChild(el); }
        const c = CHAT[get("chat_style")], g = GAME[get("game_style")];
        let css = "#side-nav{position:fixed;right:6px;top:64px;z-index:30;display:flex;flex-direction:column;gap:8px}#side-nav button{width:48px;height:48px;border-radius:16px;background:rgba(0,0,0,.55);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}#side-nav b{font-size:19px}#side-nav small{font-size:8px;font-weight:700}#top-nav>*{flex:1;min-width:0;min-height:42px}#top-nav>[data-id=hearts]{flex:1.6}";
        if (c && c[1]) css += `#chat-list .chat-row-card{background:${c[1]}!important;border:1.5px solid ${c[2]}!important;border-radius:${c[4]}px!important}#chat-list .chat-row-card *{color:${c[3]}!important;text-shadow:none!important}`;
        if (g && g[1]) css += `#top-nav>*,#side-nav button,#chat-input{border:1.5px solid ${g[1]}!important}#feature-modal-dialog,.glass{border:2px solid ${g[1]}!important;box-shadow:0 0 18px ${g[1]}66!important}#chat-form button{background:${g[1]}!important}`;
        el.textContent = css;
    }
    window.setStyle = function (k, i) { try { localStorage.setItem(k, String(i)); } catch (_) {} applyStyles(); };
    applyStyles();
    window.lookSettingsHtml = function () {
        const grid = k => `<div class="grid grid-cols-3 gap-2 pt-2">${BG.map(b => `<button type="button" data-bg="${k}" data-n="${b[0]}" onclick="setLook('${k}',${b[0]})" class="rounded-lg overflow-hidden border border-white/30 bg-black/40 text-[10px] font-bold"><img src="fon${b[0]}.jpg" alt="${b[1]}" loading="lazy" style="width:100%;height:96px;object-fit:cover"><span>${(get(k) || FREE) === b[0] ? "✓ Tanlangan" : owns(b[0]) ? "Sizniki" : PRICE + " ♥️"}</span></button>`).join("")}</div>`;
        const sec = (t, h) => `<details class="rounded-xl bg-white/5 border border-white/15 p-2"><summary class="font-extrabold py-1">${t}</summary>${h}</details>`;
        const panel = admin() ? `<button type="button" data-action="open-admin-panel" class="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold">🛡 Admin panel</button>` : "";
        const slider = k => `<div class="flex items-center gap-2 pt-2">🔈<input type="range" min="0" max="100" value="${vol(k)}" oninput="setVol('${k}',this.value)" style="flex:1">🔊<button type="button" onclick="setVol('${k}',0);this.parentNode.querySelector('input').value=0" class="px-2 py-1 rounded-lg bg-white/15">🔇</button></div>`;
        const list = (k, arr, color) => `<div class="grid grid-cols-3 gap-1 pt-2">${arr.map((x, i) => `<button type="button" onclick="setStyle('${k}',${i})" class="py-2 rounded-lg border border-white/30 text-[10px] font-bold" style="${color(x)}">${x[0]}</button>`).join("")}</div>`;
        return sec("🎵 Musiqa ovozi", slider("vol_music")) + sec("🎁 Sovg'alar ovozi", slider("vol_gift"))
            + sec("🎨 Stol foni", grid("bg_table")) + sec("🖼 Chat foni", grid("bg_chat"))
            + sec("✨ O'yin dizayni", list("game_style", GAME, x => x[1] ? `background:${x[1]};color:#111` : ""))
            + sec("💬 Chat stili", list("chat_style", CHAT, x => x[1] ? `background:${x[1]};color:${x[3]}` : "")) + panel;
    };
    apply();

    // Stol ramkalari: o'zimizning bezakli burchakli ramkalar [slug, nom, rang, to'q rang, burchak belgisi]
    const FR = [["orn-base","Standart","#6b6b6b","#141414","✦"],["orn-shoh","Shohona oltin","#f6d365","#8a5a0a","♛"],["orn-yoqut","Yoqut","#ff4d6d","#6b0018","◆"],["orn-zumrad","Zumrad ilon","#3ddc84","#0b4d2a","✦"],["orn-muz","Muz kumush","#dff3ff","#4a6f9c","✶"],["orn-sevgi","Sevishganlar","#ff8fb1","#9d174d","♥"],["orn-olov","Olov","#ffb020","#b91c1c","▲"],
        ["orn-tun","Tungi yulduz","#8ea2ff","#1e1b4b","★"],["orn-gul","Gulchambar","#ffc4d6","#3f7d3a","✿"],["orn-marvarid","Marvarid","#ffffff","#b8a48a","●"],["orn-karta","Qirol kartasi","#f8f8f8","#111111","♣"],["orn-musiqa","Musiqa","#c084fc","#3b0764","♫"],["orn-feruza","Feruza","#5eead4","#115e59","❖"]];
    let css = `[class*="tf-orn"]{position:relative!important;overflow:visible!important}[class*="tf-orn"]::after{content:""!important;position:absolute!important;inset:-8px!important;pointer-events:none;z-index:3;border:0!important;box-shadow:none!important;animation:none!important;background-size:100% 100%!important}.profile-banner-frame-wrap[class*="tf-orn"]::after,.profile-banner-frame-wrap [class*="tf-orn"]::after{display:none!important}`;
    FR.forEach(f => {
        const corner = (x, y) => `<circle cx='${x}' cy='${y}' r='11' fill='${f[3]}' stroke='${f[2]}' stroke-width='2'/><text x='${x}' y='${y + 5}' font-size='14' text-anchor='middle' fill='${f[2]}'>${f[4]}</text>`;
        const art = `<rect x='10' y='10' width='100' height='100' rx='7' fill='none' stroke='${f[3]}' stroke-width='10'/><rect x='10' y='10' width='100' height='100' rx='7' fill='none' stroke='${f[2]}' stroke-width='5'/><rect x='10' y='10' width='100' height='100' rx='7' fill='none' stroke='${f[3]}' stroke-width='2' stroke-dasharray='2 6'/>` + corner(12, 12) + corner(108, 12) + corner(12, 108) + corner(108, 108);
        css += `.tf-${f[0]}::after{background:${svg(art, 120, 120)} center/100% 100% no-repeat!important}`;
    });
    css += `#tg-watermark-layer{display:none!important}.bo-panel,.bo-pair-card,.bo-center-stage{background:transparent!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important}.bo-panel::before,.bo-panel::after,.bo-pair-card::before,.bo-pair-card::after{display:none!important}`;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    const base = window.getUnifiedFramesByCat;
    if (typeof base === "function") window.getUnifiedFramesByCat = function (cat) {
        const list = base(cat);
        return cat !== "stol" ? list : list.concat(FR.slice(1).map(f => ({ key: f[0], name: f[1], badge: f[4], tag: "Yangi", css: "tf-" + f[0], p7: 500, p30: 1500 })));
    };
})();

;/* ===== smayl va sovg'alar: 1 marta bosish = panel, 2 marta = profil ===== */
(function () {
    // [belgi, narx, ochilish uchun o'pish soni]
    // Faqat Google Noto harakatlanuvchi smayllari (CC BY 4.0), narxi 2
    // Faqat dumaloq yuzlar (100 tagacha), narxi 2
    const SMILES = Array.from("🙂😄😁😆😅🤣😂🙃😉😊😇🥰😍🤩😘😗😚😋😛😜🤪😝🤑🤗🤭🫢🫣🤫🤔🫡🤐🤨😐😑😶🫥😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳🥸😎🤓🧐😕🫤😟🙁😮😯😲😳🥺🥹😦😨😰😢😭😱😖😓😩🥱😤😡🤬😈").map((e, i) => [e, 2, i < 70 ? 0 : (Math.floor((i - 70) / 10) + 1) * 10]);
    const noto = (ch, ext) => `https://fonts.gstatic.com/s/e/notoemoji/latest/${Array.from(ch).map(c => c.codePointAt(0).toString(16)).filter(h => h !== "fe0f").join("_")}/512.${ext}`;
    const GIFTS = [["🌹",1],["🍓",1],["🍅",1],["🐸",1],["🐒",1],["🍬",1],["🐥",1],["💋",1],["🍎",1],["☕",2],["🍺",2],["🍹",2],["🎩",2],["👒",2],["🎓",2],["🧸",3],["👑",3],["💍",3],["⌚",3],["💎",3],["❤️",3],["🍾",3],["🎂",3],["💐",5],["🦋",5],["🏆",5],["🚗",9],["🚀",9],["🏰",15],["🦁",20]].map(g => [g[0], g[1], 0]);
    const HATS = "🎩 👒 🎓 👑";
    const worn = {};
    const $ = (t, css, txt) => { const e = document.createElement(t); e.style.cssText = css; if (txt) e.textContent = txt; return e; };
    const me = () => (typeof GAME_STATE !== "undefined" && GAME_STATE.currentUser) || {};
    const card = name => Array.from(document.querySelectorAll(".seat-card")).find(c => c.dataset.name === name);
    let actx;
    function sound(gift) {
        try {
            actx = actx || new (window.AudioContext || window.webkitAudioContext)();
            (gift ? [523, 659, 784, 1047] : [700, 940]).forEach((f, i) => {
                const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
                let v = 100; try { const x = localStorage.getItem("vol_gift"); if (x !== null) v = Number(x); } catch (_) {}
                o.frequency.value = f; g.gain.setValueAtTime(Math.max(0.0002, 0.25 * v / 100), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
                o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.26);
            });
        } catch (_) {}
    }
    function dress() {
        document.querySelectorAll(".seat-card").forEach(c => {
            const w = worn[c.dataset.name]; if (!w) return;
            c.style.position = "relative";
            Object.keys(w).forEach(slot => {
                let e = c.querySelector(".fx-" + slot);
                if (!e) { e = $("span", "position:absolute;z-index:6;font-size:24px;pointer-events:none;" + (slot === "hat" ? "left:-8px;top:-12px;transform:rotate(-20deg)" : "right:-8px;top:42px")); e.className = "fx-" + slot; c.appendChild(e); }
                if (e.textContent !== w[slot]) e.textContent = w[slot];
            });
        });
    }
    window.__fxShow = function (p) {
        if (p.kind === "smile" && !p.ready) {
            const pre = new Image();
            pre.onload = pre.onerror = () => window.__fxShow(Object.assign({}, p, { ready: true }));
            pre.src = noto(p.e, "webp");
            return;
        }
        const to = card(p.to), from = card(p.from) || to; if (!to || !p.e) return;
        const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        const big = p.kind === "smile", n = !big && "🌹🍓💋❤️💐🦋".includes(p.e) ? 9 : 1;
        sound(!big);
        for (let i = 0; i < n; i++) {
            const e = $("div", `position:fixed;left:0;top:0;z-index:9999;pointer-events:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:${big ? 36 : 30}px`, p.e);
            document.body.appendChild(e);
            if (big) {
                // Harakatlanuvchi Noto Emoji (CC BY 4.0); yuklanmasa oddiy emoji qoladi
                const img = new Image(44, 44);
                img.onload = () => { e.textContent = ""; e.appendChild(img); };
                img.src = noto(p.e, "webp");
            }
            const x = b.left + b.width / 2 - 20 + (n > 1 ? Math.random() * 60 - 30 : 0), y = b.top + 10 + (n > 1 ? Math.random() * 60 - 30 : 0);
            const pic = (to.querySelector(".seat-avatar") || to).getBoundingClientRect();
            const c = `translate(${pic.left + pic.width / 2 - 22}px,${pic.top + pic.height / 2 - 22}px)`;
            const frames = big
                ? [{ transform: c + " scale(.2)", opacity: 0 }, { transform: c + " scale(1.1)", opacity: 1, offset: 0.12 }, { transform: c + " scale(1)", opacity: 1, offset: 0.9 }, { transform: c + " scale(.6)", opacity: 0 }]
                : [{ transform: `translate(${a.left + 10}px,${a.top + 10}px) scale(.5)` }, { transform: `translate(${x}px,${y - 60}px) scale(1.4) rotate(180deg)`, offset: 0.4 }, { transform: `translate(${x}px,${y}px) scale(1) rotate(360deg)`, offset: 0.7 }, { transform: `translate(${x}px,${y}px) scale(1.1) rotate(360deg)` }];
            const an = e.animate(frames, { duration: big ? 3500 : 1300, delay: i * 70, easing: "ease-out", fill: "both" });
            an.onfinish = () => { e.remove(); if (!big && !i) { (worn[p.to] = worn[p.to] || {})[HATS.includes(p.e) ? "hat" : "item"] = p.e; dress(); } };
        }
    };
    function send(kind, item, targets) {
        const u = me(), admin = typeof GAME_STATE !== "undefined" && GAME_STATE.isAdmin, cost = item[1] * targets.length;
        if (!targets.length) { if (window.showToast) showToast("Hech kim tanlanmadi"); return; }
        const free = admin && kind !== "smile";
        if (!free && (Number(u.hearts) || 0) < cost) {
            const old = document.getElementById("fx-panel"); if (old) old.remove();
            if (window.showToast) showToast("Yurak tugadi — Bon bo'limidan oling");
            if (typeof openNavModal === "function") openNavModal("hearts");
            return;
        }
        if (!card(u.name)) { if (window.showToast) showToast("Avval stolga o'tiring"); return; }
        if (!free) u.hearts -= cost;
        if (kind === "smile") {
            u.stsMetrics = u.stsMetrics || {}; u.stsMetrics.smile = (Number(u.stsMetrics.smile) || 0) + 1;
            if (window.ShishaOnline && Number(u.pid) > 0) window.ShishaOnline.recordStat(u.pid, "smile");
        }
        if (window.syncBalanceUI) window.syncBalanceUI();
        if (window.scheduleSaveState) window.scheduleSaveState();
        targets.forEach(to => {
            const p = { kind: kind, e: item[0], from: u.name, to: to };
            window.__fxShow(p);
            if (window.__fxSend) window.__fxSend(p);
        });
    }
    function panel(kind, target) {
        const old = document.getElementById("fx-panel"); if (old) old.remove();
        const box = $("div", "position:fixed;left:0;right:0;bottom:0;height:46%;z-index:9000;background:#fff;color:#333;border-radius:18px 18px 0 0;display:flex;flex-direction:column");
        box.id = "fx-panel";
        const head = $("div", "display:flex;justify-content:space-between;padding:8px 14px;font-weight:800;font-size:13px");
        const title = head.appendChild($("span", "", kind === "smile" ? "😊 Smayllar · Noto Emoji (CC BY 4.0)" : "🎁 Sovg'a: " + target));
        let targets = [target];
        const bar = $("div", "display:none;flex-wrap:wrap;gap:4px;padding:0 10px 6px;font-size:11px;font-weight:700;max-height:90px;overflow-y:auto");
        const others = () => Array.from(document.querySelectorAll(".seat-card")).map(c => c.dataset.name).filter(n => n && n !== me().name);
        const gender = n => String(((typeof findPlayerRecord === "function" && findPlayerRecord(n)) || {}).gender || "");
        const chip = (label, fn) => { const c = $("button", "border:1px solid #bbb;border-radius:12px;padding:3px 9px", label); c.onclick = () => fn(c); bar.appendChild(c); return c; };
        const pick = (list, label) => { targets = list; title.textContent = "🎁 " + label + " (" + list.length + ")"; };
        if (kind !== "smile") {
            const plus = head.appendChild($("button", "background:#f59e0b;color:#fff;border-radius:50%;width:28px;height:28px;margin-left:auto;margin-right:8px;font-size:18px", "+"));
            plus.onclick = () => { bar.style.display = bar.style.display === "none" ? "flex" : "none"; };
            chip("Hammaga", () => pick(others(), "Hammaga"));
            chip("Qizlarga", () => pick(others().filter(n => gender(n) === "Ayol"), "Qizlarga"));
            chip("Bolalarga", () => pick(others().filter(n => gender(n) === "Erkak"), "Bolalarga"));
            others().forEach(n => chip("☐ " + n, c => {
                const on = c.textContent[0] === "☐";
                c.textContent = (on ? "☑ " : "☐ ") + n;
                pick(Array.from(bar.children).filter(k => k.textContent[0] === "☑").map(k => k.textContent.slice(2)), "Tanlanganlar");
            }));
        }
        const x = $("button", "background:#7cc242;color:#fff;border-radius:50%;width:28px;height:28px", "✕"); x.onclick = () => box.remove(); head.appendChild(x);
        const grid = $("div", "overflow-y:auto;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:4px 8px 20px");
        const kisses = Number((me().stsMetrics || {}).kiss) || 0;
        if (kind !== "smile") {
            const yt = grid.appendChild($("button", "grid-column:1/-1;background:#e11d48;color:#fff;border-radius:12px;padding:9px;font-weight:800", "▶ YouTube — " + target + " uchun musiqa"));
            yt.onclick = () => { box.remove(); window.__ytDedicateTarget = target; if (window.openYtMusicModal) window.openYtMusicModal("popular"); };
        }
        (kind === "smile" ? SMILES : GIFTS).forEach(it => {
            const locked = kisses < it[2] && !(typeof GAME_STATE !== "undefined" && GAME_STATE.isAdmin);
            const b = $("button", "padding:4px 0;border-radius:10px;text-align:center");
            b.appendChild($("div", "font-size:32px;" + (locked ? "filter:grayscale(1);opacity:.4" : ""), it[0]));
            b.appendChild($("div", "font-size:10px;font-weight:700", locked ? "🔒 " + it[2] + " o'pish" : "❤️ " + it[1]));
            b.onclick = () => { if (!locked) send(kind, it, targets); };
            grid.appendChild(b);
        });
        box.appendChild(head); box.appendChild(bar); box.appendChild(grid); document.body.appendChild(box);
    }
    let timer = null, last = "", lastAt = 0;
    document.addEventListener("click", ev => {
        const c = ev.target.closest && ev.target.closest(".seat-card");
        if (!c || !c.dataset.name) return;
        ev.stopPropagation(); ev.preventDefault();
        const name = c.dataset.name;
        if (last === name && Date.now() - lastAt < 600) {
            clearTimeout(timer); lastAt = 0;
            const old = document.getElementById("fx-panel"); if (old) old.remove();
            if (typeof openProfileByName === "function") openProfileByName(name);
            return;
        }
        clearTimeout(timer); last = name; lastAt = Date.now();
        timer = setTimeout(() => { timer = null; panel(name === me().name ? "smile" : "gift", name); }, 280);
    }, true);
    setInterval(dress, 800);
})();
