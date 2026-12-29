export default async function handler(req, res) {
  const token = process.env.VIMEO_ACCESS_TOKEN;

  if (!token) {
    return res.status(503).json({
      error: "Vimeo aún no está configurado."
    });
  }

  try {
    let nextUrl =
      "https://api.vimeo.com/me/videos?per_page=100&sort=date&direction=desc";

    const videos = [];

    while (nextUrl) {
      const response = await fetch(nextUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.vimeo.*+json;version=3.4"
        }
      });

      if (!response.ok) {
        return res.status(502).json({
          error: "Vimeo no ha devuelto correctamente los vídeos."
        });
      }

      const data = await response.json();

      const pageVideos = (data.data || []).map(v => ({
        title: v.name || "Untitled",
        url: v.link,
        thumbnail: (v.pictures?.sizes || []).slice(-1)[0]?.link || "",
        width: Number(v.width) || 16,
        height: Number(v.height) || 9
      })).filter(v => v.url);

      videos.push(...pageVideos);

      nextUrl = data.paging?.next
        ? new URL(data.paging.next, "https://api.vimeo.com").toString()
        : null;
    }

    res.setHeader(
      "Cache-Control",
      "s-maxage=300, stale-while-revalidate=600"
    );

    return res.status(200).json(videos);

  } catch (error) {
    return res.status(500).json({
      error: "Error consultando Vimeo."
    });
  }
}
