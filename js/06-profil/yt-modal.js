"use strict";
// === YouTube musiqa modali: qidiruv, istalgan YouTube link/ID, sevimlilar, tarix, lock taymer ===
// === YOUTUBE MUSIC MODAL (HTML/CSS bilan 100% mos, 0 narx/cooldown bugi tuzatilgan) ===

const YT_RECENT_KEY = "shisha_v18_yt_recent";
const YT_POPULAR_KEY = "shisha_v18_yt_popular";
const YT_FAVS_KEY = "shisha_v18_yt_favorites";

let _ytTab = "popular";
let _ytItems = [];
let _ytNextToken = "";
let _ytLoading = false;
let _ytReqSeq = 0;
let _ytSearchTimer = null;
let _ytSelectedItem = null;
let _ytLockUntilCache = 0;
let _ytLockTimer = null;
let _ytLastProxyError = "";

function _ytState() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    if (!window.GAME_STATE) window.GAME_STATE = { activeTable: 1, isAdmin: false, currentUser: { name: "O'yinchi", hearts: 0 } };
    return window.GAME_STATE;
}

function _ytConfig() {
    if (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) return GAME_CONFIG;
    return window.GAME_CONFIG || {};
}

function _ytEsc(str) {
    if (typeof escapeHtml === "function") return escapeHtml(String(str == null ? "" : str));
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function _ytSafeHttp(u) {
    if (typeof isSafeHttpUrl === "function") {
        try { return Boolean(isSafeHttpUrl(u)); } catch (_) {}
    }
    return /^https?:\/\/[^\s<>"']+$/i.test(String(u || "").trim());
}

function _ytSafeProxyUrl(u) {
    const s = String(u || "").trim();
    if (!s) return "";
    if (/^\/api\/[A-Za-z0-9_./-]*$/.test(s) && !s.includes("..")) return s;
    return _ytSafeHttp(s) ? s : "";
}

function _decodeYtText(s) {
    return String(s == null ? "" : s)
        .replace(/&#(\d+);/g, (_, n) => {
            const code = Number(n);
            return Number.isFinite(code) ? String.fromCodePoint(code) : "";
        })
        .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
            const code = parseInt(h, 16);
            return Number.isFinite(code) ? String.fromCodePoint(code) : "";
        })
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
}

function _ytToast(msg) {
    try {
        if (typeof showToast === "function") showToast(msg);
    } catch (_) {}
}

function _ytOpenExternal(url) {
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

function _ytExtractId(raw) {
    if (typeof extractYtVideoId === "function") {
        try {
            const id = extractYtVideoId(raw);
            if (id) return id;
        } catch (_) {}
    }
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|music\.youtube\.com\/watch\?(?:[^#\s]*&)?v=)([A-Za-z0-9_-]{11})(?=[&#?/\s]|$)/i);
    if (m && m[1]) return m[1];
    return "";
}

function _ytIsUrlLike(raw) {
    return /https?:\/\/|youtu\.be|youtube\.com/i.test(String(raw || ""));
}

function _ytNormalizeItem(it) {
    if (!it || typeof it !== "object") return null;
    // Turli API formatlarini (o'zimizniki, YouTube Data API v3, Piped, Invidious) qo'llab-quvvatlash
    let rawId = it.id;
    if (rawId && typeof rawId === "object") rawId = rawId.videoId || "";
    if (!rawId && it.videoId) rawId = it.videoId;
    if (!rawId && it.url) rawId = it.url;
    const id = _ytExtractId(rawId);
    if (!id) return null;

    const rawTitle = _decodeYtText(it.title || (it.snippet && it.snippet.title) || `YouTube video (${id})`).trim();
    const author = _decodeYtText(it.author || it.uploaderName || (it.snippet && it.snippet.channelTitle) || "").trim();
    let dur = "";
    if (typeof it.duration === "string" && it.duration.trim()) {
        dur = it.duration.trim();
    } else if (typeof it.duration === "number" && it.duration > 0) {
        dur = _ytFormatSec(it.duration);
    } else if (typeof it.lengthSeconds === "number" && it.lengthSeconds > 0) {
        dur = _ytFormatSec(it.lengthSeconds);
    } else {
        dur = "YT";
    }
    return {
        id,
        title: rawTitle || `YouTube video (${id})`,
        author,
        duration: dur
    };
}

function _ytFormatSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

function getYtCost() {
    const raw = _ytConfig().ytCostHearts;
    if (raw === undefined || raw === null || raw === "") return 9;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 9;
}

function getYtCooldownSec() {
    const raw = _ytConfig().ytCooldownSec;
    if (raw === undefined || raw === null || raw === "") return 60;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 60;
}

function _ytBasePopularTracks() {
    if (typeof YT_POPULAR_TRACKS !== "undefined" && Array.isArray(YT_POPULAR_TRACKS)) {
        return YT_POPULAR_TRACKS;
    }
    if (Array.isArray(window.YT_POPULAR_TRACKS)) return window.YT_POPULAR_TRACKS;
    return [];
}

function _ytMergeUnique(lists) {
    const merged = [];
    const seen = new Set();
    lists.forEach(arr => {
        if (!Array.isArray(arr)) return;
        arr.forEach(raw => {
            const it = _ytNormalizeItem(raw);
            if (it && !seen.has(it.id)) {
                seen.add(it.id);
                merged.push(it);
            }
        });
    });
    return merged;
}

function getYtLockKey() {
    return `shisha_v18_table_${_ytState().activeTable || 1}_yt_lock`;
}

function refreshYtLockCache() {
    try {
        _ytLockUntilCache = Number(localStorage.getItem(getYtLockKey()) || 0) || 0;
    } catch (_) {
        _ytLockUntilCache = 0;
    }
}

function getYtRemainingMs() {
    return Math.max(0, _ytLockUntilCache - Date.now());
}

function stopYtLockTimer() {
    if (_ytLockTimer) {
        clearInterval(_ytLockTimer);
        _ytLockTimer = null;
    }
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
    const cost = getYtCost();
    const isAdm = Boolean(_ytState().isAdmin);

    if (remMs > 0) {
        if (badge) { badge.classList.add("on"); badge.textContent = `⏳ ${sec}s`; }
        if (putBtn) { putBtn.disabled = true; putBtn.textContent = `${sec} s kuting`; }
    } else {
        if (badge) badge.classList.remove("on");
        if (putBtn) {
            putBtn.disabled = false;
            putBtn.textContent = (isAdm || cost === 0) ? "Qo'yish" : `Qo'yish (${cost} ♥️)`;
        }
    }
}

function ytReadArr(key) {
    try {
        const v = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(v) ? v : [];
    } catch (_) {
        return [];
    }
}

function ytWriteArr(key, val) {
    try {
        localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
}

function ytIsFavorite(id) {
    const clean = _ytExtractId(id);
    if (!clean) return false;
    return ytReadArr(YT_FAVS_KEY).some(x => x && _ytExtractId(x.id) === clean);
}

function toggleYtFavorite(id) {
    const cleanId = _ytExtractId(id);
    if (!cleanId) return;
    const pool = _ytMergeUnique([
        _ytItems,
        _ytBasePopularTracks(),
        ytReadArr(YT_POPULAR_KEY),
        ytReadArr(YT_RECENT_KEY),
        ytReadArr(YT_FAVS_KEY)
    ]);
    const item = pool.find(x => x && x.id === cleanId);
    if (!item) return;

    let favs = _ytMergeUnique([ytReadArr(YT_FAVS_KEY)]);
    const exists = favs.some(x => x && x.id === cleanId);
    if (exists) {
        favs = favs.filter(x => x && x.id !== cleanId);
        _ytToast("Sevimlilardan olib tashlandi");
    } else {
        favs.unshift(item);
        _ytToast("★ Sevimlilarga qo'shildi");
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
    const clean = _ytExtractId(id);
    return clean ? `https://i.ytimg.com/vi/${clean}/mqdefault.jpg` : "";
}

async function _ytFetchOEmbed(videoId) {
    const clean = _ytExtractId(videoId);
    if (!clean) return null;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
    try {
        const url = `https://www.youtube.com/oembed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + clean)}&format=json`;
        const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
        if (!res.ok) return null;
        const data = await res.json();
        if (!data || !data.title) return null;
        return {
            id: clean,
            title: _decodeYtText(data.title).trim(),
            author: _decodeYtText(data.author_name || "").trim(),
            duration: "YT"
        };
    } catch (_) {
        return null;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

async function _ytProxyFetch(proxyUrl, query, token) {
    const sep = proxyUrl.includes("?") ? "&" : "?";
    const url = `${proxyUrl}${sep}q=${encodeURIComponent(query)}&limit=15${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 9000) : null;
    try {
        const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
        let data = null;
        try {
            data = await res.json();
        } catch (_) {
            data = null;
        }
        if (!res.ok) {
            const code = (data && data.code) ? String(data.code) : `HTTP_${res.status}`;
            let msg = (data && data.error) ? String(data.error) : "";
            if (code === "MISSING_KEY") {
                msg = "Vercel Environment Variables ichida YT_API_KEY sozlanmagan";
            } else if (code === "quotaExceeded") {
                msg = "YouTube API kunlik limiti tugagan";
            } else if (res.status === 404 && /^\/api\//.test(proxyUrl)) {
                msg = "Bu saytda /api/yt-search topilmadi. GitHub Pages ishlatsangiz Admin Panel -> YT Proxy URL ga https://<vercel-saytingiz>.vercel.app/api/yt-search yozing";
            } else if (!msg) {
                msg = `YouTube qidiruv server xatosi (${res.status})`;
            }
            const err = new Error(msg);
            err.code = code;
            err.status = res.status;
            throw err;
        }
        const rawList = Array.isArray(data)
            ? data
            : (data && Array.isArray(data.items) ? data.items : (data && Array.isArray(data.videos) ? data.videos : []));
        return {
            items: _ytMergeUnique([rawList]),
            nextPageToken: (data && (data.nextPageToken || data.nextpage)) ? String(data.nextPageToken || data.nextpage) : ""
        };
    } catch (err) {
        if (err && err.name === "AbortError") {
            const tErr = new Error("YouTube qidiruv serveri javob bermadi (vaqt tugadi)");
            tErr.code = "TIMEOUT";
            throw tErr;
        }
        throw err;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

function _ytLocalSearch(query) {
    const low = String(query || "").trim().toLowerCase();
    const pool = _ytMergeUnique([
        _ytBasePopularTracks(),
        ytReadArr(YT_POPULAR_KEY),
        ytReadArr(YT_FAVS_KEY),
        ytReadArr(YT_RECENT_KEY)
    ]);
    if (!low) return pool;
    return pool.filter(t => {
        const hay = `${t.title || ""} ${t.author || ""}`.toLowerCase();
        return hay.includes(low);
    });
}

async function ytGlobalSearch(query, token = "") {
    _ytLastProxyError = "";
    const q = String(query || "").trim();
    if (!q) {
        return { items: _ytLocalSearch(""), nextPageToken: "" };
    }

    // 1) Foydalanuvchi YouTube havola yoki 11-belgili ID tashlagan bo'lsa — darhol o'qiymiz!
    const extractedId = _ytExtractId(q);
    if (extractedId && (_ytIsUrlLike(q) || /^[A-Za-z0-9_-]{11}$/.test(q))) {
        const meta = await _ytFetchOEmbed(extractedId);
        const directItem = meta || {
            id: extractedId,
            title: `YouTube video (${extractedId})`,
            author: "",
            duration: "YT"
        };
        if (_ytIsUrlLike(q)) {
            return { items: [directItem], nextPageToken: "" };
        }
        const localHits = _ytLocalSearch(q);
        if (meta) {
            return { items: _ytMergeUnique([[directItem], localHits]), nextPageToken: "" };
        }
        if (localHits.length) {
            return { items: _ytMergeUnique([localHits, [directItem]]), nextPageToken: "" };
        }
        return { items: [directItem], nextPageToken: "" };
    }

    // 2) Admin Panelda YT Proxy URL sozlangan bo'lsa (nisbiy /api/yt-search ham, to'liq https://... ham ishlaydi)
    const configuredProxy = _ytSafeProxyUrl(_ytConfig().ytProxySearchUrl);
    const isVercelHost = typeof window !== "undefined" && window.location && /\.vercel\.app$/i.test(window.location.hostname || "");
    const proxyUrl = configuredProxy || (isVercelHost ? "/api/yt-search" : "");
    if (proxyUrl) {
        try {
            const proxyRes = await _ytProxyFetch(proxyUrl, q, token);
            if (proxyRes.items.length || token) return proxyRes;
        } catch (err) {
            _ytLastProxyError = (err && err.message) ? String(err.message) : "YouTube qidiruv xatosi";
            if (!configuredProxy && err && err.status === 404) {
                _ytLastProxyError = "";
            }
            try { console.warn("[YT Search]", err); } catch (_) {}
        }
    }

    // 3) Proxy bo'lmasa yoki xato bersa — lokal katalog, sevimlilar va tarixdan qidiruv
    return { items: _ytLocalSearch(q), nextPageToken: "" };
}

function _bindYtSearchExtras() {
    const qEl = document.getElementById("smQuery");
    if (!qEl) return;
    if (!qEl.placeholder || !/link|havola/i.test(qEl.placeholder)) {
        qEl.placeholder = "YouTube link (youtu.be / watch?v=) yoki nom...";
    }
    if (qEl._ytExtrasBound) return;
    qEl._ytExtrasBound = true;

    qEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            clearTimeout(_ytSearchTimer);
            loadYtItems(true);
        }
    });
    qEl.addEventListener("paste", () => {
        setTimeout(() => {
            const clr = document.getElementById("smClear");
            if (clr) clr.classList.toggle("on", Boolean(qEl.value.trim()));
            if (_ytExtractId(qEl.value)) {
                clearTimeout(_ytSearchTimer);
                loadYtItems(true);
            }
        }, 40);
    });
}

function openYtMusicModal(initialTab = "popular") {
    const bd = document.getElementById("smBackdrop");
    if (bd) bd.classList.add("open");
    _bindYtSearchExtras();
    refreshYtLockCache();
    switchYtTab(initialTab);
    startYtLockTimerIfNeeded();
}

function closeYtMusicModal() {
    window.__ytDedicateTarget = "";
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
        popular: "Ommabop kliplar",
        favorites: "Sevimli musiqalar",
        history: "Yaqinda qo'yilganlar",
        search: "YouTube link yoki nom qidirish"
    };
    const headEl = document.getElementById("smHeading");
    if (headEl) headEl.textContent = headingMap[safeTab] || "Musiqa";
    const searchBox = document.getElementById("smSearchBox");
    if (searchBox) searchBox.style.display = safeTab === "search" ? "flex" : "none";
    const qEl = document.getElementById("smQuery");
    if (qEl && safeTab !== "search") qEl.value = "";
    const clr = document.getElementById("smClear");
    if (clr) clr.classList.toggle("on", Boolean(qEl && qEl.value.trim()));
    _bindYtSearchExtras();
    loadYtItems(true);
    if (safeTab === "search" && qEl) setTimeout(() => { try { qEl.focus(); } catch (_) {} }, 60);
}

function _renderYtEmptyWithHelper(emptyEl, queryText) {
    if (!emptyEl) return;
    emptyEl.style.display = "block";
    if (_ytTab === "favorites") {
        emptyEl.textContent = "Sevimlilar ro'yxati bo'sh. Klip ustidagi ★ tugmasini bosing.";
        return;
    }
    if (_ytTab === "history") {
        emptyEl.textContent = "Hali qo'yilgan musiqa yo'q.";
        return;
    }
    if (_ytTab === "search" && queryText) {
        const searchUrl = "https://www.youtube.com/results?search_query=" + encodeURIComponent(queryText);
        const errHtml = _ytLastProxyError
            ? `<div style="margin-bottom:6px;padding:5px 8px;border-radius:8px;background:rgba(239,68,68,.18);border:1px solid rgba(239,68,68,.45);color:#fecaca;font-size:10.5px;">⚠️ ${_ytEsc(_ytLastProxyError)}</div>`
            : "";
        emptyEl.innerHTML = [
            '<div style="line-height:1.45;">',
            errHtml,
            'Topilmadi. Istalgan <b>YouTube linkini</b> (youtu.be/... yoki youtube.com/watch?v=...) shu qidiruvga tashlang — klip darhol ochiladi!',
            '<div style="margin-top:8px;">',
            `<button type="button" id="smOpenYtSearchBtn" style="border:1px solid rgba(244,63,94,.6);background:rgba(244,63,94,.22);color:#fff;border-radius:8px;padding:6px 12px;font-size:11.5px;font-weight:700;cursor:pointer;">YouTube'dan topish ↗</button>`,
            '</div></div>'
        ].join("");
        const btn = document.getElementById("smOpenYtSearchBtn");
        if (btn) {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                _ytOpenExternal(searchUrl);
            });
        }
        return;
    }
    emptyEl.textContent = _ytTab === "search"
        ? "Istalgan YouTube video linkini (https://youtu.be/...) yoki 11-belgili ID sini yuqoriga joylashtiring."
        : "Hozircha ommabop kliplar ro'yxati bo'sh. «Qidiruv» bo'limida YouTube link tashlab qo'yishingiz mumkin.";
}

async function loadYtItems(reset = true) {
    const reqId = ++_ytReqSeq;
    const queryEl = document.getElementById("smQuery");
    const q = (_ytTab === "search" && queryEl) ? queryEl.value.trim() : "";
    const grid = document.getElementById("smGrid");
    const emptyEl = document.getElementById("smEmpty");
    const moreBtn = document.getElementById("smMore");

    if (reset) {
        _ytItems = [];
        _ytNextToken = "";
        if (grid) grid.innerHTML = "";
    }
    _ytLoading = true;
    if (emptyEl) {
        emptyEl.style.display = "block";
        emptyEl.textContent = "Yuklanmoqda...";
    }
    if (moreBtn) moreBtn.style.display = "none";

    try {
        let nextToken = "";
        let resultItems = [];

        if (_ytTab === "search") {
            const data = await ytGlobalSearch(q, reset ? "" : _ytNextToken);
            resultItems = reset ? (data.items || []) : _ytMergeUnique([_ytItems, data.items || []]);
            nextToken = data.nextPageToken || "";
        } else if (_ytTab === "popular") {
            resultItems = _ytMergeUnique([_ytBasePopularTracks(), ytReadArr(YT_POPULAR_KEY)]);
        } else if (_ytTab === "favorites") {
            resultItems = _ytMergeUnique([ytReadArr(YT_FAVS_KEY)]);
        } else {
            resultItems = _ytMergeUnique([ytReadArr(YT_RECENT_KEY)]);
        }

        // Eski so'rov kech qaytsa yangi natijani bosib ketmasin
        if (reqId !== _ytReqSeq) return;

        _ytItems = resultItems;
        _ytNextToken = nextToken;
        renderYtGrid();

        if (emptyEl) {
            if (_ytItems.length) {
                emptyEl.style.display = "none";
            } else {
                _renderYtEmptyWithHelper(emptyEl, q);
            }
        }
        if (moreBtn) moreBtn.style.display = _ytNextToken ? "block" : "none";
    } catch (_) {
        if (reqId !== _ytReqSeq) return;
        if (emptyEl) _renderYtEmptyWithHelper(emptyEl, q);
    } finally {
        if (reqId === _ytReqSeq) _ytLoading = false;
    }
}

function renderYtGrid() {
    const grid = document.getElementById("smGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const favSet = new Set(
        ytReadArr(YT_FAVS_KEY).map(x => x && _ytExtractId(x.id)).filter(Boolean)
    );
    const frag = document.createDocumentFragment();
    _ytItems.forEach((it, idx) => {
        if (!it || !it.id) return;
        const cleanId = _ytExtractId(it.id);
        if (!cleanId) return;
        const isFav = favSet.has(cleanId);
        const card = document.createElement("div");
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        card.className = "sm-card";
        card.dataset.action = "yt-pick";
        card.dataset.idx = String(idx);
        card.innerHTML = `
            <div class="sm-thumb">
                <img src="${_ytEsc(ytThumb(cleanId))}" alt="" loading="lazy" decoding="async" />
                <button type="button" class="sm-star${isFav ? " on" : ""}" data-action="yt-fav" data-id="${_ytEsc(cleanId)}" data-stop-prop="1" aria-label="Sevimlilarga">${isFav ? "★" : "☆"}</button>
                <span class="sm-dur">${_ytEsc(it.duration || "YT")}</span>
            </div>
            <div class="sm-ctitle">${_ytEsc(it.title || "")}</div>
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
    const delay = (s && _ytIsUrlLike(s.value)) ? 80 : 300;
    _ytSearchTimer = setTimeout(() => loadYtItems(true), delay);
}

function clearYtSearch() {
    const s = document.getElementById("smQuery");
    if (s) s.value = "";
    const clr = document.getElementById("smClear");
    if (clr) clr.classList.remove("on");
    clearTimeout(_ytSearchTimer);
    loadYtItems(true);
}

function openYtConfirm(item) {
    const norm = _ytNormalizeItem(item);
    if (!norm) {
        _ytToast("Noto'g'ri YouTube video havolasi");
        return;
    }
    _ytSelectedItem = norm;
    const cost = getYtCost();
    const isAdm = Boolean(_ytState().isAdmin);
    const tImg = document.getElementById("smCImg");
    const tTxt = document.getElementById("smCText");
    if (tImg) tImg.src = ytThumb(norm.id);
    if (tTxt) {
        const priceLabel = (isAdm || cost === 0) ? "Bepul" : `${cost} ♥️ evaziga`;
        const target = String(window.__ytDedicateTarget || "").trim();
        tTxt.textContent = target
            ? `${norm.title} • ${norm.duration || "YT"} — ${target} ga bag'ishlab ${priceLabel} qo'yishni xohlaysizmi?`
            : `${norm.title} • ${norm.duration || "YT"} — ${priceLabel} ushbu klipni qo'yishni xohlaysizmi?`;
    }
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
    const item = _ytNormalizeItem(_ytSelectedItem);
    if (!item) {
        _ytSelectedItem = null;
        _ytToast("Noto'g'ri YouTube video ID");
        closeYtConfirm();
        return;
    }

    refreshYtLockCache();
    if (getYtRemainingMs() > 0) {
        syncYtLockUI();
        return;
    }

    const st = _ytState();
    const me = st.currentUser || (st.currentUser = { name: "O'yinchi", hearts: 0 });
    const cost = getYtCost();
    const curHearts = Number(me.hearts) || 0;
    const isAdm = Boolean(st.isAdmin);

    if (!isAdm && cost > 0 && curHearts < cost) {
        _ytToast(`Yetarli ♥️ yo'q (kerak: ${cost} ♥️)`);
        return;
    }

    // Ikki marta yechib ketmasligi uchun darhol tozalaymiz
    _ytSelectedItem = null;

    if (!isAdm && cost > 0) {
        me.hearts = curHearts - cost;
    }

    const cdSec = getYtCooldownSec();
    _ytLockUntilCache = Date.now() + cdSec * 1000;
    try {
        localStorage.setItem(getYtLockKey(), String(_ytLockUntilCache));
    } catch (_) {}

    if (me.stsMetrics) {
        me.stsMetrics.music = (Number(me.stsMetrics.music) || 0) + 1;
    }

    // Yaqinda qo'yilganlar tarixiga saqlash
    const recent = _ytMergeUnique([[item], ytReadArr(YT_RECENT_KEY)]);
    ytWriteArr(YT_RECENT_KEY, recent.slice(0, 30));

    st.activeMusicVideoId = item.id;
    st.activeMusicTrack = item.title;
    st.activeMusicOwner = me.name || "O'yinchi";

    try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
    try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}

    // Real YouTube video klipni ishga tushiramiz (videoId 4-argument sifatida uzatiladi!)
    if (typeof triggerKlipBroadcast === "function") {
        triggerKlipBroadcast(item.title, me.name || "O'yinchi", "video", item.id);
    }

    const costTxt = (isAdm || cost === 0) ? "bepul" : `-${cost} ♥️`;
    try {
        const target = String(window.__ytDedicateTarget || "").trim();
        if (typeof addChatMessage === "function") {
            addChatMessage({
                text: target
                    ? `🎵 ${me.name || "O'yinchi"} → ${target} ga YouTube klip qo'ydi: "${item.title}" (${costTxt})`
                    : `▶ ${me.name || "O'yinchi"} YouTube klip qo'ydi: "${item.title}" (${costTxt})`,
                isSystem: true
            });
        }
        window.__ytDedicateTarget = "";
    } catch (_) {}

    closeYtConfirm();
    closeYtMusicModal();
    _ytToast(`🎶 Klip qo'yildi (${costTxt})`);
}

// Global eksport
window.getYtCost = getYtCost;
window.getYtCooldownSec = getYtCooldownSec;
window.getYtLockKey = getYtLockKey;
window.refreshYtLockCache = refreshYtLockCache;
window.getYtRemainingMs = getYtRemainingMs;
window.stopYtLockTimer = stopYtLockTimer;
window.startYtLockTimerIfNeeded = startYtLockTimerIfNeeded;
window.syncYtLockUI = syncYtLockUI;
window.ytReadArr = ytReadArr;
window.ytWriteArr = ytWriteArr;
window.ytIsFavorite = ytIsFavorite;
window.toggleYtFavorite = toggleYtFavorite;
window.ytThumb = ytThumb;
window.ytGlobalSearch = ytGlobalSearch;
window.openYtMusicModal = openYtMusicModal;
window.closeYtMusicModal = closeYtMusicModal;
window.switchYtTab = switchYtTab;
window.loadYtItems = loadYtItems;
window.renderYtGrid = renderYtGrid;
window.onYtSearchInput = onYtSearchInput;
window.clearYtSearch = clearYtSearch;
window.openYtConfirm = openYtConfirm;
window.closeYtConfirm = closeYtConfirm;
window.confirmPutYtMusic = confirmPutYtMusic;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _bindYtSearchExtras);
} else {
    _bindYtSearchExtras();
}
