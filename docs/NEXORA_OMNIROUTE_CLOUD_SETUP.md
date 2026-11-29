# NEXORA — Préparation de l'intégration OmniRoute Cloud

Statut : préparation technique documentée — connexion réelle en attente des accès OmniRoute Cloud et de l'environnement backend.
Branche : `audit/nexora-stabilisation`

## 1. Choix confirmé

NEXORA utilisera **OmniRoute Cloud (hébergement managé)**, et non une instance OmniRoute locale ou auto-hébergée.

Le site officiel présente OmniRoute Cloud comme une instance dédiée hébergée et opérée par Cheaper Inference : région et ressources au choix, HTTPS, mises à jour, monitoring et sauvegardes quotidiennes. L'hébergement est facturé mensuellement ; l'inférence est facturée séparément. Les requêtes peuvent utiliser le compte/balance Cheaper Inference ou les propres comptes fournisseurs du client.

Sources officielles consultées le 29 novembre 2026 :
- https://www.omniroute.online/cloud/
- https://www.omniroute.online/
- https://github.com/cheaper-inference/OmniRoute

## 2. Architecture NEXORA

Le navigateur ne contacte jamais OmniRoute directement.

```
Navigateur / WhatsApp webhook
        |
        v
API backend NEXORA
  1. Vérifier Firebase ID token
  2. Identifier user + workspace
  3. Vérifier abonnement (7 jours d'essai, puis payé)
  4. Vérifier/réserver les crédits IA
  5. Appliquer les limites et consignes du chatbot
        |
        v
OmniRoute Cloud — endpoint HTTPS privé à NEXORA
        |
        v
Cheaper Inference ou fournisseurs IA configurés
        |
        v
Backend NEXORA : valider réponse + comptabiliser usage
        |
        v
Navigateur ou WhatsApp Business Platform
```

OmniRoute expose une API compatible OpenAI. La route chat est `POST /v1/chat/completions`, authentifiée par `Authorization: Bearer <API_KEY>`. La liste de modèles peut être vérifiée avec `GET /v1/models`. Le modèle doit être un identifiant disponible dans l'instance (ou un alias configuré comme `auto` si activé).

Référence protocole : https://github.com/cheaper-inference/OmniRoute/blob/release/v3.8.55/docs/reference/OPENAI_COMPATIBILITY.md

## 3. Variables serveur à configurer

À enregistrer exclusivement dans le gestionnaire de secrets du backend / de l'hébergeur, jamais dans le frontend ni dans Git :

- `OMNIROUTE_BASE_URL` : URL HTTPS dédiée fournie par OmniRoute Cloud, avec suffixe `/v1` si requis par le compte.
- `OMNIROUTE_API_KEY` : clé d'accès d'endpoint générée dans le tableau de bord OmniRoute Cloud.
- `OMNIROUTE_MODEL` : identifiant exact d'un modèle renvoyé par `GET /v1/models` (ou alias validé).
- `FIREBASE_PROJECT_ID` : identifiant du projet Firebase.
- `FIREBASE_CLIENT_EMAIL` et `FIREBASE_PRIVATE_KEY` ou mécanisme d'identité de service recommandé par l'hébergeur.
- `APP_ORIGIN` : origine(s) frontend autorisée(s) pour CORS.
- `AI_GATEWAY_ENABLED` : activation contrôlée après validation de la configuration.
- `AI_GATEWAY_TIMEOUT_MS` : délai maximal de requête.
- `AI_MAX_OUTPUT_TOKENS` : limite de sortie imposée côté serveur.

Ne pas ajouter de secret réel dans `.env.example`, GitHub Issues, commits, messages ou captures d'écran. Ne jamais utiliser une clé OmniRoute de gestion globale dans le frontend. Utiliser une clé dédiée à NEXORA, limitée au périmètre d'inférence si OmniRoute permet ce scope.

## 4. Accès indispensables à obtenir

### A. Compte OmniRoute Cloud
1. Créer / ouvrir le compte via https://www.omniroute.online/cloud/
2. Utiliser le compte Cheaper Inference prévu pour NEXORA.
3. Choisir une région adaptée à la majorité des utilisateurs et aux exigences de résidence des données.
4. Choisir les ressources / l'offre d'hébergement.
5. Terminer l'activation de l'instance dédiée.
6. Récupérer l'URL HTTPS de l'endpoint authentifié.
7. Générer une clé API dédiée à NEXORA.
8. Dans le tableau de bord, connecter au moins un fournisseur d'inférence ou activer l'accès Cheaper Inference.
9. Choisir un modèle de chat et vérifier qu'il apparaît dans `GET /v1/models`.
10. Effectuer un test de chat depuis un environnement serveur sécurisé.

### B. Firebase / backend
- Accès au projet Firebase utilisé par le dépôt.
- Compte de service Firebase Admin ou identité de service équivalente, avec privilèges minimaux.
- Accès à la configuration de l'hébergeur backend pour créer les secrets.
- Confirmation de l'hébergeur backend de NEXORA (Vercel Functions, Cloud Run, autre Node.js HTTPS). Le dépôt audité est actuellement React/Vite ; la présence de la dépendance Express ne constitue pas à elle seule un backend déployé.

### C. Tests de production contrôlés
- URL publique du frontend.
- URL publique HTTPS du backend.
- Accès administrateur au tableau de bord OmniRoute Cloud.
- Un modèle IA configuré et autorisé.
- Un compte utilisateur de test NEXORA.
- Un workspace de test.
- Quota de test / balance d'inférence suffisante.

Aucun mot de passe personnel n'est nécessaire dans la conversation. Les secrets doivent être saisis directement dans le coffre de secrets de l'hébergeur.

## 5. Contrat backend à implémenter

Créer un adaptateur serveur unique, par exemple `server/services/omniRouteClient.ts`, qui :
- lit les variables d'environnement uniquement côté serveur ;
- envoie les messages à `${OMNIROUTE_BASE_URL}/chat/completions` ;
- utilise `Authorization: Bearer ${OMNIROUTE_API_KEY}` ;
- impose modèle, température et limites côté serveur ;
- prend en charge streaming seulement après validation de l'authentification, des quotas et du débit ;
- applique timeout, gestion des erreurs, retries limités et circuit breaker ;
- n'enregistre jamais les tokens ou contenus sensibles en clair dans les logs ;
- normalise l'usage fournisseur pour la comptabilité interne ;
- refuse l'appel si le service est désactivé ou si la configuration manque.

Créer ensuite une route backend authentifiée `POST /api/ai/chat` :
1. Vérifier le Firebase ID token avec Firebase Admin.
2. Résoudre le workspace auquel l'utilisateur a accès.
3. Charger les consignes et la base de connaissances de ce workspace.
4. Vérifier côté serveur l'abonnement actif.
5. Vérifier et réserver les crédits de façon atomique et idempotente.
6. Appeler OmniRoute.
7. Débiter le coût calculé à partir de l'usage réel selon une grille de crédits versionnée.
8. Rembourser la réservation en cas d'échec avant consommation, selon les règles de comptabilité.
9. Retourner une réponse normalisée.

Les webhooks WhatsApp devront appeler ce même service métier, jamais contourner les contrôles d'abonnement et de crédits.

## 6. Protection de Coach José

Le moteur de conversation Coach José doit garder son prompt, son contexte NeoLife, ses règles métier, son catalogue et ses intégrations. Le routage IA devient un adaptateur interchangeable ; OmniRoute remplace le transport fournisseur, pas l'identité ni la logique métier de Coach José.

Prévoir une migration par feature flag :
- mode actuel conservé comme référence de non-régression ;
- mode OmniRoute activé uniquement après test serveur ;
- bascule contrôlée et rollback possible ;
- aucun retrait de l'ancien service tant que les tests NeoLife n'ont pas réussi.

## 7. Critères de validation avant activation

- `GET /v1/models` fonctionne depuis le backend.
- Un appel chat de test fonctionne.
- Une requête sans Firebase token est refusée.
- Un utilisateur d'un autre workspace ne peut pas accéder aux données.
- Un abonnement expiré est refusé.
- Un solde de crédits insuffisant est refusé.
- Une erreur OmniRoute ne provoque pas de double débit.
- La clé OmniRoute n'apparaît ni dans le bundle frontend, ni dans les logs, ni dans le dépôt.
- Coach José répond toujours avec son contexte NeoLife attendu.
- Le backend répond uniquement sur HTTPS en production.

## 8. Limites et statut

La documentation officielle confirme l'offre OmniRoute Cloud managée, mais l'URL exacte de l'instance, les tarifs et les identifiants sont propres au compte après création/activation. Ne pas inventer une URL ou un prix.

Au moment de cette préparation :
- le choix OmniRoute Cloud est confirmé ;
- le schéma d'intégration et les accès requis sont documentés ;
- aucune clé, URL d'instance, connexion fournisseur, ni test live n'a été fourni ;
- aucun backend n'est encore déployé/validé dans ce dépôt ;
- aucun changement du moteur Gemini client ou des règles de sécurité n'est effectué par ce document seul.

Prochaine étape après obtention des accès : créer le backend Node.js adapté à l'hébergeur confirmé, intégrer l'adaptateur OmniRoute, migrer les appels IA progressivement, puis tester avant activation.
