"use strict";
// === initShishaGame va DOMContentLoaded ishga tushirish ===
        // === INIT ===
        function initShishaGame() {
            loadGameState();
            loadPinLockState();
            chatMessages = initialMessages.slice();
            renderTopNav();
            renderPlayers();
            renderChat();
            applyGlobalConfigUI();
            syncKlipVisibilityUI();
            if (window.ShishaOnline && typeof window.ShishaOnline.init === "function") {
                window.ShishaOnline.init();
            } else {
                markPlayerActive(GAME_STATE.currentUser.name);
            }

            // Yashirin Admin trigger #1: #section-subtitle ga 5 marta tez bosish
            const sub = document.getElementById("section-subtitle");
            if (sub) {
                sub.addEventListener("click", (e) => {
                    if (e.target.closest("#admin-active-pill")) return;
                    GAME_STATE._subTapCount += 1;
                    clearTimeout(GAME_STATE._subTapTimer);
                    GAME_STATE._subTapTimer = setTimeout(() => { GAME_STATE._subTapCount = 0; }, 2200);
                    if (GAME_STATE._subTapCount >= 5) {
                        GAME_STATE._subTapCount = 0;
                        openAdminPinModal();
                    }
                });
            }

            // Yashirin Admin trigger #2: Ctrl+Shift+A (desktop)
            document.addEventListener("keydown", (e) => {
                if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
                    e.preventDefault();
                    openAdminPinModal();
                } else if (e.key === "Escape") {
                    closeAdminPinModal();
                } else if ((e.key === "Enter" || e.key === " ") && e.target && e.target.classList && e.target.classList.contains("sm-card")) {
                    e.preventDefault();
                    e.target.click();
                }
            });

            // Admin PIN form
            const pinForm = document.getElementById("admin-pin-form");
            if (pinForm) pinForm.addEventListener("submit", submitAdminPin);

            // Admin JSON import
            const imp = document.getElementById("admin-import-file");
            if (imp) imp.addEventListener("change", handleAdminImportFile);

            // Passive YT scroll listener
            const smBody = document.getElementById("smBody");
            if (smBody) {
                smBody.addEventListener("scroll", () => {
                    if (_ytNextToken && !_ytLoading && smBody.scrollTop + smBody.clientHeight >= smBody.scrollHeight - 100) {
                        loadYtItems(false);
                    }
                }, { passive: true });
            }

            // Tab hidden pause (batareya va CPU tejash)
            document.addEventListener("visibilitychange", () => {
                document.body.classList.toggle("tab-hidden", document.hidden);
                if (!document.hidden) {
                    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                        window.ShishaOnline.heartbeat();
                        window.ShishaOnline.refreshTablePlayers(GAME_STATE.activeTable);
                    } else {
                        markPlayerActive(GAME_STATE.currentUser.name);
                        checkExpiredPresence();
                    }
                } else {
                    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                        window.ShishaOnline.leave();
                    } else {
                        handleExplicitExit(GAME_STATE.currentUser.name);
                    }
                    saveGameStateNow();
                }
            });

            const onExitCleanup = () => {
                if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                    window.ShishaOnline.leave();
                } else {
                    handleExplicitExit(GAME_STATE.currentUser.name);
                }
                saveGameStateNow();
            };
            window.addEventListener("pagehide", onExitCleanup);
            window.addEventListener("beforeunload", onExitCleanup);

            setInterval(checkExpiredPresence, 60000);
        }

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", initShishaGame);
        } else {
            initShishaGame();
        }

