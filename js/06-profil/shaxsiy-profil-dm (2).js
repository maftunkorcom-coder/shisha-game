"use strict";
// === Shaxsiy chat (DM) va Bon berish oynasi ===

function _dmTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function _safeGetDailyBonUsed() {
    if (typeof getDailyBonUsed === "function") {
        try { return Math.max(0, Number(getDailyBonUsed()) || 0); } catch (_) {}
    }
    try {
        const raw = localStorage.getItem("shisha_daily_bon_" + _dmTodayKey());
        return Math.max(0, Number(raw) || 0);
    } catch (_) {
        const st = _pfGetState();
        return Math.max(0, Number(st.dailyBonGiven) || 0);
    }
}

function _safeAddDailyBonUsed(amt) {
    if (typeof addDailyBonUsed === "function") {
        try { addDailyBonUsed(amt); return; } catch (_) {}
    }
    const next = _safeGetDailyBonUsed() + Number(amt || 0);
    try {
        localStorage.setItem("shisha_daily_bon_" + _dmTodayKey(), String(next));
    } catch (_) {
        _pfGetState().dailyBonGiven = next;
    }
}

function ensureDmStore(name) {
    const st = _pfGetState();
    if (!st.dmThreads || typeof st.dmThreads !== "object") st.dmThreads = {};
    const key = name || "unknown";
    if (!Array.isArray(st.dmThreads[key])) {
        st.dmThreads[key] = [];
    }
    return st.dmThreads[key];
}

function openDmModal(rec) {
    if (!rec || !rec.name) return;
    const st = _pfGetState();
    st.activeDmTarget = rec.name;
    ensureDmStore(rec.name);
    const modal = document.getElementById("dm-chat-modal");
    const title = document.getElementById("dm-target-name");
    const av = document.getElementById("dm-target-emoji");
    if (title) title.textContent = rec.name;
    if (av) {
        av.className = `w-8 h-8 rounded-full bg-gradient-to-br ${_pfSafeGrad(rec.color)} border border-white/40 flex items-center justify-center text-base flex-shrink-0 overflow-hidden`;
        if (rec.customAvatar && _pfIsSafeImg(rec.customAvatar)) {
            av.innerHTML = `<img src="${_pfEsc(rec.customAvatar)}" alt="" class="w-full h-full object-cover" />`;
        } else {
            av.textContent = rec.emoji || "🙂";
        }
    }
    renderDmMessages();
    if (modal) modal.classList.remove("hidden");
    const inp = document.getElementById("dm-chat-input");
    if (inp) setTimeout(() => inp.focus(), 60);
}

function closeDmModal() {
    const modal = document.getElementById("dm-chat-modal");
    if (modal) modal.classList.add("hidden");
}

function renderDmMessages() {
    const box = document.getElementById("dm-messages-list");
    if (!box) return;
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const target = st.activeDmTarget;
    if (!target) {
        box.innerHTML = `<div class="text-center text-[11px] text-slate-400 py-8">Xabar yozish uchun o'yinchini tanlang</div>`;
        return;
    }
    const list = ensureDmStore(target);
    if (!list.length) {
        box.innerHTML = `<div class="text-center text-[11px] text-slate-400 py-8">Hali xabar yo'q. Birinchi bo'lib yozing!</div>`;
        return;
    }
    box.innerHTML = list.map(m => {
        const sender = m.sender || m.from || "";
        const mine = sender === me.name || sender === "Siz";
        return `
            <div class="flex ${mine ? "justify-end" : "justify-start"}">
                <div class="max-w-[82%] px-2.5 py-1.5 rounded-xl text-[11px] leading-snug ${mine ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white" : "bg-white/10 text-slate-100 border border-white/10"}">
                    <div>${_pfEsc(m.text)}</div>
                    <div class="text-[8.5px] opacity-70 mt-0.5 text-right">${_pfEsc(m.time || "")}</div>
                </div>
            </div>
        `;
    }).join("");
    box.scrollTop = box.scrollHeight;
}

let _lastDmSentMs = 0;

function sendDmMessage(event) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    const nowMs = Date.now();
    if (nowMs - _lastDmSentMs < 300) return;

    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const target = st.activeDmTarget;
    if (!target) { _pfToast("Avval suhbatdoshni tanlang!"); return; }

    const inp = document.getElementById("dm-chat-input");
    if (!inp) return;
    const maxLen = Math.max(10, Number((typeof GAME_CONFIG !== "undefined" && GAME_CONFIG && GAME_CONFIG.chatMaxLength) || 100));
    const txt = inp.value.trim().slice(0, maxLen);
    if (!txt) return;

    _lastDmSentMs = nowMs;
    const now = new Date();
    const msg = { sender: me.name, text: txt, time: now.toTimeString().slice(0, 5), ts: nowMs };
    const store = ensureDmStore(target);
    store.push(msg);
    inp.value = "";
    if (store.length > 60) store.splice(0, store.length - 60);
    _pfSave();
    renderDmMessages();

    // Real-time online yetkazish
    try {
        if (window.ShishaSync && typeof window.ShishaSync.sendDm === "function") {
            window.ShishaSync.sendDm(target, msg);
        }
    } catch (err) {
        console.warn("ShishaSync sendDm warning:", err);
    }
}

// Boshqa onlayn o'yinchidan kelgan DM ni qabul qilish uchun hook
window.__receiveIncomingDm = function (fromName, msgObj) {
    if (!fromName || !msgObj || !msgObj.text) return;
    const store = ensureDmStore(fromName);
    store.push({
        sender: fromName,
        text: String(msgObj.text).slice(0, 200),
        time: msgObj.time || new Date().toTimeString().slice(0, 5),
        ts: msgObj.ts || Date.now()
    });
    if (store.length > 60) store.splice(0, store.length - 60);
    _pfSave();

    const st = _pfGetState();
    const modal = document.getElementById("dm-chat-modal");
    if (modal && !modal.classList.contains("hidden") && st.activeDmTarget === fromName) {
        renderDmMessages();
    } else {
        _pfToast(`💬 ${fromName}: ${String(msgObj.text).slice(0, 32)}`);
    }
};

function openGiftBonModal(rec) {
    const st = _pfGetState();
    if (_pfIsSelf(rec) && !st.isAdmin) {
        _pfToast("O'zingizga bon yubora olmaysiz!");
        return;
    }
    const used = _safeGetDailyBonUsed();
    const cfg = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) ? GAME_CONFIG : {};
    const limit = Math.max(0, Number(cfg.dailyBonLimit) || 10000);
    const pct = Math.max(1, Math.min(100, Number(cfg.bonReceivePercent) || 50));
    const remaining = Math.max(0, limit - used);
    const minAmt = pct === 50 ? 2 : 1;
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    title.textContent = `♥️ Bon berish — ${rec.name}`;
    body.innerHTML = `
        <div class="space-y-2.5 text-xs">
            <div class="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-100 leading-relaxed">
                Sizdan yechilgan bonning <strong>${pct}%</strong> qismi <strong>${_pfEsc(rec.name)}</strong> hisobiga o'tadi.
                ${pct === 50 ? "Faqat juft son kiriting (masalan: 10 → 5)." : ""}
                <div class="mt-1 text-[10.5px] text-amber-200 font-bold">Kunlik limit: ${used} / ${limit} (Qoldi: ${remaining} ♥️)</div>
            </div>
            ${remaining < minAmt
                ? `<div class="p-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-100 font-bold text-center">Bugungi kunlik limit tugadi</div>`
                : `<input id="gift-bon-amount" type="number" min="${minAmt}" max="${remaining}" step="${pct === 50 ? "2" : "1"}" placeholder="Miqdor kiriting..." class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white font-bold outline-none">`
            }
            <div id="gift-bon-preview" class="text-[10.5px] text-cyan-200 font-bold"></div>
            <div class="flex gap-2">
                <button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-white/10 text-slate-200 font-bold">Bekor</button>
                <button type="button" ${remaining < minAmt ? "disabled" : ""} data-action="confirm-gift-bon" data-name="${_pfEsc(rec.name)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-extrabold disabled:opacity-40">Yuborish</button>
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

function confirmGiftBon(targetName) {
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(targetName);
    if (_pfIsSelf(rec) && !st.isAdmin) { _pfToast("O'zingizga bon yubora olmaysiz!"); return; }
    const inp = document.getElementById("gift-bon-amount");
    const raw = Number(inp ? inp.value : 0);
    const cfg = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) ? GAME_CONFIG : {};
    const pct = Math.max(1, Math.min(100, Number(cfg.bonReceivePercent) || 50));
    const minAmt = pct === 50 ? 2 : 1;

    if (!Number.isInteger(raw) || raw < minAmt) { _pfToast(`Kamida ${minAmt} butun son kiriting!`); return; }
    if (pct === 50 && raw % 2 !== 0) { _pfToast("50% qoidada faqat juft son kiriting (masalan: 10)!"); return; }
    const limit = Math.max(0, Number(cfg.dailyBonLimit) || 10000);
    const used = _safeGetDailyBonUsed();
    if (used + raw > limit) { _pfToast(`Kunlik limit (${limit}) dan oshib ketdi!`); return; }
    if ((Number(me.hearts) || 0) < raw) { _pfToast(`Yetarli ♥️ yo'q! Balans: ${Number(me.hearts) || 0}`); return; }
    const received = Math.floor(raw * pct / 100);
    if (received <= 0) { _pfToast("Yuborish miqdori juda kichik!"); return; }

    me.hearts = (Number(me.hearts) || 0) - raw;
    rec.hearts = (Number(rec.hearts) || 0) + received;
    rec.gifts = (Number(rec.gifts) || 0) + received;
    _safeAddDailyBonUsed(raw);
    _pfSyncAcrossRefs(rec, rec.name);
    if (typeof syncBalanceUI === "function") syncBalanceUI();
    _pfSave();
    _pfSyncProfileCloud(me, me.name);

    try {
        if (window.ShishaSync && typeof window.ShishaSync.sendBonGift === "function") {
            window.ShishaSync.sendBonGift(rec, raw, received);
        }
    } catch (err) {
        console.warn("ShishaSync sendBonGift warning:", err);
    }

    if (typeof addChatMessage === "function") {
        addChatMessage({ text: `♥️ ${me.name} → ${rec.name} ga ${received} bon yubordi (-${raw} ♥️)!`, isSystem: true });
    }
    _safeCloseFeatureModal();
    _pfToast(`✅ ${rec.name} ga +${received} ♥️ o'tdi!`);
}
