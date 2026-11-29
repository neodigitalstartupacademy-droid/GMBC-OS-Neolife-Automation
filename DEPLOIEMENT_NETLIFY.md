# NEXORA — Guide de déploiement Netlify

Date : 2026-11-29
Branche prête au déploiement : `nexora/development`
Cible : équipe Netlify `jose-gaetan-neolife` (https://app.netlify.com/teams/jose-gaetan-neolife/projects)

---

## 1. État de préparation (vérifié expérimentalement)

| Vérification | Résultat |
| --- | --- |
| `npm ci` (dépendances verrouillées) | OK |
| `npm run lint` (`tsc --noEmit`) | 0 erreur |
| `npm run build` (Vite 6, production) | OK — `dist/` généré (gzip ~420 Ko) |
| Service local de la SPA (`vite preview`) | HTTP 200, page d'accueil NEXORA servie |
| Fonctions serveur (`api/chat.ts`, `api/announcement.ts`, `api/_lib/*`) | Compilent sans erreur (tsc + esbuild) |
| `netlify.toml` (build, fonctions, redirections) | Présent et conforme |
| `dist/_redirects` (redirections SPA et API) | Présent |

Le dépôt est prêt : **aucune modification de code n'est requise pour déployer**.

## 2. Ce qui bloque un déploiement automatique depuis l'environnement d'ingénierie

Le déploiement dans une équipe Netlify exige une authentification (jeton personnel). Sans jeton, la seule voie est un déploiement « anonyme revendiquable », qui (a) ne prend pas en charge les fonctions serveur et (b) a atteint sa limite quotidienne depuis l'environnement utilisé. Deux voies rapides s'offrent à vous.

## 3. Voie A — Import Git depuis l'interface Netlify (recommandée, ~3 minutes)

Cette voie déploie **tout** (SPA + fonctions serveur) dans votre équipe et active le déploiement continu à chaque `git push`.

1. Ouvrez https://app.netlify.com/teams/jose-gaetan-neolife/projects
2. Cliquez « Add new site » → « Import an existing project »
3. Choisissez « Deploy with GitHub », puis autorisez l'accès au dépôt `neodigitalstartupacademy-droid/GMBC-OS-Neolife-Automation`
4. Sélectionnez la branche **`nexora/development`** (ne pas choisir `main`)
5. Les réglages sont détectés automatiquement depuis `netlify.toml` :
   - Build command : `npm run build`
   - Publish directory : `dist`
   - Functions directory : `api`
   - Redirections SPA et `/api/*` : déjà configurées
6. Cliquez « Deploy ». La création du site prend 2 à 3 minutes.
7. Une fois le site créé : **Site configuration → Environment variables**, ajoutez :

| Variable | Valeur | Rôle |
| --- | --- | --- |
| `GEMINI_API_KEY` | votre clé Google AI Studio (ne jamais la committer) | Assistant IA `/api/chat` |
| `FIREBASE_API_KEY` | la clé web Firebase publique (champ `apiKey` du fichier `firebase-applet-config.json`) | Vérification administrateur `/api/announcement` |
| `GEMINI_MODEL` | facultatif (défaut : `gemini-3-flash-preview`) | Modèle IA |
| `OMNIROUTE_BASE_URL` / `OMNIROUTE_API_KEY` / `OMNIROUTE_MODEL` | laisser vides (repli optionnel) | Repli IA |

8. **Deploys → Trigger deploy** pour que les fonctions prennent en compte les variables.

## 4. Voie B — Jeton personnel Netlify (déploiement automatisé de bout en bout)

1. Créez un jeton : https://app.netlify.com/user/applications → « New token »
2. Transmettez le jeton à l'ingénieur en précisant l'équipe cible `jose-gaetan-neolife`
3. L'ingénieur exécute alors l'intégralité du déploiement :
   - création du site dans votre équipe,
   - configuration des variables d'environnement (section 3.7),
   - déploiement de production (SPA + fonctions).
4. Le jeton peut être révoqué à tout moment après le déploiement dans les mêmes paramètres.

## 5. Après le déploiement — vérifications

- La page d'accueil NEXORA s'affiche sur `https://<votre-site>.netlify.app`
- Le chat public : sans `GEMINI_API_KEY`, la réponse est refusée proprement ; avec la clé, l'assistant répond
- Le lien Git est actif : chaque push sur `nexora/development` redéploie automatiquement
- `main` reste intact : aucune fusion, aucune suppression, aucune modification directe

## 6. Aperçu statique immédiat (facultatif)

L'archive `nexora-apercu-statique.zip` (build `dist/` avec redirections SPA) peut être déposée sur https://app.netlify.com/drop en étant connecté à votre équipe : le site statique est créé immédiatement. Limites : sans les fonctions serveur, l'assistant IA répond « service indisponible », et aucun lien Git n'est créé. La voie A reste la solution complète.
