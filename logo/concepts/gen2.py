HEAD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 256" width="{w}" height="256" role="img"><title>{t}</title>\n'
A = '''<g id="symbol" fill="#000">
<path d="M36 140 A92 92 0 0 1 220 140 H136 V100 H160 V84 H136 V60 H120 V84 H96 V100 H120 V140 Z"/>
<rect x="36" y="156" width="184" height="12" rx="6"/>
<rect x="80" y="182" width="96" height="12" rx="6"/>
</g>'''
B = '''<g id="symbol" fill="#000">
<rect x="50" y="70" width="42" height="24"/><rect x="128" y="70" width="78" height="24"/>
<rect x="50" y="106" width="78" height="24"/><rect x="164" y="106" width="42" height="24"/>
<rect x="98" y="22" width="24" height="78"/><rect x="98" y="136" width="24" height="90"/>
<rect x="134" y="22" width="24" height="42"/><rect x="134" y="100" width="24" height="126"/>
</g>'''
C = '''<g id="symbol" fill="#000">
<path d="M128 24 Q138 102 200 112 Q138 122 128 232 Q118 122 56 112 Q118 102 128 24 Z"/>
</g>'''
TXT = '''<g id="wordmark" fill="#000" font-family="Lora, Georgia, serif">
<text x="292" y="128" font-size="56" font-weight="600">Ankasitrahan\u2019ny Tompo</text>
<text x="294" y="178" font-size="36" font-style="italic">Plaire au Seigneur</text>
</g>'''
for k, body, t in [("a", A, "Aube"), ("b", B, "Tsihy"), ("c", C, "Kintana")]:
    open(f"{k}-symbol-v2.svg", "w", encoding="utf-8").write(HEAD.format(w=256, t=t) + body + "\n</svg>\n")
    open(f"{k}-lockup-v2.svg", "w", encoding="utf-8").write(HEAD.format(w=1000, t=t) + body + "\n" + TXT + "\n</svg>\n")
