const en = {
  "legal.terms": "Terms",
  "legal.contents": "Contents",
  "legal.privacy": "Privacy",
  "legal.effective": "Effective {date}",
}

const es: Record<keyof typeof en, string> = {
  "legal.terms": "Términos",
  "legal.privacy": "Privacidad",
  "legal.contents": "Contenido",
  "legal.effective": "Vigente desde el {date}",
}

export const legalMessages = { en, es }
