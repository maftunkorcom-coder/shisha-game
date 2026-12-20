"use strict";
// === Lenta & Stollar bo'limi v2 (shisha-game / JmSpinGameBot) ===
// Qayta dizayn, barcha bo'limlar tuzatilgan, real surat/ramka va mustaqil stol tizimi.
(function () {
  const LENTA_STORAGE_KEY = "shisha_lenta_state_v1";
  const DEFAULT_PRICE_BON = 50000;
  const MAX_SEATS = 12;

  const ICONS = {
    users: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    crown: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>',
    jump: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>',
    dice: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
    swords: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/></svg>',
    gamepad: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect width="20" height="12" x="2" y="6" rx="4"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    chevronUp: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>'
  };

  const defaultState = {
    tablePriceBon: DEFAULT_PRICE_BON,
    ownedTables: {}, // { [tableNum]: { ownerId, ownerName, password, expiresAt, createdAt } }
    queues: {},      // { [tableNum]: [ playerSnapshot ] }
    tableSeats: {},  // { [tableNum]: [ playerSnapshot ] } — har bir stol mustaqil
    lastRandomTable: null,
    onlineFilter: "all", // "all" | "female" | "male"
    expandedPlayers: false,
    battlesNotice: "Batllar bo'limi tez orada qo'shiladi! Yangilanishni kuting.",
    gamesCatalog: [
      { id: "bottle", title: "Butilka (Asosiy)", desc: "12 o'rinli stol, o'pish va reyting.", status: "Faol" },
      { id: "baraban", title: "Omad g'ildiragi", desc: "1,000 Bon bosh sovrinli baraban.", status: "Faol" },
      { id: "quiz", title: "Tezkor savol-javob", desc: "Tez orada qo'shiladi.", status: "Tez kunda" },
      { id: "duel", title: "Juftlik mini-o'yini", desc: "Tez orada qo'shiladi.", status: "Tez kunda" }
    ]
  };

  let stateCache = null;
  let currentBodyEl = null;
  let activePanel = null; // null | "buy" | "jump" | "random" | "battles" | "games" | "profile" | "pass"
  let pendingPassTable = null;
  let selectedProfile = null;
  let customHeaderBadgeEl = null;
  let badgeObserverStarted = false;

  // --- Yordamchi funksiyalar ---
  function cloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadLentaState(forceReload) {
    if (stateCache && !forceReload) return stateCache;
    try {
      const raw = localStorage.getItem(LENTA_STORAGE_KEY);
      if (!raw) {
        stateCache = cloneSafe(defaultState);
        return stateCache;
      }
      const parsed = JSON.parse(raw);
      stateCache = {
        ...cloneSafe(defaultState),
        ...parsed,
        tablePriceBon: Number(parsed.tablePriceBon) > 0 ? Number(parsed.tablePriceBon) : DEFAULT_PRICE_BON,
        ownedTables: parsed.ownedTables && typeof parsed.ownedTables === "object" ? parsed.ownedTables : {},
        queues: parsed.queues && typeof parsed.queues === "object" ? parsed.queues : {},
        tableSeats: parsed.tableSeats && typeof parsed.tableSeats === "object" ? parsed.tableSeats : {},
        gamesCatalog: Array.isArray(parsed.gamesCatalog) && parsed.gamesCatalog.length ? parsed.gamesCatalog : cloneSafe(defaultState.gamesCatalog)
      };
      return stateCache;
    } catch (_) {
      stateCache = cloneSafe(defaultState);
      return stateCache;
    }
  }

  function saveLentaState(state) {
    stateCache = state;
    try {
      localStorage.setItem(LENTA_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function esc(str) {
    if (typeof window.escapeHtml === "function") return window.escapeHtml(String(str ?? ""));
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeImgUrl(val) {
    if (typeof val !== "string") return "";
    const s = val.trim();
    if (!s) return "";
    // Agar Telegram/loyiha rasm havolasi yoki base64 yoki relative path bo'lsa
    if (/^(https?:\/\/|data:image\/[a-zA-Z0-9+.-]+;base64,|\/|\.\/|\.\.\/)/i.test(s)) {
      return s;
    }
    if (/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(s) && !/[\s<>"'`]/.test(s)) {
      return s;
    }
    return "";
  }

  function safeCssColor(val) {
    if (typeof val !== "string") return "";
    const s = val.trim();
    if (!s) return "";
    if (/^(#[0-9a-fA-F]{3,8}|rgba?\([^;{}]+\)|hsla?\([^;{}]+\)|linear-gradient\([^;{}]+\)|radial-gradient\([^;{}]+\)|[a-zA-Z]{3,20})$/.test(s)) {
      return s;
    }
    return "";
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

  function getGameState() {
    return window.GAME_STATE || (window.GAME_STATE = {
      activeTable: 1,
      bon: 100000,
      tables: {},
      user: { id: 1, name: "O'yinchi", gender: "male", emoji: "😎" }
    });
  }

  // Foydalanuvchi rasmini (avatar) va ramkasini barcha ehtimoliy maydonlardan olish
  function extractAvatarUrl(obj, isMe) {
    if (!obj || typeof obj !== "object") return "";
    const candidates = [
      obj.photoUrl, obj.photo_url, obj.avatarUrl, obj.avatar_url,
      obj.avatar, obj.photo, obj.img, obj.image, obj.pic, obj.picture,
      obj.avatarImg, obj.avatar_img, obj.userPhoto, obj.profilePhoto
    ];
    for (const c of candidates) {
      const url = safeImgUrl(c);
      if (url) return url;
    }
    if (isMe) {
      const tg = getTelegramUser();
      if (tg && tg.photo_url) {
        const tgUrl = safeImgUrl(tg.photo_url);
        if (tgUrl) return tgUrl;
      }
    }
    return "";
  }

  function normalizeFrameKey(val) {
    if (!val) return "";
    if (typeof val === "object") {
      return String(val.id || val.key || val.name || val.type || val.style || "").toLowerCase().trim();
    }
    return String(val).toLowerCase().trim();
  }

  function extractFrameMeta(obj, isMe) {
    const o = obj && typeof obj === "object" ? obj : {};
    let frameObj = (o.ramka && typeof o.ramka === "object") ? o.ramka :
                   (o.frame && typeof o.frame === "object") ? o.frame :
                   (o.avatarFrame && typeof o.avatarFrame === "object") ? o.avatarFrame : null;

    const rawAvatarFrame = o.avatarFrame || o.avatar_frame || o.photoFrame || o.photo_frame ||
      o.frame || o.ramka || o.frameId || o.frame_id || o.frameClass || o.frame_class ||
      o.borderStyle || o.ringStyle || "";

    let avatarFrameUrl = safeImgUrl(
      o.frameUrl || o.frame_url || o.avatarFrameUrl || o.avatar_frame_url ||
      o.ramkaUrl || o.ramka_url || (frameObj && (frameObj.url || frameObj.img || frameObj.image)) || ""
    );
    if (!avatarFrameUrl && typeof rawAvatarFrame === "string") {
      avatarFrameUrl = safeImgUrl(rawAvatarFrame);
    }

    const frameColor = safeCssColor(
      o.frameColor || o.frame_color || o.borderColor || o.border_color ||
      o.ringColor || o.ring_color || (frameObj && (frameObj.color || frameObj.borderColor || frameObj.gradient)) || ""
    );

    const nickFrameRaw = o.nickFrame || o.nick_frame || o.nameFrame || o.name_frame ||
      o.nickStyle || o.nick_style || o.nickBorder || o.nick_border || o.nickBadge ||
      o.nameStyle || o.name_style || rawAvatarFrame || "";

    const nickColor = safeCssColor(
      o.nickColor || o.nick_color || o.nameColor || o.name_color ||
      o.textColor || o.text_color || (frameObj && frameObj.nickColor) || ""
    );

    const badge = String(
      o.badge || o.vipBadge || o.vip_badge || (o.crown ? "👑" : "") ||
      ((o.vip || o.isVip || o.is_vip) ? "VIP" : "")
    ).trim();

    let avatarFrameKey = normalizeFrameKey(avatarFrameUrl ? "" : rawAvatarFrame);
    let nickFrameKey = normalizeFrameKey(nickFrameRaw);

    // Agar joriy foydalanuvchida global hook yoki localStorage ramka bo'lsa
    if (isMe && !avatarFrameKey && !avatarFrameUrl && !frameColor) {
      try {
        if (typeof window.getActiveFrame === "function") {
          const gf = window.getActiveFrame();
          if (gf) avatarFrameKey = normalizeFrameKey(gf);
        }
        const lsFrame = localStorage.getItem("shisha_active_frame") || localStorage.getItem("selectedFrame") || "";
        if (lsFrame && !avatarFrameKey) {
          const lsUrl = safeImgUrl(lsFrame);
          if (lsUrl) avatarFrameUrl = lsUrl;
          else avatarFrameKey = normalizeFrameKey(lsFrame);
        }
      } catch (_) {}
    }

    return {
      frameKey: avatarFrameKey,
      frameUrl: avatarFrameUrl,
      frameColor,
      nickFrameKey,
      nickColor,
      badge
    };
  }

  function resolveFramePreset(rawKey) {
    if (!rawKey) return "";
    const k = String(rawKey).toLowerCase();
    if (/gold|oltin|royal|crown|king/.test(k)) return "gold";
    if (/rainbow|kamalak|rgb|prisma|holo/.test(k)) return "rainbow";
    if (/fire|olov|flame|lava|phoenix|hot/.test(k)) return "fire";
    if (/ice|muz|diamond|olmos|frost|cyan|aqua|blue|neon-blue/.test(k)) return "ice";
    if (/neon|cyber|violet|purple|binafsha|galaxy/.test(k)) return "neon";
    if (/rose|pink|pushti|heart|yurak|sakura|love/.test(k)) return "rose";
    if (/emerald|green|yashil|nature|mint/.test(k)) return "emerald";
    if (/silver|kumush|metal|platina/.test(k)) return "silver";
    if (/vip|premium|pro/.test(k)) return "gold";
    if (/red|qizil|ruby|blood/.test(k)) return "fire";
    return "";
  }

  function normalizePlayer(raw, fallbackTable, isMe) {
    const o = raw && typeof raw === "object" ? raw : {};
    const tg = isMe ? getTelegramUser() : null;
    const id = o.id ?? o.userId ?? o.user_id ?? (tg && tg.id) ?? 1;
    const name = String(
      o.name || o.nick || o.nickname || o.username || o.firstName ||
      (tg && [tg.first_name, tg.last_name].filter(Boolean).join(" ")) || "O'yinchi"
    ).trim();
    const emojiRaw = (typeof o.emoji === "string" && o.emoji.trim()) ? o.emoji.trim() :
      ((typeof o.avatar === "string" && !safeImgUrl(o.avatar) && o.avatar.trim().length <= 8) ? o.avatar.trim() : "🙂");
    const genderVal = String(o.gender || o.sex || "").toLowerCase();
    const gender = (genderVal === "female" || genderVal === "f" || genderVal === "girl" || genderVal === "qiz") ? "female" : "male";
    const tableNum = Number(o.tableNum ?? o.table ?? o.roomId ?? fallbackTable ?? 1) || 1;
    const photoUrl = extractAvatarUrl(o, isMe);
    const frame = extractFrameMeta(o, isMe);

    return {
      id,
      name,
      emoji: emojiRaw,
      gender,
      tableNum,
      photoUrl,
      frameKey: frame.frameKey,
      frameUrl: frame.frameUrl,
      frameColor: frame.frameColor,
      nickFrameKey: frame.nickFrameKey,
      nickColor: frame.nickColor,
      badge: frame.badge,
      isOnline: o.isOnline !== false && o.online !== false
    };
  }

  function getCurrentUser() {
    const gs = getGameState();
    const u = gs.user || gs.currentUser || window.CURRENT_USER || {};
    const norm = normalizePlayer(u, Number(gs.activeTable) || 1, true);
    norm.role = u.role || (Number(norm.id) === 1 ? "admin" : "user");
    return norm;
  }

  function isAdminUser() {
    const u = getCurrentUser();
    return Number(u.id) === 1 || u.role === "admin" || Boolean(window.IS_ADMIN);
  }

  function getBonBalance() {
    const gs = getGameState();
    if (typeof gs.bon === "number") return gs.bon;
    if (gs.user && typeof gs.user.bon === "number") return gs.user.bon;
    return 0;
  }

  function setBonBalance(nextVal) {
    const gs = getGameState();
    const val = Math.max(0, Math.floor(Number(nextVal) || 0));
    if (typeof gs.bon === "number") gs.bon = val;
    if (gs.user && typeof gs.user.bon === "number") gs.user.bon = val;
    if (typeof window.updateBonDisplay === "function") {
      try { window.updateBonDisplay(val); } catch (_) {}
    }
  }

  function getTableList() {
    if (Array.isArray(window.TABLES) && window.TABLES.length) {
      return window.TABLES.map(Number).filter(n => Number.isFinite(n) && n > 0);
    }
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }

  function getActiveTable() {
    const gs = getGameState();
    const tables = getTableList();
    const t = Number(gs.activeTable);
    return Number.isFinite(t) && t > 0 ? t : (tables[0] || 1);
  }

  // --- Har bir stol uchun MUSTAQIL o'yinchilar ro'yxati ---
  function getExternalPlayersForTable(tableNum) {
    const gs = getGameState();
    const n = Number(tableNum);
    if (gs.tables && gs.tables[n] && Array.isArray(gs.tables[n].players)) {
      return gs.tables[n].players;
    }
    if (gs.tables && gs.tables[String(n)] && Array.isArray(gs.tables[String(n)].players)) {
      return gs.tables[String(n)].players;
    }
    return null;
  }

  function ensureTableRegistrySynced(state) {
    const gs = getGameState();
    const me = getCurrentUser();
    const myTable = getActiveTable();
    const tables = getTableList();

    // 1. Tashqi gs.tables mavjud bo'lsa, undagi har bir stolning real o'yinchilarini ko'chiramiz
    let foundExternalTables = false;
    if (gs.tables && typeof gs.tables === "object") {
      for (const t of tables) {
        const ext = getExternalPlayersForTable(t);
        if (Array.isArray(ext)) {
          foundExternalTables = true;
          state.tableSeats[String(t)] = ext.map(p => {
            const isMe = String(p.id ?? p.userId) === String(me.id);
            return normalizePlayer(p, t, isMe);
          });
        }
      }
    }

    // 2. Agar gs.tables yo'q bo'lsa, window.players ichidan tableNum bo'yicha taqsimlaymiz
    if (!foundExternalTables && Array.isArray(window.players) && window.players.length > 0) {
      const hasAnyTableSeats = Object.keys(state.tableSeats).some(k => Array.isArray(state.tableSeats[k]) && state.tableSeats[k].length > 0);
      if (!hasAnyTableSeats) {
        for (const p of window.players) {
          const isMe = String(p.id ?? p.userId) === String(me.id);
          const t = Number(p.tableNum ?? p.table ?? myTable) || myTable;
          const key = String(t);
          if (!Array.isArray(state.tableSeats[key])) state.tableSeats[key] = [];
          if (!state.tableSeats[key].some(x => String(x.id) === String(p.id ?? p.name))) {
            state.tableSeats[key].push(normalizePlayer(p, t, isMe));
          }
        }
      }
    }

    // 3. Joriy o'yinchi kamida o'zi turgan activeTable da o'tirishini kafolatlaymiz (boshqa stollarga tegmasdan!)
    let mePresent = false;
    for (const k of Object.keys(state.tableSeats)) {
      const arr = Array.isArray(state.tableSeats[k]) ? state.tableSeats[k] : [];
      if (arr.some(p => String(p.id) === String(me.id))) {
        mePresent = true;
        // Agar boshqa joyda bo'lsa ham photo/frame ma'lumotlarini yangilab qo'yamiz
        state.tableSeats[k] = arr.map(p => String(p.id) === String(me.id) ? { ...p, ...me, tableNum: Number(k) } : p);
      }
    }
    if (!mePresent) {
      const key = String(myTable);
      if (!Array.isArray(state.tableSeats[key])) state.tableSeats[key] = [];
      state.tableSeats[key].push({ ...me, tableNum: myTable });
    }
  }

  function getTableMembers(tableNum, state) {
    const st = state || loadLentaState();
    const key = String(Number(tableNum));
    const list = st.tableSeats && Array.isArray(st.tableSeats[key]) ? st.tableSeats[key] : [];
    return list;
  }

  function getTablePlayersCount(tableNum, state) {
    const st = state || loadLentaState();
    // Soxta son yo'q! Faqat real o'tirganlar soni (bo'sh stol = 0/12)
    return Math.min(MAX_SEATS, getTableMembers(tableNum, st).length);
  }

  function getAllOnlinePlayers(state) {
    const st = state || loadLentaState();
    const me = getCurrentUser();
    const result = [];
    const seen = new Set();

    // 1. Barcha stollarda o'tirgan o'yinchilar
    const seatKeys = Object.keys(st.tableSeats || {}).sort((a, b) => Number(a) - Number(b));
    for (const k of seatKeys) {
      const tNum = Number(k);
      const members = Array.isArray(st.tableSeats[k]) ? st.tableSeats[k] : [];
      const count = members.length;
      for (const p of members) {
        const pKey = String(p.id ?? p.name);
        if (seen.has(pKey)) continue;
        seen.add(pKey);
        const norm = normalizePlayer(p, tNum, String(p.id) === String(me.id));
        norm.tableNum = tNum;
        norm.seatCount = Math.min(MAX_SEATS, count);
        result.push(norm);
      }
    }

    // 2. Qo'shimcha global onlayn ro'yxatlar bo'lsa (dublikatsiz qo'shamiz)
    const extraSources = [window.ONLINE_PLAYERS, window.ALL_PLAYERS, window.players];
    for (const src of extraSources) {
      if (!Array.isArray(src)) continue;
      for (const raw of src) {
        const pKey = String(raw && (raw.id ?? raw.userId ?? raw.name));
        if (!pKey || seen.has(pKey)) continue;
        seen.add(pKey);
        const tNum = Number(raw.tableNum ?? raw.table ?? getActiveTable()) || getActiveTable();
        const norm = normalizePlayer(raw, tNum, String(raw.id) === String(me.id));
        norm.tableNum = tNum;
        norm.seatCount = getTablePlayersCount(tNum, st);
        result.push(norm);
      }
    }

    return result;
  }

  function isTableOwnershipActive(tableNum, state) {
    const info = state.ownedTables[String(tableNum)];
    if (!info) return false;
    if (!info.expiresAt) return true;
    return Date.now() < Number(info.expiresAt);
  }

  function movePlayerToTable(playerInput, toTableNum, state) {
    const st = state || loadLentaState();
    const gs = getGameState();
    const targetNum = Number(toTableNum);
    const targetKey = String(targetNum);
    const me = getCurrentUser();
    const pObj = normalizePlayer(playerInput || me, targetNum, String((playerInput || me).id) === String(me.id));
    const pId = String(pObj.id);

    let fromTable = null;
    if (!st.tableSeats || typeof st.tableSeats !== "object") st.tableSeats = {};

    // Faqat SHU o'yinchini eski stolidan olib tashlaymiz — boshqa o'yinchilar o'z stolida QOLADI!
    for (const k of Object.keys(st.tableSeats)) {
      const arr = Array.isArray(st.tableSeats[k]) ? st.tableSeats[k] : [];
      const hadPlayer = arr.some(x => String(x.id) === pId);
      if (hadPlayer) {
        if (Number(k) !== targetNum) fromTable = Number(k);
        st.tableSeats[k] = arr.filter(x => String(x.id) !== pId);
        // gs.tables sinxronizatsiyasi (boshqa o'yinchilarni saqlagan holda)
        if (!gs.tables) gs.tables = {};
        gs.tables[k] = { ...(gs.tables[k] || {}), players: st.tableSeats[k] };
      }
    }

    // Target stolga joylashtiramiz (bo'sh bo'lsa yolg'iz o'zi o'tiradi: 1/12)
    if (!Array.isArray(st.tableSeats[targetKey])) st.tableSeats[targetKey] = [];
    const targetArr = st.tableSeats[targetKey].filter(x => String(x.id) !== pId);
    targetArr.push({ ...pObj, tableNum: targetNum });
    st.tableSeats[targetKey] = targetArr;

    // Navbatdan olib tashlaymiz (agar avval turgan bo'lsa)
    if (Array.isArray(st.queues[targetNum])) {
      st.queues[targetNum] = st.queues[targetNum].filter(x => String(x.id) !== pId);
    }

    if (!gs.tables) gs.tables = {};
    gs.tables[targetNum] = { ...(gs.tables[targetNum] || {}), players: targetArr };

    if (pId === String(me.id)) {
      gs.activeTable = targetNum;
    }

    saveLentaState(st);

    const isSolo = targetArr.length === 1;
    // Server / WebSocket / tashqi modul uchun tayyor signal
    try {
      window.dispatchEvent(new CustomEvent("shisha:tableChanged", {
        detail: { tableNum: targetNum, fromTable, user: pObj, members: targetArr, solo: isSolo }
      }));
    } catch (_) {}

    if (typeof window.onLentaTableMove === "function") {
      try { window.onLentaTableMove({ tableNum: targetNum, fromTable, user: pObj, members: targetArr, solo: isSolo }); } catch (_) {}
    }
    if (window.socket && typeof window.socket.emit === "function") {
      try { window.socket.emit("lenta:joinTable", { tableNum: targetNum, fromTable, user: pObj }); } catch (_) {}
    }

    return { ok: true, tableNum: targetNum, fromTable, members: targetArr, solo: isSolo };
  }

  function enterOrQueueTable(tableNum, passwordInput, state) {
    const st = state || loadLentaState();
    ensureTableRegistrySynced(st);
    const num = Number(tableNum);
    const tables = getTableList();

    if (!tables.includes(num)) {
      showToast("Bunday stol raqami mavjud emas!", "error");
      return { ok: false };
    }

    const me = getCurrentUser();
    const ownerInfo = isTableOwnershipActive(num, st) ? st.ownedTables[String(num)] : null;
    if (ownerInfo && ownerInfo.password && String(ownerInfo.ownerId) !== String(me.id) && !isAdminUser()) {
      if (String(passwordInput || "") !== String(ownerInfo.password)) {
        if (passwordInput) showToast("Stol paroli noto'g'ri!", "error");
        return { ok: false, needPassword: true, tableNum: num };
      }
    }

    const members = getTableMembers(num, st);
    const alreadyHere = members.some(p => String(p.id) === String(me.id));
    if (alreadyHere && getActiveTable() === num) {
      showToast(`Siz allaqachon Stol #${num} dasiz (${members.length}/${MAX_SEATS}).`);
      return { ok: true, alreadyHere: true, solo: members.length === 1 };
    }

    if (!alreadyHere && members.length >= MAX_SEATS) {
      const queue = Array.isArray(st.queues[num]) ? st.queues[num] : [];
      if (!queue.some(item => String(item.id) === String(me.id))) {
        queue.push({ ...me, tableNum: num, joinedAt: Date.now() });
        st.queues[num] = queue;
        saveLentaState(st);
      }
      const pos = queue.findIndex(item => String(item.id) === String(me.id)) + 1;
      showToast(`Stol #${num} to'liq (${MAX_SEATS}/${MAX_SEATS}). Navbatga qo'shildingiz (#${pos}).`, "warn");
      return { ok: true, queued: true, position: pos, tableNum: num };
    }

    const moveRes = movePlayerToTable(me, num, st);

    if (typeof window.switchTable === "function") {
      try { window.switchTable(num, { solo: moveRes.solo, members: moveRes.members, fromTable: moveRes.fromTable }); } catch (_) {}
    }

    updateHeaderTableBadge(num);

    if (moveRes.solo) {
      showToast(`Stol #${num} ga o'tdingiz. Hozir yolg'izsiz (1/${MAX_SEATS}) — istalgan o'yinchi qo'shila oladi!`);
    } else {
      showToast(`Stol #${num} ga o'tdingiz (${moveRes.members.length}/${MAX_SEATS}).`);
    }

    return { ok: true, queued: false, solo: moveRes.solo, tableNum: num, count: moveRes.members.length };
  }

  function syncExternalTables(tablesMap) {
    if (!tablesMap || typeof tablesMap !== "object") return;
    const st = loadLentaState();
    const me = getCurrentUser();
    for (const k of Object.keys(tablesMap)) {
      const list = Array.isArray(tablesMap[k]) ? tablesMap[k] : (tablesMap[k] && Array.isArray(tablesMap[k].players) ? tablesMap[k].players : []);
      st.tableSeats[String(k)] = list.map(p => normalizePlayer(p, Number(k), String(p.id) === String(me.id)));
      const gs = getGameState();
      if (!gs.tables) gs.tables = {};
      gs.tables[k] = { ...(gs.tables[k] || {}), players: st.tableSeats[String(k)] };
    }
    saveLentaState(st);
    if (currentBodyEl && document.body.contains(currentBodyEl)) {
      refreshLentaUI(currentBodyEl);
    }
  }

  function showToast(msg, type) {
    const t = type || "info";
    if (typeof window.showToast === "function") {
      try { window.showToast(msg, t); return; } catch (_) {}
    }
    const host = (currentBodyEl && currentBodyEl.querySelector("#lentaToastHost")) || document.getElementById("lentaToastHost");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "lenta-toast lenta-toast--" + t;
    el.textContent = msg;
    host.innerHTML = "";
    host.appendChild(el);
    clearTimeout(host._timer);
    host._timer = setTimeout(() => {
      el.classList.add("is-leaving");
      setTimeout(() => el.remove(), 180);
    }, 2800);
  }

  // --- Avatar & Ramka HTML generatorlari ---
  function renderAvatarHtml(player, sizeClass) {
    const sz = sizeClass || "md";
    const preset = resolveFramePreset(player.frameKey);
    const ringClass = preset ? `lenta-frame--${preset}` : (player.frameColor ? "lenta-frame--custom" : "");
    const customStyle = (!preset && player.frameColor)
      ? `style="--lenta-frame-color:${esc(player.frameColor)};"`
      : "";
    const initial = esc((player.name || "?").trim().charAt(0).toUpperCase() || "?");
    const hasPhoto = Boolean(player.photoUrl);

    return `
      <span class="lenta-avatar lenta-avatar--${sz} ${ringClass}" ${customStyle}>
        <span class="lenta-avatar-inner">
          ${hasPhoto
            ? `<img class="lenta-avatar-img" src="${esc(player.photoUrl)}" alt="${esc(player.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
               <span class="lenta-avatar-fallback" style="display:none;">${esc(player.emoji || initial)}</span>`
            : `<span class="lenta-avatar-fallback">${esc(player.emoji || initial)}</span>`
          }
        </span>
        ${player.frameUrl ? `<img class="lenta-avatar-frame-img" src="${esc(player.frameUrl)}" alt="" loading="lazy" decoding="async" />` : ""}
        ${sz !== "xs" ? `<span class="lenta-online-dot" aria-hidden="true"></span>` : ""}
      </span>
    `;
  }

  function renderNickHtml(player) {
    const preset = resolveFramePreset(player.nickFrameKey);
    const hasNickFrame = Boolean(preset || player.nickColor);
    const nickClass = preset ? `lenta-nick--${preset}` : (player.nickColor ? "lenta-nick--custom" : "");
    const nickStyle = player.nickColor ? `style="--lenta-nick-color:${esc(player.nickColor)};"` : "";
    const badgeHtml = player.badge
      ? `<span class="lenta-nick-badge">${esc(player.badge)}</span>`
      : "";
    return `<span class="lenta-nick ${hasNickFrame ? "has-frame " + nickClass : ""}" ${nickStyle}>${esc(player.name)}</span>${badgeHtml}`;
  }

  // --- CSS dizayn (zamonaviy, tezkor, dark glassmorphism) ---
  function injectLentaStyles() {
    let style = document.getElementById("lentaCustomStylesV2");
    if (style) return;
    const oldStyle = document.getElementById("lentaCustomStyles");
    if (oldStyle) oldStyle.remove();

    style = document.createElement("style");
    style.id = "lentaCustomStylesV2";
    style.textContent = `
      /* === Yuqori paneldagi stol raqami pill tugmasi: 7 ↻ === */
      .lenta-hdr-pill {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 5px !important;
        height: 32px !important;
        min-width: 54px !important;
        padding: 0 10px 0 11px !important;
        border-radius: 999px !important;
        background: linear-gradient(135deg, rgba(236,72,153,.20), rgba(139,92,246,.24)) !important;
        border: 1.5px solid rgba(236,72,153,.72) !important;
        box-shadow: 0 0 12px rgba(236,72,153,.28), inset 0 1px 0 rgba(255,255,255,.16) !important;
        color: #ffffff !important;
        font-size: 13px !important;
        font-weight: 800 !important;
        line-height: 1 !important;
        cursor: pointer !important;
        user-select: none !important;
        -webkit-tap-highlight-color: transparent !important;
        transition: transform .12s ease, box-shadow .15s ease !important;
      }
      .lenta-hdr-pill:active { transform: scale(.93) !important; }
      .lenta-hdr-num {
        font-size: 13px;
        font-weight: 900;
        color: #fff;
        letter-spacing: -.01em;
      }
      .lenta-hdr-arrow {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #f472b6;
        transition: transform .3s ease;
      }
      .lenta-hdr-pill:hover .lenta-hdr-arrow,
      .lenta-hdr-pill:active .lenta-hdr-arrow {
        transform: rotate(180deg);
      }

      /* === O'rnatilgan tezkor modal wrapper (agar asosiy HTML da bo'lmasa) === */
      .lenta-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(5, 8, 17, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 10px;
        opacity: 0;
        pointer-events: none;
        transition: opacity .15s ease;
      }
      .lenta-modal-overlay.is-open {
        opacity: 1;
        pointer-events: auto;
      }
      .lenta-modal-sheet {
        width: 100%;
        max-width: 430px;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        background: linear-gradient(180deg, #131b2e 0%, #0d1322 100%);
        border: 1px solid rgba(255,255,255,.12);
        border-radius: 22px;
        box-shadow: 0 24px 60px rgba(0,0,0,.6);
        overflow: hidden;
        transform: translateY(10px) scale(.985);
        transition: transform .16s ease;
      }
      .lenta-modal-overlay.is-open .lenta-modal-sheet {
        transform: translateY(0) scale(1);
      }
      .lenta-modal-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        border-bottom: 1px solid rgba(255,255,255,.08);
        flex-shrink: 0;
      }
      .lenta-modal-title-wrap { display: flex; align-items: center; gap: 8px; }
      .lenta-modal-title-ico {
        width: 28px; height: 28px; border-radius: 9px;
        display: inline-flex; align-items: center; justify-content: center;
        background: rgba(139,92,246,.2); color: #c4b5fd;
      }
      .lenta-modal-title { font-size: 15px; font-weight: 800; color: #f8fafc; }
      .lenta-modal-close {
        width: 30px; height: 30px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,.14);
        background: rgba(255,255,255,.06);
        color: #cbd5e1;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer;
      }
      .lenta-modal-scroll {
        padding: 12px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }

      /* === Asosiy Lenta Dizayni === */
      .lenta-wrap {
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        position: relative;
      }
      .lenta-wrap * { box-sizing: border-box; }
      .lenta-status-strip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 2px;
        gap: 8px;
      }
      .lenta-live-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(16,185,129,.14);
        border: 1px solid rgba(52,211,153,.35);
        color: #6ee7b7;
        font-size: 11px;
        font-weight: 800;
      }
      .lenta-live-dot {
        width: 7px; height: 7px; border-radius: 50%;
        background: #34d399;
        box-shadow: 0 0 8px rgba(52,211,153,.85);
      }
      .lenta-bon-pill {
        font-size: 11px;
        font-weight: 700;
        color: #fbbf24;
        padding: 4px 9px;
        border-radius: 999px;
        background: rgba(245,158,11,.12);
        border: 1px solid rgba(251,191,36,.28);
      }

      .lenta-hero-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .lenta-hero-btn {
        border: 1px solid rgba(255,255,255,.16);
        background: linear-gradient(145deg, rgba(30,41,59,.92), rgba(17,24,39,.95));
        color: #f8fafc;
        border-radius: 16px;
        padding: 12px 10px;
        text-align: center;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        -webkit-tap-highlight-color: transparent;
        transition: transform .1s ease, border-color .15s ease, box-shadow .15s ease;
      }
      .lenta-hero-btn:active { transform: scale(.96); }
      .lenta-hero-btn--accent {
        background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%);
        border-color: rgba(255,255,255,.32);
        box-shadow: 0 8px 20px rgba(236,72,153,.24);
      }
      .lenta-hero-btn--jump {
        border-color: rgba(139,92,246,.42);
      }
      .lenta-hero-btn.is-selected {
        border-color: #f472b6;
        box-shadow: 0 0 0 2px rgba(244,114,182,.28);
      }
      .lenta-hero-title {
        display: inline-flex; align-items: center; gap: 5px;
        font-size: 13px; font-weight: 800; line-height: 1.2;
      }
      .lenta-hero-sub { font-size: 10.5px; opacity: .88; font-weight: 600; }

      .lenta-sub-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
      .lenta-sub-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        padding: 9px 6px;
        border-radius: 12px;
        border: 1px solid rgba(255,255,255,.12);
        background: rgba(23,30,49,.92);
        color: #e2e8f0;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: transform .1s ease, border-color .14s ease, background .14s ease;
      }
      .lenta-sub-btn:active { transform: scale(.95); }
      .lenta-sub-btn.is-selected {
        background: rgba(139,92,246,.24);
        border-color: #a78bfa;
        color: #fff;
      }
      .lenta-sub-btn svg { color: #cbd5e1; flex-shrink: 0; }
      .lenta-sub-btn.is-selected svg { color: #f472b6; }

      /* === Dinamik ochiluvchi panel === */
      .lenta-panel {
        padding: 12px;
        border-radius: 16px;
        background: rgba(11,17,32,.96);
        border: 1px solid rgba(244,114,182,.4);
        box-shadow: 0 10px 26px rgba(0,0,0,.35);
        display: flex;
        flex-direction: column;
        gap: 9px;
        animation: lentaPanelIn .16s ease-out;
      }
      @keyframes lentaPanelIn {
        from { opacity: 0; transform: translateY(-6px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .lenta-panel-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .lenta-panel-title { font-size: 13px; font-weight: 800; color: #f8fafc; }
      .lenta-panel-close {
        width: 24px; height: 24px; border-radius: 8px;
        border: 1px solid rgba(255,255,255,.14);
        background: rgba(255,255,255,.06);
        color: #cbd5e1;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer;
      }
      .lenta-btn {
        border: 1px solid rgba(255,255,255,.16);
        background: rgba(30,41,59,.95);
        color: #fff;
        border-radius: 12px;
        padding: 9px 12px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .lenta-btn:active { transform: scale(.96); }
      .lenta-btn--accent {
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        border-color: rgba(255,255,255,.28);
      }
      .lenta-row-gap { display: flex; gap: 6px; align-items: center; }
      .lenta-input {
        width: 100%;
        padding: 9px 11px;
        border-radius: 11px;
        border: 1px solid rgba(255,255,255,.18);
        background: rgba(15,23,42,.95);
        color: #fff;
        font-size: 12.5px;
        outline: none;
      }
      .lenta-input:focus { border-color: #f472b6; }
      .lenta-note { font-size: 11.5px; color: #cbd5e1; line-height: 1.45; }
      .lenta-divider { border: 0; border-top: 1px solid rgba(255,255,255,.1); margin: 2px 0; }
      .lenta-game-item {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 10px;
        border-radius: 12px;
        background: rgba(255,255,255,.05);
        border: 1px solid rgba(255,255,255,.08);
      }
      .lenta-game-btn {
        padding: 5px 10px; border-radius: 9px; font-size: 11px; font-weight: 800;
        border: 0; cursor: pointer;
        background: linear-gradient(135deg, #10b981, #059669); color: #fff;
      }
      .lenta-soon-pill {
        padding: 4px 8px; border-radius: 9px; font-size: 10px; font-weight: 800;
        background: rgba(245,158,11,.15); color: #fbbf24; border: 1px solid rgba(251,191,36,.3);
      }

      /* === Kartalar (Onlayn & Stollar) === */
      .lenta-card {
        background: rgba(20,27,45,.86);
        border: 1px solid rgba(255,255,255,.09);
        border-radius: 17px;
        padding: 11px;
      }
      .lenta-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 9px;
      }
      .lenta-card-title { font-size: 13px; font-weight: 800; color: #f1f5f9; }
      .lenta-count-dim { color: #94a3b8; font-weight: 700; }
      .lenta-filter-pills {
        display: inline-flex;
        padding: 2px;
        border-radius: 10px;
        background: rgba(15,23,42,.9);
        border: 1px solid rgba(255,255,255,.08);
        gap: 2px;
      }
      .lenta-chip {
        padding: 5px 9px;
        border-radius: 8px;
        border: 0;
        background: transparent;
        color: #94a3b8;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background .12s ease, color .12s ease;
      }
      .lenta-chip.is-active {
        background: linear-gradient(135deg, #ec4899, #9333ea);
        color: #fff;
      }

      /* === Onlayn o'yinchilar ro'yxati === */
      .lenta-online-list { display: flex; flex-direction: column; gap: 7px; }
      .lenta-player-row {
        display: grid;
        grid-template-columns: 1fr 48px 54px;
        gap: 6px;
        align-items: center;
        padding: 5px 7px;
        border-radius: 13px;
        background: rgba(255,255,255,.04);
        border: 1px solid rgba(255,255,255,.08);
        transition: background .12s ease, border-color .12s ease;
      }
      .lenta-player-row:active { background: rgba(255,255,255,.08); }
      .lenta-player-main {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
        padding: 0;
        border: 0;
        background: transparent;
        color: #fff;
        text-align: left;
        cursor: pointer;
      }
      .lenta-player-meta {
        display: flex;
        align-items: center;
        gap: 5px;
        min-width: 0;
        overflow: hidden;
      }
      .lenta-mini-tbl, .lenta-mini-cap {
        height: 29px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 800;
        border: 1px solid rgba(148,163,184,.25);
        background: rgba(30,41,59,.92);
        color: #e2e8f0;
      }
      .lenta-mini-tbl { cursor: pointer; }
      .lenta-mini-tbl:active { transform: scale(.94); }
      .lenta-mini-cap--open { color: #6ee7b7; border-color: rgba(52,211,153,.32); background: rgba(16,185,129,.12); }
      .lenta-mini-cap--mid  { color: #fde68a; border-color: rgba(251,191,36,.32); background: rgba(245,158,11,.12); }
      .lenta-mini-cap--full { color: #fda4af; border-color: rgba(244,63,94,.42); background: rgba(244,63,94,.16); }

      /* === Avatar & Ramka stillari === */
      .lenta-avatar {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        padding: 2px;
        flex-shrink: 0;
        background: rgba(148,163,184,.35);
      }
      .lenta-avatar--md { width: 38px; height: 38px; }
      .lenta-avatar--lg { width: 54px; height: 54px; padding: 3px; }
      .lenta-avatar--xs { width: 20px; height: 20px; padding: 1px; margin-left: -6px; border: 1.5px solid #141b2d; }
      .lenta-avatar--xs:first-child { margin-left: 0; }
      .lenta-avatar-inner {
        width: 100%; height: 100%;
        border-radius: 50%;
        overflow: hidden;
        background: #1e293b;
        display: flex; align-items: center; justify-content: center;
      }
      .lenta-avatar-img {
        width: 100%; height: 100%;
        object-fit: cover;
        display: block;
      }
      .lenta-avatar-fallback { font-size: 16px; line-height: 1; }
      .lenta-avatar--lg .lenta-avatar-fallback { font-size: 24px; }
      .lenta-avatar--xs .lenta-avatar-fallback { font-size: 10px; }
      .lenta-avatar-frame-img {
        position: absolute;
        inset: -14%;
        width: 128%;
        height: 128%;
        object-fit: contain;
        pointer-events: none;
        z-index: 2;
      }
      .lenta-online-dot {
        position: absolute;
        right: -1px; bottom: -1px;
        width: 9px; height: 9px;
        border-radius: 50%;
        background: #22c55e;
        border: 1.8px solid #141b2d;
        z-index: 3;
      }
      .lenta-avatar--lg .lenta-online-dot { width: 12px; height: 12px; right: 1px; bottom: 1px; }

      /* Ramka presetlari */
      .lenta-frame--gold    { background: linear-gradient(135deg, #fde047, #f59e0b, #fef08a); box-shadow: 0 0 9px rgba(245,158,11,.55); }
      .lenta-frame--neon    { background: linear-gradient(135deg, #a855f7, #ec4899, #6366f1); box-shadow: 0 0 9px rgba(168,85,247,.6); }
      .lenta-frame--ice     { background: linear-gradient(135deg, #67e8f9, #3b82f6, #e0f2fe); box-shadow: 0 0 9px rgba(56,189,248,.58); }
      .lenta-frame--rose    { background: linear-gradient(135deg, #fb7185, #ec4899, #fda4af); box-shadow: 0 0 9px rgba(244,114,182,.55); }
      .lenta-frame--fire    { background: linear-gradient(135deg, #ef4444, #f97316, #fde047); box-shadow: 0 0 9px rgba(249,115,22,.55); }
      .lenta-frame--emerald { background: linear-gradient(135deg, #34d399, #10b981, #a7f3d0); box-shadow: 0 0 9px rgba(16,185,129,.55); }
      .lenta-frame--silver  { background: linear-gradient(135deg, #e2e8f0, #94a3b8, #f8fafc); box-shadow: 0 0 6px rgba(203,213,225,.45); }
      .lenta-frame--rainbow { background: conic-gradient(#f43f5e, #f59e0b, #eab308, #22c55e, #3b82f6, #a855f7, #f43f5e); box-shadow: 0 0 10px rgba(236,72,153,.55); }
      .lenta-frame--custom  { background: var(--lenta-frame-color); box-shadow: 0 0 8px var(--lenta-frame-color); }

      /* Nik ramka & ranglari */
      .lenta-nick {
        font-size: 12.5px;
        font-weight: 800;
        color: #f8fafc;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }
      .lenta-nick.has-frame {
        padding: 2px 7px;
        border-radius: 7px;
        border: 1px solid rgba(255,255,255,.22);
        background: rgba(255,255,255,.06);
        font-size: 12px;
      }
      .lenta-nick--gold    { border-color: rgba(250,204,21,.65) !important; background: rgba(245,158,11,.15) !important; color: #fef08a !important; }
      .lenta-nick--neon    { border-color: rgba(192,132,252,.65) !important; background: rgba(139,92,246,.18) !important; color: #f5d0fe !important; }
      .lenta-nick--ice     { border-color: rgba(56,189,248,.65) !important; background: rgba(14,165,233,.16) !important; color: #bae6fd !important; }
      .lenta-nick--rose    { border-color: rgba(244,114,182,.65) !important; background: rgba(236,72,153,.16) !important; color: #fbcfe8 !important; }
      .lenta-nick--fire    { border-color: rgba(251,146,60,.65) !important; background: rgba(239,68,68,.16) !important; color: #fed7aa !important; }
      .lenta-nick--emerald { border-color: rgba(52,211,153,.65) !important; background: rgba(16,185,129,.16) !important; color: #a7f3d0 !important; }
      .lenta-nick--rainbow { border-color: rgba(244,114,182,.7) !important; background: linear-gradient(90deg, rgba(244,63,94,.2), rgba(168,85,247,.2), rgba(56,189,248,.2)) !important; color: #fff !important; }
      .lenta-nick--custom  { border-color: var(--lenta-nick-color) !important; color: var(--lenta-nick-color) !important; }
      .lenta-nick-badge {
        flex-shrink: 0;
        padding: 1px 5px;
        border-radius: 5px;
        font-size: 9px;
        font-weight: 900;
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: #111827;
      }

      .lenta-expand-btn {
        width: 100%;
        margin-top: 8px;
        padding: 7px;
        border-radius: 10px;
        border: 1px solid rgba(255,255,255,.11);
        background: rgba(255,255,255,.05);
        color: #cbd5e1;
        font-size: 11.5px;
        font-weight: 700;
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        cursor: pointer;
      }

      /* === Stollar 3 ustunli karta setkasi === */
      .lenta-tables-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
      }
      .lenta-tbl-card {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 6px;
        padding: 8px;
        border-radius: 13px;
        border: 1px solid rgba(255,255,255,.1);
        background: rgba(15,23,42,.72);
        color: #fff;
        text-align: left;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: transform .1s ease, border-color .14s ease, background .14s ease;
      }
      .lenta-tbl-card:active { transform: scale(.95); }
      .lenta-tbl-card.is-current {
        border-color: rgba(168,85,247,.8);
        background: linear-gradient(145deg, rgba(139,92,246,.22), rgba(236,72,153,.14));
      }
      .lenta-tbl-top {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
      }
      .lenta-tbl-num { font-size: 13px; font-weight: 900; color: #f8fafc; display: inline-flex; align-items: center; gap: 3px; }
      .lenta-tbl-lock { color: #fbbf24; display: inline-flex; }
      .lenta-tbl-avatars { display: flex; align-items: center; min-height: 20px; }
      .lenta-tbl-empty-txt { font-size: 10px; color: #64748b; font-weight: 600; }
      .lenta-tbl-bottom { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
      .lenta-tbl-cnt { font-size: 10.5px; color: #94a3b8; font-weight: 700; }
      .lenta-tbl-pill {
        padding: 2px 6px;
        border-radius: 6px;
        font-size: 9.5px;
        font-weight: 800;
      }
      .lenta-tbl-pill--empty { background: rgba(14,165,233,.15); color: #7dd3fc; }
      .lenta-tbl-pill--solo  { background: rgba(56,189,248,.18); color: #bae6fd; }
      .lenta-tbl-pill--open  { background: rgba(16,185,129,.18); color: #6ee7b7; }
      .lenta-tbl-pill--me    { background: rgba(168,85,247,.32); color: #f3e8ff; }
      .lenta-tbl-pill--full  { background: rgba(245,158,11,.2); color: #fcd34d; }

      /* === Profil mini-kartasi === */
      .lenta-profile-card {
        display: flex; align-items: center; gap: 11px;
        padding: 6px 2px;
      }
      .lenta-profile-info { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1; }
      .lenta-empty-box {
        padding: 14px 10px;
        text-align: center;
        border-radius: 12px;
        background: rgba(255,255,255,.03);
        font-size: 11.5px;
        color: #94a3b8;
      }

      /* === Toast === */
      #lentaToastHost {
        position: sticky; bottom: 4px; z-index: 40;
        display: flex; flex-direction: column; align-items: center;
        pointer-events: none;
      }
      .lenta-toast {
        width: 100%;
        padding: 9px 12px;
        border-radius: 11px;
        font-size: 11.5px;
        font-weight: 700;
        text-align: center;
        background: rgba(15,23,42,.97);
        border: 1px solid rgba(52,211,153,.6);
        color: #ecfdf5;
        box-shadow: 0 8px 22px rgba(0,0,0,.45);
        transition: opacity .18s ease, transform .18s ease;
      }
      .lenta-toast--error { border-color: rgba(248,113,113,.75); color: #fef2f2; }
      .lenta-toast--warn  { border-color: rgba(251,191,36,.75); color: #fef3c7; }
      .lenta-toast.is-leaving { opacity: 0; transform: translateY(4px); }
    `;
    document.head.appendChild(style);
  }

  // --- Dinamik panel HTML lari ---
  function buildPanelHtml(state) {
    const tables = getTableList();
    const me = getCurrentUser();
    const activeTable = getActiveTable();

    if (activePanel === "buy") {
      const ownedList = tables.filter(n =>
        isTableOwnershipActive(n, state) && String(state.ownedTables[String(n)].ownerId) === String(me.id)
      );
      return `
        <div class="lenta-panel-head">
          <span class="lenta-panel-title">Stol sotib olish (1 oy)</span>
          <button type="button" class="lenta-panel-close" data-lenta-action="close-panel" aria-label="Yopish">${ICONS.close}</button>
        </div>
        <div class="lenta-note">
          Narx: <b style="color:#fbbf24;">${Number(state.tablePriceBon).toLocaleString()} Bon</b> •
          Balansingiz: <b style="color:#6ee7b7;">${getBonBalance().toLocaleString()} Bon</b>
        </div>
        <div class="lenta-hero-grid">
          <select id="buyTableNum" class="lenta-input">
            ${tables.map(n => `<option value="${n}">Stol #${n} ${isTableOwnershipActive(n, state) ? "(Band)" : "(Bo'sh)"}</option>`).join("")}
          </select>
          <input id="buyTablePass" type="password" maxlength="20" placeholder="Parol (ixtiyoriy)" class="lenta-input" />
        </div>
        <button type="button" class="lenta-btn lenta-btn--accent" data-lenta-action="confirm-buy">1 oylikka sotib olish</button>
        ${ownedList.length ? `<div class="lenta-note">Sizning stollaringiz: <b>${ownedList.map(n => "#" + n).join(", ")}</b></div>` : ""}
        ${isAdminUser() ? `
          <hr class="lenta-divider" />
          <div class="lenta-note" style="color:#38bdf8;"><b>Admin (ID 1):</b> 1 oylik narxni o'zgartirish</div>
          <div class="lenta-row-gap">
            <input id="adminPriceInput" type="number" min="100" step="100" value="${Number(state.tablePriceBon)}" class="lenta-input" />
            <button type="button" class="lenta-btn" data-lenta-action="save-admin-price" style="flex-shrink:0;">Saqlash</button>
          </div>
        ` : ""}
      `;
    }

    if (activePanel === "jump") {
      return `
        <div class="lenta-panel-head">
          <span class="lenta-panel-title">Stolga sakrash</span>
          <button type="button" class="lenta-panel-close" data-lenta-action="close-panel" aria-label="Yopish">${ICONS.close}</button>
        </div>
        <div class="lenta-row-gap">
          <input id="jumpTableInput" type="number" inputmode="numeric" min="1" max="${Math.max(...tables)}" placeholder="Stol raqami (${tables[0]}-${tables[tables.length - 1]})" class="lenta-input" />
          <button type="button" class="lenta-btn lenta-btn--accent" data-lenta-action="do-jump" style="flex-shrink:0;">Kirish</button>
        </div>
        <div id="jumpStatusBox" class="lenta-note">Raqam yozing — stol bo'sh bo'lsa yolg'iz o'tirasiz, istalgan odam qo'shiladi.</div>
      `;
    }

    if (activePanel === "pass" && pendingPassTable != null) {
      return `
        <div class="lenta-panel-head">
          <span class="lenta-panel-title">Stol #${esc(pendingPassTable)} paroli</span>
          <button type="button" class="lenta-panel-close" data-lenta-action="close-panel" aria-label="Yopish">${ICONS.close}</button>
        </div>
        <div class="lenta-row-gap">
          <input id="quickPassInput" type="password" placeholder="Parolni kiriting" class="lenta-input" />
          <button type="button" class="lenta-btn lenta-btn--accent" data-lenta-action="confirm-pass" style="flex-shrink:0;">Kirish</button>
        </div>
      `;
    }

    if (activePanel === "battles") {
      return `
        <div class="lenta-panel-head">
          <span class="lenta-panel-title">Batllar bo'limi</span>
          <button type="button" class="lenta-panel-close" data-lenta-action="close-panel" aria-label="Yopish">${ICONS.close}</button>
        </div>
        <div class="lenta-note">${esc(state.battlesNotice)}</div>
      `;
    }

    if (activePanel === "games") {
      return `
        <div class="lenta-panel-head">
          <span class="lenta-panel-title">O'yinlar</span>
          <button type="button" class="lenta-panel-close" data-lenta-action="close-panel" aria-label="Yopish">${ICONS.close}</button>
        </div>
        ${state.gamesCatalog.map(g => `
          <div class="lenta-game-item">
            <div style="min-width:0;">
              <div style="font-size:12.5px;font-weight:800;color:#fff;">${esc(g.title)}</div>
              <div class="lenta-note">${esc(g.desc)}</div>
            </div>
            ${g.status === "Faol"
              ? `<button type="button" class="lenta-game-btn" data-lenta-action="launch-game" data-game="${esc(g.id)}">O'ynash</button>`
              : `<span class="lenta-soon-pill">${esc(g.status)}</span>`
            }
          </div>
        `).join("")}
      `;
    }

    if (activePanel === "profile" && selectedProfile) {
      const p = selectedProfile;
      const cnt = getTablePlayersCount(p.tableNum, state);
      return `
        <div class="lenta-panel-head">
          <span class="lenta-panel-title">O'yinchi profili</span>
          <button type="button" class="lenta-panel-close" data-lenta-action="close-panel" aria-label="Yopish">${ICONS.close}</button>
        </div>
        <div class="lenta-profile-card">
          ${renderAvatarHtml(p, "lg")}
          <div class="lenta-profile-info">
            <div class="lenta-player-meta">${renderNickHtml(p)}</div>
            <div class="lenta-note">${p.gender === "female" ? "Qiz" : "Bola"} • Stol <b>#${esc(p.tableNum)}</b> (${cnt}/${MAX_SEATS})</div>
          </div>
          <button type="button" class="lenta-btn lenta-btn--accent" data-lenta-action="quick-jump" data-num="${esc(p.tableNum)}" style="flex-shrink:0;">
            ${Number(p.tableNum) === activeTable ? "Shu stol" : `#${esc(p.tableNum)} ga`}
          </button>
        </div>
      `;
    }

    return "";
  }

  function buildOnlineListHtml(state) {
    const all = getAllOnlinePlayers(state);
    const filtered = all.filter(p => {
      if (state.onlineFilter === "female") return p.gender === "female";
      if (state.onlineFilter === "male") return p.gender === "male";
      return true;
    });
    const visible = state.expandedPlayers ? filtered : filtered.slice(0, 5);

    const listHtml = visible.length
      ? visible.map(p => {
          const cnt = getTablePlayersCount(p.tableNum, state);
          const capCls = cnt >= MAX_SEATS ? "lenta-mini-cap--full" : (cnt >= 7 ? "lenta-mini-cap--mid" : "lenta-mini-cap--open");
          return `
            <div class="lenta-player-row">
              <button type="button" class="lenta-player-main" data-lenta-action="open-profile" data-player-id="${esc(p.id)}" data-name="${esc(p.name)}" data-table="${esc(p.tableNum)}">
                ${renderAvatarHtml(p, "md")}
                <span class="lenta-player-meta">${renderNickHtml(p)}</span>
              </button>
              <button type="button" class="lenta-mini-tbl" data-lenta-action="quick-jump" data-num="${esc(p.tableNum)}" title="Stol #${esc(p.tableNum)} ga o'tish">#${esc(p.tableNum)}</button>
              <div class="lenta-mini-cap ${capCls}">${cnt}/${MAX_SEATS}</div>
            </div>
          `;
        }).join("")
      : `<div class="lenta-empty-box">Bu bo'limda hozircha boshqa o'yinchilar yo'q.</div>`;

    const expandHtml = filtered.length > 5
      ? `<button type="button" class="lenta-expand-btn" data-lenta-action="toggle-expand">
           ${state.expandedPlayers ? `${ICONS.chevronUp} Kamroq ko'rsatish` : `${ICONS.chevronDown} Yana ${filtered.length - 5} ta o'yinchi`}
         </button>`
      : "";

    return { count: filtered.length, total: all.length, html: listHtml + expandHtml };
  }

  function buildTablesGridHtml(state) {
    const tables = getTableList();
    const activeTable = getActiveTable();

    return tables.map(num => {
      const members = getTableMembers(num, state);
      const cnt = Math.min(MAX_SEATS, members.length);
      const qLen = Array.isArray(state.queues[num]) ? state.queues[num].length : 0;
      const owned = isTableOwnershipActive(num, state);
      const isCurrent = Number(num) === Number(activeTable);

      let pillText = "Kirish";
      let pillCls = "lenta-tbl-pill--open";
      if (isCurrent) {
        pillText = cnt === 1 ? "Yolg'iz" : "Siz";
        pillCls = "lenta-tbl-pill--me";
      } else if (cnt === 0) {
        pillText = "Bo'sh";
        pillCls = "lenta-tbl-pill--empty";
      } else if (cnt === 1) {
        pillText = "1 kishi";
        pillCls = "lenta-tbl-pill--solo";
      } else if (cnt >= MAX_SEATS) {
        pillText = qLen ? `Navbat:${qLen}` : "Navbat";
        pillCls = "lenta-tbl-pill--full";
      }

      const miniAvatars = members.slice(0, 3).map(m => renderAvatarHtml(m, "xs")).join("");

      return `
        <button type="button" class="lenta-tbl-card ${isCurrent ? "is-current" : ""}" data-lenta-action="quick-jump" data-num="${num}">
          <div class="lenta-tbl-top">
            <span class="lenta-tbl-num">#${num}${owned ? `<span class="lenta-tbl-lock">${ICONS.lock}</span>` : ""}</span>
          </div>
          <div class="lenta-tbl-avatars">
            ${miniAvatars || `<span class="lenta-tbl-empty-txt">Bo'sh stol</span>`}
          </div>
          <div class="lenta-tbl-bottom">
            <span class="lenta-tbl-cnt">${cnt}/${MAX_SEATS}</span>
            <span class="lenta-tbl-pill ${pillCls}">${pillText}</span>
          </div>
        </button>
      `;
    }).join("");
  }

  function updatePanelArea(bodyEl, state, shouldFocus) {
    const panelEl = bodyEl.querySelector("#lentaDynamicPanel");
    if (!panelEl) return;
    if (!activePanel) {
      panelEl.style.display = "none";
      panelEl.className = "";
      panelEl.innerHTML = "";
    } else {
      panelEl.style.display = "flex";
      panelEl.className = "lenta-panel";
      panelEl.innerHTML = buildPanelHtml(state);
      if (shouldFocus) {
        requestAnimationFrame(() => {
          const inp = panelEl.querySelector("input");
          if (inp && typeof inp.focus === "function") inp.focus();
          panelEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      }
    }
    // Yuqori tugmalardagi active belgisini yangilash
    bodyEl.querySelectorAll("[data-lenta-action]").forEach(btn => {
      const a = btn.getAttribute("data-lenta-action");
      const active = (a === "toggle-buy" && activePanel === "buy") ||
                     (a === "toggle-jump" && activePanel === "jump") ||
                     (a === "toggle-battles" && activePanel === "battles") ||
                     (a === "toggle-games" && activePanel === "games");
      btn.classList.toggle("is-selected", active);
    });
  }

  function refreshLentaUI(bodyEl) {
    if (!bodyEl) return;
    const state = loadLentaState();
    ensureTableRegistrySynced(state);
    const activeTable = getActiveTable();
    const online = buildOnlineListHtml(state);

    const activePill = bodyEl.querySelector("#lentaActiveTablePill");
    if (activePill) activePill.textContent = `Stol #${activeTable}`;

    const bonPill = bodyEl.querySelector("#lentaBonPill");
    if (bonPill) bonPill.textContent = `${getBonBalance().toLocaleString()} Bon`;

    const buySub = bodyEl.querySelector("#lentaBuySub");
    if (buySub) buySub.textContent = `${Number(state.tablePriceBon).toLocaleString()} Bon / 1 oy`;

    const onlineCnt = bodyEl.querySelector("#lentaOnlineCount");
    if (onlineCnt) onlineCnt.textContent = `(${online.count})`;

    const onlineWrap = bodyEl.querySelector("#lentaOnlineContainer");
    if (onlineWrap) onlineWrap.innerHTML = online.html;

    const tablesWrap = bodyEl.querySelector("#lentaTablesGrid");
    if (tablesWrap) tablesWrap.innerHTML = buildTablesGridHtml(state);

    bodyEl.querySelectorAll("[data-filter]").forEach(chip => {
      chip.classList.toggle("is-active", chip.getAttribute("data-filter") === state.onlineFilter);
    });

    updatePanelArea(bodyEl, state, false);
  }

  function updateJumpStatusPreview(bodyEl, state) {
    const inp = bodyEl.querySelector("#jumpTableInput");
    const box = bodyEl.querySelector("#jumpStatusBox");
    if (!inp || !box) return;
    const tables = getTableList();
    const n = Number(inp.value);
    if (!n) {
      box.textContent = "Raqam yozing — stol bo'sh bo'lsa yolg'iz o'tirasiz, istalgan odam qo'shiladi.";
      return;
    }
    if (!tables.includes(n)) {
      box.innerHTML = `<span style="color:#fda4af;">Bunday stol yo'q (${tables[0]}-${tables[tables.length - 1]} oralig'ida kiriting).</span>`;
      return;
    }
    const cnt = getTablePlayersCount(n, state);
    const qLen = Array.isArray(state.queues[n]) ? state.queues[n].length : 0;
    const owned = isTableOwnershipActive(n, state);
    const desc = cnt === 0
      ? `<span style="color:#7dd3fc;">Bo'sh — yolg'iz o'tirasiz!</span>`
      : (cnt >= MAX_SEATS
          ? `<span style="color:#fbbf24;">To'liq (navbat: ${qLen})</span>`
          : `<span style="color:#6ee7b7;">Joy bor (${MAX_SEATS - cnt} bo'sh)</span>`);
    box.innerHTML = `Stol #${n}: <b>${cnt}/${MAX_SEATS}</b> • ${desc}${owned ? " • 🔒 Parolli" : ""}`;
  }

  // --- Yagona doimiy event delegation (HECH QACHON { once: true } ISHLATILMAYDI!) ---
  function bindLentaEvents(bodyEl) {
    if (bodyEl.dataset.lentaBound === "1") return;
    bodyEl.dataset.lentaBound = "1";

    bodyEl.addEventListener("click", (e) => {
      const state = loadLentaState();
      ensureTableRegistrySynced(state);

      // 1. Filter tugmalari (Hammasi / Qizlar / Bollar)
      const filterBtn = e.target.closest("[data-filter]");
      if (filterBtn) {
        state.onlineFilter = filterBtn.getAttribute("data-filter") || "all";
        saveLentaState(state);
        refreshLentaUI(bodyEl);
        return;
      }

      // 2. Barcha bo'lim va action tugmalari
      const btn = e.target.closest("[data-lenta-action]");
      if (!btn) return;
      const act = btn.getAttribute("data-lenta-action");

      if (act === "close-panel") {
        activePanel = null;
        pendingPassTable = null;
        updatePanelArea(bodyEl, state, false);
        return;
      }

      if (act === "toggle-buy") {
        activePanel = activePanel === "buy" ? null : "buy";
        updatePanelArea(bodyEl, state, true);
        return;
      }

      if (act === "toggle-jump") {
        activePanel = activePanel === "jump" ? null : "jump";
        updatePanelArea(bodyEl, state, true);
        return;
      }

      if (act === "toggle-battles") {
        activePanel = activePanel === "battles" ? null : "battles";
        updatePanelArea(bodyEl, state, false);
        return;
      }

      if (act === "toggle-games") {
        activePanel = activePanel === "games" ? null : "games";
        updatePanelArea(bodyEl, state, false);
        return;
      }

      if (act === "random-table") {
        const tables = getTableList();
        const notLast = tables.filter(n => Number(n) !== Number(state.lastRandomTable));
        const pool = notLast.length ? notLast : tables;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        state.lastRandomTable = picked;
        saveLentaState(state);
        const res = enterOrQueueTable(picked, "", state);
        if (res.needPassword) {
          pendingPassTable = picked;
          activePanel = "pass";
          updatePanelArea(bodyEl, state, true);
        } else {
          activePanel = null;
          refreshLentaUI(bodyEl);
        }
        return;
      }

      if (act === "confirm-buy") {
        const sel = bodyEl.querySelector("#buyTableNum");
        const passInp = bodyEl.querySelector("#buyTablePass");
        const num = Number(sel ? sel.value : 0);
        const pass = String(passInp ? passInp.value : "").trim();
        const price = Number(state.tablePriceBon);
        const me = getCurrentUser();
        if (!num || !getTableList().includes(num)) {
          showToast("To'g'ri stol tanlang!", "error");
          return;
        }
        if (isTableOwnershipActive(num, state)) {
          showToast(`Stol #${num} hozir band!`, "error");
          return;
        }
        if (getBonBalance() < price) {
          showToast("Bon yetarli emas!", "error");
          return;
        }
        setBonBalance(getBonBalance() - price);
        state.ownedTables[String(num)] = {
          ownerId: me.id,
          ownerName: me.name,
          password: pass,
          createdAt: Date.now(),
          expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000
        };
        saveLentaState(state);
        showToast(`Stol #${num} 1 oyga sotib olindi!`);
        activePanel = null;
        refreshLentaUI(bodyEl);
        return;
      }

      if (act === "save-admin-price") {
        if (!isAdminUser()) return;
        const inp = bodyEl.querySelector("#adminPriceInput");
        const nextPrice = Number(inp ? inp.value : 0);
        if (!nextPrice || nextPrice < 100) {
          showToast("Kamida 100 Bon narx kiriting!", "error");
          return;
        }
        state.tablePriceBon = Math.floor(nextPrice);
        saveLentaState(state);
        showToast(`Stol narxi ${state.tablePriceBon.toLocaleString()} Bon qilindi.`);
        refreshLentaUI(bodyEl);
        return;
      }

      if (act === "do-jump") {
        const inp = bodyEl.querySelector("#jumpTableInput");
        const num = Number(inp ? inp.value : 0);
        const res = enterOrQueueTable(num, "", state);
        if (res.needPassword) {
          pendingPassTable = num;
          activePanel = "pass";
          updatePanelArea(bodyEl, state, true);
        } else if (res.ok) {
          activePanel = null;
          refreshLentaUI(bodyEl);
        }
        return;
      }

      if (act === "confirm-pass") {
        const inp = bodyEl.querySelector("#quickPassInput");
        const pass = String(inp ? inp.value : "");
        const res = enterOrQueueTable(pendingPassTable, pass, state);
        if (res.ok) {
          pendingPassTable = null;
          activePanel = null;
          refreshLentaUI(bodyEl);
        }
        return;
      }

      if (act === "quick-jump") {
        const num = Number(btn.getAttribute("data-num"));
        const res = enterOrQueueTable(num, "", state);
        if (res.needPassword) {
          pendingPassTable = num;
          activePanel = "pass";
          updatePanelArea(bodyEl, state, true);
        } else if (res.ok) {
          if (activePanel === "profile") activePanel = null;
          refreshLentaUI(bodyEl);
        }
        return;
      }

      if (act === "toggle-expand") {
        state.expandedPlayers = !state.expandedPlayers;
        saveLentaState(state);
        refreshLentaUI(bodyEl);
        return;
      }

      if (act === "open-profile") {
        const pId = btn.getAttribute("data-player-id");
        const pName = btn.getAttribute("data-name");
        const all = getAllOnlinePlayers(state);
        const found = all.find(x => String(x.id) === String(pId)) || all.find(x => x.name === pName);
        if (typeof window.openPlayerProfile === "function" && found) {
          try { window.openPlayerProfile(found); return; } catch (_) {}
        }
        if (found) {
          selectedProfile = found;
          activePanel = "profile";
          updatePanelArea(bodyEl, state, false);
          bodyEl.querySelector("#lentaDynamicPanel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        return;
      }

      if (act === "launch-game") {
        const gameId = btn.getAttribute("data-game");
        if (gameId === "bottle") {
          closeLentaModal();
          return;
        }
        if (gameId === "baraban") {
          if (typeof window.openBaraban === "function") {
            closeLentaModal();
            try { window.openBaraban(); } catch (_) {}
            return;
          }
          if (typeof window.openSpin === "function") {
            closeLentaModal();
            try { window.openSpin(); } catch (_) {}
            return;
          }
        }
        if (typeof window.openMiniGame === "function") {
          try { window.openMiniGame(gameId); return; } catch (_) {}
        }
        showToast("O'yin ishga tushirishga tayyor (asosiy menyudan ham ochiladi).");
      }
    });

    bodyEl.addEventListener("input", (e) => {
      if (e.target && e.target.id === "jumpTableInput") {
        const state = loadLentaState();
        ensureTableRegistrySynced(state);
        updateJumpStatusPreview(bodyEl, state);
      }
    });

    bodyEl.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      if (e.target && e.target.id === "jumpTableInput") {
        e.preventDefault();
        bodyEl.querySelector('[data-lenta-action="do-jump"]')?.click();
      } else if (e.target && e.target.id === "quickPassInput") {
        e.preventDefault();
        bodyEl.querySelector('[data-lenta-action="confirm-pass"]')?.click();
      }
    });

    // Avatar rasm yuklanmasa -> xatosiz fallback emoji/bosh harfga o'tish
    bodyEl.addEventListener("error", (e) => {
      const img = e.target;
      if (!img || img.tagName !== "IMG") return;
      if (img.classList.contains("lenta-avatar-img")) {
        img.style.display = "none";
        const fb = img.parentElement && img.parentElement.querySelector(".lenta-avatar-fallback");
        if (fb) fb.style.display = "inline";
      } else if (img.classList.contains("lenta-avatar-frame-img")) {
        img.remove();
      }
    }, true);
  }

  // --- Asosiy Modal Body Render ---
  function renderLentaModalBody(bodyEl) {
    if (!bodyEl) return;
    currentBodyEl = bodyEl;
    injectLentaStyles();

    const state = loadLentaState();
    ensureTableRegistrySynced(state);
    const activeTable = getActiveTable();
    const online = buildOnlineListHtml(state);

    // Strukturani bir marta qurib, keyingi yangilanishlarda faqat kerakli qismlarini yangilaymiz (juda tez!)
    bodyEl.innerHTML = `
      <div class="lenta-wrap" id="lentaRoot">
        <div class="lenta-status-strip">
          <span class="lenta-live-pill"><span class="lenta-live-dot"></span><span id="lentaActiveTablePill">Stol #${activeTable}</span></span>
          <span class="lenta-bon-pill" id="lentaBonPill">${getBonBalance().toLocaleString()} Bon</span>
        </div>

        <div class="lenta-hero-grid">
          <button type="button" class="lenta-hero-btn lenta-hero-btn--accent" data-lenta-action="toggle-buy">
            <span class="lenta-hero-title">${ICONS.crown} Stol sotib olish</span>
            <span class="lenta-hero-sub" id="lentaBuySub">${Number(state.tablePriceBon).toLocaleString()} Bon / 1 oy</span>
          </button>
          <button type="button" class="lenta-hero-btn lenta-hero-btn--jump" data-lenta-action="toggle-jump">
            <span class="lenta-hero-title">${ICONS.jump} Stolga sakrash</span>
            <span class="lenta-hero-sub">Raqam yozib kirish</span>
          </button>
        </div>

        <div class="lenta-sub-grid">
          <button type="button" class="lenta-sub-btn" data-lenta-action="random-table">${ICONS.dice} Tasodifiy</button>
          <button type="button" class="lenta-sub-btn" data-lenta-action="toggle-battles">${ICONS.swords} Batllar</button>
          <button type="button" class="lenta-sub-btn" data-lenta-action="toggle-games">${ICONS.gamepad} O'yinlar</button>
        </div>

        <div id="lentaDynamicPanel" style="display:none;"></div>

        <div class="lenta-card">
          <div class="lenta-card-head">
            <span class="lenta-card-title">Onlayn o'yinchilar <span class="lenta-count-dim" id="lentaOnlineCount">(${online.count})</span></span>
            <div class="lenta-filter-pills">
              <button type="button" class="lenta-chip ${state.onlineFilter === "all" ? "is-active" : ""}" data-filter="all">Hammasi</button>
              <button type="button" class="lenta-chip ${state.onlineFilter === "female" ? "is-active" : ""}" data-filter="female">Qizlar</button>
              <button type="button" class="lenta-chip ${state.onlineFilter === "male" ? "is-active" : ""}" data-filter="male">Bollar</button>
            </div>
          </div>
          <div class="lenta-online-list" id="lentaOnlineContainer">${online.html}</div>
        </div>

        <div class="lenta-card">
          <div class="lenta-card-head" style="margin-bottom:8px;">
            <span class="lenta-card-title">Stollar</span>
            <span style="font-size:10.5px;color:#94a3b8;font-weight:700;">12 o'rin • Xohlaganingizga kiring</span>
          </div>
          <div class="lenta-tables-grid" id="lentaTablesGrid">${buildTablesGridHtml(state)}</div>
        </div>

        <div id="lentaToastHost"></div>
      </div>
    `;

    bindLentaEvents(bodyEl);
    updatePanelArea(bodyEl, state, false);
  }

  // --- O'rnatilgan tezkor modal ochish/yopish ---
  function ensureFallbackModal() {
    let overlay = document.getElementById("lentaAutoModalOverlay");
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "lentaAutoModalOverlay";
    overlay.className = "lenta-modal-overlay";
    overlay.innerHTML = `
      <div class="lenta-modal-sheet" role="dialog" aria-modal="true" aria-label="Lenta va Stollar">
        <div class="lenta-modal-topbar">
          <div class="lenta-modal-title-wrap">
            <span class="lenta-modal-title-ico">${ICONS.users}</span>
            <span class="lenta-modal-title">Lenta & Stollar</span>
          </div>
          <button type="button" class="lenta-modal-close" data-lenta-close-modal="1" aria-label="Yopish">${ICONS.close}</button>
        </div>
        <div class="lenta-modal-scroll" id="lentaAutoModalBody"></div>
      </div>
    `;
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.closest("[data-lenta-close-modal]")) {
        closeLentaModal();
      }
    });
    document.body.appendChild(overlay);
    return overlay;
  }

  function openLentaModal() {
    injectLentaStyles();
    if (typeof window.openLenta === "function" && window.openLenta !== openLentaModal) {
      try { window.openLenta(); return; } catch (_) {}
    }
    const existingBody = document.getElementById("lentaModalBody");
    const existingModal = document.getElementById("lentaModal") || (existingBody && existingBody.closest(".modal, .modal-overlay, [role='dialog']"));
    if (existingBody && existingModal) {
      renderLentaModalBody(existingBody);
      existingModal.style.display = "flex";
      existingModal.classList.add("is-open", "open", "active", "show");
      return;
    }
    const overlay = ensureFallbackModal();
    const body = overlay.querySelector("#lentaAutoModalBody");
    renderLentaModalBody(body);
    requestAnimationFrame(() => overlay.classList.add("is-open"));
  }

  function closeLentaModal() {
    const auto = document.getElementById("lentaAutoModalOverlay");
    if (auto) auto.classList.remove("is-open");
    const existingModal = document.getElementById("lentaModal");
    if (existingModal) {
      existingModal.classList.remove("is-open", "open", "active", "show");
    }
  }

  // --- Yuqori paneldagi stol raqamini "7 ↻" ko'rinishiga keltirish ---
  function findHeaderBadgeElement() {
    if (customHeaderBadgeEl && document.body.contains(customHeaderBadgeEl)) return customHeaderBadgeEl;
    const explicitSelectors = [
      "[data-open-lenta]", "[data-table-badge]", "#headerTableBtn", "#tableBadgeBtn",
      "#tableNumBtn", "#activeTableBtn", "#lentaBtn", "#lentaOpenBtn",
      ".table-badge-btn", ".header-table-btn", ".active-table-badge", "#roomBtn"
    ];
    for (const sel of explicitSelectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    // Aqlli zaxira qidiruv: faqat yuqori paneldagi (header/topbar) aktiv stol raqamiga teng tugma
    const activeNumStr = String(getActiveTable());
    const candidates = document.querySelectorAll("header button, nav button, .top-bar button, .topbar button, .app-header button, .hud-top button, [class*='header'] button, [class*='topbar'] button, header [role='button']");
    for (const el of candidates) {
      const txt = (el.textContent || "").trim();
      if (/^#?\d{1,3}$/.test(txt) && txt.replace("#", "") === activeNumStr) {
        return el;
      }
    }
    return null;
  }

  function bindHeaderBadge(targetOrSelector) {
    const el = typeof targetOrSelector === "string"
      ? document.querySelector(targetOrSelector)
      : targetOrSelector;
    if (!el) return false;
    customHeaderBadgeEl = el;
    updateHeaderTableBadge(getActiveTable());
    return true;
  }

  function updateHeaderTableBadge(tableNum) {
    injectLentaStyles();
    const num = Number(tableNum) || getActiveTable();
    const el = findHeaderBadgeElement();
    if (!el) return false;

    el.classList.add("lenta-hdr-pill");
    el.setAttribute("aria-label", `Stol #${num} — Lentani ochish`);
    el.setAttribute("title", "Lenta & Stollar");
    el.innerHTML = `<span class="lenta-hdr-num">${esc(num)}</span><span class="lenta-hdr-arrow" aria-hidden="true">${ICONS.refresh}</span>`;

    if (el.dataset.lentaHdrBound !== "1") {
      el.dataset.lentaHdrBound = "1";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openLentaModal();
      });
    }
    return true;
  }

  function initAutoHooks() {
    injectLentaStyles();
    const tryBadge = () => updateHeaderTableBadge(getActiveTable());
    tryBadge();
    setTimeout(tryBadge, 400);
    setTimeout(tryBadge, 1500);

    // Boshqa brauzer oynasida (tab) o'zgarish bo'lsa — darhol sinxronlash
    window.addEventListener("storage", (e) => {
      if (e.key === LENTA_STORAGE_KEY) {
        loadLentaState(true);
        if (currentBodyEl && document.body.contains(currentBodyEl)) {
          refreshLentaUI(currentBodyEl);
        }
        updateHeaderTableBadge(getActiveTable());
      }
    });

    // Asosiy o'yin stolni o'zgartirsa badge ham avtomatik yangilanishi uchun
    if (!badgeObserverStarted) {
      badgeObserverStarted = true;
      window.addEventListener("shisha:tableChanged", (e) => {
        const nextT = e && e.detail && e.detail.tableNum;
        if (nextT) updateHeaderTableBadge(nextT);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAutoHooks, { once: true });
  } else {
    initAutoHooks();
  }

  // --- Global eksportlar ---
  window.renderLentaModalBody = renderLentaModalBody;
  window.openLentaModal = openLentaModal;
  window.closeLentaModal = closeLentaModal;
  window.updateHeaderTableBadge = updateHeaderTableBadge;

  window.LentaModule = {
    loadState: loadLentaState,
    saveState: saveLentaState,
    enterOrQueueTable,
    movePlayerToTable,
    getTableMembers,
    getTablePlayersCount,
    getAllOnlinePlayers,
    syncExternalTables,
    openLenta: openLentaModal,
    closeLenta: closeLentaModal,
    bindHeaderBadge,
    refresh: () => currentBodyEl && refreshLentaUI(currentBodyEl)
  };
})();
