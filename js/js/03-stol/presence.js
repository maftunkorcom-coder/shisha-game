"use strict";
// === Onlayn presence kuzatuvi va auto-stats taymer ===
        // === PRESENCE ===
        function getPresenceStore() {
            try { return JSON.parse(localStorage.getItem(PRESENCE_STORAGE_KEY) || "{}"); } catch (_) { return {}; }
        }
        function savePresenceStore(store) {
            try { localStorage.setItem(PRESENCE_STORAGE_KEY, JSON.stringify(store)); } catch (_) {}
        }
        function markPlayerActive(name) {
            if (!name) return;
            const store = getPresenceStore();
            store[name] = { lastSeen: Date.now(), pendingExitAt: null };
            savePresenceStore(store);
        }
        function handleExplicitExit(name) {
            if (!name) return;
            const store = getPresenceStore();
            if (!store[name]) store[name] = {};
            store[name].pendingExitAt = Date.now();
            store[name].lastSeen = Date.now();
            savePresenceStore(store);
        }
        function checkExpiredPresence() {
            if (document.hidden) return;
            const graceMs = Math.max(1, Number(GAME_CONFIG.presenceGraceMin) || 10) * 60 * 1000;
            const store = getPresenceStore();
            const now = Date.now();
            let changed = false;
            players.slice().forEach(p => {
                const entry = store[p.name];
                if (entry && entry.pendingExitAt && now - entry.pendingExitAt >= graceMs) {
                    const idx = players.findIndex(x => x.name === p.name);
                    if (idx !== -1 && Number(players[idx].pid) !== 1) {
                        players.splice(idx, 1);
                        addChatMessage({ text: `👋 ${p.name} chiqib ketdi.`, isSystem: true });
                        changed = true;
                    }
                    delete store[p.name];
                }
            });
            if (changed) {
                savePresenceStore(store);
                renderPlayers();
                if (players.length === 0) resetChatOnEmptyTable();
            }
        }


        // === AUTO-STATS TIMER (tab yashirin bo'lsa to'xtaydi!) ===
        let _autoStatsTimer = null;
        function restartAutoStatsTimer() {
            if (_autoStatsTimer) { clearInterval(_autoStatsTimer); _autoStatsTimer = null; }
            if (!GAME_CONFIG.autoStatsEnabled) return;
            const ms = Math.max(5, Number(GAME_CONFIG.autoStatsIntervalSec) || 25) * 1000;
            _autoStatsTimer = setInterval(() => {
                if (document.hidden || !players.length) return;
                const p = players[Math.floor(Math.random() * players.length)];
                if (!p || !p.stsMetrics) return;
                const keys = ["kiss", "music", "smile", "kick"];
                const k = keys[Math.floor(Math.random() * keys.length)];
                p.stsMetrics[k] = (Number(p.stsMetrics[k]) || 0) + 1;
                const pm = document.getElementById("profile-modal");
                if (pm && !pm.classList.contains("hidden") && GAME_STATE.activeProfileName === p.name) {
                    renderStatusFourMetrics(p);
                }
            }, ms);
        }

