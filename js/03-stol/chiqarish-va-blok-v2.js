"use strict";
// === Stoldan chiqarish ovoz berishi (kick vote) va bloklash (js/03-stol/chiqarish-va-blok.js) ===
// Tuzatishlar:
//   - Qidiruv ism bilan emas, birinchi navbatda pid / id bo'yicha amalga oshiriladi
//   - Bloklangan o'yinchilar localStorage'da saqlanadi (12 soniyalik yangilanishda o'chmaydi)
//   - Onlayn rejimda ovoz berish stol bo'yicha Realtime Broadcast bilan ulashiladi
//   - Chiqarilgan o'yinchi stoldan 2 daqiqa chetlatiladi va tizim xabari serverga yuboriladi

const _BLOCK_STORE_KEY = "shisha_blocked_players_v1";
let _kickVoteTimer = null;
let _kickListenerBound = false;

function _kickGS() {
    if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
    return window.GAME_STATE || (window.GAME_STATE = {});
}

function _kickPlayersArr() {
    if (typeof players !== "undefined" && Array.isArray(players)) return players;
    if (Array.isArray(window.players)) return window.players;
    return [];
}

function _kickToast(msg) {
    if (typeof showToast === "function") try { showToast(msg); } catch (_) {}
}

function _kickAddSystemMsg(text) {
    if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.sendChatMessage(text, true);
    } else if (typeof addChatMessage === "function") {
        addChatMessage({ text, isSystem: true });
    }
}

function _loadBlockedStore() {
    try {
        const raw = localStorage.getItem(_BLOCK_STORE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

function _saveBlockedStore(list) {
    try { localStorage.setItem(_BLOCK_STORE_KEY, JSON.stringify(Array.from(new Set(list)))); } catch (_) {}
}

function _blockKeysForRef(ref) {
    const keys = [];
    if (!ref) return keys;
    if (typeof ref === "string") {
        const clean = ref.trim();
        if (clean) keys.push("name:" + clean.toLowerCase());
        return keys;
    }
    const pid = Number(ref.pid || ref.player_id || 0);
    if (pid > 0) keys.push("pid:" + pid);
    const id = String(ref.id || "").trim();
    if (id && id !== "me" && id !== "guest") keys.push("id:" + id);
    // Faqat pid va id bo'lmasa ism bilan bloklaymiz (bir xil nikli boshqalarga tegmasligi uchun)
    if (!keys.length && ref.name) keys.push("name:" + String(ref.name).trim().toLowerCase());
    return keys;
}

window.isPlayerBlocked = function (ref) {
    const keys = _blockKeysForRef(ref);
    if (!keys.length) return false;
    const store = _loadBlockedStore();
    return keys.some(k => store.includes(k));
};

function _isProtectedAdmin(rec) {
    if (!rec) return false;
    return Number(rec.pid) === 1 || String(rec.id) === "admin-1" || String(rec.role) === "admin";
}

function _findPlayerRecord(targetName, targetId, targetPid) {
    const arr = _kickPlayersArr();
    const pid = Number(targetPid) || 0;
    const id = targetId ? String(targetId) : "";
    const name = targetName ? String(targetName) : "";

    let found = null;
    if (pid > 0) found = arr.find(p => p && Number(p.pid) === pid);
    if (!found && id) found = arr.find(p => p && String(p.id) === id);
    if (!found && name) found = arr.find(p => p && String(p.name) === name);
    if (found) return found;

    if (typeof getProfileRecord === "function" && name) {
        try {
            const rec = getProfileRecord(name);
            if (rec) return rec;
        } catch (_) {}
    }
    return { name: name || "O'yinchi", id: id || "", pid: pid };
}

function _myVoterKey() {
    const me = _kickGS().currentUser || {};
    if (Number(me.pid) > 0) return "pid:" + Number(me.pid);
    if (me.id) return "id:" + String(me.id);
    return "name:" + String(me.name || "me").toLowerCase();
}

function _updateKickModalUI(v) {
    const modal = document.getElementById("kick-vote-modal");
    const desc = document.getElementById("kick-vote-target-text");
    const stayEl = document.getElementById("kick-vote-stay-count");
    const outEl = document.getElementById("kick-vote-out-count");
    if (!v) {
        if (modal) modal.classList.add("hidden");
        return;
    }
    if (desc) desc.textContent = `"${v.target}" stoldan chiqarilsinmi?`;
    if (stayEl) stayEl.textContent = String(Number(v.stay) || 0);
    if (outEl) outEl.textContent = String(Number(v.out) || 0);
    if (modal) modal.classList.remove("hidden");
}

function _finalizeKickVote(fromRemoteResult) {
    clearTimeout(_kickVoteTimer);
    _kickVoteTimer = null;
    const gs = _kickGS();
    const v = gs.kickVote;
    const modal = document.getElementById("kick-vote-modal");
    if (modal) modal.classList.add("hidden");
    if (!v || v.finalized) return;
    v.finalized = true;

    const outCount = Number(v.out) || 0;
    const stayCount = Number(v.stay) || 0;
    const kicked = outCount > stayCount;
    const arr = _kickPlayersArr();
    const idx = arr.findIndex(p =>
        p && (
            (Number(v.targetPid) > 0 && Number(p.pid) === Number(v.targetPid)) ||
            (v.targetId && String(p.id) === String(v.targetId)) ||
            (!v.targetPid && !v.targetId && p.name === v.target)
        )
    );

    if (kicked) {
        const me = gs.currentUser || {};
        const isMeTarget = (Number(v.targetPid) > 0 && Number(me.pid) === Number(v.targetPid))
            || (v.targetId && String(me.id) === String(v.targetId))
            || (!v.targetPid && !v.targetId && me.name === v.target);

        if (idx !== -1 && !_isProtectedAdmin(arr[idx])) {
            arr.splice(idx, 1);
            if (typeof renderPlayers === "function") renderPlayers();
            if (typeof closeProfileModal === "function") try { closeProfileModal(); } catch (_) {}
            if (typeof scheduleSaveState === "function") try { scheduleSaveState(); } catch (_) {}
        }

        if (window.ShishaOnline && typeof window.ShishaOnline.markKickedOnTable === "function") {
            window.ShishaOnline.markKickedOnTable(v.tableNum || gs.activeTable || 1, v.targetPid, v.targetId, 120000);
        }

        if (me.stsMetrics && v.votedChoice === "out") {
            me.stsMetrics.kick = (Number(me.stsMetrics.kick) || 0) + 1;
        }

        if (!fromRemoteResult && v.isInitiator) {
            _kickAddSystemMsg(`⚖️ Ovoz berish yakuni: ${v.target} stoldan chiqarildi (${outCount}:${stayCount}).`);
            if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                window.ShishaOnline.broadcastEvent("kick_vote", {
                    type: "result",
                    voteId: v.voteId,
                    tableNum: v.tableNum,
                    target: v.target,
                    targetId: v.targetId,
                    targetPid: v.targetPid,
                    out: outCount,
                    stay: stayCount
                });
            }
        }

        if (isMeTarget) {
            _kickToast(`Siz Stol #${v.tableNum || gs.activeTable || 1} dan ovoz berish bilan chiqarildingiz!`);
            if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                const fallbackT = (Number(v.tableNum || gs.activeTable || 1) === 1) ? 2 : 1;
                setTimeout(() => { window.ShishaOnline.switchTable(fallbackT); }, 500);
            }
        } else {
            _kickToast(`${v.target} stoldan chiqarildi (${outCount}:${stayCount})!`);
        }
    } else {
        if (!fromRemoteResult && v.isInitiator) {
            _kickAddSystemMsg(`⚖️ Ovoz berish yakuni: ${v.target} stolda qoldi (${outCount}:${stayCount}).`);
            if (window.ShishaOnline && window.ShishaOnline.isConnected()) {
                window.ShishaOnline.broadcastEvent("kick_vote", {
                    type: "result",
                    voteId: v.voteId,
                    tableNum: v.tableNum,
                    target: v.target,
                    targetId: v.targetId,
                    targetPid: v.targetPid,
                    out: outCount,
                    stay: stayCount
                });
            }
        }
        _kickToast(`${v.target} stolda qoldi (${outCount}:${stayCount})!`);
    }

    gs.kickVote = null;
}

function _recalcAndMaybeFinish() {
    const v = _kickGS().kickVote;
    if (!v || v.finalized) return;
    _updateKickModalUI(v);
    const totalVotes = (Number(v.out) || 0) + (Number(v.stay) || 0);
    if (!v.isOnline) {
        setTimeout(() => _finalizeKickVote(false), 420);
        return;
    }
    const eligible = Math.max(1, _kickPlayersArr().length - 1);
    if (totalVotes >= eligible) {
        setTimeout(() => _finalizeKickVote(false), 420);
    }
}

function startKickVote(targetName, targetId, targetPid) {
    const rec = _findPlayerRecord(targetName, targetId, targetPid);
    if (_isProtectedAdmin(rec)) {
        _kickToast("ID 1 ni stoldan chiqarib bo'lmaydi!");
        return;
    }
    const gs = _kickGS();
    const isOnline = Boolean(window.ShishaOnline && window.ShishaOnline.isConnected());
    const tableNum = Number(gs.activeTable) || 1;
    const voteId = "kv_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);

    gs.kickVote = {
        voteId,
        tableNum,
        target: rec.name || targetName,
        targetId: String(rec.id || targetId || ""),
        targetPid: Number(rec.pid || targetPid || 0),
        out: 0,
        stay: 0,
        voted: false,
        votedChoice: "",
        voters: {},
        isOnline,
        isInitiator: true,
        finalized: false
    };

    _updateKickModalUI(gs.kickVote);

    if (isOnline) {
        window.ShishaOnline.broadcastEvent("kick_vote", {
            type: "start",
            voteId,
            tableNum,
            target: gs.kickVote.target,
            targetId: gs.kickVote.targetId,
            targetPid: gs.kickVote.targetPid
        });
        clearTimeout(_kickVoteTimer);
        _kickVoteTimer = setTimeout(() => _finalizeKickVote(false), 12000);
    }
}

function castKickVote(choice) {
    const gs = _kickGS();
    const v = gs.kickVote;
    const modal = document.getElementById("kick-vote-modal");
    if (!v || v.finalized || v.voted) {
        if (modal && !v) modal.classList.add("hidden");
        return;
    }
    const voterKey = _myVoterKey();
    if (v.voters && v.voters[voterKey]) return;

    const normalized = choice === "out" ? "out" : "stay";
    v.voted = true;
    v.votedChoice = normalized;
    if (!v.voters) v.voters = {};
    v.voters[voterKey] = normalized;
    if (normalized === "out") v.out += 1;
    else v.stay += 1;

    if (v.isOnline && window.ShishaOnline && window.ShishaOnline.isConnected()) {
        window.ShishaOnline.broadcastEvent("kick_vote", {
            type: "cast",
            voteId: v.voteId,
            voterKey,
            choice: normalized
        });
    }
    _recalcAndMaybeFinish();
}

function togglePlayerBlock(targetName, targetId, targetPid) {
    const rec = _findPlayerRecord(targetName, targetId, targetPid);
    if (_isProtectedAdmin(rec)) {
        _kickToast("ID 1 ni bloklab bo'lmaydi!");
        return;
    }
    const keys = _blockKeysForRef(rec);
    const store = _loadBlockedStore();
    const currentlyBlocked = keys.some(k => store.includes(k)) || Boolean(rec.isBlocked);
    const nextBlocked = !currentlyBlocked;

    let nextStore = store.filter(k => !keys.includes(k));
    if (nextBlocked) nextStore = nextStore.concat(keys);
    _saveBlockedStore(nextStore);

    rec.isBlocked = nextBlocked;
    _kickPlayersArr().forEach(p => {
        if (!p) return;
        const match = (Number(rec.pid) > 0 && Number(p.pid) === Number(rec.pid))
            || (rec.id && String(p.id) === String(rec.id))
            || (!rec.pid && !rec.id && p.name === rec.name);
        if (match) p.isBlocked = nextBlocked;
    });

    if (typeof scheduleSaveState === "function") try { scheduleSaveState(); } catch (_) {}
    if (typeof renderChat === "function") try { renderChat(); } catch (_) {}
    if (nextBlocked) {
        if (typeof closeProfileModal === "function") try { closeProfileModal(); } catch (_) {}
        _kickToast(`🚫 ${rec.name} bloklandi.`);
    } else {
        if (typeof selectProfileTopTab === "function") try { selectProfileTopTab(5); } catch (_) {}
        _kickToast(`✅ ${rec.name} blokdan ochildi.`);
    }
}

function _bindKickRealtimeListener() {
    if (_kickListenerBound) return;
    if (!window.ShishaOnline || typeof window.ShishaOnline.onTableEvent !== "function") return;
    _kickListenerBound = true;
    window.ShishaOnline.onTableEvent("kick_vote", (payload) => {
        if (!payload || !payload.type) return;
        const gs = _kickGS();

        if (payload.type === "start") {
            const myT = Number(gs.activeTable) || 1;
            if (payload.tableNum && Number(payload.tableNum) !== myT) return;
            const me = gs.currentUser || {};
            const isTargetMe = (Number(payload.targetPid) > 0 && Number(me.pid) === Number(payload.targetPid))
                || (payload.targetId && String(me.id) === String(payload.targetId));
            if (isTargetMe) {
                _kickToast(`⚖️ Sizni stoldan chiqarish bo'yicha ovoz berish boshlandi!`);
                return;
            }
            if (gs.kickVote && !gs.kickVote.finalized) return;
            gs.kickVote = {
                voteId: payload.voteId,
                tableNum: Number(payload.tableNum) || myT,
                target: String(payload.target || "O'yinchi"),
                targetId: String(payload.targetId || ""),
                targetPid: Number(payload.targetPid || 0),
                out: 0,
                stay: 0,
                voted: false,
                votedChoice: "",
                voters: {},
                isOnline: true,
                isInitiator: false,
                finalized: false
            };
            _updateKickModalUI(gs.kickVote);
            clearTimeout(_kickVoteTimer);
            _kickVoteTimer = setTimeout(() => _finalizeKickVote(true), 12500);
            return;
        }

        if (payload.type === "cast") {
            const v = gs.kickVote;
            if (!v || v.finalized || v.voteId !== payload.voteId) return;
            const vk = String(payload.voterKey || "");
            if (!vk || v.voters[vk]) return;
            v.voters[vk] = payload.choice === "out" ? "out" : "stay";
            if (v.voters[vk] === "out") v.out += 1;
            else v.stay += 1;
            _recalcAndMaybeFinish();
            return;
        }

        if (payload.type === "result") {
            const v = gs.kickVote;
            if (!v || v.voteId !== payload.voteId || v.finalized) return;
            v.out = Number(payload.out) || v.out;
            v.stay = Number(payload.stay) || v.stay;
            _finalizeKickVote(true);
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _bindKickRealtimeListener);
} else {
    _bindKickRealtimeListener();
}
