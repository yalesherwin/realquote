export async function onRequestGet(context) {
  const { request, env } = context;
  const KV = env.QUOTES;

  if (!KV) {
    return jsonResponse(500, { error: "KV namespace QUOTES is not bound." });
  }

  // Check admin key
  const ADMIN_KEY = env.ADMIN_KEY;
  if (!ADMIN_KEY) {
    return jsonResponse(500, { error: "ADMIN_KEY environment variable is not set." });
  }

  const url = new URL(request.url);
  const key = url.searchParams.get("key");

  if (!key || key !== ADMIN_KEY) {
    return jsonResponse(401, { error: "Unauthorized. Invalid admin key." });
  }

  // List index keys (prefix = "idx:")
  const listResult = await KV.list({ prefix: "idx:", limit: 200 });
  const keys = listResult.keys || [];

  // Keys are in format: idx:{timestamp}:{uuid}
  // KV list returns keys in lexicographic order
  // Since timestamps are ISO strings, lexicographic = chronological
  // We want newest first, so reverse
  keys.reverse();

  // Take top 50
  const topKeys = keys.slice(0, 50);

  // Fetch all records
  const items = [];
  for (const k of topKeys) {
    // Parse id from key: idx:{timestamp}:{uuid}
    const parts = k.name.split(":");
    // parts[0] = "idx", parts[1] = timestamp, parts[2..] = uuid (uuid contains hyphens, not colons)
    // Format: idx:2025-01-01T00:00:00.000Z:uuid-here
    // The timestamp contains colons too! So we need a smarter parse.
    // Key format: "idx:" + isoTimestamp + ":" + uuid
    // ISO timestamp example: 2025-06-15T10:30:00.000Z
    // UUID example: a1b2c3d4-e5f6-7890-abcd-ef1234567890
    // So after "idx:", we have timestamp:uuid
    // UUID is always 36 chars, so we can extract from the end
    const afterPrefix = k.name.substring(4); // remove "idx:"
    const uuid = afterPrefix.substring(afterPrefix.length - 36);

    const raw = await KV.get("req:" + uuid);
    if (raw) {
      try {
        items.push(JSON.parse(raw));
      } catch (e) {
        // skip broken records
      }
    }
  }

  return jsonResponse(200, { items: items });
}

function jsonResponse(status, data) {
  return new Response(JSON.stringify(data), {
    status: status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*"
    }
  });
}
