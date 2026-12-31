/** Second batch of ready-made templates, with their Spanish names and descriptions. */

export interface ExtraTemplate {
  id: string
  name: string
  description: string
  es: [name: string, description: string]
  category: "Members" | "Channels" | "Community" | "Moderation" | "Tickets"
  icon: string
  feature: string
  script: string
}

const PURPLE = "#7c5cbf"
const box = (...parts: string[]) => `{container}{color: ${PURPLE}}${parts.join("")}{/container}`
const text = (content: string) => `{content: ${content}}`
const line = "{separator}"
const reply = (label: string, emoji: string, answer: string) => `{button1}{button: gray && row && 1 && ${label} && ${emoji} && reply: ${answer}}`
const link = (label: string, emoji: string, url: string) => `{button1}{button: link && row && 1 && ${label} && ${emoji} && ${url}}`
const embed = (...parts: string[]) => ["{embed}", `{color: ${PURPLE}}`, ...parts].join("$v")

function make(
  category: ExtraTemplate["category"],
  icon: string,
  id: string,
  name: string,
  description: string,
  es: [string, string],
  script: string,
  feature = "message",
): ExtraTemplate {
  return { id, name, description, es, category, icon, feature, script }
}

export const EXTRA_TEMPLATES: ExtraTemplate[] = [
  make("Members", "hand", "welcome-card", "Welcome card", "A compact welcome with the member's avatar.", ["Tarjeta de bienvenida", "Una bienvenida compacta con el avatar del miembro."],
    box(text("### Welcome, {user.display_name}\n{user.mention} is member **#{guild.count}**."), "{thumbnail: {user.avatar}}"), "welcome"),
  make("Members", "scroll", "welcome-steps", "First steps", "Welcome with a short checklist for newcomers.", ["Primeros pasos", "Bienvenida con una lista corta para los nuevos."],
    box(text("## Hello {user.mention}\nThree things to do first:"), line, text("**1.** Read the rules\n**2.** Choose your roles\n**3.** Introduce yourself"), line, text("-# Ask anyone if you get lost")), "welcome"),
  make("Members", "gift", "birthday", "Birthday", "Wish a member a happy birthday.", ["Cumpleaños", "Felicita a un miembro por su cumpleaños."],
    box(text("### 🎂 Happy birthday, {user.display_name}!\nEveryone in **{guild.name}** hopes your day is a great one."), "{thumbnail: {user.avatar}}", reply("Send wishes", "🎉", "You wished them a happy birthday!"))),
  make("Members", "users", "introduction", "Introductions", "A form people can copy to introduce themselves.", ["Presentaciones", "Un formato para que la gente se presente."],
    box(text("### Introduce yourself\nCopy this and fill it in:"), text("> **Name:**\n> **From:**\n> **I like:**\n> **Fun fact:**"))),
  make("Members", "level", "level-card", "Level up card", "A level up message with the avatar on the side.", ["Tarjeta de nivel", "Aviso de nivel con el avatar al lado."],
    box(text("### Level {level}\n{user.mention} keeps climbing."), "{thumbnail: {user.avatar}}"), "level"),
  make("Members", "gem", "booster-perks", "Booster perks", "Show what boosters get.", ["Ventajas de booster", "Muestra lo que reciben los boosters."],
    box(text("## 💎 Booster perks\n**{guild.boost_count}** boosts and counting."), line, text("• Your own role colour and icon\n• Image and reaction permissions\n• A private lounge\n• Extra giveaway entries"), line, text("-# Thank you for supporting {guild.name}"))),
  make("Members", "leave", "farewell-card", "Farewell card", "A calm goodbye with the avatar.", ["Tarjeta de despedida", "Una despedida tranquila con el avatar."],
    box(text("### See you, {user.name}\nWe are {guild.count} now. The door stays open."), "{thumbnail: {user.avatar}}"), "goodbye"),
  make("Members", "hand", "member-spotlight", "Member spotlight", "Highlight someone who helps the community.", ["Miembro destacado", "Destaca a alguien que ayuda a la comunidad."],
    box(text("-# Member of the month"), text("## {user.display_name}\nAlways around to help and keeps the chat kind."), "{thumbnail: {user.avatar}}", reply("Applaud", "👏", "Applause sent!"))),

  make("Channels", "hash", "channel-guide", "Server map", "A map of the main channels.", ["Mapa del servidor", "Un mapa de los canales principales."],
    box(text("## Where everything is"), line, text("**Start here**\n> rules, news and roles\n**Hang out**\n> general, media and bots\n**Voice**\n> lounges, music and games"), "{separator}", text("-# Edit these to match your channels"))),
  make("Channels", "bell", "slowmode", "Slow down", "Explain why slowmode is on.", ["Más despacio", "Explica por qué hay modo lento."],
    box(text("### 🐢 Slowmode is on\nThe chat is moving fast. Take a breath, we will lift it soon."))),
  make("Channels", "megaphone", "media-rules", "Media channel", "Rules for an image channel.", ["Canal de fotos", "Reglas para un canal de imágenes."],
    box(text("### 📷 #{channel.name}\nPost photos, art and clips."), line, text("• Credit other people's work\n• Keep comments in threads\n• Nothing unsafe for work"))),
  make("Channels", "reply", "bot-commands", "Bot channel", "Point people to the channel for commands.", ["Canal de comandos", "Indica dónde usar los comandos."],
    box(text("### 🤖 Commands go here\nTry `,help` to see what the bot can do, or `,jumble` to start a game."))),
  make("Channels", "calendar", "counting-rules", "Counting", "Rules for a counting channel.", ["Contar", "Reglas para un canal de conteo."],
    box(text("### 🔢 Count together\nOne number per message, no counting twice in a row. A mistake starts it over."))),
  make("Channels", "mic", "music-guide", "Music commands", "The music commands at a glance.", ["Comandos de música", "Los comandos de música de un vistazo."],
    box(text("### 🎵 Music\nJoin a voice channel, then:"), line, text("`,play <song>` queue a song\n`,skip` next one\n`,queue` what is coming\n`,lyrics` sing along"))),
  make("Channels", "bell", "quiet-hours", "Quiet hours", "Announce a calmer time of day.", ["Horas tranquilas", "Anuncia un momento más calmado del día."],
    box(text("### 🌙 Quiet hours\nIt is late for many of us. Keep pings low until morning."))),

  make("Community", "scroll", "faq", "FAQ", "Common questions with their answers.", ["Preguntas frecuentes", "Dudas comunes con sus respuestas."],
    box(text("## Questions people ask"), line, text("**How do I get a role?**\nUse the role panel."), line, text("**Can I promote my server?**\nOnly where promotion is allowed."), line, text("**Who do I contact?**\nOpen a ticket."))),
  make("Community", "megaphone", "changelog", "Server update", "List what was added, changed and removed.", ["Novedades del servidor", "Lista lo añadido, cambiado y quitado."],
    box(text("-# Update · {date.now_short}\n## What's new"), line, text("**Added**\n• A new channel\n**Changed**\n• Cleaner roles\n**Removed**\n• Old clutter"))),
  make("Community", "tags", "poll-post", "Quick vote", "Ask a question with two buttons.", ["Votación rápida", "Una pregunta con dos botones."],
    box(text("### Movie night or game night?\nTap your pick."), "{button1}{button: gray && row && 1 && Movie && 🎬 && reply: Movie night, noted!}{button: gray && row && 1 && Games && 🎮 && reply: Game night, noted!}")),
  make("Community", "calendar", "weekly-schedule", "Weekly schedule", "Show the week's activities.", ["Agenda semanal", "Muestra las actividades de la semana."],
    box(text("## This week at {guild.name}"), line, text("**Mon** · chill voice\n**Wed** · art prompt\n**Fri** · game night\n**Sun** · movie"), line, text("-# Times may change"))),
  make("Community", "gift", "giveaway-winner", "Giveaway winner", "Congratulate the winner.", ["Ganador del sorteo", "Felicita a quien ganó."],
    box(text("### 🏆 We have a winner\n{user.mention} takes the prize. Open a ticket within 48 hours to claim it."), "{thumbnail: {user.avatar}}")),
  make("Community", "users", "partnership", "Partnership", "Present a partner server.", ["Alianza", "Presenta un servidor aliado."],
    box(text("-# Partner\n## Server name\nOne or two lines about who they are and why you like them."), link("Join them", "🤝", "https://discord.com"))),
  make("Community", "megaphone", "socials-links", "Our links", "Buttons to your social pages.", ["Nuestras redes", "Botones a tus redes sociales."],
    box(text("### Follow us"), "{button1}{button: link && row && 1 && Videos && ▶️ && https://youtube.com}{button: link && row && 1 && Streams && 🎥 && https://twitch.tv}{button: link && row && 1 && Posts && 📷 && https://instagram.com}")),
  make("Community", "scroll", "art-contest", "Art contest", "Theme, dates and rules for a contest.", ["Concurso de arte", "Tema, fechas y reglas de un concurso."],
    box(text("## 🎨 Art contest\n**Theme:** night sky\n**Deadline:** two weeks from today"), line, text("• Your own work only\n• One entry each\n• Vote with reactions"), reply("Count me in", "🖌️", "Good luck, {user.mention}!"))),
  make("Community", "tags", "colour-roles", "Colour roles", "A menu that explains the colour roles.", ["Roles de color", "Un menú que explica los roles de color."],
    box(text("### Pick a colour\nSee how to get each one."), "{select1}{select: 1 && Choose a colour && 1 && 1 && enabled}{option: 1 && Violet && Calm and deep && 🟣 && reply: Ask a mod for **Violet**.}{option: 2 && Blue && Cool and clear && 🔵 && reply: Ask a mod for **Blue**.}{option: 3 && Green && Fresh && 🟢 && reply: Ask a mod for **Green**.}")),
  make("Community", "bell", "ping-roles", "Ping roles", "Let people choose what notifies them.", ["Roles de aviso", "Que cada quien elija sus avisos."],
    box(text("### Notifications\nOnly get pinged for what you care about."), "{select1}{select: 1 && What should ping you && 1 && 1 && enabled}{option: 1 && Announcements && Important news && 📣 && reply: Ask a mod for **Announcements**.}{option: 2 && Events && Game and movie nights && 📅 && reply: Ask a mod for **Events**.}{option: 3 && Giveaways && Prizes && 🎁 && reply: Ask a mod for **Giveaways**.}")),
  make("Community", "megaphone", "stream-live", "Going live", "Tell people a stream started.", ["En directo", "Avisa que empezó un directo."],
    box(text("### 🔴 Live now\nCome watch and say hi in chat."), link("Watch", "📺", "https://twitch.tv"))),
  make("Community", "gem", "support-us", "Support the server", "Ways to help the server grow.", ["Apoya el servidor", "Formas de ayudar a crecer."],
    box(text("### Help {guild.name} grow"), line, text("• Boost the server\n• Bump it\n• Invite a friend\n• Join an event"))),

  make("Moderation", "gavel", "punishment-guide", "Punishment ladder", "Explain what happens after each warning.", ["Escala de sanciones", "Explica qué pasa tras cada advertencia."],
    box(text("## How warnings work"), line, text("**1 warning** · reminder\n**2 warnings** · short timeout\n**3 warnings** · one day timeout\n**4 warnings** · removal"), line, text("-# Serious cases skip steps"))),
  make("Moderation", "alert", "anti-scam", "Scam alert", "Warn members about fake links.", ["Alerta de estafas", "Advierte sobre enlaces falsos."],
    box(text("### ⚠️ Watch out for scams\n• Staff never ask for your password\n• Free Nitro links are almost always fake\n• Do not scan codes strangers send"), line, text("-# Report anything suspicious"))),
  make("Moderation", "shield", "verify-info", "Verification help", "Tell newcomers how to get access.", ["Ayuda de verificación", "Explica cómo conseguir acceso."],
    box(text("### Verify to get in\nFinish the verification step to see the rest of the server."), reply("It isn't working", "❓", "Open a ticket or wait for a moderator, {user.mention}."))),
  make("Moderation", "lock", "unlock", "Unlocked", "Say the server is open again.", ["Desbloqueado", "Avisa que el servidor volvió a abrir."],
    box(text("### 🔓 We're open again\nThanks for your patience. Carry on."))),
  make("Moderation", "clipboard", "report-guide", "How to report", "What to include in a report.", ["Cómo reportar", "Qué incluir en un reporte."],
    box(text("### Reporting someone"), line, text("Include:\n• Who did it\n• A screenshot or message link\n• What happened"), line, text("-# Don't argue back, just report"))),
  make("Moderation", "scroll", "voice-rules", "Voice rules", "Manners for voice channels.", ["Reglas de voz", "Modales en los canales de voz."],
    box(text("### 🎙️ In voice\n• No ear rape or soundboard spam\n• Ask before recording\n• Use push to talk if it is noisy"))),
  make("Moderation", "shield", "age-reminder", "Age reminder", "Remind members of the minimum age.", ["Edad mínima", "Recuerda la edad mínima."],
    embed("{title: Age requirement}", "{description: Discord requires you to be at least 13, or older where your country says so. Accounts under age are removed.}", "{footer: {guild.name} staff}")),

  make("Tickets", "ticket", "ticket-types", "Ticket types", "A menu explaining each kind of ticket.", ["Tipos de ticket", "Un menú que explica cada tipo."],
    box(text("### What do you need?"), "{select1}{select: 1 && Pick a topic && 1 && 1 && enabled}{option: 1 && Question && Anything about the server && ❓ && reply: Ask it in a ticket and we will answer.}{option: 2 && Report && Someone broke a rule && 🚨 && reply: Bring screenshots to your ticket.}{option: 3 && Partnership && Work together && 🤝 && reply: Include your server invite and member count.}")),
  make("Tickets", "inbox", "ticket-hours", "Support hours", "When staff usually answer.", ["Horario de soporte", "Cuándo suele responder el staff."],
    box(text("### 🕒 Support hours\nWe are volunteers. Most tickets are answered the same day, nights and weekends can take longer."))),
  make("Tickets", "inbox", "ticket-closing", "Closing notice", "Say goodbye before closing a ticket.", ["Aviso de cierre", "Despide antes de cerrar un ticket."],
    box(text("### All sorted?\nThis ticket closes soon. Write here if you still need help."))),
  make("Tickets", "clipboard", "report-form", "Report form", "Questions to answer inside a report ticket.", ["Formulario de reporte", "Preguntas para un ticket de reporte."],
    embed("{title: Tell us what happened}", "{description: Answer below, one message is enough.}", "{field: Who && Name or ID}", "{field: What && What they did}", "{field: Proof && Screenshots or links}")),
  make("Tickets", "ticket", "partner-apply", "Partner requests", "Requirements to become a partner.", ["Pedir alianza", "Requisitos para ser aliado."],
    box(text("## Partner with us"), line, text("• At least 100 members\n• An active chat\n• Family friendly"), reply("How to apply", "📨", "Open a ticket and send your invite, {user.mention}."))),
]
