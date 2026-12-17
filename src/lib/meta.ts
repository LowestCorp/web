import type { Metadata } from "next"
import { getSiteSettings } from "@/lib/site-settings"

// Tarjeta de vista previa estilo bleed: nombre del sitio, título azul,
// descripción y el logo pequeño a la derecha (twitter:card = summary).
export async function pageMeta(title: string | null, description?: string): Promise<Metadata> {
  const s = await getSiteSettings()
  const full = title ? `${title} - ${s.name}` : s.name
  const desc = description ?? s.description
  const image = { url: s.logoUrl, width: 256, height: 256, alt: s.name }
  return {
    title: title ? { absolute: full } : { default: s.name, template: `%s - ${s.name}` },
    description: desc,
    openGraph: { title: full, description: desc, siteName: "lowest.pro", type: "website", images: [image] },
    twitter: { card: "summary", title: full, description: desc, images: [s.logoUrl] },
  }
}
