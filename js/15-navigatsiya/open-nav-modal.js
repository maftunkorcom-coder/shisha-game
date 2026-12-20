"use strict";
// === Yuqori panel modallari bog'lagichi ===
        // === YUQORI PANEL MODALLARI ===
        async function openNavModal(id) {
            if (id === "admin" && !GAME_STATE.isAdmin) {
                return; // Oddiy o'yinchilarga bloklangan!
            }
            const modal = document.getElementById("feature-modal");
            const titleEl = document.getElementById("feature-modal-title");
            const bodyEl = document.getElementById("feature-modal-body");
            if (!modal || !titleEl || !bodyEl) return;

            if (id === "hearts") {
                titleEl.textContent = "🎁 Bon va Paketlar";
                const pkgs = await DataService.fetchPackages();
                renderBonSectionInto(bodyEl, pkgs);
            } else if (id === "season") {
                titleEl.textContent = "📅 Sezon (30 kun)";
                renderSeasonModalBody(bodyEl);
            } else if (id === "baraban") {
                titleEl.textContent = "🎡 Baraban";
                const ex = GAME_CONFIG.spinExchange;
                bodyEl.innerHTML = `
                    <div class="flex flex-col items-center gap-3">
                        <div class="w-full p-2 rounded-xl bg-white/5 border border-white/15 flex items-center justify-between text-[11px]">
                            <span class="font-bold text-slate-200">Chiptalar: <strong id="baraban-spins-count" class="text-amber-300 text-sm">${GAME_STATE.currentUser.barabanSpins}</strong></span>
                            <button type="button" data-action="exchange-spins" class="px-2.5 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold active:scale-95 transition">${ex.heartsCost} ♥️ → ${ex.spinsPerPack}</button>
                        </div>
                        <div class="relative w-[240px] h-[240px] flex items-center justify-center">
                            <div class="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-amber-300 drop-shadow"></div>
                            <svg id="baraban-wheel" viewBox="0 0 260 260" class="w-[240px] h-[240px] rounded-full border-4 border-amber-300/80 shadow-xl" style="transition: transform 4s cubic-bezier(0.12, 0.8, 0.14, 1); transform: rotate(${GAME_STATE.barabanRotation}deg);">
                                ${buildBarabanSvgSlices()}
                                <circle cx="130" cy="130" r="24" fill="#0f172a" stroke="#fbbf24" stroke-width="3"></circle>
                                <text x="130" y="135" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="800">🎡</text>
                            </svg>
                        </div>
                        <button type="button" id="baraban-spin-btn" data-action="spin-baraban" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 text-white font-extrabold text-sm shadow-lg active:scale-95 transition">Aylantirish (1 chipta)</button>
                        <div id="baraban-result" class="hidden w-full text-center p-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 text-xs font-extrabold"></div>
                    </div>
                `;
            } else if (id === "rating") {
                titleEl.textContent = "🏆 Reyting";
                renderRatingModalBody(bodyEl);
            } else if (id === "menu") {
                titleEl.textContent = "☰ Yangiliklar & H/K";
                bodyEl.innerHTML = `
                    <div class="space-y-3 text-xs">
                        <div class="p-3 rounded-xl bg-white/5 border border-white/15">
                            <h4 class="font-extrabold text-pink-200 mb-1.5">📰 Yangiliklar</h4>
                            <ul class="space-y-1.5 text-slate-200 list-disc pl-4">
                                ${(GAME_CONFIG.newsList || []).map(n => `<li>${escapeHtml(n)}</li>`).join("")}
                            </ul>
                        </div>
                        <div class="p-3 rounded-xl bg-white/5 border border-white/15">
                            <h4 class="font-extrabold text-amber-200 mb-1.5">📜 H/K (Qoidalar)</h4>
                            <p class="text-slate-200 leading-relaxed whitespace-pre-line">${escapeHtml(GAME_CONFIG.rulesText || "")}</p>
                        </div>
                    </div>
                `;
            } else if (id === "settings") {
                titleEl.textContent = "⚙ Nastroyka";
                bodyEl.innerHTML = `
                    <div class="space-y-2 text-xs">
                        ${renderSettingToggle("sound", "Ovoz effektlari")}
                        ${renderSettingToggle("animations", "Animatsiyalar")}
                        ${renderSettingToggle("liteMode", "Lite GPU rejimi (qotmaslik)")}
                        ${renderSettingToggle("notifications", "Bildirishnomalar")}
                        <div class="text-[10px] text-slate-400 text-center pt-1">
                            Telefonlarda qotish sezilsa, Lite GPU rejimini yoqib qo'ying.
                        </div>
                    </div>
                `;
            } else if (id === "admin") {
                titleEl.textContent = "🛡 ID 1 Admin Panel";
                renderAdminPanel(bodyEl);
            } else if (id === "lenta") {
                titleEl.textContent = "👥 Lenta & Stollar";
                renderLentaModalBody(bodyEl);
            }
            modal.classList.remove("hidden");
        }

