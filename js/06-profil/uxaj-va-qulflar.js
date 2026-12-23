"use strict";
// === Uxaj, qulflar, 555, do'stlashish va profil sub-tablari ===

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
    openProfileByName(rec.uxajHolder);
}

function declineUxajHolder() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Faqat profil egasi Otkaz qila oladi!"); return; }
    if (!rec.uxajHolder || rec.uxajEmpty) { _pfToast("Hozircha I Love egasi yo'q!"); return; }
    const old = rec.uxajHolder;
    rec.uxajHolder = null;
    rec.uxajEmpty = true;
    _pfSyncAcrossRefs(rec, rec.name);
    renderUxajAndLockBoxes(rec);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    if (typeof addChatMessage === "function") {
        addChatMessage({ text: `💔 ${rec.name} "${old}" ning I Love juftligini bekor qildi.`, isSystem: true });
    }
    _pfToast(`"${old}" dan otkaz qilindi`);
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
        _pfSyncAcrossRefs(rec, rec.name);
        renderUxajAndLockBoxes(rec);
        try { renderStatusFourMetrics(rec); } catch (_) {}
        _pfSave();
        _pfSyncProfileCloud(rec, rec.name);
        if (typeof addChatMessage === "function") {
            addChatMessage({ text: `💞 ${me.name} ${rec.name} ga I Love oldi! (${rec.likes555})`, isSystem: true });
        }
        _pfToast(`💞 ${rec.name} ga I Love olindi! (${rec.likes555})`);
        return;
    }

    rec.likes555 = (Number(rec.likes555) || 0) + 1;
    const c = document.getElementById("modal-555-count");
    const nxt = document.getElementById("modal-uxaj-next-count");
    if (c) c.textContent = String(rec.likes555);
    if (nxt) nxt.textContent = String(rec.likes555 + 1);
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    _pfToast(`❤️ 555 bosildi! Jami: ${rec.likes555}`);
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
        applyUxajFrameClass(miniAv, rec && rec.uxajFrame ? rec.uxajFrame : "none");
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
        _pfToast("🔒 Uxaj qulflandi!");
    } else {
        rec.uxajLocked = false;
        _pfToast("🔓 Uxaj qulfi ochildi!");
    }
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    renderUxajAndLockBoxes(rec);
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
        _pfToast("🔒 O'pish bloklandi!");
    } else {
        rec.kissBlocked = false;
        _pfToast("🔓 O'pish bloki ochildi!");
    }
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    renderUxajAndLockBoxes(rec);
}
