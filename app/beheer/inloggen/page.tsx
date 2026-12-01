"use client";

import { useActionState } from "react";
import { inloggen } from "../acties";

export default function Inloggen() {
  const [fout, actie, bezig] = useActionState(inloggen, null);

  return (
    <div className="mx-auto max-w-[360px] pt-16">
      <h1 className="text-[22px] font-bold tracking-tight">Beheer</h1>
      <p className="mt-2 text-[14px] text-mute">
        Hier pas je de teksten, beelden en maattabellen van de winkel aan.
      </p>

      <form action={actie} className="mt-7">
        <label htmlFor="wachtwoord" className="block text-[13px] font-medium">
          Wachtwoord
        </label>
        <input
          id="wachtwoord"
          name="wachtwoord"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          className="mt-1.5 w-full rounded-lg border border-line bg-surf px-3.5 py-2.5 text-[14px] outline-none focus:border-bos"
        />

        {fout && <p className="mt-2.5 text-[13px] text-red-700">{fout}</p>}

        <button
          type="submit"
          disabled={bezig}
          className="mt-4 w-full rounded-full bg-bos py-3 text-[14px] font-semibold text-white transition hover:bg-bos-2 disabled:opacity-60"
        >
          {bezig ? "Bezig…" : "Inloggen"}
        </button>
      </form>
    </div>
  );
}
