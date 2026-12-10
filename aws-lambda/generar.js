const { processPayload } = require("../api/generar.js");

function getCorsHeaders() {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";
  return {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}

exports.handler = async function lambdaHandler(event) {
  const method = event?.requestContext?.http?.method || event?.httpMethod || "POST";
  const headers = getCorsHeaders();

  if (method === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (method !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ ok: false, error: "Método no permitido. Usá POST." })
    };
  }

  let payload;
  try {
    const rawBody = event?.isBase64Encoded
      ? Buffer.from(event.body || "", "base64").toString("utf8")
      : (event?.body || "{}");
    payload = typeof rawBody === "string" ? JSON.parse(rawBody || "{}") : rawBody;
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: "JSON inválido en la solicitud." })
    };
  }

  const result = await processPayload(payload);
  return {
    statusCode: result.statusCode,
    headers,
    body: JSON.stringify(result.body)
  };
};
