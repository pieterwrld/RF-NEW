/* De indeling van het beheerpaneel, gegroepeerd naar waar het over gaat.
   Deze lijst staat los van de zijbalk zelf, zodat ook de overzichtspagina
   hem kan gebruiken: twee plekken met dezelfde indeling die uit elkaar
   gaan lopen is precies hoe een paneel onduidelijk wordt. */
export const GROEPEN: {
  kop: string;
  items: { href: string; label: string; uitleg: string }[];
}[] = [
  {
    kop: "De winkel",
    items: [
      { href: "/beheer", label: "Overzicht", uitleg: "Hoe de winkel ervoor staat" },
      { href: "/beheer/volgorde", label: "Volgorde", uitleg: "Wat vooraan staat per afdeling" },
      { href: "/beheer/teksten", label: "Teksten", uitleg: "Koppen, slides en servicepunten" },
      { href: "/beheer/maattabellen", label: "Maattabellen", uitleg: "Maten per afdeling" },
    ],
  },
  {
    kop: "Klanten",
    items: [{ href: "/beheer/wachtlijst", label: "Wachtlijst", uitleg: "Wie op een maat wacht" }],
  },
  {
    kop: "Techniek",
    items: [
      { href: "/beheer/koppeling", label: "Koppeling", uitleg: "WooCommerce, betalen, verzenden" },
    ],
  },
];
