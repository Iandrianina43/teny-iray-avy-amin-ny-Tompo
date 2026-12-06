#!/usr/bin/env node
// Génère les icônes PNG de l'app à partir d'un SVG (logo « Tsihy », croix tressée)
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");
mkdirSync(OUT, { recursive: true });

const FROM = "#1F2A63";
const TO = "#9C3D74";
const GLOW = "#F2A7C3";
const WHITE = "#ffffff";

// Logo « Tsihy » : croix tressée (voir logo/build.py). Géométrie sur une grille 256.
// Chaque rectangle = [x1, y1, x2, y2]. MASTER pour les grandes tailles, SMALL (lanières
// plus épaisses) pour le favicon et le badge de notification.
const MASTER = [
  [50, 72, 92, 94], [128, 72, 206, 94], [50, 106, 128, 128], [164, 106, 206, 128],
  [98, 22, 122, 100], [98, 134, 122, 226], [134, 22, 158, 66], [134, 100, 158, 226],
];
const SMALL = [
  [39, 64, 82, 92], [130, 64, 217, 92], [39, 106, 126, 134], [174, 106, 217, 134],
  [91, 12, 121, 97], [91, 143, 121, 240], [135, 12, 165, 55], [135, 101, 165, 240],
];
const rects = (geom) => geom.map(([x1, y1, x2, y2]) => `M${x1} ${y1}H${x2}V${y2}H${x1}Z`).join("");

// Motif centré dans une boîte 512x512 ; `scale` règle la taille (zone sûre maskable)
const mark = (color, scale = 0.7, geom = MASTER) => `
  <g transform="translate(256 256) scale(${2 * scale}) translate(-128 -128)">
    <path d="${rects(geom)}" fill="${color}"/>
  </g>`;

const svg = ({ bg, fg, radius = 112, scale = 0.7, geom = MASTER }) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    ${bg ? `<defs><linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${FROM}"/><stop offset="1" stop-color="${TO}"/></linearGradient><radialGradient id="r" cx="1" cy="0" r="0.9"><stop offset="0" stop-color="${GLOW}" stop-opacity="0.6"/><stop offset="1" stop-color="${GLOW}" stop-opacity="0"/></radialGradient></defs><rect width="512" height="512" rx="${radius}" fill="url(#g)"/><rect width="512" height="512" rx="${radius}" fill="url(#r)"/>` : ""}
    ${mark(fg, scale, geom)}
  </svg>`);

const jobs = [
  ["icon-512.png", 512, svg({ bg: true, fg: WHITE })],
  ["icon-192.png", 192, svg({ bg: true, fg: WHITE })],
  ["maskable-512.png", 512, svg({ bg: true, fg: WHITE, radius: 0, scale: 0.58 })],
  ["apple-touch-icon.png", 180, svg({ bg: true, fg: WHITE, radius: 0, scale: 0.66 })],
  ["badge-96.png", 96, svg({ bg: null, fg: "#ffffff", scale: 0.98, geom: SMALL })],
];

for (const [name, size, input] of jobs) {
  await sharp(input).resize(size, size).png().toFile(join(OUT, name));
  console.log("✓", name);
}
await sharp(svg({ bg: true, fg: WHITE, scale: 0.78, geom: SMALL })).resize(48, 48).png().toFile(join(OUT, "favicon-48.png"));
