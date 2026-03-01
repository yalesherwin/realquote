export async function onRequestGet(context) {
  const { request, env } = context;
  const KV = env.QUOTES;

  if (!KV) {
    return jsonResponse(500, { error: "KV namespace QUOTES is not bound." });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return jsonResponse(400, { error: "Missing parameter: id" });
  }

  const raw = await KV.get("req:" + id);

  if (!raw) {
    return jsonResponse(404, { error: "Request not found. Please check your Request ID." });
  }

  let record;
  try {
    record = JSON.parse(raw);
  } catch (e) {
    return jsonResponse(500, { error: "Data parse error" });
  }

  // Only return safe fields to customer (don't expose internal data)
  return jsonResponse(200, {
    id: record.id,
    status: record.status,
    quote: record.quote || "",
    updated_at: record.updated_at
  });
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
