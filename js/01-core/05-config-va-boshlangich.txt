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
            defaultMixTrack: "Yulduz Usmonova — Sog'indingmi?",
            defaultMixSender: "",
            spinExchange: { spinsPerPack: 20, heartsCost: 100 },
            lockPrices: { uxajLock: 30, kissBlock: 25 },
            dailyBonLimit: 10000,
            bonReceivePercent: 50,
            ytCostHearts: 9,
            ytCooldownSec: 60,
            ytProxySearchUrl: "",
            presenceGraceMin: 10,
            liteModeDefault: (typeof window !== "undefined") && (window.innerWidth <= 768 || (navigator.hardwareConcurrency || 4) <= 4),
            autoStatsEnabled: false,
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
            id: "",
            pid: 0,
            username: "",
            role: "user",
            name: "O'yinchi",
            gender: "Erkak",
            age: 20,
            country: "O'zbekiston",
            city: "",
            emoji: "🙂",
            color: "from-violet-500 to-purple-600",
            hearts: 0,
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
            inventory: {},
            stsMetrics: { kiss: 0, kissRank: 0, music: 0, musicRank: 0, smile: 0, smileRank: 0, kick: 0, kickRank: 0 }
        };


const DEFAULT_PLAYERS = []; // Botlar olib tashlandi — faqat real onlayn o'yinchilar!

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

