"use strict";
// === Xavfsiz rasm yuklash, profil sozlamalari, ism o'zgartirish, muzika sovg'a ===

const _FALLBACK_MUSIC_TRACKS = [
    "Yulduz Usmonova — Sog'indingmi?",
    "Jasur Umirov — Kumushim",
    "Ozodbek Nazarbekov — Mendirman o'sha",
    "Shohruhxon — Yulduzlar",
    "Eldido — Seni deb"
];

function handleSafeImageUpload(file, callback) {
    if (!file) return;
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(String(file.type || "").toLowerCase())) {
        _pfToast("❌ Faqat JPG, PNG yoki WebP rasm ruxsat etiladi!");
        return;
    }
    if (file.size > 8 * 1024 * 1024) {
        _pfToast("❌ Rasm hajmi 8 MB dan kichik bo'lsin!");
        return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            // Telefon va onlayn sinxron uchun ixcham 360px JPEG
            const maxDim = 360;
            let w = img.naturalWidth || img.width;
            let h = img.naturalHeight || img.height;
            if (!w || !h) { _pfToast("Rasm o'qib bo'lmadi!"); return; }
            if (w > maxDim || h > maxDim) {
                const scale = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * scale);
                h = Math.round(h * scale);
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#18102e";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const compressed = canvas.toDataURL("image/jpeg", 0.72);
            callback(compressed);
        };
        img.onerror = function () { _pfToast("Rasm formati xato!"); };
        img.src = e.target.result;
    };
    reader.onerror = function () { _pfToast("Fayl o'qishda xatolik!"); };
    reader.readAsDataURL(file);
}

function openProfileSettingsModal(rec) {
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Faqat o'z profilingizni sozlashingiz mumkin!"); return; }
    const st = _pfGetState();
    st._pendingGalleryAvatar = "";
    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    const previewSrc = (rec.customAvatar && _pfIsSafeImg(rec.customAvatar))
        ? rec.customAvatar
        : (rec.banner && _pfIsSafeImg(rec.banner))
            ? rec.banner
            : `https://placehold.co/320x200/261248/f472b6?text=${encodeURIComponent(rec.name)}`;

    title.textContent = `⚙️ Profil Sozlamalari — ${rec.name}`;
    body.innerHTML = `
        <div class="space-y-2.5 text-xs">
            <div class="flex items-center gap-2.5 p-2 rounded-xl bg-white/5 border border-white/10">
                <img id="settings-avatar-preview" src="${_pfEsc(previewSrc)}" alt="" class="w-12 h-12 rounded-xl object-cover border border-pink-400/50" />
                <label class="flex-1 py-2 px-3 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 text-center font-bold cursor-pointer active:scale-95 transition">
                    📷 Galereyadan rasm
                    <input id="settings-gallery-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
                </label>
            </div>
            <div>
                <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Nik (ism)</label>
                <input id="set-prof-nick" type="text" maxlength="20" value="${_pfEsc(rec.name)}" class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-1.5 text-white outline-none">
            </div>
            <div class="grid grid-cols-2 gap-2">
                <div>
                    <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Yosh</label>
                    <input id="set-prof-age" type="number" min="12" max="99" value="${_pfEsc(rec.age || 21)}" class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-1.5 text-white outline-none">
                </div>
                <div>
                    <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Jinsi</label>
                    <select id="set-prof-gender" class="adm-input w-full bg-slate-900 border border-white/20 rounded-xl px-2.5 py-1.5 text-white outline-none">
                        <option value="Ayol" ${rec.gender === "Ayol" ? "selected" : ""}>Ayol</option>
                        <option value="Erkak" ${rec.gender === "Erkak" ? "selected" : ""}>Erkak</option>
                    </select>
                </div>
            </div>
            <div>
                <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Davlat</label>
                <input id="set-prof-country" type="text" maxlength="28" value="${_pfEsc(rec.country || "O'zbekiston")}" class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-1.5 text-white outline-none">
            </div>
            <div>
                <label class="adm-label block text-[10px] font-bold text-slate-300 mb-0.5">Maqola / qisqa iqtibos</label>
                <input id="set-prof-quote" type="text" maxlength="90" value="${_pfEsc(rec.quote || "")}" placeholder="Profil rasmi ostida ko'rinadi..." class="adm-input w-full bg-black/40 border border-white/20 rounded-xl px-3 py-1.5 text-white outline-none">
            </div>
            <div class="flex gap-2 pt-1">
                <button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-white/10 text-slate-200 font-bold">Bekor</button>
                <button type="button" data-action="save-profile-settings" data-name="${_pfEsc(rec.name)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 text-white font-extrabold">Saqlash</button>
            </div>
        </div>
    `;
    modal.classList.remove("hidden");

    const fileEl = document.getElementById("settings-gallery-file");
    if (fileEl) {
        fileEl.addEventListener("change", (ev) => {
            const f = ev.target && ev.target.files ? ev.target.files[0] : null;
            handleSafeImageUpload(f, (dataUrl) => {
                st._pendingGalleryAvatar = dataUrl;
                const prev = document.getElementById("settings-avatar-preview");
                if (prev) prev.src = dataUrl;
                _pfToast("Rasm siqildi — Saqlashni bosing");
            });
        });
    }
}

function propagatePlayerRename(oldName, newName) {
    if (!oldName || !newName || oldName === newName) return;
    const st = _pfGetState();
    const me = _pfGetCurrentUser();

    _pfAllPlayerPools().forEach(arr => {
        arr.forEach(p => {
            if (!p) return;
            if (p.uxajHolder === oldName) p.uxajHolder = newName;
            if (Array.isArray(p.friends)) p.friends = p.friends.map(f => f === oldName ? newName : f);
        });
    });

    if (me.name === oldName) me.name = newName;
    if (me.uxajHolder === oldName) me.uxajHolder = newName;
    if (Array.isArray(me.friends)) me.friends = me.friends.map(f => f === oldName ? newName : f);

    if (st.dmThreads && st.dmThreads[oldName] && !st.dmThreads[newName]) {
        st.dmThreads[newName] = st.dmThreads[oldName];
        delete st.dmThreads[oldName];
    }
    if (st._tempProfiles && st._tempProfiles[oldName] && !st._tempProfiles[newName]) {
        st._tempProfiles[newName] = st._tempProfiles[oldName];
        delete st._tempProfiles[oldName];
    }
    if (st.activeDmTarget === oldName) st.activeDmTarget = newName;
    if (st.activeMusicOwner === oldName) st.activeMusicOwner = newName;
    if (typeof chatMessages !== "undefined" && Array.isArray(chatMessages)) {
        chatMessages.forEach(m => {
            if (!m) return;
            if (m.sender === oldName) m.sender = newName;
            if (m.target === oldName) m.target = newName;
        });
    }
    if (st.activeProfileName === oldName) st.activeProfileName = newName;
}

function saveProfileSettings(oldName) {
    const st = _pfGetState();
    const rec = getProfileRecord(oldName);
    if (!_pfCanEdit(rec)) { _pfToast("🔒 Ruxsat yo'q!"); return; }

    const nickEl = document.getElementById("set-prof-nick");
    const ageEl = document.getElementById("set-prof-age");
    const genderEl = document.getElementById("set-prof-gender");
    const countryEl = document.getElementById("set-prof-country");
    const quoteEl = document.getElementById("set-prof-quote");

    const newNick = (nickEl ? nickEl.value.trim() : rec.name).slice(0, 20);
    if (!newNick) { _pfToast("Nik bo'sh bo'lmasin!"); return; }
    if (newNick !== oldName) {
        const clash = findPlayerRecord(newNick);
        if (clash && clash !== rec && !(_pfIsSelf(clash) && _pfIsSelf(rec))) {
            _pfToast("Bu nik band! Boshqa nik yozing.");
            return;
        }
    }

    rec.name = newNick;
    rec.age = Math.max(12, Math.min(99, Number(ageEl ? ageEl.value : rec.age) || 21));
    if (genderEl) rec.gender = genderEl.value;
    if (countryEl) rec.country = countryEl.value.trim().slice(0, 28) || "O'zbekiston";
    if (quoteEl) rec.quote = quoteEl.value.trim().slice(0, 90);
    if (st._pendingGalleryAvatar) {
        rec.customAvatar = st._pendingGalleryAvatar;
        rec.banner = st._pendingGalleryAvatar;
        st._pendingGalleryAvatar = "";
    }

    propagatePlayerRename(oldName, newNick);
    _pfSyncAcrossRefs(rec, oldName);

    const nObj = typeof getNickFrameByKey === "function" && typeof syncNickFrameExpiry === "function"
        ? getNickFrameByKey(syncNickFrameExpiry(rec))
        : null;
    const nameEl = document.getElementById("modal-name");
    if (nameEl) nameEl.textContent = (nObj && nObj.badge ? nObj.badge + " " : "") + rec.name;
    const ageBox = document.getElementById("modal-age");
    if (ageBox) ageBox.textContent = `🎂 ${rec.age} yosh`;
    const cBox = document.getElementById("modal-country");
    if (cBox) cBox.textContent = `🌍 ${rec.country}`;
    const qBox = document.getElementById("modal-quote");
    if (qBox) qBox.textContent = rec.quote || "";
    const bImg = document.getElementById("modal-banner-img");
    if (bImg && rec.customAvatar && _pfIsSafeImg(rec.customAvatar)) bImg.src = rec.customAvatar;

    _pfSave();
    _pfSyncProfileCloud(rec, oldName);
    if (typeof renderPlayers === "function") renderPlayers();
    if (typeof renderChat === "function") renderChat();
    _safeCloseFeatureModal();
    _pfToast("✅ Profil sozlamalari saqlandi!");
}

function openMusicDedicateModal(rec) {
    const cfgTracks = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG && Array.isArray(GAME_CONFIG.musicTracks) && GAME_CONFIG.musicTracks.length)
        ? GAME_CONFIG.musicTracks
        : ((typeof DEFAULT_CONFIG !== "undefined" && DEFAULT_CONFIG && Array.isArray(DEFAULT_CONFIG.musicTracks) && DEFAULT_CONFIG.musicTracks.length)
            ? DEFAULT_CONFIG.musicTracks
            : _FALLBACK_MUSIC_TRACKS);

    const modal = document.getElementById("feature-modal");
    const title = document.getElementById("feature-modal-title");
    const body = document.getElementById("feature-modal-body");
    if (!modal || !title || !body) return;

    title.textContent = `🎵 Muzika yuborish — ${rec.name}`;
    body.innerHTML = `
        <div class="space-y-2 text-xs">
            ${cfgTracks.map(t => `
                <button type="button" data-action="send-music-to" data-name="${_pfEsc(rec.name)}" data-track="${_pfEsc(t)}" class="w-full p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 flex items-center justify-between text-left active:scale-95 transition">
                    <span class="font-bold text-white truncate">🎶 ${_pfEsc(t)}</span>
                    <span class="text-[10px] font-extrabold text-purple-300 shrink-0 ml-2">Qo'yish</span>
                </button>
            `).join("")}
        </div>
    `;
    modal.classList.remove("hidden");
}

function sendMusicToPlayer(targetName, trackName) {
    const st = _pfGetState();
    const me = _pfGetCurrentUser();
    st.activeMusicOwner = targetName;
    st.activeMusicTrack = trackName;
    if (me.stsMetrics) me.stsMetrics.music = (Number(me.stsMetrics.music) || 0) + 1;
    const rec = getProfileRecord(targetName);
    if (rec && !_pfIsSelf(rec) && rec.stsMetrics) {
        rec.stsMetrics.music = (Number(rec.stsMetrics.music) || 0) + 1;
    }
    try {
        if (typeof triggerKlipBroadcast === "function") {
            triggerKlipBroadcast(trackName, me.name, "cassette");
        }
    } catch (err) {
        console.warn("triggerKlipBroadcast warning:", err);
    }
    try {
        if (window.ShishaSync && typeof window.ShishaSync.sendMusic === "function") {
            window.ShishaSync.sendMusic(targetName, trackName);
        }
    } catch (_) {}

    if (typeof addChatMessage === "function") {
        addChatMessage({ text: `🎵 ${me.name} ${targetName} ga "${trackName}" muzika sovg'a qildi!`, isSystem: true });
    }
    _pfSave();
    _safeCloseFeatureModal();
    _pfToast(`🎵 ${targetName} ga muzika qo'yildi!`);
}
