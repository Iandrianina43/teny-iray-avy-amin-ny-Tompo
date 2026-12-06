import "server-only";
import { todayKey } from "./dates";
import { getDevotion, type Devotion } from "./devotions";
import { getWebPush, subscriptions, type StoredSubscription } from "./push-server";

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
}

/** Contenu de la notification d'un jour, dans la langue de l'abonné */
export function buildPayload(d: Devotion, key: string, lang: StoredSubscription["lang"] | string) {
  const l = lang === "fr" ? "fr" : "mg";
  return {
    title: d.title[l],
    body: `« ${truncate(d.verse[l], 180)} » — ${d.ref[l]}`,
    url: `/jour/${key}`,
    tag: `verset-${key}`,
  };
}

/** Jour à envoyer : +5 min de marge si le déclencheur part quelques secondes avant minuit */
export function keyForNow() {
  return todayKey(new Date(Date.now() + 5 * 60_000));
}

type PushTarget = { endpoint: string; keys: { p256dh: string; auth: string } };

export async function sendOne(target: PushTarget, payload: object) {
  return getWebPush().sendNotification(target, JSON.stringify(payload), {
    TTL: 60 * 60 * 20, // si le téléphone est hors ligne, la notification attend jusqu'à 20 h
    urgency: "normal",
    topic: "verset",
  });
}

/** Envoie le verset du jour à tous les abonnés ; supprime les abonnements expirés */
export async function sendDaily(key: string) {
  const d = getDevotion(key);
  if (!d) throw new Error(`Pas de contenu pour ${key}`);
  const list = await subscriptions.list();
  const expired: string[] = [];
  let sent = 0;
  let failed = 0;

  for (let i = 0; i < list.length; i += 50) {
    await Promise.all(
      list.slice(i, i + 50).map(async (s) => {
        try {
          await sendOne({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, buildPayload(d, key, s.lang));
          sent++;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) expired.push(s.endpoint);
          else {
            failed++;
            console.error("push", code, (e as Error).message);
          }
        }
      }),
    );
  }
  await subscriptions.remove(expired);
  return { key, total: list.length, sent, failed, expired: expired.length };
}
