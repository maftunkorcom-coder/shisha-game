"use strict";
// === Stoldan chiqarish ovoz berishi (kick vote) va bloklash ===
        // === STOLDAN CHIQARISH & BLOKLASH ===
        function startKickVote(targetName) {
            const rec = getProfileRecord(targetName);
            if (Number(rec.pid) === 1 || rec.id === "admin-1") {
                showToast("ID 1 ni stoldan chiqarib bo'lmaydi!");
                return;
            }
            GAME_STATE.kickVote = { target: targetName, out: 0, stay: 0, voted: false };
            const modal = document.getElementById("kick-vote-modal");
            const desc = document.getElementById("kick-vote-target-text");
            const stayEl = document.getElementById("kick-vote-stay-count");
            const outEl = document.getElementById("kick-vote-out-count");
            if (desc) desc.textContent = `"${targetName}" stoldan chiqarilsinmi?`;
            if (stayEl) stayEl.textContent = "0";
            if (outEl) outEl.textContent = "0";
            if (modal) modal.classList.remove("hidden");
        }

        // TUZATILGAN: "Ketsin" ko'pchilik bo'lsa o'yinchini stoldan real olib tashlaydi!
        function castKickVote(choice) {
            const v = GAME_STATE.kickVote;
            const modal = document.getElementById("kick-vote-modal");
            if (!v || v.voted) { if (modal) modal.classList.add("hidden"); return; }
            v.voted = true;
            if (choice === "out") v.out += 1;
            else v.stay += 1;
            const stayEl = document.getElementById("kick-vote-stay-count");
            const outEl = document.getElementById("kick-vote-out-count");
            if (stayEl) stayEl.textContent = String(v.stay);
            if (outEl) outEl.textContent = String(v.out);
            setTimeout(() => {
                if (modal) modal.classList.add("hidden");
                if (v.out > v.stay) {
                    const idx = players.findIndex(p => p.name === v.target);
                    if (idx !== -1) {
                        const kicked = players[idx];
                        if (Number(kicked.pid) !== 1 && kicked.id !== "admin-1") {
                            players.splice(idx, 1);
                            renderPlayers();
                            closeProfileModal();
                            scheduleSaveState();
                        }
                    }
                    const me = GAME_STATE.currentUser;
                    if (me.stsMetrics) me.stsMetrics.kick = (Number(me.stsMetrics.kick) || 0) + 1;
                    addChatMessage({ text: `⚖️ Ovoz berish yakuni: ${v.target} stoldan chiqarildi (${v.out}:${v.stay}).`, isSystem: true });
                    showToast(`${v.target} stoldan chiqarildi!`);
                } else {
                    addChatMessage({ text: `⚖️ Ovoz berish yakuni: ${v.target} stolda qoldi (${v.out}:${v.stay}).`, isSystem: true });
                    showToast(`${v.target} stolda qoldi!`);
                }
                GAME_STATE.kickVote = null;
            }, 420);
        }

        function togglePlayerBlock(targetName) {
            const rec = getProfileRecord(targetName);
            if (Number(rec.pid) === 1 || rec.id === "admin-1") { showToast("ID 1 ni bloklab bo'lmaydi!"); return; }
            rec.isBlocked = !rec.isBlocked;
            scheduleSaveState();
            renderChat();
            if (rec.isBlocked) {
                closeProfileModal();
                showToast(`🚫 ${targetName} bloklandi.`);
            } else {
                selectProfileTopTab(5);
                showToast(`✅ ${targetName} blokdan ochildi.`);
            }
        }

