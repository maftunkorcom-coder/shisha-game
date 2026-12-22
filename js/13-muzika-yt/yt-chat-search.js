/* === SHISHA O'YINI: CHATDA YOUTUBE QIDIRUV + STOLDAGI HAMMAGA SINXRON KLIP (v38 — AVTO-O'CHISH + BEMALOL QIDIRISH + 60s TAYMER FAQAT 10 ♥️ BOSGANDA) ===
   Yangilanishlar (v37):
   1. Pauza bosilganda video qorayib/yo'qolib ketmaydi:
      Oldingi versiyada iframe o'chirib yuborilayotgani uchun orqa fon qora bo'lib qolardi.
      Endi pauza YouTube IFrame API orqali ("pauseVideo") to'g'ridan-to'g'ri ishlaydi — video aynan o'sha kadrda qotib turadi!
   2. Ekran lipirlashi (flicker) tuzatildi:
      "transition" va qayta-qayta iframe qayta yaratilish (re-mount) olib tashlandi; "backdrop-filter" va og'ir GPU redraw qatlamlari yengillashtirildi.
   3. Ovoz baland/past (mute/unMute/setVolume) endi aniq ishlaydi:
      YouTube iframe'ga "origin" parametri qo'shildi va har bir harakatda YouTube "listening" handshaki yuboriladi.
   4. X1 va X2 balandligi (tepa-past) biroz kattaroq qilindi (ko'p emas, chiroyli proporsiyada):
      - X1: 204px kenglik x 82px balandlik (oldin 68px edi).
      - X2: 282px kenglik x 128px balandlik (oldin 112px edi).
*/
(function () {
    "use strict";

    // Klip qo'yish narxi (♥️ / yurak)
    var KLIP_PRICE_BON = 10;

    // Klip qo'yish orasidagi kutish vaqti (soniyada)
    var KLIP_COOLDOWN_SEC = 60;

    // YouTube Data API v3 kalitingiz
    var YT_API_KEY = window.YT_API_KEY || "AIzaSyD2l2H5ePGQAmWOiwW8ipjTzc_YkOi34Ww";

    var PIPED_INSTANCES = [
        "https://pipedapi.kavin.rocks",
        "https://pipedapi.tokhmi.xyz",
        "https://pipedapi.adminforge.de"
    ];

    var INVIDIOUS_INSTANCES = [
        "https://inv.nadeko.net",
        "https://invidious.nerdvpn.de",
        "https://yt.artemislena.eu"
    ];

    var DEFAULT_POPULAR = [
        { id: "dQw4w9WgXcQ", title: "Rick Astley - Never Gonna Give You Up", author: "Rick Astley", duration: "3:33" },
        { id: "9bZkp7q19f0", title: "PSY - GANGNAM STYLE", author: "officialpsy", duration: "4:12" },
        { id: "kJQP7kiw5Fk", title: "Luis Fonsi - Despacito ft. Daddy Yankee", author: "Luis Fonsi", duration: "4:41" },
        { id: "fJ9rUzIMcZQ", title: "Queen - Bohemian Rhapsody", author: "Queen Official", duration: "5:59" },
        { id: "JGwWNGJdvx8", title: "Ed Sheeran - Shape of You", author: "Ed Sheeran", duration: "4:23" },
        { id: "OPf0YbXqDm0", title: "Mark Ronson - Uptown Funk ft. Bruno Mars", author: "Mark Ronson", duration: "4:30" }
    ];

    var state = {
        tab: "popular",
        query: "",
        items: [],
        pendingItem: null,
        searchTimer: null,
        currentVideoId: null,
        currentTitle: "",
        currentAuthor: "",
        currentSender: "",
        currentSenderAvatar: "",
        currentStartedAt: 0,
        lastClipAt: 0,
        isPlaying: false,
        isMinimized: false,
        isMuted: false,
        isX2: false,
        volPopupOpen: false,
        volume: 85,
        pauseFadeTimer: null,
        cooldownInterval: null,
        autoCloseTimer: null,
        currentDurationSec: 0,
        favorites: loadStore("shisha_yt_favs", []),
        history: loadStore("shisha_yt_hist", []),
        seenEventIds: new Set(),
        ytChannel: null,
        ytChannelTable: 0,
        tableEventBound: false,
        watcherTimer: null
    };

    function getCooldownRemainingSec() {
        var last = Number(state.lastClipAt) || 0;
        if (!last) return 0;
        var elapsed = (Date.now() - last) / 1000;
        var rem = Math.ceil(KLIP_COOLDOWN_SEC - elapsed);
        return rem > 0 ? rem : 0;
    }

    function getGameState() {
        try {
            if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
        } catch (e) {}
        if (window.GAME_STATE) return window.GAME_STATE;
        return null;
    }

    function getCurrentUserObj() {
        var gs = getGameState();
        if (gs && gs.currentUser) return gs.currentUser;
        if (window.currentUser) return window.currentUser;
        if (window.me) return window.me;
        return null;
    }

    function getMySenderAvatar() {
        var me = getCurrentUserObj();
        if (me) {
            if (me.avatar) return String(me.avatar);
            if (me.photo) return String(me.photo);
            if (me.photoUrl) return String(me.photoUrl);
            if (me.photo_url) return String(me.photo_url);
            if (me.img) return String(me.img);
        }
        if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
            return window.Telegram.WebApp.initDataUnsafe.user.photo_url || "";
        }
        return "";
    }

    function injectStyles() {
        if (document.getElementById("yt-v37-style")) return;
        var old36 = document.getElementById("yt-v36-style");
        if (old36) old36.remove();

        var st = document.createElement("style");
        st.id = "yt-v37-style";
        st.textContent =
            /* Modals z-index */
            "#smBackdrop { z-index: 99999 !important; }\n" +
            "#smCBackdrop { z-index: 100000 !important; }\n" +
            "#smBackdrop .sm-modal, #smCBackdrop .sm-confirm { position: relative; z-index: 100001 !important; }\n" +

            /* Eski chat pastidagi 2-chi YT tugmasini va chatdagi smayl/sovg'a tugmalarini yashirish */
            "#chat-yt-quick-btn,\n" +
            "#chat-gift-btn, #chat-smile-btn, #chat-emoji-btn,\n" +
            ".chat-gift-btn, .chat-smile-btn, .chat-emoji-btn,\n" +
            ".yt-v34-hidden-btn { display: none !important; }\n" +

            /* Tepadagi YT tugmasiga chiroyli YouTube dizayni */
            ".yt-pretty-top-btn {\n" +
            "  display: inline-flex !important; align-items: center !important; justify-content: center !important;\n" +
            "  gap: 4px !important; padding: 5px 10px !important; border-radius: 9999px !important;\n" +
            "  background: linear-gradient(135deg, #ff1e38 0%, #b91c1c 100%) !important;\n" +
            "  border: 1px solid rgba(255,255,255,0.45) !important;\n" +
            "  box-shadow: 0 3px 10px rgba(220,38,38,0.45) !important;\n" +
            "  color: #fff !important; font-size: 11px !important; font-weight: 800 !important;\n" +
            "  cursor: pointer !important;\n" +
            "}\n" +
            ".yt-pretty-top-btn:active { transform: scale(0.93) !important; }\n" +
            ".yt-pretty-top-btn svg { width: 18px; height: 18px; display: block; flex-shrink: 0; }\n" +

            /* === 10 ♥️ OGOHLANTIRISH / TASDIQLASH OYNASI === */
            "#yt-v33-confirm-bd {\n" +
            "  position: fixed; inset: 0; z-index: 100050; display: none;\n" +
            "  align-items: center; justify-content: center; padding: 16px;\n" +
            "  background: rgba(10, 6, 22, 0.78);\n" +
            "}\n" +
            "#yt-v33-confirm-bd.open { display: flex; }\n" +
            ".yt-v33-confirm-box {\n" +
            "  width: 100%; max-width: 340px; border-radius: 20px; overflow: hidden;\n" +
            "  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);\n" +
            "  border: 2px solid #84cc16; box-shadow: 0 20px 50px rgba(0,0,0,0.45);\n" +
            "  padding: 16px; text-align: center; font-family: inherit;\n" +
            "}\n" +
            ".yt-v33-confirm-badge {\n" +
            "  display: inline-flex; align-items: center; gap: 6px;\n" +
            "  background: #fef3c7; color: #b45309; border: 1px solid #fcd34d;\n" +
            "  padding: 5px 12px; border-radius: 9999px; font-size: 12px; font-weight: 800;\n" +
            "  margin-bottom: 10px;\n" +
            "}\n" +
            ".yt-v33-confirm-title {\n" +
            "  font-size: 17px; font-weight: 900; color: #111827; margin: 0 0 10px 0;\n" +
            "}\n" +
            ".yt-v33-confirm-thumb {\n" +
            "  width: 100%; height: 145px; object-fit: cover; border-radius: 12px;\n" +
            "  background: #111827; display: block; margin-bottom: 10px;\n" +
            "}\n" +
            ".yt-v33-confirm-song {\n" +
            "  font-size: 13px; font-weight: 700; color: #1f2937; margin-bottom: 6px;\n" +
            "  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;\n" +
            "}\n" +
            ".yt-v33-confirm-bal {\n" +
            "  font-size: 12px; font-weight: 700; color: #4b5563; margin-bottom: 14px;\n" +
            "}\n" +
            ".yt-v33-confirm-bal b { color: #dc2626; }\n" +
            ".yt-v33-confirm-actions { display: flex; gap: 10px; }\n" +
            ".yt-v33-btn-no {\n" +
            "  flex: 1; padding: 11px 10px; border-radius: 12px; border: 2px solid #cbd5e1;\n" +
            "  background: #ffffff; color: #334155; font-size: 13px; font-weight: 800; cursor: pointer;\n" +
            "}\n" +
            ".yt-v33-btn-yes {\n" +
            "  flex: 1.3; padding: 11px 10px; border-radius: 12px; border: 0;\n" +
            "  background: linear-gradient(135deg, #65a30d 0%, #4d7c0f 100%);\n" +
            "  color: #ffffff; font-size: 13px; font-weight: 800; cursor: pointer;\n" +
            "  box-shadow: 0 4px 12px rgba(77,124,15,0.35);\n" +
            "}\n" +

            /* === JONLI 60 SONIYA TAYMER OYNASI (COOLDOWN MODAL) === */
            "#yt-v36-cd-bd {\n" +
            "  position: fixed; inset: 0; z-index: 100060; display: none;\n" +
            "  align-items: center; justify-content: center; padding: 16px;\n" +
            "  background: rgba(10, 6, 22, 0.78);\n" +
            "}\n" +
            "#yt-v36-cd-bd.open { display: flex; }\n" +
            ".yt-v36-cd-box {\n" +
            "  width: 100%; max-width: 280px; border-radius: 20px; padding: 18px 16px;\n" +
            "  background: #ffffff; box-shadow: 0 20px 50px rgba(0,0,0,0.45);\n" +
            "  text-align: center; border: 2px solid #ef4444;\n" +
            "}\n" +
            ".yt-v36-cd-title { font-size: 15px; font-weight: 800; color: #111827; margin-bottom: 10px; }\n" +
            ".yt-v36-cd-num {\n" +
            "  font-size: 38px; font-weight: 900; color: #dc2626; line-height: 1;\n" +
            "  font-variant-numeric: tabular-nums; margin-bottom: 6px;\n" +
            "}\n" +
            ".yt-v36-cd-sub { font-size: 12px; font-weight: 600; color: #6b7280; margin-bottom: 14px; }\n" +
            ".yt-v36-cd-btn {\n" +
            "  width: 100%; padding: 10px; border-radius: 12px; border: 0;\n" +
            "  background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff;\n" +
            "  font-size: 13px; font-weight: 800; cursor: pointer;\n" +
            "}\n" +

            /* === OQ RAMKASIZ, LIPIRLAMAYDIGAN KLIP PLEYER (X1: 204x82 | X2: 282x128) === */
            "#klip-overlay-card {\n" +
            "  width: 204px !important;\n" +
            "  max-width: 60vw !important;\n" +
            "  height: 82px !important;\n" +
            "  min-height: 0 !important;\n" +
            "  max-height: 82px !important;\n" +
            "  padding: 0 !important;\n" +
            "  margin: 0 !important;\n" +
            "  top: 6px !important;\n" +
            "  right: 6px !important;\n" +
            "  bottom: auto !important;\n" +
            "  left: auto !important;\n" +
            "  border-radius: 14px 8px 8px 14px !important;\n" +
            "  background: transparent !important;\n" +
            "  border: 0 !important;\n" +
            "  box-shadow: 0 5px 16px rgba(0, 0, 0, 0.34) !important;\n" +
            "  overflow: visible !important;\n" +
            "  display: block !important;\n" +
            "  box-sizing: border-box !important;\n" +
            "  transform: translateZ(0) !important;\n" +
            "  will-change: auto !important;\n" +
            "}\n" +
            "#klip-overlay-card.yt-v37-x2 {\n" +
            "  width: 282px !important;\n" +
            "  max-width: 84vw !important;\n" +
            "  height: 128px !important;\n" +
            "  max-height: 128px !important;\n" +
            "}\n" +
            "#klip-overlay-card.hidden { display: none !important; }\n" +
            "#klip-overlay-card > *:not(#yt-v37-shell):not(#yt-v37-vol-pop) { display: none !important; }\n" +

            "#yt-v37-shell {\n" +
            "  position: relative; display: flex; flex-direction: row; align-items: stretch;\n" +
            "  width: 100%; height: 100%; border-radius: 14px 8px 8px 14px;\n" +
            "  overflow: hidden; background: #140f24;\n" +
            "}\n" +

            /* Chap qism: bosiladigan dumaloq avatar + kichik YT belgisi + jonli cooldown */
            ".yt-v37-avatar-col {\n" +
            "  width: 58px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;\n" +
            "  background: rgba(255,255,255,0.96); padding: 4px; box-sizing: border-box;\n" +
            "  cursor: pointer; position: relative;\n" +
            "}\n" +
            "#klip-overlay-card.yt-v37-x2 .yt-v37-avatar-col { width: 68px; }\n" +
            ".yt-v37-avatar-ring {\n" +
            "  position: relative; width: 48px; height: 48px; border-radius: 50%; padding: 2px;\n" +
            "  background: conic-gradient(#ef4444 0deg 110deg, #e5e7eb 110deg 360deg);\n" +
            "  display: flex; align-items: center; justify-content: center; box-sizing: border-box;\n" +
            "}\n" +
            "#klip-overlay-card.yt-v37-x2 .yt-v37-avatar-ring { width: 56px; height: 56px; }\n" +
            ".yt-v37-avatar-inner {\n" +
            "  width: 100%; height: 100%; border-radius: 50%; overflow: hidden;\n" +
            "  background: linear-gradient(135deg,#6366f1,#a855f7);\n" +
            "  display: flex; align-items: center; justify-content: center;\n" +
            "  color: #fff; font-size: 16px; font-weight: 800;\n" +
            "}\n" +
            ".yt-v37-avatar-inner img { width: 100%; height: 100%; object-fit: cover; display: block; }\n" +
            ".yt-v37-av-yt-badge {\n" +
            "  position: absolute; right: -2px; bottom: -2px; min-width: 19px; height: 14px; padding: 0 3px;\n" +
            "  border-radius: 4px; background: #dc2626; border: 1.5px solid #ffffff;\n" +
            "  display: flex; align-items: center; justify-content: center;\n" +
            "  box-shadow: 0 2px 5px rgba(0,0,0,0.28); pointer-events: none;\n" +
            "  color: #fff; font-size: 8px; font-weight: 900; line-height: 1;\n" +
            "}\n" +
            ".yt-v37-av-yt-badge svg { width: 8px; height: 8px; fill: #ffffff; display: block; }\n" +

            /* O'ng qism: video ramkani 100% egallaydi */
            ".yt-v37-video-col {\n" +
            "  position: relative; flex: 1; height: 100%; background: #140f24; overflow: hidden;\n" +
            "}\n" +
            ".yt-v37-video-col iframe.yt-live-frame {\n" +
            "  position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; background: #140f24;\n" +
            "}\n" +

            /* Video ustidagi bosish qatlami (pauza tugmasini chiqarish uchun) */
            ".yt-v37-tap-zone {\n" +
            "  position: absolute; inset: 0; z-index: 4; background: transparent; cursor: pointer;\n" +
            "}\n" +

            /* Video ichidagi markaziy Pauza/Play tugmasi */
            ".yt-v37-center-play {\n" +
            "  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);\n" +
            "  z-index: 6; width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.45);\n" +
            "  background: rgba(0, 0, 0, 0.58); color: #ffffff; font-size: 13px;\n" +
            "  display: flex; align-items: center; justify-content: center; cursor: pointer;\n" +
            "  opacity: 0; pointer-events: none;\n" +
            "}\n" +
            ".yt-v37-center-play.show {\n" +
            "  opacity: 1; pointer-events: auto;\n" +
            "}\n" +

            /* Video ichidagi burchak tugmalari: X (tepa-o'ng), X2 (pastki-o'ng), Ovoz (pastki-chap) */
            ".yt-v37-ov-btn {\n" +
            "  position: absolute; z-index: 8; border: 0; cursor: pointer;\n" +
            "  background: rgba(0, 0, 0, 0.58); color: #ffffff;\n" +
            "  display: inline-flex; align-items: center; justify-content: center;\n" +
            "  padding: 0; line-height: 1;\n" +
            "}\n" +
            ".yt-v37-ov-btn:active { transform: scale(0.92); }\n" +
            ".yt-v37-ov-close {\n" +
            "  top: 4px; right: 4px; width: 19px; height: 19px; border-radius: 50%; font-size: 13px; font-weight: 800;\n" +
            "}\n" +
            ".yt-v37-ov-x2 {\n" +
            "  bottom: 4px; right: 4px; height: 18px; padding: 0 5px; border-radius: 5px;\n" +
            "  font-size: 9px; font-weight: 900;\n" +
            "}\n" +
            ".yt-v37-ov-x2.active {\n" +
            "  background: #4f46e5;\n" +
            "}\n" +
            ".yt-v37-ov-vol {\n" +
            "  bottom: 4px; left: 4px; width: 21px; height: 21px; border-radius: 50%;\n" +
            "}\n" +

            /* Qalqib chiquvchi ixcham ovoz slayderi (faqat tugmani bosganda chiqadi) */
            "#yt-v37-vol-pop {\n" +
            "  position: absolute; top: calc(100% + 5px); right: 0; z-index: 80;\n" +
            "  display: none; align-items: center; gap: 6px;\n" +
            "  padding: 6px 10px; border-radius: 9999px;\n" +
            "  background: rgba(17, 24, 39, 0.94); border: 1px solid rgba(255,255,255,0.25);\n" +
            "  box-shadow: 0 6px 16px rgba(0,0,0,0.4);\n" +
            "}\n" +
            "#yt-v37-vol-pop.open { display: flex; }\n" +
            ".yt-v37-pop-mute {\n" +
            "  width: 22px; height: 22px; border: 0; background: transparent; color: #fff;\n" +
            "  display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;\n" +
            "}\n" +
            ".yt-v37-pop-slider {\n" +
            "  -webkit-appearance: none; appearance: none; width: 96px; height: 4px;\n" +
            "  border-radius: 9999px; background: rgba(255,255,255,0.32); outline: none; cursor: pointer;\n" +
            "}\n" +
            ".yt-v37-pop-slider::-webkit-slider-thumb {\n" +
            "  -webkit-appearance: none; appearance: none; width: 14px; height: 14px;\n" +
            "  border-radius: 50%; background: #ef4444; border: 2px solid #ffffff; cursor: pointer;\n" +
            "}\n" +

            /* === YOPILGANDA JOYIDA TURADIGAN YT IKONKA (DOCK TUGMA) === */
            "#yt-v37-dock-btn {\n" +
            "  position: absolute; top: 8px; right: 8px; z-index: 65;\n" +
            "  display: none; align-items: center; justify-content: center; gap: 4px;\n" +
            "  height: 32px; padding: 0 10px; border-radius: 9999px;\n" +
            "  background: linear-gradient(135deg, #ff1e38 0%, #b91c1c 100%);\n" +
            "  border: 1.5px solid rgba(255,255,255,0.85);\n" +
            "  box-shadow: 0 4px 14px rgba(220,38,38,0.48);\n" +
            "  color: #ffffff; font-size: 11px; font-weight: 900; cursor: pointer;\n" +
            "}\n" +
            "#yt-v37-dock-btn.show { display: inline-flex; }\n" +
            "#yt-v37-dock-btn svg { width: 16px; height: 16px; display: block; flex-shrink: 0; }\n" +

            /* Telegram WebView autoplay unlock qatlami */
            ".yt-tap-unlock {\n" +
            "  position: absolute; inset: 0; z-index: 7; display: flex; align-items: center; justify-content: center;\n" +
            "  background: rgba(15,10,30,0.45); color: #fff; font-size: 10px; font-weight: 800;\n" +
            "  border: 0; cursor: pointer;\n" +
            "}\n" +
            ".yt-tap-unlock span {\n" +
            "  background: linear-gradient(135deg,#dc2626,#991b1b); padding: 4px 9px; border-radius: 9999px;\n" +
            "  box-shadow: 0 3px 10px rgba(0,0,0,0.45); border: 1px solid rgba(254,202,202,0.6);\n" +
            "}\n";
        document.head.appendChild(st);
    }

    function loadStore(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function saveStore(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
        } catch (e) {}
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function decodeHtmlEntities(str) {
        if (!str) return "";
        var txt = document.createElement("textarea");
        txt.innerHTML = String(str);
        return txt.value;
    }


    function parseDurationToSec(durStr) {
        if (!durStr) return 0;
        if (typeof durStr === "number" && !isNaN(durStr) && durStr > 0) return Math.floor(durStr);
        var parts = String(durStr).trim().split(":").map(function (p) { return parseInt(p, 10) || 0; });
        if (parts.length === 2) return parts[0] * 60 + parts[1];
        if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
        return 0;
    }

    function clearAutoCloseTimer() {
        if (state.autoCloseTimer) {
            clearTimeout(state.autoCloseTimer);
            state.autoCloseTimer = null;
        }
    }

    function closeKlipCompletely() {
        clearAutoCloseTimer();
        toggleVolPopup(false);
        state.isPlaying = false;
        state.isMinimized = false;
        state.currentVideoId = null;
        state.currentTitle = "";
        state.currentAuthor = "";
        state.currentDurationSec = 0;

        var videoCol = document.getElementById("yt-v37-video-col");
        if (videoCol) {
            var oldFrame = videoCol.querySelector("iframe.yt-live-frame");
            if (oldFrame) oldFrame.remove();
            var oldTap = videoCol.querySelector(".yt-tap-unlock");
            if (oldTap) oldTap.remove();
        }

        var card = document.getElementById("klip-overlay-card");
        if (card) card.classList.add("hidden");

        var dock = ensureDockButton();
        dock.classList.remove("show");
        updateLiveCooldownUI();
    }

    function scheduleAutoClose(durationSec, elapsedSec) {
        clearAutoCloseTimer();
        var total = Math.floor(Number(durationSec) || 0);
        // Agar klip davomiyligi noma'lum bo'lsa, default 5 daqiqa (300s) dan keyin o'chsin
        if (total <= 0) total = 300;
        var elapsed = Math.max(0, Math.floor(Number(elapsedSec) || 0));
        var remainingMs = Math.max(1000, (total - elapsed + 2) * 1000);
        state.currentDurationSec = total;
        state.autoCloseTimer = setTimeout(function () {
            closeKlipCompletely();
        }, remainingMs);
    }

    function fetchDurationFromYtApi(videoId) {
        if (!YT_API_KEY || !videoId) return Promise.resolve(0);
        var url = "https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=" +
            encodeURIComponent(videoId) + "&key=" + encodeURIComponent(YT_API_KEY);
        return fetchWithTimeout(url, 4500).then(function (data) {
            var it = data && data.items && data.items[0];
            var iso = it && it.contentDetails && it.contentDetails.duration;
            if (!iso) return 0;
            var m = String(iso).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
            if (!m) return 0;
            var h = parseInt(m[1] || "0", 10);
            var min = parseInt(m[2] || "0", 10);
            var s = parseInt(m[3] || "0", 10);
            return h * 3600 + min * 60 + s;
        }).catch(function () { return 0; });
    }

    function formatDuration(sec) {
        sec = Number(sec);
        if (!sec || isNaN(sec) || sec <= 0) return "";
        var m = Math.floor(sec / 60);
        var s = Math.floor(sec % 60);
        return m + ":" + (s < 10 ? "0" : "") + s;
    }

    function extractYoutubeId(text) {
        if (!text) return null;
        var s = String(text).trim();
        if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
        var m = s.match(/(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        return m ? m[1] : null;
    }

    function getActiveTableNum() {
        var gs = getGameState();
        if (gs && Number(gs.activeTable) > 0) {
            return Number(gs.activeTable);
        }
        return 1;
    }

    function getMySenderName() {
        var me = getCurrentUserObj();
        if (me && me.name) return me.name;
        if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
            return window.Telegram.WebApp.initDataUnsafe.user.first_name || "O'yinchi";
        }
        return "Men";
    }

    function getMySenderPid() {
        var me = getCurrentUserObj();
        if (me && Number(me.pid) > 0) return Number(me.pid);
        return 0;
    }

    function getCurrentBonBalance() {
        var me = getCurrentUserObj();
        if (me && typeof me.hearts !== "undefined") {
            return Number(me.hearts) || 0;
        }
        return 0;
    }

    function deductBonForClip(amount) {
        var me = getCurrentUserObj();
        if (!me) {
            return { ok: false, balance: 0, msg: "Foydalanuvchi ma'lumotlari topilmadi!" };
        }
        var current = Number(me.hearts) || 0;
        if (current < amount) {
            return {
                ok: false,
                balance: current,
                msg: "Klip qo'yish uchun " + amount + " ♥️ kerak! Sizda: " + current + " ♥️."
            };
        }
        var next = current - amount;
        me.hearts = next;

        try {
            if (typeof saveState === "function") saveState();
            else if (typeof window.saveState === "function") window.saveState();
        } catch (e) {}

        try {
            if (typeof updateHeader === "function") updateHeader();
            else if (typeof window.updateHeader === "function") window.updateHeader();
            else if (typeof renderHeader === "function") renderHeader();
            else if (typeof window.renderHeader === "function") window.renderHeader();
            else if (typeof updateBalanceUI === "function") updateBalanceUI();
            else if (typeof window.updateBalanceUI === "function") window.updateBalanceUI();
            else if (typeof renderUI === "function") renderUI();
            else if (typeof window.renderUI === "function") window.renderUI();
        } catch (e) {}

        try {
            var syncFn = (typeof window.syncProfilePatch === "function" && window.syncProfilePatch) ||
                         (window.ONLINE && typeof window.ONLINE.syncProfilePatch === "function" && window.ONLINE.syncProfilePatch) ||
                         null;
            if (syncFn) {
                syncFn({ hearts: next });
            }
        } catch (e) {
            console.warn("Balans sync xatosi:", e);
        }

        return { ok: true, balance: next };
    }

    function showAlert(msg) {
        if (window.Telegram && window.Telegram.WebApp && typeof window.Telegram.WebApp.showAlert === "function") {
            try {
                window.Telegram.WebApp.showAlert(msg);
                return;
            } catch (e) {}
        }
        alert(msg);
    }

    /* === JONLI 60 SONIYA TAYMER OYNASI === */
    function ensureCooldownModal() {
        var bd = document.getElementById("yt-v36-cd-bd");
        if (bd) return bd;
        bd = document.createElement("div");
        bd.id = "yt-v36-cd-bd";
        bd.innerHTML =
            '<div class="yt-v36-cd-box" role="dialog" aria-modal="true">' +
                '<div class="yt-v36-cd-title">⏳ Kutish vaqti</div>' +
                '<div class="yt-v36-cd-num" id="yt-v36-cd-num">60s</div>' +
                '<div class="yt-v36-cd-sub">Keyingi klipni shu vaqtdan keyin qo\'yishingiz mumkin.</div>' +
                '<button type="button" class="yt-v36-cd-btn" id="yt-v36-cd-ok">Yopish</button>' +
            '</div>';
        document.body.appendChild(bd);
        bd.onclick = function (e) {
            if (e.target === bd) closeCooldownModal();
        };
        document.getElementById("yt-v36-cd-ok").onclick = closeCooldownModal;
        return bd;
    }

    function closeCooldownModal() {
        var bd = document.getElementById("yt-v36-cd-bd");
        if (bd) bd.classList.remove("open");
    }

    function showCooldownModal() {
        injectStyles();
        var bd = ensureCooldownModal();
        bd.classList.add("open");
        updateLiveCooldownUI();
    }

    function updateLiveCooldownUI() {
        var rem = getCooldownRemainingSec();

        var numEl = document.getElementById("yt-v36-cd-num");
        if (numEl) {
            numEl.textContent = rem > 0 ? (rem + "s") : "Tayyor!";
        }
        if (rem <= 0) {
            closeCooldownModal();
        }

        var badge = document.getElementById("yt-v37-av-badge");
        if (badge) {
            if (rem > 0) {
                badge.textContent = rem + "s";
            } else {
                badge.innerHTML = '<svg viewBox="0 0 10 10"><polygon points="2.5,1.5 8.5,5 2.5,8.5"/></svg>';
            }
        }

        var dockSpan = document.querySelector("#yt-v37-dock-btn span");
        if (dockSpan) {
            dockSpan.textContent = rem > 0 ? (rem + "s") : "YT";
        }
    }

    function startCooldownTicker() {
        if (state.cooldownInterval) return;
        state.cooldownInterval = setInterval(updateLiveCooldownUI, 500);
    }

    function rememberEventId(eid) {
        if (!eid) return true;
        if (state.seenEventIds.has(eid)) return false;
        state.seenEventIds.add(eid);
        if (state.seenEventIds.size > 200) {
            var first = state.seenEventIds.values().next().value;
            state.seenEventIds.delete(first);
        }
        return true;
    }

    function fetchWithTimeout(url, ms) {
        var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms || 5500) : null;
        return fetch(url, ctrl ? { signal: ctrl.signal } : {})
            .then(function (r) {
                if (timer) clearTimeout(timer);
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.json();
            })
            .catch(function (err) {
                if (timer) clearTimeout(timer);
                throw err;
            });
    }

    function searchYouTubeApi(query) {
        if (!YT_API_KEY) return Promise.reject(new Error("No API key"));
        var url = "https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&q=" +
            encodeURIComponent(query) + "&key=" + encodeURIComponent(YT_API_KEY);
        return fetchWithTimeout(url, 6000).then(function (data) {
            if (!data || !Array.isArray(data.items)) throw new Error("Bad YT API response");
            return data.items
                .filter(function (it) { return it.id && it.id.videoId; })
                .map(function (it) {
                    return {
                        id: it.id.videoId,
                        title: decodeHtmlEntities((it.snippet && it.snippet.title) || "YouTube Video"),
                        author: decodeHtmlEntities((it.snippet && it.snippet.channelTitle) || ""),
                        duration: ""
                    };
                });
        });
    }

    function searchPiped(query) {
        var idx = 0;
        function tryNext() {
            if (idx >= PIPED_INSTANCES.length) return Promise.reject(new Error("All Piped failed"));
            var base = PIPED_INSTANCES[idx++];
            var url = base + "/search?q=" + encodeURIComponent(query) + "&filter=music_videos";
            return fetchWithTimeout(url, 5000).then(function (data) {
                var list = (data && data.items) || [];
                var out = [];
                for (var i = 0; i < list.length; i++) {
                    var it = list[i];
                    if (it.type && it.type !== "stream") continue;
                    var id = extractYoutubeId(it.url || "");
                    if (!id) continue;
                    out.push({
                        id: id,
                        title: decodeHtmlEntities(it.title || "YouTube Video"),
                        author: decodeHtmlEntities(it.uploaderName || ""),
                        duration: formatDuration(it.duration)
                    });
                }
                if (out.length === 0) throw new Error("Empty Piped result");
                return out;
            }).catch(tryNext);
        }
        return tryNext();
    }

    function searchInvidious(query) {
        var idx = 0;
        function tryNext() {
            if (idx >= INVIDIOUS_INSTANCES.length) return Promise.reject(new Error("All Invidious failed"));
            var base = INVIDIOUS_INSTANCES[idx++];
            var url = base + "/api/v1/search?type=video&q=" + encodeURIComponent(query);
            return fetchWithTimeout(url, 5000).then(function (data) {
                if (!Array.isArray(data) || data.length === 0) throw new Error("Empty Invidious result");
                var out = [];
                for (var i = 0; i < data.length; i++) {
                    var it = data[i];
                    if (!it.videoId) continue;
                    out.push({
                        id: it.videoId,
                        title: decodeHtmlEntities(it.title || "YouTube Video"),
                        author: decodeHtmlEntities(it.author || ""),
                        duration: formatDuration(it.lengthSeconds)
                    });
                }
                if (out.length === 0) throw new Error("Empty Invidious videos");
                return out;
            }).catch(tryNext);
        }
        return tryNext();
    }

    function smartSearch(query) {
        var directId = extractYoutubeId(query);
        if (directId) {
            return Promise.resolve([{
                id: directId,
                title: "YouTube klip (" + directId + ")",
                author: "Havola orqali",
                duration: ""
            }]);
        }
        return searchYouTubeApi(query)
            .catch(function () { return searchPiped(query); })
            .catch(function () { return searchInvidious(query); });
    }

    function isFav(id) {
        return state.favorites.some(function (x) { return x.id === id; });
    }

    function toggleFav(item, ev) {
        if (ev) ev.stopPropagation();
        var i = state.favorites.findIndex(function (x) { return x.id === item.id; });
        if (i >= 0) {
            state.favorites.splice(i, 1);
        } else {
            state.favorites.unshift(item);
            if (state.favorites.length > 50) state.favorites.pop();
        }
        saveStore("shisha_yt_favs", state.favorites);
        renderGrid(state.tab === "favorites" ? state.favorites : state.items);
    }

    function renderGrid(list) {
        var grid = document.getElementById("smGrid");
        var empty = document.getElementById("smEmpty");
        if (!grid) return;
        grid.innerHTML = "";

        if (!list || list.length === 0) {
            if (empty) {
                empty.style.display = "block";
                empty.textContent = state.tab === "search"
                    ? "Klip topilmadi. Boshqa nom yozing yoki YouTube havola (link) tashlang."
                    : "Ro'yxat bo'sh";
            }
            return;
        }
        if (empty) empty.style.display = "none";

        list.forEach(function (item) {
            var card = document.createElement("div");
            card.className = "sm-card";
            var thumb = "https://i.ytimg.com/vi/" + encodeURIComponent(item.id) + "/hqdefault.jpg";
            var favClass = isFav(item.id) ? "sm-star on" : "sm-star";

            card.innerHTML =
                '<div class="sm-thumb">' +
                    '<img src="' + thumb + '" alt="" loading="lazy">' +
                    '<button type="button" class="' + favClass + '" title="Sevimlilarga">★</button>' +
                    (item.duration ? '<span class="sm-dur">' + escapeHtml(item.duration) + '</span>' : '') +
                '</div>' +
                '<div class="sm-ctitle">' + escapeHtml(item.title) + '</div>';

            var starBtn = card.querySelector(".sm-star");
            if (starBtn) {
                starBtn.onclick = function (e) { toggleFav(item, e); };
            }
            card.onclick = function () { openYtConfirm(item); };
            grid.appendChild(card);
        });
    }

    function hideChatGiftAndSmileButtons() {
        var btns = document.querySelectorAll("button, a, div[role='button']");
        var winH = window.innerHeight || 800;
        var winW = window.innerWidth || 400;

        for (var i = 0; i < btns.length; i++) {
            var el = btns[i];
            if (el.classList.contains("yt-v34-hidden-btn")) continue;
            if (el.closest("#smBackdrop") || el.closest("#yt-v33-confirm-bd") || el.closest("#yt-v36-cd-bd") || el.closest("#klip-overlay-card") || el.id === "yt-v37-dock-btn") continue;

            var txt = (el.textContent || "").trim();
            var oc = (el.getAttribute("onclick") || "").toLowerCase();
            var id = (el.id || "").toLowerCase();
            var cls = (typeof el.className === "string" ? el.className : "").toLowerCase();

            var isGiftOrSmileAction =
                id.indexOf("chat-gift") >= 0 || id.indexOf("chat-smile") >= 0 || id.indexOf("chat-emoji") >= 0 ||
                cls.indexOf("chat-gift") >= 0 || cls.indexOf("chat-smile") >= 0 || cls.indexOf("chat-emoji") >= 0 ||
                ((oc.indexOf("opengift") >= 0 || oc.indexOf("opensmile") >= 0 || oc.indexOf("openemoji") >= 0 || oc.indexOf("togglesmile") >= 0 || oc.indexOf("toggleemoji") >= 0) &&
                 !el.closest("header") && !el.closest("nav"));

            var isGiftOrSmileEmoji =
                txt === "🎁" || txt === "😊" || txt === "😄" || txt === "😃" || txt === "😀" || txt === "☺️" || txt === "🙂";

            if (isGiftOrSmileAction || isGiftOrSmileEmoji) {
                var r = el.getBoundingClientRect();
                if (r.width > 0 && r.width <= 72 && r.height <= 72 && r.top > winH * 0.45 && r.right > winW * 0.65) {
                    el.classList.add("yt-v34-hidden-btn");
                    el.style.setProperty("display", "none", "important");
                } else if (isGiftOrSmileAction) {
                    el.classList.add("yt-v34-hidden-btn");
                    el.style.setProperty("display", "none", "important");
                }
            }
        }
    }

    // === 10 ♥️ OGOHLANTIRISH OYNASI ===
    function ensureCustomConfirmModal() {
        var bd = document.getElementById("yt-v33-confirm-bd");
        if (bd) return bd;

        bd = document.createElement("div");
        bd.id = "yt-v33-confirm-bd";
        bd.innerHTML =
            '<div class="yt-v33-confirm-box" role="dialog" aria-modal="true">' +
                '<div class="yt-v33-confirm-badge">⚠️ Ogohlantirish</div>' +
                '<h3 class="yt-v33-confirm-title">' + KLIP_PRICE_BON + ' ♥️ ga qo\'yasizmi?</h3>' +
                '<img id="yt-v33-c-img" class="yt-v33-confirm-thumb" src="" alt="">' +
                '<div id="yt-v33-c-song" class="yt-v33-confirm-song"></div>' +
                '<div id="yt-v33-c-bal" class="yt-v33-confirm-bal"></div>' +
                '<div class="yt-v33-confirm-actions">' +
                    '<button type="button" id="yt-v33-c-no" class="yt-v33-btn-no">Yo\'q</button>' +
                    '<button type="button" id="yt-v33-c-yes" class="yt-v33-btn-yes">Ha, qo\'yish (' + KLIP_PRICE_BON + ' ♥️)</button>' +
                '</div>' +
            '</div>';

        document.body.appendChild(bd);

        bd.onclick = function (e) {
            if (e.target === bd) closeYtConfirm();
        };
        document.getElementById("yt-v33-c-no").onclick = function () {
            closeYtConfirm();
        };
        document.getElementById("yt-v33-c-yes").onclick = function () {
            confirmPutYtMusic();
        };
        return bd;
    }

    function openYtConfirm(item) {
        injectStyles();

        state.pendingItem = item;
        var bd = ensureCustomConfirmModal();
        var img = document.getElementById("yt-v33-c-img");
        var song = document.getElementById("yt-v33-c-song");
        var balEl = document.getElementById("yt-v33-c-bal");
        var yesBtn = document.getElementById("yt-v33-c-yes");

        var titleEl = bd.querySelector(".yt-v33-confirm-title");
        if (titleEl) titleEl.textContent = KLIP_PRICE_BON + " ♥️ ga qo'yasizmi?";
        if (img) img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(item.id) + "/hqdefault.jpg";
        if (song) song.textContent = (item.title || "YouTube klip") + (item.author ? " — " + item.author : "");

        var bal = getCurrentBonBalance();
        if (balEl) {
            if (bal < KLIP_PRICE_BON) {
                balEl.innerHTML = 'Sizda: <b>' + bal + ' ♥️</b> (yetarli emas!)';
            } else {
                balEl.innerHTML = 'Narxi: <b>' + KLIP_PRICE_BON + ' ♥️</b> • Sizda: ' + bal + ' ♥️';
            }
        }
        if (yesBtn) {
            yesBtn.textContent = "Ha, qo'yish (" + KLIP_PRICE_BON + " ♥️)";
        }

        var oldCb = document.getElementById("smCBackdrop");
        if (oldCb) oldCb.classList.remove("open");

        bd.classList.add("open");
    }

    function closeYtConfirm() {
        var bd = document.getElementById("yt-v33-confirm-bd");
        if (bd) bd.classList.remove("open");
        var oldCb = document.getElementById("smCBackdrop");
        if (oldCb) oldCb.classList.remove("open");
        state.pendingItem = null;
    }

    function postClipToChat(item, senderName) {
        var chatList = document.getElementById("chat-list");
        if (!chatList) return;
        var sender = senderName || getMySenderName();
        var row = document.createElement("div");
        row.className = "chat-row-card chat-row-sys";
        row.innerHTML =
            '<div class="w-8 h-8 rounded-full bg-rose-500/30 flex items-center justify-center text-sm flex-shrink-0">🎵</div>' +
            '<div class="chat-row-divider"></div>' +
            '<div class="chat-row-body">' +
                '<span class="font-extrabold text-pink-200">' + escapeHtml(sender) + ':</span> ' +
                '<span class="text-white">YouTube klip qo\'ydi (' + KLIP_PRICE_BON + ' ♥️) — ' + escapeHtml(item.title || "Klip") + '</span>' +
            '</div>';
        chatList.appendChild(row);
        chatList.scrollTop = chatList.scrollHeight;
    }

    function buildEmbedUrl(videoId, startSec) {
        var s = Math.max(0, Math.floor(Number(startSec) || 0));
        var origin = "";
        try {
            if (window.location && window.location.origin && /^https?:\/\//i.test(window.location.origin)) {
                origin = "&origin=" + encodeURIComponent(window.location.origin);
            }
        } catch (e) {}
        return "https://www.youtube.com/embed/" + encodeURIComponent(videoId) +
            "?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&controls=0&iv_load_policy=3" +
            origin +
            (s > 2 ? "&start=" + s : "");
    }

    function sendYtListeningHandshake() {
        var frame = document.querySelector("#yt-v37-video-col iframe.yt-live-frame");
        if (!frame || !frame.contentWindow) return;
        try {
            frame.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*");
        } catch (e) {}
    }

    function sendYtCommand(funcName, args) {
        var frame = document.querySelector("#yt-v37-video-col iframe.yt-live-frame");
        if (!frame || !frame.contentWindow) return;
        try {
            frame.contentWindow.postMessage(JSON.stringify({
                event: "command",
                func: funcName,
                args: args || []
            }), "*");
        } catch (e) {}
    }

    function getSpeakerSvg(muted, size) {
        var sz = size || 12;
        if (muted) {
            return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M11 5L6 9H2v6h4l5 4V5z" fill="#fff" stroke="#fff"/>' +
                '<line x1="22" y1="9" x2="16" y2="15" stroke="#ef4444"/>' +
                '<line x1="16" y1="9" x2="22" y2="15" stroke="#ef4444"/>' +
                '</svg>';
        }
        return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M11 5L6 9H2v6h4l5 4V5z" fill="#fff" stroke="#fff"/>' +
            '<path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="#fff"/>' +
            '</svg>';
    }

    function ensureDockButton() {
        var card = document.getElementById("klip-overlay-card");
        var parent = (card && card.parentElement) ? card.parentElement : document.body;
        var dock = document.getElementById("yt-v37-dock-btn");
        if (dock) {
            if (dock.parentElement !== parent) parent.appendChild(dock);
            return dock;
        }
        var old36 = document.getElementById("yt-v36-dock-btn");
        if (old36) old36.remove();

        dock = document.createElement("button");
        dock.id = "yt-v37-dock-btn";
        dock.type = "button";
        dock.title = "YouTube klip";
        dock.innerHTML =
            '<svg viewBox="0 0 24 24" aria-hidden="true">' +
                '<rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#ffffff"/>' +
                '<polygon points="10,8.5 16.5,12 10,15.5" fill="#dc2626"/>' +
            '</svg>' +
            '<span>YT</span>';
        dock.onclick = function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (state.currentVideoId) {
                restoreKlipFromDock();
            } else {
                openYtMusicModal("search");
            }
        };
        parent.appendChild(dock);
        return dock;
    }

    function flashCenterPlayButton(keepVisible) {
        var btn = document.getElementById("yt-v37-center-play");
        if (!btn) return;
        btn.textContent = state.isPlaying ? "⏸" : "▶";
        btn.classList.add("show");
        clearTimeout(state.pauseFadeTimer);
        if (!keepVisible && state.isPlaying) {
            state.pauseFadeTimer = setTimeout(function () {
                btn.classList.remove("show");
            }, 2200);
        }
    }

    function toggleVolPopup(forceState) {
        var pop = document.getElementById("yt-v37-vol-pop");
        if (!pop) return;
        state.volPopupOpen = typeof forceState === "boolean" ? forceState : !state.volPopupOpen;
        pop.classList.toggle("open", state.volPopupOpen);
    }

    function ensurePlayerShell() {
        var card = document.getElementById("klip-overlay-card");
        if (!card) return null;

        ["yt-v32-shell", "yt-v34-shell", "yt-v35-shell", "yt-v36-shell", "yt-v36-vol-pop"].forEach(function (id) {
            var old = document.getElementById(id);
            if (old) old.remove();
        });

        var shell = document.getElementById("yt-v37-shell");
        if (shell) return shell;

        shell = document.createElement("div");
        shell.id = "yt-v37-shell";
        shell.innerHTML =
            '<div class="yt-v37-avatar-col" id="yt-v37-avatar-col" title="YouTube klip qo\'yish">' +
                '<div class="yt-v37-avatar-ring">' +
                    '<div class="yt-v37-avatar-inner" id="yt-v37-avatar">♪</div>' +
                    '<span class="yt-v37-av-yt-badge" id="yt-v37-av-badge" aria-hidden="true">' +
                        '<svg viewBox="0 0 10 10"><polygon points="2.5,1.5 8.5,5 2.5,8.5"/></svg>' +
                    '</span>' +
                '</div>' +
            '</div>' +
            '<div class="yt-v37-video-col" id="yt-v37-video-col">' +
                '<div class="yt-v37-tap-zone" id="yt-v37-tap-zone"></div>' +
                '<button type="button" class="yt-v37-center-play" id="yt-v37-center-play" title="Pauza/Davom">⏸</button>' +
                '<button type="button" class="yt-v37-ov-btn yt-v37-ov-close" id="yt-v37-close-btn" title="Yig\'ish">×</button>' +
                '<button type="button" class="yt-v37-ov-btn yt-v37-ov-vol" id="yt-v37-vol-btn" title="Ovoz">' + getSpeakerSvg(false, 12) + '</button>' +
                '<button type="button" class="yt-v37-ov-btn yt-v37-ov-x2" id="yt-v37-x2-btn" title="O\'lcham (X1 / X2)">X2</button>' +
            '</div>';

        card.appendChild(shell);

        var pop = document.getElementById("yt-v37-vol-pop");
        if (!pop) {
            pop = document.createElement("div");
            pop.id = "yt-v37-vol-pop";
            pop.innerHTML =
                '<button type="button" class="yt-v37-pop-mute" id="yt-v37-pop-mute" title="Ovoz o\'chirish/yoqish">' + getSpeakerSvg(false, 14) + '</button>' +
                '<input type="range" class="yt-v37-pop-slider" id="yt-v37-vol-slider" min="0" max="100" value="85">';
            card.appendChild(pop);
        }

        document.getElementById("yt-v37-avatar-col").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup(false);
            openYtMusicModal("search");
        };

        document.getElementById("yt-v37-tap-zone").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup(false);
            flashCenterPlayButton(!state.isPlaying);
        };

        document.getElementById("yt-v37-center-play").onclick = function (e) {
            e.stopPropagation();
            toggleKlip();
        };

        document.getElementById("yt-v37-vol-btn").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup();
        };

        document.getElementById("yt-v37-pop-mute").onclick = function (e) {
            e.stopPropagation();
            state.isMuted = !state.isMuted;
            this.innerHTML = getSpeakerSvg(state.isMuted, 14);
            var vb = document.getElementById("yt-v37-vol-btn");
            if (vb) vb.innerHTML = getSpeakerSvg(state.isMuted, 12);
            sendYtListeningHandshake();
            if (state.isMuted) {
                sendYtCommand("mute");
            } else {
                sendYtCommand("unMute");
                sendYtCommand("setVolume", [state.volume]);
            }
        };

        document.getElementById("yt-v37-vol-slider").oninput = function (e) {
            e.stopPropagation();
            var val = Number(this.value) || 0;
            state.volume = val;
            state.isMuted = (val === 0);
            sendYtListeningHandshake();
            if (state.isMuted) {
                sendYtCommand("mute");
            } else {
                sendYtCommand("unMute");
                sendYtCommand("setVolume", [val]);
            }
            var pm = document.getElementById("yt-v37-pop-mute");
            if (pm) pm.innerHTML = getSpeakerSvg(state.isMuted, 14);
            var vb = document.getElementById("yt-v37-vol-btn");
            if (vb) vb.innerHTML = getSpeakerSvg(state.isMuted, 12);
        };

        document.getElementById("yt-v37-x2-btn").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup(false);
            cycleKlipZoom();
        };

        document.getElementById("yt-v37-close-btn").onclick = function (e) {
            e.stopPropagation();
            toggleVolPopup(false);
            minimizeKlipToDock();
        };

        if (!window._ytV37DocClickBound) {
            window._ytV37DocClickBound = true;
            document.addEventListener("click", function (ev) {
                if (!state.volPopupOpen) return;
                if (ev.target && (ev.target.closest("#yt-v37-vol-pop") || ev.target.closest("#yt-v37-vol-btn"))) return;
                toggleVolPopup(false);
            });
        }

        return shell;
    }

    function updateShellAvatar(senderName, avatarUrl) {
        var box = document.getElementById("yt-v37-avatar");
        if (!box) return;
        if (avatarUrl) {
            box.innerHTML = '<img src="' + escapeHtml(avatarUrl) + '" alt="" onerror="this.remove();">';
            return;
        }
        var letter = (String(senderName || "♪").trim().charAt(0) || "♪").toUpperCase();
        box.textContent = letter;
    }

    function mountIframe(videoCol, videoId, startSec) {
        var oldFrame = videoCol.querySelector("iframe.yt-live-frame");
        if (oldFrame && oldFrame.getAttribute("data-vid") === String(videoId)) {
            sendYtListeningHandshake();
            sendYtCommand("playVideo");
            return;
        }
        if (oldFrame) oldFrame.remove();

        var iframe = document.createElement("iframe");
        iframe.className = "yt-live-frame";
        iframe.setAttribute("data-vid", String(videoId));
        iframe.src = buildEmbedUrl(videoId, startSec);
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;
        iframe.onload = function () {
            setTimeout(function () {
                sendYtListeningHandshake();
                sendYtCommand("setVolume", [state.volume]);
                if (state.isMuted) sendYtCommand("mute");
            }, 400);
        };
        videoCol.insertBefore(iframe, videoCol.firstChild);
    }

    function applyZoomUi() {
        var card = document.getElementById("klip-overlay-card");
        var btn = document.getElementById("yt-v37-x2-btn");
        if (card) {
            card.classList.remove("zoom-2x", "zoom-3x", "yt-v35-x2", "yt-v36-x2");
            card.classList.toggle("yt-v37-x2", !!state.isX2);
        }
        if (btn) {
            btn.classList.toggle("active", !!state.isX2);
            btn.textContent = state.isX2 ? "X1" : "X2";
        }
    }

    function playClipOnOverlay(item, senderName, opts) {
        if (!item || !item.id) return;
        opts = opts || {};
        var sender = senderName || getMySenderName();
        var avatar = opts.avatar || "";
        var startSec = Math.max(0, Math.floor(Number(opts.startSec) || 0));

        state.currentVideoId = item.id;
        state.currentTitle = item.title || "";
        state.currentAuthor = item.author || "";
        state.currentSender = sender;
        state.currentSenderAvatar = avatar;
        state.currentStartedAt = opts.startedAt || (Date.now() - startSec * 1000);
        if (state.currentStartedAt > state.lastClipAt) {
            state.lastClipAt = state.currentStartedAt;
        }
        state.isPlaying = true;
        state.isMinimized = false;

        var card = document.getElementById("klip-overlay-card");
        if (!card) return;
        ensurePlayerShell();
        applyZoomUi();
        card.classList.remove("hidden");

        var dock = ensureDockButton();
        dock.classList.remove("show");

        hideChatGiftAndSmileButtons();
        updateShellAvatar(sender, avatar);
        updateLiveCooldownUI();

        var videoCol = document.getElementById("yt-v37-video-col");
        if (videoCol) {
            mountIframe(videoCol, item.id, startSec);

            var oldTap = videoCol.querySelector(".yt-tap-unlock");
            if (oldTap) oldTap.remove();

            if (opts.needTap) {
                var tapBtn = document.createElement("button");
                tapBtn.type = "button";
                tapBtn.className = "yt-tap-unlock";
                tapBtn.innerHTML = "<span>▶ Yoqish</span>";
                tapBtn.onclick = function (e) {
                    e.stopPropagation();
                    tapBtn.remove();
                    sendYtListeningHandshake();
                    sendYtCommand("playVideo");
                    sendYtCommand("setVolume", [state.volume]);
                    if (state.isMuted) sendYtCommand("mute");
                };
                videoCol.appendChild(tapBtn);
            }
        }

        var cp = document.getElementById("yt-v37-center-play");
        if (cp) {
            cp.textContent = "⏸";
            cp.classList.remove("show");
        }

        // Pauza bosilgan bo'lsa ham klip o'z vaqti tugaganda ekrandan avtomatik o'chadi!
        var durSec = parseDurationToSec(item.duration || opts.duration || 0);
        if (durSec > 0) {
            scheduleAutoClose(durSec, startSec);
        } else {
            scheduleAutoClose(300, startSec);
            var vidSnapshot = item.id;
            fetchDurationFromYtApi(item.id).then(function (apiSec) {
                if (apiSec > 0 && state.currentVideoId === vidSnapshot) {
                    var elapNow = Math.max(0, Math.floor((Date.now() - state.currentStartedAt) / 1000));
                    scheduleAutoClose(apiSec, elapNow);
                }
            });
        }
    }

    function upgradeTopYtButton() {
        injectStyles();

        var oldBottom = document.getElementById("chat-yt-quick-btn");
        if (oldBottom) oldBottom.remove();

        var btns = document.querySelectorAll("button");
        for (var i = 0; i < btns.length; i++) {
            var b = btns[i];
            if (b.id === "chat-yt-quick-btn" || b.id === "yt-v37-dock-btn" || b.classList.contains("yt-pretty-top-btn")) continue;
            var txt = (b.textContent || "").trim().toUpperCase();
            var oc = b.getAttribute("onclick") || "";
            if (txt === "YT" || txt === "▶ YT" || txt === "▸ YT" || txt === "► YT" || oc.indexOf("openYtMusicModal") >= 0) {
                b.classList.add("yt-pretty-top-btn");
                b.innerHTML =
                    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
                        '<rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#ffffff"/>' +
                        '<polygon points="10,8.5 16.5,12 10,15.5" fill="#dc2626"/>' +
                    '</svg>' +
                    '<span>YT</span>';
                b.title = "YouTube klip qidirish (" + KLIP_PRICE_BON + " ♥️)";
                b.onclick = function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    openYtMusicModal("search");
                };
            }
        }
    }

    function handleIncomingYtClip(payload, isLateSync) {
        if (!payload || !payload.id) return;
        var myTable = getActiveTableNum();
        if (payload.tableNum && Number(payload.tableNum) !== myTable) return;

        if (isLateSync && state.isPlaying && state.currentVideoId === String(payload.id)) return;

        var eid = payload.eventId || (payload.id + "_" + (payload.ts || ""));
        if (!isLateSync && !rememberEventId(eid)) return;

        var startedAt = Number(payload.startedAt || payload.ts || Date.now());
        if (startedAt > state.lastClipAt) state.lastClipAt = startedAt;
        var elapsedSec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));

        var item = {
            id: String(payload.id),
            title: String(payload.title || "YouTube Video"),
            author: String(payload.author || ""),
            duration: String(payload.duration || "")
        };
        var sender = String(payload.sender || "O'yinchi");
        var avatar = String(payload.avatar || "");

        playClipOnOverlay(item, sender, {
            avatar: avatar,
            duration: item.duration || "",
            startSec: elapsedSec,
            startedAt: startedAt,
            needTap: true
        });

        if (!isLateSync) {
            postClipToChat(item, sender);
        }
    }

    function sendActiveClipReply(targetTable) {
        if (!state.currentVideoId) return;
        var tNum = getActiveTableNum();
        if (targetTable && Number(targetTable) !== tNum) return;

        var ch = ensureSupabaseYtChannel();
        if (!ch || typeof ch.send !== "function") return;

        var payload = {
            eventId: "sync_" + state.currentVideoId + "_" + state.currentStartedAt,
            id: state.currentVideoId,
            title: state.currentTitle || "YouTube Video",
            author: state.currentAuthor || "",
            duration: state.currentDurationSec || "",
            sender: state.currentSender || "O'yinchi",
            avatar: state.currentSenderAvatar || "",
            tableNum: tNum,
            startedAt: state.currentStartedAt || Date.now(),
            ts: Date.now(),
            isSync: true
        };

        try {
            ch.send({ type: "broadcast", event: "yt_klip_sync", payload: payload });
        } catch (e) {}
    }

    function askActiveClipFromTable() {
        var ch = state.ytChannel;
        if (!ch || typeof ch.send !== "function") return;
        try {
            ch.send({
                type: "broadcast",
                event: "yt_klip_ask",
                payload: {
                    tableNum: getActiveTableNum(),
                    pid: getMySenderPid(),
                    ts: Date.now()
                }
            });
        } catch (e) {}
    }

    function ensureSupabaseYtChannel() {
        var sb = window.sb;
        if (!sb || typeof sb.channel !== "function") return null;
        var tNum = getActiveTableNum();
        if (state.ytChannel && state.ytChannelTable === tNum) return state.ytChannel;

        if (state.ytChannel) {
            try {
                if (typeof sb.removeChannel === "function") sb.removeChannel(state.ytChannel);
                else if (typeof state.ytChannel.unsubscribe === "function") state.ytChannel.unsubscribe();
            } catch (e) {}
            state.ytChannel = null;
        }

        state.ytChannelTable = tNum;
        try {
            var ch = sb.channel("shisha_yt_table_" + tNum, {
                config: { broadcast: { self: false, ack: false } }
            });
            ch.on("broadcast", { event: "yt_klip" }, function (msg) {
                var data = (msg && msg.payload) ? msg.payload : msg;
                handleIncomingYtClip(data, false);
            });
            ch.on("broadcast", { event: "yt_klip_ask" }, function (msg) {
                var data = (msg && msg.payload) ? msg.payload : msg;
                sendActiveClipReply(data && data.tableNum);
            });
            ch.on("broadcast", { event: "yt_klip_sync" }, function (msg) {
                var data = (msg && msg.payload) ? msg.payload : msg;
                handleIncomingYtClip(data, true);
            });
            ch.subscribe(function (status) {
                if (status === "SUBSCRIBED") {
                    setTimeout(askActiveClipFromTable, 300);
                }
            });
            state.ytChannel = ch;
            return ch;
        } catch (e) {
            console.warn("YT Realtime kanal xatosi:", e);
            return null;
        }
    }

    function bindOnlineTableEventHook() {
        if (state.tableEventBound) return;
        var fn = (typeof window.onTableEvent === "function" && window.onTableEvent) ||
                 (window.ONLINE && typeof window.ONLINE.onTableEvent === "function" && window.ONLINE.onTableEvent) ||
                 null;
        if (!fn) return;
        try {
            fn("yt_klip", function (data) { handleIncomingYtClip(data, false); });
            fn("yt_klip_ask", function (data) { sendActiveClipReply(data && data.tableNum); });
            fn("yt_klip_sync", function (data) { handleIncomingYtClip(data, true); });
            state.tableEventBound = true;
        } catch (e) {}
    }

    function broadcastClipToTable(item, startedAt, avatar) {
        var tNum = getActiveTableNum();
        var ts = startedAt || Date.now();
        var sender = getMySenderName();
        var eventId = item.id + "_" + ts + "_" + Math.random().toString(36).slice(2, 7);
        rememberEventId(eventId);

        var payload = {
            eventId: eventId,
            id: item.id,
            title: item.title || "YouTube Video",
            author: item.author || "",
            duration: item.duration || "",
            sender: sender,
            avatar: avatar || "",
            pid: getMySenderPid(),
            tableNum: tNum,
            startedAt: ts,
            ts: ts
        };

        var ch = ensureSupabaseYtChannel();
        if (ch && typeof ch.send === "function") {
            try {
                ch.send({ type: "broadcast", event: "yt_klip", payload: payload });
            } catch (e) {
                console.warn("YT broadcast send xatosi:", e);
            }
        }

        try {
            if (typeof window.broadcastEvent === "function") {
                window.broadcastEvent("yt_klip", payload);
            } else if (window.ONLINE && typeof window.ONLINE.broadcastEvent === "function") {
                window.ONLINE.broadcastEvent("yt_klip", payload);
            }
        } catch (e) {}

        if (typeof window.onYtClipSelected === "function") {
            try { window.onYtClipSelected(payload); } catch (e) {}
        }
        if (typeof window.broadcastKlip === "function") {
            try { window.broadcastKlip(payload); } catch (e) {}
        }
    }

    function startSyncWatcher() {
        if (state.watcherTimer) return;
        ensureSupabaseYtChannel();
        bindOnlineTableEventHook();
        upgradeTopYtButton();
        hideChatGiftAndSmileButtons();
        ensureDockButton();
        startCooldownTicker();
        state.watcherTimer = setInterval(function () {
            ensureSupabaseYtChannel();
            bindOnlineTableEventHook();
            upgradeTopYtButton();
            hideChatGiftAndSmileButtons();
            ensureDockButton();
        }, 2500);
    }

    function confirmPutYtMusic() {
        if (!state.pendingItem) return;

        if (getCooldownRemainingSec() > 0) {
            closeYtConfirm();
            showCooldownModal();
            return;
        }

        var item = state.pendingItem;

        var charge = deductBonForClip(KLIP_PRICE_BON);
        if (!charge.ok) {
            showAlert(charge.msg);
            return;
        }

        state.history = state.history.filter(function (x) { return x.id !== item.id; });
        state.history.unshift(item);
        if (state.history.length > 30) state.history.pop();
        saveStore("shisha_yt_hist", state.history);

        closeYtConfirm();
        closeYtMusicModal();

        var myName = getMySenderName();
        var myAvatar = getMySenderAvatar();
        var startedAt = Date.now();
        state.lastClipAt = startedAt;
        updateLiveCooldownUI();
        playClipOnOverlay(item, myName, { avatar: myAvatar, startSec: 0, startedAt: startedAt, needTap: false });
        postClipToChat(item, myName);
        broadcastClipToTable(item, startedAt, myAvatar);
    }

    function switchYtTab(tab) {
        state.tab = tab || "popular";
        var btns = document.querySelectorAll(".sm-tab");
        btns.forEach(function (b) {
            b.classList.toggle("active", b.getAttribute("data-yt-tab") === state.tab);
        });
        var box = document.getElementById("smSearchBox");
        var head = document.getElementById("smHeading");
        var more = document.getElementById("smMore");
        if (more) more.style.display = "none";

        if (state.tab === "search") {
            if (box) box.style.display = "flex";
            if (head) head.textContent = "YouTube qidiruv (" + KLIP_PRICE_BON + " ♥️)";
            var qInput = document.getElementById("smQuery");
            if (qInput) setTimeout(function () { qInput.focus(); }, 60);
            renderGrid(state.items);
        } else if (state.tab === "favorites") {
            if (box) box.style.display = "none";
            if (head) head.textContent = "Sevimli kliplar";
            renderGrid(state.favorites);
        } else if (state.tab === "history") {
            if (box) box.style.display = "none";
            if (head) head.textContent = "Oxirgi qo'yilganlar";
            renderGrid(state.history);
        } else {
            if (box) box.style.display = "none";
            if (head) head.textContent = "Mashhur kliplar (" + KLIP_PRICE_BON + " ♥️)";
            state.items = DEFAULT_POPULAR.slice();
            renderGrid(state.items);
        }
    }

    function openYtMusicModal(tab) {
        injectStyles();
        var bd = document.getElementById("smBackdrop");
        if (bd) bd.classList.add("open");
        switchYtTab(tab || "search");
    }

    function closeYtMusicModal() {
        var bd = document.getElementById("smBackdrop");
        if (bd) bd.classList.remove("open");
    }

    function doSearch(q) {
        var empty = document.getElementById("smEmpty");
        var grid = document.getElementById("smGrid");
        if (!q) {
            state.items = [];
            renderGrid([]);
            return;
        }
        if (grid) grid.innerHTML = "";
        if (empty) {
            empty.style.display = "block";
            empty.textContent = "Qidirilmoqda...";
        }
        smartSearch(q)
            .then(function (results) {
                state.items = results;
                renderGrid(results);
            })
            .catch(function () {
                if (empty) {
                    empty.style.display = "block";
                    empty.innerHTML =
                        "Hozircha qidiruv serverlari band. YouTube linkini shu yerga tashlang yoki " +
                        '<a href="https://m.youtube.com/results?search_query=' + encodeURIComponent(q) +
                        '" target="_blank" rel="noopener" style="color:#16a34a;font-weight:800;text-decoration:underline;">YouTube\'da ochish</a>.';
                }
            });
    }

    function onYtSearchInput() {
        var input = document.getElementById("smQuery");
        var clr = document.getElementById("smClear");
        var q = input ? input.value.trim() : "";
        if (clr) clr.classList.toggle("on", q.length > 0);
        clearTimeout(state.searchTimer);
        state.searchTimer = setTimeout(function () {
            if (state.tab !== "search") return;
            doSearch(q);
        }, 450);
    }

    function clearYtSearch() {
        var input = document.getElementById("smQuery");
        var clr = document.getElementById("smClear");
        if (input) input.value = "";
        if (clr) clr.classList.remove("on");
        state.items = [];
        renderGrid([]);
    }

    function minimizeKlipToDock() {
        state.isMinimized = true;
        toggleVolPopup(false);
        var card = document.getElementById("klip-overlay-card");
        if (card) card.classList.add("hidden");
        var dock = ensureDockButton();
        dock.classList.add("show");
        updateLiveCooldownUI();
    }

    function restoreKlipFromDock() {
        if (!state.currentVideoId) {
            openYtMusicModal("search");
            return;
        }
        var card = document.getElementById("klip-overlay-card");
        if (card) card.classList.remove("hidden");
        var dock = ensureDockButton();
        dock.classList.remove("show");
        sendYtListeningHandshake();
        if (state.isPlaying) {
            sendYtCommand("playVideo");
        }
    }

    function cycleKlipZoom() {
        state.isX2 = !state.isX2;
        applyZoomUi();
    }

    /* Pauza bosilganda iframe o'chirilmaydi — video o'sha kadrda qotib turadi! */
    function toggleKlip() {
        if (!state.currentVideoId) return;
        sendYtListeningHandshake();
        if (state.isPlaying) {
            state.isPlaying = false;
            sendYtCommand("pauseVideo");
            flashCenterPlayButton(true);
        } else {
            state.isPlaying = true;
            sendYtCommand("playVideo");
            flashCenterPlayButton(false);
        }
    }

    window.openYtMusicModal = openYtMusicModal;
    window.closeYtMusicModal = closeYtMusicModal;
    window.switchYtTab = switchYtTab;
    window.onYtSearchInput = onYtSearchInput;
    window.clearYtSearch = clearYtSearch;
    window.confirmPutYtMusic = confirmPutYtMusic;
    window.closeYtConfirm = closeYtConfirm;
    window.minimizeKlipToDock = minimizeKlipToDock;
    window.restoreKlipFromDock = restoreKlipFromDock;
    window.cycleKlipZoom = cycleKlipZoom;
    window.toggleKlip = toggleKlip;
    window.closeKlipCompletely = closeKlipCompletely;
    window.loadYtItems = function () { doSearch((document.getElementById("smQuery") || {}).value || ""); };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () {
            injectStyles();
            upgradeTopYtButton();
            hideChatGiftAndSmileButtons();
            ensureDockButton();
            startSyncWatcher();
        });
    } else {
        injectStyles();
        upgradeTopYtButton();
        hideChatGiftAndSmileButtons();
        ensureDockButton();
        startSyncWatcher();
    }
})();
