#!/usr/bin/env node
// Fusionne content/months/01..12.json -> content/devotions.json
// en insérant le texte exact des versets (Segond 1910 / Baiboly 1865).
// Usage : node scripts/build-content.mjs [--allow-missing]
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMonth } from "./check-month.mjs";
import { getPassage } from "./lib/bible.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const allowMissing = process.argv.includes("--allow-missing");

// Harmonisation du malgache : « Jesosy » (Baiboly, usage protestant) plutôt que « Jesoa »
const mgFix = (bi) => ({ ...bi, mg: bi.mg.replace(/\bJesoa\b/g, "Jesosy") });

const days = {};
const themes = {};
const refOwners = new Map();
let errors = 0;
let warnings = 0;

for (let m = 1; m <= 12; m++) {
  const mm = String(m).padStart(2, "0");
  if (!existsSync(join(ROOT, "content", "months", `${mm}.json`))) {
    if (allowMissing) {
      console.log(`… mois ${mm} absent (ignoré)`);
      continue;
    }
    console.log(`✗ mois ${mm} absent`);
    errors++;
    continue;
  }
  const res = checkMonth(mm);
  for (const e of res.errors) console.log(`✗ ${mm} ${e}`);
  warnings += res.warnings.length;
  errors += res.errors.length;
  if (!res.data) continue;
  themes[mm] = res.data.theme;

  for (const d of res.data.days) {
    const r = d.ref;
    const key = `${r.book} ${r.chapter}:${r.verseStart}`;
    if (refOwners.has(key)) {
      console.log(`✗ référence en double ${key} : ${refOwners.get(key)} et ${d.date}`);
      errors++;
    } else refOwners.set(key, d.date);

    const p = getPassage(r);
    // Alerte si FR et MG ont des longueurs très différentes (décalage de numérotation possible)
    const ratio = p.mg.length / Math.max(1, p.fr.length);
    if (ratio < 0.5 || ratio > 2) {
      console.log(`⚠ ${d.date} ${key} : longueurs FR/MG très différentes — vérifier\n   FR: ${p.fr}\n   MG: ${p.mg}`);
      warnings++;
    }
    days[d.date] = {
      date: d.date,
      theme: mgFix(res.data.theme),
      ref: { fr: p.refFr, mg: p.refMg },
      verse: { fr: p.fr, mg: p.mg },
      title: mgFix(d.title),
      toriteny: mgFix(d.toriteny),
      vavaka: mgFix(d.vavaka),
    };
  }
}

const total = Object.keys(days).length;
console.log(`\n${total} jours, ${errors} erreur(s), ${warnings} avertissement(s).`);
if (errors && !allowMissing) process.exit(1);

writeFileSync(
  join(ROOT, "content", "devotions.json"),
  JSON.stringify({ themes, days }, null, 1) + "\n",
  "utf8",
);
console.log("→ content/devotions.json écrit.");
