/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactStrictMode: true,
  async redirects() {
    return ['jeu', 'anglais'].map((n) => ({ source: `/${n}`, destination: `/${n}/index.html`, permanent: false }))
  },
};

export default nextConfig;
