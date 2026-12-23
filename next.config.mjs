const OLD_CAT_SLUGS = [
  'traditional-rugs',
  'modern-rugs',
  'contemporary-rugs',
  'abstract-rugs',
  'minimalist-rugs',
  'neutral-rugs',
  'ombre-rugs',
  'living-room-rugs',
  'bedroom-rugs',
  'dining-room-rugs',
  'hallway-entryway-rugs',
  'hand-knotted-rugs',
  'hand-tufted-rugs',
  'hand-woven-rugs',
  'handloom-rugs',
  'wool-rugs',
  'silk-rugs',
  'jute-rugs',
  '4x6-ft-rugs',
  '5x8-ft-rugs',
  '6x9-ft-rugs',
  '8x10-ft-rugs',
  '9x12-ft-rugs',
  '10x14-ft-rugs',
  'area-rugs',
  'runner-rugs',
  'premium-rugs',
  'round-rugs',
  'shaped-rugs',
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'carpet-haven.myshopify.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  async redirects() {
    return [
      {
        source: '/pages/custom-rugs',
        destination: '/pages/custom-carpets',
        permanent: true,
      },
      ...OLD_CAT_SLUGS.map((oldSlug) => ({
        source: `/collections/${oldSlug}`,
        destination: `/collections/${oldSlug.replace(/-rugs$/, '-carpets')}`,
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
