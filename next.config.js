/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.BASEPATH,

  // TODO: below line is added to resolve twice event dispatch in the calendar reducer
  reactStrictMode: false,

  webpack: (config, { dev }) => {
    if (dev) {
      config.devtool = 'source-map'; // Enables source maps in development
    }
    
    return config;
  },
}

module.exports = nextConfig
