"use strict";
// ============================================================================
// === SHISHA-GAME: PROFIL REAL-TAYM SINXRON (onlayn-ulanish.js BILAN MOS) ===
// Joylashuvi: js/06-profil/profil-realtime-sync.js
// index.html ulanishi: js/18-onlayn/onlayn-ulanish.js dan KEYIN qo'shiladi:
//   <script src="js/06-profil/profil-realtime-sync.js"></script>
//
// Vazifasi (players[], switchTable() va onlayn presence'ga TEGMAYDI!):
//   - DM (shaxsiy xabarlar) -> real-taym yetkazish (Supabase Broadcast + multi-tab)
//   - Bon sovg'a (gift) -> Supabase RPC (shisha_gift_bon) + jonli xabarnoma
//   - Profil yangilanishi (ism, bio, status, rasm, ramkalar) -> DB + jonli UI
//   - Muzika sovg'asi -> bir stoldagi o'yinchilarga real-taym klip & chat xabari
//
// Muhim: alohida "shisha-profile-events-v1" broadcast kanalidan foydalanadi,
// shuning uchun "shisha-online-all" va "shisha-table-*" kanallari bilan urishmaydi.
// ============================================================================

(function () {
    const SB_CHANNEL_NAME = "shisha-profile-events-v1";
    const BC_CHANNEL_NAME = "shisha_profile_events_bc_v1";
    const MAX_AVATAR_BROADCAST_LEN = 36000;
    const MAX_SEEN_IDS = 240;
    const _TAB_ID = "t-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);

    let _sb = null;
    let _channel = null;
    let _channelReady = false;
    let _bc = null;
    let _seenIds = new Set();
    let _seenOrder = [];
    let _lastSavedProfileHash = "";
    let _profileSaveTimer = null;
    let _pendingProfileRec = null;

    // === Yordamchi funksiyalar ===

    function _getState() {
        if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
        window.GAME_STATE = window.GAME_STATE || { activeTable: 1, currentUser: { id: "local-user", name: "O'yinchi" } };
        return window.GAME_STATE;
    }

    function _getMe() {
        const st = _getState();
        if (!st.currentUser || typeof st.currentUser !== "object") {
            st.currentUser = { id: "local-user", name: "O'yinchi" };
        }
        return st.currentUser;
    }

    function _getActiveTable() {
        return Math.max(1, Number(_getState().activeTable) || 1);
    }

    function _getOnlineApi() {
        return (typeof window.ShishaOnline === "object" && window.ShishaOnline) ? window.ShishaOnline : null;
    }

    function _isOnlineDbConnected() {
        const api = _getOnlineApi();
        return Boolean(api && typeof api.isConnected === "function" && api.isConnected());
    }

    function _detectSupabaseClient() {
        const api = _getOnlineApi();
        if (api && typeof api.getClient === "function") {
            try {
                const c0 = api.getClient();
                if (c0 && typeof c0.channel === "function" && typeof c0.removeChannel === "function") return c0;
            } catch (_) {}
        }
        const candidates = [window.sb, window.supabaseClient, window.supabaseDb, window.dbClient, window.supabase];
        for (let i = 0; i < candidates.length; i++) {
            const c = candidates[i];
            if (c && typeof c.channel === "function" && typeof c.removeChannel === "function") return c;
        }
        return null;
    }

    function _toast(msg) {
        if (typeof showToast === "function") {
            try { showToast(msg); return; } catch (_) {}
        }
        console.info("[ShishaSync]", msg);
    }

    function _todayKey() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    function _normName(v) {
        return String(v || "").trim().toLowerCase();
    }

    function _makeEventId() {
        return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
    }

    function _markSeen(key) {
        if (!key) return false;
        if (_seenIds.has(key)) return true;
        _seenIds.add(key);
        _seenOrder.push(key);
        if (_seenOrder.length > MAX_SEEN_IDS) {
            const old = _seenOrder.shift();
            if (old) _seenIds.delete(old);
        }
        return false;
    }

    function _safeAvatarForBroadcast(src) {
        const s = String(src || "").trim();
        if (!s) return "";
        if (/^https:\/\/[^\s<>"']+$/i.test(s) && s.length <= 1000) return s;
        if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= MAX_AVATAR_BROADCAST_LEN) return s;
        return "";
    }

    function _getSenderIdentity() {
        const me = _getMe();
        let id = me.id ? String(me.id) : "";
        if (!id) {
            try {
                id = sessionStorage.getItem("shisha_sync_uid") || "";
                if (!id) {
                    id = "s-" + Math.random().toString(36).slice(2, 10);
                    sessionStorage.setItem("shisha_sync_uid", id);
                }
            } catch (_) {
                id = "s-" + Math.random().toString(36).slice(2, 10);
            }
        }
        return {
            id: id,
            pid: Number(me.pid) || 0,
            name: String(me.name || "O'yinchi").slice(0, 24)
        };
    }

    function _isSelfRecord(rec) {
        if (!rec) return false;
        const me = _getMe();
        if (rec === me) return true;
        const myPid = Number(me.pid) || 0;
        const recPid = Number(rec.pid) || 0;
        if (myPid > 0 && recPid > 0) return myPid === recPid;
        if (me.id && rec.id && String(me.id) === String(rec.id)) return true;
        if (me.name && rec.name && _normName(me.name) === _normName(rec.name)) return true;
        return false;
    }

    function _isFromSelf(evt) {
        if (!evt) return true;
        if (evt.fromTabId && evt.fromTabId === _TAB_ID) return true;
        const me = _getSenderIdentity();
        if (Number(evt.fromPid) > 0 && me.pid > 0 && Number(evt.fromPid) === me.pid) return true;
        const fId = evt.fromId ? String(evt.fromId) : "";
        if (fId && me.id && fId === String(me.id) && !fId.startsWith("local-")) return true;
        return false;
    }

    function _isTargetMe(evt) {
        if (!evt) return false;
        const me = _getSenderIdentity();
        const tPid = Number(evt.targetPid) || 0;
        if (tPid > 0 && me.pid > 0) return tPid === me.pid;
        if (evt.targetId && me.id && String(evt.targetId) === String(me.id) && !String(evt.targetId).startsWith("local-")) {
            return true;
        }
        const tName = _normName(evt.targetName || evt.target);
        return Boolean(tName && me.name && tName === _normName(me.name));
    }

    function _allKnownPlayers() {
        const out = [];
        if (typeof players !== "undefined" && Array.isArray(players)) {
            for (let i = 0; i < players.length; i++) {
                if (players[i]) out.push(players[i]);
            }
        }
        if (Array.isArray(window.ONLINE_PLAYERS)) {
            for (let i = 0; i < window.ONLINE_PLAYERS.length; i++) {
                if (window.ONLINE_PLAYERS[i]) out.push(window.ONLINE_PLAYERS[i]);
            }
        }
        const me = _getMe();
        if (me) out.push(me);
        return out;
    }

    function _resolveTargetMeta(targetOrName) {
        if (targetOrName && typeof targetOrName === "object") {
            return {
                id: targetOrName.id ? String(targetOrName.id) : "",
                pid: Number(targetOrName.pid || targetOrName.player_id || 0) || 0,
                name: String(targetOrName.name || "").slice(0, 24)
            };
        }
        const targetStr = String(targetOrName || "").trim();
        const targetNorm = _normName(targetStr);
        const list = _allKnownPlayers();
        for (let i = 0; i < list.length; i++) {
            const p = list[i];
            if (p && _normName(p.name) === targetNorm) {
                return {
                    id: p.id ? String(p.id) : "",
                    pid: Number(p.pid || p.player_id || 0) || 0,
                    name: String(p.name || targetStr).slice(0, 24)
                };
            }
        }
        return { id: "", pid: 0, name: targetStr.slice(0, 24) };
    }

    function _buildProfileBroadcastPayload(rec) {
        const src = rec || _getMe();
        const payload = {
            id: src.id ? String(src.id) : "",
            pid: Number(src.pid || src.player_id || 0) || 0,
            name: String(src.name || "O'yinchi").slice(0, 24),
            emoji: String(src.emoji || "🙂").slice(0, 12),
            color: String(src.color || ""),
            level: Number(src.level) || 1,
            age: Number(src.age) || 20,
            gender: String(src.gender || "Erkak"),
            country: String(src.country || "O'zbekiston").slice(0, 40),
            city: String(src.city || "").slice(0, 40),
            bio: String(src.bio || "").slice(0, 100),
            quote: String(src.quote || "").slice(0, 120),
            statusBadge: String(src.statusBadge || ""),
            likes555: Number(src.likes555) || 0,
            uxajHolder: src.uxajHolder || null,
            uxajEmpty: typeof src.uxajEmpty === "boolean" ? src.uxajEmpty : !src.uxajHolder,
            uxajLocked: Boolean(src.uxajLocked),
            kissBlocked: Boolean(src.kissBlocked),
            tableFrame: String(src.tableFrame || "none"),
            nickFrame: String(src.nickFrame || "none"),
            nickFrameExpiresAt: Number(src.nickFrameExpiresAt) || 0,
            bannerFrameKey: String(src.bannerFrameKey || "default_lux"),
            bannerFrameExpiresAt: Number(src.bannerFrameExpiresAt) || 0
        };
        const safeAv = _safeAvatarForBroadcast(src.customAvatar || src.avatar_url);
        if (safeAv) payload.customAvatar = safeAv;
        const safeBanner = _safeAvatarForBroadcast(src.banner || src.banner_url);
        if (safeBanner) payload.banner = safeBanner;
        return payload;
    }

    function _profileDbHash(rec) {
        const src = rec || {};
        return JSON.stringify([
            String(src.name || "").trim(),
            Number(src.age) || 20,
            String(src.gender || ""),
            String(src.bio || ""),
            String(src.quote || ""),
            String(src.city || ""),
            String(src.country || ""),
            String(src.emoji || ""),
            String(src.customAvatar || src.avatar_url || "").length,
            String(src.customAvatar || src.avatar_url || "").slice(0, 80),
            String(src.banner || src.banner_url || "").length,
            String(src.banner || src.banner_url || "").slice(0, 80),
            String(src.tableFrame || src.table_frame || "none"),
            String(src.nickFrame || src.nick_frame || "none"),
            Number(src.nickFrameExpiresAt || src.nick_frame_expires_at || 0),
            String(src.bannerFrameKey || src.banner_frame_key || "default_lux"),
            Number(src.bannerFrameExpiresAt || src.banner_frame_expires_at || 0)
        ]);
    }

    function _patchPlayerInPlace(arr, payload, oldName) {
        if (!Array.isArray(arr) || !payload) return false;
        const pPid = Number(payload.pid) || 0;
        const pId = payload.id ? String(payload.id) : "";
        const oldNorm = _normName(oldName);
        const newNorm = _normName(payload.name);

        let updated = false;
        for (let i = 0; i < arr.length; i++) {
            const p = arr[i];
            if (!p) continue;
            const match =
                (pPid > 0 && Number(p.pid) === pPid) ||
                (pId && p.id && String(p.id) === pId && !pId.startsWith("local-")) ||
                (oldNorm && _normName(p.name) === oldNorm) ||
                (newNorm && _normName(p.name) === newNorm);
            if (!match) continue;

            // Stol joylashuvi (x, y, angle, seatSlot, tableNum) va balans (hearts) ga TEGMAYMIZ
            const keepX = p.x, keepY = p.y, keepAngle = p.angle;
            const keepSlot = p.seatSlot, keepTable = p.tableNum;
            const keepHearts = p.hearts, keepIsFriend = p.isFriend;
            const keepColor = payload.color ? payload.color : p.color;

            Object.assign(p, payload, {
                color: keepColor,
                x: keepX,
                y: keepY,
                angle: keepAngle,
                seatSlot: keepSlot,
                tableNum: keepTable,
                hearts: keepHearts,
                isFriend: keepIsFriend
            });
            updated = true;
        }
        return updated;
    }

    function _rollbackDailyBonUsed(amt) {
        const dec = Math.max(0, Number(amt) || 0);
        if (!dec) return;
        try {
            const key = "shisha_daily_bon_" + _todayKey();
            const raw = localStorage.getItem(key);
            if (raw != null) {
                const cur = Math.max(0, Number(raw) || 0);
                localStorage.setItem(key, String(Math.max(0, cur - dec)));
            }
        } catch (_) {}
        const st = _getState();
        if (typeof st.dailyBonGiven === "number") {
            st.dailyBonGiven = Math.max(0, st.dailyBonGiven - dec);
        }
    }

    function _humanGiftError(code) {
        switch (String(code || "")) {
            case "insufficient_bon": return "Serverda yetarli Bon yo'q!";
            case "receiver_not_found": return "Qabul qiluvchi bazadan topilmadi!";
            case "self_gift_forbidden": return "O'zingizga Bon yubora olmaysiz!";
            case "min_amount_2": return "Kamida 2 Bon yuborish kerak!";
            case "amount_too_small": return "Yuborish miqdori juda kichik!";
            case "sender_not_found": return "Profilingiz serverda topilmadi!";
            default: return "Bon yuborishda server xatosi yuz berdi!";
        }
    }

    // === Kiruvchi hodisalarni qayta ishlash ===

    function _handleIncomingEvent(evt) {
        if (!evt || typeof evt !== "object" || !evt.type) return;
        if (_isFromSelf(evt)) return;
        if (evt.eid && _markSeen(String(evt.eid))) return;

        // 1. Profil yangilanishi (in-place, stol/o'rindiqlarni o'zgartirmasdan)
        if (evt.type === "profile_update" && evt.payload) {
            let changed = false;
            if (typeof players !== "undefined" && Array.isArray(players)) {
                changed = _patchPlayerInPlace(players, evt.payload, evt.oldName) || changed;
            }
            if (Array.isArray(window.ONLINE_PLAYERS)) {
                _patchPlayerInPlace(window.ONLINE_PLAYERS, evt.payload, evt.oldName);
            }
            if (changed) {
                try {
                    if (typeof syncAllFramesEverywhere === "function") syncAllFramesEverywhere();
                    else if (typeof renderPlayers === "function") renderPlayers();
                } catch (_) {}
            }
            return;
        }

        // 2. Shaxsiy xabar (DM)
        if (evt.type === "dm_message" && evt.msg && evt.msg.text) {
            if (!_isTargetMe(evt)) return;
            const sig = `dm|${evt.fromPid || evt.fromId || evt.fromName}|${evt.msg.ts || ""}|${evt.msg.text}`;
            if (_markSeen(sig)) return;
            const fromName = String(evt.fromName || "O'yinchi");
            if (typeof window.__receiveIncomingDm === "function") {
                try {
                    window.__receiveIncomingDm(fromName, {
                        sender: fromName,
                        text: String(evt.msg.text).slice(0, 200),
                        time: evt.msg.time || new Date().toTimeString().slice(0, 5),
                        ts: Number(evt.msg.ts) || Date.now()
                    });
                } catch (err) {
                    console.warn("ShishaSync __receiveIncomingDm xatosi:", err);
                }
            } else {
                _toast(`💬 ${fromName}: ${String(evt.msg.text).slice(0, 32)}`);
            }
            return;
        }

        // 3. Bon sovg'a xabarnomasi
        if (evt.type === "bon_gift_notify") {
            if (!_isTargetMe(evt)) return;
            const recv = Math.max(0, Math.floor(Number(evt.received) || 0));
            const fromName = String(evt.fromName || "O'yinchi");
            if (!recv) return;

            if (evt.dbSynced) {
                // Balans Supabase RPC orqali yangilangan — ikki marta qo'shmaymiz!
                const api = _getOnlineApi();
                if (api && typeof api.refreshTablePlayers === "function") {
                    api.refreshTablePlayers(_getActiveTable());
                }
                if (api && typeof api.refreshAllOnline === "function") {
                    api.refreshAllOnline();
                }
            } else {
                // Lokal (Supabase'siz 2-vkladka) rejimda qo'lda qo'shamiz
                const me = _getMe();
                me.hearts = (Number(me.hearts) || 0) + recv;
                me.gifts = (Number(me.gifts) || 0) + recv;
                try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}
            }

            _toast(`🎁 ${fromName} sizga +${recv} ♥️ Bon yubordi!`);
            if (typeof addChatMessage === "function") {
                try {
                    addChatMessage({ text: `🎁 ${fromName} sizga +${recv} ♥️ Bon yubordi!`, isSystem: true });
                } catch (_) {}
            }
            return;
        }

        // 4. Muzika sovg'asi (faqat bir stoldagi o'yinchilarga)
        if (evt.type === "music_dedicate" && evt.track) {
            if (Number(evt.tableId) !== _getActiveTable()) return;
            const fromName = String(evt.fromName || "O'yinchi");
            const targetName = String(evt.targetName || evt.target || "stolga");
            const trackName = String(evt.track).slice(0, 120);
            const st = _getState();
            st.activeMusicOwner = targetName;
            st.activeMusicTrack = trackName;
            try {
                if (typeof triggerKlipBroadcast === "function") {
                    triggerKlipBroadcast(trackName, fromName, "cassette");
                }
            } catch (_) {}
            try {
                if (typeof addChatMessage === "function") {
                    addChatMessage({ text: `🎵 ${fromName} ${targetName} ga "${trackName}" muzika qo'ydi!`, isSystem: true });
                }
            } catch (_) {}
        }
    }

    // === Jo'natish ===

    function _sendPacket(type, extra) {
        const sender = _getSenderIdentity();
        const eid = _makeEventId();
        _markSeen(eid);
        const packet = Object.assign({
            type: type,
            eid: eid,
            fromTabId: _TAB_ID,
            fromId: sender.id,
            fromPid: sender.pid,
            fromName: sender.name,
            tableId: _getActiveTable(),
            ts: Date.now()
        }, extra || {});

        if (_bc) {
            try { _bc.postMessage(packet); } catch (_) {}
        }
        if (_channel && _channelReady) {
            try {
                const p = _channel.send({
                    type: "broadcast",
                    event: "profile_evt",
                    payload: packet
                });
                if (p && typeof p.catch === "function") p.catch(() => {});
            } catch (_) {}
        }
        return packet;
    }

    // === Kanallarga ulanish (presence YO'Q!) ===

    function _bindBroadcastChannel() {
        if (_bc || typeof BroadcastChannel === "undefined") return;
        try {
            _bc = new BroadcastChannel(BC_CHANNEL_NAME);
            _bc.onmessage = function (e) {
                _handleIncomingEvent(e && e.data);
            };
        } catch (_) {}
    }

    function _connectSupabase(client) {
        if (!client || typeof client.channel !== "function" || _sb === client) return;
        if (_channel && _sb && typeof _sb.removeChannel === "function") {
            try { _sb.removeChannel(_channel); } catch (_) {}
        }
        _sb = client;
        _channelReady = false;
        try {
            _channel = _sb.channel(SB_CHANNEL_NAME, {
                config: { broadcast: { self: false } }
            });
            _channel
                .on("broadcast", { event: "profile_evt" }, function (ev) {
                    _handleIncomingEvent(ev && ev.payload);
                })
                .subscribe(function (status) {
                    _channelReady = (status === "SUBSCRIBED");
                });
        } catch (err) {
            console.warn("ShishaSync channel error:", err);
        }
    }

    function _scheduleSelfDbSave(rec) {
        _pendingProfileRec = rec;
        if (_profileSaveTimer) clearTimeout(_profileSaveTimer);
        _profileSaveTimer = setTimeout(async function () {
            const target = _pendingProfileRec;
            _pendingProfileRec = null;
            _profileSaveTimer = null;
            if (!target || !_isOnlineDbConnected()) return;

            const h = _profileDbHash(target);
            if (h === _lastSavedProfileHash) return;

            const api = _getOnlineApi();
            if (!api || typeof api.syncProfilePatch !== "function") return;
            try {
                const res = await api.syncProfilePatch(target);
                if (res && res.ok) {
                    _lastSavedProfileHash = _profileDbHash(_getMe());
                } else if (res && res.error === "name_taken") {
                    _toast("⚠️ Bu nik serverda band! Boshqa nik kiriting.");
                    if (typeof api.refreshTablePlayers === "function") {
                        api.refreshTablePlayers(_getActiveTable());
                    }
                } else if (res && res.error && res.error !== "not_connected") {
                    console.warn("ShishaSync DB save warning:", res.error);
                }
            } catch (err) {
                console.warn("ShishaSync DB save error:", err);
            }
        }, 280);
    }

    // === Ochiq API (06-profil/* bilan 100% mos) ===

    window.ShishaSync = {
        setSupabaseClient: function (client) {
            _connectSupabase(client);
        },

        isConnected: function () {
            return Boolean(_channelReady || _isOnlineDbConnected());
        },

        getStatus: function () {
            return {
                channel: SB_CHANNEL_NAME,
                channelReady: _channelReady,
                dbConnected: _isOnlineDbConnected(),
                localBroadcast: Boolean(_bc)
            };
        },

        // Profil o'zgarganda DB (faqat o'zi uchun) va jonli broadcast yuboradi
        pushProfile: function (rec, oldName) {
            const src = rec || _getMe();
            const isSelf = _isSelfRecord(src);

            if (isSelf && _isOnlineDbConnected()) {
                _scheduleSelfDbSave(src);
            }

            const payload = _buildProfileBroadcastPayload(src);
            _sendPacket("profile_update", {
                payload: payload,
                oldName: String(oldName || payload.name).slice(0, 24)
            });
        },

        // Shaxsiy xabar (DM)
        sendDm: function (target, msg) {
            if (!msg || !msg.text) return;
            const tMeta = _resolveTargetMeta(target);
            if (!tMeta.name && !tMeta.pid) return;
            _sendPacket("dm_message", {
                target: tMeta.name,
                targetName: tMeta.name,
                targetId: tMeta.id,
                targetPid: tMeta.pid,
                msg: {
                    text: String(msg.text).slice(0, 200),
                    time: msg.time || new Date().toTimeString().slice(0, 5),
                    ts: Number(msg.ts) || Date.now()
                }
            });
        },

        // Bon sovg'a: onlayn bo'lsa Supabase RPC (shisha_gift_bon), aks holda lokal
        sendBonGift: function (rec, raw, received) {
            const amount = Math.trunc(Number(raw) || 0);
            const recv = Math.trunc(Number(received) || 0);
            if (!rec || amount <= 0 || recv <= 0) return;

            const tMeta = _resolveTargetMeta(rec);
            const cfg = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG) ? GAME_CONFIG : {};
            const pct = Math.max(1, Math.min(100, Number(cfg.bonReceivePercent) || Math.round((recv / amount) * 100) || 50));

            const api = _getOnlineApi();
            if (_isOnlineDbConnected() && api && typeof api.sendBonGift === "function" && tMeta.pid > 0) {
                api.sendBonGift(tMeta.pid, amount, pct).then(function (res) {
                    if (res && res.ok) {
                        try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                        try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}
                        _sendPacket("bon_gift_notify", {
                            target: tMeta.name,
                            targetName: tMeta.name,
                            targetId: tMeta.id,
                            targetPid: tMeta.pid,
                            raw: amount,
                            received: Number(res.received) || recv,
                            dbSynced: true
                        });
                    } else {
                        // Server rad etsa, lokal ayirilgan/qo'shilgan balansni qaytaramiz
                        const me = _getMe();
                        me.hearts = (Number(me.hearts) || 0) + amount;
                        if (rec) {
                            rec.hearts = Math.max(0, (Number(rec.hearts) || 0) - recv);
                            rec.gifts = Math.max(0, (Number(rec.gifts) || 0) - recv);
                        }
                        if (rec !== me && _isSelfRecord(rec)) {
                            me.hearts = Math.max(0, (Number(me.hearts) || 0) - recv);
                            me.gifts = Math.max(0, (Number(me.gifts) || 0) - recv);
                        }
                        _rollbackDailyBonUsed(amount);
                        try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                        try { if (typeof renderPlayers === "function") renderPlayers(); } catch (_) {}
                        try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}
                        if (api && typeof api.refreshTablePlayers === "function") {
                            api.refreshTablePlayers(_getActiveTable());
                        }
                        _toast("⚠️ " + _humanGiftError(res && res.error));
                    }
                }).catch(function () {
                    const me = _getMe();
                    me.hearts = (Number(me.hearts) || 0) + amount;
                    if (rec) {
                        rec.hearts = Math.max(0, (Number(rec.hearts) || 0) - recv);
                        rec.gifts = Math.max(0, (Number(rec.gifts) || 0) - recv);
                    }
                    if (rec !== me && _isSelfRecord(rec)) {
                        me.hearts = Math.max(0, (Number(me.hearts) || 0) - recv);
                        me.gifts = Math.max(0, (Number(me.gifts) || 0) - recv);
                    }
                    _rollbackDailyBonUsed(amount);
                    try { if (typeof syncBalanceUI === "function") syncBalanceUI(); } catch (_) {}
                    try { if (typeof scheduleSaveState === "function") scheduleSaveState(); } catch (_) {}
                    if (api && typeof api.refreshTablePlayers === "function") {
                        api.refreshTablePlayers(_getActiveTable());
                    }
                    _toast("⚠️ Internet xatosi: Bon yuborilmadi, balans qaytarildi.");
                });
                return;
            }

            // Supabase ulanmagan yoki guest test rejimi
            _sendPacket("bon_gift_notify", {
                target: tMeta.name,
                targetName: tMeta.name,
                targetId: tMeta.id,
                targetPid: tMeta.pid,
                raw: amount,
                received: recv,
                dbSynced: false
            });
        },

        // Muzika sovg'asi (bir stoldagi o'yinchilarga)
        sendMusic: function (target, track) {
            if (!track) return;
            const targetName = (target && typeof target === "object") ? String(target.name || "") : String(target || "");
            _sendPacket("music_dedicate", {
                target: targetName.slice(0, 24),
                targetName: targetName.slice(0, 24),
                track: String(track).slice(0, 120)
            });
        },

        // Moslik uchun xavfsiz delegatsiya (stol va players[] ga tegmaydi!)
        sendChat: function (msg) {
            const api = _getOnlineApi();
            if (api && typeof api.sendChatMessage === "function" && msg && msg.text) {
                return api.sendChatMessage(msg.text, Boolean(msg.isSystem));
            }
            return Promise.resolve(false);
        },

        getCurrentTable: function () {
            return _getActiveTable();
        }
    };

    function _init() {
        _bindBroadcastChannel();
        const found = _detectSupabaseClient();
        if (found) {
            _connectSupabase(found);
            return;
        }
        let tries = 0;
        const timer = setInterval(function () {
            tries += 1;
            const sb = _detectSupabaseClient();
            if (sb) {
                clearInterval(timer);
                _connectSupabase(sb);
            } else if (tries >= 30) {
                clearInterval(timer);
            }
        }, 1000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", _init);
    } else {
        _init();
    }
})();
