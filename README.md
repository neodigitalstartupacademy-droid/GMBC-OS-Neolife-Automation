# KONEX LINK — préparation Netlify

Ce dépôt contient l'interface React/Vite et les fonctions serveur Netlify.

## Développement local

Prérequis : Node.js 22 et npm.

1. Installer les dépendances : `npm install`.
2. Configurer les variables serveur listées ci-dessous dans l'environnement Netlify Functions.
3. Lancer l'application avec `netlify dev` afin que les routes `/.netlify/functions/*` soient disponibles localement.

Ne jamais ajouter la clé Gemini à une variable préfixée `VITE_`, au code client ou à `vite.config.ts`.

## Fonctions serveur

- `POST /.netlify/functions/coach-response` : génération des réponses du chat. Protégé par la limitation native Netlify à 10 requêtes par minute et par IP/domaine.
- `POST /.netlify/functions/generate-announcement` : génération des annonces. Exige un jeton Firebase valide, vérifie le marqueur `admins/{uid}` via les règles Firestore et applique une limite native Netlify de 5 requêtes par minute et par IP/domaine avant d'appeler Gemini.

Les deux fonctions appliquent aussi une limite de taille en lecture progressive du flux HTTP, valident les entrées et ne renvoient pas les détails internes des erreurs du fournisseur. La limitation Netlify est appliquée au niveau de la plateforme après déploiement ; elle doit être vérifiée dans les journaux du déploiement.

## Configuration Netlify

- Build command : `npm run build`
- Publish directory : `dist`
- Functions directory : `netlify/functions`
- Runtime : Node.js 22

Variables serveur à configurer dans Netlify Functions :
- `GEMINI_API_KEY` : clé Gemini privée.
- `FIREBASE_WEB_API_KEY` : clé Web Firebase (identifiant public du projet, pas un secret).
- `FIREBASE_PROJECT_ID` : identifiant du projet Firebase.
- `FIRESTORE_DATABASE_ID` : identifiant exact de la base Firestore.

Ne pas préfixer ces variables par `VITE_`. La clé Firebase Web est publique par conception, contrairement à la clé Gemini.

## Conditions avant toute mise en ligne publique

Cette branche est une préparation technique, pas une autorisation de déploiement. Avant d'exposer les fonctions, il faut encore :

1. Vérifier en prévisualisation que les limites natives Netlify sont reconnues et renvoient bien HTTP 429 au-delà des seuils ; elles ne constituent pas un quota financier absolu.
2. Ajouter des tests automatisés pour l'authentification administrateur et les limites de requêtes.
3. Exécuter le lint, le build et les tests sur une prévisualisation isolée.
4. Vérifier les autres flux Firebase et les règles de sécurité, notamment la création publique de prospects et l'exposition des profils.
5. Révoquer/renouveler toute ancienne clé Gemini qui aurait été intégrée à un bundle client déjà publié.

Aucun domaine, DNS, projet Coach José ou environnement de production ne doit être modifié pendant cette phase.
