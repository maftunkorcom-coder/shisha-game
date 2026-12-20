"use strict";
// === Rasm/nik/banner ramka helperlari va syncAllFramesEverywhere ===
        // === RAMKALAR ===
        function getTableFrameByKey(key) {
            return TABLE_FRAMES.find(f => f.key === key) || TABLE_FRAMES[0];
        }

        function getNickFrameByKey(key) {
            if (key === "neon") return NICK_FRAMES[1] || NICK_FRAMES[0];
            if (key === "gold") return NICK_FRAMES[13] || NICK_FRAMES[0];
            return NICK_FRAMES.find(f => f.key === key) || NICK_FRAMES[0];
        }

        function getNickFrameCssClass(frameKey) {
            if (frameKey === "neon") return "nick-frame-neon";
            if (frameKey === "gold") return "nick-frame-gold";
            const found = NICK_FRAMES.find(f => f.key === frameKey);
            return found ? found.cssClass : "nick-modest";
        }

        function syncNickFrameExpiry(rec) {
            if (!rec) return "none";
            if (rec.nickFrame && rec.nickFrame !== "none") {
                if (!rec.nickFrameExpiresAt) {
                    rec.nickFrameExpiresAt = Date.now() + THIRTY_DAYS_MS;
                } else if (Date.now() >= Number(rec.nickFrameExpiresAt)) {
                    rec.nickFrame = "none";
                    rec.nickFrameExpiresAt = 0;
                    showToast(`⏳ ${rec.name} ning 1 oylik nik ramkasi tugadi.`);
                }
            } else {
                rec.nickFrame = "none";
                rec.nickFrameExpiresAt = 0;
            }
            return rec.nickFrame;
        }

        function formatRemainingFrameDays(expiresAt) {
            const diff = Math.max(0, Number(expiresAt || 0) - Date.now());
            const days = Math.max(1, Math.ceil(diff / 86400000));
            return `${days} kun qoldi (30 kunlik)`;
        }

        function getPlayerNickHtml(rec, extraCls = "") {
            const activeNickKey = syncNickFrameExpiry(rec);
            const nObj = getNickFrameByKey(activeNickKey);
            const cls = getNickFrameCssClass(activeNickKey);
            const badge = (nObj && nObj.badge) ? `${escapeHtml(nObj.badge)} ` : "";
            return `<span class="${escapeHtml(cls)} ${escapeHtml(extraCls)}">${badge}${escapeHtml(rec && rec.name ? rec.name : "Player")}</span>`;
        }

        function resolveBannerFrame(rec) {
            const isVip = Boolean(rec && rec.vip);
            const isTop = Boolean(rec && (rec.top || Number(rec.rank || 999) === 1));
            const findB = k => BANNER_FRAMES.find(f => f.key === k);
            if (isVip && isTop) {
                const f = findB("vip_top") || { key: "vip_top", name: "VIP + TOP Imperator", cls: "bframe-vip-top" };
                return { ...f, exclusive: "both", label: "👑🔥 VIP + TOP Ramka" };
            }
            if (isVip) {
                const f = findB("vip_only") || { key: "vip_only", name: "VIP Qirollik", cls: "bframe-vip-only" };
                return { ...f, exclusive: "vip", label: "👑 VIP Ramka" };
            }
            if (isTop) {
                const f = findB("top_only") || { key: "top_only", name: "TOP Chempion", cls: "bframe-top-only" };
                return { ...f, exclusive: "top", label: "🔥 TOP Ramka" };
            }
            const now = Date.now();
            if (rec && rec.bannerFrameKey && !["none", "default_lux"].includes(rec.bannerFrameKey)) {
                if (rec.bannerFrameExpiresAt && now > Number(rec.bannerFrameExpiresAt)) {
                    rec.bannerFrameKey = "default_lux";
                    rec.bannerFrameExpiresAt = 0;
                } else {
                    const found = BANNER_FRAMES.find(f => f.key === rec.bannerFrameKey && !f.exclusive);
                    if (found) {
                        const daysLeft = rec.bannerFrameExpiresAt ? Math.max(1, Math.ceil((Number(rec.bannerFrameExpiresAt) - now) / 86400000)) : (Number(found.days) || 30);
                        return { ...found, label: `💎 ${found.name} (${daysLeft}k)` };
                    }
                }
            }
            const base = findB("default_lux") || { key: "default_lux", name: "Zumrad-Tilla", cls: "bframe-default-lux" };
            return { ...base, exclusive: null, label: "✨ Hashamatli Banner" };
        }

        function applyBannerFrameUI(rec) {
            const wrapEl = document.getElementById("profile-banner-frame-wrap");
            const tagEl = document.getElementById("modal-banner-frame-tag");
            if (!wrapEl) return;
            BANNER_FRAMES.forEach(f => wrapEl.classList.remove(f.cls));
            const active = resolveBannerFrame(rec);
            if (active.cls) wrapEl.classList.add(active.cls);
            if (tagEl) tagEl.textContent = active.label;
        }

        function applyNickFrameClass(el, frameKey) {
            if (!el) return;
            [...el.classList].filter(c => c.startsWith("nick-") || c.startsWith("pnick-")).forEach(c => el.classList.remove(c));
            el.classList.add(getNickFrameCssClass(frameKey));
        }

        function syncAllFramesEverywhere() {
            renderPlayers();
            renderChat();
            const profModal = document.getElementById("profile-modal");
            if (profModal && !profModal.classList.contains("hidden") && GAME_STATE.activeProfileName) {
                const rec = getProfileRecord(GAME_STATE.activeProfileName);
                const nameEl = document.getElementById("modal-name");
                if (nameEl) {
                    const activeNickKey = syncNickFrameExpiry(rec);
                    const nObj = getNickFrameByKey(activeNickKey);
                    nameEl.textContent = (nObj && nObj.badge ? nObj.badge + " " : "") + rec.name;
                    applyNickFrameClass(nameEl, activeNickKey);
                }
                applyBannerFrameUI(rec);
            }
            const featModal = document.getElementById("feature-modal");
            const featTitle = document.getElementById("feature-modal-title");
            if (featModal && !featModal.classList.contains("hidden") && featTitle && featTitle.textContent.includes("Lenta")) {
                openNavModal("lenta");
            }
        }

