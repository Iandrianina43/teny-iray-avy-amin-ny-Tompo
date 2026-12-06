// Gestion des dates du livre (clé "MM-DD", année bissextile de référence pour inclure le 29/02)

export const TIMEZONE = "Indian/Antananarivo";

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const MONTHS = {
  fr: [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
  ],
  mg: [
    "Janoary", "Febroary", "Martsa", "Aprily", "Mey", "Jona",
    "Jolay", "Aogositra", "Septambra", "Oktobra", "Novambra", "Desambra",
  ],
} as const;

/** Les 366 clés dans l'ordre : "01-01" … "12-31" */
export const ALL_KEYS: string[] = DAYS_IN_MONTH.flatMap((n, m) =>
  Array.from({ length: n }, (_, d) => `${pad(m + 1)}-${pad(d + 1)}`),
);

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function isValidKey(key: string) {
  return ALL_KEYS.includes(key);
}

export function daysInMonth(month: number) {
  return DAYS_IN_MONTH[month - 1];
}

/** Date du jour à Madagascar → "MM-DD" */
export function todayKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const m = parts.find((p) => p.type === "month")!.value;
  const d = parts.find((p) => p.type === "day")!.value;
  return `${m}-${d}`;
}

/** Année en cours à Madagascar (sert à savoir si le 29/02 existe) */
export function currentYear(now: Date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric" }).format(now),
  );
}

export function isLeap(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function prevKey(key: string) {
  const i = ALL_KEYS.indexOf(key);
  return ALL_KEYS[(i - 1 + ALL_KEYS.length) % ALL_KEYS.length];
}

export function nextKey(key: string) {
  const i = ALL_KEYS.indexOf(key);
  return ALL_KEYS[(i + 1) % ALL_KEYS.length];
}

export function splitKey(key: string) {
  const [m, d] = key.split("-").map(Number);
  return { month: m, day: d };
}

/** Noms des jours, du dimanche (0) au samedi (6) */
export const WEEKDAYS = {
  fr: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
  mg: ["Alahady", "Alatsinainy", "Talata", "Alarobia", "Alakamisy", "Zoma", "Sabotsy"],
} as const;

/** Abréviations pour la bande de la semaine (à faire relire par un locuteur natif) */
export const WEEKDAYS_SHORT = {
  fr: ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"],
  mg: ["Alh", "Alt", "Tal", "Alr", "Alk", "Zom", "Sab"],
} as const;

/** Jour de la semaine (0 = dimanche) d'une clé "MM-DD" pour une année donnée */
export function weekdayOf(key: string, year: number) {
  const { month, day } = splitKey(key);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function formatKey(key: string, lang: "fr" | "mg") {
  const { month, day } = splitKey(key);
  const name = MONTHS[lang][month - 1];
  if (lang === "fr") return `${day === 1 ? "1er" : day} ${name}`;
  return `${day} ${name}`;
}
