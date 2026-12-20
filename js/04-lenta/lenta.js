"use strict";
// === Lenta & Stollar bo'limi (openNavModal ichidan ajratilgan) ===
        function renderLentaModalBody(bodyEl) {
                const tables = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
                bodyEl.innerHTML = `
                    <div class="space-y-3">
                        <div>
                            <div class="text-[11px] font-bold text-slate-300 mb-1.5">Stolni tanlang:</div>
                            <div class="grid grid-cols-4 gap-1.5">
                                ${tables.map(n => `
                                    <button type="button" data-action="switch-table" data-num="${n}" class="py-1.5 rounded-lg text-xs font-extrabold border ${GAME_STATE.activeTable === n ? "bg-gradient-to-r from-pink-500 to-purple-600 border-white/60 text-white" : "bg-white/5 border-white/15 text-slate-200"}">Stol #${n}</button>
                                `).join("")}
                            </div>
                        </div>
                        <div>
                            <div class="text-[11px] font-bold text-slate-300 mb-1.5">Stol #${GAME_STATE.activeTable} o'yinchilari (${players.length}):</div>
                            <div class="space-y-1.5">
                                ${players.map(p => `
                                    <button type="button" data-action="lenta-open-profile" data-name="${escapeHtml(p.name)}" class="w-full p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between text-xs active:scale-95 transition">
                                        <span class="flex items-center gap-2"><span>${escapeHtml(p.emoji)}</span>${getPlayerNickHtml(p, "text-[11px]")}</span>
                                        <span class="text-[10px] text-emerald-300 font-bold">Onlayn</span>
                                    </button>
                                `).join("")}
                            </div>
                        </div>
                    </div>
                `;
        }
