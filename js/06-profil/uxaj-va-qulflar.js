"use strict";
// === Uxaj, qulflar, 555, do'stlashish, harakatlar tarixi va action modali ===

const _UXAJ_HISTORY_KEY = "shisha_action_history_v1";

function _uxEsc(v) {
    if (typeof _pfEsc === "function") return _pfEsc(v);
    if (typeof escapeHtml === "function") return escapeHtml(v);
    return String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _uxTimeNow() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function _uxSafeCall(fnName, ...args) {
    try {
        const fn = window[fnName];
        if (typeof fn === "function") return fn(...args);
    } catch (err) {
        console.warn(`[uxaj-safe] ${fnName} err:`, err);
    }
    return undefined;
}

function _getHistoryStorageKey(rec) {
    return String((rec && (rec.pid || rec.id || rec.name)) || "default").toLowerCase();
}

function _loadActionHistory(rec) {
    if (!rec) return [];
    if (!Array.isArray(rec.history)) rec.history = [];
    try {
        const all = JSON.parse(localStorage.getItem(_UXAJ_HISTORY_KEY) || "{}");
        const saved = all[_getHistoryStorageKey(rec)];
        if (Array.isArray(saved) && saved.length > rec.history.length) {
            rec.history = saved.slice(0, 100);
        }
    } catch (_) {}
    return rec.history;
}

function _saveActionHistory(rec) {
    if (!rec || !Array.isArray(rec.history)) return;
    try {
        const all = JSON.parse(localStorage.getItem(_UXAJ_HISTORY_KEY) || "{}");
        all[_getHistoryStorageKey(rec)] = rec.history.slice(0, 100);
        localStorage.setItem(_UXAJ_HISTORY_KEY, JSON.stringify(all));
    } catch (_) {}
}

function _logProfileAction(rec, type, text, actorName) {
    if (!rec) return;
    _loadActionHistory(rec);
    const me = (typeof _pfGetCurrentUser === "function") ? _pfGetCurrentUser() : { name: "O'yinchi" };
    const entry = {
        type: String(type || "action"),
        actor: String(actorName || me.name || "O'yinchi"),
        target: String(rec.name || "O'yinchi"),
        text: String(text || ""),
        time: _uxTimeNow(),
        ts: Date.now()
    };
    rec.history.unshift(entry);
    if (rec.history.length > 100) rec.history = rec.history.slice(0, 100);
    _saveActionHistory(rec);
    return entry;
}

function closeUxajActionModal() {
    const el = document.getElementById("uxaj-action-modal");
    if (el) el.classList.add("hidden");
}

function _ensureUxajActionModal() {
    let el = document.getElementById("uxaj-action-modal");
    if (el) return el;
    el = document.createElement("div");
    el.id = "uxaj-action-modal";
    el.className = "fixed inset-0 z-[120] hidden flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm";
    el.innerHTML = `
      <div class="w-full max-w-[330px] rounded-2xl border border-pink-400/50 bg-gradient-to-b from-slate-900 via-indigo-950/95 to-slate-950 p-4 shadow-2xl text-white relative">
        <button type="button" id="uxaj-act-x" aria-label="Yopish" class="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 text-sm font-bold flex items-center justify-center active:scale-95 transition">✕</button>
        <div class="text-center pr-6 pl-6">
          <div id="uxaj-act-icon" class="text-3xl mb-1">💞</div>
          <h3 id="uxaj-act-title" class="text-sm font-extrabold text-pink-200">Uxaj harakati</h3>
          <p id="uxaj-act-msg" class="mt-1.5 text-xs text-slate-100 leading-relaxed"></p>
          <div id="uxaj-act-counter" class="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-400/40 text-[11px] font-extrabold text-pink-100"></div>
        </div>
        <div id="uxaj-act-log" class="mt-3 max-h-28 overflow-y-auto space-y-1 rounded-xl bg-black/35 border border-white/10 p-2 text-[10px] text-slate-300"></div>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <button type="button" id="uxaj-act-repeat" class="py-2 px-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white text-xs font-extrabold shadow-md active:scale-95 transition">
            💞 Yana olish
          </button>
          <button type="button" id="uxaj-act-close" class="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-xs font-bold active:scale-95 transition">
            Oynani yopish
          </button>
        </div>
      </div>
    `;
    el.addEventListener("click", (e) => {
        if (e.target === el) closeUxajActionModal();
    });
    document.body.appendChild(el);
    const xBtn = el.querySelector("#uxaj-act-x");
    const cBtn = el.querySelector("#uxaj-act-close");
    if (xBtn) xBtn.addEventListener("click", closeUxajActionModal);
    if (cBtn) cBtn.addEventListener("click", closeUxajActionModal);
    return el;
}

function openUxajActionModal(opts) {
    const o = opts || {};
    const el = _ensureUxajActionModal();
    const iconEl = el.querySelector("#uxaj-act-icon");
    const titleEl = el.querySelector("#uxaj-act-title");
    const msgEl = el.querySelector("#uxaj-act-msg");
    const cntEl = el.querySelector("#uxaj-act-counter");
    const logEl = el.querySelector("#uxaj-act-log");
    const repBtn = el.querySelector("#uxaj-act-repeat");

    if (iconEl) iconEl.textContent = o.icon || "💞";
    if (titleEl) titleEl.textContent = o.title || "Uxaj harakati";
    if (msgEl) msgEl.textContent = o.message || "";
    if (cntEl) {
        if (typeof o.count === "number") {
            cntEl.classList.remove("hidden");
            cntEl.textContent = `Jami: ${o.count}`;
        } else {
            cntEl.classList.add("hidden");
        }
    }
    if (logEl) {
        const list = Array.isArray(o.history) ? o.history.slice(0, 6) : [];
        if (list.length) {
            logEl.classList.remove("hidden");
            logEl.innerHTML = list.map(item =>
                `<div class="flex items-start justify-between gap-2 border-b border-white/5 pb-0.5 last:border-0 last:pb-0">
                    <span class="text-slate-200">${_uxEsc(item.text || "")}</span>
                    <span class="text-[9px] text-slate-400 flex-shrink-0">${_uxEsc(item.time || "")}</span>
                </div>`
            ).join("");
        } else {
            logEl.classList.add("hidden");
            logEl.innerHTML = "";
        }
    }
    if (repBtn) {
        const showRepeat = Boolean(o.showRepeat);
        repBtn.classList.toggle("hidden", !showRepeat);
        repBtn.textContent = o.repeatLabel || "💞 Yana olish";
        repBtn.onclick = () => {
            if (typeof o.onRepeat === "function") o.onRepeat();
        };
        const closeBtn = el.querySelector("#uxaj-act-close");
        if (closeBtn && closeBtn.parentElement) {
            closeBtn.parentElement.className = showRepeat ? "mt-3 grid grid-cols-2 gap-2" : "mt-3 grid grid-cols-1 gap-2";
        }
    }
    el.classList.remove("hidden");
}

function _getLockPrice(key, fallback) {
    try {
        if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG && GAME_CONFIG.lockPrices) {
            const v = Number(GAME_CONFIG.lockPrices[key]);
            if (Number.isFinite(v) && v >= 0) return v;
        }
    } catch (_) {}
    return fallback;
}

function openUxajHolderProfile() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!rec.uxajHolder || rec.uxajEmpty) { _pfToast("Hozircha I Love egasi yo'q!"); return; }
    _uxSafeCall("openProfileByName", rec.uxajHolder);
}

function declineUxajHolder() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Faqat profil egasi Otkaz qila oladi!"); return; }
    if (!rec.uxajHolder || rec.uxajEmpty) { _pfToast("Hozircha I Love egasi yo'q!"); return; }
    const old = rec.uxajHolder;
    rec.uxajHolder = null;
    rec.uxajEmpty = true;
    const msg = `💔 ${rec.name} "${old}" ning I Love juftligini bekor qildi.`;
    _logProfileAction(rec, "uxaj_decline", msg, rec.name);
    _pfSyncAcrossRefs(rec, rec.name);
    renderUxajAndLockBoxes(rec);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    if (typeof addChatMessage === "function") {
        addChatMessage({ text: msg, isSystem: true });
    }
    _pfToast(`"${old}" dan otkaz qilindi`);
    openUxajActionModal({
        icon: "💔",
        title: "Otkaz qilindi",
        message: `${rec.name} "${old}" dan I Love ni bekor qildi.`,
        count: Number(rec.likes555) || 0,
        showRepeat: false,
        history: rec.history
    });
}

// Eski HTML tugmalari bilan moslik
function toggleUxajEmpty() {
    declineUxajHolder();
}

function incrementProfile555() {
    const rec = getProfileRecord(_pfGetDefaultName());
    const me = _pfGetCurrentUser();

    // Bo'sh bo'lsa o'yinchi I Love o'rnini egallashi mumkin
    if (rec.uxajEmpty || !rec.uxajHolder) {
        if (rec.uxajLocked) { _pfToast("🔒 Bu profilda Uxaj qulflangan!"); return; }
        if (_pfIsSelf(rec)) { _pfToast("O'z profilingizga I Love olib bo'lmaydi!"); return; }
        rec.uxajHolder = me.name;
        rec.uxajEmpty = false;
        rec.likes555 = (Number(rec.likes555) || 0) + 1;
        if (!rec.stsMetrics) rec.stsMetrics = { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
        rec.stsMetrics.kick = (Number(rec.stsMetrics.kick) || 0) + 1;
        const msg = `💞 ${me.name} ${rec.name} dan Uxaj (I Love) oldi!`;
        _logProfileAction(rec, "uxaj_take", `${msg} (#${rec.likes555})`, me.name);
        _pfSyncAcrossRefs(rec, rec.name);
        renderUxajAndLockBoxes(rec);
        try { renderStatusFourMetrics(rec); } catch (_) {}
        _pfSave();
        _pfSyncProfileCloud(rec, rec.name);
        if (typeof addChatMessage === "function") {
            addChatMessage({ text: `${msg} (${rec.likes555})`, isSystem: true });
        }
        _pfToast(`💞 ${rec.name} ga I Love olindi! (${rec.likes555})`);
        openUxajActionModal({
            icon: "💞",
            title: "Uxaj olindi!",
            message: `${me.name} ${rec.name} ga Uxaj (I Love) oldi!`,
            count: rec.likes555,
            showRepeat: true,
            repeatLabel: `💞 Yana olish (${rec.likes555 + 1})`,
            onRepeat: incrementProfile555,
            history: rec.history
        });
        return;
    }

    const prevHolder = rec.uxajHolder;
    rec.likes555 = (Number(rec.likes555) || 0) + 1;
    if (!rec.stsMetrics) rec.stsMetrics = { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
    rec.stsMetrics.kick = (Number(rec.stsMetrics.kick) || 0) + 1;
    const c = document.getElementById("modal-555-count");
    const nxt = document.getElementById("modal-uxaj-next-count");
    if (c) c.textContent = String(rec.likes555);
    if (nxt) nxt.textContent = String(rec.likes555 + 1);
    const msg = `❤️ ${me.name} ${rec.name} ga I Love berdi! (Oldingi egasi: ${prevHolder})`;
    _logProfileAction(rec, "uxaj_like", `❤️ ${me.name} → ${rec.name} I Love (#${rec.likes555})`, me.name);
    _pfSyncAcrossRefs(rec, rec.name);
    try { renderStatusFourMetrics(rec); } catch (_) {}
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    if (typeof addChatMessage === "function") {
        addChatMessage({ text: `❤️ ${me.name} ${rec.name} ga I Love bosdi! (${rec.likes555})`, isSystem: true });
    }
    _pfToast(`❤️ 555 bosildi! Jami: ${rec.likes555}`);
    openUxajActionModal({
        icon: "❤️",
        title: "I Love yozildi!",
        message: `${me.name} ${rec.name} ga I Love bosdi! (Uxaj egasi: ${prevHolder})`,
        count: rec.likes555,
        showRepeat: true,
        repeatLabel: `❤️ Yana olish (${rec.likes555 + 1})`,
        onRepeat: incrementProfile555,
        history: rec.history
    });
}

function toggleProfileFriend() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (_pfIsSelf(rec)) { _pfToast("Bu o'zingizning profilingiz!"); return; }
    const me = _pfGetCurrentUser();
    if (!Array.isArray(me.friends)) me.friends = [];
    const currentlyFriend = _pfIsFriend(rec);
    const nextState = !currentlyFriend;

    rec.isFriend = nextState;
    if (nextState) {
        if (!me.friends.includes(rec.name)) me.friends.push(rec.name);
        if (Array.isArray(rec.friends) && !rec.friends.includes(me.name)) rec.friends.push(me.name);
    } else {
        me.friends = me.friends.filter(f => f !== rec.name);
        if (Array.isArray(rec.friends)) rec.friends = rec.friends.filter(f => f !== me.name);
    }

    const logText = nextState
        ? `🤝 ${me.name} va ${rec.name} do'stlashdi.`
        : `👋 ${me.name} ${rec.name} ni do'stlikdan chiqardi.`;
    _logProfileAction(rec, nextState ? "friend_add" : "friend_remove", logText, me.name);

    const lbl = document.getElementById("profile-friend-label");
    if (lbl) lbl.textContent = nextState ? "Do'st ✓" : "Do'stlashish";
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(me, me.name);
    _pfSyncProfileCloud(rec, rec.name);
    _pfToast(nextState ? `✅ ${rec.name} bilan do'stlashdingiz!` : `Do'stlikdan chiqarildi: ${rec.name}`);
}

function selectProfileSubTab(tabNum) {
    const st = _pfGetState();
    const num = Number(tabNum) || 1;
    const rec = getProfileRecord(_pfGetDefaultName());

    const highlight = (activeNum) => {
        st.activeProfileSubTab = activeNum;
        document.querySelectorAll("#profile-subtabs .profile-subtab-btn").forEach(btn => {
            btn.classList.toggle("active", Number(btn.dataset.subtab) === activeNum);
        });
    };

    if (num === 1) {
        highlight(1);
        toggleProfileFriend();
    } else if (num === 2) {
        if (_pfIsSelf(rec) && !st.isAdmin) {
            _pfToast("O'zingizga shaxsiy xabar yozib bo'lmaydi!");
            return;
        }
        if (!_pfIsFriend(rec) && !st.isAdmin && !_pfIsSelf(rec)) {
            _pfToast("🔒 Shaxsiy xabar yozish uchun avval Do'stlashish tugmasini bosing!");
            return;
        }
        highlight(2);
        if (typeof openDmModal === "function") openDmModal(rec);
    } else if (num === 3) {
        highlight(3);
        if (typeof openGiftBonModal === "function") openGiftBonModal(rec);
    } else if (num === 4) {
        if (!_pfCanEdit(rec)) {
            _pfToast("🔒 Faqat o'z profilingizni sozlashingiz mumkin!");
            return;
        }
        highlight(4);
        if (typeof openProfileSettingsModal === "function") openProfileSettingsModal(rec);
    } else if (num === 5) {
        highlight(5);
        window.__ytDedicateTarget = rec && rec.name ? rec.name : "";
        if (typeof openYtMusicModal === "function") {
            openYtMusicModal("popular");
            if (window.__ytDedicateTarget) _pfToast(`🎵 ${window.__ytDedicateTarget} uchun YouTube klip tanlang`);
        } else if (typeof openMusicDedicateModal === "function") {
            openMusicDedicateModal(rec);
        }
    }
}

function renderUxajAndLockBoxes(rec) {
    _loadActionHistory(rec);
    const miniAv = document.getElementById("modal-mini-avatar");
    const uxajTitle = document.getElementById("modal-uxaj-title");
    const holderName = document.getElementById("modal-uxaj-holder");
    const rankEl = document.getElementById("modal-uxaj-rank");
    const otkazBtn = document.getElementById("modal-uxaj-otkaz-btn");
    const btnTake = document.getElementById("btn-take-uxaj");
    const btnLabel = document.getElementById("modal-uxaj-btn-label");
    const nextCount = document.getElementById("modal-uxaj-next-count");
    const likes555 = document.getElementById("modal-555-count");
    const btnUxaj = document.getElementById("btn-lock-uxaj");
    const lblUxaj = document.getElementById("lbl-lock-uxaj");
    const btnKiss = document.getElementById("btn-lock-kiss");
    const lblKiss = document.getElementById("lbl-lock-kiss");
    const uPrice = _getLockPrice("uxajLock", 30);
    const kPrice = _getLockPrice("kissBlock", 25);
    const baseCount = Number(rec.likes555) || 0;

    if (rec.uxajEmpty || !rec.uxajHolder) {
        if (miniAv) {
            miniAv.className = "w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/15 flex items-center justify-center text-2xl font-extrabold text-slate-400 flex-shrink-0 shadow-md transition-all duration-300 active:scale-95 overflow-hidden";
            miniAv.textContent = rec.uxajLocked ? "🔒" : "🤍";
            miniAv.title = rec.uxajLocked ? "Uxaj qulflangan" : "I Love olish uchun bosing";
        }
        if (uxajTitle) uxajTitle.textContent = rec.uxajLocked ? "Qulflangan" : "Bo'sh";
        if (holderName) holderName.textContent = "";
        if (rankEl) rankEl.textContent = rec.uxajLocked ? "Egasi qulflagan" : "Hozircha egasi yo'q";
        if (otkazBtn) otkazBtn.classList.add("hidden");
        if (btnTake) btnTake.classList.remove("opacity-60");
        if (btnLabel) btnLabel.textContent = rec.uxajLocked ? "🔒 Yopiq" : "I Love olish";
    } else {
        const hObj = findPlayerRecord(rec.uxajHolder);
        if (miniAv) {
            const grad = hObj ? _pfSafeGrad(hObj.color) : "from-emerald-900 to-slate-900";
            miniAv.className = `w-14 h-14 rounded-2xl bg-gradient-to-br ${grad} border border-emerald-400/40 flex items-center justify-center text-2xl font-extrabold text-white flex-shrink-0 shadow-md transition-all duration-300 active:scale-95 overflow-hidden`;
            if (hObj && hObj.customAvatar && _pfIsSafeImg(hObj.customAvatar)) {
                miniAv.innerHTML = `<img src="${_pfEsc(hObj.customAvatar)}" alt="" class="w-full h-full object-cover" />`;
            } else {
                miniAv.textContent = hObj ? (hObj.emoji || "💕") : "💕";
            }
            miniAv.title = `${rec.uxajHolder} profilini ochish`;
        }
        if (uxajTitle) uxajTitle.textContent = "I Love ";
        if (holderName) holderName.textContent = rec.uxajHolder;
        if (rankEl) rankEl.textContent = (hObj && hObj.rank) ? `${hObj.rank} reyting` : "";
        if (otkazBtn) otkazBtn.classList.toggle("hidden", !_pfCanEdit(rec));
        if (btnTake) btnTake.classList.remove("opacity-60");
        if (btnLabel) btnLabel.textContent = "I Love";
    }

    if (likes555) likes555.textContent = String(baseCount);
    if (nextCount) nextCount.textContent = String(baseCount + 1);
    if (btnUxaj && lblUxaj) {
        btnUxaj.classList.toggle("border-amber-400/70", Boolean(rec.uxajLocked));
        btnUxaj.classList.toggle("bg-amber-500/20", Boolean(rec.uxajLocked));
        lblUxaj.textContent = rec.uxajLocked ? "OCHISH" : `${uPrice} ♥️`;
    }
    if (btnKiss && lblKiss) {
        btnKiss.classList.toggle("border-rose-400/70", Boolean(rec.kissBlocked));
        btnKiss.classList.toggle("bg-rose-500/20", Boolean(rec.kissBlocked));
        lblKiss.textContent = rec.kissBlocked ? "OCHISH" : `${kPrice} ♥️`;
    }
    if (miniAv && typeof applyUxajFrameClass === "function") {
        const fKey = rec && rec.uxajFrame ? rec.uxajFrame : "none";
        applyUxajFrameClass(miniAv, fKey);
        const outerBox = miniAv.parentElement;
        if (outerBox) {
            outerBox.classList.add("uxaj-outer-box");
            applyUxajFrameClass(outerBox, fKey);
        }
    }
    if (btnUxaj && btnUxaj.parentElement) {
        btnUxaj.parentElement.classList.add("uxaj-side-actions");
    }
    if (btnUxaj && btnUxaj.parentElement && !document.getElementById("btn-uxaj-frame-shop")) {
        const fBtn = document.createElement("button");
        fBtn.id = "btn-uxaj-frame-shop";
        fBtn.type = "button";
        fBtn.className = "h-7 px-1 rounded-xl border border-pink-400/50 bg-pink-500/20 hover:bg-pink-500/35 text-pink-100 text-[8.5px] font-extrabold flex items-center justify-center gap-0.5 active:scale-95 transition";
        fBtn.innerHTML = "<span>💎</span><span>Ramka</span>";
        fBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof openUxajFrameShop === "function") openUxajFrameShop();
        });
        btnUxaj.parentElement.appendChild(fBtn);
    }
}

function toggleUxajLock() {
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Qulfni faqat profil egasi boshqaradi!"); return; }
    const price = _getLockPrice("uxajLock", 30);
    if (!rec.uxajLocked) {
        if (!st.isAdmin && price > 0) {
            if ((Number(me.hearts) || 0) < price) { _pfToast(`Yetarli ♥️ yo'q (kerak: ${price} ♥️)`); return; }
            me.hearts = (Number(me.hearts) || 0) - price;
            if (typeof syncBalanceUI === "function") syncBalanceUI();
        }
        rec.uxajLocked = true;
        _logProfileAction(rec, "uxaj_lock", `🔒 ${rec.name} Uxaj ni qulfladi.`, me.name);
        _pfToast("🔒 Uxaj qulflandi!");
    } else {
        rec.uxajLocked = false;
        _logProfileAction(rec, "uxaj_unlock", `🔓 ${rec.name} Uxaj qulfini ochdi.`, me.name);
        _pfToast("🔓 Uxaj qulfi ochildi!");
    }
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    renderUxajAndLockBoxes(rec);
    openUxajActionModal({
        icon: rec.uxajLocked ? "🔒" : "🔓",
        title: rec.uxajLocked ? "Uxaj qulflandi" : "Uxaj ochildi",
        message: rec.uxajLocked ? `${rec.name} Uxaj bo'limini qulfladi.` : `${rec.name} Uxaj qulfini ochdi.`,
        showRepeat: false,
        history: rec.history
    });
}

function toggleKissBlock() {
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 O'pish blokini faqat profil egasi boshqaradi!"); return; }
    const price = _getLockPrice("kissBlock", 25);
    if (!rec.kissBlocked) {
        if (!st.isAdmin && price > 0) {
            if ((Number(me.hearts) || 0) < price) { _pfToast(`Yetarli ♥️ yo'q (kerak: ${price} ♥️)`); return; }
            me.hearts = (Number(me.hearts) || 0) - price;
            if (typeof syncBalanceUI === "function") syncBalanceUI();
        }
        rec.kissBlocked = true;
        _logProfileAction(rec, "kiss_block", `🔒 ${rec.name} O'pish ni blokladi.`, me.name);
        _pfToast("🔒 O'pish bloklandi!");
    } else {
        rec.kissBlocked = false;
        _logProfileAction(rec, "kiss_unblock", `🔓 ${rec.name} O'pish blokini ochdi.`, me.name);
        _pfToast("🔓 O'pish bloki ochildi!");
    }
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    renderUxajAndLockBoxes(rec);
    openUxajActionModal({
        icon: rec.kissBlocked ? "🔒" : "🔓",
        title: rec.kissBlocked ? "O'pish bloklandi" : "O'pish ochildi",
        message: rec.kissBlocked ? `${rec.name} O'pish ni blokladi.` : `${rec.name} O'pish blokini ochdi.`,
        showRepeat: false,
        history: rec.history
    });
}

if (typeof window !== "undefined") {
    window.closeUxajActionModal = closeUxajActionModal;
    window.openUxajActionModal = openUxajActionModal;
}
