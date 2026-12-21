/**
 * =========================================================================
 * SHISHA O'YINI — TO'LIQ ADMIN PANEL (admin.js)
 * Admin: 亗⊙🅙🅜⊙亗 (@Jm_1415) | Telegram ID: 7695625048 | Game ID: 1
 * Versiya: 2.0 (To'liq mustaqil, lokal + Supabase + Telegram WebApp mos)
 * =========================================================================
 * Ishlatilishi: index.html faylida boshqa skriptlardan KEYIN ulang:
 *   <script src="admin.js"></script>
 * (Yoki papka ichida bo'lsa: <script src="js/admin.js"></script>)
 */
(function () {
  "use strict";

  // Bir marta yuklanishini ta'minlash
  if (window.__SHISHA_ADMIN_V2_LOADED__) return;
  window.__SHISHA_ADMIN_V2_LOADED__ = true;

  /* =====================================================================
   * 1. ADMIN KONFIGURATSIYASI (ID, Telegram, Default sozlamalar)
   * ===================================================================== */
  const ADMIN_IDENTITY = Object.freeze({
    telegramId: 7695625048,
    telegramIdStr: "7695625048",
    username: "Jm_1415",
    usernameHandle: "@Jm_1415",
    telegramUrl: "https://t.me/Jm_1415",
    displayName: "亗⊙🅙🅜⊙亗",
    gameId: 1,
    lang: "uz"
  });

  const STORAGE_KEY = "shisha_admin_panel_data_v2";
  const DAY_MS = 24 * 60 * 60 * 1000;

  const DEFAULT_DATA = {
    economy: {
      startBonus: 7000,
      dailyBonLimit: 10000,
      spinExchangeSpins: 20,
      spinExchangeCost: 100,
      uxajLockPrice: 30,
      kissBlockPrice: 25,
      privateTablePrice: 10000,
      vip7PriceBon: 5000,
      vip7PriceSom: "50 000 so'm",
      vip30PriceBon: 15000,
      vip30PriceSom: "150 000 so'm",
      paidSeasonPriceSom: "100 000 so'm",
      barabanTicketPrice: 10,
      jackpotChancePercent: 1,
      jackpotAmount: 1000,
      lastJackpotWinner: "Hozircha yo'q",
      lastJackpotAt: ""
    },
    dailyLeague: {
      resetTime: "23:59",
      claimHours: 10,
      rewards: [
        6000, 4000, 2000,
        800, 800, 800, 800, 800, 800, 800,
        200, 200, 200, 200, 200
      ]
    },
    packages: [
      { id: "p1", hearts: 100, price: "15 000 so'm", bonus: "" },
      { id: "p2", hearts: 300, price: "40 000 so'm", bonus: "+20 bonus" },
      { id: "p3", hearts: 700, price: "85 000 so'm", bonus: "+50 bonus" },
      { id: "p4", hearts: 1500, price: "150 000 so'm", bonus: "+150 bonus" },
      { id: "p5", hearts: 3500, price: "350 000 so'm", bonus: "VIP + 400" }
    ],
    smiles: [
      { id: "sm1", emoji: "😂", name: "Kulgu", price: 5, active: true, gif: "" },
      { id: "sm2", emoji: "😍", name: "Sevgi", price: 10, active: true, gif: "" },
      { id: "sm3", emoji: "🔥", name: "Olov", price: 15, active: true, gif: "" },
      { id: "sm4", emoji: "😘", name: "Bo'sa", price: 20, active: true, gif: "" },
      { id: "sm5", emoji: "🥳", name: "Bayram", price: 25, active: true, gif: "" },
      { id: "sm6", emoji: "😎", name: "Klass", price: 15, active: true, gif: "" }
    ],
    gifts: [
      { id: "gf1", emoji: "🌹", name: "Atirgul", price: 25, active: true, gif: "" },
      { id: "gf2", emoji: "❤️", name: "Yurakcha", price: 50, active: true, gif: "" },
      { id: "gf3", emoji: "🧸", name: "Ayiqcha", price: 100, active: true, gif: "" },
      { id: "gf4", emoji: "💍", name: "Uzuk", price: 250, active: true, gif: "" },
      { id: "gf5", emoji: "👑", name: "Toj", price: 500, active: true, gif: "" },
      { id: "gf6", emoji: "💎", name: "Olmos", price: 1000, active: true, gif: "" },
      { id: "gf7", emoji: "🚗", name: "Sportcar", price: 2500, active: true, gif: "" },
      { id: "gf8", emoji: "🚀", name: "Raketa", price: 5000, active: true, gif: "" }
    ],
    barabanPrizes: [
      { id: 1, label: "10 Bon", type: "hearts", amount: 10, color: "#ec4899" },
      { id: 2, label: "1 Chipta", type: "spins", amount: 1, color: "#8b5cf6" },
      { id: 3, label: "25 Bon", type: "hearts", amount: 25, color: "#3b82f6" },
      { id: 4, label: "Atirgul", type: "gift", amount: 1, color: "#f43f5e" },
      { id: 5, label: "50 Bon", type: "hearts", amount: 50, color: "#06b6d4" },
      { id: 6, label: "Stiker", type: "gift", amount: 1, color: "#a855f7" },
      { id: 7, label: "15 Bon", type: "hearts", amount: 15, color: "#10b981" },
      { id: 8, label: "2 Chipta", type: "spins", amount: 2, color: "#f59e0b" },
      { id: 9, label: "100 Bon", type: "hearts", amount: 100, color: "#ef4444" },
      { id: 10, label: "Yurakcha", type: "gift", amount: 1, color: "#ec4899" },
      { id: 11, label: "5 Bon", type: "hearts", amount: 5, color: "#6366f1" },
      { id: 12, label: "Toj 👑", type: "gift", amount: 1, color: "#eab308" },
      { id: 13, label: "30 Bon", type: "hearts", amount: 30, color: "#14b8a6" },
      { id: 14, label: "3 Chipta", type: "spins", amount: 3, color: "#8b5cf6" },
      { id: 15, label: "1000 Bon", type: "jackpot", amount: 1000, color: "#f97316" }
    ],
    privateTables: [
      // { number: 1, password: "123", ownerId: 1, ownerName: "亗⊙🅙🅜⊙亗", expiresAt: ... }
    ],
    defaultTracks: [
      { id: "tr1", title: "Yulduz Usmonova — Sog'indingmi?" },
      { id: "tr2", title: "Eldido guruhi — Seni deb" },
      { id: "tr3", title: "Jasur Umirov — Kumushim" },
      { id: "tr4", title: "Shohruhxon — Yulduzlar" }
    ],
    content: {
      news: [
        "Yangi 30 kunlik Sezon mukofotlari ishga tushdi!",
        "Baraban bo'limida 1 000 Bon Jekpot qo'shildi.",
        "Admin paneli va onlayn Supabase ulanishi faollashtirildi."
      ],
      rules: "Chatda hurmat bilan muloqot qiling. Spam, haqorat va reklama tarqatish taqiqlanadi. VIP va Bon uchun @Jm_1415 ga murojaat qiling."
    },
    system: {
      maintenanceMode: false,
      chatCooldownMs: 1200,
      chatMaxLength: 140
    },
    broadcastHistory: [],
    actionLogs: [],
    playerOverrides: {}
  };

  /* =====================================================================
   * 2. YORDAMCHI FUNKSIYALAR VA GLOBAL CONTEXT KO'PRIGI
   * ===================================================================== */
  function cloneDeep(obj) {
    try { return JSON.parse(JSON.stringify(obj)); } catch (_) { return obj; }
  }

  function mergeDefaults(base, saved) {
    if (!saved || typeof saved !== "object") return cloneDeep(base);
    const out = cloneDeep(base);
    Object.keys(saved).forEach(function (k) {
      if (saved[k] === undefined || saved[k] === null) return;
      if (Array.isArray(saved[k])) {
        out[k] = cloneDeep(saved[k]);
      } else if (typeof saved[k] === "object" && typeof out[k] === "object" && !Array.isArray(out[k])) {
        out[k] = mergeDefaults(out[k], saved[k]);
      } else {
        out[k] = saved[k];
      }
    });
    return out;
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDeep(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return mergeDefaults(DEFAULT_DATA, parsed);
    } catch (_) {
      return cloneDeep(DEFAULT_DATA);
    }
  }

  let ADMIN_DATA = loadData();
  let remotePlayersCache = [];
  let workingSupabaseTable = null;
  let lastSupabaseStatus = { ok: false, text: "Tekshirilmoqda..." };

  const UI_STATE = {
    isOpen: false,
    activeTab: "dashboard",
    playerFilter: "all",
    playerSearch: "",
    editingPlayerKey: null,
    selectedBonTarget: "",
    pendingConfirm: null,
    broadcastDraft: "",
    broadcastType: "info",
    toastTimer: null,
    testWheelResult: ""
  };

  function saveData(reason) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ADMIN_DATA));
    } catch (err) {
      console.warn("[ShishaAdmin] localStorage saqlash xatosi:", err);
    }
    applyConfigToGlobals();
    if (reason) {
      addLog(reason);
    }
    // Supabase config jadvali mavjud bo'lsa fon rejimida saqlash
    syncConfigToSupabase();
  }

  function escHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtNum(n) {
    const num = Number(n) || 0;
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function nowTime() {
    try {
      const d = new Date();
      return d.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch (_) {
      return new Date().toISOString().slice(11, 19);
    }
  }

  function nowFull() {
    try {
      const d = new Date();
      return d.toLocaleDateString("uz-UZ") + " " + nowTime();
    } catch (_) {
      return new Date().toISOString().slice(0, 19).replace("T", " ");
    }
  }

  function addLog(text) {
    ADMIN_DATA.actionLogs.unshift({
      time: nowTime(),
      text: String(text || "")
    });
    if (ADMIN_DATA.actionLogs.length > 30) {
      ADMIN_DATA.actionLogs = ADMIN_DATA.actionLogs.slice(0, 30);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ADMIN_DATA));
    } catch (_) {}
  }

  // O'yinning mavjud global obyektlarini xavfsiz olish
  function getGameConfig() {
    try {
      if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) return GAME_CONFIG;
    } catch (_) {}
    if (window.GAME_CONFIG) return window.GAME_CONFIG;
    window.GAME_CONFIG = {
      adminTelegramUrl: ADMIN_IDENTITY.telegramUrl,
      chatMaxLength: 140,
      chatCooldownMs: 1200,
      spinExchange: { spinsPerPack: 20, heartsCost: 100 },
      lockPrices: { uxajLock: 30, kissBlock: 25 }
    };
    return window.GAME_CONFIG;
  }

  function getGameState() {
    try {
      if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    } catch (_) {}
    if (window.GAME_STATE) return window.GAME_STATE;
    window.GAME_STATE = {
      isAdmin: false,
      currentUser: {
        id: ADMIN_IDENTITY.gameId,
        pid: ADMIN_IDENTITY.gameId,
        name: ADMIN_IDENTITY.displayName,
        emoji: "👑",
        color: "from-amber-500 to-rose-500",
        hearts: ADMIN_DATA.economy.startBonus,
        bon: ADMIN_DATA.economy.startBonus,
        barabanSpins: 5,
        vip: true,
        top: true,
        hasPaidSeason: true
      },
      activeTable: 1,
      settings: { sound: true, animations: true, notifications: true }
    };
    return window.GAME_STATE;
  }

  function getLocalPlayers() {
    try {
      if (typeof players !== "undefined" && Array.isArray(players)) return players;
    } catch (_) {}
    if (Array.isArray(window.players)) return window.players;
    return [];
  }

  function getBarabanPrizesRef() {
    try {
      if (typeof barabanPrizes !== "undefined" && Array.isArray(barabanPrizes)) return barabanPrizes;
    } catch (_) {}
    if (Array.isArray(window.barabanPrizes)) return window.barabanPrizes;
    return null;
  }

  function getDataServiceRef() {
    try {
      if (typeof DataService !== "undefined" && DataService) return DataService;
    } catch (_) {}
    return window.DataService || null;
  }

  function getTableFramesRef() {
    try {
      if (typeof TABLE_FRAMES !== "undefined" && Array.isArray(TABLE_FRAMES)) return TABLE_FRAMES;
    } catch (_) {}
    return Array.isArray(window.TABLE_FRAMES) ? window.TABLE_FRAMES : null;
  }

  function getNickFramesRef() {
    try {
      if (typeof NICK_FRAMES !== "undefined" && Array.isArray(NICK_FRAMES)) return NICK_FRAMES;
    } catch (_) {}
    return Array.isArray(window.NICK_FRAMES) ? window.NICK_FRAMES : null;
  }

  function getSupabaseClient() {
    const candidates = [
      window.supabaseClient,
      window.sbClient,
      window.sb,
      window._supabase,
      window.supa,
      window.supabase
    ];
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      if (c && typeof c.from === "function") return c;
    }
    return null;
  }

  function getTelegramUser() {
    try {
      return window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe
        ? window.Telegram.WebApp.initDataUnsafe.user || null
        : null;
    } catch (_) {
      return null;
    }
  }

  // Balansni hearts va bon o'rtasida sinxron o'qish/yozish
  function getBal(obj) {
    if (!obj) return 0;
    if (typeof obj.bon === "number" && Number.isFinite(obj.bon)) return obj.bon;
    if (typeof obj.hearts === "number" && Number.isFinite(obj.hearts)) return obj.hearts;
    if (typeof obj.balance === "number" && Number.isFinite(obj.balance)) return obj.balance;
    return Number(obj.bon || obj.hearts || obj.balance || 0);
  }

  function setBal(obj, val) {
    if (!obj) return 0;
    const clean = Math.max(0, Math.floor(Number(val) || 0));
    obj.hearts = clean;
    obj.bon = clean;
    if ("balance" in obj) obj.balance = clean;
    return clean;
  }

  /* =====================================================================
   * 3. ADMIN HUQUQINI AVTOMATIK TEKSHIRISH (7695625048 / @Jm_1415 / ID 1)
   * ===================================================================== */
  function checkIsAdmin() {
    const tgUser = getTelegramUser();
    const gs = getGameState();
    const cu = gs && gs.currentUser ? gs.currentUser : {};

    // 1. Telegram WebApp foydalanuvchisi bo'yicha
    if (tgUser) {
      const tgId = Number(tgUser.id);
      const tgUname = String(tgUser.username || "").replace(/^@/, "").toLowerCase();
      if (tgId === ADMIN_IDENTITY.telegramId || tgUname === ADMIN_IDENTITY.username.toLowerCase()) {
        return true;
      }
    }

    // 2. Game state dagi currentUser bo'yicha (ID 1 yoki TG ID)
    const cuPid = Number(cu.pid);
    const cuId = Number(cu.id);
    const cuTgId = Number(cu.telegramId || cu.telegram_id || cu.tgId || cu.tg_id);
    const cuUname = String(cu.username || "").replace(/^@/, "").toLowerCase();
    if (
      cuPid === ADMIN_IDENTITY.gameId ||
      cuId === ADMIN_IDENTITY.gameId ||
      cuTgId === ADMIN_IDENTITY.telegramId ||
      cuUname === ADMIN_IDENTITY.username.toLowerCase()
    ) {
      return true;
    }

    // 3. Oldindan server/onlayn-config tomonidan qo'yilgan isAdmin flagi
    if (gs && gs.isAdmin === true) return true;

    // 4. Lokal/fayl sinov muhitida (Telegram tashqarisida localhost/file) admin sinovini qo'llash
    const isLocalTest =
      !tgUser &&
      (location.protocol === "file:" ||
        location.hostname === "localhost" ||
        location.hostname === "127.0.0.1");
    if (isLocalTest && localStorage.getItem("shisha_admin_local_lock") !== "off") {
      return true;
    }

    return false;
  }

  function applyAdminIdentity() {
    const gs = getGameState();
    const isAdm = checkIsAdmin();
    gs.isAdmin = isAdm;

    if (isAdm && gs.currentUser) {
      if (!gs.currentUser.telegramId && !gs.currentUser.telegram_id) {
        gs.currentUser.telegramId = ADMIN_IDENTITY.telegramId;
        gs.currentUser.telegram_id = ADMIN_IDENTITY.telegramId;
      }
      if (!gs.currentUser.username) {
        gs.currentUser.username = ADMIN_IDENTITY.username;
      }
      if (!gs.currentUser.pid || gs.currentUser.pid === "local-user-1") {
        gs.currentUser.pid = ADMIN_IDENTITY.gameId;
      }
      if (gs.currentUser.id === "local-user-1") {
        gs.currentUser.id = ADMIN_IDENTITY.gameId;
      }
      if (!gs.currentUser.name || gs.currentUser.name === "Siz") {
        gs.currentUser.name = ADMIN_IDENTITY.displayName;
      }
      if (typeof gs.currentUser.bon !== "number") {
        gs.currentUser.bon = getBal(gs.currentUser);
      }
      if (typeof gs.currentUser.hearts !== "number") {
        gs.currentUser.hearts = getBal(gs.currentUser);
      }
    }

    const cfg = getGameConfig();
    cfg.adminTelegramUrl = ADMIN_IDENTITY.telegramUrl;
    cfg.adminTelegramId = ADMIN_IDENTITY.telegramId;
    cfg.adminUsername = ADMIN_IDENTITY.usernameHandle;
    cfg.adminGameId = ADMIN_IDENTITY.gameId;

    return isAdm;
  }

  /* =====================================================================
   * 4. CONFIGNI GLOBAL O'ZGARUVCHILARGA QO'LLASH
   * ===================================================================== */
  function applyConfigToGlobals() {
    const cfg = getGameConfig();
    cfg.adminTelegramUrl = ADMIN_IDENTITY.telegramUrl;
    cfg.adminTelegramId = ADMIN_IDENTITY.telegramId;
    cfg.adminUsername = ADMIN_IDENTITY.usernameHandle;
    cfg.adminGameId = ADMIN_IDENTITY.gameId;
    cfg.chatCooldownMs = Number(ADMIN_DATA.system.chatCooldownMs) || 1200;
    cfg.chatMaxLength = Number(ADMIN_DATA.system.chatMaxLength) || 140;

    if (!cfg.spinExchange) cfg.spinExchange = {};
    cfg.spinExchange.spinsPerPack = Number(ADMIN_DATA.economy.spinExchangeSpins) || 20;
    cfg.spinExchange.heartsCost = Number(ADMIN_DATA.economy.spinExchangeCost) || 100;

    if (!cfg.lockPrices) cfg.lockPrices = {};
    cfg.lockPrices.uxajLock = Number(ADMIN_DATA.economy.uxajLockPrice) || 30;
    cfg.lockPrices.kissBlock = Number(ADMIN_DATA.economy.kissBlockPrice) || 25;

    // Yangi boshqa modullar foydalanishi uchun global o'zgaruvchilar
    window.START_BONUS = Number(ADMIN_DATA.economy.startBonus) || 7000;
    window.PRIVATE_TABLE_PRICE = Number(ADMIN_DATA.economy.privateTablePrice) || 10000;
    window.DAILY_BON_LIMIT = Number(ADMIN_DATA.economy.dailyBonLimit) || 10000;
    window.BARABAN_TICKET_PRICE = Number(ADMIN_DATA.economy.barabanTicketPrice) || 10;
    window.JACKPOT_WINNER = {
      name: ADMIN_DATA.economy.lastJackpotWinner,
      amount: ADMIN_DATA.economy.jackpotAmount,
      at: ADMIN_DATA.economy.lastJackpotAt
    };
    window.VIP_PRICES = {
      days7Bon: ADMIN_DATA.economy.vip7PriceBon,
      days7Som: ADMIN_DATA.economy.vip7PriceSom,
      days30Bon: ADMIN_DATA.economy.vip30PriceBon,
      days30Som: ADMIN_DATA.economy.vip30PriceSom,
      paidSeasonSom: ADMIN_DATA.economy.paidSeasonPriceSom
    };
    window.SMILE_ITEMS = cloneDeep(ADMIN_DATA.smiles);
    window.GIFT_ITEMS = cloneDeep(ADMIN_DATA.gifts);
    window.PRIVATE_TABLES = cloneDeep(ADMIN_DATA.privateTables);
    window.DAILY_LEAGUE_CONFIG = cloneDeep(ADMIN_DATA.dailyLeague);
    window.SHISHA_DEFAULT_TRACKS = cloneDeep(ADMIN_DATA.defaultTracks);
    window.SHISHA_NEWS = cloneDeep(ADMIN_DATA.content.news);
    window.SHISHA_RULES = ADMIN_DATA.content.rules;

    // barabanPrizes massivini o'z joyida yangilash (const reference saqlanadi)
    const bp = getBarabanPrizesRef();
    if (bp && Array.isArray(ADMIN_DATA.barabanPrizes) && ADMIN_DATA.barabanPrizes.length) {
      const next = cloneDeep(ADMIN_DATA.barabanPrizes).map(function (p, i) {
        return {
          id: p.id || i + 1,
          label: String(p.label || ""),
          type: p.type === "jackpot" ? "hearts" : (p.type || "hearts"),
          _isJackpot: p.type === "jackpot",
          amount: Number(p.amount) || 0,
          color: p.color || "#ec4899"
        };
      });
      bp.splice.apply(bp, [0, bp.length].concat(next));
    }

    // Lokal o'yinchilarga saqlangan override larni qo'llash
    applyPlayerOverrides();

    // Texnik ishlar banneri
    syncMaintenanceBanner();
  }

  function applyPlayerOverrides() {
    const overrides = ADMIN_DATA.playerOverrides || {};
    const list = getLocalPlayers();
    list.forEach(function (p) {
      const key = String(p.pid || p.id || p.name);
      const ov = overrides[key] || overrides[String(p.name)];
      if (ov && typeof ov === "object") {
        Object.keys(ov).forEach(function (f) {
          if (f === "bon" || f === "hearts") {
            setBal(p, ov[f]);
          } else {
            p[f] = ov[f];
          }
        });
      }
    });
  }

  function syncMaintenanceBanner() {
    let banner = document.getElementById("sa-maintenance-banner");
    const show = Boolean(ADMIN_DATA.system.maintenanceMode) && !checkIsAdmin();
    if (show) {
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "sa-maintenance-banner";
        banner.innerHTML =
          '<div class="sa-maint-box">' +
          '<div style="font-size:36px;margin-bottom:8px;">🛠️</div>' +
          '<div style="font-size:17px;font-weight:800;margin-bottom:6px;">Texnik ishlar olib borilmoqda</div>' +
          '<div style="font-size:13px;color:#cbd5e1;line-height:1.5;">Tez orada o\'yin yana ishga tushadi. Savollar uchun: <a href="' +
          ADMIN_IDENTITY.telegramUrl +
          '" target="_blank" rel="noopener" style="color:#f472b6;font-weight:700;">@Jm_1415</a></div>' +
          "</div>";
        document.body.appendChild(banner);
      }
    } else if (banner) {
      banner.remove();
    }
  }

  /* =====================================================================
   * 5. SUPABASE SINXRONIZATSIYASI (XAVFSIZ FALLBACK BILAN)
   * ===================================================================== */
  async function testSupabaseConnection() {
    const sb = getSupabaseClient();
    if (!sb) {
      lastSupabaseStatus = { ok: false, text: "Ulanmagan (Lokal rejim)" };
      return lastSupabaseStatus;
    }
    const tables = ["players", "users", "profiles"];
    for (let i = 0; i < tables.length; i++) {
      try {
        const res = await sb.from(tables[i]).select("*").limit(1);
        if (!res.error) {
          workingSupabaseTable = tables[i];
          lastSupabaseStatus = { ok: true, text: "Ulangan (" + tables[i] + ")" };
          return lastSupabaseStatus;
        }
      } catch (_) {}
    }
    lastSupabaseStatus = { ok: false, text: "Mijoz bor, jadval topilmadi / RLS" };
    return lastSupabaseStatus;
  }

  async function loadPlayersFromSupabase() {
    const sb = getSupabaseClient();
    if (!sb) {
      toast("Supabase ulanmagan — lokal o'yinchilar ko'rsatilmoqda", "warn");
      return [];
    }
    const tables = workingSupabaseTable ? [workingSupabaseTable] : ["players", "users", "profiles"];
    for (let i = 0; i < tables.length; i++) {
      const tbl = tables[i];
      try {
        const res = await sb.from(tbl).select("*").limit(200);
        if (!res.error && Array.isArray(res.data)) {
          workingSupabaseTable = tbl;
          lastSupabaseStatus = { ok: true, text: "Ulangan (" + tbl + ": " + res.data.length + ")" };
          remotePlayersCache = res.data.map(normalizeRemotePlayer);
          addLog("Supabase (" + tbl + ") dan " + remotePlayersCache.length + " ta o'yinchi yuklandi");
          toast("✅ " + remotePlayersCache.length + " ta o'yinchi yuklandi (" + tbl + ")", "ok");
          return remotePlayersCache;
        }
      } catch (err) {
        console.warn("[ShishaAdmin] Supabase o'qish xatosi:", err);
      }
    }
    toast("Supabase jadvalidan o'qib bo'lmadi (RLS yoki jadval nomi)", "warn");
    return [];
  }

  function normalizeRemotePlayer(row) {
    const bonVal =
      typeof row.bon === "number" ? row.bon :
      typeof row.hearts === "number" ? row.hearts :
      typeof row.balance === "number" ? row.balance : 0;
    return {
      _remote: true,
      _raw: row,
      id: row.id,
      pid: Number(row.pid || row.game_id || row.id) || row.id,
      telegramId: Number(row.telegram_id || row.tg_id || row.telegramId) || null,
      username: row.username || "",
      name: row.name || row.nick || row.first_name || ("ID " + (row.pid || row.id)),
      emoji: row.emoji || "👤",
      color: row.color || "from-violet-500 to-indigo-600",
      level: Number(row.level) || 1,
      country: row.country || "O'zbekiston",
      city: row.city || "",
      age: row.age || "",
      gender: row.gender || "",
      bio: row.bio || row.status || "",
      quote: row.quote || "",
      banner: row.avatar_url || row.photo_url || row.banner || "",
      customAvatar: row.avatar_url || row.photo_url || "",
      bon: bonVal,
      hearts: bonVal,
      barabanSpins: Number(row.spins || row.baraban_spins || row.tickets || 0),
      vip: Boolean(row.vip || row.is_vip),
      vipExpiresAt: row.vip_expires_at ? new Date(row.vip_expires_at).getTime() : 0,
      top: Boolean(row.top || row.is_top),
      isBlocked: Boolean(row.is_blocked || row.is_banned || row.banned),
      gifts: Number(row.gifts || 0),
      wins: Number(row.wins || 0),
      likes555: Number(row.likes555 || row.likes || 0),
      statusBadge: row.status_badge || row.statusBadge || (row.vip || row.is_vip ? "👑 VIP" : "⭐ Faol")
    };
  }

  async function syncPlayerToSupabase(rec, fields) {
    const sb = getSupabaseClient();
    if (!sb) return { ok: false, localOnly: true };
    const tbl = workingSupabaseTable || "players";
    try {
      const payload = {};
      if ("bon" in fields || "hearts" in fields) {
        const val = getBal(rec);
        if (rec._raw && "bon" in rec._raw) payload.bon = val;
        if (rec._raw && "hearts" in rec._raw) payload.hearts = val;
        if (rec._raw && "balance" in rec._raw) payload.balance = val;
        if (!rec._raw) payload.bon = val;
      }
      if ("vip" in fields) {
        payload[rec._raw && "is_vip" in rec._raw ? "is_vip" : "vip"] = Boolean(rec.vip);
        if (rec._raw && "vip_expires_at" in rec._raw) {
          payload.vip_expires_at = rec.vipExpiresAt ? new Date(rec.vipExpiresAt).toISOString() : null;
        }
      }
      if ("top" in fields) {
        payload[rec._raw && "is_top" in rec._raw ? "is_top" : "top"] = Boolean(rec.top);
      }
      if ("isBlocked" in fields) {
        if (rec._raw && "is_banned" in rec._raw) payload.is_banned = Boolean(rec.isBlocked);
        else payload.is_blocked = Boolean(rec.isBlocked);
      }
      if ("name" in fields) {
        payload[rec._raw && "nick" in rec._raw ? "nick" : "name"] = rec.name;
      }
      if ("level" in fields) payload.level = Number(rec.level) || 1;
      if ("bio" in fields) payload.bio = rec.bio;
      if ("country" in fields) payload.country = rec.country;
      if ("quote" in fields) payload.quote = rec.quote;
      if ("likes555" in fields && rec._raw && "likes555" in rec._raw) payload.likes555 = rec.likes555;
      if ("barabanSpins" in fields && rec._raw && "spins" in rec._raw) payload.spins = rec.barabanSpins;

      if (!Object.keys(payload).length) return { ok: true };

      const matchCol = rec._raw && "telegram_id" in rec._raw && rec.telegramId
        ? ["telegram_id", rec.telegramId]
        : (rec._raw && "pid" in rec._raw && rec.pid != null
          ? ["pid", rec.pid]
          : ["id", rec.id]);

      const res = await sb.from(tbl).update(payload).eq(matchCol[0], matchCol[1]);
      if (res.error) {
        return { ok: false, error: res.error.message };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : String(err) };
    }
  }

  async function syncConfigToSupabase() {
    const sb = getSupabaseClient();
    if (!sb) return;
    try {
      await sb.from("app_settings").upsert(
        { key: "shisha_admin_config_v2", value: ADMIN_DATA, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
    } catch (_) {
      // app_settings jadvali bo'lmasa jimgina lokal saqlash bilan davom etadi
    }
  }

  async function sendBroadcastToSupabase(msgText, msgType) {
    const sb = getSupabaseClient();
    if (!sb) return false;
    try {
      // Realtime broadcast (agar mavjud bo'lsa)
      if (window.onlaynChannel && typeof window.onlaynChannel.send === "function") {
        window.onlaynChannel.send({
          type: "broadcast",
          event: "admin_announcement",
          payload: { text: msgText, kind: msgType, from: ADMIN_IDENTITY.displayName, at: Date.now() }
        });
      }
    } catch (_) {}
    const chatTables = ["messages", "chat_messages"];
    for (let i = 0; i < chatTables.length; i++) {
      try {
        const res = await sb.from(chatTables[i]).insert({
          sender: "[ADMIN] " + ADMIN_IDENTITY.usernameHandle,
          text: msgText,
          is_system: true,
          table_num: (getGameState().activeTable || 1),
          created_at: new Date().toISOString()
        });
        if (!res.error) return true;
      } catch (_) {}
    }
    return false;
  }

  /* =====================================================================
   * 6. O'YINCHILAR BILAN ISHLASH (LOKAL + SUPABASE BIRLASHTIRILGAN)
   * ===================================================================== */
  function getAllPlayers() {
    const local = getLocalPlayers();
    const gs = getGameState();
    const cu = gs && gs.currentUser ? gs.currentUser : null;
    const map = new Map();
    const out = [];

    function pushUnique(p) {
      if (!p) return;
      const key = String(p.pid || p.telegramId || p.id || p.name);
      if (map.has(key)) return;
      map.set(key, true);
      out.push(p);
    }

    // Admin (o'zimiz) doim ro'yxat boshida topiladi
    if (cu) {
      if (!cu.pid) cu.pid = ADMIN_IDENTITY.gameId;
      if (!cu.name || cu.name === "Siz") cu.name = ADMIN_IDENTITY.displayName;
      pushUnique(cu);
    }
    local.forEach(pushUnique);
    remotePlayersCache.forEach(pushUnique);
    return out;
  }

  function findPlayerByQuery(q) {
    const raw = String(q || "").trim();
    if (!raw) return null;
    const low = raw.toLowerCase().replace(/^@/, "");
    const num = /^\d+$/.test(raw) ? Number(raw) : null;
    const all = getAllPlayers();

    // 1. Aniq Game ID / Telegram ID / id mosligi
    if (num !== null) {
      const exactId = all.find(function (p) {
        return (
          Number(p.pid) === num ||
          Number(p.telegramId || p.telegram_id || p.tgId) === num ||
          Number(p.id) === num
        );
      });
      if (exactId) return exactId;
    }

    // 2. Aniq username yoki ism mosligi
    const exactName = all.find(function (p) {
      return (
        String(p.name || "").toLowerCase() === low ||
        String(p.username || "").replace(/^@/, "").toLowerCase() === low
      );
    });
    if (exactName) return exactName;

    // 3. Qisman moslik
    return all.find(function (p) {
      return (
        String(p.name || "").toLowerCase().includes(low) ||
        String(p.pid || "").includes(low) ||
        String(p.telegramId || "").includes(low)
      );
    }) || null;
  }

  function getPlayerKey(p) {
    if (!p) return "";
    return String(p.pid != null ? p.pid : (p.id != null ? p.id : p.name));
  }

  function saveOverride(p, fieldsObj) {
    if (!p) return;
    const key = getPlayerKey(p);
    if (!ADMIN_DATA.playerOverrides[key]) ADMIN_DATA.playerOverrides[key] = {};
    Object.assign(ADMIN_DATA.playerOverrides[key], fieldsObj);
    if (p.name) {
      ADMIN_DATA.playerOverrides[String(p.name)] = Object.assign(
        ADMIN_DATA.playerOverrides[String(p.name)] || {},
        fieldsObj
      );
    }
    saveData();
  }

  function refreshGameUI() {
    try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
    try { if (typeof window.syncBalanceUI === "function") window.syncBalanceUI(); } catch (_) {}
    try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
    try { if (typeof window.renderTopNav === "function") window.renderTopNav(); } catch (_) {}
    try { if (typeof renderPlayers === "function") renderPlayers(); } catch (_) {}
    try { if (typeof window.renderPlayers === "function") window.renderPlayers(); } catch (_) {}
    try { if (typeof renderChat === "function") renderChat(); } catch (_) {}
    try { if (typeof window.renderChat === "function") window.renderChat(); } catch (_) {}

    // Agar profil oynasi ochiq bo'lsa, uni ham yangilash
    const gs = getGameState();
    const pm = document.getElementById("profile-modal");
    if (pm && !pm.classList.contains("hidden") && gs.activeProfileName) {
      const rec = findPlayerByQuery(gs.activeProfileName);
      if (rec) {
        const vipEl = document.getElementById("modal-vip-badge");
        const topEl = document.getElementById("modal-top-badge");
        const nameEl = document.getElementById("modal-name");
        const lvlEl = document.getElementById("modal-level");
        const cntEl = document.getElementById("modal-country");
        const bioEl = document.getElementById("modal-bio");
        const quoteEl = document.getElementById("modal-quote");
        if (vipEl) vipEl.classList.toggle("hidden", !rec.vip);
        if (topEl) topEl.classList.toggle("hidden", !rec.top);
        if (nameEl) nameEl.textContent = rec.name;
        if (lvlEl) lvlEl.textContent = "Level: " + (rec.level || 1);
        if (cntEl) cntEl.textContent = "🌍 " + (rec.country || "O'zbekiston");
        if (bioEl) bioEl.textContent = rec.bio || "";
        if (quoteEl) quoteEl.textContent = rec.quote || "";
      }
    }
  }

  function postChatAnnouncement(text, type) {
    const prefixMap = {
      info: "🛡️ [ADMIN]: ",
      congrats: "🎉 [TABRIK]: ",
      warn: "⚠️ [OGOHLANTIRISH]: ",
      promo: "🔥 [AKSIYA]: "
    };
    const finalMsg = (prefixMap[type] || prefixMap.info) + String(text || "").trim();

    try {
      if (typeof addChatMessage === "function") {
        addChatMessage({ text: finalMsg, isSystem: true });
      } else if (typeof window.addChatMessage === "function") {
        window.addChatMessage({ text: finalMsg, isSystem: true });
      }
    } catch (_) {}

    ADMIN_DATA.broadcastHistory.unshift({
      id: "br_" + Date.now(),
      time: nowFull(),
      type: type || "info",
      text: String(text || "").trim()
    });
    if (ADMIN_DATA.broadcastHistory.length > 25) {
      ADMIN_DATA.broadcastHistory = ADMIN_DATA.broadcastHistory.slice(0, 25);
    }
    saveData("E'lon yuborildi: " + String(text || "").slice(0, 40));
    sendBroadcastToSupabase(finalMsg, type || "info");
  }

  /* =====================================================================
   * 7. XABARNOMA TOAST VA INLINE TASDIQLASH
   * ===================================================================== */
  function toast(msg, kind) {
    // Agar admin panel ochiq bo'lsa, ichki toast ko'rsatamiz
    const inner = document.getElementById("sa-toast");
    if (inner) {
      inner.textContent = String(msg || "");
      inner.className = "sa-toast show " + (kind === "err" ? "err" : kind === "warn" ? "warn" : "ok");
      clearTimeout(UI_STATE.toastTimer);
      UI_STATE.toastTimer = setTimeout(function () {
        if (inner) inner.classList.remove("show");
      }, 2800);
    }
    try {
      if (typeof showToast === "function") showToast(msg);
      else if (typeof window.showToast === "function") window.showToast(msg);
    } catch (_) {}
  }

  /* =====================================================================
   * 8. AMALLAR: BON, VIP, TOP, BLOK, TAHRIRLASH, BARABAN, LIGA
   * ===================================================================== */
  async function modifyPlayerBon(targetRec, mode, amount, announce, customText) {
    if (!targetRec) {
      toast("O'yinchi topilmadi! ID yoki nikni tekshiring.", "err");
      return false;
    }
    const amt = Math.floor(Number(amount) || 0);
    if (amt < 0 || (mode !== "set" && amt === 0)) {
      toast("To'g'ri Bon miqdorini kiriting!", "warn");
      return false;
    }

    const oldBal = getBal(targetRec);
    let newBal = oldBal;
    if (mode === "add") newBal = oldBal + amt;
    else if (mode === "sub") newBal = Math.max(0, oldBal - amt);
    else if (mode === "set") newBal = amt;

    setBal(targetRec, newBal);
    const gs = getGameState();
    const isSelf =
      targetRec === gs.currentUser ||
      Number(targetRec.pid) === ADMIN_IDENTITY.gameId ||
      Number(targetRec.telegramId) === ADMIN_IDENTITY.telegramId;
    if (isSelf && gs.currentUser) {
      setBal(gs.currentUser, newBal);
    }

    saveOverride(targetRec, { bon: newBal, hearts: newBal });
    const sbRes = await syncPlayerToSupabase(targetRec, { bon: newBal, hearts: newBal });

    const sign = mode === "add" ? "+" + fmtNum(amt) : mode === "sub" ? "-" + fmtNum(amt) : "=" + fmtNum(newBal);
    addLog(targetRec.name + " (ID " + (targetRec.pid || targetRec.id) + ") Bon: " + sign + " → " + fmtNum(newBal));

    if (announce) {
      const note = customText && customText.trim()
        ? customText.trim()
        : (targetRec.name + " ga " + fmtNum(amt) + " Bon sovg'a qilindi! Tabriklaymiz!");
      postChatAnnouncement(note, "congrats");
    }

    refreshGameUI();
    toast(
      "✅ " + targetRec.name + ": " + fmtNum(newBal) + " Bon" +
      (sbRes.ok ? " (Supabase ✓)" : ""),
      "ok"
    );
    return true;
  }

  async function setPlayerVip(targetRec, days) {
    if (!targetRec) return;
    const gs = getGameState();
    const isSelf = targetRec === gs.currentUser || Number(targetRec.pid) === ADMIN_IDENTITY.gameId;

    if (days === 0) {
      targetRec.vip = false;
      targetRec.vipExpiresAt = 0;
      if (isSelf && gs.currentUser) {
        gs.currentUser.vip = false;
        gs.currentUser.hasPaidSeason = false;
      }
      saveOverride(targetRec, { vip: false, vipExpiresAt: 0 });
      await syncPlayerToSupabase(targetRec, { vip: false });
      addLog(targetRec.name + " VIP o'chirildi");
      toast("VIP o'chirildi: " + targetRec.name, "warn");
    } else {
      const exp = days === -1 ? 0 : Date.now() + days * DAY_MS;
      targetRec.vip = true;
      targetRec.vipExpiresAt = exp;
      targetRec.hasPaidSeason = true;
      if (isSelf && gs.currentUser) {
        gs.currentUser.vip = true;
        gs.currentUser.hasPaidSeason = true;
        gs.currentUser.vipExpiresAt = exp;
      }
      saveOverride(targetRec, { vip: true, vipExpiresAt: exp, hasPaidSeason: true });
      await syncPlayerToSupabase(targetRec, { vip: true });
      const label = days === -1 ? "Doimiy VIP" : (days + " kunlik VIP");
      addLog(targetRec.name + " ga " + label + " berildi");
      postChatAnnouncement(targetRec.name + " ga 👑 " + label + " faollashtirildi! Tabriklaymiz!", "congrats");
      toast("👑 " + targetRec.name + ": " + label, "ok");
    }
    refreshGameUI();
  }

  async function togglePlayerTop(targetRec) {
    if (!targetRec) return;
    const next = !Boolean(targetRec.top);
    targetRec.top = next;
    const gs = getGameState();
    if (targetRec === gs.currentUser || Number(targetRec.pid) === ADMIN_IDENTITY.gameId) {
      gs.currentUser.top = next;
    }
    saveOverride(targetRec, { top: next });
    await syncPlayerToSupabase(targetRec, { top: next });
    addLog(targetRec.name + " TOP: " + (next ? "Yoqildi" : "O'chirildi"));
    toast((next ? "🔥 TOP yoqildi: " : "TOP o'chirildi: ") + targetRec.name, next ? "ok" : "warn");
    refreshGameUI();
  }

  async function togglePlayerBlockAdmin(targetRec) {
    if (!targetRec) return;
    if (Number(targetRec.pid) === ADMIN_IDENTITY.gameId || Number(targetRec.telegramId) === ADMIN_IDENTITY.telegramId) {
      toast("Admin (ID 1) ni bloklab bo'lmaydi!", "err");
      return;
    }
    const next = !Boolean(targetRec.isBlocked);
    targetRec.isBlocked = next;
    saveOverride(targetRec, { isBlocked: next });
    await syncPlayerToSupabase(targetRec, { isBlocked: next });
    addLog(targetRec.name + (next ? " bloklandi" : " blokdan chiqarildi"));
    toast((next ? "🚫 Bloklandi: " : "✅ Blokdan ochildi: ") + targetRec.name, next ? "warn" : "ok");
    refreshGameUI();
  }

  function kickPlayerAdmin(targetRec) {
    if (!targetRec) return;
    if (Number(targetRec.pid) === ADMIN_IDENTITY.gameId || Number(targetRec.telegramId) === ADMIN_IDENTITY.telegramId) {
      toast("Admin (ID 1) ni chiqarib bo'lmaydi!", "err");
      return;
    }
    postChatAnnouncement("🚪 " + targetRec.name + " admin tomonidan stoldan chiqarildi.", "warn");
    addLog(targetRec.name + " stoldan chiqarildi");
    toast("🚪 " + targetRec.name + " chiqarildi", "ok");
  }

  function distributeDailyLeagueRewards() {
    const all = getAllPlayers().slice().sort(function (a, b) {
      return (Number(b.wins || b.likes555 || 0) - Number(a.wins || a.likes555 || 0));
    });
    const top15 = all.slice(0, 15);
    const rewards = ADMIN_DATA.dailyLeague.rewards || [];
    let totalPaid = 0;

    top15.forEach(function (p, i) {
      const prize = Number(rewards[i]) || 0;
      if (prize > 0) {
        const nextBal = getBal(p) + prize;
        setBal(p, nextBal);
        saveOverride(p, { bon: nextBal, hearts: nextBal });
        syncPlayerToSupabase(p, { bon: nextBal, hearts: nextBal });
        totalPaid += prize;
      }
    });

    const summary =
      "🏆 24 soatlik Kunlik Liga yakunlandi! TOP-" + top15.length +
      " o'yinchiga jami " + fmtNum(totalPaid) + " Bon mukofot berildi!";
    postChatAnnouncement(summary, "congrats");
    addLog("Kunlik Liga mukofotlari tarqatildi (" + top15.length + " kishi, " + fmtNum(totalPaid) + " Bon)");
    refreshGameUI();
    toast("✅ TOP-" + top15.length + " ga " + fmtNum(totalPaid) + " Bon berildi!", "ok");
  }

  function testBarabanSpin() {
    const prizes = ADMIN_DATA.barabanPrizes;
    if (!prizes.length) {
      toast("Barabanda sovrinlar yo'q!", "err");
      return;
    }
    const jpChance = Math.max(0, Math.min(100, Number(ADMIN_DATA.economy.jackpotChancePercent) || 1));
    const jpPrize = prizes.find(function (p) { return p.type === "jackpot"; });
    let picked;
    if (jpPrize && Math.random() * 100 < jpChance) {
      picked = jpPrize;
      ADMIN_DATA.economy.lastJackpotWinner = ADMIN_IDENTITY.displayName + " (sinov)";
      ADMIN_DATA.economy.lastJackpotAt = nowFull();
      saveData("Baraban JEKPOT sinovi: " + jpPrize.label);
    } else {
      const regulars = prizes.filter(function (p) { return p.type !== "jackpot"; });
      const pool = regulars.length ? regulars : prizes;
      picked = pool[Math.floor(Math.random() * pool.length)];
    }
    UI_STATE.testWheelResult = "🎲 Natija: " + picked.label + " (" + picked.type + ", miqdor: " + picked.amount + ")";
    toast(UI_STATE.testWheelResult, "ok");
    renderPanel();
  }

  /* =====================================================================
   * 9. CSS STILLAR (Tailwind bo'lmasa ham mukammal ko'rinish)
   * ===================================================================== */
  function injectStyles() {
    if (document.getElementById("shisha-admin-styles")) return;
    const css = `
      #shisha-admin-fab {
        position: fixed;
        left: 12px;
        bottom: 76px;
        z-index: 9970;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        border-radius: 999px;
        border: 1.5px solid rgba(251, 191, 36, 0.8);
        background: linear-gradient(135deg, #1e1b4b 0%, #7c2d12 100%);
        color: #fef3c7;
        font-family: Inter, system-ui, -apple-system, sans-serif;
        font-size: 12px;
        font-weight: 800;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55), 0 0 12px rgba(245, 158, 11, 0.35);
        cursor: pointer;
        touch-action: manipulation;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      #shisha-admin-fab:active { transform: scale(0.94); }
      #shisha-admin-overlay {
        position: fixed;
        inset: 0;
        z-index: 9990;
        background: rgba(2, 6, 23, 0.86);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
        font-family: Inter, system-ui, -apple-system, sans-serif;
        color: #f8fafc;
        box-sizing: border-box;
      }
      #shisha-admin-overlay.open { display: flex; }
      #shisha-admin-overlay *, #shisha-admin-overlay *::before, #shisha-admin-overlay *::after {
        box-sizing: border-box;
      }
      .sa-dialog {
        width: 100%;
        max-width: 440px;
        height: min(92dvh, 820px);
        display: flex;
        flex-direction: column;
        background: linear-gradient(170deg, #111827 0%, #1e1b4b 55%, #0f172a 100%);
        border: 1.5px solid rgba(251, 191, 36, 0.45);
        border-radius: 22px;
        overflow: hidden;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85);
        position: relative;
      }
      .sa-header {
        padding: 12px 14px;
        background: rgba(0, 0, 0, 0.48);
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-shrink: 0;
      }
      .sa-head-info { min-width: 0; flex: 1; }
      .sa-head-title {
        font-size: 14px;
        font-weight: 800;
        color: #fef3c7;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .sa-head-sub {
        font-size: 10.5px;
        color: #cbd5e1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 2px;
      }
      .sa-status-pill {
        display: inline-block;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 800;
        border: 1px solid rgba(255,255,255,0.2);
      }
      .sa-status-pill.ok { background: rgba(16, 185, 129, 0.22); color: #6ee7b7; border-color: rgba(52, 211, 153, 0.5); }
      .sa-status-pill.warn { background: rgba(245, 158, 11, 0.2); color: #fde68a; border-color: rgba(251, 191, 36, 0.45); }
      .sa-close-btn {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        font-size: 16px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
      }
      .sa-close-btn:active { background: #e11d48; transform: scale(0.92); }
      .sa-tabs {
        display: flex;
        gap: 6px;
        padding: 8px 10px;
        background: rgba(0, 0, 0, 0.3);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        overflow-x: auto;
        flex-shrink: 0;
        -webkit-overflow-scrolling: touch;
      }
      .sa-tabs::-webkit-scrollbar { height: 3px; }
      .sa-tabs::-webkit-scrollbar-thumb { background: rgba(236, 72, 153, 0.5); border-radius: 99px; }
      .sa-tab {
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0;
        padding: 7px 11px;
        border-radius: 12px;
        font-size: 11px;
        font-weight: 700;
        white-space: nowrap;
        cursor: pointer;
        touch-action: manipulation;
      }
      .sa-tab.active {
        background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%);
        border-color: #f9a8d4;
        color: #fff;
        box-shadow: 0 4px 12px rgba(236, 72, 153, 0.35);
      }
      .sa-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px;
        padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
        -webkit-overflow-scrolling: touch;
      }
      .sa-body::-webkit-scrollbar { width: 4px; }
      .sa-body::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.55); border-radius: 99px; }
      .sa-card {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.13);
        border-radius: 15px;
        padding: 11px;
        margin-bottom: 10px;
      }
      .sa-card-title {
        font-size: 12px;
        font-weight: 800;
        color: #fbcfe8;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .sa-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
      .sa-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
      .sa-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; }
      .sa-kpi {
        background: rgba(0, 0, 0, 0.32);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 12px;
        padding: 9px 8px;
        text-align: center;
      }
      .sa-kpi-num { font-size: 16px; font-weight: 800; color: #fff; }
      .sa-kpi-lbl { font-size: 10px; color: #94a3b8; margin-top: 2px; font-weight: 600; }
      .sa-label {
        display: block;
        font-size: 10.5px;
        font-weight: 700;
        color: #cbd5e1;
        margin-bottom: 4px;
      }
      .sa-input, .sa-select, .sa-textarea {
        width: 100%;
        background: rgba(2, 6, 23, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #fff;
        border-radius: 10px;
        padding: 8px 10px;
        font-size: 13px;
        font-family: inherit;
        outline: none;
        min-height: 38px;
      }
      .sa-textarea { min-height: 68px; resize: vertical; }
      .sa-input:focus, .sa-select:focus, .sa-textarea:focus {
        border-color: #f472b6;
        box-shadow: 0 0 0 2px rgba(244, 114, 182, 0.25);
      }
      .sa-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        min-height: 36px;
        padding: 7px 11px;
        border-radius: 11px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
        font-size: 11.5px;
        font-weight: 800;
        font-family: inherit;
        cursor: pointer;
        touch-action: manipulation;
        text-decoration: none;
      }
      .sa-btn:active { transform: scale(0.95); }
      .sa-btn-pink { background: linear-gradient(135deg, #ec4899, #8b5cf6); border-color: #f9a8d4; }
      .sa-btn-green { background: linear-gradient(135deg, #10b981, #0d9488); border-color: #6ee7b7; }
      .sa-btn-amber { background: linear-gradient(135deg, #f59e0b, #ea580c); border-color: #fde68a; }
      .sa-btn-red { background: linear-gradient(135deg, #ef4444, #be123c); border-color: #fda4af; }
      .sa-btn-blue { background: linear-gradient(135deg, #0ea5e9, #4f46e5); border-color: #7dd3fc; }
      .sa-btn-sm { min-height: 30px; padding: 4px 8px; font-size: 10.5px; border-radius: 9px; }
      .sa-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 7px;
      }
      .sa-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
      .sa-chip {
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 700;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0;
        cursor: pointer;
      }
      .sa-chip.active { background: rgba(236, 72, 153, 0.32); border-color: #f472b6; color: #fff; }
      .sa-badge {
        display: inline-block;
        padding: 1px 6px;
        border-radius: 6px;
        font-size: 9.5px;
        font-weight: 800;
      }
      .sa-badge-vip { background: rgba(245, 158, 11, 0.28); color: #fde68a; }
      .sa-badge-top { background: rgba(236, 72, 153, 0.28); color: #fbcfe8; }
      .sa-badge-ban { background: rgba(239, 68, 68, 0.3); color: #fecaca; }
      .sa-item {
        background: rgba(0, 0, 0, 0.28);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 8px;
        margin-bottom: 7px;
      }
      .sa-confirm-box {
        background: rgba(127, 29, 29, 0.65);
        border: 1px solid #fb7185;
        border-radius: 12px;
        padding: 9px;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11.5px;
        font-weight: 700;
      }
      .sa-toast {
        position: absolute;
        left: 50%;
        bottom: 16px;
        transform: translateX(-50%) translateY(16px);
        background: #0f172a;
        border: 1.5px solid #34d399;
        color: #fff;
        font-size: 11.5px;
        font-weight: 800;
        padding: 8px 14px;
        border-radius: 999px;
        max-width: 92%;
        text-align: center;
        opacity: 0;
        pointer-events: none;
        transition: all 0.22s ease;
        z-index: 50;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.65);
      }
      .sa-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
      .sa-toast.warn { border-color: #fbbf24; color: #fef3c7; }
      .sa-toast.err { border-color: #fb7185; color: #fecdd3; }
      .sa-muted { font-size: 10.5px; color: #94a3b8; }
      .sa-mb6 { margin-bottom: 6px; }
      .sa-mb8 { margin-bottom: 8px; }
      .sa-mt6 { margin-top: 6px; }
      .sa-mt8 { margin-top: 8px; }
      .sa-log-row {
        font-size: 10.5px;
        padding: 4px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        display: flex;
        gap: 6px;
      }
      .sa-log-time { color: #94a3b8; flex-shrink: 0; font-family: monospace; }
      #sa-maintenance-banner {
        position: fixed;
        inset: 0;
        z-index: 9985;
        background: rgba(15, 23, 42, 0.96);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        text-align: center;
        color: #f8fafc;
        font-family: Inter, system-ui, sans-serif;
      }
      .sa-maint-box {
        max-width: 340px;
        padding: 24px;
        border-radius: 20px;
        border: 1px solid rgba(244, 114, 182, 0.4);
        background: rgba(30, 27, 75, 0.85);
      }
    `;
    const styleEl = document.createElement("style");
    styleEl.id = "shisha-admin-styles";
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }

  /* =====================================================================
   * 10. BO'LIMLARNI RENDER QILISH (8 TA TO'LIQ ISHLAYDIGAN TAB)
   * ===================================================================== */
  const TABS = [
    { id: "dashboard", label: "🏠 Bosh" },
    { id: "bon", label: "💰 Bon" },
    { id: "broadcast", label: "📣 E'lon" },
    { id: "players", label: "👥 O'yinchilar" },
    { id: "packages", label: "👑 VIP/Paket" },
    { id: "gifts", label: "😊 Smayl/Sovg'a" },
    { id: "wheel", label: "🎡 Baraban/Liga" },
    { id: "system", label: "⚙️ Tizim" }
  ];

  function renderConfirmBar() {
    const c = UI_STATE.pendingConfirm;
    if (!c) return "";
    return (
      '<div class="sa-confirm-box">' +
      '<span>' + escHtml(c.message) + '</span>' +
      '<div style="display:flex;gap:5px;flex-shrink:0;">' +
      '<button type="button" class="sa-btn sa-btn-red sa-btn-sm" data-sa-action="confirm-yes">Ha</button>' +
      '<button type="button" class="sa-btn sa-btn-sm" data-sa-action="confirm-no">Yo\'q</button>' +
      '</div></div>'
    );
  }

  function renderDashboardTab() {
    const all = getAllPlayers();
    const gs = getGameState();
    const cu = gs.currentUser || {};
    const totalBon = all.reduce(function (s, p) { return s + getBal(p); }, 0);
    const vipCount = all.filter(function (p) { return p.vip; }).length;
    const topCount = all.filter(function (p) { return p.top; }).length;
    const banCount = all.filter(function (p) { return p.isBlocked; }).length;

    const logsHtml = ADMIN_DATA.actionLogs.length
      ? ADMIN_DATA.actionLogs.slice(0, 10).map(function (l) {
          return '<div class="sa-log-row"><span class="sa-log-time">' + escHtml(l.time) + '</span><span>' + escHtml(l.text) + '</span></div>';
        }).join("")
      : '<div class="sa-muted">Hozircha amallar tarixi yo\'q.</div>';

    return (
      '<div class="sa-card">' +
        '<div class="sa-card-title"><span>👑 Admin ma\'lumoti</span><span class="sa-badge sa-badge-vip">ID: ' + ADMIN_IDENTITY.gameId + '</span></div>' +
        '<div style="font-size:12px;line-height:1.55;">' +
          '<div><b>Ism:</b> ' + escHtml(ADMIN_IDENTITY.displayName) + '</div>' +
          '<div><b>Telegram:</b> <a href="' + ADMIN_IDENTITY.telegramUrl + '" target="_blank" rel="noopener" style="color:#f472b6;font-weight:800;">' + ADMIN_IDENTITY.usernameHandle + '</a></div>' +
          '<div><b>Telegram ID:</b> <code style="color:#fde68a;">' + ADMIN_IDENTITY.telegramId + '</code></div>' +
          '<div><b>O\'z balansingiz:</b> <span style="color:#6ee7b7;font-weight:800;">' + fmtNum(getBal(cu)) + ' Bon</span> • 🎟 ' + fmtNum(cu.barabanSpins || 0) + ' chipta</div>' +
        '</div>' +
      '</div>' +

      '<div class="sa-grid-3 sa-mb8">' +
        '<div class="sa-kpi"><div class="sa-kpi-num">' + all.length + '</div><div class="sa-kpi-lbl">O\'yinchilar</div></div>' +
        '<div class="sa-kpi"><div class="sa-kpi-num" style="color:#f9a8d4;">' + fmtNum(totalBon) + '</div><div class="sa-kpi-lbl">Jami Bon</div></div>' +
        '<div class="sa-kpi"><div class="sa-kpi-num" style="color:#fde68a;">' + vipCount + '</div><div class="sa-kpi-lbl">VIP lar</div></div>' +
        '<div class="sa-kpi"><div class="sa-kpi-num" style="color:#7dd3fc;">' + topCount + '</div><div class="sa-kpi-lbl">TOP lar</div></div>' +
        '<div class="sa-kpi"><div class="sa-kpi-num" style="color:#fca5a5;">' + banCount + '</div><div class="sa-kpi-lbl">Bloklangan</div></div>' +
        '<div class="sa-kpi"><div class="sa-kpi-num" style="color:#6ee7b7;">' + ADMIN_DATA.privateTables.length + '</div><div class="sa-kpi-lbl">Shaxsiy stol</div></div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">⚡ O\'zimga tezkor boshqaruv (ID 1)</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<button type="button" class="sa-btn sa-btn-pink" data-sa-action="self-add-bon" data-amount="1000">+1 000 Bon</button>' +
          '<button type="button" class="sa-btn sa-btn-pink" data-sa-action="self-add-bon" data-amount="10000">+10 000 Bon</button>' +
          '<button type="button" class="sa-btn sa-btn-amber" data-sa-action="self-add-bon" data-amount="100000">+100 000 Bon</button>' +
          '<button type="button" class="sa-btn sa-btn-blue" data-sa-action="self-add-spins" data-amount="50">🎟 +50 Chipta</button>' +
        '</div>' +
        '<div class="sa-grid-3">' +
          '<button type="button" class="sa-btn sa-btn-sm ' + (cu.vip ? 'sa-btn-amber' : '') + '" data-sa-action="self-toggle-vip">' + (cu.vip ? '👑 VIP ✓' : '👑 VIP Yoq') + '</button>' +
          '<button type="button" class="sa-btn sa-btn-sm ' + (cu.top ? 'sa-btn-pink' : '') + '" data-sa-action="self-toggle-top">' + (cu.top ? '🔥 TOP ✓' : '🔥 TOP Yoq') + '</button>' +
          '<button type="button" class="sa-btn sa-btn-sm sa-btn-green" data-sa-action="self-edit-profile">✏️ Profil</button>' +
        '</div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title"><span>📋 Oxirgi amallar</span><button type="button" class="sa-btn sa-btn-sm" data-sa-action="clear-logs">Tozalash</button></div>' +
        logsHtml +
      '</div>'
    );
  }

  function renderBonTab() {
    const all = getAllPlayers();
    const gs = getGameState();
    const cu = gs.currentUser || {};
    const options = all.map(function (p) {
      const idLbl = p.pid || p.id || "";
      const sel = UI_STATE.selectedBonTarget === String(idLbl) ? " selected" : "";
      return '<option value="' + escHtml(idLbl) + '"' + sel + '>' + escHtml(p.name) + ' (ID: ' + escHtml(idLbl) + ' • ' + fmtNum(getBal(p)) + ' Bon)</option>';
    }).join("");

    return (
      '<div class="sa-card">' +
        '<div class="sa-card-title"><span>🎯 ID / Nik bo\'yicha Bon berish &amp; ayirish</span></div>' +
        '<label class="sa-label">Ro\'yxatdan tanlang:</label>' +
        '<select id="sa-bon-select" class="sa-select sa-mb6" data-sa-change="bon-select">' +
          '<option value="">— O\'yinchi tanlash —</option>' + options +
        '</select>' +
        '<label class="sa-label">Yoki ID / TG ID / Nik kiriting:</label>' +
        '<input id="sa-bon-target" class="sa-input sa-mb6" type="text" value="' + escHtml(UI_STATE.selectedBonTarget) + '" placeholder="Masalan: 1, 788, 7695625048 yoki Malika">' +
        '<label class="sa-label">Bon miqdori:</label>' +
        '<input id="sa-bon-amount" class="sa-input sa-mb6" type="number" min="0" value="1000" placeholder="1000">' +
        '<div class="sa-grid-3 sa-mb6">' +
          '<button type="button" class="sa-btn sa-btn-sm" data-sa-action="bon-preset" data-amount="100">100</button>' +
          '<button type="button" class="sa-btn sa-btn-sm" data-sa-action="bon-preset" data-amount="500">500</button>' +
          '<button type="button" class="sa-btn sa-btn-sm" data-sa-action="bon-preset" data-amount="1000">1 000</button>' +
          '<button type="button" class="sa-btn sa-btn-sm" data-sa-action="bon-preset" data-amount="5000">5 000</button>' +
          '<button type="button" class="sa-btn sa-btn-sm" data-sa-action="bon-preset" data-amount="10000">10 000</button>' +
          '<button type="button" class="sa-btn sa-btn-sm" data-sa-action="bon-preset" data-amount="50000">50 000</button>' +
        '</div>' +
        '<label style="display:flex;align-items:center;gap:6px;font-size:11.5px;margin-bottom:6px;cursor:pointer;">' +
          '<input id="sa-bon-announce" type="checkbox" checked> <span>Hammaga tabrik e\'loni chiqarilsin</span>' +
        '</label>' +
        '<input id="sa-bon-note" class="sa-input sa-mb8" type="text" maxlength="120" placeholder="Ixtiyoriy tabrik matni (bo\'sh qolsa avto)...">' +
        '<div class="sa-grid-3">' +
          '<button type="button" class="sa-btn sa-btn-green" data-sa-action="bon-apply" data-mode="add">➕ Qo\'shish</button>' +
          '<button type="button" class="sa-btn sa-btn-red" data-sa-action="bon-apply" data-mode="sub">➖ Ayirish</button>' +
          '<button type="button" class="sa-btn sa-btn-amber" data-sa-action="bon-apply" data-mode="set">🎯 O\'rnatish</button>' +
        '</div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title"><span>👑 O\'zimga Bon / Chipta</span><span class="sa-muted">' + fmtNum(getBal(cu)) + ' Bon</span></div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<input id="sa-self-bon-input" class="sa-input" type="number" min="1" value="5000" placeholder="Miqdor">' +
          '<button type="button" class="sa-btn sa-btn-pink" data-sa-action="self-bon-custom-add">➕ O\'zimga qo\'shish</button>' +
        '</div>' +
        '<div class="sa-grid-2">' +
          '<button type="button" class="sa-btn sa-btn-red sa-btn-sm" data-sa-action="self-bon-custom-sub">➖ O\'zimdan ayirish</button>' +
          '<button type="button" class="sa-btn sa-btn-blue sa-btn-sm" data-sa-action="self-add-spins" data-amount="20">🎟 +20 Chipta</button>' +
        '</div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">🎁 Hamma onlayn o\'yinchilarga Bon tarqatish</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<input id="sa-mass-bon-amount" class="sa-input" type="number" min="1" value="100" placeholder="Har biriga Bon">' +
          '<button type="button" class="sa-btn sa-btn-amber" data-sa-action="mass-bon-confirm">🎁 Hammaga berish</button>' +
        '</div>' +
        '<input id="sa-mass-bon-note" class="sa-input" type="text" placeholder="Tabrik xabari (ixtiyoriy)">' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">⚙️ Boshlang\'ich Bonus, Limit &amp; Qulf Narxlari</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<div><label class="sa-label">Boshlang\'ich Bon</label><input id="sa-eco-start" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.startBonus) + '"></div>' +
          '<div><label class="sa-label">Kunlik o\'tkazma limit</label><input id="sa-eco-limit" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.dailyBonLimit) + '"></div>' +
          '<div><label class="sa-label">Chipta paket (soni)</label><input id="sa-eco-spins" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.spinExchangeSpins) + '"></div>' +
          '<div><label class="sa-label">Chipta paket narxi (Bon)</label><input id="sa-eco-scost" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.spinExchangeCost) + '"></div>' +
          '<div><label class="sa-label">Uxaj qulf narxi</label><input id="sa-eco-uxaj" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.uxajLockPrice) + '"></div>' +
          '<div><label class="sa-label">O\'pish yopish narxi</label><input id="sa-eco-kiss" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.kissBlockPrice) + '"></div>' +
        '</div>' +
        '<button type="button" class="sa-btn sa-btn-green" style="width:100%;" data-sa-action="save-economy">💾 Sozlamalarni saqlash</button>' +
      '</div>'
    );
  }

  function renderBroadcastTab() {
    const templates = [
      { label: "🎉 Bon tabrik", type: "congrats", text: "Tabriklaymiz! Admin tomonidan sovg'a Bon tarqatildi!" },
      { label: "🎡 Jekpot", type: "promo", text: "Barabanda 1 000 Bon Jekpot o'ynalmoqda! Omadingizni sinang!" },
      { label: "👑 VIP", type: "info", text: "VIP obuna va Bon paketlar uchun @Jm_1415 ga murojaat qiling!" },
      { label: "🏆 Liga", type: "info", text: "24 soatlik Kunlik Liga soat 23:59 da yakunlanadi. Faol bo'ling!" }
    ];

    const histHtml = ADMIN_DATA.broadcastHistory.length
      ? ADMIN_DATA.broadcastHistory.slice(0, 8).map(function (b) {
          return (
            '<div class="sa-item">' +
              '<div class="sa-row sa-mb6"><span class="sa-muted">' + escHtml(b.time) + ' • ' + escHtml(b.type) + '</span>' +
                '<div style="display:flex;gap:4px;">' +
                  '<button type="button" class="sa-btn sa-btn-sm sa-btn-blue" data-sa-action="resend-broadcast" data-id="' + escHtml(b.id) + '">↻ Qayta</button>' +
                  '<button type="button" class="sa-btn sa-btn-sm sa-btn-red" data-sa-action="delete-broadcast" data-id="' + escHtml(b.id) + '">✕</button>' +
                '</div>' +
              '</div>' +
              '<div style="font-size:11.5px;word-break:break-word;">' + escHtml(b.text) + '</div>' +
            '</div>'
          );
        }).join("")
      : '<div class="sa-muted">Hali e\'lonlar yuborilmagan.</div>';

    return (
      '<div class="sa-card">' +
        '<div class="sa-card-title">📣 Hammaga Jonli E\'lon / Tabrik</div>' +
        '<div class="sa-wrap sa-mb6">' +
          ['info', 'congrats', 'promo', 'warn'].map(function (t) {
            const lbl = { info: "📣 Oddiy", congrats: "🎉 Tabrik", promo: "🔥 Aksiya", warn: "⚠️ Ogohlantirish" }[t];
            return '<button type="button" class="sa-chip ' + (UI_STATE.broadcastType === t ? "active" : "") + '" data-sa-action="set-btype" data-type="' + t + '">' + lbl + '</button>';
          }).join("") +
        '</div>' +
        '<textarea id="sa-broadcast-text" class="sa-textarea sa-mb6" maxlength="200" placeholder="Xabar yoki tabrik matnini yozing...">' + escHtml(UI_STATE.broadcastDraft) + '</textarea>' +
        '<div class="sa-wrap sa-mb8">' +
          templates.map(function (tp, idx) {
            return '<button type="button" class="sa-chip" data-sa-action="use-template" data-idx="' + idx + '">' + escHtml(tp.label) + '</button>';
          }).join("") +
        '</div>' +
        '<div class="sa-grid-2">' +
          '<button type="button" class="sa-btn sa-btn-pink" data-sa-action="send-broadcast">🚀 Yuborish</button>' +
          '<button type="button" class="sa-btn sa-btn-red" data-sa-action="clear-chat-confirm">🧹 Chatni tozalash</button>' +
        '</div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">📜 E\'lonlar tarixi</div>' +
        histHtml +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">📰 Yangiliklar &amp; Qoidalar (☰ bo\'limi)</div>' +
        '<label class="sa-label">Yangiliklar (har qatorda bitta):</label>' +
        '<textarea id="sa-news-text" class="sa-textarea sa-mb6">' + escHtml((ADMIN_DATA.content.news || []).join("\n")) + '</textarea>' +
        '<label class="sa-label">H/K (Qoidalar):</label>' +
        '<textarea id="sa-rules-text" class="sa-textarea sa-mb8">' + escHtml(ADMIN_DATA.content.rules || "") + '</textarea>' +
        '<button type="button" class="sa-btn sa-btn-green" style="width:100%;" data-sa-action="save-content">💾 Yangilik va qoidalarni saqlash</button>' +
      '</div>'
    );
  }

  function renderPlayerEditorCard(p) {
    const k = getPlayerKey(p);
    const m = p.stsMetrics || { kiss: 0, kissRank: 0, music: 0, musicRank: 0, smile: 0, smileRank: 0, kick: 0, kickRank: 0 };
    return (
      '<div class="sa-card" style="border-color:#fbbf24;">' +
        '<div class="sa-card-title"><span>✏️ Tahrirlash: ' + escHtml(p.name) + '</span><button type="button" class="sa-btn sa-btn-sm" data-sa-action="close-player-edit">Yopish</button></div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<div><label class="sa-label">Nik (Ism)</label><input id="sa-ep-name" class="sa-input" value="' + escHtml(p.name) + '"></div>' +
          '<div><label class="sa-label">Game ID (pid)</label><input id="sa-ep-pid" class="sa-input" type="number" value="' + escHtml(p.pid || p.id || 1) + '"></div>' +
          '<div><label class="sa-label">Telegram ID</label><input id="sa-ep-tgid" class="sa-input" type="number" value="' + escHtml(p.telegramId || "") + '"></div>' +
          '<div><label class="sa-label">Bon / Balans</label><input id="sa-ep-bon" class="sa-input" type="number" value="' + escHtml(getBal(p)) + '"></div>' +
          '<div><label class="sa-label">Level</label><input id="sa-ep-level" class="sa-input" type="number" value="' + escHtml(p.level || 1) + '"></div>' +
          '<div><label class="sa-label">I Love / Layk</label><input id="sa-ep-likes" class="sa-input" type="number" value="' + escHtml(p.likes555 || 0) + '"></div>' +
          '<div><label class="sa-label">Chiptalar</label><input id="sa-ep-spins" class="sa-input" type="number" value="' + escHtml(p.barabanSpins || 0) + '"></div>' +
          '<div><label class="sa-label">Davlat</label><input id="sa-ep-country" class="sa-input" value="' + escHtml(p.country || "O\'zbekiston") + '"></div>' +
          '<div><label class="sa-label">Status badge</label><input id="sa-ep-badge" class="sa-input" value="' + escHtml(p.statusBadge || "") + '"></div>' +
          '<div><label class="sa-label">Sovg\'alar soni</label><input id="sa-ep-gifts" class="sa-input" type="number" value="' + escHtml(p.gifts || 0) + '"></div>' +
        '</div>' +
        '<div class="sa-grid-4 sa-mb6">' +
          '<div><label class="sa-label">O\'pish</label><input id="sa-ep-kiss" class="sa-input" type="number" value="' + escHtml(m.kiss || 0) + '"></div>' +
          '<div><label class="sa-label">Muzika</label><input id="sa-ep-music" class="sa-input" type="number" value="' + escHtml(m.music || 0) + '"></div>' +
          '<div><label class="sa-label">Smayl</label><input id="sa-ep-smile" class="sa-input" type="number" value="' + escHtml(m.smile || 0) + '"></div>' +
          '<div><label class="sa-label">Uxaj</label><input id="sa-ep-kick" class="sa-input" type="number" value="' + escHtml(m.kick || 0) + '"></div>' +
        '</div>' +
        '<label class="sa-label">BIO / Status</label>' +
        '<input id="sa-ep-bio" class="sa-input sa-mb6" maxlength="100" value="' + escHtml(p.bio || "") + '">' +
        '<label class="sa-label">Iqtibos</label>' +
        '<input id="sa-ep-quote" class="sa-input sa-mb6" maxlength="120" value="' + escHtml(p.quote || "") + '">' +
        '<label class="sa-label">Avatar / Banner URL (ixtiyoriy)</label>' +
        '<input id="sa-ep-avatar" class="sa-input sa-mb8" value="' + escHtml(p.customAvatar || p.banner || "") + '">' +
        '<div class="sa-grid-3 sa-mb8">' +
          '<button type="button" class="sa-btn sa-btn-sm sa-btn-amber" data-sa-action="vip-set" data-key="' + escHtml(k) + '" data-days="7">VIP 7 kun</button>' +
          '<button type="button" class="sa-btn sa-btn-sm sa-btn-amber" data-sa-action="vip-set" data-key="' + escHtml(k) + '" data-days="30">VIP 30 kun</button>' +
          '<button type="button" class="sa-btn sa-btn-sm sa-btn-red" data-sa-action="vip-set" data-key="' + escHtml(k) + '" data-days="0">VIP O\'chir</button>' +
        '</div>' +
        '<button type="button" class="sa-btn sa-btn-green" style="width:100%;" data-sa-action="save-player-edit" data-key="' + escHtml(k) + '">💾 O\'zgarishlarni saqlash</button>' +
      '</div>'
    );
  }

  function renderPlayersTab() {
    let list = getAllPlayers();
    const q = UI_STATE.playerSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(function (p) {
        return (
          String(p.name || "").toLowerCase().includes(q) ||
          String(p.pid || "").includes(q) ||
          String(p.id || "").includes(q) ||
          String(p.telegramId || "").includes(q) ||
          String(p.country || "").toLowerCase().includes(q)
        );
      });
    }
    if (UI_STATE.playerFilter === "vip") list = list.filter(function (p) { return p.vip; });
    if (UI_STATE.playerFilter === "top") list = list.filter(function (p) { return p.top; });
    if (UI_STATE.playerFilter === "ban") list = list.filter(function (p) { return p.isBlocked; });

    const editRec = UI_STATE.editingPlayerKey
      ? getAllPlayers().find(function (p) { return getPlayerKey(p) === UI_STATE.editingPlayerKey; })
      : null;

    const rowsHtml = list.length
      ? list.map(function (p) {
          const k = getPlayerKey(p);
          return (
            '<div class="sa-item">' +
              '<div class="sa-row sa-mb6">' +
                '<div style="min-width:0;flex:1;">' +
                  '<div style="font-size:12.5px;font-weight:800;display:flex;align-items:center;gap:4px;flex-wrap:wrap;">' +
                    '<span>' + escHtml(p.emoji || "👤") + ' ' + escHtml(p.name) + '</span>' +
                    (p.vip ? '<span class="sa-badge sa-badge-vip">VIP</span>' : '') +
                    (p.top ? '<span class="sa-badge sa-badge-top">TOP</span>' : '') +
                    (p.isBlocked ? '<span class="sa-badge sa-badge-ban">BLOK</span>' : '') +
                  '</div>' +
                  '<div class="sa-muted">ID: ' + escHtml(p.pid || p.id) + (p.telegramId ? ' • TG: ' + escHtml(p.telegramId) : '') + ' • <b>' + fmtNum(getBal(p)) + ' Bon</b> • Lvl ' + (p.level || 1) + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="sa-wrap">' +
                '<button type="button" class="sa-btn sa-btn-sm sa-btn-blue" data-sa-action="open-player-edit" data-key="' + escHtml(k) + '">✏️ Tahrir</button>' +
                '<button type="button" class="sa-btn sa-btn-sm sa-btn-pink" data-sa-action="quick-bon-for" data-key="' + escHtml(k) + '">💰 Bon</button>' +
                '<button type="button" class="sa-btn sa-btn-sm ' + (p.vip ? 'sa-btn-amber' : '') + '" data-sa-action="vip-set" data-key="' + escHtml(k) + '" data-days="' + (p.vip ? 0 : 30) + '">' + (p.vip ? '👑 VIP ✓' : '👑 +VIP') + '</button>' +
                '<button type="button" class="sa-btn sa-btn-sm ' + (p.top ? 'sa-btn-pink' : '') + '" data-sa-action="toggle-top" data-key="' + escHtml(k) + '">' + (p.top ? '🔥 TOP ✓' : '🔥 TOP') + '</button>' +
                '<button type="button" class="sa-btn sa-btn-sm ' + (p.isBlocked ? 'sa-btn-green' : 'sa-btn-red') + '" data-sa-action="toggle-block" data-key="' + escHtml(k) + '">' + (p.isBlocked ? '✅ Ochish' : '🚫 Blok') + '</button>' +
                '<button type="button" class="sa-btn sa-btn-sm" data-sa-action="kick-player" data-key="' + escHtml(k) + '">🚪</button>' +
              '</div>' +
            '</div>'
          );
        }).join("")
      : '<div class="sa-muted">O\'yinchilar topilmadi.</div>';

    return (
      (editRec ? renderPlayerEditorCard(editRec) : "") +
      '<div class="sa-card">' +
        '<div class="sa-row sa-mb6">' +
          '<input id="sa-player-search" class="sa-input" type="text" value="' + escHtml(UI_STATE.playerSearch) + '" placeholder="🔍 Nik, ID, TG ID qidirish..." data-sa-input="player-search">' +
          '<button type="button" class="sa-btn sa-btn-blue" data-sa-action="reload-supabase" title="Supabase dan yuklash">🔄</button>' +
        '</div>' +
        '<div class="sa-wrap">' +
          [['all', 'Hammasi'], ['vip', '👑 VIP'], ['top', '🔥 TOP'], ['ban', '🚫 Blok']].map(function (f) {
            return '<button type="button" class="sa-chip ' + (UI_STATE.playerFilter === f[0] ? "active" : "") + '" data-sa-action="set-pfilter" data-filter="' + f[0] + '">' + f[1] + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="sa-card">' +
        '<div class="sa-card-title"><span>👥 Ro\'yxat (' + list.length + ')</span><button type="button" class="sa-btn sa-btn-sm sa-btn-green" data-sa-action="add-new-player-toggle">➕ Qo\'shish</button></div>' +
        rowsHtml +
      '</div>' +
      '<div class="sa-card">' +
        '<div class="sa-card-title">➕ Yangi o\'yinchi yaratish (test/manual)</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<input id="sa-np-name" class="sa-input" placeholder="Ismi (Nik)">' +
          '<input id="sa-np-pid" class="sa-input" type="number" placeholder="Game ID (mas. 1001)">' +
          '<input id="sa-np-tgid" class="sa-input" type="number" placeholder="Telegram ID (ixtiyoriy)">' +
          '<input id="sa-np-bon" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.startBonus) + '" placeholder="Boshlang\'ich Bon">' +
        '</div>' +
        '<button type="button" class="sa-btn sa-btn-green" style="width:100%;" data-sa-action="create-new-player">➕ O\'yinchi qo\'shish</button>' +
      '</div>'
    );
  }

  function renderPackagesTab() {
    const pkgHtml = ADMIN_DATA.packages.map(function (pkg, idx) {
      return (
        '<div class="sa-item">' +
          '<div class="sa-grid-3 sa-mb6">' +
            '<div><label class="sa-label">Bon</label><input class="sa-input" data-pkg-field="hearts" data-idx="' + idx + '" type="number" value="' + escHtml(pkg.hearts) + '"></div>' +
            '<div><label class="sa-label">Narxi</label><input class="sa-input" data-pkg-field="price" data-idx="' + idx + '" value="' + escHtml(pkg.price) + '"></div>' +
            '<div><label class="sa-label">Bonus</label><input class="sa-input" data-pkg-field="bonus" data-idx="' + idx + '" value="' + escHtml(pkg.bonus || "") + '"></div>' +
          '</div>' +
          '<div class="sa-row">' +
            '<span class="sa-muted">Paket #' + (idx + 1) + '</span>' +
            '<div style="display:flex;gap:5px;">' +
              '<button type="button" class="sa-btn sa-btn-sm sa-btn-green" data-sa-action="save-pkg" data-idx="' + idx + '">💾 Saqlash</button>' +
              '<button type="button" class="sa-btn sa-btn-sm sa-btn-red" data-sa-action="del-pkg" data-idx="' + idx + '">🗑</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="sa-card">' +
        '<div class="sa-card-title"><span>💎 Bon Paketlari (' + ADMIN_DATA.packages.length + ')</span></div>' +
        pkgHtml +
        '<div style="border-top:1px solid rgba(255,255,255,0.12);padding-top:8px;margin-top:8px;">' +
          '<div class="sa-label">➕ Yangi paket qo\'shish:</div>' +
          '<div class="sa-grid-3 sa-mb6">' +
            '<input id="sa-newpkg-hearts" class="sa-input" type="number" placeholder="Bon (1000)">' +
            '<input id="sa-newpkg-price" class="sa-input" placeholder="100 000 so\'m">' +
            '<input id="sa-newpkg-bonus" class="sa-input" placeholder="+100 bonus">' +
          '</div>' +
          '<button type="button" class="sa-btn sa-btn-pink" style="width:100%;" data-sa-action="add-pkg">➕ Paket qo\'shish</button>' +
        '</div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">👑 VIP Obuna &amp; Shaxsiy Stol Narxlari</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<div><label class="sa-label">VIP 7 kun (Bon)</label><input id="sa-vip7-bon" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.vip7PriceBon) + '"></div>' +
          '<div><label class="sa-label">VIP 7 kun (so\'m)</label><input id="sa-vip7-som" class="sa-input" value="' + escHtml(ADMIN_DATA.economy.vip7PriceSom) + '"></div>' +
          '<div><label class="sa-label">VIP 1 oy (Bon)</label><input id="sa-vip30-bon" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.vip30PriceBon) + '"></div>' +
          '<div><label class="sa-label">VIP 1 oy (so\'m)</label><input id="sa-vip30-som" class="sa-input" value="' + escHtml(ADMIN_DATA.economy.vip30PriceSom) + '"></div>' +
          '<div><label class="sa-label">Pullik Sezon (so\'m)</label><input id="sa-season-som" class="sa-input" value="' + escHtml(ADMIN_DATA.economy.paidSeasonPriceSom) + '"></div>' +
          '<div><label class="sa-label">Shaxsiy stol (Bon/oy)</label><input id="sa-table-price" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.privateTablePrice) + '"></div>' +
        '</div>' +
        '<button type="button" class="sa-btn sa-btn-green" style="width:100%;" data-sa-action="save-vip-prices">💾 Narxlarni saqlash</button>' +
      '</div>'
    );
  }

  function renderGiftsTab() {
    const smileHtml = ADMIN_DATA.smiles.map(function (s, idx) {
      return (
        '<div class="sa-item">' +
          '<div class="sa-grid-3 sa-mb6">' +
            '<input class="sa-input" data-smile-field="emoji" data-idx="' + idx + '" value="' + escHtml(s.emoji) + '" placeholder="😊">' +
            '<input class="sa-input" data-smile-field="name" data-idx="' + idx + '" value="' + escHtml(s.name) + '" placeholder="Nomi">' +
            '<input class="sa-input" data-smile-field="price" data-idx="' + idx + '" type="number" value="' + escHtml(s.price) + '" placeholder="Narxi">' +
          '</div>' +
          '<input class="sa-input sa-mb6" data-smile-field="gif" data-idx="' + idx + '" value="' + escHtml(s.gif || "") + '" placeholder="GIF havola (ixtiyoriy)">' +
          '<div class="sa-row">' +
            '<button type="button" class="sa-btn sa-btn-sm ' + (s.active ? "sa-btn-green" : "") + '" data-sa-action="toggle-smile" data-idx="' + idx + '">' + (s.active ? "✅ Faol" : "⏸ O'chiq") + '</button>' +
            '<div style="display:flex;gap:5px;">' +
              '<button type="button" class="sa-btn sa-btn-sm sa-btn-blue" data-sa-action="save-smile" data-idx="' + idx + '">💾</button>' +
              '<button type="button" class="sa-btn sa-btn-sm sa-btn-red" data-sa-action="del-smile" data-idx="' + idx + '">🗑</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    const giftHtml = ADMIN_DATA.gifts.map(function (g, idx) {
      return (
        '<div class="sa-item">' +
          '<div class="sa-grid-3 sa-mb6">' +
            '<input class="sa-input" data-gift-field="emoji" data-idx="' + idx + '" value="' + escHtml(g.emoji) + '" placeholder="🌹">' +
            '<input class="sa-input" data-gift-field="name" data-idx="' + idx + '" value="' + escHtml(g.name) + '" placeholder="Nomi">' +
            '<input class="sa-input" data-gift-field="price" data-idx="' + idx + '" type="number" value="' + escHtml(g.price) + '" placeholder="Narxi">' +
          '</div>' +
          '<input class="sa-input sa-mb6" data-gift-field="gif" data-idx="' + idx + '" value="' + escHtml(g.gif || "") + '" placeholder="GIF havola (ixtiyoriy)">' +
          '<div class="sa-row">' +
            '<button type="button" class="sa-btn sa-btn-sm ' + (g.active ? "sa-btn-green" : "") + '" data-sa-action="toggle-gift" data-idx="' + idx + '">' + (g.active ? "✅ Faol" : "⏸ O'chiq") + '</button>' +
            '<div style="display:flex;gap:5px;">' +
              '<button type="button" class="sa-btn sa-btn-sm sa-btn-blue" data-sa-action="save-gift" data-idx="' + idx + '">💾</button>' +
              '<button type="button" class="sa-btn sa-btn-sm sa-btn-red" data-sa-action="del-gift" data-idx="' + idx + '">🗑</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="sa-card">' +
        '<div class="sa-card-title">😊 Smayllar va GIF Reaksiyalar (' + ADMIN_DATA.smiles.length + ')</div>' +
        smileHtml +
        '<div class="sa-grid-3 sa-mb6 sa-mt6">' +
          '<input id="sa-newsm-emoji" class="sa-input" placeholder="Emoji (🥳)">' +
          '<input id="sa-newsm-name" class="sa-input" placeholder="Nomi">' +
          '<input id="sa-newsm-price" class="sa-input" type="number" placeholder="Narxi Bon">' +
        '</div>' +
        '<input id="sa-newsm-gif" class="sa-input sa-mb6" placeholder="GIF havola (ixtiyoriy)">' +
        '<button type="button" class="sa-btn sa-btn-pink" style="width:100%;" data-sa-action="add-smile">➕ Smayl qo\'shish</button>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">🎁 Virtual Sovg\'alar (' + ADMIN_DATA.gifts.length + ')</div>' +
        giftHtml +
        '<div class="sa-grid-3 sa-mb6 sa-mt6">' +
          '<input id="sa-newgf-emoji" class="sa-input" placeholder="Emoji (💎)">' +
          '<input id="sa-newgf-name" class="sa-input" placeholder="Nomi">' +
          '<input id="sa-newgf-price" class="sa-input" type="number" placeholder="Narxi Bon">' +
        '</div>' +
        '<input id="sa-newgf-gif" class="sa-input sa-mb6" placeholder="GIF havola (ixtiyoriy)">' +
        '<button type="button" class="sa-btn sa-btn-amber" style="width:100%;" data-sa-action="add-gift">➕ Sovg\'a qo\'shish</button>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">🖼️ Ramka Narxlarini Ommaviy Yangilash</div>' +
        '<div class="sa-muted sa-mb6">Stol va Nik ramkalari narxini foiz (%) bo\'yicha o\'zgartirish yoki bitta kategoriyani yangilash:</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<select id="sa-frame-cat" class="sa-select"><option value="all">Hammasi</option><option value="skromniy">Skromniy</option><option value="bagatiy">Bagatiy</option><option value="para">Para</option></select>' +
          '<input id="sa-frame-price" class="sa-input" type="number" min="0" value="50" placeholder="Yangi narx Bon">' +
        '</div>' +
        '<div class="sa-grid-2">' +
          '<button type="button" class="sa-btn sa-btn-blue sa-btn-sm" data-sa-action="bulk-table-frame-price">Stol ramkalarini saqlash</button>' +
          '<button type="button" class="sa-btn sa-btn-pink sa-btn-sm" data-sa-action="bulk-nick-frame-price">Nik ramkalarini saqlash</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderWheelTab() {
    const prizesHtml = ADMIN_DATA.barabanPrizes.map(function (p, idx) {
      return (
        '<div class="sa-item">' +
          '<div class="sa-grid-2 sa-mb6">' +
            '<input class="sa-input" data-bp-field="label" data-idx="' + idx + '" value="' + escHtml(p.label) + '" placeholder="Nomi">' +
            '<select class="sa-select" data-bp-field="type" data-idx="' + idx + '">' +
              '<option value="hearts"' + (p.type === "hearts" || p.type === "bon" ? " selected" : "") + '>Bon</option>' +
              '<option value="spins"' + (p.type === "spins" ? " selected" : "") + '>Chipta</option>' +
              '<option value="gift"' + (p.type === "gift" ? " selected" : "") + '>Sovg\'a</option>' +
              '<option value="jackpot"' + (p.type === "jackpot" ? " selected" : "") + '>💎 Jekpot</option>' +
            '</select>' +
          '</div>' +
          '<div class="sa-grid-3">' +
            '<input class="sa-input" data-bp-field="amount" data-idx="' + idx + '" type="number" value="' + escHtml(p.amount) + '" placeholder="Miqdor">' +
            '<input class="sa-input" data-bp-field="color" data-idx="' + idx + '" type="color" value="' + escHtml(p.color || "#ec4899") + '" style="padding:2px;">' +
            '<div style="display:flex;gap:4px;">' +
              '<button type="button" class="sa-btn sa-btn-sm sa-btn-green" style="flex:1;" data-sa-action="save-bp" data-idx="' + idx + '">💾</button>' +
              '<button type="button" class="sa-btn sa-btn-sm sa-btn-red" data-sa-action="del-bp" data-idx="' + idx + '">🗑</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    const rewardsInputs = (ADMIN_DATA.dailyLeague.rewards || []).slice(0, 15).map(function (val, i) {
      return (
        '<div><label class="sa-label">' + (i + 1) + '-o\'rin</label>' +
        '<input class="sa-input" data-league-idx="' + i + '" type="number" min="0" value="' + escHtml(val) + '"></div>'
      );
    }).join("");

    return (
      '<div class="sa-card">' +
        '<div class="sa-card-title">🎡 Baraban &amp; 1 000 Bon Jekpot</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<div><label class="sa-label">1 chipta narxi (Bon)</label><input id="sa-wh-price" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.barabanTicketPrice) + '"></div>' +
          '<div><label class="sa-label">Jekpot ehtimoli (%)</label><input id="sa-wh-chance" class="sa-input" type="number" step="0.5" min="0" max="100" value="' + escHtml(ADMIN_DATA.economy.jackpotChancePercent) + '"></div>' +
          '<div><label class="sa-label">Jekpot summasi (Bon)</label><input id="sa-wh-jpamt" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.economy.jackpotAmount) + '"></div>' +
          '<div><label class="sa-label">Oxirgi g\'olib</label><input id="sa-wh-winner" class="sa-input" value="' + escHtml(ADMIN_DATA.economy.lastJackpotWinner) + '"></div>' +
        '</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<button type="button" class="sa-btn sa-btn-green" data-sa-action="save-wheel-settings">💾 Saqlash</button>' +
          '<button type="button" class="sa-btn sa-btn-amber" data-sa-action="test-wheel">🎲 Sinov aylantirish</button>' +
        '</div>' +
        (UI_STATE.testWheelResult ? '<div style="font-size:11.5px;color:#fde68a;font-weight:700;padding:6px 8px;background:rgba(245,158,11,0.16);border-radius:9px;">' + escHtml(UI_STATE.testWheelResult) + '</div>' : '') +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title"><span>🎯 Baraban sektorlari (' + ADMIN_DATA.barabanPrizes.length + ')</span><button type="button" class="sa-btn sa-btn-sm sa-btn-pink" data-sa-action="add-bp">➕ Qo\'shish</button></div>' +
        prizesHtml +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">🏆 24 soatlik Kunlik Liga (TOP-15)</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<div><label class="sa-label">Reset vaqti</label><input id="sa-lg-reset" class="sa-input" value="' + escHtml(ADMIN_DATA.dailyLeague.resetTime) + '"></div>' +
          '<div><label class="sa-label">Olish oynasi (soat)</label><input id="sa-lg-hours" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.dailyLeague.claimHours) + '"></div>' +
        '</div>' +
        '<div class="sa-grid-3 sa-mb8">' + rewardsInputs + '</div>' +
        '<div class="sa-grid-2">' +
          '<button type="button" class="sa-btn sa-btn-green" data-sa-action="save-league">💾 Mukofotlarni saqlash</button>' +
          '<button type="button" class="sa-btn sa-btn-amber" data-sa-action="payout-league-confirm">🏆 Hozir tarqatish</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSystemTab() {
    const tablesHtml = ADMIN_DATA.privateTables.length
      ? ADMIN_DATA.privateTables.map(function (t, idx) {
          return (
            '<div class="sa-item sa-row">' +
              '<div style="font-size:11.5px;"><b>Stol #' + escHtml(t.number) + '</b> • Parol: <code>' + escHtml(t.password) + '</code><div class="sa-muted">Egasi: ' + escHtml(t.ownerName || ("ID " + t.ownerId)) + '</div></div>' +
              '<div style="display:flex;gap:4px;">' +
                '<button type="button" class="sa-btn sa-btn-sm sa-btn-blue" data-sa-action="jump-table" data-num="' + escHtml(t.number) + '">O\'tish</button>' +
                '<button type="button" class="sa-btn sa-btn-sm sa-btn-red" data-sa-action="del-ptable" data-idx="' + idx + '">🗑</button>' +
              '</div>' +
            '</div>'
          );
        }).join("")
      : '<div class="sa-muted">Shaxsiy/parolli stollar qo\'shilmagan.</div>';

    const tracksHtml = ADMIN_DATA.defaultTracks.map(function (tr, idx) {
      return (
        '<div class="sa-item sa-row">' +
          '<span style="font-size:11.5px;">🎵 ' + escHtml(tr.title) + '</span>' +
          '<button type="button" class="sa-btn sa-btn-sm sa-btn-red" data-sa-action="del-track" data-idx="' + idx + '">✕</button>' +
        '</div>'
      );
    }).join("");

    const tgUser = getTelegramUser();
    const sbFound = Boolean(getSupabaseClient());

    return (
      '<div class="sa-card">' +
        '<div class="sa-card-title">🔐 Shaxsiy / Parolli Stollar (Oyiga ' + fmtNum(ADMIN_DATA.economy.privateTablePrice) + ' Bon)</div>' +
        tablesHtml +
        '<div class="sa-grid-3 sa-mb6 sa-mt6">' +
          '<input id="sa-pt-num" class="sa-input" type="number" min="1" max="2000" placeholder="Stol #">' +
          '<input id="sa-pt-pass" class="sa-input" placeholder="Parol">' +
          '<input id="sa-pt-owner" class="sa-input" type="number" placeholder="Egasi ID">' +
        '</div>' +
        '<button type="button" class="sa-btn sa-btn-pink sa-mb8" style="width:100%;" data-sa-action="add-ptable">➕ Parolli stol qo\'shish</button>' +
        '<div class="sa-grid-2">' +
          '<input id="sa-jump-num" class="sa-input" type="number" min="1" max="2000" placeholder="Stol raqami (1-2000)">' +
          '<button type="button" class="sa-btn sa-btn-blue" data-sa-action="jump-table-input">➡️ Stolga o\'tish</button>' +
        '</div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">🎵 Muzika Yt Ro\'yxati</div>' +
        tracksHtml +
        '<div class="sa-grid-2 sa-mt6">' +
          '<input id="sa-new-track" class="sa-input" placeholder="Ijrochi — Qo\'shiq nomi">' +
          '<button type="button" class="sa-btn sa-btn-green" data-sa-action="add-track">➕ Qo\'shish</button>' +
        '</div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">🛠️ O\'yin Rejimi va Chat Cheklovlari</div>' +
        '<div class="sa-row sa-mb8">' +
          '<span style="font-size:12px;font-weight:700;">Texnik ishlar rejimi</span>' +
          '<button type="button" class="sa-btn sa-btn-sm ' + (ADMIN_DATA.system.maintenanceMode ? "sa-btn-red" : "sa-btn-green") + '" data-sa-action="toggle-maint">' +
            (ADMIN_DATA.system.maintenanceMode ? "YOQIQ (yopiq)" : "O'CHIQ (ochiq)") +
          '</button>' +
        '</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<div><label class="sa-label">Chat cooldown (ms)</label><input id="sa-sys-cool" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.system.chatCooldownMs) + '"></div>' +
          '<div><label class="sa-label">Max xabar harfi</label><input id="sa-sys-max" class="sa-input" type="number" value="' + escHtml(ADMIN_DATA.system.chatMaxLength) + '"></div>' +
        '</div>' +
        '<div class="sa-grid-2">' +
          '<button type="button" class="sa-btn sa-btn-green" data-sa-action="save-system">💾 Saqlash</button>' +
          '<button type="button" class="sa-btn sa-btn-amber" data-sa-action="unban-all-confirm">✅ Hammani ochish</button>' +
        '</div>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title">💾 Zaxira nusxa (Export / Import)</div>' +
        '<div class="sa-grid-2 sa-mb6">' +
          '<button type="button" class="sa-btn sa-btn-blue" data-sa-action="export-json">📤 Yuklab olish</button>' +
          '<button type="button" class="sa-btn sa-btn-red" data-sa-action="reset-all-confirm">🔄 Default tiklash</button>' +
        '</div>' +
        '<textarea id="sa-import-json" class="sa-textarea sa-mb6" placeholder="Import uchun JSON matnini joylashtiring..."></textarea>' +
        '<button type="button" class="sa-btn sa-btn-green" style="width:100%;" data-sa-action="import-json">📥 JSON import qilish</button>' +
      '</div>' +

      '<div class="sa-card">' +
        '<div class="sa-card-title"><span>🩺 Diagnostika</span><button type="button" class="sa-btn sa-btn-sm sa-btn-blue" data-sa-action="recheck-supabase">Tekshirish</button></div>' +
        '<div style="font-size:11.5px;line-height:1.6;">' +
          '<div><b>Supabase mijoz:</b> ' + (sbFound ? "✅ Topildi" : "⚠️ Topilmadi (lokal)") + '</div>' +
          '<div><b>Supabase holati:</b> ' + escHtml(lastSupabaseStatus.text) + '</div>' +
          '<div><b>Telegram WebApp:</b> ' + (tgUser ? ("✅ ID " + escHtml(tgUser.id) + " (@" + escHtml(tgUser.username || "") + ")") : "ℹ️ Brauzer / sinov rejimi") + '</div>' +
          '<div><b>Admin ruxsati:</b> ' + (checkIsAdmin() ? "✅ Faol" : "🚫 Yo'q") + '</div>' +
          '<div><b>Lokal o\'yinchilar:</b> ' + getLocalPlayers().length + ' • <b>Remote:</b> ' + remotePlayersCache.length + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPanel() {
    ensureOverlay();
    const tabsEl = document.getElementById("sa-tabs");
    const bodyEl = document.getElementById("sa-body");
    const statusEl = document.getElementById("sa-sb-status");
    if (!tabsEl || !bodyEl) return;

    if (statusEl) {
      statusEl.textContent = lastSupabaseStatus.ok ? "🟢 Online" : "🟡 Lokal";
      statusEl.className = "sa-status-pill " + (lastSupabaseStatus.ok ? "ok" : "warn");
    }

    tabsEl.innerHTML = TABS.map(function (t) {
      return '<button type="button" class="sa-tab ' + (UI_STATE.activeTab === t.id ? "active" : "") + '" data-sa-action="tab" data-tab="' + t.id + '">' + t.label + '</button>';
    }).join("");

    let content = renderConfirmBar();
    switch (UI_STATE.activeTab) {
      case "dashboard": content += renderDashboardTab(); break;
      case "bon": content += renderBonTab(); break;
      case "broadcast": content += renderBroadcastTab(); break;
      case "players": content += renderPlayersTab(); break;
      case "packages": content += renderPackagesTab(); break;
      case "gifts": content += renderGiftsTab(); break;
      case "wheel": content += renderWheelTab(); break;
      case "system": content += renderSystemTab(); break;
      default: content += renderDashboardTab();
    }
    bodyEl.innerHTML = content;
  }

  /* =====================================================================
   * 11. OVERLAY VA HODISALARNI BOSHQARISH (EVENT DELEGATION)
   * ===================================================================== */
  function ensureOverlay() {
    injectStyles();
    if (document.getElementById("shisha-admin-overlay")) return;
    const ov = document.createElement("div");
    ov.id = "shisha-admin-overlay";
    ov.innerHTML =
      '<div class="sa-dialog" id="sa-dialog">' +
        '<div class="sa-header">' +
          '<div class="sa-head-info">' +
            '<div class="sa-head-title">🛡️ Admin Panel <span id="sa-sb-status" class="sa-status-pill warn">🟡 Lokal</span></div>' +
            '<div class="sa-head-sub">' + escHtml(ADMIN_IDENTITY.displayName) + ' • ' + ADMIN_IDENTITY.usernameHandle + ' • TG: ' + ADMIN_IDENTITY.telegramId + '</div>' +
          '</div>' +
          '<button type="button" class="sa-close-btn" data-sa-action="close" aria-label="Yopish">✕</button>' +
        '</div>' +
        '<div class="sa-tabs" id="sa-tabs"></div>' +
        '<div class="sa-body" id="sa-body"></div>' +
        '<div class="sa-toast" id="sa-toast"></div>' +
      '</div>';

    ov.addEventListener("click", function (ev) {
      if (ev.target === ov) {
        closeAdminPanel();
        return;
      }
      const btn = ev.target.closest("[data-sa-action]");
      if (!btn) return;
      ev.preventDefault();
      handleAction(btn.getAttribute("data-sa-action"), btn);
    });

    ov.addEventListener("input", function (ev) {
      const el = ev.target;
      if (el.id === "sa-broadcast-text") {
        UI_STATE.broadcastDraft = el.value;
      } else if (el.id === "sa-bon-target") {
        UI_STATE.selectedBonTarget = el.value;
      } else if (el.id === "sa-player-search") {
        UI_STATE.playerSearch = el.value;
        // Kursorni yo'qotmaslik uchun qidiruvni faqat kerakli paytda yangilaymiz
        const pos = el.selectionStart;
        renderPanel();
        const nextInp = document.getElementById("sa-player-search");
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch (_) {}
        }
      }
    });

    ov.addEventListener("change", function (ev) {
      const el = ev.target;
      if (el.getAttribute("data-sa-change") === "bon-select") {
        UI_STATE.selectedBonTarget = el.value;
        const inp = document.getElementById("sa-bon-target");
        if (inp) inp.value = el.value;
      }
    });

    document.body.appendChild(ov);
  }

  function askConfirm(message, onYes) {
    UI_STATE.pendingConfirm = { message: message, onYes: onYes };
    renderPanel();
    const bodyEl = document.getElementById("sa-body");
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function findByKey(key) {
    return getAllPlayers().find(function (p) { return getPlayerKey(p) === String(key); }) || null;
  }

  async function handleAction(action, el) {
    const gs = getGameState();
    const cu = gs.currentUser;

    switch (action) {
      case "close":
        closeAdminPanel();
        break;

      case "tab":
        UI_STATE.activeTab = el.getAttribute("data-tab") || "dashboard";
        UI_STATE.pendingConfirm = null;
        renderPanel();
        break;

      case "confirm-yes": {
        const fn = UI_STATE.pendingConfirm && UI_STATE.pendingConfirm.onYes;
        UI_STATE.pendingConfirm = null;
        if (typeof fn === "function") await fn();
        renderPanel();
        break;
      }

      case "confirm-no":
        UI_STATE.pendingConfirm = null;
        renderPanel();
        break;

      /* ---- DASHBOARD ---- */
      case "self-add-bon": {
        const amt = Number(el.getAttribute("data-amount")) || 0;
        await modifyPlayerBon(cu, "add", amt, false, "");
        renderPanel();
        break;
      }

      case "self-add-spins": {
        const amt = Number(el.getAttribute("data-amount")) || 10;
        cu.barabanSpins = (Number(cu.barabanSpins) || 0) + amt;
        addLog("O'ziga +" + amt + " Baraban chiptasi qo'shildi");
        refreshGameUI();
        toast("🎟 +" + amt + " chipta qo'shildi (jami: " + cu.barabanSpins + ")", "ok");
        renderPanel();
        break;
      }

      case "self-toggle-vip":
        await setPlayerVip(cu, cu.vip ? 0 : 30);
        renderPanel();
        break;

      case "self-toggle-top":
        await togglePlayerTop(cu);
        renderPanel();
        break;

      case "self-edit-profile":
        UI_STATE.activeTab = "players";
        UI_STATE.editingPlayerKey = getPlayerKey(cu);
        renderPanel();
        break;

      case "clear-logs":
        ADMIN_DATA.actionLogs = [];
        saveData();
        toast("Tarix tozalandi", "ok");
        renderPanel();
        break;

      /* ---- BON ---- */
      case "bon-preset": {
        const inp = document.getElementById("sa-bon-amount");
        if (inp) inp.value = el.getAttribute("data-amount") || "1000";
        break;
      }

      case "bon-apply": {
        const targetStr = (document.getElementById("sa-bon-target") || {}).value || UI_STATE.selectedBonTarget;
        const amt = Number((document.getElementById("sa-bon-amount") || {}).value) || 0;
        const announce = Boolean((document.getElementById("sa-bon-announce") || {}).checked);
        const note = (document.getElementById("sa-bon-note") || {}).value || "";
        const mode = el.getAttribute("data-mode") || "add";
        const rec = findPlayerByQuery(targetStr);
        if (!rec) {
          toast("ID yoki nik topilmadi: " + targetStr, "err");
          return;
        }
        await modifyPlayerBon(rec, mode, amt, announce, note);
        renderPanel();
        break;
      }

      case "self-bon-custom-add": {
        const amt = Number((document.getElementById("sa-self-bon-input") || {}).value) || 0;
        await modifyPlayerBon(cu, "add", amt, false, "");
        renderPanel();
        break;
      }

      case "self-bon-custom-sub": {
        const amt = Number((document.getElementById("sa-self-bon-input") || {}).value) || 0;
        await modifyPlayerBon(cu, "sub", amt, false, "");
        renderPanel();
        break;
      }

      case "mass-bon-confirm": {
        const amt = Number((document.getElementById("sa-mass-bon-amount") || {}).value) || 0;
        const note = (document.getElementById("sa-mass-bon-note") || {}).value || "";
        if (amt <= 0) { toast("Bon miqdorini kiriting!", "warn"); return; }
        const count = getAllPlayers().length;
        askConfirm("Barcha " + count + " ta o'yinchiga +" + fmtNum(amt) + " Bon berilsinmi?", async function () {
          const all = getAllPlayers();
          for (let i = 0; i < all.length; i++) {
            const p = all[i];
            const nb = getBal(p) + amt;
            setBal(p, nb);
            saveOverride(p, { bon: nb, hearts: nb });
            syncPlayerToSupabase(p, { bon: nb, hearts: nb });
          }
          const text = note.trim() || ("Hammaga Admin tomonidan " + fmtNum(amt) + " Bon sovg'a berildi! 🎉");
          postChatAnnouncement(text, "congrats");
          refreshGameUI();
          toast("✅ " + all.length + " o'yinchiga +" + fmtNum(amt) + " Bon tarqatildi!", "ok");
        });
        break;
      }

      case "save-economy":
        ADMIN_DATA.economy.startBonus = Math.max(0, Number((document.getElementById("sa-eco-start") || {}).value) || 0);
        ADMIN_DATA.economy.dailyBonLimit = Math.max(1, Number((document.getElementById("sa-eco-limit") || {}).value) || 10000);
        ADMIN_DATA.economy.spinExchangeSpins = Math.max(1, Number((document.getElementById("sa-eco-spins") || {}).value) || 20);
        ADMIN_DATA.economy.spinExchangeCost = Math.max(1, Number((document.getElementById("sa-eco-scost") || {}).value) || 100);
        ADMIN_DATA.economy.uxajLockPrice = Math.max(0, Number((document.getElementById("sa-eco-uxaj") || {}).value) || 0);
        ADMIN_DATA.economy.kissBlockPrice = Math.max(0, Number((document.getElementById("sa-eco-kiss") || {}).value) || 0);
        saveData("Iqtisodiy sozlamalar yangilandi");
        toast("✅ Boshlang'ich bonus va narxlar saqlandi!", "ok");
        refreshGameUI();
        break;

      /* ---- BROADCAST ---- */
      case "set-btype":
        UI_STATE.broadcastType = el.getAttribute("data-type") || "info";
        renderPanel();
        break;

      case "use-template": {
        const templates = [
          { type: "congrats", text: "Tabriklaymiz! Admin tomonidan sovg'a Bon tarqatildi!" },
          { type: "promo", text: "Barabanda 1 000 Bon Jekpot o'ynalmoqda! Omadingizni sinang!" },
          { type: "info", text: "VIP obuna va Bon paketlar uchun @Jm_1415 ga murojaat qiling!" },
          { type: "info", text: "24 soatlik Kunlik Liga soat 23:59 da yakunlanadi. Faol bo'ling!" }
        ];
        const tp = templates[Number(el.getAttribute("data-idx"))];
        if (tp) {
          UI_STATE.broadcastType = tp.type;
          UI_STATE.broadcastDraft = tp.text;
          renderPanel();
        }
        break;
      }

      case "send-broadcast": {
        const txt = ((document.getElementById("sa-broadcast-text") || {}).value || UI_STATE.broadcastDraft || "").trim();
        if (!txt) { toast("Xabar matnini yozing!", "warn"); return; }
        postChatAnnouncement(txt, UI_STATE.broadcastType);
        UI_STATE.broadcastDraft = "";
        toast("🚀 E'lon hammaga yuborildi!", "ok");
        renderPanel();
        break;
      }

      case "resend-broadcast": {
        const bid = el.getAttribute("data-id");
        const found = ADMIN_DATA.broadcastHistory.find(function (b) { return b.id === bid; });
        if (found) {
          postChatAnnouncement(found.text, found.type);
          toast("↻ Qayta yuborildi!", "ok");
          renderPanel();
        }
        break;
      }

      case "delete-broadcast": {
        const bid = el.getAttribute("data-id");
        ADMIN_DATA.broadcastHistory = ADMIN_DATA.broadcastHistory.filter(function (b) { return b.id !== bid; });
        saveData();
        renderPanel();
        break;
      }

      case "clear-chat-confirm":
        askConfirm("Stoldagi oxirgi chat xabarlari tozalansinmi?", function () {
          try {
            if (typeof chatMessages !== "undefined" && Array.isArray(chatMessages)) chatMessages.length = 0;
            if (Array.isArray(window.chatMessages)) window.chatMessages.length = 0;
          } catch (_) {}
          postChatAnnouncement("Chat admin tomonidan tozalandi.", "info");
          refreshGameUI();
          toast("🧹 Chat tozalandi!", "ok");
        });
        break;

      case "save-content": {
        const nVal = ((document.getElementById("sa-news-text") || {}).value || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
        const rVal = ((document.getElementById("sa-rules-text") || {}).value || "").trim();
        ADMIN_DATA.content.news = nVal;
        ADMIN_DATA.content.rules = rVal;
        saveData("Yangiliklar va qoidalar yangilandi");
        toast("✅ Yangiliklar va qoidalar saqlandi!", "ok");
        break;
      }

      /* ---- PLAYERS ---- */
      case "set-pfilter":
        UI_STATE.playerFilter = el.getAttribute("data-filter") || "all";
        renderPanel();
        break;

      case "reload-supabase":
        await loadPlayersFromSupabase();
        renderPanel();
        break;

      case "open-player-edit":
        UI_STATE.editingPlayerKey = el.getAttribute("data-key");
        renderPanel();
        const saBodyEl = document.getElementById("sa-body"); if (saBodyEl) saBodyEl.scrollTop = 0;
        break;

      case "close-player-edit":
        UI_STATE.editingPlayerKey = null;
        renderPanel();
        break;

      case "quick-bon-for": {
        const p = findByKey(el.getAttribute("data-key"));
        if (p) {
          UI_STATE.selectedBonTarget = String(p.pid || p.id || p.name);
          UI_STATE.activeTab = "bon";
          renderPanel();
        }
        break;
      }

      case "vip-set": {
        const p = findByKey(el.getAttribute("data-key"));
        const days = Number(el.getAttribute("data-days"));
        if (p) {
          await setPlayerVip(p, days);
          renderPanel();
        }
        break;
      }

      case "toggle-top": {
        const p = findByKey(el.getAttribute("data-key"));
        if (p) {
          await togglePlayerTop(p);
          renderPanel();
        }
        break;
      }

      case "toggle-block": {
        const p = findByKey(el.getAttribute("data-key"));
        if (p) {
          await togglePlayerBlockAdmin(p);
          renderPanel();
        }
        break;
      }

      case "kick-player": {
        const p = findByKey(el.getAttribute("data-key"));
        if (p) kickPlayerAdmin(p);
        break;
      }

      case "save-player-edit": {
        const p = findByKey(el.getAttribute("data-key"));
        if (!p) { toast("O'yinchi topilmadi!", "err"); return; }
        const nextName = ((document.getElementById("sa-ep-name") || {}).value || p.name).trim();
        const nextPid = Number((document.getElementById("sa-ep-pid") || {}).value) || p.pid;
        const nextTgIdRaw = (document.getElementById("sa-ep-tgid") || {}).value || "";
        const nextTgId = nextTgIdRaw ? Number(nextTgIdRaw) : p.telegramId;
        const nextBon = Math.max(0, Number((document.getElementById("sa-ep-bon") || {}).value) || 0);
        const nextLevel = Math.max(1, Number((document.getElementById("sa-ep-level") || {}).value) || 1);
        const nextLikes = Math.max(0, Number((document.getElementById("sa-ep-likes") || {}).value) || 0);
        const nextSpins = Math.max(0, Number((document.getElementById("sa-ep-spins") || {}).value) || 0);
        const nextCountry = ((document.getElementById("sa-ep-country") || {}).value || "O'zbekiston").trim();
        const nextBadge = ((document.getElementById("sa-ep-badge") || {}).value || "").trim();
        const nextGifts = Math.max(0, Number((document.getElementById("sa-ep-gifts") || {}).value) || 0);
        const nextBio = ((document.getElementById("sa-ep-bio") || {}).value || "").trim().slice(0, 100);
        const nextQuote = ((document.getElementById("sa-ep-quote") || {}).value || "").trim().slice(0, 120);
        const nextAvatar = ((document.getElementById("sa-ep-avatar") || {}).value || "").trim();

        const nextMetrics = Object.assign({}, p.stsMetrics || {}, {
          kiss: Math.max(0, Number((document.getElementById("sa-ep-kiss") || {}).value) || 0),
          music: Math.max(0, Number((document.getElementById("sa-ep-music") || {}).value) || 0),
          smile: Math.max(0, Number((document.getElementById("sa-ep-smile") || {}).value) || 0),
          kick: Math.max(0, Number((document.getElementById("sa-ep-kick") || {}).value) || 0)
        });

        p.name = nextName;
        p.pid = nextPid;
        if (nextTgId) { p.telegramId = nextTgId; p.telegram_id = nextTgId; }
        setBal(p, nextBon);
        p.level = nextLevel;
        p.likes555 = nextLikes;
        p.barabanSpins = nextSpins;
        p.country = nextCountry;
        p.statusBadge = nextBadge;
        p.gifts = nextGifts;
        p.bio = nextBio;
        p.quote = nextQuote;
        p.stsMetrics = nextMetrics;
        if (nextAvatar) { p.customAvatar = nextAvatar; p.banner = nextAvatar; }

        const fields = {
          name: nextName, pid: nextPid, bon: nextBon, hearts: nextBon,
          level: nextLevel, likes555: nextLikes, barabanSpins: nextSpins,
          country: nextCountry, statusBadge: nextBadge, gifts: nextGifts,
          bio: nextBio, quote: nextQuote, stsMetrics: nextMetrics
        };
        if (nextAvatar) { fields.customAvatar = nextAvatar; fields.banner = nextAvatar; }

        saveOverride(p, fields);
        const sbRes = await syncPlayerToSupabase(p, fields);
        addLog("Profil tahrirlandi: " + nextName + " (ID " + nextPid + ")");
        UI_STATE.editingPlayerKey = null;
        refreshGameUI();
        toast("✅ " + nextName + " saqlandi" + (sbRes.ok ? " (Supabase ✓)" : ""), "ok");
        renderPanel();
        break;
      }

      case "add-new-player-toggle": {
        const elNew = document.getElementById("sa-np-name");
        if (elNew) { elNew.scrollIntoView({ behavior: "smooth" }); elNew.focus(); }
        break;
      }

      case "create-new-player": {
        const name = ((document.getElementById("sa-np-name") || {}).value || "").trim();
        const pid = Number((document.getElementById("sa-np-pid") || {}).value) || (Date.now() % 10000);
        const tgidRaw = (document.getElementById("sa-np-tgid") || {}).value || "";
        const bonVal = Math.max(0, Number((document.getElementById("sa-np-bon") || {}).value) || 0);
        if (!name) { toast("O'yinchi ismini kiriting!", "warn"); return; }
        const newRec = {
          id: pid,
          pid: pid,
          telegramId: tgidRaw ? Number(tgidRaw) : null,
          name: name,
          emoji: "👤",
          color: "from-cyan-500 to-purple-600",
          x: 50, y: 50, angle: 0,
          level: 1,
          country: "O'zbekiston",
          bio: "Yangi o'yinchi",
          quote: "",
          bon: bonVal,
          hearts: bonVal,
          barabanSpins: 5,
          vip: false, top: false, isBlocked: false,
          gifts: 0, wins: 0, likes555: 0,
          stsMetrics: { kiss: 0, kissRank: 50, music: 0, musicRank: 50, smile: 0, smileRank: 50, kick: 0, kickRank: 50 }
        };
        const lp = getLocalPlayers();
        if (lp && Array.isArray(lp)) lp.push(newRec);
        else remotePlayersCache.push(newRec);
        saveData("Yangi o'yinchi qo'shildi: " + name + " (ID " + pid + ")");
        refreshGameUI();
        toast("✅ " + name + " qo'shildi!", "ok");
        renderPanel();
        break;
      }

      /* ---- PACKAGES & VIP ---- */
      case "save-pkg": {
        const idx = Number(el.getAttribute("data-idx"));
        const pkg = ADMIN_DATA.packages[idx];
        if (!pkg) return;
        const h = document.querySelector('[data-pkg-field="hearts"][data-idx="' + idx + '"]');
        const pr = document.querySelector('[data-pkg-field="price"][data-idx="' + idx + '"]');
        const bn = document.querySelector('[data-pkg-field="bonus"][data-idx="' + idx + '"]');
        pkg.hearts = Math.max(1, Number(h && h.value) || pkg.hearts);
        pkg.price = String((pr && pr.value) || pkg.price).trim();
        pkg.bonus = String((bn && bn.value) || "").trim();
        saveData("Bon paketi #" + (idx + 1) + " yangilandi: " + pkg.hearts + " Bon = " + pkg.price);
        toast("✅ Paket #" + (idx + 1) + " saqlandi!", "ok");
        break;
      }

      case "del-pkg": {
        const idx = Number(el.getAttribute("data-idx"));
        ADMIN_DATA.packages.splice(idx, 1);
        saveData("Bon paketi o'chirildi");
        toast("🗑 Paket o'chirildi", "warn");
        renderPanel();
        break;
      }

      case "add-pkg": {
        const h = Math.max(1, Number((document.getElementById("sa-newpkg-hearts") || {}).value) || 0);
        const pr = ((document.getElementById("sa-newpkg-price") || {}).value || "").trim();
        const bn = ((document.getElementById("sa-newpkg-bonus") || {}).value || "").trim();
        if (!h || !pr) { toast("Bon va narxni kiriting!", "warn"); return; }
        ADMIN_DATA.packages.push({ id: "p_" + Date.now(), hearts: h, price: pr, bonus: bn });
        saveData("Yangi paket qo'shildi: " + h + " Bon = " + pr);
        toast("✅ Paket qo'shildi!", "ok");
        renderPanel();
        break;
      }

      case "save-vip-prices":
        ADMIN_DATA.economy.vip7PriceBon = Math.max(0, Number((document.getElementById("sa-vip7-bon") || {}).value) || 0);
        ADMIN_DATA.economy.vip7PriceSom = ((document.getElementById("sa-vip7-som") || {}).value || "").trim();
        ADMIN_DATA.economy.vip30PriceBon = Math.max(0, Number((document.getElementById("sa-vip30-bon") || {}).value) || 0);
        ADMIN_DATA.economy.vip30PriceSom = ((document.getElementById("sa-vip30-som") || {}).value || "").trim();
        ADMIN_DATA.economy.paidSeasonPriceSom = ((document.getElementById("sa-season-som") || {}).value || "").trim();
        ADMIN_DATA.economy.privateTablePrice = Math.max(0, Number((document.getElementById("sa-table-price") || {}).value) || 10000);
        saveData("VIP va shaxsiy stol narxlari yangilandi");
        toast("✅ VIP va stol narxlari saqlandi!", "ok");
        break;

      /* ---- SMILES & GIFTS ---- */
      case "save-smile": {
        const idx = Number(el.getAttribute("data-idx"));
        const s = ADMIN_DATA.smiles[idx];
        if (!s) return;
        s.emoji = (document.querySelector('[data-smile-field="emoji"][data-idx="' + idx + '"]') || {}).value || s.emoji;
        s.name = (document.querySelector('[data-smile-field="name"][data-idx="' + idx + '"]') || {}).value || s.name;
        s.price = Math.max(0, Number((document.querySelector('[data-smile-field="price"][data-idx="' + idx + '"]') || {}).value) || 0);
        s.gif = ((document.querySelector('[data-smile-field="gif"][data-idx="' + idx + '"]') || {}).value || "").trim();
        saveData("Smayl yangilandi: " + s.name + " (" + s.price + " Bon)");
        toast("✅ Smayl saqlandi!", "ok");
        break;
      }

      case "toggle-smile": {
        const idx = Number(el.getAttribute("data-idx"));
        if (ADMIN_DATA.smiles[idx]) {
          ADMIN_DATA.smiles[idx].active = !ADMIN_DATA.smiles[idx].active;
          saveData("Smayl holati o'zgartirildi");
          renderPanel();
        }
        break;
      }

      case "del-smile": {
        const idx = Number(el.getAttribute("data-idx"));
        ADMIN_DATA.smiles.splice(idx, 1);
        saveData("Smayl o'chirildi");
        renderPanel();
        break;
      }

      case "add-smile": {
        const emoji = ((document.getElementById("sa-newsm-emoji") || {}).value || "😊").trim();
        const name = ((document.getElementById("sa-newsm-name") || {}).value || "").trim();
        const price = Math.max(0, Number((document.getElementById("sa-newsm-price") || {}).value) || 0);
        const gif = ((document.getElementById("sa-newsm-gif") || {}).value || "").trim();
        if (!name) { toast("Smayl nomini kiriting!", "warn"); return; }
        ADMIN_DATA.smiles.push({ id: "sm_" + Date.now(), emoji: emoji, name: name, price: price, active: true, gif: gif });
        saveData("Yangi smayl qo'shildi: " + name);
        toast("✅ Smayl qo'shildi!", "ok");
        renderPanel();
        break;
      }

      case "save-gift": {
        const idx = Number(el.getAttribute("data-idx"));
        const g = ADMIN_DATA.gifts[idx];
        if (!g) return;
        g.emoji = (document.querySelector('[data-gift-field="emoji"][data-idx="' + idx + '"]') || {}).value || g.emoji;
        g.name = (document.querySelector('[data-gift-field="name"][data-idx="' + idx + '"]') || {}).value || g.name;
        g.price = Math.max(0, Number((document.querySelector('[data-gift-field="price"][data-idx="' + idx + '"]') || {}).value) || 0);
        g.gif = ((document.querySelector('[data-gift-field="gif"][data-idx="' + idx + '"]') || {}).value || "").trim();
        saveData("Sovg'a yangilandi: " + g.name + " (" + g.price + " Bon)");
        toast("✅ Sovg'a saqlandi!", "ok");
        break;
      }

      case "toggle-gift": {
        const idx = Number(el.getAttribute("data-idx"));
        if (ADMIN_DATA.gifts[idx]) {
          ADMIN_DATA.gifts[idx].active = !ADMIN_DATA.gifts[idx].active;
          saveData("Sovg'a holati o'zgartirildi");
          renderPanel();
        }
        break;
      }

      case "del-gift": {
        const idx = Number(el.getAttribute("data-idx"));
        ADMIN_DATA.gifts.splice(idx, 1);
        saveData("Sovg'a o'chirildi");
        renderPanel();
        break;
      }

      case "add-gift": {
        const emoji = ((document.getElementById("sa-newgf-emoji") || {}).value || "🎁").trim();
        const name = ((document.getElementById("sa-newgf-name") || {}).value || "").trim();
        const price = Math.max(0, Number((document.getElementById("sa-newgf-price") || {}).value) || 0);
        const gif = ((document.getElementById("sa-newgf-gif") || {}).value || "").trim();
        if (!name) { toast("Sovg'a nomini kiriting!", "warn"); return; }
        ADMIN_DATA.gifts.push({ id: "gf_" + Date.now(), emoji: emoji, name: name, price: price, active: true, gif: gif });
        saveData("Yangi sovg'a qo'shildi: " + name);
        toast("✅ Sovg'a qo'shildi!", "ok");
        renderPanel();
        break;
      }

      case "bulk-table-frame-price": {
        const cat = (document.getElementById("sa-frame-cat") || {}).value || "all";
        const pr = Math.max(0, Number((document.getElementById("sa-frame-price") || {}).value) || 0);
        const tf = getTableFramesRef();
        if (!tf) { toast("Stol ramkalari massivi topilmadi", "warn"); return; }
        let cnt = 0;
        tf.forEach(function (f) {
          if (f.key !== "none" && (cat === "all" || f.cat === cat)) {
            f.price = pr;
            cnt++;
          }
        });
        addLog(cnt + " ta stol ramkasi narxi " + pr + " Bon ga o'zgartirildi");
        toast("✅ " + cnt + " ta stol ramkasi yangilandi!", "ok");
        break;
      }

      case "bulk-nick-frame-price": {
        const cat = (document.getElementById("sa-frame-cat") || {}).value || "all";
        const pr = Math.max(0, Number((document.getElementById("sa-frame-price") || {}).value) || 0);
        const nf = getNickFramesRef();
        if (!nf) { toast("Nik ramkalari massivi topilmadi", "warn"); return; }
        let cnt = 0;
        nf.forEach(function (f) {
          if (f.key !== "none" && (cat === "all" || f.cat === cat)) {
            f.price = pr;
            cnt++;
          }
        });
        addLog(cnt + " ta nik ramkasi narxi " + pr + " Bon ga o'zgartirildi");
        toast("✅ " + cnt + " ta nik ramkasi yangilandi!", "ok");
        break;
      }

      /* ---- BARABAN & LIGA ---- */
      case "save-wheel-settings":
        ADMIN_DATA.economy.barabanTicketPrice = Math.max(0, Number((document.getElementById("sa-wh-price") || {}).value) || 0);
        ADMIN_DATA.economy.jackpotChancePercent = Math.max(0, Math.min(100, Number((document.getElementById("sa-wh-chance") || {}).value) || 0));
        ADMIN_DATA.economy.jackpotAmount = Math.max(0, Number((document.getElementById("sa-wh-jpamt") || {}).value) || 1000);
        ADMIN_DATA.economy.lastJackpotWinner = ((document.getElementById("sa-wh-winner") || {}).value || "Hozircha yo'q").trim();
        saveData("Baraban sozlamalari yangilandi");
        toast("✅ Baraban sozlamalari saqlandi!", "ok");
        break;

      case "test-wheel":
        testBarabanSpin();
        break;

      case "save-bp": {
        const idx = Number(el.getAttribute("data-idx"));
        const p = ADMIN_DATA.barabanPrizes[idx];
        if (!p) return;
        p.label = (document.querySelector('[data-bp-field="label"][data-idx="' + idx + '"]') || {}).value || p.label;
        p.type = (document.querySelector('[data-bp-field="type"][data-idx="' + idx + '"]') || {}).value || p.type;
        p.amount = Math.max(0, Number((document.querySelector('[data-bp-field="amount"][data-idx="' + idx + '"]') || {}).value) || 0);
        p.color = (document.querySelector('[data-bp-field="color"][data-idx="' + idx + '"]') || {}).value || p.color;
        saveData("Baraban sovrini #" + (idx + 1) + " yangilandi: " + p.label);
        toast("✅ Sektor #" + (idx + 1) + " saqlandi!", "ok");
        break;
      }

      case "del-bp": {
        const idx = Number(el.getAttribute("data-idx"));
        if (ADMIN_DATA.barabanPrizes.length <= 2) {
          toast("Kamida 2 ta sektor qolishi kerak!", "warn");
          return;
        }
        ADMIN_DATA.barabanPrizes.splice(idx, 1);
        saveData("Baraban sektori o'chirildi");
        renderPanel();
        break;
      }

      case "add-bp":
        ADMIN_DATA.barabanPrizes.push({
          id: Date.now(),
          label: "50 Bon",
          type: "hearts",
          amount: 50,
          color: "#ec4899"
        });
        saveData("Barabanga yangi sektor qo'shildi");
        renderPanel();
        break;

      case "save-league": {
        ADMIN_DATA.dailyLeague.resetTime = ((document.getElementById("sa-lg-reset") || {}).value || "23:59").trim();
        ADMIN_DATA.dailyLeague.claimHours = Math.max(1, Number((document.getElementById("sa-lg-hours") || {}).value) || 10);
        const nextRewards = [];
        for (let i = 0; i < 15; i++) {
          const inp = document.querySelector('[data-league-idx="' + i + '"]');
          nextRewards.push(Math.max(0, Number(inp && inp.value) || 0));
        }
        ADMIN_DATA.dailyLeague.rewards = nextRewards;
        saveData("Kunlik Liga mukofotlari yangilandi");
        toast("✅ TOP-15 mukofotlari saqlandi!", "ok");
        break;
      }

      case "payout-league-confirm":
        askConfirm("TOP-15 o'yinchilarga hozir kunlik liga mukofotlari tarqatilsinmi?", function () {
          distributeDailyLeagueRewards();
        });
        break;

      /* ---- SYSTEM ---- */
      case "add-ptable": {
        const num = Number((document.getElementById("sa-pt-num") || {}).value);
        const pass = ((document.getElementById("sa-pt-pass") || {}).value || "").trim();
        const oid = Number((document.getElementById("sa-pt-owner") || {}).value) || ADMIN_IDENTITY.gameId;
        if (!num || num < 1 || !pass) { toast("Stol raqami va parolni kiriting!", "warn"); return; }
        const owner = findPlayerByQuery(oid);
        ADMIN_DATA.privateTables = ADMIN_DATA.privateTables.filter(function (t) { return Number(t.number) !== num; });
        ADMIN_DATA.privateTables.push({
          number: num,
          password: pass,
          ownerId: oid,
          ownerName: owner ? owner.name : ("ID " + oid),
          expiresAt: Date.now() + 30 * DAY_MS
        });
        saveData("Shaxsiy stol #" + num + " yaratildi (parol: " + pass + ")");
        toast("✅ Stol #" + num + " paroli saqlandi!", "ok");
        renderPanel();
        break;
      }

      case "del-ptable": {
        const idx = Number(el.getAttribute("data-idx"));
        ADMIN_DATA.privateTables.splice(idx, 1);
        saveData("Shaxsiy stol o'chirildi");
        renderPanel();
        break;
      }

      case "jump-table": {
        const num = Number(el.getAttribute("data-num")) || 1;
        if (typeof window.switchTable === "function") window.switchTable(num);
        else { getGameState().activeTable = num; refreshGameUI(); }
        toast("➡️ Stol #" + num + " ga o'tildi", "ok");
        closeAdminPanel();
        break;
      }

      case "jump-table-input": {
        const num = Number((document.getElementById("sa-jump-num") || {}).value) || 1;
        if (typeof window.switchTable === "function") window.switchTable(num);
        else { getGameState().activeTable = num; refreshGameUI(); }
        toast("➡️ Stol #" + num + " ga o'tildi", "ok");
        closeAdminPanel();
        break;
      }

      case "add-track": {
        const title = ((document.getElementById("sa-new-track") || {}).value || "").trim();
        if (!title) { toast("Qo'shiq nomini kiriting!", "warn"); return; }
        ADMIN_DATA.defaultTracks.push({ id: "tr_" + Date.now(), title: title });
        saveData("Muzika qo'shildi: " + title);
        toast("🎵 Qo'shiq qo'shildi!", "ok");
        renderPanel();
        break;
      }

      case "del-track": {
        const idx = Number(el.getAttribute("data-idx"));
        ADMIN_DATA.defaultTracks.splice(idx, 1);
        saveData("Muzika o'chirildi");
        renderPanel();
        break;
      }

      case "toggle-maint":
        ADMIN_DATA.system.maintenanceMode = !ADMIN_DATA.system.maintenanceMode;
        saveData("Texnik ishlar rejimi: " + (ADMIN_DATA.system.maintenanceMode ? "YOQILDI" : "O'CHIRILDI"));
        toast(ADMIN_DATA.system.maintenanceMode ? "🛠️ Texnik rejim yoqildi!" : "✅ O'yin ochildi!", "ok");
        renderPanel();
        break;

      case "save-system":
        ADMIN_DATA.system.chatCooldownMs = Math.max(0, Number((document.getElementById("sa-sys-cool") || {}).value) || 1200);
        ADMIN_DATA.system.chatMaxLength = Math.max(20, Number((document.getElementById("sa-sys-max") || {}).value) || 140);
        saveData("Tizim va chat cheklovlari yangilandi");
        toast("✅ Tizim sozlamalari saqlandi!", "ok");
        break;

      case "unban-all-confirm":
        askConfirm("Barcha bloklangan o'yinchilar blokdan ochilsinmi?", function () {
          getAllPlayers().forEach(function (p) {
            if (p.isBlocked) {
              p.isBlocked = false;
              saveOverride(p, { isBlocked: false });
              syncPlayerToSupabase(p, { isBlocked: false });
            }
          });
          addLog("Barcha bloklangan o'yinchilar ochildi");
          refreshGameUI();
          toast("✅ Hamma blokdan ochildi!", "ok");
        });
        break;

      case "export-json": {
        try {
          const blob = new Blob([JSON.stringify(ADMIN_DATA, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "shisha-admin-backup.json";
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          toast("📤 Zaxira fayl yuklab olindi!", "ok");
        } catch (err) {
          toast("Eksport xatosi: " + err.message, "err");
        }
        break;
      }

      case "import-json": {
        const raw = ((document.getElementById("sa-import-json") || {}).value || "").trim();
        if (!raw) { toast("JSON matnini joylashtiring!", "warn"); return; }
        try {
          const parsed = JSON.parse(raw);
          ADMIN_DATA = mergeDefaults(DEFAULT_DATA, parsed);
          saveData("Zaxira nusxa import qilindi");
          refreshGameUI();
          toast("📥 Import muvaffaqiyatli!", "ok");
          renderPanel();
        } catch (_) {
          toast("JSON formati noto'g'ri!", "err");
        }
        break;
      }

      case "reset-all-confirm":
        askConfirm("Admin panel sozlamalari default holatga qaytarilsinmi? (Admin ID saqlanadi)", function () {
          ADMIN_DATA = cloneDeep(DEFAULT_DATA);
          saveData("Admin sozlamalari default holatga qaytarildi");
          refreshGameUI();
          toast("🔄 Default tiklandi!", "ok");
        });
        break;

      case "recheck-supabase":
        await testSupabaseConnection();
        toast(lastSupabaseStatus.text, lastSupabaseStatus.ok ? "ok" : "warn");
        renderPanel();
        break;
    }
  }

  /* =====================================================================
   * 12. OCHISH / YOPISH VA MAVJUD O'YIN FUNKSIYALARIGA INTEGRATSIYA
   * ===================================================================== */
  function openAdminPanel(tabId, playerKey) {
    if (!applyAdminIdentity()) {
      toast("🚫 Faqat Admin (" + ADMIN_IDENTITY.usernameHandle + " / ID " + ADMIN_IDENTITY.gameId + ") kirishi mumkin!", "err");
      return;
    }
    ensureOverlay();
    if (tabId) UI_STATE.activeTab = tabId;
    if (playerKey !== undefined) UI_STATE.editingPlayerKey = playerKey;
    UI_STATE.isOpen = true;
    const ov = document.getElementById("shisha-admin-overlay");
    if (ov) ov.classList.add("open");
    renderPanel();
    testSupabaseConnection().then(function () {
      if (UI_STATE.isOpen) {
        const s = document.getElementById("sa-sb-status");
        if (s) {
          s.textContent = lastSupabaseStatus.ok ? "🟢 Online" : "🟡 Lokal";
          s.className = "sa-status-pill " + (lastSupabaseStatus.ok ? "ok" : "warn");
        }
      }
    });
  }

  function closeAdminPanel() {
    UI_STATE.isOpen = false;
    UI_STATE.pendingConfirm = null;
    const ov = document.getElementById("shisha-admin-overlay");
    if (ov) ov.classList.remove("open");
  }

  function ensureFloatingAdminButton() {
    const existingFab = document.getElementById("shisha-admin-fab");
    if (!applyAdminIdentity()) {
      if (existingFab) existingFab.remove();
      return;
    }
    injectStyles();
    // Agar top-nav da admin tugmasi allaqachon bo'lsa ham, qulay tezkor kirish uchun
    // faqat admin tugmasi ko'rinmayotgan sahifalarda suzuvchi tugma qo'yamiz
    let hasTopNavAdmin = false;
    try {
      hasTopNavAdmin = Boolean(document.querySelector('[onclick*="openNavModal(\'admin\')"], [onclick*="openNavModal(\\"admin\\")"]'));
    } catch (_) {
      hasTopNavAdmin = false;
    }
    if (hasTopNavAdmin) {
      if (existingFab) existingFab.remove();
      return;
    }
    if (!existingFab && document.body) {
      const fab = document.createElement("button");
      fab.id = "shisha-admin-fab";
      fab.type = "button";
      fab.textContent = "🛡️ Admin";
      fab.addEventListener("click", function () { openAdminPanel("dashboard"); });
      document.body.appendChild(fab);
    }
  }

  function hookGameFunctions() {
    // 1. DataService.fetchPackages va sendBroadcast ni ulash
    const ds = getDataServiceRef();
    if (ds && !ds.__saHooked) {
      ds.__saHooked = true;
      ds.fetchPackages = async function () {
        return cloneDeep(ADMIN_DATA.packages);
      };
      const origBroadcast = typeof ds.sendBroadcast === "function" ? ds.sendBroadcast.bind(ds) : null;
      ds.sendBroadcast = async function (text) {
        postChatAnnouncement(text, "info");
        if (origBroadcast) {
          try { await origBroadcast(text); } catch (_) {}
        }
        return true;
      };
    }

    // 2. openNavModal ni ushlab olish (admin, menu, baraban)
    if (typeof window.openNavModal === "function" && !window.openNavModal.__saWrapped) {
      const origOpenNav = window.openNavModal;
      const wrappedOpenNav = async function (id) {
        if (id === "admin") {
          openAdminPanel("dashboard");
          return;
        }
        if (id === "baraban") applyConfigToGlobals();
        const res = await origOpenNav.apply(this, arguments);
        if (id === "menu") {
          // Yangiliklar va qoidalarni admin tahrirlagan matn bilan yangilash
          const body = document.getElementById("feature-modal-body");
          if (body && ADMIN_DATA.content) {
            const newsLis = (ADMIN_DATA.content.news || []).map(function (n) {
              return "<li>" + escHtml(n) + "</li>";
            }).join("");
            body.innerHTML =
              '<div class="space-y-3">' +
                '<div class="p-3 rounded-xl bg-white/5 border border-white/15">' +
                  '<h3 class="text-xs font-extrabold text-pink-300 mb-1.5">📢 Yangiliklar</h3>' +
                  '<ul class="text-[11px] text-slate-200 space-y-1.5 list-disc pl-4">' + newsLis + '</ul>' +
                '</div>' +
                '<div class="p-3 rounded-xl bg-white/5 border border-white/15">' +
                  '<h3 class="text-xs font-extrabold text-cyan-300 mb-1.5">📜 H/K (Qoidalar)</h3>' +
                  '<p class="text-[11px] text-slate-200 leading-relaxed">' + escHtml(ADMIN_DATA.content.rules || "") + '</p>' +
                '</div>' +
              '</div>';
          }
        }
        return res;
      };
      wrappedOpenNav.__saWrapped = true;
      window.openNavModal = wrappedOpenNav;
    }

    // 3. Profil modalidagi "Tahrirlash" tugmasini to'liq admin panel muharririga ulash
    window.openAdminEditProfileModal = function (targetName) {
      if (!applyAdminIdentity()) {
        toast("Faqat Admin uchun!", "err");
        return;
      }
      const rec = findPlayerByQuery(targetName);
      openAdminPanel("players", rec ? getPlayerKey(rec) : null);
    };

    window.saveAdminProfileEdit = function (oldName) {
      const rec = findPlayerByQuery(oldName);
      if (rec) openAdminPanel("players", getPlayerKey(rec));
    };

    window.sendAdminBroadcast = function () {
      if (!applyAdminIdentity()) return;
      const inp = document.getElementById("admin-broadcast-input");
      const text = inp ? inp.value.trim() : "";
      if (!text) return;
      postChatAnnouncement(text, "info");
      if (inp) inp.value = "";
      toast("E'lon yuborildi!", "ok");
    };
  }

  /* =====================================================================
   * 13. GLOBAL API EKSPORTI VA ISHGA TUSHIRISH
   * ===================================================================== */
  window.ADMIN_CONFIG = ADMIN_IDENTITY;
  window.isAdminUser = checkIsAdmin;
  window.openAdminPanel = openAdminPanel;
  window.closeAdminPanel = closeAdminPanel;

  window.ShishaAdmin = {
    identity: ADMIN_IDENTITY,
    open: openAdminPanel,
    close: closeAdminPanel,
    isAdmin: checkIsAdmin,
    getData: function () { return cloneDeep(ADMIN_DATA); },
    getPackages: function () { return cloneDeep(ADMIN_DATA.packages); },
    getSmiles: function () { return cloneDeep(ADMIN_DATA.smiles); },
    getGifts: function () { return cloneDeep(ADMIN_DATA.gifts); },
    getPrivateTables: function () { return cloneDeep(ADMIN_DATA.privateTables); },
    getStartBonus: function () { return Number(ADMIN_DATA.economy.startBonus) || 7000; },
    getTicketPrice: function () { return Number(ADMIN_DATA.economy.barabanTicketPrice) || 10; },
    broadcast: postChatAnnouncement,
    giveBon: modifyPlayerBon,
    setVip: setPlayerVip,
    toggleTop: togglePlayerTop,
    syncFromSupabase: loadPlayersFromSupabase,
    refresh: refreshGameUI
  };

  function boot() {
    applyAdminIdentity();
    applyConfigToGlobals();
    hookGameFunctions();
    refreshGameUI();
    ensureFloatingAdminButton();
    testSupabaseConnection();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  // Telegram WebApp va onlayn-config.js kechroq yuklansa qayta tekshirish
  [300, 1000, 2500].forEach(function (delay) {
    setTimeout(function () {
      applyAdminIdentity();
      hookGameFunctions();
      ensureFloatingAdminButton();
      if (delay === 2500) refreshGameUI();
    }, delay);
  });
})();
