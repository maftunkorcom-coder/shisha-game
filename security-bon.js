// js/security-bon.js
function initSecurityAndBonModule() {
  const sec = window.GAME_CONFIG.SECURITY_CONFIG;
  if (sec.REQUIRE_TELEGRAM) {
    const isTg = !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData);
    const gate = document.getElementById("tg-only-gate");
    if (!isTg && gate) {
      gate.innerHTML = `<h2 class="text-lg font-bold text-pink-400 mb-2">Faqat Telegram orqali!</h2><p class="text-xs text-slate-300">Iltimos, o'yinni @JmSpinGameBot ichidan oching.</p>`;
      gate.classList.remove("hidden");
    }
  }
}

function claimFriday() {
  const now = new Date();
  const isFriday = now.getDay() === 5;
  const todayKey = now.toISOString().slice(0, 10);
  if (!isFriday) {
    showToast("Juma bonusi faqat juma kuni olinadi!");
    return false;
  }
  if (window.GAME_STATE.lastFridayClaim === todayKey) {
    showToast("Bugungi juma bonusi allaqachon olingan!");
    return false;
  }
  const reward = window.GAME_STATE.config.fridayBonReward || 150;
  const me = window.GAME_STATE.players.find(p => p.id === window.GAME_STATE.currentUserId);
  if (me) me.bon = (me.bon || 0) + reward;
  window.GAME_STATE.lastFridayClaim = todayKey;
  saveGameStateNow();
  updateSubtitle();
  addChatMessage("Bon", `🎁 Juma bonusi olindi: +${reward} Bon!`, "system");
  showToast(`+${reward} Bon qo'shildi!`);
  return true;
}

function openBonModal() {
  const modal = document.getElementById("feature-modal");
  const pkgs = window.GAME_CONFIG.DEFAULT_PACKAGES;
  const me = window.GAME_STATE.players.find(p => p.id === window.GAME_STATE.currentUserId) || { bon: 0 };
  modal.innerHTML = `
    <div class="modal-card">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base">🎁 Bon olish</h3>
        <button type="button" data-action="close-modals" class="text-slate-400">✕</button>
      </div>
      <div class="bg-white/5 rounded-xl p-2.5 text-xs mb-3 flex items-center justify-between">
        <span>Balansingiz:</span>
        <b class="text-yellow-300">💎 ${me.bon} Bon</b>
      </div>
      <button type="button" data-action="claim-friday" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 font-bold text-xs mb-3">🎉 Juma bonusini olish (+${window.GAME_STATE.config.fridayBonReward} Bon)</button>
      <div class="space-y-2">
        ${pkgs.map(pk => `
          <div class="flex items-center justify-between bg-white/5 rounded-xl p-2.5 text-xs">
            <div>
              <div class="font-bold">${escapeHtml(pk.name)}</div>
              <div class="text-[10px] text-slate-400">${escapeHtml(pk.priceText)}</div>
            </div>
            <button type="button" data-action="buy-bon-info" data-name="${escapeHtml(pk.name)}" class="px-3 py-1.5 rounded-lg bg-pink-600 font-bold">Olish</button>
          </div>
        `).join("")}
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

window.BonManager = { claimFriday, openBonModal };
window.initSecurityAndBonModule = initSecurityAndBonModule;
window.claimFriday = claimFriday;
window.openBonModal = openBonModal;
