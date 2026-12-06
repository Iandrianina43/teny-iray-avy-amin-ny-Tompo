# Consignes de rédaction — « Plaire au Seigneur » / « Ankasitrahan’ny Tompo »

Livre de méditation quotidienne bilingue (malagasy + français), une page par jour.
Public : chrétiens malgaches (Église protestante, mais ton œcuménique), jeunes comme adultes.
Ton : **motivant, chaleureux, concret, pastoral**. On encourage, on console, on pousse à agir pour plaire à Dieu.
Pas de polémique doctrinale ni de politique ; pas de prosélytisme agressif.

## Ce que tu dois produire
Un fichier JSON `content/months/MM.json` (MM = mois sur 2 chiffres) :

```json
{
  "month": 1,
  "theme": { "fr": "…", "mg": "…" },
  "days": [
    {
      "date": "01-01",
      "ref": { "book": "ISA", "chapter": 43, "verseStart": 18, "verseEnd": 19 },
      "title": { "fr": "…", "mg": "…" },
      "toriteny": { "fr": "…", "mg": "…" },
      "vavaka": { "fr": "…", "mg": "…" }
    }
  ]
}
```

- `days` : **un objet par jour du mois**, dans l'ordre (février = 29 jours, avec le 29).
- `ref.book` : code de livre (liste : `node scripts/verse.mjs books`). Attention, codes spécifiques :
  `PHI` (Philippiens), `JOH` (Jean), `1JO` (1 Jean), `MAR` (Marc), `JAM` (Jacques), `SOL` (Cantique), `EZE`, `JOE`, `NAH`.
- **Ne recopie PAS le texte du verset** : il est inséré automatiquement depuis la Segond 1910 (FR) et la Baiboly 1865 (MG).
- Passage court : 1 verset, 2 au maximum (`verseEnd - verseStart <= 1`), facile à mémoriser.

## Vérification obligatoire de chaque verset
Avant d'écrire le toriteny, lance `node scripts/verse.mjs LIVRE CHAP DEBUT [FIN]` pour lire le texte exact FR et MG.
Le toriteny doit commenter **ce texte-là**. Si l'outil affiche un ⚠ (verset manquant ou versification différente), **choisis un autre verset**.
Évite le verset 1 des Psaumes qui ont un titre (« Cantique de David… »).

## Contenu de chaque jour
- `title` : titre court et accrocheur (3 à 7 mots), dans chaque langue.
- `toriteny` : petite méditation de **90 à 140 mots** par langue. Structure : 1) une image ou situation concrète de la vie (à Madagascar quand c'est naturel : famille, travail, marché, champ de riz, taxi-be, école, pluie, fihavanana…), 2) ce que dit le verset, 3) une application pratique pour aujourd'hui. Termine par une phrase d'encouragement.
- `vavaka` : prière courte, **une seule phrase** (15 à 35 mots), à la 1re personne (« Seigneur, … » / « Tompo ô, … »).

## Malagasy
- Rédige un **vrai texte malgache naturel** (malagasy ofisialy), pas une traduction mot à mot. Le FR et le MG disent la même chose sur le fond.
- Vocabulaire chrétien usuel : Andriamanitra, Jehovah/Tompo, Jesosy Kristy, Fanahy Masina, finoana, fitiavana, fahasoavana, fanantenana, vavaka, fiadanana, famonjena, ota, fibebahana, mpianatra, fiangonana.
- Vavaka : commencer par « Tompo ô, … », « Ray ô, … » ou « Jesosy ô, … », et finir par « Amena. ».
- Même chose pour le FR : finir la vavaka par « Amen. ».

## Variété
- Varie les livres (AT et NT, Psaumes, Proverbes, Ésaïe, Évangiles, Épîtres…). **Pas de référence répétée dans ton mois.**
- Suis le thème du mois, avec une petite progression au fil des semaines.
- Évite si possible les versets « vedettes » très attendus, car d'autres mois risquent de les prendre aussi : Philippiens 4:13, Jérémie 29:11, Josué 1:9, Jean 3:16, Romains 8:28, Psaumes 23:1, Proverbes 3:5. Utilise-les seulement s'ils sont au cœur du thème de ton mois.

## Validation finale
À la fin, lance `node scripts/check-month.mjs MM`. Il doit afficher `OK`. Corrige toutes les erreurs signalées.
Écris le JSON proprement (UTF-8, guillemets doubles échappés `\"`, apostrophes typographiques ’ autorisées).
Astuce : écris le fichier en plusieurs fois (par exemple jours 1-10, 11-20, 21-fin), puis assemble-le, pour éviter des sorties trop longues.
