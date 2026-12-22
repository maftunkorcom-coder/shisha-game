/* === SHISHA O'YINI: CHATDA YOUTUBE QIDIRUV + STOLDAGI HAMMAGA SINXRON KLIP (v30 — GAME_STATE & 0 BON FIX) ===
   Yangilanishlar:
   1. "Foydalanuvchi ma'lumotlari topilmadi!" va "Sizda: 0 Bon" xatosi tuzatildi:
      let/const bilan e'lon qilingan GAME_STATE endi to'g'ridan-to'g'ri o'qiladi (typeof GAME_STATE !== "undefined").
   2. YouTube nomlaridagi &#39;, &quot;, &amp; kabi belgilar tozalab ko'rsatiladi ("bo&#39;ldi" -> "bo'ldi").
   3. Klip qo'yish narxi 10 Bon (KLIP_PRICE_BON = 10).
   4. Balansdan 10 Bon yechilib, Supabase (syncProfilePatch) va ekranga darhol yangilanadi.
   5. Stoldagi HAMMA o'yinchilarga bir vaqtda klip chiqadi (window.sb / Supabase Realtime broadcast orqali).
*/
(function () {
    "use strict";

    // Klip qo'yish narxi (Bon / yurak)
    var KLIP_PRICE_BON = 10;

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
        currentSender: "",
        isPlaying: true,
        zoomLevel: 1,
        favorites: loadStore("shisha_yt_favs", []),
        history: loadStore("shisha_yt_hist", []),
        seenEventIds: new Set(),
        ytChannel: null,
        ytChannelTable: 0,
        tableEventBound: false,
        watcherTimer: null
    };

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

    function injectZIndexFix() {
        if (document.getElementById("yt-zindex-fix-style")) return;
        var st = document.createElement("style");
        st.id = "yt-zindex-fix-style";
        st.textContent =
            "#smBackdrop { z-index: 99999 !important; }\n" +
            "#smCBackdrop { z-index: 100000 !important; }\n" +
            "#smBackdrop .sm-modal, #smCBackdrop .sm-confirm { position: relative; z-index: 100001 !important; }\n";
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

        // Lokal holat va UI ni yangilash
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

        // Supabase profil bilan sinxronlash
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

    function openYtConfirm(item) {
        state.pendingItem = item;
        var cb = document.getElementById("smCBackdrop");
        var img = document.getElementById("smCImg");
        var txt = document.getElementById("smCText");
        if (img) img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(item.id) + "/hqdefault.jpg";
        if (txt) {
            var bal = getCurrentBonBalance();
            txt.textContent = item.title + (item.author ? " — " + item.author : "") +
                "\nNarxi: " + KLIP_PRICE_BON + " Bon (Sizda: " + bal + " Bon)";
        }
        if (cb) cb.classList.add("open");
    }

    function closeYtConfirm() {
        var cb = document.getElementById("smCBackdrop");
        if (cb) cb.classList.remove("open");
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

    function playClipOnOverlay(item, senderName) {
        if (!item || !item.id) return;
        var sender = senderName || getMySenderName();
        state.currentVideoId = item.id;
        state.currentTitle = item.title || "";
        state.currentSender = sender;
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
        if (senderEl) senderEl.textContent = sender;
        if (icon) icon.textContent = "⏸";
    }

    // === SUPABASE REALTIME ORQALI STOLDAGI HAMMAGA YUBORISH VA QABUL QILISH ===
    function handleIncomingYtClip(payload) {
        if (!payload || !payload.id) return;
        var myTable = getActiveTableNum();
        if (payload.tableNum && Number(payload.tableNum) !== myTable) return;
        var eid = payload.eventId || (payload.id + "_" + (payload.ts || ""));
        if (!rememberEventId(eid)) return;

        var item = {
            id: String(payload.id),
            title: String(payload.title || "YouTube Video"),
            author: String(payload.author || "")
        };
        var sender = String(payload.sender || "O'yinchi");
        playClipOnOverlay(item, sender);
        postClipToChat(item, sender);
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
                handleIncomingYtClip(data);
            });
            ch.subscribe();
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
            fn("yt_klip", handleIncomingYtClip);
            state.tableEventBound = true;
        } catch (e) {}
    }

    function broadcastClipToTable(item) {
        var tNum = getActiveTableNum();
        var ts = Date.now();
        var sender = getMySenderName();
        var eventId = item.id + "_" + ts + "_" + Math.random().toString(36).slice(2, 7);
        rememberEventId(eventId);

        var payload = {
            eventId: eventId,
            id: item.id,
            title: item.title || "YouTube Video",
            author: item.author || "",
            sender: sender,
            pid: getMySenderPid(),
            tableNum: tNum,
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
        state.watcherTimer = setInterval(function () {
            ensureSupabaseYtChannel();
            bindOnlineTableEventHook();
        }, 2500);
    }

    function confirmPutYtMusic() {
        if (!state.pendingItem) return;
        var item = state.pendingItem;

        // Avval 10 Bon yechib olamiz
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
        playClipOnOverlay(item, myName);
        postClipToChat(item, myName);
        broadcastClipToTable(item);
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
        injectZIndexFix();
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
            playClipOnOverlay({ id: state.currentVideoId, title: state.currentTitle }, state.currentSender);
        }
    }

    function injectChatYtButton() {
        injectZIndexFix();
        var form = document.getElementById("chat-form");
        if (!form || document.getElementById("chat-yt-quick-btn")) return;
        var btn = document.createElement("button");
        btn.id = "chat-yt-quick-btn";
        btn.type = "button";
        btn.title = "YouTube klip qidirish (" + KLIP_PRICE_BON + " Bon)";
        btn.textContent = "YT";
        btn.style.cssText = "height:42px;padding:0 11px;border-radius:9999px;background:linear-gradient(135deg,#dc2626,#991b1b);border:1px solid rgba(254,202,202,0.6);color:#fff;font-size:11px;font-weight:800;flex-shrink:0;cursor:pointer;";
        btn.onclick = function () { openYtMusicModal("search"); };
        form.insertBefore(btn, form.firstChild);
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
            injectZIndexFix();
            injectChatYtButton();
            startSyncWatcher();
        });
    } else {
        injectZIndexFix();
        injectChatYtButton();
        startSyncWatcher();
    }
})();
