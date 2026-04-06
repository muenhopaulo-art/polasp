
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  output: 'export',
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
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        child_process: false,
        perf_hooks: false,
        path: false,
        os: false,
        stream: false,
        dns: false,
        crypto: false,
        http: false,
        https: false,
        zlib: false,
        constants: false,
        readline: false,
      };
      
      // Ignorar explicitamente pacotes de telemetria e grpc que causam erros no build estático
      config.module = {
        ...config.module,
        rules: [
          ... (config.module.rules || []),
          {
            test: /@opentelemetry|@genkit-ai\/core\/lib\/tracing|node-telemetry-provider/,
            use: 'null-loader',
          },
        ],
      };
    }
    return config;
  },
};

export default nextConfig;
