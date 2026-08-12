export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({
      error: "Missing X post ID"
    });
  }

  // Only allow numeric X post IDs
  if (!/^\d+$/.test(id)) {
    return res.status(400).json({
      error: "Invalid X post ID"
    });
  }

  const token = process.env.X_BEARER_TOKEN;

  if (!token) {
    return res.status(500).json({
      error: "X Bearer Token is not configured"
    });
  }

  try {
    const response = await fetch(
      `https://api.x.com/2/tweets/${id}?tweet.fields=public_metrics`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "X API request failed",
        details: data
      });
    }

    const metrics = data.data?.public_metrics;

    if (!metrics) {
      return res.status(404).json({
        error: "No engagement data found"
      });
    }

    return res.status(200).json({
      id: data.data.id,
      likes: metrics.like_count ?? 0,
      reposts: metrics.retweet_count ?? 0,
      replies: metrics.reply_count ?? 0,
      quotes: metrics.quote_count ?? 0,
      bookmarks: metrics.bookmark_count ?? 0,
      views: metrics.impression_count ?? 0
    });

  } catch (error) {
    console.error("X API error:", error);

    return res.status(500).json({
      error: "Unable to fetch X engagement data"
    });
  }
}