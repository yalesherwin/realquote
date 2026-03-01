export async function onRequestPost(context) {
  const { request, env } = context;
  const KV = env.QUOTES;

  // Check KV binding
  if (!KV) {
    return jsonResponse(500, { error: "KV namespace QUOTES is not bound. Please configure it in Cloudflare Pages settings." });
  }

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse(400, { error: "Invalid JSON body" });
  }

  const product = (body.product || "").trim();
  const whatsapp = (body.whatsapp || "").trim();

  if (!product) {
    return jsonResponse(400, { error: "Product type is required" });
  }
  if (!whatsapp) {
    return jsonResponse(400, { error: "WhatsApp number is required" });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const record = {
    id: id,
    status: "PENDING",
    quote: "",
    product: product,
    dest: (body.dest || "").trim(),
    thickness: (body.thickness || "").trim(),
    width: (body.width || "").trim(),
    qty: (body.qty || "").trim(),
    whatsapp: whatsapp,
    note: (body.note || "").trim(),
    ua: request.headers.get("User-Agent") || "",
    created_at: now,
    updated_at: now
  };

  // Save record
  await KV.put("req:" + id, JSON.stringify(record));

  // Save index for listing (sorted by time)
  await KV.put("idx:" + now + ":" + id, "1");

  return jsonResponse(200, { id: id });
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
