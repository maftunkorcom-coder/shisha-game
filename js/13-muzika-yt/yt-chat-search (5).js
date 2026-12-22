/* === SHISHA O'YINI: CHATDA YOUTUBE QIDIRUV + STOLDAGI HAMMAGA SINXRON KLIP (v33 — 60s COOLDOWN + 10 BON OGOHLANTIRISH OYNASI) ===
   Yangilanishlar (v33):
   1. 60 soniyalik kutish vaqti (cooldown) qo'shildi (KLIP_COOLDOWN_SEC = 60):
      Bir o'yinchi klip qo'ygandan keyin 60 soniya davomida boshqalar klip qo'ya olmaydi —
      qolgan soniya ko'rsatiladi ("Keyingi klipni XX soniyadan keyin qo'yishingiz mumkin").
   2. O'yinchi klip qo'yishni bosganda ekranda chiroyli ogohlantirish oynasi ochiladi:
      "Bu klipni 10 Bon ga qo'yasizmi?" — klip rasmi, nomi, joriy balans,
      "Yo'q" va "Ha, qo'yish" tugmalari bilan.
   3. v32 dagi barcha funksiyalar saqlangan:
      - Bitta chiroyli YouTube SVG ikonkali YT tugma (pastki 2-chi tugma olib tashlangan).
      - Reference dizayn klip pleyer (chapda dumaloq avatar, o'ngda to'liq video ramka,
        pastda ovoz/mute slayder, pauza va yopish tugmasi).
      - GAME_STATE fix, HTML belgi tozalash, kech kirganlar uchun sinxron (yt_klip_ask / yt_klip_sync),
        Telegram WebView "▶ Yoqish" tugmasi, API kalit va z-index 99999+.
*/
(function () {
    "use strict";

    // Klip qo'yish narxi (Bon / yurak)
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
        isMuted: false,
        volume: 85,
        zoomLevel: 1,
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
        if (document.getElementById("yt-v33-style")) return;
        var st = document.createElement("style");
        st.id = "yt-v33-style";
        st.textContent =
            /* Modals z-index */
            "#smBackdrop { z-index: 99999 !important; }\n" +
            "#smCBackdrop { z-index: 100000 !important; }\n" +
            "#smBackdrop .sm-modal, #smCBackdrop .sm-confirm { position: relative; z-index: 100001 !important; }\n" +

            /* Eski chat pastidagi 2-chi YT tugmasini butunlay yashirish */
            "#chat-yt-quick-btn { display: none !important; }\n" +

            /* Tepadagi YT tugmasiga chiroyli YouTube dizayni */
            ".yt-pretty-top-btn {\n" +
            "  display: inline-flex !important; align-items: center !important; justify-content: center !important;\n" +
            "  gap: 4px !important; padding: 5px 10px !important; border-radius: 9999px !important;\n" +
            "  background: linear-gradient(135deg, #ff1e38 0%, #b91c1c 100%) !important;\n" +
            "  border: 1px solid rgba(255,255,255,0.45) !important;\n" +
            "  box-shadow: 0 3px 10px rgba(220,38,38,0.45) !important;\n" +
            "  color: #fff !important; font-size: 11px !important; font-weight: 800 !important;\n" +
            "  cursor: pointer !important; transition: transform 0.12s ease !important;\n" +
            "}\n" +
            ".yt-pretty-top-btn:active { transform: scale(0.93) !important; }\n" +
            ".yt-pretty-top-btn svg { width: 18px; height: 18px; display: block; flex-shrink: 0; }\n" +

            /* === 10 BON OGOHLANTIRISH / TASDIQLASH OYNASI === */
            "#yt-v33-confirm-bd {\n" +
            "  position: fixed; inset: 0; z-index: 100050; display: none;\n" +
            "  align-items: center; justify-content: center; padding: 16px;\n" +
            "  background: rgba(10, 6, 22, 0.72); backdrop-filter: blur(4px);\n" +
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
            ".yt-v33-btn-no:active, .yt-v33-btn-yes:active { transform: scale(0.96); }\n" +

            /* === YANGI KLIP PLEYER KARTASI (NAMUNADAGI RASMDEK) === */
            "#klip-overlay-card {\n" +
            "  width: 248px !important;\n" +
            "  padding: 0 !important;\n" +
            "  margin: 0 !important;\n" +
            "  border-radius: 18px 10px 10px 18px !important;\n" +
            "  background: rgba(248, 249, 252, 0.96) !important;\n" +
            "  border: 1px solid rgba(255,255,255,0.85) !important;\n" +
            "  box-shadow: 0 8px 24px rgba(0,0,0,0.32) !important;\n" +
            "  overflow: hidden !important;\n" +
            "  display: flex !important;\n" +
            "  flex-direction: column !important;\n" +
            "  gap: 0 !important;\n" +
            "}\n" +
            "#klip-overlay-card.hidden { display: none !important; }\n" +
            "#klip-overlay-card.zoom-2x { width: 310px !important; }\n" +
            "#klip-overlay-card.zoom-3x { width: 94vw !important; max-width: 390px !important; }\n" +
            "#klip-overlay-card > *:not(#yt-v32-shell) { display: none !important; }\n" +

            "#yt-v32-shell { display: flex; flex-direction: column; width: 100%; margin: 0; padding: 0; }\n" +
            ".yt-v32-top { display: flex; flex-direction: row; align-items: stretch; width: 100%; height: 92px; }\n" +
            "#klip-overlay-card.zoom-2x .yt-v32-top { height: 122px; }\n" +
            "#klip-overlay-card.zoom-3x .yt-v32-top { height: 175px; }\n" +

            ".yt-v32-avatar-col {\n" +
            "  width: 68px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;\n" +
            "  background: #ffffff; border-right: 1px solid rgba(0,0,0,0.06); padding: 6px;\n" +
            "}\n" +
            ".yt-v32-avatar-ring {\n" +
            "  width: 52px; height: 52px; border-radius: 50%; padding: 2.5px;\n" +
            "  background: conic-gradient(#ef4444 0deg 110deg, #e5e7eb 110deg 360deg);\n" +
            "  display: flex; align-items: center; justify-content: center;\n" +
            "  box-shadow: 0 2px 6px rgba(0,0,0,0.12);\n" +
            "}\n" +
            ".yt-v32-avatar-inner {\n" +
            "  width: 100%; height: 100%; border-radius: 50%; overflow: hidden;\n" +
            "  background: linear-gradient(135deg,#6366f1,#a855f7);\n" +
            "  display: flex; align-items: center; justify-content: center;\n" +
            "  color: #fff; font-size: 18px; font-weight: 800;\n" +
            "}\n" +
            ".yt-v32-avatar-inner img { width: 100%; height: 100%; object-fit: cover; display: block; }\n" +

            ".yt-v32-video-col {\n" +
            "  position: relative; flex: 1; height: 100%; background: #0f0a1e; overflow: hidden;\n" +
            "}\n" +
            ".yt-v32-video-col iframe.yt-live-frame {\n" +
            "  position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; background: #0f0a1e;\n" +
            "}\n" +
            ".yt-v32-corner-zoom {\n" +
            "  position: absolute; top: 5px; right: 5px; z-index: 6;\n" +
            "  width: 24px; height: 24px; border-radius: 50%;\n" +
            "  background: rgba(17,24,39,0.58); color: #fff; border: 1px solid rgba(255,255,255,0.45);\n" +
            "  font-size: 9px; font-weight: 800; display: flex; align-items: center; justify-content: center;\n" +
            "  cursor: pointer; backdrop-filter: blur(2px); padding: 0;\n" +
            "}\n" +

            ".yt-v32-bar {\n" +
            "  height: 30px; background: #f1f3f7; border-top: 1px solid rgba(0,0,0,0.06);\n" +
            "  display: flex; align-items: center; gap: 7px; padding: 0 9px;\n" +
            "}\n" +
            ".yt-v32-ico-btn {\n" +
            "  width: 22px; height: 22px; border: 0; background: transparent; color: #4b5563;\n" +
            "  display: inline-flex; align-items: center; justify-content: center; padding: 0; cursor: pointer;\n" +
            "  flex-shrink: 0; font-size: 13px; font-weight: 800;\n" +
            "}\n" +
            ".yt-v32-ico-btn:active { transform: scale(0.9); }\n" +
            ".yt-v32-slider {\n" +
            "  -webkit-appearance: none; appearance: none; flex: 1; height: 4px;\n" +
            "  border-radius: 9999px; background: #d1d5db; outline: none; cursor: pointer; margin: 0;\n" +
            "}\n" +
            ".yt-v32-slider::-webkit-slider-thumb {\n" +
            "  -webkit-appearance: none; appearance: none; width: 15px; height: 15px;\n" +
            "  border-radius: 50%; background: #ffffff; border: 1.5px solid #cbd5e1;\n" +
            "  box-shadow: 0 1px 4px rgba(0,0,0,0.22); cursor: pointer;\n" +
            "}\n" +
            ".yt-v32-close-btn {\n" +
            "  width: 20px; height: 20px; border-radius: 50%; border: 0;\n" +
            "  background: rgba(107,114,128,0.16); color: #374151;\n" +
            "  font-size: 13px; line-height: 1; font-weight: 800; cursor: pointer;\n" +
            "  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 0;\n" +
            "}\n" +

            ".yt-tap-unlock {\n" +
            "  position: absolute; inset: 0; z-index: 7; display: flex; align-items: center; justify-content: center;\n" +
            "  background: rgba(15,10,30,0.58); color: #fff; font-size: 11px; font-weight: 800;\n" +
            "  border: 0; cursor: pointer; backdrop-filter: blur(2px);\n" +
            "}\n" +
            ".yt-tap-unlock span {\n" +
            "  background: linear-gradient(135deg,#dc2626,#991b1b); padding: 5px 11px; border-radius: 9999px;\n" +
            "  box-shadow: 0 4px 12px rgba(0,0,0,0.45); border: 1px solid rgba(254,202,202,0.6);\n" +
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
                msg: "Klip qo'yish uchun " + amount + " Bon kerak! Sizda: " + current + " Bon."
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
            console.warn("Bon sync xatosi:", e);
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

    // === 10 BON OGOHLANTIRISH OYNASI ===
    function ensureCustomConfirmModal() {
        var bd = document.getElementById("yt-v33-confirm-bd");
        if (bd) return bd;

        bd = document.createElement("div");
        bd.id = "yt-v33-confirm-bd";
        bd.innerHTML =
            '<div class="yt-v33-confirm-box" role="dialog" aria-modal="true">' +
                '<div class="yt-v33-confirm-badge">⚠️ Ogohlantirish</div>' +
                '<h3 class="yt-v33-confirm-title">10 Bon ga qo\'yasizmi?</h3>' +
                '<img id="yt-v33-c-img" class="yt-v33-confirm-thumb" src="" alt="">' +
                '<div id="yt-v33-c-song" class="yt-v33-confirm-song"></div>' +
                '<div id="yt-v33-c-bal" class="yt-v33-confirm-bal"></div>' +
                '<div class="yt-v33-confirm-actions">' +
                    '<button type="button" id="yt-v33-c-no" class="yt-v33-btn-no">Yo\'q</button>' +
                    '<button type="button" id="yt-v33-c-yes" class="yt-v33-btn-yes">Ha, qo\'yish (10 Bon)</button>' +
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

        var waitSec = getCooldownRemainingSec();
        if (waitSec > 0) {
            showAlert("Keyingi klipni " + waitSec + " soniyadan keyin qo'yishingiz mumkin.");
            return;
        }

        state.pendingItem = item;
        var bd = ensureCustomConfirmModal();
        var img = document.getElementById("yt-v33-c-img");
        var song = document.getElementById("yt-v33-c-song");
        var balEl = document.getElementById("yt-v33-c-bal");
        var yesBtn = document.getElementById("yt-v33-c-yes");

        var titleEl = bd.querySelector(".yt-v33-confirm-title");
        if (titleEl) titleEl.textContent = KLIP_PRICE_BON + " Bon ga qo'yasizmi?";
        if (img) img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(item.id) + "/hqdefault.jpg";
        if (song) song.textContent = (item.title || "YouTube klip") + (item.author ? " — " + item.author : "");

        var bal = getCurrentBonBalance();
        if (balEl) {
            if (bal < KLIP_PRICE_BON) {
                balEl.innerHTML = 'Sizda: <b>' + bal + ' Bon</b> (yetarli emas!)';
            } else {
                balEl.innerHTML = 'Narxi: <b>' + KLIP_PRICE_BON + ' Bon</b> • Sizda: ' + bal + ' Bon';
            }
        }
        if (yesBtn) {
            yesBtn.textContent = "Ha, qo'yish (" + KLIP_PRICE_BON + " Bon)";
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
                '<span class="text-white">YouTube klip qo\'ydi (' + KLIP_PRICE_BON + ' Bon) — ' + escapeHtml(item.title || "Klip") + '</span>' +
            '</div>';
        chatList.appendChild(row);
        chatList.scrollTop = chatList.scrollHeight;
    }

    function buildEmbedUrl(videoId, startSec) {
        var s = Math.max(0, Math.floor(Number(startSec) || 0));
        return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) +
            "?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&controls=0&iv_load_policy=3" +
            (s > 2 ? "&start=" + s : "");
    }

    function sendYtCommand(funcName, args) {
        var frame = document.querySelector("#yt-v32-video-col iframe.yt-live-frame");
        if (!frame || !frame.contentWindow) return;
        try {
            frame.contentWindow.postMessage(JSON.stringify({
                event: "command",
                func: funcName,
                args: args || []
            }), "*");
        } catch (e) {}
    }

    function getSpeakerSvg(muted) {
        if (muted) {
            return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M11 5L6 9H2v6h4l5 4V5z" fill="#6b7280" stroke="#6b7280"/>' +
                '<line x1="22" y1="9" x2="16" y2="15" stroke="#ef4444"/>' +
                '<line x1="16" y1="9" x2="22" y2="15" stroke="#ef4444"/>' +
                '</svg>';
        }
        return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M11 5L6 9H2v6h4l5 4V5z" fill="#4b5563" stroke="#4b5563"/>' +
            '<path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="#4b5563"/>' +
            '<path d="M19.07 4.93a10 10 0 0 1 0 14.14" stroke="#4b5563"/>' +
            '</svg>';
    }

    function ensurePlayerShell() {
        var card = document.getElementById("klip-overlay-card");
        if (!card) return null;

        var shell = document.getElementById("yt-v32-shell");
        if (shell) return shell;

        shell = document.createElement("div");
        shell.id = "yt-v32-shell";
        shell.innerHTML =
            '<div class="yt-v32-top">' +
                '<div class="yt-v32-avatar-col">' +
                    '<div class="yt-v32-avatar-ring">' +
                        '<div class="yt-v32-avatar-inner" id="yt-v32-avatar">♪</div>' +
                    '</div>' +
                '</div>' +
                '<div class="yt-v32-video-col" id="yt-v32-video-col">' +
                    '<button type="button" class="yt-v32-corner-zoom" id="yt-v32-zoom-btn" title="O\'lcham">X2</button>' +
                '</div>' +
            '</div>' +
            '<div class="yt-v32-bar">' +
                '<button type="button" class="yt-v32-ico-btn" id="yt-v32-mute-btn" title="Ovoz">' + getSpeakerSvg(false) + '</button>' +
                '<input type="range" class="yt-v32-slider" id="yt-v32-vol" min="0" max="100" value="85">' +
                '<button type="button" class="yt-v32-ico-btn" id="yt-v32-play-btn" title="Pauza/Davom">⏸</button>' +
                '<button type="button" class="yt-v32-close-btn" id="yt-v32-close-btn" title="Yopish">×</button>' +
            '</div>';

        card.appendChild(shell);

        document.getElementById("yt-v32-zoom-btn").onclick = function (e) {
            e.stopPropagation();
            cycleKlipZoom();
        };
        document.getElementById("yt-v32-mute-btn").onclick = function (e) {
            e.stopPropagation();
            state.isMuted = !state.isMuted;
            this.innerHTML = getSpeakerSvg(state.isMuted);
            if (state.isMuted) {
                sendYtCommand("mute");
            } else {
                sendYtCommand("unMute");
                sendYtCommand("setVolume", [state.volume]);
            }
        };
        document.getElementById("yt-v32-vol").oninput = function (e) {
            e.stopPropagation();
            var val = Number(this.value) || 0;
            state.volume = val;
            if (val === 0) {
                state.isMuted = true;
                sendYtCommand("mute");
            } else {
                state.isMuted = false;
                sendYtCommand("unMute");
                sendYtCommand("setVolume", [val]);
            }
            var mb = document.getElementById("yt-v32-mute-btn");
            if (mb) mb.innerHTML = getSpeakerSvg(state.isMuted);
        };
        document.getElementById("yt-v32-play-btn").onclick = function (e) {
            e.stopPropagation();
            toggleKlip();
        };
        document.getElementById("yt-v32-close-btn").onclick = function (e) {
            e.stopPropagation();
            minimizeKlipToDock();
        };

        return shell;
    }

    function updateShellAvatar(senderName, avatarUrl) {
        var box = document.getElementById("yt-v32-avatar");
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
        if (oldFrame) oldFrame.remove();

        var iframe = document.createElement("iframe");
        iframe.className = "yt-live-frame";
        iframe.src = buildEmbedUrl(videoId, startSec);
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;
        videoCol.insertBefore(iframe, videoCol.firstChild);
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

        var card = document.getElementById("klip-overlay-card");
        if (!card) return;
        ensurePlayerShell();
        card.classList.remove("hidden");

        updateShellAvatar(sender, avatar);

        var videoCol = document.getElementById("yt-v32-video-col");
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
                    var elapsed = Math.max(0, Math.floor((Date.now() - state.currentStartedAt) / 1000));
                    mountIframe(videoCol, state.currentVideoId, elapsed);
                };
                videoCol.appendChild(tapBtn);
            }
        }

        var playBtn = document.getElementById("yt-v32-play-btn");
        if (playBtn) playBtn.textContent = "⏸";
    }

    function upgradeTopYtButton() {
        injectStyles();

        var oldBottom = document.getElementById("chat-yt-quick-btn");
        if (oldBottom) oldBottom.remove();

        var btns = document.querySelectorAll("button");
        for (var i = 0; i < btns.length; i++) {
            var b = btns[i];
            if (b.id === "chat-yt-quick-btn" || b.classList.contains("yt-pretty-top-btn")) continue;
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
                b.title = "YouTube klip qidirish (" + KLIP_PRICE_BON + " Bon)";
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
            author: String(payload.author || "")
        };
        var sender = String(payload.sender || "O'yinchi");
        var avatar = String(payload.avatar || "");

        playClipOnOverlay(item, sender, {
            avatar: avatar,
            startSec: elapsedSec,
            startedAt: startedAt,
            needTap: true
        });

        if (!isLateSync) {
            postClipToChat(item, sender);
        }
    }

    function sendActiveClipReply(targetTable) {
        if (!state.isPlaying || !state.currentVideoId) return;
        var tNum = getActiveTableNum();
        if (targetTable && Number(targetTable) !== tNum) return;

        var ch = ensureSupabaseYtChannel();
        if (!ch || typeof ch.send !== "function") return;

        var payload = {
            eventId: "sync_" + state.currentVideoId + "_" + state.currentStartedAt,
            id: state.currentVideoId,
            title: state.currentTitle || "YouTube Video",
            author: state.currentAuthor || "",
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
        state.watcherTimer = setInterval(function () {
            ensureSupabaseYtChannel();
            bindOnlineTableEventHook();
            upgradeTopYtButton();
        }, 2500);
    }

    function confirmPutYtMusic() {
        if (!state.pendingItem) return;

        var waitSec = getCooldownRemainingSec();
        if (waitSec > 0) {
            closeYtConfirm();
            showAlert("Keyingi klipni " + waitSec + " soniyadan keyin qo'yishingiz mumkin.");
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
            if (head) head.textContent = "YouTube qidiruv (" + KLIP_PRICE_BON + " Bon)";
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
            if (head) head.textContent = "Mashhur kliplar (" + KLIP_PRICE_BON + " Bon)";
            state.items = DEFAULT_POPULAR.slice();
            renderGrid(state.items);
        }
    }

    function openYtMusicModal(tab) {
        injectStyles();
        var waitSec = getCooldownRemainingSec();
        if (waitSec > 0) {
            showAlert("Keyingi klipni " + waitSec + " soniyadan keyin qo'yishingiz mumkin.");
            return;
        }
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
        var card = document.getElementById("klip-overlay-card");
        if (card) card.classList.add("hidden");
    }

    function cycleKlipZoom() {
        var card = document.getElementById("klip-overlay-card");
        var btn = document.getElementById("yt-v32-zoom-btn");
        if (!card) return;
        state.zoomLevel = (state.zoomLevel % 3) + 1;
        card.classList.remove("zoom-2x", "zoom-3x");
        if (state.zoomLevel === 2) {
            card.classList.add("zoom-2x");
            if (btn) btn.textContent = "X3";
        } else if (state.zoomLevel === 3) {
            card.classList.add("zoom-3x");
            if (btn) btn.textContent = "X1";
        } else {
            if (btn) btn.textContent = "X2";
        }
    }

    function toggleKlip() {
        var videoCol = document.getElementById("yt-v32-video-col");
        var playBtn = document.getElementById("yt-v32-play-btn");
        if (!videoCol || !state.currentVideoId) return;
        var frame = videoCol.querySelector("iframe.yt-live-frame");
        var tap = videoCol.querySelector(".yt-tap-unlock");
        if (state.isPlaying) {
            state.isPlaying = false;
            if (frame) frame.remove();
            if (tap) tap.remove();
            if (playBtn) playBtn.textContent = "▶";
        } else {
            var elapsed = Math.max(0, Math.floor((Date.now() - state.currentStartedAt) / 1000));
            playClipOnOverlay(
                { id: state.currentVideoId, title: state.currentTitle, author: state.currentAuthor },
                state.currentSender,
                { avatar: state.currentSenderAvatar, startSec: elapsed, startedAt: state.currentStartedAt, needTap: false }
            );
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
    window.cycleKlipZoom = cycleKlipZoom;
    window.toggleKlip = toggleKlip;
    window.loadYtItems = function () { doSearch((document.getElementById("smQuery") || {}).value || ""); };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () {
            injectStyles();
            upgradeTopYtButton();
            startSyncWatcher();
        });
    } else {
        injectStyles();
        upgradeTopYtButton();
        startSyncWatcher();
    }
})();
