"use strict";
// === Yagona xavfsiz event delegation (data-action click listener) ===
        // === YAGONA XAVFSIZ EVENT DELEGATION (nol inline XSS!) ===
        document.addEventListener("click", (ev) => {
            const stopEl = ev.target.closest("[data-stop-prop]");
            const el = ev.target.closest("[data-action]");
            if (!el) return;
            if (stopEl && !stopEl.contains(el)) return;
            const act = el.dataset.action;

            switch (act) {
                case "open-nav": openNavModal(el.dataset.id); break;
                case "open-admin-panel": if (GAME_STATE.isAdmin) openNavModal("admin"); break;
                case "close-admin-pin": closeAdminPinModal(); break;
                case "close-feature": closeFeatureModal(); break;
                case "open-profile": openProfileByName(el.dataset.name); break;
                case "lenta-open-profile": closeFeatureModal(); openProfileByName(el.dataset.name); break;
                case "reply-player": replyToPlayer(el.dataset.name); break;
                case "play-default-mix": triggerKlipBroadcast(GAME_CONFIG.defaultMixTrack, GAME_CONFIG.defaultMixSender, "cassette"); break;
                case "open-banner-shop": openBannerFrameShop(); break;
                case "preview-banner-frame": openBannerFramePreview(el.dataset.key); break;
                case "buy-banner-frame": buyBannerFrame(el.dataset.key); break;
                case "set-table-cat": GAME_STATE.tableFrameCat = el.dataset.cat; selectProfileTopTab(1); break;
                case "preview-table-frame": openTableFramePreview(el.dataset.key); break;
                case "buy-table-frame": buyTableFrame(el.dataset.key); break;
                case "set-nick-cat": GAME_STATE.nickFrameCat = el.dataset.cat; selectProfileTopTab(2); break;
                case "preview-nick-frame": openNickFramePreview(el.dataset.key); break;
                case "buy-nick-frame": buyNickFrame(el.dataset.key); break;
                case "open-admin-edit": openAdminEditProfileModal(el.dataset.name); break;
                case "start-kick-vote": startKickVote(el.dataset.name); break;
                case "toggle-block": togglePlayerBlock(el.dataset.name); break;
                case "confirm-gift-bon": confirmGiftBon(el.dataset.name); break;
                case "save-profile-settings": saveProfileSettings(el.dataset.name); break;
                case "send-music-to": sendMusicToPlayer(el.dataset.name, el.dataset.track); break;
                case "season-tab": GAME_STATE.activeSeasonTab = el.dataset.tab; renderSeasonModalBody(document.getElementById("feature-modal-body")); break;
                case "claim-season": claimSeasonReward(el.dataset.day, el.dataset.tab); break;
                case "exchange-spins": exchangeForSpins(); break;
                case "spin-baraban": spinBaraban(); break;
                case "rating-tab": GAME_STATE.activeRatingTab = el.dataset.tab; renderRatingModalBody(document.getElementById("feature-modal-body")); break;
                case "toggle-setting": toggleSetting(el.dataset.key); break;
                case "switch-table": switchTable(el.dataset.num); break;
                case "yt-pick": {
                    const it = _ytItems[Number(el.dataset.idx)];
                    if (it) openYtConfirm(it);
                    break;
                }
                case "yt-fav":
                    toggleYtFavorite(el.dataset.id);
                    break;
                // === ADMIN PANEL ACTIONS ===
                case "adm-tab":
                    if (!GAME_STATE.isAdmin) break;
                    GAME_STATE.activeAdminTab = el.dataset.tab;
                    renderAdminPanel(document.getElementById("feature-modal-body"));
                    break;
                case "adm-broadcast": {
                    if (!GAME_STATE.isAdmin) break;
                    const t = document.getElementById("adm-broadcast-text")?.value.trim();
                    if (!t) { showToast("Xabar matnini yozing!"); break; }
                    DataService.sendBroadcast(t);
                    const bEl = document.getElementById("adm-broadcast-text"); if (bEl) bEl.value = "";
                    showToast("E'lon yuborildi!");
                    break;
                }
                case "adm-clear-chat":
                    if (!GAME_STATE.isAdmin) break;
                    chatMessages = [];
                    renderChat();
                    showToast("Chat tozalandi");
                    break;
                case "adm-save-general":
                    if (GAME_STATE.isAdmin) saveAdminGeneralTab();
                    break;
                case "adm-add-player":
                    if (GAME_STATE.isAdmin) addNewAdminPlayer();
                    break;
                case "bon-claim-timer":
                    if (window.BonManager) window.BonManager.claimTimer();
                    break;
                case "bon-reset-timer":
                    if (window.BonManager) window.BonManager.resetTimer();
                    break;
                case "bon-claim-friday":
                    if (window.BonManager) window.BonManager.claimFriday();
                    break;
                case "bon-claim-league":
                    if (window.BonManager) window.BonManager.claimLeague();
                    break;
                case "bon-pick-pkg":
                    if (window.BonManager) window.BonManager.openPackagePrompt(Number(el.dataset.hearts) || 0, el.dataset.bonus || "", el.dataset.price || "");
                    break;
                case "bon-pick-vip":
                    if (window.BonManager) window.BonManager.openVipPrompt(el.dataset.vip || "VIP");
                    break;
                case "bon-contact-admin":
                    if (window.BonManager) window.BonManager.openAdminContact();
                    break;
                case "bon-contact-mod":
                    if (window.BonManager) window.BonManager.openModeratorContact();
                    break;
                case "adm-del-player":
                    if (GAME_STATE.isAdmin) {
                        const targetName = el.dataset.name;
                        openSafeConfirm("O'yinchini o'chirish", `"${targetName}" ni o'chirishni tasdiqlaysizmi?`, () => deleteAdminPlayer(targetName));
                    }
                    break;
                case "adm-back-players":
                    if (!GAME_STATE.isAdmin) break;
                    GAME_STATE.activeAdminTab = "players";
                    openNavModal("admin");
                    break;
                case "adm-save-player":
                    if (GAME_STATE.isAdmin) saveAdminProfileEdit(el.dataset.name);
                    break;
                case "adm-add-pkg":
                    if (!GAME_STATE.isAdmin) break;
                    PACKAGES.push({ id: "p-" + Date.now(), hearts: 500, price: "60 000 so'm", bonus: "" });
                    renderAdminEconomyTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-del-pkg":
                    if (!GAME_STATE.isAdmin) break;
                    PACKAGES.splice(Number(el.dataset.idx), 1);
                    renderAdminEconomyTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-save-pkgs":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-pkg-i]").forEach(inp => {
                        const i = Number(inp.dataset.pkgI), f = inp.dataset.pkgF;
                        if (PACKAGES[i]) PACKAGES[i][f] = f === "hearts" ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    scheduleSaveState();
                    showToast("✅ Paketlar saqlandi!");
                    break;
                case "adm-save-season":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-sf-i]").forEach(inp => {
                        const i = Number(inp.dataset.sfI), f = inp.dataset.sfF;
                        if (SEASON_FREE[i]) SEASON_FREE[i][f] = f === "amount" ? Math.max(1, Number(inp.value) || 1) : inp.value.trim();
                    });
                    document.querySelectorAll("[data-sp-i]").forEach(inp => {
                        const i = Number(inp.dataset.spI), f = inp.dataset.spF;
                        if (SEASON_PAID[i]) SEASON_PAID[i][f] = f === "amount" ? Math.max(1, Number(inp.value) || 1) : inp.value.trim();
                    });
                    scheduleSaveState();
                    showToast("✅ Sezon mukofotlari saqlandi!");
                    break;
                case "adm-add-baraban":
                    if (!GAME_STATE.isAdmin) break;
                    barabanPrizes.push({ label: "100 ♥️", type: "hearts", amount: 100, color: "#ec4899" });
                    renderAdminBarabanTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-del-baraban":
                    if (!GAME_STATE.isAdmin) break;
                    if (barabanPrizes.length <= 2) { showToast("Kamida 2 ta sektor bo'lishi shart!"); break; }
                    barabanPrizes.splice(Number(el.dataset.idx), 1);
                    renderAdminBarabanTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-save-baraban":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-br-i]").forEach(inp => {
                        const i = Number(inp.dataset.brI), f = inp.dataset.brF;
                        if (!barabanPrizes[i]) return;
                        if (f === "amount") barabanPrizes[i][f] = Math.max(1, Number(inp.value) || 1);
                        else if (f === "color") barabanPrizes[i][f] = safeHexColor(inp.value);
                        else barabanPrizes[i][f] = inp.value.trim();
                    });
                    scheduleSaveState();
                    showToast("✅ Baraban saqlandi!");
                    break;
                case "adm-add-rating-row":
                    if (!GAME_STATE.isAdmin) break;
                    if (!ratingData[el.dataset.cat]) ratingData[el.dataset.cat] = [];
                    ratingData[el.dataset.cat].push({ name: "Yangi", emoji: "⭐", score: 100 });
                    renderAdminBarabanTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-del-rating-row":
                    if (!GAME_STATE.isAdmin) break;
                    ratingData[el.dataset.cat]?.splice(Number(el.dataset.idx), 1);
                    renderAdminBarabanTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-save-rating":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-rt-cat]").forEach(inp => {
                        const cat = inp.dataset.rtCat, i = Number(inp.dataset.rtI), f = inp.dataset.rtF;
                        if (!ratingData[cat] || !ratingData[cat][i]) return;
                        ratingData[cat][i][f] = f === "score" ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    scheduleSaveState();
                    showToast("✅ Reyting saqlandi!");
                    break;
                case "adm-save-frames":
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-bf-i]").forEach(inp => {
                        const i = Number(inp.dataset.bfI), f = inp.dataset.bfF;
                        if (!BANNER_FRAMES[i]) return;
                        BANNER_FRAMES[i][f] = (f === "price" || f === "days") ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    document.querySelectorAll("[data-tf-i]").forEach(inp => {
                        const i = Number(inp.dataset.tfI), f = inp.dataset.tfF;
                        if (!TABLE_FRAMES[i]) return;
                        TABLE_FRAMES[i][f] = f === "price" ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    document.querySelectorAll("[data-nf-i]").forEach(inp => {
                        const i = Number(inp.dataset.nfI), f = inp.dataset.nfF;
                        if (!NICK_FRAMES[i]) return;
                        NICK_FRAMES[i][f] = f === "price" ? Math.max(0, Number(inp.value) || 0) : inp.value.trim();
                    });
                    scheduleSaveState();
                    syncAllFramesEverywhere();
                    showToast("✅ Barcha ramkalar yangilandi!");
                    break;
                case "adm-add-yt":
                    if (!GAME_STATE.isAdmin) break;
                    YT_POPULAR_TRACKS.push({ id: "dQw4w9WgXcQ", title: "Yangi trek", duration: "03:00" });
                    renderAdminFramesTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-del-yt":
                    if (!GAME_STATE.isAdmin) break;
                    YT_POPULAR_TRACKS.splice(Number(el.dataset.idx), 1);
                    renderAdminFramesTab(document.getElementById("admin-tab-body"));
                    break;
                case "adm-save-yt": {
                    if (!GAME_STATE.isAdmin) break;
                    document.querySelectorAll("[data-yt-i]").forEach(inp => {
                        const i = Number(inp.dataset.ytI), f = inp.dataset.ytF;
                        if (YT_POPULAR_TRACKS[i]) YT_POPULAR_TRACKS[i][f] = inp.value.trim();
                    });
                    const mt = document.getElementById("adm-music-tracks");
                    if (mt) GAME_CONFIG.musicTracks = mt.value.split("\n").map(s => s.trim()).filter(Boolean);
                    scheduleSaveState();
                    showToast("✅ YouTube & Muzika saqlandi!");
                    break;
                }
                case "adm-change-pin": {
                    if (!GAME_STATE.isAdmin) break;
                    const oldP = document.getElementById("adm-pin-old")?.value.trim() || "";
                    const newP = document.getElementById("adm-pin-new")?.value.trim() || "";
                    if (!verifyAdminPin(oldP)) { showToast("Amaldagi PIN noto'g'ri!"); break; }
                    if (!/^\d{4,12}$/.test(newP)) { showToast("Yangi PIN 4–12 raqamdan iborat bo'lsin!"); break; }
                    GAME_CONFIG.adminPinHash = sha256Hex(ADMIN_SALT + newP);
                    saveGameStateNow();
                    showToast("✅ Admin PIN muvaffaqiyatli o'zgartirildi!");
                    break;
                }
                case "adm-export-json":
                    if (GAME_STATE.isAdmin) exportAdminJson();
                    break;
                case "adm-import-json":
                    if (GAME_STATE.isAdmin) document.getElementById("admin-import-file")?.click();
                    break;
                case "adm-logout":
                    logoutAdminMode();
                    break;
                case "adm-factory-reset":
                    if (!GAME_STATE.isAdmin) break;
                    openSafeConfirm("Standart holatga qaytarish", "Barcha o'zgarishlar o'chib, standart holatga qaytadi. Davom etasizmi?", () => {
                        try {
                            localStorage.removeItem(DB_KEY);
                            localStorage.removeItem("shisha_v19_bon_guard");
                        } catch (_) {}
                        location.reload();
                    });
                    break;
            }
        });

