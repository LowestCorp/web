import type { Modules, Settings } from "@/components/dashboard/settings-panel"

/**
 * Asistente del dashboard: entiende frases en inglés o español y las convierte en
 * cambios concretos que el usuario aprueba antes de aplicarse (se guardan con la
 * misma validación que los formularios). Las reglas corren en el navegador; solo lo que no entienden va a la IA del bot (ai-action.ts).
 */

type Key = keyof Modules
export type Change = { id: string; key: Key | "prefix"; title: string; lines: string[]; value: unknown }
export type Reply = { text: string; changes?: Change[]; pending?: Pending; unknown?: boolean }
export type Pending = { key: "welcome" | "goodbye" | "boost" | "levels" | "starboard"; patch: Record<string, unknown>; enabling: boolean }
export type Context = Pick<Settings, "channels" | "roles"> & { prefix: string; modules: Modules }

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
let counter = 0
const uid = () => `c${Date.now().toString(36)}${counter++}`

const MODULE_WORDS: [Key, RegExp][] = [
  ["welcome", /\b(welcome|bienvenid\w*|greet\w*)\b/],
  ["goodbye", /\b(goodbye|despedid\w*|farewell)\b/],
  ["boost", /\b(boosts?|boosting)\b/],
  ["levels", /\b(levels?|leveling|levelling|niveles|nivel|xp)\b/],
  ["starboard", /\bstar ?board\b/],
  ["autorole", /\bauto ?roles?\b|\bautorol\w*/],
  ["antiraid", /\banti ?raid\b|\braid\b/],
  ["logs", /\blogs?\b|\blogging\b|\bregistros?\b/],
]
const LABEL: Record<Key, string> = {
  welcome: "Welcome", goodbye: "Goodbye", boost: "Boosts", levels: "Levels",
  starboard: "Starboard", autorole: "Autoroles", antiraid: "Antiraid", logs: "Logging",
}
const DEFAULTS: Record<"welcome" | "goodbye" | "boost" | "levels", string> = {
  welcome: "Welcome {user.mention} to **{guild.name}**!",
  goodbye: "{user.name} left **{guild.name}**.",
  boost: "Thank you {user.mention} for boosting **{guild.name}**!",
  levels: "GG {user.mention}, you reached **level {level}**!",
}
const LOG_KINDS = ["messages", "members", "moderation", "voice", "server"] as const

const ON = /\b(enable|turn on|switch on|activate|activa\w*|enciende|prende|start|set up|setup|configura)\b/
const OFF = /\b(disable|turn off|switch off|deactivate|desactiva\w*|apaga|stop|quita el|remove the)\b/

function findChannel(text: string, ctx: Context) {
  const mention = text.match(/<#(\d{17,20})>/)
  if (mention) return ctx.channels.find(c => c.id === mention[1])
  const tag = norm(text).match(/#([\w-]+)/)
  if (!tag) return undefined
  const name = tag[1]
  return ctx.channels.find(c => norm(c.name) === name) ?? ctx.channels.find(c => norm(c.name).includes(name))
}

function findRoles(text: string, ctx: Context) {
  const out = new Map<string, { id: string; name: string }>()
  for (const m of text.matchAll(/<@&(\d{17,20})>/g)) {
    const role = ctx.roles?.find(r => r.id === m[1])
    if (role) out.set(role.id, role)
  }
  for (const m of norm(text).matchAll(/@([\w-]+)/g)) {
    const role = ctx.roles?.find(r => norm(r.name).replace(/\s+/g, "-") === m[1] || norm(r.name) === m[1])
      ?? ctx.roles?.find(r => norm(r.name).includes(m[1]))
    if (role) out.set(role.id, role)
  }
  return [...out.values()]
}

function quoted(text: string) {
  const q = text.match(/["“”«]([^"“”»]{2,1500})["“”»]/)
  if (q) return q[1].trim()
  const after = text.match(/\b(?:message|mensaje|msg|text|texto)\s*(?:to|as|=|:|es|a)\s*(.{3,1500})$/i)
  return after ? after[1].trim() : null
}

const channelName = (id: string | null, ctx: Context) => (id ? `#${ctx.channels.find(c => c.id === id)?.name ?? "unknown"}` : "none")

function summary(ctx: Context) {
  const m = ctx.modules
  const on = (b: boolean) => (b ? "on" : "off")
  return [
    `Prefix: ${ctx.prefix}`,
    `Welcome: ${on(m.welcome.enabled)}${m.welcome.enabled ? ` in ${channelName(m.welcome.channelId, ctx)}` : ""}`,
    `Goodbye: ${on(m.goodbye.enabled)}${m.goodbye.enabled ? ` in ${channelName(m.goodbye.channelId, ctx)}` : ""}`,
    `Boosts: ${on(m.boost.enabled)}${m.boost.enabled ? ` in ${channelName(m.boost.channelId, ctx)}` : ""}`,
    `Levels: ${on(m.levels.enabled)}`,
    `Starboard: ${on(m.starboard.enabled)}${m.starboard.enabled ? ` in ${channelName(m.starboard.channelId, ctx)}` : ""}`,
    `Autoroles: ${m.autorole.humans.length} for members, ${m.autorole.bots.length} for bots`,
    `Antiraid: ${on(m.antiraid.massJoin.enabled || m.antiraid.accountAge.enabled || m.antiraid.noAvatar.enabled)}`,
    `Logging: ${LOG_KINDS.filter(k => m.logs[k]).length} of ${LOG_KINDS.length} log types set`,
  ]
}

// Secciones con editor propio: el asistente no las cambia, indica dónde están y sus comandos.
const SECTIONS: [RegExp, string, string][] = [
  [/\b(bump\w*|disboard)\b/, "Bump Reminder", "bumpreminder channel, message, thankyou, autoclean, disable, config"],
  [/\bclown ?board\b/, "Clownboard", "clownboard set, emoji, threshold, ignore, config, reset"],
  [/\b(counters?|contador\w*)\b/, "Counters", "counter add, remove, list"],
  [/\b(timers?|temporizador\w*|recurring messages?)\b/, "Timers", "timer add, activity, view, remove, list"],
  [/\b(auto ?react\w*|reaction ?triggers?)\b/, "Reaction Triggers", "autoreact add, remove, list, clear"],
  [/\bsticky ?roles?\b/, "Sticky Roles", "stickyrole add, remove, list, clear"],
]
export const SUGGESTIONS = [
  "Show my settings",
  "Turn on welcome messages",
  "Set the prefix to !",
  "Enable antiraid and ban raiders",
  "Log moderation to #mod-logs",
]

const HELP = [
  "I can change these for you, and you approve every change before it applies:",
  "• Prefix — “set the prefix to !”",
  "• Welcome, goodbye, boosts, levels — “enable welcome in #general”, “welcome message: \"Hi {user.mention}!\"”",
  "• Starboard — “starboard in #best, 5 stars, emoji ⭐”",
  "• Autoroles — “give @Member to new members”, “add @Bot to bots”",
  "• Antiraid — “enable antiraid”, “ban raiders”, “block accounts under 7 days”, “15 joins in 10 seconds”",
  "• Logging — “log moderation to #mod-logs”, “send all logs to #logs”",
  "• Bump Reminder, Clownboard, Counters, Timers, Reaction Triggers, Sticky Roles — ask about one and I'll point you to its section",
  "Say “show my settings” to see what is on now.",
]

export function reply(input: string, ctx: Context, pending: Pending | null): Reply {
  const text = input.trim()
  const n = norm(text)
  if (!text) return { text: "Tell me what you'd like to change." }

  if (/^(help|ayuda|what can you do|que puedes|commands|\?)/.test(n)) return { text: HELP.join("\n") }
  if (/\b(show|status|summary|settings|resumen|estado|ajustes|configuracion)\b/.test(n) && !ON.test(n) && !OFF.test(n) && !/\bset\b/.test(n)) {
    return { text: ["This is how the server is set up:", ...summary(ctx).map(l => `• ${l}`)].join("\n") }
  }

  const channel = findChannel(text, ctx)
  const off = OFF.test(n)
  const on = !off && ON.test(n)
  const msg = quoted(text)
  const changes: Change[] = []
  const notes: string[] = []

  // Prefix
  const prefix = text.match(/\b(?:prefix|prefijo)\b(?:\s+(?:to|a|as|=|:|is|es))?\s+(\S{1,3})\s*$/i)
  if (prefix) {
    const value = prefix[1]
    if (/^[^\s\p{C}]{1,3}$/u.test(value)) {
      changes.push({ id: uid(), key: "prefix", title: "Change the command prefix", lines: [`${ctx.prefix}  →  ${value}`], value })
    } else notes.push("The prefix must be 1 to 3 characters without spaces.")
  }

  const mentioned = MODULE_WORDS.filter(([, re]) => re.test(n)).map(([k]) => k)

  const guides = mentioned.length ? [] : SECTIONS.filter(([re]) => re.test(n))
  if (guides.length) {
    return { text: guides.map(([, title, commands]) => `Open ${title} in the sidebar to set it up. Discord commands: ${commands}.`).join("\n") }
  }

  // Respuesta a una pregunta pendiente ("¿en qué canal?")
  if (pending && !mentioned.length && channel) {
    const r = build(pending.key, { ...pending.patch, channelId: channel.id }, pending.enabling, ctx, true)
    return r.changes ? { ...r, text: "Here is the change I'd make. Approve to apply it:" } : r
  }

  // Logging
  if (mentioned.includes("logs")) {
    const kinds = LOG_KINDS.filter(k => new RegExp(`\\b${k.slice(0, -1)}\\w*|\\b${k}\\b`).test(n))
    const all = /\b(all|every|todo\w*|todos)\b/.test(n) || !kinds.length
    const target = off ? null : channel?.id
    if (!off && !channel) return { text: "Which channel should the logs go to? Mention it like #mod-logs.", pending: undefined }
    const picked = all ? [...LOG_KINDS] : kinds
    const next = { ...ctx.modules.logs }
    for (const k of picked) next[k] = target ?? null
    changes.push({
      id: uid(), key: "logs", title: off ? "Turn logging off" : "Set up logging",
      lines: picked.map(k => `${k}: ${channelName(ctx.modules.logs[k], ctx)}  →  ${channelName(next[k], ctx)}`), value: next,
    })
  }

  // Antiraid
  if (mentioned.includes("antiraid") || /\b(raiders?|new accounts?|cuentas nuevas)\b/.test(n)) {
    const a = structuredClone(ctx.modules.antiraid)
    const lines: string[] = []
    if (off) {
      a.massJoin.enabled = a.accountAge.enabled = a.noAvatar.enabled = false
      if (a.honeypot) a.honeypot = { channelIds: [], punishments: {} }
      lines.push("All antiraid checks: off")
    } else {
      const join = n.match(/(\d+)\s*(?:joins?|members?|users?|miembros|entradas)\s*(?:in|within|en)\s*(\d+)\s*(?:s|sec\w*|seg\w*)/)
      const days = n.match(/(\d+)\s*(?:days?|dias?)/)
      const action = n.match(/\b(kick|ban|timeout)\b/)
      if (join) { a.massJoin = { ...a.massJoin, enabled: true, threshold: Math.min(100, Math.max(2, +join[1])), seconds: Math.min(300, Math.max(3, +join[2])) }; lines.push(`Mass joins: ${a.massJoin.threshold} in ${a.massJoin.seconds}s`) }
      if (days) { a.accountAge = { ...a.accountAge, enabled: true, days: Math.min(365, Math.max(1, +days[1])) }; lines.push(`Accounts younger than ${a.accountAge.days} days`) }
      if (/\b(no avatar|default avatar|sin avatar|empty profile)\b/.test(n)) { a.noAvatar.enabled = true; lines.push("Accounts without an avatar") }
      if (action) { a.action = action[1] as typeof a.action; lines.push(`Action: ${a.action}`) }
      if (on && !join && !days && !a.massJoin.enabled && !a.accountAge.enabled && !a.noAvatar.enabled) {
        a.massJoin.enabled = true
        lines.push(`Mass joins: ${a.massJoin.threshold} in ${a.massJoin.seconds}s`)
      }
      if (channel && /\b(log|alert|aviso)\w*/.test(n)) { a.logChannel = channel.id; lines.push(`Alerts in ${channelName(channel.id, ctx)}`) }
    }
    if (lines.length) changes.push({ id: uid(), key: "antiraid", title: "Update antiraid", lines, value: a })
  }

  // Autoroles
  if (mentioned.includes("autorole") || /\b(give|add|assign|anade|agrega|da|quita|remove)\b.*@/.test(n)) {
    const roles = findRoles(text, ctx)
    if (!roles.length) {
      if (mentioned.includes("autorole")) return { text: "Which role? Mention it like @Member and say if it is for members or bots." }
    } else {
      const bots = /\bbots?\b/.test(n)
      const remove = /\b(remove|quita|elimina|delete)\b/.test(n)
      const a = { humans: [...ctx.modules.autorole.humans], bots: [...ctx.modules.autorole.bots] }
      const list = bots ? a.bots : a.humans
      for (const r of roles) {
        const i = list.indexOf(r.id)
        if (remove && i >= 0) list.splice(i, 1)
        else if (!remove && i < 0) list.push(r.id)
      }
      if (list.length > 10) notes.push("Autoroles are limited to 10 per group.")
      else changes.push({
        id: uid(), key: "autorole", title: remove ? "Remove autoroles" : "Add autoroles",
        lines: roles.map(r => `${remove ? "Remove" : "Add"} @${r.name} ${remove ? "from" : "to"} ${bots ? "bots" : "new members"}`), value: a,
      })
    }
  }

  // Módulos con mensaje y starboard
  for (const key of mentioned.filter((k): k is Pending["key"] => ["welcome", "goodbye", "boost", "levels", "starboard"].includes(k))) {
    const patch: Record<string, unknown> = {}
    if (channel && !mentioned.includes("logs")) patch.channelId = channel.id
    if (msg && key !== "starboard") patch.message = msg
    if (key === "starboard") {
      const stars = n.match(/(\d+)\s*(?:stars?|reactions?|estrellas?|reacciones)|threshold\s*(\d+)/)
      if (stars) patch.threshold = Math.min(100, Math.max(1, +(stars[1] || stars[2])))
      const emoji = text.match(/emoji\s*(?:to|=|:)?\s*(\S+)/i)
      if (emoji) patch.emoji = emoji[1]
      if (/\bself[- ]?star\b/.test(n)) patch.selfStar = !/\b(no|disable|off|without)\b.*self/.test(n)
    }
    const touches = Object.keys(patch).length > 0
    if (!on && !off && !touches) continue
    const r = build(key, patch, on || (!off && touches), ctx, false, off)
    if (r.changes) changes.push(...r.changes)
    else return r
  }

  if (!changes.length) {
    if (notes.length) return { text: notes.join(" ") }
    return { unknown: true, text: "I didn't catch a change in that. Try “enable welcome in #general”, “set the prefix to !” or say “help” to see what I can do." }
  }
  return { text: `${changes.length === 1 ? "Here is the change" : "Here are the changes"} I'd make. Approve to apply${changes.length === 1 ? " it" : ""}:${notes.length ? `\n${notes.join(" ")}` : ""}`, changes }
}

function build(key: Pending["key"], patch: Record<string, unknown>, enabling: boolean, ctx: Context, answered: boolean, disabling = false): Reply {
  const current = ctx.modules[key] as Record<string, unknown> & { enabled: boolean; channelId: string | null }
  const next: Record<string, unknown> = { ...current, ...patch }
  const lines: string[] = []

  if (disabling) {
    next.enabled = false
    lines.push(`${LABEL[key]}: off`)
  } else {
    next.enabled = true
    if (!next.channelId && !(key === "levels")) {
      return {
        text: `Which channel should ${LABEL[key].toLowerCase()} use? Mention it like #general.`,
        pending: { key, patch, enabling },
      }
    }
    if (key !== "starboard" && !String(next.message ?? "").trim()) next.message = DEFAULTS[key as keyof typeof DEFAULTS]
    if (!current.enabled) lines.push(`${LABEL[key]}: off  →  on`)
    if (patch.channelId) lines.push(`Channel: ${channelName(current.channelId, ctx)}  →  ${channelName(next.channelId as string, ctx)}`)
    if (patch.message) lines.push(`Message: “${String(next.message).slice(0, 120)}”`)
    if (!patch.message && !current.enabled && key !== "starboard") lines.push(`Message: “${String(next.message).slice(0, 120)}”`)
    if (key === "starboard") {
      if (patch.threshold) lines.push(`Stars needed: ${current.threshold} → ${next.threshold}`)
      if (patch.emoji) lines.push(`Emoji: ${current.emoji} → ${next.emoji}`)
      if (patch.selfStar !== undefined) lines.push(`Self-star: ${next.selfStar ? "allowed" : "not allowed"}`)
    }
  }
  if (!lines.length) return { text: `${LABEL[key]} is already set like that.` }
  void answered
  return {
    text: "",
    changes: [{ id: uid(), key, title: disabling ? `Turn off ${LABEL[key].toLowerCase()}` : `Set up ${LABEL[key].toLowerCase()}`, lines, value: next }],
  }
}
