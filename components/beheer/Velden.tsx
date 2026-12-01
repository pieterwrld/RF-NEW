"use client";

import { useFormStatus } from "react-dom";

/* ==========================================================================
   De bouwstenen van de formulieren in het beheerpaneel.

   Bewust saai en herkenbaar. Een beheerscherm hoeft niet mooi te zijn, het
   moet duidelijk zijn: je moet in één oogopslag zien welk veld bij welk
   stuk van de winkel hoort en of je wijziging is opgeslagen.
   ========================================================================== */

export function Veld({
  naam,
  label,
  waarde,
  hint,
  lang,
}: {
  naam: string;
  label: string;
  waarde?: string;
  hint?: string;
  /** Meerregelig invoerveld, voor lopende tekst. */
  lang?: boolean;
}) {
  const gedeeld =
    "mt-1.5 w-full rounded-lg border border-line bg-surf px-3 py-2 text-[14px] outline-none focus:border-bos";

  return (
    <label className="block">
      <span className="text-[13px] font-medium">{label}</span>
      {lang ? (
        <textarea name={naam} defaultValue={waarde ?? ""} rows={3} className={gedeeld} />
      ) : (
        <input name={naam} defaultValue={waarde ?? ""} className={gedeeld} />
      )}
      {hint && <span className="mt-1 block text-[12px] text-mute">{hint}</span>}
    </label>
  );
}

export function Blok({
  titel,
  uitleg,
  children,
}: {
  titel: string;
  uitleg?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-surf p-5">
      <h2 className="text-[15px] font-bold tracking-tight">{titel}</h2>
      {uitleg && <p className="mt-1 text-[13px] leading-relaxed text-mute">{uitleg}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

/** Knop die vanzelf laat zien dat er iets gebeurt. */
export function Bewaar({ label = "Opslaan" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-bos px-6 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-bos-2 disabled:opacity-60"
    >
      {pending ? "Bezig…" : label}
    </button>
  );
}
