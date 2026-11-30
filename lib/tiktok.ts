import "server-only";
import { cache } from "react";

/* ==========================================================================
   TikTok.

   De winkel plaatst elke drop eerst op TikTok. Die video's horen op de
   homepage, maar dan wel de echte, en niet een handvol ID's die ooit zijn
   overgeschreven en sindsdien stilstaan.

   Daarom halen we de lijst elk uur op bij de embedpagina van het account.
   Die pagina draagt een JSON-blok mee met de laatste video's, inclusief
   poster en bijschrift. Lukt dat niet, dan geeft deze module niets terug en
   laat de homepage de sectie weg. Liever geen sectie dan een nepsectie.

   De posterafbeeldingen staan op het netwerk van TikTok en zijn ondertekend
   met een houdbaarheidsdatum. Omdat we elk uur opnieuw ophalen, is de link
   die de bezoeker krijgt altijd vers.
   ========================================================================== */

const HANDLE = "ryanfashion_";
const TTL = 3600;

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export type TikTokVideo = {
  id: string;
  url: string;
  cover: string;
  desc: string;
  plays: number;
};

export type TikTokProfiel = {
  handle: string;
  naam: string;
  url: string;
  avatar: string;
  volgers: number;
  likes: number;
  videos: TikTokVideo[];
};

/** Het JSON-blok uit een TikTok-pagina trekken. De paginas dragen hun staat
 *  mee in een script-tag; welke dat is verschilt per pagina. */
function blok(html: string, id: string): unknown {
  const m = html.match(
    new RegExp(`<script id="${id}"[^>]*>([\\s\\S]*?)</script>`)
  );
  if (!m?.[1]) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

async function haal(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      next: { revalidate: TTL, tags: ["tiktok"] },
      headers: { "user-agent": UA, accept: "text/html" },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

type RuweVideo = {
  id?: string;
  desc?: string;
  coverUrl?: string;
  playCount?: number;
  privateItem?: boolean;
};

/** De laatste video's, nieuwste eerst. */
async function videos(): Promise<TikTokVideo[]> {
  const html = await haal(`https://www.tiktok.com/embed/@${HANDLE}`);
  if (!html) return [];

  const state = blok(html, "__FRONTITY_CONNECT_STATE__") as
    | { source?: { data?: Record<string, { videoList?: RuweVideo[] }> } }
    | null;

  const lijst = state?.source?.data?.[`/embed/@${HANDLE}`]?.videoList;
  if (!Array.isArray(lijst)) return [];

  return lijst
    .filter((v) => v?.id && v.coverUrl && !v.privateItem)
    .map((v) => ({
      id: v.id as string,
      url: `https://www.tiktok.com/@${HANDLE}/video/${v.id}`,
      cover: v.coverUrl as string,
      desc: (v.desc ?? "").trim(),
      plays: typeof v.playCount === "number" ? v.playCount : 0,
    }));
}

type RuwProfiel = {
  __DEFAULT_SCOPE__?: {
    "webapp.user-detail"?: {
      userInfo?: {
        user?: { nickname?: string; avatarLarger?: string; avatarMedium?: string };
        stats?: { followerCount?: number; heart?: number };
      };
    };
  };
};

/** Naam, avatar en de tellers. Komt van de profielpagina. */
async function profiel() {
  const html = await haal(`https://www.tiktok.com/@${HANDLE}`);
  if (!html) return null;
  const state = blok(html, "__UNIVERSAL_DATA_FOR_REHYDRATION__") as RuwProfiel | null;
  const info = state?.__DEFAULT_SCOPE__?.["webapp.user-detail"]?.userInfo;
  if (!info) return null;
  return {
    naam: info.user?.nickname ?? "",
    avatar: info.user?.avatarLarger ?? info.user?.avatarMedium ?? "",
    volgers: info.stats?.followerCount ?? 0,
    likes: info.stats?.heart ?? 0,
  };
}

export const getTikTok = cache(async (): Promise<TikTokProfiel | null> => {
  const [lijst, p] = await Promise.all([videos(), profiel()]);

  // Zonder video's heeft de sectie geen bestaansrecht.
  if (!lijst.length) {
    console.warn("[tiktok] geen video's opgehaald, sectie blijft weg");
    return null;
  }

  return {
    handle: `@${HANDLE}`,
    naam: p?.naam || "ryanfashion",
    url: `https://www.tiktok.com/@${HANDLE}`,
    avatar: p?.avatar ?? "",
    volgers: p?.volgers ?? 0,
    likes: p?.likes ?? 0,
    videos: lijst,
  };
});

/** 25400 wordt 25,4K. Geen afronding naar boven, want dan klopt het niet. */
export function kort(n: number): string {
  if (n >= 1_000_000) return `${(Math.floor(n / 100_000) / 10).toString().replace(".", ",")}M`;
  if (n >= 1_000) return `${(Math.floor(n / 100) / 10).toString().replace(".", ",")}K`;
  return String(n);
}
