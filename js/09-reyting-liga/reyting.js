"use strict";
// === Reyting oynasi ===
        function renderRatingModalBody(body) {
            const tabs = Object.keys(ratingData);
            if (!tabs.includes(GAME_STATE.activeRatingTab)) GAME_STATE.activeRatingTab = tabs[0] || "";
            const rows = ratingData[GAME_STATE.activeRatingTab] || [];
            body.innerHTML = `
                <div class="flex gap-1.5 overflow-x-auto modal-scroll pb-1.5 mb-2.5">
                    ${tabs.map(t => `<button type="button" data-action="rating-tab" data-tab="${escapeHtml(t)}" class="px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap border ${GAME_STATE.activeRatingTab === t ? "bg-pink-500/35 border-pink-300 text-white" : "bg-white/5 border-white/15 text-slate-300"}">${escapeHtml(t)}</button>`).join("")}
                </div>
                <div class="space-y-1.5">
                    ${rows.map((r, i) => `
                        <div class="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                            <div class="flex items-center gap-2">
                                <span class="w-5 text-center font-extrabold ${i === 0 ? "text-amber-300" : i === 1 ? "text-slate-200" : "text-orange-300"}">${i + 1}</span>
                                <span>${escapeHtml(r.emoji)}</span>
                                <span class="font-bold text-white">${escapeHtml(r.name)}</span>
                            </div>
                            <span class="font-extrabold text-pink-200">${Number(r.score) || 0}</span>
                        </div>
                    `).join("")}
                </div>
            `;
        }

