/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        hostname: "utfs.io",
      },
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/sign-in",
        destination: "/entrar",
        permanent: false,
      },
      {
        source: "/onboarding",
        destination: "/criar-barbearia",
        permanent: false,
      },
      {
        source: "/agendar/:slug",
        destination: "/barbearia/:slug",
        permanent: false,
      },
    ]
  },
}

export default nextConfig
