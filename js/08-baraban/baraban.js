"use strict";
// === Baraban SVG, chipta almashish va aylantirish ===
        function buildBarabanSvgSlices() {
            const list = barabanPrizes.length >= 2 ? barabanPrizes : DEFAULT_BARABAN_PRIZES;
            const n = list.length;
            const angle = 360 / n;
            const cx = 130, cy = 130, r = 126;
            return list.map((p, i) => {
                const startA = ((i * angle - 90) * Math.PI) / 180;
                const endA = (((i + 1) * angle - 90) * Math.PI) / 180;
                const x1 = cx + r * Math.cos(startA), y1 = cy + r * Math.sin(startA);
                const x2 = cx + r * Math.cos(endA), y2 = cy + r * Math.sin(endA);
                const largeArc = angle > 180 ? 1 : 0;
                const mid = i * angle + angle / 2;
                const col = safeHexColor(p.color, "#ec4899");
                return `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${col}" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"></path>
                    <g transform="rotate(${mid} ${cx} ${cy})"><text x="${cx}" y="38" text-anchor="middle" fill="#fff" font-size="${n > 12 ? "9.5" : "11"}" font-weight="800" transform="rotate(-90 ${cx} 38)">${escapeHtml(String(p.label || "").slice(0, 12))}</text></g>`;
            }).join("");
        }

        async function exchangeForSpins() {
            const res = await DataService.exchangeHeartsForSpins(GAME_STATE.currentUser);
            if (!res.ok) { showToast(res.error); return; }
            syncBalanceUI();
            const cnt = document.getElementById("baraban-spins-count");
            if (cnt) cnt.textContent = String(res.spins);
            showToast(`✅ +${GAME_CONFIG.spinExchange.spinsPerPack} chipta qo'shildi!`);
        }

        function spinBaraban() {
            if (GAME_STATE.isBarabanSpinning) return;
            if (GAME_STATE.currentUser.barabanSpins <= 0) { showToast("Chipta qolmadi!"); return; }
            const wheel = document.getElementById("baraban-wheel");
            const btn = document.getElementById("baraban-spin-btn");
            const resultEl = document.getElementById("baraban-result");
            if (!wheel || !btn) return;
            const list = barabanPrizes.length >= 2 ? barabanPrizes : DEFAULT_BARABAN_PRIZES;

            GAME_STATE.isBarabanSpinning = true;
            GAME_STATE.currentUser.barabanSpins -= 1;
            syncBalanceUI();
            const cnt = document.getElementById("baraban-spins-count");
            if (cnt) cnt.textContent = String(GAME_STATE.currentUser.barabanSpins);
            btn.disabled = true;
            if (resultEl) resultEl.classList.add("hidden");
            wheel.classList.add("is-spinning");

            const idx = Math.floor(Math.random() * list.length);
            const sector = 360 / list.length;
            const targetOffset = 360 - (idx * sector + sector / 2);
            const curMod = ((GAME_STATE.barabanRotation % 360) + 360) % 360;
            GAME_STATE.barabanRotation += 360 * 5 + (targetOffset - curMod + 360) % 360;
            wheel.style.transform = `rotate(${GAME_STATE.barabanRotation}deg)`;

            setTimeout(async () => {
                wheel.classList.remove("is-spinning");
                const prize = list[idx];
                await DataService.logSpinPrize(prize);
                syncBalanceUI();
                const cnt2 = document.getElementById("baraban-spins-count");
                if (cnt2) cnt2.textContent = String(GAME_STATE.currentUser.barabanSpins);
                if (resultEl) {
                    resultEl.textContent = `🎉 Siz yutdingiz: ${prize.label}!`;
                    resultEl.classList.remove("hidden");
                    clearTimeout(GAME_STATE.barabanHideTimer);
                    GAME_STATE.barabanHideTimer = setTimeout(() => resultEl.classList.add("hidden"), 4500);
                }
                showToast(`🎉 Baraban yutug'i: ${prize.label}`);
                GAME_STATE.isBarabanSpinning = false;
                btn.disabled = false;
            }, 4050);
        }

