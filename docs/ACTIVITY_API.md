# Activity API (contrato web ↔ bot)

La Actividad (`/activity`) llama a estas rutas en `lowest.pro`. Los route handlers de Next (`src/lib/activity/proxy.ts`) las reenvían por la conexión privada del dashboard (`LOWEST_PRIVATE_API_URL`, `LOWEST_TLS_CERT`), así que el bot recibe `/activity/state`, `/activity/control` y `/activity/queue` (puerto 25578).

Todas llevan `Authorization: Bearer <access_token de Discord del usuario>`. El bot debe:
1. Validar el token con `GET https://discord.com/api/users/@me` (y cachear unos minutos).
2. Comprobar que el usuario está en el servidor `guildId` y, para `control`/`queue`, en el mismo canal de voz que el bot (403 si no).

La web solo reenvía `Authorization` en estas rutas (se borran cookies y claves).

## GET /activity/state?guildId=ID
```json
{
  "current": { "title": "", "artist": "", "artwork": "https://…", "length": 214000, "url": "https://…", "requestedBy": "nombre" },
  "position": 42000,
  "paused": false,
  "loop": "off",
  "volume": 80,
  "shuffle": false,
  "autoplay": false,
  "autodj": false,
  "queue": [{ "title": "", "artist": "", "length": 187000, "artwork": "https://…", "url": "https://…" }],
  "color": "#rrggbb"
}
```
- `current` es `null` si no suena nada. `length` y `position` en **milisegundos**.
- `loop`: `"off" | "track" | "queue"` (también se acepta `true` = queue).
- `volume`: 0–100. `color`: color dominante de la portada o `null`.
- `artwork`: la web lo sirve vía `/api/activity/img` (hosts permitidos: dzcdn.net, ytimg.com, googleusercontent.com, scdn.co, mzstatic.com, sndcdn.com, discordapp.com/net, lowest.pro).
- La web sondea cada 2 s e interpola `position` localmente.

## POST /activity/control
```json
{ "guildId": "ID", "action": "pause", "value": null }
```
| action | value |
|---|---|
| `pause`, `resume`, `skip`, `previous`, `stop` | — |
| `shuffle` | boolean opcional (alterna si falta) |
| `loop` | `"off"｜"track"｜"queue"` opcional (cicla off→queue→track si falta) |
| `volume` | 0–100 |
| `seek` | ms |
| `autodj` | boolean opcional (alterna) |
| `automix` | boolean opcional (alterna `autoplay`) |
| `remove` | índice en `queue` (extensión) |
| `move` | `{ "from": n, "to": n }` índices en `queue` (extensión) |

"Start DJ" envía `autodj` y `automix` con `value: true`. Respuesta: `200 {"ok":true}`; errores `401` (token), `403` (no está en el canal), `404` (sin reproductor), `400`.

Campos extra de `state`: `upcoming` (lo que pondrá el autoplay al vaciarse la cola, o `null`), `autoNext`, `inCall` y `elsewhere`.
`control` admite además `playnow` (índice) y un `expect` opcional (enlace o título de esa canción); responde `409` si la cola cambió.

## GET /activity/foryou?guildId=ID
`{ "basis": "history|lastfm|queue|popular", "tracks": [{ ..., "because": "artista" }], "recent": [] }`
Siempre del usuario del token. `POST /activity/foryou` con `{ "guildId", "clear": true }` borra su historial (`lm_listens`).

## POST /activity/queue
```json
{ "guildId": "ID", "query": "título artista", "trackUrl": "https://www.deezer.com/track/…", "position": "end" }
```
- `trackUrl` opcional (enlace de Deezer); si el bot no lo resuelve debe buscar con `query`. Desde búsqueda libre solo llega `query`.
- `position`: `"end"` (defecto), `"next"` o índice entero.
- Si no hay reproductor, el bot puede unirse al canal de voz del usuario y empezar.
- Respuesta: `200 {"ok":true}`.

## Hub, biblioteca y duelos

Todas exigen que el usuario esté en un canal de voz que pueda ver y al que pueda unirse.

- `GET /activity/data?guildId=&view=` con `view` = `home`, `library`, `wrapped`, `pets`, `hub`, `spotify`, `settings` o `battle`.
- `POST /activity/act` `{ guildId, type, ... }`: `like`, `pl.*`, `queue.tracks`, `upload.queue`, `upload.delete`, `sound`, `setting` y `hub.default` (estos dos requieren Gestionar servidor) y `battle.start|sit|leave|pick|vote|end|queue|save`.
- `POST /activity/upload` `{ guildId, step: "begin"|"chunk"|"finish" }`: trozos base64 de 1,5 MB, 20 MB por archivo, 3 por usuario.

`control` admite además `clear` (vacía la cola) y `halt` (para la música sin salir del canal). `state` puede incluir `effect`, `tune` y `events` (avisos "X añadió Y").

## Rutas propias de la web (no van al bot)
`POST /api/activity/token`, `GET /api/activity/picks?genre=`, `GET /api/activity/search?q=` (`type=artist|album`, `artist=<id>`), `GET /api/activity/shelves`, `GET /api/activity/collection?type=album|playlist|chart&id=`, `GET /api/activity/lookup?title=&artist=`, `GET /api/activity/lyrics?title=&artist=`, `GET /api/activity/img?u=`.
