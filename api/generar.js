const semantic = require("../semantic-engine.js");

const DEFAULT_MODEL = "gemini-3-flash-preview";

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    rubroVisible: { type: "STRING" },
    zonaVisible: { type: "STRING" },
    zonaCorta: { type: "STRING" },
    localidadMacro: {
      type: "STRING",
      enum: ["Capital", "Valles", "Ramal", "Quebrada", "Puna", "Jujuy"]
    },
    objetivoLabel: { type: "STRING" },
    diagnosis: { type: "STRING" },
    variants: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          style: { type: "STRING" },
          name: { type: "STRING" },
          subtitle: { type: "STRING" },
          note: { type: "STRING" }
        },
        required: ["style", "name", "subtitle", "note"]
      }
    },
    palette: {
      type: "OBJECT",
      properties: {
        name: { type: "STRING" },
        bg: { type: "STRING" },
        ink: { type: "STRING" },
        accent: { type: "STRING" },
        detail: { type: "STRING" },
        tip: { type: "STRING" }
      },
      required: ["name", "bg", "ink", "accent", "detail", "tip"]
    },
    phraseMain: { type: "STRING" },
    phraseAlt: { type: "STRING" },
    ideas: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          body: { type: "STRING" }
        },
        required: ["title", "body"]
      }
    }
  },
  required: [
    "rubroVisible",
    "zonaVisible",
    "zonaCorta",
    "localidadMacro",
    "objetivoLabel",
    "diagnosis",
    "variants",
    "palette",
    "phraseMain",
    "phraseAlt",
    "ideas"
  ]
};

function isValidHex(hex) {
  return typeof hex === "string" && /^#[0-9a-fA-F]{6}$/.test(hex.trim());
}

function relativeLuminance(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function sanitizePalette(pal, fallbackPal) {
  if (!pal || !isValidHex(pal.bg) || !isValidHex(pal.ink) || !isValidHex(pal.accent) || !isValidHex(pal.detail)) {
    return fallbackPal;
  }
  const bg = pal.bg.trim();
  let ink = pal.ink.trim();
  if (contrastRatio(bg, ink) < 5.2) {
    ink = relativeLuminance(bg) > 0.45 ? "#181412" : "#FAF6EE";
  }
  return {
    id: "ai-custom",
    name: String(pal.name || "Paleta a medida").slice(0, 48),
    bg,
    ink,
    accent: pal.accent.trim(),
    detail: pal.detail.trim(),
    tip: String(pal.tip || fallbackPal.tip).slice(0, 260)
  };
}

function buildSystemInstruction() {
  return [
    "Sos un estratega de marca y asesor comercial experto en ferias, puestos barriales, comercios independientes y oficios de Jujuy, Argentina.",
    "Hablás en español argentino/jujeño cercano, claro, directo y sin humo corporativo ni palabras vacías.",
    "NUNCA uses plantillas genéricas ni frases repetidas. Leé con atención las respuestas de la entrevista del cliente y respondé específicamente a SU producto/oficio, SU diferencial real, SU barrio o feria, SU público y SU objetivo.",
    "Reglas de salida:",
    "- diagnosis: 1 o 2 oraciones precisas demostrando que entendiste exactamente qué hace distinto este cliente, a quién le vende y qué debe destacar su marca.",
    "- variants: exactamente 3 opciones de nombre bien distintas entre sí. Si el camino es 'mejorar-nombre', mantené y elevá el nombre actual en al menos 2 variantes sin borrar su identidad previa. Cada 'note' debe explicar por qué le sirve a ESTE caso puntual.",
    "- palette: 4 colores HEX (#RRGGBB) pensados para leerse en carteles físicos o placas de celular, con altísimo contraste entre 'bg' (fondo) e 'ink' (letra principal).",
    "- phraseMain y phraseAlt: frases cortas (máximo 14 palabras), concretas y memorables que reflejen el diferencial real y la zona.",
    "- ideas: exactamente 4 ideas prácticas aplicables esta semana, redactadas para el rubro, presupuesto y zona real de este cliente (no consejos genéricos de marketing)."
  ].join("\n");
}

function buildUserPrompt(payload) {
  const pathText = payload.path === "mejorar-nombre"
    ? `Mejorar marca existente (nombre actual: "${payload.existingName || "sin especificar"}")`
    : "Crear marca desde cero";

  const transcript = Array.isArray(payload.conversation) && payload.conversation.length
    ? payload.conversation.map((step, i) => `${i + 1}. ${step.question}\n   Respuesta del cliente: ${step.answer}`).join("\n")
    : [
        `1. Qué hace o vende: ${payload.whatYouDo || ""}`,
        `2. Qué lo hace distinto: ${payload.differential || ""}`,
        `3. Dónde labura y a quién le vende: ${payload.customerAndZone || ""}`,
        `4. Qué quiere lograr y estilo: ${payload.goalAndTone || ""}`
      ].join("\n");

  return [
    `Objetivo del flujo: ${pathText}`,
    "",
    "Entrevista con el cliente:",
    transcript,
    "",
    "Devolvé únicamente el JSON completo según el esquema solicitado."
  ].join("\n");
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }
  if (typeof req.body === "string") {
    return JSON.parse(req.body || "{}");
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

async function callGemini(payload) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { ok: false, reason: "missing_api_key" };
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8500);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemInstruction() }] },
        contents: [{ role: "user", parts: [{ text: buildUserPrompt(payload) }] }],
        generationConfig: {
          temperature: 0.85,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA
        }
      })
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      return { ok: false, reason: `gemini_http_${response.status}`, detail: errBody.slice(0, 240) };
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return { ok: false, reason: "empty_gemini_response" };
    }

    const parsed = JSON.parse(rawText);
    const localFallback = semantic.buildDynamicProposal(payload);

    const variants = Array.isArray(parsed.variants) && parsed.variants.length >= 3
      ? parsed.variants.slice(0, 3).map((v) => ({
          style: String(v.style || "Opción"),
          name: String(v.name || localFallback.variants[0].name),
          subtitle: String(v.subtitle || localFallback.rubroVisible),
          note: String(v.note || "")
        }))
      : localFallback.variants;

    const ideas = Array.isArray(parsed.ideas) && parsed.ideas.length >= 4
      ? parsed.ideas.slice(0, 4).map((idea) => ({
          title: String(idea.title || "Idea práctica"),
          body: String(idea.body || "")
        }))
      : localFallback.ideas;

    const validMacros = ["Capital", "Valles", "Ramal", "Quebrada", "Puna", "Jujuy"];
    const macro = validMacros.includes(parsed.localidadMacro)
      ? parsed.localidadMacro
      : localFallback.localidadMacro;

    return {
      ok: true,
      model,
      proposal: {
        rubroVisible: String(parsed.rubroVisible || localFallback.rubroVisible),
        zonaVisible: String(parsed.zonaVisible || localFallback.zonaVisible),
        zonaCorta: String(parsed.zonaCorta || localFallback.zonaCorta),
        localidadMacro: macro,
        objetivoLabel: String(parsed.objetivoLabel || localFallback.objetivoLabel),
        diagnosis: String(parsed.diagnosis || localFallback.diagnosis),
        variants,
        defaultPaletteIdx: 0,
        palette: sanitizePalette(parsed.palette, localFallback.palette),
        phraseMain: String(parsed.phraseMain || localFallback.phraseMain),
        phraseAlt: String(parsed.phraseAlt || localFallback.phraseAlt),
        ideas
      }
    };
  } catch (err) {
    return {
      ok: false,
      reason: err && err.name === "AbortError" ? "gemini_timeout" : "gemini_exception",
      detail: String(err && err.message ? err.message : err)
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: "Método no permitido. Usá POST." }));
    return;
  }

  let payload;
  try {
    payload = await readJsonBody(req);
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: "JSON inválido en la solicitud." }));
    return;
  }

  const hasContent = Boolean(
    String(payload.whatYouDo || "").trim() ||
    (Array.isArray(payload.conversation) && payload.conversation.some((c) => String(c.answer || "").trim()))
  );

  if (!hasContent) {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: "Necesitamos que nos cuentes qué hacés o vendés." }));
    return;
  }

  const aiResult = await callGemini(payload);
  if (aiResult.ok) {
    res.statusCode = 200;
    res.end(JSON.stringify({
      ok: true,
      engine: "gemini",
      model: aiResult.model,
      proposal: aiResult.proposal
    }));
    return;
  }

  const fallbackProposal = semantic.buildDynamicProposal(payload);
  res.statusCode = 200;
  res.end(JSON.stringify({
    ok: true,
    engine: "semantic-local",
    reason: aiResult.reason,
    proposal: fallbackProposal
  }));
};
