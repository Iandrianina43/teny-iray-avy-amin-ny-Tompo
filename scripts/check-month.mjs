#!/usr/bin/env node
// Vérifie un fichier content/months/MM.json
// Usage : node scripts/check-month.mjs 01
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getPassage } from "./lib/bible.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const words = (s) => (s || "").trim().split(/\s+/).filter(Boolean).length;

export function checkMonth(mm) {
  const m = Number(mm);
  const pad = String(m).padStart(2, "0");
  const errors = [];
  const warnings = [];
  let data;
  try {
    data = JSON.parse(readFileSync(join(ROOT, "content", "months", `${pad}.json`), "utf8"));
  } catch (e) {
    return { errors: [`JSON illisible : ${e.message}`], warnings, data: null };
  }
  if (data.month !== m) errors.push(`"month" doit valoir ${m}`);
  if (!data.theme?.fr || !data.theme?.mg) errors.push(`"theme" fr/mg manquant`);
  const days = data.days || [];
  if (days.length !== DAYS_IN_MONTH[m - 1])
    errors.push(`${days.length} jours au lieu de ${DAYS_IN_MONTH[m - 1]}`);

  const seen = new Set();
  days.forEach((d, i) => {
    const expected = `${pad}-${String(i + 1).padStart(2, "0")}`;
    const at = `[${d.date ?? expected}]`;
    if (d.date !== expected) errors.push(`${at} date attendue ${expected}`);
    const r = d.ref || {};
    if (!r.book || !r.chapter || !r.verseStart) {
      errors.push(`${at} ref incomplète`);
    } else {
      const end = r.verseEnd ?? r.verseStart;
      if (end < r.verseStart || end - r.verseStart > 1) errors.push(`${at} passage trop long (max 2 versets)`);
      const key = `${r.book} ${r.chapter}:${r.verseStart}-${end}`;
      if (seen.has(key)) errors.push(`${at} référence répétée ${key}`);
      seen.add(key);
      try {
        const p = getPassage(r);
        for (const w of p.warnings) errors.push(`${at} ${w}`);
      } catch (e) {
        errors.push(`${at} ${e.message}`);
      }
    }
    for (const f of ["title", "toriteny", "vavaka"]) {
      for (const l of ["fr", "mg"]) {
        if (!d[f]?.[l]?.trim()) errors.push(`${at} ${f}.${l} vide`);
      }
    }
    for (const l of ["fr", "mg"]) {
      const n = words(d.toriteny?.[l]);
      if (n && (n < 70 || n > 180)) warnings.push(`${at} toriteny.${l} = ${n} mots (cible 90-140)`);
      const v = words(d.vavaka?.[l]);
      if (v && v > 50) warnings.push(`${at} vavaka.${l} = ${v} mots (cible 15-35)`);
    }
    if (d.vavaka?.mg && !/Amena\.?\s*$/.test(d.vavaka.mg)) warnings.push(`${at} vavaka.mg doit finir par « Amena. »`);
    if (d.vavaka?.fr && !/Amen\.?\s*$/.test(d.vavaka.fr)) warnings.push(`${at} vavaka.fr doit finir par « Amen. »`);
  });
  return { errors, warnings, data };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const mm = process.argv[2];
  if (!mm) {
    console.error("Usage : node scripts/check-month.mjs MM");
    process.exit(2);
  }
  const { errors, warnings } = checkMonth(mm);
  for (const w of warnings) console.log(`⚠ ${w}`);
  for (const e of errors) console.log(`✗ ${e}`);
  if (errors.length) {
    console.log(`\n${errors.length} erreur(s).`);
    process.exit(1);
  }
  console.log(`OK (${warnings.length} avertissement(s))`);
}
