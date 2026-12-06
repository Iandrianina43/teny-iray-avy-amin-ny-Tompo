# Logo « Tsihy » — Teny iray avy amin'ny Tompo · Une parole du Seigneur

![Logo horizontal](kit/png/tsihy-horizontal-1200.png)

## L'idée

Une croix faite de lanières tressées dessus-dessous, comme une natte (*tsihy*) ou un panier (*sobika*) malgache.
La foi se tisse jour après jour, et les deux couleurs de lanières rappellent les deux langues de l'appli,
le malagasy et le français, tissées ensemble.

## Les versions

| Version | Fichier | Quand l'utiliser |
|---|---|---|
| Symbole couleur | `kit/tsihy-symbol.svg` | Partout où le nom est déjà écrit à côté |
| Horizontal | `kit/tsihy-horizontal.svg` | En-tête de site, bannière, signature d'e-mail |
| Empilé | `kit/tsihy-stacked.svg` | Affiche, couverture, carré de réseau social |
| Fond sombre | `kit/*-reverse.svg` (transparent) ou `kit/*-dark.svg` (avec fond) | Sur un fond foncé ou le ciel du mois |
| Une couleur | `kit/*-black.svg`, `kit/*-white.svg`, `kit/*-mono-1f2a63.svg` | Tampon, broderie, fax, photocopie, gravure |
| Petite taille | `kit/tsihy-symbol-small.svg` | En dessous de 48 px : favicon, badge de notification |
| Images PNG | `kit/png/` | Quand un logiciel n'accepte pas le SVG (Word, Facebook…) |

## Couleurs

| Nom | HEX | RGB | CMJN (approx.) | Rôle |
|---|---|---|---|---|
| Bleu nuit | `#1F2A63` | 31 42 99 | 69 58 0 61 | Lanières verticales, nom |
| Prune | `#9C3D74` | 156 61 116 | 0 61 26 39 | Lanières horizontales, « Une parole du Seigneur » |
| Rose lumière | `#F2A7C3` | 242 167 195 | 0 31 19 5 | Remplace la prune sur fond sombre |
| Blanc | `#FFFFFF` | 255 255 255 | 0 0 0 0 | Remplace le bleu nuit sur fond sombre |

Ce sont les couleurs du ciel de janvier de l'appli (`lib/palette.ts`).
Les valeurs CMJN sont une conversion automatique : faites-les valider par l'imprimeur avant une impression.

Contrastes vérifiés : bleu nuit sur blanc 13,4:1, prune sur blanc 6,3:1, rose lumière sur fond sombre 9,9:1.

## Typographie

Le nom est écrit en **Familjen Grotesk** : gras (700) pour « Teny iray avy amin'ny Tompo »,
medium (500) pour « Une parole du Seigneur ». Elle est sous licence libre OFL, qui autorise son usage dans un logo
(téléchargement : Google Fonts). Dans les fichiers, le texte est déjà converti en tracés,
donc la police n'a pas besoin d'être installée. Les autres polices essayées sont dans `type-study/`.

## Espace de protection

Laissez autour du logo un espace vide au moins égal à **la largeur d'une lanière** du symbole.
Pour le lockup horizontal, l'écart entre la croix et le texte vaut deux lanières : ne le modifiez pas.

## Tailles minimales

- **Symbole :** 24 px à l'écran, 8 mm à l'impression. En dessous, utilisez `tsihy-symbol-small.svg`.
- **Logo horizontal :** 200 px de large à l'écran, 45 mm à l'impression.
- **Logo empilé :** 100 px de large à l'écran, 25 mm à l'impression.

## Fonds autorisés

- Blanc, gris très clair de l'appli (`#F4F6F9`) : version couleur.
- Fond sombre (`#0D1220`), bleu nuit ou ciel du mois : version inversée, blanc et rose lumière.
- Photo : seulement sur une zone calme et unie, en version blanche.

## À ne pas faire

- Combler les petits espaces entre les lanières : ce sont eux qui créent le tressage.
- Inverser les couleurs des lanières, ou les mettre toutes en prune.
- Étirer, pencher, faire tourner le logo ou ajouter une ombre.
- Changer la police ou réécrire le nom avec une autre écriture.
- Placer la version couleur sur un fond foncé (le bleu nuit disparaît).

## Refaire les fichiers

- **Fichiers maîtres :** `python logo/build.py <dossier contenant Familjen.ttf>` (fichier variable `FamiljenGrotesk[wght].ttf` renommé). La géométrie de la croix
  (deux grilles : `MASTER` et `SMALL`) est définie dans ce script.
- **Icônes de l'appli :** `node scripts/make-icons.mjs`. Ce script reprend la même géométrie et produit
  les fichiers de `public/icons/`.
- **Variantes noir, blanc, une couleur et PNG :** script `export_variants.py` du skill *logo-design*.

## À faire avant un usage public

- Faire relire l'orthographe du nom malagasy (« Teny iray avy amin'ny Tompo ») par un locuteur natif.
- Faire une recherche d'antériorité (registre des marques, recherche d'image inversée). Je n'ai pas pu vérifier
  qu'aucun logo très proche n'existe déjà.
