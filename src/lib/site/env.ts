/** Every address the site uses. Change them in .env (see .env.example), not here. */
const clean = (value: string) => value.replace(/\/+$/, "")

// NEXT_PUBLIC_ names must be written out in full so Next can inline them.
export const urls = {
  site: clean(process.env.NEXT_PUBLIC_SITE_URL || "https://lowest.pro"),
  dashboard: clean(process.env.NEXT_PUBLIC_DASHBOARD_URL || "https://dash.lowest.pro"),
  transcripts: clean(process.env.NEXT_PUBLIC_TRANSCRIPTS_URL || "https://transcripts.lowest.pro"),
  api: clean(process.env.NEXT_PUBLIC_API_URL || "https://api.lowest.pro"),
  docs: clean(process.env.NEXT_PUBLIC_DOCS_URL || "https://docs.lowest.pro"),
  support: process.env.NEXT_PUBLIC_SUPPORT_URL || "https://discord.gg/4K24dquaGz",
  invite: process.env.NEXT_PUBLIC_INVITE_URL || "https://discord.com/oauth2/authorize?client_id=1449779503546241197",
  company: process.env.NEXT_PUBLIC_COMPANY_URL || "https://lyzor.netlify.app",
}

/** The company lowest belongs to. */
export const company = { name: process.env.NEXT_PUBLIC_COMPANY_NAME || "Lyzor", legal: process.env.NEXT_PUBLIC_COMPANY_LEGAL || "Lyzor LLC" }

/** Where the bot answers. Server side only. */
export const BOT_API = clean(process.env.LOWEST_API_URL || "http://nc.lynxnodes.es:25578")

export const host = (url: string) => new URL(url).host
