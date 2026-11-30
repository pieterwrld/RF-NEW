/* ==========================================================================
   De navigatie.

   Overgenomen van ryanfashionshop.com, zodat iemand die de winkel kent hier
   dezelfde route loopt. De slugs verwijzen naar de categorieen die de Store
   API teruggeeft; staat een categorie leeg, dan filtert de collectiepagina
   hem er vanzelf uit.
   ========================================================================== */

export type NavLink = { label: string; slug: string };
export type NavGroep = { label: string; slug: string; items: NavLink[] };
export type NavTop = {
  label: string;
  slug?: string;
  href?: string;
  groepen?: NavGroep[];
  /** Vaste uitgelichte categorie in het paneel, naast de kolommen. */
  uitgelicht?: string;
};

export const NAV: NavTop[] = [
  { label: "Nieuw", slug: "nieuw" },
  {
    label: "Heren",
    slug: "heren",
    uitgelicht: "trainingspakken",
    groepen: [
      {
        label: "Jassen",
        slug: "jassen",
        items: [
          { label: "Tussenjassen", slug: "tussenjassen" },
          { label: "Winterjassen", slug: "winterjassen" },
          { label: "Zomerjassen", slug: "zomer-jassen" },
          { label: "Bodywarmers", slug: "bodywarmers" },
        ],
      },
      {
        label: "Truien",
        slug: "truien",
        items: [
          { label: "Sweaters", slug: "sweaters" },
          { label: "Hoodies", slug: "hoodies" },
          { label: "Knitted", slug: "knitted" },
          { label: "Vesten", slug: "vesten" },
        ],
      },
      {
        label: "Shirts",
        slug: "shirts",
        items: [
          { label: "T-shirts", slug: "t-shirts" },
          { label: "Polo's", slug: "polos" },
          { label: "Longsleeves", slug: "longsleeves" },
          { label: "Basics", slug: "basics" },
        ],
      },
      {
        label: "Broeken",
        slug: "broeken",
        items: [
          { label: "Jeans", slug: "jeans" },
          { label: "Cargo pants", slug: "cargo-pants" },
          { label: "Shorts", slug: "shorts" },
          { label: "Zwembroeken", slug: "zwembroeken" },
        ],
      },
      {
        label: "Sets",
        slug: "sets",
        items: [
          { label: "Trainingspakken", slug: "trainingspakken" },
          { label: "Zomersetjes", slug: "zomersetjes" },
        ],
      },
      {
        label: "Accessoires",
        slug: "accessoires",
        items: [
          { label: "Petten", slug: "petten" },
          { label: "Tassen", slug: "tassen" },
          { label: "Riemen", slug: "riemen" },
          { label: "Parfums", slug: "parfums" },
          { label: "Horloges", slug: "horloges" },
        ],
      },
    ],
  },
  {
    label: "Schoenen",
    slug: "schoenen",
    uitgelicht: "sneakers",
    groepen: [
      {
        label: "Schoenen",
        slug: "schoenen",
        items: [
          { label: "Sneakers", slug: "sneakers" },
          { label: "Loafers", slug: "loafers" },
          { label: "Slippers en sandalen", slug: "slippers-sandalen" },
        ],
      },
    ],
  },
  {
    label: "Dames",
    slug: "dames",
    uitgelicht: "dames-tassen",
    groepen: [
      {
        label: "Kleding",
        slug: "kleding",
        items: [
          { label: "Truien en hoodies", slug: "truien-hoodies" },
          { label: "T-shirts en tops", slug: "t-shirts-tops" },
          { label: "Jassen", slug: "dames-jassen" },
        ],
      },
      {
        label: "Tassen",
        slug: "dames-tassen",
        items: [{ label: "Alle dames tassen", slug: "dames-tassen" }],
      },
      {
        label: "Accessoires",
        slug: "dames-accessoires",
        items: [
          { label: "Zonnebrillen", slug: "zonnebrillen" },
          { label: "Sieraden", slug: "sieraden" },
          { label: "Mutsen en sjaals", slug: "mutsen-sjaals" },
        ],
      },
    ],
  },
  { label: "Kids", slug: "kids" },
  { label: "Sale", slug: "sale" },
];

/** Alle slugs die in de navigatie voorkomen, zodat de server in een keer kan
 *  opzoeken welke er echt voorraad hebben. */
export function navSlugs(): string[] {
  const uit = new Set<string>();
  for (const t of NAV) {
    if (t.slug) uit.add(t.slug);
    if (t.uitgelicht) uit.add(t.uitgelicht);
    for (const g of t.groepen ?? []) {
      uit.add(g.slug);
      for (const i of g.items) uit.add(i.slug);
    }
  }
  return [...uit];
}

export function href(slug: string) {
  return `/collectie?cat=${slug}`;
}
