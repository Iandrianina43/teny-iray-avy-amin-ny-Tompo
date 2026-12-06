#!/usr/bin/env node
// Télécharge les Bibles du domaine public utilisées pour insérer le texte des versets.
//  - FR : Louis Segond 1910 (ebible.org)  - MG : Baiboly Malagasy 1865 (getbible.net)
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "bible-src");
mkdirSync(DIR, { recursive: true });

async function download(url, file) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  writeFileSync(join(DIR, file), Buffer.from(await res.arrayBuffer()));
  console.log("✓", file);
}

await download("https://api.getbible.net/v2/mg1865.json", "mg1865.json");
await download("https://ebible.org/Scriptures/fraLSG_vpl.zip", "fraLSG_vpl.zip");
execFileSync("tar", ["-xf", join(DIR, "fraLSG_vpl.zip"), "-C", DIR, "--one-top-level=fraLSG"], { stdio: "inherit" });
console.log("✓ fraLSG/");
