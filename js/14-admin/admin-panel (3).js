"use strict";
// === 6 bo'limli ID 1 Admin Panel, eksport/import backup ===
        // ============================================================
        // === ID 1 ADMIN PANEL (6 BO'LIM: hamma narsa ichida tahrirlanadi) ===
        // ============================================================
        function renderAdminPanel(bodyEl) {
            const isAdm = Boolean(
                (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.isAdmin) ||
                (typeof GAME_STATE !== "undefined" && GAME_STATE.currentUser && Number(GAME_STATE.currentUser.pid) === 1)
            );
            if (!isAdm) { closeFeatureModal(); return; }
            const tabs = [
                { id: "general",  label: "Umumiy" },
                { id: "players",  label: "O'yinchilar" },
                { id: "economy",  label: "Paket/Sezon" },
                { id: "baraban",  label: "Barab/Reyt" },
                { id: "frames",   label: "Ramka/YT" },
                { id: "security", label: "Xavfsizlik" }
            ];
            const active = GAME_STATE.activeAdminTab || "general";
            bodyEl.innerHTML = `
                <div class="space-y-2.5 text-xs">
                    <div class="flex gap-1 overflow-x-auto modal-scroll pb-1">
                        ${tabs.map(t => `<button type="button" data-action="adm-tab" data-tab="${t.id}" class="adm-tab-btn px-2.5 py-1.5 rounded-lg border text-[10px] font-extrabold ${active === t.id ? "active" : "bg-white/5 border-white/15 text-slate-300"}">${t.label}</button>`).join("")}
                    </div>
                    <div id="admin-tab-body" class="space-y-2.5"></div>
                </div>
            `;
            const target = document.getElementById("admin-tab-body");
            if (!target) return;
            if (active === "general") renderAdminGeneralTab(target);
            else if (active === "players") renderAdminPlayersTab(target);
            else if (active === "economy") renderAdminEconomyTab(target);
            else if (active === "baraban") renderAdminBarabanTab(target);
            else if (active === "frames") renderAdminFramesTab(target);
            else if (active === "security") renderAdminSecurityTab(target);
        }

        function renderAdminGeneralTab(el) {
            const c = GAME_CONFIG;
            el.innerHTML = `
                <div class="adm-card space-y-2">
                    <div class="text-[11px] font-extrabold text-amber-200">📢 Chatga e'lon va tozalash</div>
                    <textarea id="adm-broadcast-text" rows="2" placeholder="Stol chatiga [ADMIN] xabar..." class="adm-input"></textarea>
                    <div class="flex gap-2">
                        <button type="button" data-action="adm-broadcast" class="flex-1 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-rose-600 text-white text-[10.5px] font-extrabold">Yuborish</button>
                        <button type="button" data-action="adm-clear-chat" class="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10.5px] font-bold">Chat tozalash</button>
                    </div>
                </div>

                <div class="adm-card space-y-2">
                    <div class="text-[11px] font-extrabold text-cyan-200">🎮 Asosiy o'yin sozlamalari</div>
                    <div class="grid grid-cols-2 gap-2">
                        <div><label class="adm-label">O'yin nomi</label><input id="adm-cfg-title" class="adm-input" value="${escapeHtml(c.gameTitle)}"></div>
                        <div><label class="adm-label">Sarlavha prefiks</label><input id="adm-cfg-prefix" class="adm-input" value="${escapeHtml(c.subtitlePrefix)}"></div>
                        <div><label class="adm-label">Aktiv stol #</label><input id="adm-cfg-table" type="number" min="1" max="99" class="adm-input" value="${GAME_STATE.activeTable}"></div>
                        <div><label class="adm-label">Chat placeholder</label><input id="adm-cfg-chatph" class="adm-input" value="${escapeHtml(c.chatPlaceholder)}"></div>
                    </div>
                    <div><label class="adm-label">Admin Telegram URL (https://)</label><input id="adm-cfg-tg" class="adm-input" value="${escapeHtml(c.adminTelegramUrl)}"></div>
                    <div class="grid grid-cols-2 gap-2">
                        <div><label class="adm-label">Mix trek nomi</label><input id="adm-cfg-mixtrack" class="adm-input" value="${escapeHtml(c.defaultMixTrack)}"></div>
                        <div><label class="adm-label">Mix yuboruvchi</label><input id="adm-cfg-mixsender" class="adm-input" value="${escapeHtml(c.defaultMixSender)}"></div>
                    </div>
                </div>

                <div class="adm-card space-y-2">
                    <div class="text-[11px] font-extrabold text-pink-200">💰 Narxlar, limitlar va YT</div>
                    <div class="grid grid-cols-3 gap-1.5">
                        <div><label class="adm-label">Chat max belgi</label><input id="adm-cfg-chatlen" type="number" min="10" max="300" class="adm-input" value="${Number(c.chatMaxLength)}"></div>
                        <div><label class="adm-label">Chat kutish (ms)</label><input id="adm-cfg-chatcd" type="number" min="0" max="30000" class="adm-input" value="${Number(c.chatCooldownMs)}"></div>
                        <div><label class="adm-label">Chat tarix max</label><input id="adm-cfg-chathist" type="number" min="8" max="100" class="adm-input" value="${Number(c.chatHistoryMax)}"></div>
                        <div><label class="adm-label">Baraban chipta</label><input id="adm-cfg-spinpack" type="number" min="1" class="adm-input" value="${Number(c.spinExchange.spinsPerPack)}"></div>
                        <div><label class="adm-label">Baraban narx ♥️</label><input id="adm-cfg-spincost" type="number" min="1" class="adm-input" value="${Number(c.spinExchange.heartsCost)}"></div>
                        <div><label class="adm-label">Kunlik bon lim</label><input id="adm-cfg-bonlim" type="number" min="0" class="adm-input" value="${Number(c.dailyBonLimit)}"></div>
                        <div><label class="adm-label">Bon o'tish (%)</label><input id="adm-cfg-bonpct" type="number" min="1" max="100" class="adm-input" value="${Number(c.bonReceivePercent)}"></div>
                        <div><label class="adm-label">Uxaj qulf ♥️</label><input id="adm-cfg-uxajlock" type="number" min="0" class="adm-input" value="${Number(c.lockPrices.uxajLock)}"></div>
                        <div><label class="adm-label">O'pish qulf ♥️</label><input id="adm-cfg-kisslock" type="number" min="0" class="adm-input" value="${Number(c.lockPrices.kissBlock)}"></div>
                        <div><label class="adm-label">YT narx ♥️</label><input id="adm-cfg-ytcost" type="number" min="0" class="adm-input" value="${Number(c.ytCostHearts)}"></div>
                        <div><label class="adm-label">YT kutish (s)</label><input id="adm-cfg-ytcd" type="number" min="0" max="600" class="adm-input" value="${Number(c.ytCooldownSec)}"></div>
                        <div><label class="adm-label">Presence (daq)</label><input id="adm-cfg-grace" type="number" min="1" max="120" class="adm-input" value="${Number(c.presenceGraceMin)}"></div>
                    </div>
                    <div><label class="adm-label">YT Proxy URL (ixtiyoriy https://)</label><input id="adm-cfg-ytproxy" class="adm-input" value="${escapeHtml(c.ytProxySearchUrl || "")}" placeholder="https://..."></div>
                    <div class="flex flex-wrap gap-3 pt-1">
                        <label class="adm-check"><input type="checkbox" id="adm-cfg-lite" ${c.liteModeDefault ? "checked" : ""}>Lite GPU default</label>
                        <label class="adm-check"><input type="checkbox" id="adm-cfg-autosts" ${c.autoStatsEnabled ? "checked" : ""}>Auto-statistika</label>
                        <div class="flex items-center gap-1"><span class="text-[9.5px] text-slate-300">Har(s):</span><input id="adm-cfg-autostsec" type="number" min="5" max="300" class="adm-input !w-14 !py-1" value="${Number(c.autoStatsIntervalSec || 25)}"></div>
                    </div>
                </div>

                <div class="adm-card space-y-2">
                    <div class="text-[11px] font-extrabold text-emerald-200">📰 Yangiliklar (har qator = 1 yangilik) & H/K</div>
                    <textarea id="adm-cfg-news" rows="3" class="adm-input">${escapeHtml((c.newsList || []).join("\n"))}</textarea>
                    <label class="adm-label">H/K (Qoidalar matni)</label>
                    <textarea id="adm-cfg-rules" rows="3" class="adm-input">${escapeHtml(c.rulesText || "")}</textarea>
                    <button type="button" data-action="adm-save-general" class="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 text-white text-xs font-extrabold active:scale-95 transition">💾 Barcha sozlamalarni saqlash</button>
                </div>
            `;
        }

        function saveAdminGeneralTab() {
            const val = id => { const el = document.getElementById(id); return el ? el.value : ""; };
            const num = (id, def, min, max) => {
                const v = Number(val(id));
                if (!Number.isFinite(v)) return def;
                return Math.max(min, Math.min(max, v));
            };
            const tg = val("adm-cfg-tg").trim();
            if (tg && !isSafeHttpUrl(tg)) { showToast("Telegram URL https:// bilan boshlanishi shart!"); return; }
            const ytp = val("adm-cfg-ytproxy").trim();
            if (ytp && !isSafeHttpUrl(ytp)) { showToast("YT Proxy URL https:// bilan boshlanishi shart!"); return; }

            GAME_CONFIG.gameTitle = val("adm-cfg-title").trim() || "Shisha O'yini";
            GAME_CONFIG.subtitlePrefix = val("adm-cfg-prefix").trim() || "Stol";
            GAME_STATE.activeTable = num("adm-cfg-table", 7, 1, 99);
            GAME_CONFIG.chatPlaceholder = val("adm-cfg-chatph").trim() || "Yozish xabar...";
            GAME_CONFIG.adminTelegramUrl = tg || GAME_CONFIG.adminTelegramUrl;
            GAME_CONFIG.defaultMixTrack = val("adm-cfg-mixtrack").trim() || DEFAULT_CONFIG.defaultMixTrack;
            GAME_CONFIG.defaultMixSender = val("adm-cfg-mixsender").trim() || "Malika";
            GAME_CONFIG.chatMaxLength = num("adm-cfg-chatlen", 100, 10, 300);
            GAME_CONFIG.chatCooldownMs = num("adm-cfg-chatcd", 1200, 0, 30000);
            GAME_CONFIG.chatHistoryMax = num("adm-cfg-chathist", 24, 8, 100);
            GAME_CONFIG.spinExchange.spinsPerPack = num("adm-cfg-spinpack", 20, 1, 999);
            GAME_CONFIG.spinExchange.heartsCost = num("adm-cfg-spincost", 100, 1, 999999);
            GAME_CONFIG.dailyBonLimit = num("adm-cfg-bonlim", 10000, 0, 10000000);
            GAME_CONFIG.bonReceivePercent = num("adm-cfg-bonpct", 50, 1, 100);
            GAME_CONFIG.lockPrices.uxajLock = num("adm-cfg-uxajlock", 30, 0, 99999);
            GAME_CONFIG.lockPrices.kissBlock = num("adm-cfg-kisslock", 25, 0, 99999);
            GAME_CONFIG.ytCostHearts = num("adm-cfg-ytcost", 9, 0, 9999);
            GAME_CONFIG.ytCooldownSec = num("adm-cfg-ytcd", 60, 0, 600);
            GAME_CONFIG.ytProxySearchUrl = ytp;
            GAME_CONFIG.presenceGraceMin = num("adm-cfg-grace", 10, 1, 120);
            GAME_CONFIG.liteModeDefault = Boolean(document.getElementById("adm-cfg-lite")?.checked);
            GAME_CONFIG.autoStatsEnabled = Boolean(document.getElementById("adm-cfg-autosts")?.checked);
            GAME_CONFIG.autoStatsIntervalSec = num("adm-cfg-autostsec", 25, 5, 300);
            GAME_CONFIG.newsList = val("adm-cfg-news").split("\n").map(s => s.trim()).filter(Boolean);
            GAME_CONFIG.rulesText = val("adm-cfg-rules").trim();

            GAME_STATE.settings.liteMode = GAME_CONFIG.liteModeDefault;
            renderTopNav();
            applyGlobalConfigUI();
            scheduleSaveState();
            showToast("✅ Umumiy sozlamalar saqlandi!");
        }

        function renderAdminPlayersTab(el) {
            const q = (GAME_STATE.adminSearchQuery || "").toLowerCase();
            const all = [GAME_STATE.currentUser, ...players];
            const filtered = q ? all.filter(p => `${p.name} ${p.pid}`.toLowerCase().includes(q)) : all;
            el.innerHTML = `
                <div class="adm-card space-y-2 border border-amber-400/50">
                    <div class="text-[11px] font-extrabold text-amber-300">🎁 ID orqali Bon berish & O'ziga VIP/TOP</div>
                    <div class="grid grid-cols-3 gap-1.5">
                        <input id="adm-bon-pid" type="number" min="1" class="adm-input" placeholder="ID (1)">
                        <input id="adm-bon-amt" type="number" class="adm-input" placeholder="Bon (+/-)">
                        <button type="button" id="adm-bon-send" class="rounded-lg bg-emerald-500/35 border border-emerald-400/60 text-emerald-100 text-[10px] font-extrabold">Berish</button>
                    </div>
                    <div class="grid grid-cols-3 gap-1.5">
                        <button type="button" id="adm-self-vip" class="py-1.5 rounded-lg bg-amber-500/30 border border-amber-400/50 text-amber-100 text-[10px] font-extrabold">⭐ O'zimga VIP</button>
                        <button type="button" id="adm-self-top" class="py-1.5 rounded-lg bg-cyan-500/30 border border-cyan-400/50 text-cyan-100 text-[10px] font-extrabold">🏆 O'zimga TOP</button>
                        <button type="button" id="adm-self-bon" class="py-1.5 rounded-lg bg-pink-500/30 border border-pink-400/50 text-pink-100 text-[10px] font-extrabold">+1000 Bon</button>
                    </div>
                </div>
                <div class="adm-card space-y-2 border border-pink-400/50">
                    <div class="text-[11px] font-extrabold text-pink-300">📢 Barcha ONLAYNga Bon tarqatish</div>
                    <input id="adm-all-bon-amt" type="number" min="1" class="adm-input" placeholder="Bon miqdori (masalan 500)">
                    <input id="adm-all-bon-msg" class="adm-input" placeholder="Tabrik matni (SMS)...">
                    <button type="button" id="adm-all-bon-send" class="w-full py-2 rounded-lg bg-gradient-to-r from-pink-500 to-amber-500 text-white text-[10.5px] font-extrabold">🎉 Hammaga tarqatish</button>
                </div>
                <div class="adm-card space-y-2">
                    <div class="flex gap-1.5">
                        <input id="adm-player-search" class="adm-input" placeholder="Nik yoki ID qidirish..." value="${escapeHtml(GAME_STATE.adminSearchQuery || "")}">
                        <button type="button" data-action="adm-add-player" class="px-2.5 py-1 rounded-lg bg-emerald-500/30 border border-emerald-400/50 text-emerald-100 text-[10px] font-extrabold whitespace-nowrap">+ Yangi</button>
                    </div>
                    <div class="space-y-1.5 max-h-[340px] overflow-y-auto modal-scroll pr-0.5">
                        ${filtered.map(p => {
                            const isId1 = p.id === "admin-1" || Number(p.pid) === 1;
                            return `
                                <div class="p-2 rounded-xl bg-white/5 border ${isId1 ? "border-amber-400/60" : "border-white/10"} flex items-center justify-between gap-2">
                                    <div class="min-w-0 flex items-center gap-2">
                                        <span class="text-base">${escapeHtml(p.emoji)}</span>
                                        <div class="min-w-0">
                                            <div class="font-extrabold text-white truncate">${escapeHtml(p.name)} ${isId1 ? `<span class="text-[9px] text-amber-300">[ID 1]</span>` : `<span class="text-[9px] text-slate-400">#${Number(p.pid) || 0}</span>`}</div>
                                            <div class="text-[9.5px] text-slate-300">${Number(p.hearts) || 0} ♥️ • Lv.${Number(p.level) || 1}${p.vip ? " • VIP" : ""}${p.top ? " • TOP" : ""}${p.isBlocked ? " • BLOK" : ""}</div>
                                        </div>
                                    </div>
                                    <div class="flex gap-1 shrink-0">
                                        <button type="button" data-action="open-admin-edit" data-name="${escapeHtml(p.name)}" class="px-2 py-1 rounded-lg bg-amber-500/30 border border-amber-400/50 text-amber-100 text-[9.5px] font-extrabold">Tahrir</button>
                                        ${!isId1 ? `<button type="button" data-action="adm-del-player" data-name="${escapeHtml(p.name)}" class="px-2 py-1 rounded-lg bg-rose-500/25 border border-rose-400/40 text-rose-200 text-[9.5px] font-extrabold">🗑</button>` : ""}
                                    </div>
                                </div>
                            `;
                        }).join("")}
                    </div>
                </div>
            `;
            const sEl = document.getElementById("adm-player-search");
            if (sEl) {
                sEl.addEventListener("input", () => {
                    GAME_STATE.adminSearchQuery = sEl.value;
                    renderAdminPlayersTab(el);
                    const nf = document.getElementById("adm-player-search");
                    if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
                });
            }

            document.getElementById("adm-bon-send")?.addEventListener("click", async () => {
                const pid = Number(document.getElementById("adm-bon-pid")?.value);
                const amt = Number(document.getElementById("adm-bon-amt")?.value);
                if (!pid || !amt) { showToast("ID va Bon miqdorini kiriting!"); return; }
                const res = await window.ShishaOnline?.adminGiveBon(pid, amt);
                showToast(res?.ok ? `✅ ID ${pid} ga ${amt} Bon berildi!` : "Xato: SQL tekshiring");
            });
            document.getElementById("adm-self-vip")?.addEventListener("click", async () => {
                const pid = Number(GAME_STATE.currentUser?.pid) || 1;
                const res = await window.ShishaOnline?.adminSetFlags(pid, true, null);
                showToast(res?.ok ? "⭐ VIP yoqildi!" : "Xato!");
            });
            document.getElementById("adm-self-top")?.addEventListener("click", async () => {
                const pid = Number(GAME_STATE.currentUser?.pid) || 1;
                const res = await window.ShishaOnline?.adminSetFlags(pid, null, true);
                showToast(res?.ok ? "🏆 TOP yoqildi!" : "Xato!");
            });
            document.getElementById("adm-self-bon")?.addEventListener("click", async () => {
                const pid = Number(GAME_STATE.currentUser?.pid) || 1;
                const res = await window.ShishaOnline?.adminGiveBon(pid, 1000);
                showToast(res?.ok ? "💖 +1000 Bon qo'shildi!" : "Xato!");
            });
            document.getElementById("adm-all-bon-send")?.addEventListener("click", async () => {
                const amt = Number(document.getElementById("adm-all-bon-amt")?.value);
                const msg = document.getElementById("adm-all-bon-msg")?.value?.trim();
                if (!amt || amt <= 0) { showToast("Bon miqdorini kiriting!"); return; }
                const res = await window.ShishaOnline?.adminBroadcastBon(amt, msg);
                showToast(res?.ok ? `🎉 ${res.count} ta onlayn o'yinchiga +${amt} Bon tarqatildi!` : "Xato!");
            });
        }

        function addNewAdminPlayer() {
            const idx = players.length;
            const n = `O'yinchi${idx + 1}`;
            const angle = (idx * 30) % 360;
            const rad = (angle * Math.PI) / 180;
            const np = normalizePlayer({
                id: "p-" + Date.now(),
                pid: 900 + idx,
                name: n,
                emoji: "🌟",
                color: "from-cyan-500 to-indigo-600",
                hearts: 200,
                x: Math.round(50 + 38 * Math.cos(rad)),
                y: Math.round(50 + 38 * Math.sin(rad)),
                angle
            }, idx);
            players.push(np);
            renderPlayers();
            scheduleSaveState();
            openAdminEditProfileModal(np.name);
        }

        function deleteAdminPlayer(name) {
            const idx = players.findIndex(p => p.name === name);
            if (idx === -1) return;
            players.splice(idx, 1);
            renderPlayers();
            scheduleSaveState();
            const tb = document.getElementById("admin-tab-body");
            if (tb) renderAdminPlayersTab(tb);
            showToast(`🗑 ${name} o'chirildi.`);
        }

        // BARCHA MAYDONLARNI TAHRIRLASH (ID 1 va hamma o'yinchilar uchun)
        function openAdminEditProfileModal(targetName) {
            const isAdm = Boolean(
                (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.isAdmin) ||
                (typeof GAME_STATE !== "undefined" && GAME_STATE.currentUser && Number(GAME_STATE.currentUser.pid) === 1)
            );
            if (!isAdm) { showToast("🔒 Faqat Admin!"); return; }
            const rec = getProfileRecord(targetName);
            const m = rec.stsMetrics || {};
            const isSeat = players.includes(rec);
            GAME_STATE._pendingAdminAvatar = "";
            const modal = document.getElementById("feature-modal");
            const title = document.getElementById("feature-modal-title");
            const body = document.getElementById("feature-modal-body");
            if (!modal || !title || !body) return;
            title.textContent = `🛡 Tahrirlash: ${rec.name}`;
            body.innerHTML = `
                <div class="space-y-2 text-[11px]">
                    <div class="adm-card space-y-1.5">
                        <div class="grid grid-cols-2 gap-1.5">
                            <div><label class="adm-label">Nik</label><input id="ae-name" class="adm-input" value="${escapeHtml(rec.name)}"></div>
                            <div><label class="adm-label">ID (pid)</label><input id="ae-pid" type="number" class="adm-input" value="${Number(rec.pid) || 1}"></div>
                            <div><label class="adm-label">Yosh</label><input id="ae-age" type="number" class="adm-input" value="${Number(rec.age) || 21}"></div>
                            <div><label class="adm-label">Jinsi</label><select id="ae-gender" class="adm-input"><option value="Erkak" ${rec.gender==="Erkak"?"selected":""}>Erkak</option><option value="Ayol" ${rec.gender==="Ayol"?"selected":""}>Ayol</option><option value="Boshqa" ${rec.gender==="Boshqa"?"selected":""}>Boshqa</option></select></div>
                            <div><label class="adm-label">Davlat</label><input id="ae-country" class="adm-input" value="${escapeHtml(rec.country || "")}"></div>
                            <div><label class="adm-label">Shahar</label><input id="ae-city" class="adm-input" value="${escapeHtml(rec.city || "")}"></div>
                            <div><label class="adm-label">Emoji</label><input id="ae-emoji" class="adm-input" value="${escapeHtml(rec.emoji || "")}"></div>
                            <div><label class="adm-label">Gradient class</label><input id="ae-color" class="adm-input" value="${escapeHtml(rec.color || "")}"></div>
                            <div><label class="adm-label">Level</label><input id="ae-level" type="number" class="adm-input" value="${Number(rec.level) || 1}"></div>
                            <div><label class="adm-label">Status belgisi</label><input id="ae-badge" class="adm-input" value="${escapeHtml(rec.statusBadge || "")}"></div>
                        </div>
                        <div><label class="adm-label">Banner / Avatar URL (https://)</label><input id="ae-banner" class="adm-input" value="${escapeHtml(rec.banner || "")}"></div>
                        <label class="block text-center py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 font-bold cursor-pointer">📷 Rasm yuklash (siqiladi)<input id="ae-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden"></label>
                        <div><label class="adm-label">Iqtibos (Quote)</label><input id="ae-quote" class="adm-input" value="${escapeHtml(rec.quote || "")}"></div>
                        <div><label class="adm-label">BIO / STATUS (100 belgi)</label><textarea id="ae-bio" rows="2" maxlength="100" class="adm-input">${escapeHtml(rec.bio || "")}</textarea></div>
                    </div>

                    <div class="adm-card grid grid-cols-3 gap-1.5">
                        <div><label class="adm-label">Balans ♥️</label><input id="ae-hearts" type="number" class="adm-input" value="${Number(rec.hearts) || 0}"></div>
                        <div><label class="adm-label">Baraban chipta</label><input id="ae-spins" type="number" class="adm-input" value="${Number(rec.barabanSpins) || 0}"></div>
                        <div><label class="adm-label">555 layk</label><input id="ae-555" type="number" class="adm-input" value="${Number(rec.likes555) || 0}"></div>
                        <div><label class="adm-label">Sovg'alar</label><input id="ae-gifts" type="number" class="adm-input" value="${Number(rec.gifts) || 0}"></div>
                        <div><label class="adm-label">G'alabalar</label><input id="ae-wins" type="number" class="adm-input" value="${Number(rec.wins) || 0}"></div>
                        <div><label class="adm-label">O'rin (Rank)</label><input id="ae-rank" type="number" class="adm-input" value="${Number(rec.rank) || 99}"></div>
                        <div class="col-span-3"><label class="adm-label">Kolleksiya yozuvi</label><input id="ae-col" class="adm-input" value="${escapeHtml(rec.collection || "")}"></div>
                    </div>

                    <div class="adm-card space-y-1.5">
                        <div class="font-extrabold text-pink-200">4 ta statistika va reyting</div>
                        <div class="grid grid-cols-4 gap-1">
                            <div><label class="adm-label">💋 son</label><input id="ae-mkiss" type="number" class="adm-input" value="${Number(m.kiss) || 0}"></div>
                            <div><label class="adm-label">💋 #</label><input id="ae-rkiss" type="number" class="adm-input" value="${Number(m.kissRank) || 999}"></div>
                            <div><label class="adm-label">🎵 son</label><input id="ae-mmusic" type="number" class="adm-input" value="${Number(m.music) || 0}"></div>
                            <div><label class="adm-label">🎵 #</label><input id="ae-rmusic" type="number" class="adm-input" value="${Number(m.musicRank) || 999}"></div>
                            <div><label class="adm-label">😊 son</label><input id="ae-msmile" type="number" class="adm-input" value="${Number(m.smile) || 0}"></div>
                            <div><label class="adm-label">😊 #</label><input id="ae-rsmile" type="number" class="adm-input" value="${Number(m.smileRank) || 999}"></div>
                            <div><label class="adm-label">💞 son</label><input id="ae-mkick" type="number" class="adm-input" value="${Number(m.kick) || 0}"></div>
                            <div><label class="adm-label">💞 #</label><input id="ae-rkick" type="number" class="adm-input" value="${Number(m.kickRank) || 999}"></div>
                        </div>
                    </div>

                    <div class="adm-card space-y-1.5">
                        <div class="grid grid-cols-3 gap-1.5">
                            <div><label class="adm-label">Stol ramka</label><select id="ae-tframe" class="adm-input">${TABLE_FRAMES.map(f => `<option value="${escapeHtml(f.key)}" ${rec.tableFrame===f.key?"selected":""}>${escapeHtml(f.name)}</option>`).join("")}</select></div>
                            <div><label class="adm-label">Nik ramka</label><select id="ae-nframe" class="adm-input">${NICK_FRAMES.map(f => `<option value="${escapeHtml(f.key)}" ${rec.nickFrame===f.key?"selected":""}>${escapeHtml(f.name)}</option>`).join("")}</select></div>
                            <div><label class="adm-label">Banner ramka</label><select id="ae-bframe" class="adm-input">${BANNER_FRAMES.filter(f=>!f.exclusive).map(f => `<option value="${escapeHtml(f.key)}" ${rec.bannerFrameKey===f.key?"selected":""}>${escapeHtml(f.name)}</option>`).join("")}</select></div>
                        </div>
                        <div><label class="adm-label">I Love (Uxaj) egasi (bo'sh = yo'q)</label><input id="ae-uxaj" class="adm-input" value="${escapeHtml(rec.uxajEmpty ? "" : (rec.uxajHolder || ""))}"></div>
                        <div class="flex flex-wrap gap-2.5 pt-1">
                            <label class="adm-check"><input type="checkbox" id="ae-vip" ${rec.vip?"checked":""}>VIP</label>
                            <label class="adm-check"><input type="checkbox" id="ae-top" ${rec.top?"checked":""}>TOP</label>
                            <label class="adm-check"><input type="checkbox" id="ae-paid" ${rec.hasPaidSeason?"checked":""}>Pullik Sezon</label>
                            <label class="adm-check"><input type="checkbox" id="ae-friend" ${rec.isFriend?"checked":""}>Do'st</label>
                            <label class="adm-check"><input type="checkbox" id="ae-block" ${rec.isBlocked?"checked":""}>Blok</label>
                            <label class="adm-check"><input type="checkbox" id="ae-ulock" ${rec.uxajLocked?"checked":""}>Uxaj qulf</label>
                            <label class="adm-check"><input type="checkbox" id="ae-klock" ${rec.kissBlocked?"checked":""}>O'pish blok</label>
                        </div>
                    </div>

                    ${isSeat ? `
                    <div class="adm-card grid grid-cols-3 gap-1.5">
                        <div><label class="adm-label">Stol X (%)</label><input id="ae-x" type="number" class="adm-input" value="${Number(rec.x) || 50}"></div>
                        <div><label class="adm-label">Stol Y (%)</label><input id="ae-y" type="number" class="adm-input" value="${Number(rec.y) || 50}"></div>
                        <div><label class="adm-label">Burchak (°)</label><input id="ae-ang" type="number" class="adm-input" value="${Number(rec.angle) || 0}"></div>
                    </div>` : ""}

                    <div class="flex gap-2">
                        <button type="button" data-action="adm-back-players" class="px-3 py-2 rounded-xl bg-white/10 text-slate-200 font-bold">Ortga</button>
                        <button type="button" data-action="adm-save-player" data-name="${escapeHtml(rec.name)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 text-white font-extrabold">💾 Saqlash</button>
                    </div>
                </div>
            `;
            modal.classList.remove("hidden");
            const fileEl = document.getElementById("ae-file");
            if (fileEl) {
                fileEl.addEventListener("change", (ev) => {
                    handleSafeImageUpload(ev.target.files && ev.target.files[0], (dataUrl) => {
                        GAME_STATE._pendingAdminAvatar = dataUrl;
                        showToast("Rasm yuklandi — Saqlashni bosing");
                    });
                });
            }
        }

        function saveAdminProfileEdit(oldName) {
            const isAdm = Boolean(
                (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.isAdmin) ||
                (typeof GAME_STATE !== "undefined" && GAME_STATE.currentUser && Number(GAME_STATE.currentUser.pid) === 1)
            );
            if (!isAdm) return;
            const rec = getProfileRecord(oldName);
            const val = id => document.getElementById(id)?.value ?? "";
            const num = (id, def = 0) => { const n = Number(val(id)); return Number.isFinite(n) ? n : def; };
            const chk = id => Boolean(document.getElementById(id)?.checked);

            const newName = val("ae-name").trim().slice(0, 20);
            if (!newName) { showToast("Nik bo'sh bo'lmasin!"); return; }
            if (newName !== oldName && findPlayerRecord(newName)) { showToast("Bu nik band!"); return; }

            rec.name = newName;
            rec.pid = Math.max(1, num("ae-pid", rec.pid));
            rec.age = Math.max(12, Math.min(99, num("ae-age", rec.age)));
            rec.gender = val("ae-gender") || "Ayol";
            rec.country = val("ae-country").trim();
            rec.city = val("ae-city").trim();
            rec.emoji = val("ae-emoji").trim() || "🙂";
            rec.color = safeGradientClass(val("ae-color"));
            rec.level = Math.max(1, num("ae-level", 1));
            rec.statusBadge = val("ae-badge").trim();
            rec.quote = val("ae-quote").trim();
            rec.bio = val("ae-bio").trim().slice(0, 100);
            const bannerUrl = val("ae-banner").trim();
            if (GAME_STATE._pendingAdminAvatar) {
                rec.customAvatar = GAME_STATE._pendingAdminAvatar;
                rec.banner = GAME_STATE._pendingAdminAvatar;
                GAME_STATE._pendingAdminAvatar = "";
            } else if (bannerUrl && isSafeImageSrc(bannerUrl)) {
                rec.banner = bannerUrl;
                if (!bannerUrl.startsWith("data:")) rec.customAvatar = "";
            }
            rec.hearts = Math.max(0, num("ae-hearts", 0));
            rec.barabanSpins = Math.max(0, num("ae-spins", 0));
            rec.likes555 = Math.max(0, num("ae-555", 0));
            rec.gifts = Math.max(0, num("ae-gifts", 0));
            rec.wins = Math.max(0, num("ae-wins", 0));
            rec.rank = Math.max(1, num("ae-rank", 99));
            rec.collection = val("ae-col").trim();
            rec.stsMetrics = {
                kiss: Math.max(0, num("ae-mkiss", 0)), kissRank: Math.max(1, num("ae-rkiss", 999)),
                music: Math.max(0, num("ae-mmusic", 0)), musicRank: Math.max(1, num("ae-rmusic", 999)),
                smile: Math.max(0, num("ae-msmile", 0)), smileRank: Math.max(1, num("ae-rsmile", 999)),
                kick: Math.max(0, num("ae-mkick", 0)), kickRank: Math.max(1, num("ae-rkick", 999))
            };
            rec.tableFrame = val("ae-tframe") || "none";
            const newNickFrame = val("ae-nframe") || "none";
            if (newNickFrame !== rec.nickFrame) {
                rec.nickFrame = newNickFrame;
                rec.nickFrameExpiresAt = newNickFrame === "none" ? 0 : Date.now() + THIRTY_DAYS_MS;
            }
            const newBFrame = val("ae-bframe") || "default_lux";
            if (newBFrame !== rec.bannerFrameKey) {
                rec.bannerFrameKey = newBFrame;
                rec.bannerFrameExpiresAt = newBFrame === "default_lux" ? 0 : Date.now() + THIRTY_DAYS_MS;
            }
            const ux = val("ae-uxaj").trim();
            rec.uxajHolder = ux || null;
            rec.uxajEmpty = !ux;
            rec.vip = chk("ae-vip");
            rec.top = chk("ae-top");
            rec.hasPaidSeason = chk("ae-paid");
            rec.isFriend = chk("ae-friend");
            rec.isBlocked = chk("ae-block");
            rec.uxajLocked = chk("ae-ulock");
            rec.kissBlocked = chk("ae-klock");
            if (players.includes(rec)) {
                rec.x = Math.max(4, Math.min(96, num("ae-x", rec.x)));
                rec.y = Math.max(6, Math.min(94, num("ae-y", rec.y)));
                rec.angle = num("ae-ang", rec.angle);
            }

            propagatePlayerRename(oldName, newName);
            if (GAME_STATE.currentUser && (rec === GAME_STATE.currentUser || Number(rec.pid) === Number(GAME_STATE.currentUser.pid))) {
                GAME_STATE.currentUser.gender = rec.gender;
                GAME_STATE.currentUser.age = rec.age;
                GAME_STATE.currentUser.country = rec.country;
                GAME_STATE.currentUser.city = rec.city;
                GAME_STATE.currentUser.bio = rec.bio;
                GAME_STATE.currentUser.quote = rec.quote;
                GAME_STATE.currentUser.hearts = rec.hearts;
                GAME_STATE.currentUser.vip = rec.vip;
                GAME_STATE.currentUser.top = rec.top;
                if (window.ShishaOnline && typeof window.ShishaOnline.syncProfile === "function") {
                    try { window.ShishaOnline.syncProfile(); } catch (_) {}
                }
            }
            if (window.ShishaOnline && typeof window.ShishaOnline.adminSetFlags === "function" && Number(rec.pid) > 0) {
                try { window.ShishaOnline.adminSetFlags(rec.pid, rec.vip, rec.top); } catch (_) {}
            }
            syncBalanceUI();
            syncAllFramesEverywhere();
            scheduleSaveState();
            closeFeatureModal();
            if (typeof openProfileModal === "function") {
                openProfileModal(rec.name, rec.emoji, rec.color);
            }
            showToast(`✅ ${rec.name} ma'lumotlari yangilandi!`);
        }

        // TAB 3: PAKETLAR & SEZON
        function renderAdminEconomyTab(el) {
            el.innerHTML = `
                <div class="adm-card space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="font-extrabold text-pink-200">♥️ Bon paketlar</span>
                        <button type="button" data-action="adm-add-pkg" class="px-2 py-0.5 rounded-lg bg-emerald-500/30 border border-emerald-400/50 text-emerald-100 text-[9.5px] font-extrabold">+ Paket</button>
                    </div>
                    <div id="adm-pkg-list" class="space-y-1.5">
                        ${PACKAGES.map((p, i) => `
                            <div class="grid grid-cols-12 gap-1 items-center">
                                <input data-pkg-i="${i}" data-pkg-f="hearts" type="number" class="adm-input col-span-3" value="${Number(p.hearts) || 0}" placeholder="Bon">
                                <input data-pkg-i="${i}" data-pkg-f="price" class="adm-input col-span-4" value="${escapeHtml(p.price)}" placeholder="Narx">
                                <input data-pkg-i="${i}" data-pkg-f="bonus" class="adm-input col-span-4" value="${escapeHtml(p.bonus || "")}" placeholder="Bonus">
                                <button type="button" data-action="adm-del-pkg" data-idx="${i}" class="col-span-1 text-rose-300 font-bold text-xs">✕</button>
                            </div>
                        `).join("")}
                    </div>
                    <button type="button" data-action="adm-save-pkgs" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10.5px] font-extrabold">Paketlarni saqlash</button>
                </div>

                <div class="adm-card space-y-2">
                    <div class="font-extrabold text-amber-200">📅 Sezon mukofotlari (30 kun)</div>
                    <div class="max-h-[250px] overflow-y-auto modal-scroll space-y-1 pr-0.5">
                        ${SEASON_FREE.map((sf, i) => {
                            const sp = SEASON_PAID[i] || { day: sf.day, label: "", type: "hearts", amount: 1 };
                            return `
                                <div class="p-1.5 rounded-lg bg-white/5 border border-white/10 space-y-1">
                                    <div class="text-[9.5px] font-extrabold text-slate-300">Kun ${sf.day}</div>
                                    <div class="grid grid-cols-12 gap-1">
                                        <input data-sf-i="${i}" data-sf-f="label" class="adm-input col-span-5" value="${escapeHtml(sf.label)}" placeholder="Bepul">
                                        <select data-sf-i="${i}" data-sf-f="type" class="adm-input col-span-4"><option value="hearts" ${sf.type==="hearts"?"selected":""}>♥️</option><option value="spins" ${sf.type==="spins"?"selected":""}>Chipta</option><option value="gift" ${sf.type==="gift"?"selected":""}>Sovg'a</option></select>
                                        <input data-sf-i="${i}" data-sf-f="amount" type="number" class="adm-input col-span-3" value="${Number(sf.amount) || 1}">
                                    </div>
                                    <div class="grid grid-cols-12 gap-1">
                                        <input data-sp-i="${i}" data-sp-f="label" class="adm-input col-span-5 border-amber-400/30" value="${escapeHtml(sp.label)}" placeholder="VIP">
                                        <select data-sp-i="${i}" data-sp-f="type" class="adm-input col-span-4 border-amber-400/30"><option value="hearts" ${sp.type==="hearts"?"selected":""}>♥️</option><option value="spins" ${sp.type==="spins"?"selected":""}>Chipta</option><option value="gift" ${sp.type==="gift"?"selected":""}>Sovg'a</option></select>
                                        <input data-sp-i="${i}" data-sp-f="amount" type="number" class="adm-input col-span-3 border-amber-400/30" value="${Number(sp.amount) || 1}">
                                    </div>
                                </div>
                            `;
                        }).join("")}
                    </div>
                    <button type="button" data-action="adm-save-season" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-rose-600 text-white text-[10.5px] font-extrabold">Sezonni saqlash</button>
                </div>
            `;
        }

        // TAB 4: BARABAN & REYTING
        function renderAdminBarabanTab(el) {
            const catNames = Object.keys(ratingData);
            el.innerHTML = `
                <div class="adm-card space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="font-extrabold text-amber-200">🎡 Baraban sektorlari (${barabanPrizes.length})</span>
                        <button type="button" data-action="adm-add-baraban" class="px-2 py-0.5 rounded-lg bg-emerald-500/30 border border-emerald-400/50 text-emerald-100 text-[9.5px] font-extrabold">+ Sektor</button>
                    </div>
                    <div class="max-h-[200px] overflow-y-auto modal-scroll space-y-1 pr-0.5">
                        ${barabanPrizes.map((b, i) => `
                            <div class="grid grid-cols-12 gap-1 items-center">
                                <input data-br-i="${i}" data-br-f="label" class="adm-input col-span-4" value="${escapeHtml(b.label)}">
                                <select data-br-i="${i}" data-br-f="type" class="adm-input col-span-3"><option value="hearts" ${b.type==="hearts"?"selected":""}>♥️</option><option value="spins" ${b.type==="spins"?"selected":""}>Chipta</option><option value="gift" ${b.type==="gift"?"selected":""}>Sovg'a</option></select>
                                <input data-br-i="${i}" data-br-f="amount" type="number" class="adm-input col-span-2" value="${Number(b.amount) || 1}">
                                <input data-br-i="${i}" data-br-f="color" type="color" class="h-7 w-full rounded bg-transparent col-span-2" value="${safeHexColor(b.color)}">
                                <button type="button" data-action="adm-del-baraban" data-idx="${i}" class="col-span-1 text-rose-300 font-bold">✕</button>
                            </div>
                        `).join("")}
                    </div>
                    <button type="button" data-action="adm-save-baraban" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-pink-600 text-white text-[10.5px] font-extrabold">Barabanni saqlash</button>
                </div>

                <div class="adm-card space-y-2">
                    <div class="font-extrabold text-cyan-200">🏆 Reyting tahrirlash</div>
                    <div class="max-h-[220px] overflow-y-auto modal-scroll space-y-2 pr-0.5">
                        ${catNames.map(cat => `
                            <div class="p-1.5 rounded-lg bg-white/5 border border-white/10 space-y-1">
                                <div class="flex items-center justify-between">
                                    <span class="text-[10px] font-extrabold text-pink-200">${escapeHtml(cat)}</span>
                                    <button type="button" data-action="adm-add-rating-row" data-cat="${escapeHtml(cat)}" class="text-[9px] text-emerald-300 font-bold">+ Qator</button>
                                </div>
                                ${(ratingData[cat] || []).map((r, ri) => `
                                    <div class="grid grid-cols-12 gap-1 items-center">
                                        <input data-rt-cat="${escapeHtml(cat)}" data-rt-i="${ri}" data-rt-f="emoji" class="adm-input col-span-2" value="${escapeHtml(r.emoji)}">
                                        <input data-rt-cat="${escapeHtml(cat)}" data-rt-i="${ri}" data-rt-f="name" class="adm-input col-span-6" value="${escapeHtml(r.name)}">
                                        <input data-rt-cat="${escapeHtml(cat)}" data-rt-i="${ri}" data-rt-f="score" type="number" class="adm-input col-span-3" value="${Number(r.score) || 0}">
                                        <button type="button" data-action="adm-del-rating-row" data-cat="${escapeHtml(cat)}" data-idx="${ri}" class="col-span-1 text-rose-300 font-bold">✕</button>
                                    </div>
                                `).join("")}
                            </div>
                        `).join("")}
                    </div>
                    <button type="button" data-action="adm-save-rating" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-[10.5px] font-extrabold">Reytingni saqlash</button>
                </div>
            `;
        }

        // TAB 5: RAMKALAR & YOUTUBE
        function renderAdminFramesTab(el) {
            el.innerHTML = `
                <div class="adm-card space-y-2">
                    <div class="font-extrabold text-amber-200">💎 Banner ramkalar (${BANNER_FRAMES.length})</div>
                    <div class="max-h-[150px] overflow-y-auto modal-scroll space-y-1 pr-0.5">
                        ${BANNER_FRAMES.map((f, i) => `
                            <div class="grid grid-cols-12 gap-1 items-center">
                                <input data-bf-i="${i}" data-bf-f="name" class="adm-input col-span-6" value="${escapeHtml(f.name)}">
                                <input data-bf-i="${i}" data-bf-f="price" type="number" class="adm-input col-span-3" value="${Number(f.price) || 0}" ${f.exclusive ? "disabled" : ""}>
                                <input data-bf-i="${i}" data-bf-f="days" type="number" class="adm-input col-span-3" value="${Number(f.days) || 30}" placeholder="kun">
                            </div>
                        `).join("")}
                    </div>
                    <div class="font-extrabold text-cyan-200 pt-1">🖼️ Stol ramkalari (${TABLE_FRAMES.length})</div>
                    <div class="max-h-[150px] overflow-y-auto modal-scroll space-y-1 pr-0.5">
                        ${TABLE_FRAMES.map((f, i) => `
                            <div class="grid grid-cols-12 gap-1 items-center">
                                <input data-tf-i="${i}" data-tf-f="name" class="adm-input col-span-5" value="${escapeHtml(f.name)}">
                                <input data-tf-i="${i}" data-tf-f="price" type="number" class="adm-input col-span-3" value="${Number(f.price) || 0}">
                                <select data-tf-i="${i}" data-tf-f="cat" class="adm-input col-span-4"><option value="skromniy" ${f.cat==="skromniy"?"selected":""}>Skromniy</option><option value="bagatiy" ${f.cat==="bagatiy"?"selected":""}>Bagatiy</option><option value="para" ${f.cat==="para"?"selected":""}>Para</option></select>
                            </div>
                        `).join("")}
                    </div>
                    <div class="font-extrabold text-pink-200 pt-1">🏷️ Nik ramkalari (${NICK_FRAMES.length})</div>
                    <div class="max-h-[150px] overflow-y-auto modal-scroll space-y-1 pr-0.5">
                        ${NICK_FRAMES.map((f, i) => `
                            <div class="grid grid-cols-12 gap-1 items-center">
                                <input data-nf-i="${i}" data-nf-f="name" class="adm-input col-span-5" value="${escapeHtml(f.name)}">
                                <input data-nf-i="${i}" data-nf-f="price" type="number" class="adm-input col-span-3" value="${Number(f.price) || 0}">
                                <input data-nf-i="${i}" data-nf-f="badge" class="adm-input col-span-4" value="${escapeHtml(f.badge || "")}" placeholder="emoji">
                            </div>
                        `).join("")}
                    </div>
                    <button type="button" data-action="adm-save-frames" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-pink-600 text-white text-[10.5px] font-extrabold">Ramkalarni saqlash</button>
                </div>

                <div class="adm-card space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="font-extrabold text-rose-200">▶ YouTube Mashhur (${YT_POPULAR_TRACKS.length})</span>
                        <button type="button" data-action="adm-add-yt" class="px-2 py-0.5 rounded-lg bg-emerald-500/30 border border-emerald-400/50 text-emerald-100 text-[9.5px] font-extrabold">+ Trek</button>
                    </div>
                    <div class="max-h-[150px] overflow-y-auto modal-scroll space-y-1 pr-0.5">
                        ${YT_POPULAR_TRACKS.map((t, i) => `
                            <div class="grid grid-cols-12 gap-1 items-center">
                                <input data-yt-i="${i}" data-yt-f="id" class="adm-input col-span-3" value="${escapeHtml(t.id)}" placeholder="11-ID">
                                <input data-yt-i="${i}" data-yt-f="title" class="adm-input col-span-6" value="${escapeHtml(t.title)}" placeholder="Nomi">
                                <input data-yt-i="${i}" data-yt-f="duration" class="adm-input col-span-2" value="${escapeHtml(t.duration)}" placeholder="03:00">
                                <button type="button" data-action="adm-del-yt" data-idx="${i}" class="col-span-1 text-rose-300 font-bold">✕</button>
                            </div>
                        `).join("")}
                    </div>
                    <label class="adm-label">Chat Muzika sovg'a treklari (har qator = 1 trek)</label>
                    <textarea id="adm-music-tracks" rows="3" class="adm-input">${escapeHtml((GAME_CONFIG.musicTracks || []).join("\n"))}</textarea>
                    <button type="button" data-action="adm-save-yt" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-purple-600 text-white text-[10.5px] font-extrabold">Muzika & YT saqlash</button>
                </div>
            `;
        }

        // TAB 6: XAVFSIZLIK & BACKUP
        function renderAdminSecurityTab(el) {
            let kb = 0;
            try {
                for (let i = 0; i < localStorage.length; i++) {
                    const k = localStorage.key(i);
                    kb += ((k || "").length + (localStorage.getItem(k) || "").length) * 2;
                }
            } catch (_) {}
            el.innerHTML = `
                <div class="adm-card space-y-2">
                    <div class="font-extrabold text-amber-200">🔑 Admin PIN kodni o'zgartirish</div>
                    <input id="adm-pin-old" type="password" inputmode="numeric" maxlength="12" class="adm-input" placeholder="Amaldagi PIN kod">
                    <input id="adm-pin-new" type="password" inputmode="numeric" maxlength="12" class="adm-input" placeholder="Yangi PIN (4–12 raqam)">
                    <button type="button" data-action="adm-change-pin" class="w-full py-1.5 rounded-lg bg-amber-500/35 border border-amber-400/60 text-amber-100 font-extrabold">PIN ni yangilash</button>
                </div>
                <div class="adm-card space-y-2">
                    <div class="font-extrabold text-cyan-200">💾 Zaxira nusxa (JSON) — Xotira: ${(kb / 1024).toFixed(1)} KB</div>
                    <div class="grid grid-cols-2 gap-2">
                        <button type="button" data-action="adm-export-json" class="py-2 rounded-lg bg-cyan-500/25 border border-cyan-400/50 text-cyan-100 font-extrabold">⬇ Export JSON</button>
                        <button type="button" data-action="adm-import-json" class="py-2 rounded-lg bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 font-extrabold">⬆ Import JSON</button>
                    </div>
                </div>
                <div class="adm-card space-y-2">
                    <div class="text-[10px] text-slate-300 leading-relaxed">
                        Eslatma: bu versiya hozircha brauzerda (localStorage) ishlaydi. Yashirin PIN va berkitilgan interfeys oddiy o'yinchilardan himoya qiladi; real onlayn server qo'shilganda tekshiruvni Supabase/backendga ko'chirish kerak.
                    </div>
                    <button type="button" data-action="adm-logout" class="w-full py-2 rounded-lg bg-white/10 border border-white/25 text-white font-extrabold">🚪 Chiqish (O'yinchi rejimi)</button>
                    <button type="button" data-action="adm-factory-reset" class="w-full py-2 rounded-lg bg-rose-600/30 border border-rose-400/60 text-rose-100 font-extrabold">⚠️ Standart holatga qaytarish</button>
                </div>
            `;
        }

        function exportAdminJson() {
            const blob = new Blob([JSON.stringify(buildSnapshot(), null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `shisha-oyini-backup-${todayKey()}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            showToast("⬇ JSON zaxira nusxa yuklandi");
        }

        function handleAdminImportFile(ev) {
            const file = ev.target.files && ev.target.files[0];
            ev.target.value = "";
            if (!file) return;
            if (file.size > 4 * 1024 * 1024) { showToast("JSON fayl 4 MB dan kichik bo'lsin!"); return; }
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const data = JSON.parse(String(reader.result || "{}"));
                    applyLoadedSnapshot(data);
                    saveGameStateNow();
                    renderTopNav();
                    renderPlayers();
                    renderChat();
                    applyGlobalConfigUI();
                    openNavModal("admin");
                    showToast("✅ Zaxira nusxa muvaffaqiyatli yuklandi!");
                } catch (_) {
                    showToast("❌ JSON fayl noto'g'ri formatda!");
                }
            };
            reader.readAsText(file);
        }

