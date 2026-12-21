"use strict";
// === Klip video/kasseta overlay, real YouTube iframe pleer, zoom, burchak doki va jonli sinxron ===
// === KLIP OVERLAY (HTML/CSS bilan 100% mos, mobil va Telegram WebApp uchun xavfsiz) ===

const KLIP_YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const KLIP_SYNC_CHANNEL_NAME = "shisha-klip-sync-v1";
const KLIP_POPULAR_KEY_FALLBACK = "shisha_v18_yt_popular";

let _klipVideoId = "";
let _klipLoadedVideoId = "";
let _klipMuted = false;
let _klipSbChannel = null;
let _klipSbSubscribed = false;
let _klipSyncRetries = 0;
let _klipSyncTimer = null;
let _klipBc = null;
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

    // URL dan video ID ajratib olish (watch?v=, youtu.be/, shorts/, embed/, live/, music.youtube.com)
    const m = s.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|music\.youtube\.com\/watch\?(?:[^#\s]*&)?v=)([A-Za-z0-9_-]{11})(?=[&#?/\s]|$)/i);
    if (m && m[1]) return m[1];

    // Agar matn ichida youtube havolasi uchrasa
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
        "  max-height: 82vh !important;",
        "  overflow: hidden !important;",
        "}",
        "#klip-overlay-card.klip-has-yt.zoom-2x {",
        "  max-width: min(88vw, 340px) !important;",
        "}",
        "#klip-overlay-card.klip-has-yt.zoom-3x {",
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
        "  min-height: 84px;",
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
        "  right: 4px;",
        "  z-index: 6;",
        "  display: flex;",
        "  align-items: center;",
        "  gap: 3px;",
        "  pointer-events: auto;",
        "}",
        ".klip-yt-mini-btn {",
        "  appearance: none;",
        "  border: 1px solid rgba(255,255,255,0.28);",
        "  background: rgba(15, 23, 42, 0.72);",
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

function _buildYtEmbedUrl(videoId) {
    const params = [
        "autoplay=1",
        "playsinline=1",
        "rel=0",
        "modestbranding=1",
        "enablejsapi=1",
        "controls=1",
        "fs=1"
    ];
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

        // Mavjud top-bar dan keyin qo'yishga harakat qilamiz, aks holda oxiriga
        const firstChild = videoView.firstElementChild;
        if (firstChild && firstChild.nextSibling) {
            videoView.insertBefore(stage, firstChild.nextSibling);
        } else {
            videoView.appendChild(stage);
        }

        const muteBtn = document.getElementById("klip-yt-mute-btn");
        const extBtn = document.getElementById("klip-yt-ext-btn");
        const stopBtn = document.getElementById("klip-yt-stop-btn");
        if (muteBtn) {
            muteBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                toggleKlipMute();
            });
        }
        if (extBtn) {
            extBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                openCurrentKlipOnYouTube();
            });
        }
        if (stopBtn) {
            stopBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                stopKlipVideo();
            });
        }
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
        const pickBtn = document.getElementById("klip-yt-pick-btn");
        if (pickBtn) {
            pickBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (typeof openYtMusicModal === "function") openYtMusicModal("popular");
            });
        }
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

function _mountOrUpdateYtIframe(videoId, shouldPlay) {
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
        iframe.src = _buildYtEmbedUrl(videoId);
        // Controls ustida qolishi uchun birinchi element sifatida qo'shamiz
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

function stopKlipVideo() {
    const st = _klipState();
    _postYtCommand("stopVideo");
    _clearYtIframe();
    _klipVideoId = "";
    st.activeMusicVideoId = "";
    st.isPlayingKlip = false;
    st.klipActive = false;
    st.klipMode = "dock";
    st.klipZoom = 1;
    syncKlipVisibilityUI();
}

function syncKlipVisibilityUI() {
    _ensureKlipStyles();
    const st = _klipState();
    const cfg = _klipConfig();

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

    // Dock rejimi yoki nofaol holat
    if (!active || mode === "dock") {
        if (dock) dock.classList.remove("hidden");
        if (card) {
            card.classList.remove("zoom-2x", "zoom-3x");
            // Agar real YouTube video ijro etilayotgan bo'lsa, ovoz uzilmasligi uchun card ni micro holatda saqlaymiz
            if (active && playing && currentVideoId) {
                card.classList.remove("hidden");
                card.classList.add("klip-audio-alive");
                if (videoView) videoView.classList.remove("hidden");
                if (cassetteView) cassetteView.classList.add("hidden");
                _mountOrUpdateYtIframe(currentVideoId, true);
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
        // Kasseta rejimida video bo'lsa fon ovoz sifatida ushlamaymiz (agar videoid alohida berilmagan bo'lsa)
        if (!currentVideoId && _klipLoadedVideoId) _clearYtIframe();
        else if (currentVideoId) _mountOrUpdateYtIframe(currentVideoId, playing);
    } else {
        _mountOrUpdateYtIframe(currentVideoId, playing);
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
    if (_klipSeenMsgs.size > 100) {
        const first = _klipSeenMsgs.values().next().value;
        _klipSeenMsgs.delete(first);
    }
    return true;
}

function _broadcastKlipEvent(payload) {
    const msg = Object.assign({
        msgId: "klip_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
        ts: Date.now()
    }, payload);
    _recordKlipMsgId(msg.msgId);

    // 1) Bir brauzerdagi boshqa tablar uchun
    try {
        if (_klipBc) _klipBc.postMessage(msg);
    } catch (_) {}

    // 2) Supabase Realtime orqali shu stoldagi boshqa o'yinchilar uchun
    try {
        if (_klipSbChannel && _klipSbSubscribed) {
            _klipSbChannel.send({
                type: "broadcast",
                event: "yt_clip",
                payload: msg
            });
        }
    } catch (_) {}
}

function _handleIncomingKlipEvent(payload) {
    if (!payload || typeof payload !== "object") return;
    if (payload.msgId && !_recordKlipMsgId(payload.msgId)) return;
    const st = _klipState();
    const myTable = Number(st.activeTable) || 1;
    if (payload.tableId !== undefined && Number(payload.tableId) !== myTable) return;

    const vid = extractYtVideoId(payload.videoId || "");
    if (!vid) return;
    const title = String(payload.title || "YouTube klip").slice(0, 140);
    const sender = String(payload.sender || "O'yinchi").slice(0, 60);
    triggerKlipBroadcast(title, sender, payload.mode === "cassette" ? "cassette" : "video", vid, { skipBroadcast: true });
    _klipSafeAddChat(`▶ ${sender} YouTube klip qo'ydi: "${title}"`);
}

function _initKlipRealtimeSync() {
    // Multi-tab BroadcastChannel
    if (!_klipBc && typeof BroadcastChannel !== "undefined") {
        try {
            _klipBc = new BroadcastChannel(KLIP_SYNC_CHANNEL_NAME);
            _klipBc.onmessage = (ev) => {
                if (ev && ev.data) _handleIncomingKlipEvent(ev.data);
            };
        } catch (_) {}
    }

    // Supabase Realtime (ShishaOnline mavjud bo'lganda ulanadi)
    if (_klipSbChannel) return;
    let sb = null;
    try {
        if (window.ShishaOnline && typeof window.ShishaOnline.getClient === "function") {
            sb = window.ShishaOnline.getClient();
        }
    } catch (_) {}

    if (!sb || typeof sb.channel !== "function") {
        if (_klipSyncRetries < 20) {
            _klipSyncRetries++;
            clearTimeout(_klipSyncTimer);
            _klipSyncTimer = setTimeout(_initKlipRealtimeSync, 2500);
        }
        return;
    }

    try {
        _klipSbChannel = sb.channel(KLIP_SYNC_CHANNEL_NAME, {
            config: { broadcast: { self: false } }
        });
        _klipSbChannel
            .on("broadcast", { event: "yt_clip" }, (ev) => {
                if (ev && ev.payload) _handleIncomingKlipEvent(ev.payload);
            })
            .subscribe((status) => {
                _klipSbSubscribed = (status === "SUBSCRIBED");
            });
    } catch (_) {
        _klipSbChannel = null;
    }
}

function triggerKlipBroadcast(trackName, senderName, mode = "video", videoId = "", opts = null) {
    const st = _klipState();
    const cfg = _klipConfig();
    const cleanTrack = String(trackName || "").trim() || cfg.defaultMixTrack || "Musiqa";
    const cleanSender = String(senderName || "").trim() || (st.currentUser && st.currentUser.name) || "Stol";

    // Video ID ni 4-argumentdan, track matnidan yoki saqlangan ro'yxatdan qidiramiz
    let resolvedId = extractYtVideoId(videoId);
    if (!resolvedId) resolvedId = extractYtVideoId(cleanTrack);
    if (!resolvedId && mode === "video") resolvedId = _klipLookupIdByTitle(cleanTrack);

    const safeMode = mode === "cassette" ? (resolvedId ? "video" : "cassette") : "video";

    st.activeMusicTrack = cleanTrack;
    st.activeMusicOwner = cleanSender;
    st.isPlayingKlip = true;
    st.klipActive = true;
    st.klipMode = safeMode;
    st.klipZoom = 1;

    if (resolvedId) {
        _klipVideoId = resolvedId;
        st.activeMusicVideoId = resolvedId;
    } else if (safeMode === "cassette") {
        // Oddiy kasseta sovg'asi bo'lsa oldingi YouTube video to'xtaydi
        _clearYtIframe();
        _klipVideoId = "";
        st.activeMusicVideoId = "";
    }

    syncKlipVisibilityUI();

    const skipBc = Boolean(opts && opts.skipBroadcast);
    if (!skipBc && resolvedId) {
        _broadcastKlipEvent({
            tableId: Number(st.activeTable) || 1,
            videoId: resolvedId,
            title: cleanTrack.slice(0, 140),
            sender: cleanSender.slice(0, 60),
            mode: safeMode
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
    syncKlipVisibilityUI();
}

// Tashqi fayllar va inline hodisalar uchun xavfsiz global eksport
window.extractYtVideoId = extractYtVideoId;
window.syncKlipVisibilityUI = syncKlipVisibilityUI;
window.cycleKlipZoom = cycleKlipZoom;
window.minimizeKlipToDock = minimizeKlipToDock;
window.triggerKlipBroadcast = triggerKlipBroadcast;
window.toggleKlip = toggleKlip;
window.toggleKlipMute = toggleKlipMute;
window.stopKlipVideo = stopKlipVideo;
window.openCurrentKlipOnYouTube = openCurrentKlipOnYouTube;

// Realtime sinxronni ishga tushirish
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _initKlipRealtimeSync);
} else {
    _initKlipRealtimeSync();
}
