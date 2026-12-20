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
