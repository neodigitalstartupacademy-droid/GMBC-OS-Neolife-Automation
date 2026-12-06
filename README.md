# KONEX LINK — préparation Netlify

Ce dépôt contient l'interface React/Vite et les fonctions serveur Netlify.

## Développement local

Prérequis : Node.js 22 et npm.

1. Installer les dépendances : `npm install`.
2. Configurer `GEMINI_API_KEY` dans les variables d'environnement locales utilisées par Netlify CLI.
3. Lancer l'application avec `netlify dev` afin que les routes `/.netlify/functions/*` soient disponibles localement.

Ne jamais ajouter la clé Gemini à une variable préfixée `VITE_`, au code client ou à `vite.config.ts`.

## Fonctions serveur

- `POST /.netlify/functions/coach-response` : génération des réponses du chat.
- `POST /.netlify/functions/generate-announcement` : génération des annonces administrateur.

Les deux fonctions lisent `GEMINI_API_KEY` côté serveur. Elles valident la méthode HTTP, le format et la taille des entrées et ne renvoient pas les détails internes des erreurs du fournisseur.

## Configuration Netlify

- Build command : `npm run build`
- Publish directory : `dist`
- Functions directory : `netlify/functions`
- Runtime : Node.js 22
- Variable d'environnement à définir dans les paramètres du site : `GEMINI_API_KEY` (secret, scope Functions).

## Conditions avant toute mise en ligne publique

Cette branche est une préparation technique, pas une autorisation de déploiement. Avant d'exposer les fonctions, il faut encore :

1. Ajouter une protection anti-abus durable (limitation de débit / quota) aux deux endpoints.
2. Ajouter une authentification et une autorisation serveur pour la génération d'annonces administrateur.
3. Exécuter le lint, le build et les tests sur une prévisualisation isolée.
4. Vérifier les autres flux Firebase et les règles de sécurité.
5. Révoquer/renouveler toute ancienne clé Gemini qui aurait été intégrée à un bundle client déjà publié.

Aucun domaine, DNS, projet Coach José ou environnement de production ne doit être modifié pendant cette phase.
