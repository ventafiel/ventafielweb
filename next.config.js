const authorizerApi = 'http://auth.tennosbusiness.com:48055/api'

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.BASEPATH,
  env: {
    NEXT_PUBLIC_BASE_PATH: process.env.BASEPATH ?? ''
  },
  async rewrites() {
    return [
      {
        source: '/api/comprobante/:endpoint',
        destination: `${authorizerApi}/comprobante/:endpoint`
      },
      {
        source: '/api/NcfIds/NuevaGeneracion',
        destination: `${authorizerApi}/NcfIds/NuevaGeneracion`
      }
    ]
  },
   images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'hips.hearstapps.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'nyc3.digitaloceanspaces.com/',
        port: '',
        pathname: '/**',
      },
    ],
  },

  // TODO: below line is added to resolve twice event dispatch in the calendar reducer
  reactStrictMode: false,

}

module.exports = nextConfig

