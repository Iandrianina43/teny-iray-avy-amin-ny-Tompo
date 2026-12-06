// Accès aux textes bibliques du domaine public :
//  - FR : Louis Segond 1910 (ebible.org, fraLSG) — domaine public
//  - MG : Baiboly Malagasy 1865 (getbible.net, mg1865) — domaine public
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..", "bible-src");

// [code ebible, nom FR, nom MG] — l'ordre = numéro du livre (1..66)
export const BOOKS = [
  ["GEN", "Genèse", "Genesisy"],
  ["EXO", "Exode", "Eksodosy"],
  ["LEV", "Lévitique", "Levitikosy"],
  ["NUM", "Nombres", "Nomery"],
  ["DEU", "Deutéronome", "Deoteronomia"],
  ["JOS", "Josué", "Josoa"],
  ["JDG", "Juges", "Mpitsara"],
  ["RUT", "Ruth", "Rota"],
  ["1SA", "1 Samuel", "1 Samoela"],
  ["2SA", "2 Samuel", "2 Samoela"],
  ["1KI", "1 Rois", "1 Mpanjaka"],
  ["2KI", "2 Rois", "2 Mpanjaka"],
  ["1CH", "1 Chroniques", "1 Tantara"],
  ["2CH", "2 Chroniques", "2 Tantara"],
  ["EZR", "Esdras", "Ezra"],
  ["NEH", "Néhémie", "Nehemia"],
  ["EST", "Esther", "Estera"],
  ["JOB", "Job", "Joba"],
  ["PSA", "Psaumes", "Salamo"],
  ["PRO", "Proverbes", "Ohabolana"],
  ["ECC", "Ecclésiaste", "Mpitoriteny"],
  ["SOL", "Cantique des cantiques", "Tonon-kiran'i Solomona"],
  ["ISA", "Ésaïe", "Isaia"],
  ["JER", "Jérémie", "Jeremia"],
  ["LAM", "Lamentations", "Fitomaniana"],
  ["EZE", "Ézéchiel", "Ezekiela"],
  ["DAN", "Daniel", "Daniela"],
  ["HOS", "Osée", "Hosea"],
  ["JOE", "Joël", "Joela"],
  ["AMO", "Amos", "Amosa"],
  ["OBA", "Abdias", "Obadia"],
  ["JON", "Jonas", "Jona"],
  ["MIC", "Michée", "Mika"],
  ["NAH", "Nahum", "Nahoma"],
  ["HAB", "Habacuc", "Habakoka"],
  ["ZEP", "Sophonie", "Zefania"],
  ["HAG", "Aggée", "Hagay"],
  ["ZEC", "Zacharie", "Zakaria"],
  ["MAL", "Malachie", "Malakia"],
  ["MAT", "Matthieu", "Matio"],
  ["MAR", "Marc", "Marka"],
  ["LUK", "Luc", "Lioka"],
  ["JOH", "Jean", "Jaona"],
  ["ACT", "Actes", "Asan'ny Apostoly"],
  ["ROM", "Romains", "Romana"],
  ["1CO", "1 Corinthiens", "1 Korintiana"],
  ["2CO", "2 Corinthiens", "2 Korintiana"],
  ["GAL", "Galates", "Galatiana"],
  ["EPH", "Éphésiens", "Efesiana"],
  ["PHI", "Philippiens", "Filipiana"],
  ["COL", "Colossiens", "Kolosiana"],
  ["1TH", "1 Thessaloniciens", "1 Tesaloniana"],
  ["2TH", "2 Thessaloniciens", "2 Tesaloniana"],
  ["1TI", "1 Timothée", "1 Timoty"],
  ["2TI", "2 Timothée", "2 Timoty"],
  ["TIT", "Tite", "Titosy"],
  ["PHM", "Philémon", "Filemona"],
  ["HEB", "Hébreux", "Hebreo"],
  ["JAM", "Jacques", "Jakoba"],
  ["1PE", "1 Pierre", "1 Petera"],
  ["2PE", "2 Pierre", "2 Petera"],
  ["1JO", "1 Jean", "1 Jaona"],
  ["2JO", "2 Jean", "2 Jaona"],
  ["3JO", "3 Jean", "3 Jaona"],
  ["JUD", "Jude", "Joda"],
  ["REV", "Apocalypse", "Apokalypsy"],
];

const clean = (s) =>
  s
    .replace(/\s+/g, " ")
    .replace(/’/g, "’")
    .trim();

let fr = null; // Map "CODE C:V" -> texte
let mg = null; // tableau [livre][chapitre][verset]

function loadFr() {
  if (fr) return fr;
  fr = new Map();
  const txt = readFileSync(join(SRC, "fraLSG", "fraLSG_vpl.txt"), "utf8");
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^(\S+) (\d+):(\d+) (.*)$/);
    if (m) fr.set(`${m[1]} ${m[2]}:${m[3]}`, clean(m[4]));
  }
  return fr;
}

function loadMg() {
  if (mg) return mg;
  const data = JSON.parse(readFileSync(join(SRC, "mg1865.json"), "utf8"));
  mg = [];
  for (const b of data.books) {
    const chapters = [];
    for (const c of b.chapters) {
      const verses = [];
      for (const v of c.verses) verses[v.verse] = clean(v.text);
      chapters[c.chapter] = verses;
    }
    mg[b.nr] = chapters;
  }
  return mg;
}

export function bookIndex(code) {
  const i = BOOKS.findIndex((b) => b[0] === code);
  if (i < 0) throw new Error(`Livre inconnu : ${code}`);
  return i + 1;
}

function frChapterLength(code, chapter) {
  const map = loadFr();
  let n = 0;
  while (map.has(`${code} ${chapter}:${n + 1}`)) n++;
  return n;
}

// Petits mots de liaison malagasy qui commencent un verset coupé (« et », « car », « et aussi », « alors »)
const MG_LEAD = /^(ary|fa|sady|ka)\s+/;

/**
 * Coupe optionnelle dans le texte EXACT d'une langue : { from: "début", to: "fin" }.
 * Les repères doivent exister mot pour mot, sinon erreur (aucun texte n'est inventé).
 */
function applyCut(text, cut, label) {
  if (!cut) return text;
  let t = text;
  if (cut.from) {
    const i = t.indexOf(cut.from);
    if (i < 0) throw new Error(`${label} : début « ${cut.from} » introuvable`);
    t = t.slice(i);
  }
  if (cut.to) {
    const j = t.indexOf(cut.to);
    if (j < 0) throw new Error(`${label} : fin « ${cut.to} » introuvable`);
    t = t.slice(0, j + cut.to.length);
  }
  return t;
}

/**
 * Mise en forme d'affichage, sans changer les mots :
 *  - retire les mentions liturgiques finales (« — Pause. », « [Sela.] »)
 *  - retire des parenthèses qui entourent tout le verset
 *  - verset qui commence en minuscule : retire le mot de liaison malagasy, met une majuscule
 *  - ponctuation finale , ; : remplacée par un point (le verset se lit comme une phrase entière)
 */
export function tidyVerse(text, lang) {
  let t = text.trim();
  t = t.replace(/\s*—\s*Pause\.?$/u, "").replace(/\s*\[Sela\.?\]$/u, "");
  const paren = t.match(/^\((.*)\)([;,:.]?)$/u);
  if (paren) t = paren[1] + paren[2];
  if (/^\p{Ll}/u.test(t)) {
    if (lang === "mg") t = t.replace(MG_LEAD, "");
    t = t.charAt(0).toUpperCase() + t.slice(1);
  }
  t = t.replace(/[\s,;:]+$/u, "");
  if (/[\p{L}\p{N}]$/u.test(t)) t += ".";
  return t;
}

/**
 * ref = { book: "PHI", chapter: 4, verseStart: 13, verseEnd: 13,
 *         cut?: { fr?: { from?, to? }, mg?: { from?, to? } } }
 * Retourne { fr, mg, refFr, refMg, warnings[] }
 */
export function getPassage(ref) {
  const { book, chapter, verseStart } = ref;
  const verseEnd = ref.verseEnd ?? verseStart;
  const idx = bookIndex(book);
  const [, nameFr, nameMg] = BOOKS[idx - 1];
  const frMap = loadFr();
  const mgData = loadMg();
  const warnings = [];

  const frParts = [];
  const mgParts = [];
  for (let v = verseStart; v <= verseEnd; v++) {
    const f = frMap.get(`${book} ${chapter}:${v}`);
    const m = mgData[idx]?.[chapter]?.[v];
    if (!f) warnings.push(`FR manquant ${book} ${chapter}:${v}`);
    if (!m) warnings.push(`MG manquant ${book} ${chapter}:${v}`);
    frParts.push(f ?? "");
    mgParts.push(m ?? "");
  }

  // Détection d'un décalage de versification (fréquent dans les Psaumes)
  const frLen = frChapterLength(book, chapter);
  const mgLen = (mgData[idx]?.[chapter]?.length ?? 1) - 1;
  if (frLen !== mgLen) {
    warnings.push(
      `Versification différente ${book} ${chapter} (FR ${frLen} v., MG ${mgLen} v.) — vérifier la correspondance`,
    );
  }

  const range = verseEnd > verseStart ? `${verseStart}-${verseEnd}` : `${verseStart}`;
  const label = `${book} ${chapter}:${range}`;
  return {
    fr: tidyVerse(applyCut(frParts.join(" ").trim(), ref.cut?.fr, `${label} FR`), "fr"),
    mg: tidyVerse(applyCut(mgParts.join(" ").trim(), ref.cut?.mg, `${label} MG`), "mg"),
    refFr: `${nameFr} ${chapter}:${range}`,
    refMg: `${nameMg} ${chapter}:${range}`,
    warnings,
  };
}
