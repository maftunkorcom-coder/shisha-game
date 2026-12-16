window.JM_CONFIG = {
  SUPABASE_URL: "https://YOUR_PROJECT_ID.supabase.co",
  SUPABASE_ANON_KEY: "YOUR_SUPABASE_ANON_KEY",

  APP_TITLE: "Шиша ўйини — JM Spin",
  START_BON: 15000,
  START_ID: 400,
  ADMIN_ID: 1,
  TOTAL_TABLES: 2000,
  SEATS_PER_TABLE: 12,

  BOTTLES: [
    { id: "b1", name: "Классик Яшил JM", price: 0, bodyColor: "#10b981", capColor: "#fbbf24", tipColor: "#f472b6", label: "JM" },
    { id: "b2", name: "Олтин Император", price: 500, bodyColor: "#f59e0b", capColor: "#fef08a", tipColor: "#ef4444", label: "VIP" },
    { id: "b3", name: "Қизил Рубин", price: 1000, bodyColor: "#e11d48", capColor: "#fde047", tipColor: "#38bdf8", label: "LOVE" },
    { id: "b4", name: "Коинот Кўк", price: 1500, bodyColor: "#2563eb", capColor: "#a5f3fc", tipColor: "#f43f5e", label: "STAR" }
  ],

  FRAMES: [
    { id: 0, name: "Рамкасиз", price: 0, cssClass: "" },
    { id: 1, name: "Олтин Нур", price: 300, cssClass: "fr-1" },
    { id: 2, name: "Пушти Романс", price: 500, cssClass: "fr-2" },
    { id: 3, name: "Мовий Неон", price: 700, cssClass: "fr-3" },
    { id: 4, name: "Қизил Юрак", price: 1000, cssClass: "fr-4" },
    { id: 5, name: "Бинафша VIP", price: 1500, cssClass: "fr-5" },
    { id: 6, name: "Зумрад Шоҳона", price: 2000, cssClass: "fr-6" }
  ],

  CHAT_BACKGROUNDS: [
    { id: "bg0", name: "Стандарт", price: 0, value: "" },
    { id: "bg1", name: "Тунги Космос", price: 200, value: "linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%)" },
    { id: "bg2", name: "Романтик Бордо", price: 350, value: "linear-gradient(180deg, #2a0818 0%, #4c0519 100%)" },
    { id: "bg3", name: "Зумрад Ўрмон", price: 500, value: "linear-gradient(180deg, #041e18 0%, #064e3b 100%)" }
  ],

  SMILES: [
    { id: "s1", emoji: "💋", name: "Ўпич", price: 0 },
    { id: "s2", emoji: "❤️", name: "Юрак", price: 0 },
    { id: "s3", emoji: "🔥", name: "Олов", price: 0 },
    { id: "s4", emoji: "😍", name: "Севги", price: 0 },
    { id: "s5", emoji: "😂", name: "Кулги", price: 0 },
    { id: "s6", emoji: "👏", name: "Олқиш", price: 0 },
    { id: "s7", emoji: "🌹", name: "Атиргул", price: 0 }
  ],

  GIFTS: [
    { id: "g1", cat: "premium", name: "Қизил Атиргул", icon: "🌹", img: "", price: 50, rating: 60, freq: [523, 659, 784] },
    { id: "g2", cat: "premium", name: "Олтин Тож", icon: "👑", img: "", price: 300, rating: 400, freq: [587, 740, 880, 1174] },
    { id: "g3", cat: "premium", name: "Бриллиант Узук", icon: "💍", img: "", price: 1000, rating: 1500, freq: [659, 830, 987, 1318] },
    { id: "g4", cat: "tiktok", name: "ТикТок Шер", icon: "🦁", img: "", price: 3000, rating: 5000, freq: [392, 493, 587, 784] },
    { id: "g5", cat: "tiktok", name: "Коинот Ракетаси", icon: "🚀", img: "", price: 1500, rating: 2200, freq: [523, 659, 784, 1046] }
  ],

  WHEEL_SPIN_COST: 100,
  WHEEL_ITEMS: [
    { id: "w1", label: "+50 Бон", type: "bon", value: 50, color: "#2563eb" },
    { id: "w2", label: "🌹 Атиргул", type: "gift", value: "g1", color: "#db2777" },
    { id: "w3", label: "+200 Бон", type: "bon", value: 200, color: "#059669" },
    { id: "w4", label: "👑 Тож", type: "gift", value: "g2", color: "#d97706" },
    { id: "w5", label: "+500 Бон", type: "bon", value: 500, color: "#7c3aed" },
    { id: "w6", label: "Бўш", type: "empty", value: 0, color: "#334155" }
  ],

  NICE_ID_PRICE: 2000
};
