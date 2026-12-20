"use strict";
// ============================================================================
// === SHISHA-GAME: SUPABASE + REALTIME ONLAYN MODUL ===
// GitHub'ga yuklashda `js/18-onlayn/onlayn-ulanish.js` qilib saqlang.
// Vazifasi:
//   - Botlarsiz faqat haqiqiy o'yinchilarni stolda ko'rsatish (bo'sh o'rindiq yo'q!)
//   - Telegram'dan kirgan har bir o'yinchiga avtomatik ID berish (@Jm_1415 -> ID 1)
//   - Supabase Realtime Presence (kim qaysi stolda onlayn) + Broadcast (chat, spin)
//   - Lenta bo'limi bilan avtomatik sinxronlash (window.ONLINE_PLAYERS & GAME_STATE.tables)
//   - bon-config-va-ui.js uchun global window.sb mijozini tayyorlab berish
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

    const CFG = window.ONLINE_CONFIG || {};
    let _sb = null;
    let _authKey = "";
    let _tgUser = null;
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

    // Darhol window.sb ni yaratib qo'yamiz (bon-config-va-ui.js ham shuni oladi)
    _getSb();

    function _readTgUser() {
        try {
            const wa = window.Telegram && window.Telegram.WebApp;
            if (!wa) return null;
            try { wa.ready(); } catch (_) {}
            try { wa.expand(); } catch (_) {}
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
        const posIdx = (Number.isFinite(s) && s >= 1 && s <= 12) ? (s - 1) : (idx % SEAT_POSITIONS.length);
        return SEAT_POSITIONS[posIdx];
    }

    function _pickColor(pid, rawColor) {
        if (rawColor && String(rawColor).startsWith("from-")) return rawColor;
        const n = Math.abs(Number(pid) || 0);
        return AVATAR_COLORS[n % AVATAR_COLORS.length];
    }

    function _safeAvatar(url) {
        const u = String(url || "").trim();
        return /^https:\/\//i.test(u) ? u : "";
    }

    function _mapDbPlayer(row, idx) {
        const pid = Number(row.player_id || row.pid || 0);
        const slot = Number(row.seat_slot || 0) || null;
        const coord = _pickSeatCoord(slot, idx);
        const stats = (row.stats_json && typeof row.stats_json === "object") ? row.stats_json : {};
        const avatarUrl = _safeAvatar(row.avatar_url || row.customAvatar);
        const name = String(row.name || "O'yinchi").trim() || "O'yinchi";
        const banner = avatarUrl || ("https://placehold.co/640x420/261248/f472b6?text=" + encodeURIComponent("ID " + (pid || "")));
        const raw = {
            id: pid > 0 ? ("p-" + pid) : String(row.id || "guest"),
            pid: pid,
            username: String(row.tg_username || ""),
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
            tableFrame: String(row.table_frame || "none"),
            nickFrame: String(row.nick_frame || "none"),
            bannerFrameKey: String(row.banner_frame_key || "default_lux"),
            likes555: 0,
            gifts: 0,
            wins: 0,
            rank: 0,
            collection: "0/12 buyum",
            isFriend: false,
            isBlocked: false,
            uxajHolder: null,
            uxajEmpty: true,
            uxajLocked: false,
            kissBlocked: false,
            friends: [],
            history: [],
            gallery: [],
            inventory: {},
            isOnline: row.is_online !== false,
            stsMetrics: {
                kiss: Number(stats.kiss) || 0,
                kissRank: 0,
                music: Number(stats.music) || 0,
                musicRank: 0,
                smile: Number(stats.smile) || 0,
                smileRank: 0,
                kick: Number(stats.kick) || 0,
                kickRank: 0
            }
        };
        return (typeof normalizePlayer === "function") ? Object.assign({}, raw, normalizePlayer(raw, idx), {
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
        }) : raw;
    }

    function _applyCurrentUser(mapped, isServerAdmin) {
        if (typeof GAME_STATE === "undefined" || !GAME_STATE) return;
        const prev = GAME_STATE.currentUser || {};
        GAME_STATE.currentUser = Object.assign({}, prev, mapped, {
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

    function _syncOnlineTablesToLenta(allRows) {
        const list = Array.isArray(allRows) ? allRows.map((r, i) => _mapDbPlayer(r, i)) : [];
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

    function _setCurrentTablePlayers(rows) {
        const mapped = Array.isArray(rows) ? rows.map((r, i) => _mapDbPlayer(r, i)) : [];
        if (typeof players !== "undefined" && Array.isArray(players)) {
            players.length = 0;
            for (const p of mapped) players.push(p);
        } else {
            window.players = mapped.slice();
        }
        window.players = (typeof players !== "undefined" && Array.isArray(players)) ? players : mapped;
        try { if (typeof renderPlayers === "function") renderPlayers(); } catch (_) {}
    }

    function _appendServerMessage(msg) {
        if (!msg) return;
        const mid = msg.id != null ? String(msg.id) : "";
        if (mid && _seenMsgIds.has(mid)) return;
        if (mid) _seenMsgIds.add(mid);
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
        if (!sb) return;
        const t = Number(tableNum || (window.GAME_STATE && GAME_STATE.activeTable) || 1);
        try {
            const { data, error } = await sb.rpc("shisha_get_table_players", { p_table_num: t });
            if (!error && Array.isArray(data)) {
                _setCurrentTablePlayers(data);
            }
        } catch (e) {
            console.warn("Table players load error:", e);
        }
    }

    async function refreshAllOnline() {
        const sb = _getSb();
        if (!sb) return;
        try {
            const { data, error } = await sb.rpc("shisha_get_all_online");
            if (!error && Array.isArray(data)) {
                _syncOnlineTablesToLenta(data);
            }
        } catch (_) {}
    }

    async function refreshTableMessages(tableNum) {
        const sb = _getSb();
        if (!sb) return;
        const t = Number(tableNum || (window.GAME_STATE && GAME_STATE.activeTable) || 1);
        try {
            const { data, error } = await sb.rpc("shisha_get_messages", { p_table_num: t, p_limit: 24 });
            if (!error && Array.isArray(data)) {
                _clearChatForTable();
                for (const m of data) _appendServerMessage(m);
            }
        } catch (_) {}
    }

    function _mergePresenceState() {
        if (!_presenceChannel) return;
        try {
            const st = _presenceChannel.presenceState();
            const list = [];
            const seen = new Set();
            Object.keys(st).forEach(k => {
                (st[k] || []).forEach(entry => {
                    const idKey = String(entry.player_id || k);
                    if (seen.has(idKey)) return;
                    seen.add(idKey);
                    list.push(entry);
                });
            });
            if (list.length > 0) _syncOnlineTablesToLenta(list);
        } catch (_) {}
    }

    function _setupGlobalPresence() {
        const sb = _getSb();
        if (!sb || _presenceChannel) return;
        const me = (window.GAME_STATE && GAME_STATE.currentUser) || {};
        const presenceKey = String(me.pid || me.id || "u");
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
                tg_username: String(u.username || ""),
                role: GAME_STATE.isAdmin ? "admin" : "user",
                name: String(u.name || "O'yinchi"),
                emoji: String(u.emoji || "🙂"),
                gender: String(u.gender || "Erkak"),
                avatar_url: _safeAvatar(u.customAvatar),
                table_num: Number(GAME_STATE.activeTable) || 1,
                seat_slot: Number(u.seatSlot) || null,
                table_frame: String(u.tableFrame || "none"),
                nick_frame: String(u.nickFrame || "none"),
                is_online: true
            });
        } catch (_) {}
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
                    window.spinBottle(p.winnerId || ("p-" + p.winnerPid), true);
                }
            })
            .on("broadcast", { event: "refresh" }, () => {
                refreshTablePlayers(t);
                refreshAllOnline();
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
        if (!_tableChannel || !winner) return;
        try {
            _tableChannel.send({
                type: "broadcast",
                event: "spin",
                payload: {
                    winnerId: String(winner.id || ""),
                    winnerPid: Number(winner.pid) || 0,
                    winnerName: String(winner.name || "")
                }
            });
        } catch (_) {}
    }

    async function recordStat(targetPid, metric) {
        const sb = _getSb();
        if (!sb || !targetPid || Number(targetPid) <= 0) return;
        try {
            await sb.rpc("shisha_record_stat", {
                p_target_player_id: Number(targetPid),
                p_metric: String(metric || "")
            });
        } catch (_) {}
    }

    async function syncProfilePatch(patch) {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey || !patch) return null;
        try {
            const { data } = await sb.rpc("shisha_save_profile", {
                p_auth_key: _authKey,
                p_patch: patch
            });
            if (data && data.ok && data.player) {
                _notifyTableRefresh((window.GAME_STATE && GAME_STATE.activeTable) || 1);
                return data.player;
            }
        } catch (_) {}
        return null;
    }

    async function switchTable(nextTableNum) {
        const num = Math.max(1, Math.min(99, Number(nextTableNum) || 1));
        if (_switchingTable) return;
        _switchingTable = true;
        try {
            const sb = _getSb();
            if (!sb || !_registered || !_authKey) {
                if (typeof GAME_STATE !== "undefined") {
                    GAME_STATE.activeTable = num;
                    if (GAME_STATE.currentUser) {
                        GAME_STATE.currentUser.tableNum = num;
                        _setCurrentTablePlayers([Object.assign({}, GAME_STATE.currentUser, { seat_slot: 1, table_num: num })]);
                    }
                    try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
                    try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                }
                return;
            }
            const { data, error } = await sb.rpc("shisha_join_table", {
                p_auth_key: _authKey,
                p_table_num: num
            });
            if (error || !data) return;
            if (data.full) {
                if (typeof showToast === "function") showToast("Stol #" + num + " to'liq (12/12)!");
                return;
            }
            if (data.ok) {
                if (typeof GAME_STATE !== "undefined") {
                    GAME_STATE.activeTable = Number(data.table_num) || num;
                    if (GAME_STATE.currentUser) {
                        GAME_STATE.currentUser.seatSlot = data.seat_slot;
                        GAME_STATE.currentUser.tableNum = GAME_STATE.activeTable;
                    }
                }
                if (Array.isArray(data.players)) _setCurrentTablePlayers(data.players);
                _subscribeTableChannel(num);
                await refreshTableMessages(num);
                await _trackPresence();
                await refreshAllOnline();
                try { if (typeof renderTopNav === "function") renderTopNav(); } catch (_) {}
                try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                try { if (typeof updateHeaderTableBadge === "function") updateHeaderTableBadge(num); } catch (_) {}
                _notifyTableRefresh(num);
            }
        } finally {
            _switchingTable = false;
        }
    }

    async function heartbeat() {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) return;
        const u = (window.GAME_STATE && GAME_STATE.currentUser) || {};
        try {
            await sb.rpc("shisha_heartbeat", {
                p_auth_key: _authKey,
                p_table_num: Number((window.GAME_STATE && GAME_STATE.activeTable) || 1),
                p_name: String(u.name || ""),
                p_avatar_url: _safeAvatar(u.customAvatar),
                p_table_frame: String(u.tableFrame || "none"),
                p_nick_frame: String(u.nickFrame || "none")
            });
            await _trackPresence();
        } catch (_) {}
    }

    async function leave() {
        const sb = _getSb();
        if (!sb || !_registered || !_authKey) return;
        const t = Number((window.GAME_STATE && GAME_STATE.activeTable) || 1);
        try {
            if (_presenceChannel) {
                try { await _presenceChannel.untrack(); } catch (_) {}
            }
            await sb.rpc("shisha_leave_game", { p_auth_key: _authKey });
            _notifyTableRefresh(t);
        } catch (_) {}
    }

    function _bindLentaBridge() {
        if (typeof window.switchTable !== "function") {
            window.switchTable = function (num) {
                return switchTable(num);
            };
        }
        window.addEventListener("shisha:tableChanged", (e) => {
            const nextT = e && e.detail && Number(e.detail.tableNum);
            if (!nextT || !_registered) return;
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
            if (!document.hidden) heartbeat();
        }, hbMs);
        _pollTimer = setInterval(() => {
            if (!document.hidden && _registered) {
                refreshTablePlayers((window.GAME_STATE && GAME_STATE.activeTable) || 1);
                refreshAllOnline();
            }
        }, pollMs);
    }

    async function init() {
        if (_started) return;
        _started = true;
        const c = _getConfig();
        _hookChatForm();
        _bindLentaBridge();

        _tgUser = _readTgUser();
        if (c.REQUIRE_TELEGRAM && !_tgUser) {
            _showGate(true);
            return;
        }
        _showGate(false);

        const defaultTable = Math.max(1, Math.min(99, Number(c.DEFAULT_TABLE) || 1));
        const tgId = _tgUser ? String(_tgUser.id) : "";
        const tgUsername = _tgUser ? String(_tgUser.username || "") : "";
        const displayName = _tgUser
            ? ([_tgUser.first_name, _tgUser.last_name].filter(Boolean).join(" ").trim() || _tgUser.username || ("User " + tgId.slice(-4)))
            : _getGuestDisplayName();
        const avatarUrl = (_tgUser && _safeAvatar(_tgUser.photo_url)) ? _tgUser.photo_url : "";
        _authKey = _tgUser ? ("tg:" + tgId) : (c.ALLOW_GUEST_BROWSER_TEST !== false ? _getOrCreateGuestKey() : "");

        const sb = _getSb();
        if (!c.ENABLED || !sb || !_authKey) {
            // Supabase ulanmaguncha botlarsiz toza lokal holat
            const isLocalAdm = _isLocalAdminUsername(_tgUser);
            const fallbackRow = {
                player_id: isLocalAdm ? 1 : 0,
                tg_username: tgUsername,
                role: isLocalAdm ? "admin" : "user",
                name: displayName,
                emoji: isLocalAdm ? "👑" : "🙂",
                avatar_url: avatarUrl,
                hearts: 0,
                spins: 5,
                status_badge: isLocalAdm ? "⭐ ID 1" : "🆕 Yangi",
                table_num: defaultTable,
                seat_slot: 1,
                is_online: true
            };
            const meMapped = _mapDbPlayer(fallbackRow, 0);
            _applyCurrentUser(meMapped, isLocalAdm);
            _setCurrentTablePlayers([fallbackRow]);
            _syncOnlineTablesToLenta([fallbackRow]);
            if (typeof showToast === "function" && (!c.SUPABASE_URL || !c.SUPABASE_ANON_KEY)) {
                showToast("Onlayn uchun onlayn-config.js ga Supabase URL/Key kiriting");
            }
            return;
        }

        try {
            const { data, error } = await sb.rpc("shisha_register_player", {
                p_auth_key: _authKey,
                p_tg_id: tgId,
                p_tg_username: tgUsername,
                p_name: displayName,
                p_avatar_url: avatarUrl,
                p_emoji: _isLocalAdminUsername(_tgUser) ? "👑" : "🙂",
                p_gender: "Erkak",
                p_country: "O'zbekiston",
                p_table_num: defaultTable
            });
            if (error || !data || !data.ok || !data.player) {
                console.warn("shisha_register_player xatosi:", error || data);
                if (typeof showToast === "function") showToast("Serverga ulanib bo'lmadi — SQL tekshiring");
                return;
            }
            _registered = true;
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
        }
    }

    window.ShishaOnline = {
        SEAT_POSITIONS: SEAT_POSITIONS,
        init: init,
        isActive: function () { return Boolean(_getSb()); },
        isConnected: function () { return Boolean(_registered && _getSb()); },
        getClient: _getSb,
        getSeatPosition: _pickSeatCoord,
        refreshTablePlayers: refreshTablePlayers,
        refreshAllOnline: refreshAllOnline,
        switchTable: switchTable,
        sendChatMessage: sendChatMessage,
        broadcastSpin: broadcastSpin,
        recordStat: recordStat,
        syncProfilePatch: syncProfilePatch,
        heartbeat: heartbeat,
        leave: leave
    };
})();
