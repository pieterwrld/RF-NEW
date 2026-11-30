/* ==========================================================================
   Het woordmerk.

   De winkel voert op dit moment een breed gespatieerd RYANFASHION in een
   geometrische schreefloze. Dat idee houden we aan, maar dan in de letter
   van deze site: Barlow Condensed, smal en in kapitalen.

   Het verschil zit in het gewicht. RYAN staat vol, FASHION staat open. Zo
   leest het als een naam en niet als een rij losse letters, en het blijft
   herkenbaar tot op een favicon.

   De tagline eronder komt van de winkel zelf en staat tussen twee lijntjes,
   zodat hij hoort bij het merk en niet bij de pagina.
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
        className="display block whitespace-nowrap"
        style={{ fontSize: size, letterSpacing: "0.055em", lineHeight: 0.82 }}
      >
        <span style={{ fontWeight: 900 }}>RYAN</span>
        <span style={{ fontWeight: 200, letterSpacing: "0.07em" }}>FASHION</span>
      </span>

      {tagline && (
        <span
          className="mt-[0.42em] flex w-full items-center justify-center gap-[0.6em] whitespace-nowrap"
          style={{ fontSize: Math.max(7.5, size * 0.206) }}
          aria-hidden
        >
          <span className="h-px flex-1 bg-current opacity-25" />
          <span
            className="font-medium uppercase"
            style={{ letterSpacing: "0.26em", opacity: 0.62 }}
          >
            Nr. 1 in merkkleding
          </span>
          <span className="h-px flex-1 bg-current opacity-25" />
        </span>
      )}
    </span>
  );
}
