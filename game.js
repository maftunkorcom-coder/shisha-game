(function () {
  const CFG = window.JM_CONFIG || {
    START_BON: 15000,
    START_ID: 400,
    SEATS_PER_TABLE: 12,
    TOTAL_TABLES: 2000,
    WHEEL_SPIN_COST: 100,
    NICE_ID_PRICE: 2000,
    BOTTLES: [
      { id: "b1", name: "Классик Яшил JM", label: "JM", price: 0, tipColor: "#4ade80", bodyColor: "#16a34a", capColor: "#f8fafc" }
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
    { x: 14, y: 15 }, { x: 38, y: 14 }, { x: 62, y: 14 }, { x: 86, y: 15 },
    { x: 10, y: 41 }, { x: 90, y: 41 },
    { x: 10, y: 63 }, { x: 90, y: 63 },
    { x: 14, y: 86 }, { x: 38, y: 87 }, { x: 62, y: 87 }, { x: 86, y: 86 }
  ];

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
    for (let i = 0; i < totalSeats; i++) {
      const pos = SEAT_COORDS[i] || { x: 50, y: 50 };
      const player = Array.isArray(state.seats) ? state.seats[i] : null;
      const seat = document.createElement("div");
      seat.className = "seat" + (player ? " occupied" : " empty");
      seat.style.left = pos.x + "%";
      seat.style.top = pos.y + "%";
      seat.style.transform = "translate(-50%, -50%)";

      if (player) {
        const avatarHtml = player.photo
          ? `<img src="${esc(player.photo)}" alt="${esc(player.name)}" class="seat-avatar">`
          : `<div class="seat-avatar-placeholder">${esc((player.name || "U").slice(0, 1).toUpperCase())}</div>`;
        seat.innerHTML = `
          <div class="seat-card">
            ${avatarHtml}
            <div class="seat-name">${esc(player.name || "Ўйинчи")}</div>
          </div>
        `;
      } else {
        seat.innerHTML = `<div class="seat-empty-box">+</div>`;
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
      tipColor: "#4ade80",
      bodyColor: "#16a34a",
      capColor: "#f8fafc"
    };

    bottleEl.style.transform = `translate(-50%, -50%) rotate(${Number(state.bottleAngle || 0)}deg)`;
    bottleEl.innerHTML = `
      <div class="bottle-shape" style="background:${esc(currentBottle.bodyColor)};border-color:${esc(currentBottle.tipColor)};">
        <div class="bottle-cap" style="background:${esc(currentBottle.capColor)};"></div>
        <div class="bottle-label">${esc(currentBottle.label || "JM")}</div>
        <div class="bottle-tip" style="background:${esc(currentBottle.tipColor)};"></div>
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
    }, 1800);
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
      <div class="chat-msg">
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
                           
