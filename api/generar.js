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
    diagnosisStructured: {
      type: "OBJECT",
      properties: {
        resumenEjecutivo: { type: "STRING" },
        loQueEstasPerdiendo: { type: "STRING" },
        oportunidadReal: { type: "STRING" }
      },
      required: ["resumenEjecutivo", "loQueEstasPerdiendo", "oportunidadReal"]
    },
    offerStrategy: {
      type: "OBJECT",
      properties: {
        ganchoEntrada: { type: "STRING" },
        comboMargen: { type: "STRING" },
        defensaPrecio: { type: "STRING" }
      },
      required: ["ganchoEntrada", "comboMargen", "defensaPrecio"]
    },
    readyTexts: {
      type: "OBJECT",
      properties: {
        cartelFisico: { type: "STRING" },
        bioRedes: { type: "STRING" },
        mensajeVenta: { type: "STRING" }
      },
      required: ["cartelFisico", "bioRedes", "mensajeVenta"]
    },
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
    actionPlan7Days: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          day: { type: "STRING" },
          title: { type: "STRING" },
          body: { type: "STRING" }
        },
        required: ["day", "title", "body"]
      }
    }
  },
  required: [
    "rubroVisible",
    "zonaVisible",
    "zonaCorta",
    "localidadMacro",
    "objetivoLabel",
    "diagnosisStructured",
    "offerStrategy",
    "readyTexts",
    "variants",
    "palette",
    "phraseMain",
    "phraseAlt",
    "actionPlan7Days"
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
    "Sos un consultor comercial senior y estratega de marca especializado en emprendedores, feriantes, comercios barriales y oficios de Jujuy, Argentina.",
    "Hablás en español argentino/jujeño claro, directo, práctico y sin humo ni frases motivacionales vacías.",
    "REGLA CRÍTICA: NUNCA repitas ni parafrasees literalmente lo que dijo el cliente como si eso fuera un análisis. Tu trabajo es PENSAR POR EL CLIENTE y darle criterio comercial que él todavía no ve: qué plata está dejando sobre la mesa, cómo armar combos/ofertas para subir el ticket promedio, cómo defender su precio frente a la competencia y qué textos exactos usar hoy.",
    "Reglas de salida:",
    "- diagnosisStructured:",
    "  * resumenEjecutivo: análisis real del comportamiento del comprador en su rubro y zona de Jujuy (qué decide la compra realmente).",
    "  * loQueEstasPerdiendo: diagnóstico honesto del error o cuello de botella que hoy le hace perder ventas o margen según su canal, precio y traba declarada.",
    "  * oportunidadReal: palanca comercial concreta que puede capturar esta semana sin gastar de más.",
    "- offerStrategy:",
    "  * ganchoEntrada: producto/servicio puerta de entrada con formato claro (y usando su referencia de precio si la dio) para destrabar primeros compradores.",
    "  * comboMargen: estrategia específica de paquete/combo/adicional para subir el ticket promedio sin regalar trabajo.",
    "  * defensaPrecio: respuesta textual lista para usar cuando un cliente le dice 'está caro' o pide rebaja.",
    "- readyTexts:",
    "  * cartelFisico: estructura exacta en 3 líneas separadas por salto de línea (1) Arriba grande, 2) Centro qué hace + diferencial, 3) Abajo gancho/pago/llamado).",
    "  * bioRedes: texto listo para pegar en WhatsApp Business / Instagram / Facebook.",
    "  * mensajeVenta: guion listo para responder consultas por WhatsApp o publicar en grupos barriales con cierre hacia pedido.",
    "- variants: exactamente 3 nombres comerciales creativos y memorables (no pegues palabras sueltas robóticas). Si el flujo es 'mejorar-nombre', elevá su nombre actual en al menos 2 variantes.",
    "- palette: 4 colores HEX (#RRGGBB) con altísimo contraste entre 'bg' e 'ink'.",
    "- phraseMain y phraseAlt: máximo 14 palabras, con gancho comercial real (no un resumen literal).",
    "- actionPlan7Days: exactamente 4 pasos ordenados ('Día 1 · ...', 'Días 2 y 3 · ...', 'Días 4 y 5 · ...', 'Días 6 y 7 · ...') accionables esta semana según su canal y rubro."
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
        `2. Qué lo diferencia: ${payload.differential || ""}`,
        `3. Dónde labura y a quién le vende: ${payload.customerAndZone || ""}`,
        `4. Cómo vende hoy y precios/cobro: ${payload.salesAndPricing || ""}`,
        `5. Qué lo frena o le hace perder ventas: ${payload.painPoint || ""}`,
        `6. Qué quiere lograr y estilo: ${payload.goalAndTone || ""}`
      ].join("\n");

  return [
    `Objetivo del flujo: ${pathText}`,
    "",
    "Entrevista con el cliente:",
    transcript,
    "",
    "Devolvé únicamente el JSON completo según el esquema solicitado, aportando análisis comercial profundo y aplicable."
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
  const timeoutId = setTimeout(() => controller.abort(), 9500);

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

    const actionPlan7Days = Array.isArray(parsed.actionPlan7Days) && parsed.actionPlan7Days.length >= 4
      ? parsed.actionPlan7Days.slice(0, 4).map((step, i) => ({
          day: String(step.day || localFallback.actionPlan7Days[i].day),
          title: String(step.title || localFallback.actionPlan7Days[i].title),
          body: String(step.body || localFallback.actionPlan7Days[i].body)
        }))
      : localFallback.actionPlan7Days;

    const diagObj = parsed.diagnosisStructured && typeof parsed.diagnosisStructured === "object"
      ? {
          resumenEjecutivo: String(parsed.diagnosisStructured.resumenEjecutivo || localFallback.diagnosisStructured.resumenEjecutivo),
          loQueEstasPerdiendo: String(parsed.diagnosisStructured.loQueEstasPerdiendo || localFallback.diagnosisStructured.loQueEstasPerdiendo),
          oportunidadReal: String(parsed.diagnosisStructured.oportunidadReal || localFallback.diagnosisStructured.oportunidadReal)
        }
      : localFallback.diagnosisStructured;

    const offerObj = parsed.offerStrategy && typeof parsed.offerStrategy === "object"
      ? {
          ganchoEntrada: String(parsed.offerStrategy.ganchoEntrada || localFallback.offerStrategy.ganchoEntrada),
          comboMargen: String(parsed.offerStrategy.comboMargen || localFallback.offerStrategy.comboMargen),
          defensaPrecio: String(parsed.offerStrategy.defensaPrecio || localFallback.offerStrategy.defensaPrecio)
        }
      : localFallback.offerStrategy;

    const readyObj = parsed.readyTexts && typeof parsed.readyTexts === "object"
      ? {
          cartelFisico: String(parsed.readyTexts.cartelFisico || localFallback.readyTexts.cartelFisico),
          bioRedes: String(parsed.readyTexts.bioRedes || localFallback.readyTexts.bioRedes),
          mensajeVenta: String(parsed.readyTexts.mensajeVenta || localFallback.readyTexts.mensajeVenta)
        }
      : localFallback.readyTexts;

    const validMacros = ["Capital", "Valles", "Ramal", "Quebrada", "Puna", "Jujuy"];
    const macro = validMacros.includes(parsed.localidadMacro)
      ? parsed.localidadMacro
      : localFallback.localidadMacro;

    return {
      ok: true,
      model,
      proposal: {
        rubroVisible: String(parsed.rubroVisible || localFallback.rubroVisible),
        verticalId: localFallback.verticalId,
        frictionId: localFallback.frictionId,
        channelLabel: localFallback.channelLabel,
        zonaVisible: String(parsed.zonaVisible || localFallback.zonaVisible),
        zonaCorta: String(parsed.zonaCorta || localFallback.zonaCorta),
        localidadMacro: macro,
        objetivoLabel: String(parsed.objetivoLabel || localFallback.objetivoLabel),
        diagnosis: `${diagObj.resumenEjecutivo} ${diagObj.loQueEstasPerdiendo} ${diagObj.oportunidadReal}`,
        diagnosisStructured: diagObj,
        offerStrategy: offerObj,
        readyTexts: readyObj,
        actionPlan7Days,
        variants,
        defaultPaletteIdx: 0,
        palette: sanitizePalette(parsed.palette, localFallback.palette),
        phraseMain: String(parsed.phraseMain || localFallback.phraseMain),
        phraseAlt: String(parsed.phraseAlt || localFallback.phraseAlt),
        ideas: actionPlan7Days.map((s) => ({ title: `${s.day}: ${s.title}`, body: s.body }))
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

async function processPayload(payload) {
  const hasContent = Boolean(
    String(payload.whatYouDo || "").trim() ||
    (Array.isArray(payload.conversation) && payload.conversation.some((c) => String(c.answer || "").trim()))
  );

  if (!hasContent) {
    return {
      statusCode: 400,
      body: { ok: false, error: "Necesitamos que nos cuentes qué hacés o vendés." }
    };
  }

  const aiResult = await callGemini(payload);
  if (aiResult.ok) {
    return {
      statusCode: 200,
      body: {
        ok: true,
        engine: "gemini",
        model: aiResult.model,
        proposal: aiResult.proposal
      }
    };
  }

  const fallbackProposal = semantic.buildDynamicProposal(payload);
  return {
    statusCode: 200,
    body: {
      ok: true,
      engine: "semantic-local",
      reason: aiResult.reason,
      proposal: fallbackProposal
    }
  };
}

async function vercelHandler(req, res) {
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

  const result = await processPayload(payload);
  res.statusCode = result.statusCode;
  res.end(JSON.stringify(result.body));
}

vercelHandler.processPayload = processPayload;
module.exports = vercelHandler;
