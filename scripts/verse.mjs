#!/usr/bin/env node
// Affiche le texte exact d'un passage en FR (Segond 1910) et MG (Baiboly 1865).
// Usage : node scripts/verse.mjs PHI 4 13 [13]
//         node scripts/verse.mjs PSA 23 1 3
//         node scripts/verse.mjs books        (liste des codes de livres)
import { BOOKS, getPassage } from "./lib/bible.mjs";

const [book, chapter, start, end] = process.argv.slice(2);
if (!book || book === "books") {
  console.log(BOOKS.map(([c, f, m]) => `${c}\t${f}\t${m}`).join("\n"));
  process.exit(0);
}
const p = getPassage({
  book,
  chapter: Number(chapter),
  verseStart: Number(start),
  verseEnd: Number(end ?? start),
});
console.log(`FR ${p.refFr} : ${p.fr}`);
console.log(`MG ${p.refMg} : ${p.mg}`);
for (const w of p.warnings) console.log(`⚠ ${w}`);
