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

export const verifyMessages = { en }
export type VerifyKey = keyof typeof en
