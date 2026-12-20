"use strict";
/* ==========================================================================
   Shisha-game — Butelka aylantirish, Qiz <-> Bola juftligi, O'rtaga chiqish,
   10 soniya kutish, Rad qilish / O'pish, Profilga +1 va tepa-o'ng sanagich.
   Joylashuv: js/17-butilka-opish/butilka-opish.js
   Eski CSS/JS fayllarga tegmasdan ishlaydi.
   ========================================================================== */
(function () {
    if (window.__BO_MODULE_LOADED__) return;
    window.__BO_MODULE_LOADED__ = true;

    const BO_CONFIG = {
        WAIT_SECONDS: 10,           // O'rtada kutish vaqti (soniya)
        SPIN_DURATION_MS: 3950,     // Butelka aylanish davomiyligi (CSS 3.8s ga mos)
        MOVE_TO_CENTER_MS: 420,     // O'rtaga chiqish va joyiga qaytish tezligi
        RESULT_HOLD_MS: 850,        // Natija ko'rinib turish vaqti (effektlarsiz)
        SPIN_FULL_TURNS: 5,         // To'liq aylanishlar soni
        STRICT_OWN_TURN: false,     // Supabase ulanganda true qiling (faqat navbat egasi aylantiradi)
        MULTIPLAYER_MODE: false,    // Supabase ulanganda true qiling (ikkala o'yinchi ham bosishini kutadi)
        CHOICE_TITLE: "Tanlovingiz",
        BTN_REFUSE: "Rad qilish",
        BTN_KISS: "O'pish"
    };

    const boState = {
        turnPlayerId: null,
        isChoiceOpen: false,
        resolving: false,
        timerId: null,
        timeLeft: BO_CONFIG.WAIT_SECONDS,
        spinner: null,
        target: null,
        choices: { spinner: null, target: null },
        genderOverrides: Object.create(null),
        observer: null,
        decorateTimer: null,
        stageEl: null
    };

    /* -------------------- 1. YORDAMCHI FUNKSIYALAR -------------------- */
    function getPlayers() {
        try {
            if (typeof players !== "undefined" && Array.isArray(players)) return players;
        } catch (e) {}
        return Array.isArray(window.players) ? window.players : [];
    }

    function getGameState() {
        try {
            if (typeof GAME_STATE !== "undefined" && GAME_STATE) return GAME_STATE;
        } catch (e) {}
        if (!window.GAME_STATE) window.GAME_STATE = { isSpinning: false, currentRotation: 0 };
        return window.GAME_STATE;
    }

    function safeEscape(str) {
        if (typeof window.escapeHtml === "function") return window.escapeHtml(String(str == null ? "" : str));
        return String(str == null ? "" : str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function safeToast(msg) {
        if (typeof window.showToast === "function") {
            window.showToast(msg);
        }
    }

    function safeChat(text) {
        if (typeof window.addChatMessage === "function") {
            window.addChatMessage({ text: text, isSystem: true });
        }
    }

    function safeSave() {
        if (typeof window.scheduleSaveState === "function") {
            window.scheduleSaveState();
        }
    }

    function safeCssEscape(val) {
        const s = String(val == null ? "" : val);
        if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(s);
        return s.replace(/([^\w-])/g, "\\$1");
    }

    function findSeatEl(playerId) {
        return document.getElementById("seat-" + String(playerId));
    }

    function findPlayerById(id) {
        const list = getPlayers();
        const key = String(id);
        for (let i = 0; i < list.length; i++) {
            if (String(list[i].id) === key) return list[i];
        }
        return null;
    }

    function getMyPlayerId() {
        const gs = getGameState();
        if (gs.currentUserId != null) return String(gs.currentUserId);
        if (gs.myPlayerId != null) return String(gs.myPlayerId);
        if (gs.currentUser && gs.currentUser.id != null) return String(gs.currentUser.id);
        const list = getPlayers();
        return list.length ? String(list[0].id) : null;
    }

    function isSafeImg(src) {
        if (!src) return false;
        if (typeof window.isSafeImageSrc === "function") return window.isSafeImageSrc(src);
        return /^(https?:|data:image\/|blob:|\/|\.{1,2}\/|[a-zA-Z0-9_-]+\/)/.test(String(src));
    }

    function safeGrad(cls) {
        if (typeof window.safeGradientClass === "function") return window.safeGradientClass(cls);
        return String(cls || "from-pink-500 to-purple-600");
    }

    function getFrameClass(p) {
        if (typeof window.getTableFrameByKey === "function") {
            const fObj = window.getTableFrameByKey((p && p.tableFrame) || "none");
            return fObj ? (String(fObj.cls || "") + " " + String(fObj.anim || "")).trim() : "border-2 border-white/40";
        }
        return "border-2 border-white/40";
    }

    function getKissCount(p) {
        if (!p) return 0;
        if (p.stsMetrics && p.stsMetrics.kiss != null) {
            return Math.max(0, Number(p.stsMetrics.kiss) || 0);
        }
        if (p.kiss != null) return Math.max(0, Number(p.kiss) || 0);
        return 0;
    }

    function addKissToPlayer(p) {
        if (!p) return { added: false, blocked: false, count: 0 };
        if (p.kissBlocked === true) {
            return { added: false, blocked: true, count: getKissCount(p) };
        }
        if (!p.stsMetrics || typeof p.stsMetrics !== "object") {
            p.stsMetrics = {};
        }
        const nextVal = (Number(p.stsMetrics.kiss) || 0) + 1;
        p.stsMetrics.kiss = nextVal;
        updateKissBadgeEverywhere(p.id, nextVal, p.name);
        return { added: true, blocked: false, count: nextVal };
    }

    function updateKissBadgeEverywhere(playerId, count, playerName) {
        const safeCount = String(Math.max(0, Number(count) || 0));
        const badges = document.querySelectorAll('.bo-kiss-badge[data-bo-kiss-for="' + safeCssEscape(playerId) + '"]');
        for (let i = 0; i < badges.length; i++) {
            badges[i].textContent = safeCount;
        }
        // Agar profil modali shu o'yinchi uchun ochiq bo'lsa, undagi raqamni ham yangilash
        const profileModal = document.getElementById("profile-modal");
        if (profileModal && !profileModal.classList.contains("hidden")) {
            const idEl = document.getElementById("modal-player-id");
            const nameEl = document.getElementById("modal-name");
            const modalKissEl = document.getElementById("modal-stat-kiss-count");
            if (modalKissEl) {
                const idText = idEl ? String(idEl.textContent || "") : "";
                const nameText = nameEl ? String(nameEl.textContent || "").trim() : "";
                const idMatch = idText && new RegExp("(^|\\D)" + String(playerId).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\D|$)").test(idText);
                const nameMatch = playerName && nameText === String(playerName).trim();
                if (idMatch || nameMatch) {
                    modalKissEl.textContent = safeCount;
                }
            }
        }
    }

    /* -------------------- 2. JINSNI ANIQLASH (QIZ <-> BOLA) -------------------- */
    const FEMALE_VALUES = {
        "f": 1, "female": 1, "girl": 1, "woman": 1, "lady": 1, "w": 1,
        "qiz": 1, "ayol": 1, "qizbola": 1, "qiz bola": 1,
        "аёл": 1, "қиз": 1, "қиз бола": 1, "киз": 1, "киз бола": 1,
        "ж": 1, "жен": 1, "женский": 1, "девушка": 1, "девочка": 1
    };
    const MALE_VALUES = {
        "m": 1, "male": 1, "boy": 1, "man": 1, "guy": 1,
        "bola": 1, "yigit": 1, "erkak": 1, "ogil": 1, "o'g'il": 1,
        "эркак": 1, "бола": 1, "йигит": 1, "ўғил": 1, "угил": 1,
        "м": 1, "муж": 1, "мужской": 1, "парень": 1, "мальчик": 1
    };
    const FEMALE_EMOJIS = ["👩", "👧", "💃", "👸", "👰", "🧕", "👱‍♀️", "🙋‍♀️", "💁‍♀️", "🙆‍♀️", "🙇‍♀️", "👩‍"];
    const MALE_EMOJIS = ["👨", "👦", "🕺", "🤴", "🧔", "🤵", "👱‍♂️", "🙋‍♂️", "💁‍♂️", "🙆‍♂️", "🙇‍♂️", "👨‍"];

    const FEMALE_NAMES = {
        malika: 1, madina: 1, sevara: 1, nilufar: 1, dilnoza: 1, dildora: 1,
        dilafruz: 1, guli: 1, gulnora: 1, gulmira: 1, gulchexra: 1, zarnigor: 1,
        ziyoda: 1, zarina: 1, umida: 1, nozima: 1, nigora: 1, kamola: 1,
        shahlo: 1, shahzoda: 1, shaxzoda: 1, asila: 1, aziza: 1, amina: 1,
        amani: 1, mubina: 1, mohira: 1, munisa: 1, rayhon: 1, roziya: 1,
        laylo: 1, lola: 1, laziza: 1, nafisa: 1, noila: 1, nargiza: 1,
        oydin: 1, oysha: 1, farida: 1, feruza: 1, fotima: 1, husnora: 1,
        halima: 1, zuhra: 1, sabina: 1, sabi: 1, safiya: 1, samira: 1,
        sanam: 1, saodat: 1, maftuna: 1, marjona: 1, mohlaroyim: 1, pari: 1,
        ifora: 1, iforim: 1, darya: 1, anna: 1, elena: 1, olga: 1, alina: 1,
        dina: 1, mila: 1, yulduz: 1, palmira: 1, qiz: 1, girl: 1,
        sevinch: 1, shirin: 1, komila: 1, jasmina: 1, gulbahor: 1, durdona: 1,
        muxlisa: 1, muslima: 1, soliha: 1, shukrona: 1, sarvinoz: 1, ruxshona: 1,
        "малика": 1, "мадина": 1, "севара": 1, "нилуфар": 1, "дилноза": 1,
        "гулмира": 1, "зиёда": 1, "зарина": 1, "нигора": 1, "камола": 1,
        "шахло": 1, "азиза": 1, "амина": 1, "муниса": 1, "райхон": 1,
        "лола": 1, "нафиса": 1, "наргиза": 1, "феруза": 1, "сабина": 1,
        "мафтуна": 1, "маржона": 1, "пари": 1, "севинч": 1, "ширин": 1, "жасмина": 1
    };
    const MALE_NAMES = {
        jasur: 1, jamshid: 1, javohir: 1, jalol: 1, jahongir: 1, umar: 1,
        ulugbek: 1, temur: 1, timur: 1, bobur: 1, behruz: 1, bekzod: 1,
        bilol: 1, doniyor: 1, davron: 1, dilshod: 1, diyor: 1, elyor: 1,
        elmurod: 1, farrux: 1, farruh: 1, firdavs: 1, hamza: 1, hasan: 1,
        husan: 1, ibrohim: 1, islombek: 1, islom: 1, ismail: 1, komil: 1,
        karimov: 1, kamron: 1, laziz: 1, mansur: 1, miraziz: 1, murod: 1,
        mustafo: 1, nodir: 1, nurbek: 1, otabek: 1, olim: 1, qudrat: 1,
        rahim: 1, rustam: 1, ravshan: 1, sardor: 1, sarvar: 1, sherzod: 1,
        shoxrux: 1, shohrux: 1, shuhrat: 1, sobir: 1, suhrob: 1, tohir: 1,
        umed: 1, usmon: 1, valijon: 1, xurshid: 1, xuligan: 1, yusuf: 1,
        zafar: 1, zoir: 1, ali: 1, aziz: 1, amir: 1, akmal: 1, alisher: 1,
        anvar: 1, arslon: 1, asad: 1, asror: 1, botir: 1, doston: 1,
        erkin: 1, ilyos: 1, muxtor: 1, odil: 1, sanjar: 1, shavkat: 1,
        tagaev: 1, mentol: 1, daryabaev: 1, palmer: 1, bola: 1, yigit: 1, boy: 1,
        abbos: 1, abror: 1, akbar: 1, azamat: 1, bahriddin: 1, bunyod: 1,
        mirjalol: 1, muhammad: 1, navroz: 1, oqil: 1, shohruh: 1, ulug: 1,
        "жасур": 1, "жамшид": 1, "жавохир": 1, "умар": 1, "темур": 1,
        "бобур": 1, "бехруз": 1, "бекзод": 1, "дониёр": 1, "даврон": 1,
        "дилшод": 1, "диёр": 1, "элёр": 1, "фаррух": 1, "хасан": 1,
        "хусан": 1, "ислом": 1, "камрон": 1, "мурод": 1, "нодир": 1,
        "отабек": 1, "рустам": 1, "сардор": 1, "сарвар": 1, "шерзод": 1,
        "шухрат": 1, "алишер": 1, "анвар": 1, "достон": 1, "санжар": 1,
        "юсуф": 1, "зафар": 1, "азиз": 1, "амир": 1, "акмал": 1, "али": 1
    };

    function getPlayerGender(p) {
        if (!p) return "";
        const idKey = String(p.id);
        if (boState.genderOverrides[idKey]) return boState.genderOverrides[idKey];

        const rawFields = [p.gender, p.sex, p.jins, p.jinsi, p.g];
        for (let i = 0; i < rawFields.length; i++) {
            const v = String(rawFields[i] == null ? "" : rawFields[i]).trim().toLowerCase();
            if (!v) continue;
            if (FEMALE_VALUES[v]) return "f";
            if (MALE_VALUES[v]) return "m";
        }
        if (p.isFemale === true) return "f";
        if (p.isMale === true) return "m";

        const em = String(p.emoji || "");
        if (em) {
            for (let i = 0; i < FEMALE_EMOJIS.length; i++) {
                if (em.indexOf(FEMALE_EMOJIS[i]) !== -1) return "f";
            }
            for (let i = 0; i < MALE_EMOJIS.length; i++) {
                if (em.indexOf(MALE_EMOJIS[i]) !== -1) return "m";
            }
        }

        const cleanName = String(p.name || "").trim().toLowerCase();
        if (cleanName) {
            const tokens = cleanName.split(/[^a-zа-яёўқғҳ']+/i);
            for (let i = 0; i < tokens.length; i++) {
                const tok = tokens[i];
                if (!tok) continue;
                if (FEMALE_NAMES[tok]) return "f";
                if (MALE_NAMES[tok]) return "m";
            }
        }
        return "";
    }

    function isOppositeGender(a, b) {
        const ga = getPlayerGender(a);
        const gb = getPlayerGender(b);
        return (ga === "m" && gb === "f") || (ga === "f" && gb === "m");
    }

    /* Tashqaridan (masalan, admin/profil/config) jinsni aniq belgilash uchun */
    window.boSetPlayerGender = function (playerId, gender) {
        const v = String(gender == null ? "" : gender).trim().toLowerCase();
        if (FEMALE_VALUES[v]) boState.genderOverrides[String(playerId)] = "f";
        else if (MALE_VALUES[v]) boState.genderOverrides[String(playerId)] = "m";
        else delete boState.genderOverrides[String(playerId)];
    };

    /* -------------------- 3. CSS STILLAR (BIR MARTA QO'SHILADI) -------------------- */
    function injectStyles() {
        if (document.getElementById("bo-module-styles")) return;
        const style = document.createElement("style");
        style.id = "bo-module-styles";
        style.textContent = [
            ".bo-avatar-box{position:relative;width:62px;height:62px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}",
            ".bo-kiss-badge{position:absolute;top:-6px;right:-6px;z-index:26;min-width:19px;height:17px;padding:0 4px;border-radius:999px;background:linear-gradient(135deg,#ef4444,#dc2626);border:1.5px solid #ffffff;color:#ffffff;font-size:9.5px;font-weight:800;line-height:1;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.48);pointer-events:none;font-variant-numeric:tabular-nums;}",
            ".bo-turn-badge{position:absolute;bottom:-4px;left:-6px;z-index:25;width:19px;height:19px;border-radius:999px;background:#0f172a;border:1.5px solid #38bdf8;font-size:10px;display:none;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.5);pointer-events:none;}",
            ".seat-card.bo-is-turn .bo-turn-badge{display:inline-flex;}",
            ".seat-card.bo-is-turn .seat-avatar{outline:2px solid rgba(56,189,248,0.85);outline-offset:1px;}",
            ".bo-turn-label{margin-top:3px;font-size:9.5px;font-weight:700;color:#e2e8f0;background:rgba(15,23,42,0.72);border:1px solid rgba(255,255,255,0.18);border-radius:999px;padding:1px 7px;max-width:118px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;line-height:1.35;}",
            ".bo-center-stage{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px;pointer-events:auto;background:rgba(9,13,22,0.34);border-radius:16px;}",
            ".bo-choice-title{font-size:14px;font-weight:800;color:#ffffff;letter-spacing:0.2px;text-shadow:0 2px 6px rgba(0,0,0,0.75);margin-bottom:8px;text-align:center;transition:opacity 0.2s ease;}",
            ".bo-pair-row{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;}",
            ".bo-pair-card{display:flex;flex-direction:column;align-items:center;width:88px;flex-shrink:0;will-change:transform;transition:transform " + BO_CONFIG.MOVE_TO_CENTER_MS + "ms cubic-bezier(0.22,1,0.36,1),opacity 0.25s ease;}",
            ".bo-pair-avatar-wrap{position:relative;width:72px;height:72px;display:flex;align-items:center;justify-content:center;}",
            ".bo-pair-avatar{width:72px;height:72px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:34px;border-radius:12px;box-shadow:0 8px 20px rgba(0,0,0,0.55);}",
            ".bo-pair-avatar img{width:100%;height:100%;object-fit:cover;border-radius:inherit;}",
            ".bo-pair-name{margin-top:5px;max-width:88px;text-align:center;font-size:10.5px;font-weight:800;color:#ffffff;text-shadow:0 1px 4px rgba(0,0,0,0.9);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
            ".bo-timer-num{min-width:34px;text-align:center;font-size:30px;font-weight:800;color:#ffffff;font-variant-numeric:tabular-nums;line-height:1;text-shadow:0 2px 10px rgba(0,0,0,0.85);transition:opacity 0.2s ease;}",
            ".bo-timer-num.is-urgent{color:#fde047;}",
            ".bo-actions-row{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:14px;width:100%;max-width:258px;transition:opacity 0.2s ease;}",
            ".bo-btn{flex:1;height:38px;border:0;border-radius:10px;font-size:12.5px;font-weight:800;color:#ffffff;cursor:pointer;box-shadow:0 6px 14px rgba(0,0,0,0.35);transition:transform 0.1s ease,opacity 0.15s ease;}",
            ".bo-btn:active{transform:scale(0.96);}",
            ".bo-btn:disabled{opacity:0.55;cursor:not-allowed;}",
            ".bo-btn-refuse{background:#dc2626;}",
            ".bo-btn-kiss{background:#65a30d;}",
            ".bo-result-note{margin-top:10px;min-height:18px;font-size:12px;font-weight:800;color:#ffffff;text-shadow:0 2px 6px rgba(0,0,0,0.9);text-align:center;}",
            ".bo-ui-hidden{opacity:0 !important;pointer-events:none !important;}"
        ].join("\n");
        document.head.appendChild(style);
    }

    /* -------------------- 4. NAVBAT VA STOL BEZASH -------------------- */
    function ensureTurnPlayer() {
        const list = getPlayers();
        if (!list.length) {
            boState.turnPlayerId = null;
            return null;
        }
        if (boState.turnPlayerId != null) {
            const existing = findPlayerById(boState.turnPlayerId);
            if (existing) return existing;
        }
        boState.turnPlayerId = String(list[0].id);
        return list[0];
    }

    function advanceTurn(preferredPlayerId) {
        const list = getPlayers();
        if (!list.length) {
            boState.turnPlayerId = null;
            updateTurnUI();
            return null;
        }
        if (preferredPlayerId != null) {
            const found = findPlayerById(preferredPlayerId);
            if (found) {
                boState.turnPlayerId = String(found.id);
                updateTurnUI();
                return found;
            }
        }
        let idx = -1;
        for (let i = 0; i < list.length; i++) {
            if (String(list[i].id) === String(boState.turnPlayerId)) {
                idx = i;
                break;
            }
        }
        const nextPlayer = list[(idx + 1) % list.length];
        boState.turnPlayerId = String(nextPlayer.id);
        updateTurnUI();
        return nextPlayer;
    }

    function ensureTurnLabel() {
        const spinBtn = document.getElementById("spin-btn");
        if (!spinBtn || !spinBtn.parentElement) return null;
        let lbl = document.getElementById("bo-turn-label");
        if (!lbl) {
            lbl = document.createElement("div");
            lbl.id = "bo-turn-label";
            lbl.className = "bo-turn-label";
            spinBtn.parentElement.appendChild(lbl);
        }
        return lbl;
    }

    function updateTurnUI() {
        const turnPlayer = ensureTurnPlayer();
        const cards = document.querySelectorAll(".seat-card");
        for (let i = 0; i < cards.length; i++) {
            const card = cards[i];
            const isTurn = turnPlayer && card.id === ("seat-" + String(turnPlayer.id));
            card.classList.toggle("bo-is-turn", Boolean(isTurn));
        }
        const lbl = ensureTurnLabel();
        if (lbl) {
            lbl.textContent = turnPlayer ? ("Navbat: " + String(turnPlayer.name || "")) : "";
            lbl.style.display = turnPlayer ? "block" : "none";
        }
    }

    function decorateSeat(slot, player) {
        if (!slot || !player) return;
        const card = slot.querySelector(".seat-card");
        if (!card) return;
        const avatar = card.querySelector(".seat-avatar");
        if (!avatar) return;

        let box = avatar.parentElement;
        if (!box || !box.classList.contains("bo-avatar-box")) {
            box = document.createElement("div");
            box.className = "bo-avatar-box";
            card.insertBefore(box, avatar);
            box.appendChild(avatar);
        }

        let badge = box.querySelector(".bo-kiss-badge");
        if (!badge) {
            badge = document.createElement("span");
            badge.className = "bo-kiss-badge";
            box.appendChild(badge);
        }
        badge.setAttribute("data-bo-kiss-for", String(player.id));
        badge.textContent = String(getKissCount(player));

        let turnBadge = box.querySelector(".bo-turn-badge");
        if (!turnBadge) {
            turnBadge = document.createElement("span");
            turnBadge.className = "bo-turn-badge";
            turnBadge.setAttribute("title", "Aylantirish navbati");
            turnBadge.textContent = "🍾";
            box.appendChild(turnBadge);
        }

        slot.dataset.boDecorated = "1";
    }

    function decorateAllSeats() {
        const table = document.getElementById("game-table");
        if (!table) return;
        const list = getPlayers();
        for (let i = 0; i < list.length; i++) {
            const p = list[i];
            const card = findSeatEl(p.id);
            if (!card) continue;
            const slot = card.closest(".seat-slot");
            if (slot) decorateSeat(slot, p);
        }
        updateTurnUI();
    }

    function scheduleDecorate() {
        if (boState.decorateTimer) return;
        boState.decorateTimer = setTimeout(function () {
            boState.decorateTimer = null;
            decorateAllSeats();
        }, 20);
    }

    function startObserver() {
        const table = document.getElementById("game-table");
        if (!table || boState.observer || typeof MutationObserver === "undefined") return;
        boState.observer = new MutationObserver(function (mutations) {
            for (let i = 0; i < mutations.length; i++) {
                const added = mutations[i].addedNodes;
                for (let j = 0; j < added.length; j++) {
                    const n = added[j];
                    if (n && n.nodeType === 1 && n.classList && n.classList.contains("seat-slot") && n.dataset.boDecorated !== "1") {
                        scheduleDecorate();
                        return;
                    }
                }
            }
        });
        boState.observer.observe(table, { childList: true });
    }

    /* -------------------- 5. BUTELKA AYLANTIRISH -------------------- */
    function boSpinBottle() {
        const gs = getGameState();
        if (gs.isSpinning || boState.isChoiceOpen) return;

        const list = getPlayers();
        if (list.length < 2) {
            safeToast("Stolda kamida 2 ta o'yinchi kerak!");
            return;
        }

        const spinner = ensureTurnPlayer();
        if (!spinner) return;

        if (BO_CONFIG.STRICT_OWN_TURN && String(spinner.id) !== String(getMyPlayerId())) {
            safeToast("Hozir " + spinner.name + " ning aylantirish navbati!");
            return;
        }

        const spinnerGender = getPlayerGender(spinner);
        if (!spinnerGender) {
            safeToast(spinner.name + " jinsi belgilanmagan!");
            safeChat("🍾 " + spinner.name + " jinsi aniqlanmadi. Navbat keyingi o'yinchiga o'tdi.");
            advanceTurn(null);
            return;
        }

        const candidates = [];
        for (let i = 0; i < list.length; i++) {
            const cand = list[i];
            if (String(cand.id) === String(spinner.id)) continue;
            if (isOppositeGender(spinner, cand)) {
                candidates.push(cand);
            }
        }

        if (!candidates.length) {
            safeToast("Stolda qarama-qarshi jinsdagi o'yinchi yo'q!");
            safeChat("🍾 " + spinner.name + " uchun stolda qarama-qarshi jinsdagi o'yinchi topilmadi.");
            advanceTurn(null);
            return;
        }

        const bottle = document.getElementById("bottle");
        if (!bottle) return;

        const target = candidates[Math.floor(Math.random() * candidates.length)];
        gs.isSpinning = true;

        const spinBtn = document.getElementById("spin-btn");
        if (spinBtn) spinBtn.disabled = true;

        const oldRings = document.querySelectorAll(".seat-avatar.winner-ring");
        for (let i = 0; i < oldRings.length; i++) oldRings[i].classList.remove("winner-ring");

        bottle.classList.add("is-spinning");

        const curRot = Number(gs.currentRotation) || 0;
        const curMod = ((curRot % 360) + 360) % 360;
        const targetAngle = Number(target.angle) || 0;
        const delta = (targetAngle - curMod + 360) % 360;
        gs.currentRotation = curRot + 360 * BO_CONFIG.SPIN_FULL_TURNS + delta;
        bottle.style.transform = "rotate(" + gs.currentRotation + "deg)";

        setTimeout(function () {
            bottle.classList.remove("is-spinning");
            openCenterChoice(spinner, target);
        }, BO_CONFIG.SPIN_DURATION_MS);
    }

    /* -------------------- 6. O'RTAGA CHIQISH, 10 SONIYA VA RAD/O'PISH -------------------- */
    function buildCenterCard(player) {
        const card = document.createElement("div");
        card.className = "bo-pair-card";

        const wrap = document.createElement("div");
        wrap.className = "bo-pair-avatar-wrap";

        const avatar = document.createElement("div");
        const grad = safeGrad(player.color);
        const frameCls = getFrameClass(player);
        avatar.className = "bo-pair-avatar bg-gradient-to-br " + grad + " " + frameCls;

        if (player.customAvatar && isSafeImg(player.customAvatar)) {
            const img = document.createElement("img");
            img.src = player.customAvatar;
            img.alt = String(player.name || "");
            avatar.appendChild(img);
        } else {
            const sp = document.createElement("span");
            sp.textContent = String(player.emoji || "🙂");
            avatar.appendChild(sp);
        }

        const badge = document.createElement("span");
        badge.className = "bo-kiss-badge";
        badge.setAttribute("data-bo-kiss-for", String(player.id));
        badge.textContent = String(getKissCount(player));

        wrap.appendChild(avatar);
        wrap.appendChild(badge);

        const nameEl = document.createElement("div");
        nameEl.className = "bo-pair-name";
        nameEl.textContent = String(player.name || "");

        card.appendChild(wrap);
        card.appendChild(nameEl);
        return card;
    }

    function getSeatDelta(seatId, targetEl, tableRect) {
        const seatCard = findSeatEl(seatId);
        const box = seatCard ? (seatCard.querySelector(".bo-avatar-box") || seatCard.querySelector(".seat-avatar") || seatCard) : null;
        if (!box || !targetEl) return { dx: 0, dy: 0 };
        const fromRect = box.getBoundingClientRect();
        const toRect = targetEl.getBoundingClientRect();
        if (!fromRect.width || !toRect.width) return { dx: 0, dy: 0 };
        return {
            dx: (fromRect.left + fromRect.width / 2) - (toRect.left + toRect.width / 2),
            dy: (fromRect.top + fromRect.height / 2) - (toRect.top + toRect.height / 2)
        };
    }

    function openCenterChoice(spinner, target) {
        const table = document.getElementById("game-table");
        if (!table) {
            finishAndReset(target);
            return;
        }

        boState.isChoiceOpen = true;
        boState.resolving = false;
        boState.spinner = spinner;
        boState.target = target;
        boState.choices = { spinner: null, target: null };
        boState.timeLeft = BO_CONFIG.WAIT_SECONDS;

        const bottleZone = table.querySelector(".bottle-zone");
        if (bottleZone) bottleZone.classList.add("bo-ui-hidden");

        const stage = document.createElement("div");
        stage.id = "bo-center-stage";
        stage.className = "bo-center-stage";

        const title = document.createElement("div");
        title.className = "bo-choice-title bo-ui-hidden";
        title.textContent = BO_CONFIG.CHOICE_TITLE;

        const pairRow = document.createElement("div");
        pairRow.className = "bo-pair-row";

        const leftCard = buildCenterCard(spinner);
        const timerEl = document.createElement("div");
        timerEl.id = "bo-timer-num";
        timerEl.className = "bo-timer-num bo-ui-hidden";
        timerEl.textContent = String(boState.timeLeft);

        const rightCard = buildCenterCard(target);

        pairRow.appendChild(leftCard);
        pairRow.appendChild(timerEl);
        pairRow.appendChild(rightCard);

        const actions = document.createElement("div");
        actions.className = "bo-actions-row bo-ui-hidden";

        const btnRefuse = document.createElement("button");
        btnRefuse.type = "button";
        btnRefuse.id = "bo-btn-refuse";
        btnRefuse.className = "bo-btn bo-btn-refuse";
        btnRefuse.textContent = BO_CONFIG.BTN_REFUSE;
        btnRefuse.addEventListener("click", function () {
            onUserChoice("refuse");
        });

        const btnKiss = document.createElement("button");
        btnKiss.type = "button";
        btnKiss.id = "bo-btn-kiss";
        btnKiss.className = "bo-btn bo-btn-kiss";
        btnKiss.textContent = BO_CONFIG.BTN_KISS;
        btnKiss.addEventListener("click", function () {
            onUserChoice("kiss");
        });

        actions.appendChild(btnRefuse);
        actions.appendChild(btnKiss);

        const resultNote = document.createElement("div");
        resultNote.id = "bo-result-note";
        resultNote.className = "bo-result-note";

        stage.appendChild(title);
        stage.appendChild(pairRow);
        stage.appendChild(actions);
        stage.appendChild(resultNote);
        table.appendChild(stage);
        boState.stageEl = stage;

        // Asl joylardagi 2 ta o'yinchini vaqtincha yashiramiz
        const sCardEl = findSeatEl(spinner.id);
        const tCardEl = findSeatEl(target.id);
        const sSlot = sCardEl ? sCardEl.closest(".seat-slot") : null;
        const tSlot = tCardEl ? tCardEl.closest(".seat-slot") : null;
        if (sSlot) sSlot.style.visibility = "hidden";
        if (tSlot) tSlot.style.visibility = "hidden";

        // Boshlang'ich joylashuvdan markazga silliq ko'chirish
        const tableRect = table.getBoundingClientRect();
        const leftWrap = leftCard.querySelector(".bo-pair-avatar-wrap");
        const rightWrap = rightCard.querySelector(".bo-pair-avatar-wrap");
        const leftDelta = getSeatDelta(spinner.id, leftWrap, tableRect);
        const rightDelta = getSeatDelta(target.id, rightWrap, tableRect);

        leftCard.style.transition = "none";
        rightCard.style.transition = "none";
        leftCard.style.transform = "translate(" + leftDelta.dx + "px," + leftDelta.dy + "px) scale(0.86)";
        rightCard.style.transform = "translate(" + rightDelta.dx + "px," + rightDelta.dy + "px) scale(0.86)";

        // Reflow
        void stage.offsetHeight;

        leftCard.style.transition = "";
        rightCard.style.transition = "";
        requestAnimationFrame(function () {
            leftCard.style.transform = "translate(0px,0px) scale(1)";
            rightCard.style.transform = "translate(0px,0px) scale(1)";
        });

        setTimeout(function () {
            if (!boState.isChoiceOpen || boState.resolving) return;
            title.classList.remove("bo-ui-hidden");
            timerEl.classList.remove("bo-ui-hidden");
            actions.classList.remove("bo-ui-hidden");
            startCountdown();
        }, Math.min(BO_CONFIG.MOVE_TO_CENTER_MS, 450));
    }

    function startCountdown() {
        clearTimer();
        boState.timerId = setInterval(function () {
            if (!boState.isChoiceOpen || boState.resolving) {
                clearTimer();
                return;
            }
            boState.timeLeft -= 1;
            const timerEl = document.getElementById("bo-timer-num");
            if (timerEl) {
                timerEl.textContent = String(Math.max(0, boState.timeLeft));
                timerEl.classList.toggle("is-urgent", boState.timeLeft <= 3);
            }
            if (boState.timeLeft <= 0) {
                clearTimer();
                resolveChoice("timeout");
            }
        }, 1000);
    }

    function clearTimer() {
        if (boState.timerId) {
            clearInterval(boState.timerId);
            boState.timerId = null;
        }
    }

    function onUserChoice(choice) {
        if (!boState.isChoiceOpen || boState.resolving) return;
        if (!BO_CONFIG.MULTIPLAYER_MODE) {
            resolveChoice(choice);
            return;
        }
        const myId = getMyPlayerId();
        window.boSetPlayerChoice(myId, choice);
    }

    /* Supabase / ko'p o'yinchi rejimi uchun tashqi funksiya */
    window.boSetPlayerChoice = function (playerId, choice) {
        if (!boState.isChoiceOpen || boState.resolving) return;
        const pid = String(playerId);
        if (boState.spinner && String(boState.spinner.id) === pid) {
            boState.choices.spinner = choice;
        } else if (boState.target && String(boState.target.id) === pid) {
            boState.choices.target = choice;
        } else {
            return;
        }
        if (choice === "refuse") {
            resolveChoice("refuse");
            return;
        }
        if (boState.choices.spinner === "kiss" && boState.choices.target === "kiss") {
            resolveChoice("kiss");
            return;
        }
        const note = document.getElementById("bo-result-note");
        if (note) note.textContent = "Sherikning javobi kutilmoqda...";
    };

    function resolveChoice(outcome) {
        if (!boState.isChoiceOpen || boState.resolving) return;
        boState.resolving = true;
        clearTimer();

        const btnRefuse = document.getElementById("bo-btn-refuse");
        const btnKiss = document.getElementById("bo-btn-kiss");
        if (btnRefuse) btnRefuse.disabled = true;
        if (btnKiss) btnKiss.disabled = true;

        const spinner = boState.spinner;
        const target = boState.target;
        const note = document.getElementById("bo-result-note");

        if (outcome === "kiss") {
            const resA = addKissToPlayer(spinner);
            const resB = addKissToPlayer(target);
            if (resA.added && resB.added) {
                if (note) note.textContent = "O'pishdi (+1)";
                safeChat("💋 " + spinner.name + " va " + target.name + " o'pishdi (+1)!");
            } else if (resA.added || resB.added) {
                const who = resA.added ? spinner.name : target.name;
                if (note) note.textContent = who + " (+1)";
                safeChat("💋 " + who + " profiliga +1 o'pish qo'shildi.");
            } else {
                if (note) note.textContent = "O'pish yopiq";
                safeChat("💋 " + spinner.name + " va " + target.name + " — o'pish qulfi faol.");
            }
            safeSave();
        } else if (outcome === "refuse") {
            if (note) note.textContent = "Rad qilindi";
            safeChat("🍾 " + spinner.name + " va " + target.name + " — rad qilindi.");
        } else {
            if (note) note.textContent = "Vaqt tugadi";
            safeChat("🍾 " + spinner.name + " va " + target.name + " — 10 soniya tugadi.");
        }

        setTimeout(function () {
            animateBackAndFinish(spinner, target);
        }, BO_CONFIG.RESULT_HOLD_MS);
    }

    function animateBackAndFinish(spinner, target) {
        const stage = boState.stageEl;
        const table = document.getElementById("game-table");
        if (!stage || !table) {
            finishAndReset(target);
            return;
        }

        const title = stage.querySelector(".bo-choice-title");
        const timerEl = stage.querySelector(".bo-timer-num");
        const actions = stage.querySelector(".bo-actions-row");
        const note = stage.querySelector(".bo-result-note");
        if (title) title.classList.add("bo-ui-hidden");
        if (timerEl) timerEl.classList.add("bo-ui-hidden");
        if (actions) actions.classList.add("bo-ui-hidden");
        if (note) note.classList.add("bo-ui-hidden");

        const cards = stage.querySelectorAll(".bo-pair-card");
        const tableRect = table.getBoundingClientRect();
        if (cards[0] && spinner) {
            const leftDelta = getSeatDelta(spinner.id, cards[0].querySelector(".bo-pair-avatar-wrap"), tableRect);
            cards[0].style.transform = "translate(" + leftDelta.dx + "px," + leftDelta.dy + "px) scale(0.86)";
        }
        if (cards[1] && target) {
            const rightDelta = getSeatDelta(target.id, cards[1].querySelector(".bo-pair-avatar-wrap"), tableRect);
            cards[1].style.transform = "translate(" + rightDelta.dx + "px," + rightDelta.dy + "px) scale(0.86)";
        }

        setTimeout(function () {
            finishAndReset(target);
        }, BO_CONFIG.MOVE_TO_CENTER_MS + 30);
    }

    function finishAndReset(nextTurnPlayer) {
        clearTimer();

        if (boState.spinner) {
            const sCard = findSeatEl(boState.spinner.id);
            const sSlot = sCard ? sCard.closest(".seat-slot") : null;
            if (sSlot) sSlot.style.visibility = "";
        }
        if (boState.target) {
            const tCard = findSeatEl(boState.target.id);
            const tSlot = tCard ? tCard.closest(".seat-slot") : null;
            if (tSlot) tSlot.style.visibility = "";
        }

        if (boState.stageEl && boState.stageEl.parentNode) {
            boState.stageEl.parentNode.removeChild(boState.stageEl);
        }
        boState.stageEl = null;

        const bottleZone = document.querySelector("#game-table .bottle-zone");
        if (bottleZone) bottleZone.classList.remove("bo-ui-hidden");

        const spinBtn = document.getElementById("spin-btn");
        if (spinBtn) spinBtn.disabled = false;

        boState.isChoiceOpen = false;
        boState.resolving = false;
        boState.spinner = null;
        boState.target = null;

        const gs = getGameState();
        gs.isSpinning = false;

        decorateAllSeats();
        advanceTurn(nextTurnPlayer ? nextTurnPlayer.id : null);
    }

    /* -------------------- 7. ULASH (ESKI FAYLLARGA TEGMASDAN) -------------------- */
    function hookGameFunctions() {
        if (typeof window.renderPlayers === "function" && !window.renderPlayers.__boWrapped) {
            const origRender = window.renderPlayers;
            const wrappedRender = function () {
                const res = origRender.apply(this, arguments);
                decorateAllSeats();
                return res;
            };
            wrappedRender.__boWrapped = true;
            window.renderPlayers = wrappedRender;
        }
        window.spinBottle = boSpinBottle;
    }

    function init() {
        injectStyles();
        hookGameFunctions();
        startObserver();
        decorateAllSeats();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
