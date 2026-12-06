"use client";

import { readLangMode, useLangMode, writeLangMode, type LangMode } from "@/lib/client-store";

export type { LangMode };
export const getLangMode = readLangMode;

const ORDER: LangMode[] = ["mg", "fr", "both"];
const LABEL: Record<LangMode, string> = { mg: "MG", fr: "FR", both: "MG+FR" };
const NAME: Record<LangMode, string> = {
  mg: "Malagasy",
  fr: "Français",
  both: "Malagasy + Français",
};

/** Bouton compact : chaque appui passe à la langue suivante (MG → FR → MG+FR) */
export function LangSwitch() {
  const mode = useLangMode();
  const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];

  return (
    <button
      type="button"
      className="lang-switch"
      onClick={() => writeLangMode(next)}
      aria-label={`Fiteny / Langue : ${NAME[mode]}. ${NAME[next]} ?`}
      suppressHydrationWarning
    >
      {LABEL[mode]}
    </button>
  );
}
