# Deploy gratuito en Vercel — Horizonte Jujeño

Este proyecto está estructurado para funcionar con el **plan gratuito (Hobby)** de Vercel y dominio `.vercel.app` sin costo, combinando:

- **`index.html` + `semantic-engine.js`**: Frontend estático liviano y motor semántico local de respaldo.
- **`api/generar.js`**: Función serverless de Node.js que conecta con **Gemini API** (tier gratuito de Google AI Studio) para generar marcas, diagnósticos, frases e ideas a medida a partir de la entrevista de 4 pasos.
- **`vercel.json`**: Configuración de rutas, cabeceras de seguridad y límites compatibles con Vercel Hobby.

---

## Paso 1: Conseguir tu clave gratuita de Gemini (opcional, recomendado)

1. Entrá a [Google AI Studio](https://aistudio.google.com/apikey) con tu cuenta de Google.
2. Creá una API key gratuita (`Create API key`).
3. Guardala para cargarla en Vercel (nunca la pegues dentro de `index.html`).

> Si no cargás la clave todavía, la página sigue funcionando igualmente usando el **motor semántico local** (`semantic-engine.js`), que analiza el texto libre del cliente sin plantillas fijas.

---

## Paso 2: Subir a Vercel (dominio gratuito `.vercel.app`)

### Opción A — Desde GitHub (recomendado)
1. Subí esta carpeta a un repositorio de GitHub (`index.html`, `semantic-engine.js`, `api/generar.js`, `vercel.json`, `.env.example`).
2. Entrá a [vercel.com](https://vercel.com), iniciá sesión con GitHub y elegí **Add New → Project**.
3. Importá el repositorio (Framework Preset: **Other**, Build Command vacío, Output Directory vacío).
4. En **Environment Variables**, agregá:
   - `GEMINI_API_KEY` = tu clave de Google AI Studio.
   - *(Opcional)* `GEMINI_MODEL` = `gemini-3-flash-preview` (ya viene por defecto).
5. Hacé clic en **Deploy**. En ~20 segundos tendrás tu URL gratuita `https://tu-proyecto.vercel.app`.

### Opción B — Con Vercel CLI desde tu PC
```powershell
npm i -g vercel
vercel
vercel env add GEMINI_API_KEY production
vercel --prod
```

---

## Cómo probar en tu PC antes de subir

- **Modo offline / directo:** abrí `index.html` en el navegador (usará automáticamente el motor semántico local).
- **Modo Vercel completo en local:** ejecutá `vercel dev` teniendo un archivo `.env.local` con `GEMINI_API_KEY=...`.
