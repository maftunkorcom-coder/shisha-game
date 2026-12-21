"use strict";
// === Sovg'alar bo'limi (chiroyli joylashgan do'kon, yuborish animatsiyasi va profil sovg'alar vitrinasi) ===
(function () {
  const STORE_KEY = "shisha_sovgalar_v1";

  const RARITY_META = {
    common: { label: "Oddiy", color: "#94a3b8", bg: "rgba(148,163,184,0.16)", border: "rgba(148,163,184,0.38)" },
    rare:   { label: "Noyob", color: "#38bdf8", bg: "rgba(56,189,248,0.16)", border: "rgba(56,189,248,0.48)" },
    epic:   { label: "Epik",  color: "#c084fc", bg: "rgba(192,132,252,0.18)", border: "rgba(192,132,252,0.52)" },
    vip:    { label: "VIP",   color: "#fbbf24", bg: "rgba(251,191,36,0.2)",  border: "rgba(251,191,36,0.62)" }
  };

  const DEFAULT_GIFTS = [
    // Romantik
    { id: "rose_1",     name: "Atirgul",        icon: "🌹", price: 10,  cat: "love", rarity: "common", desc: "Chiroyli qizil atirgul" },
    { id: "bouquet",    name: "Guldasta",       icon: "💐", price: 35,  cat: "love", rarity: "rare",   desc: "Xushbo'y gullar to'plami" },
    { id: "roses_101",  name: "101 Atirgul",    icon: "🌺", price: 120, cat: "love", rarity: "epic",   desc: "Eng nafis romantik sovg'a" },
    { id: "chocolate",  name: "Shokolad",       icon: "🍫", price: 15,  cat: "love", rarity: "common", desc: "Shirin lahzalar uchun" },
    { id: "teddy",      name: "Ayiqcha",        icon: "🧸", price: 45,  cat: "love", rarity: "rare",   desc: "Yumshoq mehr ramzi" },
    { id: "heart_box",  name: "Sevgi xati",     icon: "💌", price: 25,  cat: "love", rarity: "common", desc: "Samimiy dil izhori" },
    { id: "lips_vip",   name: "O'pich sovg'a",  icon: "💋", price: 50,  cat: "love", rarity: "rare",   desc: "Issiq salom va o'pich" },
    { id: "cupid",      name: "Yurakcha o'q",   icon: "💘", price: 90,  cat: "love", rarity: "epic",   desc: "Muhabbat belgisi" },

    // VIP & Luks
    { id: "ring_gold",  name: "Brilyant uzuk",  icon: "💍", price: 250, cat: "vip",  rarity: "vip",    desc: "Shohona olmos uzuk" },
    { id: "crown_gold", name: "Oltin toj",      icon: "👑", price: 300, cat: "vip",  rarity: "vip",    desc: "Qirol va qirolichalarga" },
    { id: "diamond",    name: "Sof olmos",      icon: "💎", price: 180, cat: "vip",  rarity: "epic",   desc: "Qimmatbaho tosh" },
    { id: "sportcar",   name: "Sportkar",       icon: "🏎️", price: 450, cat: "vip",  rarity: "vip",    desc: "Tezkor luks avtomobil" },
    { id: "yacht",      name: "Yaxta",          icon: "🛥️", price: 600, cat: "vip",  rarity: "vip",    desc: "Dengiz sayohati uchun" },
    { id: "plane",      name: "VIP samolyot",   icon: "🛩️", price: 850, cat: "vip",  rarity: "vip",    desc: "Shaxsiy havo kemasi" },
    { id: "castle",     name: "Saroy",          icon: "🏰", price: 1000,cat: "vip",  rarity: "vip",    desc: "Eng oliy qirollik sovg'asi" },
    { id: "champagne",  name: "Shampan",        icon: "🍾", price: 110, cat: "vip",  rarity: "epic",   desc: "Bayramona kayfiyat" },

    // Kafe & Shisha
    { id: "shisha_vip", name: "Shisha Mix",     icon: "💨", price: 30,  cat: "cafe", rarity: "rare",   desc: "Stol uchun maxsus shisha" },
    { id: "coffee",     name: "Kofe",           icon: "☕", price: 8,   cat: "cafe", rarity: "common", desc: "Issiq xushbo'y qahva" },
    { id: "cocktail",   name: "Kokteyl",        icon: "🍹", price: 20,  cat: "cafe", rarity: "common", desc: "Muzdek tropik ichimlik" },
    { id: "cake",       name: "Tort",           icon: "🎂", price: 40,  cat: "cafe", rarity: "rare",   desc: "Bayram dasturxoni" },
    { id: "icecream",   name: "Muzqaymoq",      icon: "🍦", price: 12,  cat: "cafe", rarity: "common", desc: "Shirin sovg'a" },
    { id: "pizza",      name: "Pitsa",          icon: "🍕", price: 25,  cat: "cafe", rarity: "common", desc: "Do'stlar bilan bo'lishing" },

    // Qiziqarli
    { id: "fireworks",  name: "Mushak",         icon: "🎆", price: 65,  cat: "fun",  rarity: "rare",   desc: "Yorqin salyut shousi" },
    { id: "mic_gold",   name: "Oltin mikrofon", icon: "🎤", price: 80,  cat: "fun",  rarity: "epic",   desc: "Stol yulduzi uchun" },
    { id: "star_lucky", name: "Omad yulduzi",   icon: "🌟", price: 55,  cat: "fun",  rarity: "rare",   desc: "Barakali tilak" },
    { id: "butterfly",  name: "Kapalak",        icon: "🦋", price: 22,  cat: "fun",  rarity: "common", desc: "Nozik go'zallik" },
    { id: "lamp",       name: "Sehrli lampa",   icon: "🪔", price: 140, cat: "fun",  rarity: "epic",   desc: "Tilaklar ijobat bo'lsin" },
    { id: "fire_boost", name: "Olov zarba",     icon: "🔥", price: 40,  cat: "fun",  rarity: "rare",   desc: "Kuchli energiya" }
  ];

  function _esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function _getState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = { currentUser: { name: "O'yinchi", hearts: 0 } });
  }

  function _getPlayers() {
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    if (Array.isArray(window.players)) return window.players;
    return [];
  }

  function _toast(msg) {
    if (typeof window.showToast === "function") try { window.showToast(msg); return; } catch (_) {}
  }

  function _loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { priceOverrides: {}, hiddenIds: [], customGifts: [], received: {} };
      const d = JSON.parse(raw);
      return {
        priceOverrides: d.priceOverrides && typeof d.priceOverrides === "object" ? d.priceOverrides : {},
        hiddenIds: Array.isArray(d.hiddenIds) ? d.hiddenIds : [],
        customGifts: Array.isArray(d.customGifts) ? d.customGifts : [],
        received: d.received && typeof d.received === "object" ? d.received : {}
      };
    } catch (_) {
      return { priceOverrides: {}, hiddenIds: [], customGifts: [], received: {} };
    }
  }

  function _saveStore(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function getCatalog(includeHidden) {
    const st = _loadStore();
    const base = [...DEFAULT_GIFTS, ...st.customGifts].map(g => {
      const ov = st.priceOverrides[g.id];
      return Object.assign({}, g, {
        price: (ov && typeof ov.price === "number") ? Math.max(0, ov.price) : Math.max(0, Number(g.price) || 0),
        name: (ov && ov.name) ? ov.name : g.name,
        hidden: st.hiddenIds.includes(g.id),
        isCustom: !DEFAULT_GIFTS.some(d => d.id === g.id)
      });
    });
    return includeHidden ? base : base.filter(g => !g.hidden);
  }

  function getReceivedFor(playerName) {
    const st = _loadStore();
    const key = String(playerName || "").trim().toLowerCase();
    return Array.isArray(st.received[key]) ? st.received[key] : [];
  }

  function _getBon() {
    const u = _getState().currentUser || {};
    return typeof u.hearts === "number" ? u.hearts : 0;
  }

  function _setBon(val) {
    const u = _getState().currentUser || {};
    u.hearts = Math.max(0, Math.floor(Number(val) || 0));
    if (typeof window.syncBalanceUI === "function") try { window.syncBalanceUI(); } catch (_) {}
    if (typeof window.scheduleSaveState === "function") try { window.scheduleSaveState(); } catch (_) {}
  }

  function _injectStyles() {
    if (document.getElementById("shishaSovgalarStyles")) return;
    const st = document.createElement("style");
    st.id = "shishaSovgalarStyles";
    st.textContent = `
      /* Do'kon modal */
      #sgf-backdrop{
        position:fixed;inset:0;z-index:9985;background:rgba(2,6,23,0.78);
        backdrop-filter:blur(7px);display:none;align-items:center;justify-content:center;padding:10px;
      }
      #sgf-backdrop.open{display:flex}
      .sgf-modal{
        width:100%;max-width:460px;max-height:86vh;display:flex;flex-direction:column;gap:9px;
        background:linear-gradient(180deg,#231144 0%,#0f172a 100%);
        border:1px solid rgba(251,191,36,0.38);border-radius:22px;padding:13px;color:#fff;
        box-shadow:0 24px 60px rgba(0,0,0,0.68);
      }
      .sgf-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .sgf-bal{
        display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;
        background:rgba(236,72,153,0.22);border:1px solid rgba(244,114,182,0.45);
        font-size:11px;font-weight:900;color:#fbcfe8;
      }
      .sgf-close{
        padding:5px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.2);
        background:rgba(30,41,59,0.75);color:#fff;font-size:11px;font-weight:800;cursor:pointer;
      }
      .sgf-target-row{display:flex;align-items:center;gap:6px}
      .sgf-select{
        flex:1;padding:7px 10px;border-radius:11px;border:1px solid rgba(255,255,255,0.18);
        background:rgba(15,23,42,0.86);color:#fff;font-size:12px;font-weight:700;outline:none;
      }
      .sgf-tabs{display:flex;gap:5px;overflow-x:auto;padding-bottom:2px}
      .sgf-tabs::-webkit-scrollbar{display:none}
      .sgf-tab{
        flex:0 0 auto;padding:6px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);
        background:rgba(30,41,59,0.72);color:#cbd5e1;font-size:11px;font-weight:800;cursor:pointer;
      }
      .sgf-tab.active{background:linear-gradient(135deg,#f59e0b,#ec4899);color:#fff;border-color:rgba(255,255,255,0.4)}
      .sgf-grid{
        display:grid;grid-template-columns:repeat(3,1fr);gap:8px;overflow-y:auto;padding:2px;max-height:54vh;
      }
      @keyframes sgfFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
      .sgf-card{
        position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
        gap:4px;padding:10px 6px 8px;border-radius:16px;text-align:center;cursor:pointer;
        transition:transform .14s ease,box-shadow .14s ease;
        background:linear-gradient(160deg,rgba(30,41,59,0.82),rgba(15,23,42,0.9));
        border:1px solid rgba(255,255,255,0.16);
      }
      .sgf-card:active{transform:scale(0.95)}
      .sgf-rar{
        position:absolute;top:5px;right:5px;font-size:8px;font-weight:900;padding:1.5px 5px;
        border-radius:999px;text-transform:uppercase;letter-spacing:0.3px;
      }
      .sgf-stage{
        width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;
        font-size:32px;background:radial-gradient(circle,rgba(255,255,255,0.14),transparent 70%);
      }
      .sgf-card:hover .sgf-stage,.sgf-card:active .sgf-stage{animation:sgfFloat .8s ease-in-out infinite}
      .sgf-name{font-size:10.5px;font-weight:800;color:#f8fafc;line-height:1.15}
      .sgf-price{
        display:inline-flex;align-items:center;gap:2px;padding:3px 8px;border-radius:999px;
        background:rgba(236,72,153,0.22);border:1px solid rgba(244,114,182,0.42);
        font-size:10px;font-weight:900;color:#fde68a;width:100%;justify-content:center;
      }

      /* Profil ichidagi chiroyli Sovg'alar vitrinasi */
      #shisha-gift-profile-box{
        margin:8px 10px 6px;padding:10px;border-radius:15px;
        background:linear-gradient(135deg,rgba(120,53,15,0.26),rgba(15,23,42,0.75));
        border:1px solid rgba(251,191,36,0.34);
      }
      .sgf-prof-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px}
      .sgf-prof-title{font-size:11.5px;font-weight:900;color:#fde68a}
      .sgf-send-btn{
        padding:4px 10px;border-radius:9px;border:1px solid rgba(251,191,36,0.5);
        background:linear-gradient(135deg,#f59e0b,#ec4899);color:#fff;font-size:10px;font-weight:900;cursor:pointer;
      }
      .sgf-prof-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
      .sgf-prof-item{
        position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;
        padding:6px 3px;border-radius:12px;background:rgba(15,23,42,0.7);
        border:1px solid rgba(255,255,255,0.14);cursor:pointer;
      }
      .sgf-prof-item .ic{font-size:24px;line-height:1.1}
      .sgf-prof-item .nm{font-size:8.5px;color:#e2e8f0;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sgf-cnt{
        position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;padding:0 4px;
        border-radius:999px;background:linear-gradient(135deg,#ec4899,#8b5cf6);
        color:#fff;font-size:9px;font-weight:900;display:flex;align-items:center;justify-content:center;
        border:1px solid rgba(255,255,255,0.5);
      }

      /* Yuborishda markazdagi bayramona animatsiya */
      @keyframes sgfCelebrate {
        0%{transform:translate(-50%,-30%) scale(0.35);opacity:0}
        20%{transform:translate(-50%,-50%) scale(1.12);opacity:1}
        75%{transform:translate(-50%,-54%) scale(1);opacity:1}
        100%{transform:translate(-50%,-72%) scale(0.85);opacity:0}
      }
      #sgf-celebration{
        position:fixed;left:50%;top:48%;z-index:10050;pointer-events:none;
        display:flex;flex-direction:column;align-items:center;gap:8px;
        padding:18px 24px;border-radius:26px;text-align:center;
        background:radial-gradient(circle,rgba(251,191,36,0.28),rgba(15,23,42,0.92));
        border:2px solid rgba(251,191,36,0.68);
        box-shadow:0 20px 50px rgba(0,0,0,0.6),0 0 36px rgba(236,72,153,0.45);
        animation:sgfCelebrate 2.7s ease forwards;
      }
      #sgf-celebration .big{font-size:66px;line-height:1;filter:drop-shadow(0 0 18px rgba(251,191,36,0.75))}
      #sgf-celebration .cap{font-size:13px;font-weight:900;color:#fff;max-width:240px}
      #sgf-celebration .sub{font-size:11px;font-weight:700;color:#fde68a}

      /* Stol yonidagi qulay 🎁 tugma */
      #sgf-float-trigger{
        position:fixed;right:12px;bottom:136px;z-index:849;
        width:44px;height:44px;border-radius:999px;
        background:linear-gradient(135deg,#f59e0b,#ec4899);
        border:2px solid rgba(255,255,255,0.45);color:#fff;font-size:21px;
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 6px 18px rgba(245,158,11,0.45);cursor:pointer;
      }
      #sgf-float-trigger:active{transform:scale(0.92)}
    `;
    document.head.appendChild(st);
  }

  function _showCelebration(gift, fromName, toName) {
    _injectStyles();
    const old = document.getElementById("sgf-celebration");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "sgf-celebration";
    el.innerHTML = `
      <div class="big">${_esc(gift.icon)}</div>
      <div class="cap">${_esc(fromName)} → ${_esc(toName)}</div>
      <div class="sub">"${_esc(gift.name)}" sovg'a qilindi! ✨</div>
    `;
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 2750);
  }

  function sendGift(giftId, targetName) {
    const gift = getCatalog(true).find(g => g.id === giftId);
    if (!gift) { _toast("Sovg'a topilmadi!"); return false; }

    const gs = _getState();
    const me = gs.currentUser || { name: "O'yinchi", hearts: 0 };
    const to = String(targetName || gs.activeProfileName || me.name).trim();
    const price = Math.max(0, Number(gift.price) || 0);

    if (!gs.isAdmin && _getBon() < price) {
      _toast(`Yetarli Bon yo'q! Kerak: ${price} ♥️`);
      return false;
    }
    if (!gs.isAdmin && price > 0) _setBon(_getBon() - price);

    // Qabul qiluvchining vitrinasiga saqlash
    const st = _loadStore();
    const key = to.toLowerCase();
    if (!Array.isArray(st.received[key])) st.received[key] = [];
    st.received[key].unshift({
      giftId: gift.id,
      name: gift.name,
      icon: gift.icon,
      rarity: gift.rarity || "common",
      from: me.name || "O'yinchi",
      at: Date.now()
    });
    if (st.received[key].length > 120) st.received[key] = st.received[key].slice(0, 120);
    _saveStore(st);

    // O'yin profil recordidagi gifts sonini oshiramiz
    if (typeof window.findPlayerRecord === "function") {
      try {
        const rec = window.findPlayerRecord(to);
        if (rec) rec.gifts = (Number(rec.gifts) || 0) + 1;
      } catch (_) {}
    }

    _showCelebration(gift, me.name || "O'yinchi", to);
    const chatTxt = `🎁 ${me.name || "O'yinchi"} → ${to} ga "${gift.icon} ${gift.name}" sovg'a qildi!`;
    if (typeof window.addChatMessage === "function") {
      try { window.addChatMessage({ text: chatTxt, isSystem: true }); } catch (_) {}
    }
    if (window.ShishaOnline && typeof window.ShishaOnline.sendChatMessage === "function" && window.ShishaOnline.isConnected && window.ShishaOnline.isConnected()) {
      try { window.ShishaOnline.sendChatMessage(chatTxt, true); } catch (_) {}
    }
    if (typeof window.scheduleSaveState === "function") try { window.scheduleSaveState(); } catch (_) {}

    // Ochiq profil oynasidagi vitrinani yangilaymiz
    const modal = document.getElementById("profile-modal");
    if (modal && !modal.classList.contains("hidden")) {
      _injectProfileShowcase(gs.activeProfileName || to);
    }
    const balEl = document.getElementById("sgf-bal-val");
    if (balEl) balEl.textContent = String(_getBon());
    return true;
  }

  function _injectProfileShowcase(profileName) {
    _injectStyles();
    const modal = document.getElementById("profile-modal");
    if (!modal) return;
    const old = modal.querySelector("#shisha-gift-profile-box");
    if (old) old.remove();

    const received = getReceivedFor(profileName);
    // Bir xil sovg'alarni guruhlaymiz (masalan ×3)
    const groupedMap = new Map();
    received.forEach(item => {
      const k = item.giftId || item.name;
      if (!groupedMap.has(k)) {
        groupedMap.set(k, Object.assign({}, item, { count: 1, senders: [item.from] }));
      } else {
        const g = groupedMap.get(k);
        g.count += 1;
        if (!g.senders.includes(item.from)) g.senders.push(item.from);
      }
    });
    const grouped = Array.from(groupedMap.values());

    const box = document.createElement("div");
    box.id = "shisha-gift-profile-box";
    box.innerHTML = `
      <div class="sgf-prof-head">
        <div class="sgf-prof-title">🎁 Sovg'alar vitrinasi (${received.length})</div>
        <button type="button" class="sgf-send-btn" data-sgf-open="${_esc(profileName)}">+ Sovg'a berish</button>
      </div>
      ${grouped.length ? `
        <div class="sgf-prof-grid">
          ${grouped.slice(0, 8).map(g => {
            const rm = RARITY_META[g.rarity] || RARITY_META.common;
            return `
              <button type="button" class="sgf-prof-item" style="border-color:${rm.border};background:${rm.bg}" data-sgf-info="${_esc(g.name)} (${g.count}x) — yuborgan: ${_esc(g.senders.slice(0, 4).join(", "))}">
                <span class="sgf-cnt">×${g.count}</span>
                <span class="ic">${_esc(g.icon)}</span>
                <span class="nm">${_esc(g.name)}</span>
              </button>
            `;
          }).join("")}
        </div>
      ` : `
        <div style="font-size:11px;color:#cbd5e1;text-align:center;padding:8px 0;">
          Hozircha sovg'alar yo'q. Birinchi bo'lib chiroyli sovg'a yuboring! ✨
        </div>
      `}
    `;

    const smaylBar = modal.querySelector("#shisha-smayl-profile-bar");
    const topTabs = modal.querySelector("#profile-top-tabs");
    if (smaylBar && smaylBar.parentElement) {
      smaylBar.parentElement.insertBefore(box, smaylBar.nextSibling);
    } else if (topTabs && topTabs.parentElement) {
      topTabs.parentElement.insertBefore(box, topTabs);
    } else {
      const inner = modal.firstElementChild || modal;
      inner.appendChild(box);
    }

    box.addEventListener("click", (ev) => {
      const openBtn = ev.target.closest("[data-sgf-open]");
      if (openBtn) {
        ev.stopPropagation();
        openShop(openBtn.getAttribute("data-sgf-open") || profileName);
        return;
      }
      const infoBtn = ev.target.closest("[data-sgf-info]");
      if (infoBtn) {
        ev.stopPropagation();
        _toast(infoBtn.getAttribute("data-sgf-info"));
      }
    });
  }

  function _ensureShopDom() {
    _injectStyles();
    let bd = document.getElementById("sgf-backdrop");
    if (bd) return bd;
    bd = document.createElement("div");
    bd.id = "sgf-backdrop";
    bd.innerHTML = `
      <div class="sgf-modal" role="dialog" aria-label="Sovg'alar do'koni">
        <div class="sgf-head">
          <div style="font-size:15px;font-weight:900;color:#fde68a;">🎁 Sovg'alar do'koni</div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="sgf-bal">♥️ <span id="sgf-bal-val">0</span></span>
            <button type="button" class="sgf-close" id="sgf-close-btn">✕</button>
          </div>
        </div>
        <div class="sgf-target-row">
          <span style="font-size:11px;font-weight:800;color:#cbd5e1;white-space:nowrap;">Kimga:</span>
          <select id="sgf-target-sel" class="sgf-select"></select>
        </div>
        <div class="sgf-tabs" id="sgf-tabs">
          <button type="button" class="sgf-tab active" data-sgf-cat="all">Barchasi</button>
          <button type="button" class="sgf-tab" data-sgf-cat="love">Romantik</button>
          <button type="button" class="sgf-tab" data-sgf-cat="vip">VIP & Luks</button>
          <button type="button" class="sgf-tab" data-sgf-cat="cafe">Kafe & Shisha</button>
          <button type="button" class="sgf-tab" data-sgf-cat="fun">Qiziqarli</button>
        </div>
        <div class="sgf-grid" id="sgf-grid"></div>
      </div>
    `;
    document.body.appendChild(bd);

    bd.addEventListener("click", (ev) => {
      if (ev.target === bd) { closeShop(); return; }
      if (ev.target.closest("#sgf-close-btn")) { closeShop(); return; }
      const tab = ev.target.closest("[data-sgf-cat]");
      if (tab) {
        bd.querySelectorAll(".sgf-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        _renderGrid(tab.getAttribute("data-sgf-cat") || "all");
        return;
      }
      const card = ev.target.closest("[data-sgf-buy]");
      if (card) {
        const gid = card.getAttribute("data-sgf-buy");
        const sel = bd.querySelector("#sgf-target-sel");
        const target = sel ? sel.value : (_getState().currentUser || {}).name;
        if (sendGift(gid, target)) {
          closeShop();
        }
      }
    });
    return bd;
  }

  function _renderGrid(cat) {
    const grid = document.getElementById("sgf-grid");
    if (!grid) return;
    const list = getCatalog(false).filter(g => cat === "all" || g.cat === cat);
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:12px;padding:24px 0;">Bu bo'limda sovg'alar yo'q</div>`;
      return;
    }
    grid.innerHTML = list.map(g => {
      const rm = RARITY_META[g.rarity] || RARITY_META.common;
      return `
        <button type="button" class="sgf-card" data-sgf-buy="${_esc(g.id)}" style="border-color:${rm.border};" title="${_esc(g.desc || g.name)}">
          <span class="sgf-rar" style="color:${rm.color};background:${rm.bg};border:1px solid ${rm.border}">${rm.label}</span>
          <div class="sgf-stage">${_esc(g.icon)}</div>
          <div class="sgf-name">${_esc(g.name)}</div>
          <div class="sgf-price">♥️ ${Number(g.price) || 0}</div>
        </button>
      `;
    }).join("");
  }

  function openShop(targetName) {
    const bd = _ensureShopDom();
    const gs = _getState();
    const me = gs.currentUser || { name: "O'yinchi" };
    const preferred = String(targetName || gs.activeProfileName || me.name);

    // Kimga yuborish ro'yxati
    const names = new Set();
    if (preferred) names.add(preferred);
    _getPlayers().forEach(p => { if (p && p.name) names.add(p.name); });
    if (Array.isArray(window.ONLINE_PLAYERS)) {
      window.ONLINE_PLAYERS.forEach(p => { if (p && p.name) names.add(p.name); });
    }
    if (me.name) names.add(me.name);

    const sel = bd.querySelector("#sgf-target-sel");
    if (sel) {
      sel.innerHTML = Array.from(names).map(n => `<option value="${_esc(n)}" ${n === preferred ? "selected" : ""}>${_esc(n)}${n === me.name ? " (O'zim)" : ""}</option>`).join("");
    }
    const balEl = bd.querySelector("#sgf-bal-val");
    if (balEl) balEl.textContent = String(_getBon());
    bd.querySelectorAll(".sgf-tab").forEach(t => t.classList.toggle("active", t.getAttribute("data-sgf-cat") === "all"));
    _renderGrid("all");
    bd.classList.add("open");
  }

  function closeShop() {
    const bd = document.getElementById("sgf-backdrop");
    if (bd) bd.classList.remove("open");
  }

  function _ensureFloatingTrigger() {
    if (document.getElementById("sgf-float-trigger")) return;
    if (!document.getElementById("game-table")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "sgf-float-trigger";
    btn.title = "Sovg'alar do'koni";
    btn.textContent = "🎁";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openShop();
    });
    document.body.appendChild(btn);
  }

  function _installHooks() {
    if (typeof window.openProfileModal === "function" && !window.openProfileModal._sgfWrapped) {
      const origOpen = window.openProfileModal;
      const wrapped = function (name, emoji, color) {
        const res = origOpen.apply(this, arguments);
        setTimeout(() => {
          const profName = name || _getState().activeProfileName || (_getState().currentUser || {}).name;
          _injectProfileShowcase(profName);
        }, 45);
        return res;
      };
      wrapped._sgfWrapped = true;
      window.openProfileModal = wrapped;
    }
  }

  function init() {
    _injectStyles();
    _ensureFloatingTrigger();
    _installHooks();
    setTimeout(() => { _installHooks(); _ensureFloatingTrigger(); }, 650);
    setTimeout(() => { _installHooks(); }, 1850);
  }

  window.ShishaGifts = {
    openShop,
    closeShop,
    sendGift,
    getCatalog,
    getReceivedFor,
    updateGift(id, patch) {
      const st = _loadStore();
      if (!st.priceOverrides[id]) st.priceOverrides[id] = {};
      if (patch.price !== undefined) st.priceOverrides[id].price = Math.max(0, Math.floor(Number(patch.price) || 0));
      if (patch.name !== undefined) st.priceOverrides[id].name = String(patch.name).trim().slice(0, 28);
      if (patch.hidden !== undefined) {
        if (patch.hidden && !st.hiddenIds.includes(id)) st.hiddenIds.push(id);
        if (!patch.hidden) st.hiddenIds = st.hiddenIds.filter(x => x !== id);
      }
      _saveStore(st);
    },
    addCustomGift(name, icon, price, cat, rarity) {
      const st = _loadStore();
      const id = "cgift_" + Date.now();
      st.customGifts.push({
        id,
        name: String(name || "Sovg'a").trim().slice(0, 28),
        icon: String(icon || "🎁").trim().slice(0, 6),
        price: Math.max(0, Math.floor(Number(price) || 50)),
        cat: ["love", "vip", "cafe", "fun"].includes(cat) ? cat : "fun",
        rarity: ["common", "rare", "epic", "vip"].includes(rarity) ? rarity : "rare",
        desc: "Admin qo'shgan sovg'a"
      });
      _saveStore(st);
      return { ok: true, id };
    },
    deleteCustomGift(id) {
      const st = _loadStore();
      st.customGifts = st.customGifts.filter(g => g.id !== id);
      delete st.priceOverrides[id];
      st.hiddenIds = st.hiddenIds.filter(x => x !== id);
      _saveStore(st);
    }
  };
  window.openSovgalarModal = openShop;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
