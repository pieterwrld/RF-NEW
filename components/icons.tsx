/* ==========================================================================
   Eigen iconenset. Alles op een raster van 24, lijndikte 1.6, ronde einden.
   Geen externe set: zo blijft de vorm van elk icoon bij deze winkel horen
   en reist er geen bibliotheek mee naar de browser.
   ========================================================================== */

type P = { className?: string };

const base = "h-[18px] w-[18px] stroke-current";
const g = {
  viewBox: "0 0 24 24",
  fill: "none",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/* ------------------------------------------------------------- interface */

export const Search = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <circle cx="10.8" cy="10.8" r="6.4" />
    <path d="M15.6 15.6 20 20" />
  </svg>
);

export const Bag = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M5 7.8h14l-1.1 12.4H6.1L5 7.8Z" />
    <path d="M9.1 7.8V6.2a2.9 2.9 0 0 1 5.8 0v1.6" />
    <path d="M9.4 11.4v1.1M14.6 11.4v1.1" />
  </svg>
);

export const User = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <circle cx="12" cy="8.2" r="3.7" />
    <path d="M5 20c.8-3.6 3.5-5.6 7-5.6s6.2 2 7 5.6" />
  </svg>
);

export const Close = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M6.4 6.4 17.6 17.6M17.6 6.4 6.4 17.6" />
  </svg>
);

export const Menu = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M3.8 8h16.4M3.8 16h10.6" />
  </svg>
);

export const Arrow = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M4.5 12h15M13.2 5.6 19.5 12l-6.3 6.4" />
  </svg>
);

export const Chevron = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M6.5 9.5 12 15l5.5-5.5" />
  </svg>
);

export const Minus = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M6.5 12h11" />
  </svg>
);

export const Plus = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M12 6.5v11M6.5 12h11" />
  </svg>
);

export const Check = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M5 12.6 9.6 17 19 7.4" />
  </svg>
);

/* Een belletje voor de voorraadmelding. Zelfde opbouw als de rest: één pad,
   geen vulling, de lijnstijl komt uit `g`. */
export const Bel = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M18 9a6 6 0 0 0-12 0c0 5-2.2 6.5-2.2 6.5h16.4S18 14 18 9Z" />
    <path d="M13.7 19.5a2 2 0 0 1-3.4 0" />
  </svg>
);

export const Filter = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M3.6 7h16.8M6.6 12h10.8M10 17h4" />
  </svg>
);

export const Heart = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M12 19.4S4.4 15 4.4 9.9A3.9 3.9 0 0 1 12 8.3a3.9 3.9 0 0 1 7.6 1.6c0 5.1-7.6 9.5-7.6 9.5Z" />
  </svg>
);

/* Sterren: gevuld, want een halfopen ster leest niet op klein formaat */
export const Star = ({ className }: P) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className ?? "h-4 w-4 fill-current"}>
    <path d="M12 2.4l2.95 6.1 6.65.92-4.85 4.65 1.2 6.6L12 17.5l-5.95 3.17 1.2-6.6L2.4 9.42l6.65-.92L12 2.4Z" />
  </svg>
);

/* -------------------------------------------------- belofte en vertrouwen */

/** Bezorging. De doos staat op de wagen, niet ernaast, zodat het icoon ook
 *  op 18 pixels nog als bestelling leest. */
export const Truck = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M2.8 7.2h10.4v9.3H2.8z" />
    <path d="M13.2 10.6h3.9l3.1 3v2.9h-7z" />
    <circle cx="6.8" cy="18.6" r="1.7" />
    <circle cx="16.4" cy="18.6" r="1.7" />
    <path d="M8.5 18.6h6.2" />
  </svg>
);

/** Retour. Pijl die terugbuigt in een pakket. */
export const Retour = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M20 12a8 8 0 1 1-2.6-5.9" />
    <path d="M20 3.6v4.1h-4.1" />
    <path d="M9.4 12.4h5.2M12 9.8v5.2" />
  </svg>
);

export const Shield = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M12 3.2 19 5.6v5.5c0 4.2-2.8 7.4-7 9.1-4.2-1.7-7-4.9-7-9.1V5.6l7-2.4Z" />
    <path d="M8.9 11.9 11.3 14.3 15.4 10.2" />
  </svg>
);

/** Maat. Meetlint met streepjes, niet een kale liniaal. */
export const Ruler = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M3.4 14.6 14.6 3.4l6 6L9.4 20.6z" />
    <path d="M7 11l1.7 1.7M9.8 8.2l1.7 1.7M12.6 5.4l1.7 1.7" />
  </svg>
);

export const Lock = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M5.4 10.6h13.2v9.2H5.4z" />
    <path d="M8.6 10.6V7.9a3.4 3.4 0 0 1 6.8 0v2.7" />
    <path d="M12 14.4v2" />
  </svg>
);

/** Voorraad. Open doos met het artikel erin. */
export const Package = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M3.6 8.2 12 4l8.4 4.2v7.6L12 20l-8.4-4.2z" />
    <path d="M3.6 8.2 12 12.4l8.4-4.2M12 12.4V20" />
  </svg>
);

/** Voor 17:00. Klok met de wijzers op vijf voor, niet op twaalf. */
export const Clock = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <circle cx="12" cy="12" r="8.4" />
    <path d="M12 7.2V12l3.4 2" />
  </svg>
);

export const Sparkle = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M12 3.4l1.6 4.6 4.6 1.6-4.6 1.6L12 15.8l-1.6-4.6L5.8 9.6l4.6-1.6z" />
    <path d="M18.4 15.6l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" />
  </svg>
);

export const Tag = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M11.2 3.6H20V12.4l-8.3 8.3-8.4-8.4z" />
    <circle cx="16.1" cy="7.9" r="1.5" />
  </svg>
);

/** Klantenservice. Een headset, want dat leest sneller als hulp dan een
 *  spraakballon die ook een reactie kan zijn. */
export const Support = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M4.6 14.2v-2a7.4 7.4 0 0 1 14.8 0v2" />
    <path d="M4.6 13.1h1.6a1 1 0 0 1 1 1v3.1a1 1 0 0 1-1 1H5.8a1.2 1.2 0 0 1-1.2-1.2z" />
    <path d="M19.4 13.1h-1.6a1 1 0 0 0-1 1v3.1a1 1 0 0 0 1 1h.4a1.2 1.2 0 0 0 1.2-1.2z" />
    <path d="M17.8 18.2v.5a2 2 0 0 1-2 2h-2.4" />
  </svg>
);

/** Kleding uit voorraad. Een hanger, niet nog een doos. */
export const Hanger = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M12 8.4a2.1 2.1 0 1 1 2.1-2.1" />
    <path d="M12 8.4v1.8" />
    <path d="m12 10.2 7.8 5.2a1.4 1.4 0 0 1-.8 2.6H5a1.4 1.4 0 0 1-.8-2.6z" />
  </svg>
);

/** De ster van een beoordeling, met een vlag eronder zodat hij ook los van
 *  een rij sterren als keurmerk leest. */
export const TrustStar = ({ className }: P) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className ?? "h-4 w-4 fill-current"}>
    <path d="M12 2.6 14.7 8l6.1.9-4.4 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.2 8.9 9.3 8z" />
  </svg>
);

/** Vuur, voor wat hard loopt. */
export const Vuur = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M12 20.4c3.1 0 5.4-2.1 5.4-5 0-3.6-3.4-5.1-2.9-9-2 .6-3.6 2.4-3.6 4.4 0 1.1.4 1.8.4 2.4 0 .9-.6 1.5-1.4 1.5-.9 0-1.5-.8-1.5-2-1.1 1.1-1.8 2.6-1.8 4.3 0 2.4 2.3 3.4 5.4 3.4Z" />
  </svg>
);

export const Oog = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M2.6 12S6 6.4 12 6.4 21.4 12 21.4 12 18 17.6 12 17.6 2.6 12 2.6 12Z" />
    <circle cx="12" cy="12" r="2.9" />
  </svg>
);

export const Raster = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M4.2 4.2h6v6h-6zM13.8 4.2h6v6h-6zM4.2 13.8h6v6h-6zM13.8 13.8h6v6h-6z" />
  </svg>
);

/* ------------------------------------------------------------- sociaal ---
   Hier wel het echte merkteken, want een zelfbedacht logo voor TikTok of
   Instagram herkent niemand en dan werkt de knop niet. */

export const Tiktok = ({ className }: P) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className ?? "h-[18px] w-[18px] fill-current"}>
    <path d="M16.6 2.4h-3.1v13.1a2.4 2.4 0 1 1-2.4-2.4c.2 0 .4 0 .6.1v-3.1a6 6 0 0 0-.6 0 5.5 5.5 0 1 0 5.5 5.5V9a6.8 6.8 0 0 0 4 1.3V7.2a3.9 3.9 0 0 1-4-3.9z" />
  </svg>
);

/** WhatsApp. Gevuld glyph, want het merkteken is een silhouet en geen
    lijntekening; met onze lijndikte wordt de hoorn een vlek. */
export const Whatsapp = ({ className }: P) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className ?? "h-[18px] w-[18px] fill-current"}>
    <path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.2 21.8l5.2-1.4A9.7 9.7 0 1 0 12 2.2zm0 1.8a7.9 7.9 0 1 1-4.1 14.6l-.3-.2-3 .8.8-2.9-.2-.3A7.9 7.9 0 0 1 12 4zm-3.6 4c-.2 0-.5 0-.7.4-.2.4-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.7 2.8 4.3 3.8 2.1.8 2.6.7 3 .6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.3-1.5-.8c-.2 0-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.4 6.4 0 0 1-1.9-1.2 7.2 7.2 0 0 1-1.3-1.7c-.1-.2 0-.4.1-.5l.4-.5.3-.5v-.5l-.8-1.9c-.2-.4-.4-.4-.6-.4h-.5z" />
  </svg>
);

export const Instagram = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4.8" />
    <circle cx="12" cy="12" r="3.9" />
    <circle cx="16.9" cy="7.1" r="1" fill="currentColor" stroke="none" />
  </svg>
);

/** Verzamelicoon voor de TikTok-rij. Een noot in een rondje, geen merkteken. */
export const Noot = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M10 15.4V9.2l4.6-1.3v2.1L10 11.3" />
    <circle cx="10" cy="15.1" r="1.6" />
  </svg>
);

export const Play = ({ className }: P) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className ?? "h-4 w-4 fill-current"}>
    <path d="M8.4 5.6 18.6 12 8.4 18.4z" />
  </svg>
);

/** Twee pijlen naar buiten, voor vergroten */
export const Zoom = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M9.6 4.4H4.4v5.2M14.4 19.6h5.2v-5.2" />
    <path d="M4.4 4.4l6 6M19.6 19.6l-6-6" />
  </svg>
);

export const Spiegel = ({ className }: P) => (
  <svg {...g} className={className ?? base}>
    <path d="M12 3.4v17.2" />
    <path d="M8.6 7.2 5.2 12l3.4 4.8M15.4 7.2 18.8 12l-3.4 4.8" />
  </svg>
);
