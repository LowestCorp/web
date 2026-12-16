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
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    webpackBuildWorker: true,
    parallelServerBuildTraces: true,
    parallelServerCompiles: true,
  },

  async rewrites() {
    // Docs de Mintlify servidos en lowest.pro/docs (proyecto lyzorllc).
    const docs = process.env.MINTLIFY_HOST || 'https://lyzorllc.mintlify.dev'
    return [
      { source: '/_mintlify/:path*', destination: `${docs}/_mintlify/:path*` },
      { source: '/docs', destination: `${docs}/docs` },
      { source: '/docs/:match*', destination: `${docs}/docs/:match*` },
      {
        source: '/api/:path*',
        destination: 'http://nc.lynxnodes.es:25578/:path*',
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
