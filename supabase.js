/* Shisha O'yini — Supabase ulanish moduli (supabase.js)
 * Eslatma: Bu faylga faqat SUPABASE_URL va ANON_KEY (ochiq klient kaliti) yoziladi.
 * service_role kalitini HECH QACHON bu yerga yozmang!
 */
(function () {
  "use strict";

  const cfg = (window.GAME_CONFIG && window.GAME_CONFIG.supabase) || {};
  const SUPABASE_URL = String(cfg.url || "").replace(/\/+$/, "");
  const SUPABASE_ANON_KEY = String(cfg.anonKey || "");

  function isConfigured() {
    return (
      SUPABASE_URL.startsWith("https://") &&
      !SUPABASE_URL.includes("YOUR_PROJECT") &&
      SUPABASE_ANON_KEY.length > 20 &&
      !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY")
    );
  }

  async function sbFetch(path, options = {}) {
    if (!isConfigured()) {
      return { ok: false, error: "Supabase URL yoki anonKey game.config.js da sozlanmagan" };
    }
    const headers = Object.assign(
      {
        apikey: SUPABASE_ANON_KEY,
        Authorization: "Bearer " + SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
      },
      options.headers || {}
    );
    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/" + path, Object.assign({}, options, { headers }));
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        return { ok: false, status: res.status, error: errText || res.statusText };
      }
      const text = await res.text();
      return { ok: true, data: text ? JSON.parse(text) : null };
    } catch (e) {
      return { ok: false, error: String(e && e.message || e) };
    }
  }

  // 1. O'yin sozlamalarini o'qish (game_config)
  async function fetchGameConfig() {
    return sbFetch("game_config?id=eq.1&select=*");
  }

  // 2. O'yinchi profilini o'qish (profiles)
  async function fetchProfile(userId) {
    return sbFetch("profiles?id=eq." + encodeURIComponent(userId) + "&select=*");
  }

  // 3. Stol chat xabarlarini o'qish (oxirgi 20 ta)
  async function fetchMessages(tableNum, limit) {
    const t = Number(tableNum) || 7;
    const lim = Math.min(50, Math.max(1, Number(limit) || 20));
    return sbFetch(
      "table_messages?table_num=eq." + t + "&order=created_at.desc&limit=" + lim
    );
  }

  // 4. Chatga yangi xabar yuborish
  async function sendMessage(payload) {
    const body = {
      table_num: Number(payload.table_num) || 7,
      sender_id: payload.sender_id || null,
      sender_name: String(payload.sender_name || "O'yinchi").slice(0, 32),
      text: String(payload.text || "").slice(0, 140),
      is_system: Boolean(payload.is_system)
    };
    return sbFetch("table_messages", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(body)
    });
  }

  window.SupabaseAPI = {
    isConfigured,
    fetchGameConfig,
    fetchProfile,
    fetchMessages,
    sendMessage
  };
})();
