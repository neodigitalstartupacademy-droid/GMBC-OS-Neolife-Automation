# KONEX LINK — relevé CTO après inspection ciblée

Date : 2026-12-05
Branche : `audit/nexora-stabilisation`
Nature : audit documentaire uniquement — aucun code applicatif modifié.

## Fichiers effectivement inspectés

- `package.json`
- `vite.config.ts`
- `src/services/geminiService.ts`
- `src/lib/subscription.ts`
- `src/pages/LoginPage.tsx`
- `src/components/ProtectedRoute.tsx`

## Constats confirmés dans cette branche

1. **Clé Gemini exposée au bundle navigateur** : `vite.config.ts` définit `process.env.GEMINI_API_KEY` à partir de l'environnement Vite. `src/services/geminiService.ts` instancie `GoogleGenAI` côté client. Toute clé déjà publiée doit être considérée comme compromise et remplacée côté fournisseur après préparation d'un chemin serveur fonctionnel.
2. **Deux parcours IA côté client** : chat Coach José et génération d'annonces. Les deux doivent être migrés ensemble ou conservés derrière une transition compatible ; déplacer uniquement le chat casserait la génération d'annonces.
3. **Essai sans échéance** : `isSubscriptionActive` retourne actuellement `true` pour tout statut `trial`. Le contrôle client n'est pas une autorisation suffisante ; la date d'expiration doit être calculée et vérifiée côté serveur.
4. **Jeton Google Sheets dans Firestore** : `LoginPage.tsx` demande le scope Sheets puis écrit `googleAccessToken` dans `users/{uid}`. Ce jeton doit être déplacé vers un stockage serveur sécurisé avant d'élargir les permissions ou de maintenir cette intégration en production.
5. **Contrôle admin côté interface** : `ProtectedRoute.tsx` compare l'e-mail dans le navigateur. Ce contrôle ne protège pas les API ni les écritures ; toute opération sensible doit avoir une autorisation serveur/règles fiable.
6. **Ancienne destination WhatsApp dans le prompt** : le prompt de `geminiService.ts` contient un lien vers un ancien numéro. Ne pas le réutiliser ; le lien public validé doit être injecté depuis une configuration vérifiée, jamais figé dans le prompt.
7. **Scripts disponibles** : `npm run lint` lance `tsc --noEmit` et `npm run build` lance `vite build`. Le dépôt contient ces scripts, mais ils n'ont pas été exécutés dans cet audit distant.

## Plan de correction sans régression

### Étape A — établir une référence
- Obtenir un environnement de build reproductible et exécuter lint/build sur cette branche.
- Inventorier tous les imports et appels à `getCoachJoseResponse` et `generateAnnouncement`.
- Inventorier les lectures/écritures de `googleAccessToken`, les règles Firestore et les routes publiques.
- Ajouter des tests de caractérisation du chat public et de la génération d'annonces.

### Étape B — préparer le backend IA
- Créer les endpoints serveur nécessaires aux deux opérations IA.
- Vérifier les jetons Firebase côté serveur pour les utilisateurs connectés.
- Préserver le parcours invité du chat public avec une session anti-abus adaptée, limites de débit et taille, sans exiger brutalement une connexion.
- Garder les secrets fournisseur exclusivement côté serveur.
- Basculer le frontend vers l'API seulement après validation des tests et du build.

### Étape C — sécuriser les données et droits
- Déplacer les jetons Google vers un stockage serveur chiffré et à accès minimal ; révoquer les anciens jetons exposés après migration.
- Remplacer le contrôle admin visuel par des contrôles côté serveur et des règles Firestore testées.
- Borner l'essai et les droits d'abonnement côté serveur ; ne pas se fier à `isSubscriptionActive` dans le navigateur.
- Tester l'isolation entre deux espaces distincts et préserver les collections historiques.

## Garde-fous de livraison

- Aucun merge vers `main` à partir de ce seul audit.
- Aucune modification des règles Firestore en production sans tests d'émulateur.
- Aucune suppression de la clé côté client avant que les endpoints serveur couvrent les deux fonctions IA et que le chat public soit testé.
- Aucun changement de configuration de paiement, Meta/WhatsApp ou déploiement payant sans validation réelle et accord explicite.
- Distinguer systématiquement : implémenté, testé localement, testé en production, simulé ou bloqué.

## Statut

Audit ciblé terminé. Aucune correction de code n'est revendiquée. La prochaine livraison doit commencer par les tests de référence et l'inventaire des appels, puis implémenter la migration IA de façon atomique et réversible.

## Complément d'audit — parcours chat et règles Firestore

Inspection complémentaire de `src/pages/ChatPage.tsx`, `src/lib/firebase.ts`, `src/types.ts` et `firestore.rules`.

8. **Création de leads sans authentification** : `ChatPage.tsx` crée directement des documents dans `leads` depuis le navigateur. La règle Firestore autorise `create` si les champs sont valides, sans exiger `request.auth != null`. Un visiteur anonyme peut donc potentiellement envoyer des leads arbitraires conformes au schéma ; le risque est le spam et la pollution du CRM.
9. **Écriture directe des leads à déplacer derrière un endpoint contrôlé** : le chat public doit rester utilisable, mais la création de lead doit passer par une API avec validation stricte, limitation de débit, détection d'abus et attribution du distributeur vérifiée côté serveur. Ne pas simplement fermer l'accès public avant d'avoir livré ce remplacement, sinon le suivi des prospects du chat sera cassé.
10. **Données de profil accessibles trop largement aux utilisateurs connectés** : `allow get: if isSignedIn()` sur `users/{userId}` autorise tout utilisateur connecté à lire un document utilisateur s'il en connaît l'identifiant. L'accès doit être limité au propriétaire ou à un administrateur validé, avec un mécanisme serveur séparé pour les recherches publiques de codes de parrainage.
11. **Limite du parcours pièces jointes** : le composant permet de sélectionner et prévisualiser des fichiers, mais l'appel IA observé transmet uniquement l'historique textuel. À ce stade, l'interface de pièce jointe ne prouve pas que le fichier est analysé par l'IA ; ne pas la présenter comme une analyse documentaire opérationnelle sans implémentation et test dédiés.

### Priorité technique révisée

P0 — préserver le chat public tout en sécurisant la création de leads et les lectures de profils.
P1 — migrer les deux fonctions Gemini vers le serveur sans casser chat ni annonces.
P1 — protéger le secret Gemini et les autorisations administrateur côté serveur.
P2 — migrer le jeton Google Sheets et corriger les droits d'abonnement.
P2 — clarifier ou implémenter réellement le traitement des pièces jointes.

Aucune règle Firestore n'a été modifiée dans ce complément. Ces constats sont des observations de code, pas des tests d'exploitation ni une preuve d'incident.


## Vérification approfondie du parcours public et du parrainage

Inspection du code complet de `ChatPage.tsx` et rapprochement avec les règles Firestore de la même branche.

12. **Le chat public ne transmet pas les pièces jointes à l'IA** : `handleSubmit` vide `attachedFile` et `filePreview` avant l'appel IA ; `getCoachJoseResponse` reçoit uniquement une liste de messages texte. La sélection et l'aperçu du fichier ne constituent donc pas une fonctionnalité d'analyse de document ou d'image.
13. **Le parcours de lien distributeur présente un blocage de règles probable et vérifiable** : `ChatPage.tsx` recherche le distributeur par une requête Firestore `where('referralCode', '==', refCode)`. Or la règle `allow list` de `users` exige, pour un non-admin connecté, `resource.data.referralCode == request.query.limit`. Cette comparaison oppose le code de parrainage à la limite numérique de la requête ; elle ne correspond pas au filtre `referralCode`. De plus, un visiteur non connecté ne satisfait pas `isSignedIn()`. Le lien public avec `?ref=` risque donc de ne pas retrouver le distributeur. Il faut remplacer cette recherche directe par un endpoint public minimal qui ne retourne que les champs strictement nécessaires, avec validation du code et protection anti-abus.
14. **Le chat et le suivi CRM sont couplés à Firestore depuis le navigateur** : le composant appelle directement `addDoc` et `updateDoc` sur `leads`. Le remplacement serveur devra conserver la création du premier lead et les mises à jour de statut/intention pour une même conversation, sans accepter un `distributorId` arbitraire fourni par le navigateur.

### Ordre P0 précisé

1. Créer un endpoint public de résolution du code distributeur qui ne divulgue ni e-mail, ni jeton, ni données privées.
2. Créer un endpoint public de création/mise à jour de lead avec validation, limites de débit, contrôle de taille et attribution du distributeur côté serveur.
3. Basculer le chat sur ces endpoints seulement après tests de non-régression du parcours sans compte, du lien `?ref=` et du CRM.
4. Ensuite seulement, resserrer les règles Firestore pour interdire les écritures publiques directes et limiter les lectures de profils au propriétaire/administrateur.


## Vérification de l'architecture serveur — 5 décembre 2026

Inspection de la racine du dépôt, du dossier `server/`, de `server/services/omniRouteClient.ts`, de `src/lib/firebase.ts`, de `package.json` et de `firebase-blueprint.json` sur `audit/nexora-stabilisation`.

15. **Un adaptateur IA serveur existe déjà, mais pas encore de route HTTP observée** : `server/services/omniRouteClient.ts` fournit un client OmniRoute utilisant `process.env`, impose HTTPS hors développement local, fixe un délai d'expiration et borne les tokens. Son en-tête précise que l'authentification, l'isolation des espaces, l'abonnement, les crédits et la limitation de débit relèvent des routes appelantes. Dans l'arborescence inspectée, `server/services/` ne contient que cet adaptateur ; aucune route `api/` ni point d'entrée Express n'a été trouvé à la racine ou sous `server/`.
16. **Express et tsx sont installés, mais leur présence ne constitue pas un backend actif** : `package.json` déclare Express, ses types et tsx, mais les scripts visibles ne définissent que Vite (dev/build/preview), lint et clean. Aucun script serveur ni commande de déploiement d'API n'a été identifié dans ce fichier.
17. **Firebase est initialisé uniquement dans le module client inspecté** : `src/lib/firebase.ts` initialise Firebase App, Auth, Firestore et Storage avec la configuration d'applet. Aucun SDK Admin ni vérification de jeton côté serveur n'a été observé dans les fichiers inspectés. Cela ne prouve pas l'absence de tout autre mécanisme dans des fichiers non inspectés ; cela impose de compléter l'inventaire avant de choisir l'architecture.

### Décision technique — ne pas dupliquer l'adaptateur IA

- Réutiliser `server/services/omniRouteClient.ts` comme couche fournisseur, sans exposer sa clé au navigateur.
- Avant tout raccordement, choisir explicitement une seule architecture d'exécution compatible avec le déploiement existant : fonctions API Vercel ou serveur Express. Ne pas créer les deux en parallèle.
- Ajouter les routes de parrainage et de CRM dans cette architecture, avec vérification Firebase côté serveur, attribution contrôlée, validation des entrées, anti-abus et limites de débit.
- Ne pas appeler l'adaptateur OmniRoute depuis le frontend et ne pas considérer la seule présence du dossier `server/` comme preuve d'un backend déployé.
- Aucun fichier applicatif, aucune règle Firestore et aucune configuration de déploiement n'ont été modifiés lors de cette vérification. Aucun build ni test n'a été exécuté.

### Prochaine action sûre

Inspecter la configuration de déploiement et les usages complets de Firebase/Express pour déterminer le point d'entrée réellement compatible, puis préparer un premier endpoint isolé de résolution de parrainage. Le chat public reste inchangé tant que cet endpoint n'est pas testable.


## Vérification du contexte Vercel — 5 décembre 2026

Vérification du dépôt Git et du contexte Vercel accessible au compte connecté.

18. **Aucune configuration Vercel versionnée à la racine** : l'inventaire complet de la racine ne montre ni `vercel.json`, ni dossier `.vercel/`, ni fichier de configuration de déploiement alternatif. Cela n'exclut pas des réglages définis dans le tableau de bord Vercel.
19. **Le dépôt KONEX n'est pas relié à un projet Vercel dans l'équipe actuellement accessible** : le contexte Vercel connecté ne liste qu'une équipe Hobby, avec le projet Git `africabigmarketshopneolife-arch/coachjose` (`coach-jose-assistant`). Aucun projet relié à `neodigitalstartupacademy-droid/GMBC-OS-Neolife-Automation` n'apparaît. La liste des équipes accessibles renvoie une seule équipe.
20. **Conséquence opérationnelle** : il serait prématuré de créer une route API Vercel et de prétendre qu'elle peut être testée dans le bon projet. Il faut d'abord identifier/relier le projet Vercel KONEX attendu, sans modifier le projet Coach José. Le contexte observé indique le plan Hobby de l'équipe actuellement accessible ; aucune dépense ou création de ressource n'a été engagée.

### Décision CTO après vérification Vercel

- Architecture cible recommandée, sous réserve de rattachement confirmé : fonctions API Vercel dans le projet KONEX, avec routes sous `/api`, et réutilisation de l'adaptateur OmniRoute serveur existant.
- Ne pas créer un nouveau projet, ne pas relier automatiquement le dépôt et ne pas modifier les paramètres de l'équipe sans identification certaine du projet KONEX attendu.
- Ne pas toucher au projet `coach-jose-assistant` : il reste séparé et protégé.
- Avant le premier endpoint, confirmer le projet Vercel KONEX et sa liaison Git/branche, puis ajouter les secrets serveur requis via les paramètres sécurisés du projet. Ne jamais recopier de secret dans le dépôt ou dans le bundle Vite.
- Aucune modification de code applicatif, aucun changement Vercel, aucun déploiement et aucun coût n'ont été engagés pendant cette vérification.


## Comparaison des branches et état réel des routes API — 5 décembre 2026

Comparaison Git entre `main`, `nexora/development`, `fix/nexora-security-foundation` et `audit/nexora-stabilisation), puis inspection de `vite.config.ts`, `src/services/geminiService.ts`, `api/chat.ts`, `api/announcement.ts`, `api/_lib/ai.ts`, `api/_lib/verify-admin.ts` et `firestore.rules`.

21. **La branche `nexora/development` contient déjà un premier backend serverless IA** : `api/chat.ts` et `api/announcement.ts` sont présents, avec le service fournisseur dans `api/_lib/ai.ts`. Le frontend de cette branche appelle `/api/chat` et `/api/announcement` au lieu d'instancier Gemini directement. La clé fournisseur est lue via `process.env` côté serveur dans le service API. C'est une migration plus avancée que celle présente sur `audit/nexora-stabilisation`.
22. **La protection anti-abus de `/api/chat` reste insuffisante pour un déploiement distribué** : son compteur est un `Map` en mémoire par instance, basé sur `x-forwarded-for`. Le commentaire du code reconnaît lui-même qu'un contrôle au niveau de l'hébergeur est nécessaire. Il faut ajouter une limitation partagée (ou celle du fournisseur d'hébergement), valider la provenance de l'adresse IP selon l'hébergeur, purger/borner les entrées de la Map si elle est conservée en défense secondaire et éviter de considérer cette protection locale comme suffisante.
23. **L'endpoint chat ne résout pas encore le problème CRM** : le code inspecté traite l'historique IA mais ne remplace pas, à lui seul, la création et la mise à jour des leads observées dans `ChatPage.tsx`. Les endpoints publics de résolution du parrainage et de gestion des leads restent à concevoir/tester avant de durcir les règles Firestore.
24. **L'endpoint annonces ajoute un contrôle admin serveur, mais son mécanisme doit être validé** : `verify-admin.ts` vérifie le jeton Firebase via Identity Toolkit puis tente de lire le document `admins/{uid}` avec le même ID token. Il faut tester explicitement les cas admin/non-admin, jeton expiré, projet/database attendus et permissions Firestore. Aucun test d'intégration n'a été exécuté pendant cet audit.
25. **La branche `main` et `fix/nexora-security-foundation` conservent le service Gemini côté navigateur** : sur les fichiers comparés, `vite.config.ts` injecte `GEMINI_API_KEY` dans le bundle et `src/services/geminiService.ts` instancie `GoogleGenAI` côté client. Le prompt inspecté conserve également une ancienne destination WhatsApp. Ces branches ne doivent pas être fusionnées en production sans migration préalable.
26. **Les règles Firestore de `nexora/development` améliorent la confidentialité des profils**, en limitant les lectures au propriétaire ou à l'administrateur et les listes aux administrateurs. Toutefois, la création publique de leads est toujours explicitement autorisée pour préserver le chat public ; elle doit être déplacée derrière un endpoint sécurisé avant d'interdire cette écriture directe.
27. **Les branches sont divergentes, pas simplement en retard** :
   - `main` → `nexora/development` : 33 commits en avance, 3 en retard.
   - `audit/nexora-stabilisation` → `nexora/development` : 33 commits en avance, 19 en retard.
   - `nexora/development` → `fix/nexora-security-foundation` : la branche `fix` est 17 commits en avance et 33 en retard par rapport à `nexora/development`.
   Les commits et fichiers diffèrent réellement. Aucun merge automatique ou PR de fusion ne doit être lancé avant une revue fichier par fichier et une stratégie de réconciliation explicite.

### Décision CTO révisée

- **Base de travail fonctionnelle à examiner en priorité :** `nexora/development`, car elle possède déjà les routes API et le basculement du client IA côté serveur.
- **Ne pas fusionner maintenant** `fix/nexora-security-foundation` ni `audit/nexora-stabilisation` vers `nexora/development` : leurs historiques divergent et la branche `fix` conserve l'ancien chemin IA côté client dans les fichiers inspectés.
- Avant de choisir définitivement `nexora/development` comme branche de livraison : exécuter lint/build, ajouter des tests d'intégration pour chat/annonces, tester les règles Firestore avec émulateur, vérifier le CRM public/parrainage, et confirmer le projet Vercel cible.
- Le déploiement de `nexora/development` n'est pas établi par la seule présence de `api/` : le projet Vercel KONEX reste non identifié dans l'équipe actuellement accessible.
- Aucun code applicatif, règle Firestore, branche de production ou paramètre Vercel n'a été modifié pendant cette comparaison. Seul ce rapport d'audit est complété.
