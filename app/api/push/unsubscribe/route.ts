import { subscriptions } from "@/lib/push-server";

export async function POST(request: Request) {
  let endpoint: unknown;
  try {
    ({ endpoint } = await request.json());
  } catch {
    return new Response("JSON invalide", { status: 400 });
  }
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
    return new Response("endpoint invalide", { status: 400 });
  }
  // Seul le détenteur de l'abonnement connaît son endpoint (URL secrète et unique)
  try {
    await subscriptions.remove([endpoint]);
  } catch (e) {
    console.error("unsubscribe", e);
    return new Response((e as Error).message, { status: 500 });
  }
  return Response.json({ ok: true });
}
