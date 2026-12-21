"use strict";
// === 12 o'rinli stol (renderPlayers) va shisha aylantirish (spinBottle) ===
// Tuzatishlar:
//   - Barcha global helper funksiyalarga xavfsiz tekshiruvlar qo'shildi
//   - Bo'sh slotlar deterministik (pid/id bo'yicha) taqsimlanadi — barcha mijozlarda bir xil joy
//   - .winner-ring 12 soniyalik yangilanishda o'chib ketmaydi (lastWinnerId saqlanadi)
//   - Masofadan (isRemote) kelgan g'olib topilmasa, tasodifiy boshqa o'yinchi tanlanmaydi

const _FALLBACK_SEAT_COORDS = [
    { x: 15, y: 17, angle: 315 }, { x: 38, y: 12, angle: 342 },
    { x: 62, y: 12, angle: 18 },  { x: 85, y: 17, angle: 45 },
    { x: 90, y: 39, angle: 76 },  { x: 90, y: 61, angle: 104 },
    { x: 85, y: 83, angle: 135 }, { x: 62, y: 88, angle: 162 },
    { x: 38, y: 88, angle: 198 }, { x: 15, y: 83, angle: 225 },
    { x: 10, y: 61, angle: 256 }, { x: 10, y: 39, angle: 284 }
];

function _stolEsc(str) {
    if (typeof escapeHtml === "function") return escapeHtml(str);
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _stolSafeImg(url) {
    if (typeof isSafeImageSrc === "function") return isSafeImageSrc(url);
    const u = String(url || "").trim();
    if (/^https:\/\/[^\s<>"']+$/i.test(u) && u.length <= 1000) return true;
    if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(u) && u.length <= 250000) return true;
    return false;
}

function _stolSafeGrad(cls) {
    if (typeof safeGradientClass === "function") return safeGradientClass(cls);
    const s = String(cls || "").trim();
    return /^from-[a-z0-9-]+(\s+via-[a-z0-9-]+)?\s+to-[a-z0-9-]+$/i.test(s) ? s : "from-pink-500 to-purple-600";
}

function _stolFrameCls(frameKey) {
    if (typeof getTableFrameByKey === "function") {
        const fObj = getTableFrameByKey(frameKey || "none");
        if (fObj) return `${fObj.cls || ""} ${fObj.anim || ""}`.trim();
    }
    return "border-2 border-white/40";
}

function _stolNickHtml(p) {
    if (typeof getPlayerNickHtml === "function") {
        try { return getPlayerNickHtml(p, "text-[9px] px-1.5 py-[1px]"); } catch (_) {}
    }
    return _stolEsc(p && p.name ? p.name : "O'yinchi");
}

function _stolToast(msg) {
    if (typeof showToast === "function") try { showToast(msg); } catch (_) {}
}

function _stolCssEscape(val) {
    const s = String(val == null ? "" : val);
    if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(s);
    return s.replace(/([^\w-])/g, "\\$1");
}

function _resolveSeatPosByIndex(seatIndex) {
    const i = Math.max(0, Math.min(11, Number(seatIndex) || 0));
    if (window.ShishaOnline && typeof window.ShishaOnline.getSeatPosition === "function") {
        return window.ShishaOnline.getSeatPosition(i + 1, i);
    }
    return _FALLBACK_SEAT_COORDS[i];
}

function _getStolPlayersArr() {
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    if (Array.isArray(window.players)) return window.players;
    return [];
}

function _getStolGS() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = {});
}

function renderPlayers() {
    const table = document.getElementById("game-table");
    if (!table) return;
    const gs = _getStolGS();
    const frag = document.createDocumentFragment();

    table.querySelectorAll(".seat-slot, .empty-seat, .empty-seat-slot").forEach(el => el.remove());

    const rawList = _getStolPlayersArr().filter(p => p && p.name);
    const usedSlots = new Set();
    const unassigned = [];

    // 1) Serverdan aniq va to'qnashmaydigan slot bilan kelgan o'yinchilar
    rawList.forEach(p => {
        const slotNum = Number(p.seatSlot);
        if (Number.isInteger(slotNum) && slotNum >= 1 && slotNum <= 12 && !usedSlots.has(slotNum)) {
            usedSlots.add(slotNum);
            p.seatSlot = slotNum;
        } else {
            unassigned.push(p);
        }
    });

    // 2) Qolganlarga deterministik tartibda (pid -> id -> name) bo'sh slot beramiz
    unassigned.sort((a, b) => {
        const ka = Number(a.pid) > 0 ? String(Number(a.pid)).padStart(10, "0") : ("z:" + String(a.id || a.name));
        const kb = Number(b.pid) > 0 ? String(Number(b.pid)).padStart(10, "0") : ("z:" + String(b.id || b.name));
        return ka.localeCompare(kb);
    });
    unassigned.forEach((p, idx) => {
        let slotNum = 0;
        for (let s = 1; s <= 12; s++) {
            if (!usedSlots.has(s)) { slotNum = s; break; }
        }
        if (!slotNum) slotNum = (idx % 12) + 1;
        usedSlots.add(slotNum);
        p.seatSlot = slotNum;
    });

    const lastWinnerId = gs.lastWinnerId ? String(gs.lastWinnerId) : "";

    rawList.forEach(p => {
        const slotNum = Math.max(1, Math.min(12, Number(p.seatSlot) || 1));
        const pos = _resolveSeatPosByIndex(slotNum - 1);
        const x = Math.max(5, Math.min(95, Number(pos.x)));
        const y = Math.max(7, Math.min(93, Number(pos.y)));
        p.x = x;
        p.y = y;
        p.angle = pos.angle;

        const slot = document.createElement("div");
        slot.className = "seat-slot";
        slot.style.left = `${x}%`;
        slot.style.top = `${y}%`;
        slot.style.zIndex = String(10 + slotNum);

        const avatarFrameCls = _stolFrameCls(p.tableFrame || "none");
        const safeColor = _stolSafeGrad(p.color);
        const safeName = _stolEsc(p.name);
        const safeId = _stolEsc(p.id);
        const safeEmoji = _stolEsc(p.emoji || "🙂");
        const safePid = Number(p.pid) > 0 ? String(Number(p.pid)) : "";
        const isWinner = lastWinnerId && String(p.id) === lastWinnerId;
        const seatMedia = (p.customAvatar && _stolSafeImg(p.customAvatar))
            ? `<img src="${_stolEsc(p.customAvatar)}" alt="${safeName}" loading="lazy" decoding="async" class="w-full h-full object-cover rounded-[inherit]" />`
            : `<span>${safeEmoji}</span>`;

        slot.innerHTML = `
            <div class="seat-card flex flex-col items-center cursor-pointer" id="seat-${safeId}" data-action="open-profile" data-name="${safeName}" data-id="${safeId}" data-pid="${_stolEsc(safePid)}" title="${safeName}${safePid ? ' (ID ' + safePid + ')' : ''}">
                <div class="seat-avatar relative w-[62px] h-[62px] overflow-hidden bg-gradient-to-br ${safeColor} ${_stolEsc(avatarFrameCls)} ${isWinner ? "winner-ring" : ""} flex items-center justify-center text-3xl shadow-lg transition-all duration-300">
                    ${seatMedia}
                </div>
                <div class="seat-name -mt-[7px] relative z-20 max-w-[82px] text-center truncate transition-all duration-300">
                    ${_stolNickHtml(p)}
                </div>
            </div>
        `;
        frag.appendChild(slot);
    });

    table.appendChild(frag);
}

let _spinFinishTimer = null;

function spinBottle(forcedWinnerId, isRemote) {
    const gs = _getStolGS();
    const list = _getStolPlayersArr();
    if (gs.isSpinning) return;
    if (!isRemote && list.length < 2) {
        _stolToast("Stolda kamida 2 ta o'yinchi kerak!");
        return;
    }

    let winner = null;
    if (forcedWinnerId) {
        const target = String(forcedWinnerId);
        winner = list.find(p =>
            p && (
                String(p.id) === target ||
                (Number(p.pid) > 0 && ("p-" + p.pid) === target) ||
                (Number(p.pid) > 0 && String(p.pid) === target)
            )
        );
        // Masofadan kelgan g'olib ushbu mijozda topilmasa, boshqa random o'yinchini tanlamaymiz!
        if (!winner) {
            if (isRemote) return;
        }
    }
    if (!winner) {
        if (isRemote || list.length === 0) return;
        winner = list[Math.floor(Math.random() * list.length)];
    }

    const bottle = document.getElementById("bottle");
    if (!bottle) return;

    gs.isSpinning = true;
    gs.lastWinnerId = "";
    document.querySelectorAll(".seat-avatar.winner-ring").forEach(el => el.classList.remove("winner-ring"));
    bottle.classList.add("is-spinning");

    if (!isRemote && window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.broadcastSpin(winner);
    }

    const curRot = Number(gs.currentRotation) || 0;
    const curMod = ((curRot % 360) + 360) % 360;
    const delta = ((Number(winner.angle) || 0) - curMod + 360) % 360;
    gs.currentRotation = curRot + 360 * 5 + delta;
    bottle.style.transform = `rotate(${gs.currentRotation}deg)`;

    clearTimeout(_spinFinishTimer);
    _spinFinishTimer = setTimeout(() => {
        try {
            bottle.classList.remove("is-spinning");
            gs.lastWinnerId = String(winner.id || "");
            const winSeat = document.querySelector(`#seat-${_stolCssEscape(winner.id)} .seat-avatar`);
            if (winSeat) winSeat.classList.add("winner-ring");
            if (winner.stsMetrics) winner.stsMetrics.kiss = (Number(winner.stsMetrics.kiss) || 0) + 1;
            if (!isRemote) {
                const msgText = `🍾 Shisha "${winner.name}" ga to'xtadi! 💋`;
                if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                    window.ShishaOnline.sendChatMessage(msgText, true);
                    if (Number(winner.pid) > 0) window.ShishaOnline.recordStat(winner.pid, "kiss");
                } else if (typeof addChatMessage === "function") {
                    addChatMessage({ text: msgText, isSystem: true });
                }
                if (typeof scheduleSaveState === "function") try { scheduleSaveState(); } catch (_) {}
            }
        } finally {
            gs.isSpinning = false;
        }
    }, 4050);
}
