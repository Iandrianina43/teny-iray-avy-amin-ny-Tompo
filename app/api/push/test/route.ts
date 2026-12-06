import { getDevotion } from "@/lib/devotions";
import { buildPayload, keyForNow, sendOne } from "@/lib/send-daily";

// Envoie immédiatement le verset du jour à l'appareil qui le demande (bouton « Tester »).
// L'appareil fournit son propre abonnement : on ne peut donc s'envoyer une notification qu'à soi-même.
export async function POST(request: Request) {
  let body: { subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }; lang?: string };
  try {
    body = await request.json();
  } catch {
    return new Response("JSON invalide", { status: 400 });
  }
  const s = body.subscription;
  if (!s?.endpoint?.startsWith("https://") || !s.keys?.p256dh || !s.keys?.auth) {
    return new Response("Abonnement invalide", { status: 400 });
  }
  const key = keyForNow();
  const d = getDevotion(key);
  if (!d) return new Response(`Pas de contenu pour ${key}`, { status: 404 });

  try {
    await sendOne(
      { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } },
      { ...buildPayload(d, key, body.lang ?? "mg"), tag: `test-${Date.now()}` },
    );
    return Response.json({ ok: true, key });
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode ?? 500;
    return new Response(`Échec de l'envoi (${code})`, { status: 502 });
  }
}
