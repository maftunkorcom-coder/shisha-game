(function () {
  const CFG = window.JM_CONFIG || {
    START_BON: 15000,
    START_ID: 400,
    SEATS_PER_TABLE: 12,
    TOTAL_TABLES: 2000,
    WHEEL_SPIN_COST: 100,
    NICE_ID_PRICE: 2000,
    BOTTLES: [
      { id: "b1", name: "Классик Яшил JM", label: "JM", price: 0, tipColor: "#ef4444", bodyColor: "#15803d", capColor: "#f8fafc" }
    ],
    FRAMES: [
      { id: 0, name: "Рамкасиз", price: 0, cssClass: "" }
    ],
    CHAT_BACKGROUNDS: [
      { id: "bg0", name: "Стандарт", price: 0, value: "" }
    ],
    SMILES: [
      { id: "s1", emoji: "😀", name: "Учқун", price: 0 }
    ],
    GIFTS: [
      { id: "g1", cat: "premium", name: "Қизил Атиргул", icon: "🌹", price: 50, rating: 60 }
    ],
    WHEEL_ITEMS: [
      { label: "+50 Бон", type: "bon", value: 50, color: "#2563eb" }
    ]
  };

  const STATE_KEY = "jm_spin_modular_v1";

  const SEAT_COORDS = [
    { x: 18, y: 16 }, { x: 39, y: 13 }, { x: 61, y: 13 }, { x: 82, y: 16 },
    { x: 12, y: 40 }, { x: 88, y: 40 },
    { x: 12, y: 64 }, { x: 88, y: 64 },
    { x: 18, y: 86 }, { x: 39, y: 88 }, { x: 61, y: 88 }, { x: 82, y: 86 }
  ];

  function injectTableStyles() {
    if (document.getElementById("jm-table-polish-style")) return;
    const style = document.createElement("style");
    style.id = "jm-table-polish-style";
    style.textContent = `
      #seatsLayer {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 360px;
      }
      .jm-seat {
        position: absolute;
        transform: translate(-50%, -50%);
        z-index: 4;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        user-select: none;
      }
      .jm-seat-empty {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: rgba(15, 23, 42, 0.35);
        border: 1.5px dashed rgba(255, 255, 255, 0.55);
        color: rgba(255, 255, 255, 0.88);
        font-size: 20px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(2px);
      }
      .jm-seat-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
      }
      .jm-seat-avatar, .jm-seat-avatar-ph {
        width: 52px;
        height: 52px;
        border-radius: 14px;
        border: 2px solid #fbbf24;
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35);
        object-fit: cover;
        background: #1e293b;
        color: #fff;
        font-weight: 700;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .jm-seat-name {
        background: rgba(15, 23, 42, 0.82);
        color: #f8fafc;
        font-size: 11px;
        font-weight: 600;
        padding: 2px 7px;
        border-radius: 999px;
        max-width: 76px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #bottleWrap, #bottle {
        position: absolute !important;
        left: 50% !important;
        top: 50% !important;
        z-index: 6;
        transform-origin: center center;
        transition: transform 1.8s cubic-bezier(0.18, 0.88, 0.25, 1);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .jm-bottle-body {
        position: relative;
        width: 34px;
        height: 116px;
        display: flex;
        flex-direction: column;
        align-items: center;
        filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.42));
      }
      .jm-bottle-cap {
        width: 14px;
        height: 12px;
        border-radius: 4px 4px 2px 2px;
        border: 1px solid rgba(255, 255, 255, 0.6);
      }
      .jm-bottle-neck {
        width: 12px;
        height: 22px;
        background: linear-gradient(90deg, rgba(255,255,255,0.45), rgba(255,255,255,0.12));
        border-left: 1px solid rgba(255,255,255,0.4);
        border-right: 1px solid rgba(255,255,255,0.3);
      }
      .jm-bottle-glass {
        position: relative;
        flex: 1;
        width: 100%;
        border-radius: 14px 14px 18px 18px;
        border: 1.5px solid rgba(255, 255, 255, 0.55);
        overflow: hidden;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
      .jm-bottle-shine {
        position: absolute;
        top: 6px;
        left: 6px;
        width: 6px;
        height: 76%;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.35);
        pointer-events: none;
      }
      .jm-bottle-label {
        position: relative;
        z-index: 2;
        background: rgba(255, 255, 255, 0.92);
        color: #0f172a;
        font-size: 10px;
        font-weight: 800;
        padding: 2px 5px;
        border-radius: 4px;
        letter-spacing: 0.5px;
      }
      .jm-bottle-arrow {
        position: absolute;
        top: -16px;
        width: 0;
        height: 0;
        border-left: 7px solid transparent;
        border-right: 7px solid transparent;
        border-bottom: 10px solid #fbbf24;
      }
      #chatMessages {
        max-height: 150px;
        overflow-y: auto;
        padding: 6px 10px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .jm-chat-msg {
        background: rgba(30, 41, 59, 0.78);
        color: #f1f5f9;
        padding: 5px 9px;
        border-radius: 8px;
        font-size: 12px;
        line-height: 1.35;
      }
    `;
    document.head.appendChild(style);
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[m]));
  }

  function fmt(n) {
    return Number(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function toast(msg) {
    const el = byId("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(window._tTimer);
    window._tTimer = setTimeout(() => el.classList.remove("on"), 2300);
  }

  let state = {
    registered: false,
    user: null,
    bon: CFG.START_BON,
    tableNum: 4,
    selectedBottleId: "b1",
    ownedBottles: ["b1"],
    ownedFrames: [0],
    ownedChatBgs: ["bg0"],
    activeChatBg: "",
    targetId: null,
    bottleAngle: 0,
    spinning: false,
    catalog: {
      bottles: JSON.parse(JSON.stringify(CFG.BOTTLES || [])),
      frames: JSON.parse(JSON.stringify(CFG.FRAMES || [])),
      chatBgs: JSON.parse(JSON.stringify(CFG.CHAT_BACKGROUNDS || [])),
      smiles: JSON.parse(JSON.stringify(CFG.SMILES || [])),
      gifts: JSON.parse(JSON.stringify(CFG.GIFTS || [])),
      wheelItems: JSON.parse(JSON.stringify(CFG.WHEEL_ITEMS || [])),
      wheelCost: CFG.WHEEL_SPIN_COST || 100,
      niceIdPrice: CFG.NICE_ID_PRICE || 2000
    },
    seats: [],
    chatMessages: []
  };

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {}
    if (typeof syncWalletToSupabase === "function") syncWalletToSupabase();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          state = {
            ...state,
            ...parsed,
            catalog: { ...state.catalog, ...(parsed.catalog || {}) },
            seats: Array.isArray(parsed.seats) ? parsed.seats : [],
            chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : []
          };
        }
      }
    } catch (e) {}
  }

  async function syncWalletToSupabase() {
    if (typeof sb === "undefined" || !sb || !state.user?.authId) return;
    try {
      await sb.from("wallets").update({ hearts: Number(state.bon || 0) }).eq("user_id", state.user.authId);
    } catch (e) {}
  }

  async function syncProfileToSupabase() {
    if (typeof sb === "undefined" || !sb || !state.user?.authId) return;
    try {
      await sb.from("profiles").update({
        nickname: state.user.name,
        avatar_url: state.user.photo || ""
      }).eq("user_id", state.user.authId);
    } catch (e) {}
  }

  function applySupabaseSession(res) {
    if (!res || !res.profile) return;
    const p = res.profile;
    const w = res.wallet;
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    const fallbackUid = Number(localStorage.getItem("jm_last_uid")) || ((CFG.START_ID || 400) - 1);
    const uid = Number(p.player_id || fallbackUid);

    if (w && typeof w.hearts === "number") {
      state.bon = w.hearts;
    }

    const nick = p.nickname || tgUser?.first_name || "";
    if (nick) {
      state.registered = true;
      state.user = {
        ...(state.user || {}),
        authId: res.user?.id || state.user?.authId,
        uid,
        tgId: tgUser?.id || state.user?.tgId || ("web_" + Date.now()),
        name: nick,
        age: Number(state.user?.age || 22),
        gender: state.user?.g === "F" ? "F" : "M",
        photo: p.avatar_url || tgUser?.photo_url || state.user?.photo || "",
        frame: Number(state.user?.frame ?? 0),
        kiss: Number(state.user?.kiss ?? 0),
        woo: Number(state.user?.woo ?? 0),
        smile: Number(state.user?.smile ?? 0),
        music: Number(state.user?.music ?? 0),
        rating: Number(state.user?.rating ?? 0)
      };
      state.seats = [state.user];
    }

    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function checkRegistration() {
    const ov = byId("registerOverlay");
    if (state.registered && state.user && state.user.name) {
      if (ov) ov.classList.remove("on");
      return true;
    }
    if (ov) ov.classList.add("on");
    return false;
  }

  async function submitRegistration() {
    const nameEl = byId("regName");
    const ageEl = byId("regAge");
    const genderEl = byId("regGender");
    const name = (nameEl?.value || "").trim();
    const age = Number(ageEl?.value) || 22;
    const gender = genderEl?.value === "F" ? "F" : "M";
    if (name.length < 2) {
      toast("Исмни киритинг");
      return;
    }
    const lastUid = Number(localStorage.getItem("jm_last_uid")) || ((CFG.START_ID || 400) - 1);
    const uid = lastUid + 1;
    try { localStorage.setItem("jm_last_uid", String(uid)); } catch (e) {}

    state.registered = true;
    state.user = {
      uid,
      tgId: window.Telegram?.WebApp?.initDataUnsafe?.user?.id || ("web_" + Date.now()),
      name,
      age,
      g: gender,
      photo: window.Telegram?.WebApp?.initDataUnsafe?.user?.photo_url || "",
      frame: 0,
      kiss: 0,
      woo: 0,
      smile: 0,
      music: 0,
      rating: 0
    };
    state.seats = [state.user];
    saveState();
    await syncProfileToSupabase();
    checkRegistration();
    renderAll();
  }

  function renderSeats() {
    const layer = byId("seatsLayer");
    if (!layer) return;
    layer.innerHTML = "";

    const totalSeats = CFG.SEATS_PER_TABLE || 12;
    const players = Array.isArray(state.seats) ? state.seats.filter(Boolean) : [];
    const mainPlayer = players[0] || (state.user && state.user.name ? state.user : null);

    for (let i = 0; i < totalSeats; i++) {
      const pos = SEAT_COORDS[i] || { x: 50, y: 50 };
      const player = i === 0 ? mainPlayer : (players[i] || null);
      const seat = document.createElement("div");
      seat.className = "jm-seat " + (player ? "occupied" : "empty");
      seat.style.left = pos.x + "%";
      seat.style.top = pos.y + "%";

      if (player) {
        const avatarHtml = player.photo
          ? `<img src="${esc(player.photo)}" alt="${esc(player.name)}" class="jm-seat-avatar">`
          : `<div class="jm-seat-avatar-ph">${esc((player.name || "U").slice(0, 1).toUpperCase())}</div>`;
        seat.innerHTML = `
          <div class="jm-seat-card">
            ${avatarHtml}
            <div class="jm-seat-name">${esc(player.name || "Ўйинчи")}</div>
          </div>
        `;
      } else {
        seat.innerHTML = `<div class="jm-seat-empty">+</div>`;
      }

      layer.appendChild(seat);
    }
  }

  function renderBottle() {
    const bottleEl = byId("bottleWrap") || byId("bottle");
    if (!bottleEl) return;

    const bottles = state.catalog?.bottles || [];
    const currentBottle = bottles.find((b) => b.id === state.selectedBottleId) || bottles[0] || {
      label: "JM",
      bodyColor: "#15803d",
      capColor: "#f8fafc"
    };

    const angle = Number(state.bottleAngle || 0);
    bottleEl.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    bottleEl.innerHTML = `
      <div class="jm-bottle-body">
        <div class="jm-bottle-arrow"></div>
        <div class="jm-bottle-cap" style="background:${esc(currentBottle.capColor || "#f8fafc")};"></div>
        <div class="jm-bottle-neck"></div>
        <div class="jm-bottle-glass" style="background:linear-gradient(180deg, rgba(255,255,255,0.18) 0%, ${esc(currentBottle.bodyColor || "#15803d")} 35%, ${esc(currentBottle.bodyColor || "#15803d")} 100%);">
          <div class="jm-bottle-shine"></div>
          <div class="jm-bottle-label">${esc(currentBottle.label || "JM")}</div>
        </div>
      </div>
    `;
  }

  function spinBottle() {
    if (state.spinning) return;
    state.spinning = true;
    const extraDeg = 720 + Math.floor(Math.random() * 360);
    state.bottleAngle = (Number(state.bottleAngle || 0) + extraDeg) % 36000;
    renderBottle();
    setTimeout(() => {
      state.spinning = false;
      saveState();
    }, 1850);
  }

  function renderHeaderAndHud() {
    const bonEl = byId("bonBalance") || byId("heartsCount");
    if (bonEl) bonEl.textContent = fmt(state.bon);

    const tableBadge = byId("tableBadge") || byId("currentTableLabel");
    if (tableBadge) tableBadge.textContent = `Стол ${state.tableNum || 1}`;
  }

  function renderChat() {
    const box = byId("chatMessages");
    if (!box) return;
    const msgs = Array.isArray(state.chatMessages) ? state.chatMessages.slice(-5) : [];
    box.innerHTML = msgs.map((m) => `
      <div class="jm-chat-msg">
        <strong>${esc(m.sender || "Ўйинчи")}:</strong> <span>${esc(m.text || "")}</span>
      </div>
    `).join("");
  }

  function sendChat() {
    const input = byId("msgInput");
    if (!input) return;
    const text = (input.value || "").trim();
    if (!text) return;
    state.chatMessages.push({
      sender: state.user?.name || "Мен",
      text
    });
    input.value = "";
    renderChat();
    saveState();
  }

  function renderAll() {
    renderHeaderAndHud();
    renderSeats();
    renderBottle();
    renderChat();
  }

  function bindEvents() {
    try {
      window.Telegram?.WebApp?.ready?.();
      window.Telegram?.WebApp?.expand?.();
    } catch (e) {}

    if (byId("regSubmitBtn")) byId("regSubmitBtn").onclick = submitRegistration;
    if (byId("bottleWrap")) byId("bottleWrap").onclick = spinBottle;
    if (byId("bottle")) byId("bottle").onclick = spinBottle;
    if (byId("sendBtn")) byId("sendBtn").onclick = sendChat;
    if (byId("msgInput")) {
      byId("msgInput").onkeydown = (e) => {
        if (e.key === "Enter") sendChat();
      };
    }
  }

  window.addEventListener("error", (ev) => {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#7f1d1d;color:#fff;padding:10px;border-radius:8px;font-size:12px;font-family:monospace;";
    box.textContent = "JS ERROR: " + (ev.message || "xato") + " @ " + (ev.lineno || "?");
    document.body.appendChild(box);
  });

  injectTableStyles();
  loadState();
  bindEvents();

  if (typeof ensurePlayerSession === "function") {
    (async () => {
      try {
        const res = await ensurePlayerSession(
          state.user?.name ? { nickname: state.user.name, avatar_url: state.user.photo } : {}
        );
        applySupabaseSession(res);
        renderAll();
      } catch (e) {}
    })();
  }

  if (checkRegistration()) {
    renderAll();
  }
})();
            
