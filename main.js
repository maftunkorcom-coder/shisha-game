// js/main.js
function initShishaGame() {
  initSecurityAndBonModule();
  renderTopNav();
  renderPlayers();
  renderChat();

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === "close-modals") closeAllModals();
    else if (action === "open-menu") openMenuModal();
    else if (action === "open-bon") openBonModal();
    else if (action === "open-baraban") openBarabanModal();
    else if (action === "spin-baraban") spinBaraban();
    else if (action === "open-yt") openYtMusicModal();
    else if (action === "open-rating") openRatingModal();
    else if (action === "open-settings") openSettingsModal();
    else if (action === "open-admin-pin") openAdminPinModal();
    else if (action === "open-admin-panel") openAdminPanel();
    else if (action === "submit-admin-pin") submitAdminPin();
    else if (action === "claim-friday") claimFriday();
    else if (action === "open-profile") openProfileModal(btn.dataset.playerId);
    else if (action === "kiss-player") {
      addChatMessage("O'yin", `💋 ${btn.dataset.name} ga o'pich yuborildi!`, "system");
      closeAllModals();
    } else if (action === "reject-player") {
      addChatMessage("O'yin", `✋ ${btn.dataset.name} rad etildi.`, "system");
      closeAllModals();
    } else if (action === "play-yt") {
      addChatMessage("Muzika", `🎵 Ijro etilmoqda: ${btn.dataset.title}`, "system");
      showToast(`Ijro: ${btn.dataset.title}`);
      closeAllModals();
    } else if (action === "buy-bon-info") {
      showToast(`${btn.dataset.name} uchun admin bilan bog'laning`);
    } else if (action === "admin-add-spins") {
      window.GAME_STATE.spins += 5;
      scheduleSaveState();
      updateSubtitle();
      showToast("+5 chipta qo'shildi");
    } else if (action === "admin-lock") {
      window.GAME_STATE.isAdminUnlocked = false;
      scheduleSaveState();
      updateSubtitle();
      closeAllModals();
    } else if (action === "reset-local") {
      localStorage.removeItem("shisha_game_state_v1");
      location.reload();
    }
  });

  window.addEventListener("beforeunload", saveGameStateNow);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initShishaGame);
} else {
  initShishaGame();
}
