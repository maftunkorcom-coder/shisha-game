// Vercel Serverless Function — api/yt-search.js ga joylashtiring
// Vercel -> Settings -> Environment Variables -> YT_API_KEY ga YouTube Data API v3 kalitingizni qo'shing.

const CACHE = new Map();
const CACHE_TTL_MS = 30 * 60 * 1000;

function parseIsoDuration(iso) {
  const m = String(iso || "").match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!m) return "YT";
  const total =
    Number(m[1] || 0) * 86400 +
    Number(m[2] || 0) * 3600 +
    Number(m[3] || 0) * 60 +
    Number(m[4] || 0);
  if (total <= 0) return "YT";
  const h = Math.floor(total / 3600);
  const min = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(min)}:${pad(sec)}` : `${pad(min)}:${pad(sec)}`;
}

function decodeHtmlEntities(str) {
  return String(str == null ? "" : str)
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
      const code = parseInt(h, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Faqat GET ruxsat etilgan" });
  }

  const apiKey = String(process.env.YT_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(500).json({
      code: "MISSING_KEY",
      error: "Vercel Environment Variables ichida YT_API_KEY sozlanmagan"
    });
  }

  const rawQ = Array.isArray(req.query && req.query.q) ? req.query.q[0] : (req.query && req.query.q);
  const rawToken = Array.isArray(req.query && req.query.pageToken) ? req.query.pageToken[0] : (req.query && req.query.pageToken);
  const q = String(rawQ || "").trim().slice(0, 120);
  const limit = Math.min(25, Math.max(1, Number(req.query && req.query.limit) || 15));
  const pageToken = String(rawToken || "").trim().slice(0, 200);

  if (!q) {
    return res.status(200).json({ items: [], nextPageToken: "" });
  }

  const cacheKey = `${q.toLowerCase()}|${limit}|${pageToken}`;
  const hit = CACHE.get(cacheKey);
  if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
    res.setHeader("X-Cache", "HIT");
    return res.status(200).json(hit.payload);
  }

  try {
    const params = new URLSearchParams({
      part: "snippet",
      type: "video",
      videoEmbeddable: "true",
      maxResults: String(limit),
      q,
      key: apiKey
    });
    if (pageToken) params.set("pageToken", pageToken);

    const searchRes = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`);
    const searchData = await searchRes.json();

    if (!searchRes.ok) {
      const apiErr = searchData && searchData.error && searchData.error.errors && searchData.error.errors[0];
      const reason = (apiErr && apiErr.reason) || `HTTP_${searchRes.status}`;
      const msg = reason === "quotaExceeded"
        ? "YouTube API kunlik limiti tugagan"
        : (searchData && searchData.error && searchData.error.message) || reason;
      return res.status(searchRes.status).json({ code: reason, error: msg });
    }

    const rawItems = Array.isArray(searchData.items) ? searchData.items : [];
    const items = rawItems
      .map((it) => {
        const id = it && it.id && it.id.videoId ? String(it.id.videoId) : "";
        if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
        return {
          id,
          title: (it.snippet && it.snippet.title) ? decodeHtmlEntities(it.snippet.title).trim() : `YouTube video (${id})`,
          author: (it.snippet && it.snippet.channelTitle) ? decodeHtmlEntities(it.snippet.channelTitle).trim() : "",
          duration: "YT"
        };
      })
      .filter(Boolean);

    if (items.length) {
      try {
        const detailParams = new URLSearchParams({
          part: "contentDetails",
          id: items.map((x) => x.id).join(","),
          key: apiKey
        });
        const dRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?${detailParams.toString()}`);
        if (dRes.ok) {
          const dData = await dRes.json();
          const map = new Map();
          (dData.items || []).forEach((v) => {
            if (v && v.id && v.contentDetails && v.contentDetails.duration) {
              map.set(v.id, parseIsoDuration(v.contentDetails.duration));
            }
          });
          items.forEach((x) => {
            if (map.has(x.id)) x.duration = map.get(x.id);
          });
        }
      } catch (_) {}
    }

    const payload = {
      items,
      nextPageToken: searchData.nextPageToken ? String(searchData.nextPageToken) : ""
    };

    CACHE.set(cacheKey, { ts: Date.now(), payload });
    if (CACHE.size > 300) {
      const oldestKey = CACHE.keys().next().value;
      CACHE.delete(oldestKey);
    }

    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=3600");
    return res.status(200).json(payload);
  } catch (err) {
    return res.status(500).json({ code: "SERVER_ERROR", error: String(err && err.message || err) });
  }
}
