"use strict";
/* ==========================================================================
   Shisha-game — Premium Butelka va Strelka, Avto-aylanish (10s),
   Qiz <-> Bola juftligi, Ixcham markaziy oyna, Rad qilish / O'pish,
   Profilga +1 va tepa-o'ng sanagich.
   Joylashuv: js/17-butilka-opish/butilka-opish.js
   Eski CSS/JS fayllarga tegmasdan ishlaydi.
   ========================================================================== */
(function () {
    if (window.__BO_MODULE_LOADED__) return;
    window.__BO_MODULE_LOADED__ = true;

    const BO_CONFIG = {
        AUTO_SPIN_ENABLED: true,    // Navbat kelganda butelka o'zi aylanishini yoqish
        AUTO_SPIN_SECONDS: 10,      // Necha soniyada o'zi aylanishi
        WAIT_SECONDS: 10,           // O'rtada tanlov kutish vaqti (soniya)
        SPIN_DURATION_MS: 3950,     // Butelka aylanish davomiyligi (CSS 3.85s ga mos)
        PRE_CHOICE_HOLD_MS: 480,    // Strelka kimga tushganini ko'rsatib turish vaqti
        MOVE_TO_CENTER_MS: 400,     // O'rtaga chiqish va joyiga qaytish tezligi
        RESULT_HOLD_MS: 850,        // Natija ko'rinib turish vaqti
        SPIN_FULL_TURNS: 5,         // To'liq aylanishlar soni
        STRICT_OWN_TURN: false,     // Supabase ulanganda true qiling (faqat navbat egasi aylantiradi)
        MULTIPLAYER_MODE: false,    // Supabase ulanganda true qiling (ikkala o'yinchi ham bosishini kutadi)
        CHOICE_TITLE: "Tanlovingiz",
        BTN_REFUSE: "Rad qilish",
        BTN_KISS: "O'pish"
    };

    const RING_RADIUS = 48;
    const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

    const boState = {
        turnPlayerId: null,
        isChoiceOpen: false,
        resolving: false,
        timerId: null,
        timeLeft: BO_CONFIG.WAIT_SECONDS,
        autoSpinTimerId: null,
        autoSpinLeft: BO_CONFIG.AUTO_SPIN_SECONDS,
        consecutiveAutoSkips: 0,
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
        diyora: 1, "диёра": 1,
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
            const splitRe = new RegExp("[^a-z\\u0400-\\u04ff']+", "i");
            const tokens = cleanName.split(splitRe);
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

    window.boSetPlayerGender = function (playerId, gender) {
        const v = String(gender == null ? "" : gender).trim().toLowerCase();
        if (FEMALE_VALUES[v]) boState.genderOverrides[String(playerId)] = "f";
        else if (MALE_VALUES[v]) boState.genderOverrides[String(playerId)] = "m";
        else delete boState.genderOverrides[String(playerId)];
    };

    /* -------------------- 3. PREMIUM CSS STILLAR -------------------- */
    function injectStyles() {
        if (document.getElementById("bo-module-styles")) return;
        const style = document.createElement("style");
        style.id = "bo-module-styles";
        style.textContent = [
            /* Asosiy avatar qutisi va sanagichlar */
            ".bo-avatar-box{position:relative;width:62px;height:62px;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-sizing:border-box;}",
            ".bo-kiss-badge{position:absolute;top:-6px;right:-6px;z-index:26;min-width:19px;height:17px;padding:0 4px;border-radius:999px;background:linear-gradient(135deg,#f43f5e,#be123c);border:1.5px solid #ffffff;color:#ffffff;font-size:9.5px;font-weight:800;line-height:1;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.5);pointer-events:none;font-variant-numeric:tabular-nums;}",
            ".bo-turn-badge{position:absolute;bottom:-4px;left:-6px;z-index:25;width:19px;height:19px;border-radius:999px;background:linear-gradient(145deg,#0f172a,#1e293b);border:1.5px solid #fbbf24;font-size:10px;display:none;align-items:center;justify-content:center;box-shadow:0 0 8px rgba(251,191,36,0.55),0 2px 6px rgba(0,0,0,0.55);pointer-events:none;}",
            ".seat-card.bo-is-turn .bo-turn-badge{display:inline-flex;}",
            ".seat-card.bo-is-turn .seat-avatar{outline:2px solid rgba(251,191,36,0.9);outline-offset:1px;box-shadow:0 0 14px rgba(251,191,36,0.42);}",

            /* Eski Aylantirish tugmasini va eski pushti halqani butunlay yashirish */
            "#spin-btn,.spin-btn,#game-table .bottle-zone .pulse-ring,.bo-hidden-legacy{display:none !important;visibility:hidden !important;pointer-events:none !important;}",

            /* Markaziy Premium Butelka Zonasi — stolning aynan matematik markazida */
            "#game-table .bottle-zone.bo-premium-zone{position:absolute !important;left:50% !important;top:50% !important;right:auto !important;bottom:auto !important;width:112px !important;height:112px !important;margin:0 !important;padding:0 !important;transform:translate(-50%,-50%) !important;display:flex !important;align-items:center !important;justify-content:center !important;z-index:16 !important;pointer-events:none !important;transition:opacity 0.25s ease !important;}",
            "#game-table .bottle-zone.bo-premium-zone > div{position:relative !important;width:112px !important;height:112px !important;display:flex !important;align-items:center !important;justify-content:center !important;}",

            /* Shaffof oltin-ko'k kompas halqa va 10s progress */
            ".bo-hub-ring{position:absolute !important;left:50% !important;top:50% !important;width:108px !important;height:108px !important;transform:translate(-50%,-50%) !important;border-radius:50%;background:radial-gradient(circle,rgba(15,23,42,0.58) 0%,rgba(15,23,42,0.22) 66%,rgba(251,191,36,0.06) 100%);box-shadow:0 0 22px rgba(56,189,248,0.18),inset 0 0 14px rgba(255,255,255,0.06);border:1px solid rgba(251,191,36,0.26);display:flex;align-items:center;justify-content:center;pointer-events:auto !important;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;z-index:1;transition:transform 0.12s ease,box-shadow 0.25s ease,border-color 0.25s ease;}",
            ".bo-hub-ring:active{transform:translate(-50%,-50%) scale(0.95) !important;}",
            ".bo-hub-ring-svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);pointer-events:none;}",
            ".bo-ring-progress{transition:stroke-dashoffset 0.9s linear,stroke 0.3s ease;}",
            ".bo-hub-ring.is-urgent .bo-ring-progress{stroke:#fbbf24;filter:drop-shadow(0 0 6px rgba(251,191,36,0.95));}",
            ".bo-hub-ring.is-spinning{box-shadow:0 0 30px rgba(251,191,36,0.42),inset 0 0 18px rgba(52,211,153,0.2);border-color:rgba(251,191,36,0.58);}",

            /* Premium SVG Butelka (mavjud <svg id="bottle"> ni bezash, ichma-ich SVG yo'q!) */
            "#bottle.bo-premium-bottle{position:relative !important;width:54px !important;height:108px !important;display:block !important;overflow:visible !important;background:none !important;border:0 !important;transform-origin:50% 50% !important;cursor:pointer !important;pointer-events:auto !important;-webkit-tap-highlight-color:transparent;touch-action:manipulation;z-index:3 !important;filter:drop-shadow(0 5px 12px rgba(0,0,0,0.65)) drop-shadow(0 0 10px rgba(16,185,129,0.22)) !important;transition:transform 3.85s cubic-bezier(0.12,0.85,0.22,1) !important;will-change:transform;}",
            ".bo-bottle-tip-group{transform-origin:50px 14px;transition:filter 0.25s ease,transform 0.25s ease;}",
            "#bottle.bo-premium-bottle.bo-bottle-winner .bo-bottle-tip-group{filter:drop-shadow(0 0 10px #fde047) drop-shadow(0 0 18px #f59e0b);transform:scale(1.22);}",
            "#bottle.bo-premium-bottle.is-idle-pulse .bo-bottle-tip-group{animation:boTipPulse 1.5s ease-in-out infinite;}",

            /* Halqa ostidagi ixcham navbat + 10s ko'rsatkich ("Aylantirish" yozuvisiz) */
            ".bo-turn-pill{position:absolute !important;left:50% !important;top:calc(100% + 4px) !important;transform:translateX(-50%) !important;display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.84);border:1px solid rgba(251,191,36,0.38);color:#f8fafc;font-size:9.5px;font-weight:700;line-height:1.3;max-width:136px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 3px 10px rgba(0,0,0,0.48);pointer-events:none;z-index:4;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);}",
            ".bo-turn-pill-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:86px;}",
            ".bo-turn-pill-sec{color:#38bdf8;font-weight:800;font-variant-numeric:tabular-nums;flex-shrink:0;}",
            ".bo-turn-pill.is-urgent{border-color:rgba(251,191,36,0.9);box-shadow:0 0 10px rgba(251,191,36,0.42);}",
            ".bo-turn-pill.is-urgent .bo-turn-pill-sec{color:#fde047;}",

            /* Ixcham Markaziy Tanlov Oynasi (o'yinchilarni yopmaydi!) */
            ".bo-center-stage{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;pointer-events:none;box-sizing:border-box;}",
            ".bo-panel{position:relative;box-sizing:border-box;pointer-events:auto;width:min(194px,calc(100% - 144px));min-width:166px;max-width:206px;padding:15px 9px 9px;border-radius:16px;display:flex;flex-direction:column;align-items:center;background:transparent;border:1px solid transparent;box-shadow:none;transition:background 0.28s ease,border-color 0.28s ease,box-shadow 0.28s ease;}",
            ".bo-panel.is-ready{background:linear-gradient(160deg,rgba(15,23,42,0.90),rgba(36,16,58,0.90));border-color:rgba(251,191,36,0.46);box-shadow:0 12px 28px rgba(0,0,0,0.62),inset 0 1px 0 rgba(255,255,255,0.18),0 0 18px rgba(236,72,153,0.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}",
            ".bo-choice-title{position:relative;z-index:4;font-size:9.5px;font-weight:800;color:#fde68a;letter-spacing:0.5px;text-transform:uppercase;text-shadow:0 1px 5px rgba(0,0,0,0.8);margin-bottom:6px;text-align:center;line-height:1.05;transition:opacity 0.2s ease;}",
            ".bo-pair-row{position:relative;z-index:4;display:flex;align-items:center;justify-content:center;gap:5px;width:100%;box-sizing:border-box;}",
            ".bo-pair-card{display:flex;flex-direction:column;align-items:center;width:56px;flex-shrink:0;will-change:transform;transition:transform " + BO_CONFIG.MOVE_TO_CENTER_MS + "ms cubic-bezier(0.22,1,0.36,1),opacity 0.25s ease;}",
            ".bo-pair-avatar-wrap{position:relative;width:50px;height:50px;display:flex;align-items:center;justify-content:center;}",
            ".bo-pair-avatar{width:50px;height:50px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:24px;border-radius:11px;box-shadow:0 5px 14px rgba(0,0,0,0.55);}",
            ".bo-pair-avatar img{width:100%;height:100%;object-fit:cover;border-radius:inherit;}",
            ".bo-pair-card .bo-kiss-badge{min-width:16px;height:14px;padding:0 3px;font-size:8px;top:-4px;right:-4px;border-width:1.2px;}",
            ".bo-pair-name{margin-top:2px;max-width:56px;text-align:center;font-size:8.5px;font-weight:700;color:#f8fafc;text-shadow:0 1px 3px rgba(0,0,0,0.95);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.05;}",

            /* Tepada va pastda bir xil Premium Yashil O'pish Strelkalari + Taymer */
            ".bo-pair-mid{width:38px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;transition:opacity 0.2s ease;}",
            ".bo-arc-arrow{position:absolute;left:50%;width:168px;height:48px;pointer-events:none;overflow:visible;z-index:6;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.5)) drop-shadow(0 0 8px rgba(74,222,128,0.45));transition:opacity 0.25s ease,filter 0.25s ease;}",
            ".bo-arc-top{top:-13px;transform:translateX(-50%);}",
            ".bo-arc-bottom{top:-35px;transform:translateX(-50%) rotate(180deg);}",
            ".bo-arc-med{transform-origin:84px 12.5px;animation:boArcMedPulse 2.2s ease-in-out infinite;}",
            ".bo-arc-spark{animation:boArcSparkle 1.8s ease-in-out infinite;}",
            ".bo-arc-spark.s2{animation-delay:0.9s;}",
            ".bo-arc-arrow.is-hidden-state{opacity:0 !important;pointer-events:none;transform:translateX(-50%) scale(0.72);}",
            ".bo-arc-bottom.is-hidden-state{transform:translateX(-50%) rotate(180deg) scale(0.72);}",
            ".bo-arc-arrow.is-pending{opacity:0.95;animation:boArcReach 0.9s ease-in-out infinite;}",
            ".bo-arc-bottom.is-pending{animation:boArcReachBot 0.9s ease-in-out infinite;}",
            ".bo-arc-arrow.is-kiss{opacity:1;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.48)) drop-shadow(0 0 14px rgba(74,222,128,0.95)) drop-shadow(0 0 10px rgba(244,63,94,0.72));}",
            ".bo-arc-arrow.is-kiss .bo-arc-med{animation:boArcMedPulse 0.68s ease-in-out infinite;}",
            ".bo-arc-arrow.is-refuse{opacity:0.96;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.52)) drop-shadow(0 0 12px rgba(239,68,68,0.85));}",
            ".bo-arc-arrow.is-refuse .bo-arc-med,.bo-arc-arrow.is-refuse .bo-arc-spark{animation:none;}",            ".bo-arc-arrow.is-timeout{opacity:0.32;filter:grayscale(0.65);}",
            ".bo-arc-arrow.is-timeout .bo-arc-med,.bo-arc-arrow.is-timeout .bo-arc-spark{animation:none;}",
            ".bo-timer-num{min-width:26px;height:20px;padding:0 5px;border-radius:999px;background:rgba(15,23,42,0.78);border:1px solid rgba(255,255,255,0.18);display:inline-flex;align-items:center;justify-content:center;text-align:center;font-size:12px;font-weight:800;color:#ffffff;font-variant-numeric:tabular-nums;line-height:1;text-shadow:0 1px 4px rgba(0,0,0,0.85);transition:color 0.2s ease,border-color 0.2s ease,transform 0.2s ease;}",
            ".bo-timer-num.is-urgent{color:#fde047;border-color:rgba(251,191,36,0.85);box-shadow:0 0 8px rgba(251,191,36,0.45);transform:scale(1.06);}",

            /* Ixcham va Chiroyli Rad qilish / O'pish tugmalari */
            ".bo-actions-row{position:relative;z-index:5;display:flex;align-items:center;justify-content:center;gap:6px;margin-top:31px;width:100%;transition:opacity 0.2s ease;}",
            ".bo-btn{flex:1;min-width:0;height:29px;padding:0 4px;border:1px solid rgba(255,255,255,0.22);border-radius:9px;font-size:10px;font-weight:800;color:#ffffff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap;letter-spacing:0.1px;box-shadow:0 4px 10px rgba(0,0,0,0.35),inset 0 1px 0 rgba(255,255,255,0.2);transition:transform 0.1s ease,opacity 0.15s ease;-webkit-tap-highlight-color:transparent;}",
            ".bo-btn:active{transform:scale(0.95);}",
            ".bo-btn:disabled{opacity:0.55;cursor:not-allowed;}",
            ".bo-btn-refuse{background:linear-gradient(135deg,#ef4444,#be123c);}",
            ".bo-btn-kiss{background:linear-gradient(135deg,#22c55e,#15803d);}",
            ".bo-btn-ico{font-size:10px;line-height:1;}",

            /* Natija yozuvi (bo'sh bo'lganda joy olmaydi) */
            ".bo-result-note{margin-top:6px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.75);font-size:10px;font-weight:800;color:#fde68a;text-shadow:0 1px 4px rgba(0,0,0,0.9);text-align:center;line-height:1.3;}",
            ".bo-result-note:empty{display:none;margin-top:0;padding:0;}",

            ".bo-ui-hidden{opacity:0 !important;pointer-events:none !important;}",
            ".seat-avatar.bo-winner-glow{outline:2.5px solid #fde047 !important;outline-offset:2px !important;box-shadow:0 0 18px rgba(253,224,71,0.85),0 0 8px rgba(236,72,153,0.65) !important;}",

            "@keyframes boTipPulse{0%,100%{opacity:0.92;transform:scale(1);}50%{opacity:1;transform:scale(1.16);}}",
            "@keyframes boArcMedPulse{0%,100%{transform:scale(1);}50%{transform:scale(1.1);}}",
            "@keyframes boArcSparkle{0%,100%{opacity:0.25;}50%{opacity:1;}}",
            "@keyframes boArcReach{0%,100%{transform:translateX(-50%) scale(0.94);}50%{transform:translateX(-50%) scale(1.03);}}",
            "@keyframes boArcReachBot{0%,100%{transform:translateX(-50%) rotate(180deg) scale(0.94);}50%{transform:translateX(-50%) rotate(180deg) scale(1.03);}}"
        ].join("\n");
        document.head.appendChild(style);
    }

    /* -------------------- 4. PREMIUM SVG GRAFIKALAR -------------------- */
    /* viewBox="0 0 100 200" — index.html dagi mavjud <svg id="bottle"> ga 100% mos */
    function getPremiumBottleInnerSvg() {
        return [
            '<defs>',
            '  <linearGradient id="boArrowGold" x1="0" y1="0" x2="0" y2="1">',
            '    <stop offset="0%" stop-color="#fef9c3"/>',
            '    <stop offset="55%" stop-color="#facc15"/>',
            '    <stop offset="100%" stop-color="#d97706"/>',
            '  </linearGradient>',
            '  <linearGradient id="boCapGold" x1="0" y1="0" x2="1" y2="0">',
            '    <stop offset="0%" stop-color="#92400e"/>',
            '    <stop offset="28%" stop-color="#fde68a"/>',
            '    <stop offset="62%" stop-color="#f59e0b"/>',
            '    <stop offset="100%" stop-color="#78350f"/>',
            '  </linearGradient>',
            '  <linearGradient id="boGlassBody" x1="0" y1="0" x2="1" y2="0">',
            '    <stop offset="0%" stop-color="#022c22"/>',
            '    <stop offset="20%" stop-color="#10b981"/>',
            '    <stop offset="48%" stop-color="#059669"/>',
            '    <stop offset="80%" stop-color="#064e3b"/>',
            '    <stop offset="100%" stop-color="#011e17"/>',
            '  </linearGradient>',
            '  <linearGradient id="boGlassSheen" x1="0" y1="0" x2="1" y2="0">',
            '    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.62"/>',
            '    <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>',
            '  </linearGradient>',
            '  <linearGradient id="boLabelBg" x1="0" y1="0" x2="0" y2="1">',
            '    <stop offset="0%" stop-color="#1e293b"/>',
            '    <stop offset="100%" stop-color="#0f172a"/>',
            '  </linearGradient>',
            '</defs>',
            /* Oltin yo'nalish strelkasi (0deg = yuqori o'yinchi) */
            '<g class="bo-bottle-tip-group">',
            '  <polygon points="50,2 67,25 56,21.5 56,31 44,31 44,21.5 33,25" fill="url(#boArrowGold)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>',
            '  <polygon points="50,5 56,17.5 50,15" fill="#ffffff" opacity="0.65"/>',
            '</g>',
            /* Oltin qopqoq va bo'yin halqasi */
            '<rect x="40" y="34" width="20" height="14" rx="4" fill="url(#boCapGold)" stroke="#451a03" stroke-width="1.2"/>',
            '<rect x="38" y="47" width="24" height="6.5" rx="3" fill="url(#boCapGold)"/>',
            /* Shisha bo'yni va yumaloq yelka tanasi */
            '<path d="M40.5 53 L40.5 72 C40.5 85 22 94 22 112 L22 176 C22 186 30 191 50 191 C70 191 78 186 78 176 L78 112 C78 94 59.5 85 59.5 72 L59.5 53 Z" fill="url(#boGlassBody)" stroke="#6ee7b7" stroke-opacity="0.62" stroke-width="1.6"/>',
            /* Bo'yin oltin folga bezagi */
            '<path d="M39.5 70 Q50 75 60.5 70 L60.5 78 Q50 83 39.5 78 Z" fill="url(#boCapGold)" opacity="0.94"/>',
            /* Yaltiroq 3D shisha refleksi */
            '<path d="M31 112 C31 99 44 90 44 75 L44 56 L48.5 56 L48.5 75 C48.5 91 36.5 100 36.5 113 L36.5 174 C36.5 179 34 181 31 179 Z" fill="url(#boGlassSheen)"/>',
            '<path d="M70 115 L70 172" stroke="#a7f3d0" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"/>',
            /* Premium oltin hoshiyali etiketka */
            '<rect x="26" y="119" width="48" height="40" rx="8" fill="url(#boLabelBg)" stroke="url(#boCapGold)" stroke-width="2"/>',
            '<rect x="30" y="123" width="40" height="32" rx="5.2" fill="none" stroke="#fde68a" stroke-opacity="0.38" stroke-width="1"/>',
            /* Etiketka markazidagi oltin romb */
            '<polygon points="50,128 60.5,139 50,150 39.5,139" fill="url(#boArrowGold)"/>',
            '<polygon points="50,132.5 56,139 50,145.5 44,139" fill="#0f172a"/>',
            '<circle cx="50" cy="139" r="2.6" fill="#fef08a"/>',
            /* Taglik yaltirashi */
            '<path d="M29 178 Q50 187 71 178" fill="none" stroke="#a7f3d0" stroke-opacity="0.48" stroke-width="2.2" stroke-linecap="round"/>'
        ].join("");
    }

    function getHubRingSvg() {
        let ticks = "";
        for (let i = 0; i < 12; i++) {
            const ang = (i * 30) * Math.PI / 180;
            const cx = 54 + Math.cos(ang) * 43;
            const cy = 54 + Math.sin(ang) * 43;
            ticks += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="1.2" fill="#fde68a" opacity="0.48"/>';
        }
        return [
            '<svg class="bo-hub-ring-svg" viewBox="0 0 108 108" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
            '  <defs>',
            '    <linearGradient id="boRingGrad" x1="0" y1="0" x2="1" y2="1">',
            '      <stop offset="0%" stop-color="#38bdf8"/>',
            '      <stop offset="50%" stop-color="#ec4899"/>',
            '      <stop offset="100%" stop-color="#fbbf24"/>',
            '    </linearGradient>',
            '  </defs>',
            '  <circle cx="54" cy="54" r="' + RING_RADIUS + '" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.6"/>',
            ticks,
            '  <circle id="bo-ring-progress" class="bo-ring-progress" cx="54" cy="54" r="' + RING_RADIUS + '" fill="none" stroke="url(#boRingGrad)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="' + RING_CIRCUMFERENCE.toFixed(2) + '" stroke-dashoffset="0"/>',
            '</svg>'
        ].join("");
    }

    function getKissArrowSvg(isBottom, mode) {
        const state = mode || "hidden";
        const s = isBottom ? "b" : "t";
        const baseCls = isBottom ? "bo-arc-arrow bo-arc-bottom" : "bo-arc-arrow bo-arc-top";
        const stateCls =
            state === "kiss" ? " is-kiss" :
            state === "refuse" ? " is-refuse" :
            state === "timeout" ? " is-timeout" :
            state === "pending" ? " is-pending" : " is-hidden-state bo-ui-hidden";
        const lipsFlip = isBottom ? ' transform="rotate(180 84 12.5)"' : "";

        let bodyGrad = [
            '    <linearGradient id="boArcBody-' + s + '" x1="0%" y1="100%" x2="100%" y2="0%">',
            '      <stop offset="0%" stop-color="#22c55e"/>',
            '      <stop offset="30%" stop-color="#65dc3c"/>',
            '      <stop offset="55%" stop-color="#a3e635"/>',
            '      <stop offset="82%" stop-color="#4ade80"/>',
            '      <stop offset="100%" stop-color="#16a34a"/>',
            '    </linearGradient>',
            '    <linearGradient id="boArcHead-' + s + '" x1="0%" y1="0%" x2="100%" y2="100%">',
            '      <stop offset="0%" stop-color="#bef264"/>',
            '      <stop offset="48%" stop-color="#58d63a"/>',
            '      <stop offset="100%" stop-color="#15803d"/>',
            '    </linearGradient>',
            '    <radialGradient id="boArcMed-' + s + '" cx="36%" cy="28%" r="72%">',
            '      <stop offset="0%" stop-color="#ecfccb"/>',
            '      <stop offset="34%" stop-color="#76e03f"/>',
            '      <stop offset="76%" stop-color="#22c55e"/>',
            '      <stop offset="100%" stop-color="#15803d"/>',
            '    </radialGradient>'
        ].join("\n");

        if (state === "refuse") {
            bodyGrad = [
                '    <linearGradient id="boArcBody-' + s + '" x1="0%" y1="100%" x2="100%" y2="0%">',
                '      <stop offset="0%" stop-color="#ef4444"/>',
                '      <stop offset="55%" stop-color="#f43f5e"/>',
                '      <stop offset="100%" stop-color="#be123c"/>',
                '    </linearGradient>',
                '    <linearGradient id="boArcHead-' + s + '" x1="0%" y1="0%" x2="100%" y2="100%">',
                '      <stop offset="0%" stop-color="#fda4af"/>',
                '      <stop offset="50%" stop-color="#ef4444"/>',
                '      <stop offset="100%" stop-color="#9f1239"/>',
                '    </linearGradient>',
                '    <radialGradient id="boArcMed-' + s + '" cx="36%" cy="28%" r="72%">',
                '      <stop offset="0%" stop-color="#ffe4e6"/>',
                '      <stop offset="40%" stop-color="#f43f5e"/>',
                '      <stop offset="100%" stop-color="#9f1239"/>',
                '    </radialGradient>'
            ].join("\n");
        } else if (state === "pending") {
            bodyGrad = [
                '    <linearGradient id="boArcBody-' + s + '" x1="0%" y1="100%" x2="100%" y2="0%">',
                '      <stop offset="0%" stop-color="#4ade80"/>',
                '      <stop offset="55%" stop-color="#86efac"/>',
                '      <stop offset="100%" stop-color="#22c55e"/>',
                '    </linearGradient>',
                '    <linearGradient id="boArcHead-' + s + '" x1="0%" y1="0%" x2="100%" y2="100%">',
                '      <stop offset="0%" stop-color="#dcfce7"/>',
                '      <stop offset="55%" stop-color="#4ade80"/>',
                '      <stop offset="100%" stop-color="#16a34a"/>',
                '    </linearGradient>',
                '    <radialGradient id="boArcMed-' + s + '" cx="36%" cy="28%" r="72%">',
                '      <stop offset="0%" stop-color="#f0fdf4"/>',
                '      <stop offset="45%" stop-color="#4ade80"/>',
                '      <stop offset="100%" stop-color="#15803d"/>',
                '    </radialGradient>'
            ].join("\n");
        }

        const centerSymbol =
            state === "refuse"
                ? [
                    '      <line x1="80" y1="8.5" x2="88" y2="16.5" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>',
                    '      <line x1="88" y1="8.5" x2="80" y2="16.5" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>'
                ].join("\n")
                : [
                    '    <g' + lipsFlip + '>',
                    '      <g transform="translate(84,12.5)">',
                    '        <path d="M -6.1 0.1 C -5.0 -2.1 -3.1 -3.7 -1.5 -3.4 C -0.7 -3.2 -0.3 -2.6 0 -2.2 C 0.3 -2.6 0.7 -3.2 1.5 -3.4 C 3.1 -3.7 5.0 -2.1 6.1 0.1 C 4.7 2.8 2.5 3.9 0 3.9 C -2.5 3.9 -4.7 2.8 -6.1 0.1 Z" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>',
                    '        <path d="M -6.1 0.1 C -5.0 -2.1 -3.1 -3.7 -1.5 -3.4 C -0.7 -3.2 -0.3 -2.6 0 -2.2 C 0.3 -2.6 0.7 -3.2 1.5 -3.4 C 3.1 -3.7 5.0 -2.1 6.1 0.1 C 4.1 0.5 1.9 0.0 0 0.25 C -1.9 0.0 -4.1 0.5 -6.1 0.1 Z" fill="url(#boLipTop-' + s + ')"/>',
                    '        <path d="M -6.1 0.1 C -4.7 2.8 -2.5 3.9 0 3.9 C 2.5 3.9 4.7 2.8 6.1 0.1 C 4.1 0.75 1.9 1.05 0 0.8 C -1.9 1.05 -4.1 0.75 -6.1 0.1 Z" fill="url(#boLipBot-' + s + ')"/>',
                    '        <path d="M -4.2 0.15 Q 0 1.0 4.2 0.15" fill="none" stroke="#7f1d1d" stroke-width="0.65" stroke-linecap="round"/>',
                    '        <ellipse cx="-1.6" cy="2.15" rx="1.6" ry="0.58" fill="rgba(255,255,255,0.82)"/>',
                    '        <ellipse cx="1.7" cy="2.25" rx="0.72" ry="0.36" fill="rgba(255,255,255,0.65)"/>',
                    '      </g>',
                    '    </g>'
                ].join("\n");

        return [
            '<svg class="' + baseCls + stateCls + '" data-bo-arrow-side="' + (isBottom ? "bottom" : "top") + '" viewBox="0 0 168 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
            '  <defs>',
            bodyGrad,
            '    <linearGradient id="boLipTop-' + s + '" x1="0%" y1="0%" x2="0%" y2="100%">',
            '      <stop offset="0%" stop-color="#ff4d7e"/>',
            '      <stop offset="100%" stop-color="#dc2626"/>',
            '    </linearGradient>',
            '    <linearGradient id="boLipBot-' + s + '" x1="0%" y1="0%" x2="0%" y2="100%">',
            '      <stop offset="0%" stop-color="#f43f5e"/>',
            '      <stop offset="100%" stop-color="#9f1239"/>',
            '    </linearGradient>',
            '  </defs>',
            '  <path d="M 27.72 36.00 A 58.0 31.0 0 0 1 137.78 31.89" fill="none" stroke="#ffffff" stroke-width="9.50" stroke-linecap="round"/>',
            '  <polygon points="144.53,37.91 140.22,23.59 137.29,31.01 130.01,34.30" fill="#ffffff" stroke="#ffffff" stroke-width="3.70" stroke-linejoin="round"/>',
            '  <path d="M 27.72 36.00 A 58.0 31.0 0 0 1 137.78 31.89" fill="none" stroke="url(#boArcBody-' + s + ')" stroke-width="5.80" stroke-linecap="round"/>',
            '  <polygon points="144.53,37.91 140.22,23.59 137.29,31.01 130.01,34.30" fill="url(#boArcHead-' + s + ')" stroke="url(#boArcHead-' + s + ')" stroke-width="1.2" stroke-linejoin="round"/>',
            '  <path d="M 31.50 32.85 L 33.92 30.07 L 36.91 27.42 L 40.43 24.92 L 44.44 22.62 L 48.91 20.55 L 53.77 18.73 L 58.98 17.19 L 64.47 15.94" fill="none" stroke="rgba(21,128,61,0.34)" stroke-width="1.35" stroke-linecap="round"/>',
            '  <path d="M 101.65 15.59 L 107.22 16.74 L 112.53 18.18 L 117.51 19.91 L 122.12 21.90 L 126.29 24.13 L 129.97 26.57 L 133.14 29.17" fill="none" stroke="rgba(21,128,61,0.34)" stroke-width="1.35" stroke-linecap="round"/>',
            '  <path d="M 29.07 31.01 L 31.76 27.92 L 35.02 25.03 L 38.79 22.35 L 43.04 19.91 L 47.73 17.73 L 52.81 15.84 L 58.21 14.23 L 63.89 12.95" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="1.35" stroke-linecap="round"/>',
            '  <path d="M 102.17 12.59 L 107.93 13.77 L 113.43 15.27 L 118.62 17.07 L 123.44 19.16 L 127.84 21.51 L 131.78 24.11 L 135.21 26.94" fill="none" stroke="rgba(255,255,255,0.66)" stroke-width="1.35" stroke-linecap="round"/>',
            '  <g class="bo-arc-med">',
            '    <circle cx="84" cy="12.5" r="10.8" fill="#ffffff"/>',
            '    <circle cx="84" cy="12.5" r="8.7" fill="url(#boArcMed-' + s + ')"/>',
            '    <circle cx="84" cy="12.5" r="7.5" fill="none" stroke="rgba(255,255,255,0.58)" stroke-width="0.9"/>',
            centerSymbol,
            '  </g>',
            '  <path class="bo-arc-spark" d="M 55 8.5 L 55.8 10.6 L 57.9 11.4 L 55.8 12.2 L 55 14.3 L 54.2 12.2 L 52.1 11.4 L 54.2 10.6 Z" fill="#fef08a"/>',
            '  <path class="bo-arc-spark s2" d="M 113 9.2 L 113.7 11.0 L 115.5 11.7 L 113.7 12.4 L 113 14.2 L 112.3 12.4 L 110.5 11.7 L 112.3 11.0 Z" fill="#fef08a"/>',
            '</svg>'
        ].join("\n");
    }

    function syncChoiceArrows(topMode, botMode) {
        const stage = boState.stageEl;
        if (!stage) return;
        const panel = stage.querySelector(".bo-panel");
        const topHolder = document.getElementById("bo-arc-top-holder");
        const botHolder = document.getElementById("bo-arc-bot-holder");
        if (topHolder) topHolder.innerHTML = getKissArrowSvg(false, topMode || "hidden");
        if (botHolder) botHolder.innerHTML = getKissArrowSvg(true, botMode || "hidden");
        if (panel) {
            panel.classList.toggle("is-kiss", topMode === "kiss" && botMode === "kiss");
            panel.classList.toggle("is-refuse", topMode === "refuse" || botMode === "refuse");
        }
    }

    function hideLegacySpinText(zone) {
        const spinBtn = document.getElementById("spin-btn");
        if (spinBtn) spinBtn.classList.add("bo-hidden-legacy");
        if (!zone) return;
        const nodes = zone.querySelectorAll("button, span, label");
        for (let i = 0; i < nodes.length; i++) {
            const el = nodes[i];
            if (el.id === "bottle" || el.id === "bo-hub-ring" || el.id === "bo-turn-pill") continue;
            if (el.closest(".bo-turn-pill") || el.closest("#bottle")) continue;
            const txt = String(el.textContent || "").trim();
            if (el.tagName === "BUTTON" || (el.children.length === 0 && /aylantir|spin/i.test(txt))) {
                el.classList.add("bo-hidden-legacy");
            }
        }
    }

    function enhanceBottleUI() {
        const table = document.getElementById("game-table");
        if (!table) return;
        const bottle = document.getElementById("bottle");
        if (!bottle) return;
        const zone = bottle.closest(".bottle-zone") || table.querySelector(".bottle-zone");
        if (!zone) return;

        zone.classList.add("bo-premium-zone");
        hideLegacySpinText(zone);

        const holder = bottle.parentElement || zone;

        let hub = document.getElementById("bo-hub-ring");
        if (!hub || hub.parentElement !== holder) {
            if (hub && hub.parentElement) hub.parentElement.removeChild(hub);
            hub = document.createElement("div");
            hub.id = "bo-hub-ring";
            hub.className = "bo-hub-ring";
            hub.setAttribute("role", "button");
            hub.setAttribute("aria-label", "Butelkani aylantirish");
            hub.innerHTML = getHubRingSvg();
            hub.addEventListener("click", function (ev) {
                ev.stopPropagation();
                boSpinBottle({ isAuto: false });
            });
            holder.insertBefore(hub, bottle);
        }

        if (bottle.dataset.boSkinned !== "1") {
            bottle.dataset.boSkinned = "1";
            bottle.classList.add("bo-premium-bottle");
            bottle.setAttribute("viewBox", "0 0 100 200");
            bottle.innerHTML = getPremiumBottleInnerSvg();
            if (!bottle.getAttribute("onclick")) {
                bottle.addEventListener("click", function (ev) {
                    ev.stopPropagation();
                    boSpinBottle({ isAuto: false });
                });
            }
        }

        let pill = document.getElementById("bo-turn-pill");
        if (!pill || pill.parentElement !== zone) {
            if (pill && pill.parentElement) pill.parentElement.removeChild(pill);
            pill = document.createElement("div");
            pill.id = "bo-turn-pill";
            pill.className = "bo-turn-pill";
            pill.innerHTML = '<span>🍾</span><span id="bo-turn-pill-name" class="bo-turn-pill-name"></span><span id="bo-turn-pill-sec" class="bo-turn-pill-sec"></span>';
            zone.appendChild(pill);
        }

        const oldLbl = document.getElementById("bo-turn-label");
        if (oldLbl && oldLbl.parentNode) oldLbl.parentNode.removeChild(oldLbl);

        zone.dataset.boDecorated = "1";
        updateTurnUI();
        updateAutoSpinUI();
    }

    /* -------------------- 5. NAVBAT, STOL VA 10s AVTO-AYLANISH -------------------- */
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

    function updateTurnUI() {
        const turnPlayer = ensureTurnPlayer();
        const cards = document.querySelectorAll(".seat-card");
        for (let i = 0; i < cards.length; i++) {
            const card = cards[i];
            const isTurn = turnPlayer && card.id === ("seat-" + String(turnPlayer.id));
            card.classList.toggle("bo-is-turn", Boolean(isTurn));
        }
        const pill = document.getElementById("bo-turn-pill");
        const nameEl = document.getElementById("bo-turn-pill-name");
        if (pill && nameEl) {
            nameEl.textContent = turnPlayer ? String(turnPlayer.name || "") : "";
            pill.style.display = turnPlayer ? "inline-flex" : "none";
        }
        const bottle = document.getElementById("bottle");
        const gs = getGameState();
        if (bottle) {
            bottle.classList.toggle("is-idle-pulse", Boolean(turnPlayer && !gs.isSpinning && !boState.isChoiceOpen));
        }
    }

    function updateAutoSpinUI() {
        const secEl = document.getElementById("bo-turn-pill-sec");
        const pill = document.getElementById("bo-turn-pill");
        const hub = document.getElementById("bo-hub-ring");
        const progress = document.getElementById("bo-ring-progress");
        const gs = getGameState();

        const active = Boolean(boState.autoSpinTimerId && !gs.isSpinning && !boState.isChoiceOpen);
        const total = Math.max(1, BO_CONFIG.AUTO_SPIN_SECONDS);
        const left = Math.max(0, Math.min(total, boState.autoSpinLeft));
        const urgent = active && left <= 3;

        if (secEl) {
            secEl.textContent = active ? ("· " + String(left) + "s") : "";
        }
        if (pill) {
            pill.classList.toggle("is-urgent", urgent);
        }
        if (hub) {
            hub.classList.toggle("is-urgent", urgent);
            hub.classList.toggle("is-spinning", Boolean(gs.isSpinning));
        }
        if (progress) {
            const offset = active ? RING_CIRCUMFERENCE * (1 - left / total) : 0;
            progress.style.strokeDashoffset = offset.toFixed(2);
        }
    }

    function cancelAutoSpin() {
        if (boState.autoSpinTimerId) {
            clearInterval(boState.autoSpinTimerId);
            boState.autoSpinTimerId = null;
        }
        updateAutoSpinUI();
    }

    function scheduleAutoSpin() {
        cancelAutoSpin();
        if (!BO_CONFIG.AUTO_SPIN_ENABLED) return;
        const gs = getGameState();
        if (gs.isSpinning || boState.isChoiceOpen) return;
        const list = getPlayers();
        if (list.length < 2) return;
        const spinner = ensureTurnPlayer();
        if (!spinner) return;
        if (BO_CONFIG.STRICT_OWN_TURN && String(spinner.id) !== String(getMyPlayerId())) {
            updateAutoSpinUI();
            return;
        }

        boState.autoSpinLeft = BO_CONFIG.AUTO_SPIN_SECONDS;
        boState.autoSpinTimerId = setInterval(function () {
            const curGs = getGameState();
            if (curGs.isSpinning || boState.isChoiceOpen || !BO_CONFIG.AUTO_SPIN_ENABLED) {
                cancelAutoSpin();
                return;
            }
            boState.autoSpinLeft -= 1;
            updateAutoSpinUI();
            if (boState.autoSpinLeft <= 0) {
                cancelAutoSpin();
                boSpinBottle({ isAuto: true });
            }
        }, 1000);
        updateAutoSpinUI();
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
        enhanceBottleUI();
        if (!boState.autoSpinTimerId && !getGameState().isSpinning && !boState.isChoiceOpen && list.length >= 2) {
            scheduleAutoSpin();
        }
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
                    if (n && n.nodeType === 1 && n.classList && (n.classList.contains("seat-slot") || n.classList.contains("bottle-zone")) && n.dataset.boDecorated !== "1") {
                        scheduleDecorate();
                        return;
                    }
                }
            }
        });
        boState.observer.observe(table, { childList: true });
    }

    /* -------------------- 6. BUTELKA AYLANTIRISH -------------------- */
    function boSpinBottle(opts) {
        const isAuto = Boolean(opts && opts.isAuto);
        const gs = getGameState();
        if (gs.isSpinning || boState.isChoiceOpen) return;

        const list = getPlayers();
        if (list.length < 2) {
            safeToast("Stolda kamida 2 ta o'yinchi kerak!");
            cancelAutoSpin();
            return;
        }

        const spinner = ensureTurnPlayer();
        if (!spinner) return;

        if (BO_CONFIG.STRICT_OWN_TURN && String(spinner.id) !== String(getMyPlayerId())) {
            if (!isAuto) safeToast("Hozir " + spinner.name + " ning aylantirish navbati!");
            return;
        }

        const spinnerGender = getPlayerGender(spinner);
        if (!spinnerGender) {
            safeToast(spinner.name + " jinsi belgilanmagan!");
            safeChat("🍾 " + spinner.name + " jinsi aniqlanmadi. Navbat keyingi o'yinchiga o'tdi.");
            advanceTurn(null);
            if (isAuto) {
                boState.consecutiveAutoSkips += 1;
                if (boState.consecutiveAutoSkips < list.length) scheduleAutoSpin();
            } else {
                boState.consecutiveAutoSkips = 0;
                scheduleAutoSpin();
            }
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
            if (isAuto) {
                boState.consecutiveAutoSkips += 1;
                if (boState.consecutiveAutoSkips < list.length) scheduleAutoSpin();
            } else {
                boState.consecutiveAutoSkips = 0;
                scheduleAutoSpin();
            }
            return;
        }

        const bottle = document.getElementById("bottle");
        if (!bottle) return;

        cancelAutoSpin();
        boState.consecutiveAutoSkips = 0;

        const target = candidates[Math.floor(Math.random() * candidates.length)];
        gs.isSpinning = true;

        const oldRings = document.querySelectorAll(".seat-avatar.winner-ring,.seat-avatar.bo-winner-glow");
        for (let i = 0; i < oldRings.length; i++) {
            oldRings[i].classList.remove("winner-ring", "bo-winner-glow");
        }

        bottle.classList.remove("bo-bottle-winner", "is-idle-pulse");
        bottle.classList.add("is-spinning");
        updateAutoSpinUI();

        const curRot = Number(gs.currentRotation) || 0;
        const curMod = ((curRot % 360) + 360) % 360;
        const targetAngle = Number(target.angle) || 0;
        const delta = (targetAngle - curMod + 360) % 360;
        gs.currentRotation = curRot + 360 * BO_CONFIG.SPIN_FULL_TURNS + delta;
        bottle.style.transform = "rotate(" + gs.currentRotation + "deg)";

        setTimeout(function () {
            bottle.classList.remove("is-spinning");
            bottle.classList.add("bo-bottle-winner");
            const tCard = findSeatEl(target.id);
            const tAv = tCard ? tCard.querySelector(".seat-avatar") : null;
            if (tAv) tAv.classList.add("winner-ring", "bo-winner-glow");

            setTimeout(function () {
                bottle.classList.remove("bo-bottle-winner");
                if (tAv) tAv.classList.remove("bo-winner-glow");
                openCenterChoice(spinner, target);
            }, BO_CONFIG.PRE_CHOICE_HOLD_MS);
        }, BO_CONFIG.SPIN_DURATION_MS);
    }

    /* -------------------- 7. IXCHAM O'RTAGA CHIQISH VA STRELKA -------------------- */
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

    function getSeatDelta(seatId, targetEl) {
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

        cancelAutoSpin();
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

        const panel = document.createElement("div");
        panel.id = "bo-panel";
        panel.className = "bo-panel";

        const title = document.createElement("div");
        title.className = "bo-choice-title bo-ui-hidden";
        title.textContent = BO_CONFIG.CHOICE_TITLE;

        const pairRow = document.createElement("div");
        pairRow.className = "bo-pair-row";

        const leftCard = buildCenterCard(spinner);

        const mid = document.createElement("div");
        mid.id = "bo-pair-mid";
        mid.className = "bo-pair-mid bo-ui-hidden";

        const timerEl = document.createElement("div");
        timerEl.id = "bo-timer-num";
        timerEl.className = "bo-timer-num";
        timerEl.textContent = String(boState.timeLeft);

        mid.appendChild(timerEl);

        const rightCard = buildCenterCard(target);

        pairRow.appendChild(leftCard);
        pairRow.appendChild(mid);
        pairRow.appendChild(rightCard);

        const actions = document.createElement("div");
        actions.className = "bo-actions-row bo-ui-hidden";

        const btnRefuse = document.createElement("button");
        btnRefuse.type = "button";
        btnRefuse.id = "bo-btn-refuse";
        btnRefuse.className = "bo-btn bo-btn-refuse";
        btnRefuse.innerHTML = '<span class="bo-btn-ico">✕</span><span>' + BO_CONFIG.BTN_REFUSE + '</span>';
        btnRefuse.addEventListener("click", function () {
            onUserChoice("refuse");
        });

        const btnKiss = document.createElement("button");
        btnKiss.type = "button";
        btnKiss.id = "bo-btn-kiss";
        btnKiss.className = "bo-btn bo-btn-kiss";
        btnKiss.innerHTML = '<span class="bo-btn-ico">💋</span><span>' + BO_CONFIG.BTN_KISS + '</span>';
        btnKiss.addEventListener("click", function () {
            onUserChoice("kiss");
        });

        const topArrowHolder = document.createElement("div");
        topArrowHolder.id = "bo-arc-top-holder";
        topArrowHolder.innerHTML = getKissArrowSvg(false, "hidden");

        const botArrowHolder = document.createElement("div");
        botArrowHolder.id = "bo-arc-bot-holder";
        botArrowHolder.innerHTML = getKissArrowSvg(true, "hidden");

        actions.appendChild(botArrowHolder);
        actions.appendChild(btnRefuse);
        actions.appendChild(btnKiss);

        const resultNote = document.createElement("div");
        resultNote.id = "bo-result-note";
        resultNote.className = "bo-result-note";

        panel.appendChild(topArrowHolder);
        panel.appendChild(title);
        panel.appendChild(pairRow);
        panel.appendChild(actions);
        panel.appendChild(resultNote);
        stage.appendChild(panel);
        table.appendChild(stage);
        boState.stageEl = stage;

        const sCardEl = findSeatEl(spinner.id);
        const tCardEl = findSeatEl(target.id);
        const sSlot = sCardEl ? sCardEl.closest(".seat-slot") : null;
        const tSlot = tCardEl ? tCardEl.closest(".seat-slot") : null;
        if (sSlot) sSlot.style.visibility = "hidden";
        if (tSlot) tSlot.style.visibility = "hidden";

        const leftWrap = leftCard.querySelector(".bo-pair-avatar-wrap");
        const rightWrap = rightCard.querySelector(".bo-pair-avatar-wrap");
        const leftDelta = getSeatDelta(spinner.id, leftWrap);
        const rightDelta = getSeatDelta(target.id, rightWrap);

        leftCard.style.transition = "none";
        rightCard.style.transition = "none";
        leftCard.style.transform = "translate(" + leftDelta.dx + "px," + leftDelta.dy + "px) scale(0.95)";
        rightCard.style.transform = "translate(" + rightDelta.dx + "px," + rightDelta.dy + "px) scale(0.95)";

        void stage.offsetHeight;

        leftCard.style.transition = "";
        rightCard.style.transition = "";
        requestAnimationFrame(function () {
            leftCard.style.transform = "translate(0px,0px) scale(1)";
            rightCard.style.transform = "translate(0px,0px) scale(1)";
        });

        setTimeout(function () {
            if (!boState.isChoiceOpen || boState.resolving) return;
            panel.classList.add("is-ready");
            title.classList.remove("bo-ui-hidden");
            mid.classList.remove("bo-ui-hidden");
            actions.classList.remove("bo-ui-hidden");
            syncChoiceArrows("hidden", "hidden");
            startCountdown();
        }, Math.min(BO_CONFIG.MOVE_TO_CENTER_MS, 420));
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
        const topMode = boState.choices.spinner === "kiss" ? "pending" : "hidden";
        const botMode = boState.choices.target === "kiss" ? "pending" : "hidden";
        syncChoiceArrows(topMode, botMode);
        const note = document.getElementById("bo-result-note");
        if (note) note.textContent = "Sherik kutilmoqda...";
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
        const panel = document.getElementById("bo-panel");
        const note = document.getElementById("bo-result-note");
        const mid = document.getElementById("bo-pair-mid");

        if (outcome === "kiss") {
            syncChoiceArrows("kiss", "kiss");
            if (mid) mid.classList.add("is-kiss");
            const resA = addKissToPlayer(spinner);
            const resB = addKissToPlayer(target);
            if (resA.added && resB.added) {
                if (note) note.textContent = "💋 O'pishdi (+1)";
                safeChat("💋 " + spinner.name + " va " + target.name + " o'pishdi (+1)!");
            } else if (resA.added || resB.added) {
                const who = resA.added ? spinner.name : target.name;
                if (note) note.textContent = "💋 " + who + " (+1)";
                safeChat("💋 " + who + " profiliga +1 o'pish qo'shildi.");
            } else {
                if (note) note.textContent = "O'pish yopiq";
                safeChat("💋 " + spinner.name + " va " + target.name + " — o'pish qulfi faol.");
            }
            safeSave();
        } else if (outcome === "refuse") {
            const refusedSpinner = boState.choices.spinner === "refuse";
            const refusedTarget = boState.choices.target === "refuse";
            syncChoiceArrows(refusedSpinner ? "refuse" : "hidden", refusedTarget || !refusedSpinner ? "refuse" : "hidden");
            if (mid) mid.classList.add("is-refuse");
            if (note) note.textContent = "Rad qilindi";
            safeChat("🍾 " + spinner.name + " va " + target.name + " — rad qilindi.");
        } else {
            syncChoiceArrows("timeout", "timeout");
            if (mid) mid.classList.add("is-refuse");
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

        const panel = stage.querySelector(".bo-panel");
        const title = stage.querySelector(".bo-choice-title");
        const mid = stage.querySelector(".bo-pair-mid");
        const actions = stage.querySelector(".bo-actions-row");
        const note = stage.querySelector(".bo-result-note");
        if (panel) panel.classList.remove("is-ready");
        if (title) title.classList.add("bo-ui-hidden");
        if (mid) mid.classList.add("bo-ui-hidden");
        if (actions) actions.classList.add("bo-ui-hidden");
        if (note) note.classList.add("bo-ui-hidden");
        const arrows = stage.querySelectorAll(".bo-arc-arrow");
        for (let i = 0; i < arrows.length; i++) {
            arrows[i].classList.add("bo-ui-hidden");
        }

        const cards = stage.querySelectorAll(".bo-pair-card");
        if (cards[0] && spinner) {
            const leftDelta = getSeatDelta(spinner.id, cards[0].querySelector(".bo-pair-avatar-wrap"));
            cards[0].style.transform = "translate(" + leftDelta.dx + "px," + leftDelta.dy + "px) scale(0.95)";
        }
        if (cards[1] && target) {
            const rightDelta = getSeatDelta(target.id, cards[1].querySelector(".bo-pair-avatar-wrap"));
            cards[1].style.transform = "translate(" + rightDelta.dx + "px," + rightDelta.dy + "px) scale(0.95)";
        }

        setTimeout(function () {
            finishAndReset(target);
        }, BO_CONFIG.MOVE_TO_CENTER_MS + 30);
    }

    function finishAndReset(nextTurnPlayer) {
        clearTimer();

        const hiddenSlots = document.querySelectorAll('#game-table .seat-slot[style*="hidden"]');
        for (let i = 0; i < hiddenSlots.length; i++) {
            hiddenSlots[i].style.visibility = "";
        }

        if (boState.stageEl && boState.stageEl.parentNode) {
            boState.stageEl.parentNode.removeChild(boState.stageEl);
        }
        boState.stageEl = null;

        const bottleZone = document.querySelector("#game-table .bottle-zone");
        if (bottleZone) bottleZone.classList.remove("bo-ui-hidden");

        const oldRings = document.querySelectorAll(".seat-avatar.winner-ring,.seat-avatar.bo-winner-glow");
        for (let i = 0; i < oldRings.length; i++) {
            oldRings[i].classList.remove("winner-ring", "bo-winner-glow");
        }

        boState.isChoiceOpen = false;
        boState.resolving = false;
        boState.spinner = null;
        boState.target = null;

        const gs = getGameState();
        gs.isSpinning = false;

        advanceTurn(nextTurnPlayer ? nextTurnPlayer.id : null);
        enhanceBottleUI();
        scheduleAutoSpin();
    }

    /* -------------------- 8. ULASH (ESKI FAYLLARGA TEGMASDAN) -------------------- */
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
        enhanceBottleUI();
        scheduleAutoSpin();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
