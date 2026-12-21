"use strict";
// === Ko'p stolli ONLAYN sinxronizatsiya ko'prigi (Supabase Realtime + lokal Multi-Tab BroadcastChannel) ===
// Har bir stol o'zining alohida kanaliga (shisha:table:<raqam>) ulanadi.
// Agar Supabase ulanmagan bo'lsa, bir qurilmadagi 2 ta brauzer oynasi orasida avtomatik ishlaydi.

(function () {
    const SEAT_COORDS = [
        { x: 15, y: 17, angle: 315 }, { x: 38, y: 12, angle: 342 },
        { x: 62, y: 12, angle: 18 },  { x: 85, y: 17, angle: 45 },
        { x: 90, y: 39, angle: 76 },  { x: 90, y: 61, angle: 104 },
        { x: 85, y: 83, angle: 135 }, { x: 62, y: 88, angle: 162 },
        { x: 38, y: 88, angle: 198 }, { x: 15, y: 83, angle: 225 },
        { x: 10, y: 61, angle: 256 }, { x: 10, y: 39, angle: 284 }
    ];

    function getState() {
        if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
        window.GAME_STATE = window.GAME_STATE || { activeTable: 1, currentUser: { id: "u-" + Date.now(), name: "O'yinchi" } };
        return window.GAME_STATE;
    }

    function getPlayersArray() {
        if (typeof players !== "undefined" && Array.isArray(players)) return players;
        if (!Array.isArray(window.players)) window.players = [];
        return window.players;
    }

    function detectSupabaseClient() {
        const c = window.supabaseClient || window.sb || window.supabaseDb || window.dbClient || null;
        if (c && typeof c.channel === "function" && typeof c.removeChannel === "function") return c;
        if (window.supabase && typeof window.supabase.channel === "function") return window.supabase;
        return null;
    }

    function getClientId() {
        const me = getState().currentUser || {};
        if (!me.id) {
            try {
                let stored = sessionStorage.getItem("shisha_tab_uid");
                if (!stored) {
                    stored = "u-" + Math.random().toString(36).slice(2, 10) + "-" + Date.now().toString(36);
                    sessionStorage.setItem("shisha_tab_uid", stored);
                }
                me.id = stored;
            } catch (_) {
                me.id = "u-" + Math.random().toString(36).slice(2, 10);
            }
        }
        return String(me.id);
    }

    function compactUserPayload(rec) {
        const src = rec || getState().currentUser || {};
        const safeAvatar = (typeof src.customAvatar === "string" && src.customAvatar.length <= 6000)
            ? src.customAvatar
            : ((typeof src.customAvatar === "string" && /^https?:\/\//i.test(src.customAvatar)) ? src.customAvatar : "");
        return {
            id: String(src.id || getClientId()),
            pid: Number(src.pid) || (String(src.id) === "admin-1" ? 1 : 0),
            name: String(src.name || "O'yinchi").slice(0, 24),
            emoji: String(src.emoji || "🙂"),
            color: String(src.color || "from-pink-500 to-purple-600"),
            level: Number(src.level) || 1,
            age: Number(src.age) || 21,
            gender: String(src.gender || "Erkak"),
            country: String(src.country || "O'zbekiston").slice(0, 28),
            bio: String(src.bio || "").slice(0, 100),
            quote: String(src.quote || "").slice(0, 90),
            statusBadge: String(src.statusBadge || "⭐ Faol"),
            vip: Boolean(src.vip),
            top: Boolean(src.top),
            hearts: Number(src.hearts) || 0,
            gifts: Number(src.gifts) || 0,
            rank: Number(src.rank) || 99,
            likes555: Number(src.likes555) || 0,
            uxajHolder: src.uxajHolder || null,
            uxajEmpty: Boolean(src.uxajEmpty),
            uxajLocked: Boolean(src.uxajLocked),
            kissBlocked: Boolean(src.kissBlocked),
            tableFrame: String(src.tableFrame || "none"),
            nickFrame: String(src.nickFrame || "none"),
            nickFrameExpiresAt: Number(src.nickFrameExpiresAt) || 0,
            bannerFrameKey: String(src.bannerFrameKey || "default_lux"),
            bannerFrameExpiresAt: Number(src.bannerFrameExpiresAt) || 0,
            customAvatar: safeAvatar,
            stsMetrics: src.stsMetrics || { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 },
            tableId: Number(getState().activeTable) || 1,
            ts: Date.now()
        };
    }

    let _sb = null;
    let _tableChannel = null;
    let _globalChannel = null;
    let _lobbyChannel = null;
    let _currentTable = Number(getState().activeTable) || 1;
    let _bc = null;
    let _bcPeers = new Map(); // id -> payload
    let _tableCounts = {}; // tableId -> count
    let _lastPresenceCount = 0;

    function rebuildTableSeats(list) {
        const arr = getPlayersArray();
        const me = compactUserPayload(getState().currentUser);
        const byId = new Map();
        byId.set(me.id, me);
        (list || []).forEach(p => {
            if (!p || !p.id) return;
            if (Number(p.tableId) !== _currentTable && p.id !== me.id) return;
            byId.set(String(p.id), p);
        });

        const sorted = [...byId.values()].slice(0, 12);
        arr.length = 0;
        sorted.forEach((p, i) => {
            const coord = SEAT_COORDS[i % SEAT_COORDS.length];
            arr.push(Object.assign({}, p, {
                x: coord.x,
                y: coord.y,
                angle: coord.angle
            }));
        });
        _lastPresenceCount = arr.length;
        if (typeof renderPlayers === "function") renderPlayers();
        if (typeof renderTopNav === "function") renderTopNav();
    }

    function refreshLocalBroadcastSeats() {
        const now = Date.now();
        for (const [id, p] of _bcPeers.entries()) {
            if (!p || now - (Number(p.ts) || 0) > 20000) {
                _bcPeers.delete(id);
            }
        }
        if (!_sb) {
            const list = [..._bcPeers.values()].filter(p => Number(p.tableId) === _currentTable);
            if (list.length > 0 || _lastPresenceCount > 0) {
                rebuildTableSeats(list);
            }
        }
    }

    function handleIncomingEvent(evt) {
        if (!evt || !evt.type) return;
        const meId = getClientId();
        const myName = (getState().currentUser && getState().currentUser.name) || "";

        if (evt.fromId === meId) return;

        if (evt.type === "presence_ping") {
            _bcPeers.set(evt.fromId, evt.payload);
            if (Number(evt.payload && evt.payload.tableId) === _currentTable) {
                refreshLocalBroadcastSeats();
            }
            return;
        }
        if (evt.type === "presence_leave") {
            _bcPeers.delete(evt.fromId);
            refreshLocalBroadcastSeats();
            return;
        }
        if (evt.type === "profile_update" && evt.payload) {
            const arr = getPlayersArray();
            const target = arr.find(p => p && (
                (evt.payload.id && String(p.id) === String(evt.payload.id)) ||
                (evt.oldName && p.name === evt.oldName) ||
                p.name === evt.payload.name
            ));
            if (target) {
                const { x, y, angle } = target;
                Object.assign(target, evt.payload, { x, y, angle });
                if (typeof syncAllFramesEverywhere === "function") syncAllFramesEverywhere();
                else if (typeof renderPlayers === "function") renderPlayers();
            }
            return;
        }
        if (evt.type === "dm_message" && evt.target === myName) {
            if (typeof window.__receiveIncomingDm === "function") {
                window.__receiveIncomingDm(evt.fromName, evt.msg);
            }
            return;
        }
        if (evt.type === "bon_gift" && evt.target === myName) {
            const me = getState().currentUser;
            me.hearts = (Number(me.hearts) || 0) + (Number(evt.received) || 0);
            me.gifts = (Number(me.gifts) || 0) + (Number(evt.received) || 0);
            if (typeof syncBalanceUI === "function") syncBalanceUI();
            if (typeof scheduleSaveState === "function") scheduleSaveState();
            if (typeof showToast === "function") showToast(`🎁 ${evt.fromName} sizga +${evt.received} ♥️ yubordi!`);
            return;
        }
        if (evt.type === "music_dedicate" && Number(evt.tableId) === _currentTable) {
            if (typeof triggerKlipBroadcast === "function") triggerKlipBroadcast(evt.track, evt.fromName, "cassette");
            if (typeof addChatMessage === "function") {
                addChatMessage({ text: `🎵 ${evt.fromName} ${evt.target} ga "${evt.track}" muzika qo'ydi!`, isSystem: true });
            }
            return;
        }
        if (evt.type === "table_chat" && Number(evt.tableId) === _currentTable && evt.msg) {
            if (typeof addChatMessage === "function") addChatMessage(evt.msg);
        }
    }

    function sendEvent(type, extra, globalScope) {
        const me = getState().currentUser || {};
        const packet = Object.assign({
            type,
            fromId: getClientId(),
            fromName: me.name || "O'yinchi",
            tableId: _currentTable,
            ts: Date.now()
        }, extra || {});

        if (_bc) {
            try { _bc.postMessage(packet); } catch (_) {}
        }
        if (_sb) {
            const ch = globalScope ? _globalChannel : _tableChannel;
            if (ch && typeof ch.send === "function") {
                ch.send({ type: "broadcast", event: "shisha_evt", payload: packet }).catch(() => {});
            }
        }
    }

    function bindLocalBroadcast() {
        if (_bc || typeof BroadcastChannel === "undefined") return;
        try {
            _bc = new BroadcastChannel("shisha_local_sync_v1");
            _bc.onmessage = (e) => handleIncomingEvent(e.data);
            setInterval(() => {
                sendEvent("presence_ping", { payload: compactUserPayload(getState().currentUser) }, true);
                refreshLocalBroadcastSeats();
            }, 4000);
            window.addEventListener("beforeunload", () => {
                sendEvent("presence_leave", {}, true);
            });
        } catch (_) {}
    }

    async function joinSupabaseTable(tableNum) {
        if (!_sb) return;
        if (_tableChannel) {
            try { await _sb.removeChannel(_tableChannel); } catch (_) {}
            _tableChannel = null;
        }
        const chName = `shisha:table:${tableNum}`;
        _tableChannel = _sb.channel(chName, {
            config: { presence: { key: getClientId() }, broadcast: { self: false } }
        });

        _tableChannel
            .on("presence", { event: "sync" }, () => {
                try {
                    const state = _tableChannel.presenceState() || {};
                    const online = [];
                    Object.keys(state).forEach(k => {
                        const entries = state[k];
                        if (Array.isArray(entries) && entries.length) {
                            online.push(entries[entries.length - 1]);
                        }
                    });
                    _tableCounts[tableNum] = online.length;
                    rebuildTableSeats(online);
                } catch (err) {
                    console.warn("Presence sync warning:", err);
                }
            })
            .on("broadcast", { event: "shisha_evt" }, ({ payload }) => {
                handleIncomingEvent(payload);
            })
            .subscribe(async (status) => {
                if (status === "SUBSCRIBED") {
                    try {
                        await _tableChannel.track(compactUserPayload(getState().currentUser));
                    } catch (err) {
                        console.warn("Presence track error:", err);
                    }
                }
            });

        // Lobby hisoblagich: qaysi stolda nechta o'yinchi bor
        if (_lobbyChannel) {
            try { _lobbyChannel.track({ id: getClientId(), tableId: tableNum, ts: Date.now() }); } catch (_) {}
        }
    }

    async function connectSupabase(client) {
        if (!client || _sb === client) return;
        _sb = client;

        _globalChannel = _sb.channel("shisha:global", { config: { broadcast: { self: false } } })
            .on("broadcast", { event: "shisha_evt" }, ({ payload }) => handleIncomingEvent(payload))
            .subscribe();

        _lobbyChannel = _sb.channel("shisha:lobby", { config: { presence: { key: getClientId() } } })
            .on("presence", { event: "sync" }, () => {
                const state = _lobbyChannel.presenceState() || {};
                const counts = {};
                Object.keys(state).forEach(k => {
                    const entries = state[k];
                    if (Array.isArray(entries) && entries.length) {
                        const t = Number(entries[entries.length - 1].tableId) || 1;
                        counts[t] = (counts[t] || 0) + 1;
                    }
                });
                _tableCounts = counts;
            })
            .subscribe((status) => {
                if (status === "SUBSCRIBED") {
                    _lobbyChannel.track({ id: getClientId(), tableId: _currentTable, ts: Date.now() }).catch(() => {});
                }
            });

        await joinSupabaseTable(_currentTable);
    }

    function wrapSwitchTable() {
        if (typeof window.__shishaSwitchWrapped !== "undefined") return;
        window.__shishaSwitchWrapped = true;
        const orig = typeof window.switchTable === "function" ? window.switchTable : null;
        window.switchTable = function (num) {
            const target = Math.max(1, Number(num) || 1);
            getState().activeTable = target;
            if (orig) {
                try { orig(target); } catch (_) {}
            } else {
                if (typeof renderTopNav === "function") renderTopNav();
                if (typeof syncBalanceUI === "function") syncBalanceUI();
                if (typeof closeFeatureModal === "function") closeFeatureModal();
                if (typeof showToast === "function") showToast(`Stol #${target} ga o'tildi`);
            }
            window.ShishaSync.joinTable(target);
        };
    }

    window.ShishaSync = {
        setSupabaseClient(client) {
            return connectSupabase(client);
        },
        joinTable(tableNum) {
            const n = Math.max(1, Number(tableNum) || 1);
            _currentTable = n;
            getState().activeTable = n;
            sendEvent("presence_ping", { payload: compactUserPayload(getState().currentUser) }, true);
            if (_sb) {
                joinSupabaseTable(n);
            } else {
                const peersHere = [..._bcPeers.values()].filter(p => Number(p.tableId) === n);
                rebuildTableSeats(peersHere);
            }
        },
        pushProfile(rec, oldName) {
            const src = rec || getState().currentUser || {};
            const payload = compactUserPayload(src);
            if (typeof src.customAvatar === "string" && src.customAvatar.length <= 36000) {
                payload.customAvatar = src.customAvatar;
            }
            sendEvent("profile_update", { payload, oldName: oldName || payload.name }, false);
            if (_sb && _tableChannel) {
                try { _tableChannel.track(compactUserPayload(getState().currentUser)); } catch (_) {}
            }
        },
        sendDm(target, msg) {
            sendEvent("dm_message", { target, msg }, true);
        },
        sendBonGift(rec, raw, received) {
            sendEvent("bon_gift", { target: rec.name, raw, received }, true);
        },
        sendMusic(target, track) {
            sendEvent("music_dedicate", { target, track }, false);
        },
        sendChat(msg) {
            sendEvent("table_chat", { msg }, false);
        },
        getCurrentTable() {
            return _currentTable;
        },
        getTableCounts() {
            return Object.assign({}, _tableCounts);
        }
    };

    function init() {
        bindLocalBroadcast();
        wrapSwitchTable();
        const found = detectSupabaseClient();
        if (found) {
            connectSupabase(found);
        } else {
            let tries = 0;
            const timer = setInterval(() => {
                tries += 1;
                const sb = detectSupabaseClient();
                if (sb) {
                    clearInterval(timer);
                    connectSupabase(sb);
                } else if (tries >= 20) {
                    clearInterval(timer);
                }
            }, 750);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
