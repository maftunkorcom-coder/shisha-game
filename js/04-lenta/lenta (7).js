"use strict";
// === Lenta va stollar bo'limi (100% yangilangan: stolga bosganda yopiladi, bitta joyga tushmaydi) ===
(function () {
  const STORAGE_KEY = "shisha_lenta_state_v1";
  const MAX_SEATS = 12;
  const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

  const FALLBACK_SEAT_COORDS = [
    { x: 16, y: 18, angle: 315 }, { x: 38, y: 11, angle: 342 },
    { x: 62, y: 11, angle: 18 },  { x: 84, y: 18, angle: 45 },
    { x: 90, y: 39, angle: 76 },  { x: 90, y: 61, angle: 104 },
    { x: 84, y: 82, angle: 135 }, { x: 62, y: 89, angle: 162 },
    { x: 38, y: 89, angle: 198 }, { x: 16, y: 82, angle: 225 },
    { x: 10, y: 61, angle: 256 }, { x: 10, y: 39, angle: 284 }
  ];

  const DEFAULT_STATE = {
    tablePriceBon: 500,
    ownedTables: {},
    queues: {},
    onlineFilter: "all",
    showAllTables: false,
    recentRandomTables: []
  };

  function cloneSafe(obj) {
    try { return JSON.parse(JSON.stringify(obj)); } catch (_) { return Object.assign({}, DEFAULT_STATE); }
  }

  function loadLentaState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneSafe(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        tablePriceBon: Math.max(0, Number(parsed.tablePriceBon) || 500),
        ownedTables: parsed.ownedTables && typeof parsed.ownedTables === "object" ? parsed.ownedTables : {},
        queues: parsed.queues && typeof parsed.queues === "object" ? parsed.queues : {},
        onlineFilter: ["all", "female", "male"].includes(parsed.onlineFilter) ? parsed.onlineFilter : "all",
        showAllTables: Boolean(parsed.showAllTables),
        recentRandomTables: Array.isArray(parsed.recentRandomTables)
          ? parsed.recentRandomTables.map(Number).filter(n => Number.isFinite(n) && n >= 1 && n <= 99).slice(-12)
          : []
      };
    } catch (_) {
      return cloneSafe(DEFAULT_STATE);
    }
  }

  function saveLentaState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function getGameState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = { activeTable: 1, currentUser: { id: "me", pid: 0, name: "O'yinchi", hearts: 0, gender: "male", emoji: "🙂" } });
  }

  function getPlayersArr() {
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    if (Array.isArray(window.players)) return window.players;
    return [];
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
    return Boolean(gs.isAdmin || me.pid === 1);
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
    if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(u) && u.length <= 250000) return u;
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

  // Bir stolning ichida hech bir o'yinchi bir xil joyga tushmasligini kafolatlaydi
  function ensureUniqueSeatsOnActiveTable(preferredUserSlot) {
    const list = getPlayersArr().filter(p => p && (p.name || Number(p.pid) > 0));
    const gs = getGameState();
    const me = gs.currentUser || {};
    if (!list.length) return;

    const used = new Set();
    const waiting = [];
    list.forEach(p => {
      const isMe = (me.pid && Number(p.pid) === Number(me.pid)) || (me.id && String(p.id) === String(me.id)) || (me.name && String(p.name) === String(me.name));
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

    const freeSlots = [];
    for (let i = 1; i <= MAX_SEATS; i++) {
      if (!used.has(i)) freeSlots.push(i);
    }
    // Har safar bir xil 1-chi o'rindiqqa emas, bo'sh slotlardan tasodifiy tanlab joylashtiramiz
    for (let i = freeSlots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = freeSlots[i];
      freeSlots[i] = freeSlots[j];
      freeSlots[j] = tmp;
    }

    waiting.forEach((p, idx) => {
      const chosen = freeSlots[idx] || ((idx % MAX_SEATS) + 1);
      used.add(chosen);
      p.seatSlot = chosen;
      const pos = getCoordForSlot(chosen);
      p.x = Number(pos.x) || 50;
      p.y = Number(pos.y) || 50;
      p.angle = Number(pos.angle) || 0;
      if ((me.pid && Number(p.pid) === Number(me.pid)) || (me.id && String(p.id) === String(me.id)) || (me.name && String(p.name) === String(me.name))) {
        me.seatSlot = chosen;
      }
    });
  }

  // Mahalliy rejimda stollar aro o'tganda o'yinchilar bitta joyga aralashib ketmasligi uchun stol keshini yuritish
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

    // Oldingi stoldan o'zimizni ajratib, boshqalarni saqlab qolamiz
    const othersPrev = arr.filter(p => {
      if (!p) return false;
      if (me.pid && Number(p.pid) === Number(me.pid)) return false;
      if (me.id && String(p.id) === String(me.id)) return false;
      if (me.name && String(p.name) === String(me.name)) return false;
      return true;
    }).map(p => Object.assign({}, p));
    cache[prevNum] = othersPrev;

    // Yangi stoldagi o'yinchilar + o'zimiz
    const othersNext = Array.isArray(cache[targetNum]) ? cache[targetNum].map(p => Object.assign({}, p)) : [];
    const occupied = new Set(othersNext.map(p => Number(p.seatSlot)).filter(n => Number.isInteger(n) && n >= 1 && n <= MAX_SEATS));
    const freeSlots = [];
    for (let s = 1; s <= MAX_SEATS; s++) {
      if (!occupied.has(s)) freeSlots.push(s);
    }
    // Bo'sh slotlardan tasodifiy (oldingisidan farqli!) o'rindiq beramiz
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

  function getTableList() {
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
    if (list.length < 15) {
      for (let i = 1; i <= 15; i++) {
        if (!list.includes(i)) list.push(i);
      }
    }
    return Array.from(new Set(list)).sort((a, b) => a - b);
  }

  function getTablePlayersCount(num) {
    const gs = getGameState();
    if (Array.isArray(window.ONLINE_PLAYERS) && window.ONLINE_PLAYERS.length) {
      const uniq = new Set();
      window.ONLINE_PLAYERS.forEach(p => {
        if (Number(p && (p.tableNum || p.table_num)) === Number(num)) {
          uniq.add(p.pid ? ("pid:" + p.pid) : (p.id || p.name));
        }
      });
      if (uniq.size > 0) return uniq.size;
    }
    if (Number(gs.activeTable) === Number(num)) {
      const arr = getPlayersArr();
      if (arr.length > 0) return arr.length;
    }
    if (gs._localTableCache && Array.isArray(gs._localTableCache[num])) {
      return gs._localTableCache[num].length;
    }
    if (gs.tables && gs.tables[num]) {
      const t = gs.tables[num];
      if (Array.isArray(t.players)) return t.players.length;
      if (typeof t.count === "number") return t.count;
    }
    if (Array.isArray(window.TABLES)) {
      const found = window.TABLES.find(t => Number(t.num || t.id) === Number(num));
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

  // Fisher-Yates to'liq aralashtirish — har safar bir xil stol yuqorida chiqib turmaydi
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

  // ASOSIY TUZATISH: Stolga o'tilganda lenta oynasi DARHOL yopiladi va o'sha stol ko'rsatiladi!
  function closeLentaAndShowTable(tableNum) {
    try {
      if (typeof window.closeFeatureModal === "function") window.closeFeatureModal();
      else if (typeof closeFeatureModal === "function") closeFeatureModal();
    } catch (_) {}

    const fm = document.getElementById("feature-modal");
    if (fm) fm.classList.add("hidden");
    const pm = document.getElementById("profile-modal");
    if (pm) pm.classList.add("hidden");

    // Stol ko'rinishini to'liq yangilaymiz
    if (typeof window.renderTopNav === "function") try { window.renderTopNav(); } catch (_) {}
    if (typeof window.applyGlobalConfigUI === "function") try { window.applyGlobalConfigUI(); } catch (_) {}
    if (typeof window.renderPlayers === "function") try { window.renderPlayers(); } catch (_) {}
    if (typeof window.renderChat === "function") try { window.renderChat(); } catch (_) {}
    if (typeof window.syncAllFramesEverywhere === "function") try { window.syncAllFramesEverywhere(); } catch (_) {}

    // Agar tepada stol raqami yozilgan joy bo'lsa, darhol yangilaymiz
    const subEl = document.getElementById("subtitle-text") || document.getElementById("table-label") || document.getElementById("active-table-badge");
    if (subEl) {
      const cfg = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) || window.GAME_CONFIG || {};
      const prefix = cfg.subtitlePrefix || "Stol";
      subEl.textContent = `${prefix} #${tableNum}`;
    }

    // Foydalanuvchi stolni ko'rishi uchun muloyim fokus va animatsiya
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

  async function enterOrQueueTable(tableNum, passwordInput, state) {
    const num = Number(tableNum);
    if (!Number.isFinite(num) || num < 1 || num > 99) {
      showToast("To'g'ri stol raqamini kiriting!", "error");
      return { ok: false };
    }

    const ownerInfo = isTableOwnershipActive(num, state) ? state.ownedTables[String(num)] : null;
    const me = getCurrentUser();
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
    const gs = getGameState();
    const queue = Array.isArray(state.queues[num]) ? state.queues[num] : [];

    if (count >= MAX_SEATS && Number(gs.activeTable) !== num) {
      const already = queue.some(item =>
        (me.pid > 0 && Number(item.pid) === me.pid) || String(item.id) === String(me.id)
      );
      if (!already) {
        queue.push({ id: me.id, pid: me.pid, name: me.name, emoji: me.emoji, gender: me.gender, joinedAt: Date.now() });
        state.queues[num] = queue;
        saveLentaState(state);
      }
      showToast(`Stol #${num} to'liq (${MAX_SEATS}/${MAX_SEATS}). Navbatga qo'shildingiz (#${queue.length}).`);
      return { ok: true, queued: true, position: queue.length };
    }

    // Oldingi stoldan boshqa joyga o'tish va onlayn yoki lokal ulanish
    const hasOnline = window.ShishaOnline && typeof window.ShishaOnline.switchTable === "function" && window.ShishaOnline.isConnected && window.ShishaOnline.isConnected();
    if (hasOnline) {
      try { await window.ShishaOnline.switchTable(num); } catch (_) {}
      // Hatto onlayn qaytgan ro'yxatda ham bir xil slotga tushib qolsa, joylarni ajratamiz
      ensureUniqueSeatsOnActiveTable();
    } else if (typeof window.switchTable === "function" && window.ShishaOnline && window.ShishaOnline.isActive && window.ShishaOnline.isActive()) {
      try { await window.switchTable(num); } catch (_) {}
      ensureUniqueSeatsOnActiveTable();
    } else {
      _switchTableLocal(num);
      if (window.ShishaSync && typeof window.ShishaSync.joinTable === "function") {
        try { window.ShishaSync.joinTable(num); } catch (_) {}
      }
    }

    const updatedCount = getTablePlayersCount(num);
    if (updatedCount >= MAX_SEATS && Number(gs.activeTable) !== num) {
      const already = queue.some(item =>
        (me.pid > 0 && Number(item.pid) === me.pid) || String(item.id) === String(me.id)
      );
      if (!already) {
        queue.push({ id: me.id, pid: me.pid, name: me.name, emoji: me.emoji, gender: me.gender, joinedAt: Date.now() });
        state.queues[num] = queue;
        saveLentaState(state);
      }
      showToast(`Stol #${num} to'liq bo'lib qoldi. Navbatga qo'shildingiz.`);
      return { ok: true, queued: true, position: queue.length };
    }

    if (queue.length) {
      state.queues[num] = queue.filter(item =>
        !((me.pid > 0 && Number(item.pid) === me.pid) || String(item.id) === String(me.id))
      );
    }

    // Yaqinda borilgan stollar ro'yxatini yangilaymiz (tasodifiy stol qayta-qayta bitta joyga tushmasligi uchun)
    const rec = Array.isArray(state.recentRandomTables) ? state.recentRandomTables.filter(x => x !== num) : [];
    rec.push(num);
    state.recentRandomTables = rec.slice(-8);
    saveLentaState(state);

    // Lenta oynasini YOPAMIZ va o'sha stolni ko'rsatamiz!
    closeLentaAndShowTable(num);
    showToast(`Stol #${num} ga o'tdingiz (${getTablePlayersCount(num)}/${MAX_SEATS})`);
    return { ok: true, queued: false, tableNum: num };
  }

  function renderLentaModalBody(bodyEl, keepOpenState) {
    if (!bodyEl) return;
    injectLentaStyles();

    const state = loadLentaState();
    const gs = getGameState();
    const activeTable = Number(gs.activeTable) || 1;
    const allTables = getTableList();
    if (!keepOpenState) {
      state.shuffledOrder = getShuffledTables(allTables);
    }
    const order = (Array.isArray(state.shuffledOrder) && state.shuffledOrder.length)
      ? state.shuffledOrder
      : getShuffledTables(allTables);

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
            <span>2. Stol sotib olish<br><span style="font-size:10px;opacity:.9;">${state.tablePriceBon} Bon / 30 kun</span></span>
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
                  <button type="button" class="lenta-player-btn" data-action="lenta-open-profile" data-name="${esc(p.name)}">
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
            Balansingiz: <b style="color:#fde68a;">${myBon} Bon</b> · Stolga bosishingiz bilan lenta yopiladi va o'sha stol ochiladi.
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

      // O'yinchi profilini ochish
      const profBtn = e.target.closest("[data-action='lenta-open-profile']");
      if (profBtn) {
        e.stopPropagation();
        const nm = profBtn.getAttribute("data-name") || "";
        if (nm && typeof window.openProfileModal === "function") {
          window.openProfileModal(nm);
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
        const all = getTableList();
        const cur = Number(getGameState().activeTable) || 1;
        const recent = new Set(Array.isArray(st.recentRandomTables) ? st.recentRandomTables : []);
        // 1) Hozirgi va yaqinda kirilgan to'lmagan stollar
        let candidates = all.filter(n => n !== cur && !recent.has(n) && getTablePlayersCount(n) < MAX_SEATS && !isTableOwnershipActive(n, st));
        // 2) Agar hammasi yaqinda ochilgan bo'lsa — hozirgidan boshqa barcha bo'sh/ochiq stollar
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
          showToast(`Tasodifiy Stol #${picked} parolli, boshqa stolni tanlang!`, "error");
        } else if (res.ok && res.queued) {
          renderLentaModalBody(bodyEl, true);
        }
        return;
      }

      if (action === "toggle-jump") {
        openPanel(`
          <div style="font-size:12px;font-weight:900;color:#fbcfe8;">1. Raqam bo'yicha stolga o'tish</div>
          <div class="lenta-sub">O'tmoqchi bo'lgan stol raqamini kiriting (1 – ${allTables.length}). Stol to'liq bo'lsa avtomatik navbatga qo'shilasiz.</div>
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
        const ownedList = Object.keys(st.ownedTables)
          .filter(k => isTableOwnershipActive(k, st))
          .map(k => {
            const r = st.ownedTables[k];
            const daysLeft = Math.max(1, Math.ceil((r.expiresAt - Date.now()) / (24 * 60 * 60 * 1000)));
            return `• Stol #${k} — ${esc(r.ownerName)} (${daysLeft} kun qoldi)`;
          });

        openPanel(`
          <div style="font-size:12px;font-weight:900;color:#fde68a;">2. Shaxsiy stol sotib olish (1 oy / 30 kun)</div>
          <div class="lenta-sub">Narxi: <b>${st.tablePriceBon} Bon</b> · Sizda: <b>${getBonBalance()} Bon</b><br>Stolga parol qo'yishingiz mumkin. 1 oydan keyin avtomatik umumiy holatga qaytadi.</div>
          <input type="number" id="buyTableNum" min="1" max="99" class="lenta-input" placeholder="Stol raqami (masalan: 5)">
          <input type="text" id="buyTablePass" maxlength="20" class="lenta-input" placeholder="Stol paroli (ixtiyoriy)">
          <button type="button" id="confirmBuyTableBtn" class="lenta-btn lenta-btn--gold">Sotib olish (${st.tablePriceBon} Bon)</button>
          ${ownedList.length ? `<div class="lenta-sub" style="margin-top:4px;"><b>Faol shaxsiy stollar:</b><br>${ownedList.join("<br>")}</div>` : ""}
          ${adm ? `
            <div style="border-top:1px solid rgba(255,255,255,0.12);padding-top:8px;margin-top:4px;">
              <div class="lenta-sub" style="color:#a7f3d0;font-weight:800;margin-bottom:5px;">👑 Admin: Stol narxini o'zgartirish (Bon)</div>
              <div class="lenta-grid-2">
                <input type="number" id="adminPriceInput" min="0" class="lenta-input" value="${st.tablePriceBon}">
                <button type="button" id="saveAdminPriceBtn" class="lenta-btn lenta-btn--green">Narxni saqlash</button>
              </div>
            </div>
          ` : ""}
        `);

        const buyBtn = panel.querySelector("#confirmBuyTableBtn");
        buyBtn.onclick = () => {
          const num = Number((panel.querySelector("#buyTableNum") || {}).value);
          const pass = String((panel.querySelector("#buyTablePass") || {}).value || "").trim();
          if (!Number.isFinite(num) || num < 1 || num > 99) {
            showToast("To'g'ri stol raqamini kiriting!", "error");
            return;
          }
          if (isTableOwnershipActive(num, st)) {
            showToast(`Stol #${num} allaqachon sotib olingan!`, "error");
            return;
          }
          const bal = getBonBalance();
          if (bal < st.tablePriceBon && !isAdminUser()) {
            showToast(`Bon yetarli emas! Kerak: ${st.tablePriceBon} Bon`, "error");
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
            saveLentaState(st);
            showToast(`Admin: Stol narxi ${pVal} Bon qilib belgilandi!`);
            renderLentaModalBody(bodyEl, true);
          };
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
      renderLentaModalBody(body);
      modal.classList.remove("hidden");
    }
  };

  // Har safar stol yangilanganda, Agar local/online stol almashsa — o'yinchilar bitta joyga tushmasligini nazorat qilish
  if (typeof window.addEventListener === "function") {
    window.addEventListener("DOMContentLoaded", () => {
      try { ensureUniqueSeatsOnActiveTable(); } catch (_) {}
    });
  }
})();
