/* ==========================================================================
   Kop met twee gewichten.

   Commuters Sans loopt van 200 tot 900. Dat bereik is het sterkste wapen
   van deze familie, maar alleen als je het binnen een regel gebruikt: het
   eerste deel dun, het tweede zwaar. Het oog leest dan vanzelf door naar
   het woord dat telt.

   Daarom staat het hier als een component en niet als losse spans door de
   pagina heen. Zo is de verhouding overal dezelfde, en verandert hij op
   een plek als hij hier verandert.
   ========================================================================== */

export default function Kop({
  dun,
  vet,
  className = "",
  style,
  as: Tag = "h2",
}: {
  /** Het aanloopdeel, op 200. */
  dun: string;
  /** Het deel dat blijft hangen, op 900. */
  vet: string;
  className?: string;
  style?: React.CSSProperties;
  as?: "h1" | "h2" | "h3" | "p";
}) {
  return (
    <Tag className={`display ${className}`} style={style}>
      <span className="dun">{dun}</span>{" "}
      {vet}
    </Tag>
  );
}
