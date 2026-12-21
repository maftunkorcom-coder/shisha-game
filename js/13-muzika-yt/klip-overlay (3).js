"use strict";
// === Klip video/kasseta overlay, real YouTube iframe pleer, zoom, burchak doki va jonli sinxron ===
// GitHub joylashuvi: js/13-muzika-yt/klip-overlay.js

const KLIP_YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const KLIP_SYNC_CHANNEL_NAME = "shisha-klip-sync-v1";
const KLIP_POPULAR_KEY_FALLBACK = "shisha_v18_yt_popular";
const KLIP_TAB_ID = "klip-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);

let _klipVideoId = "";
let _klipLoadedVideoId = "";
let _klipStartedAt = 0;
let _klipElapsedBeforePause = 0;
let _klipActiveTableSeen = 0;
let _klipMuted = false;
let _klipSb = null;
let _klipSbChannel = null;
let _klipSbSubscribed = false;
let _klipSyncRetries = 0;
let _klipSyncTimer = null;
let _klipBc = null;
const _klipPendingBroadcasts = [];
const _klipSeenMsgs = new Set();

function _klipState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    if (!window.GAME_STATE) window.GAME_STATE = { activeTable: 1, currentUser: { name: "Stol" } };
    return window.GAME_STATE;
}

function _klipConfig() {
    if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) return GAME_CONFIG;
    return window.GAME_CONFIG || {};
}

function _klipEsc(str) {
    if (typeof escapeHtml === "function") return escapeHtml(String(str == null ? "" : str));
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _klipToast(msg) {
    try {
        if (typeof showToast === "function") showToast(msg);
    } catch (_) {}
}

function _klipFindPlayer(name) {
    try {
        if (typeof findPlayerRecord === "function") return findPlayerRecord(name);
    } catch (_) {}
    return null;
}

function _klipSafeAddChat(text) {
    try {
        if (typeof addChatMessage === "function") {
            addChatMessage({ text: String(text || ""), isSystem: true });
        }
    } catch (_) {}
}

function _klipOpenExternal(url) {
    const clean = String(url || "").trim();
    if (!/^https:\/\/[^\s<>"']+$/i.test(clean)) return;
    try {
        if (window.Telegram && window.Telegram.WebApp && typeof window.Telegram.WebApp.openLink === "function") {
            window.Telegram.WebApp.openLink(clean);
            return;
        }
    } catch (_) {}
    try {
        window.open(clean, "_blank", "noopener,noreferrer");
    } catch (_) {}
}

function extractYtVideoId(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (KLIP_YT_ID_RE.test(s)) return s;

    const m = s.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|music\.youtube\.com\/watch\?(?:[^#\s]*&)?v=)([A-Za-z0-9_-]{11})(?=[&#?/\s]|$)/i);
    if (m && m[1]) return m[1];

    const m2 = s.match(/https?:\/\/[^\s]*?(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/i);
    if (m2 && m2[1]) return m2[1];

    return "";
}

function _klipLookupIdByTitle(title) {
    const low = String(title || "").trim().toLowerCase();
    if (!low) return "";
    const pools = [];
    if (typeof YT_POPULAR_TRACKS !== "undefined" && Array.isArray(YT_POPULAR_TRACKS)) {
        pools.push(YT_POPULAR_TRACKS);
    }
    try {
        const saved = JSON.parse(localStorage.getItem(KLIP_POPULAR_KEY_FALLBACK) || "[]");
        if (Array.isArray(saved)) pools.push(saved);
    } catch (_) {}
    try {
        const rec = JSON.parse(localStorage.getItem("shisha_v18_yt_recent") || "[]");
        if (Array.isArray(rec)) pools.push(rec);
    } catch (_) {}
    for (let p = 0; p < pools.length; p++) {
        const arr = pools[p];
        for (let i = 0; i < arr.length; i++) {
            const it = arr[i];
            if (!it || !it.title) continue;
            if (String(it.title).trim().toLowerCase() === low) {
                const id = extractYtVideoId(it.id);
                if (id) return id;
            }
        }
    }
    return "";
}

function _ensureKlipStyles() {
    if (document.getElementById("klip-yt-overlay-styles")) return;
    const style = document.createElement("style");
    style.id = "klip-yt-overlay-styles";
    style.textContent = [
        "/* Klip overlay real YouTube player styles */",
        "#klip-overlay-card.klip-audio-alive {",
        "  display: block !important;",
        "  position: fixed !important;",
        "  right: 1px !important;",
        "  bottom: 1px !important;",
        "  width: 2px !important;",
        "  height: 2px !important;",
        "  min-width: 0 !important;",
        "  min-height: 0 !important;",
        "  padding: 0 !important;",
        "  margin: 0 !important;",
        "  border: 0 !important;",
        "  opacity: 0.002 !important;",
        "  pointer-events: none !important;",
        "  overflow: hidden !important;",
        "  z-index: -1 !important;",
        "}",
        "#klip-overlay-card.klip-has-yt {",
        "  height: auto !important;",
        "  min-width: 170px !important;",
        "  max-height: 82vh !important;",
        "  overflow: hidden !important;",
        "}",
        "#klip-overlay-card.klip-has-yt.zoom-2x {",
        "  width: min(86vw, 320px) !important;",
        "  max-width: min(88vw, 340px) !important;",
        "}",
        "#klip-overlay-card.klip-has-yt.zoom-3x {",
        "  width: min(94vw, 420px) !important;",
        "  max-width: min(94vw, 440px) !important;",
        "}",
        "#klip-video-view.klip-has-yt {",
        "  display: flex !important;",
        "  flex-direction: column !important;",
        "  height: auto !important;",
        "  min-height: 0 !important;",
        "  gap: 3px !important;",
        "}",
        "#klip-yt-stage {",
        "  position: relative;",
        "  width: 100%;",
        "  aspect-ratio: 16 / 9;",
        "  min-height: 92px;",
        "  background: #000;",
        "  border-radius: 8px;",
        "  overflow: hidden;",
        "  flex: 0 0 auto;",
        "  z-index: 2;",
        "}",
        "#klip-yt-stage.hidden {",
        "  display: none !important;",
        "}",
        "#klip-yt-iframe {",
        "  position: absolute;",
        "  inset: 0;",
        "  width: 100%;",
        "  height: 100%;",
        "  border: 0;",
        "  display: block;",
        "  background: #000;",
        "}",
        "#klip-yt-controls {",
        "  position: absolute;",
        "  top: 4px;",
        "  left: 4px;",
        "  z-index: 6;",
        "  display: flex;",
        "  align-items: center;",
        "  gap: 3px;",
        "  pointer-events: auto;",
        "}",
        ".klip-yt-mini-btn {",
        "  appearance: none;",
        "  border: 1px solid rgba(255,255,255,0.28);",
        "  background: rgba(15, 23, 42, 0.78);",
        "  color: #fff;",
        "  width: 22px;",
        "  height: 22px;",
        "  border-radius: 999px;",
        "  font-size: 11px;",
        "  line-height: 1;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  padding: 0;",
        "  cursor: pointer;",
        "  backdrop-filter: blur(4px);",
        "}",
        ".klip-yt-mini-btn:active {",
        "  transform: scale(0.92);",
        "}",
        "#klip-yt-fallback {",
        "  display: flex;",
        "  flex-direction: column;",
        "  align-items: center;",
        "  justify-content: center;",
        "  gap: 6px;",
        "  padding: 10px 8px;",
        "  border-radius: 8px;",
        "  background: rgba(15, 23, 42, 0.85);",
        "  color: #e2e8f0;",
        "  text-align: center;",
        "  font-size: 11px;",
        "}",
        "#klip-yt-fallback.hidden {",
        "  display: none !important;",
        "}",
        "#klip-yt-pick-btn {",
        "  appearance: none;",
        "  border: 1px solid rgba(244,63,94,0.6);",
        "  background: rgba(244,63,94,0.25);",
        "  color: #fff;",
        "  border-radius: 8px;",
        "  padding: 4px 10px;",
        "  font-size: 10.5px;",
        "  font-weight: 700;",
        "  cursor: pointer;",
        "}",
        "#klip-yt-now-title {",
        "  font-size: 10px;",
        "  line-height: 1.2;",
        "  color: #f8fafc;",
        "  font-weight: 700;",
        "  white-space: nowrap;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  padding: 1px 4px 0;",
        "  opacity: 0.92;",
        "}",
        "#klip-yt-now-title.hidden {",
        "  display: none !important;",
        "}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(style);
}

function _buildYtEmbedUrl(videoId, startSec) {
    const params = [
        "autoplay=1",
        "playsinline=1",
        "rel=0",
        "modestbranding=1",
        "enablejsapi=1",
        "controls=1",
        "fs=1"
    ];
    const start = Math.max(0, Math.floor(Number(startSec) || 0));
    if (start > 2 && start < 7200) params.push("start=" + start);
    try {
        if (window.location && /^https?:\/\//i.test(window.location.origin)) {
            params.push("origin=" + encodeURIComponent(window.location.origin));
        }
    } catch (_) {}
    if (_klipMuted) params.push("mute=1");
    return "https://www.youtube.com/embed/" + encodeURIComponent(videoId) + "?" + params.join("&");
}

function _ensureKlipStageDom() {
    _ensureKlipStyles();
    const videoView = document.getElementById("klip-video-view");
    if (!videoView) return null;

    let stage = document.getElementById("klip-yt-stage");
    if (!stage) {
        stage = document.createElement("div");
        stage.id = "klip-yt-stage";
        stage.className = "hidden";

        const controls = document.createElement("div");
        controls.id = "klip-yt-controls";
        controls.innerHTML = [
            '<button type="button" id="klip-yt-mute-btn" class="klip-yt-mini-btn" title="Ovoz" aria-label="Ovoz">🔊</button>',
            '<button type="button" id="klip-yt-ext-btn" class="klip-yt-mini-btn" title="YouTube\'da ochish" aria-label="YouTube\'da ochish">↗</button>',
            '<button type="button" id="klip-yt-stop-btn" class="klip-yt-mini-btn" title="To\'xtatish" aria-label="To\'xtatish">✕</button>'
        ].join("");
        stage.appendChild(controls);

        const firstChild = videoView.firstElementChild;
        if (firstChild && firstChild.nextSibling) {
            videoView.insertBefore(stage, firstChild.nextSibling);
        } else {
            videoView.appendChild(stage);
        }

        document.getElementById("klip-yt-mute-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleKlipMute();
        });
        document.getElementById("klip-yt-ext-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            openCurrentKlipOnYouTube();
        });
        document.getElementById("klip-yt-stop-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            stopKlipVideo();
        });
    }

    let nowTitle = document.getElementById("klip-yt-now-title");
    if (!nowTitle) {
        nowTitle = document.createElement("div");
        nowTitle.id = "klip-yt-now-title";
        nowTitle.className = "hidden";
        stage.insertAdjacentElement("afterend", nowTitle);
    }

    let fallback = document.getElementById("klip-yt-fallback");
    if (!fallback) {
        fallback = document.createElement("div");
        fallback.id = "klip-yt-fallback";
        fallback.className = "hidden";
        fallback.innerHTML = '<div>🎬 Video klip tanlanmagan</div><button type="button" id="klip-yt-pick-btn">YouTube klip tanlash</button>';
        stage.insertAdjacentElement("afterend", fallback);
        document.getElementById("klip-yt-pick-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof openYtMusicModal === "function") openYtMusicModal("popular");
        });
    }

    return { stage, fallback, nowTitle };
}

function _postYtCommand(funcName) {
    const iframe = document.getElementById("klip-yt-iframe");
    if (!iframe || !iframe.contentWindow) return;
    try {
        iframe.contentWindow.postMessage(
            JSON.stringify({ event: "command", func: funcName, args: [] }),
            "https://www.youtube.com"
        );
    } catch (_) {}
}

function _mountOrUpdateYtIframe(videoId, shouldPlay, startSec) {
    const dom = _ensureKlipStageDom();
    if (!dom) return;
    const { stage, fallback, nowTitle } = dom;
    const st = _klipState();

    if (!KLIP_YT_ID_RE.test(videoId)) {
        const old = document.getElementById("klip-yt-iframe");
        if (old) {
            try { old.src = "about:blank"; } catch (_) {}
            old.remove();
        }
        _klipLoadedVideoId = "";
        stage.classList.add("hidden");
        if (nowTitle) nowTitle.classList.add("hidden");
        if (fallback) fallback.classList.remove("hidden");
        return;
    }

    if (fallback) fallback.classList.add("hidden");
    stage.classList.remove("hidden");
    if (nowTitle) {
        nowTitle.textContent = st.activeMusicTrack || "YouTube klip";
        nowTitle.classList.remove("hidden");
    }

    let iframe = document.getElementById("klip-yt-iframe");
    if (!iframe || _klipLoadedVideoId !== videoId) {
        if (iframe) iframe.remove();
        iframe = document.createElement("iframe");
        iframe.id = "klip-yt-iframe";
        iframe.title = String(st.activeMusicTrack || "YouTube klip");
        iframe.setAttribute("frameborder", "0");
        iframe.setAttribute("allowfullscreen", "");
        iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen; accelerometer; gyroscope");
        iframe.src = _buildYtEmbedUrl(videoId, startSec);
        stage.insertBefore(iframe, stage.firstChild);
        _klipLoadedVideoId = videoId;
        if (!shouldPlay) {
            setTimeout(() => _postYtCommand("pauseVideo"), 800);
        }
    } else {
        _postYtCommand(shouldPlay ? "playVideo" : "pauseVideo");
    }

    const muteBtn = document.getElementById("klip-yt-mute-btn");
    if (muteBtn) muteBtn.textContent = _klipMuted ? "🔇" : "🔊";
}

function _clearYtIframe() {
    const iframe = document.getElementById("klip-yt-iframe");
    if (iframe) {
        try { iframe.src = "about:blank"; } catch (_) {}
        iframe.remove();
    }
    _klipLoadedVideoId = "";
    const stage = document.getElementById("klip-yt-stage");
    const fallback = document.getElementById("klip-yt-fallback");
    const nowTitle = document.getElementById("klip-yt-now-title");
    if (stage) stage.classList.add("hidden");
    if (fallback) fallback.classList.add("hidden");
    if (nowTitle) nowTitle.classList.add("hidden");
}

function toggleKlipMute() {
    _klipMuted = !_klipMuted;
    _postYtCommand(_klipMuted ? "mute" : "unMute");
    const muteBtn = document.getElementById("klip-yt-mute-btn");
    if (muteBtn) muteBtn.textContent = _klipMuted ? "🔇" : "🔊";
    _klipToast(_klipMuted ? "🔇 Klip ovozi o'chirildi" : "🔊 Klip ovozi yoqildi");
}

function openCurrentKlipOnYouTube() {
    const id = extractYtVideoId(_klipVideoId || _klipState().activeMusicVideoId || "");
    if (!id) {
        if (typeof openYtMusicModal === "function") openYtMusicModal("popular");
        return;
    }
    _klipOpenExternal("https://www.youtube.com/watch?v=" + encodeURIComponent(id));
}

function stopKlipVideo(opts) {
    const st = _klipState();
    const curTable = Number(st.activeTable) || 1;
    const hadVideo = Boolean(_klipVideoId || st.activeMusicVideoId);
    const skipBc = Boolean(opts && opts.skipBroadcast);
    _postYtCommand("stopVideo");
    _clearYtIframe();
    _klipVideoId = "";
    _klipStartedAt = 0;
    _klipElapsedBeforePause = 0;
    st.activeMusicVideoId = "";
    st.isPlayingKlip = false;
    st.klipActive = false;
    st.klipMode = "dock";
    st.klipZoom = 1;
    syncKlipVisibilityUI();
    if (!skipBc && hadVideo) {
        _broadcastKlipEvent({
            tableId: curTable,
            action: "stop"
        });
    }
}

function syncKlipVisibilityUI(startSecOpt) {
    _ensureKlipStyles();
    const st = _klipState();
    const cfg = _klipConfig();

    const curTable = Number(st.activeTable) || 1;
    if (_klipActiveTableSeen && _klipActiveTableSeen !== curTable) {
        // Stol o'zgarsa eski stol klipini to'xtatib, yangi stoldan so'raymiz
        _klipActiveTableSeen = curTable;
        _clearYtIframe();
        _klipVideoId = "";
        _klipStartedAt = 0;
        _klipElapsedBeforePause = 0;
        st.activeMusicVideoId = "";
        st.isPlayingKlip = false;
        st.klipActive = false;
        st.klipMode = "dock";
        _requestTableKlipSync();
    } else if (!_klipActiveTableSeen) {
        _klipActiveTableSeen = curTable;
    }

    const card = document.getElementById("klip-overlay-card");
    const dock = document.getElementById("klip-corner-dock");
    const videoView = document.getElementById("klip-video-view");
    const cassetteView = document.getElementById("klip-cassette-view");
    const senderAvatar = document.getElementById("klip-sender-avatar");
    const senderName = document.getElementById("klip-sender-name");
    const zoomBtn = document.getElementById("klip-zoom-btn");
    const eq = document.getElementById("equalizer");
    const videoIcon = document.getElementById("klip-icon");
    const cassSender = document.getElementById("klip-cassette-sender");
    const cassTrack = document.getElementById("klip-cassette-track");
    const cassIcon = document.getElementById("klip-cassette-icon");

    const active = Boolean(st.klipActive);
    const mode = st.klipMode || "video";
    const zoom = Number(st.klipZoom) || 1;
    const playing = Boolean(st.isPlayingKlip);
    const txt = st.activeMusicTrack || cfg.defaultMixTrack || "Musiqa";
    const who = st.activeMusicOwner || (st.currentUser && st.currentUser.name) || "Stol";
    const senderObj = _klipFindPlayer(who);
    const currentVideoId = extractYtVideoId(_klipVideoId || st.activeMusicVideoId || "");

    if (currentVideoId) _klipVideoId = currentVideoId;

    if (senderAvatar) senderAvatar.textContent = senderObj ? (senderObj.emoji || "🎵") : "🎵";
    if (senderName) senderName.textContent = who;
    if (cassSender) cassSender.textContent = who;
    if (cassTrack) cassTrack.textContent = txt;
    if (zoomBtn) zoomBtn.textContent = zoom === 1 ? "X2" : (zoom === 2 ? "X3" : "X1");
    if (eq) eq.classList.toggle("playing", active && playing);
    if (cassetteView) cassetteView.classList.toggle("playing", active && playing);
    if (videoIcon) videoIcon.textContent = playing ? "⏸" : "▶";
    if (cassIcon) cassIcon.textContent = playing ? "⏸" : "▶";

    if (!active || mode === "dock") {
        if (dock) dock.classList.remove("hidden");
        if (card) {
            card.classList.remove("zoom-2x", "zoom-3x");
            if (active && playing && currentVideoId) {
                card.classList.remove("hidden");
                card.classList.add("klip-audio-alive");
                if (videoView) videoView.classList.remove("hidden");
                if (cassetteView) cassetteView.classList.add("hidden");
                _mountOrUpdateYtIframe(currentVideoId, true, startSecOpt);
            } else {
                card.classList.remove("klip-audio-alive", "klip-has-yt");
                card.classList.add("hidden");
                if (currentVideoId && _klipLoadedVideoId === currentVideoId) {
                    _postYtCommand("pauseVideo");
                }
            }
        }
        return;
    }

    if (dock) dock.classList.add("hidden");
    const isCassette = mode === "cassette";
    if (card) {
        card.classList.remove("hidden", "klip-audio-alive");
        card.classList.toggle("zoom-2x", zoom === 2);
        card.classList.toggle("zoom-3x", zoom === 3);
        card.classList.toggle("klip-has-yt", !isCassette && Boolean(currentVideoId));
    }
    if (videoView) {
        videoView.classList.toggle("hidden", isCassette);
        videoView.classList.toggle("klip-has-yt", !isCassette && Boolean(currentVideoId));
    }
    if (cassetteView) cassetteView.classList.toggle("hidden", !isCassette);

    if (isCassette) {
        if (!currentVideoId && _klipLoadedVideoId) _clearYtIframe();
        else if (currentVideoId) _mountOrUpdateYtIframe(currentVideoId, playing, startSecOpt);
    } else {
        _mountOrUpdateYtIframe(currentVideoId, playing, startSecOpt);
    }
}

function cycleKlipZoom() {
    const st = _klipState();
    if (!st.klipActive || st.klipMode === "dock") {
        st.klipActive = true;
        st.klipMode = "video";
        st.klipZoom = 1;
    } else {
        st.klipZoom = st.klipZoom === 1 ? 2 : (st.klipZoom === 2 ? 3 : 1);
    }
    syncKlipVisibilityUI();
}

function minimizeKlipToDock() {
    const st = _klipState();
    st.klipActive = true;
    st.klipMode = "dock";
    st.klipZoom = 1;
    syncKlipVisibilityUI();
}

function _recordKlipMsgId(id) {
    if (!id) return true;
    if (_klipSeenMsgs.has(id)) return false;
    _klipSeenMsgs.add(id);
    if (_klipSeenMsgs.size > 150) {
        const first = _klipSeenMsgs.values().next().value;
        _klipSeenMsgs.delete(first);
    }
    return true;
}

function _detectKlipSupabase() {
    try {
        if (window.ShishaOnline && typeof window.ShishaOnline.getClient === "function") {
            const c = window.ShishaOnline.getClient();
            if (c && typeof c.channel === "function") return c;
        }
    } catch (_) {}
    const cands = [window.sb, window.supabaseClient, window.supabaseDb, window.dbClient, window.supabase];
    for (let i = 0; i < cands.length; i++) {
        if (cands[i] && typeof cands[i].channel === "function") return cands[i];
    }
    return null;
}

function _sendKlipPacket(eventName, payload) {
    const msg = Object.assign({
        msgId: "klip_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
        fromTabId: KLIP_TAB_ID,
        ts: Date.now()
    }, payload);
    _recordKlipMsgId(msg.msgId);

    try {
        if (_klipBc) _klipBc.postMessage({ event: eventName, payload: msg });
    } catch (_) {}

    if (_klipSbChannel && _klipSbSubscribed) {
        try {
            const p = _klipSbChannel.send({ type: "broadcast", event: eventName, payload: msg });
            if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
    } else if (eventName === "yt_clip") {
        _klipPendingBroadcasts.push({ event: eventName, payload: msg });
        if (_klipPendingBroadcasts.length > 5) _klipPendingBroadcasts.shift();
        _initKlipRealtimeSync();
    }
}

function _flushKlipPending() {
    if (!_klipSbChannel || !_klipSbSubscribed || !_klipPendingBroadcasts.length) return;
    const items = _klipPendingBroadcasts.splice(0, _klipPendingBroadcasts.length);
    items.forEach(item => {
        try {
            const p = _klipSbChannel.send({ type: "broadcast", event: item.event, payload: item.payload });
            if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
    });
}

function _broadcastKlipEvent(payload) {
    _sendKlipPacket("yt_clip", payload);
}

function _requestTableKlipSync() {
    const st = _klipState();
    _sendKlipPacket("yt_clip_req", { tableId: Number(st.activeTable) || 1 });
}

function _handleIncomingKlipEvent(payload) {
    if (!payload || typeof payload !== "object") return;
    if (payload.fromTabId && payload.fromTabId === KLIP_TAB_ID) return;
    if (payload.msgId && !_recordKlipMsgId(payload.msgId)) return;

    const st = _klipState();
    const myTable = Number(st.activeTable) || 1;
    if (payload.tableId !== undefined && Number(payload.tableId) !== myTable) return;

    const action = String(payload.action || "start").toLowerCase();
    if (action === "stop") {
        stopKlipVideo({ skipBroadcast: true });
        return;
    }

    if (action === "pause") {
        const pVid = extractYtVideoId(payload.videoId || "");
        if (pVid && _klipVideoId && pVid !== _klipVideoId) return;
        if (st.klipActive && st.isPlayingKlip) {
            if (Number.isFinite(Number(payload.startSec))) {
                _klipElapsedBeforePause = Math.max(0, Math.floor(Number(payload.startSec)));
            } else if (_klipStartedAt) {
                _klipElapsedBeforePause = Math.max(0, Math.floor((Date.now() - _klipStartedAt) / 1000));
            }
            st.isPlayingKlip = false;
            syncKlipVisibilityUI();
        }
        return;
    }

    const vid = extractYtVideoId(payload.videoId || "");
    if (!vid) return;

    const title = String(payload.title || st.activeMusicTrack || "YouTube klip").slice(0, 140);
    const sender = String(payload.sender || st.activeMusicOwner || "O'yinchi").slice(0, 60);
    const startSec = Math.max(0, Math.floor(Number(payload.startSec) || 0));

    if (action === "play" && _klipVideoId === vid && st.klipActive) {
        _klipElapsedBeforePause = startSec;
        _klipStartedAt = Date.now() - startSec * 1000;
        st.isPlayingKlip = true;
        syncKlipVisibilityUI(startSec);
        return;
    }

    // Agar bu kech qo'shilgan o'yinchi uchun javob bo'lsa va bizda shu klip allaqachon o'ynayotgan bo'lsa qayta boshlamaymiz
    if (payload.isSyncReply && _klipVideoId === vid && st.isPlayingKlip) return;

    triggerKlipBroadcast(title, sender, payload.mode === "cassette" ? "cassette" : "video", vid, {
        skipBroadcast: true,
        startSec: startSec
    });
    if (!payload.isSyncReply) {
        _klipSafeAddChat(`▶ ${sender} YouTube klip qo'ydi: "${title}"`);
    }
}

function _handleIncomingKlipSyncReq(payload) {
    if (!payload || typeof payload !== "object") return;
    if (payload.fromTabId && payload.fromTabId === KLIP_TAB_ID) return;
    if (payload.msgId && !_recordKlipMsgId(payload.msgId)) return;

    const st = _klipState();
    const myTable = Number(st.activeTable) || 1;
    if (Number(payload.tableId) !== myTable) return;

    const curVid = extractYtVideoId(_klipVideoId || st.activeMusicVideoId || "");
    if (!curVid || !st.isPlayingKlip || !_klipStartedAt) return;
    const elapsedSec = Math.floor((Date.now() - _klipStartedAt) / 1000);
    if (elapsedSec < 0 || elapsedSec > 600) return;

    _sendKlipPacket("yt_clip", {
        tableId: myTable,
        action: "start",
        videoId: curVid,
        title: String(st.activeMusicTrack || "YouTube klip").slice(0, 140),
        sender: String(st.activeMusicOwner || "Stol").slice(0, 60),
        mode: st.klipMode === "cassette" ? "cassette" : "video",
        startSec: elapsedSec,
        isSyncReply: true
    });
}

function _initKlipRealtimeSync() {
    if (!_klipBc && typeof BroadcastChannel !== "undefined") {
        try {
            _klipBc = new BroadcastChannel(KLIP_SYNC_CHANNEL_NAME);
            _klipBc.onmessage = (ev) => {
                if (!ev || !ev.data) return;
                if (ev.data.event === "yt_clip_req") _handleIncomingKlipSyncReq(ev.data.payload);
                else if (ev.data.event === "yt_clip") _handleIncomingKlipEvent(ev.data.payload);
                else _handleIncomingKlipEvent(ev.data);
            };
        } catch (_) {}
    }

    const sb = _detectKlipSupabase();
    if (!sb) {
        if (_klipSyncRetries < 30 && !_klipSyncTimer) {
            _klipSyncRetries++;
            _klipSyncTimer = setTimeout(() => { _klipSyncTimer = null; _initKlipRealtimeSync(); }, 2000);
        }
        return;
    }

    if (_klipSb === sb && _klipSbChannel && _klipSbSubscribed) return;
    if (_klipSbChannel && _klipSb && typeof _klipSb.removeChannel === "function") {
        try { _klipSb.removeChannel(_klipSbChannel); } catch (_) {}
    }
    _klipSb = sb;
    _klipSbSubscribed = false;

    try {
        _klipSbChannel = _klipSb.channel(KLIP_SYNC_CHANNEL_NAME, {
            config: { broadcast: { self: false } }
        });
        _klipSbChannel
            .on("broadcast", { event: "yt_clip" }, (ev) => {
                if (ev && ev.payload) _handleIncomingKlipEvent(ev.payload);
            })
            .on("broadcast", { event: "yt_clip_req" }, (ev) => {
                if (ev && ev.payload) _handleIncomingKlipSyncReq(ev.payload);
            })
            .subscribe((status) => {
                _klipSbSubscribed = (status === "SUBSCRIBED");
                if (_klipSbSubscribed) {
                    _flushKlipPending();
                    if (!_klipVideoId) _requestTableKlipSync();
                } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
                    if (!_klipSyncTimer) {
                        _klipSyncTimer = setTimeout(() => { _klipSyncTimer = null; _initKlipRealtimeSync(); }, 4000);
                    }
                }
            });
    } catch (_) {
        _klipSbChannel = null;
    }
}

function setKlipSupabaseClient(client) {
    if (client && typeof client.channel === "function") {
        _klipSb = null;
        _klipSbSubscribed = false;
        window.sb = window.sb || client;
        _initKlipRealtimeSync();
    }
}

function triggerKlipBroadcast(trackName, senderName, mode = "video", videoId = "", opts = null) {
    const st = _klipState();
    const cfg = _klipConfig();
    const cleanTrack = String(trackName || "").trim() || cfg.defaultMixTrack || "Musiqa";
    const cleanSender = String(senderName || "").trim() || (st.currentUser && st.currentUser.name) || "Stol";

    let resolvedId = extractYtVideoId(videoId);
    if (!resolvedId) resolvedId = extractYtVideoId(cleanTrack);
    if (!resolvedId && mode === "video") resolvedId = _klipLookupIdByTitle(cleanTrack);

    const safeMode = mode === "cassette" ? (resolvedId ? "video" : "cassette") : "video";
    const startSec = (opts && Number(opts.startSec) > 0) ? Math.floor(Number(opts.startSec)) : 0;

    st.activeMusicTrack = cleanTrack;
    st.activeMusicOwner = cleanSender;
    st.isPlayingKlip = true;
    st.klipActive = true;
    st.klipMode = safeMode;
    st.klipZoom = 1;
    _klipActiveTableSeen = Number(st.activeTable) || 1;

    if (resolvedId) {
        _klipVideoId = resolvedId;
        _klipElapsedBeforePause = startSec;
        _klipStartedAt = Date.now() - startSec * 1000;
        st.activeMusicVideoId = resolvedId;
    } else if (safeMode === "cassette") {
        _clearYtIframe();
        _klipVideoId = "";
        _klipStartedAt = 0;
        _klipElapsedBeforePause = 0;
        st.activeMusicVideoId = "";
    }

    syncKlipVisibilityUI(startSec);

    const skipBc = Boolean(opts && opts.skipBroadcast);
    if (!skipBc && resolvedId) {
        _broadcastKlipEvent({
            tableId: _klipActiveTableSeen,
            action: "start",
            videoId: resolvedId,
            title: cleanTrack.slice(0, 140),
            sender: cleanSender.slice(0, 60),
            mode: safeMode,
            startSec: startSec
        });
    }
}

function toggleKlip() {
    const st = _klipState();
    const cfg = _klipConfig();
    const existingVid = extractYtVideoId(_klipVideoId || st.activeMusicVideoId || "");

    if (!st.klipActive) {
        if (existingVid) {
            triggerKlipBroadcast(st.activeMusicTrack || "YouTube klip", st.activeMusicOwner || (st.currentUser && st.currentUser.name) || "Stol", "video", existingVid, { skipBroadcast: true });
        } else {
            triggerKlipBroadcast(cfg.defaultMixTrack || "Musiqa", cfg.defaultMixSender || "Stol", "cassette");
        }
        return;
    }
    if (st.klipMode === "dock") {
        st.klipMode = existingVid ? "video" : (st.activeMusicTrack && st.activeMusicTrack !== cfg.defaultMixTrack ? "video" : "cassette");
        st.isPlayingKlip = true;
        syncKlipVisibilityUI();
        return;
    }
    st.isPlayingKlip = !st.isPlayingKlip;
    if (existingVid) {
        if (!st.isPlayingKlip) {
            _klipElapsedBeforePause = _klipStartedAt ? Math.max(0, Math.floor((Date.now() - _klipStartedAt) / 1000)) : _klipElapsedBeforePause;
            syncKlipVisibilityUI();
            _broadcastKlipEvent({
                tableId: Number(st.activeTable) || 1,
                action: "pause",
                videoId: existingVid,
                startSec: _klipElapsedBeforePause
            });
        } else {
            _klipStartedAt = Date.now() - _klipElapsedBeforePause * 1000;
            syncKlipVisibilityUI(_klipElapsedBeforePause);
            _broadcastKlipEvent({
                tableId: Number(st.activeTable) || 1,
                action: "play",
                videoId: existingVid,
                title: String(st.activeMusicTrack || "YouTube klip").slice(0, 140),
                sender: String(st.activeMusicOwner || "Stol").slice(0, 60),
                startSec: _klipElapsedBeforePause
            });
        }
        return;
    }
    syncKlipVisibilityUI();
}

// Global eksport
window.extractYtVideoId = extractYtVideoId;
window.syncKlipVisibilityUI = syncKlipVisibilityUI;
window.cycleKlipZoom = cycleKlipZoom;
window.minimizeKlipToDock = minimizeKlipToDock;
window.triggerKlipBroadcast = triggerKlipBroadcast;
window.toggleKlip = toggleKlip;
window.toggleKlipMute = toggleKlipMute;
window.stopKlipVideo = stopKlipVideo;
window.openCurrentKlipOnYouTube = openCurrentKlipOnYouTube;
window.setKlipSupabaseClient = setKlipSupabaseClient;
window.requestCurrentTableKlip = _requestTableKlipSync;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _initKlipRealtimeSync);
} else {
    _initKlipRealtimeSync();
}
