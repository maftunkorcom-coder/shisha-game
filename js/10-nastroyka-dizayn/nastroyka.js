"use strict";
// === Nastroyka toggle tugmalari va Lite GPU rejimi ===
        function renderSettingToggle(key, label) {
            const on = Boolean(GAME_STATE.settings[key]);
            return `
                <button type="button" data-action="toggle-setting" data-key="${escapeHtml(key)}" class="w-full p-2.5 rounded-xl bg-white/5 border border-white/15 flex items-center justify-between active:scale-95 transition">
                    <span class="font-bold text-slate-100">${escapeHtml(label)}</span>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${on ? "bg-emerald-500/30 text-emerald-200 border border-emerald-400/50" : "bg-rose-500/25 text-rose-200 border border-rose-400/40"}">${on ? "YOQILGAN" : "O'CHIQ"}</span>
                </button>
            `;
        }

        function toggleSetting(key) {
            if (!(key in GAME_STATE.settings)) return;
            GAME_STATE.settings[key] = !GAME_STATE.settings[key];
            applyPerfClasses();
            scheduleSaveState();
            openNavModal("settings");
        }


