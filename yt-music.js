// js/yt-music.js
function openYtMusicModal() {
  const modal = document.getElementById("feature-modal");
  const tracks = window.GAME_CONFIG.DEFAULT_YT_POPULAR;
  modal.innerHTML = `
    <div class="modal-card">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-base">🎵 Muzika YT</h3>
        <button type="button" data-action="close-modals" class="text-slate-400">✕</button>
      </div>
      <div class="space-y-2">
        ${tracks.map(t => `
          <div class="flex items-center justify-between bg-white/5 p-2 rounded-xl text-xs">
            <div class="truncate pr-2">
              <div class="font-bold truncate">${escapeHtml(t.title)}</div>
              <div class="text-[10px] text-slate-400">${escapeHtml(t.duration)}</div>
            </div>
            <button type="button" data-action="play-yt" data-title="${escapeHtml(t.title)}" class="px-3 py-1.5 rounded-lg bg-pink-600 font-bold">▶</button>
          </div>
        `).join("")}
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}
window.openYtMusicModal = openYtMusicModal;
