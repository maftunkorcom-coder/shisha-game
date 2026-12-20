"use strict";
// === Uxaj, qulflar, 555, do'stlashish va profil sub-tablari ===
        // === UXAJ, QULFLAR, 555, DO'ST, O'PISH ===
        function openUxajHolderProfile() {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (!rec.uxajHolder || rec.uxajEmpty) { showToast("Hozircha I Love egasi yo'q!"); return; }
            openProfileByName(rec.uxajHolder);
        }

        function declineUxajHolder() {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (!canEditProfile(rec)) { showToast("🔒 Faqat profil egasi Otkaz qila oladi!"); return; }
            if (!rec.uxajHolder || rec.uxajEmpty) { showToast("Hozircha I Love egasi yo'q!"); return; }
            const old = rec.uxajHolder;
            rec.uxajHolder = null;
            rec.uxajEmpty = true;
            renderUxajAndLockBoxes(rec);
            scheduleSaveState();
            addChatMessage({ text: `💔 ${rec.name} "${old}" ning I Love juftligini bekor qildi.`, isSystem: true });
            showToast(`"${old}" dan otkaz qilindi`);
        }

        function incrementProfile555() {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (rec.uxajEmpty || !rec.uxajHolder) { showToast("Hozircha bu joy bo'sh."); return; }
            rec.likes555 = (Number(rec.likes555) || 0) + 1;
            const c = document.getElementById("modal-555-count");
            const nxt = document.getElementById("modal-uxaj-next-count");
            if (c) c.textContent = String(rec.likes555);
            if (nxt) nxt.textContent = String(rec.likes555 + 1);
            scheduleSaveState();
            showToast(`❤️ 555 bosildi! Jami: ${rec.likes555}`);
        }

        function toggleProfileFriend() {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (isSelfRecord(rec)) { showToast("Bu o'zingizning profilingiz!"); return; }
            rec.isFriend = !rec.isFriend;
            const lbl = document.getElementById("profile-friend-label");
            if (lbl) lbl.textContent = rec.isFriend ? "Do'st ✓" : "Do'stlashish";
            scheduleSaveState();
            showToast(rec.isFriend ? `✅ ${rec.name} bilan do'stlashdingiz!` : `Do'stlikdan chiqarildi: ${rec.name}`);
        }

        function selectProfileSubTab(tabNum) {
            GAME_STATE.activeProfileSubTab = tabNum;
            document.querySelectorAll("#profile-subtabs .profile-subtab-btn").forEach(btn => {
                btn.classList.toggle("active", Number(btn.dataset.subtab) === tabNum);
            });
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (tabNum === 1) toggleProfileFriend();
            else if (tabNum === 2) {
                if (!rec.isFriend && !GAME_STATE.isAdmin && !isSelfRecord(rec)) {
                    showToast("🔒 Shaxsiy xabar yozish uchun avval Do'stlashish tugmasini bosing!");
                    return;
                }
                openDmModal(rec);
            }
            else if (tabNum === 3) openGiftBonModal(rec);
            else if (tabNum === 4) openProfileSettingsModal(rec);
            else if (tabNum === 5) openMusicDedicateModal(rec);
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
            const uPrice = Number(GAME_CONFIG.lockPrices.uxajLock) || 30;
            const kPrice = Number(GAME_CONFIG.lockPrices.kissBlock) || 25;
            const baseCount = Number(rec.likes555) || 0;

            if (rec.uxajEmpty || !rec.uxajHolder) {
                if (miniAv) {
                    miniAv.className = "w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/15 flex items-center justify-center text-2xl font-extrabold text-slate-400 flex-shrink-0 shadow-md transition-all duration-300 active:scale-95";
                    miniAv.textContent = "🤍";
                    miniAv.title = "Hozircha I Love egasi yo'q";
                }
                if (uxajTitle) uxajTitle.textContent = "Bo'sh";
                if (holderName) holderName.textContent = "";
                if (rankEl) rankEl.textContent = "Hozircha egasi yo'q";
                if (otkazBtn) otkazBtn.classList.add("hidden");
                if (btnTake) btnTake.classList.add("opacity-60");
            } else {
                const hObj = findPlayerRecord(rec.uxajHolder);
                if (miniAv) {
                    const grad = hObj ? safeGradientClass(hObj.color) : "from-emerald-900 to-slate-900";
                    miniAv.className = `w-14 h-14 rounded-2xl bg-gradient-to-br ${grad} border border-emerald-400/40 flex items-center justify-center text-2xl font-extrabold text-white flex-shrink-0 shadow-md transition-all duration-300 active:scale-95`;
                    miniAv.textContent = hObj ? (hObj.emoji || "💕") : "💕";
                    miniAv.title = `${rec.uxajHolder} profilini ochish`;
                }
                if (uxajTitle) uxajTitle.textContent = "I Love ";
                if (holderName) holderName.textContent = rec.uxajHolder;
                if (rankEl) rankEl.textContent = (hObj && hObj.rank) ? `${hObj.rank} reyting` : "";
                if (otkazBtn) otkazBtn.classList.toggle("hidden", !canEditProfile(rec));
                if (btnTake) btnTake.classList.remove("opacity-60");
            }
            if (btnLabel) btnLabel.textContent = "I Love";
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
        }

        function toggleUxajLock() {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (!canEditProfile(rec)) { showToast("🔒 Qulfni faqat profil egasi boshqaradi!"); return; }
            const price = Number(GAME_CONFIG.lockPrices.uxajLock) || 30;
            if (!rec.uxajLocked) {
                if (!GAME_STATE.isAdmin) {
                    if (GAME_STATE.currentUser.hearts < price) { showToast(`Yetarli ♥️ yo'q (kerak: ${price} ♥️)`); return; }
                    GAME_STATE.currentUser.hearts -= price;
                    syncBalanceUI();
                }
                rec.uxajLocked = true;
                showToast("🔒 Uxaj qulflandi!");
            } else {
                rec.uxajLocked = false;
                showToast("🔓 Uxaj qulfi ochildi!");
            }
            scheduleSaveState();
            renderUxajAndLockBoxes(rec);
        }

        function toggleKissBlock() {
            const rec = getProfileRecord(GAME_STATE.activeProfileName || "Malika");
            if (!canEditProfile(rec)) { showToast("🔒 O'pish blokini faqat profil egasi boshqaradi!"); return; }
            const price = Number(GAME_CONFIG.lockPrices.kissBlock) || 25;
            if (!rec.kissBlocked) {
                if (!GAME_STATE.isAdmin) {
                    if (GAME_STATE.currentUser.hearts < price) { showToast(`Yetarli ♥️ yo'q (kerak: ${price} ♥️)`); return; }
                    GAME_STATE.currentUser.hearts -= price;
                    syncBalanceUI();
                }
                rec.kissBlocked = true;
                showToast("🔒 O'pish bloklandi!");
            } else {
                rec.kissBlocked = false;
                showToast("🔓 O'pish bloki ochildi!");
            }
            scheduleSaveState();
            renderUxajAndLockBoxes(rec);
        }

