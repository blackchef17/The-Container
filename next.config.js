const sec = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
];
/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,                       // do not advertise the framework
  serverExternalPackages: ['mongodb'],
  images: { unoptimized: true },                // we do not use the image optimiser (smaller attack surface)
  async headers() {
    return [
      { source: '/:path*', headers: sec },
      { source: '/junkyard/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }] },
      { source: '/api/((?!img/).*)', headers: [{ key: 'Cache-Control', value: 'no-store' }] },   // photos keep their own long cache
    ];
  },
};
