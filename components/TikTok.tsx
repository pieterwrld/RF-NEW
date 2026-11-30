"use client";

/* ==========================================================================
   TikTok.

   Geen fotogalerij die doet alsof. Dit zijn de echte laatste video's van
   het account, elk uur opnieuw opgehaald, met de poster die TikTok zelf
   meelevert. Klik je er een aan, dan speelt de video af in de officiele
   speler van TikTok, in een venster over de pagina heen.

   De speler laadt pas na die klik. Acht ingesloten spelers tegelijk op een
   homepage zetten is een halve megabyte aan vreemde code voor iets wat de
   meeste bezoekers niet aanraken.
   ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TikTokProfiel, TikTokVideo } from "@/lib/tiktok";
import { Arrow, Close, Heart, Oog, Play, Tiktok } from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;

/** 25400 wordt 25,4K. Zelfde regel als op de server, maar de component
 *  krijgt de getallen rauw binnen zodat hij ook los bruikbaar is. */
function kort(n: number): string {
  if (n >= 1_000_000) return `${(Math.floor(n / 100_000) / 10).toString().replace(".", ",")}M`;
  if (n >= 1_000) return `${(Math.floor(n / 100) / 10).toString().replace(".", ",")}K`;
  return String(n);
}

export default function TikTok({ p }: { p: TikTokProfiel }) {
  const baan = useRef<HTMLDivElement>(null);
  const [rand, setRand] = useState({ begin: true, eind: false });
  const [speelt, setSpeelt] = useState<TikTokVideo | null>(null);
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [avatarBad, setAvatarBad] = useState(false);

  const meet = useCallback(() => {
    const el = baan.current;
    if (!el) return;
    setRand({
      begin: el.scrollLeft < 8,
      eind: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
    });
  }, []);

  useEffect(() => {
    meet();
    const el = baan.current;
    if (!el) return;
    el.addEventListener("scroll", meet, { passive: true });
    window.addEventListener("resize", meet);
    return () => {
      el.removeEventListener("scroll", meet);
      window.removeEventListener("resize", meet);
    };
  }, [meet]);

  // Venster sluiten met Escape, en de pagina erachter op slot
  useEffect(() => {
    if (!speelt) return;
    const toets = (e: KeyboardEvent) => e.key === "Escape" && setSpeelt(null);
    window.addEventListener("keydown", toets);
    document.body.classList.add("locked");
    return () => {
      window.removeEventListener("keydown", toets);
      document.body.classList.remove("locked");
    };
  }, [speelt]);

  const stap = (dir: 1 | -1) => {
    const el = baan.current;
    if (!el) return;
    const kaart = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: (kaart ? kaart.offsetWidth + 14 : 300) * dir, behavior: "smooth" });
  };

  return (
    <section className="on-dark mt-20 bg-bos py-16 sm:mt-28 sm:py-20">
      <div className="wrap">
        {/* ------------------------------------------------- accountkaart */}
        <div className="mb-9 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="shot dark grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full ring-2 ring-white/15 sm:h-[72px] sm:w-[72px]">
              {p.avatar && !avatarBad ? (
                <img
                  src={p.avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarBad(true)}
                />
              ) : (
                <Tiktok className="h-7 w-7 fill-white" />
              )}
            </span>

            <div className="min-w-0">
              <p className="display text-[clamp(1.15rem,2.6vw,1.6rem)] text-white">{p.handle}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-white/60">
                <span className="tnum">
                  <span className="font-semibold text-white">{kort(p.volgers)}</span> volgers
                </span>
                <span className="tnum">
                  <span className="font-semibold text-white">{kort(p.likes)}</span> likes
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex h-[50px] items-center gap-2.5 rounded-full bg-white px-6 text-[14px] font-semibold text-bos transition hover:bg-white/88"
            >
              <Tiktok className="h-[17px] w-[17px] fill-current" />
              Volgen
            </a>

            <div className="hidden gap-2 sm:flex">
              <button
                type="button"
                onClick={() => stap(-1)}
                disabled={rand.begin}
                aria-label="Vorige video's"
                className="glas-groen grid h-[50px] w-[50px] place-items-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-25"
              >
                <Arrow className="h-[17px] w-[17px] rotate-180 stroke-current" />
              </button>
              <button
                type="button"
                onClick={() => stap(1)}
                disabled={rand.eind}
                aria-label="Volgende video's"
                className="glas-groen grid h-[50px] w-[50px] place-items-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-25"
              >
                <Arrow className="h-[17px] w-[17px] stroke-current" />
              </button>
            </div>
          </div>
        </div>

        <div className="mb-7 max-w-[46ch]">
          <h2 className="display text-[clamp(1.5rem,3.4vw,2.2rem)] text-white">
            <span className="dun">Zo zit het</span> in het echt
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/60">
            Elke drop komt eerst op TikTok. Daar zie je de stof, de pasvorm en hoe het valt,
            voordat je iets besluit.
          </p>
        </div>
      </div>

      {/* --------------------------------------------------------- de rij */}
      <div
        ref={baan}
        className="no-bar flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-pl-[var(--gut)] px-[var(--gut)] pb-2"
      >
        {p.videos.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setSpeelt(v)}
            aria-label={v.desc ? `Video afspelen: ${v.desc}` : "Video afspelen"}
            className="group w-[58vw] shrink-0 snap-start text-left sm:w-[36vw] lg:w-[clamp(220px,17vw,268px)]"
          >
            <span
              className="shot dark relative block aspect-[9/16] overflow-hidden rounded-2xl ring-1 ring-white/10"
              data-bad={bad[v.id] ? "1" : undefined}
              /* Bewust leeg: komt de poster niet binnen, dan blijft het vak
                 donker met alleen de afspeelknop. Een merknaam eronder zou
                 dwars door die knop heen lopen. */
              data-label=""
            >
              <img
                src={v.cover}
                alt=""
                loading="lazy"
                /* Het netwerk van TikTok weigert soms een verzoek dat een
                   andere site als herkomst meestuurt. Zonder die kop komt
                   de poster gewoon binnen. */
                referrerPolicy="no-referrer"
                onError={() => setBad((b) => ({ ...b, [v.id]: true }))}
                className="transition-transform duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
              />

              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bos/85 via-transparent to-transparent" />

              <span className="glas-groen absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white transition duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-bos">
                <Play className="ml-0.5 h-[18px] w-[18px] fill-current" />
              </span>

              <span className="absolute inset-x-3 bottom-3">
                {v.desc && (
                  <span className="mb-2 line-clamp-2 block text-[12.5px] leading-snug text-white/90">
                    {v.desc}
                  </span>
                )}
                <span className="tnum flex items-center gap-1.5 text-[11.5px] text-white/65">
                  <Oog className="h-[13px] w-[13px] stroke-current" />
                  {kort(v.plays)}
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* --------------------------------------------------- de echte speler */}
      <AnimatePresence>
        {speelt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSpeelt(null)}
            className="fixed inset-0 z-[90] grid place-items-center bg-ink/80 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="TikTok video"
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              transition={{ duration: 0.34, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[340px]"
            >
              <button
                type="button"
                onClick={() => setSpeelt(null)}
                aria-label="Sluiten"
                className="absolute -top-12 right-0 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <Close />
              </button>

              <div className="overflow-hidden rounded-2xl bg-black">
                <iframe
                  key={speelt.id}
                  src={`https://www.tiktok.com/embed/v2/${speelt.id}?autoplay=1`}
                  title={speelt.desc || "TikTok video"}
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  className="block h-[72vh] max-h-[740px] w-full border-0"
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-4">
                <p className="min-w-0 flex-1 truncate text-[13px] text-white/70">
                  {speelt.desc || p.handle}
                </p>
                <a
                  href={speelt.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-white"
                >
                  <Heart className="h-4 w-4 stroke-current" />
                  Open op TikTok
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
