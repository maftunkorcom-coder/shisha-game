"use strict";
// === Klip video/kasseta overlay, zoom va burchak doki ===
        // === KLIP OVERLAY (HTML/CSS bilan 100% mos) ===
        function syncKlipVisibilityUI() {
            const card = document.getElementById("klip-overlay-card");
            const dock = document.getElementById("klip-corner-dock");
            const videoView = document.getElementById("klip-video-view");
            const cassetteView = document.getElementById("klip-cassette-view");
            const senderAvatar = document.getElementById("klip-sender-avatar");
            const senderName = document.getElementById("klip-sender-name");
            const zoomBtn = document.getElementById("klip-zoom-btn");
            const eq = document.getElementById("equalizer");
            const videoIcon = document.getElementById("klip-icon");
            const cassSender = document.getElementById("klip-cassette-sender");
            const cassTrack = document.getElementById("klip-cassette-track");
            const cassIcon = document.getElementById("klip-cassette-icon");

            const active = Boolean(GAME_STATE.klipActive);
            const mode = GAME_STATE.klipMode || "video";
            const zoom = GAME_STATE.klipZoom || 1;
            const playing = Boolean(GAME_STATE.isPlayingKlip);
            const txt = GAME_STATE.activeMusicTrack || GAME_CONFIG.defaultMixTrack || "Musiqa";
            const who = GAME_STATE.activeMusicOwner || GAME_STATE.currentUser.name || "Stol";
            const senderObj = findPlayerRecord(who);

            if (senderAvatar) senderAvatar.textContent = senderObj ? (senderObj.emoji || "🎵") : "🎵";
            if (senderName) senderName.textContent = who;
            if (cassSender) cassSender.textContent = who;
            if (cassTrack) cassTrack.textContent = txt;
            if (zoomBtn) zoomBtn.textContent = zoom === 1 ? "X2" : (zoom === 2 ? "X3" : "X1");
            if (eq) eq.classList.toggle("playing", active && playing);
            if (cassetteView) cassetteView.classList.toggle("playing", active && playing);
            if (videoIcon) videoIcon.textContent = playing ? "⏸" : "▶";
            if (cassIcon) cassIcon.textContent = playing ? "⏸" : "▶";

            if (!active || mode === "dock") {
                if (card) {
                    card.classList.add("hidden");
                    card.classList.remove("zoom-2x", "zoom-3x");
                }
                if (dock) dock.classList.remove("hidden");
                return;
            }

            if (dock) dock.classList.add("hidden");
            if (card) {
                card.classList.remove("hidden");
                card.classList.toggle("zoom-2x", zoom === 2);
                card.classList.toggle("zoom-3x", zoom === 3);
            }
            const isCassette = mode === "cassette";
            if (videoView) videoView.classList.toggle("hidden", isCassette);
            if (cassetteView) cassetteView.classList.toggle("hidden", !isCassette);
        }

        function cycleKlipZoom() {
            if (!GAME_STATE.klipActive || GAME_STATE.klipMode === "dock") {
                GAME_STATE.klipActive = true;
                GAME_STATE.klipMode = "video";
                GAME_STATE.klipZoom = 1;
            } else {
                GAME_STATE.klipZoom = GAME_STATE.klipZoom === 1 ? 2 : (GAME_STATE.klipZoom === 2 ? 3 : 1);
            }
            syncKlipVisibilityUI();
        }

        function minimizeKlipToDock() {
            GAME_STATE.klipActive = true;
            GAME_STATE.klipMode = "dock";
            GAME_STATE.klipZoom = 1;
            syncKlipVisibilityUI();
        }

        function triggerKlipBroadcast(trackName, senderName, mode = "video") {
            const cleanTrack = String(trackName || "").trim() || GAME_CONFIG.defaultMixTrack;
            const cleanSender = String(senderName || "").trim() || GAME_STATE.currentUser.name;
            GAME_STATE.activeMusicTrack = cleanTrack;
            GAME_STATE.activeMusicOwner = cleanSender;
            GAME_STATE.isPlayingKlip = true;
            GAME_STATE.klipActive = true;
            GAME_STATE.klipMode = mode === "cassette" ? "cassette" : "video";
            GAME_STATE.klipZoom = 1;
            syncKlipVisibilityUI();
        }

        function toggleKlip() {
            if (!GAME_STATE.klipActive) {
                triggerKlipBroadcast(GAME_CONFIG.defaultMixTrack, GAME_CONFIG.defaultMixSender, "cassette");
                return;
            }
            if (GAME_STATE.klipMode === "dock") {
                GAME_STATE.klipMode = "video";
                GAME_STATE.isPlayingKlip = true;
                syncKlipVisibilityUI();
                return;
            }
            GAME_STATE.isPlayingKlip = !GAME_STATE.isPlayingKlip;
            syncKlipVisibilityUI();
        }

