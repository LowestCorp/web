let userConfig = undefined
try {
  userConfig = await import('./v0-user-next.config')
} catch (e) {
  // ignore error
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  async headers() {
    const activity = { source: "/activity", headers: [
      { key: "Content-Security-Policy", value: "frame-ancestors https://*.discordsays.com https://discord.com; base-uri 'self'" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ] }
    const embedded = { ...activity, source: "/activity/:path*" }
    return [activity, embedded, ...["/admin/:path*", "/dashboard/:path*", "/servers", "/auth/:path*"].map(source => ({ source, headers: [
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Cache-Control", value: "private, no-store" },
    ] }))]
  },
  images: {
    unoptimized: true,
  },
  experimental: {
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

