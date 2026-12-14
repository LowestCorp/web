# lowest-web

Web de lowest (Next.js 14 + Tailwind). Paleta morada a juego con el avatar del bot.

- `/` página principal
- `/commands` todos los comandos: buscador (Ctrl K), módulos, filtro prefijo/slash, enlace directo `#comando`
- Los comandos se piden en vivo a la API del bot (`/api/lowest/commands`, vía el rewrite de `next.config.mjs`).
  Si la API no responde se usa `src/data/commands.json`.

Para actualizar el JSON estático desde el repo del bot:

```bash
npm run export:commands -- ../lowest-web/src/data/commands.json
```
