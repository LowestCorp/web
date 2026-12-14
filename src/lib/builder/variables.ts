export interface Variable {
  key: string
  description: string
  example: string
}

export const VARIABLES: { group: string; items: Variable[] }[] = [
  {
    group: "User",
    items: [
      { key: "user.mention", description: "Mentions the user", example: "@derrick" },
      { key: "user.name", description: "Username", example: "derrick" },
      { key: "user.display_name", description: "Display name", example: "Derrick" },
      { key: "user.id", description: "User ID", example: "593921296224747521" },
      { key: "user.avatar", description: "Avatar URL", example: "https://cdn.discordapp.com/embed/avatars/0.png" },
      { key: "user.created_at", description: "Account creation date", example: "Jan 4, 2021" },
      { key: "user.join_position", description: "Join position", example: "1204" },
      { key: "user.join_position_suffix", description: "Join position with suffix", example: "1204th" },
    ],
  },
  {
    group: "Server",
    items: [
      { key: "guild.name", description: "Server name", example: "lowest" },
      { key: "guild.id", description: "Server ID", example: "1244013093978243115" },
      { key: "guild.count", description: "Member count", example: "1204" },
      { key: "guild.icon", description: "Server icon URL", example: "/lowest.png" },
      { key: "guild.boost_count", description: "Number of boosts", example: "14" },
      { key: "guild.boost_tier", description: "Boost level", example: "2" },
      { key: "guild.owner", description: "Mentions the owner", example: "@owner" },
    ],
  },
  {
    group: "Other",
    items: [
      { key: "channel.mention", description: "Mentions the channel", example: "#general" },
      { key: "channel.name", description: "Channel name", example: "general" },
      { key: "date.now", description: "Full date", example: "Monday, December 14, 2026" },
      { key: "date.now_short", description: "Short date", example: "12/14/2026" },
      { key: "date.timestamp", description: "Relative time", example: "just now" },
    ],
  },
]

export const ALL_VARIABLES = VARIABLES.flatMap(g => g.items)

export const FEATURES = [
  { id: "embed", label: "Embed", command: ",createembed #channel <script>", vars: ["user", "guild", "channel", "date"] },
  { id: "welcome", label: "Welcome message", command: ",welcome add #channel <script>", vars: ["user", "guild", "date"] },
  { id: "goodbye", label: "Goodbye message", command: ",goodbye add #channel <script>", vars: ["user", "guild", "date"] },
  { id: "boost", label: "Boost message", command: ",boost add #channel <script>", vars: ["user", "guild", "date"] },
] as const

export type FeatureId = (typeof FEATURES)[number]["id"]

/** Reemplaza variables por sus ejemplos (para la vista previa). */
export function preview(text: string) {
  return text.replace(/\{([a-z_]+\.[a-z_]+)\}/g, (m, k) => ALL_VARIABLES.find(v => v.key === k)?.example ?? m)
}
