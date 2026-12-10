# Cómo activar Gemini en AWS Lambda (opcional, sobre AWS Amplify)

La página ya funciona en **AWS Amplify Hosting** usando el motor comercial local ([semantic-engine.js](semantic-engine.js)).  
Si además querés activar **Gemini IA** para generar respuestas dinámicas desde tu cuenta de AWS:

1. En tu PC o en un archivo `.zip`, incluí estos 3 archivos manteniendo su estructura de carpetas:
   - `aws-lambda/generar.js`
   - `api/generar.js`
   - `semantic-engine.js`
2. En la consola de **AWS Lambda** (misma región `us-east-2`):
   - Creá una función con runtime **Node.js 20.x** o **22.x**.
   - Subí el `.zip` y configurá el **Handler** como: `aws-lambda/generar.handler`.
   - En **Configuration → Environment variables**, agregá:
     - `GEMINI_API_KEY` = tu clave de Google AI Studio.
     - *(Opcional)* `GEMINI_MODEL` = `gemini-3-flash-preview`.
   - En **Configuration → Function URL**, creá una URL pública con `Auth type: NONE` y habilitá CORS (`POST`, `OPTIONS`).
3. Copiá la Function URL generada y pegala en `apiEndpoint` dentro de `window.HORIZONTE_CONFIG` en `index.html` (o configurá un Rewrite `/api/*` en AWS Amplify hacia esa URL).
4. Subí el cambio a GitHub (`git push`) para que Amplify republique automáticamente.
