/** Ajustes de la web que se editan en /admin (los guarda el bot en database/site.json). */
export interface SiteSettings {
  name: string
  description: string
  logo: { source: "clean" | "avatar" | "custom"; url: string; shape: "none" | "rounded" | "circle" }
  logoUrl: string
  hero: { title: string; subtitle: string }
  cta: { title: string; subtitle: string }
  links: { invite: string; support: string }
  footer: { note: string }
  updatedAt: string | null
}

export const DEFAULT_SETTINGS: SiteSettings = {
  name: "lowest",
  description: "a free discord bot giving you the resources to create a powerful and versatile community at the tip of your fingers.",
  logo: { source: "clean", url: "", shape: "rounded" },
  logoUrl: "/api/lowest/logo.png",
  hero: {
    title: "lowest is the\n*all-in-one* bot\nyour server needs",
    subtitle:
      "Moderation, security, voice channels, music and last.fm in one bot. Clean messages, slash and prefix commands, and a setup that takes seconds.",
  },
  cta: { title: "Ready to *level up* your server?", subtitle: "Add lowest in a few seconds. Slash commands show up right away." },
  links: {
    invite: "https://discord.com/oauth2/authorize?client_id=1449779503546241197",
    support: "https://discord.gg/n6A3GPABX9",
  },
  footer: { note: "" },
  updatedAt: null,
}

const API = process.env.LOWEST_API_URL || "http://nc.lynxnodes.es:25578"

/** Se usa en el servidor (layout). Si el bot no responde, quedan los valores por defecto. */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const res = await fetch(`${API}/site`, { next: { revalidate: 30 }, signal: AbortSignal.timeout(2500) })
    if (!res.ok) throw new Error(String(res.status))
    const data = await res.json()
    return {
      ...DEFAULT_SETTINGS,
      ...data,
      logo: { ...DEFAULT_SETTINGS.logo, ...(data.logo || {}) },
      hero: { ...DEFAULT_SETTINGS.hero, ...(data.hero || {}) },
      cta: { ...DEFAULT_SETTINGS.cta, ...(data.cta || {}) },
      links: { ...DEFAULT_SETTINGS.links, ...(data.links || {}) },
      footer: { ...DEFAULT_SETTINGS.footer, ...(data.footer || {}) },
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}
