"use strict";
// === 30 kunlik sezon oynasi va mukofot olish ===
        function renderSeasonModalBody(body) {
            const tab = GAME_STATE.activeSeasonTab;
            const list = tab === "free" ? SEASON_FREE : SEASON_PAID;
            const claimed = tab === "free" ? GAME_STATE.claimedFreeDays : GAME_STATE.claimedPaidDays;
            body.innerHTML = `
                <div class="flex gap-2 mb-3">
                    <button type="button" data-action="season-tab" data-tab="free" class="flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === "free" ? "bg-emerald-500/30 border-emerald-300 text-white" : "bg-white/5 border-white/15 text-slate-300"}">Bepul</button>
                    <button type="button" data-action="season-tab" data-tab="paid" class="flex-1 py-1.5 rounded-xl text-xs font-extrabold border ${tab === "paid" ? "bg-amber-500/30 border-amber-300 text-white" : "bg-white/5 border-white/15 text-slate-300"}">Pullik (VIP)</button>
                </div>
                ${tab === "paid" && !GAME_STATE.currentUser.hasPaidSeason ? `<div class="p-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[11px] text-amber-100 mb-2.5 text-center">Pullik sezon qulflangan (admin faollashtiradi).</div>` : ""}
                <div class="grid grid-cols-5 gap-1.5">
                    ${list.map(it => {
                        const d = Number(it.day);
                        const isClaimed = claimed.has(d);
                        return `
                            <button type="button" data-action="claim-season" data-day="${d}" data-tab="${tab}" class="p-1.5 rounded-xl border text-center active:scale-95 transition ${isClaimed ? "bg-emerald-500/25 border-emerald-400/60 opacity-75" : "bg-white/5 border-white/15 hover:bg-white/10"}">
                                <div class="text-[9.5px] text-slate-300 font-bold">Kun ${d}</div>
                                <div class="text-[10px] font-extrabold ${tab === "paid" ? "text-amber-200" : "text-pink-200"} mt-0.5 leading-tight">${escapeHtml(it.label)}</div>
                                <div class="text-[8.5px] mt-0.5 ${isClaimed ? "text-emerald-300" : "text-slate-400"}">${isClaimed ? "Olindi" : "Olish"}</div>
                            </button>
                        `;
                    }).join("")}
                </div>
            `;
        }

        function claimSeasonReward(day, type) {
            const d = Number(day);
            if (type === "paid" && !GAME_STATE.currentUser.hasPaidSeason) { showToast("Pullik sezon hali ochilmagan!"); return; }
            const set = type === "free" ? GAME_STATE.claimedFreeDays : GAME_STATE.claimedPaidDays;
            if (set.has(d)) { showToast(`${d}-kun sovg'asi olingan`); return; }
            const list = type === "free" ? SEASON_FREE : SEASON_PAID;
            const item = list.find(x => Number(x.day) === d);
            const amt = Math.max(1, Number(item && item.amount) || d * 2);
            if (item && item.type === "spins") GAME_STATE.currentUser.barabanSpins += amt;
            else if (item && item.type === "gift") {
                GAME_STATE.currentUser.gifts += amt;
                GAME_STATE.currentUser.inventory[item.label] = (Number(GAME_STATE.currentUser.inventory[item.label]) || 0) + amt;
            } else {
                GAME_STATE.currentUser.hearts += amt;
            }
            set.add(d);
            syncBalanceUI();
            scheduleSaveState();
            showToast(`✅ ${d}-kun mukofoti: ${item ? item.label : amt}`);
            renderSeasonModalBody(document.getElementById("feature-modal-body"));
        }

