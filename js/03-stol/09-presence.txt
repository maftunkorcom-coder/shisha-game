"use strict";
// === Onlayn presence kuzatuvi (js/03-stol/presence.js) ===
// Botlar va eski lokal auto-stats taymer o'chirildi!
// Haqiqiy onlayn holat js/18-onlayn/onlayn-ulanish.js (Supabase Presence) orqali ishlaydi.

        function getPresenceStore() {
            try { return JSON.parse(localStorage.getItem(PRESENCE_STORAGE_KEY) || "{}"); } catch (_) { return {}; }
        }
        function savePresenceStore(store) {
            try { localStorage.setItem(PRESENCE_STORAGE_KEY, JSON.stringify(store)); } catch (_) {}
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
            // Onlayn rejimda muddati o'tgan o'yinchilar bazadan va Presence'dan avtomatik chiqadi!
            if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                window.ShishaOnline.refreshTablePlayers(GAME_STATE.activeTable);
                window.ShishaOnline.refreshAllOnline();
                return;
            }
        }

        // Soxta statistika oshiruvchi taymer o'chirildi (faqat real o'yin harakatlari yoziladi!)
        let _autoStatsTimer = null;
        function restartAutoStatsTimer() {
            if (_autoStatsTimer) { clearInterval(_autoStatsTimer); _autoStatsTimer = null; }
        }
