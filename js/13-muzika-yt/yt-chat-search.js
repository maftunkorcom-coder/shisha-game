/* === SHISHA O'YINI: CHATDA YOUTUBE QIDIRUV VA KLIP QO'YISH (100% TAYYOR MODUL) ===
   Ishlash tartibi:
   1. Chatdagi "YT" tugmasini yoki pastki chat yonidagi YouTube tugmasini bosadi.
   2. Qo'shiq / klip nomini yozadi (masalan: "Eldido - Seni deb") yoki YouTube link tashlaydi.
   3. Avtomatik ravishda YouTube Data API (agar kalit bo'lsa) -> Piped API -> Invidious API orqali qidiradi.
   4. Klipni bosib "Put on" (Qo'yish) ni bossa, stol ustidagi #klip-overlay-card ichida YouTube iframe ochiladi.
   5. Agar sizda Supabase / onlayn handler bo'lsa (window.onYtClipSelected), avtomatik o'shanga ham yuboradi.
*/
(function () {
    "use strict";

    // Ixtiyoriy: Agar o'zingizning YouTube Data API v3 kalitingiz bo'lsa shu yerga yozishingiz mumkin
    var YT_API_KEY = window.YT_API_KEY || "";

    // API kalitsiz ishlaydigan CORS-ruxsatli YouTube qidiruv serverlari (zaxira zanjiri)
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

    // Mashhur / boshlang'ich kliplar (internet sekin bo'lsa ham darhol chiqib turishi uchun)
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
        isPlaying: true,
        zoomLevel: 1, // 1, 2, 3
        favorites: loadStore("shisha_yt_favs", []),
        history: loadStore("shisha_yt_hist", [])
    };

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

    function formatDuration(sec) {
        sec = Number(sec);
        if (!sec || isNaN(sec) || sec <= 0) return "";
        var m = Math.floor(sec / 60);
        var s = Math.floor(sec % 60);
        return m + ":" + (s < 10 ? "0" : "") + s;
    }

    function parseIsoDuration(iso) {
        if (!iso || typeof iso !== "string") return "";
        var m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!m) return "";
        var h = parseInt(m[1] || "0", 10);
        var min = parseInt(m[2] || "0", 10);
        var sec = parseInt(m[3] || "0", 10);
        if (h > 0) return h + ":" + (min < 10 ? "0" : "") + min + ":" + (sec < 10 ? "0" : "") + sec;
        return min + ":" + (sec < 10 ? "0" : "") + sec;
    }

    function extractYoutubeId(text) {
        if (!text) return null;
        var s = String(text).trim();
        if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
        var m = s.match(/(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        return m ? m[1] : null;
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
                        title: (it.snippet && it.snippet.title) || "YouTube Video",
                        author: (it.snippet && it.snippet.channelTitle) || "",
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
                        title: it.title || "YouTube Video",
                        author: it.uploaderName || "",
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
                        title: it.title || "YouTube Video",
                        author: it.author || "",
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

    function openYtConfirm(item) {
        state.pendingItem = item;
        var cb = document.getElementById("smCBackdrop");
        var img = document.getElementById("smCImg");
        var txt = document.getElementById("smCText");
        if (img) img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(item.id) + "/hqdefault.jpg";
        if (txt) txt.textContent = item.title + (item.author ? " — " + item.author : "");
        if (cb) cb.classList.add("open");
    }

    function closeYtConfirm() {
        var cb = document.getElementById("smCBackdrop");
        if (cb) cb.classList.remove("open");
        state.pendingItem = null;
    }

    function getMySenderName() {
        if (window.currentUser && window.currentUser.name) return window.currentUser.name;
        if (window.me && window.me.name) return window.me.name;
        if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
            return window.Telegram.WebApp.initDataUnsafe.user.first_name || "O'yinchi";
        }
        return "Men";
    }

    function postClipToChat(item) {
        var chatList = document.getElementById("chat-list");
        if (!chatList) return;
        var sender = getMySenderName();
        var row = document.createElement("div");
        row.className = "chat-row-card chat-row-sys";
        row.innerHTML =
            '<div class="w-8 h-8 rounded-full bg-rose-500/30 flex items-center justify-center text-sm flex-shrink-0">🎵</div>' +
            '<div class="chat-row-divider"></div>' +
            '<div class="chat-row-body">' +
                '<span class="font-extrabold text-pink-200">' + escapeHtml(sender) + ':</span> ' +
                '<span class="text-white">YouTube klip qo\'ydi — ' + escapeHtml(item.title) + '</span>' +
            '</div>';
        chatList.appendChild(row);
        chatList.scrollTop = chatList.scrollHeight;
    }

    function playClipOnOverlay(item) {
        state.currentVideoId = item.id;
        state.isPlaying = true;

        var card = document.getElementById("klip-overlay-card");
        var videoView = document.getElementById("klip-video-view");
        var cassetteView = document.getElementById("klip-cassette-view");
        var senderEl = document.getElementById("klip-sender-name");
        var icon = document.getElementById("klip-icon");

        if (card) card.classList.remove("hidden");
        if (cassetteView) cassetteView.classList.add("hidden");
        if (videoView) {
            videoView.classList.remove("hidden");
            var oldFrame = videoView.querySelector("iframe.yt-live-frame");
            if (oldFrame) oldFrame.remove();

            var iframe = document.createElement("iframe");
            iframe.className = "yt-live-frame";
            iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(item.id) +
                "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
            iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
            iframe.allowFullscreen = true;
            iframe.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0;z-index:2;border-radius:9px;";
            videoView.insertBefore(iframe, videoView.firstChild);
        }
        if (senderEl) senderEl.textContent = getMySenderName();
        if (icon) icon.textContent = "⏸";
    }

    function confirmPutYtMusic() {
        if (!state.pendingItem) return;
        var item = state.pendingItem;

        // Tarixga saqlash
        state.history = state.history.filter(function (x) { return x.id !== item.id; });
        state.history.unshift(item);
        if (state.history.length > 30) state.history.pop();
        saveStore("shisha_yt_hist", state.history);

        closeYtConfirm();
        closeYtMusicModal();
        playClipOnOverlay(item);
        postClipToChat(item);

        // Onlayn sinxronizatsiya mavjud bo'lsa uzatish
        if (typeof window.onYtClipSelected === "function") {
            try { window.onYtClipSelected(item); } catch (e) {}
        }
        if (typeof window.broadcastKlip === "function") {
            try { window.broadcastKlip(item); } catch (e) {}
        }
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
            if (head) head.textContent = "YouTube qidiruv (nomi yoki link)";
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
            if (head) head.textContent = "Mashhur kliplar";
            state.items = DEFAULT_POPULAR.slice();
            renderGrid(state.items);
        }
    }

    function openYtMusicModal(tab) {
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
        var btn = document.getElementById("klip-zoom-btn");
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
        var videoView = document.getElementById("klip-video-view");
        var icon = document.getElementById("klip-icon");
        if (!videoView || !state.currentVideoId) return;
        var frame = videoView.querySelector("iframe.yt-live-frame");
        if (state.isPlaying) {
            state.isPlaying = false;
            if (frame) frame.remove();
            if (icon) icon.textContent = "▶";
        } else {
            playClipOnOverlay({ id: state.currentVideoId, title: "" });
        }
    }

    // Chat pastki qatoriga qulay "YT" qidiruv tugmasini qo'shish
    function injectChatYtButton() {
        var form = document.getElementById("chat-form");
        if (!form || document.getElementById("chat-yt-quick-btn")) return;
        var btn = document.createElement("button");
        btn.id = "chat-yt-quick-btn";
        btn.type = "button";
        btn.title = "YouTube klip qidirish";
        btn.textContent = "YT";
        btn.style.cssText = "height:42px;padding:0 11px;border-radius:9999px;background:linear-gradient(135deg,#dc2626,#991b1b);border:1px solid rgba(254,202,202,0.6);color:#fff;font-size:11px;font-weight:800;flex-shrink:0;cursor:pointer;";
        btn.onclick = function () { openYtMusicModal("search"); };
        form.insertBefore(btn, form.firstChild);
    }

    // Global funksiyalarni bog'lash (index.html dagi onclick lar bilan 100% mos)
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
        document.addEventListener("DOMContentLoaded", injectChatYtButton);
    } else {
        injectChatYtButton();
    }
})();
