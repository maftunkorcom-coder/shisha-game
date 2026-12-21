"use strict";
// ============================================================================
// === SHISHA-GAME: ONLAYN SOZLAMALAR (js/18-onlayn/onlayn-config.js) ===
// GitHub'ga yuklashda `js/18-onlayn/onlayn-config.js` nomida saqlang.
// ============================================================================

window.ONLINE_CONFIG = {
    // Onlayn rejimni yoqish
    ENABLED: true,

    // Supabase -> Settings -> API Keys dan olingan Project URL va publishable/anon kalit
    // MUHIM: service_role (secret) kalitini HECH QACHON bu yerga qo'ymang!
    SUPABASE_URL: "https://aenlfqeuafzprpmpxyvq.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_k4DcsUU3r34QAt3WMzVWmg_U4S4Lqxn",

    // Admin (ID 1) sozlamalari (@ belgisiz!)
    ADMIN_TG_USERNAME: "Jm_1415",
    // Xavfsizlik uchun o'zingizning raqamli Telegram ID raqamingizni shu yerga qo'shing:
    // Masalan: [123456789]
    ADMIN_TG_IDS: [],

    // Test paytida false tursin (brauzerda ham sinash mumkin).
    // Hamma uchun faqat Telegram bot orqali ochayotganda true qiling!
    REQUIRE_TELEGRAM: false,

    // Oddiy brauzerda test qilganda vaqtinchalik mehmon ID yaratish
    ALLOW_GUEST_BROWSER_TEST: true,

    // Asosiy stol, maksimal o'rinlar va shaxsiy stol oylik narxi (Bon)
    DEFAULT_TABLE: 1,
    MAX_SEATS: 12,
    DEFAULT_TABLE_PRICE_BON: 10000,

    // Onlayn signal (Heartbeat) va zaxira yangilash oralig'i (soniya)
    HEARTBEAT_SEC: 25,
    POLL_FALLBACK_SEC: 12
};
