"use strict";
// === Xavfsiz rasm yuklash, profil sozlamalari, ism o'zgartirish, muzika sovg'a ===
        // === XAVFSIZ RASM SIQISH & YUKLASH (SVG blok, max 8MB, max 640px JPEG) ===
        function handleSafeImageUpload(file, callback) {
            if (!file) return;
            const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
            if (!allowed.includes(String(file.type || "").toLowerCase())) {
                showToast("❌ Faqat JPG, PNG yoki WebP rasm ruxsat etiladi!");
                return;
            }
            if (file.size > 8 * 1024 * 1024) {
                showToast("❌ Rasm hajmi 8 MB dan kichik bo'lsin!");
                return;
            }
            const reader = new FileReader();
            reader.onload = function (e) {
                const img = new Image();
                img.onload = function () {
                    const maxDim = 640;
                    let w = img.naturalWidth || img.width;
                    let h = img.naturalHeight || img.height;
                    if (!w || !h) { showToast("Rasm o'qib bo'lmadi!"); return; }
                    if (w > maxDim || h > maxDim) {
                        const scale = Math.min(maxDim / w, maxDim / h);
                        w = Math.round(w * scale);
                        h = Math.round(h * scale);
                    }
                    const canvas = document.createElement("canvas");
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, w, h);
                    const compressed = canvas.toDataURL("image/jpeg", 0.78);
                    callback(compressed);
                };
                img.onerror = function () { showToast("Rasm formati xato!"); };
                img.src = e.target.result;
            };
            reader.onerror = function () { showToast("Fayl o'qishda xatolik!"); };
            reader.readAsDataURL(file);
        }

        function openProfileSettingsModal(rec) {
            if (!canEditProfile(rec)) { showToast("🔒 Faqat o'z profilingizni sozlashingiz mumkin!"); return; }
            GAME_STATE._pendingGalleryAvatar = "";
            const modal = document.getElementById("feature-modal");
            const title = document.getElementById("feature-modal-title");
            const body = document.getElementById("feature-modal-body");
            if (!modal || !title || !body) return;
            const previewSrc = (rec.customAvatar && isSafeImageSrc(rec.customAvatar))
                ? rec.customAvatar
                : (rec.banner && isSafeImageSrc(rec.banner))
                    ? rec.banner
                    : `https://placehold.co/320x200/261248/f472b6?text=${encodeURIComponent(rec.name)}`;
            title.textContent = `⚙️ Profil Sozlamalari — ${rec.name}`;
            body.innerHTML = `
                <div class="space-y-2.5 text-xs">
                    <div class="flex items-center gap-2.5 p-2 rounded-xl bg-white/5 border border-white/10">
                        <img id="settings-avatar-preview" src="${escapeHtml(previewSrc)}" alt="" class="w-12 h-12 rounded-xl object-cover border border-pink-400/50" />
                        <label class="flex-1 py-2 px-3 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 text-center font-bold cursor-pointer active:scale-95 transition">
                            📷 Galereyadan rasm
                            <input id="settings-gallery-file" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
                        </label>
                    </div>
                    <div>
                        <label class="adm-label">Nik (ism)</label>
                        <input id="set-prof-nick" type="text" maxlength="20" value="${escapeHtml(rec.name)}" class="adm-input">
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="adm-label">Yosh</label>
                            <input id="set-prof-age" type="number" min="12" max="99" value="${escapeHtml(rec.age || 21)}" class="adm-input">
                        </div>
                        <div>
                            <label class="adm-label">Jinsi</label>
                            <select id="set-prof-gender" class="adm-input">
                                <option value="Ayol" ${rec.gender === "Ayol" ? "selected" : ""}>Ayol</option>
                                <option value="Erkak" ${rec.gender === "Erkak" ? "selected" : ""}>Erkak</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="adm-label">Davlat</label>
                        <input id="set-prof-country" type="text" maxlength="28" value="${escapeHtml(rec.country || "O'zbekiston")}" class="adm-input">
                    </div>
                    <div class="flex gap-2 pt-1">
                        <button type="button" data-action="close-feature" class="flex-1 py-2 rounded-xl bg-white/10 text-slate-200 font-bold">Bekor</button>
                        <button type="button" data-action="save-profile-settings" data-name="${escapeHtml(rec.name)}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 text-white font-extrabold">Saqlash</button>
                    </div>
                </div>
            `;
            modal.classList.remove("hidden");
            const fileEl = document.getElementById("settings-gallery-file");
            if (fileEl) {
                fileEl.addEventListener("change", (ev) => {
                    handleSafeImageUpload(ev.target.files && ev.target.files[0], (dataUrl) => {
                        GAME_STATE._pendingGalleryAvatar = dataUrl;
                        const prev = document.getElementById("settings-avatar-preview");
                        if (prev) prev.src = dataUrl;
                        showToast("Rasm siqildi va tanlandi — Saqlashni bosing");
                    });
                });
            }
        }

        function propagatePlayerRename(oldName, newName) {
            if (!oldName || !newName || oldName === newName) return;
            players.forEach(p => {
                if (p.uxajHolder === oldName) p.uxajHolder = newName;
                if (Array.isArray(p.friends)) p.friends = p.friends.map(f => f === oldName ? newName : f);
            });
            if (GAME_STATE.currentUser.uxajHolder === oldName) GAME_STATE.currentUser.uxajHolder = newName;
            if (Array.isArray(GAME_STATE.currentUser.friends)) {
                GAME_STATE.currentUser.friends = GAME_STATE.currentUser.friends.map(f => f === oldName ? newName : f);
            }
            if (GAME_STATE.dmThreads[oldName] && !GAME_STATE.dmThreads[newName]) {
                GAME_STATE.dmThreads[newName] = GAME_STATE.dmThreads[oldName];
                delete GAME_STATE.dmThreads[oldName];
            }
            if (GAME_STATE.activeDmTarget === oldName) GAME_STATE.activeDmTarget = newName;
            chatMessages.forEach(m => {
                if (m.sender === oldName) m.sender = newName;
                if (m.target === oldName) m.target = newName;
            });
            if (GAME_STATE.activeProfileName === oldName) GAME_STATE.activeProfileName = newName;
        }

        function saveProfileSettings(oldName) {
            const rec = getProfileRecord(oldName);
            if (!canEditProfile(rec)) { showToast("🔒 Ruxsat yo'q!"); return; }
            const nickEl = document.getElementById("set-prof-nick");
            const ageEl = document.getElementById("set-prof-age");
            const genderEl = document.getElementById("set-prof-gender");
            const countryEl = document.getElementById("set-prof-country");
            const newNick = (nickEl ? nickEl.value.trim() : "").slice(0, 20);
            if (!newNick) { showToast("Nik bo'sh bo'lmasin!"); return; }
            if (newNick !== oldName && findPlayerRecord(newNick)) {
                showToast("Bu nik band! Boshqa nik yozing.");
                return;
            }
            rec.name = newNick;
            rec.age = Math.max(12, Math.min(99, Number(ageEl ? ageEl.value : rec.age) || 21));
            if (genderEl) rec.gender = genderEl.value;
            if (countryEl) rec.country = countryEl.value.trim().slice(0, 28) || "O'zbekiston";
            if (GAME_STATE._pendingGalleryAvatar) {
                rec.customAvatar = GAME_STATE._pendingGalleryAvatar;
                rec.banner = GAME_STATE._pendingGalleryAvatar;
                GAME_STATE._pendingGalleryAvatar = "";
            }
            propagatePlayerRename(oldName, newNick);

            const nObj = getNickFrameByKey(syncNickFrameExpiry(rec));
            const nameEl = document.getElementById("modal-name");
            if (nameEl) nameEl.textContent = (nObj && nObj.badge ? nObj.badge + " " : "") + rec.name;
            const ageBox = document.getElementById("modal-age");
            if (ageBox) ageBox.textContent = `🎂 ${rec.age} yosh`;
            const cBox = document.getElementById("modal-country");
            if (cBox) cBox.textContent = `🌍 ${rec.country}`;
            const bImg = document.getElementById("modal-banner-img");
            if (bImg && rec.customAvatar) bImg.src = rec.customAvatar;

            scheduleSaveState();
            renderPlayers();
            renderChat();
            closeFeatureModal();
            showToast("✅ Profil sozlamalari saqlandi!");
        }

        function openMusicDedicateModal(rec) {
            const tracks = Array.isArray(GAME_CONFIG.musicTracks) && GAME_CONFIG.musicTracks.length
                ? GAME_CONFIG.musicTracks
                : DEFAULT_CONFIG.musicTracks;
            const modal = document.getElementById("feature-modal");
            const title = document.getElementById("feature-modal-title");
            const body = document.getElementById("feature-modal-body");
            if (!modal || !title || !body) return;
            title.textContent = `🎵 Muzika yuborish — ${rec.name}`;
            body.innerHTML = `
                <div class="space-y-2 text-xs">
                    ${tracks.map(t => `
                        <button type="button" data-action="send-music-to" data-name="${escapeHtml(rec.name)}" data-track="${escapeHtml(t)}" class="w-full p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 flex items-center justify-between text-left active:scale-95 transition">
                            <span class="font-bold text-white truncate">🎶 ${escapeHtml(t)}</span>
                            <span class="text-[10px] font-extrabold text-purple-300 shrink-0 ml-2">Qo'yish</span>
                        </button>
                    `).join("")}
                </div>
            `;
            modal.classList.remove("hidden");
        }

        function sendMusicToPlayer(targetName, trackName) {
            GAME_STATE.activeMusicOwner = targetName;
            GAME_STATE.activeMusicTrack = trackName;
            const me = GAME_STATE.currentUser;
            if (me && me.stsMetrics) me.stsMetrics.music = (Number(me.stsMetrics.music) || 0) + 1;
            const rec = getProfileRecord(targetName);
            if (rec && rec !== me && rec.stsMetrics) rec.stsMetrics.music = (Number(rec.stsMetrics.music) || 0) + 1;
            triggerKlipBroadcast(trackName, GAME_STATE.currentUser.name, "cassette");
            addChatMessage({ text: `🎵 ${GAME_STATE.currentUser.name} ${targetName} ga "${trackName}" muzika sovg'a qildi!`, isSystem: true });
            scheduleSaveState();
            closeFeatureModal();
        }

