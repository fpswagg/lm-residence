/** @type {import('next').NextConfig} */
const nextConfig = {
  // Phones: the CSS ships inside the HTML, no extra round trip before first paint.
  experimental: { inlineCss: true },
  // Share images read the residence photos from disk.
  outputFileTracingIncludes: { '/*/**': ['./public/img/**'] },
  images: {
    formats: ["image/avif", "image/webp"],
    // Delivery quality only (the corrected photos in public/img stay the source): 60 is lighter
    // on phones and looks the same at these sizes.
    qualities: [60],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2400],
    imageSizes: [96, 160, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [{ protocol: 'https', hostname: 'sastorage.fpswagg.site' }],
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
