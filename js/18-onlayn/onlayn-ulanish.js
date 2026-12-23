"use strict";
// ============================================================================
// === SHISHA-GAME: SUPABASE + REALTIME ONLAYN MODUL (v2.2 — auth_key export fix) ===
// GitHub'ga yuklashda `js/18-onlayn/onlayn-ulanish.js` nomida saqlang.
// Tuzatishlar:
//   - _authKey endi window.__SHISHA_AUTH_KEY va window.ShishaOnline.getAuthKey() orqali eksport qilinadi
//   - _applyCurrentUser endi DB da hearts=0 bo'lsa lokal balansni (7000+) 0 ga tushirmaydi
//   - _setCurrentTablePlayers / _rebuildOnlinePlayers o'z avataridagi hearts=0 ni lokal qiymat bilan moslaydi
//   - syncProfilePatch endi { ok: true, player } / { ok: false, error } qaytaradi (profil-realtime-sync.js bilan mos)
//   - Offline/fallback rejimda hearts: 0 va spins: 5 qattiq yozilmaydi
//   - switchTable endi har doim aniq natija ({ ok, full, busy, error }) qaytaradi
//   - Presence va DB ma'lumotlari miltillamasdan birlashtiriladi (mehmonlar urishmaydi)
//   - Polling paytida eski stol ma'lumoti yangi stolni bosib yubormaydi
//   - Blok, do'st va .winner-ring kabi lokal holatlar yangilanishda o'chib ketmaydi
//   - kick_vote kabi real-vaqt voqealar uchun broadcastEvent / onTableEvent qo'shildi
//   - pagehide / visibilitychange orqali chiqish va darhol yangilanish qo'shildi
//   - syncProfilePatch endi _trackPresence() ni darhol yangilaydi
//   - Base64 (<= 250KB) va https:// avatarlar to'g'ri qo'llab-quvvatlanadi
// ============================================================================

(function () {
    const SEAT_POSITIONS = [
        { x: 15, y: 17, angle: 315 },
        { x: 38, y: 12, angle: 342 },
        { x: 62, y: 12, angle: 18 },
        { x: 85, y: 17, angle: 45 },
        { x: 90, y: 39, angle: 76 },
        { x: 90, y: 61, angle: 104 },
        { x: 85, y: 83, angle: 135 },
        { x: 62, y: 88, angle: 162 },
        { x: 38, y: 88, angle: 198 },
        { x: 15, y: 83, angle: 225 },
        { x: 10, y: 61, angle: 256 },
        { x: 10, y: 39, angle: 284 }
    ];

    const AVATAR_COLORS = [
        "from-pink-500 to-rose-500",
        "from-blue-500 to-cyan-500",
        "from-fuchsia-500 to-purple-500",
        "from-amber-500 to-orange-500",
        "from-emerald-500 to-teal-600",
        "from-violet-500 to-purple-600",
        "from-sky-500 to-indigo-600",
        "from-rose-400 to-pink-600"
    ];

    const GUEST_KEY_STORAGE = "shisha_v19_guest_auth_key";
    const GUEST_NAME_STORAGE = "shisha_v19_guest_name";
    const MAX_SEEN_MSG_IDS = 500;
    const KICK_COOLDOWN_MS = 120 * 1000;

    const CFG = window.ONLINE_CONFIG || {};
    let _sb = null;
    let _authKey = "";
    let _tgUser = null;
    let _tgInitData = "";
    let _initializing = false;
    let _started = false;
    let _registered = false;
    let _presenceChannel = null;
    let _tableChannel = null;
    let _activeChannelTable = 0;
    let _hbTimer = null;
    let _pollTimer = null;
    let _seenMsgIds = new Set();
    let _switchingTable = false;
    let _chatHooked = false;
    let _lifecycleBound = false;
    let _lentaBridgeBound = false;
    let _lastRefreshAt = 0;
    let _tableReqSeq = 0;
    let _msgReqSeq = 0;
    let _leavingSent = false;

    // DB va Presence qatlamlari alohida saqlanadi (miltillashni to'xtatish uchun)
    let _dbOnlineRows = [];
    let _presenceRows = [];

    // Boshqa modullar (chiqarish-va-blok.js va b.) obuna bo'ladigan jadval voqealari
    const _customEventHandlers = Object.create(null);

    function _getConfig() {
        return window.ONLINE_CONFIG || CFG;
    }

    function _getSb() {
        if (_sb) return _sb;
        if (window.sb && typeof window.sb.rpc === "function") {
            _sb = window.sb;
            return _sb;
        }
        const c = _getConfig();
        const url = String(c.SUPABASE_URL || "").trim();
        const key = String(c.SUPABASE_ANON_KEY || "").trim();
        if (!url || !key) return null;
        if (window.supabase && typeof window.supabase.createClient === "function") {
            try {
                _sb = window.supabase.createClient(url, key, {
                    realtime: { params: { eventsPerSecond: 10 } }
                });
                window.sb = _sb;
                return _sb;
            } catch (e) {
                console.warn("Supabase createClient xatosi:", e);
                return null;
            }
        }
        return null;
    }

    // Darhol window.sb ni tayyorlab qo'yamiz (bon-config-va-ui.js ham shuni oladi)
    _getSb();

    function _readTgUser() {
        try {
            const wa = window.Telegram && window.Telegram.WebApp;
            if (!wa) return null;
            try { wa.ready(); } catch (_) {}
            try { wa.expand(); } catch (_) {}
            _tgInitData = String(wa.initData || "");
            const u = wa.initDataUnsafe && wa.initDataUnsafe.user;
            return (u && u.id) ? u : null;
        } catch (_) {
            return null;
        }
    }

    function _isLocalAdminUsername(tgUser) {
        if (!tgUser) return false;
        const c = _getConfig();
        const allowIds = Array.isArray(c.ADMIN_TG_IDS) ? c.ADMIN_TG_IDS.map(String) : [];
        if (allowIds.length > 0 && allowIds.includes(String(tgUser.id))) return true;
        const targetUn = String(c.ADMIN_TG_USERNAME || "Jm_1415").replace(/^@+/, "").trim().toLowerCase();
        const myUn = String(tgUser.username || "").replace(/^@+/, "").trim().toLowerCase();
        return Boolean(targetUn && myUn && myUn === targetUn);
    }

    function _getOrCreateGuestKey() {
        try {
            let k = localStorage.getItem(GUEST_KEY_STORAGE);
            if (k && k.length >= 10) return k;
            const rand = (window.crypto && crypto.randomUUID)
                ? crypto.randomUUID()
                : (Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 12));
            k = "guest:" + rand;
            localStorage.setItem(GUEST_KEY_STORAGE, k);
            return k;
        } catch (_) {
            return "guest:" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
        }
    }

    function _getGuestDisplayName() {
        try {
            let n = localStorage.getItem(GUEST_NAME_STORAGE);
            if (n) return n;
            const num = Math.floor(100 + Math.random() * 899);
            n = "Mehmon " + num;
            localStorage.setItem(GUEST_NAME_STORAGE, n);
            return n;
        } catch (_) {
            return "O'yinchi";
        }
    }

    function _pickSeatCoord(seatSlot, idx) {
        const s = Number(seatSlot);
        const posIdx = (Number.isFinite(s) && s >= 1 && s <= 12) ? (s - 1) : (Math.max(0, Number(idx) || 0) % SEAT_POSITIONS.length);
        return SEAT_POSITIONS[posIdx];
    }

    function _pickColor(pid, rawColor) {
        if (rawColor && String(rawColor).startsWith("from-")) return rawColor;
        const n = Math.abs(Number(pid) || 0);
        return AVATAR_COLORS[n % AVATAR_COLORS.length];
    }

    function _safeAvatar(url, forPresence) {
        const u = String(url || "").trim();
        if (!u) return "";
        if (/^https:\/\/[^\s<>"']+$/i.test(u) && u.length <= 1000) return u;
        if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(u)) {
            if (!forPresence && u.length <= 250000) return u;
            if (forPresence && u.length <= 120000) return u;
        }
        return "";
    }

    function _playerIdentityKey(rowOrPlayer) {
        if (!rowOrPlayer) return "";
        const pid = Number(rowOrPlayer.player_id || rowOrPlayer.pid || 0);
        if (pid > 0) return "pid:" + pid;
        const id = String(rowOrPlayer.id || "").trim();
        if (id && id !== "guest" && id !== "me") return "id:" + id;
        const ak = String(rowOrPlayer.presence_key || rowOrPlayer.auth_key || "").trim();
        if (ak) return "pk:" + ak;
        const name = String(rowOrPlayer.name || "").trim().toLowerCase();
        return name ? ("name:" + name) : "";
    }

    function _getBlockedFlag(mapped) {
        try {
            if (typeof window.isPlayerBlocked === "function") {
                return Boolean(window.isPlayerBlocked(mapped));
            }
        } catch (_) {}
        return false;
    }

    function _isKickedFromTable(tableNum, rowOrPlayer) {
        const gs = window.GAME_STATE;
        if (!gs || !gs.kickedFromTable) return false;
        const map = gs.kickedFromTable[String(Number(tableNum) || 1)];
        if (!map || typeof map !== "object") return false;
        const now = Date.now();
        const pid = Number(rowOrPlayer.player_id || rowOrPlayer.pid || 0);
        const id = String(rowOrPlayer.id || (pid > 0 ? "p-" + pid : ""));
        const checks = [];
        if (pid > 0) checks.push("pid:" + pid);
        if (id) checks.push("id:" + id);
        for (const k of checks) {
            if (Number(map[k]) > now) return true;
            if (map[k] && Number(map[k]) <= now) delete map[k];
        }
        return false;
    }

    function _markKickedOnTable(tableNum, targetPid, targetId, durationMs) {
        if (typeof GAME_STATE === "undefined" || !GAME_STATE) return;
        if (!GAME_STATE.kickedFromTable || typeof GAME_STATE.kickedFromTable !== "object") {
            GAME_STATE.kickedFromTable = {};
        }
        const tk = String(Number(tableNum) || Number(GAME_STATE.activeTable) || 1);
        if (!GAME_STATE.kickedFromTable[tk]) GAME_STATE.kickedFromTable[tk] = {};
        const until = Date.now() + (Number(durationMs) || KICK_COOLDOWN_MS);
        const pid = Number(targetPid) || 0;
        if (pid > 0) GAME_STATE.kickedFromTable[tk]["pid:" + pid] = until;
        if (targetId) GAME_STATE.kickedFromTable[tk]["id:" + String(targetId)] = until;
    }

    function _syncLocalBalancesToSelf(p) {
        if (!p || typeof GAME_STATE === "undefined" || !GAME_STATE || !GAME_STATE.currentUser) return;
        const me = GAME_STATE.currentUser;
        const mePid = Number(me.pid) || 0;
        const meId = String(me.id || "");
        const isMe = (mePid > 0 && Number(p.pid) === mePid) || (meId && String(p.id) === meId);
        if (!isMe) return;
        if ((Number(p.hearts) || 0) === 0 && (Number(me.hearts) || 0) > 0) p.hearts = Number(me.hearts);
        if ((Number(p.gifts) || 0) === 0 && (Number(me.gifts) || 0) > 0) p.gifts = Number(me.gifts);
        if ((Number(p.wins) || 0) === 0 && (Number(me.wins) || 0) > 0) p.wins = Number(me.wins);
        if ((Number(p.likes555) || 0) === 0 && (Number(me.likes555) || 0) > 0) p.likes555 = Number(me.likes555);
    }

    function _mapDbPlayer(row, idx) {
        const pid = Number(row.player_id || row.pid || 0);
        const slot = Number(row.seat_slot || 0) || null;
        const coord = _pickSeatCoord(slot, idx);
        const stats = (row.stats_json && typeof row.stats_json === "object") ? row.stats_json : {};
        const avatarUrl = _safeAvatar(row.avatar_url || row.customAvatar, false);
        const name = String(row.name || "O'yinchi").trim() || "O'yinchi";
        const idVal = pid > 0 ? ("p-" + pid) : String(row.id || row.presence_key || ("guest-" + idx));
        const banner = avatarUrl || ("https://placehold.co/640x420/261248/f472b6?text=" + encodeURIComponent("ID " + (pid || "")));
        const raw = {
            id: idVal,
            pid: pid,
            username: String(row.tg_username || row.username || ""),
            role: String(row.role || "user"),
            name: name,
            emoji: String(row.emoji || "🙂"),
            gender: String(row.gender || "Erkak"),
            age: Number(row.age) || 20,
            country: String(row.country || "O'zbekiston"),
            city: String(row.city || ""),
            color: _pickColor(pid, row.color),
            x: coord.x,
            y: coord.y,
            angle: coord.angle,
            seatSlot: slot,
            tableNum: Number(row.table_num || row.tableNum || (window.GAME_STATE && GAME_STATE.activeTable) || 1),
            customAvatar: avatarUrl,
            banner: banner,
            hearts: Number(row.hearts) || 0,
            barabanSpins: Number(row.spins) || 0,
            vip: Boolean(row.vip),
            top: Boolean(row.top),
            level: Number(row.level) || 1,
            statusBadge: String(row.status_badge || (pid === 1 ? "⭐ ID 1" : "🆕 Yangi")),
            quote: String(row.quote || ""),
            bio: String(row.bio || ""),
            tableFrame: String(row.table_frame || row.tableFrame || "none"),
            nickFrame: String(row.nick_frame || row.nickFrame || "none"),
            bannerFrameKey: String(row.banner_frame_key || "default_lux"),
            uxajFrame: String(row.uxaj_frame || row.uxajFrame || "none"),
            ownedUxajFrames: Array.isArray(row.ownedUxajFrames) ? row.ownedUxajFrames : ["none"],
            likes555: Number(row.likes555) || 0,
            gifts: Number(row.gifts) || 0,
            wins: Number(row.wins) || 0,
            rank: Number(row.rank) || 0,
            collection: String(row.collection || "0/12 buyum"),
            isFriend: Boolean(row.isFriend),
            isBlocked: Boolean(row.isBlocked),
            uxajHolder: row.uxajHolder || null,
            uxajEmpty: row.uxajEmpty !== undefined ? Boolean(row.uxajEmpty) : true,
            uxajLocked: Boolean(row.uxajLocked),
            kissBlocked: Boolean(row.kissBlocked),
            friends: Array.isArray(row.friends) ? row.friends : [],
            history: Array.isArray(row.history) ? row.history : [],
            gallery: Array.isArray(row.gallery) ? row.gallery : [],
            inventory: (row.inventory && typeof row.inventory === "object") ? row.inventory : {},
            isOnline: row.is_online !== false,
            stsMetrics: {
                kiss: Number(stats.kiss || (row.stsMetrics && row.stsMetrics.kiss)) || 0,
                kissRank: 0,
                music: Number(stats.music || (row.stsMetrics && row.stsMetrics.music)) || 0,
                musicRank: 0,
                smile: Number(stats.smile || (row.stsMetrics && row.stsMetrics.smile)) || 0,
                smileRank: 0,
                kick: Number(stats.kick || (row.stsMetrics && row.stsMetrics.kick)) || 0,
                kickRank: 0
            }
        };
        const out = (typeof normalizePlayer === "function")
            ? Object.assign({}, raw, normalizePlayer(raw, idx), {
                id: raw.id,
                pid: raw.pid,
                x: raw.x,
                y: raw.y,
                angle: raw.angle,
                seatSlot: raw.seatSlot,
                tableNum: raw.tableNum,
                role: raw.role,
                username: raw.username,
                customAvatar: raw.customAvatar,
                isOnline: raw.isOnline
            })
            : raw;
        if (_getBlockedFlag(out)) out.isBlocked = true;
        return out;
    }

    function _applyCurrentUser(mapped, isServerAdmin) {
        if (typeof GAME_STATE === "undefined" || !GAME_STATE) return;
        const prev = GAME_STATE.currentUser || {};
        const prevPid = Number(prev.pid) || 0;
        const nextPid = Number(mapped.pid) || 0;
        const sameOrBinding = (!prevPid || !nextPid || prevPid === nextPid);

        const prevHearts = Math.max(0, Math.floor(Number(prev.hearts) || 0));
        const dbHearts = Math.max(0, Math.floor(Number(mapped.hearts) || 0));
        const keepHearts = (sameOrBinding && dbHearts === 0 && prevHearts > 0) ? prevHearts : dbHearts;
        if (sameOrBinding && dbHearts === 0 && prevHearts > 0) {
            window.__SHISHA_DB_HEARTS_ZERO = true;
        }

        const prevGifts = Math.max(0, Math.floor(Number(prev.gifts) || 0));
        const dbGifts = Math.max(0, Math.floor(Number(mapped.gifts) || 0));
        const prevWins = Math.max(0, Math.floor(Number(prev.wins) || 0));
        const dbWins = Math.max(0, Math.floor(Number(mapped.wins) || 0));
        const prevLikes = Math.max(0, Math.floor(Number(prev.likes555) || 0));
        const dbLikes = Math.max(0, Math.floor(Number(mapped.likes555) || 0));

        GAME_STATE.currentUser = Object.assign({}, prev, mapped, {
            hearts: keepHearts,
            gifts: (sameOrBinding && dbGifts === 0 && prevGifts > 0) ? prevGifts : dbGifts,
            wins: (sameOrBinding && dbWins === 0 && prevWins > 0) ? prevWins : dbWins,
            likes555: (sameOrBinding && dbLikes === 0 && prevLikes > 0) ? prevLikes : dbLikes,
            inventory: prev.inventory || mapped.inventory || {},
            friends: Array.isArray(prev.friends) ? prev.friends : [],
            history: Array.isArray(prev.history) ? prev.history : [],
            gallery: Array.isArray(prev.gallery) ? prev.gallery : []
        });
        GAME_STATE.isAdmin = Boolean(isServerAdmin);
        window.IS_ADMIN = Boolean(isServerAdmin);
        window.CURRENT_USER = GAME_STATE.currentUser;
        if (mapped.tableNum >= 1 && mapped.tableNum <= 99) {
            GAME_STATE.activeTable = mapped.tableNum;
        }
        try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
        try { if (typeof applyGlobalConfigUI === "function") applyGlobalConfigUI(); } catch (_) {}
        try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
        try { if (typeof updateHeaderTableBadge === "function") updateHeaderTableBadge(GAME_STATE.activeTable); } catch (_) {}
    }

    // DB va Presence qatlamlarini miltillamasdan birlashtirish
    function _rebuildOnlinePlayers() {
        const merged = new Map();

        // 1) DB dan kelgan to'liq profillar (bazaviy haqiqat)
        _dbOnlineRows.forEach((row, idx) => {
            const key = _playerIdentityKey(row);
            if (!key) return;
            const mapped = _mapDbPlayer(row, idx);
            _syncLocalBalancesToSelf(mapped);
            merged.set(key, mapped);
        });

        // 2) Realtime Presence dan kelgan jonli ma'lumotlar (ustiga birlashtiramiz)
        _presenceRows.forEach((entry, idx) => {
            const key = _playerIdentityKey(entry);
            if (!key) return;
            const prev = merged.get(key);
            if (prev) {
                const liveTable = Number(entry.table_num || entry.tableNum);
                const liveSlot = Number(entry.seat_slot || entry.seatSlot);
                if (Number.isFinite(liveTable) && liveTable >= 1 && liveTable <= 99) prev.tableNum = liveTable;
                if (Number.isFinite(liveSlot) && liveSlot >= 1 && liveSlot <= 12) prev.seatSlot = liveSlot;
                if (entry.name) prev.name = String(entry.name);
                if (entry.emoji) prev.emoji = String(entry.emoji);
                if (entry.gender) prev.gender = String(entry.gender);
                if (entry.table_frame) prev.tableFrame = String(entry.table_frame);
                if (entry.nick_frame) prev.nickFrame = String(entry.nick_frame);
                const liveAv = _safeAvatar(entry.avatar_url, false);
                if (liveAv) prev.customAvatar = liveAv;
                prev.isOnline = true;
                _syncLocalBalancesToSelf(prev);
            } else {
                const mapped = _mapDbPlayer(entry, _dbOnlineRows.length + idx);
                _syncLocalBalancesToSelf(mapped);
                merged.set(key, mapped);
            }
        });

        const list = Array.from(merged.values());
        window.ONLINE_PLAYERS = list;
        if (typeof GAME_STATE !== "undefined" && GAME_STATE) {
            const tablesMap = {};
            for (const p of list) {
                const t = Number(p.tableNum) || 1;
                if (!tablesMap[t]) tablesMap[t] = { players: [] };
                tablesMap[t].players.push(p);
            }
            GAME_STATE.tables = tablesMap;
        }
    }

    function _mergeWithExistingPlayer(nextP, existingMap) {
        const key = _playerIdentityKey(nextP);
        const prev = key ? existingMap.get(key) : null;
        if (prev) {
            nextP.isFriend = Boolean(prev.isFriend || nextP.isFriend);
            nextP.isBlocked = Boolean(prev.isBlocked || nextP.isBlocked || _getBlockedFlag(nextP));
            nextP.uxajHolder = prev.uxajHolder != null ? prev.uxajHolder : nextP.uxajHolder;
            nextP.uxajEmpty = prev.uxajEmpty !== undefined ? prev.uxajEmpty : nextP.uxajEmpty;
            nextP.uxajLocked = Boolean(prev.uxajLocked || nextP.uxajLocked);
            if (prev.uxajFrame && prev.uxajFrame !== "none" && (!nextP.uxajFrame || nextP.uxajFrame === "none")) nextP.uxajFrame = prev.uxajFrame;
            if (Array.isArray(prev.ownedUxajFrames) && prev.ownedUxajFrames.length > 1) nextP.ownedUxajFrames = Array.from(new Set([...(nextP.ownedUxajFrames || ["none"]), ...prev.ownedUxajFrames]));
            nextP.kissBlocked = Boolean(prev.kissBlocked || nextP.kissBlocked);
            if (!nextP.customAvatar && prev.customAvatar && !String(prev.customAvatar).startsWith("https://placehold.co")) {
                nextP.customAvatar = prev.customAvatar;
            }
            if (Array.isArray(prev.friends) && prev.friends.length && !nextP.friends.length) nextP.friends = prev.friends;
            if (Array.isArray(prev.history) && prev.history.length && !nextP.history.length) nextP.history = prev.history;
            if (Array.isArray(prev.gallery) && prev.gallery.length && !nextP.gallery.length) nextP.gallery = prev.gallery;
            if (prev.stsMetrics && nextP.stsMetrics) {
                nextP.stsMetrics.kiss = Math.max(Number(nextP.stsMetrics.kiss) || 0, Number(prev.stsMetrics.kiss) || 0);
                nextP.stsMetrics.music = Math.max(Number(nextP.stsMetrics.music) || 0, Number(prev.stsMetrics.music) || 0);
                nextP.stsMetrics.smile = Math.max(Number(nextP.stsMetrics.smile) || 0, Number(prev.stsMetrics.smile) || 0);
                nextP.stsMetrics.kick = Math.max(Number(nextP.stsMetrics.kick) || 0, Number(prev.stsMetrics.kick) || 0);
            }
        } else if (_getBlockedFlag(nextP)) {
            nextP.isBlocked = true;
        }
        return nextP;
    }

    function _setCurrentTablePlayers(rows, tableNumOverride) {
        const activeT = Number(tableNumOverride || (window.GAME_STATE && GAME_STATE.activeTable) || 1);
        const targetArr = (typeof players !== "undefined" && Array.isArray(players))
            ? players
            : (Array.isArray(window.players) ? window.players : []);

        const existingMap = new Map();
        targetArr.forEach(p => {
            const k = _playerIdentityKey(p);
            if (k) existingMap.set(k, p);
        });

        const me = (window.GAME_STATE && GAME_STATE.currentUser) || {};
        const mePid = Number(me.pid) || 0;
        const meId = String(me.id || "");

        const mapped = (Array.isArray(rows) ? rows : [])
            .map((r, i) => _mergeWithExistingPlayer(_mapDbPlayer(r, i), existingMap))
            .filter(p => {
                const isMe = (mePid > 0 && Number(p.pid) === mePid) || (meId && String(p.id) === meId);
                if (isMe) {
                    _syncLocalBalancesToSelf(p);
                    return true;
                }
                return !_isKickedFromTable(activeT, p);
            });

        if (typeof players !== "undefined" && Array.isArray(players)) {
            players.length = 0;
            for (const p of mapped) players.push(p);
            window.players = players;
        } else {
            window.players = mapped.slice();
        }
        try { if (typeof renderPlayers === "function") renderPlayers(); } catch (_) {}
    }

    function _appendServerMessage(msg) {
        if (!msg) return;
        const mid = msg.id != null ? String(msg.id) : "";
        if (mid && _seenMsgIds.has(mid)) return;
        if (mid) {
            _seenMsgIds.add(mid);
            if (_seenMsgIds.size > MAX_SEEN_MSG_IDS) {
                const first = _seenMsgIds.values().next().value;
                if (first !== undefined) _seenMsgIds.delete(first);
            }
        }
        const item = {
            id: mid,
            sender: String(msg.sender_name || msg.sender || "O'yinchi"),
            emoji: String(msg.emoji || "💬"),
            color: String(msg.color || "from-violet-500 to-purple-600"),
            text: String(msg.text || ""),
            isSystem: Boolean(msg.is_system || msg.isSystem),
            playerId: msg.player_id || null
        };
        if (!item.text) return;
        if (!item.isSystem && typeof window.isPlayerBlocked === "function") {
            if (window.isPlayerBlocked({ pid: item.playerId, name: item.sender })) return;
        }
        if (typeof addChatMessage === "function") {
            addChatMessage(item);
        } else if (typeof chatMessages !== "undefined" && Array.isArray(chatMessages)) {
            chatMessages.push(item);
            if (typeof renderChat === "function") renderChat();
        }
    }

    function _clearChatForTable() {
        _seenMsgIds = new Set();
        if (typeof chatMessages !== "undefined" && Array.isArray(chatMessages)) {
            chatMessages.length = 0;
        }
        try { if (typeof renderChat === "function") renderChat(); } catch (_) {}
    }

    function _showGate(show) {
        const gate = document.getElementById("tg-only-gate");
        if (gate) gate.style.display = show ? "flex" : "none";
    }

    async function refreshTablePlayers(tableNum) {
        const sb = _getSb();
        if (!sb) return false;
        const t = Number(tableNum || (window.GAME_STATE && GAME_STATE.activeTable) || 1);
        const seq = ++_tableReqSeq;
        try {
            const { data, error } = await sb.rpc("shisha_get_table_players", { p_table_num: t });
            if (seq !== _tableReqSeq) return false;
            const currentT = Number((window.GAME_STATE && GAME_STATE.activeTable) || t);
            if (t !== currentT) return false;
            if (!error && Array.isArray(data)) {
                _lastRefreshAt = Date.now();
                _setCurrentTablePlayers(data, t);
                return true;
            }
        } catch (e) {
            console.warn("Table players load error:", e);
        }
        return false;
    }

    async function refreshAllOnline() {
        const sb = _getSb();
        if (!sb) return false;
        try {
            const { data, error } = await sb.rpc("shisha_get_all_online");
            if (!error && Array.isArray(data)) {
                _lastRefreshAt = Date.now();
                _dbOnlineRows = data;
                _rebuildOnlinePlayers();
                return true;
            }
        } catch (_) {}
        return false;
    }

    async function refreshTableMessages(tableNum) {
        const sb = _getSb();
        if (!sb) return false;
        const t = Number(tableNum || (window.GAME_STATE && GAME_STATE.activeTable) || 1);
        const seq = ++_msgReqSeq;
        try {
            const { data, error } = await sb.rpc("shisha_get_messages", { p_table_num: t, p_limit: 24 });
            if (seq !== _msgReqSeq) return false;
            const currentT = Number((window.GAME_STATE && GAME_STATE.activeTable) || t);
            if (t !== currentT) return false;
            if (!error && Array.isArray(data)) {
                _clearChatForTable();
                for (const m of data) _appendServerMessage(m);
                return true;
            }
        } catch (_) {}
        return false;
    }

    function _getPresenceKey() {
        const me = (window.GAME_STATE && window.GAME_STATE.currentUser) || {};
        if (Number(me.pid) > 0) return "pid:" + Number(me.pid);
        if (me.id && me.id !== "guest" && me.id !== "me") return "id:" + String(me.id);
        if (_authKey) return "ak:" + _authKey;
        return "tmp:" + Math.random().toString(36).slice(2, 10);
    }

    function _mergePresenceState() {
        if (!_presenceChannel) return;
        try {
            const st = _presenceChannel.presenceState();
            const list = [];
            const seen = new Set();
            Object.keys(st).forEach(k => {
                (st[k] || []).forEach(entry => {
                    const normalized = Object.assign({}, entry, { presence_key: k });
                    const idKey = _playerIdentityKey(normalized) || k;
                    if (seen.has(idKey)) return;
                    seen.add(idKey);
                    list.push(normalized);
                });
            });
            _presenceRows = list;
            _rebuildOnlinePlayers();
        } catch (_) {}
    }

    function _setupGlobalPresence() {
        const sb = _getSb();
        if (!sb || _presenceChannel) return;
        const presenceKey = _getPresenceKey();
        _presenceChannel = sb.channel("shisha-online-all", {
            config: { presence: { key: presenceKey } }
        });
        _presenceChannel
            .on("presence", { event: "sync" }, _mergePresenceState)
            .on("presence", { event: "join" }, _mergePresenceState)
            .on("presence", { event: "leave" }, _mergePresenceState)
            .subscribe(async (status) => {
                if (status === "SUBSCRIBED") {
                    await _trackPresence();
                }
            });
    }

    async function _trackPresence() {
        if (!_presenceChannel || typeof GAME_STATE === "undefined" || !GAME_STATE.currentUser) return;
        const u = GAME_STATE.currentUser;
        try {
            await _presenceChannel.track({
                player_id: Number(u.pid) || 0,
                id: String(u.id || ""),
                presence_key: _getPresenceKey(),
                tg_username: String(u.username || ""),
                role: GAME_STATE.isAdmin ? "admin" : "user",
                name: String(u.name || "O'yinchi"),
                emoji: String(u.emoji || "🙂"),
                gender: String(u.gender || "Erkak"),
                avatar_url: _safeAvatar(u.customAvatar, true),
                table_num: Number(GAME_STATE.activeTable) || 1,
                seat_slot: Number(u.seatSlot) || null,
                table_frame: String(u.tableFrame || "none"),
                nick_frame: String(u.nickFrame || "none"),
                is_online: true
            });
        } catch (_) {}
    }

    function _dispatchCustomEvent(eventName, payload) {
        const handlers = _customEventHandlers[eventName];
        if (!Array.isArray(handlers) || !handlers.length) return;
        handlers.slice().forEach(fn => {
            try { fn(payload); } catch (e) { console.warn("Table event handler error:", eventName, e); }
        });
    }

    function _subscribeTableChannel(tableNum) {
        const sb = _getSb();
        if (!sb) return;
        const t = Number(tableNum || 1);
        if (_tableChannel && _activeChannelTable === t) return;
        if (_tableChannel) {
            try { sb.removeChannel(_tableChannel); } catch (_) {}
            _tableChannel = null;
        }
        _activeChannelTable = t;
        _tableChannel = sb.channel("shisha-table-" + t, {
            config: { broadcast: { self: false } }
        });

        _tableChannel
            .on("broadcast", { event: "chat" }, (ev) => {
                if (ev && ev.payload) _appendServerMessage(ev.payload);
            })
            .on("broadcast", { event: "spin" }, (ev) => {
                const p = ev && ev.payload;
                if (!p) return;
                if (typeof window.spinBottle === "function") {
                    const targetId = p.winnerId || (Number(p.winnerPid) > 0 ? ("p-" + p.winnerPid) : "");
                    if (targetId) window.spinBottle(targetId, true);
                }
            })
            .on("broadcast", { event: "refresh" }, () => {
                if (_switchingTable) return;
                refreshTablePlayers(t);
                refreshAllOnline();
            })
            .on("broadcast", { event: "kick_vote" }, (ev) => {
                if (ev && ev.payload) _dispatchCustomEvent("kick_vote", ev.payload);
            })
            .subscribe((status) => {
                if (status === "SUBSCRIBED") {
                    _notifyTableRefresh(t);
                }
            });
    }

    function _notifyTableRefresh(tableNum) {
        if (!_tableChannel || _activeChannelTable !== Number(tableNum)) return;
        try {
            _tableChannel.send({
                type: "broadcast",
                event: "refresh",
                payload: { ts: Date.now() }
            });
        } catch (_) {}
    }

    function broadcastEvent(eventName, payload) {
        if (!_tableChannel || !eventName) return false;
        try {
            _tableChannel.send({
                type: "broadcast",
                event: String(eventName),
                payload: payload || {}
            });
            return true;
        } catch (_) {
            return false;
        }
    }

    function onTableEvent(eventName, handler) {
        if (!eventName || typeof handler !== "function") return;
        if (!_customEventHandlers[eventName]) _customEventHandlers[eventName] = [];
        if (!_customEventHandlers[eventName].includes(handler)) {
            _customEventHandlers[eventName].push(handler);
        }
    }

    async function sendChatMessage(rawText, isSystem) {
        const txt = String(rawText || "").trim();
        if (!txt) return false;
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) return false;
        const t = Number((window.GAME_STATE && GAME_STATE.activeTable) || 1);
        try {
            const { data, error } = await sb.rpc("shisha_send_message", {
                p_auth_key: _authKey,
                p_table_num: t,
                p_text: txt,
                p_is_system: Boolean(isSystem)
            });
            if (error || !data || !data.ok || !data.message) return false;
            _appendServerMessage(data.message);
            if (_tableChannel) {
                try {
                    _tableChannel.send({
                        type: "broadcast",
                        event: "chat",
                        payload: data.message
                    });
                } catch (_) {}
            }
            return true;
        } catch (_) {
            return false;
        }
    }

    function _hookChatForm() {
        if (_chatHooked) return;
        const form = document.getElementById("chat-form");
        if (!form) return;
        _chatHooked = true;
        form.removeAttribute("onsubmit");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!_registered || !_getSb()) {
                if (typeof window.sendMessage === "function") window.sendMessage(e);
                return;
            }
            const inp = document.getElementById("chat-input");
            if (!inp) return;
            const txt = String(inp.value || "").trim();
            if (!txt) return;
            const now = Date.now();
            const cd = (typeof GAME_CONFIG !== "undefined" && Number(GAME_CONFIG.chatCooldownMs)) || 1200;
            if (typeof GAME_STATE !== "undefined" && now - (GAME_STATE.lastChatSentAt || 0) < cd) {
                if (typeof showToast === "function") showToast("Biroz kuting...");
                return;
            }
            if (typeof GAME_STATE !== "undefined") GAME_STATE.lastChatSentAt = now;
            inp.value = "";
            const ok = await sendChatMessage(txt, false);
            if (!ok && typeof showToast === "function") {
                showToast("Xabar yuborilmadi — internetni tekshiring.");
            }
        });
    }

    function broadcastSpin(winner) {
        if (!_tableChannel || !winner) return false;
        return broadcastEvent("spin", {
            winnerId: String(winner.id || ""),
            winnerPid: Number(winner.pid) || 0,
            winnerName: String(winner.name || "")
        });
    }

    async function recordStat(targetPid, metric) {
        const sb = _getSb();
        if (!sb || !targetPid || Number(targetPid) <= 0) return false;
        try {
            const { error } = await sb.rpc("shisha_record_stat", {
                p_target_player_id: Number(targetPid),
                p_metric: String(metric || "")
            });
            return !error;
        } catch (_) {
            return false;
        }
    }

    async function syncProfilePatch(patch) {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) {
            return { ok: false, error: "not_connected" };
        }
        if (!patch || typeof patch !== "object") {
            return { ok: false, error: "invalid_patch" };
        }
        try {
            const { data, error } = await sb.rpc("shisha_save_profile", {
                p_auth_key: _authKey,
                p_patch: patch
            });
            if (error) {
                return { ok: false, error: error.message || "server_error" };
            }
            if (data && data.ok && data.player) {
                if (typeof GAME_STATE !== "undefined" && GAME_STATE && GAME_STATE.currentUser) {
                    const mapped = _mapDbPlayer(data.player, 0);
                    Object.assign(GAME_STATE.currentUser, {
                        name: mapped.name,
                        emoji: mapped.emoji,
                        gender: mapped.gender,
                        age: mapped.age,
                        country: mapped.country,
                        city: mapped.city,
                        customAvatar: (mapped.customAvatar && _safeAvatar(mapped.customAvatar, false)) ? mapped.customAvatar : (GAME_STATE.currentUser.customAvatar || ""),
                        quote: mapped.quote,
                        bio: mapped.bio,
                        tableFrame: (mapped.tableFrame && mapped.tableFrame !== "none") ? mapped.tableFrame : (GAME_STATE.currentUser.tableFrame || "none"),
                        nickFrame: (mapped.nickFrame && mapped.nickFrame !== "none") ? mapped.nickFrame : (GAME_STATE.currentUser.nickFrame || "none"),
                        bannerFrameKey: (mapped.bannerFrameKey && mapped.bannerFrameKey !== "default_lux") ? mapped.bannerFrameKey : (GAME_STATE.currentUser.bannerFrameKey || "default_lux"),
                        uxajFrame: (mapped.uxajFrame && mapped.uxajFrame !== "none") ? mapped.uxajFrame : (GAME_STATE.currentUser.uxajFrame || "none")
                    });
                }
                await _trackPresence();
                _notifyTableRefresh((window.GAME_STATE && GAME_STATE.activeTable) || 1);
                return { ok: true, player: data.player };
            }
            if (data && data.error) {
                return { ok: false, error: String(data.error) };
            }
            return { ok: false, error: "save_failed" };
        } catch (err) {
            return { ok: false, error: (err && err.message) ? err.message : "network_error" };
        }
    }

    async function switchTable(nextTableNum) {
        const num = Math.max(1, Math.min(99, Number(nextTableNum) || 1));
        if (_switchingTable) {
            return { ok: false, busy: true, tableNum: num };
        }
        _switchingTable = true;
        try {
            const sb = _getSb();
            if (!sb || !_registered || !_authKey) {
                if (typeof GAME_STATE !== "undefined") {
                    GAME_STATE.activeTable = num;
                    if (GAME_STATE.currentUser) {
                        GAME_STATE.currentUser.tableNum = num;
                    }
                    try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
                    try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                    try { if (typeof updateHeaderTableBadge === "function") updateHeaderTableBadge(num); } catch (_) {}
                }
                return { ok: true, tableNum: num, mode: "local" };
            }

            const prevTable = Number((window.GAME_STATE && GAME_STATE.activeTable) || 1);
            const { data, error } = await sb.rpc("shisha_join_table", {
                p_auth_key: _authKey,
                p_table_num: num
            });
            if (error || !data) {
                return {
                    ok: false,
                    tableNum: prevTable,
                    error: (error && error.message) || "server_error",
                    mode: "online"
                };
            }
            if (data.full) {
                return {
                    ok: false,
                    full: true,
                    tableNum: num,
                    mode: "online"
                };
            }
            if (!data.ok) {
                return {
                    ok: false,
                    tableNum: prevTable,
                    error: String(data.error || "join_rejected"),
                    mode: "online"
                };
            }

            const finalTable = Number(data.table_num) || num;
            if (typeof GAME_STATE !== "undefined") {
                GAME_STATE.activeTable = finalTable;
                if (GAME_STATE.currentUser) {
                    GAME_STATE.currentUser.seatSlot = data.seat_slot || GAME_STATE.currentUser.seatSlot || null;
                    GAME_STATE.currentUser.tableNum = finalTable;
                }
            }
            // Eski so'rovlarni bekor qilamiz
            _tableReqSeq++;
            _msgReqSeq++;
            if (Array.isArray(data.players)) {
                _setCurrentTablePlayers(data.players, finalTable);
            } else {
                await refreshTablePlayers(finalTable);
            }
            _subscribeTableChannel(finalTable);
            await Promise.all([
                refreshTableMessages(finalTable),
                _trackPresence(),
                refreshAllOnline()
            ]);
            try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
            try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
            try { if (typeof updateHeaderTableBadge === "function") updateHeaderTableBadge(finalTable); } catch (_) {}
            if (prevTable !== finalTable) _notifyTableRefresh(prevTable);
            _notifyTableRefresh(finalTable);
            return {
                ok: true,
                tableNum: finalTable,
                seatSlot: data.seat_slot || null,
                mode: "online"
            };
        } catch (e) {
            console.warn("switchTable xatosi:", e);
            return { ok: false, error: (e && e.message) || "network_error", tableNum: num, mode: "online" };
        } finally {
            _switchingTable = false;
        }
    }

    async function heartbeat() {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) return false;
        _leavingSent = false;
        const u = (window.GAME_STATE && GAME_STATE.currentUser) || {};
        try {
            await sb.rpc("shisha_heartbeat", {
                p_auth_key: _authKey,
                p_table_num: Number((window.GAME_STATE && GAME_STATE.activeTable) || 1),
                p_name: String(u.name || ""),
                p_avatar_url: _safeAvatar(u.customAvatar, true),
                p_table_frame: String(u.tableFrame || "none"),
                p_nick_frame: String(u.nickFrame || "none")
            });
            await _trackPresence();
            return true;
        } catch (_) {
            return false;
        }
    }

    function _sendLeaveKeepalive() {
        if (!_registered || !_authKey || _leavingSent) return;
        const c = _getConfig();
        const url = String(c.SUPABASE_URL || "").trim().replace(/\/+$/, "");
        const key = String(c.SUPABASE_ANON_KEY || "").trim();
        if (!url || !key || typeof fetch !== "function") return;
        _leavingSent = true;
        try {
            fetch(url + "/rest/v1/rpc/shisha_leave_game", {
                method: "POST",
                keepalive: true,
                headers: {
                    "Content-Type": "application/json",
                    "apikey": key,
                    "Authorization": "Bearer " + key
                },
                body: JSON.stringify({ p_auth_key: _authKey })
            }).catch(() => {});
        } catch (_) {}
    }

    async function leave() {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) return;
        const t = Number((window.GAME_STATE && GAME_STATE.activeTable) || 1);
        _leavingSent = true;
        try {
            if (_presenceChannel) {
                try { await _presenceChannel.untrack(); } catch (_) {}
            }
            await sb.rpc("shisha_leave_game", { p_auth_key: _authKey });
            _notifyTableRefresh(t);
        } catch (_) {}
    }

    function _bindLifecycleHandlers() {
        if (_lifecycleBound) return;
        _lifecycleBound = true;
        window.addEventListener("pagehide", () => {
            try { if (_presenceChannel) _presenceChannel.untrack(); } catch (_) {}
            _sendLeaveKeepalive();
        });
        window.addEventListener("beforeunload", () => {
            _sendLeaveKeepalive();
        });
        document.addEventListener("visibilitychange", () => {
            if (!document.hidden && _registered && !_switchingTable) {
                heartbeat();
                refreshTablePlayers((window.GAME_STATE && GAME_STATE.activeTable) || 1);
                refreshAllOnline();
            }
        });
    }

    function _bindLentaBridge() {
        if (_lentaBridgeBound) return;
        _lentaBridgeBound = true;
        if (typeof window.switchTable !== "function") {
            window.switchTable = function (num) {
                return switchTable(num);
            };
        }
        window.addEventListener("shisha:tableChanged", (e) => {
            const nextT = e && e.detail && Number(e.detail.tableNum);
            if (!nextT || !_registered || _switchingTable) return;
            if (nextT !== _activeChannelTable) {
                switchTable(nextT);
            }
        });
    }

    function _startTimers() {
        const c = _getConfig();
        const hbMs = Math.max(10, Number(c.HEARTBEAT_SEC) || 25) * 1000;
        const pollMs = Math.max(6, Number(c.POLL_FALLBACK_SEC) || 12) * 1000;
        clearInterval(_hbTimer);
        clearInterval(_pollTimer);
        _hbTimer = setInterval(() => {
            if (!document.hidden && _registered) heartbeat();
        }, hbMs);
        _pollTimer = setInterval(() => {
            if (!document.hidden && _registered && !_switchingTable) {
                refreshTablePlayers((window.GAME_STATE && GAME_STATE.activeTable) || 1);
                refreshAllOnline();
            }
        }, pollMs);
    }

    async function init() {
        if (_registered || _initializing) return;
        _initializing = true;
        try {
            const c = _getConfig();
            _hookChatForm();
            _bindLentaBridge();
            _bindLifecycleHandlers();

            _tgUser = _readTgUser();
            if (c.REQUIRE_TELEGRAM && !_tgUser) {
                _showGate(true);
                _started = true;
                return;
            }
            _showGate(false);

            const defaultTable = Math.max(1, Math.min(99, Number(c.DEFAULT_TABLE) || 1));
            const tgId = _tgUser ? String(_tgUser.id) : "";
            const tgUsername = _tgUser ? String(_tgUser.username || "") : "";
            const displayName = _tgUser
                ? ([_tgUser.first_name, _tgUser.last_name].filter(Boolean).join(" ").trim() || _tgUser.username || ("User " + tgId.slice(-4)))
                : _getGuestDisplayName();
            const _savedCustomAv = (() => {
                const cur = (window.GAME_STATE && GAME_STATE.currentUser && GAME_STATE.currentUser.customAvatar) || "";
                if (cur && !String(cur).startsWith("https://placehold.co") && _safeAvatar(cur, false)) return cur;
                try {
                    const keys = Object.keys(localStorage).filter(k => k.includes("shisha") || k.includes("profile") || k.includes("backup"));
                    for (const k of keys) {
                        const raw = localStorage.getItem(k);
                        if (!raw || raw[0] !== "{") continue;
                        const obj = JSON.parse(raw);
                        const cand = (obj && (obj.customAvatar || (obj.currentUser && obj.currentUser.customAvatar))) || "";
                        if (cand && !String(cand).startsWith("https://placehold.co") && _safeAvatar(cand, false)) return cand;
                    }
                } catch (_) {}
                return "";
            })();
            const avatarUrl = _savedCustomAv || ((_tgUser && _safeAvatar(_tgUser.photo_url, false)) ? _tgUser.photo_url : "");
            const preferredGender = (window.GAME_STATE && GAME_STATE.currentUser && window.GAME_STATE.currentUser.gender)
                ? String(window.GAME_STATE.currentUser.gender)
                : "Erkak";
            _authKey = _tgUser ? ("tg:" + tgId) : (c.ALLOW_GUEST_BROWSER_TEST !== false ? _getOrCreateGuestKey() : "");
            window.__SHISHA_AUTH_KEY = _authKey;

            const sb = _getSb();
            if (!c.ENABLED || !sb || !_authKey) {
                if (!_started) {
                    const isLocalAdm = _isLocalAdminUsername(_tgUser);
                    const prevMe = (window.GAME_STATE && GAME_STATE.currentUser) || {};
                    const fallbackHearts = Math.max(0, Math.floor(Number(prevMe.hearts) || 0));
                    const fallbackSpins = Number.isFinite(Number(prevMe.barabanSpins))
                        ? Math.max(0, Math.floor(Number(prevMe.barabanSpins)))
                        : 5;
                    const fallbackRow = {
                        player_id: isLocalAdm ? 1 : 0,
                        tg_username: tgUsername,
                        role: isLocalAdm ? "admin" : "user",
                        name: displayName,
                        emoji: isLocalAdm ? "👑" : "🙂",
                        gender: preferredGender,
                        avatar_url: avatarUrl,
                        hearts: fallbackHearts,
                        spins: fallbackSpins,
                        status_badge: isLocalAdm ? "⭐ ID 1" : "🆕 Yangi",
                        table_num: defaultTable,
                        seat_slot: 1,
                        is_online: true
                    };
                    const meMapped = _mapDbPlayer(fallbackRow, 0);
                    _applyCurrentUser(meMapped, isLocalAdm);
                    _setCurrentTablePlayers([fallbackRow], defaultTable);
                    _dbOnlineRows = [fallbackRow];
                    _rebuildOnlinePlayers();
                    if (typeof showToast === "function" && (!c.SUPABASE_URL || !c.SUPABASE_ANON_KEY)) {
                        showToast("Onlayn uchun onlayn-config.js ga Supabase URL/Key kiriting");
                    }
                }
                // Supabase CDN kech yuklansa qayta urinish imkoniyati qoladi
                _started = false;
                return;
            }

            const { data, error } = await sb.rpc("shisha_register_player", {
                p_auth_key: _authKey,
                p_tg_id: tgId,
                p_tg_username: tgUsername,
                p_name: displayName,
                p_avatar_url: avatarUrl,
                p_emoji: _isLocalAdminUsername(_tgUser) ? "👑" : "🙂",
                p_gender: preferredGender,
                p_country: "O'zbekiston",
                p_table_num: defaultTable
            });
            if (error || !data || !data.ok || !data.player) {
                console.warn("shisha_register_player xatosi:", error || data);
                if (typeof showToast === "function") showToast("Serverga ulanib bo'lmadi — SQL tekshiring");
                return;
            }

            _registered = true;
            _started = true;
            const meRow = data.player;
            const isSrvAdmin = String(meRow.role || "") === "admin";
            const meMapped = _mapDbPlayer(meRow, 0);
            _applyCurrentUser(meMapped, isSrvAdmin);

            const myTable = Number(meRow.table_num) || defaultTable;
            await Promise.all([
                refreshTablePlayers(myTable),
                refreshAllOnline(),
                refreshTableMessages(myTable)
            ]);
            _setupGlobalPresence();
            _subscribeTableChannel(myTable);
            _startTimers();

            if (data.is_new && typeof showToast === "function") {
                showToast("Xush kelibsiz! Sizning ID: " + meRow.player_id);
            }
        } catch (e) {
            console.warn("ShishaOnline init error:", e);
        } finally {
            _initializing = false;
        }
    }

    window.ShishaOnline = {
        SEAT_POSITIONS: SEAT_POSITIONS,
        init: init,
        retryInit: init,
        isActive: function () { return Boolean(_getSb()); },
        isConnected: function () { return Boolean(_registered && _getSb()); },
        getClient: _getSb,
        getAuthKey: function () { return _authKey; },
        getSeatPosition: _pickSeatCoord,
        getLastRefreshAt: function () { return _lastRefreshAt; },
        getCurrentTablePlayers: function () {
            return (typeof players !== "undefined" && Array.isArray(players)) ? players.slice() : (Array.isArray(window.players) ? window.players.slice() : []);
        },
        getOnlinePlayers: function () {
            return Array.isArray(window.ONLINE_PLAYERS) ? window.ONLINE_PLAYERS.slice() : [];
        },
        hasTgInitData: function () { return Boolean(_tgInitData); },
        refreshTablePlayers: refreshTablePlayers,
        refreshAllOnline: refreshAllOnline,
        switchTable: switchTable,
        sendChatMessage: sendChatMessage,
        broadcastSpin: broadcastSpin,
        broadcastEvent: broadcastEvent,
        onTableEvent: onTableEvent,
        markKickedOnTable: _markKickedOnTable,
        isKickedFromTable: _isKickedFromTable,
        recordStat: recordStat,
        syncProfilePatch: syncProfilePatch,
        heartbeat: heartbeat,
        leave: leave
    };
})();
