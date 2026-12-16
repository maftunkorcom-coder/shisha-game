const SUPABASE_URL = "https://aenifgeuafprpnpxyxq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_k40cclU3r34QAt3Wn9Amg_U454Luxn";

const sb = (window.supabase && typeof window.supabase.createClient === "function")
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

function getTelegramUserData() {
  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user || null;
  if (!tgUser) return null;
  const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim();
  return {
    tgId: tgUser.id,
    nickname: fullName || tgUser.username || `Player_${tgUser.id}`,
    avatarUrl: tgUser.photo_url || "",
  };
}

async function ensurePlayerSession(profileInput = {}) {
  if (!sb) throw new Error("Supabase kutubxonasi yuklanmadi");

  const { data: sessionData, error: sessionErr } = await sb.auth.getSession();
  if (sessionErr) throw sessionErr;

  let session = sessionData?.session || null;
  if (!session) {
    const { data: signInData, error: signInErr } = await sb.auth.signInAnonymously();
    if (signInErr) throw signInErr;
    session = signInData?.session || null;
  }

  const user = session?.user || null;
  if (!user) throw new Error("Sessiya yaratilmadi");

  const tgData = getTelegramUserData();

  let { data: profile, error: selectErr } = await sb
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (selectErr) throw selectErr;

  let isNew = false;
  if (!profile) {
    isNew = true;
    const cleanNick =
      (profileInput.nickname && String(profileInput.nickname).trim()) ||
      (tgData && tgData.nickname) ||
      `Player_${user.id.slice(0, 6)}`;

    const { data: insertedProfile, error: insertErr } = await sb
      .from("profiles")
      .insert({
        user_id: user.id,
        nickname: cleanNick,
        avatar_url: profileInput.avatar_url || (tgData ? tgData.avatarUrl : ""),
      })
      .select()
      .single();

    if (insertErr) throw insertErr;
    profile = insertedProfile;
  }

  let { data: wallet, error: walletErr } = await sb
    .from("wallets")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!walletErr && !wallet) {
    const startBon = window.JM_CONFIG?.START_BON ?? 15000;
    const { data: newWallet } = await sb
      .from("wallets")
      .insert({
        user_id: user.id,
        hearts: startBon,
        bonus: 0,
        diamonds: 0,
      })
      .select()
      .single();

    wallet = newWallet;
  }

  return { user, session, profile, wallet, isNew };
}

window.JM_CONFIG = {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  APP_TITLE: "Бўса Кеча - JM Spin",
  START_BON: 15000,
  START_ID: 400,
  ADMIN_ID: 1,
  TOTAL_TABLES: 2000,
  SEATS_PER_TABLE: 12,

  BOTTLES: [
    { id: "b1", name: "Классик Яшил JM", label: "JM", price: 0, tipColor: "#4ade80", bodyColor: "#16a34a", capColor: "#f8fafc" },
    { id: "b2", name: "Олтин Император", label: "GOLD", price: 450, tipColor: "#fde047", bodyColor: "#ca8a04", capColor: "#fef08a" },
    { id: "b3", name: "Қизил Рубин", label: "RUBY", price: 700, tipColor: "#fb7185", bodyColor: "#e11d48", capColor: "#ffe4e6" },
    { id: "b4", name: "Кобалт Кўк", label: "BLUE", price: 1100, tipColor: "#38bdf8", bodyColor: "#0284c7", capColor: "#e0f2fe" }
  ],

  FRAMES: [
    { id: 0, name: "Рамкасиз", price: 0, cssClass: "" },
    { id: 1, name: "Олтин Нур", price: 300, cssClass: "fr-1" },
    { id: 2, name: "Пушти Романс", price: 500, cssClass: "fr-2" },
    { id: 3, name: "Мовий Неон", price: 700, cssClass: "fr-3" },
    { id: 4, name: "Қизил Олов", price: 1000, cssClass: "fr-4" },
    { id: 5, name: "Гармония VIP", price: 1500, cssClass: "fr-5" },
    { id: 6, name: "Зумрад Воҳа", price: 2000, cssClass: "fr-6" }
  ],

  CHAT_BACKGROUNDS: [
    { id: "bg0", name: "Стандарт", price: 0, value: "" },
    { id: "bg1", name: "Тунги Космос", price: 200, value: "linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%)" },
    { id: "bg2", name: "Романтик Бордо", price: 350, value: "linear-gradient(180deg, #4c0519 0%, #881337 100%)" },
    { id: "bg3", name: "Зумрад Ўрмон", price: 500, value: "linear-gradient(180deg, #042f2e 0%, #065f46 100%)" }
  ],

  SMILES: [
    { id: "s1", emoji: "😀", name: "Учқун", price: 0 },
    { id: "s2", emoji: "❤️", name: "Юрак", price: 0 },
    { id: "s3", emoji: "🔥", name: "Олов", price: 0 },
    { id: "s4", emoji: "😘", name: "Севги", price: 0 },
    { id: "s5", emoji: "😂", name: "Кулгу", price: 0 },
    { id: "s6", emoji: "👑", name: "Қирол", price: 0 },
    { id: "s7", emoji: "🌹", name: "Атиргул", price: 0 }
  ],

  GIFTS: [
    { id: "g1", cat: "premium", name: "Қизил Атиргул", icon: "🌹", img: "", price: 50, rating: 60, freq: [523, 659, 784] },
    { id: "g2", cat: "premium", name: "Олтин Тож", icon: "👑", img: "", price: 350, rating: 500, freq: [587, 740, 880] },
    { id: "g3", cat: "premium", name: "Бриллиант Узук", icon: "💎", img: "", price: 1000, rating: 1500, freq: [659, 830, 987] },
    { id: "g4", cat: "tiktok", name: "TikTok Ўқ", icon: "🏹", img: "", price: 3000, rating: 5000, freq: [392, 493, 587] },
    { id: "g5", cat: "tiktok", name: "Коинот Ракетаси", icon: "🚀", img: "", price: 1500, rating: 2200, freq: [523, 659, 784] }
  ],

  WHEEL_SPIN_COST: 100,
  WHEEL_ITEMS: [
    { label: "+50 Бон", type: "bon", value: 50, color: "#2563eb" },
    { label: "🌹 Атиргул", type: "gift", value: "g1", color: "#db2777" },
    { label: "+200 Бон", type: "bon", value: 200, color: "#059669" },
    { label: "👑 Тож", type: "gift", value: "g2", color: "#d97706" },
    { label: "+500 Бон", type: "bon", value: 500, color: "#7c3aed" },
    { label: "Бўш", type: "empty", value: 0, color: "#334155" }
  ],

  NICE_ID_PRICE: 2000
};
