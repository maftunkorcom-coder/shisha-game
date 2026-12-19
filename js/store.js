// js/store.js
const STORAGE_KEY = "shisha_game_state_v1";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text));
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

function loadGameState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  const cfg = window.GAME_CONFIG;
  return {
    config: deepClone(cfg.DEFAULT_CONFIG),
    players: deepClone(cfg.DEFAULT_PLAYERS),
    messages: deepClone(cfg.DEFAULT_MESSAGES),
    barabanPrizes: deepClone(cfg.DEFAULT_BARABAN_PRIZES),
    spins: cfg.DEFAULT_CONFIG.startingSpins,
    hearts: cfg.DEFAULT_CONFIG.startingHearts,
    currentUserId: 1,
    isAdminUnlocked: false,
    lastFridayClaim: null,
    ytFavorites: [],
    ytHistory: []
  };
}

let GAME_STATE = loadGameState();

function saveGameStateNow() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(GAME_STATE));
  } catch (e) {}
}

let _saveTimer = null;
function scheduleSaveState() {
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(saveGameStateNow, 150);
}

function showToast(msg) {
  const box = document.getElementById("toast-box");
  if (!box) return;
  box.textContent = msg;
  box.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => box.classList.add("hidden"), 2500);
}

window.GAME_STATE = GAME_STATE;
window.escapeHtml = escapeHtml;
window.sha256Hex = sha256Hex;
window.saveGameStateNow = saveGameStateNow;
window.scheduleSaveState = scheduleSaveState;
window.showToast = showToast;
