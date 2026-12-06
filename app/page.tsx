import Link from "next/link";
import { GoToToday } from "@/components/TodayBadge";

// La date du jour est calculée sur le téléphone (heure de Madagascar),
// puis on ouvre la page du jour — fonctionne aussi hors ligne.
export default function Home() {
  return (
    <div className="panel" style={{ textAlign: "center", marginTop: 40 }}>
      <p className="hint">
        <span className="t-mg">Manokatra ny tenin&apos;ny andro…</span>
        <span className="t-fr">Ouverture du verset du jour…</span>
      </p>
      <p style={{ marginTop: 12 }}>
        <Link className="link" href="/calendrier" prefetch={false}>
          <span className="t-mg">Jereo ny tetiandro</span>
          <span className="t-fr">Voir le calendrier</span>
        </Link>
      </p>
      <GoToToday />
    </div>
  );
}
