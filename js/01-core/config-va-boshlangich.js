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
            adminTelegramUrl: "https://t.me/admin_username",
            chatPlaceholder: "Yozish xabar...",
            chatMaxLength: 100,
            chatCooldownMs: 1200,
            chatHistoryMax: 24,
            defaultMixTrack: "Yulduz Usmonova — Sog'indingmi?",
            defaultMixSender: "Malika",
            spinExchange: { spinsPerPack: 20, heartsCost: 100 },
            lockPrices: { uxajLock: 30, kissBlock: 25 },
            dailyBonLimit: 10000,
            bonReceivePercent: 50,
            ytCostHearts: 9,
            ytCooldownSec: 60,
            ytProxySearchUrl: "",
            presenceGraceMin: 10,
            liteModeDefault: (typeof window !== "undefined") && (window.innerWidth <= 768 || (navigator.hardwareConcurrency || 4) <= 4),
            autoStatsEnabled: true,
            autoStatsIntervalSec: 25,
            newsList: [
                "Yangi 30 kunlik Sezon mukofotlari ishga tushdi!",
                "Baraban bo'limida 15 ta yangi sovg'a qo'shildi.",
                "Tez orada umumiy onlayn server orqali ulanish ochiladi."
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
            { id: "b5k",   hearts: 5000,   price: "Admin (ID 1)", bonus: "+500 bonus" },
            { id: "b2k",   hearts: 2000,   price: "Admin (ID 1)", bonus: "+500 bonus" }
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
            id: "admin-1",
            pid: 1,
            name: "Siz",
            gender: "Erkak",
            age: 25,
            country: "O'zbekiston",
            city: "Toshkent",
            emoji: "🧑🏻‍💻",
            color: "from-violet-500 to-purple-600",
            hearts: 5000,
            barabanSpins: 5,
            hasPaidSeason: false,
            tableFrame: "none",
            nickFrame: "none",
            nickFrameExpiresAt: 0,
            bannerFrameKey: "default_lux",
            bannerFrameExpiresAt: 0,
            level: 1,
            statusBadge: "⭐ ID 1",
            quote: "\"O'yinga xush kelibsiz!\"",
            bio: "O'yinni boshlaymiz! 🚀",
            banner: "https://placehold.co/640x420/261248/f472b6?text=ID+1",
            customAvatar: "",
            vip: false,
            top: false,
            gifts: 0,
            wins: 0,
            rank: 99,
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
            inventory: {},
            stsMetrics: { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 }
        };


const DEFAULT_PLAYERS = [
            { id: 0,  name: "Malika",  emoji: "👩🏻‍🦰", color: "from-pink-500 to-rose-500",      x: 15, y: 17, angle: 315, pid: 788, country: "O'zbekiston", gender: "Ayol", tableFrame: "none", nickFrame: "pnf_plain_6", level: 14, statusBadge: "🔥 Yetakchi", quote: "\"Har bir aylanish — yangi tanishuv va omad!\"", bio: "Samimiy muloqot, sovg'alar va kechki stollar ✨", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/261248/f472b6?text=MALIKA", vip: true, top: true, gifts: 1420, wins: 342, rank: 12, collection: "8/12 buyum", likes555: 555, isFriend: false, isBlocked: false, city: "Toshkent", friends: ["Sardor", "Nilufar"], history: ["Stolda g'olib bo'ldi", "555 layk yig'di"], gallery: ["🌹", "👑", "💎", "✨"] },
            { id: 1,  name: "Sardor",  emoji: "😎",     color: "from-blue-500 to-cyan-500",      x: 38, y: 12, angle: 342, pid: 789, country: "Turkiya", nickFrame: "none", level: 18, statusBadge: "👑 Qirol", quote: "\"Haqiqat yoki jasorat — faqat mardlar uchun!\"", bio: "Faol o'yinchi va turnir ishtirokchisi 🎯", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/0d2440/38bdf8?text=SARDOR", vip: true, top: true, gifts: 2190, wins: 510, rank: 4, collection: "11/12 buyum", likes555: 812, isFriend: true, isBlocked: false, city: "Istanbul", friends: ["Malika", "Jasur"], history: ["TOP-5 reytingga kirdi"], gallery: ["🏆", "🔥", "💎"] },
            { id: 2,  name: "Nilufar", emoji: "🦋",     color: "from-fuchsia-500 to-purple-500", x: 62, y: 12, angle: 18,  pid: 790, country: "Qozog'iston", gender: "Ayol", tableFrame: "none", nickFrame: "pnf_plain_6", level: 12, statusBadge: "🦋 Kapalak", quote: "\"Yangi kun — yangi tanishuvlar.\"", bio: "Musiqa va iliq suhbatlar ✨", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/33124a/e879f9?text=NILUFAR", vip: false, top: true, gifts: 980, wins: 225, rank: 19, collection: "7/12 buyum", likes555: 555, isFriend: false, isBlocked: false, city: "Olmaota", friends: ["Malika", "Madina"], history: ["Yangi status o'rnatdi"], gallery: ["🦋", "💖", "🌸"] },
            { id: 3,  name: "Jasur",   emoji: "🦁",     color: "from-amber-500 to-orange-500",   x: 85, y: 17, angle: 45,  pid: 791, country: "O'zbekiston", nickFrame: "none", level: 15, statusBadge: "🦁 Sher", quote: "\"Shisha kimga qarasa, omad o'sha tomonda.\"", bio: "Tezkor raundlar ishqibozi ⚡", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/3d1c0c/fb923c?text=JASUR", vip: true, top: false, gifts: 1120, wins: 265, rank: 16, collection: "8/12 buyum", likes555: 610, isFriend: false, isBlocked: false, city: "Andijon", friends: ["Sardor"], history: ["Ketma-ket 4 raund o'ynadi"], gallery: ["🦁", "⚡", "🎯"] },
            { id: 4,  name: "Madina",  emoji: "🌸",     color: "from-rose-400 to-pink-600",      x: 90, y: 39, angle: 76,  pid: 792, country: "Turkiya", gender: "Ayol", tableFrame: "none", nickFrame: "pnf_plain_6", level: 11, statusBadge: "🌸 Bahor", quote: "\"Tabassum — eng chiroyli sovg'a.\"", bio: "Yangi do'stlar va sovg'alar 🌸", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/3b1128/fb7185?text=MADINA", vip: false, top: true, gifts: 890, wins: 178, rank: 24, collection: "6/12 buyum", likes555: 555, isFriend: false, isBlocked: false, city: "Ankara", friends: ["Nilufar"], history: ["Bugun 10 sovg'a oldi"], gallery: ["🌸", "💖"] },
            { id: 5,  name: "Bekzod",  emoji: "🔥",     color: "from-indigo-500 to-blue-600",    x: 90, y: 61, angle: 104, pid: 793, country: "O'zbekiston", nickFrame: "none", level: 19, statusBadge: "🔥 Olov", quote: "\"Sifatli o'yin — a'lo kayfiyat.\"", bio: "VIP stollar va yuqori reyting 💎", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/141c45/818cf8?text=BEKZOD", vip: true, top: true, gifts: 3410, wins: 640, rank: 2, collection: "12/12 buyum", likes555: 945, isFriend: false, isBlocked: false, city: "Toshkent", friends: ["Sardor"], history: ["Kolleksiyani to'ldirdi"], gallery: ["🔥", "💎", "👑"] },
            { id: 6,  name: "Zarina",  emoji: "👑",     color: "from-purple-500 to-pink-500",    x: 85, y: 83, angle: 135, pid: 794, country: "Qirg'iziston", gender: "Ayol", tableFrame: "none", nickFrame: "pnf_plain_6", level: 16, statusBadge: "👑 Malika", quote: "\"Har bir burilishda syurpriz bor!\"", bio: "Energiyaga boy o'yinchi 👑", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/361242/f472b6?text=ZARINA", vip: true, top: true, gifts: 1680, wins: 389, rank: 9, collection: "10/12 buyum", likes555: 688, isFriend: false, isBlocked: false, city: "Bishkek", friends: ["Malika"], history: ["TOP-10 ga kirdi"], gallery: ["👑", "💖", "✨"] },
            { id: 7,  name: "Otabek",  emoji: "🎧",     color: "from-emerald-500 to-teal-600",   x: 62, y: 88, angle: 162, pid: 795, country: "O'zbekiston", nickFrame: "none", level: 13, statusBadge: "🎧 DJ", quote: "\"Musiqa va o'yin birga zo'r.\"", bio: "Klip va jonli chat ishqibozi 🎧", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/0b332b/34d399?text=OTABEK", vip: false, top: false, gifts: 780, wins: 195, rank: 29, collection: "7/12 buyum", likes555: 555, isFriend: false, isBlocked: false, city: "Xiva", friends: ["Jasur"], history: ["195-g'alabaga erishdi"], gallery: ["🎧", "🎶"] },
            { id: 8,  name: "Sevara",  emoji: "✨",     color: "from-pink-400 to-fuchsia-600",   x: 38, y: 88, angle: 198, pid: 796, country: "O'zbekiston", gender: "Ayol", tableFrame: "none", nickFrame: "pnf_plain_6", level: 12, statusBadge: "✨ Yulduz", quote: "\"Har bir suhbatda iliqlik bor.\"", bio: "Samimiy muloqot ✨", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/38113b/e879f9?text=SEVARA", vip: false, top: true, gifts: 995, wins: 214, rank: 21, collection: "9/12 buyum", likes555: 555, isFriend: false, isBlocked: false, city: "Namangan", friends: ["Madina"], history: ["9/12 kolleksiya yig'di"], gallery: ["✨", "💖"] },
            { id: 9,  name: "Timur",   emoji: "⚡",     color: "from-sky-500 to-indigo-600",     x: 15, y: 83, angle: 225, pid: 797, country: "Turkiya", nickFrame: "none", level: 14, statusBadge: "⚡ Tez", quote: "\"Halol o'yin va hurmat birinchi o'rinda.\"", bio: "Faol ishtirokchi ⚡", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/0d2447/38bdf8?text=TIMUR", vip: false, top: false, gifts: 710, wins: 165, rank: 31, collection: "6/12 buyum", likes555: 555, isFriend: false, isBlocked: false, city: "Antalya", friends: ["Otabek"], history: ["Stolda faol qatnashdi"], gallery: ["⚡", "🎯"] },
            { id: 10, name: "Diyora",  emoji: "💎",     color: "from-violet-500 to-purple-600",  x: 10, y: 61, angle: 256, pid: 798, country: "O'zbekiston", gender: "Ayol", tableFrame: "none", nickFrame: "pnf_plain_6", level: 17, statusBadge: "💎 Olmos", quote: "\"Chiroyli so'z — yarim baxt.\"", bio: "Sovg'alar va do'stlik 💎", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/291247/c084fc?text=DIYORA", vip: true, top: true, gifts: 1850, wins: 410, rank: 7, collection: "10/12 buyum", likes555: 720, isFriend: false, isBlocked: false, city: "Termiz", friends: ["Malika"], history: ["TOP-7 o'ringa chiqdi"], gallery: ["💎", "👑"] },
            { id: 11, name: "Aziz",    emoji: "🚀",     color: "from-cyan-500 to-blue-500",      x: 10, y: 39, angle: 284, pid: 799, country: "O'zbekiston", nickFrame: "none", level: 16, statusBadge: "🚀 Raketa", quote: "\"Oldinga faqat g'alaba sari!\"", bio: "Doimiy o'yinchi 🚀", stsMetrics: { kiss: 100, kissRank: 3, music: 100, musicRank: 5, smile: 333, smileRank: 10, kick: 50, kickRank: 20 }, banner: "https://placehold.co/640x420/0c273d/22d3ee?text=AZIZ", vip: true, top: false, gifts: 1340, wins: 315, rank: 14, collection: "8/12 buyum", likes555: 555, isFriend: false, isBlocked: false, city: "Jizzax", friends: ["Sardor"], history: ["315-g'alabasini qayd etdi"], gallery: ["🚀", "🏆"] }
        ];

const DEFAULT_MESSAGES = [
            { sender: "Malika",  emoji: "👩🏻‍🦰", color: "from-pink-500 to-rose-500",      text: "Hammaga salom! O'yinni boshlaymizmi?" },
            { sender: "Sardor",  emoji: "😎",     color: "from-blue-500 to-cyan-500",      text: "Shishani aylantiringlar!" },
            { sender: "Nilufar", emoji: "🦋",     color: "from-fuchsia-500 to-purple-500", text: "Qo'shiq zo'r ekan 🔥" },
            { sender: "Jasur",   emoji: "🦁",     color: "from-amber-500 to-orange-500",   text: "Omad hammaga!" }
        ];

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
            "O'pish": [
                { name: "Malika", emoji: "👩🏻‍🦰", score: 1240 },
                { name: "Sardor", emoji: "😎", score: 980 },
                { name: "Nilufar", emoji: "🦋", score: 870 },
                { name: "Jasur", emoji: "🦁", score: 650 }
            ],
            "Muzika": [
                { name: "Otabek", emoji: "🎧", score: 540 },
                { name: "Sevara", emoji: "✨", score: 420 },
                { name: "Timur", emoji: "⚡", score: 390 },
                { name: "Zarina", emoji: "👑", score: 310 }
            ],
            "Smayl": [
                { name: "Madina", emoji: "🌸", score: 880 },
                { name: "Bekzod", emoji: "🔥", score: 740 },
                { name: "Diyora", emoji: "💎", score: 690 },
                { name: "Aziz", emoji: "🚀", score: 520 }
            ],
            "Uxaj": [
                { name: "Jasur", emoji: "🦁", score: 410 },
                { name: "Bekzod", emoji: "🔥", score: 365 },
                { name: "Sardor", emoji: "😎", score: 290 },
                { name: "Otabek", emoji: "🎧", score: 215 }
            ],
            "Tepish": [
                { name: "Timur", emoji: "⚡", score: 195 },
                { name: "Aziz", emoji: "🚀", score: 160 },
                { name: "Bekzod", emoji: "🔥", score: 140 },
                { name: "Malika", emoji: "👩🏻‍🦰", score: 120 }
            ]
        };

const DEFAULT_BANNER_FRAMES = [
            { key: "default_lux", name: "Zumrad-Tilla (Hashamatli)", price: 0, days: 30, cls: "bframe-default-lux", desc: "Standart hashamatli ramka (bepul asos)" },
            { key: "neon",        name: "Neon Galaktika",          price: 120, days: 30, cls: "bframe-neon", desc: "30 kunlik yaltiraydigan neon ramka" },
            { key: "fire",        name: "Olovli Ajdar",            price: 150, days: 30, cls: "bframe-fire", desc: "30 kunlik alangali premium ramka" },
            { key: "gold",        name: "Imperator Oltin",         price: 180, days: 30, cls: "bframe-gold", desc: "30 kunlik tilla saroy ramkasi" },
            { key: "ice",         name: "Muz Kristali",            price: 140, days: 30, cls: "bframe-ice",  desc: "30 kunlik muzli premium ramka" },
            { key: "rose",        name: "Atirgul Saroyi",          price: 165, days: 30, cls: "bframe-rose", desc: "30 kunlik romantik premium ramka" },
            { key: "vip_only",    name: "VIP Qirollik Ramkasi",    price: 0, days: 30, cls: "bframe-vip-only", exclusive: "vip", desc: "Faqat VIP yoqqan o'yinchi uchun" },
            { key: "top_only",    name: "TOP Chempion Ramkasi",    price: 0, days: 30, cls: "bframe-top-only", exclusive: "top", desc: "Faqat TOP reytingdagi o'yinchi uchun" },
            { key: "vip_top",     name: "VIP + TOP Imperator",     price: 0, days: 30, cls: "bframe-vip-top",  exclusive: "both", desc: "VIP va TOP ikkalasi ham bo'lsa maxsus ramka" }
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

