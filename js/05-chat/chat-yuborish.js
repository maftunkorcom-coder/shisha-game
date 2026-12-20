"use strict";
// === Chat xabar yuborish, yashirin /admin buyrug'i, openAdminDM, switchTable ===
        // === CHAT YUBORISH + YASHIRIN /admin BUYRUQ INTERCEPTORI ===
        function sendMessage(event) {
            event.preventDefault();
            const input = document.getElementById("chat-input");
            if (!input) return;
            const rawText = input.value.trim();
            if (!rawText) return;

            // YASHIRIN ADMIN KIRISH BUYRUG'I (chatga yozilmaydi!)
            if (rawText.toLowerCase() === "/admin") {
                input.value = "";
                openAdminPinModal();
                return;
            }
            if (rawText.toLowerCase() === "/logout" && GAME_STATE.isAdmin) {
                input.value = "";
                logoutAdminMode();
                return;
            }

            const now = Date.now();
            const cd = Math.max(0, Number(GAME_CONFIG.chatCooldownMs) || 1200);
            if (now - GAME_STATE.lastChatSentAt < cd) {
                showToast("Biroz kutib yozing...");
                return;
            }
            GAME_STATE.lastChatSentAt = now;
            const maxLen = Math.max(10, Number(GAME_CONFIG.chatMaxLength) || 100);
            const cleanText = rawText.slice(0, maxLen);
            const match = cleanText.match(/^@([^\s]+)\s+(.+)$/);
            const target = match ? match[1] : null;
            const msgBody = match ? match[2] : cleanText;

            addChatMessage({
                sender: GAME_STATE.currentUser.name,
                emoji: GAME_STATE.currentUser.emoji,
                color: GAME_STATE.currentUser.color,
                target,
                text: msgBody
            });
            input.value = "";
        }

        function openAdminDM(hearts, price, bonusText) {
            const amtText = formatBonNum(Number(hearts) || 0) + " bon" + (bonusText ? " (" + bonusText + ")" : "");
            if (window.BonManager && typeof window.BonManager.openContactModal === "function") {
                window.BonManager.openContactModal(
                    "Bon paket sotib olish",
                    amtText + " paketini olish uchun " + (window.BonManager.getAdminId ? window.BonManager.getAdminId() : "ID 1") + " bilan bog'laning.",
                    window.BonManager.getAdminId ? window.BonManager.getAdminId() : "ID 1",
                    window.BonManager.getAdminUrl ? window.BonManager.getAdminUrl() : ""
                );
                return;
            }
            const url = isSafeHttpUrl(GAME_CONFIG.adminTelegramUrl) ? GAME_CONFIG.adminTelegramUrl : "";
            if (!url) { showToast("Admin Telegram manzili hali sozlanmagan"); return; }
            window.open(url, "_blank", "noopener,noreferrer");
        }

        function closeProfileModal() {
            const modal = document.getElementById("profile-modal");
            if (modal) modal.classList.add("hidden");
            closeBioEditor();
        }

        function closeFeatureModal() {
            const modal = document.getElementById("feature-modal");
            if (modal) modal.classList.add("hidden");
            clearTimeout(GAME_STATE.barabanHideTimer);
        }

        function switchTable(num) {
            GAME_STATE.activeTable = Math.max(1, Math.min(99, Number(num) || 7));
            renderTopNav();
            scheduleSaveState();
            closeFeatureModal();
            showToast(`Stol #${GAME_STATE.activeTable} ga o'tdingiz`);
        }

