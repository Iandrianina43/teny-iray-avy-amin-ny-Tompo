// Déclencheur de minuit intégré, pour tester sans cron-job.org.
// Activé seulement si LOCAL_CRON=1 (fichier .env.local). En production, on utilise cron-job.org.
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.LOCAL_CRON !== "1" || !process.env.CRON_SECRET) return;

  const port = process.env.PORT || "3000";
  const TZ_OFFSET_MS = 3 * 60 * 60 * 1000; // Madagascar = UTC+3, sans heure d'été

  const msUntilMidnight = () => {
    const nowMg = Date.now() + TZ_OFFSET_MS;
    const nextMidnightMg = Math.floor(nowMg / 86_400_000 + 1) * 86_400_000;
    return nextMidnightMg - nowMg + 2_000; // +2 s après minuit
  };

  const fire = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/cron/send-daily`, {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      });
      console.log(`[minuit] envoi du verset du jour →`, res.status, await res.text());
    } catch (e) {
      console.error("[minuit] échec", e);
    }
    schedule();
  };

  const schedule = () => {
    const wait = msUntilMidnight();
    console.log(`[minuit] prochain envoi dans ${Math.round(wait / 60000)} min (00:00 heure de Madagascar)`);
    setTimeout(fire, wait).unref?.();
  };

  schedule();
}
