"use client";

import { useEffect } from "react";
import { todayKey } from "@/lib/dates";
import { useTodayKey } from "@/lib/client-store";

/** Badge « Anio / Aujourd'hui » si la page affichée est le jour actuel (calculé sur le téléphone) */
export function TodayBadge({ dayKey }: { dayKey: string }) {
  const today = useTodayKey();
  if (today !== dayKey) return null;
  return (
    <span className="today-badge">
      <span className="t-mg">Anio</span>
      <span className="t-fr">Aujourd&apos;hui</span>
    </span>
  );
}

/** Redirige vers la page du jour (fonctionne aussi hors ligne via le cache) */
export function GoToToday() {
  useEffect(() => {
    window.location.replace(`/jour/${todayKey()}`);
  }, []);
  return null;
}

/** Ouvre le mois courant et met le jour en évidence dans le calendrier */
export function CalendarFocus() {
  useEffect(() => {
    const link = document.querySelector<HTMLAnchorElement>(`a[data-day="${todayKey()}"]`);
    if (!link) return;
    link.classList.add("is-today");
    const details = link.closest("details");
    if (details) details.open = true;
    link.scrollIntoView({ block: "center" });
  }, []);
  return null;
}
