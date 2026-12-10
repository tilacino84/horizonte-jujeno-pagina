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
    { re: /\b(perico|feria de perico|ciudad perico)\b/i, macro: "Valles", tag: "Perico", context: "plaza de alta rotación donde la gente decide en 3 segundos mientras camina" },
    { re: /\b(alto comedero|comedero)\b/i, macro: "Capital", tag: "Alto Comedero", context: "zona populosa con fuerte consumo barrial y grupos activos de WhatsApp/Facebook" },
    { re: /\b(san salvador|gorriti|cuyaya|chijra|los perales|huaico|malvinas|centro|mariano moreno|almirante brown|coronel arias)\b/i, macro: "Capital", tag: "San Salvador", context: "público urbano exigente con puntualidad, presentación y facilidad de pago digital" },
    { re: /\b(palpal[aá]|rio blanco)\b/i, macro: "Valles", tag: "Palpalá", context: "comunidad de cercanía donde pesa mucho el boca en boca y la atención constante" },
    { re: /\b(monterrico|el carmen|san antonio|pampa blanca|aguas calientes)\b/i, macro: "Valles", tag: "Valles", context: "circuito de fin de semana, familias y movimiento regional entre localidades" },
    { re: /\b(san pedro|la esperanza)\b/i, macro: "Ramal", tag: "San Pedro", context: "mercado activo donde el calor y el horario de tarde marcan los picos de demanda" },
    { re: /\b(libertador|ledesma|calilegua|fraile pintado|yuto|caimancito)\b/i, macro: "Ramal", tag: "Ramal", context: "plaza comercial de mucho movimiento diario donde se valora precio claro y cumplimiento" },
    { re: /\b(tilcara|humahuaca|purmamarca|maimar[aá]|volc[aá]n|tumbaya|quebrada)\b/i, macro: "Quebrada", tag: "Quebrada", context: "cruce entre vecinos y turismo que busca identidad auténtica y calidad visible" },
    { re: /\b(la quiaca|abra pampa|puna|susques|rinconada)\b/i, macro: "Puna", tag: "Puna", context: "zona donde la confianza personal, el abastecimiento seguro y la calidez marcan la diferencia" }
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

  const VERTICALS = {
    gastronomia: {
      id: "gastronomia",
      paletteIdx: 0,
      mood: "apetitoso, cercano y visible al paso",
      prefixes: ["La Brasa", "Sabor", "El Hornito", "Mesa", "Rincón"],
      suffixes: ["Al Paso", "Del Norte", "De Barrio", "Calentito", "Casero"],
      marketInsight: "En gastronomía al paso o por encargo, el cliente no compra solo sabor: compra certeza de higiene, porción justa y rapidez sin esperar de más.",
      marginTrap: "Vender por unidad suelta sin combo te deja un ticket bajo y te obliga a atender el doble de personas para ganar lo mismo.",
      offerAnchor: "Armá una degustación o promo de entrada clara (ej: 2 unidades + salsa/bebida o porción lista para llevar) con precio grande y redondo.",
      offerCombo: "Empaquetá en 'Combo para compartir' (media docena/docena + bebida o guarnición) con un ahorro percibido chico que te suba el ticket promedio un 35–45%.",
      priceDefense: "Cuando te comparen con lo más barato de la cuadra, respondé con materia prima y rendimiento: 'Usamos relleno real y masa hecha hoy, por eso rinde y no cae pesado'.",
      cartelHook: "RECIÉN HECHO · LISTO PARA LLEVAR",
      ctaLine: "Pedí por WhatsApp y retirá sin hacer fila"
    },
    oficios: {
      id: "oficios",
      paletteIdx: 2,
      mood: "prolijo, técnico y confiable",
      prefixes: ["Taller", "Oficio", "Servicio", "Solución", "Maestro"],
      suffixes: ["Al Día", "Seguro", "Directo", "Sin Vueltas", "Jujuy"],
      marketInsight: "En oficios y reparaciones el mayor freno no es el precio: es el miedo del cliente a que no vengan, tarden días o le cobren sorpresas.",
      marginTrap: "Pasar presupuestos vagos o ir a revisar gratis sin aclarar condiciones hace que pierdas tiempo con curiosos y termines bajando el precio por apuro.",
      offerAnchor: "Ofrecé una 'Revisión / Diagnóstico cerrado' o un servicio estándar con precio base claro (que se descuenta si aprueba el trabajo).",
      offerCombo: "Sumá un 'Pack mantenimiento preventivo' (ej: arreglo principal + ajuste/limpieza completa) para cobrar mejor por la misma visita sin sumar traslado.",
      priceDefense: "Frente al 'otro cobra menos', respondé con garantía: 'Incluye repuesto verificado, prolijidad y garantía escrita de 30 días; lo barato dos veces sale más caro'.",
      cartelHook: "PRESUPUESTO CLARO · CUMPLIMIENTO EN EL DÍA",
      ctaLine: "Mandá foto o audio del problema por WhatsApp y te cotizo hoy"
    },
    indumentaria: {
      id: "indumentaria",
      paletteIdx: 1,
      mood: "urbano, actual y con estilo propio",
      prefixes: ["Percha", "Pilcha", "Punto", "Vestidor", "Feria"],
      suffixes: ["Urbana", "Selecta", "De Hoy", "Estilo", "Jujuy"],
      marketInsight: "En ropa y calzado, amontonar mercadería hace que todo parezca igual y obliga a competir por liquidación; la curaduría y el talle visible multiplican el valor.",
      marginTrap: "Publicar fotos sin talle ni precio genera decenas de mensajes de '¿cuánto?' que no cierran y desgastan tu tiempo.",
      offerAnchor: "Mostrá 3 conjuntos armados de la semana ('Look completo listo para usar') en lugar de prendas sueltas en pila.",
      offerCombo: "Creá un combo '2da prenda o accesorio con descuento' o 'Armá tu conjunto (arriba + abajo)' para duplicar prendas por cliente.",
      priceDefense: "Defendé el valor explicando calce, tela y selección: 'Son prendas elegidas una por una, sin fallas y con cambio de talle dentro de las 48 hs'.",
      cartelHook: "TALLES REALES · INGRESOS DE LA SEMANA",
      ctaLine: "Consultá tu talle por WhatsApp · Reservá con seña y retirá hoy"
    },
    estetica: {
      id: "estetica",
      paletteIdx: 1,
      mood: "cuidado, moderno y prolijo",
      prefixes: ["Estudio", "Espacio", "Corte", "Detalle", "Brillo"],
      suffixes: ["Fino", "Express", "De Barrio", "Pro", "Jujuy"],
      marketInsight: "En estética, barbería y belleza la gente compra confianza en el resultado e higiene: un antes/después real vende mucho más que bajar el turno.",
      marginTrap: "Cobrar turnos sueltos sin agenda de vuelta hace que tengas huecos muertos en la semana y dependas solo del viernes y sábado.",
      offerAnchor: "Lanzá un 'Servicio Express de Primera Visita' o turno promocional en días flojos (martes/miércoles) para llenar la agenda vacía.",
      offerCombo: "Armá un 'Combo completo' (ej: corte + barba / manos + semipermanente / limpieza + perfilado) que sube el valor del turno sin ocupar otro bloque horario.",
      priceDefense: "Si piden rebaja, sostené con higiene y duración: 'Trabajamos con herramientas esterilizadas y productos que duran semanas, no días'.",
      cartelHook: "TURNOS EN EL DÍA · HIGIENE Y DETALLE REAL",
      ctaLine: "Escribí al WhatsApp y asegurá tu horario sin esperar"
    },
    frescos: {
      id: "frescos",
      paletteIdx: 3,
      mood: "fresco, natural y recién cosechado",
      prefixes: ["Huerta", "Mercado", "Campo", "Cosecha", "Fresco"],
      suffixes: ["Del Día", "Natural", "De Quinta", "Directo", "Jujuy"],
      marketInsight: "En frescos, verduras y productos de campo la frescura se nota a la vista, pero lo que fideliza al comprador es ahorrarle tiempo y evitar mercadería pasada.",
      marginTrap: "Vender solo por kilo suelto te deja a merced del precio del puesto de al lado y te deja mercadería sin rotar al final del día.",
      offerAnchor: "Ofrecé el 'Bolsón semanal / familiar' con 5 o 6 básicos armados a precio redondo para que te elijan como compra fija.",
      offerCombo: "Sumá un 'Combo cocina rápida' (ej: pack para sopa/ensalada/salsa ya seleccionado) que resuelve la comida de hoy y mueve stock.",
      priceDefense: "Ante objeciones de precio: 'Es mercadería fresca del día, pesada justa y sin desperdicio: aprovechás el 100% de lo que llevás'.",
      cartelHook: "SELECCIÓN DEL DÍA · PESO JUSTO SIN DESPERDICIO",
      ctaLine: "Encargá tu bolsón por WhatsApp antes del mediodía"
    },
    regional: {
      id: "regional",
      paletteIdx: 4,
      mood: "auténtico, artesanal y con raíz jujeña",
      prefixes: ["Telar", "Raíz", "Manos", "Arte", "Andes"],
      suffixes: ["Del Norte", "De Autor", "Jujeño", "Cerro", "Tierra"],
      marketInsight: "En artesanías y regionales el comprador paga la historia y la autenticidad; si no contás cómo está hecho y cuánto tiempo lleva, lo comparan con lo industrial.",
      marginTrap: "Vender piezas sueltas sin empaque ni relato te obliga a pelear precio como si fuera mercadería común de reventa.",
      offerAnchor: "Creá un 'Recuerdo / Detalle listo para regalar' de valor accesible que abra la puerta a quienes dudan en llevar una pieza grande.",
      offerCombo: "Armá un 'Set regalo con historia' (pieza principal + detalle chico + tarjetita contando origen y cuidados) para subir el margen.",
      priceDefense: "Defendé la pieza con autoría: 'Cada pieza está hecha a mano con materia prima local; no es serie industrial, es única y dura años'.",
      cartelHook: "HECHO A MANO EN JUJUY · PIEZAS CON HISTORIA",
      ctaLine: "Consultá encargos personalizados y envíos por WhatsApp"
    },
    servicios: {
      id: "servicios",
      paletteIdx: 2,
      mood: "claro, ordenado y resolutivo",
      prefixes: ["Gestión", "Apoyo", "Red", "Punto", "Equipo"],
      suffixes: ["Claro", "Al Instante", "Jujuy", "Cercano", "Pro"],
      marketInsight: "Cuando vendés un servicio intangible, el cliente duda porque no puede 'tocar' lo que compra hasta que le mostrés qué problema concreto le sacás de encima.",
      marginTrap: "Cobrar por hora suelta o favor puntual te deja sin previsibilidad y hace que el cliente regatee cada trámite.",
      offerAnchor: "Definí un 'Servicio Inicial Cerrado' (ej: primera clase/diagnóstico o paquete base de entrada) con alcance y tiempo exactos.",
      offerCombo: "Ofrecé un 'Abono mensual o pack de 4 sesiones/gestiones' con beneficio por continuidad para asegurar ingresos todos los meses.",
      priceDefense: "Respondé enfocando el ahorro de tiempo y errores: 'Pagás tranquilidad y solución cerrada desde el primer día, sin perder horas ni plata en pruebas'.",
      cartelHook: "SOLUCIÓN CLARA · ACOMPAÑAMIENTO PASO A PASO",
      ctaLine: "Contame tu caso por WhatsApp y te digo exactamente cómo arrancamos"
    },
    comercio: {
      id: "comercio",
      paletteIdx: 0,
      mood: "práctico, variado y bien exhibido",
      prefixes: ["Bazar", "Esquina", "Mercado", "El Faro", "Norte"],
      suffixes: ["Práctico", "Al Toque", "Del Barrio", "Selecto", "Jujuy"],
      marketInsight: "En comercio o reventa barrial, vender 'de todo un poco' confunde; la gente entra cuando detecta rápido un producto imán que resuelve una necesidad diaria.",
      marginTrap: "Competir solo en el producto más conocido (donde todos bajan el margen) te deja sin ganancia si no sumás complementos.",
      offerAnchor: "Destacá 1 'Producto Gancho de la Semana' al frente con precio visible que atraiga miradas y genere conversación.",
      offerCombo: "Armá un 'Kit resuelto' (producto principal + complemento indispensable) con precio conjunto para vender 2 artículos por cliente.",
      priceDefense: "Si buscan más barato online: 'Lo ves, lo probás y te lo llevás hoy mismo en el barrio, sin esperar envíos ni pagar flete extra'.",
      cartelHook: "LO QUE BUSCÁS EN EL BARRIO · SIN ESPERAR ENVÍOS",
      ctaLine: "Escribinos por WhatsApp para reservar y retirar hoy"
    }
  };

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

    const placeMatch = raw.match(/\b(?:feria|b°|barrio|zona|calle|mercado|galer[ií]a|ruta)\s+(?:de\s+|del\s+|la\s+|el\s+)?[a-záéíóúñ0-9]+(?:\s+[a-záéíóúñ0-9]+)?/i);
    let cleanedPlace = placeMatch ? cleanSpaces(placeMatch[0]) : "";
    cleanedPlace = cleanedPlace.replace(/\s+(?:los|las|el|la|de|del|en|con|para|por|y|a|todos|cada)$/i, "").trim();

    let zonaCorta = "Jujuy";
    let zonaVisible = "Jujuy";
    let macro = "Jujuy";
    let zoneContext = "un entorno comercial local donde la confianza, la claridad de oferta y la recomendación boca a boca definen la recompra";

    if (matchedRule) {
      macro = matchedRule.rule.macro;
      zoneContext = matchedRule.rule.context;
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

    return { zonaCorta, zonaVisible, macro, zoneContext };
  }

  function detectVertical(fullText) {
    const t = fullText.toLowerCase();
    if (/(empanada|comida|torta|pastel|pan|factura|chipa|humita|tamal|pizza|hamburguesa|burger|sanguche|s[aá]ndwich|vianda|milanesa|asado|pollo|caf[eé]|jugo|licuado|helado|dulce|alfajor|bud[ií]n|roti|cocin)/.test(t)) {
      return VERTICALS.gastronomia;
    }
    if (/(repar|taller|flete|herrer|plomer|electric|celu|comput|moto|auto|bici|pintur|obra|alba[nñ]il|carpinter|refriger|aire acond|t[eé]cnic|gasista|cerraj|arreglo)/.test(t)) {
      return VERTICALS.oficios;
    }
    if (/(ropa|indumentaria|calzado|zapatilla|remera|pantal[oó]n|jean|campera|lencer[ií]a|feria americana|cartera|bolso|gorra|moda|vestido)/.test(t)) {
      return VERTICALS.indumentaria;
    }
    if (/(barber|peluquer|u[nñ]as|manicur|pesta[nñ]a|ceja|est[eé]tica|masaje|depilac|maquill|alisado|corte de pelo)/.test(t)) {
      return VERTICALS.estetica;
    }
    if (/(verdura|fruta|org[aá]nic|huerta|quinta|natural|sin tacc|veggie|ensalada|campo|fresc|yerba|miel|huevo|queso|yuyo|almac[eé]n)/.test(t)) {
      return VERTICALS.frescos;
    }
    if (/(telar|artesan|cer[aá]mica|tejido|cuero|regional|madera|souvenir|turis|crochet|macram[eé]|plata|bijou)/.test(t)) {
      return VERTICALS.regional;
    }
    if (/(clase|curso|particular|ni[nñ]era|limpieza|jard[ií]n|gestor|dise[nñ]o|impresi[oó]n|fotocop|contab|asistencia|paseo|mascota)/.test(t)) {
      return VERTICALS.servicios;
    }
    return VERTICALS.comercio;
  }

  function detectFriction(painPoint, salesAndPricing, goalAndTone) {
    const t = `${painPoint} ${salesAndPricing} ${goalAndTone}`.toLowerCase();
    if (/(barat|regate|precio|caro|compiten|bajan|cobrar|margen|ganancia|no valoran)/.test(t)) {
      return {
        id: "price_war",
        diagnosisGap: "Estás quedando atrapado en una comparación por precio. Cuando el cliente no ve rápido qué te diferencia, asume que sos igual al más barato y te regatea.",
        opportunity: "Dejar de vender el producto o trabajo 'suelto' y empaquetarlo con un diferencial visible (combo, garantía o presentación) para proteger tu margen.",
        weekFocus: "Reordenar cómo mostrás el precio: nunca número suelto sin explicar qué incluye."
      };
    }
    if (/(preguntan|respondo|whatsapp|mensaje|redes|dejan en visto|no cierran|curios)/.test(t)) {
      return {
        id: "whatsapp_ghosting",
        diagnosisGap: "Te escriben por curiosidad, pero perdés ventas al responder solo el precio seco o tardar en dar una opción concreta para cerrar en el momento.",
        opportunity: "Responder cada consulta con un guion de 3 partes: qué resuelve, 2 opciones de precio/combo y una pregunta de cierre directo (retiro o envío).",
        weekFocus: "Cambiar la forma de responder mensajes para transformar curiosos en pedidos concretos."
      };
    }
    if (/(feria|fin de semana|s[aá]bado|domingo|solo un d[ií]a|d[ií]as flojos|semana)/.test(t)) {
      return {
        id: "single_day",
        diagnosisGap: "Dependés demasiado de un solo día fuerte (feria o fin de semana). Si llueve o baja la circulación, perdés gran parte del ingreso de la semana.",
        opportunity: "Usar el contacto directo con quienes ya te compran para tomar pedidos anticipados entre semana y no depender 100% del paso casual.",
        weekFocus: "Capturar el WhatsApp de tus compradores del fin de semana con un beneficio de recompra."
      };
    }
    if (/(confianza|desconf|conocen|nuevo|miedo|tarde|serio|prolijo)/.test(t)) {
      return {
        id: "trust_gap",
        diagnosisGap: "Tu trabajo puede ser bueno, pero desde afuera todavía no proyecta la seriedad y previsibilidad que necesita un desconocido para animarse a comprarte la primera vez.",
        opportunity: "Mostrar pruebas reales (fotos propias, condiciones claras, horario/plazo de entrega y nombre sólido) para bajar a cero la duda inicial.",
        weekFocus: "Construir señales de confianza visibles antes de pedir que te compren."
      };
    }
    return {
      id: "low_visibility",
      diagnosisGap: "Tu puesto o servicio se mezcla con el resto: la gente pasa apurada y en 3 segundos no alcanza a leer qué vendés, por qué conviene ni cuánto sale.",
      opportunity: "Unificar nombre, cartel de alto contraste y una oferta puerta de entrada imposible de ignorar desde varios metros o desde el celular.",
      weekFocus: "Hacer que un desconocido entienda qué hacés y por qué frenar en menos de 3 segundos."
    };
  }

  function detectChannel(salesAndPricing, customerAndZone) {
    const t = `${salesAndPricing} ${customerAndZone}`.toLowerCase();
    const hasDigital = /(whatsapp|facebook|instagram|redes|estado|marketplace|online)/.test(t);
    const hasFeria = /(feria|puesto|plaza|calle|vereda|paseo|mercado)/.test(t);
    const hasDelivery = /(domicilio|env[ií]o|flete|visita|casa)/.test(t);
    const hasTransfer = /(transferencia|mp|mercado pago|alias|qr|tarjeta)/.test(t);
    const priceMatch = t.match(/\$?\s?(\d{1,3}(?:[.,]\d{3})+|\d{3,6})/);
    const rawPrice = priceMatch
      ? (priceMatch[0].trim().startsWith("$") ? priceMatch[0].trim() : `$${priceMatch[0].trim()}`)
      : "";

    let primary = "venta presencial de barrio";
    if (hasFeria && hasDigital) primary = "feria/puesto presencial + WhatsApp y redes";
    else if (hasFeria) primary = "puesto físico / feria";
    else if (hasDelivery) primary = "atención a domicilio y por encargo";
    else if (hasDigital) primary = "WhatsApp y redes sociales";

    return { hasDigital, hasFeria, hasDelivery, hasTransfer, rawPrice, primary };
  }

  function detectGoal(goalAndTone) {
    const t = String(goalAndTone || "").toLowerCase();
    if (/(facebook|instagram|whatsapp|redes|estado|publicar|online|pedido)/.test(t)) {
      return { id: "redes", label: "Vender más por WhatsApp y redes" };
    }
    if (/(cobrar|prolijo|serio|confianza|presupuesto|profesional|precio justo|margen)/.test(t)) {
      return { id: "confianza", label: "Transmitir confianza y defender el precio" };
    }
    if (/(diferenciar|competencia|destacar|volver|fidelizar|cliente fijo)/.test(t)) {
      return { id: "diferenciar", label: "Diferenciarse y generar clientes fijos" };
    }
    return { id: "atraer", label: "Frenar más clientes y vender más rápido" };
  }

  function pickAudiencePhrase(customerAndZone) {
    const raw = cleanSpaces(customerAndZone);
    if (!raw) return "tus vecinos y compradores de la zona";
    const m = raw.match(/\b(?:para|a)\s+([^,.]+)/i);
    if (m && m[1]) return cleanSpaces(m[1]).slice(0, 60);
    if (/(turista|viajer)/i.test(raw)) return "quienes visitan y recorren la zona";
    if (/(familia|casa|hogar)/i.test(raw)) return "las familias del barrio";
    if (/(trabajador|oficina|paso|colegio|estudiant)/i.test(raw)) return "quienes pasan apurados todos los días";
    return "los vecinos y compradores de tu zona";
  }

  function cleanCoreSubject(whatYouDo) {
    let s = cleanSpaces(whatYouDo);
    s = s.replace(/^(?:yo\s+)?(?:hago|vendo|vendemos|hacemos|ofrezco|ofrecemos|tengo|preparo|preparamos|realizo|reparo|soy|trabajo de|trabajo en)\s+/i, "");
    s = s.replace(/[.,;]+$/, "");
    if (!s) return "Emprendimiento Jujeño";
    if (s.length > 46) {
      const cut = s.slice(0, 46);
      const lastSpace = cut.lastIndexOf(" ");
      s = lastSpace > 16 ? cut.slice(0, lastSpace) : cut;
    }
    return titleCase(s);
  }

  function buildBrandVariants({ path, existingName, subjectFull, whatKeys, zone, vertical, audience }) {
    const coreNoun = titleCase(whatKeys[0] || subjectFull.split(" ")[0] || "Horizonte");
    const prefix = vertical.prefixes[0];
    const altPrefix = vertical.prefixes[2];
    const suffix = vertical.suffixes[0];

    if (path === "mejorar-nombre" && existingName) {
      const shortBase = existingName.split(" ").slice(0, 2).join(" ");
      const hasZone = existingName.toLowerCase().includes(zone.zonaCorta.toLowerCase());
      return [
        {
          style: "Identidad clara + oficio",
          name: existingName,
          subtitle: `${subjectFull} · ${zone.zonaCorta}`,
          note: `Mantiene tu nombre actual ("${existingName}") para no perder el boca en boca que ya ganaste, pero le suma qué hacés exactamente arriba del precio.`
        },
        {
          style: "Ancla territorial",
          name: hasZone ? `${existingName} · ${suffix}` : `${existingName} · ${zone.zonaCorta}`,
          subtitle: `${subjectFull} para ${audience}`,
          note: `Ubica tu marca en ${zone.zonaCorta} al instante: clave para búsquedas en grupos locales y recomendación entre vecinos.`
        },
        {
          style: "Sello corto para WhatsApp y cartel",
          name: shortBase.toLowerCase().includes(coreNoun.toLowerCase())
            ? `${shortBase} · ${zone.zonaCorta}`
            : `${shortBase} · ${coreNoun}`,
          subtitle: `${vertical.cartelHook}`,
          note: "Versión compacta para foto de perfil de WhatsApp, stickers de bolsa, sellos o encabezados de placa."
        }
      ];
    }

    const opt1 = `${coreNoun} ${suffix}`;

    const opt2 = /^(feria|barrio|b°|zona)\b/i.test(zone.zonaCorta)
      ? `${coreNoun} · ${zone.zonaCorta}`
      : `${coreNoun} de ${zone.zonaCorta}`;

    const altSuffix = vertical.suffixes[1] || vertical.suffixes[0];
    const opt3 = prefix.toLowerCase().includes(coreNoun.toLowerCase())
      ? `${coreNoun} · ${altSuffix}`
      : `${prefix} · ${coreNoun}`;

    return [
      {
        style: "Marca con personalidad",
        name: opt1,
        subtitle: `${subjectFull} · ${zone.zonaCorta}`,
        note: `Suena como marca real de rubro (no como descripción genérica) y ayuda a que te recuerden y recomienden por nombre propio.`
      },
      {
        style: "Fuerte en tu zona",
        name: opt2,
        subtitle: `${subjectFull} para ${audience}`,
        note: `Asocia directamente tu producto con ${zone.zonaCorta}, generando cercanía inmediata para quien busca resolver cerca.`
      },
      {
        style: "Directo y comercial",
        name: opt3,
        subtitle: vertical.cartelHook,
        note: "Combina qué hacés con un atributo de confianza/rapidez, ideal para leerse en un cartel desde varios metros."
      }
    ];
  }

  function buildDynamicProposal(input) {
    const path = input.path === "mejorar-nombre" ? "mejorar-nombre" : "desde-cero";
    const existingName = titleCase(input.existingName || "");
    const whatYouDo = cleanSpaces(input.whatYouDo || "");
    const differential = cleanSpaces(input.differential || "");
    const customerAndZone = cleanSpaces(input.customerAndZone || "");
    const salesAndPricing = cleanSpaces(input.salesAndPricing || "");
    const painPoint = cleanSpaces(input.painPoint || "");
    const goalAndTone = cleanSpaces(input.goalAndTone || "");

    const combined = `${existingName} ${whatYouDo} ${differential} ${customerAndZone} ${salesAndPricing} ${painPoint} ${goalAndTone}`;
    const subjectFull = cleanCoreSubject(whatYouDo);
    const whatKeys = extractKeywords(whatYouDo, 5);
    const zone = detectZone(customerAndZone);
    const vertical = detectVertical(combined);
    const friction = detectFriction(painPoint, salesAndPricing, goalAndTone);
    const channel = detectChannel(salesAndPricing, customerAndZone);
    const goal = detectGoal(goalAndTone);
    const audience = pickAudiencePhrase(customerAndZone);

    const variants = buildBrandVariants({
      path,
      existingName,
      subjectFull,
      whatKeys,
      zone,
      vertical,
      audience
    });

    const pal = PALETAS[vertical.paletteIdx];
    const customPalette = {
      ...pal,
      tip: `${pal.tip} Recomendada para ${subjectFull.toLowerCase()} en ${zone.zonaCorta}, donde necesitás proyectar un estilo ${vertical.mood}.`
    };

    const paymentNote = channel.hasTransfer
      ? "Aprovechá que ya aceptás transferencia poniéndolo visible en el cartel y en la primera respuesta de WhatsApp (muchos frenan solo por saber que no necesitan efectivo)."
      : "Si hoy cobrás solo en efectivo, sumá un alias/QR visible: en ventas rápidas o de barrio evita que el comprador siga de largo por no tener cambio.";

    const priceContext = channel.rawPrice
      ? `Sobre tu referencia actual (${channel.rawPrice}), no bajes ese valor: armá una opción de entrada accesible y una opción combo por encima para ganar margen.`
      : `Definí un precio redondo de entrada y un combo superior para no depender de ventas sueltas de bajo margen.`;

    const diagnosis = {
      resumenEjecutivo: `${vertical.marketInsight} En ${zone.zonaCorta} (${zone.zoneContext}), vendiendo por ${channel.primary}, tu foco no puede ser competir por el precio más bajo sino dejar claro en segundos por qué conviene comprarte a vos.`,
      loQueEstasPerdiendo: `${friction.diagnosisGap} ${vertical.marginTrap}`,
      oportunidadReal: `${friction.opportunity} ${paymentNote}`
    };

    const diagnosisFlat = `${diagnosis.resumenEjecutivo} ${diagnosis.loQueEstasPerdiendo} ${diagnosis.oportunidadReal}`;

    const offerStrategy = {
      ganchoEntrada: `${vertical.offerAnchor} ${priceContext}`,
      comboMargen: vertical.offerCombo,
      defensaPrecio: vertical.priceDefense
    };

    const mainBrand = variants[0].name;
    const diffShort = differential
      ? cleanSpaces(differential).replace(/\.+$/, "")
      : "calidad cuidada y atención directa";

    const readyTexts = {
      cartelFisico: [
        `1) Arriba (grande): ${mainBrand.toUpperCase()}`,
        `2) Centro (qué hacés + diferencial): ${subjectFull} · ${vertical.cartelHook}`,
        `3) Abajo (gancho y cobro): ${channel.hasTransfer ? "Aceptamos transferencia · " : ""}${vertical.ctaLine}`
      ].join("\n"),
      bioRedes: `${mainBrand} | ${subjectFull} en ${zone.zonaCorta}. ${titleCase(diffShort)}. Pensado para ${audience}. ${channel.hasTransfer ? "Efectivo y transferencia. " : ""}${vertical.ctaLine}.`,
      mensajeVenta: `¡Hola! En ${mainBrand} hacemos ${subjectFull.toLowerCase()} en ${zone.zonaCorta} (${lowerFirst(diffShort)}). Para que aproveches mejor, además de la opción individual tenemos promo/combo listo para llevar. ¿Lo querés para retirar hoy o te paso las opciones disponibles?`
    };

    const phraseMain = `${subjectFull} en ${zone.zonaCorta}: ${lowerFirst(vertical.cartelHook)}.`;
    const phraseAlt = `${mainBrand} · ${vertical.ctaLine}.`;

    const actionPlan7Days = [
      {
        day: "Día 1 · Visibilidad",
        title: "Cambiá tu vidriera, cartel o foto de perfil hoy",
        body: `Aplicá el cartel de 3 líneas con "${mainBrand}" en grande usando el fondo ${pal.bg} y letra ${pal.ink}. ${friction.weekFocus}`
      },
      {
        day: "Días 2 y 3 · Oferta",
        title: "Publicá 1 oferta gancho y 1 combo con precio visible",
        body: `${offerStrategy.ganchoEntrada} Dejá de responder solo precios sueltos: mostrá el combo armado para subir lo que gasta cada cliente.`
      },
      {
        day: "Días 4 y 5 · Prueba real",
        title: "Mostrá cómo trabajás en 3 fotos o un video de 15 seg",
        body: `Sacá fotos con luz natural mostrando ${lowerFirst(diffShort)} (no fotos genéricas de internet) y subilas a estados de WhatsApp y grupos de ${zone.zonaCorta} con el guion listo para copiar.`
      },
      {
        day: "Días 6 y 7 · Recompra",
        title: "Convertí compradores de paso en clientes fijos",
        body: channel.hasFeria
          ? `Anotá o agendá por WhatsApp a quienes te compren el fin de semana ofreciendo reserva anticipada para la próxima semana en ${zone.zonaCorta}, así no empezás de cero cada jornada.`
          : `Mandá un mensaje corto a tus últimos 5 o 10 clientes con tu novedad/combo de la semana para generar recompra directa sin gastar en publicidad.`
      }
    ];

    const ideas = actionPlan7Days.map((step) => ({
      title: `${step.day}: ${step.title}`,
      body: step.body
    }));

    return {
      rubroVisible: subjectFull,
      verticalId: vertical.id,
      frictionId: friction.id,
      channelLabel: channel.primary,
      zonaVisible: zone.zonaVisible,
      zonaCorta: zone.zonaCorta,
      localidadMacro: zone.macro,
      objetivoLabel: goal.label,
      diagnosis: diagnosisFlat,
      diagnosisStructured: diagnosis,
      offerStrategy,
      readyTexts,
      actionPlan7Days,
      variants,
      defaultPaletteIdx: vertical.paletteIdx,
      palette: customPalette,
      phraseMain,
      phraseAlt,
      ideas
    };
  }

  return {
    PALETAS,
    detectZone,
    detectVertical,
    extractKeywords,
    buildDynamicProposal
  };
});
