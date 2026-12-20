"use strict";
// === Lenta & Stollar bo'limi (shisha-game / js/04-lenta/lenta.js) ===
// Real onlayn rejim (window.ONLINE_PLAYERS + GAME_STATE.tables + ShishaOnline) bilan to'liq sinxronlangan
(function () {
  const LENTA_STORAGE_KEY = "shisha_lenta_state_v1";
  const DEFAULT_PRICE_BON = 10000;
  const MAX_SEATS = 12;
  const DEFAULT_TABLE_COUNT = 12;
  const VISIBLE_ONLINE_DEFAULT = 5;

  const defaultState = {
    tablePriceBon: DEFAULT_PRICE_BON,
    adminPriceCustomized: false,
    ownedTables: {}, // { [tableNum]: { ownerId, pid, ownerName, password, expiresAt, createdAt } }
    queues: {},      // { [tableNum]: [ { id, pid, name, emoji, gender, joinedAt } ] }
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

  function cloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadLentaState() {
    try {
      const raw = localStorage.getItem(LENTA_STORAGE_KEY);
      if (!raw) return cloneSafe(defaultState);
      const parsed = JSON.parse(raw);
      const rawPrice = Number(parsed.tablePriceBon);
      const adminCustom = Boolean(parsed.adminPriceCustomized);
      const price = rawPrice > 0
        ? (rawPrice === 50000 && !adminCustom ? DEFAULT_PRICE_BON : rawPrice)
        : DEFAULT_PRICE_BON;
      return {
        ...cloneSafe(defaultState),
        ...parsed,
        tablePriceBon: Math.floor(price),
        adminPriceCustomized: adminCustom,
        ownedTables: parsed.ownedTables && typeof parsed.ownedTables === "object" ? parsed.ownedTables : {},
        queues: parsed.queues && typeof parsed.queues === "object" ? parsed.queues : {}
      };
    } catch (_) {
      return cloneSafe(defaultState);
    }
  }

  function saveLentaState(state) {
    try {
      localStorage.setItem(LENTA_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function getGameState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = {
      activeTable: 1,
      isAdmin: false,
      tables: {},
      currentUser: { id: "", pid: 0, name: "O'yinchi", gender: "Erkak", emoji: "🙂", hearts: 0 }
    });
  }

  function isFemaleValue(val) {
    const g = String(val || "").trim().toLowerCase();
    return g === "ayol" || g === "female" || g === "f" || g === "qiz" || g === "qizlar";
  }

  function getCurrentUser() {
    const gs = getGameState();
    const u = gs.currentUser || gs.user || {};
    const pid = Number(u.pid) || 0;
    const id = u.id ? String(u.id) : (pid > 0 ? ("p-" + pid) : "");
    return {
      raw: u,
      id: id || "guest-local",
      pid: pid,
      name: String(u.name || "O'yinchi"),
      gender: isFemaleValue(u.gender || u.sex) ? "female" : "male",
      emoji: String(u.emoji || "🙂"),
      customAvatar: String(u.customAvatar || u.avatar_url || "")
    };
  }

  function isAdminUser() {
    const gs = getGameState();
    const u = gs.currentUser || gs.user || {};
    return Boolean(
      gs.isAdmin === true ||
      window.IS_ADMIN === true ||
      u.role === "admin" ||
      Number(u.pid) === 1
    );
  }

  function getBonBalance() {
    const gs = getGameState();
    if (gs.currentUser && typeof gs.currentUser.hearts === "number") return gs.currentUser.hearts;
    if (typeof gs.bon === "number") return gs.bon;
    if (gs.user && typeof gs.user.bon === "number") return gs.user.bon;
    if (gs.user && typeof gs.user.hearts === "number") return gs.user.hearts;
    return 0;
  }

  function setBonBalance(nextVal) {
    const gs = getGameState();
    const val = Math.max(0, Math.floor(Number(nextVal) || 0));
    if (gs.currentUser) {
      gs.currentUser.hearts = val;
    }
    if (typeof gs.bon === "number") gs.bon = val;
    if (gs.user && typeof gs.user.bon === "number") gs.user.bon = val;
    if (typeof window.syncBalanceUI === "function") {
      try { window.syncBalanceUI(); } catch (_) {}
    } else if (typeof syncBalanceUI === "function") {
      try { syncBalanceUI(); } catch (_) {}
    }
    if (typeof window.scheduleSaveState === "function") {
      try { window.scheduleSaveState(); } catch (_) {}
    } else if (typeof scheduleSaveState === "function") {
      try { scheduleSaveState(); } catch (_) {}
    }
    if (typeof window.updateBonDisplay === "function") {
      try { window.updateBonDisplay(val); } catch (_) {}
    }
  }

  function esc(str) {
    if (typeof window.escapeHtml === "function") return window.escapeHtml(String(str ?? ""));
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/\x27/g, "&#39;");
  }

  function safeAvatarUrl(url) {
    const u = String(url || "").trim();
    return /^https:\/\//i.test(u) ? u : "";
  }

  function getTableList() {
    if (Array.isArray(window.TABLES) && window.TABLES.length) {
      return window.TABLES.map(Number).filter(n => Number.isFinite(n) && n >= 1);
    }
    const list = [];
    for (let i = 1; i <= DEFAULT_TABLE_COUNT; i++) list.push(i);
    const gs = getGameState();
    if (gs.tables && typeof gs.tables === "object") {
      Object.keys(gs.tables).forEach(k => {
        const n = Number(k);
        if (Number.isFinite(n) && n >= 1 && !list.includes(n)) list.push(n);
      });
    }
    return list.sort((a, b) => a - b);
  }

  function getTablePlayersCount(tableNum) {
    const n = Number(tableNum);
    const gs = getGameState();
    if (gs.tables && gs.tables[n] && Array.isArray(gs.tables[n].players)) {
      return gs.tables[n].players.length;
    }
    if (Array.isArray(window.ONLINE_PLAYERS)) {
      return window.ONLINE_PLAYERS.filter(p => Number(p.tableNum ?? p.table_num) === n).length;
    }
    const activeArr = (typeof players !== "undefined" && Array.isArray(players)) ? players : window.players;
    if (Number(gs.activeTable) === n && Array.isArray(activeArr)) {
      return activeArr.length;
    }
    return 0;
  }

  function getAllOnlinePlayers() {
    const list = [];
    const seen = new Set();
    const gs = getGameState();

    const sources = [];
    if (Array.isArray(window.ONLINE_PLAYERS)) sources.push(window.ONLINE_PLAYERS);
    const activeArr = (typeof players !== "undefined" && Array.isArray(players)) ? players : window.players;
    if (Array.isArray(activeArr)) sources.push(activeArr);

    for (const src of sources) {
      for (const p of src) {
        if (!p || p.isOnline === false) continue;
        const pid = Number(p.pid || p.player_id || 0);
        const key = pid > 0 ? ("p-" + pid) : String(p.id ?? p.name ?? "");
        if (!key || seen.has(key)) continue;
        seen.add(key);
        const tbl = Number(p.tableNum ?? p.table_num ?? gs.activeTable ?? 1) || 1;
        list.push({
          raw: p,
          id: String(p.id || key),
          pid: pid,
          name: String(p.name || "O'yinchi"),
          emoji: String(p.emoji || "🙂"),
          customAvatar: safeAvatarUrl(p.customAvatar || p.avatar_url),
          gender: isFemaleValue(p.gender || p.sex) ? "female" : "male",
          tableNum: tbl,
          seatCount: getTablePlayersCount(tbl),
          nickFrame: String(p.nickFrame || p.nick_frame || "none")
        });
      }
    }

    return list;
  }

  function getShuffledTables(tables) {
    const active = [];
    const empty = [];
    for (const num of tables) {
      if (getTablePlayersCount(num) > 0) active.push(num);
      else empty.push(num);
    }
    const shuffle = (arr) => {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    return shuffle(active).concat(shuffle(empty));
  }

  function isTableOwnershipActive(tableNum, state) {
    const info = state.ownedTables[String(tableNum)];
    if (!info) return false;
    if (!info.expiresAt) return true;
    return Date.now() < Number(info.expiresAt);
  }

  function showToast(msg, type = "info") {
    if (typeof window.showToast === "function") {
      try { window.showToast(msg); return; } catch (_) {}
    }
    const host = document.getElementById("lentaToastHost");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "lenta-toast lenta-toast--" + type;
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function injectLentaStyles() {
    if (document.getElementById("lentaCustomStyles")) return;
    const style = document.createElement("style");
    style.id = "lentaCustomStyles";
    style.textContent = `
      .lenta-wrap { display:flex; flex-direction:column; gap:10px; color:#f8fafc; font-family:inherit; position:relative; }
      .lenta-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
      .lenta-btn {
        border:1px solid rgba(255,255,255,.16);
        background:linear-gradient(135deg, rgba(30,41,59,.92), rgba(15,23,42,.96));
        color:#f8fafc; border-radius:14px; padding:10px 12px;
        font-size:12px; font-weight:700; text-align:center; cursor:pointer;
        transition:transform .12s ease, border-color .15s ease, background .15s ease;
      }
      .lenta-btn:active { transform:scale(.96); }
      .lenta-btn--accent { background:linear-gradient(135deg, #ec4899, #8b5cf6); border-color:rgba(255,255,255,.45); }
      .lenta-btn--wide { width:100%; background:linear-gradient(135deg, rgba(236,72,153,.22), rgba(59,130,246,.22)); border-color:rgba(192,132,252,.45); }
      .lenta-btn--muted { opacity:.88; border-style:dashed; }
      .lenta-card {
        background:rgba(15,23,42,.72); border:1px solid rgba(255,255,255,.12);
        border-radius:14px; padding:10px;
      }
      .lenta-section-title {
        display:flex; align-items:center; justify-content:space-between; gap:6px;
        font-size:12px; font-weight:800; color:#e2e8f0; margin-bottom:6px;
      }
      .lenta-filter-row { display:flex; gap:6px; }
      .lenta-chip {
        flex:1; padding:6px 8px; border-radius:10px; font-size:11px; font-weight:700;
        border:1px solid rgba(255,255,255,.14); background:rgba(255,255,255,.05);
        color:#cbd5e1; cursor:pointer; transition:all .15s ease;
      }
      .lenta-chip.is-active { background:rgba(236,72,153,.32); border-color:#f472b6; color:#fff; }
      .lenta-online-list { display:flex; flex-direction:column; gap:6px; }
      .lenta-player-row {
        display:grid; grid-template-columns:1fr 56px 66px; gap:6px; align-items:center;
      }
      .lenta-player-btn {
        display:flex; align-items:center; gap:8px; padding:6px 9px; min-height:38px;
        border-radius:12px; background:rgba(255,255,255,.06);
        border:1px solid rgba(255,255,255,.12); color:#fff; font-size:12px; font-weight:700;
        cursor:pointer; text-align:left; overflow:hidden;
      }
      .lenta-player-btn:active { transform:scale(.98); }
      .lenta-avatar {
        width:26px; height:26px; border-radius:999px; flex-shrink:0;
        display:flex; align-items:center; justify-content:center;
        background:rgba(139,92,246,.35); border:1px solid rgba(255,255,255,.28);
        font-size:14px; overflow:hidden;
      }
      .lenta-avatar img { width:100%; height:100%; object-fit:cover; display:block; }
      .lenta-player-name { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0; }
      .lenta-box-cell {
        height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center;
        font-size:11px; font-weight:800; background:rgba(30,41,59,.95);
        border:1px solid rgba(148,163,184,.3); color:#f8fafc;
      }
      .lenta-box-cell--full { color:#fbbf24; border-color:rgba(251,191,36,.45); }
      .lenta-box-cell--go { color:#6ee7b7; border-color:rgba(52,211,153,.35); cursor:pointer; }
      .lenta-expand-btn {
        width:100%; margin-top:6px; padding:7px; border-radius:10px;
        border:1px solid rgba(255,255,255,.14); background:rgba(255,255,255,.06);
        color:#e2e8f0; font-size:12px; font-weight:800; cursor:pointer;
      }
      .lenta-table-list { display:flex; flex-direction:column; gap:6px; }
      .lenta-table-row {
        display:grid; grid-template-columns:1fr 62px 76px; gap:6px; align-items:center;
        padding:5px 6px; border-radius:12px; background:rgba(255,255,255,.05);
        border:1px solid rgba(255,255,255,.1); font-size:11px; font-weight:700;
      }
      .lenta-panel {
        padding:10px; border-radius:12px;
        background:rgba(2,6,23,.9); border:1px solid rgba(244,114,182,.45);
        display:flex; flex-direction:column; gap:8px;
      }
      .lenta-input {
        width:100%; box-sizing:border-box; padding:8px 10px; border-radius:10px;
        border:1px solid rgba(255,255,255,.2); background:rgba(15,23,42,.95);
        color:#fff; font-size:12px; outline:none;
      }
      .lenta-input:focus { border-color:#f472b6; }
      .lenta-note { font-size:11px; color:#cbd5e1; line-height:1.4; }
      .lenta-empty {
        padding:14px 10px; text-align:center; border-radius:12px;
        background:rgba(255,255,255,.04); border:1px dashed rgba(255,255,255,.15);
        font-size:11.5px; color:#94a3b8; font-weight:600;
      }
      .lenta-badge-lock { color:#fbbf24; font-size:10px; margin-left:4px; }
      #lentaToastHost {
        position:sticky; bottom:6px; z-index:40; display:flex; flex-direction:column; gap:4px; pointer-events:none;
      }
      .lenta-toast {
        padding:8px 10px; border-radius:10px; font-size:11px; font-weight:700;
        background:rgba(15,23,42,.96); border:1px solid rgba(52,211,153,.6); color:#ecfdf5;
      }
      .lenta-toast--error { border-color:rgba(248,113,113,.7); color:#fef2f2; }
    `;
    document.head.appendChild(style);
  }

  function renderPlayerAvatarHtml(p) {
    if (p.customAvatar) {
      return `<span class="lenta-avatar"><img src="${esc(p.customAvatar)}" alt="" loading="lazy" /></span>`;
    }
    return `<span class="lenta-avatar">${esc(p.emoji)}</span>`;
  }

  function renderPlayerNickHtml(p) {
    if (typeof window.getPlayerNickHtml === "function" && p.raw) {
      try { return window.getPlayerNickHtml(p.raw, "text-[11px] lenta-player-name"); } catch (_) {}
    }
    return `<span class="lenta-player-name">${esc(p.name)}</span>`;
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

    if (count >= MAX_SEATS) {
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

    if (window.ShishaOnline && typeof window.ShishaOnline.switchTable === "function") {
      try {
        await window.ShishaOnline.switchTable(num);
      } catch (_) {}
    } else if (typeof window.switchTable === "function") {
      try { await window.switchTable(num); } catch (_) {}
    } else {
      gs.activeTable = num;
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
      showToast(`Stol #${num} to'liq (${MAX_SEATS}/${MAX_SEATS}). Navbatga qo'shildingiz (#${queue.length}).`);
      return { ok: true, queued: true, position: queue.length };
    }

    showToast(`Stol #${num} ga o'tdingiz (${updatedCount}/${MAX_SEATS}).`);
    return { ok: true, queued: false };
  }

  function renderLentaModalBody(bodyEl, keepTableOrder) {
    if (!bodyEl) return;
    injectLentaStyles();

    const state = loadLentaState();
    const gs = getGameState();
    const me = getCurrentUser();
    const tables = getTableList();
    const onlineAll = getAllOnlinePlayers();

    if (!keepTableOrder && window.ShishaOnline && typeof window.ShishaOnline.isConnected === "function" && window.ShishaOnline.isConnected()) {
      window.ShishaOnline.refreshAllOnline().then(() => {
        if (document.body.contains(bodyEl) && bodyEl.querySelector("#lentaRoot")) {
          const panelOpen = bodyEl.querySelector("#lentaDynamicPanel");
          if (!panelOpen || panelOpen.style.display === "none") {
            renderLentaModalBody(bodyEl, true);
          }
        }
      }).catch(() => {});
    }

    const filteredOnline = onlineAll.filter(p => {
      if (state.onlineFilter === "female") return p.gender === "female";
      if (state.onlineFilter === "male") return p.gender === "male";
      return true;
    });

    const visibleOnline = state.expandedPlayers ? filteredOnline : filteredOnline.slice(0, VISIBLE_ONLINE_DEFAULT);
    const orderedTables = (keepTableOrder && Array.isArray(bodyEl._lentaTableOrder) && bodyEl._lentaTableOrder.length)
      ? bodyEl._lentaTableOrder
      : getShuffledTables(tables);
    bodyEl._lentaTableOrder = orderedTables;
    const shownTables = orderedTables.slice(0, 8);

    bodyEl.innerHTML = `
      <div class="lenta-wrap" id="lentaRoot">
        <!-- 1 & 2 -->
        <div class="lenta-grid-2">
          <button type="button" class="lenta-btn lenta-btn--accent" data-lenta-action="toggle-buy">
            1. Stol sotib olish<br><span style="font-size:10px;opacity:.92;">${Number(state.tablePriceBon).toLocaleString()} Bon / 1 oy</span>
          </button>
          <button type="button" class="lenta-btn" data-lenta-action="toggle-jump">
            2. Stolga sakrash<br><span style="font-size:10px;opacity:.85;">Raqam yozib kirish</span>
          </button>
        </div>

        <!-- 3 -->
        <button type="button" class="lenta-btn lenta-btn--wide" data-lenta-action="random-table">
          3. Tasodifiy stol (Avto)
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
            <button type="button" class="lenta-chip ${state.onlineFilter === "all" ? "is-active" : ""}" data-lenta-filter="all">Hammasi</button>
            <button type="button" class="lenta-chip ${state.onlineFilter === "female" ? "is-active" : ""}" data-lenta-filter="female">Qizlar</button>
            <button type="button" class="lenta-chip ${state.onlineFilter === "male" ? "is-active" : ""}" data-lenta-filter="male">Bollar</button>
          </div>
          <div class="lenta-online-list">
            ${visibleOnline.length ? visibleOnline.map(p => `
              <div class="lenta-player-row">
                <button type="button" class="lenta-player-btn" data-action="lenta-open-profile" data-name="${esc(p.name)}">
                  ${renderPlayerAvatarHtml(p)}
                  ${renderPlayerNickHtml(p)}
                </button>
                <div class="lenta-box-cell">#${esc(p.tableNum)}</div>
                <div class="lenta-box-cell ${p.seatCount >= MAX_SEATS ? "lenta-box-cell--full" : ""}">${esc(p.seatCount)}/${MAX_SEATS}</div>
              </div>
            `).join("") : `
              <div class="lenta-empty">Hozircha bu bo'limda onlayn o'yinchi yo'q.</div>
            `}
          </div>
          ${filteredOnline.length > VISIBLE_ONLINE_DEFAULT ? `
            <button type="button" class="lenta-expand-btn" data-lenta-action="toggle-expand">
              ${state.expandedPlayers ? "▲ Yig'ish" : "▼ Yana " + (filteredOnline.length - VISIBLE_ONLINE_DEFAULT) + " ta o'yinchi"}
            </button>
          ` : ""}
        </div>

        <!-- 7. Stollar ro'yxati (tasodifiy tartib) -->
        <div class="lenta-card">
          <div class="lenta-section-title">
            <span>7. Stollar ro'yxati</span>
            <span style="font-size:10px;color:#34d399;">Faol: #${esc(gs.activeTable || 1)}</span>
          </div>
          <div class="lenta-table-list">
            ${shownTables.map(num => {
              const cnt = getTablePlayersCount(num);
              const qLen = (state.queues[num] || []).length;
              const owned = isTableOwnershipActive(num, state);
              return `
                <div class="lenta-table-row">
                  <button type="button" class="lenta-player-btn" style="padding:6px 8px;min-height:30px;" data-lenta-action="quick-jump" data-num="${num}">
                    <span>Stol #${num}${owned ? '<span class="lenta-badge-lock">🔒</span>' : ""}</span>
                  </button>
                  <div class="lenta-box-cell ${cnt >= MAX_SEATS ? "lenta-box-cell--full" : ""}" style="height:30px;">${cnt}/${MAX_SEATS}</div>
                  <button type="button" class="lenta-box-cell ${cnt >= MAX_SEATS ? "lenta-box-cell--full" : "lenta-box-cell--go"}" style="height:30px;" data-lenta-action="quick-jump" data-num="${num}">
                    ${cnt >= MAX_SEATS ? ("Navbat: " + qLen) : "Kirish"}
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

      const filterBtn = e.target.closest("[data-lenta-filter]");
      if (filterBtn) {
        state.onlineFilter = filterBtn.getAttribute("data-lenta-filter") || "all";
        saveLentaState(state);
        renderLentaModalBody(bodyEl, true);
        return;
      }

      const actionBtn = e.target.closest("[data-lenta-action]");
      if (!actionBtn) return;
      const act = actionBtn.getAttribute("data-lenta-action");

      if (act === "toggle-buy") {
        const ownedList = tables.filter(n => {
          const info = state.ownedTables[String(n)];
          if (!info || !isTableOwnershipActive(n, state)) return false;
          return (me.pid > 0 && Number(info.pid) === me.pid) || String(info.ownerId) === String(me.id);
        });
        openPanel(`
          <div class="lenta-section-title">
            <span>Stol sotib olish (1 oy)</span>
            <span style="color:#fbbf24;">${Number(state.tablePriceBon).toLocaleString()} Bon</span>
          </div>
          <div class="lenta-note">Balans: <b>${getBonBalance().toLocaleString()} Bon (♥️)</b>. Parol qo'yib, faqat o'zingiz xohlagan odamlar bilan o'ynaysiz.</div>
          <div class="lenta-grid-2">
            <select id="buyTableNum" class="lenta-input">
              ${tables.map(n => `<option value="${n}">Stol #${n} ${isTableOwnershipActive(n, state) ? "(Band)" : "(Bo'sh)"}</option>`).join("")}
            </select>
            <input id="buyTablePass" type="password" maxlength="20" placeholder="Parol (ixtiyoriy)" class="lenta-input" />
          </div>
          <button type="button" class="lenta-btn lenta-btn--accent" id="confirmBuyTableBtn">1 oylikka sotib olish</button>
          ${ownedList.length ? `<div class="lenta-note">Sizning stollaringiz: <b>${ownedList.map(n => "#" + n).join(", ")}</b></div>` : ""}
          ${isAdminUser() ? `
            <hr style="border:0;border-top:1px solid rgba(255,255,255,.12);margin:2px 0;">
            <div class="lenta-note" style="color:#38bdf8;"><b>Admin (ID 1):</b> 1 oylik stol narxini o'zgartirish</div>
            <div style="display:flex;gap:6px;">
              <input id="adminPriceInput" type="number" min="100" step="100" value="${Number(state.tablePriceBon)}" class="lenta-input" />
              <button type="button" class="lenta-btn" id="saveAdminPriceBtn">Saqlash</button>
            </div>
          ` : ""}
        `);

        panel.querySelector("#confirmBuyTableBtn")?.addEventListener("click", () => {
          const num = Number(panel.querySelector("#buyTableNum").value);
          const pass = String(panel.querySelector("#buyTablePass").value || "").trim();
          const price = Number(state.tablePriceBon);
          if (isTableOwnershipActive(num, state)) {
            showToast(`Stol #${num} hozir band!`, "error");
            return;
          }
          if (getBonBalance() < price) {
            showToast(`Bon yetarli emas! (kerak: ${price.toLocaleString()})`, "error");
            return;
          }
          setBonBalance(getBonBalance() - price);
          const oneMonthMs = 30 * 24 * 60 * 60 * 1000;
          state.ownedTables[String(num)] = {
            ownerId: me.id,
            pid: me.pid,
            ownerName: me.name,
            password: pass,
            createdAt: Date.now(),
            expiresAt: Date.now() + oneMonthMs
          };
          saveLentaState(state);
          showToast(`Stol #${num} 1 oyga sotib olindi!`);
          renderLentaModalBody(bodyEl, true);
        });

        panel.querySelector("#saveAdminPriceBtn")?.addEventListener("click", () => {
          if (!isAdminUser()) return;
          const nextPrice = Number(panel.querySelector("#adminPriceInput").value);
          if (!nextPrice || nextPrice < 100) {
            showToast("To'g'ri narx kiriting (kamida 100)!", "error");
            return;
          }
          state.tablePriceBon = Math.floor(nextPrice);
          state.adminPriceCustomized = true;
          saveLentaState(state);
          showToast(`Stol narxi ${state.tablePriceBon.toLocaleString()} Bon qilib yangilandi.`);
          renderLentaModalBody(bodyEl, true);
        });
        return;
      }

      if (act === "toggle-jump") {
        openPanel(`
          <div class="lenta-section-title"><span>2. Stol raqamiga sakrash</span></div>
          <div style="display:flex;gap:6px;">
            <input id="jumpTableInput" type="number" min="1" max="99" placeholder="Stol raqami (1-99)" class="lenta-input" />
            <button type="button" class="lenta-btn lenta-btn--accent" id="checkJumpBtn">Sakrash</button>
          </div>
          <div id="jumpStatusBox" class="lenta-note">Stol raqamini yozing — nechta odam borligi va navbat ko'rinadi.</div>
          <div id="jumpPassWrap" style="display:none;">
            <input id="jumpPassInput" type="password" placeholder="Bu stol parolini kiriting" class="lenta-input" />
            <button type="button" class="lenta-btn lenta-btn--accent" style="margin-top:6px;width:100%;" id="confirmJumpPassBtn">Parol bilan kirish</button>
          </div>
        `);

        const inputEl = panel.querySelector("#jumpTableInput");
        const statusEl = panel.querySelector("#jumpStatusBox");
        const passWrap = panel.querySelector("#jumpPassWrap");

        const updateStatus = () => {
          const n = Number(inputEl.value);
          if (!Number.isFinite(n) || n < 1 || n > 99) {
            statusEl.textContent = "Stol raqamini kiriting (1-99).";
            return;
          }
          const cnt = getTablePlayersCount(n);
          const qLen = (state.queues[n] || []).length;
          const owned = isTableOwnershipActive(n, state);
          statusEl.innerHTML = `Stol #${n}: <b>${cnt}/${MAX_SEATS}</b> odam` +
            (cnt >= MAX_SEATS ? ` • <span style="color:#fbbf24;">To'liq (navbat: ${qLen})</span>` : ` • <span style="color:#34d399;">Bo'sh joy bor</span>`) +
            (owned ? ` • 🔒 Parolli` : "");
        };

        inputEl.addEventListener("input", updateStatus);

        panel.querySelector("#checkJumpBtn")?.addEventListener("click", async () => {
          const n = Number(inputEl.value);
          updateStatus();
          const res = await enterOrQueueTable(n, "", state);
          if (res.needPassword) {
            passWrap.style.display = "block";
          } else if (res.ok && !res.queued) {
            renderLentaModalBody(bodyEl, true);
          } else if (res.queued) {
            updateStatus();
          }
        });

        panel.querySelector("#confirmJumpPassBtn")?.addEventListener("click", async () => {
          const n = Number(inputEl.value);
          const pass = panel.querySelector("#jumpPassInput").value;
          const res = await enterOrQueueTable(n, pass, state);
          if (res.ok && !res.queued) renderLentaModalBody(bodyEl, true);
          else if (res.queued) updateStatus();
        });
        return;
      }

      if (act === "random-table") {
        const openPool = tables.filter(n => !isTableOwnershipActive(n, state) || isAdminUser());
        const basePool = openPool.length ? openPool : tables;
        const candidates = basePool.filter(n => Number(n) !== Number(state.lastRandomTable));
        const pool = candidates.length ? candidates : basePool;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        state.lastRandomTable = picked;
        saveLentaState(state);
        const res = await enterOrQueueTable(picked, "", state);
        if (res.ok && !res.queued) {
          renderLentaModalBody(bodyEl, false);
        }
        const refreshedPanel = bodyEl.querySelector("#lentaDynamicPanel");
        if (refreshedPanel) {
          refreshedPanel.style.display = "block";
          refreshedPanel.className = "lenta-panel";
          refreshedPanel.innerHTML = `
            <div class="lenta-section-title"><span>3. Tasodifiy stol</span></div>
            <div class="lenta-note">Tanlangan stol: <b>#${picked}</b> (${getTablePlayersCount(picked)}/${MAX_SEATS} odam). ${res.queued ? "Stol to'liq — cheklanmagan navbatga qo'shildingiz." : "Stolga o'tildi."}</div>
          `;
        }
        return;
      }

      if (act === "toggle-battles") {
        openPanel(`
          <div class="lenta-section-title"><span>4. Batllar bo'limi</span></div>
          <div class="lenta-note">${esc(state.battlesNotice)}</div>
        `);
        return;
      }

      if (act === "toggle-games") {
        openPanel(`
          <div class="lenta-section-title"><span>5. O'yinlar</span></div>
          ${state.gamesCatalog.map(g => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.05);">
              <div>
                <div style="font-size:12px;font-weight:700;">${esc(g.title)}</div>
                <div class="lenta-note">${esc(g.desc)}</div>
              </div>
              <span style="font-size:10px;font-weight:800;color:${g.status === "Faol" ? "#34d399" : "#fbbf24"};">${esc(g.status)}</span>
            </div>
          `).join("")}
        `);
        return;
      }

      if (act === "toggle-expand") {
        state.expandedPlayers = !state.expandedPlayers;
        saveLentaState(state);
        renderLentaModalBody(bodyEl, true);
        return;
      }

      if (act === "quick-jump") {
        const n = Number(actionBtn.getAttribute("data-num"));
        const res = await enterOrQueueTable(n, "", state);
        if (res.needPassword) {
          openPanel(`
            <div class="lenta-section-title"><span>Stol #${n} paroli</span></div>
            <input id="quickPassInput" type="password" placeholder="Parolni kiriting" class="lenta-input" />
            <button type="button" class="lenta-btn lenta-btn--accent" id="quickPassBtn">Kirish</button>
          `);
          panel.querySelector("#quickPassBtn")?.addEventListener("click", async () => {
            const p = panel.querySelector("#quickPassInput").value;
            const r = await enterOrQueueTable(n, p, state);
            if (r.ok && !r.queued) renderLentaModalBody(bodyEl, true);
          });
        } else if (res.ok) {
          renderLentaModalBody(bodyEl, true);
        }
      }
    };

    bodyEl._lentaClickHandler = onLentaClick;
    bodyEl.addEventListener("click", onLentaClick);
  }

  window.renderLentaModalBody = renderLentaModalBody;
  window.LentaModule = {
    loadState: loadLentaState,
    saveState: saveLentaState,
    enterOrQueueTable,
    getTablePlayersCount,
    getAllOnlinePlayers
  };
})();
