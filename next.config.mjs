let userConfig = undefined
try {
  userConfig = await import('./v0-user-next.config')
} catch (e) {
  // ignore error
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  async headers() {
    const policy = ancestors => [
      "default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'",
      `frame-ancestors ${ancestors}`,
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline'", "img-src 'self' https: data: blob:",
      "font-src 'self' data:", "media-src 'self' https: blob:",
      "connect-src 'self' https://discord.com https://cdn.discordapp.com https://*.discordsays.com https://api.lowest.pro" +
        (process.env.NODE_ENV === "development" ? " ws: wss:" : ""),
    ].join("; ")
    const activity = { source: "/activity", headers: [
      { key: "Content-Security-Policy", value: policy("https://*.discordsays.com https://discord.com https://*.discord.com") },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ] }
    const embedded = { ...activity, source: "/activity/:path*" }
    const mapped = { ...activity, source: "/", has: [
      { type: "query", key: "frame_id" }, { type: "query", key: "instance_id" },
    ] }
    return [{ source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: policy("'none'") },
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    ] }, activity, embedded, mapped, ...["/admin/:path*", "/dashboard/:path*", "/servers", "/auth/:path*"].map(source => ({ source, headers: [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Cache-Control", value: "private, no-store" },
    ] }))]
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    serverActions: { bodySizeLimit: "256kb" },
    optimizePackageImports: ["lucide-react", "framer-motion", "recharts", "date-fns"],
    webpackBuildWorker: true,
    parallelServerBuildTraces: true,
    parallelServerCompiles: true,
  },

  async redirects() {
    // Los docs viven en Mintlify con dominio propio.
    const docs = process.env.NEXT_PUBLIC_DOCS_URL || 'https://docs.lowest.pro'
    return [
      { source: '/docs', destination: docs, permanent: false },
      { source: '/docs/:path*', destination: `${docs}/:path*`, permanent: false },
    ]
  },

  async rewrites() {
    return [
      {
        source: '/api/:path*',
        // API del bot (api.js en el panel). Cambia LOWEST_API_URL si mueves el bot.
        destination: `${process.env.LOWEST_API_URL || 'http://nc.lynxnodes.es:25578'}/:path*`,
      },
    ]
  },
}

mergeConfig(nextConfig, userConfig)

function mergeConfig(nextConfig, userConfig) {
  if (!userConfig) {
    return
  }

  for (const key in userConfig) {
    if (
      typeof nextConfig[key] === 'object' &&
      !Array.isArray(nextConfig[key])
    ) {
      nextConfig[key] = {
        ...nextConfig[key],
        ...userConfig[key],
      }
    } else {
      nextConfig[key] = userConfig[key]
    }
  }
}

export default nextConfig

