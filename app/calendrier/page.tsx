import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { CalendarDoneMarks } from "@/components/DoneButton";
import { IconCheck, IconChevron } from "@/components/Icons";
import { CalendarFocus } from "@/components/TodayBadge";
import { daysInMonth, MONTHS, pad } from "@/lib/dates";
import { getIndex, getTheme } from "@/lib/devotions";
import { skyVars } from "@/lib/palette";

export const metadata: Metadata = { title: "Tetiandro · Calendrier" };

export default function CalendarPage() {
  const index = getIndex();

  return (
    <>
      <h1 className="page-title">
        <span className="t-mg">Tetiandro</span>
        <span className="t-fr">Calendrier</span>
      </h1>

      {MONTHS.mg.map((mgName, i) => {
        const month = i + 1;
        const theme = getTheme(month);
        return (
          <details key={month} className="cal-month" style={skyVars(month) as CSSProperties}>
            <summary>
              <span className="cal-swatch" aria-hidden />
              <span>
                <span className="cal-name">
                  <span className="t-mg">{mgName}</span>
                  <span className="t-fr" style={{ textTransform: "capitalize" }}>
                    {MONTHS.fr[i]}
                  </span>
                </span>
                {theme && (
                  <span className="cal-theme">
                    <span className="t-mg">{theme.mg}</span>
                    <span className="t-fr">{theme.fr}</span>
                  </span>
                )}
              </span>
              <IconChevron className="cal-chevron" />
            </summary>
            <ul className="day-list">
              {Array.from({ length: daysInMonth(month) }, (_, d) => {
                const key = `${pad(month)}-${pad(d + 1)}`;
                const entry = index[key];
                return (
                  <li key={key}>
                    <a href={`/jour/${key}`} data-day={key}>
                      <span className="day-num">{d + 1}</span>
                      <span>
                        {entry ? (
                          <>
                            <span className="t-mg">{entry.title.mg}</span>
                            <span className="t-fr">{entry.title.fr}</span>
                            <small>
                              <span className="t-mg">{entry.ref.mg}</span>
                              <span className="t-fr">{entry.ref.fr}</span>
                            </small>
                          </>
                        ) : (
                          <small>—</small>
                        )}
                      </span>
                      <IconCheck className="day-check" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
      <CalendarFocus />
      <CalendarDoneMarks />
    </>
  );
}
