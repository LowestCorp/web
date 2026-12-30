# Setup

lowest website (Next.js 15 + Tailwind), with a purple palette matching the bot's avatar. Folder map: [README](../README.md).

## Main pages

- `/` home
- `/dashboard` Discord login and server selection (`/servers` redirects here)
- `/dashboard/[guildId]` server settings, with permissions checked against Discord and the bot
- `/commands` all commands: search (Ctrl K), modules, prefix/slash filter, `#command` deep links
- `/changelog` latest 100 Changelog posts created in `/admin/outages`
- `/status` shard and database status, announcements
- `/builder`, `/builder/edit` embed builder
- `/admin/outages` incidents and site settings (HttpOnly session; the bot API key never reaches the browser)
- `/invite`, `/faq`, `/privacy`, `/terms`, `/transcripts` (transcripts.lowest.pro)

## Bot API

Live data comes from the bot API through `/api/...` (rewrite in `next.config.mjs`); the site calls it as `/api/lowest/...`. If the API does not respond, `/commands` falls back to `src/data/commands.json`.

Copy `.env.example` to `.env.local`:

- `LOWEST_API_URL`: bot API base URL (default `http://nc.lynxnodes.es:25578`).
- `NEXT_PUBLIC_INVITE_URL`, `NEXT_PUBLIC_SUPPORT_URL`, `NEXT_PUBLIC_DOCS_URL`: site links.

### Private HTTPS on LynxNodes

Use `LOWEST_API_URL=http://nc.lynxnodes.es:25578` for public data and `LOWEST_PRIVATE_API_URL=https://nc.lynxnodes.es:25578` for private calls. Set `LOWEST_TLS_CERT` to the bot's PEM certificate in base64. The private client validates the name `lowest.internal` and trusts only that certificate. The private key is installed only on the bot. If you use a proxy with a public certificate, leave `LOWEST_TLS_CERT` empty.

### Admin panel security

Set three independent secrets: `ADMIN_PASSWORD` (14-512 characters, used to sign in), `ADMIN_API_KEY` (shared with the bot) and `ADMIN_SESSION_SECRET` (random, at least 32 characters). Every action checks the signed eight-hour HttpOnly session. Rotate the old key if it was ever stored in localStorage. Also rate limit at the proxy, because in-process limits are not shared between instances.

In Vercel (Settings, Environment Variables), set `LOWEST_PRIVATE_API_URL` to the direct HTTPS origin of `api.js` (for example, your own domain with a TLS proxy to the bot's port). Do not use `api.lowest.pro`: it rewrites public requests and blocks administration. If the variable is omitted, `LOWEST_API_URL` is used, and it must then be secure too.

### Discord dashboard

In Discord Developer Portal, OAuth2, add `https://lowest.pro/auth/discord/callback`. In Vercel, set `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` and `DASHBOARD_SESSION_SECRET` (an independent random secret of at least 32 bytes), then redeploy. Dashboard access grants no permissions in `/admin/outages`.

The bot's admin endpoints accept the key only in a header (`Authorization: Bearer` or `X-API-Key`), compare it in constant time and are rate limited. `/badges` is served from `https://api.lowest.pro/badges`.

The Discord Activity has its own guides: [ACTIVITY_SETUP.md](ACTIVITY_SETUP.md) and [ACTIVITY_API.md](ACTIVITY_API.md).

## Development

```bash
pnpm install
pnpm dev
```

`pnpm build` creates the production build. `pnpm lint` runs ESLint.

## Updating the static command catalog

The export script lives in the bot repository:

```bash
cd ../lowest
npm run export:commands -- ../web/src/data/commands.json
```

Alternatively, from this repository, `node scripts/refresh-commands.mjs` downloads the live catalog. The JSON file is only a fallback.
