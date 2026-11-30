import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    // De beelden komen rechtstreeks uit de WordPress-mediabibliotheek.
    // Dat is precies hoe het straks ook werkt als headless koppeling.
    remotePatterns: [{ protocol: "https", hostname: "ryanfashionshop.com" }],
    // WordPress levert zelf al verkleinde varianten, dus geen extra
    // optimalisatie nodig. Scheelt quota en houdt de preview snel.
    unoptimized: true,
  },
  eslint: { ignoreDuringBuilds: true },
};

export default config;
