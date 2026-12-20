"use strict";
// === SECURITY_CONFIG va 12 elementli Bon UI ===
        // ============================================================
        // === MOBIL-XAVFSIZ TELEGRAM HIMOYASI VA 12-ELEMENTLI BON (v19) ===
        // ============================================================
        const SECURITY_CONFIG = {
            // Botga ulaganda true qiling (oddiy brauzerdan ochishni bloklaydi).
            // Telefon brauzerida test qilayotganda false tursin!
            REQUIRE_TELEGRAM: false,

            // Suv belgisi xiraligi (0.10 - 0.20 oralig'i qulay)
            WATERMARK_OPACITY: 0.14,

            // Bonus va vaqt sozlamalari
            TIMEZONE: "Asia/Tashkent",
            ACTIVE_TIMER_SECONDS: 2 * 60 * 60, // 2 soat
            ACTIVE_TIMER_REWARD: 100,          // O'zingizga moslab o'zgartiring
            FRIDAY_REWARD: 2500,
            FRIDAY_START_HOUR: 8,
            FRIDAY_END_HOUR: 22,
            DAILY_LEAGUE_REWARD: 500,

            // Faqat ushbu Telegram ID raqamlariga Admin panel ruxsati (masalan: [123456789]).
            // Bo'sh [] bo'lsa lokal/test rejimda faqat pid === 1 + PIN orqali ochiladi.
            ALLOWED_ADMIN_TG_IDS: [],
            // Bot/server ulanganda true qiling (kunlik liga 1-o'rin tekshiruvi)
            LEAGUE_REQUIRE_RANK_1: false,

            // Admin va Moderator bog'lanish ma'lumotlari
            ADMIN_ID: "ID 1",
            ADMIN_TG_USERNAME: "",     // Masalan: "admin_username" (@ belgisiz). Bo'sh bo'lsa GAME_CONFIG.adminTelegramUrl ishlatiladi.
            MODERATOR_ID: "Moderator",
            MODERATOR_TG_USERNAME: "", // Masalan: "moderator_username" (@ belgisiz)

            // Server API manzili (bot_server_himoya.txt ga qarang). Bo'sh bo'lsa lokal tekshiruv ishlaydi.
            // Masalan: "https://sizning-domeningiz.uz/api"
            SERVER_API_URL: ""
        };

        const BON_GUARD_KEY = "shisha_v19_bon_guard";
        const BON_GUARD_SALT = "shisha_v19_sec_9f3c_2026";

        function formatBonNum(n) {
            return String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        }

        function formatBonClock(sec) {
            const s = Math.max(0, Math.floor(sec));
            const hh = String(Math.floor(s / 3600)).padStart(2, "0");
            const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
            const ss = String(s % 60).padStart(2, "0");
            return hh + ":" + mm + ":" + ss;
        }

        function fnv1aGuard(str) {
            let h = 2166136261;
            for (let i = 0; i < str.length; i++) {
                h ^= str.charCodeAt(i);
                h = Math.imul(h, 16777619);
            }
            return (h >>> 0).toString(16);
        }

        let _safeConfirmCb = null;
        function openSafeConfirm(title, body, onConfirm) {
            const modal = document.getElementById("sec-confirm-modal");
            const tEl = document.getElementById("sec-confirm-title");
            const bEl = document.getElementById("sec-confirm-body");
            if (!modal || !tEl || !bEl) {
                if (typeof onConfirm === "function") onConfirm();
                return;
            }
            tEl.textContent = title || "Tasdiqlash";
            bEl.textContent = body || "";
            _safeConfirmCb = typeof onConfirm === "function" ? onConfirm : null;
            modal.classList.add("open");
        }

        function closeSafeConfirm() {
            const modal = document.getElementById("sec-confirm-modal");
            if (modal) modal.classList.remove("open");
            _safeConfirmCb = null;
        }

        function getTashkentParts() {
            try {
                const fmt = new Intl.DateTimeFormat("en-GB", {
                    timeZone: SECURITY_CONFIG.TIMEZONE,
                    weekday: "short",
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                });
                const out = {};
                fmt.formatToParts(new Date()).forEach(p => { out[p.type] = p.value; });
                const hr = parseInt(out.hour, 10);
                return {
                    dateKey: out.year + "-" + out.month + "-" + out.day,
                    weekday: out.weekday,
                    hour: Number.isFinite(hr) ? (hr === 24 ? 0 : hr) : 0
                };
            } catch (_) {
                const d = new Date();
                const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                return {
                    dateKey: todayKey(),
                    weekday: days[d.getDay()],
                    hour: d.getHours()
                };
            }
        }

        function getBonSvg(kind) {
            if (kind === "timer") {
                return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>';
            }
            if (kind === "gem") {
                return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>';
            }
            if (kind === "moon") {
                return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
            }
            if (kind === "trophy") {
                return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>';
            }
            if (kind === "crown") {
                return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 18L4 6l5 4 3-6 3 6 5-4 2 12z"/><path d="M2 21h20"/></svg>';
            }
            if (kind === "diamond") {
                return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>';
            }
            if (kind === "shield") {
                return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>';
            }
            return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
        }

        const bonStateDefault = {
            activeSeconds: 0,
            fridayClaimDate: "",
            leagueClaimDate: "",
            vipLabel: ""
        };
        let _bonState = Object.assign({}, bonStateDefault);
        let _clockTampered = false;
        let _bonClaimBusy = { timer: false, friday: false, league: false };
        let _isShieldVisible = false;
        let _isInsideTelegram = false;
        let _tgApp = null;
        let _bonDirty = false;
        let _bonSaveTicks = 0;

        function loadBonState() {
            try {
                const raw = localStorage.getItem(BON_GUARD_KEY);
                if (!raw) return Object.assign({}, bonStateDefault);
                const parsed = JSON.parse(raw);
                if (!parsed || !parsed.d || !parsed.s) return Object.assign({}, bonStateDefault);
                const expected = fnv1aGuard(JSON.stringify(parsed.d) + "|" + BON_GUARD_SALT);
                if (parsed.s !== expected) {
                    showToast("Bon saqlanmasi o'zgartirilgan — qayta tiklandi");
                    return Object.assign({}, bonStateDefault);
                }
                const loaded = Object.assign({}, bonStateDefault, parsed.d);
                loaded.activeSeconds = Math.max(0, Math.min(SECURITY_CONFIG.ACTIVE_TIMER_SECONDS, Number(loaded.activeSeconds) || 0));
                return loaded;
            } catch (_) {
                return Object.assign({}, bonStateDefault);
            }
        }

        function saveBonState() {
            try {
                const payload = {
                    d: _bonState,
                    s: fnv1aGuard(JSON.stringify(_bonState) + "|" + BON_GUARD_SALT)
                };
                localStorage.setItem(BON_GUARD_KEY, JSON.stringify(payload));
                _bonDirty = false;
            } catch (_) {}
        }

        function resolveContactUrl(username, fallbackUrl) {
            const clean = String(username || "").trim().replace(/^@/, "");
            if (clean) return "https://t.me/" + clean;
            if (fallbackUrl && isSafeHttpUrl(fallbackUrl)) return fallbackUrl.trim();
            return "";
        }

        function renderBonSectionInto(bodyEl, pkgs) {
            const list = Array.isArray(pkgs) && pkgs.length ? pkgs : DEFAULT_PACKAGES;
            const secStatus = _isInsideTelegram ? "Telegram himoya faol" : "Test rejimi (himoya faol)";
            const secDotClass = _isInsideTelegram ? "bon-sec-dot" : "bon-sec-dot warn";
            const vipText = _bonState.vipLabel || (GAME_STATE.currentUser.vip ? "VIP: faol" : "VIP: yo'q");

            const pkgHtml = list.map((p, idx) => {
                const heartsVal = Math.max(0, Math.floor(Number(p.hearts) || 0));
                const bonusTxt = String(p.bonus || "").trim();
                const priceTxt = String(p.price || "Admin (ID 1)").trim();
                const featured = idx === 0 && heartsVal >= 50000;
                return `
                    <button type="button" class="bon-pkg-card${featured ? " featured" : ""}" data-action="bon-pick-pkg" data-hearts="${heartsVal}" data-bonus="${escapeHtml(bonusTxt)}" data-price="${escapeHtml(priceTxt)}">
                        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                            <div class="bon-icon-box bon-icon-gold">${getBonSvg("gem")}</div>
                            <div style="min-width:0;">
                                <div class="bon-amount-lg">${escapeHtml(formatBonNum(heartsVal))} bon</div>
                                <div class="bon-sub-sm truncate">${escapeHtml(priceTxt)}</div>
                            </div>
                        </div>
                        ${bonusTxt ? `<div class="bon-badge-green">${escapeHtml(bonusTxt)}</div>` : ""}
                    </button>
                `;
            }).join("");

            bodyEl.innerHTML = `
                <div class="bon-wrap" id="bon-section-root">
                    <div class="bon-status-bar">
                        <div class="bon-sec-pill">
                            <span class="${secDotClass}" id="bon-sec-dot"></span>
                            <span class="truncate" id="bon-sec-text">${escapeHtml(secStatus)}</span>
                        </div>
                        <span class="bon-vip-pill" id="bon-vip-badge">${escapeHtml(vipText)}</span>
                    </div>

                    <div id="bon-clock-warn" class="bon-clock-warn" style="display:${_clockTampered && !SECURITY_CONFIG.SERVER_API_URL ? "block" : "none"};">
                        Qurilma vaqtida keskin o'zgarish aniqlandi. Vaqtga bog'liq bonuslar tekshirilmaguncha cheklandi.
                    </div>

                    <div class="bon-timer-card">
                        <div class="bon-timer-top">
                            <div class="bon-timer-info">
                                <div class="bon-icon-box bon-icon-gold">${getBonSvg("timer")}</div>
                                <div style="min-width:0;">
                                    <div class="bon-title-sm">Faol o'yin bon</div>
                                    <div class="bon-sub-sm">O'yinda bo'lganda sanaladi (+${escapeHtml(formatBonNum(SECURITY_CONFIG.ACTIVE_TIMER_REWARD))} bon)</div>
                                </div>
                            </div>
                            <div class="bon-clock-val" id="bon-active-timer-text">02:00:00</div>
                        </div>
                        <div class="bon-progress-track">
                            <div class="bon-progress-fill" id="bon-active-timer-bar"></div>
                        </div>
                        <div style="display:flex;gap:7px;">
                            <button type="button" class="bon-btn bon-btn-gold" id="bon-claim-timer-btn" data-action="bon-claim-timer" style="flex:1;" disabled>Jarayonda</button>
                            <button type="button" class="bon-btn bon-btn-ghost" data-action="bon-reset-timer">Qayta boshlash</button>
                        </div>
                    </div>

                    <div class="bon-pkg-grid">${pkgHtml}</div>

                    <div class="bon-two-grid">
                        <div class="bon-event-card friday">
                            <div>
                                <div style="display:flex;align-items:center;gap:7px;margin-bottom:5px;">
                                    <div class="bon-icon-box bon-icon-green">${getBonSvg("moon")}</div>
                                    <div>
                                        <div class="bon-title-sm">Juma bon</div>
                                        <div class="bon-sub-sm">08:00–22:00</div>
                                    </div>
                                </div>
                                <div class="bon-amount-lg" style="margin-bottom:3px;">${escapeHtml(formatBonNum(SECURITY_CONFIG.FRIDAY_REWARD))} bon</div>
                                <div id="bon-friday-greet" style="font-size:10px;color:#86efac;font-weight:700;min-height:14px;"></div>
                            </div>
                            <button type="button" class="bon-btn bon-btn-green" id="bon-claim-friday-btn" data-action="bon-claim-friday" style="width:100%;" disabled>Juma kuni</button>
                        </div>

                        <div class="bon-event-card league">
                            <div>
                                <div style="display:flex;align-items:center;gap:7px;margin-bottom:5px;">
                                    <div class="bon-icon-box bon-icon-blue">${getBonSvg("trophy")}</div>
                                    <div>
                                        <div class="bon-title-sm">Kunlik liga</div>
                                        <div class="bon-sub-sm">1-o'rin sovrini</div>
                                    </div>
                                </div>
                                <div class="bon-amount-lg" style="margin-bottom:3px;">${escapeHtml(formatBonNum(SECURITY_CONFIG.DAILY_LEAGUE_REWARD))} bon</div>
                                <div id="bon-league-status" class="bon-sub-sm" style="min-height:14px;">Har kuni 1 marta</div>
                            </div>
                            <button type="button" class="bon-btn bon-btn-gold" id="bon-claim-league-btn" data-action="bon-claim-league" style="width:100%;">Olish</button>
                        </div>
                    </div>

                    <div class="bon-two-grid">
                        <div class="bon-vip-card">
                            <div style="display:flex;align-items:center;gap:7px;">
                                <div class="bon-icon-box bon-icon-purple">${getBonSvg("crown")}</div>
                                <div>
                                    <div class="bon-title-sm">VIP 7 kun</div>
                                    <div class="bon-sub-sm">Haftalik imtiyoz</div>
                                </div>
                            </div>
                            <button type="button" class="bon-btn bon-btn-purple" data-action="bon-pick-vip" data-vip="VIP 7 kunlik" style="width:100%;">Olish</button>
                        </div>

                        <div class="bon-vip-card">
                            <div style="display:flex;align-items:center;gap:7px;">
                                <div class="bon-icon-box bon-icon-purple">${getBonSvg("diamond")}</div>
                                <div>
                                    <div class="bon-title-sm">VIP 1 oy</div>
                                    <div class="bon-sub-sm">Oylik imtiyoz</div>
                                </div>
                            </div>
                            <button type="button" class="bon-btn bon-btn-purple" data-action="bon-pick-vip" data-vip="VIP 1 oylik" style="width:100%;">Olish</button>
                        </div>
                    </div>

                    <div class="bon-two-grid">
                        <button type="button" class="bon-staff-card" data-action="bon-contact-admin">
                            <div class="bon-icon-box bon-icon-gold">${getBonSvg("shield")}</div>
                            <div class="bon-staff-label">Admin (${escapeHtml(SECURITY_CONFIG.ADMIN_ID)})</div>
                        </button>
                        <button type="button" class="bon-staff-card" data-action="bon-contact-mod">
                            <div class="bon-icon-box bon-icon-blue">${getBonSvg("users")}</div>
                            <div class="bon-staff-label">Moderator</div>
                        </button>
                    </div>
                </div>
            `;
            updateBonModalUI();
        }

        function updateBonModalUI() {
            const root = document.getElementById("bon-section-root");
            if (!root) return;
            const timerEl = document.getElementById("bon-active-timer-text");
            const barEl = document.getElementById("bon-active-timer-bar");
            const claimTimerBtn = document.getElementById("bon-claim-timer-btn");
            const fridayGreet = document.getElementById("bon-friday-greet");
            const fridayBtn = document.getElementById("bon-claim-friday-btn");
            const leagueBtn = document.getElementById("bon-claim-league-btn");
            const leagueStatus = document.getElementById("bon-league-status");
            const warnEl = document.getElementById("bon-clock-warn");
            const vipBadge = document.getElementById("bon-vip-badge");

            if (warnEl) warnEl.style.display = (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) ? "block" : "none";
            if (vipBadge) vipBadge.textContent = _bonState.vipLabel || (GAME_STATE.currentUser.vip ? "VIP: faol" : "VIP: yo'q");

            const rem = Math.max(0, SECURITY_CONFIG.ACTIVE_TIMER_SECONDS - _bonState.activeSeconds);
            const pct = Math.min(100, (_bonState.activeSeconds / SECURITY_CONFIG.ACTIVE_TIMER_SECONDS) * 100);
            if (timerEl) timerEl.textContent = formatBonClock(rem);
            if (barEl) barEl.style.width = pct.toFixed(1) + "%";
            if (claimTimerBtn) {
                const ready = rem <= 0 && !_bonClaimBusy.timer && (!_clockTampered || Boolean(SECURITY_CONFIG.SERVER_API_URL));
                claimTimerBtn.disabled = !ready;
                claimTimerBtn.textContent = rem <= 0
                    ? ("Olish (+" + formatBonNum(SECURITY_CONFIG.ACTIVE_TIMER_REWARD) + ")")
                    : (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL ? "Tekshirilmoqda" : "Jarayonda");
            }

            const tk = getTashkentParts();
            const isFriday = tk.weekday === "Fri";
            const inWindow = isFriday && tk.hour >= SECURITY_CONFIG.FRIDAY_START_HOUR && tk.hour < SECURITY_CONFIG.FRIDAY_END_HOUR;
            const fridayClaimed = _bonState.fridayClaimDate === tk.dateKey;

            if (fridayGreet) fridayGreet.textContent = isFriday ? "Juma muborak!" : "Har juma kuni";
            if (fridayBtn) {
                if (fridayClaimed) {
                    fridayBtn.disabled = true;
                    fridayBtn.textContent = "Olingan";
                } else if (inWindow && !_bonClaimBusy.friday && (!_clockTampered || Boolean(SECURITY_CONFIG.SERVER_API_URL))) {
                    fridayBtn.disabled = false;
                    fridayBtn.textContent = "Olish";
                } else {
                    fridayBtn.disabled = true;
                    fridayBtn.textContent = isFriday ? "08:00–22:00" : "Juma kuni";
                }
            }

            const leagueClaimed = _bonState.leagueClaimDate === tk.dateKey;
            if (leagueBtn && leagueStatus) {
                if (leagueClaimed) {
                    leagueBtn.disabled = true;
                    leagueBtn.textContent = "Olingan";
                    leagueStatus.textContent = "Bugun olingan";
                } else if (_clockTampered && !SECURITY_CONFIG.SERVER_API_URL) {
                    leagueBtn.disabled = true;
                    leagueBtn.textContent = "Tekshirilmoqda";
                    leagueStatus.textContent = "Vaqt xatoligi";
                } else if (SECURITY_CONFIG.LEAGUE_REQUIRE_RANK_1 && Number(GAME_STATE.currentUser.rank) !== 1 && !SECURITY_CONFIG.SERVER_API_URL) {
                    leagueBtn.disabled = true;
                    leagueBtn.textContent = "1-o'rin uchun";
                    leagueStatus.textContent = "Hozirgi o'rin: #" + (Number(GAME_STATE.currentUser.rank) || 99);
                } else {
                    leagueBtn.disabled = Boolean(_bonClaimBusy.league);
                    leagueBtn.textContent = _bonClaimBusy.league ? "Kutilmoqda..." : "Olish";
                    leagueStatus.textContent = "Har kuni 1 marta";
                }
            }
        }

