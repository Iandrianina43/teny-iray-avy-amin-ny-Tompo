# Guide de test — Teny iray avy amin'ny Tompo · Une parole du Seigneur

## 1. Lancer l'application (sur cet ordinateur)

1. Ouvrez le dossier `D:\Travail\Plaire au seigneur`.
2. **Double-cliquez sur `TESTER.cmd`**.
3. Attendez environ 1 minute. Le navigateur s'ouvre tout seul sur **http://localhost:3000**.
4. **Laissez la fenêtre noire ouverte** pendant le test. La fermer arrête l'application.

> Utilisez **Chrome** ou **Edge**. Pas de compte ni d'Internet nécessaires pour la lecture. Pour les notifications, il faut Internet, car elles passent par les serveurs de Google ou Microsoft.

## 2. Ce qu'il faut essayer

| À tester | Comment |
|---|---|
| **Le verset du jour** | La page s'ouvre directement sur le jour d'aujourd'hui (heure de Madagascar). |
| **La langue** | En haut à droite : **MG**, **FR** ou **MG+FR**. Le choix est gardé quand on revient. |
| **Changer de jour** | En bas de page : boutons **Omaly / Rahampitso** (veille / lendemain). |
| **Le calendrier** | Onglet **Tetiandro** : les 12 mois, avec leur thème. Touchez un jour pour l'ouvrir. |
| **Partager** | Bouton **Zarao**, ou WhatsApp, Facebook, **Adikao** (copier). |
| **Les notifications** | Onglet **Fikirakirana** (Réglages) → 🔔 → **Autoriser**. Puis bouton 🧪 **« Andramo izao »** : une notification arrive tout de suite avec le verset du jour. Cliquez dessus pour ouvrir la page. |
| **La notification de minuit** | Laissez la fenêtre noire ouverte après minuit (heure de Madagascar) : la notification arrive toute seule. La fenêtre affiche aussi `[minuit] envoi du verset du jour`. |
| **Le mode hors ligne** | Ouvrez l'app une fois, puis coupez le Wi-Fi et rechargez : aujourd'hui et les 30 jours suivants restent lisibles. Dans Réglages, ⬇ télécharge toute l'année. |
| **Installer comme une app** | Dans Chrome, l'icône « Installer » ⊕ dans la barre d'adresse : l'app s'ouvre dans sa propre fenêtre, avec son icône. |

## 3. Sur le téléphone

Un téléphone exige un site **en ligne avec HTTPS** pour l'installation et les notifications. Ce n'est pas possible avec `localhost`.
Pour tester sur Android ou iPhone, il faut d'abord **mettre l'app en ligne** (gratuit, environ 30 minutes, voir [README.md](README.md)). Je peux vous accompagner pour cette étape : il suffit de créer les comptes Vercel et Supabase.

## 4. Le contenu

- 366 jours rédigés (avec le 29 février), un thème par mois.
- Les versets viennent automatiquement de la **Baiboly Malagasy 1865** et de la **Louis Segond 1910**.
- Les textes sont dans `content/months/01.json` … `12.json`. Pour une correction, dites-moi le jour et la phrase à changer, ou modifiez le fichier puis lancez `npm run content`.
- ⚠ Le malgache a été écrit par une IA : **faites-le relire par un locuteur natif ou un pasteur** avant de diffuser l'app.

## 5. En cas de problème

- **« Node.js n'est pas installé »** : installez-le depuis https://nodejs.org (version LTS), puis relancez `TESTER.cmd`.
- **Le port 3000 est déjà utilisé** : fermez l'autre fenêtre noire de l'app, puis relancez.
- **Pas de notification** : vérifiez que les notifications de Chrome sont autorisées dans Windows (Paramètres → Système → Notifications).
