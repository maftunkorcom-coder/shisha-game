"use strict";
// === Profil oynasi, ID 1 saqlanishi, BIO/status va 4 ko'rsatkich ===
        // === PROFIL VA ID 1 SAQLANISHI ===
        function findPlayerRecord(name) {
            if (!name) return null;
            if (name === GAME_STATE.currentUser.name || name === "Siz" || name === "ID 1") return GAME_STATE.currentUser;
            return players.find(p => p.name === name) || null;
        }

        function getProfileRecord(name, emoji, color) {
            const found = findPlayerRecord(name);
            if (found) return normalizePlayerRef(found);
            // Yangi o'yinchi so'ralsa ID 1 emas, players ga xavfsiz qayd
            const safeRec = normalizePlayer({
                id: "tmp-" + Date.now(),
                name: name || GAME_STATE.currentUser.name,
                emoji: emoji || "🙂",
                color: color || "from-pink-500 to-rose-500",
                pid: 800 + players.length
            }, players.length);
            return safeRec;
        }

        function normalizePlayerRef(rec) {
            if (!rec.stsMetrics) rec.stsMetrics = { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
            if (!Array.isArray(rec.friends)) rec.friends = [];
            if (!Array.isArray(rec.history)) rec.history = [];
            if (!Array.isArray(rec.gallery)) rec.gallery = [];
            if (!rec.inventory || typeof rec.inventory !== "object") rec.inventory = {};
            if (typeof rec.uxajEmpty !== "boolean") rec.uxajEmpty = !rec.uxajHolder;
            return rec;
        }

        function openProfileByName(name) {
            const found = findPlayerRecord(name);
            if (found) openProfileModal(found.name, found.emoji, found.color);
            else openProfileModal(name, GAME_STATE.currentUser.emoji, GAME_STATE.currentUser.color);
        }

        function openProfileModal(name, emoji, color) {
            const modal = document.getElementById("profile-modal");
            if (!modal) return;
            const rec = getProfileRecord(name, emoji, color);
            if (rec.isBlocked && !GAME_STATE.isAdmin) {
                showToast(`🚫 ${rec.name} bloklangan! Profilini ochib bo'lmaydi.`);
                return;
            }
            GAME_STATE.activeProfileName = rec.name;
            closeBioEditor();

            const canEdit = canEditProfile(rec);
            const bannerImg = document.getElementById("modal-banner-img");
            const nameEl = document.getElementById("modal-name");
            const levelEl = document.getElementById("modal-level");
            const badgeEl = document.getElementById("modal-status-badge");
            const countryEl = document.getElementById("modal-country");
            const ageEl = document.getElementById("modal-age");
            const pidEl = document.getElementById("modal-player-id");
            const quoteEl = document.getElementById("modal-quote");
            const bioEl = document.getElementById("modal-bio");
            const bioEditBtn = document.getElementById("modal-bio-edit-btn");
            const otkazBtn = document.getElementById("modal-uxaj-otkaz-btn");
            const ramkaBtn = document.getElementById("modal-banner-ramka-btn");
            const vipEl = document.getElementById("modal-vip-badge");
            const topEl = document.getElementById("modal-top-badge");
            const friendLbl = document.getElementById("profile-friend-label");
            const adminTabBtn = document.getElementById("top-tab-admin-btn");
            const topTabsGrid = document.getElementById("profile-top-tabs");

            const srcUrl = (rec.customAvatar && isSafeImageSrc(rec.customAvatar))
                ? rec.customAvatar
                : (rec.banner && isSafeImageSrc(rec.banner))
                    ? rec.banner
                    : `https://placehold.co/640x420/261248/f472b6?text=${encodeURIComponent(rec.name)}`;
            if (bannerImg) bannerImg.src = srcUrl;

            const activeNickKey = syncNickFrameExpiry(rec);
            const nickObj = getNickFrameByKey(activeNickKey);
            if (nameEl) {
                nameEl.textContent = (nickObj && nickObj.badge ? nickObj.badge + " " : "") + rec.name;
                applyNickFrameClass(nameEl, activeNickKey);
            }
            if (levelEl) levelEl.textContent = `Level: ${rec.level || 1}`;
            if (badgeEl) badgeEl.textContent = rec.statusBadge || "⭐ Faol";
            if (countryEl) countryEl.textContent = `🌍 ${rec.country || "O'zbekiston"}`;
            if (ageEl) ageEl.textContent = `🎂 ${rec.age || 21} yosh`;
            if (pidEl) pidEl.textContent = `id.${rec.pid || 1}`;
            if (quoteEl) quoteEl.textContent = rec.quote || "";
            if (bioEl) {
                bioEl.textContent = String(rec.bio || "").slice(0, 100);
                bioEl.classList.add("truncate");
                bioEl.classList.remove("whitespace-normal", "break-words");
            }
            if (bioEditBtn) bioEditBtn.classList.toggle("hidden", !canEdit);
            if (otkazBtn) otkazBtn.classList.toggle("hidden", !canEdit);
            if (ramkaBtn) ramkaBtn.classList.toggle("hidden", !canEdit);
            if (vipEl) vipEl.classList.toggle("hidden", !rec.vip);
            if (topEl) topEl.classList.toggle("hidden", !rec.top);
            if (friendLbl) friendLbl.textContent = rec.isFriend ? "Do'st ✓" : "Do'stlashish";

            // TUZATILGAN: Admin ON = 5 ustun, Admin OFF = 4 ustun!
            if (adminTabBtn && topTabsGrid) {
                if (GAME_STATE.isAdmin) {
                    adminTabBtn.classList.remove("hidden");
                    topTabsGrid.className = "grid grid-cols-5 gap-1";
                } else {
                    adminTabBtn.classList.add("hidden");
                    topTabsGrid.className = "grid grid-cols-4 gap-1";
                }
            }

            renderStatusFourMetrics(rec);
            renderUxajAndLockBoxes(rec);
            applyBannerFrameUI(rec);
            selectProfileTopTab(1);
            modal.classList.remove("hidden");
        }

        function renderStatusFourMetrics(rec) {
            const m = rec.stsMetrics || { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
            const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
            const tog = (id, hide) => { const el = document.getElementById(id); if (el) el.classList.toggle("hidden", hide); };
            set("modal-stat-kiss-count", m.kiss); set("modal-stat-kiss-rank", `#${m.kissRank} reyting`); tog("modal-stat-kiss-top", m.kissRank > 10);
            set("modal-stat-music-count", m.music); set("modal-stat-music-rank", `#${m.musicRank} reyting`); tog("modal-stat-music-top", m.musicRank > 10);
            set("modal-stat-smile-count", m.smile); set("modal-stat-smile-rank", `#${m.smileRank} reyting`); tog("modal-stat-smile-top", m.smileRank > 10);
            set("modal-stat-kick-count", m.kick); set("modal-stat-kick-rank", `#${m.kickRank} reyting`); tog("modal-stat-kick-top", m.kickRank > 10);
        }

        function inspectStatMetric(kind) {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            const m = rec.stsMetrics || {};
            const map = {
                kiss: `💋 O'pish: ${m.kiss || 0} (#${m.kissRank || 999} reyting)`,
                music: `🎵 Muzika: ${m.music || 0} (#${m.musicRank || 999} reyting)`,
                smile: `😊 Smayl: ${m.smile || 0} (#${m.smileRank || 999} reyting)`,
                kick: `💞 Uxaj: ${m.kick || 0} (#${m.kickRank || 999} reyting)`
            };
            showToast(map[kind] || "Statistika");
        }

        function toggleBioExpand() {
            const bioEl = document.getElementById("modal-bio");
            if (!bioEl) return;
            bioEl.classList.toggle("truncate");
            bioEl.classList.toggle("whitespace-normal");
            bioEl.classList.toggle("break-words");
        }

        function updateBioCharCounter() {
            const input = document.getElementById("bio-editor-input");
            const counter = document.getElementById("bio-char-counter");
            if (!input || !counter) return;
            if (input.value.length > 100) input.value = input.value.slice(0, 100);
            counter.textContent = `${input.value.length}/100`;
        }

        function openBioEditor() {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (!canEditProfile(rec)) { showToast("🔒 Faqat o'z statusingizni tahrirlashingiz mumkin!"); return; }
            const box = document.getElementById("bio-editor-box");
            const input = document.getElementById("bio-editor-input");
            if (!box || !input) return;
            input.value = String(rec.bio || "").slice(0, 100);
            updateBioCharCounter();
            box.classList.remove("hidden");
            input.focus();
        }

        function closeBioEditor() {
            const box = document.getElementById("bio-editor-box");
            if (box) box.classList.add("hidden");
        }

        function saveBioStatus() {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (!canEditProfile(rec)) { showToast("🔒 Ruxsat yo'q!"); return; }
            const input = document.getElementById("bio-editor-input");
            const bioEl = document.getElementById("modal-bio");
            if (!input || !bioEl) return;
            const trimmed = input.value.trim().slice(0, 100);
            if (!trimmed) { showToast("Status bo'sh bo'lmasin"); return; }
            rec.bio = trimmed;
            bioEl.textContent = trimmed;
            closeBioEditor();
            scheduleSaveState();
            showToast("Status saqlandi");
        }

