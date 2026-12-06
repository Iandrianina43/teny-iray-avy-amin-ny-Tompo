#!/usr/bin/env node
// Crée .env.local avec des clés de test (VAPID + secret du cron) si le fichier n'existe pas.
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";

if (existsSync(".env.local")) {
  console.log(".env.local existe déjà — rien à faire.");
  process.exit(0);
}
const webpush = createRequire(import.meta.url)("web-push");
const { publicKey, privateKey } = webpush.generateVAPIDKeys();
writeFileSync(
  ".env.local",
  `# Clés locales de test — NE PAS publier. En production, mettre de nouvelles valeurs dans Vercel.
NEXT_PUBLIC_VAPID_PUBLIC_KEY=${publicKey}
VAPID_PRIVATE_KEY=${privateKey}
VAPID_SUBJECT=mailto:contact@example.com
CRON_SECRET=${randomBytes(24).toString("hex")}
# Supabase : laisser vide pour les tests locaux (les abonnements sont alors gardés dans .data/)

# Déclencheur de minuit intégré au serveur local (tests)
LOCAL_CRON=1
`,
);
console.log("✓ .env.local créé avec des clés de test.");
