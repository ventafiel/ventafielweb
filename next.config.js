/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.BASEPATH,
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

