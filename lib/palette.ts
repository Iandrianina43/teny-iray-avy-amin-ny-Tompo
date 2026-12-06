// Un « ciel » par mois, inspiré des paysages et saisons de Madagascar.
// Les deux couleurs sont assez sombres pour porter un texte blanc lisible (contraste ≥ 4.5:1).
export type Sky = { from: string; to: string; glow: string; name: string };

export const SKIES: Record<number, Sky> = {
  1: { from: "#1F2A63", to: "#9C3D74", glow: "#F2A7C3", name: "Maraina amin'ny Analamanga" }, // aube sur les Hautes Terres
  2: { from: "#5E1631", to: "#B23A54", glow: "#FFB3C1", name: "Fitiavana" }, // rose profond
  3: { from: "#0D4250", to: "#23806F", glow: "#9FE3C9", name: "Ala atsinanana" }, // forêt de l'Est
  4: { from: "#33245A", to: "#7650AE", glow: "#D7C2FF", name: "Paka" }, // violet de Pâques
  5: { from: "#102E50", to: "#2F6EA6", glow: "#A9D3FF", name: "Lanitra" }, // ciel de prière
  6: { from: "#6E1C1C", to: "#A4470F", glow: "#FFC98A", name: "Fety" }, // rouge et ambre, fête nationale
  7: { from: "#173F2F", to: "#3F7A34", glow: "#C6E89A", name: "Tanimbary" }, // rizières
  8: { from: "#3A2F0E", to: "#7E6216", glow: "#F3D98A", name: "Volamena" }, // ocre et or
  9: { from: "#08405F", to: "#147C93", glow: "#8FE0EE", name: "Farihy" }, // lagon
  10: { from: "#35266D", to: "#6A4FC4", glow: "#C9B8FF", name: "Jakaranda" }, // jacarandas de Tana
  11: { from: "#521B43", to: "#B03A12", glow: "#FFB48A", name: "Masoandro milentika" }, // couchant sur les baobabs
  12: { from: "#0B2541", to: "#1C527F", glow: "#F5C451", name: "Alin'ny Krismasy" }, // nuit de Noël, étoile dorée
};

export function skyFor(month: number): Sky {
  return SKIES[month] ?? SKIES[1];
}

/** Variables CSS à poser sur un élément pour qu'il prenne les couleurs du mois */
export function skyVars(month: number): Record<string, string> {
  const s = skyFor(month);
  return { "--sky-from": s.from, "--sky-to": s.to, "--sky-glow": s.glow };
}
