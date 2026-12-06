"use client";

import { useSyncExternalStore } from "react";
import { currentYear, todayKey } from "@/lib/dates";
import { LogoMark } from "./Brand";
import { IconCheck } from "./Icons";

// Jours « vita » (lus) gardés sur le téléphone : ["2026-12-06", …]
const KEY = "vita";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("vitachange", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("vitachange", cb);
  };
}
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};

export function useDoneDates(): Set<string> {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  try {
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function save(dates: Set<string>) {
  localStorage.setItem(KEY, JSON.stringify([...dates].sort().slice(-400)));
  window.dispatchEvent(new Event("vitachange"));
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Nombre de jours de suite lus, en finissant aujourd'hui (ou hier si aujourd'hui n'est pas encore lu) */
function streak(dates: Set<string>) {
  const today = `${currentYear()}-${todayKey()}`;
  const d = new Date(`${today}T12:00:00Z`);
  if (!dates.has(today)) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (dates.has(iso(d))) {
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}

/** Troisième étape du jour : une ligne qu'on touche quand la lecture est faite */
export function DoneButton({ dayKey }: { dayKey: string }) {
  const dates = useDoneDates();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  if (!hydrated) return <div className="step-row" style={{ minHeight: 64 }} />;

  const date = `${currentYear()}-${dayKey}`;
  const done = dates.has(date);
  const n = streak(dates);

  function toggle() {
    const next = new Set(dates);
    if (done) next.delete(date);
    else next.add(date);
    save(next);
  }

  return (
    <button type="button" className={`step-row step-done ${done ? "is-done" : ""}`} onClick={toggle} aria-pressed={done}>
      <span className="step-mark step-mark-logo">
        <LogoMark size={20} />
      </span>
      <span className="step-label">
        <b>
          {done ? (
            <>
              <span className="t-mg">Vita anio</span>
              <span className="t-fr">Lu aujourd&apos;hui</span>
            </>
          ) : (
            <>
              <span className="t-mg">Vita, novakiako</span>
              <span className="t-fr">C&apos;est lu</span>
            </>
          )}
        </b>
        {n > 0 && (
          <small aria-live="polite">
            <span className="t-mg">{n} andro misesy</span>
            <span className="t-fr">
              {n} jour{n > 1 ? "s" : ""} de suite
            </span>
          </small>
        )}
      </span>
      <span className="step-check" aria-hidden>
        <IconCheck />
      </span>
    </button>
  );
}

/** Coche ✓ dans le calendrier pour les jours lus cette année */
export function CalendarDoneMarks() {
  const dates = useDoneDates();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  if (!hydrated) return null;
  const year = currentYear();
  const css = [...dates]
    .filter((d) => d.startsWith(`${year}-`))
    .map((d) => `a[data-day="${d.slice(5)}"] .day-check{visibility:visible}`)
    .join("");
  return css ? <style>{css}</style> : null;
}
