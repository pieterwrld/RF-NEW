/* ==========================================================================
   Het woordmerk.

   RYANFASHION in Archivo Expanded, breedte 125. Het verschil zit in het
   gewicht: RYAN staat vol op 800, FASHION open op 300. Zo leest het als een
   naam en niet als een rij losse letters, en het blijft herkenbaar tot op
   een favicon.

   De tagline eronder komt van de winkel zelf en staat tussen twee lijntjes,
   zodat hij bij het merk hoort en niet bij de pagina.
   ========================================================================== */

type Props = {
  /** Hoogte van het woordmerk in pixels. De rest schaalt mee. */
  size?: number;
  /** Tagline tonen. Uit op krappe plekken, zoals de mobiele balk. */
  tagline?: boolean;
  className?: string;
};

export default function Logo({ size = 34, tagline = false, className = "" }: Props) {
  return (
    <span className={`flex flex-col items-center leading-none ${className}`}>
      <span
        className="block whitespace-nowrap uppercase"
        style={{
          fontFamily: "var(--font-display)",
          fontVariationSettings: '"wdth" 125',
          fontSize: size,
          letterSpacing: "-0.018em",
          lineHeight: 0.86,
        }}
      >
        <span style={{ fontWeight: 800 }}>RYAN</span>
        <span style={{ fontWeight: 300 }}>FASHION</span>
      </span>

      {tagline && (
        <span
          className="mt-[0.46em] flex w-full items-center justify-center gap-[0.6em] whitespace-nowrap"
          style={{ fontSize: Math.max(7.5, size * 0.19) }}
          aria-hidden
        >
          <span className="h-px flex-1 bg-current opacity-25" />
          <span
            className="font-semibold uppercase"
            style={{ letterSpacing: "0.24em", opacity: 0.6 }}
          >
            Nr. 1 in merkkleding
          </span>
          <span className="h-px flex-1 bg-current opacity-25" />
        </span>
      )}
    </span>
  );
}
