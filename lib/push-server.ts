import "server-only";
import * as webpush from "web-push";
import { createClient } from "@supabase/supabase-js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export type StoredSubscription = {
  endpoint: string;
  p256dh: string;
  auth: string;
  lang: "fr" | "mg" | "both";
};

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Variable d'environnement manquante : ${name}`);
  return v;
}

let configured = false;
export function getWebPush() {
  if (!configured) {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || "mailto:contact@example.com",
      env("NEXT_PUBLIC_VAPID_PUBLIC_KEY"),
      env("VAPID_PRIVATE_KEY"),
    );
    configured = true;
  }
  return webpush;
}

// ---------------------------------------------------------------------------
// Stockage des abonnements :
//  - Supabase si SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY sont définis (production)
//  - sinon un fichier local .data/subscriptions.json (tests sur l'ordinateur)
// ---------------------------------------------------------------------------
const TABLE = "push_subscriptions";
const hasSupabase = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

function supabase() {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false },
  });
}

const FILE = join(process.cwd(), ".data", "subscriptions.json");

async function readFileStore(): Promise<StoredSubscription[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch {
    return [];
  }
}

async function writeFileStore(list: StoredSubscription[]) {
  if (process.env.VERCEL) {
    throw new Error("Supabase n'est pas configuré (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) — voir README.");
  }
  await mkdir(join(process.cwd(), ".data"), { recursive: true });
  await writeFile(FILE, JSON.stringify(list, null, 2));
}

export const subscriptions = {
  backend: () => (hasSupabase() ? "supabase" : "fichier local"),

  async list(): Promise<StoredSubscription[]> {
    if (!hasSupabase()) return readFileStore();
    const { data, error } = await supabase().from(TABLE).select("endpoint,p256dh,auth,lang");
    if (error) throw new Error(error.message);
    return data as StoredSubscription[];
  },

  async upsert(sub: StoredSubscription) {
    if (!hasSupabase()) {
      const list = (await readFileStore()).filter((s) => s.endpoint !== sub.endpoint);
      list.push(sub);
      return writeFileStore(list);
    }
    const { error } = await supabase().from(TABLE).upsert(sub, { onConflict: "endpoint" });
    if (error) throw new Error(error.message);
  },

  async remove(endpoints: string[]) {
    if (!endpoints.length) return;
    if (!hasSupabase()) {
      const list = (await readFileStore()).filter((s) => !endpoints.includes(s.endpoint));
      return writeFileStore(list);
    }
    const { error } = await supabase().from(TABLE).delete().in("endpoint", endpoints);
    if (error) throw new Error(error.message);
  },
};
