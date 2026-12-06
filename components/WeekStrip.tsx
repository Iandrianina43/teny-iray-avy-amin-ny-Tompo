"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { currentYear, formatKey, nextKey, prevKey, weekdayOf, WEEKDAYS, WEEKDAYS_SHORT } from "@/lib/dates";
import { useTodayKey } from "@/lib/client-store";
import { useDoneDates } from "./DoneButton";

const noop = () => () => {};

/** Année en cours, connue seulement sur le téléphone (null pendant le rendu serveur) */
function useYear(): number | null {
  return useSyncExternalStore(noop, () => currentYear(), () => null);
}

/** Nom du jour de la semaine (« Alahady », « dimanche ») de la page affichée */
export function Weekday({ dayKey }: { dayKey: string }) {
  const year = useYear();
  if (year === null) return <span className="day-dow" />;
  const w = weekdayOf(dayKey, year);
  return (
    <span className="day-dow">
      <span className="t-mg">{WEEKDAYS.mg[w]}</span>
      <span className="t-fr">{WEEKDAYS.fr[w]}</span>
    </span>
  );
}

/** Pied de page : les 3 jours avant et après le jour affiché. Les jours lus portent la marque tressée. */
export function WeekStrip({ dayKey }: { dayKey: string }) {
  const year = useYear();
  const today = useTodayKey();
  const done = useDoneDates();

  const keys: string[] = [dayKey];
  for (let i = 0; i < 3; i++) keys.unshift(prevKey(keys[0]));
  for (let i = 0; i < 3; i++) keys.push(nextKey(keys[keys.length - 1]));

  return (
    <nav className="week" aria-label="Herinandro / Semaine">
      {keys.map((key) => {
        const day = Number(key.slice(3));
        const w = year === null ? null : weekdayOf(key, year);
        const isRead = year !== null && done.has(`${year}-${key}`);
        const cls = [
          "week-day",
          key === dayKey && "is-current",
          key === today && key !== dayKey && "is-today",
          isRead && "is-read",
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <Link
            key={key}
            href={`/jour/${key}`}
            prefetch={false}
            className={cls}
            aria-current={key === dayKey ? "page" : undefined}
            aria-label={`${formatKey(key, "mg")} / ${formatKey(key, "fr")}`}
          >
            <span className="week-dow" aria-hidden>
              {w === null ? " " : (
                <>
                  <span className="t-mg">{WEEKDAYS_SHORT.mg[w]}</span>
                  <span className="t-fr">{WEEKDAYS_SHORT.fr[w]}</span>
                </>
              )}
            </span>
            <b aria-hidden>{day}</b>
            <i aria-hidden />
          </Link>
        );
      })}
    </nav>
  );
}
