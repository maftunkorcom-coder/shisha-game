"use strict";
// === YouTube musiqa modali: qidiruv, sevimlilar, tarix, lock taymer ===
        // === YOUTUBE MUSIC MODAL (HTML/CSS bilan 100% mos, Sevimlilar + Tarix + Qidiruv) ===
        const YT_RECENT_KEY = "shisha_v18_yt_recent";
        const YT_POPULAR_KEY = "shisha_v18_yt_popular";
        const YT_FAVS_KEY = "shisha_v18_yt_favorites";
        let _ytTab = "popular";
        let _ytItems = [];
        let _ytNextToken = "";
        let _ytLoading = false;
        let _ytSearchTimer = null;
        let _ytSelectedItem = null;
        let _ytLockUntilCache = 0;
        let _ytLockTimer = null;

        function getYtLockKey() { return `shisha_v18_table_${GAME_STATE.activeTable}_yt_lock`; }
        function refreshYtLockCache() {
            try { _ytLockUntilCache = Number(localStorage.getItem(getYtLockKey()) || 0); } catch (_) { _ytLockUntilCache = 0; }
        }
        function getYtRemainingMs() { return Math.max(0, _ytLockUntilCache - Date.now()); }

        function stopYtLockTimer() {
            if (_ytLockTimer) { clearInterval(_ytLockTimer); _ytLockTimer = null; }
        }

        function startYtLockTimerIfNeeded() {
            stopYtLockTimer();
            const bd = document.getElementById("smBackdrop");
            const cb = document.getElementById("smCBackdrop");
            const isOpen = (bd && bd.classList.contains("open")) || (cb && cb.classList.contains("open"));
            if (!isOpen) return;
            syncYtLockUI();
            if (getYtRemainingMs() > 0) {
                _ytLockTimer = setInterval(() => {
                    syncYtLockUI();
                    if (getYtRemainingMs() <= 0) stopYtLockTimer();
                }, 1000);
            }
        }

        function syncYtLockUI() {
            const remMs = getYtRemainingMs();
            const sec = Math.ceil(remMs / 1000);
            const badge = document.getElementById("smLockBadge");
            const putBtn = document.getElementById("smPut");
            if (remMs > 0) {
                if (badge) { badge.classList.add("on"); badge.textContent = `⏳ ${sec}s`; }
                if (putBtn) { putBtn.disabled = true; putBtn.textContent = `${sec} s kuting`; }
            } else {
                if (badge) badge.classList.remove("on");
                if (putBtn) { putBtn.disabled = false; putBtn.textContent = "Put on"; }
            }
        }

        function ytReadArr(key) {
            try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(v) ? v : []; } catch (_) { return []; }
        }
        function ytWriteArr(key, val) {
            try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
        }
        function ytIsFavorite(id) {
            return ytReadArr(YT_FAVS_KEY).some(x => x && x.id === id);
        }
        function toggleYtFavorite(id) {
            const item = _ytItems.find(x => x && x.id === id) || YT_POPULAR_TRACKS.find(x => x && x.id === id);
            if (!item) return;
            let favs = ytReadArr(YT_FAVS_KEY);
            const exists = favs.some(x => x && x.id === id);
            if (exists) {
                favs = favs.filter(x => x && x.id !== id);
                showToast("Sevimlilardan olib tashlandi");
            } else {
                favs.unshift(item);
                showToast("★ Sevimlilarga qo'shildi");
            }
            ytWriteArr(YT_FAVS_KEY, favs.slice(0, 50));
            if (_ytTab === "favorites") {
                _ytItems = favs;
                const emptyEl = document.getElementById("smEmpty");
                if (emptyEl) {
                    emptyEl.style.display = _ytItems.length ? "none" : "block";
                    emptyEl.textContent = "Sevimlilar ro'yxati bo'sh.";
                }
            }
            renderYtGrid();
        }
        function ytThumb(id) {
            return /^[A-Za-z0-9_-]{11}$/.test(String(id || "")) ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : "";
        }

        async function ytGlobalSearch(query, token = "") {
            const q = String(query || "").trim();
            if (!q) return { items: YT_POPULAR_TRACKS.slice(), nextPageToken: "" };
            const proxyUrl = isSafeHttpUrl(GAME_CONFIG.ytProxySearchUrl) ? GAME_CONFIG.ytProxySearchUrl : "";
            if (proxyUrl) {
                const url = `${proxyUrl}?q=${encodeURIComponent(q)}&limit=15${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`;
                const res = await fetch(url);
                if (!res.ok) throw new Error("YT proxy xatolik");
                return await res.json();
            }
            const low = q.toLowerCase();
            const hits = YT_POPULAR_TRACKS.filter(t => t.title.toLowerCase().includes(low));
            return { items: hits.length ? hits : [], nextPageToken: "" };
        }

        function openYtMusicModal(initialTab = "popular") {
            const bd = document.getElementById("smBackdrop");
            if (bd) bd.classList.add("open");
            refreshYtLockCache();
            switchYtTab(initialTab);
            startYtLockTimerIfNeeded();
        }
        function closeYtMusicModal() {
            const bd = document.getElementById("smBackdrop");
            if (bd) bd.classList.remove("open");
            const cb = document.getElementById("smCBackdrop");
            if (!cb || !cb.classList.contains("open")) stopYtLockTimer();
        }
        function switchYtTab(tabName) {
            const safeTab = ["popular", "favorites", "history", "search"].includes(tabName) ? tabName : "popular";
            _ytTab = safeTab;
            document.querySelectorAll(".sm-tab").forEach(t => {
                t.classList.toggle("active", t.dataset.ytTab === safeTab);
            });
            const headingMap = {
                popular: "Choose music from Popular",
                favorites: "Favorite music",
                history: "Recently played",
                search: "Search YouTube music"
            };
            const headEl = document.getElementById("smHeading");
            if (headEl) headEl.textContent = headingMap[safeTab] || "Music";
            const searchBox = document.getElementById("smSearchBox");
            if (searchBox) searchBox.style.display = safeTab === "search" ? "flex" : "none";
            const qEl = document.getElementById("smQuery");
            if (qEl && safeTab !== "search") qEl.value = "";
            const clr = document.getElementById("smClear");
            if (clr) clr.classList.toggle("on", Boolean(qEl && qEl.value.trim()));
            loadYtItems(true);
            if (safeTab === "search" && qEl) setTimeout(() => qEl.focus(), 60);
        }
        async function loadYtItems(reset = true) {
            if (_ytLoading) return;
            const queryEl = document.getElementById("smQuery");
            const q = (_ytTab === "search" && queryEl) ? queryEl.value.trim() : "";
            const grid = document.getElementById("smGrid");
            const emptyEl = document.getElementById("smEmpty");
            const moreBtn = document.getElementById("smMore");
            if (reset) { _ytItems = []; _ytNextToken = ""; if (grid) grid.innerHTML = ""; }
            _ytLoading = true;
            if (emptyEl) { emptyEl.style.display = "block"; emptyEl.textContent = "Yuklanmoqda..."; }
            if (moreBtn) moreBtn.style.display = "none";
            try {
                if (_ytTab === "search") {
                    const data = await ytGlobalSearch(q, reset ? "" : _ytNextToken);
                    _ytItems = reset ? (data.items || []) : _ytItems.concat(data.items || []);
                    _ytNextToken = data.nextPageToken || "";
                } else if (_ytTab === "popular") {
                    const saved = ytReadArr(YT_POPULAR_KEY);
                    const merged = [];
                    const seen = new Set();
                    YT_POPULAR_TRACKS.concat(saved).forEach(it => {
                        if (it && it.id && !seen.has(it.id)) { seen.add(it.id); merged.push(it); }
                    });
                    _ytItems = merged;
                    _ytNextToken = "";
                } else if (_ytTab === "favorites") {
                    _ytItems = ytReadArr(YT_FAVS_KEY);
                    _ytNextToken = "";
                } else {
                    _ytItems = ytReadArr(YT_RECENT_KEY);
                    _ytNextToken = "";
                }
                renderYtGrid();
                if (emptyEl) {
                    if (_ytItems.length) {
                        emptyEl.style.display = "none";
                    } else {
                        emptyEl.style.display = "block";
                        emptyEl.textContent = _ytTab === "favorites"
                            ? "Sevimlilar ro'yxati bo'sh."
                            : (_ytTab === "history" ? "Hali qo'yilgan musiqa yo'q." : "No music has been found");
                    }
                }
                if (moreBtn) moreBtn.style.display = _ytNextToken ? "block" : "none";
            } catch (e) {
                if (emptyEl) { emptyEl.style.display = "block"; emptyEl.textContent = "Qidirishda xatolik."; }
            } finally {
                _ytLoading = false;
            }
        }
        function renderYtGrid() {
            const grid = document.getElementById("smGrid");
            if (!grid) return;
            grid.innerHTML = "";
            const favSet = new Set(ytReadArr(YT_FAVS_KEY).map(x => x && x.id).filter(Boolean));
            const frag = document.createDocumentFragment();
            _ytItems.forEach((it, idx) => {
                if (!it || !it.id) return;
                const isFav = favSet.has(it.id);
                const card = document.createElement("div");
                card.setAttribute("role", "button");
                card.tabIndex = 0;
                card.className = "sm-card";
                card.dataset.action = "yt-pick";
                card.dataset.idx = String(idx);
                card.innerHTML = `
                    <div class="sm-thumb">
                        <img src="${escapeHtml(ytThumb(it.id))}" alt="" loading="lazy" decoding="async" />
                        <button type="button" class="sm-star${isFav ? " on" : ""}" data-action="yt-fav" data-id="${escapeHtml(it.id)}" data-stop-prop="1" aria-label="Sevimlilarga">${isFav ? "★" : "☆"}</button>
                        <span class="sm-dur">${escapeHtml(it.duration || "03:00")}</span>
                    </div>
                    <div class="sm-ctitle">${escapeHtml(it.title || "")}</div>
                `;
                frag.appendChild(card);
            });
            grid.appendChild(frag);
        }
        function onYtSearchInput() {
            const s = document.getElementById("smQuery");
            const clr = document.getElementById("smClear");
            if (clr && s) clr.classList.toggle("on", Boolean(s.value.trim()));
            clearTimeout(_ytSearchTimer);
            _ytSearchTimer = setTimeout(() => loadYtItems(true), 320);
        }
        function clearYtSearch() {
            const s = document.getElementById("smQuery");
            if (s) s.value = "";
            const clr = document.getElementById("smClear");
            if (clr) clr.classList.remove("on");
            loadYtItems(true);
        }
        function openYtConfirm(item) {
            _ytSelectedItem = item;
            const cost = Math.max(0, Number(GAME_CONFIG.ytCostHearts) || 9);
            const tImg = document.getElementById("smCImg");
            const tTxt = document.getElementById("smCText");
            if (tImg) tImg.src = ytThumb(item.id);
            if (tTxt) tTxt.textContent = `${item.title || ""} • ${item.duration || "03:00"} — ${cost} ♥️ evaziga ushbu musiqani qo'yishni xohlaysizmi?`;
            const cb = document.getElementById("smCBackdrop");
            if (cb) cb.classList.add("open");
            refreshYtLockCache();
            startYtLockTimerIfNeeded();
        }
        function closeYtConfirm() {
            const cb = document.getElementById("smCBackdrop");
            if (cb) cb.classList.remove("open");
            const bd = document.getElementById("smBackdrop");
            if (!bd || !bd.classList.contains("open")) stopYtLockTimer();
        }
        function confirmPutYtMusic() {
            if (!_ytSelectedItem) return;
            refreshYtLockCache();
            if (getYtRemainingMs() > 0) { syncYtLockUI(); return; }
            const cost = Math.max(0, Number(GAME_CONFIG.ytCostHearts) || 9);
            if (!GAME_STATE.isAdmin && GAME_STATE.currentUser.hearts < cost) {
                showToast(`Yetarli ♥️ yo'q (kerak: ${cost} ♥️)`);
                return;
            }
            if (!GAME_STATE.isAdmin && cost > 0) {
                GAME_STATE.currentUser.hearts -= cost;
            }
            const cdSec = Math.max(0, Number(GAME_CONFIG.ytCooldownSec) || 60);
            _ytLockUntilCache = Date.now() + cdSec * 1000;
            try { localStorage.setItem(getYtLockKey(), String(_ytLockUntilCache)); } catch (_) {}

            const me = GAME_STATE.currentUser;
            if (me.stsMetrics) me.stsMetrics.music = (Number(me.stsMetrics.music) || 0) + 1;

            const recent = ytReadArr(YT_RECENT_KEY).filter(x => x && x.id !== _ytSelectedItem.id);
            recent.unshift(_ytSelectedItem);
            ytWriteArr(YT_RECENT_KEY, recent.slice(0, 30));

            syncBalanceUI();
            scheduleSaveState();
            triggerKlipBroadcast(_ytSelectedItem.title, me.name, "video");
            addChatMessage({ text: `▶ ${me.name} YouTube klip qo'ydi: "${_ytSelectedItem.title}" (-${cost} ♥️)`, isSystem: true });
            closeYtConfirm();
            closeYtMusicModal();
            showToast(`🎶 Musiqa qo'yildi (-${cost} ♥️)`);
        }

