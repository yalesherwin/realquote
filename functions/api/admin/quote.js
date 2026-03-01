export async function onRequestPost(context) {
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

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse(400, { error: "Invalid JSON body" });
  }

  const id = (body.id || "").trim();
  const quote = (body.quote || "").trim();

  if (!id) {
    return jsonResponse(400, { error: "Missing field: id" });
  }

  // Read existing record
  const raw = await KV.get("req:" + id);
  if (!raw) {
    return jsonResponse(404, { error: "Request not found: " + id });
  }

  let record;
  try {
    record = JSON.parse(raw);
  } catch (e) {
    return jsonResponse(500, { error: "Data parse error" });
  }

  // Update quote and status
  record.quote = quote;
  record.status = quote ? "QUOTED" : "PENDING";
  record.updated_at = new Date().toISOString();

  // Write back
  await KV.put("req:" + id, JSON.stringify(record));

  return jsonResponse(200, { ok: true });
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
