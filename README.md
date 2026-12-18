# lowest-web

Web de lowest (Next.js 14 + Tailwind). Paleta morada a juego con el avatar del bot.

## Páginas

- `/` página principal
- `/commands` todos los comandos: buscador (Ctrl K), módulos, filtro prefijo/slash, enlace directo `#comando`
- `/status` estado de shards, bases de datos y anuncios
- `/builder` y `/builder/edit` constructor de embeds
- `/admin/outages` panel de incidencias y ajustes del sitio (pide la API key del bot)
- `/invite`, `/faq`, `/privacy`, `/terms` y `/transcripts/:id`

## API del bot

Los datos en vivo se piden a la API del bot mediante `/api/lowest/...` (rewrite definido en `next.config.mjs`). Si la API no responde, `/commands` usa el catálogo estático `src/data/commands.json`.

Variables de entorno (copia `.env.example` a `.env.local`):

- `LOWEST_API_URL`: URL base de la API del bot; por defecto `http://nc.lynxnodes.es:25578`.
- `NEXT_PUBLIC_INVITE_URL`, `NEXT_PUBLIC_SUPPORT_URL`, `NEXT_PUBLIC_DOCS_URL`: enlaces de la web.
- `NEXT_PUBLIC_API_URL`: base pública para imágenes de estado.

`ADMIN_API_KEY` **no** va aquí: se introduce en el panel `/admin/outages` y se envía a la API del bot.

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
