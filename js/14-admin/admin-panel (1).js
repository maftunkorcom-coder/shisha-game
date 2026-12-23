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

    return Array.from(map.values()).sort((a, b) => {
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
