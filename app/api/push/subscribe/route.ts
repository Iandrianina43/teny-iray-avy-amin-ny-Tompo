import { subscriptions } from "@/lib/push-server";

type Body = {
  subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  lang?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return new Response("JSON invalide", { status: 400 });
  }
  const sub = body.subscription;
  const endpoint = sub?.endpoint;
  const p256dh = sub?.keys?.p256dh;
  const auth = sub?.keys?.auth;
  if (!endpoint || !p256dh || !auth || !endpoint.startsWith("https://") || endpoint.length > 1000) {
    return new Response("Abonnement invalide", { status: 400 });
  }
  const lang = body.lang === "fr" || body.lang === "both" ? body.lang : "mg";

  try {
    await subscriptions.upsert({ endpoint, p256dh, auth, lang });
  } catch (e) {
    console.error("subscribe", e);
    return new Response((e as Error).message, { status: 500 });
  }
  return Response.json({ ok: true, storage: subscriptions.backend() });
}
