"use strict";
// === Banner, stol va nik ramka do'konlari va preview ===

function _getSafeTableCats() {
    return (typeof TABLE_FRAME_CATS !== "undefined" && Array.isArray(TABLE_FRAME_CATS) && TABLE_FRAME_CATS.length)
        ? TABLE_FRAME_CATS
        : ["all", "skromniy", "bagatiy", "para"];
}

function _getSafeNickCats() {
    return (typeof NICK_FRAME_CATS !== "undefined" && Array.isArray(NICK_FRAME_CATS) && NICK_FRAME_CATS.length)
        ? NICK_FRAME_CATS
        : ["all", "skromniy", "bagatiy", "para"];
}

function _getShopThirtyDaysMs() {
    return (typeof THIRTY_DAYS_MS !== "undefined" && Number(THIRTY_DAYS_MS) > 0)
        ? Number(THIRTY_DAYS_MS)
        : 30 * 24 * 60 * 60 * 1000;
}

function setTableFrameCat(cat) {
    _pfGetState().tableFrameCat = cat || "all";
    selectProfileTopTab(1);
}

function setNickFrameCat(cat) {
    _pfGetState().nickFrameCat = cat || "all";
    selectProfileTopTab(2);
}

function openBannerFrameShop() {
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Banner ramkani faqat profil egasi almashtiradi!"); return; }
    const frames = _getBannerFramesList();
    const active = resolveBannerFrame(rec);
    const isVip = Boolean(rec && rec.vip);
    const isTop = Boolean(rec && (rec.top || Number(rec.rank || 999) === 1));
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    title.textContent = `💎 Banner Ramkalari — ${rec.name}`;
    body.innerHTML = `
        <div class="space-y-2 text-xs">
            <div class="p-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-100 text-[11px] flex items-center justify-between gap-2">
                <span>Faol: <strong>${_pfEsc(active.label)}</strong></span>
                <button type="button" data-action="preview-banner-frame" data-key="${_pfEsc(active.key)}" class="px-2 py-0.5 rounded-lg bg-white/15 text-white text-[10px] font-bold shrink-0">Ko'rish</button>
            </div>
            ${frames.map(f => {
                let unlocked = true, badgeText = "";
                if (f.exclusive === "both") { unlocked = isVip && isTop; badgeText = "VIP + TOP"; }
                else if (f.exclusive === "vip") { unlocked = isVip; badgeText = "Faqat VIP"; }
                else if (f.exclusive === "top") { unlocked = isTop; badgeText = "Faqat TOP"; }
                const isActive = active.key === f.key;
                const statusLabel = f.exclusive ? (unlocked ? "Faol" : "Yopiq") : (Number(f.price) === 0 ? (isActive ? "Faol" : "Asos") : `${f.price} ♥️`);
                return `
                    <div role="button" tabindex="0" data-action="preview-banner-frame" data-key="${_pfEsc(f.key)}" class="p-2 rounded-xl bg-white/5 hover:bg-white/10 border ${isActive ? "border-amber-300" : "border-white/15"} flex items-center gap-2.5 cursor-pointer active:scale-[0.99] transition">
                        <div class="banner-list-thumb profile-banner-frame-wrap ${_pfEsc(f.cls)}" style="padding:3.5px;margin:0;border-radius:12px;">
                            <div class="banner-list-thumb-inner">${f.exclusive === "both" ? "👑🔥" : (f.exclusive === "vip" ? "👑" : (f.exclusive === "top" ? "🔥" : "💎"))}</div>
                        </div>
                        <div class="min-w-0 flex-1">
                            <div class="font-extrabold text-white flex items-center gap-1.5 flex-wrap">
                                <span class="truncate">${_pfEsc(f.name)}</span>
                                ${badgeText ? `<span class="px-1.5 py-[1px] rounded bg-amber-500/30 text-amber-200 text-[9px]">${badgeText}</span>` : ""}
                            </div>
                            <div class="text-[10px] text-slate-300 truncate">${_pfEsc(f.desc || "")}</div>
                        </div>
                        <span class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold shrink-0 ${f.exclusive ? (unlocked ? "bg-amber-500/30 text-amber-200" : "bg-white/10 text-slate-400") : (Number(f.price) === 0 ? "bg-emerald-500/25 text-emerald-200" : "bg-gradient-to-r from-pink-500 to-purple-600 text-white")}">${_pfEsc(statusLabel)}</span>
                    </div>
                `;
            }).join("")}
        </div>
    `;
    modal.classList.remove("hidden");
}

function openBannerFramePreview(frameKey) {
    const frames = _getBannerFramesList();
    const frame = frames.find(f => f.key === frameKey) || frames[0];
    const rec = getProfileRecord(_pfGetDefaultName());
    const isVip = Boolean(rec && rec.vip);
    const isTop = Boolean(rec && (rec.top || Number(rec.rank || 999) === 1));
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    const days = Math.max(1, Number(frame.days) || 30);
    let unlocked = true, accessNote = `${days} kunlik pulli premium ramka`;
    if (frame.exclusive === "both") { unlocked = isVip && isTop; accessNote = unlocked ? "VIP + TOP mavjud — faol" : "VIP va TOP ikkalasi kerak"; }
    else if (frame.exclusive === "vip") { unlocked = isVip; accessNote = unlocked ? "VIP mavjud — faol" : "Faqat VIP uchun"; }
    else if (frame.exclusive === "top") { unlocked = isTop; accessNote = unlocked ? "TOP mavjud — faol" : "Faqat TOP reyting uchun"; }
    else if (Number(frame.price) === 0) accessNote = "Bepul asosiy ramka";

    const bannerSrc = (rec.customAvatar && _pfIsSafeImg(rec.customAvatar))
        ? rec.customAvatar
        : (rec.banner && _pfIsSafeImg(rec.banner))
            ? rec.banner
            : `https://placehold.co/640x420/261248/f472b6?text=${encodeURIComponent(rec.name)}`;

    title.textContent = `🖼️ ${frame.name}`;
    body.innerHTML = `
        <div class="flex flex-col items-center gap-3 py-1">
            <div class="banner-center-preview-wrap profile-banner-frame-wrap ${_pfEsc(frame.cls)}" style="margin:0;">
                <div class="banner-center-preview-inner">
                    <img src="${_pfEsc(bannerSrc)}" alt="${_pfEsc(rec.name)}" decoding="async" class="absolute inset-0 w-full h-full object-cover opacity-80" />
                    <div class="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/85"></div>
                    <div class="relative z-10 flex items-center justify-between text-[10px] font-extrabold">
                        <span class="px-2 py-0.5 rounded-md bg-black/60 text-amber-200 border border-amber-300/40">${_pfEsc(frame.name)}</span>
                        <span class="px-2 py-0.5 rounded-md bg-black/60 text-cyan-200">${days} kun</span>
                    </div>
                    <div class="relative z-10 text-center">
                        <div class="text-sm font-extrabold text-white drop-shadow">${_pfEsc(rec.name)}</div>
                        <div class="text-[10px] text-pink-200">${_pfEsc(accessNote)}</div>
                    </div>
                </div>
            </div>
            <div class="text-xs font-extrabold text-amber-300">${frame.exclusive ? (unlocked ? "Eksklyuziv ramka faol" : "Hali ochilmagan") : (Number(frame.price) === 0 ? "Bepul asos" : `Narxi: ${frame.price} ♥️ (${days} kun)`)}</div>
            <div class="flex gap-2 w-full">
                <button type="button" data-action="open-banner-shop" class="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-bold">Ortga</button>
                ${!frame.exclusive && Number(frame.price) > 0 && _pfCanEdit(rec)
                    ? `<button type="button" data-action="buy-banner-frame" data-key="${_pfEsc(frame.key)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-extrabold">${rec.bannerFrameKey === frame.key ? `Uzaytirish (+${days}k)` : `Sotib olish (${frame.price} ♥️)`}</button>`
                    : `<button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 text-xs font-extrabold">Yopish</button>`
                }
            </div>
        </div>
    `;
    modal.classList.remove("hidden");
}

function buyBannerFrame(frameKey) {
    const frames = _getBannerFramesList();
    const frame = frames.find(f => f.key === frameKey && !f.exclusive);
    if (!frame) return;
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Ruxsat yo'q!"); return; }
    const price = Math.max(0, Number(frame.price) || 0);
    if (!st.isAdmin && price > 0) {
        if ((Number(me.hearts) || 0) < price) { _pfToast(`Yetarli ♥️ yo'q! Kerak: ${price} ♥️`); return; }
        me.hearts = (Number(me.hearts) || 0) - price;
        if (typeof syncBalanceUI === "function") syncBalanceUI();
    }
    const daysMs = Math.max(1, Number(frame.days) || 30) * 86400000;
    const base = (rec.bannerFrameKey === frameKey && Number(rec.bannerFrameExpiresAt) > Date.now()) ? Number(rec.bannerFrameExpiresAt) : Date.now();
    rec.bannerFrameKey = frameKey;
    rec.bannerFrameExpiresAt = base + daysMs;
    _pfSyncAcrossRefs(rec, rec.name);
    applyBannerFrameUI(rec);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    _safeCloseFeatureModal();
    _pfToast(`💎 ${frame.name} ramkasi ulandi (${frame.days || 30} kun)!`);
}

// === PROFIL YUQORI TABLARI (RAMKA / NIK RAMKA / ADMIN / CHIQARISH / BLOKLASH) ===
function selectProfileTopTab(tabNum) {
    const st = _pfGetState();
    const num = Number(tabNum) || 1;
    if (num === 3 && !st.isAdmin) return;
    st.activeProfileTopTab = num;
    document.querySelectorAll("#profile-top-tabs .profile-subtab-btn").forEach(btn => {
        btn.classList.toggle("active", Number(btn.dataset.toptab) === num);
    });
    const box = document.getElementById("profile-top-tab-content");
    if (!box) return;
    const rec = getProfileRecord(_pfGetDefaultName());
    const canEdit = _pfCanEdit(rec);

    if (num === 1) {
        const list = _getTableFramesList();
        const cats = _getSafeTableCats();
        const activeCat = st.tableFrameCat || "all";
        const filtered = activeCat === "all" ? list : list.filter(f => f.cat === activeCat);
        const catLabels = { all: `Hammasi (${list.length})`, skromniy: "Skromniy", bagatiy: "Bagatiy", para: "Para" };
        box.innerHTML = `
            <div class="flex items-center justify-between gap-1 mb-1.5 overflow-x-auto modal-scroll pb-0.5">
                ${cats.map(c => `<button type="button" data-action="set-table-cat" data-cat="${_pfEsc(c)}" class="px-2 py-0.5 rounded-lg text-[9px] font-extrabold whitespace-nowrap border transition ${activeCat === c ? "bg-cyan-500/30 border-cyan-300 text-white" : "bg-white/5 border-white/10 text-slate-300"}">${_pfEsc(catLabels[c] || c)}</button>`).join("")}
            </div>
            ${!canEdit ? `<div class="readonly-note mb-1.5 text-[10px] text-slate-400">Ko'rish rejimi — ramkani faqat profil egasi almashtiradi</div>` : ""}
            <div class="grid grid-cols-4 gap-1.5 max-h-[156px] overflow-y-auto modal-scroll pr-0.5">
                ${filtered.map(f => `
                    <button type="button" data-action="preview-table-frame" data-key="${_pfEsc(f.key)}" class="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border ${rec.tableFrame === f.key ? "border-emerald-400" : "border-white/15"} flex flex-col items-center gap-0.5 active:scale-95 transition">
                        <div class="w-8 h-8 rounded-none bg-gradient-to-br ${_pfSafeGrad(rec.color)} ${_pfEsc(f.cls)} flex items-center justify-center text-sm">${_pfEsc(rec.emoji || "🙂")}</div>
                        <span class="text-[8.5px] font-bold text-white truncate w-full text-center">${_pfEsc(f.name)}</span>
                        <span class="text-[8px] font-extrabold ${Number(f.price) === 0 ? "text-emerald-300" : "text-amber-300"}">${Number(f.price) === 0 ? "Bepul" : f.price + " ♥️"}</span>
                    </button>
                `).join("")}
            </div>
        `;
    } else if (num === 2) {
        const list = _getNickFramesList();
        const cats = _getSafeNickCats();
        const activeCat = st.nickFrameCat || "all";
        const filtered = activeCat === "all" ? list : list.filter(f => f.cat === activeCat);
        const catLabels = { all: `Hammasi (${list.length})`, skromniy: "Skromniy", bagatiy: "Bagatiy", para: "Para" };
        const activeNickKey = syncNickFrameExpiry(rec);
        box.innerHTML = `
            <div class="flex items-center justify-between gap-1 mb-1.5 overflow-x-auto modal-scroll pb-0.5">
                ${cats.map(c => `<button type="button" data-action="set-nick-cat" data-cat="${_pfEsc(c)}" class="px-2 py-0.5 rounded-lg text-[9px] font-extrabold whitespace-nowrap border transition ${activeCat === c ? "bg-pink-500/30 border-pink-300 text-white" : "bg-white/5 border-white/10 text-slate-300"}">${_pfEsc(catLabels[c] || c)}</button>`).join("")}
            </div>
            ${!canEdit ? `<div class="readonly-note mb-1.5 text-[10px] text-slate-400">Ko'rish rejimi — nik ramkani faqat profil egasi almashtiradi</div>` : ""}
            <div class="grid grid-cols-2 gap-1.5 max-h-[156px] overflow-y-auto modal-scroll pr-0.5">
                ${filtered.map(f => `
                    <button type="button" data-action="preview-nick-frame" data-key="${_pfEsc(f.key)}" class="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border ${activeNickKey === f.key ? "border-emerald-400" : "border-white/15"} flex items-center justify-between gap-1 active:scale-95 transition">
                        <span class="${_pfEsc(f.cssClass)} text-[9px] truncate">${f.badge ? _pfEsc(f.badge) + " " : ""}${_pfEsc(rec.name)}</span>
                        <span class="text-[8.5px] font-extrabold shrink-0 ${Number(f.price) === 0 ? "text-emerald-300" : "text-amber-300"}">${Number(f.price) === 0 ? "Bepul" : f.price + " ♥️"}</span>
                    </button>
                `).join("")}
            </div>
        `;
    } else if (num === 3) {
        box.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] text-amber-200 font-bold">ID 1 Admin: barcha maydonlarni tahrirlash</span>
                <button type="button" data-action="open-admin-edit" data-name="${_pfEsc(rec.name)}" class="px-3 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] font-extrabold active:scale-95 transition">Tahrirlash</button>
            </div>
        `;
    } else if (num === 4) {
        const protectedId1 = Number(rec.pid) === 1 || rec.id === "admin-1";
        const isSelf = _pfIsSelf(rec);
        const msg = protectedId1
            ? "ID 1 ni stoldan chiqarib bo'lmaydi"
            : isSelf
                ? "O'zingizni stoldan chiqarib bo'lmaydi"
                : `${_pfEsc(rec.name)} ni stoldan chiqarish so'rovi`;
        box.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] text-orange-200 font-bold">${msg}</span>
                ${(protectedId1 || isSelf) ? "" : `<button type="button" data-action="start-kick-vote" data-name="${_pfEsc(rec.name)}" class="px-3 py-1 rounded-lg bg-gradient-to-r from-orange-500 to-rose-600 text-white text-[10px] font-extrabold active:scale-95 transition">So'rov yuborish</button>`}
            </div>
        `;
    } else if (num === 5) {
        const protectedId1 = Number(rec.pid) === 1 || rec.id === "admin-1";
        const isSelf = _pfIsSelf(rec);
        const msg = protectedId1
            ? "ID 1 ni bloklab bo'lmaydi"
            : isSelf
                ? "O'zingizni bloklab bo'lmaydi"
                : (rec.isBlocked ? "Blokda turibdi" : "Chat va lentadan yashirish");
        box.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] text-rose-200 font-bold">${msg}</span>
                ${(protectedId1 || isSelf) ? "" : `<button type="button" data-action="toggle-block" data-name="${_pfEsc(rec.name)}" class="px-3 py-1 rounded-lg bg-gradient-to-r from-rose-600 to-red-700 text-white text-[10px] font-extrabold active:scale-95 transition">${rec.isBlocked ? "Blokdan ochish" : "Bloklash"}</button>`}
            </div>
        `;
    }
}

function openTableFramePreview(frameKey) {
    const frame = getTableFrameByKey(frameKey);
    const rec = getProfileRecord(_pfGetDefaultName());
    const canEdit = _pfCanEdit(rec);
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;
    title.textContent = `🖼️ ${frame.name}`;
    body.innerHTML = `
        <div class="flex flex-col items-center gap-3 py-2">
            <div class="text-[11px] text-slate-300">Stoldagi real o'lcham (62×62):</div>
            <div class="relative w-[62px] h-[62px] rounded-none bg-gradient-to-br ${_pfSafeGrad(rec.color)} ${_pfEsc(frame.cls)} flex items-center justify-center text-3xl shadow-lg">
                <span>${_pfEsc(rec.emoji || "🙂")}</span>
            </div>
            <div class="text-xs font-extrabold text-amber-300">${Number(frame.price) === 0 ? "Bepul" : `Narxi: ${frame.price} ♥️`}</div>
            <div class="flex gap-2 w-full mt-1">
                <button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-white/10 text-slate-200 text-xs font-bold">Yopish</button>
                ${canEdit ? `<button type="button" data-action="buy-table-frame" data-key="${_pfEsc(frame.key)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-600 text-white text-xs font-extrabold">${rec.tableFrame === frame.key ? "O'rnatilgan" : "O'rnatish"}</button>` : ""}
            </div>
        </div>
    `;
    modal.classList.remove("hidden");
}

function buyTableFrame(frameKey) {
    const frame = getTableFrameByKey(frameKey);
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Ruxsat yo'q!"); return; }
    if (rec.tableFrame === frameKey) {
        _safeCloseFeatureModal();
        _pfToast("Bu ramka allaqachon o'rnatilgan!");
        return;
    }
    const price = Math.max(0, Number(frame.price) || 0);
    if (!st.isAdmin && price > 0) {
        if ((Number(me.hearts) || 0) < price) { _pfToast(`Yetarli ♥️ yo'q! Kerak: ${price} ♥️`); return; }
        me.hearts = (Number(me.hearts) || 0) - price;
        if (typeof syncBalanceUI === "function") syncBalanceUI();
    }
    rec.tableFrame = frameKey;
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    syncAllFramesEverywhere();
    _safeCloseFeatureModal();
    selectProfileTopTab(1);
    _pfToast("✅ Stol ramkasi o'rnatildi!");
}

function openNickFramePreview(frameKey) {
    const frame = getNickFrameByKey(frameKey);
    const rec = getProfileRecord(_pfGetDefaultName());
    const canEdit = _pfCanEdit(rec);
    const activeKey = syncNickFrameExpiry(rec);
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;
    const statusLine = (activeKey === frame.key && frame.key !== "none" && rec.nickFrameExpiresAt)
        ? `<div class="text-[10px] font-bold text-emerald-300">${_pfEsc(formatRemainingFrameDays(rec.nickFrameExpiresAt))}</div>`
        : `<div class="text-[10px] text-slate-300">${Number(frame.price) === 0 ? "Oddiy nik (cheklovsiz)" : "Amal qilish muddati: 1 oy (30 kun)"}</div>`;
    title.textContent = `🏷️ ${frame.name}`;
    body.innerHTML = `
        <div class="flex flex-col items-center gap-2.5 py-2">
            <div class="text-[11px] text-slate-300">Chat va profildagi ko'rinishi:</div>
            <div class="py-2 px-3 rounded-xl bg-black/40 border border-white/10">
                <span class="${_pfEsc(frame.cssClass)} text-sm">${frame.badge ? _pfEsc(frame.badge) + " " : ""}${_pfEsc(rec.name)}</span>
            </div>
            ${statusLine}
            <div class="text-xs font-extrabold text-amber-300">${Number(frame.price) === 0 ? "Bepul" : `Narxi: ${frame.price} ♥️ / 1 oy`}</div>
            <div class="flex gap-2 w-full mt-1">
                <button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-white/10 text-slate-200 text-xs font-bold">Yopish</button>
                ${canEdit ? `<button type="button" data-action="buy-nick-frame" data-key="${_pfEsc(frame.key)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-extrabold">${activeKey === frame.key && frame.key !== "none" ? "Uzaytirish (+30k)" : "Olish"}</button>` : ""}
            </div>
        </div>
    `;
    modal.classList.remove("hidden");
}

function buyNickFrame(frameKey) {
    const frame = getNickFrameByKey(frameKey);
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    const rec = getProfileRecord(_pfGetDefaultName());
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Ruxsat yo'q!"); return; }
    const cost = Math.max(0, Number(frame.price) || 0);
    if (!st.isAdmin && cost > 0) {
        if ((Number(me.hearts) || 0) < cost) { _pfToast(`Yetarli ♥️ yo'q (kerak: ${cost} ♥️)`); return; }
        me.hearts = (Number(me.hearts) || 0) - cost;
        if (typeof syncBalanceUI === "function") syncBalanceUI();
    }
    if (frameKey === "none") {
        rec.nickFrame = "none";
        rec.nickFrameExpiresAt = 0;
    } else {
        const base = (rec.nickFrame === frameKey && Number(rec.nickFrameExpiresAt) > Date.now()) ? Number(rec.nickFrameExpiresAt) : Date.now();
        rec.nickFrame = frameKey;
        rec.nickFrameExpiresAt = base + _getShopThirtyDaysMs();
    }
    _pfSyncAcrossRefs(rec, rec.name);
    _pfSave();
    _pfSyncProfileCloud(rec, rec.name);
    syncAllFramesEverywhere();
    _safeCloseFeatureModal();
    selectProfileTopTab(2);
    _pfToast(rec.nickFrame === "none" ? "Oddiy nik tanlandi" : "Nik ramkasi 30 kunga faollashtirildi!");
}
