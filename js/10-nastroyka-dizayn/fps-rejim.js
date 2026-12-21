"use strict";
// === Shisha O'yini: 60 / 90 / 120 / Avto FPS va Qotishga qarshi himoya dvigateli ===
(function initFpsEngine() {
    const VALID_MODES = ["auto", "60", "90", "120"];
    const state = {
        mode: "auto",
        autoAntiLag: true,
        targetFps: 60,
        targetFrameMs: 1000 / 60,
        liveFps: 60,
        lowFpsActive: false,
        _lowStreak: 0,
        _highStreak: 0,
        _frames: 0,
        _sampleStart: 0,
        _rafId: 0,
        _lastNotifyMs: 0,
        _frameMarks: Object.create(null)
    };

    function ensureFpsStyles() {
        if (document.getElementById("shisha-fps-styles")) return;
        const st = document.createElement("style");
        st.id = "shisha-fps-styles";
        st.textContent = `
            /* Avto qotishga qarshi yengil rejim (FPS tushib ketganda avtomatik yoqiladi) */
            body.auto-low-fps .backdrop-blur-md,
            body.auto-low-fps .backdrop-blur-sm,
            body.lite-mode .backdrop-blur-md,
            body.lite-mode .backdrop-blur-sm {
                -webkit-backdrop-filter: none !important;
                backdrop-filter: none !important;
            }
            body.auto-low-fps .pulse-ring {
                animation: none !important;
                opacity: .3 !important;
            }
            body.auto-low-fps .glass {
                box-shadow: 0 6px 16px rgba(0, 0, 0, .35) !important;
            }
            body.fps-120 #bottle,
            body.fps-90 #bottle,
            body.fps-60 #bottle {
                will-change: transform;
                transform: translateZ(0);
            }
            body.fps-60 .eq-bar { animation-duration: .85s !important; }
            body.fps-90 .eq-bar { animation-duration: .70s !important; }
            body.fps-120 .eq-bar { animation-duration: .58s !important; }
            .fps-chip-grid {
                display: grid;
                grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 6px;
            }
            .fps-chip-btn {
                padding: 8px 4px;
                border-radius: 12px;
                border: 1px solid rgba(255, 255, 255, .16);
                background: rgba(255, 255, 255, .06);
                color: #e2e8f0;
                font-size: 11px;
                font-weight: 800;
                text-align: center;
                line-height: 1.15;
                transition: transform .12s ease, border-color .15s ease, background .15s ease;
                cursor: pointer;
            }
            .fps-chip-btn:active { transform: scale(.94); }
            .fps-chip-btn.active {
                background: linear-gradient(135deg, rgba(16, 185, 129, .38), rgba(6, 182, 212, .35));
                border-color: rgba(52, 211, 153, .75);
                color: #ecfdf5;
                box-shadow: 0 0 12px rgba(16, 185, 129, .28);
            }
            .fps-chip-sub {
                display: block;
                font-size: 8.5px;
                font-weight: 600;
                opacity: .8;
                margin-top: 2px;
            }
            .fps-live-pill {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 2px 8px;
                border-radius: 999px;
                font-size: 10px;
                font-weight: 800;
                font-variant-numeric: tabular-nums;
                background: rgba(16, 185, 129, .2);
                border: 1px solid rgba(52, 211, 153, .45);
                color: #a7f3d0;
            }
            .fps-live-pill.warn {
                background: rgba(245, 158, 11, .22);
                border-color: rgba(251, 191, 36, .55);
                color: #fde68a;
            }
        `;
        document.head.appendChild(st);
    }

    function detectAutoTargetFps() {
        const mem = Number(navigator.deviceMemory) || 4;
        const cores = Number(navigator.hardwareConcurrency) || 4;
        if (cores <= 4 || mem <= 3) return 60;
        if (state.liveFps >= 100) return 120;
        if (state.liveFps >= 75) return 90;
        return 60;
    }

    function applyClasses() {
        if (!document.body) return;
        document.body.classList.remove("fps-auto", "fps-60", "fps-90", "fps-120");
        document.body.classList.add("fps-" + state.mode);
        document.body.classList.toggle("auto-low-fps", Boolean(state.lowFpsActive));
        if (document.documentElement) {
            document.documentElement.dataset.fps = state.mode;
            document.documentElement.style.setProperty("--shisha-target-fps", String(state.targetFps));
        }
    }

    function refreshLiveBadges() {
        const badge = document.getElementById("fps-live-badge");
        if (badge) {
            const label = state.lowFpsActive ? "Yengil" : "Barqaror";
            badge.textContent = `${state.liveFps} FPS • ${label}`;
            badge.classList.toggle("warn", state.lowFpsActive || state.liveFps < 35);
        }
        const hint = document.getElementById("fps-mode-hint");
        if (hint) {
            const map = {
                auto: `Avto rejim faol (${state.targetFps} FPS maqsad). Qotsa yengil rejimga o'tadi.`,
                "60": "60 FPS — batareyani tejaydi va barcha telefonlarda silliq ishlaydi.",
                "90": "90 FPS — tezkor ekranlar uchun yumshoqroq animatsiya.",
                "120": "120 FPS — maksimal tezlik (kuchli telefonlar uchun)."
            };
            hint.textContent = map[state.mode] || map.auto;
        }
    }

    function setLowFpsGuard(enable) {
        if (state.lowFpsActive === enable) return;
        state.lowFpsActive = enable;
        applyClasses();
        refreshLiveBadges();
        const now = Date.now();
        if (enable && now - state._lastNotifyMs > 60000 && typeof showToast === "function") {
            state._lastNotifyMs = now;
            showToast("⚡ Qotishni oldini olish uchun yengil rejim yoqildi");
        }
    }

    function applyMode(mode, autoAntiLag) {
        const m = VALID_MODES.includes(String(mode)) ? String(mode) : "auto";
        state.mode = m;
        if (typeof autoAntiLag === "boolean") state.autoAntiLag = autoAntiLag;
        state.targetFps = m === "auto" ? detectAutoTargetFps() : Number(m);
        state.targetFrameMs = 1000 / Math.max(30, state.targetFps);
        if (!state.autoAntiLag && m !== "auto") {
            state.lowFpsActive = false;
            state._lowStreak = 0;
        }
        ensureFpsStyles();
        applyClasses();
        refreshLiveBadges();
    }

    function sampleTick(now) {
        if (document.hidden) {
            state._frames = 0;
            state._sampleStart = now;
            state._rafId = requestAnimationFrame(sampleTick);
            return;
        }
        if (!state._sampleStart) state._sampleStart = now;
        state._frames += 1;
        const elapsed = now - state._sampleStart;

        // Har 2 soniyada 1 marta hisoblash (deyarli 0% CPU sarfi)
        if (elapsed >= 2000) {
            const measured = Math.round((state._frames * 1000) / elapsed);
            state.liveFps = Math.max(1, Math.min(165, measured));
            state._frames = 0;
            state._sampleStart = now;

            if (state.mode === "auto") {
                state.targetFps = detectAutoTargetFps();
                state.targetFrameMs = 1000 / Math.max(30, state.targetFps);
            }

            if (state.autoAntiLag || state.mode === "auto") {
                if (state.liveFps < 28) {
                    state._lowStreak += 1;
                    state._highStreak = 0;
                    if (state._lowStreak >= 2) setLowFpsGuard(true);
                } else if (state.liveFps >= 48) {
                    state._highStreak += 1;
                    state._lowStreak = 0;
                    if (state._highStreak >= 3) setLowFpsGuard(false);
                } else {
                    state._lowStreak = 0;
                    state._highStreak = 0;
                }
            }
            refreshLiveBadges();
        }
        state._rafId = requestAnimationFrame(sampleTick);
    }

    function startMonitor() {
        if (state._rafId) return;
        ensureFpsStyles();
        state._sampleStart = 0;
        state._frames = 0;
        state._rafId = requestAnimationFrame(sampleTick);
    }

    function shouldRenderFrame(key, nowMs) {
        const now = Number.isFinite(nowMs) ? nowMs : performance.now();
        const prev = state._frameMarks[key] || 0;
        if ((now - prev) + 0.5 < state.targetFrameMs) return false;
        state._frameMarks[key] = now;
        return true;
    }

    function initFromGameState() {
        const s = (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.settings) ? GAME_STATE.settings : {};
        applyMode(s.fpsMode || "auto", s.autoAntiLag !== false);
        startMonitor();
    }

    window.SHISHA_FPS = {
        applyMode,
        shouldRenderFrame,
        getStats: function () {
            return {
                mode: state.mode,
                autoAntiLag: state.autoAntiLag,
                targetFps: state.targetFps,
                liveFps: state.liveFps,
                lowFpsActive: state.lowFpsActive
            };
        },
        refreshUI: refreshLiveBadges,
        forceLiteGuard: setLowFpsGuard
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initFromGameState);
    } else {
        initFromGameState();
    }
})();
