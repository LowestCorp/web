# Configuración de la Actividad de Discord

## Developer Portal (discord.com/developers/applications → tu app)
1. **Activities → Settings**: activa *Enable Activities*. Añade plataformas (Web/Desktop/Mobile).
2. **Activities → URL Mappings**: `/` → `lowest.pro` (todo el tráfico, incluidos `/_next` y `/api`, sale por relativo; no hace falta un mapeo `/api` aparte salvo que quieras separarlo: `/api` → `lowest.pro/api`).
   - La URL raíz abre `/?frame_id=…&instance_id=…`; el middleware de la web lo reescribe a `/activity`.
3. **OAuth2 → Redirects**: añade `https://lowest.pro` (el flujo del SDK no lo usa, pero Discord exige al menos uno para intercambiar el code). Copia el *Client ID* y el *Client Secret*.
4. **Activities → Installation / Entry point**: deja el comando de entrada (Primary Entry Point) activo; el botón "Open in Discord" del bot debe lanzar la actividad en el canal de voz.
5. Scopes usados: `identify`, `guilds`. No hace falta `rpc.voice.read`.

## Vercel (Project → Settings → Environment Variables)
- `NEXT_PUBLIC_DISCORD_CLIENT_ID` = Client ID (público).
- `DISCORD_CLIENT_ID` = Client ID, `DISCORD_CLIENT_SECRET` = Client Secret (solo servidor; sin él `/api/activity/token` responde 501).
- `LOWEST_API_URL` ya existente (origen del bot). Redespliega.

## Bot
Implementar `docs/ACTIVITY_API.md`. En modo normal la web ya hace proxy (`/api/*` → bot).

## Probar
- Fuera de Discord: abrir `/activity` en el navegador → modo demo (datos simulados; `?demo=1` fuerza demo).
- Dentro de Discord: Developer Mode + *Application Test Mode* o lanzar desde el canal de voz.
- La CSP de `/activity` permite `frame-ancestors https://*.discordsays.com https://discord.com`; las portadas pasan por `/api/activity/img` porque Discord bloquea hosts externos.