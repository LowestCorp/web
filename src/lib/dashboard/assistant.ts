import type { Modules, Settings } from "@/components/dashboard/settings-panel"
import { format } from "@/lib/i18n"
import { dashAssistantMessages } from "@/lib/i18n/areas/dashassistant"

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

type MessageKey = keyof typeof dashAssistantMessages.en
type T = (key: MessageKey, vars?: Record<string, string | number>) => string
const translator = (locale: string): T => (key, vars) =>
  format((locale === "es" ? dashAssistantMessages.es : dashAssistantMessages.en)[key], vars)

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
  ["logs", /\blogs?\b|\blogging\b|\bregistr\w*/],
]
const DEFAULTS: Record<"welcome" | "goodbye" | "boost" | "levels", string> = {
  welcome: "Welcome {user.mention} to **{guild.name}**!",
  goodbye: "{user.name} left **{guild.name}**.",
  boost: "Thank you {user.mention} for boosting **{guild.name}**!",
  levels: "GG {user.mention}, you reached **level {level}**!",
}
const LOG_KINDS = ["messages", "members", "moderation", "voice", "server"] as const
const LOG_KINDS_ES: Record<typeof LOG_KINDS[number], string> = {
  messages: "mensajes?", members: "miembros", moderation: "moderacion", voice: "voz", server: "servidor",
}
const RAID_ACTIONS = [["kick", /\b(kick|expulsa\w*)\b/], ["ban", /\b(ban|banea\w*)\b/], ["timeout", /\b(timeout|aisla\w*)\b/]] as const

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

const channelName = (id: string | null, ctx: Context, t: T) => (id ? `#${ctx.channels.find(c => c.id === id)?.name ?? t("unknownChannel")}` : t("none"))

function summary(ctx: Context, t: T) {
  const m = ctx.modules
  const on = (b: boolean) => t(b ? "on" : "off")
  const where = (enabled: boolean, id: string | null) => (enabled ? t("in", { channel: channelName(id, ctx, t) }) : "")
  return [
    t("sum.prefix", { value: ctx.prefix }),
    `${t("label.welcome")}: ${on(m.welcome.enabled)}${where(m.welcome.enabled, m.welcome.channelId)}`,
    `${t("label.goodbye")}: ${on(m.goodbye.enabled)}${where(m.goodbye.enabled, m.goodbye.channelId)}`,
    `${t("label.boost")}: ${on(m.boost.enabled)}${where(m.boost.enabled, m.boost.channelId)}`,
    `${t("label.levels")}: ${on(m.levels.enabled)}`,
    `${t("label.starboard")}: ${on(m.starboard.enabled)}${where(m.starboard.enabled, m.starboard.channelId)}`,
    t("sum.autorole", { humans: m.autorole.humans.length, bots: m.autorole.bots.length }),
    `${t("label.antiraid")}: ${on(m.antiraid.massJoin.enabled || m.antiraid.accountAge.enabled || m.antiraid.noAvatar.enabled)}`,
    t("sum.logs", { set: LOG_KINDS.filter(k => m.logs[k]).length, total: LOG_KINDS.length }),
  ]
}

// Secciones con editor propio: el asistente no las cambia, indica dónde están y sus comandos.
const SECTIONS: [RegExp, MessageKey, string][] = [
  [/\b(bump\w*|disboard)\b/, "section.bump", "bumpreminder channel, message, thankyou, autoclean, disable, config"],
  [/\bclown ?board\b/, "section.clownboard", "clownboard set, emoji, threshold, ignore, config, reset"],
  [/\b(counters?|contador\w*)\b/, "section.counters", "counter add, remove, list"],
  [/\b(timers?|temporizador\w*|recurring messages?)\b/, "section.timers", "timer add, activity, view, remove, list"],
  [/\b(auto ?react\w*|reaction ?triggers?)\b/, "section.triggers", "autoreact add, remove, list, clear"],
  [/\bsticky ?roles?\b/, "section.sticky", "stickyrole add, remove, list, clear"],
]
export function suggestions(locale: string) {
  const t = translator(locale)
  return ([0, 1, 2, 3, 4] as const).map(i => t(`suggest.${i}`))
}

export function reply(input: string, ctx: Context, pending: Pending | null, locale = "en"): Reply {
  const t = translator(locale)
  const text = input.trim()
  const n = norm(text)
  if (!text) return { text: t("empty") }

  if (/^¿?(help|ayuda|what can you do|que puedes|commands|\?)/.test(n)) return { text: t("help") }
  if (/\b(show|status|summary|settings|resumen|estado|ajustes|configuracion)\b/.test(n) && !ON.test(n) && !OFF.test(n) && !/\bset\b/.test(n)) {
    return { text: [t("setup"), ...summary(ctx, t).map(l => `• ${l}`)].join("\n") }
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
      changes.push({ id: uid(), key: "prefix", title: t("prefix.title"), lines: [`${ctx.prefix}  →  ${value}`], value })
    } else notes.push(t("prefix.invalid"))
  }

  const mentioned = MODULE_WORDS.filter(([, re]) => re.test(n)).map(([k]) => k)

  const guides = mentioned.length ? [] : SECTIONS.filter(([re]) => re.test(n))
  if (guides.length) {
    return { text: guides.map(([, title, commands]) => t("guide", { title: t(title), commands })).join("\n") }
  }

  // Respuesta a una pregunta pendiente ("¿en qué canal?")
  if (pending && !mentioned.length && channel) {
    const r = build(pending.key, { ...pending.patch, channelId: channel.id }, pending.enabling, ctx, true, false, t)
    return r.changes ? { ...r, text: t("approveOne") } : r
  }

  // Logging
  if (mentioned.includes("logs")) {
    const kinds = LOG_KINDS.filter(k => new RegExp(`\\b${k.slice(0, -1)}\\w*|\\b${k}\\b|\\b${LOG_KINDS_ES[k]}\\b`).test(n))
    const all = /\b(all|every|todo\w*|todos)\b/.test(n) || !kinds.length
    const target = off ? null : channel?.id
    if (!off && !channel) return { text: t("logs.which"), pending: undefined }
    const picked = all ? [...LOG_KINDS] : kinds
    const next = { ...ctx.modules.logs }
    for (const k of picked) next[k] = target ?? null
    changes.push({
      id: uid(), key: "logs", title: t(off ? "logs.off" : "logs.setup"),
      lines: picked.map(k => `${t(`kind.${k}`)}: ${channelName(ctx.modules.logs[k], ctx, t)}  →  ${channelName(next[k], ctx, t)}`), value: next,
    })
  }

  // Antiraid
  if (mentioned.includes("antiraid") || /\b(raiders?|new accounts?|cuentas nuevas)\b/.test(n)) {
    const a = structuredClone(ctx.modules.antiraid)
    const lines: string[] = []
    if (off) {
      a.massJoin.enabled = a.accountAge.enabled = a.noAvatar.enabled = false
      if (a.honeypot) a.honeypot = { channelIds: [], punishments: {} }
      lines.push(t("raid.allOff"))
    } else {
      const join = n.match(/(\d+)\s*(?:joins?|members?|users?|miembros|entradas)\s*(?:in|within|en)\s*(\d+)\s*(?:s|sec\w*|seg\w*)/)
      const days = n.match(/(\d+)\s*(?:days?|dias?)/)
      const action = RAID_ACTIONS.find(([, re]) => re.test(n))?.[0]
      if (join) { a.massJoin = { ...a.massJoin, enabled: true, threshold: Math.min(100, Math.max(2, +join[1])), seconds: Math.min(300, Math.max(3, +join[2])) }; lines.push(t("raid.massJoins", { count: a.massJoin.threshold, seconds: a.massJoin.seconds })) }
      if (days) { a.accountAge = { ...a.accountAge, enabled: true, days: Math.min(365, Math.max(1, +days[1])) }; lines.push(t("raid.age", { days: a.accountAge.days })) }
      if (/\b(no avatar|default avatar|sin avatar|empty profile)\b/.test(n)) { a.noAvatar.enabled = true; lines.push(t("raid.noAvatar")) }
      if (action) { a.action = action; lines.push(t("raid.action", { action: t(`action.${a.action}`) })) }
      if (on && !join && !days && !a.massJoin.enabled && !a.accountAge.enabled && !a.noAvatar.enabled) {
        a.massJoin.enabled = true
        lines.push(t("raid.massJoins", { count: a.massJoin.threshold, seconds: a.massJoin.seconds }))
      }
      if (channel && /\b(log|alert|aviso)\w*/.test(n)) { a.logChannel = channel.id; lines.push(t("raid.alerts", { channel: channelName(channel.id, ctx, t) })) }
    }
    if (lines.length) changes.push({ id: uid(), key: "antiraid", title: t("raid.update"), lines, value: a })
  }

  // Autoroles
  if (mentioned.includes("autorole") || /\b(give|add|assign|anade|agrega|da|quita|remove)\b.*@/.test(n)) {
    const roles = findRoles(text, ctx)
    if (!roles.length) {
      if (mentioned.includes("autorole")) return { text: t("role.which") }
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
      if (a.humans.length + a.bots.length > 20) notes.push(t("role.limit"))
      else changes.push({
        id: uid(), key: "autorole", title: t(remove ? "role.removeTitle" : "role.addTitle"),
        lines: roles.map(r => t(`role.${remove ? "remove" : "add"}${bots ? "Bots" : "Members"}`, { role: r.name })), value: a,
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
    const r = build(key, patch, on || (!off && touches), ctx, false, off, t)
    if (r.changes) changes.push(...r.changes)
    else return r
  }

  if (!changes.length) {
    if (notes.length) return { text: notes.join(" ") }
    return { unknown: true, text: t("notUnderstood") }
  }
  return { text: `${t(changes.length === 1 ? "approveOne" : "approveMany")}${notes.length ? `\n${notes.join(" ")}` : ""}`, changes }
}

function build(key: Pending["key"], patch: Record<string, unknown>, enabling: boolean, ctx: Context, answered: boolean, disabling: boolean, t: T): Reply {
  const label = t(`label.${key}`)
  const current = ctx.modules[key] as Record<string, unknown> & { enabled: boolean; channelId: string | null }
  const next: Record<string, unknown> = { ...current, ...patch }
  const lines: string[] = []

  if (disabling) {
    next.enabled = false
    lines.push(t("build.off", { label }))
  } else {
    next.enabled = true
    if (!next.channelId && !(key === "levels")) {
      return {
        text: t("build.which", { label: label.toLowerCase() }),
        pending: { key, patch, enabling },
      }
    }
    if (key !== "starboard" && !String(next.message ?? "").trim()) next.message = DEFAULTS[key as keyof typeof DEFAULTS]
    if (!current.enabled) lines.push(t("build.on", { label }))
    if (patch.channelId) lines.push(t("build.channel", { from: channelName(current.channelId, ctx, t), to: channelName(next.channelId as string, ctx, t) }))
    if (patch.message) lines.push(t("build.message", { message: String(next.message).slice(0, 120) }))
    if (!patch.message && !current.enabled && key !== "starboard") lines.push(t("build.message", { message: String(next.message).slice(0, 120) }))
    if (key === "starboard") {
      if (patch.threshold) lines.push(t("build.stars", { from: String(current.threshold), to: String(next.threshold) }))
      if (patch.emoji) lines.push(t("build.emoji", { from: String(current.emoji), to: String(next.emoji) }))
      if (patch.selfStar !== undefined) lines.push(t(next.selfStar ? "build.selfStarOn" : "build.selfStarOff"))
    }
  }
  if (!lines.length) return { text: t("build.same", { label }) }
  void answered
  return {
    text: "",
    changes: [{ id: uid(), key, title: t(disabling ? "build.turnOff" : "build.setUp", { label: label.toLowerCase() }), lines, value: next }],
  }
}
