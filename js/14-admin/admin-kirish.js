"use strict";
// === Yashirin PIN orqali Admin kirish va chiqish (100% tekshirilgan versiya) ===
const PIN_LOCK_KEY = "shisha_v19_pin_lock";
const ADMIN_CFG_PIN_KEY = "shisha_v19_admin_pin_hash";

function _akGetState() {
  if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
  return window.GAME_STATE || (window.GAME_STATE = {
    isAdmin: false,
    adminPinFailCount: 0,
    adminPinLockUntil: 0,
    currentUser: { pid: 0, name: "O'yinchi" }
  });
}

function _akGetConfig() {
  if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) return GAME_CONFIG;
  return window.GAME_CONFIG || (window.GAME_CONFIG = {});
}

function _akToast(msg) {
  if (typeof window.showToast === "function") {
    try { window.showToast(msg); return; } catch (_) {}
  }
  if (typeof showToast === "function") {
    try { showToast(msg); return; } catch (_) {}
  }
}

// Standart UTF-8 SHA-256 (global sha256Hex topilmasa ishlaydi)
function _akSha256Fallback(str) {
  const bytes = typeof TextEncoder !== "undefined" ? Array.from(new TextEncoder().encode(String(str))) :
    Array.from(unescape(encodeURIComponent(String(str))), ch => ch.charCodeAt(0));
  const words = [];
  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] = (words[i >> 2] || 0) | ((bytes[i] & 0xff) << (24 - (i % 4) * 8));
  }
  const bitLen = bytes.length * 8;
  words[bitLen >> 5] = (words[bitLen >> 5] || 0) | (0x80 << (24 - (bitLen % 32)));
  words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;

  const K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  let H0 = 0x6a09e667, H1 = 0xbb67ae85, H2 = 0x3c6ef372, H3 = 0xa54ff53a,
      H4 = 0x510e527f, H5 = 0x9b05688c, H6 = 0x1f83d9ab, H7 = 0x5be0cd19;
  const W = new Array(64);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < words.length; i += 16) {
    for (let t = 0; t < 16; t++) W[t] = words[i + t] | 0;
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
      const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
    }
    let a = H0, b = H1, c = H2, d = H3, e = H4, f = H5, g = H6, h = H7;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ ((~e) & g);
      const temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    H0 = (H0 + a) | 0; H1 = (H1 + b) | 0; H2 = (H2 + c) | 0; H3 = (H3 + d) | 0;
    H4 = (H4 + e) | 0; H5 = (H5 + f) | 0; H6 = (H6 + g) | 0; H7 = (H7 + h) | 0;
  }
  const hex = n => ((n >>> 0).toString(16)).padStart(8, "0");
  return hex(H0) + hex(H1) + hex(H2) + hex(H3) + hex(H4) + hex(H5) + hex(H6) + hex(H7);
}

function hashAdminPin(pinRaw) {
  const salt = (typeof ADMIN_SALT !== "undefined" ? String(ADMIN_SALT) : (window.ADMIN_SALT ? String(window.ADMIN_SALT) : ""));
  const input = salt + String(pinRaw || "").trim();
  if (typeof sha256Hex === "function") return sha256Hex(input);
  if (typeof window.sha256Hex === "function") return window.sha256Hex(input);
  return _akSha256Fallback(input);
}

function _akGetSavedPinHash() {
  const cfg = _akGetConfig();
  try {
    const saved = localStorage.getItem(ADMIN_CFG_PIN_KEY);
    if (saved && /^[a-f0-9]{64}$/i.test(saved.trim())) return saved.trim().toLowerCase();
  } catch (_) {}
  return String(cfg.adminPinHash || "").trim().toLowerCase();
}

function loadPinLockState() {
  const gs = _akGetState();
  try {
    const raw = localStorage.getItem(PIN_LOCK_KEY);
    if (!raw) {
      gs.adminPinFailCount = Math.max(0, Number(gs.adminPinFailCount) || 0);
      gs.adminPinLockUntil = Math.max(0, Number(gs.adminPinLockUntil) || 0);
      return;
    }
    const d = JSON.parse(raw);
    if (d && typeof d === "object") {
      gs.adminPinFailCount = Math.max(0, Number(d.fail) || 0);
      gs.adminPinLockUntil = Math.max(0, Number(d.until) || 0);
    }
  } catch (_) {}
}

function savePinLockState() {
  const gs = _akGetState();
  try {
    localStorage.setItem(PIN_LOCK_KEY, JSON.stringify({
      fail: Math.max(0, Number(gs.adminPinFailCount) || 0),
      until: Math.max(0, Number(gs.adminPinLockUntil) || 0)
    }));
  } catch (_) {}
}

function isAdminIdentityAllowed() {
  const allowList = (typeof SECURITY_CONFIG !== "undefined" && Array.isArray(SECURITY_CONFIG.ALLOWED_ADMIN_TG_IDS))
    ? SECURITY_CONFIG.ALLOWED_ADMIN_TG_IDS.map(String).filter(Boolean)
    : [];
  const tg = window.Telegram && window.Telegram.WebApp;
  const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
  if (allowList.length > 0) {
    if (!tg || !tg.initData || !tgUser) return false;
    return allowList.includes(String(tgUser.id));
  }
  const gs = _akGetState();
  const u = gs.currentUser || {};
  return Number(u.pid) === 1 || u.id === "admin-1" || u.role === "admin" || gs.isAdmin === true;
}

function _akOpenAdminPanelModal() {
  const modal = document.getElementById("feature-modal");
  const title = document.getElementById("feature-modal-title");
  const body = document.getElementById("feature-modal-body");
  if (typeof window.openNavModal === "function") {
    try {
      window.openNavModal("admin");
      if (modal && !modal.classList.contains("hidden")) return;
    } catch (_) {}
  }
  if (typeof openNavModal === "function") {
    try {
      openNavModal("admin");
      if (modal && !modal.classList.contains("hidden")) return;
    } catch (_) {}
  }
  if (modal && body && typeof window.renderAdminPanel === "function") {
    if (title) title.textContent = "🛡 ID 1 Admin Panel";
    window.renderAdminPanel(body);
    modal.classList.remove("hidden");
  }
}

function openAdminPinModal() {
  if (!isAdminIdentityAllowed()) {
    return;
  }
  const gs = _akGetState();
  if (gs.isAdmin) {
    _akOpenAdminPanelModal();
    return;
  }
  loadPinLockState();
  const m = document.getElementById("admin-pin-modal");
  const inp = document.getElementById("admin-pin-input");
  const err = document.getElementById("admin-pin-error");
  if (err) { err.textContent = ""; err.classList.add("hidden"); }
  if (inp) inp.value = "";
  if (m) {
    m.classList.remove("hidden");
    const form = m.querySelector("form");
    if (form && !form._akBound) {
      form._akBound = true;
      form.addEventListener("submit", submitAdminPin);
    }
  }
  setTimeout(() => { if (inp) inp.focus(); }, 60);
}

function closeAdminPinModal() {
  const m = document.getElementById("admin-pin-modal");
  if (m) m.classList.add("hidden");
}

function verifyAdminPin(pinRaw) {
  const expected = _akGetSavedPinHash();
  if (!expected) return false;
  const hash = String(hashAdminPin(pinRaw) || "").toLowerCase();
  return hash === expected;
}

function submitAdminPin(event) {
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  if (!isAdminIdentityAllowed()) {
    closeAdminPinModal();
    return;
  }
  loadPinLockState();
  const gs = _akGetState();
  const inp = document.getElementById("admin-pin-input");
  const err = document.getElementById("admin-pin-error");
  if (!inp || !err) return;

  const expected = _akGetSavedPinHash();
  if (!expected) {
    err.textContent = "Admin PIN hash sozlanmagan!";
    err.classList.remove("hidden");
    return;
  }

  const now = Date.now();
  const lockUntil = Number(gs.adminPinLockUntil) || 0;
  if (now < lockUntil) {
    const sec = Math.ceil((lockUntil - now) / 1000);
    err.textContent = `Ko'p xato urinish. ${sec} soniya kuting.`;
    err.classList.remove("hidden");
    return;
  }
  const val = inp.value.trim();
  if (!val) return;
  if (verifyAdminPin(val)) {
    gs.isAdmin = true;
    gs.adminPinFailCount = 0;
    gs.adminPinLockUntil = 0;
    savePinLockState();
    closeAdminPinModal();
    if (typeof window.renderTopNav === "function") try { window.renderTopNav(); } catch (_) {}
    if (typeof window.applyGlobalConfigUI === "function") try { window.applyGlobalConfigUI(); } catch (_) {}
    _akToast("🛡 ID 1 Admin rejimi yoqildi");
    _akOpenAdminPanelModal();
  } else {
    gs.adminPinFailCount = (Number(gs.adminPinFailCount) || 0) + 1;
    inp.value = "";
    if (gs.adminPinFailCount >= 5) {
      gs.adminPinLockUntil = now + 30000;
      gs.adminPinFailCount = 0;
      err.textContent = "5 marta xato! 30 soniyaga bloklandi.";
    } else {
      err.textContent = `PIN noto'g'ri (${gs.adminPinFailCount}/5)`;
    }
    savePinLockState();
    err.classList.remove("hidden");
  }
}

function logoutAdminMode() {
  const gs = _akGetState();
  gs.isAdmin = false;
  if (typeof window.closeFeatureModal === "function") try { window.closeFeatureModal(); } catch (_) {}
  if (typeof window.closeProfileModal === "function") try { window.closeProfileModal(); } catch (_) {}
  if (typeof window.renderTopNav === "function") try { window.renderTopNav(); } catch (_) {}
  if (typeof window.applyGlobalConfigUI === "function") try { window.applyGlobalConfigUI(); } catch (_) {}
  _akToast("O'yinchi rejimiga qaytildi");
}

// Agar localStorage'da yangilangan PIN hash bo'lsa, yuklanishda GAME_CONFIG ga yozib qo'yamiz
try {
  const _savedHash = localStorage.getItem(ADMIN_CFG_PIN_KEY);
  if (_savedHash && /^[a-f0-9]{64}$/i.test(_savedHash.trim())) {
    const _cfg = _akGetConfig();
    _cfg.adminPinHash = _savedHash.trim().toLowerCase();
  }
} catch (_) {}

window.hashAdminPin = hashAdminPin;
window.loadPinLockState = loadPinLockState;
window.savePinLockState = savePinLockState;
window.isAdminIdentityAllowed = isAdminIdentityAllowed;
window.openAdminPinModal = openAdminPinModal;
window.closeAdminPinModal = closeAdminPinModal;
window.verifyAdminPin = verifyAdminPin;
window.submitAdminPin = submitAdminPin;
window.logoutAdminMode = logoutAdminMode;
