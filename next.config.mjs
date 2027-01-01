/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactStrictMode: true,
  async redirects() {
    return [
      ...['jeu', 'pattes-et-legendes', 'motelo', 'carrement', 'yam', 'essai-hades', 'essai-diablo', 'retro-2026'].map((n) => ({ source: `/${n}`, destination: `/${n}/index.html`, permanent: false })),
      { source: '/anglais/:suite*', destination: '/', permanent: false }, // partie retirée : les anciens liens mènent à l'accueil
    ]
  },
};

export default nextConfig;
