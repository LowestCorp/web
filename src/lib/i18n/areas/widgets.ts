/** Strings of the standalone components in src/components (mobile menu, status image). */
const en = {
  "menu.open": "Open menu",
  "menu.close": "Close menu",
  "menu.add": "Add to Discord",
  "statusImage.loading": "Loading status...",
  "statusImage.error": "Failed to load status image",
  "statusImage.retry": "Retry",
  "statusImage.alt": "Current System Status",
  "statusImage.refresh": "Auto-refreshes every {seconds}s",
}

const es: Record<keyof typeof en, string> = {
  "menu.open": "Abrir menú",
  "menu.close": "Cerrar menú",
  "menu.add": "Añadir a Discord",
  "statusImage.loading": "Cargando el estado...",
  "statusImage.error": "No se pudo cargar la imagen de estado",
  "statusImage.retry": "Reintentar",
  "statusImage.alt": "Estado actual del sistema",
  "statusImage.refresh": "Se actualiza cada {seconds} s",
}

export const widgetMessages = { en, es }
