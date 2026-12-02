import type { NextConfig } from "next";

/* De host waar WordPress draait. Zelfde bron als lib/wp.ts, maar deze
   wordt al gelezen voordat de app draait, dus hier opnieuw. */
const WP_HOST = (process.env.WP_HOST || "ryanfashionshop.com").replace(/^https?:\/\//, "");

const config: NextConfig = {
  images: {
    // De beelden komen rechtstreeks uit de WordPress-mediabibliotheek.
    remotePatterns: [
      { protocol: "https", hostname: "ryanfashionshop.com" },
      { protocol: "https", hostname: WP_HOST },
    ],
    // WordPress levert zelf al verkleinde varianten, dus geen extra
    // optimalisatie nodig. Scheelt quota en houdt de site snel.
    unoptimized: true,
  },
  eslint: { ignoreDuringBuilds: true },

  async headers() {
    return [
      {
        source: "/:pad*",
        headers: [
          /* Niemand mag de winkel in een onzichtbaar venster op zijn
             eigen site zetten en de klant op onze knoppen laten klikken. */
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          /* Een bestand is wat de kop zegt dat het is, en de browser mag
             er niet zelf iets anders van maken. */
          { key: "X-Content-Type-Options", value: "nosniff" },
          /* Een andere site krijgt wel te zien dat iemand van ons kwam,
             maar niet op welke productpagina hij was. */
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          /* De winkel heeft geen camera, microfoon of locatie nodig. Dan
             vraagt hij er ook niet om. */
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },

  async rewrites() {
    return [
      /* Zodra het hoofddomein naar ons wijst, bestaat
         ryanfashionshop.com/wp-content/... niet meer. Die adressen staan
         in duizenden productfoto's, in het beheerpaneel en in Google.
         Deze regel laat ze gewoon blijven werken: wij halen het bestand
         bij WordPress op en leveren het onder het oude adres.

         Hetzelfde voor /wp-json: alles wat de winkel zelf aanroept blijft
         bereikbaar, ook als een koppeling nog het oude adres gebruikt. */
      { source: "/wp-content/:pad*", destination: `https://${WP_HOST}/wp-content/:pad*` },
      { source: "/wp-json/:pad*", destination: `https://${WP_HOST}/wp-json/:pad*` },
      { source: "/wp-includes/:pad*", destination: `https://${WP_HOST}/wp-includes/:pad*` },

      /* Hier zou het stilletjes misgaan als we het vergaten. Een
         betaalprovider meldt de uitkomst van een betaling terug aan
         WooCommerce op een vast adres dat bij hem staat opgeslagen, en
         dat adres is het hoofddomein. Wijst dat straks naar ons, dan komt
         die melding bij ons binnen in plaats van bij WordPress en blijft
         een betaalde bestelling op "in afwachting" staan.

         WooCommerce gebruikt daarvoor /wc-api/..., /?wc-api=... en
         /?rest_route=.... Alle drie gaan door naar WordPress. Hetzelfde
         geldt voor de terugmeldingen van MyParcel en Klaviyo. */
      { source: "/wc-api/:pad*", destination: `https://${WP_HOST}/wc-api/:pad*` },
      {
        source: "/",
        has: [{ type: "query", key: "wc-api" }],
        destination: `https://${WP_HOST}/`,
      },
      {
        source: "/",
        has: [{ type: "query", key: "rest_route" }],
        destination: `https://${WP_HOST}/`,
      },
      {
        source: "/:pad*",
        has: [{ type: "query", key: "wc-ajax" }],
        destination: `https://${WP_HOST}/:pad*`,
      },
    ];
  },

  async redirects() {
    return [
      /* De adressen van de oude winkel. Die staan in Google, in
         nieuwsbrieven en in links die mensen hebben opgeslagen. Ze mogen
         niet op een foutpagina uitkomen.

         WordPress zelf blijft bereikbaar op wp.ryanfashionshop.com; deze
         regels gaan alleen over het hoofddomein. */
      /* Alle 32 pagina's die op de oude WordPress stonden, nagelopen in
         de lijst van de site zelf, elk naar de plek waar dat onderwerp nu
         staat. Niet naar de homepage, want dan moet iemand opnieuw
         zoeken wat hij al gevonden had. */
      { source: "/shop", destination: "/collectie", permanent: true },
      { source: "/shop-2", destination: "/collectie", permanent: true },
      { source: "/shop/:pad*", destination: "/collectie", permanent: true },
      { source: "/winkel", destination: "/collectie", permanent: true },
      { source: "/categories", destination: "/collectie", permanent: true },
      { source: "/brands", destination: "/merken", permanent: true },
      { source: "/wishlist-2", destination: "/collectie", permanent: true },
      { source: "/blog", destination: "/collectie", permanent: true },
      { source: "/shop-cart", destination: "/collectie", permanent: true },
      { source: "/shop-checkout", destination: "/afrekenen", permanent: true },
      { source: "/order-tracking", destination: "/verzending", permanent: true },
      { source: "/terms-conditions", destination: "/voorwaarden", permanent: true },
      { source: "/shipping", destination: "/verzending", permanent: true },
      { source: "/returns-exchanges", destination: "/retourneren", permanent: true },
      { source: "/store-locations", destination: "/over", permanent: true },
      { source: "/our-store-2", destination: "/over", permanent: true },
      { source: "/timeline", destination: "/over", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/home-women", destination: "/collectie?cat=dames", permanent: true },
      { source: "/homepage-black-friday-concept", destination: "/", permanent: true },
      { source: "/coming-soon", destination: "/", permanent: true },
      { source: "/sample-page", destination: "/", permanent: true },
      { source: "/sample-page-2", destination: "/", permanent: true },

      /* Zoeken op de oude site ging via ?s=. Dat brengen we naar onze
         eigen zoekopdracht in plaats van naar een lege pagina. */
      {
        source: "/",
        has: [{ type: "query", key: "s", value: "(?<zoek>.*)" }],
        destination: "/collectie?q=:zoek",
        permanent: false,
      },
      { source: "/product-tag/:slug", destination: "/collectie?q=:slug", permanent: true },
      { source: "/product-category/:slug", destination: "/collectie?cat=:slug", permanent: true },
      { source: "/product-category/:ouder/:slug", destination: "/collectie?cat=:slug", permanent: true },
      { source: "/merk/:slug", destination: "/collectie?merk=:slug", permanent: true },
      { source: "/brand/:slug", destination: "/collectie?merk=:slug", permanent: true },

      { source: "/over-ons", destination: "/over", permanent: true },
      { source: "/contact-2", destination: "/contact", permanent: true },
      { source: "/verzendbeleid", destination: "/verzending", permanent: true },
      { source: "/retourbeleid", destination: "/retourneren", permanent: true },
      { source: "/privacybeleid", destination: "/privacy", permanent: true },
      { source: "/algemene-voorwaarden", destination: "/voorwaarden", permanent: true },
      { source: "/faq", destination: "/veelgestelde-vragen", permanent: true },
      { source: "/faq-v1", destination: "/veelgestelde-vragen", permanent: true },

      /* De winkelwagen en de kassa van WordPress. Wie zo'n link nog heeft
         staan hoort bij ons uit te komen, niet bij een lege pagina. */
      /* De winkelwagen is bij ons een lade die over de pagina schuift en
         geen eigen adres. Wie zo'n oude link opent hoort in de collectie
         uit te komen, met zijn wagen gewoon nog gevuld. */
      { source: "/cart", destination: "/collectie", permanent: false },
      { source: "/winkelwagen", destination: "/collectie", permanent: false },
      { source: "/checkout", destination: "/afrekenen", permanent: false },
      { source: "/checkout-2", destination: "/afrekenen", permanent: false },

      /* Alles onder /wp-admin en /my-account hoort bij WordPress zelf en
         verhuist mee naar het subdomein. */
      {
        source: "/wp-admin",
        destination: `https://${WP_HOST}/wp-admin/`,
        permanent: false,
      },
      {
        source: "/wp-admin/:pad*",
        destination: `https://${WP_HOST}/wp-admin/:pad*`,
        permanent: false,
      },
      {
        source: "/wp-login.php",
        destination: `https://${WP_HOST}/wp-login.php`,
        permanent: false,
      },
      {
        source: "/my-account",
        destination: `https://${WP_HOST}/my-account/`,
        permanent: false,
      },
      {
        source: "/mijn-account",
        destination: `https://${WP_HOST}/mijn-account/`,
        permanent: false,
      },
      {
        source: "/mijn-account/:pad*",
        destination: `https://${WP_HOST}/mijn-account/:pad*`,
        permanent: false,
      },
      {
        source: "/my-account/:pad*",
        destination: `https://${WP_HOST}/my-account/:pad*`,
        permanent: false,
      },
    ];
  },
};

export default config;
