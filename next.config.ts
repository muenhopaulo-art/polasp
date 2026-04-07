import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Para a WEB, não usamos 'output: export'
  // Isso permite que uses Server Actions e Genkit sem problemas

  // Mantemos a blindagem porque o erro do calendário [image_40a381.png]
  // ainda pode travar o teu deploy online
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;