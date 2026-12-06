import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { formatKey, isValidKey } from "@/lib/dates";
import { getDevotion } from "@/lib/devotions";

// Image d'aperçu quand on partage un jour (WhatsApp, Facebook…) — design « Tsihy »
export const alt = "Teny iray avy amin'ny Tompo · Une parole du Seigneur";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#1F2A63"; // lanières verticales, textes
const PLUM = "#9C3D74"; // lanières horizontales, référence
const LIGHT = "#F2A7C3"; // rose lumière (guillemet décoratif)
const GREY = "#5B6275";

// Géométrie du logo (identique à components/Brand.tsx et logo/kit)
const V = "M98 22H122V100H98ZM98 134H122V226H98ZM134 22H158V66H134ZM134 100H158V226H134Z";
const H = "M50 72H92V94H50ZM128 72H206V94H128ZM50 106H128V128H50ZM164 106H206V128H164Z";

const font = (file: string) => readFile(join(process.cwd(), "assets", "fonts", file));

/** Bande de vannerie : deux lanières horizontales prune, puis deux verticales bleu nuit */
function WeaveBand() {
  return (
    <div style={{ display: "flex", width: "100%", height: 32, overflow: "hidden" }}>
      {Array.from({ length: 19 }, (_, i) => (
        <div key={i} style={{ display: "flex", width: 64, height: 32, flexShrink: 0, position: "relative" }}>
          <div style={{ position: "absolute", left: 4, top: 6, width: 26, height: 8, background: PLUM }} />
          <div style={{ position: "absolute", left: 4, top: 18, width: 26, height: 8, background: PLUM }} />
          <div style={{ position: "absolute", left: 38, top: 4, width: 8, height: 24, background: NAVY }} />
          <div style={{ position: "absolute", left: 52, top: 4, width: 8, height: 24, background: NAVY }} />
        </div>
      ))}
    </div>
  );
}

export default async function Image({ params }: { params: Promise<{ mmdd: string }> }) {
  const { mmdd } = await params;
  const d = isValidKey(mmdd) ? getDevotion(mmdd) : null;
  const verse = d?.verse.mg ?? "";
  const short = verse.length > 190 ? verse.slice(0, 187).trimEnd() + "…" : verse;
  const verseSize = short.length > 150 ? 42 : short.length > 100 ? 50 : 58;

  const [bold, medium, italic] = await Promise.all([
    font("FamiljenGrotesk-Bold.ttf"),
    font("FamiljenGrotesk-Medium.ttf"),
    font("Literata-Italic-36.ttf"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          color: NAVY,
          fontFamily: "Familjen",
        }}
      >
        <WeaveBand />

        <div style={{ display: "flex", flex: 1, flexDirection: "column", padding: "44px 72px 52px" }}>
          {/* En-tête : logo + nom, date à droite */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <svg width="44" height="56" viewBox="40 12 176 224">
                <path fill={NAVY} d={V} />
                <path fill={PLUM} d={H} />
              </svg>
              <span style={{ fontSize: 34, fontWeight: 700 }}>Teny iray avy amin&apos;ny Tompo</span>
            </div>
            <span style={{ fontSize: 30, fontWeight: 700, color: PLUM }}>{formatKey(mmdd, "mg")}</span>
          </div>

          {/* Le verset */}
          <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center" }}>
            <div style={{ display: "flex", height: 52, overflow: "hidden", marginLeft: -4 }}>
              <span style={{ fontFamily: "Literata", fontSize: 140, lineHeight: 1, color: LIGHT }}>“</span>
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "Literata",
                fontStyle: "italic",
                fontSize: verseSize,
                lineHeight: 1.3,
                color: NAVY,
              }}
            >
              {short}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginTop: 26 }}>
              <span style={{ fontSize: 32, fontWeight: 700, color: NAVY }}>{d?.ref.mg ?? ""}</span>
              <div style={{ width: 120, height: 5, marginTop: 6, background: PLUM }} />
            </div>
          </div>

          {/* Titre du jour */}
          <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: GREY }}>
            {d ? `${d.title.mg} · ${d.title.fr}` : ""}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Familjen", data: bold, weight: 700, style: "normal" },
        { name: "Familjen", data: medium, weight: 500, style: "normal" },
        { name: "Literata", data: italic, weight: 400, style: "italic" },
      ],
    },
  );
}
