"use strict";
// === Lenta & Stollar bo'limi (shisha-game) ===
(function () {
  const LENTA_STORAGE_KEY = "shisha_lenta_state_v1";
  const DEFAULT_PRICE_BON = 50000;
  const MAX_SEATS = 12;

  const defaultState = {
    tablePriceBon: DEFAULT_PRICE_BON,
    ownedTables: {}, // { [tableNum]: { ownerId, ownerName, password, expiresAt, createdAt } }
    queues: {},      // { [tableNum]: [ { id, name, emoji, gender, joinedAt } ] }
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

  function loadLentaState() {
    try {
      const raw = localStorage.getItem(LENTA_STORAGE_KEY);
      if (!raw) return structuredCloneSafe(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredCloneSafe(defaultState),
        ...parsed,
        tablePriceBon: Number(parsed.tablePriceBon) > 0 ? Number(parsed.tablePriceBon) : DEFAULT_PRICE_BON,
        ownedTables: parsed.ownedTables && typeof parsed.ownedTables === "object" ? parsed.ownedTables : {},
        queues: parsed.queues && typeof parsed.queues === "object" ? parsed.queues : {}
      };
    } catch (_) {
      return structuredCloneSafe(defaultState);
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function saveLentaState(state) {
    try {
      localStorage.setItem(LENTA_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function getGameState() {
    return window.GAME_STATE || (window.GAME_STATE = { activeTable: 1, bon: 100000, user: { id: 1, name: "Admin", gender: "male", emoji: "😎" } });
  }

  function getCurrentUser() {
    const gs = getGameState();
    const u = gs.user || gs.currentUser || {};
    return {
      id: u.id ?? 1,
      name: u.name || "O'yinchi",
      gender: u.gender === "female" ? "female" : "male",
      emoji: u.emoji || "🙂"
    };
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

  function esc(str) {
    if (typeof window.escapeHtml === "function") return window.escapeHtml(String(str ?? ""));
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getTableList() {
    if (Array.isArray(window.TABLES) && window.TABLES.length) return window.TABLES;
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }

  function getTablePlayersCount(tableNum, state) {
    const gs = getGameState();
    if (gs.tables && gs.tables[tableNum] && Array.isArray(gs.tables[tableNum].players)) {
      return gs.tables[tableNum].players.length;
    }
    if (Number(gs.activeTable) === Number(tableNum) && Array.isArray(window.players)) {
      return window.players.length;
    }
    const q = (state.queues[tableNum] || []).length;
    const base = ((Number(tableNum) * 3) % (MAX_SEATS + 1));
    return Math.min(MAX_SEATS, base + (q > 0 ? MAX_SEATS - base : 0));
  }

  function getAllOnlinePlayers() {
    const list = [];
    const seen = new Set();
    const gs = getGameState();

    if (Array.isArray(window.players)) {
      for (const p of window.players) {
        const key = String(p.id ?? p.name);
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            id: p.id ?? key,
            name: p.name || "O'yinchi",
            emoji: p.emoji || "🙂",
            gender: p.gender === "female" || p.sex === "f" ? "female" : "male",
            tableNum: p.tableNum ?? gs.activeTable ?? 1,
            seatCount: getTablePlayersCount(p.tableNum ?? gs.activeTable ?? 1, loadLentaState())
          });
        }
      }
    }

    if (list.length === 0) {
      const demo = [
        { id: "u1", name: "Madina", emoji: "🌸", gender: "female", tableNum: 1 },
        { id: "u2", name: "Javohir", emoji: "⚡", gender: "male", tableNum: 1 },
        { id: "u3", name: "Aziza", emoji: "✨", gender: "female", tableNum: 2 },
        { id: "u4", name: "Sardor", emoji: "🔥", gender: "male", tableNum: 3 },
        { id: "u5", name: "Nilufar", emoji: "🦋", gender: "female", tableNum: 4 },
        { id: "u6", name: "Bekzod", emoji: "🎯", gender: "male", tableNum: 5 },
        { id: "u7", name: "Kamola", emoji: "🌙", gender: "female", tableNum: 6 },
        { id: "u8", name: "Temur", emoji: "🛡️", gender: "male", tableNum: 7 }
      ];
      const st = loadLentaState();
      return demo.map(d => ({ ...d, seatCount: getTablePlayersCount(d.tableNum, st) }));
    }
    return list;
  }

  function isTableOwnershipActive(tableNum, state) {
    const info = state.ownedTables[String(tableNum)];
    if (!info) return false;
    if (!info.expiresAt) return true;
    return Date.now() < Number(info.expiresAt);
  }

  function showToast(msg, type = "info") {
    if (typeof window.showToast === "function") {
      try { window.showToast(msg, type); return; } catch (_) {}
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
      .lenta-btn--wide { width:100%; }
      .lenta-btn--muted { opacity:.85; border-style:dashed; }
      .lenta-card {
        background:rgba(15,23,42,.72); border:1px solid rgba(255,255,255,.12);
        border-radius:14px; padding:10px;
      }
      .lenta-section-title {
        display:flex; align-items:center; justify-content:space-between;
        font-size:12px; font-weight:800; color:#e2e8f0; margin-bottom:6px;
      }
      .lenta-filter-row { display:flex; gap:6px; }
      .lenta-chip {
        flex:1; padding:6px 8px; border-radius:10px; font-size:11px; font-weight:700;
        border:1px solid rgba(255,255,255,.14); background:rgba(255,255,255,.05);
        color:#cbd5e1; cursor:pointer;
      }
      .lenta-chip.is-active { background:rgba(236,72,153,.28); border-color:#f472b6; color:#fff; }
      .lenta-online-list { display:flex; flex-direction:column; gap:6px; }
      .lenta-player-row {
        display:grid; grid-template-columns:1fr 56px 66px; gap:6px; align-items:center;
      }
      .lenta-player-btn {
        display:flex; align-items:center; gap:8px; padding:8px 10px;
        border-radius:12px; background:rgba(255,255,255,.06);
        border:1px solid rgba(255,255,255,.12); color:#fff; font-size:12px; font-weight:700;
        cursor:pointer; text-align:left; overflow:hidden;
      }
      .lenta-player-name { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .lenta-box-cell {
        height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center;
        font-size:11px; font-weight:800; background:rgba(30,41,59,.95);
        border:1px solid rgba(148,163,184,.3); color:#f8fafc;
      }
      .lenta-expand-btn {
        width:100%; margin-top:6px; padding:7px; border-radius:10px;
        border:1px solid rgba(255,255,255,.14); background:rgba(255,255,255,.06);
        color:#e2e8f0; font-size:13px; font-weight:800; cursor:pointer;
      }
      .lenta-table-list { display:flex; flex-direction:column; gap:6px; }
      .lenta-table-row {
        display:grid; grid-template-columns:1fr 64px 72px; gap:6px; align-items:center;
        padding:6px 8px; border-radius:12px; background:rgba(255,255,255,.05);
        border:1px solid rgba(255,255,255,.1); font-size:11px; font-weight:700;
      }
      .lenta-panel {
        margin-top:4px; padding:10px; border-radius:12px;
        background:rgba(2,6,23,.88); border:1px solid rgba(244,114,182,.45);
        display:flex; flex-direction:column; gap:8px;
      }
      .lenta-input {
        width:100%; box-sizing:border-box; padding:8px 10px; border-radius:10px;
        border:1px solid rgba(255,255,255,.2); background:rgba(15,23,42,.95);
        color:#fff; font-size:12px;
      }
      .lenta-note { font-size:11px; color:#cbd5e1; line-height:1.4; }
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

  function enterOrQueueTable(tableNum, passwordInput, state) {
    const num = Number(tableNum);
    const tables = getTableList();
    if (!tables.includes(num)) {
      showToast("Bunday stol raqami mavjud emas!", "error");
      return { ok: false };
    }

    const ownerInfo = isTableOwnershipActive(num, state) ? state.ownedTables[String(num)] : null;
    const me = getCurrentUser();
    if (ownerInfo && ownerInfo.password && String(ownerInfo.ownerId) !== String(me.id) && !isAdminUser()) {
      if (String(passwordInput || "") !== String(ownerInfo.password)) {
        showToast("Stol paroli noto'g'ri!", "error");
        return { ok: false, needPassword: true };
      }
    }

    const count = getTablePlayersCount(num, state);
    const gs = getGameState();
    const queue = state.queues[num] || [];

    if (count >= MAX_SEATS) {
      const already = queue.some(item => String(item.id) === String(me.id));
      if (!already) {
        queue.push({ id: me.id, name: me.name, emoji: me.emoji, gender: me.gender, joinedAt: Date.now() });
        state.queues[num] = queue;
        saveLentaState(state);
      }
      showToast(`Stol #${num} to'liq (${MAX_SEATS}/${MAX_SEATS}). Navbatga qo'shildingiz (#${queue.length}).`);
      return { ok: true, queued: true, position: queue.length };
    }

    gs.activeTable = num;
    if (typeof window.switchTable === "function") {
      try { window.switchTable(num); } catch (_) {}
    }
    showToast(`Stol #${num} ga o'tdingiz (${count}/${MAX_SEATS}).`);
    return { ok: true, queued: false };
  }

  function renderLentaModalBody(bodyEl) {
    if (!bodyEl) return;
    injectLentaStyles();

    const state = loadLentaState();
    const gs = getGameState();
    const me = getCurrentUser();
    const tables = getTableList();
    const onlineAll = getAllOnlinePlayers();

    const filteredOnline = onlineAll.filter(p => {
      if (state.onlineFilter === "female") return p.gender === "female";
      if (state.onlineFilter === "male") return p.gender === "male";
      return true;
    });

    const visibleOnline = state.expandedPlayers ? filteredOnline : filteredOnline.slice(0, 5);
    const randomTables = tables.slice(0, 6);

    bodyEl.innerHTML = `
      <div class="lenta-wrap" id="lentaRoot">
        <!-- 1 & 2 -->
        <div class="lenta-grid-2">
          <button type="button" class="lenta-btn lenta-btn--accent" data-lenta-action="toggle-buy">
            1. Stol sotib olish<br><span style="font-size:10px;opacity:.9;">${Number(state.tablePriceBon).toLocaleString()} Bon / 1 oy</span>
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

        <!-- Dinamik panel (1, 2, 4, 5, Admin narx) -->
        <div id="lentaDynamicPanel" style="display:none;"></div>

        <!-- 6. Onlayn o'yinchilar -->
        <div class="lenta-card">
          <div class="lenta-section-title">
            <span>6. Onlayn o'yinchilar (${filteredOnline.length})</span>
            <span style="font-size:10px;color:#94a3b8;">Nick | Stol | Soni</span>
          </div>
          <div class="lenta-filter-row" style="margin-bottom:8px;">
            <button type="button" class="lenta-chip ${state.onlineFilter === "all" ? "is-active" : ""}" data-filter="all">Hammasi</button>
            <button type="button" class="lenta-chip ${state.onlineFilter === "female" ? "is-active" : ""}" data-filter="female">Qizlar</button>
            <button type="button" class="lenta-chip ${state.onlineFilter === "male" ? "is-active" : ""}" data-filter="male">Bollar</button>
          </div>
          <div class="lenta-online-list">
            ${visibleOnline.map(p => `
              <div class="lenta-player-row">
                <button type="button" class="lenta-player-btn" data-action="lenta-open-profile" data-name="${esc(p.name)}">
                  <span>${esc(p.emoji)}</span>
                  <span class="lenta-player-name">${esc(p.name)}</span>
                </button>
                <div class="lenta-box-cell">#${esc(p.tableNum)}</div>
                <div class="lenta-box-cell">${esc(p.seatCount)}/${MAX_SEATS}</div>
              </div>
            `).join("")}
          </div>
          ${filteredOnline.length > 5 ? `
            <button type="button" class="lenta-expand-btn" data-lenta-action="toggle-expand">
              ${state.expandedPlayers ? "▲ Kamroq ko'rsatish" : "▼ Yana " + (filteredOnline.length - 5) + " ta o'yinchi"}
            </button>
          ` : ""}
        </div>

        <!-- 7. Stollar ro'yxati -->
        <div class="lenta-card">
          <div class="lenta-section-title">
            <span>7. Stollar ro'yxati</span>
            <span style="font-size:10px;color:#34d399;">Faol: #${esc(gs.activeTable || 1)}</span>
          </div>
          <div class="lenta-table-list">
            ${randomTables.map(num => {
              const cnt = getTablePlayersCount(num, state);
              const qLen = (state.queues[num] || []).length;
              const owned = isTableOwnershipActive(num, state);
              return `
                <div class="lenta-table-row">
                  <button type="button" class="lenta-player-btn" style="padding:6px 8px;" data-lenta-action="quick-jump" data-num="${num}">
                    <span>Stol #${num}${owned ? '<span class="lenta-badge-lock">🔒</span>' : ""}</span>
                  </button>
                  <div class="lenta-box-cell" style="height:28px;">${cnt}/${MAX_SEATS}</div>
                  <div class="lenta-box-cell" style="height:28px;">${cnt >= MAX_SEATS ? "Navbat:" + qLen : "Kirish"}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div id="lentaToastHost"></div>
      </div>
    `;

    const panel = bodyEl.querySelector("#lentaDynamicPanel");

    function openPanel(html) {
      panel.style.display = "block";
      panel.className = "lenta-panel";
      panel.innerHTML = html;
    }

    bodyEl.addEventListener("click", function onLentaClick(e) {
      const filterBtn = e.target.closest("[data-filter]");
      if (filterBtn) {
        state.onlineFilter = filterBtn.getAttribute("data-filter");
        saveLentaState(state);
        renderLentaModalBody(bodyEl);
        return;
      }

      const actionBtn = e.target.closest("[data-lenta-action]");
      if (!actionBtn) return;
      const act = actionBtn.getAttribute("data-lenta-action");

      if (act === "toggle-buy") {
        const ownedList = tables.filter(n => isTableOwnershipActive(n, state) && String(state.ownedTables[String(n)].ownerId) === String(me.id));
        openPanel(`
          <div class="lenta-section-title">
            <span>Stol sotib olish (1 oy)</span>
            <span style="color:#fbbf24;">Narx: ${Number(state.tablePriceBon).toLocaleString()} Bon</span>
          </div>
          <div class="lenta-note">Balans: <b>${getBonBalance().toLocaleString()} Bon</b>. Sotib olingan stolga parol qo'yib, xohlagan odamingiz bilan o'ynaysiz.</div>
          <div class="lenta-grid-2">
            <select id="buyTableNum" class="lenta-input">
              ${tables.map(n => `<option value="${n}">Stol #${n} ${isTableOwnershipActive(n, state) ? "(Band)" : "(Bo'sh)"}</option>`).join("")}
            </select>
            <input id="buyTablePass" type="password" maxlength="20" placeholder="Parol (ixtiyoriy)" class="lenta-input" />
          </div>
          <button type="button" class="lenta-btn lenta-btn--accent" id="confirmBuyTableBtn">1 oylikka sotib olish</button>
          ${ownedList.length ? `<div class="lenta-note">Sizning stollaringiz: ${ownedList.map(n => "#" + n).join(", ")}</div>` : ""}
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
            showToast("Bon yetarli emas!", "error");
            return;
          }
          setBonBalance(getBonBalance() - price);
          const oneMonthMs = 30 * 24 * 60 * 60 * 1000;
          state.ownedTables[String(num)] = {
            ownerId: me.id,
            ownerName: me.name,
            password: pass,
            createdAt: Date.now(),
            expiresAt: Date.now() + oneMonthMs
          };
          saveLentaState(state);
          showToast(`Stol #${num} 1 oyga sotib olindi!`);
          renderLentaModalBody(bodyEl);
        });

        panel.querySelector("#saveAdminPriceBtn")?.addEventListener("click", () => {
          if (!isAdminUser()) return;
          const nextPrice = Number(panel.querySelector("#adminPriceInput").value);
          if (!nextPrice || nextPrice < 100) {
            showToast("To'g'ri narx kiriting!", "error");
            return;
          }
          state.tablePriceBon = Math.floor(nextPrice);
          saveLentaState(state);
          showToast(`Stol narxi ${state.tablePriceBon.toLocaleString()} Bon qilib yangilandi.`);
          renderLentaModalBody(bodyEl);
        });
      }

      if (act === "toggle-jump") {
        openPanel(`
          <div class="lenta-section-title"><span>Stol raqamiga sakrash</span></div>
          <div style="display:flex;gap:6px;">
            <input id="jumpTableInput" type="number" min="1" max="${tables.length}" placeholder="Stol raqami (1-${tables.length})" class="lenta-input" />
            <button type="button" class="lenta-btn lenta-btn--accent" id="checkJumpBtn">Sakrash</button>
          </div>
          <div id="jumpStatusBox" class="lenta-note">Raqamni kiriting — stol bandligi va navbat ko'rinadi.</div>
          <div id="jumpPassWrap" style="display:none;">
            <input id="jumpPassInput" type="password" placeholder="Bu stol parolini kiriting" class="lenta-input" />
            <button type="button" class="lenta-btn lenta-btn--accent" style="margin-top:6px;width:100%;" id="confirmJumpPassBtn">Parol bilan kirish</button>
          </div>
        `);

        const inputEl = panel.querySelector("#jumpTableInput");
        const statusEl = panel.querySelector("#jumpStatusBox");
        const passWrap = panel.querySelector("#jumpPassWrap");

        function updateStatus() {
          const n = Number(inputEl.value);
          if (!tables.includes(n)) {
            statusEl.textContent = "Stol raqamini tanlang.";
            return;
          }
          const cnt = getTablePlayersCount(n, state);
          const qLen = (state.queues[n] || []).length;
          const owned = isTableOwnershipActive(n, state);
          statusEl.innerHTML = `Stol #${n}: <b>${cnt}/${MAX_SEATS}</b> odam` +
            (cnt >= MAX_SEATS ? ` • <span style="color:#fbbf24;">To'liq (navbat: ${qLen})</span>` : ` • <span style="color:#34d399;">Joy bor</span>`) +
            (owned ? ` • 🔒 Parolli` : "");
        }

        inputEl.addEventListener("input", updateStatus);

        panel.querySelector("#checkJumpBtn")?.addEventListener("click", () => {
          const n = Number(inputEl.value);
          updateStatus();
          const res = enterOrQueueTable(n, "", state);
          if (res.needPassword) {
            passWrap.style.display = "block";
          } else if (res.ok && !res.queued) {
            renderLentaModalBody(bodyEl);
          }
        });

        panel.querySelector("#confirmJumpPassBtn")?.addEventListener("click", () => {
          const n = Number(inputEl.value);
          const pass = panel.querySelector("#jumpPassInput").value;
          const res = enterOrQueueTable(n, pass, state);
          if (res.ok && !res.queued) renderLentaModalBody(bodyEl);
        });
      }

      if (act === "random-table") {
        const candidates = tables.filter(n => Number(n) !== Number(state.lastRandomTable));
        const pool = candidates.length ? candidates : tables;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        state.lastRandomTable = picked;
        saveLentaState(state);
        const res = enterOrQueueTable(picked, "", state);
        openPanel(`
          <div class="lenta-section-title"><span>Tasodifiy stol</span></div>
          <div class="lenta-note">Tanlangan stol: <b>#${picked}</b> (${getTablePlayersCount(picked, state)}/${MAX_SEATS} odam). ${res.queued ? "Stol to'liq — cheklanmagan navbatga qo'shildingiz." : "Stolga o'tildi."}</div>
        `);
      }

      if (act === "toggle-battles") {
        openPanel(`
          <div class="lenta-section-title"><span>4. Batllar bo'limi</span></div>
          <div class="lenta-note">${esc(state.battlesNotice)}</div>
        `);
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
      }

      if (act === "toggle-expand") {
        state.expandedPlayers = !state.expandedPlayers;
        saveLentaState(state);
        renderLentaModalBody(bodyEl);
      }

      if (act === "quick-jump") {
        const n = Number(actionBtn.getAttribute("data-num"));
        const res = enterOrQueueTable(n, "", state);
        if (res.needPassword) {
          openPanel(`
            <div class="lenta-section-title"><span>Stol #${n} paroli</span></div>
            <input id="quickPassInput" type="password" placeholder="Parolni kiriting" class="lenta-input" />
            <button type="button" class="lenta-btn lenta-btn--accent" id="quickPassBtn">Kirish</button>
          `);
          panel.querySelector("#quickPassBtn")?.addEventListener("click", () => {
            const p = panel.querySelector("#quickPassInput").value;
            const r = enterOrQueueTable(n, p, state);
            if (r.ok && !r.queued) renderLentaModalBody(bodyEl);
          });
        } else if (res.ok && !res.queued) {
          renderLentaModalBody(bodyEl);
        }
      }
    }, { once: true });
  }

  window.renderLentaModalBody = renderLentaModalBody;
  window.LentaModule = {
    loadState: loadLentaState,
    saveState: saveLentaState,
    enterOrQueueTable,
    getTablePlayersCount
  };
})();
