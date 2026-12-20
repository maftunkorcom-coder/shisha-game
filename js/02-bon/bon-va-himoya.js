"use strict";
// === Telegram himoya qalqoni, GameSecurity va BonManager ===
        (function initSecurityAndBonModule() {
            const shield = document.getElementById("tg-security-shield");
            const gate = document.getElementById("tg-only-gate");
            const contactModal = document.getElementById("sec-contact-modal");
            const confirmModal = document.getElementById("sec-confirm-modal");
            let currentContactUrl = "";
            let playerTag = "ID:" + (GAME_STATE.currentUser.pid || 1) + " " + (GAME_STATE.currentUser.name || "Siz");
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
                suppressBlurUntil = Date.now() + 2000;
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

            // Suppress blur shield briefly during file pickers / native controls
            document.addEventListener("click", (e) => {
                if (e.target && e.target.closest && e.target.closest('input[type="file"], label, [data-action="adm-import-json"]')) {
                    suppressBlurUntil = Date.now() + 4000;
                }
            }, true);

            // Visibility & safe blur (no false black screen on mobile WebView initial load!)
            document.addEventListener("visibilitychange", () => {
                if (document.hidden) {
                    saveBonState();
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
                const ae = document.activeElement;
                if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT" || ae.tagName === "IFRAME")) {
                    return;
                }
                clearTimeout(blurDebounce);
                blurDebounce = setTimeout(() => {
                    if (!document.hasFocus() && Date.now() >= suppressBlurUntil) {
                        showShield();
                    }
                }, 350);
            });
            window.addEventListener("pagehide", () => {
                saveBonState();
                showShield();
            });
            shield?.addEventListener("click", hideShield);

            // Copy / contextmenu / drag / print / DevTools shortcuts
            const isEditable = (el) => el && el.closest && el.closest('input, textarea, select, [contenteditable="true"], .allow-copy');
            document.addEventListener("contextmenu", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
            document.addEventListener("dragstart", (e) => { if (e.target && (e.target.tagName === "IMG" || e.target.tagName === "SVG")) e.preventDefault(); });
            document.addEventListener("copy", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
            document.addEventListener("cut", (e) => { if (!isEditable(e.target)) e.preventDefault(); });
            document.addEventListener("keydown", (e) => {
                const key = (e.key || "").toLowerCase();
                const ctrlOrMeta = e.ctrlKey || e.metaKey;
                // Keep Ctrl+Shift+A free for the game's hidden Admin PIN shortcut!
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

            // Dynamic moving watermark (lightweight)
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

            // Lightweight MutationObserver: only body direct children + direct style attrs on 3 security nodes (zero lag!)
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

            // Deferred Telegram WebApp SDK binding (works offline & slow networks!)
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

            // Initialize bon state & monotonic clock drift guard (mobile sleep-safe!)
            _bonState = loadBonState();
            updateWatermark();
            setInterval(updateWatermark, 30000);

            let lastPerfTick = performance.now();
            let lastWallTick = Date.now();
            setInterval(() => {
                const nowPerf = performance.now();
                const nowWall = Date.now();
                const perfDeltaMs = nowPerf - lastPerfTick;
                const wallDeltaMs = nowWall - lastWallTick;
                lastPerfTick = nowPerf;
                lastWallTick = nowWall;

                if (wallDeltaMs < -15000 || (!document.hidden && document.hasFocus() && perfDeltaMs < 4000 && (wallDeltaMs - perfDeltaMs) > 120000)) {
                    _clockTampered = true;
                }

                if (!document.hidden && !_isShieldVisible && _bonState.activeSeconds < SECURITY_CONFIG.ACTIVE_TIMER_SECONDS) {
                    const stepSec = Math.min(2, Math.max(0, perfDeltaMs / 1000));
                    _bonState.activeSeconds = Math.min(SECURITY_CONFIG.ACTIVE_TIMER_SECONDS, _bonState.activeSeconds + stepSec);
                    _bonDirty = true;
                }
                _bonSaveTicks += 1;
                if (_bonDirty && _bonSaveTicks >= 10) {
                    _bonSaveTicks = 0;
                    saveBonState();
                }
                updateBonModalUI();
            }, 1000);

            async function claimOnServer(actionName) {
                if (!SECURITY_CONFIG.SERVER_API_URL) return { ok: true, local: true };
                try {
                    const res = await fetch(SECURITY_CONFIG.SERVER_API_URL.replace(/\/$/, "") + "/claim", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            initData: (_tgApp && _tgApp.initData) ? _tgApp.initData : "",
                            action: actionName
                        })
                    });
                    return await res.json();
                } catch (_) {
                    return { ok: false, error: "Server bilan aloqa yo'q" };
                }
            }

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
                    if (_bonState.activeSeconds <= 0) {
                        showToast("Taymer allaqachon 02:00:00 da");
                        return;
                    }
                    openSafeConfirm(
                        "Taymerni qayta boshlash",
                        "Faol o'yin taymeri noldan qayta boshlanadi. Davom etasizmi?",
                        function () {
                            _bonState.activeSeconds = 0;
                            saveBonState();
                            updateBonModalUI();
                            showToast("Taymer qayta boshlandi");
                        }
                    );
                },
                claimTimer: async function () {
                    if (_bonClaimBusy.timer) return;
                    if (_bonState.activeSeconds < SECURITY_CONFIG.ACTIVE_TIMER_SECONDS) return;
                    if (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) {
                        showToast("Vaqt xatoligi aniqlandi");
                        return;
                    }
                    _bonClaimBusy.timer = true;
                    const btn = document.getElementById("bon-claim-timer-btn");
                    if (btn) btn.disabled = true;
                    try {
                        const res = await claimOnServer("active_2h");
                        if (!res.ok) { showToast(res.error || "Rad etildi"); return; }
                        GAME_STATE.currentUser.hearts = res.balance !== undefined
                            ? Math.max(0, Number(res.balance) || 0)
                            : (Number(GAME_STATE.currentUser.hearts) || 0) + SECURITY_CONFIG.ACTIVE_TIMER_REWARD;
                        _bonState.activeSeconds = 0;
                        saveBonState();
                        syncBalanceUI();
                        scheduleSaveState();
                        showToast("+" + formatBonNum(SECURITY_CONFIG.ACTIVE_TIMER_REWARD) + " bon qo'shildi!");
                    } finally {
                        _bonClaimBusy.timer = false;
                        updateBonModalUI();
                    }
                },
                claimFriday: async function () {
                    if (_bonClaimBusy.friday) return;
                    const tk = getTashkentParts();
                    if (_bonState.fridayClaimDate === tk.dateKey) return;
                    const inWindow = tk.weekday === "Fri" && tk.hour >= SECURITY_CONFIG.FRIDAY_START_HOUR && tk.hour < SECURITY_CONFIG.FRIDAY_END_HOUR;
                    if (!inWindow && !SECURITY_CONFIG.SERVER_API_URL) {
                        showToast("Juma bon juma kuni 08:00–22:00 da ochiladi");
                        return;
                    }
                    if (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) {
                        showToast("Vaqt xatoligi aniqlandi");
                        return;
                    }
                    _bonClaimBusy.friday = true;
                    const btn = document.getElementById("bon-claim-friday-btn");
                    if (btn) btn.disabled = true;
                    try {
                        const res = await claimOnServer("friday_bon");
                        if (!res.ok) { showToast(res.error || "Juma bon hali ochiq emas"); return; }
                        GAME_STATE.currentUser.hearts = res.balance !== undefined
                            ? Math.max(0, Number(res.balance) || 0)
                            : (Number(GAME_STATE.currentUser.hearts) || 0) + SECURITY_CONFIG.FRIDAY_REWARD;
                        _bonState.fridayClaimDate = tk.dateKey;
                        saveBonState();
                        syncBalanceUI();
                        scheduleSaveState();
                        showToast("Juma muborak! +" + formatBonNum(SECURITY_CONFIG.FRIDAY_REWARD) + " bon");
                    } finally {
                        _bonClaimBusy.friday = false;
                        updateBonModalUI();
                    }
                },
                claimLeague: async function () {
                    if (_bonClaimBusy.league) return;
                    const tk = getTashkentParts();
                    if (_bonState.leagueClaimDate === tk.dateKey) return;
                    if (SECURITY_CONFIG.LEAGUE_REQUIRE_RANK_1 && Number(GAME_STATE.currentUser.rank) !== 1 && !SECURITY_CONFIG.SERVER_API_URL) {
                        showToast("Bu sovrin faqat kunlik liga 1-o'rin uchun");
                        return;
                    }
                    if (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) {
                        showToast("Vaqt xatoligi aniqlandi");
                        return;
                    }
                    _bonClaimBusy.league = true;
                    const btn = document.getElementById("bon-claim-league-btn");
                    if (btn) btn.disabled = true;
                    try {
                        const res = await claimOnServer("daily_league_1");
                        if (!res.ok) { showToast(res.error || "Rad etildi"); return; }
                        GAME_STATE.currentUser.hearts = res.balance !== undefined
                            ? Math.max(0, Number(res.balance) || 0)
                            : (Number(GAME_STATE.currentUser.hearts) || 0) + SECURITY_CONFIG.DAILY_LEAGUE_REWARD;
                        _bonState.leagueClaimDate = tk.dateKey;
                        saveBonState();
                        syncBalanceUI();
                        scheduleSaveState();
                        showToast("+" + formatBonNum(SECURITY_CONFIG.DAILY_LEAGUE_REWARD) + " bon (Kunlik liga 1-o'rin)");
                    } finally {
                        _bonClaimBusy.league = false;
                        updateBonModalUI();
                    }
                }
            };
        })();
