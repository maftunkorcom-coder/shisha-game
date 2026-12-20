"use strict";
// === DataService qatlami va yuqori navigatsiya (renderTopNav) ===
        // === DATA SERVICE ===
        const DataService = {
            async fetchPackages() { return PACKAGES; },
            async exchangeHeartsForSpins(user) {
                const { spinsPerPack, heartsCost } = GAME_CONFIG.spinExchange;
                if (user.hearts < heartsCost) return { ok: false, error: `Yetarli ♥️ yo'q (kerak: ${heartsCost} ♥️)` };
                user.hearts -= heartsCost;
                user.barabanSpins += Number(spinsPerPack) || 0;
                scheduleSaveState();
                return { ok: true, hearts: user.hearts, spins: user.barabanSpins };
            },
            async logSpinPrize(prize) {
                const amt = Math.max(1, Number(prize.amount) || 1);
                if (prize.type === "hearts") {
                    GAME_STATE.currentUser.hearts += amt;
                } else if (prize.type === "spins") {
                    GAME_STATE.currentUser.barabanSpins += amt;
                } else {
                    if (!GAME_STATE.currentUser.inventory) GAME_STATE.currentUser.inventory = {};
                    GAME_STATE.currentUser.inventory[prize.label] = (Number(GAME_STATE.currentUser.inventory[prize.label]) || 0) + amt;
                    GAME_STATE.currentUser.gifts = (Number(GAME_STATE.currentUser.gifts) || 0) + amt;
                }
                scheduleSaveState();
                return true;
            },
            async sendBroadcast(text) {
                const msg = `[ADMIN]: ${text}`;
                if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                    const ok = await window.ShishaOnline.sendChatMessage(msg, true);
                    if (ok) return true;
                }
                addChatMessage({ text: msg, isSystem: true });
                return true;
            }
        };

        // === TOP NAV (Admin faqat kirgan payt ko'rinadi: 7 yoki 8 ustun) ===
        function renderTopNav() {
            const container = document.getElementById("top-nav");
            if (!container) return;
            const allItems = [
                { id: "hearts",   label: `${GAME_STATE.currentUser.hearts}`, title: "Paketlar", isBalance: true },
                { id: "season",   label: "Sezon",  title: "Sezon (30 kun)" },
                { id: "baraban",  label: "🎡",     title: "Baraban" },
                { id: "rating",   label: "🏆",     title: "Reyting" },
                { id: "menu",     label: "☰",      title: "Yangiliklar & H/K" },
                { id: "settings", label: "⚙",      title: "Nastroyka" },
                { id: "admin",    label: "🛡",     title: "Admin Panel", adminOnly: true },
                { id: "lenta",    label: `${GAME_STATE.activeTable}`, title: "Lenta / Stollar", isTableBadge: true }
            ];
            const items = allItems.filter(it => !it.adminOnly || GAME_STATE.isAdmin === true);
            container.className = `grid ${items.length === 8 ? "grid-cols-8" : "grid-cols-7"} divide-x divide-white/15`;
            container.innerHTML = items.map(item => {
                if (item.isBalance) {
                    return `<button type="button" data-action="open-nav" data-id="${escapeHtml(item.id)}" class="nav-tab py-2 px-0.5 flex items-center justify-center gap-0.5 text-[10px] font-extrabold text-pink-200 hover:bg-white/10 active:scale-95" title="${escapeHtml(item.title)}"><span>♥️</span><span id="nav-hearts-count">${GAME_STATE.currentUser.hearts}</span></button>`;
                }
                if (item.isTableBadge) {
                    return `<button type="button" data-action="open-nav" data-id="${escapeHtml(item.id)}" class="nav-tab py-1.5 flex items-center justify-center hover:bg-white/10 active:scale-95" title="${escapeHtml(item.title)}"><span class="w-6 h-6 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 border border-white/60 text-white text-[11px] font-extrabold flex items-center justify-center shadow">${GAME_STATE.activeTable}</span></button>`;
                }
                return `<button type="button" data-action="open-nav" data-id="${escapeHtml(item.id)}" class="nav-tab py-2 px-0.5 flex items-center justify-center text-[11px] font-extrabold text-slate-100 hover:bg-white/10 active:scale-95" title="${escapeHtml(item.title)}">${escapeHtml(item.label)}</button>`;
            }).join("");
            syncBalanceUI();
        }

