"use strict";
// === Telegram himoya qalqoni, GameSecurity va BonManager (v22 — dublikat taymer olib tashlandi) ===
(function initSecurityAndBonModule() {
    const shield = document.getElementById("tg-security-shield");
    const gate = document.getElementById("tg-only-gate");
    const contactModal = document.getElementById("sec-contact-modal");
    const confirmModal = document.getElementById("sec-confirm-modal");
    let currentContactUrl = "";
    let playerTag = "ID:" + (GAME_STATE.currentUser.pid || GAME_STATE.currentUser.id || "Yangi") + " " + (GAME_STATE.currentUser.name || "Siz");
    let hasEverFocused = document.hasFocus();
    let blurDebounce = null;
    let suppressBlurUntil = 0;

    function showShield() {
        if (!shield) return;
        _isShieldVisible = true;
        shield.style.display = "flex";
    }
    function hideShield() {
        if (!shield) return;
        if (!document.hidden) {
            _isShieldVisible = false;
            shield.style.display = "none";
        }
    }

    function isMediaOrModalActive() {
        const ae = document.activeElement;
        if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT" || ae.tagName === "IFRAME")) {
            return true;
        }
        const klip = document.getElementById("klip-overlay-card");
        if (klip && !klip.classList.contains("hidden")) return true;
        const yt = document.getElementById("smBackdrop");
        if (yt && (yt.classList.contains("open") || yt.style.display === "flex")) return true;
        return false;
    }

    // Confirm modal listeners
    document.getElementById("sec-confirm-ok-btn")?.addEventListener("click", () => {
        const cb = _safeConfirmCb;
        closeSafeConfirm();
        if (cb) cb();
    });
    document.getElementById("sec-confirm-cancel-btn")?.addEventListener("click", closeSafeConfirm);
    confirmModal?.addEventListener("click", (e) => {
        if (e.target === confirmModal) closeSafeConfirm();
    });

    // Contact modal listeners
    function openContactModal(title, body, targetId, tgUrl) {
        if (!contactModal) return;
        const tEl = document.getElementById("sec-contact-title");
        const bEl = document.getElementById("sec-contact-body");
        const idEl = document.getElementById("sec-contact-target-id");
        const tgBtn = document.getElementById("sec-open-tg-btn");
        if (tEl) tEl.textContent = title || "Bog'lanish";
        if (bEl) bEl.textContent = body || "";
        if (idEl) idEl.textContent = targetId || SECURITY_CONFIG.ADMIN_ID;
        currentContactUrl = tgUrl && isSafeHttpUrl(tgUrl) ? tgUrl : "";
        if (tgBtn) tgBtn.style.display = currentContactUrl ? "inline-flex" : "none";
        contactModal.classList.add("open");
    }
    function closeContactModal() {
        contactModal?.classList.remove("open");
    }
    document.getElementById("sec-copy-id-btn")?.addEventListener("click", () => {
        const txt = document.getElementById("sec-contact-target-id")?.textContent || SECURITY_CONFIG.ADMIN_ID;
        const legacyCopy = () => {
            try {
                const ta = document.createElement("textarea");
                ta.value = txt;
                ta.setAttribute("readonly", "");
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.focus();
                ta.select();
                const ok = document.execCommand("copy");
                document.body.removeChild(ta);
                showToast(ok ? (txt + " nusxalandi") : txt);
            } catch (_) {
                showToast(txt);
            }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(() => showToast(txt + " nusxalandi")).catch(legacyCopy);
        } else {
            legacyCopy();
        }
    });
    document.getElementById("sec-open-tg-btn")?.addEventListener("click", () => {
        if (!currentContactUrl) return;
        suppressBlurUntil = Date.now() + 2500;
        if (_tgApp && typeof _tgApp.openTelegramLink === "function" && currentContactUrl.startsWith("https://t.me/")) {
            _tgApp.openTelegramLink(currentContactUrl);
        } else {
            window.open(currentContactUrl, "_blank", "noopener,noreferrer");
        }
    });
    document.getElementById("sec-close-contact-btn")?.addEventListener("click", closeContactModal);
    contactModal?.addEventListener("click", (e) => {
        if (e.target === contactModal) closeContactModal();
    });

    // Fayl tanlash / Telegram havola paytida qalqon chiqmasligi uchun
    document.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest('input[type="file"], label, [data-action="adm-import-json"], iframe, .klip-overlay-card, #smBackdrop')) {
            suppressBlurUntil = Date.now() + 4000;
        }
    }, true);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            if (typeof saveBonState === "function") saveBonState();
            showShield();
        } else {
            hideShield();
        }
    });
    window.addEventListener("focus", () => {
        hasEverFocused = true;
        clearTimeout(blurDebounce);
        hideShield();
    });
    window.addEventListener("blur", () => {
        if (!hasEverFocused) return;
        if (Date.now() < suppressBlurUntil) return;
        if (isMediaOrModalActive()) return;
        clearTimeout(blurDebounce);
        blurDebounce = setTimeout(() => {
            if (!document.hasFocus() && Date.now() >= suppressBlurUntil && !isMediaOrModalActive()) {
                showShield();
            }
        }, 450);
    });
    window.addEventListener("pagehide", () => {
        if (typeof saveBonState === "function") saveBonState();
    });
    shield?.addEventListener("click", hideShield);

    // Nusxalash / o'ng tugma / skrinshot tugmalari himoyasi
    const isEditable = (el) => el && el.closest && el.closest('input, textarea, select, [contenteditable="true"], .allow-copy');
    document.addEventListener("contextmenu", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
    document.addEventListener("dragstart", (e) => { if (e.target && (e.target.tagName === "IMG" || e.target.tagName === "SVG")) e.preventDefault(); });
    document.addEventListener("copy", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
    document.addEventListener("cut", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
    document.addEventListener("keydown", (e) => {
        const key = (e.key || "").toLowerCase();
        const ctrlOrMeta = e.ctrlKey || e.metaKey;
        const blocked =
            e.key === "PrintScreen" ||
            e.key === "F12" ||
            (ctrlOrMeta && ["s", "p", "u"].includes(key)) ||
            (ctrlOrMeta && e.shiftKey && ["i", "j", "c", "s"].includes(key));
        if (blocked) {
            e.preventDefault();
            showShield();
            if (e.key === "PrintScreen" && navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText("").catch(() => {});
            }
            setTimeout(hideShield, 1600);
        }
    });

    // Yengil suv belgisi (60s da 1 marta yangilanadi — qotish bermaydi)
    let restoringDom = false;
    function ensureWatermarkLayer() {
        let layer = document.getElementById("tg-watermark-layer");
        if (!layer) {
            layer = document.createElement("div");
            layer.id = "tg-watermark-layer";
            layer.setAttribute("aria-hidden", "true");
            document.body.appendChild(layer);
            attachAttrObserver(layer, () => {
                if (layer.style.display === "none" || layer.style.visibility === "hidden" || Number(layer.style.opacity) < 0.9) {
                    updateWatermark();
                }
            });
        }
        layer.style.display = "block";
        layer.style.visibility = "visible";
        layer.style.opacity = "1";
        layer.style.pointerEvents = "none";
        layer.style.position = "fixed";
        layer.style.inset = "0";
        layer.style.zIndex = "9990";
        return layer;
    }

    function updateWatermark() {
        if (document.hidden) return;
        restoringDom = true;
        try {
            const layer = ensureWatermarkLayer();
            const now = new Date();
            const stamp =
                String(now.getHours()).padStart(2, "0") + ":" +
                String(now.getMinutes()).padStart(2, "0") + " " +
                String(now.getDate()).padStart(2, "0") + "." +
                String(now.getMonth() + 1).padStart(2, "0");
            const canvas = document.createElement("canvas");
            canvas.width = 230;
            canvas.height = 140;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate((-24 * Math.PI) / 180);
            ctx.font = "600 11.5px sans-serif";
            ctx.fillStyle = "rgba(200, 210, 225, " + SECURITY_CONFIG.WATERMARK_OPACITY + ")";
            ctx.textAlign = "center";
            ctx.fillText(playerTag, 0, -5);
            ctx.font = "500 10.5px sans-serif";
            ctx.fillText(stamp, 0, 10);
            layer.style.backgroundImage = "url(" + canvas.toDataURL("image/png") + ")";
            layer.style.backgroundPosition = Math.floor(Math.random() * 44) + "px " + Math.floor(Math.random() * 34) + "px";
        } finally {
            restoringDom = false;
        }
    }

    function attachAttrObserver(node, onTamper) {
        if (!node || typeof MutationObserver === "undefined") return;
        const ob = new MutationObserver(() => {
            if (restoringDom) return;
            restoringDom = true;
            try { onTamper(); } finally { restoringDom = false; }
        });
        ob.observe(node, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
    }

    if (typeof MutationObserver !== "undefined") {
        const bodyChildObs = new MutationObserver(() => {
            if (restoringDom) return;
            restoringDom = true;
            try {
                if (!document.getElementById("tg-watermark-layer")) updateWatermark();
                if (shield && !document.getElementById("tg-security-shield")) document.body.appendChild(shield);
                if (gate && !document.getElementById("tg-only-gate")) document.body.appendChild(gate);
            } finally {
                restoringDom = false;
            }
        });
        bodyChildObs.observe(document.body, { childList: true, subtree: false });

        const initWm = document.getElementById("tg-watermark-layer");
        attachAttrObserver(initWm, () => {
            if (initWm.style.display === "none" || initWm.style.visibility === "hidden" || Number(initWm.style.opacity) < 0.9) {
                updateWatermark();
            }
        });
        attachAttrObserver(shield, () => {
            if (_isShieldVisible && shield.style.display !== "flex") shield.style.display = "flex";
        });
        attachAttrObserver(gate, () => {
            if (SECURITY_CONFIG.REQUIRE_TELEGRAM && !_isInsideTelegram && gate.style.display !== "flex") {
                gate.style.display = "flex";
            }
        });
    }

    // Telegram WebApp SDK bog'lash
    let _tgBound = false;
    function bindTelegramSdk() {
        if (_tgBound) return;
        const tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
        if (!tg) return;
        _tgBound = true;
        _tgApp = tg;
        _isInsideTelegram = Boolean(tg.initData && tg.initData.length > 0);
        if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
            const u = tg.initDataUnsafe.user;
            if (GAME_STATE && GAME_STATE.currentUser && !GAME_STATE.currentUser.tgId) {
                GAME_STATE.currentUser.tgId = String(u.id);
            }
            playerTag = "ID:" + u.id + (u.username ? " @" + u.username : "");
            updateWatermark();
        }
        try {
            if (typeof tg.ready === "function") tg.ready();
            if (typeof tg.expand === "function") tg.expand();
            if (typeof tg.disableVerticalSwipes === "function") tg.disableVerticalSwipes();
            if (typeof tg.enableClosingConfirmation === "function") tg.enableClosingConfirmation();
            if (typeof tg.onEvent === "function") {
                tg.onEvent("deactivated", showShield);
                tg.onEvent("activated", hideShield);
            }
        } catch (_) {}
        if (SECURITY_CONFIG.REQUIRE_TELEGRAM && !_isInsideTelegram && gate) {
            gate.style.display = "flex";
        }
        const secTxt = document.getElementById("bon-sec-text");
        const secDot = document.getElementById("bon-sec-dot");
        if (secTxt) secTxt.textContent = _isInsideTelegram ? "Telegram himoya faol" : "Test rejimi (himoya faol)";
        if (secDot) secDot.classList.toggle("warn", !_isInsideTelegram);
    }

    bindTelegramSdk();
    window.addEventListener("load", () => {
        bindTelegramSdk();
        if (SECURITY_CONFIG.REQUIRE_TELEGRAM && !_isInsideTelegram && gate) {
            gate.style.display = "flex";
        }
    });

    // Watermark: 60s da 1 marta (batareya va CPU tejaladi)
    updateWatermark();
    setInterval(updateWatermark, 60000);

    // BonManager endi SHISHA_BON_UI ga ulanadi — 2x taymer sanash yo'q!
    window.GameSecurity = {
        setPlayer: function (id, username) {
            playerTag = "ID:" + String(id) + (username ? " @" + String(username).replace(/^@/, "") : "");
            updateWatermark();
        },
        getInitData: function () { return (_tgApp && _tgApp.initData) ? _tgApp.initData : ""; },
        isTelegram: function () { return _isInsideTelegram; },
        isShieldActive: function () { return _isShieldVisible; }
    };

    window.BonManager = {
        getState: function () { return Object.assign({}, _bonState); },
        getAdminId: function () { return SECURITY_CONFIG.ADMIN_ID; },
        getAdminUrl: function () { return resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, GAME_CONFIG.adminTelegramUrl); },
        openContactModal: openContactModal,
        openPackagePrompt: function (heartsVal, bonusTxt, priceTxt) {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.openPriceEditor === "function" && typeof openPackageOrderModal === "function") {
                openPackageOrderModal({
                    kind: "pkg",
                    hearts: Number(heartsVal) || 0,
                    bonus: bonusTxt || "",
                    bonusNum: parseInt(String(bonusTxt || "").replace(/\D+/g, ""), 10) || 0,
                    price: priceTxt || "Admin (ID 1)",
                    tier: Number(heartsVal) >= 100000 ? "mythic" : Number(heartsVal) >= 50000 ? "legend" : "epic"
                });
                return;
            }
            const msg = formatBonNum(heartsVal) + " bon" + (bonusTxt ? " (" + bonusTxt + ")" : "") +
                " paketini olish uchun " + SECURITY_CONFIG.ADMIN_ID + " bilan bog'laning." +
                (priceTxt && priceTxt !== "Admin (ID 1)" ? " Narx: " + priceTxt + "." : "");
            openContactModal(
                "Bon paket sotib olish",
                msg,
                SECURITY_CONFIG.ADMIN_ID,
                resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, GAME_CONFIG.adminTelegramUrl)
            );
        },
        openVipPrompt: function (vipName) {
            openContactModal(
                vipName + " faollashtirish",
                vipName + " maqomini olish uchun " + SECURITY_CONFIG.ADMIN_ID + " bilan bog'laning.",
                SECURITY_CONFIG.ADMIN_ID,
                resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, GAME_CONFIG.adminTelegramUrl)
            );
        },
        openAdminContact: function () {
            openContactModal(
                "Admin bilan bog'lanish",
                "Bon paketlar, VIP va texnik masalalar bo'yicha " + SECURITY_CONFIG.ADMIN_ID + " ga murojaat qiling.",
                SECURITY_CONFIG.ADMIN_ID,
                resolveContactUrl(SECURITY_CONFIG.ADMIN_TG_USERNAME, GAME_CONFIG.adminTelegramUrl)
            );
        },
        openModeratorContact: function () {
            openContactModal(
                "Moderator bilan bog'lanish",
                "O'yin tartibi va savollar bo'yicha Moderator ga murojaat qiling.",
                SECURITY_CONFIG.MODERATOR_ID,
                resolveContactUrl(SECURITY_CONFIG.MODERATOR_TG_USERNAME, "")
            );
        },
        resetTimer: function () {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.resetTimer === "function") {
                return window.SHISHA_BON_UI.resetTimer();
            }
        },
        claimTimer: function () {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.claimTimer === "function") {
                return window.SHISHA_BON_UI.claimTimer();
            }
        },
        claimFriday: function () {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.claimFriday === "function") {
                return window.SHISHA_BON_UI.claimFriday();
            }
        },
        claimLeague: function () {
            if (window.SHISHA_BON_UI && typeof window.SHISHA_BON_UI.claimLeague === "function") {
                return window.SHISHA_BON_UI.claimLeague();
            }
        }
    };
})();
