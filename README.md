# lowest-web

Web de lowest (Next.js 15 + Tailwind). Paleta morada a juego con el avatar del bot.

## Páginas

- `/` página principal
- `/servers` acceso por Discord y selección de servidores. `/dashboard` redirige aquí.
- `/dashboard/[guildId]` ajustes del servidor con permisos comprobados en Discord y en el bot.
- `/changelog` últimas 100 publicaciones de tipo Changelog creadas en `/admin/outages`
- `/commands` todos los comandos: buscador (Ctrl K), módulos, filtro prefijo/slash, enlace directo `#comando`
- `/status` estado de shards, bases de datos y anuncios
- `/builder` y `/builder/edit` constructor de embeds
- `/admin/outages` panel de incidencias y ajustes del sitio (sesión HttpOnly; la API key del bot no llega al navegador)
- `/invite`, `/faq`, `/privacy`, `/terms` y `/transcripts/:id`

## API del bot

Los datos en vivo se piden a la API del bot mediante `/api/lowest/...` (rewrite definido en `next.config.mjs`). Si la API no responde, `/commands` usa el catálogo estático `src/data/commands.json`.

Variables de entorno (copia `.env.example` a `.env.local`):

- `LOWEST_API_URL`: URL base de la API del bot; por defecto `http://nc.lynxnodes.es:25578`.
- `NEXT_PUBLIC_INVITE_URL`, `NEXT_PUBLIC_SUPPORT_URL`, `NEXT_PUBLIC_DOCS_URL`: enlaces de la web.
- `NEXT_PUBLIC_API_URL`: base pública para imágenes de estado.

### HTTPS privado en LynxNodes

Usa `LOWEST_API_URL=http://nc.lynxnodes.es:25578` para datos públicos y `LOWEST_PRIVATE_API_URL=https://nc.lynxnodes.es:25578` para llamadas privadas. Configura `LOWEST_TLS_CERT` con el certificado PEM del bot en base64. El cliente privado valida `lowest.internal` y confía solamente en ese certificado. La clave privada se instala exclusivamente en el bot. Si usas un proxy con certificado público, deja `LOWEST_TLS_CERT` vacío.

### Seguridad del panel

Configura tres secretos independientes: `ADMIN_PASSWORD` (16–512 caracteres, para entrar), `ADMIN_API_KEY` (compartida con el bot) y `ADMIN_SESSION_SECRET` (aleatorio, mínimo 32 caracteres). Cada acción comprueba la sesión firmada HttpOnly de ocho horas. Rota la clave anterior si se guardó en localStorage. Aplica límites de acceso también en el proxy, porque los del proceso no se comparten entre instancias.

En Vercel → Settings → Environment Variables, configura `LOWEST_PRIVATE_API_URL` con el origen HTTPS directo de `api.js` (por ejemplo, un dominio propio con proxy TLS al puerto del bot). No uses `api.lowest.pro`: ese dominio reescribe las peticiones públicas y bloquea la administración. Si omites esta variable se usa `LOWEST_API_URL`, que también debe ser seguro para acceder al panel.

En Discord Developer Portal → OAuth2 añade `https://lowest.pro/auth/discord/callback`. Configura `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` y `DASHBOARD_SESSION_SECRET` (secreto aleatorio independiente de 32 bytes como mínimo) en Vercel. Vuelve a desplegar tras guardar las variables. El acceso al dashboard no otorga permisos en `/admin/outages`.

Los endpoints admin del bot aceptan la key solo por cabecera (`Authorization: Bearer` o `X-API-Key`), comparan en tiempo constante y tienen rate limit. `/badges` se sirve desde `https://api.lowest.pro/badges`.

## Desarrollo

```bash
npm install
npm run dev
```

`npm run build` genera la versión de producción. `npm run lint` ejecuta ESLint.

## Actualizar el JSON estático de comandos

El script vive en el repo del bot, no en este:

```bash
cd ../lowest
npm run export:commands -- ../web/src/data/commands.json
```

El catálogo en vivo se usa igualmente aunque no actualices ese archivo; el JSON es solo el fallback.
