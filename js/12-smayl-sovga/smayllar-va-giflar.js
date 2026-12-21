"use strict";
// === Smayllar va Animatsion GIFlar moduli (o'z profilini bosganda chiqadi va rasmida kichkina bo'lib harakatlanadi) ===
(function () {
  const STORE_KEY = "shisha_smayl_gif_v1";

  // 36 ta boy animatsion GIF-style smayllar + partikllar (0 KB tashqi yuklama, 100% telefonda ishlaydi!)
  const DEFAULT_SMILES = [
    // Sevgi & O'pish
    { id: "kiss_blow", emoji: "😘", label: "O'pich", cat: "love", anim: "sg-anim-kiss", fx: ["💋", "💕"] },
    { id: "lips", emoji: "💋", label: "Lablar", cat: "love", anim: "sg-anim-pulse", fx: ["✨", "❤️"] },
    { id: "heart_fire", emoji: "❤️‍🔥", label: "Olovli yurak", cat: "love", anim: "sg-anim-heart", fx: ["🔥", "💖"] },
    { id: "smiling_hearts", emoji: "🥰", label: "Sevgi", cat: "love", anim: "sg-anim-float", fx: ["💕", "💗"] },
    { id: "heart_hands", emoji: "🫶", label: "Yurakcha", cat: "love", anim: "sg-anim-bounce", fx: ["💗", "✨"] },
    { id: "rose", emoji: "🌹", label: "Atirgul", cat: "love", anim: "sg-anim-swing", fx: ["🌸", "✨"] },
    { id: "love_letter", emoji: "💌", label: "Xat", cat: "love", anim: "sg-anim-float", fx: ["💕", "⭐"] },
    { id: "two_hearts", emoji: "💕", label: "Juft yurak", cat: "love", anim: "sg-anim-heart", fx: ["💓", "✨"] },
    { id: "spark_heart", emoji: "💖", label: "Yaltiroq yurak", cat: "love", anim: "sg-anim-sparkle", fx: ["✨", "💎"] },

    // Kayfiyat
    { id: "laugh", emoji: "😂", label: "Kulgu", cat: "mood", anim: "sg-anim-laugh", fx: ["💧", "✨"] },
    { id: "rofl", emoji: "🤣", label: "Qattiq kulgu", cat: "mood", anim: "sg-anim-spin-wiggle", fx: ["😂", "⭐"] },
    { id: "heart_eyes", emoji: "😍", label: "Oshiq", cat: "mood", anim: "sg-anim-bounce", fx: ["❤️", "✨"] },
    { id: "cool", emoji: "😎", label: "Klass", cat: "mood", anim: "sg-anim-swing", fx: ["⚡", "✨"] },
    { id: "plead", emoji: "🥺", label: "Erka", cat: "mood", anim: "sg-anim-pulse", fx: ["💧", "💕"] },
    { id: "wink_tongue", emoji: "😜", label: "Sho'x", cat: "mood", anim: "sg-anim-dance", fx: ["🎉", "✨"] },
    { id: "star_struck", emoji: "🤩", label: "Vau!", cat: "mood", anim: "sg-anim-sparkle", fx: ["⭐", "🌟"] },
    { id: "mind_blown", emoji: "🤯", label: "Bombs", cat: "mood", anim: "sg-anim-shake", fx: ["💥", "🔥"] },
    { id: "cry", emoji: "😭", label: "Yig'i", cat: "mood", anim: "sg-anim-shake", fx: ["💧", "💔"] },
    { id: "shy", emoji: "🙈", label: "Uyatchan", cat: "mood", anim: "sg-anim-swing", fx: ["🌸", "💕"] },
    { id: "sleep", emoji: "😴", label: "Uyqu", cat: "mood", anim: "sg-anim-float", fx: ["💤", "⭐"] },
    { id: "think", emoji: "🤔", label: "O'y", cat: "mood", anim: "sg-anim-swing", fx: ["❓", "💡"] },
    { id: "hug", emoji: "🤗", label: "Quchoq", cat: "mood", anim: "sg-anim-bounce", fx: ["💛", "✨"] },

    // VIP & Aksiya
    { id: "fire", emoji: "🔥", label: "Olov", cat: "vip", anim: "sg-anim-fire", fx: ["✨", "💥"] },
    { id: "crown", emoji: "👑", label: "Toj VIP", cat: "vip", anim: "sg-anim-sparkle", fx: ["✨", "💎"] },
    { id: "diamond", emoji: "💎", label: "Brilyant", cat: "vip", anim: "sg-anim-spin", fx: ["✨", "🌟"] },
    { id: "party", emoji: "🥳", label: "Bayram", cat: "vip", anim: "sg-anim-dance", fx: ["🎊", "🎈"] },
    { id: "tada", emoji: "🎉", label: "Tabrik", cat: "vip", anim: "sg-anim-zoom", fx: ["✨", "🎊"] },
    { id: "rocket", emoji: "🚀", label: "Raketa", cat: "vip", anim: "sg-anim-rocket", fx: ["🔥", "⭐"] },
    { id: "money", emoji: "💸", label: "Pul yomg'iri", cat: "vip", anim: "sg-anim-float", fx: ["💵", "✨"] },
    { id: "champagne", emoji: "🍾", label: "Shampan", cat: "vip", anim: "sg-anim-shake", fx: ["🥂", "✨"] },
    { id: "clap", emoji: "👏", label: "Qarsak", cat: "vip", anim: "sg-anim-bounce", fx: ["✨", "🔥"] },
    { id: "smoke", emoji: "💨", label: "Shisha tutun", cat: "vip", anim: "sg-anim-smoke", fx: ["☁️", "✨"] },
    { id: "music", emoji: "🎶", label: "Musiqa", cat: "vip", anim: "sg-anim-dance", fx: ["🎵", "✨"] },
    { id: "trophy", emoji: "🏆", label: "Chempion", cat: "vip", anim: "sg-anim-sparkle", fx: ["⭐", "✨"] },
    { id: "lightning", emoji: "⚡", label: "Chaqmoq", cat: "vip", anim: "sg-anim-shake", fx: ["💥", "✨"] },
    { id: "magic", emoji: "✨", label: "Sehrli", cat: "vip", anim: "sg-anim-sparkle", fx: ["🌟", "💫"] },
    { id: "smile", emoji: "😊", label: "Tabassum", cat: "mood", anim: "sg-anim-bounce", fx: ["✨", "💫"] },
    { id: "grin", emoji: "😁", label: "Xursand", cat: "mood", anim: "sg-anim-laugh", fx: ["✨", "💫"] },
    { id: "wink", emoji: "😉", label: "Ko'z qisish", cat: "mood", anim: "sg-anim-swing", fx: ["✨", "💫"] },
    { id: "yum", emoji: "😋", label: "Mazali", cat: "mood", anim: "sg-anim-dance", fx: ["✨", "💫"] },
    { id: "angry", emoji: "😡", label: "Jahl", cat: "mood", anim: "sg-anim-shake", fx: ["✨", "💫"] },
    { id: "shock", emoji: "😱", label: "Qo'rquv", cat: "mood", anim: "sg-anim-shake", fx: ["✨", "💫"] },
    { id: "angel", emoji: "😇", label: "Farishta", cat: "mood", anim: "sg-anim-float", fx: ["✨", "💫"] },
    { id: "devil", emoji: "😈", label: "Shayton", cat: "mood", anim: "sg-anim-swing", fx: ["✨", "💫"] },
    { id: "clown", emoji: "🤡", label: "Masxaraboz", cat: "mood", anim: "sg-anim-spin-wiggle", fx: ["✨", "💫"] },
    { id: "salute", emoji: "🫡", label: "Xo'p bo'ladi", cat: "mood", anim: "sg-anim-bounce", fx: ["✨", "💫"] },
    { id: "thumbs", emoji: "👍", label: "Zo'r", cat: "vip", anim: "sg-anim-zoom", fx: ["✨", "💫"] },
    { id: "handshake", emoji: "🤝", label: "Kelishdik", cat: "vip", anim: "sg-anim-shake", fx: ["✨", "💫"] },
    { id: "balloon", emoji: "🎈", label: "Shar", cat: "vip", anim: "sg-anim-float", fx: ["✨", "💫"] },
    { id: "gift", emoji: "🎁", label: "Sovg'a", cat: "vip", anim: "sg-anim-zoom", fx: ["✨", "💫"] }
  ];

  const DEFAULT_DATA = {
    durationSec: 8,
    favorites: ["kiss_blow", "heart_fire", "laugh", "crown", "fire", "smoke"],
    recent: [],
    pinnedSelf: null, // o'z rasmi ustida doimiy harakatlanuvchi mini GIF
    customGifs: []    // Admin qo'shgan tashqi https:// .gif / .webp URLlar
  };

  const _activeByKey = new Map(); // key -> { item, expiresAt, targetName, targetPid }
  let _watchTimer = null;
  let _pickerTargetName = "";

  function _esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function _safeGifUrl(u) {
    const s = String(u || "").trim();
    if (!s) return "";
    if (/^https:\/\/[^\s<>"']+$/i.test(s) && s.length <= 800) return s;
    return "";
  }

  function _getState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = { currentUser: { name: "O'yinchi", pid: 0 } });
  }

  function _getMe() {
    const gs = _getState();
    return gs.currentUser || { name: "O'yinchi", pid: 0 };
  }

  function _toast(msg) {
    if (typeof window.showToast === "function") try { window.showToast(msg); return; } catch (_) {}
  }

  function _loadData() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_DATA);
      const d = JSON.parse(raw);
      return {
        durationSec: Math.max(3, Math.min(30, Number(d.durationSec) || 8)),
        favorites: Array.isArray(d.favorites) ? d.favorites.slice(0, 12) : DEFAULT_DATA.favorites.slice(),
        recent: Array.isArray(d.recent) ? d.recent.slice(0, 12) : [],
        pinnedSelf: null,
        customGifs: Array.isArray(d.customGifs) ? d.customGifs.filter(g => g && g.id && _safeGifUrl(g.url)) : []
      };
    } catch (_) {
      return Object.assign({}, DEFAULT_DATA);
    }
  }

  function _saveData(d) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (_) {}
  }

  function _getAllItems() {
    const d = _loadData();
    const custom = d.customGifs.map(g => ({
      id: g.id,
      emoji: g.emoji || "🎬",
      url: _safeGifUrl(g.url),
      label: g.label || "GIF",
      cat: "custom",
      anim: "sg-anim-pulse",
      fx: ["✨", "💫"],
      isCustomGif: true
    }));
    return [...custom, ...DEFAULT_SMILES];
  }

  function _findItemById(id) {
    return _getAllItems().find(x => x.id === id) || null;
  }

  function _isSelfName(name) {
    const me = _getMe();
    const nm = String(name || "").trim().toLowerCase();
    return Boolean(nm && me.name && nm === String(me.name).trim().toLowerCase());
  }

  function _injectStyles() {
    if (document.getElementById("shishaSmaylGifStyles")) return;
    const st = document.createElement("style");
    st.id = "shishaSmaylGifStyles";
    st.textContent = `
      @keyframes sgBounce { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-6px) scale(1.16)} }
      @keyframes sgPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.25)} }
      @keyframes sgHeart { 0%,100%{transform:scale(1)} 20%{transform:scale(1.28)} 40%{transform:scale(0.96)} 60%{transform:scale(1.22)} }
      @keyframes sgKiss { 0%,100%{transform:scale(1) rotate(0)} 35%{transform:scale(1.22) rotate(-10deg)} 70%{transform:scale(1.1) rotate(8deg)} }
      @keyframes sgLaugh { 0%,100%{transform:rotate(0) translateY(0)} 25%{transform:rotate(-14deg) translateY(-3px)} 75%{transform:rotate(14deg) translateY(-2px)} }
      @keyframes sgShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px) rotate(-6deg)} 40%{transform:translateX(4px) rotate(6deg)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
      @keyframes sgSwing { 0%,100%{transform:rotate(-12deg)} 50%{transform:rotate(12deg)} }
      @keyframes sgFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
      @keyframes sgSpin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
      @keyframes sgSpinWiggle { 0%,100%{transform:rotate(-15deg) scale(1)} 50%{transform:rotate(15deg) scale(1.2)} }
      @keyframes sgFire { 0%,100%{transform:scale(1) skewX(0)} 33%{transform:scale(1.18,1.25) skewX(-5deg)} 66%{transform:scale(1.1,1.2) skewX(5deg)} }
      @keyframes sgSparkle { 0%,100%{transform:scale(1);filter:brightness(1)} 50%{transform:scale(1.24);filter:brightness(1.38) drop-shadow(0 0 8px rgba(250,204,21,0.9))} }
      @keyframes sgZoom { 0%,100%{transform:scale(0.92)} 50%{transform:scale(1.28)} }
      @keyframes sgDance { 0%,100%{transform:translateY(0) rotate(-8deg)} 25%{transform:translateY(-4px) rotate(8deg)} 50%{transform:translateY(0) rotate(-6deg) scale(1.12)} 75%{transform:translateY(-3px) rotate(6deg)} }
      @keyframes sgRocket { 0%,100%{transform:translate(0,0)} 50%{transform:translate(3px,-6px) scale(1.12)} }
      @keyframes sgSmoke { 0%,100%{transform:translateY(0) scale(0.95);opacity:0.9} 50%{transform:translateY(-5px) scale(1.2);opacity:1} }
      @keyframes sgFxOrbit {
        0%{opacity:0;transform:translate(0,0) scale(0.4)}
        25%{opacity:1;transform:translate(var(--fx-x),var(--fx-y)) scale(0.95)}
        100%{opacity:0;transform:translate(calc(var(--fx-x)*1.6),calc(var(--fx-y)*1.7 - 10px)) scale(0.5)}
      }
      @keyframes sgPopIn { 0%{transform:scale(0.2);opacity:0} 65%{transform:scale(1.15);opacity:1} 100%{transform:scale(1);opacity:1} }

      .sg-anim-bounce{animation:sgBounce .95s ease-in-out infinite}
      .sg-anim-pulse{animation:sgPulse 1.05s ease-in-out infinite}
      .sg-anim-heart{animation:sgHeart 1.1s ease-in-out infinite}
      .sg-anim-kiss{animation:sgKiss 1.2s ease-in-out infinite}
      .sg-anim-laugh{animation:sgLaugh .55s ease-in-out infinite}
      .sg-anim-shake{animation:sgShake .65s ease-in-out infinite}
      .sg-anim-swing{animation:sgSwing 1.3s ease-in-out infinite}
      .sg-anim-float{animation:sgFloat 1.5s ease-in-out infinite}
      .sg-anim-spin{animation:sgSpin 2.6s linear infinite}
      .sg-anim-spin-wiggle{animation:sgSpinWiggle .9s ease-in-out infinite}
      .sg-anim-fire{animation:sgFire .7s ease-in-out infinite}
      .sg-anim-sparkle{animation:sgSparkle 1.15s ease-in-out infinite}
      .sg-anim-zoom{animation:sgZoom 1.0s ease-in-out infinite}
      .sg-anim-dance{animation:sgDance .9s ease-in-out infinite}
      .sg-anim-rocket{animation:sgRocket 1.1s ease-in-out infinite}
      .sg-anim-smoke{animation:sgSmoke 1.4s ease-in-out infinite}

      /* Stol avatarining rasmida kichkina bo'lib harakatlanuvchi GIF nishoni */
      .sg-avatar-badge{
        position:absolute;right:-6px;top:-6px;z-index:35;
        width:30px;height:30px;border-radius:999px;
        background:radial-gradient(circle at 30% 30%,rgba(255,255,255,0.32),rgba(15,23,42,0.82));
        border:1.5px solid rgba(255,255,255,0.65);
        box-shadow:0 4px 12px rgba(0,0,0,0.5),0 0 10px rgba(236,72,153,0.45);
        display:flex;align-items:center;justify-content:center;
        pointer-events:none;animation:sgPopIn .3s ease-out;
      }
      .sg-avatar-badge .sg-glyph{font-size:17px;line-height:1;display:inline-block}
      .sg-avatar-badge img{width:24px;height:24px;border-radius:999px;object-fit:cover;display:block}
      .sg-avatar-badge .sg-fx{
        position:absolute;font-size:9px;pointer-events:none;left:50%;top:50%;
        animation:sgFxOrbit 1.45s ease-out infinite;
      }
      .sg-avatar-badge.is-pinned{
        width:24px;height:24px;right:-4px;bottom:14px;top:auto;
        border-color:rgba(250,204,21,0.75);
      }
      .sg-avatar-badge.is-pinned .sg-glyph{font-size:14px}

      /* Profil modal rasmi ustidagi mini GIF nishoni */
      .sg-banner-gif{
        position:absolute;left:10px;bottom:10px;z-index:30;
        width:48px;height:48px;border-radius:14px;
        background:rgba(15,23,42,0.72);backdrop-filter:blur(6px);
        border:1.5px solid rgba(255,255,255,0.45);
        box-shadow:0 6px 18px rgba(0,0,0,0.45),0 0 14px rgba(236,72,153,0.4);
        display:flex;align-items:center;justify-content:center;pointer-events:none;
        animation:sgPopIn .3s ease-out;
      }
      .sg-banner-gif .sg-glyph{font-size:28px;line-height:1;display:inline-block}
      .sg-banner-gif img{width:40px;height:40px;border-radius:10px;object-fit:cover;display:block}
      .sg-banner-gif .sg-fx{position:absolute;font-size:12px;left:50%;top:50%;pointer-events:none;animation:sgFxOrbit 1.5s ease-out infinite}

      /* Profil ichidagi Smayl / GIF tezkor paneli */
      #shisha-smayl-profile-bar{
        margin:8px 10px 4px;padding:9px;border-radius:14px;
        background:linear-gradient(135deg,rgba(88,28,135,0.45),rgba(15,23,42,0.72));
        border:1px solid rgba(244,114,182,0.35);
      }
      .sg-bar-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px}
      .sg-bar-title{font-size:11px;font-weight:900;color:#fbcfe8;display:flex;align-items:center;gap:4px}
      .sg-bar-btn{
        padding:4px 8px;border-radius:9px;border:1px solid rgba(255,255,255,0.2);
        background:rgba(236,72,153,0.32);color:#fff;font-size:10px;font-weight:800;cursor:pointer;
      }
      .sg-bar-btn--ghost{background:rgba(30,41,59,0.7);color:#cbd5e1}
      .sg-quick-strip{display:flex;gap:6px;overflow-x:auto;padding-bottom:3px;-webkit-overflow-scrolling:touch}
      .sg-quick-strip::-webkit-scrollbar{display:none}
      .sg-quick-chip{
        flex:0 0 auto;min-width:44px;height:44px;border-radius:12px;
        border:1px solid rgba(255,255,255,0.16);background:rgba(15,23,42,0.72);
        display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:23px;
        transition:transform .12s ease,border-color .12s ease;
      }
      .sg-quick-chip:active{transform:scale(0.92);border-color:#f472b6}
      .sg-quick-chip img{width:34px;height:34px;border-radius:8px;object-fit:cover}

      /* To'liq Smayl & GIF modal oynasi */
      #sg-picker-backdrop{
        position:fixed;inset:0;z-index:9990;background:rgba(2,6,23,0.76);
        backdrop-filter:blur(6px);display:none;align-items:flex-end;justify-content:center;padding:10px;
      }
      #sg-picker-backdrop.open{display:flex}
      .sg-sheet{
        width:100%;max-width:440px;max-height:78vh;display:flex;flex-direction:column;gap:8px;
        background:linear-gradient(180deg,#1e1b4b,#0f172a);color:#fff;
        border:1px solid rgba(244,114,182,0.35);border-radius:20px;padding:12px;
        box-shadow:0 20px 50px rgba(0,0,0,0.65);
      }
      .sg-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .sg-sheet-tabs{display:flex;gap:5px;overflow-x:auto;padding-bottom:2px}
      .sg-tab{
        flex:0 0 auto;padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);
        background:rgba(30,41,59,0.75);color:#cbd5e1;font-size:11px;font-weight:800;cursor:pointer;
      }
      .sg-tab.active{background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;border-color:rgba(255,255,255,0.4)}
      .sg-grid{
        display:grid;grid-template-columns:repeat(4,1fr);gap:7px;overflow-y:auto;padding:2px;max-height:46vh;
      }
      .sg-card{
        display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
        padding:8px 4px;border-radius:13px;border:1px solid rgba(255,255,255,0.13);
        background:rgba(30,41,59,0.58);color:#fff;cursor:pointer;transition:transform .12s ease,border-color .12s ease;
      }
      .sg-card:active{transform:scale(0.94);border-color:#f472b6}
      .sg-card .sg-g{font-size:26px;line-height:1.1;display:inline-block}
      .sg-card img{width:38px;height:38px;border-radius:9px;object-fit:cover;display:block}
      .sg-card .sg-lbl{font-size:9.5px;font-weight:700;color:#e2e8f0;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sg-pin-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:11px;background:rgba(15,23,42,0.7);border:1px solid rgba(255,255,255,0.12);font-size:11px}

      /* Kichkina qalqib chiquvchi 😄 tugmasi (stolda tezkor ochish uchun) */
      #sg-float-trigger{
        position:fixed;right:12px;bottom:84px;z-index:850;
        width:44px;height:44px;border-radius:999px;
        background:linear-gradient(135deg,#ec4899,#8b5cf6);
        border:2px solid rgba(255,255,255,0.45);color:#fff;font-size:22px;
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 6px 18px rgba(236,72,153,0.45);cursor:pointer;
      }
      #sg-float-trigger:active{transform:scale(0.92)}
      #sg-picker-backdrop{z-index:100000}
      #sg-burst{position:fixed;z-index:100001;pointer-events:none;display:flex;align-items:center;justify-content:center;line-height:1;animation:sgOnce 2.2s ease forwards}
      #sg-burst span{display:inline-block}
      #sg-burst img{width:100%;height:100%;object-fit:contain}
      @keyframes sgOnce { 0%{opacity:0;transform:scale(0.2)} 15%{opacity:1;transform:scale(1.15)} 25%,80%{opacity:1;transform:scale(1)} 100%{opacity:0;transform:scale(1.3)} }
    `;
    document.head.appendChild(st);
  }

  function _renderInnerGlyphHtml(item) {
    if (item.isCustomGif && item.url) {
      return `<img src="${_esc(item.url)}" alt="${_esc(item.label)}" loading="lazy">`;
    }
    return `<span class="sg-glyph ${_esc(item.anim || "sg-anim-bounce")}">${_esc(item.emoji || "✨")}</span>`;
  }

  function _renderBadgeEl(item, isPinned, extraCls) {
    const div = document.createElement("div");
    div.className = `sg-avatar-badge ${isPinned ? "is-pinned" : ""} ${extraCls || ""}`;
    const fx = Array.isArray(item.fx) ? item.fx : ["✨", "💕"];
    div.innerHTML = `
      ${_renderInnerGlyphHtml(item)}
      <span class="sg-fx" style="--fx-x:-16px;--fx-y:-12px;animation-delay:0s">${_esc(fx[0] || "✨")}</span>
      <span class="sg-fx" style="--fx-x:16px;--fx-y:-10px;animation-delay:.5s">${_esc(fx[1] || "💕")}</span>
    `;
    return div;
  }

  function _renderBannerBadge(item) {
    const div = document.createElement("div");
    div.className = "sg-banner-gif";
    const fx = Array.isArray(item.fx) ? item.fx : ["✨", "💕"];
    div.innerHTML = `
      ${_renderInnerGlyphHtml(item)}
      <span class="sg-fx" style="--fx-x:-22px;--fx-y:-18px;animation-delay:0s">${_esc(fx[0] || "✨")}</span>
      <span class="sg-fx" style="--fx-x:22px;--fx-y:-16px;animation-delay:.45s">${_esc(fx[1] || "💕")}</span>
    `;
    return div;
  }

  function _getActiveItemFor(name, pid) {
    const now = Date.now();
    const lowName = String(name || "").trim().toLowerCase();
    for (const [k, rec] of _activeByKey.entries()) {
      if (rec.expiresAt <= now) { _activeByKey.delete(k); continue; }
      if (pid && Number(rec.targetPid) > 0 && Number(rec.targetPid) === Number(pid)) return { item: rec.item, pinned: false };
      if (lowName && String(rec.targetName || "").trim().toLowerCase() === lowName) return { item: rec.item, pinned: false };
    }
    // O'zimiz uchun doimiy qo'yilgan mini GIF bo'lsa — har doim rasmida kichkina bo'lib harakatlanadi
    const d = _loadData();
    if (d.pinnedSelf && _isSelfName(name)) {
      return { item: d.pinnedSelf, pinned: true };
    }
    return null;
  }

  function _syncBadgesOnTableAndProfile() {
    // 1) Stoldagi barcha o'yinchilar avatarlariga
    const cards = document.querySelectorAll(".seat-card");
    cards.forEach(card => {
      card.querySelectorAll(".sg-avatar-badge").forEach(el => el.remove());
      const nm = card.getAttribute("data-name") || "";
      const pid = Number(card.getAttribute("data-pid")) || 0;
      const found = _getActiveItemFor(nm, pid);
      if (found && found.item) {
        if (!card.style.position) card.style.position = "relative";
        card.appendChild(_renderBadgeEl(found.item, found.pinned));
      }
    });

    // 2) Profil oynasi rasmi ustiga (#modal-banner-img konteyneri)
    const bannerImg = document.getElementById("modal-banner-img");
    if (bannerImg && bannerImg.parentElement) {
      const wrap = bannerImg.parentElement;
      wrap.querySelectorAll(".sg-banner-gif").forEach(el => el.remove());
      const gs = _getState();
      const activeProf = gs.activeProfileName || "";
      if (activeProf) {
        const found = _getActiveItemFor(activeProf, 0);
        if (found && found.item) {
          const cs = window.getComputedStyle(wrap);
          if (cs.position === "static") wrap.style.position = "relative";
          wrap.appendChild(_renderBannerBadge(found.item));
        }
      }
    }
  }

  function _ensureWatchTimer() {
    if (_watchTimer) return;
    _watchTimer = setInterval(() => {
      const now = Date.now();
      for (const [k, rec] of _activeByKey.entries()) {
        if (rec.expiresAt <= now) _activeByKey.delete(k);
      }
      _syncBadgesOnTableAndProfile();
      const d = _loadData();
      if (_activeByKey.size === 0 && !d.pinnedSelf) {
        clearInterval(_watchTimer);
        _watchTimer = null;
      }
    }, 1000);
  }

  function _burst(item) {
    let el = document.getElementById("modal-banner-img");
    let r = el && el.getBoundingClientRect();
    if (el && (!r.width || !r.height) && el.parentElement) r = el.parentElement.getBoundingClientRect();
    if (!r || !r.width || !r.height) {
      r = { left: window.innerWidth / 2 - 80, top: window.innerHeight / 2 - 80, width: 160, height: 160 };
    }
    const size = Math.min(r.width, r.height);
    const old = document.getElementById("sg-burst");
    if (old) old.remove();
    const box = document.createElement("div");
    box.id = "sg-burst";
    box.style.cssText = `left:${r.left + r.width / 2 - size / 2}px;top:${r.top + r.height / 2 - size / 2}px;width:${size}px;height:${size}px;font-size:${size * 0.75}px`;
    box.innerHTML = item.isCustomGif && item.url
      ? `<img src="${_esc(item.url)}" alt="">`
      : `<span class="${_esc(item.anim)}">${_esc(item.emoji)}</span>`;
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2200);
  }

  function playOnAvatar(targetName, itemOrId) {
    _injectStyles();
    const item = typeof itemOrId === "string" ? _findItemById(itemOrId) : itemOrId;
    if (!item) return;
    const opts = arguments[2];
    const me = _getMe();
    const finalName = String(targetName || me.name || "O'yinchi").trim();
    const d = _loadData();
    const pinMode = false;
    _burst(item);

    // Yaqinda ishlatilganlar ro'yxatini yangilaymiz
    d.recent = [item.id, ...(d.recent || []).filter(x => x !== item.id)].slice(0, 12);
    _saveData(d);

    // Profil statistikasini oshirish
    if (me.stsMetrics) me.stsMetrics.smile = (Number(me.stsMetrics.smile) || 0) + 1;

    if (!(opts && opts.silent)) {
      const txt = _isSelfName(finalName)
        ? `${item.emoji} ${me.name}: "${item.label}" qo'ydi!`
        : `${item.emoji} ${me.name} → ${finalName} ga "${item.label}" yubordi!`;
      if (typeof window.addChatMessage === "function") {
        try { window.addChatMessage({ text: txt, isSystem: true }); } catch (_) {}
      }
      if (window.ShishaOnline && typeof window.ShishaOnline.sendChatMessage === "function" && window.ShishaOnline.isConnected && window.ShishaOnline.isConnected()) {
        try { window.ShishaOnline.sendChatMessage(txt, true); } catch (_) {}
      }
      _toast(pinMode ? `${item.emoji} "${item.label}" rasmingizda doimiy harakatlanadi!` : `${item.emoji} "${item.label}"`);
    }
  }

  function clearPinnedSelf() {
    const d = _loadData();
    d.pinnedSelf = null;
    _saveData(d);
    _syncBadgesOnTableAndProfile();
    _toast("Doimiy GIF olib tashlandi");
  }

  // O'z profilini ochganda smayl/GIF panelini darhol modal ichida chizamiz
  function _injectProfileBar(profileName) {
    _injectStyles();
    const modal = document.getElementById("profile-modal");
    if (!modal) return;
    const old = modal.querySelector("#shisha-smayl-profile-bar");
    if (old) old.remove();

    const isSelf = _isSelfName(profileName);
    const d = _loadData();
    const all = _getAllItems();
    const quickIds = Array.from(new Set([...(d.recent || []), ...(d.favorites || [])]));
    const quickItems = quickIds.map(id => all.find(x => x.id === id)).filter(Boolean).slice(0, 12);
    if (quickItems.length < 10) {
      all.forEach(it => { if (quickItems.length < 12 && !quickItems.includes(it)) quickItems.push(it); });
    }

    const bar = document.createElement("div");
    bar.id = "shisha-smayl-profile-bar";
    bar.innerHTML = `
      <div class="sg-bar-head">
        <div class="sg-bar-title">😄 ${isSelf ? "Smayl va GIFlarim " : "GIF / Smayl yuborish"}</div>
        <div style="display:flex;gap:4px;">
          ${isSelf && d.pinnedSelf ? `<button type="button" class="sg-bar-btn sg-bar-btn--ghost" data-sg-act="unpin">✕</button>` : ""}
          <button type="button" class="sg-bar-btn" data-sg-act="open-all">Barchasi</button>
        </div>
      </div>
      <div class="sg-quick-strip">
        ${quickItems.map(it => `
          <button type="button" class="sg-quick-chip" data-sg-id="${_esc(it.id)}" title="${_esc(it.label)}">
            ${it.isCustomGif && it.url
              ? `<img src="${_esc(it.url)}" alt="${_esc(it.label)}">`
              : `<span>${_esc(it.emoji)}</span>`}
          </button>
        `).join("")}
      </div>
    `;

    // Qulay joylashtirish: profil tablari yoki modal-banner ostiga qo'yamiz
    const topTabs = modal.querySelector("#profile-top-tabs");
    const bannerImg = modal.querySelector("#modal-banner-img");
    if (topTabs && topTabs.parentElement) {
      topTabs.parentElement.insertBefore(bar, topTabs);
    } else if (bannerImg && bannerImg.parentElement && bannerImg.parentElement.parentElement) {
      bannerImg.parentElement.parentElement.insertBefore(bar, bannerImg.parentElement.nextSibling);
    } else {
      const inner = modal.firstElementChild || modal;
      inner.appendChild(bar);
    }

    bar.addEventListener("click", (ev) => {
      const actBtn = ev.target.closest("[data-sg-act]");
      if (actBtn) {
        ev.stopPropagation();
        const act = actBtn.getAttribute("data-sg-act");
        if (act === "open-all") openPicker(profileName);
        else if (act === "unpin") { clearPinnedSelf(); _injectProfileBar(profileName); }
        return;
      }
      const chip = ev.target.closest("[data-sg-id]");
      if (chip) {
        ev.stopPropagation();
        const id = chip.getAttribute("data-sg-id");
        playOnAvatar(profileName, id, { pin: false });
      }
    });
  }

  function _ensurePickerDom() {
    _injectStyles();
    let bd = document.getElementById("sg-picker-backdrop");
    if (bd) return bd;
    bd = document.createElement("div");
    bd.id = "sg-picker-backdrop";
    bd.innerHTML = `
      <div class="sg-sheet" role="dialog" aria-label="Smayllar va GIFlar">
        <div class="sg-sheet-head">
          <div style="font-size:14px;font-weight:900;color:#fbcfe8;">😄 Smayllar va Animatsion GIFlar</div>
          <button type="button" id="sg-close-btn" class="sg-bar-btn sg-bar-btn--ghost">✕ Yopish</button>
        </div>
        <div id="sg-target-lbl" style="font-size:11px;color:#cbd5e1;"></div>
        <label class="sg-pin-row" id="sg-pin-wrap">
          <span>📌 O'z rasmimda doimiy harakatlanib tursin</span>
          <input type="checkbox" id="sg-pin-check">
        </label>
        <div class="sg-sheet-tabs" id="sg-tabs">
          <button type="button" class="sg-tab active" data-sg-cat="all">Barchasi</button>
          <button type="button" class="sg-tab" data-sg-cat="love">Sevgi & O'pish</button>
          <button type="button" class="sg-tab" data-sg-cat="mood">Kayfiyat</button>
          <button type="button" class="sg-tab" data-sg-cat="vip">VIP & Aksiya</button>
          <button type="button" class="sg-tab" data-sg-cat="custom">Custom GIF</button>
        </div>
        <div class="sg-grid" id="sg-grid"></div>
      </div>
    `;
    document.body.appendChild(bd);

    bd.addEventListener("click", (ev) => {
      if (ev.target === bd) { closePicker(); return; }
      const cBtn = ev.target.closest("#sg-close-btn");
      if (cBtn) { closePicker(); return; }
      const tab = ev.target.closest("[data-sg-cat]");
      if (tab) {
        bd.querySelectorAll(".sg-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        _renderPickerGrid(tab.getAttribute("data-sg-cat") || "all");
        return;
      }
      const card = ev.target.closest("[data-sg-pick]");
      if (card) {
        const id = card.getAttribute("data-sg-pick");
        const pinChk = bd.querySelector("#sg-pin-check");
        const pin = Boolean(pinChk && pinChk.checked && _isSelfName(_pickerTargetName));
        playOnAvatar(_pickerTargetName, id, { pin });
        if (_isSelfName(_pickerTargetName)) _injectProfileBar(_pickerTargetName);
        closePicker();
      }
    });
    return bd;
  }

  function _renderPickerGrid(cat) {
    const grid = document.getElementById("sg-grid");
    if (!grid) return;
    const items = _getAllItems().filter(x => cat === "all" || x.cat === cat);
    if (!items.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:12px;padding:18px 8px;">Bu bo'limda hozircha GIF yo'q. Admin Panel → Sovg'a/GIF bo'limidan URL qo'shishingiz mumkin.</div>`;
      return;
    }
    grid.innerHTML = items.map(it => `
      <button type="button" class="sg-card" data-sg-pick="${_esc(it.id)}">
        ${it.isCustomGif && it.url
          ? `<img src="${_esc(it.url)}" alt="${_esc(it.label)}" loading="lazy">`
          : `<span class="sg-g">${_esc(it.emoji)}</span>`}
        <span class="sg-lbl">${_esc(it.label)}</span>
      </button>
    `).join("");
  }

  function openPicker(targetName) {
    const bd = _ensurePickerDom();
    const me = _getMe();
    _pickerTargetName = String(targetName || (_getState().activeProfileName) || me.name || "O'yinchi");
    const isSelf = _isSelfName(_pickerTargetName);
    const lbl = bd.querySelector("#sg-target-lbl");
    if (lbl) lbl.textContent = isSelf ? "Smaylni bosing — rasmingiz ustida bir marta harakatlanadi" : `${_pickerTargetName} ga animatsion GIF yuborish`;
    const pinWrap = bd.querySelector("#sg-pin-wrap");
    if (pinWrap) pinWrap.style.display = "none";
    bd.querySelectorAll(".sg-tab").forEach(t => t.classList.toggle("active", t.getAttribute("data-sg-cat") === "all"));
    _renderPickerGrid("all");
    bd.classList.add("open");
  }

  function closePicker() {
    const bd = document.getElementById("sg-picker-backdrop");
    if (bd) bd.classList.remove("open");
  }

  function _ensureFloatingTrigger() {
    if (document.getElementById("sg-float-trigger")) return;
    if (!document.getElementById("game-table")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "sg-float-trigger";
    btn.title = "Smayllar va GIFlar";
    btn.textContent = "😄";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openPicker(_getMe().name);
    });
    document.body.appendChild(btn);
  }

  // openProfileModal va renderPlayers ni xavfsiz o'rash (bir marta!)
  function _installHooks() {
    if (typeof window.openProfileModal === "function" && !window.openProfileModal._sgWrapped) {
      const origOpen = window.openProfileModal;
      const wrapped = function (name, emoji, color) {
        const res = origOpen.apply(this, arguments);
        setTimeout(() => {
          const profName = name || _getState().activeProfileName || _getMe().name;
          _injectProfileBar(profName);
          _syncBadgesOnTableAndProfile();
        }, 30);
        return res;
      };
      wrapped._sgWrapped = true;
      window.openProfileModal = wrapped;
    }

    if (typeof window.renderPlayers === "function" && !window.renderPlayers._sgWrapped) {
      const origRender = window.renderPlayers;
      const wrappedRender = function () {
        const res = origRender.apply(this, arguments);
        _syncBadgesOnTableAndProfile();
        return res;
      };
      wrappedRender._sgWrapped = true;
      window.renderPlayers = wrappedRender;
    }
  }

  // Profil rasmi bosilganda smayllar bo'limi ochiladi
  document.addEventListener("click", (e) => {
    const modal = document.getElementById("profile-modal");
    const img = document.getElementById("modal-banner-img");
    if (!modal || !img || !modal.contains(e.target)) return;
    if (e.target.closest("button, a, input, label, #shisha-smayl-profile-bar")) return;
    let r = img.getBoundingClientRect();
    if (!r.width && img.parentElement) r = img.parentElement.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    e.preventDefault();
    e.stopPropagation();
    openPicker(_getState().activeProfileName || _getMe().name);
  }, true);

  function init() {
    _injectStyles();
    _ensureFloatingTrigger();
    _installHooks();
    _syncBadgesOnTableAndProfile();
    const d = _loadData();
    if (d.pinnedSelf) _ensureWatchTimer();
    // Agar boshqa skriptlar kechroq yuklansa, yana bir bor hook qilamiz
    setTimeout(() => { _installHooks(); _ensureFloatingTrigger(); _syncBadgesOnTableAndProfile(); }, 600);
    setTimeout(() => { _installHooks(); _syncBadgesOnTableAndProfile(); }, 1800);
  }

  window.ShishaSmayls = {
    openPicker,
    closePicker,
    playOnAvatar,
    clearPinnedSelf,
    syncBadges: _syncBadgesOnTableAndProfile,
    getAll: _getAllItems,
    getConfig: _loadData,
    setDuration(sec) {
      const d = _loadData();
      d.durationSec = Math.max(3, Math.min(30, Math.floor(Number(sec) || 8)));
      _saveData(d);
    },
    addCustomGif(label, url, emoji) {
      const safeUrl = _safeGifUrl(url);
      if (!safeUrl) return { ok: false, error: "URL https:// bilan boshlanishi kerak!" };
      const d = _loadData();
      const id = "cgif_" + Date.now();
      d.customGifs.unshift({ id, label: String(label || "GIF").slice(0, 24), url: safeUrl, emoji: String(emoji || "🎬").slice(0, 4) });
      _saveData(d);
      return { ok: true, id };
    },
    removeCustomGif(id) {
      const d = _loadData();
      d.customGifs = d.customGifs.filter(x => x.id !== id);
      if (d.pinnedSelf && d.pinnedSelf.id === id) d.pinnedSelf = null;
      _saveData(d);
      _syncBadgesOnTableAndProfile();
    }
  };
  window.openSmaylPicker = openPicker;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
