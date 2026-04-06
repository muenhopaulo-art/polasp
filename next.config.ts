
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
  webpack: (config, { isServer, webpack }) => {
    if (!isServer) {
      // Ignorar módulos do Node.js no lado do cliente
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
        url: false,
        vm: false,
        async_hooks: false,
        process: false,
        buffer: false,
        util: false,
      };
      
      // Tratar o prefixo 'node:' que causa erros no Webpack 5
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: any) => {
          resource.request = resource.request.replace(/^node:/, '');
        })
      );

      // Regra agressiva para ignorar pacotes de telemetria e servidor
      config.module = {
        ...config.module,
        rules: [
          ... (config.module.rules || []),
          {
            test: /@opentelemetry|@genkit-ai\/core\/lib\/tracing|node-telemetry-provider|node-fetch/,
            use: 'null-loader',
          },
        ],
      };
    }
    return config;
  },
};

export default nextConfig;
