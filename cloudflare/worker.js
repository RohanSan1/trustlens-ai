function buildCorsHeaders(origin, allowedOrigin) {
  const resolvedOrigin = allowedOrigin && origin === allowedOrigin ? allowedOrigin : allowedOrigin || "*";

  return {
    "Access-Control-Allow-Origin": resolvedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
    Vary: "Origin",
  };
}

function jsonResponse(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = buildCorsHeaders(origin, env.ALLOWED_ORIGIN);

    if (env.ALLOWED_ORIGIN && origin !== env.ALLOWED_ORIGIN) {
      return jsonResponse({ error: "Origin not allowed" }, 403, headers);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405, headers);
    }

    if (!env.GROQ_API_KEY) {
      return jsonResponse({ error: "Missing GROQ_API_KEY secret" }, 500, headers);
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400, headers);
    }

    const model = body.model || "llama-3.3-70b-versatile";

    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are TrustLens, an explainable consumer safety AI. Return concise JSON with keys verdict, explanation, actions, safeReply.",
          },
          {
            role: "user",
            content: JSON.stringify({
              content: body.content,
              heuristics: body.heuristics,
              instruction:
                "Assess scam risk for a general audience. Be practical and plain-spoken. Output JSON only.",
            }),
          },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!groqResponse.ok) {
      const detail = await groqResponse.text();
      return jsonResponse(
        {
          error: "Groq request failed",
          status: groqResponse.status,
          detail: detail.slice(0, 500),
        },
        502,
        headers
      );
    }

    const payload = await groqResponse.json();
    const rawResult = payload.choices?.[0]?.message?.content || "{}";

    try {
      const result = JSON.parse(rawResult);
      return jsonResponse(result, 200, headers);
    } catch {
      return jsonResponse(
        {
          error: "Groq returned invalid JSON",
          detail: rawResult,
        },
        502,
        headers
      );
    }
  },
};
