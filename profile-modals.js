// js/profile-modals.js
function closeAllModals() {
  ["profile-modal", "dm-chat-modal", "feature-modal", "kick-vote-modal", "admin-pin-modal"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
}

function openProfileModal(playerId) {
  const p = window.GAME_STATE.players.find(x => String(x.id) === String(playerId));
  if (!p) return;
  const modal = document.getElementById("profile-modal");
  modal.innerHTML = `
    <div class="modal-card">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base">Profil</h3>
        <button type="button" data-action="close-modals" class="text-slate-400 hover:text-white">✕</button>
      </div>
      <div class="flex flex-col items-center text-center">
        <img src="${escapeHtml(p.avatar)}" class="w-20 h-20 rounded-full border-2 ${getPlayerFrameClass(p)} mb-2">
        <div class="text-lg font-bold">${getPlayerNickHtml(p)}</div>
        <div class="text-xs text-slate-400 mb-3">ID: ${p.id} • ♥️ ${p.hearts} • 💎 ${p.bon} Bon</div>
        <p class="text-xs text-slate-300 bg-white/5 rounded-lg p-2 w-full mb-3">${escapeHtml(p.bio || "Bio kiritilmagan")}</p>
        <div class="grid grid-cols-2 gap-2 w-full">
          <button type="button" data-action="kiss-player" data-name="${escapeHtml(p.name)}" class="py-2 rounded-xl bg-pink-600 text-xs font-bold">💋 O'pish</button>
          <button type="button" data-action="reject-player" data-name="${escapeHtml(p.name)}" class="py-2 rounded-xl bg-slate-700 text-xs font-bold">✋ Rad etish</button>
        </div>
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

function openBarabanModal() {
  const modal = document.getElementById("feature-modal");
  const prizes = window.GAME_STATE.barabanPrizes;
  modal.innerHTML = `
    <div class="modal-card text-center">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base">🎡 Baraban</h3>
        <button type="button" data-action="close-modals" class="text-slate-400">✕</button>
      </div>
      <div class="text-xs text-pink-200 mb-3">Mavjud chipta: <b>${window.GAME_STATE.spins}</b></div>
      <div class="grid grid-cols-3 gap-2 mb-4">
        ${prizes.map(pr => `<div class="rounded-lg p-2 text-[11px] font-bold" style="background:${pr.color}33;border:1px solid ${pr.color}">${escapeHtml(pr.label)}</div>`).join("")}
      </div>
      <button type="button" data-action="spin-baraban" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-violet-500 font-bold text-sm">Aylantirish (1 chipta)</button>
    </div>
  `;
  modal.classList.remove("hidden");
}

function spinBaraban() {
  if (window.GAME_STATE.spins <= 0) return showToast("Chipta qolmadi!");
  window.GAME_STATE.spins -= 1;
  const prizes = window.GAME_STATE.barabanPrizes;
  const won = prizes[Math.floor(Math.random() * prizes.length)];
  if (won.type === "hearts") window.GAME_STATE.hearts += won.value;
  if (won.type === "spins") window.GAME_STATE.spins += won.value;
  if (won.type === "bon") {
    const me = window.GAME_STATE.players.find(p => p.id === window.GAME_STATE.currentUserId);
    if (me) me.bon += won.value;
  }
  scheduleSaveState();
  updateSubtitle();
  addChatMessage("Baraban", `🎉 Yutuq: ${won.label}!`, "system");
  showToast(`Yutdingiz: ${won.label}`);
  openBarabanModal();
}

function openRatingModal() {
  const modal = document.getElementById("feature-modal");
  const sorted = [...window.GAME_STATE.players].sort((a, b) => b.hearts - a.hearts);
  modal.innerHTML = `
    <div class="modal-card">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base">🏆 Kunlik Reyting</h3>
        <button type="button" data-action="close-modals" class="text-slate-400">✕</button>
      </div>
      <div class="space-y-2">
        ${sorted.map((p, idx) => `
          <div class="flex items-center justify-between bg-white/5 rounded-xl p-2">
            <div class="flex items-center gap-2">
              <span class="font-bold text-xs w-5">${idx + 1}.</span>
              <img src="${escapeHtml(p.avatar)}" class="w-8 h-8 rounded-full">
              <span class="text-xs font-semibold">${escapeHtml(p.name)}</span>
            </div>
            <span class="text-xs text-pink-300 font-bold">♥️ ${p.hearts}</span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

function openSettingsModal() {
  const modal = document.getElementById("feature-modal");
  modal.innerHTML = `
    <div class="modal-card">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base">⚙️ Nastorka</h3>
        <button type="button" data-action="close-modals" class="text-slate-400">✕</button>
      </div>
      <div class="space-y-2 text-xs">
        <button type="button" data-action="reset-local" class="w-full py-2.5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 font-bold">Lokal ma'lumotlarni tozalash</button>
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

function openMenuModal() {
  const modal = document.getElementById("feature-modal");
  modal.innerHTML = `
    <div class="modal-card">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base">☰ Menyu</h3>
        <button type="button" data-action="close-modals" class="text-slate-400">✕</button>
      </div>
      <div class="grid grid-cols-2 gap-2 text-xs font-bold">
        <button type="button" data-action="open-rating" class="p-3 rounded-xl bg-white/10">🏆 Reyting</button>
        <button type="button" data-action="open-bon" class="p-3 rounded-xl bg-white/10">🎁 Bon olish</button>
        <button type="button" data-action="open-baraban" class="p-3 rounded-xl bg-white/10">🎡 Baraban</button>
        <button type="button" data-action="open-yt" class="p-3 rounded-xl bg-white/10">🎵 Muzika YT</button>
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

window.closeAllModals = closeAllModals;
window.openProfileModal = openProfileModal;
window.openBarabanModal = openBarabanModal;
window.spinBaraban = spinBaraban;
window.openRatingModal = openRatingModal;
window.openSettingsModal = openSettingsModal;
window.openMenuModal = openMenuModal;
