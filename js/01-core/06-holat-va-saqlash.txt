"use strict";
// === Runtime o'zgaruvchilar, GAME_STATE, localStorage saqlash, balans UI ===
        // === ASOSIY RUNTIME MA'LUMOTLAR ===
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
                liteMode: DEFAULT_CONFIG.liteModeDefault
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

        // === DEBOUNCED SAQLASH (qotmaslik + quota himoyasi) ===
        let _saveTimer = null;
        function buildSnapshot() {
            return {
                v: 19,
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
                localStorage.setItem("shisha_oyini_v19_online_db", payload);
                return true;
            } catch (e) {
                console.warn("Storage save error:", e);
                showToast("⚠️ Xotira to'lgan! Katta rasmlarni kichraytiring.");
                return false;
            }
        }

        function scheduleSaveState() {
            clearTimeout(_saveTimer);
            _saveTimer = setTimeout(() => { saveGameStateNow(); }, 280);
        }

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
                if (GAME_CONFIG.ytProxySearchUrl && !isSafeHttpUrl(GAME_CONFIG.ytProxySearchUrl)) GAME_CONFIG.ytProxySearchUrl = "";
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
            // Onlayn rejim: eski lokal keshdagi botlar va soxta chat xabarlari qayta yuklanmaydi!
            players = [];
            initialMessages = [];
            if (Array.isArray(data.barabanPrizes) && data.barabanPrizes.length >= 2) barabanPrizes = deepClone(data.barabanPrizes);
            if (data.ratingData && typeof data.ratingData === "object" && Object.keys(data.ratingData).length) ratingData = deepClone(data.ratingData);
            if (Array.isArray(data.ytPopular)) YT_POPULAR_TRACKS = deepClone(data.ytPopular);
            if (data.currentUser && typeof data.currentUser === "object") {
                GAME_STATE.currentUser = normalizePlayer(data.currentUser, 0);
                // ID 1 va Admin faqat server/Telegram tekshiruvidan keyin ShishaOnline orqali beriladi!
                if (!GAME_STATE.currentUser.id) GAME_STATE.currentUser.id = "";
                GAME_STATE.currentUser.pid = Number(GAME_STATE.currentUser.pid) || 0;
            }
            if (Number(data.activeTable) >= 1 && Number(data.activeTable) <= 99) GAME_STATE.activeTable = Number(data.activeTable);
            if (Array.isArray(data.claimedFreeDays)) GAME_STATE.claimedFreeDays = new Set(data.claimedFreeDays.map(Number));
            if (Array.isArray(data.claimedPaidDays)) GAME_STATE.claimedPaidDays = new Set(data.claimedPaidDays.map(Number));
            if (data.settings && typeof data.settings === "object") {
                GAME_STATE.settings = Object.assign({}, GAME_STATE.settings, data.settings);
            }
            if (data.dmThreads && typeof data.dmThreads === "object") GAME_STATE.dmThreads = deepClone(data.dmThreads);
        }

        function loadGameState() {
            try {
                const raw = localStorage.getItem("shisha_oyini_v19_online_db");
                if (!raw) return;
                applyLoadedSnapshot(JSON.parse(raw));
            } catch (e) {
                console.warn("Storage load failed:", e);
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

        // === XAVFSIZLIK: EGALIK & ADMIN ===
        function isSelfRecord(rec) {
            if (!rec) return false;
            const me = GAME_STATE.currentUser;
            if (!me) return false;
            if (rec === me) return true;
            if (me.id && rec.id && String(rec.id) === String(me.id)) return true;
            if (Number(me.pid) > 0 && Number(rec.pid) === Number(me.pid)) return true;
            return false;
        }

        function canEditProfile(rec) {
            return Boolean(GAME_STATE.isAdmin || isSelfRecord(rec));
        }

        function applyPerfClasses() {
            document.body.classList.toggle("lite-mode", Boolean(GAME_STATE.settings.liteMode));
            document.body.classList.toggle("reduce-motion", !GAME_STATE.settings.animations);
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
            restartAutoStatsTimer();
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

