/* Shisha O'yini — Toza konfiguratsiya fayli (game.config.js) */
window.GAME_CONFIG = {
  gameTitle: "Shisha O'yini",
  adminId: 1,
  adminUsername: "jm_admin1",
  moderUsername: "jm_admin2",
  pinHash: "3d979ec58be0441c06073cf8cfd4049c0806affe67fc30a732743138ab76534e",
  twoHourReward: 500,
  fridayReward: 2500,
  fridayStartHour: 8,
  fridayEndHour: 22,
  dailyLeagueReward: 500,
  vip7Price: "25 000 so'm",
  vip30Price: "70 000 so'm",
  spinExchangePack: 20,
  spinExchangeCost: 100,
  uxajLockPrice: 30,
  kissLockPrice: 25,
  packages: [
    { id: "pkg_100k", bon: 100000, bonus: 20000, price: "100 000 so'm", featured: true },
    { id: "pkg_50k",  bon: 50000,  bonus: 10000, price: "50 000 so'm",  featured: false },
    { id: "pkg_30k",  bon: 30000,  bonus: 6000,  price: "30 000 so'm",  featured: false },
    { id: "pkg_15k",  bon: 15000,  bonus: 4000,  price: "15 000 so'm",  featured: false },
    { id: "pkg_10k",  bon: 10000,  bonus: 2000,  price: "10 000 so'm",  featured: false },
    { id: "pkg_5k",   bon: 5000,   bonus: 500,   price: "5 000 so'm",   featured: false },
    { id: "pkg_2k",   bon: 2000,   bonus: 500,   price: "2 000 so'm",   featured: false }
  ],
  ytTracks: [
    { id: "t1", title: "Yulduz Usmonova — Sog'indingmi?", url: "", notes: [392, 440, 494, 523, 494, 440, 392, 330] },
    { id: "t2", title: "Kechki kuy (Demo)", url: "", notes: [523, 587, 659, 784, 659, 587, 523, 440] },
    { id: "t3", title: "Raqs ritmi (Demo)", url: "", notes: [330, 392, 440, 392, 494, 440, 392, 294] }
  ],
  supabase: {
    url: "https://YOUR_PROJECT.supabase.co",
    anonKey: "YOUR_SUPABASE_ANON_KEY"
  }
};
