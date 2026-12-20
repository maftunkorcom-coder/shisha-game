"use strict";
// === deepClone, escapeHtml, URL/rasm filtrlar, normalizePlayer ===
        function deepClone(obj) {
            return JSON.parse(JSON.stringify(obj));
        }

        function escapeHtml(str) {
            return String(str ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        }

        function isSafeHttpUrl(url) {
            if (!url || typeof url !== "string") return false;
            try {
                const u = new URL(url.trim());
                return u.protocol === "https:" || u.protocol === "http:";
            } catch (_) { return false; }
        }

        function isSafeImageSrc(src) {
            if (!src || typeof src !== "string") return false;
            const s = src.trim();
            if (/^javascript:/i.test(s) || /^data:image\/svg\+xml/i.test(s)) return false;
            if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(s)) return true;
            return isSafeHttpUrl(s);
        }

        function safeGradientClass(cls) {
            const s = String(cls || "").trim();
            if (/^[a-z0-9\-\s]+$/i.test(s) && s.includes("from-")) return s;
            return "from-pink-500 to-rose-500";
        }

        function safeHexColor(c, fallback = "#ec4899") {
            const s = String(c || "").trim();
            return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
        }

        function todayKey() {
            const d = new Date();
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        }

        function normalizePlayer(p, idx = 0) {
            const def = deepClone(DEFAULT_CURRENT_USER);
            const merged = Object.assign(def, deepClone(p || {}));
            if (!merged.stsMetrics || typeof merged.stsMetrics !== "object") {
                merged.stsMetrics = { kiss: 0, kissRank: 999, music: 0, musicRank: 999, smile: 0, smileRank: 999, kick: 0, kickRank: 999 };
            }
            if (!Array.isArray(merged.friends)) merged.friends = [];
            if (!Array.isArray(merged.history)) merged.history = [];
            if (!Array.isArray(merged.gallery)) merged.gallery = [];
            if (!merged.inventory || typeof merged.inventory !== "object") merged.inventory = {};
            if (typeof merged.id === "undefined") merged.id = idx;
            merged.pid = Number(merged.pid) || (idx + 788);
            merged.age = Number(merged.age) || 21;
            merged.level = Number(merged.level) || 1;
            merged.hearts = Math.max(0, Number(merged.hearts) || 0);
            merged.gifts = Math.max(0, Number(merged.gifts) || 0);
            merged.wins = Math.max(0, Number(merged.wins) || 0);
            merged.rank = Math.max(1, Number(merged.rank) || 99);
            merged.likes555 = Math.max(0, Number(merged.likes555) || 0);
            merged.color = safeGradientClass(merged.color);
            merged.tableFrame = merged.tableFrame || "none";
            merged.nickFrame = merged.nickFrame || "none";
            merged.bannerFrameKey = merged.bannerFrameKey || "default_lux";
            if (!merged.gender) {
                const girls = new Set(["Malika","Nilufar","Madina","Zarina","Sevara","Diyora"]);
                merged.gender = girls.has(merged.name) ? "Ayol" : "Erkak";
            }
            if (typeof merged.uxajEmpty !== "boolean") merged.uxajEmpty = !merged.uxajHolder;
            if (merged.customAvatar && !isSafeImageSrc(merged.customAvatar)) merged.customAvatar = "";
            if (merged.banner && !isSafeImageSrc(merged.banner)) merged.banner = "";
            return merged;
        }

