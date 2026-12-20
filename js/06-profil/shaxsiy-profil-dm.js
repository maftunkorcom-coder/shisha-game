"use strict";
// === Shaxsiy chat (DM) va Bon berish oynasi ===
        // === PROFIL PASTI, DM, BON BERISH, SOZLAMA, MUZIKA, UXAJ, QULFLAR ===
        function ensureDmStore(name) {
            if (!GAME_STATE.dmThreads[name]) {
                GAME_STATE.dmThreads[name] = [
                    { sender: name, text: "Salom! Do'stlashganimizdan xursandman 😊", time: "Hozir" }
                ];
            }
            return GAME_STATE.dmThreads[name];
        }

        function openDmModal(rec) {
            GAME_STATE.activeDmTarget = rec.name;
            ensureDmStore(rec.name);
            const modal = document.getElementById("dm-chat-modal");
            const title = document.getElementById("dm-target-name");
            const av = document.getElementById("dm-target-emoji");
            if (title) title.textContent = rec.name;
            if (av) {
                av.className = `w-8 h-8 rounded-full bg-gradient-to-br ${safeGradientClass(rec.color)} border border-white/40 flex items-center justify-center text-base flex-shrink-0`;
                av.textContent = rec.emoji || "🙂";
            }
            renderDmMessages();
            if (modal) modal.classList.remove("hidden");
        }

        function closeDmModal() {
            const modal = document.getElementById("dm-chat-modal");
            if (modal) modal.classList.add("hidden");
        }

        function renderDmMessages() {
            const box = document.getElementById("dm-messages-list");
            if (!box) return;
            const list = ensureDmStore(GAME_STATE.activeDmTarget || "Malika");
            box.innerHTML = list.map(m => {
                const mine = m.sender === GAME_STATE.currentUser.name || m.sender === "Siz";
                return `
                    <div class="flex ${mine ? "justify-end" : "justify-start"}">
                        <div class="max-w-[82%] px-2.5 py-1.5 rounded-xl text-[11px] leading-snug ${mine ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white" : "bg-white/10 text-slate-100 border border-white/10"}">
                            <div>${escapeHtml(m.text)}</div>
                            <div class="text-[8.5px] opacity-70 mt-0.5 text-right">${escapeHtml(m.time || "")}</div>
                        </div>
                    </div>
                `;
            }).join("");
            box.scrollTop = box.scrollHeight;
        }

        function sendDmMessage(event) {
            event.preventDefault();
            const inp = document.getElementById("dm-chat-input");
            if (!inp) return;
            const maxLen = Math.max(10, Number(GAME_CONFIG.chatMaxLength) || 100);
            const txt = inp.value.trim().slice(0, maxLen);
            if (!txt) return;
            const target = GAME_STATE.activeDmTarget || "Malika";
            const store = ensureDmStore(target);
            const now = new Date();
            store.push({ sender: GAME_STATE.currentUser.name, text: txt, time: now.toTimeString().slice(0, 5) });
            inp.value = "";
            if (store.length > 60) store.splice(0, store.length - 60);
            scheduleSaveState();
            renderDmMessages();
        }

        function openGiftBonModal(rec) {
            if (isSelfRecord(rec) && !GAME_STATE.isAdmin) {
                showToast("O'zingizga bon yubora olmaysiz!");
                return;
            }
            const used = getDailyBonUsed();
            const limit = Math.max(0, Number(GAME_CONFIG.dailyBonLimit) || 10000);
            const pct = Math.max(1, Math.min(100, Number(GAME_CONFIG.bonReceivePercent) || 50));
            const remaining = Math.max(0, limit - used);
            const modal = document.getElementById("feature-modal");
            const title = document.getElementById("feature-modal-title");
            const body = document.getElementById("feature-modal-body");
            if (!modal || !title || !body) return;
            title.textContent = `♥️ Bon berish — ${rec.name}`;
            body.innerHTML = `
                <div class="space-y-2.5 text-xs">
                    <div class="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-100 leading-relaxed">
                        Sizdan yechilgan bonning <strong>${pct}%</strong> qismi <strong>${escapeHtml(rec.name)}</strong> hisobiga o'tadi.
                        ${pct === 50 ? "Faqat juft son kiriting (masalan: 10 → 5)." : ""}
                        <div class="mt-1 text-[10.5px] text-amber-200 font-bold">Kunlik limit: ${used} / ${limit} (Qoldi: ${remaining} ♥️)</div>
                    </div>
                    <input id="gift-bon-amount" type="number" min="2" max="${remaining}" step="${pct === 50 ? "2" : "1"}" placeholder="Miqdor kiriting..." class="adm-input text-white font-bold">
                    <div id="gift-bon-preview" class="text-[10.5px] text-cyan-200 font-bold"></div>
                    <div class="flex gap-2">
                        <button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-white/10 text-slate-200 font-bold">Bekor</button>
                        <button type="button" data-action="confirm-gift-bon" data-name="${escapeHtml(rec.name)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-extrabold">Yuborish</button>
                    </div>
                </div>
            `;
            modal.classList.remove("hidden");
            const amtEl = document.getElementById("gift-bon-amount");
            const prevEl = document.getElementById("gift-bon-preview");
            if (amtEl && prevEl) {
                amtEl.addEventListener("input", () => {
                    const v = Math.floor(Number(amtEl.value) || 0);
                    prevEl.textContent = v > 0 ? `Sizdan: -${v} ♥️ • ${rec.name} ga: +${Math.floor(v * pct / 100)} ♥️` : "";
                });
            }
        }

        // TUZATILGAN: o'ziga o'zi taqiqlangan, toq son yo'qotish yo'q, limit saqlanadi, oлувчи hearts oshadi!
        function confirmGiftBon(targetName) {
            const rec = getProfileRecord(targetName);
            if (isSelfRecord(rec) && !GAME_STATE.isAdmin) { showToast("O'zingizga bon yubora olmaysiz!"); return; }
            const inp = document.getElementById("gift-bon-amount");
            const raw = Number(inp ? inp.value : 0);
            if (!Number.isInteger(raw) || raw < 2) { showToast("Kamida 2 butun son kiriting!"); return; }
            const pct = Math.max(1, Math.min(100, Number(GAME_CONFIG.bonReceivePercent) || 50));
            if (pct === 50 && raw % 2 !== 0) { showToast("50% qoidada faqat juft son kiriting (masalan: 10)!"); return; }
            const limit = Math.max(0, Number(GAME_CONFIG.dailyBonLimit) || 10000);
            const used = getDailyBonUsed();
            if (used + raw > limit) { showToast(`Kunlik limit (${limit}) dan oshib ketdi!`); return; }
            if (GAME_STATE.currentUser.hearts < raw) { showToast(`Yetarli ♥️ yo'q! Balans: ${GAME_STATE.currentUser.hearts}`); return; }
            const received = Math.floor(raw * pct / 100);
            if (received <= 0) { showToast("Yuborish miqdori juda kichik!"); return; }

            GAME_STATE.currentUser.hearts -= raw;
            rec.hearts = (Number(rec.hearts) || 0) + received;
            rec.gifts = (Number(rec.gifts) || 0) + received;
            addDailyBonUsed(raw);
            syncBalanceUI();
            scheduleSaveState();
            addChatMessage({ text: `♥️ ${GAME_STATE.currentUser.name} → ${rec.name} ga ${received} bon yubordi (-${raw} ♥️)!`, isSystem: true });
            closeFeatureModal();
            showToast(`✅ ${rec.name} ga +${received} ♥️ o'tdi!`);
        }

