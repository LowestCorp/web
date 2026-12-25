# lowest-web

Website of the lowest Discord bot (Next.js 15 App Router + Tailwind).

```bash
pnpm install
pnpm dev      # local server
pnpm build    # production build
```

Environment variables, bot API, admin panel and deployment: [docs/SETUP.md](docs/SETUP.md).
This repository is public: keep secrets in `.env.local` or Vercel, never in git.

## Folder map

```
src/
  app/          routes (the folder path is the URL), server actions, globals.css, fonts
  components/
    site/       header, footer, layout shell, banner, background, language and settings providers
    home/       landing page and music bots sections
    dashboard/  server dashboard; ext/ has one file per settings module
    builder/    embed builder
    activity/   Discord Activity (music player)
    admin/      /admin/outages panel
    commands/   transcripts/   legal/
    ui/         button and toast primitives
  lib/
    site/       links, site settings, page metadata, banner, live API data
    commands/   command catalog
    i18n/       translations
    dashboard/  activity/   admin/   builder/
    utils.ts    class name helper
  data/         commands.json (fallback catalog)
public/         static files
scripts/        refresh-commands.mjs, i18n.test.mjs
docs/           setup, Activity and security notes
```

## Where to change things

| What | Where |
|---|---|
| Invite, support and docs links | `NEXT_PUBLIC_INVITE_URL`, `NEXT_PUBLIC_SUPPORT_URL`, `NEXT_PUBLIC_DOCS_URL`; defaults in `src/lib/site/config.ts` |
| Header navigation | `src/lib/site/config.ts` (`nav`) |
| Default site texts, logo and links editable in `/admin` | `src/lib/site/settings.ts` |
| Dashboard user menu links (hardcoded) | `src/components/dashboard/user-menu.tsx` |
| Shared texts | `src/lib/i18n/en.ts`, `es.ts` |
| Page and section texts | `src/lib/i18n/areas/<area>.ts` |
| Redirects, rewrites, security headers | `next.config.mjs` |
| Colors and fonts | `tailwind.config.js`, `src/app/globals.css`, `src/app/layout.tsx` |

## Naming

Files and folders use `kebab-case`. Components go in `components/<feature>/`, everything that is not a component in `lib/<feature>/`.
