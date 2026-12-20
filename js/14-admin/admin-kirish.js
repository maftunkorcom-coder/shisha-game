"use strict";
// === Yashirin PIN orqali Admin kirish va chiqish ===
        // === YASHIRIN ADMIN KIRISH (oddiy o'yinchilarga UMUMAN ko'rinmaydi) ===
        const PIN_LOCK_KEY = "shisha_v19_pin_lock";
        function loadPinLockState() {
            try {
                const raw = localStorage.getItem(PIN_LOCK_KEY);
                if (!raw) return;
                const d = JSON.parse(raw);
                if (d && typeof d === "object") {
                    GAME_STATE.adminPinFailCount = Math.max(0, Number(d.fail) || 0);
                    GAME_STATE.adminPinLockUntil = Math.max(0, Number(d.until) || 0);
                }
            } catch (_) {}
        }
        function savePinLockState() {
            try {
                localStorage.setItem(PIN_LOCK_KEY, JSON.stringify({
                    fail: GAME_STATE.adminPinFailCount,
                    until: GAME_STATE.adminPinLockUntil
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
            return Number(GAME_STATE.currentUser.pid) === 1;
        }

        function openAdminPinModal() {
            if (!isAdminIdentityAllowed()) {
                return;
            }
            if (GAME_STATE.isAdmin) {
                openNavModal("admin");
                return;
            }
            loadPinLockState();
            const m = document.getElementById("admin-pin-modal");
            const inp = document.getElementById("admin-pin-input");
            const err = document.getElementById("admin-pin-error");
            if (err) { err.textContent = ""; err.classList.add("hidden"); }
            if (inp) inp.value = "";
            if (m) m.classList.remove("hidden");
            setTimeout(() => { if (inp) inp.focus(); }, 60);
        }

        function closeAdminPinModal() {
            const m = document.getElementById("admin-pin-modal");
            if (m) m.classList.add("hidden");
        }

        function verifyAdminPin(pinRaw) {
            const hash = sha256Hex(ADMIN_SALT + String(pinRaw || "").trim());
            return hash === GAME_CONFIG.adminPinHash;
        }

        function submitAdminPin(event) {
            event.preventDefault();
            if (!isAdminIdentityAllowed()) {
                closeAdminPinModal();
                return;
            }
            loadPinLockState();
            const inp = document.getElementById("admin-pin-input");
            const err = document.getElementById("admin-pin-error");
            if (!inp || !err) return;
            const now = Date.now();
            if (now < GAME_STATE.adminPinLockUntil) {
                const sec = Math.ceil((GAME_STATE.adminPinLockUntil - now) / 1000);
                err.textContent = `Ko'p xato urinish. ${sec} soniya kuting.`;
                err.classList.remove("hidden");
                return;
            }
            const val = inp.value.trim();
            if (!val) return;
            if (verifyAdminPin(val)) {
                GAME_STATE.isAdmin = true;
                GAME_STATE.adminPinFailCount = 0;
                GAME_STATE.adminPinLockUntil = 0;
                savePinLockState();
                closeAdminPinModal();
                renderTopNav();
                applyGlobalConfigUI();
                showToast("🛡 ID 1 Admin rejimi yoqildi");
                openNavModal("admin");
            } else {
                GAME_STATE.adminPinFailCount += 1;
                inp.value = "";
                if (GAME_STATE.adminPinFailCount >= 5) {
                    GAME_STATE.adminPinLockUntil = now + 30000;
                    GAME_STATE.adminPinFailCount = 0;
                    err.textContent = "5 marta xato! 30 soniyaga bloklandi.";
                } else {
                    err.textContent = `PIN noto'g'ri (${GAME_STATE.adminPinFailCount}/5)`;
                }
                savePinLockState();
                err.classList.remove("hidden");
            }
        }

        function logoutAdminMode() {
            GAME_STATE.isAdmin = false;
            closeFeatureModal();
            closeProfileModal();
            renderTopNav();
            applyGlobalConfigUI();
            showToast("O'yinchi rejimiga qaytildi");
        }

