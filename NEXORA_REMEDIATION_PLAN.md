# NEXORA — Plan de remédiation sécurisé

Date : 2026-11-29  
Branche de travail : `fix/nexora-security-foundation`  
Branche de référence : `audit/nexora-stabilisation`

## État de départ confirmé

Cette branche est créée depuis `audit/nexora-stabilisation`, sans modification de `main`. Le site et le domaine GMBC ne sont pas ciblés par ce travail.

Les fichiers revus dans cette branche confirment les points suivants :

- `vite.config.ts` injecte `GEMINI_API_KEY` dans le bundle client et `src/services/geminiService.ts` appelle Gemini depuis le navigateur.
- `src/lib/subscription.ts` considère un statut `trial` comme actif sans date de fin.
- `firestore.rules` autorise la lecture des profils utilisateurs à tout utilisateur connecté, la création de leads sans authentification et la lecture de la collection `admins` par tout utilisateur connecté.
- `src/pages/LoginPage.tsx` demande un accès Google Sheets et écrit le jeton OAuth dans le profil Firestore.
- `src/components/ProtectedRoute.tsx` fonde l'affichage de l'administration sur une adresse e-mail côté navigateur.
- `src/pages/ChatPage.tsx` contient un parcours public invité et un suivi de prospects. La migration IA ne doit pas supprimer ce parcours.

## Règles de changement

1. Ne jamais modifier `main`, ni fusionner automatiquement cette branche.
2. Ne jamais modifier le domaine, les DNS, le projet Vercel ou le déploiement GMBC.
3. Ne jamais placer de secret fournisseur dans le code client, dans Git ou dans un fichier de configuration public.
4. Ne pas retirer l'ancien flux IA avant que le remplacement serveur et les tests de non-régression du chat public soient prêts.
5. Ne pas appliquer de nouvelles règles Firestore avant d'avoir recensé les lectures/écritures utilisées par chaque écran et préparé des tests de règles.
6. Ne pas considérer un essai, un paiement, un crédit, un rôle admin ou un webhook comme fiable lorsqu'il est seulement déclaré par le navigateur.
7. Ne pas activer de prestataire externe ni inventer de secrets. Les intégrations restent désactivées tant que les identifiants et tests réels ne sont pas disponibles.

## Ordre d'exécution obligatoire

### Étape 1 — Cartographie et contrats
- Inventorier tous les accès Firestore et tous les appels IA.
- Définir les schémas de session invitée, identité Firebase, workspace, abonnement et crédits.
- Vérifier la cible de déploiement serverless Vercel et les contraintes de routage avant d'ajouter une API.

### Étape 2 — Backend sécurisé
- Construire les endpoints IA côté serveur, validation stricte des entrées, limites de taille, délais d'attente et quotas partagés adaptés au déploiement serverless.
- Vérifier les jetons Firebase côté serveur pour les comptes connectés.
- Préserver un accès invité explicitement limité au chatbot public, avec protection anti-abus côté serveur.
- Garder Gemini et tout fournisseur alternatif derrière une interface serveur ; secrets uniquement dans les variables d'environnement serveur.

### Étape 3 — Identité et données
- Remplacer l'autorisation admin côté interface par des rôles vérifiés côté serveur et des règles Firestore.
- Restreindre chaque profil et chaque lead à son propriétaire ou à un administrateur vérifié.
- Déplacer les jetons Google OAuth hors des profils lisibles par le client et prévoir leur révocation/rotation.
- Tester les règles contre les requêtes réellement émises par les pages existantes.

### Étape 4 — Abonnements et multi-entreprise
- Définir une date d'expiration d'essai explicite et migrer les profils existants sans prolongation implicite.
- Faire autorité côté serveur pour abonnements, crédits, consommation et journaux idempotents.
- Isoler les données par entreprise avant d'ouvrir les fonctions multi-tenant.

### Étape 5 — Vérification et livraison
- Exécuter lint, build, tests unitaires, tests de règles et tests de parcours public/compte/admin.
- Examiner les diffs et les journaux de déploiement.
- Créer une preview isolée uniquement après validation du périmètre et de la configuration. Aucun déploiement production ni fusion sans contrôle explicite.

## Limites connues au moment de cette note

Les accès GitHub permettent de créer et modifier une branche, mais les tentatives de création de projet Vercel et d'accès au domaine GMBC ont précédemment été refusées par Vercel avec HTTP 403. Aucun projet NEXORA n'a donc été créé et aucun déploiement n'a été lancé. Cette note ne prétend pas que les corrections applicatives sont déjà réalisées ou testées.

## Travail réalisé sur la branche isolée

- Le 29 novembre 2026, la lecture de la collection `admins` a été restreinte dans `firestore.rules` : un utilisateur authentifié ne peut désormais lire que le document d'administration portant son propre UID (`get`), et la lecture de liste est refusée. Le contrôle de présence utilisé par `isAdmin()` continue de s'appuyer sur `exists()` pour le document de l'appelant.
- Vérification effectuée après commit : le bloc de règles enregistré sur la branche correspond au changement attendu.
- Cette modification n'a pas été déployée sur Firebase. Aucun test automatisé de règles Firestore ni test de parcours navigateur n'a encore été exécuté. Elle reste donc une modification versionnée, pas une protection active en production.

## Cartographie complémentaire confirmée

- `AdminPage` vérifie l'accès en observant uniquement `admins/{uid}`, puis utilise des lectures globales sur `users`, `leads`, `products`, `promos` et `announcements` pour l'interface d'administration.
- `ChatPage` crée des prospects de manière anonyme dans `leads` et retrouve le distributeur via une requête publique sur `users.referralCode`. Ces flux exigent une migration vers des documents publics de parrainage et un endpoint de création de prospects protégé avant de pouvoir fermer sans rupture les règles de lecture publique et de création anonyme.
- `DashboardPage` et `ProfilePage` lisent le profil propre à l'utilisateur. Le tableau de bord lit les prospects du distributeur et met à jour les statuts/notes.
- `LoginPage` demande encore le scope Google Sheets et stocke le jeton d'accès dans `users/{uid}`; `DashboardPage` le relit côté client pour appeler Google Sheets. Le retrait du jeton doit être coordonné avec un relais serveur, sinon la synchronisation existante serait cassée.
- `AdminPage` et `ChatPage` utilisent encore Gemini via le service client. Le retrait de la clé du bundle doit être coordonné avec l'API IA serveur, la protection anti-abus du chat invité et des tests de non-régression.
- La logique d'essai n'a pas de champ de fin d'essai établi dans le type `User` ni de preuve de migration des comptes existants. Il ne faut donc pas imposer une nouvelle date d'expiration avant d'avoir défini et migré les données.
