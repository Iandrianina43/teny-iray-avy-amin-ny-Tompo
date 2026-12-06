"""Construit les fichiers maîtres du logo « Tsihy » (croix tressée).

Usage : python logo/build.py <dossier-des-polices> [--font Familjen.ttf] [--name-wght 700] [--sub-wght 500]
                             [--out dossier] [--study]
Le dossier doit contenir la police (variable, licence OFL) indiquée par --font.
--study : ne produit que le lockup horizontal couleur (pour comparer des polices).
Sortie : logo/kit/*.svg (couleur, fond sombre, inversé).
Les variantes noir / blanc / une couleur et les PNG sont produites ensuite avec
export_variants.py du skill logo-design (voir logo/README.md).
"""
import argparse
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ap = argparse.ArgumentParser()
ap.add_argument("font_dir")
ap.add_argument("--font", default="Familjen.ttf")  # Familjen Grotesk (variable, OFL)
ap.add_argument("--name-wght", type=float, default=700)
ap.add_argument("--sub-wght", type=float, default=500)
ap.add_argument("--out", default=str(Path(__file__).parent / "kit"))
ap.add_argument("--study", action="store_true")
ARGS = ap.parse_args()
FONT_DIR = Path(ARGS.font_dir)
OUT = Path(ARGS.out)
OUT.mkdir(parents=True, exist_ok=True)

# ---------- Couleurs ----------
NAVY = "#1F2A63"   # bleu nuit (ciel de janvier, theme_color de l'appli)
PLUM = "#9C3D74"   # prune
GLOW = "#F2A7C3"   # rose lumière (sur fond sombre)
WHITE = "#FFFFFF"
DARK = "#0D1220"   # fond sombre de l'appli

# ---------- Géométrie du symbole (grille 256) ----------
# Lanières verticales : 24 de large, 12 d'écart. Horizontales : 22 de haut (optique), 12 d'écart.
# À chaque croisement, la lanière « dessous » s'interrompt avec 6 de marge de chaque côté.
MASTER = {
    "h": [(50, 72, 92, 94), (128, 72, 206, 94),      # H1 : passe sous V1, sur V2
          (50, 106, 128, 128), (164, 106, 206, 128)],  # H2 : passe sur V1, sous V2
    "v": [(98, 22, 122, 100), (98, 134, 122, 226),    # V1
          (134, 22, 158, 66), (134, 100, 158, 226)],   # V2
}
# Coupe « petite taille » (≤ 48 px) : lanières plus épaisses, écarts plus grands.
SMALL = {
    "h": [(39, 64, 82, 92), (130, 64, 217, 92),
          (39, 106, 126, 134), (174, 106, 217, 134)],
    "v": [(91, 12, 121, 97), (91, 143, 121, 240),
          (135, 12, 165, 55), (135, 101, 165, 240)],
}


def rects_path(rects, dx=0.0, dy=0.0, s=1.0):
    out = []
    for x1, y1, x2, y2 in rects:
        X1, X2 = (round(dx + v * s, 2) for v in (x1, x2))
        Y1, Y2 = (round(dy + v * s, 2) for v in (y1, y2))
        out.append(f"M{X1:g} {Y1:g}H{X2:g}V{Y2:g}H{X1:g}Z")
    return "".join(out)


def symbol_g(geom, v_col, h_col, dx=0.0, dy=0.0, s=1.0):
    return (f'<g id="symbol">'
            f'<path fill="{v_col}" d="{rects_path(geom["v"], dx, dy, s)}"/>'
            f'<path fill="{h_col}" d="{rects_path(geom["h"], dx, dy, s)}"/></g>')


def svg_doc(w, h, body, title, bg=None, vb_x=0):
    rect = f'<rect x="{vb_x}" width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb_x} 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-labelledby="title"><title id="title">{title}</title>{rect}{body}</svg>\n')


# ---------- Texte -> tracés (avec crénage GPOS) ----------
def load(wght):
    f = TTFont(FONT_DIR / ARGS.font)
    axes = {a.axisTag: a for a in f["fvar"].axes}
    loc = {"wght": wght, "opsz": 96, "wdth": 100}
    loc = {k: min(max(v, axes[k].minValue), axes[k].maxValue) for k, v in loc.items() if k in axes}
    return instancer.instantiateVariableFont(f, loc)


def kerning(font):
    pairs, classes = {}, []
    for lk in font["GPOS"].table.LookupList.Lookup:
        if lk.LookupType != 2:
            continue
        for st in lk.SubTable:
            if st.Format == 1:
                cov = st.Coverage.glyphs
                for i, ps in enumerate(st.PairSet):
                    for r in ps.PairValueRecord:
                        v = getattr(r.Value1, "XAdvance", 0) or 0
                        pairs.setdefault((cov[i], r.SecondGlyph), v)
            elif st.Format == 2:
                classes.append(st)

    def k(a, b):
        if (a, b) in pairs:
            return pairs[(a, b)]
        for st in classes:
            if a not in st.Coverage.glyphs:
                continue
            c1 = st.ClassDef1.classDefs.get(a, 0)
            c2 = st.ClassDef2.classDefs.get(b, 0)
            v = getattr(st.Class1Record[c1].Class2Record[c2].Value1, "XAdvance", 0) or 0
            if v:
                return v
        return 0
    return k


def text_path(font, text, size, x, y, tracking=0):
    """Retourne (d, largeur) pour `text` à la taille `size`, ligne de base en y."""
    cmap, gs, hmtx = font.getBestCmap(), font.getGlyphSet(), font["hmtx"]
    upm = font["head"].unitsPerEm
    sc = size / upm
    kern = kerning(font)
    names = [cmap[ord(c)] for c in text]
    pen = SVGPathPen(gs)
    pos = 0.0
    for i, g in enumerate(names):
        gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, x + pos * sc, y)))
        pos += hmtx[g][0] + tracking
        if i + 1 < len(names):
            pos += kern(g, names[i + 1])
    pos -= tracking
    d = pen.getCommands()
    # arrondi à 2 décimales pour des fichiers propres
    import re
    d = re.sub(r"-?\d+\.\d+", lambda m: f"{float(m.group()):.2f}".rstrip("0").rstrip("."), d)
    return d, pos * sc


def cap_height(font):
    return font["OS/2"].sCapHeight / font["head"].unitsPerEm


bold, medium = load(ARGS.name_wght), load(ARGS.sub_wght)
NAME, SUB = "Teny iray avy amin’ny Tompo", "Une parole du Seigneur"
SYM_L, SYM_R, SYM_T, SYM_B = 50, 206, 22, 226
STRIP = 24  # unité de base (largeur d'une lanière) = unité d'espace de protection

# ---------- Symbole ----------
files = {}
files["tsihy-symbol.svg"] = svg_doc(256, 256, symbol_g(MASTER, NAVY, PLUM), "Teny iray avy amin'ny Tompo")
files["tsihy-symbol-dark.svg"] = svg_doc(256, 256, symbol_g(MASTER, WHITE, GLOW), "Teny iray avy amin'ny Tompo", bg=DARK)
files["tsihy-symbol-reverse.svg"] = svg_doc(256, 256, symbol_g(MASTER, WHITE, GLOW), "Teny iray avy amin'ny Tompo")
files["tsihy-symbol-small.svg"] = svg_doc(256, 256, symbol_g(SMALL, NAVY, PLUM), "Teny iray avy amin'ny Tompo")

# ---------- Lockup horizontal ----------
capN, capS = cap_height(bold), cap_height(medium)
N_SIZE, S_SIZE = 50 / capN, 28.5 / capS  # capitales de 50 et 28,5 unités, quelle que soit la police
line_gap = 26  # entre la ligne de base du nom et le haut des capitales du sous-titre
block_h = capN * N_SIZE + line_gap + capS * S_SIZE
top = (SYM_T + SYM_B) / 2 - block_h / 2
base1 = top + capN * N_SIZE
base2 = base1 + line_gap + capS * S_SIZE
tx = SYM_R + 2 * STRIP
_, wN = text_path(bold, NAME, N_SIZE, 0, 0)
_, wS = text_path(medium, SUB, S_SIZE, 0, 0, tracking=10)
right = tx + max(wN, wS) + STRIP
W = round(right - (SYM_L - STRIP))


def horizontal(v_col, h_col, name_col, sub_col, bg=None, title="Teny iray avy amin'ny Tompo — Une parole du Seigneur"):
    dN, _ = text_path(bold, NAME, N_SIZE, tx, base1)
    dS, _ = text_path(medium, SUB, S_SIZE, tx + 2, base2, tracking=10)
    body = (symbol_g(MASTER, v_col, h_col) +
            f'<g id="wordmark"><path fill="{name_col}" d="{dN}"/><path fill="{sub_col}" d="{dS}"/></g>')
    return svg_doc(W, 256, body, title, bg=bg, vb_x=SYM_L - STRIP)


files["tsihy-horizontal.svg"] = horizontal(NAVY, PLUM, NAVY, PLUM)
if ARGS.study:
    (OUT / "tsihy-horizontal.svg").write_text(files["tsihy-horizontal.svg"], encoding="utf-8")
    raise SystemExit(0)
files["tsihy-horizontal-reverse.svg"] = horizontal(WHITE, GLOW, WHITE, GLOW)
files["tsihy-horizontal-dark.svg"] = horizontal(WHITE, GLOW, WHITE, GLOW, bg=DARK)

# ---------- Lockup empilé ----------
SN, SS = 40 / cap_height(bold), 23 / cap_height(medium)
_, wN2 = text_path(bold, NAME, SN, 0, 0)
_, wS2 = text_path(medium, SUB, SS, 0, 0, tracking=8)
SW = round(max(wN2, wS2, 256) + 2 * STRIP)
cx = SW / 2
sym_dx = cx - 128
b1 = SYM_B + 1.5 * STRIP + cap_height(bold) * SN
b2 = b1 + 20 + cap_height(medium) * SS
SH = round(b2 + 16 + STRIP)  # 16 ≈ jambage du g


def stacked(v_col, h_col, name_col, sub_col, bg=None):
    dN, _ = text_path(bold, NAME, SN, cx - wN2 / 2, b1)
    dS, _ = text_path(medium, SUB, SS, cx - wS2 / 2, b2, tracking=8)
    body = (symbol_g(MASTER, v_col, h_col, dx=sym_dx) +
            f'<g id="wordmark"><path fill="{name_col}" d="{dN}"/><path fill="{sub_col}" d="{dS}"/></g>')
    rect = f'<rect width="{SW}" height="{SH}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SW} {SH}" width="{SW}" height="{SH}" role="img" '
            f'aria-labelledby="title"><title id="title">Teny iray avy amin\'ny Tompo — Une parole du Seigneur</title>{rect}{body}</svg>\n')


files["tsihy-stacked.svg"] = stacked(NAVY, PLUM, NAVY, PLUM)
files["tsihy-stacked-reverse.svg"] = stacked(WHITE, GLOW, WHITE, GLOW)
files["tsihy-stacked-dark.svg"] = stacked(WHITE, GLOW, WHITE, GLOW, bg=DARK)

for name, content in files.items():
    (OUT / name).write_text(content, encoding="utf-8")
    print("wrote", OUT / name)
