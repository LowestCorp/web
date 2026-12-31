const en = {
  "verify.title": "Verification",
  "verify.intro": "Sign in with Discord to verify in {server}.",
  "verify.linked": "You need one of these accounts connected and verified on your Discord profile: {accounts}.",
  "verify.alts": "This server checks for second accounts. We store a one-way fingerprint of your browser and network for {days} days, never your IP address.",
  "verify.button": "Continue with Discord",
  "verify.again": "Try again",
  "verify.off": "This server is not using website verification right now.",
  "verify.missing": "We couldn't load this server. Check the link or try again in a moment.",
  "verify.privacy": "Privacy Policy",
  "verify.status.ok": "You are verified. You can go back to Discord.",
  "verify.status.review": "Staff are going to look at your request. You will hear back in Discord.",
  "verify.status.denied": "Staff turned down your verification.",
  "verify.status.outside": "Join the server first, then verify.",
  "verify.status.screening": "Accept the server rules in Discord first, then try again.",
  "verify.status.linked": "We didn't find a verified account of the right kind. Connect it in Discord under User Settings, Connections, and try again.",
  "verify.status.wait": "Too many wrong answers. Wait a while before trying again.",
  "verify.status.broken": "You passed, but the bot could not give you the role. Tell the server staff.",
  "verify.status.error": "Discord could not sign you in. Try again.",
}

const es: typeof en = {
  "verify.title": "Verificación",
  "verify.intro": "Inicia sesión con Discord para verificarte en {server}.",
  "verify.linked": "Necesitas una de estas cuentas conectada y verificada en tu perfil de Discord: {accounts}.",
  "verify.alts": "Este servidor comprueba si hay cuentas secundarias. Guardamos una huella irreversible de tu navegador y tu red durante {days} días, nunca tu dirección IP.",
  "verify.button": "Continuar con Discord",
  "verify.again": "Volver a intentarlo",
  "verify.off": "Este servidor no está usando la verificación web ahora mismo.",
  "verify.missing": "No pudimos cargar este servidor. Revisa el enlace o prueba en un momento.",
  "verify.privacy": "Política de privacidad",
  "verify.status.ok": "Ya estás verificado. Puedes volver a Discord.",
  "verify.status.review": "El staff va a revisar tu solicitud. Te responderán en Discord.",
  "verify.status.denied": "El staff rechazó tu verificación.",
  "verify.status.outside": "Entra primero en el servidor y después verifícate.",
  "verify.status.screening": "Acepta primero las reglas del servidor en Discord y vuelve a intentarlo.",
  "verify.status.linked": "No encontramos una cuenta verificada del tipo correcto. Conéctala en Discord, en Ajustes de usuario, Conexiones, y prueba otra vez.",
  "verify.status.wait": "Demasiadas respuestas incorrectas. Espera un rato antes de volver a intentarlo.",
  "verify.status.broken": "Has pasado, pero el bot no pudo darte el rol. Avisa al staff del servidor.",
  "verify.status.error": "Discord no pudo iniciar tu sesión. Prueba otra vez.",
}

export const verifyMessages = { en, es }
export type VerifyKey = keyof typeof en
