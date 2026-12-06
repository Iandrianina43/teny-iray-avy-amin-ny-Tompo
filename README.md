# Teny iray avy amin'ny Tompo · Une parole du Seigneur

Application web (PWA) de méditation quotidienne bilingue **malagasy / français**.
Chaque jour de l'année a une page avec un **verset**, un petit **toriteny** et une **vavaka**.
Une **notification** est envoyée chaque nuit à **minuit, heure de Madagascar**.

- Lecture **hors ligne** : le jour actuel et les 30 jours suivants sont gardés sur le téléphone. Dans Réglages, on peut télécharger toute l'année.
- Langue au choix : **MG**, **FR** ou **MG+FR**.
- Calendrier des 366 jours, navigation veille / lendemain, partage (WhatsApp, Facebook, copier).
- Versets tirés de la **Baiboly Malagasy 1865** et de la **Louis Segond 1910**, toutes deux dans le domaine public.

---

## Tester tout de suite sur l'ordinateur

**Double-cliquez sur `TESTER.cmd`**, puis suivez [GUIDE-TEST.md](GUIDE-TEST.md).
Aucun compte n'est nécessaire :
- les abonnements aux notifications sont gardés dans `.data/` ;
- le serveur local envoie lui-même la notification de minuit (`LOCAL_CRON=1` dans `.env.local`).

---

## Mettre l'app en ligne (une seule fois, environ 30 minutes)

Il faut trois comptes gratuits : **GitHub** (ou Vercel directement), **Vercel**, **Supabase** et **cron-job.org**.

### 1. Supabase : la liste des téléphones abonnés
1. Créez un projet sur https://supabase.com, avec la région la plus proche (par exemple Europe).
2. Ouvrez **SQL Editor → New query**, collez le contenu de [supabase/schema.sql](supabase/schema.sql), puis cliquez sur **Run**.
3. Dans **Project Settings → API**, notez :
   - **Project URL** → `SUPABASE_URL`
   - la clé **service_role** (secrète !) → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Clés de notification (VAPID)
Dans le dossier du projet :
```bash
npx web-push generate-vapid-keys
```
- **Public Key** → `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- **Private Key** → `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT` = `mailto:votre-adresse@exemple.com`

Générez aussi un mot de passe long pour le cron, par exemple avec
`node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`. Ce sera `CRON_SECRET`.

> ⚠ Gardez toujours les **mêmes** clés VAPID. Si vous les changez, tous les abonnés doivent se réabonner.

### 3. Vercel : héberger le site
1. Envoyez le projet sur GitHub, puis sur https://vercel.com faites **Add New → Project** et importez le dépôt.
   Autre possibilité : `npx vercel` depuis le dossier.
2. Dans **Settings → Environment Variables**, ajoutez les 6 variables : `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
3. Faites un **Redeploy**. Le site est disponible sur `https://votre-projet.vercel.app`.

### 4. cron-job.org : le « réveil » de minuit
1. Créez un compte sur https://cron-job.org, puis **Create cronjob**.
2. Renseignez :
   - URL : `https://votre-projet.vercel.app/api/cron/send-daily`
   - Exécution : **tous les jours à 00:00**, fuseau horaire **Indian/Antananarivo** (ou 21:00 en UTC).
   - Onglet **Advanced → Headers** : ajoutez `Authorization` avec la valeur `Bearer VOTRE_CRON_SECRET`.
   - Méthode : GET.
3. Cliquez sur **Test run**. La réponse doit ressembler à `{"ok":true,"key":"12-06","sent":…}`.

### 5. Sur le téléphone
- **Android (Chrome)** : ouvrez le site, menu ⋮ → **Installer l'application**. Ensuite, Réglages → 🔔 **Recevoir le verset**.
- **iPhone (Safari, iOS 16.4 ou plus)** : bouton Partager □↑ → **Sur l'écran d'accueil**. Ouvrez l'app depuis l'icône, puis Réglages → 🔔.

---

## Tester

```bash
npm run build && npm start          # http://localhost:3000
# Aperçu de la notification d'un jour, sans rien envoyer :
curl -H "Authorization: Bearer $CRON_SECRET" "http://localhost:3000/api/cron/send-daily?dry=1&date=12-25"
# Sans le secret, l'appel doit répondre 401 :
curl -i http://localhost:3000/api/cron/send-daily
```

En développement (`npm run dev`), le service worker est désactivé. Pour tester le hors-ligne et les notifications, utilisez `npm run build && npm start`.

## Modifier le contenu

Les textes sont dans [content/months/](content/months/), un fichier JSON par mois (01.json … 12.json).
Les consignes de rédaction sont dans [content/BRIEF.md](content/BRIEF.md).

```bash
npm run bibles                         # télécharge les Bibles (une seule fois)
npm run verse -- PHI 4 13              # affiche un verset en FR et MG
node scripts/check-month.mjs 03        # vérifie un mois
npm run content                        # fusionne + insère les versets → content/devotions.json
```

Ne modifiez pas le texte des versets dans `devotions.json` : il est régénéré à partir des références.
Après une modification, lancez `npm run content`, puis redéployez.

> 📝 Le contenu (titres, toriteny, vavaka) a été rédigé par une IA. **Faites-le relire par un pasteur ou un locuteur malgache natif avant de le diffuser largement**, surtout le texte en malgache.
