(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.HorizonteSemantic = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const PALETAS = [
    {
      id: "cardon-terracota",
      name: "Cardón y Terracota",
      bg: "#F4ECE1",
      ink: "#1B1613",
      accent: "#C84B24",
      detail: "#2E5A44",
      tip: "Fondo claro tipo papel que se lee desde lejos bajo sol o lona, con rojo teja jujeño para el nombre y verde cardón para precios o promos."
    },
    {
      id: "noche-feria",
      name: "Noche de Feria",
      bg: "#181412",
      ink: "#FAF6EE",
      accent: "#F28B30",
      detail: "#E5C158",
      tip: "Fondo carbón mate que hace resaltar fotos de producto o trabajo real; usá el naranja solo en el precio, el nombre o el llamado a pedir."
    },
    {
      id: "cerro-cobalto",
      name: "Cerro y Cobalto",
      bg: "#EFECE6",
      ink: "#142038",
      accent: "#1F57D6",
      detail: "#D96B27",
      tip: "Transmite orden, cumplimiento y confianza técnica al instante: ideal para oficios, servicios a domicilio o rubros donde el cliente busca seguridad."
    },
    {
      id: "yunga-fresca",
      name: "Yunga Fresca",
      bg: "#13261E",
      ink: "#F4F5EE",
      accent: "#9AE66E",
      detail: "#F2C94C",
      tip: "Verde profundo con acento fresco que comunica producto del día, natural o recién elaborado sin perder contraste."
    },
    {
      id: "sol-puna",
      name: "Sol de Puna",
      bg: "#F8EED8",
      ink: "#221810",
      accent: "#B8332A",
      detail: "#D98A16",
      tip: "Cálida y visible a distancia entre muchos puestos juntos: atrapa la mirada rápido sin perder calidez artesanal."
    }
  ];

  const ZONE_RULES = [
    { re: /\b(perico|feria de perico|ciudad perico)\b/i, macro: "Valles", tag: "Perico" },
    { re: /\b(alto comedero|comedero)\b/i, macro: "Capital", tag: "Alto Comedero" },
    { re: /\b(san salvador|gorriti|cuyaya|chijra|los perales|huaico|malvinas|centro|mariano moreno|almirante brown|coronel arias)\b/i, macro: "Capital", tag: "San Salvador" },
    { re: /\b(palpal[aá]|rio blanco)\b/i, macro: "Valles", tag: "Palpalá" },
    { re: /\b(monterrico|el carmen|san antonio|pampa blanca|aguas calientes)\b/i, macro: "Valles", tag: "Valles" },
    { re: /\b(san pedro|la esperanza)\b/i, macro: "Ramal", tag: "San Pedro" },
    { re: /\b(libertador|ledesma|calilegua|fraile pintado|yuto|caimancito)\b/i, macro: "Ramal", tag: "Ramal" },
    { re: /\b(tilcara|humahuaca|purmamarca|maimar[aá]|volc[aá]n|tumbaya|quebrada)\b/i, macro: "Quebrada", tag: "Quebrada" },
    { re: /\b(la quiaca|abra pampa|puna|susques|rinconada)\b/i, macro: "Puna", tag: "Puna" }
  ];

  const STOPWORDS = new Set([
    "a", "al", "algo", "ante", "asi", "así", "aun", "aunque", "bajo", "bastante", "bien",
    "cada", "casi", "como", "con", "contra", "cual", "cuando", "de", "del", "desde", "donde",
    "dos", "el", "ella", "ellas", "ellos", "en", "entre", "era", "es", "esa", "esas", "ese",
    "esos", "esta", "estas", "este", "esto", "estos", "estoy", "forma", "gente", "hace",
    "hacemos", "hacer", "hago", "hasta", "hay", "hoy", "la", "las", "le", "les", "lo", "los",
    "mas", "más", "me", "mi", "mis", "mismo", "mucho", "muy", "nada", "ni", "no", "nos",
    "nuestro", "nuestra", "o", "ofrecemos", "ofrezco", "para", "pero", "personas", "poco",
    "por", "porque", "preparo", "producto", "productos", "puesto", "que", "qué", "quien",
    "realizo", "se", "sea", "segun", "según", "ser", "servicio", "servicios", "si", "sí",
    "siempre", "sin", "sobre", "somos", "soy", "su", "sus", "tambien", "también", "tan",
    "tengo", "tener", "trabajo", "trabajamos", "todo", "todos", "tu", "tus", "un", "una",
    "unas", "uno", "unos", "va", "vamos", "varios", "vender", "vendo", "vendemos", "venta",
    "ventas", "voy", "y", "ya", "yo", "zona", "barrio", "feria", "jujuy"
  ]);

  function cleanSpaces(str) {
    return String(str || "").replace(/\s+/g, " ").trim();
  }

  function titleCase(str) {
    const cleaned = cleanSpaces(str);
    if (!cleaned) return "";
    return cleaned
      .split(" ")
      .map((w, idx) => {
        const lower = w.toLowerCase();
        if (idx > 0 && ["de", "del", "la", "las", "el", "los", "y", "en", "al", "con", "sin"].includes(lower)) {
          return lower;
        }
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      })
      .join(" ");
  }

  function lowerFirst(str) {
    const s = cleanSpaces(str);
    if (!s) return "";
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  function extractKeywords(text, limit = 6) {
    const normalized = String(text || "")
      .replace(/[.,;:!?()"'“”/\\\-–—]+/g, " ")
      .split(/\s+/)
      .map((w) => w.trim())
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w.toLowerCase()));
    const seen = new Set();
    const result = [];
    for (const word of normalized) {
      const key = word.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(word);
      }
      if (result.length >= limit) break;
    }
    return result;
  }

  function detectZone(customerAndZone) {
    const raw = cleanSpaces(customerAndZone);
    let matchedRule = null;
    for (const rule of ZONE_RULES) {
      const m = raw.match(rule.re);
      if (m) {
        matchedRule = { rule, exactMatch: titleCase(m[0]) };
        break;
      }
    }

    // Extract a specific place phrase while avoiding trailing articles or weekday clauses
    const placeMatch = raw.match(/\b(?:feria|b°|barrio|zona|calle|mercado|galer[ií]a|ruta)\s+(?:de\s+|del\s+|la\s+|el\s+)?[a-záéíóúñ0-9]+(?:\s+[a-záéíóúñ0-9]+)?/i);
    let cleanedPlace = placeMatch ? cleanSpaces(placeMatch[0]) : "";
    cleanedPlace = cleanedPlace.replace(/\s+(?:los|las|el|la|de|del|en|con|para|por|y|a|todos|cada)$/i, "").trim();

    let zonaCorta = "Jujuy";
    let zonaVisible = "Jujuy";
    let macro = "Jujuy";

    if (matchedRule) {
      macro = matchedRule.rule.macro;
      zonaCorta = cleanedPlace ? titleCase(cleanedPlace) : matchedRule.exactMatch;
      zonaVisible = cleanedPlace && !cleanedPlace.toLowerCase().includes(matchedRule.rule.tag.toLowerCase())
        ? `${titleCase(cleanedPlace)} (${matchedRule.rule.tag})`
        : zonaCorta;
    } else if (cleanedPlace) {
      zonaCorta = titleCase(cleanedPlace);
      zonaVisible = zonaCorta;
    } else if (raw) {
      const words = extractKeywords(raw, 2);
      if (words.length) {
        zonaCorta = titleCase(words[0]);
        zonaVisible = zonaCorta;
      }
    }

    return { zonaCorta, zonaVisible, macro };
  }

  function detectMoodAndPalette(fullText) {
    const t = fullText.toLowerCase();
    if (/(repar|taller|flete|herrer|plomer|electric|celu|comput|moto|auto|pintur|obra|t[eé]cnic|servicio|arreglo)/.test(t)) {
      return { idx: 2, mood: "prolijo y técnico" };
    }
    if (/(verdura|fruta|org[aá]nic|huerta|quinta|natural|sin tacc|veggie|ensalada|campo|fresc|yerba|miel|yuyo)/.test(t)) {
      return { idx: 3, mood: "fresco y natural" };
    }
    if (/(ropa|indumentaria|calzado|zapatilla|barber|peluquer|u[nñ]as|est[eé]tica|noche|trago|burger|hamburguesa|urban)/.test(t)) {
      return { idx: 1, mood: "urbano y llamativo" };
    }
    if (/(telar|artesan|cer[aá]mica|tejido|cuero|regional|dulce|pan|torta|pastel|boller|chipa|humita|tamal)/.test(t)) {
      return { idx: 4, mood: "cálido y artesanal" };
    }
    return { idx: 0, mood: "cercano y bien visible" };
  }

  function detectGoal(goalAndTone) {
    const t = String(goalAndTone || "").toLowerCase();
    if (/(facebook|instagram|whatsapp|redes|estado|publicar|online|pedido)/.test(t)) {
      return { id: "redes", label: "Vender más por WhatsApp y redes" };
    }
    if (/(cobrar|prolijo|serio|confianza|presupuesto|profesional|precio justo)/.test(t)) {
      return { id: "confianza", label: "Transmitir prolijidad y cobrar mejor" };
    }
    if (/(diferenciar|competencia|destacar|volver|fidelizar|cliente fijo)/.test(t)) {
      return { id: "diferenciar", label: "Diferenciarse y fidelizar clientes" };
    }
    return { id: "atraer", label: "Llamar la atención y vender más rápido" };
  }

  function pickAudiencePhrase(customerAndZone) {
    const raw = cleanSpaces(customerAndZone);
    if (!raw) return "tus vecinos y clientes de la zona";
    const m = raw.match(/\b(?:para|a)\s+([^,.]+)/i);
    if (m && m[1]) return cleanSpaces(m[1]).slice(0, 60);
    if (/(turista|viajer)/i.test(raw)) return "quienes visitan y recorren la zona";
    if (/(familia|casa|hogar)/i.test(raw)) return "las familias del barrio";
    if (/(trabajador|oficina|paso|colegio|estudiant)/i.test(raw)) return "quienes pasan apurados todos los días";
    return "los vecinos y compradores de tu zona";
  }

  function cleanCoreSubject(whatYouDo) {
    let s = cleanSpaces(whatYouDo);
    s = s.replace(/^(?:yo\s+)?(?:hago|vendo|vendemos|hacemos|ofrezco|ofrecemos|tengo|preparo|preparamos|realizo|reparo|soy)\s+/i, "");
    s = s.replace(/[.,;]+$/, "");
    if (!s) return "Emprendimiento Jujeño";
    if (s.length > 48) {
      const cut = s.slice(0, 48);
      const lastSpace = cut.lastIndexOf(" ");
      s = lastSpace > 18 ? cut.slice(0, lastSpace) : cut;
    }
    return titleCase(s);
  }

  function buildDynamicProposal(input) {
    const path = input.path === "mejorar-nombre" ? "mejorar-nombre" : "desde-cero";
    const existingName = titleCase(input.existingName || "");
    const whatYouDo = cleanSpaces(input.whatYouDo || "");
    const differential = cleanSpaces(input.differential || "");
    const customerAndZone = cleanSpaces(input.customerAndZone || "");
    const goalAndTone = cleanSpaces(input.goalAndTone || "");

    const combined = `${existingName} ${whatYouDo} ${differential} ${customerAndZone} ${goalAndTone}`;
    const subjectFull = cleanCoreSubject(whatYouDo);
    const whatKeys = extractKeywords(whatYouDo, 4);
    const diffKeys = extractKeywords(differential, 4);
    const zone = detectZone(customerAndZone);
    const moodInfo = detectMoodAndPalette(combined);
    const goal = detectGoal(goalAndTone);
    const audience = pickAudiencePhrase(customerAndZone);

    const k1 = titleCase(whatKeys[0] || subjectFull.split(" ")[0] || "Horizonte");
    const k2 = titleCase(whatKeys[1] || diffKeys[0] || "Jujuy");
    const d1 = titleCase(diffKeys[0] || "Real");
    const d2 = titleCase(diffKeys[1] || diffKeys[0] || "Directo");

    const subjectLower = subjectFull.toLowerCase();
    let variants = [];
    if (path === "mejorar-nombre" && existingName) {
      const shortBase = existingName.split(" ").slice(0, 2).join(" ");
      variants = [
        {
          style: "Nombre + oficio claro",
          name: existingName,
          subtitle: `${subjectFull} · ${zone.zonaCorta}`,
          note: `Conserva el nombre con el que ya te ubican ("${existingName}"), pero agrega exactamente qué hacés (${subjectLower}) para que quien no te conoce entienda en 2 segundos.`
        },
        {
          style: "Con ancla territorial",
          name: existingName.toLowerCase().includes(zone.zonaCorta.toLowerCase())
            ? `${existingName} · ${d1}`
            : `${existingName} · ${zone.zonaCorta}`,
          subtitle: `${d1} y trato directo`,
          note: `Suma "${zone.zonaCorta}" al nombre para generar confianza inmediata en búsquedas de barrio y grupos locales.`
        },
        {
          style: "Sello corto para sticker",
          name: `${shortBase} · ${k1}`,
          subtitle: `${subjectFull} en ${zone.zonaCorta}`,
          note: "Versión compacta y memorable para avatar de WhatsApp, bolsitas, sellos o imanes de heladera."
        }
      ];
    } else {
      const anchorWord = whatKeys.length >= 3 ? titleCase(whatKeys[2]) : d1;
      const opt1 = anchorWord.toLowerCase() === k1.toLowerCase()
        ? `${k1} ${zone.zonaCorta}`
        : `${k1} del ${anchorWord}`;
      const zoneJoin = /^(feria|barrio|b°|zona)\b/i.test(zone.zonaCorta)
        ? `${k1} · ${zone.zonaCorta}`
        : `${k1} de ${zone.zonaCorta}`;
      const opt3 = whatKeys.length >= 2 && k2.toLowerCase() !== k1.toLowerCase()
        ? `${k1} ${k2}`
        : `Taller ${k1} · ${d2}`;
      variants = [
        {
          style: "Con tu diferencial al frente",
          name: opt1,
          subtitle: `${subjectFull} · ${zone.zonaCorta}`,
          note: `Toma el corazón de lo que hacés ("${k1}") y lo une a tu rasgo distintivo ("${anchorWord}") para que suene propio y no genérico.`
        },
        {
          style: "Raíz de zona",
          name: zoneJoin,
          subtitle: `${subjectFull} para ${audience}`,
          note: `Ancla tu propuesta en ${zone.zonaCorta}, clave para que te recomienden de boca en boca y te ubiquen rápido en redes.`
        },
        {
          style: "Corto y con carácter",
          name: opt3,
          subtitle: `${d1} · ${zone.zonaCorta}`,
          note: "Nombre breve de dos golpes de voz, ideal para leerse grande en un cartel o placa de celular."
        }
      ];
    }

    const diffText = differential
      ? lowerFirst(differential.replace(/\.+$/, ""))
      : `atención directa y calidad cuidada`;

    const diagnosis = `Entendimos tu foco: ofrecés ${subjectLower} en ${zone.zonaCorta} para ${audience}, y tu ventaja real está en ${diffText}. La marca tiene que poner ese diferencial en primer plano para ${lowerFirst(goal.label)}.`;

    const phraseMain = differential
      ? `${subjectFull} en ${zone.zonaCorta}: ${diffText}.`
      : `${subjectFull} en ${zone.zonaCorta}, hecho a medida para ${audience}.`;

    const phraseAlt = `Directo en ${zone.zonaCorta} · ${subjectFull} con sello propio.`;

    const pal = PALETAS[moodInfo.idx];
    const customPalette = {
      ...pal,
      tip: `${pal.tip} Aplicado a ${subjectLower}, te ayuda a proyectar un estilo ${moodInfo.mood} en ${zone.zonaCorta}.`
    };

    const ideas = [
      {
        title: `Poné "${d1}" en el centro del cartel`,
        body: `No pongas solo "${subjectLower}". Escribí en grande tu diferencial real ("${differential || subjectFull}") arriba del precio: eso responde por qué elegirte a vos y no al de al lado en ${zone.zonaCorta}.`
      },
      {
        title: `Oferta de entrada pensada para ${audience}`,
        body: `Armá una opción clara de primer contacto (combo, promo inicial o servicio diagnóstico cerrado) pensada específicamente para ${audience} en ${zone.zonaCorta}, con precio visible sin tener que preguntar.`
      },
      {
        title: `Prueba real de tu trabajo cada semana`,
        body: `Mostrá 1 foto o video corto con luz natural de cómo preparás o entregás "${subjectLower}" (resaltando ${diffText}) en tus estados de WhatsApp y grupos de ${zone.zonaCorta}.`
      },
      {
        title: `Acción directa para ${lowerFirst(goal.label)}`,
        body: goal.id === "redes"
          ? `Publicá con tus mismos 2 colores (${pal.bg} y ${pal.accent}) indicando qué es "${subjectLower}", cuánto sale y por qué punto de ${zone.zonaCorta} entregás hoy.`
          : goal.id === "confianza"
            ? `Sumá una tarjetita o mensaje de cierre con tu nombre elegido, qué incluye tu trabajo y garantía clara de cumplimiento para sostener el valor de tu oficio.`
            : `Ubicá tu producto o servicio estrella a la vista con un cartel limpio en tu paleta (${pal.name}) y dejá visible cómo contactarte por WhatsApp para que vuelvan.`
      }
    ];

    return {
      rubroVisible: subjectFull,
      zonaVisible: zone.zonaVisible,
      zonaCorta: zone.zonaCorta,
      localidadMacro: zone.macro,
      objetivoLabel: goal.label,
      diagnosis,
      variants,
      defaultPaletteIdx: moodInfo.idx,
      palette: customPalette,
      phraseMain,
      phraseAlt,
      ideas
    };
  }

  return {
    PALETAS,
    detectZone,
    extractKeywords,
    buildDynamicProposal
  };
});
