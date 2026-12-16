(function () {
  const CFG = window.JM_CONFIG || {
    START_BON: 15000,
    START_ID: 400,
    SEATS_PER_TABLE: 12,
    TOTAL_TABLES: 2000,
    WHEEL_SPIN_COST: 100,
    NICE_ID_PRICE: 2000,
    BOTTLES: [{ id: "b1", name: "Классик", label: "JM", price: 0, tipColor: "#38bdf8", bodyColor: "#0284c7", capColor: "#e2e8f0" }],
    FRAMES: [{ id: 0, name: "Оддий", price: 0, cssClass: "" }],
    CHAT_BACKGROUNDS: [{ id: "bg0", name: "Стандарт", price: 0, value: "" }],
    SMILES: [{ id: "s1", emoji: "❤️", name: "Юрак", price: 0 }, { id: "s2", emoji: "😂", name: "Кулгу", price: 0 }],
    GIFTS: [{ id: "g1", name: "Атиргул", icon: "🌹", price: 100, rating: 150 }],
    WHEEL_ITEMS: [{ label: "+500 Бон", type: "bon", value: 500, color: "#22c55e" }, { label: "Бўш", type: "empty", value: 0, color: "#64748b" }]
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
    return String(str || "").replace(/[&<>"']/g, m => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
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
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
    syncWalletToSupabase();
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
    const fallbackUid = Number(localStorage.getItem("jm_last_uid") || (CFG.START_ID - 1)) + 1;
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
        g: state.user?.g === "f" ? "f" : "m",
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
    if (!state.registered || !state.user || !state.user.name) {
      if (ov) ov.classList.add("on");
      return false;
    }
    if (ov) ov.classList.remove("on");
    return true;
  }

  async function submitRegistration() {
    const nameEl = byId("regName");
    const ageEl = byId("regAge");
    const genderEl = byId("regGender");
    const name = (nameEl?.value || "").trim();
    const age = Number(ageEl?.value) || 20;
    const gender = genderEl?.value === "f" ? "f" : "m";
    if (name.length < 2) {
      toast("Исм камида 2 та ҳарфдан иборат бўлиши керак");
      return;
    }
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    const nextUid = Number(localStorage.getItem("jm_last_uid") || (CFG.START_ID - 1)) + 1;
    localStorage.setItem("jm_last_uid", String(nextUid));

    state.registered = true;
    state.user = {
      uid: nextUid,
      tgId: tgUser?.id || ("web_" + Date.now()),
      name,
      age: Math.max(16, Math.min(80, age)),
      g: gender,
      photo: tgUser?.photo_url || "",
      frame: 0,
      kiss: 0,
      woo: 0,
      smile: 0,
      music: 0,
      rating: 0
    };
    state.seats = [state.user];
    saveState();

    if (typeof ensurePlayerSession === "function") {
      try {
        const res = await ensurePlayerSession({
          nickname: name,
          avatar_url: state.user.photo
        });
        applySupabaseSession(res);
        await syncProfileToSupabase();
      } catch (e) {}
    }

    checkRegistration();
    renderAll();
    toast(`Хуш келибсиз, ${name}! Сизнинг ID #${state.user.uid}`);
  }

  function renderTopBar() {
    if (byId("bonVal")) byId("bonVal").textContent = fmt(state.bon);
    if (byId("tableNumLbl")) byId("tableNumLbl").textContent = state.tableNum;
    if (byId("tableCountLbl")) byId("tableCountLbl").textContent = `${state.seats.length}/${CFG.SEATS_PER_TABLE}`;
  }

  function renderRibbon() {
    const bar = byId("ribbonBar");
    if (!bar) return;
    const items = [
      { label: "🎡 Барабан", fn: openWheelModal },
      { label: "🏆 Рейтинг", fn: openRatingModal },
      { label: "🍾 Бутилкалар", fn: openBottlesModal },
      { label: "🎵 YouTube Музика", fn: openYoutubeMusicModal },
      { label: "🖼️ Рамка ва Фон", fn: openCustomizeModal },
      { label: "🆔 Чиройли ID", fn: openNiceIdModal },
      { label: "🪑 Столлар", fn: () => openTablesModal(0) }
    ];
    bar.innerHTML = items.map((it, idx) => `<button class="rib-chip" data-ridx="${idx}">${it.label}</button>`).join("");
    bar.querySelectorAll(".rib-chip").forEach((btn, idx) => {
      btn.onclick = items[idx].fn;
    });
  }

  function renderSeats() {
    const layer = byId("seatsLayer");
    if (!layer) return;
    let html = "";
    for (let i = 0; i < CFG.SEATS_PER_TABLE; i++) {
      const pos = SEAT_COORDS[i];
      const p = state.seats[i];
      if (!p) {
        html += `
          <div class="seat empty" style="left:${pos.x}%;top:${pos.y}%" onclick="toast('Бўш жой #${i + 1}')">
            <div class="seat-card">+</div>
            <div class="seat-name">Бўш жой</div>
          </div>`;
      } else {
        const frameObj = state.catalog.frames.find(f => f.id === p.frame);
        const frameCls = frameObj ? frameObj.cssClass : "";
        const pName = String(p.name || "Ўйинчи");
        html += `
          <div class="seat ${esc(frameCls)}" data-g="${esc(p.g)}" style="left:${pos.x}%;top:${pos.y}%">
            <div class="seat-rate">${fmt(p.rating)}</div>
            <div class="seat-card">
              ${p.photo ? `<img src="${esc(p.photo)}" onerror="this.remove()">` : esc(pName.charAt(0).toUpperCase())}
            </div>
            <div class="seat-name">${esc(pName)}, ${Number(p.age || 20)}</div>
          </div>`;
      }
    }
    layer.innerHTML = html;
  }

  function renderBottle() {
    const wrap = byId("bottleWrap");
    if (!wrap) return;
    const b = state.catalog.bottles.find(x => x.id === state.selectedBottleId) || state.catalog.bottles[0];
    if (!b) return;
    wrap.innerHTML = `
      <svg viewBox="0 0 80 185" width="100%" height="100%">
        <polygon points="40,2 53,22 27,22" fill="${esc(b.tipColor)}"/>
        <rect x="31" y="20" width="18" height="28" rx="4" fill="${esc(b.bodyColor)}"/>
        <rect x="30" y="18" width="20" height="7" rx="3" fill="${esc(b.capColor)}"/>
        <path d="M31 48 C18 62, 16 78, 16 96 L16 164 C16 174, 24 180, 40 180 C56 180, 64 174, 64 164 L64 96 C64 78, 62 62, 49 48 Z" fill="${esc(b.bodyColor)}" stroke="#ffffff" stroke-width="2"/>
        <rect x="20" y="102" width="40" height="32" rx="7" fill="#fef3c7"/>
        <text x="40" y="123" text-anchor="middle" font-size="13" font-weight="900" fill="#1e293b">${esc(b.label)}</text>
      </svg>`;
  }

  function spinBottle() {
    if (!checkRegistration() || state.spinning) return;
    state.spinning = true;
    state.bottleAngle += 1080 + Math.floor(Math.random() * 360);
    const wrap = byId("bottleWrap");
    if (wrap) wrap.style.transform = `rotate(${state.bottleAngle}deg)`;
    if (byId("statusText")) byId("statusText").textContent = "Шиша айланмоқда... 🍾";
    setTimeout(() => {
      state.spinning = false;
      if (byId("statusText")) byId("statusText").textContent = "Шишани босинг ёки кутинг";
    }, 2450);
  }

  function applyChatBackground() {
    const sec = byId("chatSection");
    if (!sec) return;
    if (!state.activeChatBg) {
      sec.style.removeProperty("--chat-bg");
      sec.style.backgroundImage = "";
    } else if (state.activeChatBg.startsWith("http") || state.activeChatBg.startsWith("data:")) {
      sec.style.backgroundImage = `url('${state.activeChatBg}')`;
    } else {
      sec.style.backgroundImage = "";
      sec.style.setProperty("--chat-bg", state.activeChatBg);
    }
  }

  function pushActivityChat(type, senderName, senderGender, text) {
    if (!["chat", "gift", "music"].includes(type)) return;
    state.chatMessages.push({
      id: "m_" + Date.now() + Math.random(),
      type,
      name: senderName,
      g: senderGender || "m",
      text
    });
    if (state.chatMessages.length > 50) state.chatMessages.shift();
    renderChat();
    saveState();
  }

  function renderChat() {
    const list = byId("chatList");
    if (!list) return;
    const allowed = state.chatMessages.filter(m => ["chat", "gift", "music"].includes(m.type));
    if (!allowed.length) {
      list.innerHTML = `<div style="text-align:center;color:#94a3b8;font-size:11.5px;margin-top:16px">Чатда фақат хабар ёзган, совға юборган ва мусиқа қўйганлар кўринади.</div>`;
      return;
    }
    list.innerHTML = allowed.map(m => {
      const mName = String(m.name || "У");
      return `
        <div class="chat-msg">
          <div class="chat-av" style="background:${m.g === 'f' ? '#881337' : '#1e3a8a'}">${esc(mName.charAt(0).toUpperCase())}</div>
          <div style="flex:1;min-width:0">
            <span class="chat-pill ${m.g === 'f' ? 'fem' : ''}">${esc(mName)}</span>
            <span class="chat-text"> ${esc(m.text)}</span>
          </div>
        </div>`;
    }).join("");
    list.scrollTop = list.scrollHeight;
  }

  function renderSmilesBar() {
    const bar = byId("reactBar");
    if (!bar) return;
    bar.innerHTML = state.catalog.smiles.map(s =>
      `<button class="rbtn" onclick="window._sendSmile('${esc(s.emoji)}')">${esc(s.emoji)}</button>`
    ).join("");
  }

  window._sendSmile = function (emoji) {
    if (!checkRegistration()) return;
    const inp = byId("msgInput");
    if (!inp) return;
    inp.value += emoji;
    inp.focus();
  };

  function sendChat() {
    if (!checkRegistration()) return;
    const inp = byId("msgInput");
    if (!inp) return;
    const txt = inp.value.trim();
    if (!txt) return;
    pushActivityChat("chat", state.user.name, state.user.g, txt);
    inp.value = "";
  }

  function openModal(title, html) {
    if (byId("modalTitle")) byId("modalTitle").textContent = title;
    if (byId("modalBody")) byId("modalBody").innerHTML = html;
    if (byId("modalOverlay")) byId("modalOverlay").classList.add("on");
  }

  function closeModal() {
    if (byId("modalOverlay")) byId("modalOverlay").classList.remove("on");
  }

  function openWheelModal() {
    const itemsHtml = state.catalog.wheelItems.map(w => `
      <div class="tile" style="border-color:${esc(w.color)}">
        <div style="font-weight:900">${esc(w.label)}</div>
      </div>
    `).join("");
    openModal("🎡 Совғали Барабан", `
      <div class="grid2">${itemsHtml}</div>
      <button class="btn ok" onclick="window._spinPrizeWheel()">🎡 Айлантириш (${fmt(state.catalog.wheelCost)} ❤️ Бон)</button>
    `);
  }

  window._spinPrizeWheel = function () {
    const cost = Number(state.catalog.wheelCost || 0);
    if (state.bon < cost) { toast("Бон етарли эмас!"); return; }
    state.bon -= cost;
    const list = state.catalog.wheelItems;
    const won = list[Math.floor(Math.random() * list.length)];
    if (won.type === "bon") {
      state.bon += Number(won.value || 0);
      toast(`Барабандан ${won.label} ютиб олдингиз! 🎉`);
    } else if (won.type === "gift") {
      const g = state.catalog.gifts.find(x => x.id === won.value);
      if (g) {
        state.user.rating += g.rating;
        pushActivityChat("gift", state.user.name, state.user.g, `🎡 Барабандан ${g.icon} ${g.name} ютди!`);
        toast(`Барабандан ${g.icon} ${g.name} ютиб олдингиз!`);
      }
    } else {
      toast("Бу сафар бўш чиқди, яна уриниб кўринг!");
    }
    renderTopBar();
    renderSeats();
    saveState();
  };

  function openBottlesModal() {
    const html = state.catalog.bottles.map(b => {
      const owned = state.ownedBottles.includes(b.id) || b.price === 0;
      const active = state.selectedBottleId === b.id;
      return `
        <div class="tile ${active ? 'on' : ''}" onclick="window._selectOrBuyBottle('${b.id}')">
          <div style="font-size:26px">🍾</div>
          <div style="font-weight:900;margin-top:4px">${esc(b.name)}</div>
          <div style="font-size:11px;color:#fbbf24;margin-top:2px">
            ${active ? "✓ Столда турибди" : (owned ? "Танлаш" : `❤️ ${fmt(b.price)} Бон`)}
          </div>
        </div>`;
    }).join("");
    openModal("🍾 Столдаги бутилкани танлаш", `<div class="grid2">${html}</div>`);
  }

  window._selectOrBuyBottle = function (bId) {
    const b = state.catalog.bottles.find(x => x.id === bId);
    if (!b) return;
    if (!state.ownedBottles.includes(b.id) && b.price > 0) {
      if (state.bon < b.price) { toast("Бон етарли эмас!"); return; }
      state.bon -= b.price;
      state.ownedBottles.push(b.id);
    }
    state.selectedBottleId = b.id;
    renderBottle();
    renderTopBar();
    saveState();
    openBottlesModal();
    toast(`${b.name} столга қўйилди!`);
  };

  function openYoutubeMusicModal() {
    openModal("🎵 YouTube Мусиқа Қидируви", `
      <div style="display:flex;gap:6px">
        <input id="ytSearchInp" class="inp" placeholder="Қўшиқ ёки ижрочи номини ёзинг...">
        <button class="btn pri" onclick="window._searchYoutubeMusic()">Қидириш</button>
      </div>
      <div id="ytResultsBox" style="display:flex;flex-direction:column;gap:7px">
        <div style="color:#94a3b8;font-size:11.5px">Қидирувга ёзинг — топилган YouTube видео/мусиқа ўйин ичида қўйилади ва чатда кўринади.</div>
      </div>
      <div id="ytPlayerWrap"></div>
    `);
  }

  window._searchYoutubeMusic = async function () {
    const q = (byId("ytSearchInp")?.value || "").trim();
    if (!q) return;
    const box = byId("ytResultsBox");
    if (!box) return;
    box.innerHTML = `<div>Қидирилмоқда... ⏳</div>`;
    try {
      const res = await fetch(`https://pipedapi.kavin.rocks/search?q=${encodeURIComponent(q)}&filter=music_songs`);
      const data = await res.json();
      const items = (data.items || []).slice(0, 6);
      if (items.length) {
        box.innerHTML = items.map(v => {
          const vid = (v.url || "").split("v=")[1] || "";
          const title = v.title || q;
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;background:var(--chip);padding:8px;border-radius:11px;gap:8px">
              <div style="min-width:0;flex:1">
                <div style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(title)}</div>
                <div style="font-size:10.5px;color:#94a3b8">${esc(v.uploaderName || "YouTube")}</div>
              </div>
              <button class="btn ok" onclick="window._playYoutubeInGame('${esc(vid)}', '${esc(title).replace(/'/g, "")}')">▶ Қўйиш</button>
            </div>`;
        }).join("");
        return;
      }
    } catch (e) {}
    box.innerHTML = `
      <div style="background:var(--chip);padding:10px;border-radius:11px">
        <div style="font-weight:800;margin-bottom:6px">«${esc(q)}» бўйича қўйиш</div>
        <button class="btn ok" onclick="window._playYoutubeSearchEmbed('${esc(q).replace(/'/g, "")}')">▶ Ўйин ичида қўйиш</button>
      </div>`;
  };

  window._playYoutubeInGame = function (videoId, title) {
    if (!videoId) return;
    const wrap = byId("ytPlayerWrap");
    if (wrap) {
      wrap.innerHTML = `
        <iframe width="100%" height="180" style="border-radius:12px;border:none;margin-top:6px"
          src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1"
          allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }
    state.user.music += 1;
    pushActivityChat("music", state.user.name, state.user.g, `🎵 YouTube мусиқа қўйди: «${title}»`);
  };

  window._playYoutubeSearchEmbed = function (query) {
    const wrap = byId("ytPlayerWrap");
    if (wrap) {
      wrap.innerHTML = `
        <iframe width="100%" height="180" style="border-radius:12px;border:none;margin-top:6px"
          src="https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(query)}&autoplay=1"
          allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }
    state.user.music += 1;
    pushActivityChat("music", state.user.name, state.user.g, `🎵 YouTube мусиқа қўйди: «${query}»`);
  };

  function openCustomizeModal() {
    const framesHtml = state.catalog.frames.map(f => {
      const owned = state.ownedFrames.includes(f.id) || f.price === 0;
      const active = state.user.frame === f.id;
      return `
        <div class="tile ${active ? 'on' : ''}" onclick="window._pickFrame(${f.id})">
          <div style="font-weight:900">${esc(f.name)}</div>
          <div style="font-size:10.5px;color:#38bdf8;margin-top:3px">
            ${active ? "✓ Танланган" : (owned ? "Қўйиш" : `❤️ ${fmt(f.price)}`)}
          </div>
        </div>`;
    }).join("");

    const bgsHtml = state.catalog.chatBgs.map(bg => {
      const owned = state.ownedChatBgs.includes(bg.id) || bg.price === 0;
      const a      const active = state.activeChatBg === bg.value;
      return `
        <div class="tile ${active ? 'on' : ''}" onclick="window._pickChatBg('${bg.id}')">
          <div style="font-weight:900">${esc(bg.name)}</div>
          <div style="font-size:10.5px;color:#34d399;margin-top:3px">
            ${active ? "✓ Фаол" : (owned ? "Қўйиш" : `❤️ ${fmt(bg.price)}`)}
          </div>
        </div>`;
    }).join("");

    openModal("🖼️ Профил Рамкалари ва Чат Фони", `
      <div style="font-weight:900">Профил рамкалари:</div>
      <div class="grid2">${framesHtml}</div>
      <div style="font-weight:900;margin-top:6px">Чат фонлари:</div>
      <div class="grid2">${bgsHtml}</div>
    `);
  }

  window._pickFrame = function (fId) {
    const f = state.catalog.frames.find(x => x.id === fId);
    if (!f) return;
    if (!state.ownedFrames.includes(f.id) && f.price > 0) {
      if (state.bon < f.price) { toast("Бон етарли эмас!"); return; }
      state.bon -= f.price;
      state.ownedFrames.push(f.id);
    }
    state.user.frame = f.id;
    renderSeats();
    renderTopBar();
    saveState();
    openCustomizeModal();
  };

  window._pickChatBg = function (bgId) {
    const bg = state.catalog.chatBgs.find(x => x.id === bgId);
    if (!bg) return;
    if (!state.ownedChatBgs.includes(bg.id) && bg.price > 0) {
      if (state.bon < bg.price) { toast("Бон етарли эмас!"); return; }
      state.bon -= bg.price;
      state.ownedChatBgs.push(bg.id);
    }
    state.activeChatBg = bg.value;
    applyChatBackground();
    renderTopBar();
    saveState();
    openCustomizeModal();
  };

  function openGiftsModal() {
    const html = state.catalog.gifts.map(g => `
      <div class="tile" onclick="window._sendGiftItem('${g.id}')">
        <div style="font-size:28px">${g.img ? `<img src="${esc(g.img)}" style="width:36px;height:36px;object-fit:cover;border-radius:8px">` : esc(g.icon)}</div>
        <div style="font-weight:900;margin-top:3px">${esc(g.name)}</div>
        <div style="font-size:10.5px;color:#fbbf24">❤️ ${fmt(g.price)} Бон</div>
      </div>
    `).join("");
    openModal("🎁 Совғалар", `<div class="grid2">${html}</div>`); }  window._sendGiftItem = function (gId) { const g = state.catalog.gifts.find(x => x.id === gId); if (!g) return; if (state.bon < g.price) { toast("Бон етарли эмас!"); return; } state.bon -= g.price; state.user.rating += Number(g.rating \vert{}\vert{} 0); pushActivityChat("gift", state.user.name, state.user.g, `${g.icon} «${g.name}» совға юборди! (+${g.rating} рейтинг)`);
    renderTopBar();
    renderSeats();
    saveState();
    closeModal();
  };

  function openRatingModal() {
    const sorted = [...state.seats].sort((a, b) => b.rating - a.rating);
    const html = sorted.map((p, i) => `
      <div style="display:flex;justify-content:space-between;background:var(--chip);padding:8px 11px;border-radius:11px">
        <span><b>#${i + 1}</b> ${esc(p.name)} (ID #${p.uid})</span>
        <span style="font-weight:900;color:#fbbf24">⭐ ${fmt(p.rating)}</span>
      </div>
    `).join("");
    openModal("🏆 Ўйинчилар Рейтинги", html);
  }

  function openNiceIdModal() {
    const samples = [777, 888, 999, 1001, 2026, 5555];
    const html = samples.map(idVal => `
      <button class="btn" onclick="window._buyNiceId(${idVal})">🆔 #${idVal} — ❤️ ${fmt(state.catalog.niceIdPrice)} Бон</button>
    `).join("");
    openModal("🆔 Чиройли ID Генератори", `
      <div>Жорий ID: <b>#${state.user.uid}</b></div>
      <div class="grid2">${html}</div>
      <div style="display:flex;gap:6px">
        <input id="customNiceIdInp" type="number" min="2" max="999999" class="inp" placeholder="Хоҳлаган рақамингиз...">
        <button class="btn ok" onclick="window._buyNiceId(Number(document.getElementById('customNiceIdInp').value))">Олиш</button>
      </div>
    `);
  }

  window._buyNiceId = function (newUid) {
    if (!newUid || newUid < 2) { toast("Тўғри ID рақам киритинг"); return; }
    const price = Number(state.catalog.niceIdPrice || 0);
    if (state.bon < price) { toast("Бон етарли эмас!"); return; }
    state.bon -= price;
    state.user.uid = newUid;
    renderTopBar();
    saveState();
    closeModal();
    toast(`Янги чиройли ID #${newUid} ўрнатилди! 🎉`);
  };

  function openTablesModal(page = 0) {
    const start = page * 10 + 1;
    let btns = "";
    for (let i = start; i < start + 10; i++) {
      btns += `<button class="btn ${i === state.tableNum ? 'pri' : ''}" onclick="window._goTable(${i})">Стол #${i}</button>`; } openModal(`🪑 Столлар (${start}–${start + 9} /${CFG.TOTAL_TABLES})`, `
      <div class="grid2">${btns}</div>
      <div class="grid2">
        <button class="btn" onclick="window._openTablesPage(${Math.max(0, page - 1)})">◀ Олдинги</button>
        <button class="btn" onclick="window._openTablesPage(${Math.min(199, page + 1)})">Кейинги ▶</button>
      </div>
    `);
  }
  window._openTablesPage = openTablesModal;
  window._goTable = function (n) {
    state.tableNum = n;
    renderTopBar();
    saveState();
    closeModal();
    toast(`Стол #${n} га ўтдингиз`);
  };

  function openAdminModal() {
    openModal("🛡️ Админ Бошқарув (Қўшиш ва Нарх белгилаш)", `
      <div style="background:var(--chip);padding:9px;border-radius:12px">
        <div style="font-weight:900;margin-bottom:6px">😊 Янги Смайл қўшиш</div>
        <div class="grid2">
          <input id="admSmileEmoji" class="inp" placeholder="Смайл (мас: 🥰)">
          <input id="admSmileName" class="inp" placeholder="Номи">
        </div>
        <button class="btn ok" style="margin-top:6px;width:100%" onclick="window._admAddSmile()">+ Смайл қўшиш</button>
      </div>

      <div style="background:var(--chip);padding:9px;border-radius:12px">
        <div style="font-weight:900;margin-bottom:6px">🖼️ Янги Чат фони (Расм ёки Ранг) қўшиш</div>
        <input id="admBgName" class="inp" placeholder="Фон номи" style="margin-bottom:5px">
        <input id="admBgVal" class="inp" placeholder="Расм URL ёки галереядан танланг" style="margin-bottom:5px">
        <input type="file" accept="image/*" style="font-size:11px;margin-bottom:5px" onchange="window._admUploadFile(this, 'admBgVal')">
        <input id="admBgPrice" type="number" class="inp" value="300" placeholder="Нархи (Бон)">
        <button class="btn ok" style="margin-top:6px;width:100%" onclick="window._admAddChatBg()">+ Чат фони қўшиш</button>
      </div>

      <div style="background:var(--chip);padding:9px;border-radius:12px">
        <div style="font-weight:900;margin-bottom:6px">🎁 Янги Совға қўшиш (Расм + Нарх)</div>
        <div class="grid2" style="margin-bottom:5px">
          <input id="admGiftName" class="inp" placeholder="Совға номи">
          <input id="admGiftIcon" class="inp" placeholder="Emoji (мас: 💎)">
        </div>
        <input id="admGiftImg" class="inp" placeholder="Расм URL ёки галереядан танланг" style="margin-bottom:5px">
        <input type="file" accept="image/*" style="font-size:11px;margin-bottom:5px" onchange="window._admUploadFile(this, 'admGiftImg')">
        <div class="grid2">
          <input id="admGiftPrice" type="number" class="inp" value="500" placeholder="Нархи (Бон)">
          <input id="admGiftRate" type="number" class="inp" value="700" placeholder="Рей
                                             </div>
        <button class="btn ok" style="margin-top:6px;width:100%" onclick="window._admAddGift()">+ Совға қўшиш</button>
      </div>

      <div style="background:var(--chip);padding:9px;border-radius:12px">
        <div style="font-weight:900;margin-bottom:6px">🎡 Барабан ва Чиройли ID нархи</div>
        <div class="grid2">
          <div><label style="font-size:10px">Барабан нархи</label><input id="admWheelCost" type="number" class="inp" value="${state.catalog.wheelCost}"></div>
          <div><label style="font-size:10px">Чиройли ID нархи</label><input id="admNiceIdPrice" type="number" class="inp" value="${state.catalog.niceIdPrice}"></div>
        </div>
        <button class="btn pri" style="margin-top:6px;width:100%" onclick="window._admSavePrices()">💾 Нархларни сақлаш</button>
      </div>
    `);
  }

  window._admUploadFile = function (input, targetId) {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      if (byId(targetId)) byId(targetId).value = e.target.result;
      toast("Расм юкланди ✓");
    };
    reader.readAsDataURL(file);
  };

  window._admAddSmile = function () {
    const emoji = (byId("admSmileEmoji")?.value || "").trim();
    const name = (byId("admSmileName")?.value || "").trim() || "Смайл";
    if (!emoji) return;
    state.catalog.smiles.push({ id: "s_" + Date.now(), emoji, name, price: 0 });
    renderSmilesBar();
    saveState();
    toast("Янги смайл қўшилди ✅");
  };

  window._admAddChatBg = function () {
    const name = (byId("admBgName")?.value || "").trim() || "Янги фон";
    const value = (byId("admBgVal")?.value || "").trim();
    const price = Number(byId("admBgPrice")?.value) || 0;
    if (!value) { toast("Расм ёки ранг киритинг"); return; }
    state.catalog.chatBgs.push({ id: "bg_" + Date.now(), name, price, value });
    saveState();
    toast("Янги чат фони қўшилди ✅");
  };

  window._admAddGift = function () {
    const name = (byId("admGiftName")?.value || "").trim();
    const icon = (byId("admGiftIcon")?.value || "").trim() || "🎁";
    const img = (byId("admGiftImg")?.value || "").trim();
    const price = Number(byId("admGiftPrice")?.value) || 100;
    const rating = Number(byId("admGiftRate")?.value) || 150;
    if (!name) { toast("Совға номини ёзинг"); return; }
    state.catalog.gifts.push({ id: "g_" + Date.now(), cat: "premium", name, icon, img, price, rating, freq: [523, 659, 784] });
    saveState();
    toast("Янги совға қўшилди ✅");
  };

  window._admSavePrices = function () {
    state.catalog.wheelCost = Number(byId("admWheelCost")?.value) || 100;
    state.catalog.niceIdPrice = Number(byId("admNiceIdPrice")?.value) || 2000;
    saveState();
    toast("Нархлар янгиланди ✅");
  };

  function renderAll() {
    renderTopBar();
    renderRibbon();
    renderSeats();
    renderBottle();
    applyChatBackground();
    renderChat();
    renderSmilesBar();
  }

  window.addEventListener("load", async () => {
    loadState();
    try {
      window.Telegram?.WebApp?.ready();
      window.Telegram?.WebApp?.expand();
    } catch (e) {}

    if (byId("regSubmitBtn")) byId("regSubmitBtn").onclick = submitRegistration;
    if (byId("modalCloseBtn")) byId("modalCloseBtn").onclick = closeModal;
    if (byId("modalOverlay")) byId("modalOverlay").onclick = e => { if (e.target.id === "modalOverlay") closeModal(); };
    if (byId("bottleWrap")) byId("bottleWrap").onclick = spinBottle;
    if (byId("sendBtn")) byId("sendBtn").onclick = sendChat;
    if (byId("msgInput")) byId("msgInput").onkeydown = e => { if (e.key === "Enter") sendChat(); };

    if (byId("btnWheel")) byId("btnWheel").onclick = openWheelModal;
    if (byId("btnRating")) byId("btnRating").onclick = openRatingModal;
    if (byId("btnBottles")) byId("btnBottles").onclick = openBottlesModal;
    if (byId("btnNiceId")) byId("btnNiceId").onclick = openNiceIdModal;
    if (byId("btnTables")) byId("btnTables").onclick = () => openTablesModal(0);
    if (byId("fabGifts")) byId("fabGifts").onclick = openGiftsModal;
    if (byId("fabMusic")) byId("fabMusic").onclick = openYoutubeMusicModal;
    if (byId("fabCustomize")) byId("fabCustomize").onclick = openCustomizeModal;

    if (byId("btnAdminOrShield")) byId("btnAdminOrShield").onclick = openAdminModal;
    if (byId("shieldCloseBtn")) byId("shieldCloseBtn").onclick = () => {
      byId("shieldOverlay")?.classList.remove("on");
    };

    if (typeof ensurePlayerSession === "function") {
      try {
        const res = await ensurePlayerSession(
          state.user?.name ? { nickname: state.user.name, avatar_url: state.user.photo } : {}
        );
        applySupabaseSession(res);
      } catch (e) {}
    }

    if (checkRegistration()) {
      renderAll();
    }
  });
})();
    
