/** @type {import('next').NextConfig} */

const nextConfig = {
  // Strict mode pour détecter les bugs potentiels
  reactStrictMode: true,

  // Optimisation d'images
  images: {
    unoptimized: true, // Désactivé en dev local
  },

  // Compression
  compress: true,

  // Gestion des headers pour sécurité
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
        ],
      },
    ];
  },

  // Variables d'environnement publiques
  env: {
    NEXT_PUBLIC_APP_NAME: 'QuizIA',
    NEXT_PUBLIC_APP_VERSION: '1.0.0',
  },
};

module.exports = nextConfig;
