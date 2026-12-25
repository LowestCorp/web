export type VarGroup = "Member" | "Server" | "Date" | "Level"

export interface Variable {
  key: string
  description: string
  example: string
  group: VarGroup
  /** Sale en la lista corta (sin feature elegida). */
  common?: boolean
}

const v = (group: VarGroup, key: string, description: string, example: string, common = false): Variable => ({ key, description, example, group, common })

const AVATAR = "https://cdn.discordapp.com/embed/avatars/0.png"
const ICON = "/api/lowest/logo.png?variant=avatar"

export const VARIABLES: Variable[] = [
  // Member
  v("Member", "user.mention", "Pings the member", "@ilicitar", true),
  v("Member", "user.name", "Their username", "ilicitar", true),
  v("Member", "user.display_name", "The name shown in the server", "ilicitar", true),
  v("Member", "user.avatar", "Link to their profile picture", AVATAR, true),
  v("Member", "user.id", "Their user ID", "1453149320546095198", true),
  v("Member", "user", "Username (mentions in old messages)", "ilicitar"),
  v("Member", "user.tag", "Username with the old #tag if they have one", "ilicitar"),
  v("Member", "user.display_avatar", "The avatar people see in this server", AVATAR),
  v("Member", "user.guild_avatar", "Their server avatar, or the normal one", AVATAR),
  v("Member", "user.bot", "Yes if the account is a bot", "No"),
  v("Member", "user.color", "Hex color of their top colored role", "#7c5cbf"),
  v("Member", "user.badges", "Names of their profile badges", "Active Developer"),
  v("Member", "user.badges_icons", "Their badges as icons", "🛠️"),
  v("Member", "user.created_at", "When the account was made", "January 4, 2021"),
  v("Member", "user.created_at_timestamp", "Account creation as a Unix number", "1609718400"),
  v("Member", "user.joined_at", "When they joined this server", "December 14, 2026"),
  v("Member", "user.joined_at_timestamp", "Join date as a Unix number", "1797292800"),
  v("Member", "user.join_position", "Which member number they were", "1204"),
  v("Member", "user.join_position_suffix", "Member number with st/nd/rd/th", "1204th"),
  v("Member", "user.role_list", "Every role they have, as mentions", "@Member, @Verified"),
  v("Member", "user.role_text_list", "Every role they have, as text", "Member, Verified"),
  v("Member", "user.top_role", "Their highest role", "@Member"),
  v("Member", "user.role_count", "How many roles they have", "2"),
  v("Member", "user.boost", "Yes if they boost the server", "No"),
  v("Member", "user.boost_since", "Since when they boost", "Never"),
  v("Member", "user.boost_since_timestamp", "Boost start as a Unix number", ""),
  // Server
  v("Server", "guild.name", "The server's name", "lowest", true),
  v("Server", "guild.icon", "Link to the server icon", ICON, true),
  v("Server", "guild.count", "How many members there are", "1,204", true),
  v("Server", "guild.id", "The server ID", "1282883439787511809", true),
  v("Server", "guild.banner", "Link to the server banner", ""),
  v("Server", "guild.boost_count", "How many boosts it has", "14", true),
  v("Server", "guild.boost_tier", "Boost level, 0 to 3", "2", true),
  v("Server", "guild.owner", "Pings the owner", "@owner"),
  v("Server", "guild.owner_id", "The owner's user ID", "1453149320546095198"),
  v("Server", "guild.shard", "Shard that handles the server", "0"),
  v("Server", "guild.created_at", "When the server was made", "August 1, 2024"),
  v("Server", "guild.created_at_timestamp", "Creation as a Unix number", "1722470400"),
  v("Server", "guild.emoji_count", "Number of custom emojis", "48"),
  v("Server", "guild.role_count", "Number of roles", "31"),
  v("Server", "guild.preferred_locale", "The server's language", "en-US"),
  v("Server", "guild.key_features", "Discord features it has", "COMMUNITY, NEWS"),
  v("Server", "guild.splash", "Invite background image", ""),
  v("Server", "guild.discovery", "Discovery splash image", ""),
  v("Server", "guild.vanity", "Custom invite code", "lowest"),
  v("Server", "guild.max_presences", "Most members that can be online", "25000"),
  v("Server", "guild.max_members", "Member limit", "500000"),
  v("Server", "guild.max_video_channel_users", "People allowed in a video call", "25"),
  v("Server", "guild.afk_timeout", "Seconds until AFK", "300"),
  v("Server", "guild.afk_channel", "The AFK voice channel", "#afk"),
  v("Server", "guild.channels", "Names of every channel", "general, rules"),
  v("Server", "guild.channels_count", "How many channels there are", "42"),
  v("Server", "guild.text_channels", "The text channels", "#general, #rules"),
  v("Server", "guild.text_channels_count", "How many text channels", "30"),
  v("Server", "guild.voice_channels", "The voice channels", "#General"),
  v("Server", "guild.voice_channels_count", "How many voice channels", "8"),
  v("Server", "guild.category_channels", "The categories", "Info, Chat"),
  v("Server", "guild.category_channels_count", "How many categories", "4"),
  v("Server", "channel.mention", "Pings the channel", "#general"),
  v("Server", "channel.name", "The channel's name", "general"),
  v("Server", "channel.id", "The channel ID", "1282883440248750123"),
  // Date
  v("Date", "date.now", "Today's date", "Tuesday, December 15, 2026", true),
  v("Date", "date.now_short", "Today's date, short", "12/15/2026"),
  v("Date", "date.now_shorter", "Month and day", "12/15"),
  v("Date", "date.now_proper", "Date and time, shown in each reader's time zone", "December 15, 2026 10:31 AM"),
  v("Date", "date.timestamp", "Relative time, like just now", "just now"),
  v("Date", "date.utc_now", "Today's date in UTC", "Tuesday, December 15, 2026"),
  v("Date", "date.utc_timestamp", "Now as a Unix number", "1797374400"),
  v("Date", "date.utc_now_proper", "Date and time in UTC", "Tuesday, December 15, 2026 at 3:31 PM"),
  v("Date", "date.utc_now_short", "Short UTC date", "12/15/2026"),
  v("Date", "date.utc_now_shorter", "UTC month and day", "12/15"),
  v("Date", "time.now", "Current time", "10:31 AM"),
  v("Date", "time.now_military", "Current time, 24 hours", "10:31"),
  v("Date", "time.utc_now", "Current UTC time", "3:31 PM"),
  v("Date", "time.utc_now_military", "Current UTC time, 24 hours", "15:31"),
  // Level
  v("Level", "level", "The level they just reached", "12"),
]

export const ALL_VARIABLES = VARIABLES

/* ───────────── features (Pick a Feature) ───────────── */

export interface Feature {
  id: string
  label: string
  category: "Messages" | "Members" | "Channels"
  command: string
  limit: number
  description: string
  extra?: VarGroup
  icon: string
}

export const FEATURES: Feature[] = [
  { id: "message", label: "Message", category: "Messages", command: ",ce [#channel] <script>", limit: 6000, description: "Send the message anywhere with the ce command.", icon: "message" },
  { id: "welcome", label: "Welcome", category: "Members", command: ",welcome add #channel <script>", limit: 4000, description: "Sent when someone joins the server.", icon: "join" },
  { id: "goodbye", label: "Goodbye", category: "Members", command: ",goodbye add #channel <script>", limit: 4000, description: "Sent when someone leaves the server.", icon: "leave" },
  { id: "boost", label: "Boost", category: "Members", command: ",boosts add #channel <message>", limit: 4000, description: "Sent when someone boosts the server.", icon: "boost" },
  { id: "level", label: "Level Up", category: "Members", command: ",levels message <script>", limit: 2000, description: "Sent when a member reaches a new level.", extra: "Level", icon: "level" },
  { id: "autoresponder", label: "Auto Responder", category: "Channels", command: ",autoresponder add <trigger>, <script>", limit: 2000, description: "Sent when a message matches a trigger.", icon: "reply" },
]

export const FEATURE_CATEGORIES = ["Messages", "Members", "Channels"] as const

/** Variables que tiene cada feature (sin feature = la lista corta). */
export function variablesFor(feature?: Feature | null) {
  if (!feature) return VARIABLES.filter(x => x.common)
  return VARIABLES.filter(x => x.group !== "Level" || feature.extra === "Level")
}

/** Reemplaza variables por sus ejemplos (para la vista previa). */
export function preview(text: string) {
  return text.replace(/\{([a-z_]+(?:\.[a-z_]+)?)\}/g, (m, k) => {
    const found = VARIABLES.find(x => x.key === k)
    return found ? found.example : m
  })
}
