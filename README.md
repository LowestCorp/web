# lowest-web

Web de lowest (Next.js 15 + Tailwind). Paleta morada a juego con el avatar del bot.

## Páginas

- `/` página principal
- `/dashboard` métricas públicas en beta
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

### Seguridad del panel

Configura tres secretos independientes: `ADMIN_PASSWORD` (16–512 caracteres, para entrar), `ADMIN_API_KEY` (compartida con el bot) y `ADMIN_SESSION_SECRET` (aleatorio, mínimo 32 caracteres). Cada acción comprueba la sesión firmada HttpOnly de ocho horas. Rota la clave anterior si se guardó en localStorage. Aplica límites de acceso también en el proxy, porque los del proceso no se comparten entre instancias.

`LOWEST_API_URL` debe apuntar al servidor donde corre `api.js`, no a `https://api.lowest.pro`, porque el middleware de ese dominio ya reescribe hacia el bot. Usa HTTPS en producción.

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
