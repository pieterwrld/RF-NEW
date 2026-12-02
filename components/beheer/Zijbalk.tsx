"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GROEPEN } from "./menu";

/* De navigatie van het paneel. De indeling zelf staat in menu.ts,
   zodat de overzichtspagina dezelfde lijst kan gebruiken. */

export default function Zijbalk() {
  const pad = usePathname();

  return (
    <nav className="space-y-5">
      {GROEPEN.map((g) => (
        <div key={g.kop}>
          <p className="micro mb-1.5 px-3 text-mute-2">{g.kop}</p>
          <ul className="space-y-0.5">
            {g.items.map((m) => {
              const aan = pad === m.href;
              return (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    aria-current={aan ? "page" : undefined}
                    className={`block rounded-lg px-3 py-2 transition ${
                      aan ? "bg-bos text-white" : "hover:bg-surf-2"
                    }`}
                  >
                    <span className="block text-[13.5px] font-medium">{m.label}</span>
                    <span
                      className={`block text-[11.5px] leading-snug ${
                        aan ? "text-white/65" : "text-mute"
                      }`}
                    >
                      {m.uitleg}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
