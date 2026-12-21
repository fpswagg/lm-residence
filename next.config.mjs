/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2400],
    imageSizes: [96, 160, 256, 384],
    minimumCacheTTL: 31536000,
  },
  async redirects() {
    return [
      { source: '/admin', destination: '/dashboard', permanent: false },
      // French has no prefix: /fr/… is only the internal path.
      { source: '/fr', destination: '/', permanent: true, missing: [{ type: 'header', key: 'x-lm-lang' }] },
      { source: '/fr/:path*', destination: '/:path*', permanent: true, missing: [{ type: 'header', key: 'x-lm-lang' }] },
    ]
  },
}

export default nextConfig
