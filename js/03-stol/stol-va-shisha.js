"use strict";
// === 12 o'rinli stol (renderPlayers) va shisha aylantirish (spinBottle) ===
        // === STOL VA CHAT (incremental append bilan qotmaydi!) ===
        function renderPlayers() {
            const table = document.getElementById("game-table");
            if (!table) return;
            const frag = document.createDocumentFragment();
            table.querySelectorAll(".seat-slot").forEach(el => el.remove());

            players.forEach(p => {
                const slot = document.createElement("div");
                slot.className = "seat-slot";
                slot.style.left = `${Math.max(4, Math.min(96, Number(p.x) || 50))}%`;
                slot.style.top = `${Math.max(6, Math.min(94, Number(p.y) || 50))}%`;
                const fObj = getTableFrameByKey(p.tableFrame || "none");
                const avatarFrameCls = fObj ? `${fObj.cls} ${fObj.anim || ""}` : "border-2 border-white/40";
                const safeColor = safeGradientClass(p.color);
                const safeName = escapeHtml(p.name);
                const safeEmoji = escapeHtml(p.emoji || "🙂");
                const seatMedia = (p.customAvatar && isSafeImageSrc(p.customAvatar))
                    ? `<img src="${escapeHtml(p.customAvatar)}" alt="${safeName}" loading="lazy" decoding="async" class="w-full h-full object-cover rounded-[inherit]" />`
                    : `<span>${safeEmoji}</span>`;
                slot.innerHTML = `
                    <div class="seat-card flex flex-col items-center cursor-pointer" id="seat-${escapeHtml(p.id)}" data-action="open-profile" data-name="${safeName}">
                        <div class="seat-avatar relative w-[62px] h-[62px] overflow-hidden bg-gradient-to-br ${safeColor} ${escapeHtml(avatarFrameCls)} flex items-center justify-center text-3xl shadow-lg transition-all duration-300">
                            ${seatMedia}
                        </div>
                        <div class="seat-name -mt-[7px] relative z-20 max-w-[82px] text-center truncate transition-all duration-300">
                            ${getPlayerNickHtml(p, "text-[9px] px-1.5 py-[1px]")}
                        </div>
                    </div>
                `;
                frag.appendChild(slot);
            });
            table.appendChild(frag);
        }


        // === SHISHA AYLANTIRISH (GPU will-change faqat aylanishda!) ===
        function spinBottle() {
            if (GAME_STATE.isSpinning) return;
            if (players.length < 2) { showToast("Stolda kamida 2 ta o'yinchi kerak!"); return; }
            GAME_STATE.isSpinning = true;
            const bottle = document.getElementById("bottle");
            if (!bottle) { GAME_STATE.isSpinning = false; return; }
            document.querySelectorAll(".seat-avatar.winner-ring").forEach(el => el.classList.remove("winner-ring"));
            bottle.classList.add("is-spinning");

            const idx = Math.floor(Math.random() * players.length);
            const winner = players[idx];
            const curMod = ((GAME_STATE.currentRotation % 360) + 360) % 360;
            const delta = ((Number(winner.angle) || 0) - curMod + 360) % 360;
            GAME_STATE.currentRotation += 360 * 5 + delta;
            bottle.style.transform = `rotate(${GAME_STATE.currentRotation}deg)`;

            setTimeout(() => {
                bottle.classList.remove("is-spinning");
                const winSeat = document.querySelector(`#seat-${CSS.escape(String(winner.id))} .seat-avatar`);
                if (winSeat) winSeat.classList.add("winner-ring");
                if (winner.stsMetrics) winner.stsMetrics.kiss = (Number(winner.stsMetrics.kiss) || 0) + 1;
                addChatMessage({ text: `🍾 Shisha "${winner.name}" ga to'xtadi! 💋`, isSystem: true });
                scheduleSaveState();
                GAME_STATE.isSpinning = false;
            }, 4050);
        }

