// Accès au contenu du livre — à utiliser uniquement côté serveur
// (les pages sont générées statiquement : le JSON complet n'est jamais envoyé au navigateur).
import "server-only";
import data from "@/content/devotions.json";

export type Lang = "fr" | "mg";
export type Bi = { fr: string; mg: string };

export type Devotion = {
  date: string;
  theme: Bi;
  ref: Bi;
  verse: Bi;
  title: Bi;
  toriteny: Bi;
  vavaka: Bi;
};

const book = data as unknown as { themes: Record<string, Bi>; days: Record<string, Devotion> };

export function getDevotion(key: string): Devotion | null {
  return book.days[key] ?? null;
}

export function getTheme(month: number): Bi | null {
  return book.themes[String(month).padStart(2, "0")] ?? null;
}

/** Index léger pour le calendrier */
export function getIndex(): Record<string, { title: Bi; ref: Bi }> {
  return Object.fromEntries(
    Object.values(book.days).map((d) => [d.date, { title: d.title, ref: d.ref }]),
  );
}
