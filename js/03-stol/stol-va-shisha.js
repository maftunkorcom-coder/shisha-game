"use strict";
// === 12 o'rinli stol (renderPlayers) va shisha aylantirish (spinBottle) ===
// MUHIM: Bo'sh o'rindiqlar ko'rinmaydi! Faqat stolda real o'tirgan onlayn o'yinchilar chiqadi.

        const _FALLBACK_SEAT_COORDS = [
            { x: 15, y: 17, angle: 315 }, { x: 38, y: 12, angle: 342 },
            { x: 62, y: 12, angle: 18 },  { x: 85, y: 17, angle: 45 },
            { x: 90, y: 39, angle: 76 },  { x: 90, y: 61, angle: 104 },
            { x: 85, y: 83, angle: 135 }, { x: 62, y: 88, angle: 162 },
            { x: 38, y: 88, angle: 198 }, { x: 15, y: 83, angle: 225 },
            { x: 10, y: 61, angle: 256 }, { x: 10, y: 39, angle: 284 }
        ];

        function _resolveSeatPos(p, idx) {
            if (window.ShishaOnline && typeof window.ShishaOnline.getSeatPosition === "function") {
                return window.ShishaOnline.getSeatPosition(p.seatSlot, idx);
            }
            const s = Number(p.seatSlot);
            const i = (Number.isFinite(s) && s >= 1 && s <= 12) ? (s - 1) : (idx % _FALLBACK_SEAT_COORDS.length);
            return _FALLBACK_SEAT_COORDS[i];
        }

        function renderPlayers() {
            const table = document.getElementById("game-table");
            if (!table) return;
            const frag = document.createDocumentFragment();

            // Avvalgi barcha o'rindiqlarni va bo'sh joylarni to'liq olib tashlaymiz!
            table.querySelectorAll(".seat-slot, .empty-seat, .empty-seat-slot").forEach(el => el.remove());

            // Faqat real aktiv o'yinchilarni chizamiz (0 ta bo'lsa — faqat shisha ko'rinadi!)
            const realList = Array.isArray(players) ? players.filter(p => p && p.name) : [];
            realList.forEach((p, idx) => {
                const pos = _resolveSeatPos(p, idx);
                const x = Math.max(4, Math.min(96, Number(p.x) || pos.x));
                const y = Math.max(6, Math.min(94, Number(p.y) || pos.y));
                p.x = x;
                p.y = y;
                if (!Number.isFinite(Number(p.angle))) p.angle = pos.angle;

                const slot = document.createElement("div");
                slot.className = "seat-slot";
                slot.style.left = `${x}%`;
                slot.style.top = `${y}%`;

                const fObj = getTableFrameByKey(p.tableFrame || "none");
                const avatarFrameCls = fObj ? `${fObj.cls} ${fObj.anim || ""}` : "border-2 border-white/40";
                const safeColor = safeGradientClass(p.color);
                const safeName = escapeHtml(p.name);
                const safeEmoji = escapeHtml(p.emoji || "🙂");
                const safePid = Number(p.pid) > 0 ? String(Number(p.pid)) : "";
                const seatMedia = (p.customAvatar && isSafeImageSrc(p.customAvatar))
                    ? `<img src="${escapeHtml(p.customAvatar)}" alt="${safeName}" loading="lazy" decoding="async" class="w-full h-full object-cover rounded-[inherit]" />`
                    : `<span>${safeEmoji}</span>`;

                slot.innerHTML = `
                    <div class="seat-card flex flex-col items-center cursor-pointer" id="seat-${escapeHtml(p.id)}" data-action="open-profile" data-name="${safeName}" data-id="${escapeHtml(p.id)}" data-pid="${escapeHtml(safePid)}" title="${safeName}${safePid ? ' (ID ' + safePid + ')' : ''}">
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

        // === SHISHA AYLANTIRISH (onlayn stolda hamma bir xil g'olibni ko'radi!) ===
        function spinBottle(forcedWinnerId, isRemote) {
            if (GAME_STATE.isSpinning) return;
            if (!Array.isArray(players) || players.length < 2) {
                if (!isRemote) showToast("Stolda kamida 2 ta o'yinchi kerak!");
                return;
            }
            GAME_STATE.isSpinning = true;
            const bottle = document.getElementById("bottle");
            if (!bottle) { GAME_STATE.isSpinning = false; return; }
            document.querySelectorAll(".seat-avatar.winner-ring").forEach(el => el.classList.remove("winner-ring"));
            bottle.classList.add("is-spinning");

            let winner = null;
            if (forcedWinnerId) {
                winner = players.find(p => String(p.id) === String(forcedWinnerId) || (Number(p.pid) > 0 && ("p-" + p.pid) === String(forcedWinnerId)));
            }
            if (!winner) {
                winner = players[Math.floor(Math.random() * players.length)];
            }

            if (!isRemote && window.ShishaOnline && window.ShishaOnline.isConnected()) {
                window.ShishaOnline.broadcastSpin(winner);
            }

            const curMod = ((GAME_STATE.currentRotation % 360) + 360) % 360;
            const delta = ((Number(winner.angle) || 0) - curMod + 360) % 360;
            GAME_STATE.currentRotation += 360 * 5 + delta;
            bottle.style.transform = `rotate(${GAME_STATE.currentRotation}deg)`;

            setTimeout(() => {
                bottle.classList.remove("is-spinning");
                try {
                    const winSeat = document.querySelector(`#seat-${CSS.escape(String(winner.id))} .seat-avatar`);
                    if (winSeat) winSeat.classList.add("winner-ring");
                } catch (_) {}
                if (winner.stsMetrics) winner.stsMetrics.kiss = (Number(winner.stsMetrics.kiss) || 0) + 1;
                if (!isRemote) {
                    const msgText = `🍾 Shisha "${winner.name}" ga to'xtadi! 💋`;
                    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                        window.ShishaOnline.sendChatMessage(msgText, true);
                        if (Number(winner.pid) > 0) window.ShishaOnline.recordStat(winner.pid, "kiss");
                    } else {
                        addChatMessage({ text: msgText, isSystem: true });
                    }
                    scheduleSaveState();
                }
                GAME_STATE.isSpinning = false;
            }, 4050);
        }
