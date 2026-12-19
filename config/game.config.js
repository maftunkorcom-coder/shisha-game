// config/game.config.js
const DEFAULT_CONFIG = {
  tableNumber: 7,
  startingSpins: 5,
  startingHearts: 5000,
  adminTgId: 1,
  adminPinHash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4", // default "1234" SHA-256
  fridayBonReward: 150,
  maxSeats: 12
};

const DEFAULT_PACKAGES = [
  { id: "bon_50", name: "50 Bon", amount: 50, priceText: "5 000 so'm" },
  { id: "bon_150", name: "150 Bon", amount: 150, priceText: "12 000 so'm" },
  { id: "bon_500", name: "500 Bon", amount: 500, priceText: "35 000 so'm" },
  { id: "bon_1000", name: "1000 Bon", amount: 1000, priceText: "60 000 so'm" }
];

const DEFAULT_PLAYERS = [
  { id: 1, name: "Jas_Mus1c", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jas", hearts: 5000, bon: 250, role: "admin", frame: "pframe-1", nickFrame: "pnick-1", bannerFrame: "bframe-1", bio: "Admin • ID 1" },
  { id: 2, name: "Madina", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Madina", hearts: 1200, bon: 40, role: "user", frame: "pframe-2", nickFrame: "", bannerFrame: "", bio: "Salom hammaga!" },
  { id: 3, name: "Sardor", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sardor", hearts: 980, bon: 15, role: "user", frame: "", nickFrame: "", bannerFrame: "", bio: "" },
  { id: 4, name: "Zarina", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Zarina", hearts: 2100, bon: 90, role: "user", frame: "pframe-3", nickFrame: "pnick-2", bannerFrame: "", bio: "Musiqa yaxshi" },
  { id: 5, name: "Bekzod", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bekzod", hearts: 430, bon: 10, role: "user", frame: "", nickFrame: "", bannerFrame: "", bio: "" },
  { id: 6, name: "Nilufar", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Nilufar", hearts: 1560, bon: 65, role: "user", frame: "", nickFrame: "", bannerFrame: "", bio: "" }
];

const DEFAULT_MESSAGES = [
  { id: "m1", senderId: 1, senderName: "Jas_Mus1c", text: "Shisha o'yiniga xush kelibsiz!", time: "22:00", type: "system" }
];

const DEFAULT_BARABAN_PRIZES = [
  { id: "p1", label: "50 ♥️", type: "hearts", value: 50, color: "#ec4899" },
  { id: "p2", label: "100 ♥️", type: "hearts", value: 100, color: "#8b5cf6" },
  { id: "p3", label: "1 Chipta", type: "spins", value: 1, color: "#3b82f6" },
  { id: "p4", label: "20 Bon", type: "bon", value: 20, color: "#10b981" },
  { id: "p5", label: "500 ♥️", type: "hearts", value: 500, color: "#f59e0b" },
  { id: "p6", label: "1000 Bon", type: "bon", value: 1000, color: "#ef4444" }
];

const DEFAULT_YT_POPULAR = [
  { id: "yt1", title: "Eldido guruhi - Seni deb", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", duration: "3:45" },
  { id: "yt2", title: "Yulduz Usmonova - Sog'indingmi?", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", duration: "4:12" }
];

const SECURITY_CONFIG = {
  REQUIRE_TELEGRAM: false, // Brauzerda test qilish uchun false, botda true qiling
  ALLOWED_ADMIN_TG_IDS: [1],
  WATERMARK_ENABLED: true
};

window.GAME_CONFIG = {
  DEFAULT_CONFIG,
  DEFAULT_PACKAGES,
  DEFAULT_PLAYERS,
  DEFAULT_MESSAGES,
  DEFAULT_BARABAN_PRIZES,
  DEFAULT_YT_POPULAR,
  SECURITY_CONFIG
};
