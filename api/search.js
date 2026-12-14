const UNSPLASH_API = "https://api.unsplash.com";
const APP_NAME = "vexora_pins";

function safeText(value, max = 180) {
  return String(value || "").trim().slice(0, max);
}

function mapPhoto(photo) {
  const username = photo.user?.username || "";
  const userUrl = photo.user?.links?.html || (username ? `https://unsplash.com/@${encodeURIComponent(username)}` : "");
  return {
    id: `unsplash-${photo.id}`,
    title: photo.alt_description || photo.description || "Fotografia",
    image: photo.urls?.regular || photo.urls?.full,
    previewImage: photo.urls?.small || photo.urls?.thumb || photo.urls?.regular,
    width: Number(photo.width || 0),
    height: Number(photo.height || 0),
    author: photo.user?.name || username || "Fotógrafo",
    authorHandle: username ? `@${username}` : "",
    authorAvatar: photo.user?.profile_image?.small || "",
    externalUrl: photo.links?.html || "",
    creatorUrl: userUrl ? `${userUrl}?utm_source=${APP_NAME}&utm_medium=referral` : "",
    source: "unsplash",
    license: "Unsplash License",
    description: `Foto por ${photo.user?.name || username || "fotógrafo"} no Unsplash.`,
    color: photo.color || null,
    createdAt: photo.created_at ? new Date(photo.created_at).getTime() : 0,
  };
}

function mapUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name || user.username,
    avatar: user.profile_image?.medium || user.profile_image?.small || "",
    bio: user.bio || "",
    photos: Number(user.total_photos || 0),
    profileUrl: user.links?.html || `https://unsplash.com/@${encodeURIComponent(user.username)}`,
    attributionUrl: `${user.links?.html || `https://unsplash.com/@${encodeURIComponent(user.username)}`}?utm_source=${APP_NAME}&utm_medium=referral`,
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  res.setHeader("Access-Control-Allow-Origin", process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "*");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const query = safeText(req.query?.q, 100);
  const page = Math.max(1, Math.min(10, Number.parseInt(req.query?.page, 10) || 1));
  if (!query || query.length < 2) return res.status(400).json({ error: "Digite pelo menos 2 caracteres." });

  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return res.status(503).json({ configured: false, photos: [], creators: [], error: "Unsplash ainda não foi configurado." });

  const headers = { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" };
  const request = async (path) => {
    const response = await fetch(`${UNSPLASH_API}${path}`, { headers });
    if (!response.ok) throw new Error(`Unsplash respondeu HTTP ${response.status}`);
    return response.json();
  };

  try {
    const compactQuery = query.replace(/^@/, "").replace(/[\\s._-]+/g, "");
    const photoQueries = [...new Set([query, compactQuery].filter(Boolean))];
    const photoDatas = await Promise.all(photoQueries.map((term) => {
      const photoParams = new URLSearchParams({ query: term, page: String(page), per_page: "24", order_by: "relevant", content_filter: "high" });
      return request(`/search/photos?${photoParams.toString()}`);
    }));

    // Pesquisa por criadores usando a forma original e o nome sem espaços.
    const userParams = new URLSearchParams({ query: compactQuery || query, page: "1", per_page: "12" });
    const userData = await request(`/search/users?${userParams.toString()}`);
    const creators = (userData.results || []).map(mapUser);
    const normalized = compactQuery.toLowerCase();
    const exactUsers = (userData.results || []).filter((user) => user.username?.replace(/[\\s._-]+/g, "").toLowerCase() === normalized);
    let creatorPhotos = [];
    if (exactUsers.length) {
      const photoLists = await Promise.allSettled(
        exactUsers.slice(0, 3).map((user) => request(`/users/${encodeURIComponent(user.username)}/photos?page=1&per_page=12&order_by=popular`))
      );
      creatorPhotos = photoLists.flatMap((result) => result.status === "fulfilled" ? result.value.map(mapPhoto) : []);
    }

    const photos = Array.from(new Map(photoDatas.flatMap((data) => data.results || []).map((photo) => [photo.id, photo])).values()).map(mapPhoto);
    return res.status(200).json({
      configured: true,
      photos,
      creators,
      creatorPhotos,
      total: photoDatas.reduce((sum, data) => sum + Number(data.total || 0), 0),
      totalPages: Math.max(0, ...photoDatas.map((data) => Number(data.total_pages || 0))),
      page,
    });
  } catch (error) {
    console.error("Unsplash search error:", error);
    return res.status(502).json({ configured: true, photos: [], creators: [], error: "Não foi possível consultar o Unsplash agora." });
  }
}
