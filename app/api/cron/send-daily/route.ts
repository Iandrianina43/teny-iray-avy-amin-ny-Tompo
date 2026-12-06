import { timingSafeEqual } from "node:crypto";
import { isValidKey } from "@/lib/dates";
import { getDevotion } from "@/lib/devotions";
import { buildPayload, keyForNow, sendDaily } from "@/lib/send-daily";

// Appelée chaque jour à 00:00 (heure de Madagascar) par cron-job.org — ou par le serveur local (instrumentation.ts)
// avec l'en-tête  Authorization: Bearer <CRON_SECRET>
// Test : ?date=12-25 pour forcer un jour, ?dry=1 pour ne rien envoyer.

export const maxDuration = 60;

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = request.headers.get("authorization") ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handle(request: Request) {
  if (!authorized(request)) return new Response("Unauthorized", { status: 401 });

  const url = new URL(request.url);
  const forced = url.searchParams.get("date");
  const key = forced && isValidKey(forced) ? forced : keyForNow();
  const d = getDevotion(key);
  if (!d) return Response.json({ ok: false, error: `Pas de contenu pour ${key}` }, { status: 404 });

  if (url.searchParams.get("dry") === "1") {
    return Response.json({ ok: true, dry: true, key, sample: { mg: buildPayload(d, key, "mg"), fr: buildPayload(d, key, "fr") } });
  }

  try {
    const result = await sendDaily(key);
    return Response.json({ ok: true, ...result });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
