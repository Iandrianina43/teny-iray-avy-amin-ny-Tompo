"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCalendar, IconSettings, IconSun } from "./Icons";

export function TabBar() {
  const path = usePathname();
  const current = (match: boolean) => (match ? ("page" as const) : undefined);
  return (
    <nav className="tabbar" aria-label="Navigation">
      <Link href="/" prefetch={false} aria-current={current(path === "/" || path.startsWith("/jour"))}>
        <IconSun />
        <span className="t-mg">Anio</span>
        <span className="t-fr">Aujourd&apos;hui</span>
      </Link>
      <Link href="/calendrier" prefetch={false} aria-current={current(path === "/calendrier")}>
        <IconCalendar />
        <span className="t-mg">Tetiandro</span>
        <span className="t-fr">Calendrier</span>
      </Link>
      <Link href="/reglages" prefetch={false} aria-current={current(path === "/reglages")}>
        <IconSettings />
        <span className="t-mg">Fikirakirana</span>
        <span className="t-fr">Réglages</span>
      </Link>
    </nav>
  );
}
