"use strict";
// === Onlayn presence kuzatuvi (js/03-stol/presence.js) ===
// Haqiqiy onlayn holat js/18-onlayn/onlayn-ulanish.js (Supabase Presence) orqali ishlaydi.

const _SAFE_PRESENCE_KEY = (typeof PRESENCE_STORAGE_KEY !== "undefined" && PRESENCE_STORAGE_KEY)
    ? PRESENCE_STORAGE_KEY
    : "shisha_presence_store_v1";

function getPresenceStore() {
    try { return JSON.parse(localStorage.getItem(_SAFE_PRESENCE_KEY) || "{}"); } catch (_) { return {}; }
}

function savePresenceStore(store) {
    try { localStorage.setItem(_SAFE_PRESENCE_KEY, JSON.stringify(store)); } catch (_) {}
}

function markPlayerActive(nameOrId) {
    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.heartbeat();
        return;
    }
    if (!nameOrId) return;
    const store = getPresenceStore();
    store[String(nameOrId)] = { lastSeen: Date.now(), pendingExitAt: null };
    savePresenceStore(store);
}

function handleExplicitExit(nameOrId) {
    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.leave();
        return;
    }
    if (!nameOrId) return;
    const store = getPresenceStore();
    if (!store[String(nameOrId)]) store[String(nameOrId)] = {};
    store[String(nameOrId)].pendingExitAt = Date.now();
    store[String(nameOrId)].lastSeen = Date.now();
    savePresenceStore(store);
}

function checkExpiredPresence() {
    if (document.hidden) return;
    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
        // Agar so'nggi 5 soniyada yangilangan bo'lsa ortiqcha so'rov yubormaymiz
        const lastAt = typeof window.ShishaOnline.getLastRefreshAt === "function"
            ? Number(window.ShishaOnline.getLastRefreshAt()) || 0
            : 0;
        if (Date.now() - lastAt < 5000) return;
        const activeT = (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.activeTable)
            || (window.GAME_STATE && window.GAME_STATE.activeTable)
            || 1;
        window.ShishaOnline.refreshTablePlayers(activeT);
        window.ShishaOnline.refreshAllOnline();
    }
}

// Soxta statistika oshiruvchi taymer o'chirildi (faqat real o'yin harakatlari yoziladi!)
let _autoStatsTimer = null;
function restartAutoStatsTimer() {
    if (_autoStatsTimer) { clearInterval(_autoStatsTimer); _autoStatsTimer = null; }
}
