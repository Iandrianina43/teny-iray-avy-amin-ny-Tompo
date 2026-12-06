HEAD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 256" width="{w}" height="256" role="img"><title>{t}</title>\n'
# A — Aube : demi-soleil levant sur la mer, croix en espace négatif
A = '''<g id="symbol" fill="#000">
<path d="M120 84 L55.01 84 A92 92 0 0 1 120 48.35 Z"/>
<path d="M136 84 L136 48.35 A92 92 0 0 1 200.99 84 Z"/>
<path d="M120 100 L45.15 100 A92 92 0 0 0 36 140 L120 140 Z"/>
<path d="M136 100 L136 140 L220 140 A92 92 0 0 0 210.85 100 Z"/>
<rect x="36" y="156" width="184" height="16" rx="8"/>
<rect x="76" y="188" width="104" height="16" rx="8"/>
</g>'''
# B — Tsihy : croix tressée (natte malgache), 4 lanières entrelacées
B = '''<g id="symbol" fill="#000">
<rect x="48" y="72" width="40" height="24"/><rect x="128" y="72" width="80" height="24"/>
<rect x="48" y="112" width="80" height="24"/><rect x="168" y="112" width="40" height="24"/>
<rect x="96" y="24" width="24" height="80"/><rect x="96" y="144" width="24" height="88"/>
<rect x="136" y="24" width="24" height="40"/><rect x="136" y="104" width="24" height="128"/>
</g>'''
# C — Fanilo : flamme (Ps 119:105) avec croix en espace négatif
C = '''<g id="symbol" fill="#000">
<path fill-rule="evenodd" d="M128 24 C146 64 192 96 192 152 A64 64 0 0 1 64 152 C64 96 110 64 128 24 Z
M120 100 H136 V124 H160 V140 H136 V192 H120 V140 H96 V124 H120 Z"/>
</g>'''
TXT = '''<g id="wordmark" fill="#000" font-family="Lora, Georgia, serif">
<text x="292" y="132" font-size="66" font-weight="600">Ankasitrahan\u2019ny Tompo</text>
<text x="294" y="190" font-size="40" font-style="italic">Plaire au Seigneur</text>
</g>'''
for k, body, t in [("a", A, "Aube"), ("b", B, "Tsihy"), ("c", C, "Fanilo")]:
    open(f"{k}-symbol-v1.svg", "w", encoding="utf-8").write(HEAD.format(w=256, t=t) + body + "\n</svg>\n")
    open(f"{k}-lockup-v1.svg", "w", encoding="utf-8").write(HEAD.format(w=1080, t=t) + body + "\n" + TXT + "\n</svg>\n")
