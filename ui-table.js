// js/ui-table.js
let _bottleDeg = 0;
let _isSpinning = false;
let _lastWinnerId = null;

function renderTopNav() {
  const nav = document.getElementById("top-nav");
  if (!nav) return;
  const items = [
    { icon: "☰", label: "Menu", action: "open-menu" },
    { icon: "🎁", label: "Bon", action: "open-bon" },
    { icon: "🎡", label: "Baraban", action: "open-baraban" },
    { icon: "🎵", label: "Muzika", action: "open-yt" },
    { icon: "🏆", label: "Reyting", action: "open-rating" },
    { icon: "⚙️", label: "Nastorka", action: "open-settings" },
    { icon: "🛡", label: "Admin", action: "open-admin-pin" }
  ];
  nav.innerHTML = items.map(it => `
    <button type="button" data-action="${it.action}" class="flex flex-col items-center justify-center py-2 px-1 text-white/90 hover:bg-white/10 active:scale-95 transition">
      <span class="text-sm leading-none">${it.icon}</span>
      <span class="text-[9px] mt-1 font-medium truncate">${it.label}</span>
    </button>
  `).join("");
  updateSubtitle();
}

function updateSubtitle() {
  const st = window.GAME_STATE;
  const tbl = document.getElementById("sub-table");
  const spn = document.getElementById("sub-spins");
  const hrt = document.getElementById("sub-hearts");
  const pill = document.getElementById("admin-active-pill");
  if (tbl) tbl.textContent = st.config.tableNumber;
  if (spn) spn.textContent = st.spins;
  if (hrt) hrt.textContent = st.hearts;
  if (pill) pill.classList.toggle("hidden", !st.isAdminUnlocked);
}

function renderPlayers() {
  const table = document.getElementById("game-table");
  if (!table) return;
  table.querySelectorAll(".seat-slot").forEach(el => el.remove());
  const players = window.GAME_STATE.players;
  const maxSeats = window.GAME_STATE.config.maxSeats || 12;
  const radius = 128;
  const cx = 155, cy = 155;

  for (let i = 0; i < players.length && i < maxSeats; i++) {
    const p = players[i];
    const angle = ((i / Math.max(players.length, 6)) * Math.PI * 2) - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    const slot = document.createElement("div");
    slot.className = "seat-slot";
    slot.style.left = `${x}px`;
    slot.style.top = `${y}px`;
    slot.dataset.action = "open-profile";
    slot.dataset.playerId = p.id;
    const winCls = _lastWinnerId === p.id ? "winner-ring" : "";
    slot.innerHTML = `
      <img src="${escapeHtml(p.avatar)}" alt="${escapeHtml(p.name)}" class="seat-avatar ${getPlayerFrameClass(p)} ${winCls}">
      <div class="seat-name">${getPlayerNickHtml(p)}</div>
    `;
    table.appendChild(slot);
  }
}

function renderChat() {
  const list = document.getElementById("chat-list");
  if (!list) return;
  list.innerHTML = window.GAME_STATE.messages.map(m => {
    if (m.type === "system") {
      return `<div class="text-center text-[11px] text-pink-200 bg-pink-500/10 rounded-lg py-1 px-2">${escapeHtml(m.text)}</div>`;
    }
    return `
      <div class="flex items-start gap-2 text-xs bg-white/5 rounded-lg p-1.5">
        <span class="font-bold text-pink-300">${escapeHtml(m.senderName)}:</span>
        <span class="text-slate-100 break-words flex-1">${escapeHtml(m.text)}</span>
        <span class="text-[9px] text-slate-400">${escapeHtml(m.time || "")}</span>
      </div>
    `;
  }).join("");
  list.scrollTop = list.scrollHeight;
}

function addChatMessage(senderName, text, type = "chat") {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  window.GAME_STATE.messages.push({
    id: "m_" + Date.now(),
    senderName,
    text,
    time: `${hh}:${mm}`,
    type
  });
  if (window.GAME_STATE.messages.length > 80) window.GAME_STATE.messages.shift();
  scheduleSaveState();
  renderChat();
}

function sendMessage(e) {
  e.preventDefault();
  const inp = document.getElementById("chat-input");
  if (!inp) return;
  const text = inp.value.trim();
  if (!text) return;
  const me = window.GAME_STATE.players.find(p => p.id === window.GAME_STATE.currentUserId) || { name: "Men" };
  addChatMessage(me.name, text, "chat");
  inp.value = "";
}

function spinBottle() {
  if (_isSpinning) return;
  const players = window.GAME_STATE.players;
  if (!players.length) return;
  _isSpinning = true;
  const targetIdx = Math.floor(Math.random() * players.length);
  const winner = players[targetIdx];
  const baseAngle = (targetIdx / Math.max(players.length, 6)) * 360;
  _bottleDeg += 1080 + (baseAngle - (_bottleDeg % 360));
  const bottle = document.getElementById("bottle");
  if (bottle) bottle.style.transform = `rotate(${_bottleDeg}deg)`;
  setTimeout(() => {
    _isSpinning = false;
    _lastWinnerId = winner.id;
    renderPlayers();
    addChatMessage("Tizim", `🍾 Shisha ${winner.name} ga tushdi!`, "system");
    showToast(`Tanlandi: ${winner.name}`);
  }, 2850);
}

window.renderTopNav = renderTopNav;
window.updateSubtitle = updateSubtitle;
window.renderPlayers = renderPlayers;
window.renderChat = renderChat;
window.addChatMessage = addChatMessage;
window.sendMessage = sendMessage;
window.spinBottle = spinBottle;
