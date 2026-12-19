// js/admin.js
function openAdminPinModal() {
  if (window.GAME_STATE.isAdminUnlocked) return openAdminPanel();
  const modal = document.getElementById("admin-pin-modal");
  modal.innerHTML = `
    <div class="modal-card text-center">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base">🛡 Admin PIN</h3>
        <button type="button" data-action="close-modals" class="text-slate-400">✕</button>
      </div>
      <input id="admin-pin-input" type="password" inputmode="numeric" maxlength="8" placeholder="PIN kiriting" class="w-full text-center tracking-widest bg-white/10 border border-white/20 rounded-xl p-3 text-white mb-3 outline-none">
      <button type="button" data-action="submit-admin-pin" class="w-full py-2.5 rounded-xl bg-yellow-500 text-slate-950 font-bold text-sm">Kirish</button>
    </div>
  `;
  modal.classList.remove("hidden");
}

async function submitAdminPin() {
  const inp = document.getElementById("admin-pin-input");
  if (!inp) return;
  const hash = await sha256Hex(inp.value.trim());
  if (hash === window.GAME_STATE.config.adminPinHash) {
    window.GAME_STATE.isAdminUnlocked = true;
    scheduleSaveState();
    updateSubtitle();
    closeAllModals();
    showToast("Admin panel ochildi (ID 1)");
    openAdminPanel();
  } else {
    showToast("PIN noto'g'ri!");
  }
}

function openAdminPanel() {
  const modal = document.getElementById("feature-modal");
  const cfg = window.GAME_STATE.config;
  modal.innerHTML = `
    <div class="modal-card">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base text-yellow-300">🛡 Admin Panel (ID 1)</h3>
        <button type="button" data-action="close-modals" class="text-slate-400">✕</button>
      </div>
      <div class="space-y-2 text-xs">
        <div class="bg-white/5 p-2.5 rounded-xl">Stol raqami: <b>#${cfg.tableNumber}</b></div>
        <div class="bg-white/5 p-2.5 rounded-xl">O'yinchilar soni: <b>${window.GAME_STATE.players.length}</b></div>
        <button type="button" data-action="admin-add-spins" class="w-full py-2 rounded-xl bg-emerald-600 font-bold">+5 Baraban chiptasi qo'shish</button>
        <button type="button" data-action="admin-lock" class="w-full py-2 rounded-xl bg-slate-700 font-bold">Panelni qulflash</button>
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

window.openAdminPinModal = openAdminPinModal;
window.submitAdminPin = submitAdminPin;
window.openAdminPanel = openAdminPanel;
