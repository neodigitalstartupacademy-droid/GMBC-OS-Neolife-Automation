# NEXORA — Audit d'exécution et architecture cible

Date de l'audit : 2026-11-29
Branche examinée : `audit/nexora-stabilisation`
Dépôt : `neodigitalstartupacademy-droid/GMBC-OS-Neolife-Automation`

## 1. Résultat vérifié de l'inventaire

Le dépôt est actuellement une application React 19 + Vite + TypeScript, avec Firebase 12 (Auth, Firestore, Storage), Gemini SDK côté navigateur, React Router et Express présent comme dépendance mais sans serveur Express identifié dans l'arborescence auditée.

Fonctionnalités présentes dans le code :
- Pages Landing, Chat, Catalog, Login, Dashboard, Profile et Admin.
- Authentification Google/Firebase.
- Profils utilisateurs et rôles de base.
- Catalogue NeoLife, prospects/leads, codes promo et liens de parrainage.
- Assistant Coach José reposant directement sur Gemini.
- Notifications, langues et synthèse vocale navigateur.
- Synchronisation Google Sheets.

Les éléments suivants n'ont pas été identifiés dans l'arborescence actuelle auditée : véritable architecture multi-tenant, constructeur de boutiques/pages, constructeur de chatbots génériques, intégration WhatsApp Business Platform avec OAuth/webhooks, connecteurs de paiement multi-prestataires, portefeuille de crédits serveur, gestion complète des abonnements et API backend sécurisée. Une recherche infructueuse ne suffit pas à prouver qu'une intégration externe n'existe nulle part ; ces éléments doivent être vérifiés dans les environnements et services liés avant toute conclusion définitive.

## 2. Risques techniques prioritaires constatés

### 2.1 Clé Gemini côté navigateur
`src/services/geminiService.ts` instancie `GoogleGenAI` dans le navigateur. `vite.config.ts` injecte `GEMINI_API_KEY` dans le bundle client. Une clé fournisseur privée ne doit pas être distribuée dans le navigateur. Les appels IA doivent passer par un backend authentifié.

### 2.2 Essai non expirant
`src/lib/subscription.ts` considère actuellement tout utilisateur dont le statut est `trial` comme actif, sans vérifier une date de fin. Cela ne respecte pas la règle NEXORA : essai de sept jours, puis abonnement payant obligatoire.

### 2.3 Autorisation et règles Firestore
Les règles actuelles autorisent notamment la lecture d'un document utilisateur à tout utilisateur authentifié, la création de leads sans authentification et une lecture de la collection admins par tout utilisateur connecté. Les règles doivent être révisées avant l'ouverture à des entreprises indépendantes. Les rôles, abonnements, crédits et données financières doivent être modifiables uniquement par des opérations serveur de confiance.

### 2.4 Pas de backend métier identifié
Aucun backend métier/route API n'a été identifié dans l'arborescence auditée. Les opérations IA, abonnements, crédits, webhooks WhatsApp et paiements nécessitent un backend sécurisé et des secrets côté serveur.

### 2.5 Préserver le chat public de Coach José pendant la migration
Le parcours de chat commercial de `src/pages/ChatPage.tsx` peut être utilisé sans connexion Firebase obligatoire. Une API IA qui exigerait immédiatement un compte connecté interromprait ce parcours et pourrait casser l'acquisition de prospects.

La migration doit donc prévoir deux contextes explicitement séparés :
- visiteurs du chat public : session invitée contrôlée, preuve anti-abus côté serveur (App Check ou mécanisme équivalent), quotas/rate limits robustes et périmètre strictement limité au chatbot public ;
- utilisateurs connectés : jeton Firebase vérifié côté serveur, workspace résolu côté serveur, entitlements, crédits et quotas vérifiés avant chaque appel.

Ne pas considérer un contrôle CORS, un identifiant envoyé par le navigateur ou une limite en mémoire d'une fonction serverless comme une authentification ou une protection anti-abus suffisante. Ne pas supprimer l'injection actuelle de clé avant que les routes serveur, la session publique protégée et les tests de non-régression soient déployés ensemble. La clé exposée doit être considérée comme compromise : la faire tourner côté fournisseur dès qu'une clé de remplacement peut être configurée uniquement dans les secrets du serveur.


## 2.6 Jeton Google OAuth conservé dans le profil Firestore
`src/pages/LoginPage.tsx` demande le scope Google Sheets puis enregistre `credential.accessToken` dans `users/{uid}.googleAccessToken`. Ce jeton ne doit pas être conservé dans un document de profil lisible par le client. Avant de maintenir la synchronisation Sheets en production, déplacer l'échange et le stockage du jeton vers un backend sécurisé, limiter les scopes au strict nécessaire, prévoir révocation/rotation et supprimer les anciens jetons après migration. Ne pas élargir les règles Firestore pour préserver cette pratique.

## 2.7 Contrôle administrateur côté interface
`src/components/ProtectedRoute.tsx` autorise actuellement l'interface admin à partir d'une comparaison d'adresse e-mail côté navigateur. Ce contrôle peut masquer une page mais ne constitue pas une autorisation de sécurité. Les routes serveur et opérations Firestore sensibles doivent vérifier un rôle attribué de manière fiable (custom claims ou registre admin inaccessible en lecture publique), côté serveur/règles. Ne pas accorder un rôle admin à partir d'une adresse envoyée par le navigateur.

## 2.8 Portée des fichiers IA côté client
`src/services/geminiService.ts` expose deux opérations IA : le chat Coach José et la génération d'annonces. La migration doit couvrir les deux chemins et rechercher tous les appels avant de retirer la dépendance navigateur. Le prompt Coach José et le flux public doivent rester fonctionnels pendant cette migration.

## 2.9 SMS : numéro dédié Coach José et séparation multi-tenant
Le numéro communiqué pour Coach José est réservé à ses propres communications. Il ne doit pas être inscrit en dur dans le dépôt, dans le bundle navigateur, ni utilisé comme expéditeur commun des entreprises clientes. La configuration future doit être privée côté serveur (variable/secrets), après vérification de la propriété du numéro, de la capacité réelle d'envoi SMS et de la compatibilité du fournisseur choisi. Chaque entreprise NEXORA devra connecter son propre expéditeur ou fournisseur lorsque le produit SMS multi-tenant sera activé. Aucun envoi ne doit partir sans base légale/consentement adapté, identification de l'expéditeur et mécanisme simple de désinscription. Aucun fournisseur SMS ni coût n'est actuellement confirmé.


## 3. Décision d'intégration OmniRoute

OmniRoute désigne ici la passerelle IA open source Cheaper Inference / OmniRoute :
- Dépôt amont : https://github.com/cheaper-inference/OmniRoute
- Site officiel : https://www.omniroute.online/
- Documentation : https://www.omniroute.online/fr/integrations/
- Protocole compatible OpenAI : `POST /v1/chat/completions`
- Authentification par clé Bearer.
- Alias de modèle configurable, notamment `auto`, selon la configuration du gateway.

### Architecture cible

Navigateur NEXORA → API backend NEXORA → contrôle d'identité Firebase → contrôle abonnement → réservation/débit de crédits → OmniRoute → fournisseur IA choisi → réponse → journal d'usage.

Contraintes :
- Ne jamais exposer `OMNIROUTE_API_KEY` au navigateur.
- Ne jamais appeler OmniRoute directement depuis le code React.
- Garder `OMNIROUTE_BASE_URL`, `OMNIROUTE_API_KEY` et `OMNIROUTE_MODEL` dans les secrets du serveur.
- Utiliser une URL HTTPS distante en production ; `localhost:20128` n'est qu'une adresse locale de développement.
- Commencer avec un seul endpoint de chat compatible OpenAI, puis étendre vers embeddings, recherche et autres capacités si elles sont réellement nécessaires.
- Prévoir timeout, limites de taille, rate limiting, journalisation sans données sensibles, circuit breaker et fallback contrôlé.
- Les fournisseurs et comptes amont OmniRoute doivent être configurés et autorisés par l'opérateur. Les offres gratuites ou quotas tiers ne sont jamais garantis.
- Vérifier la licence, la version et la provenance du dépôt amont avant d'intégrer ou de déployer le service.

## 4. Règles commerciales NEXORA à implémenter

1. Aucun forfait gratuit permanent.
2. Sept jours d'essai à compter de la création vérifiée du compte.
3. Abonnement mensuel ou annuel obligatoire après l'essai.
4. Sans abonnement actif : aucun appel IA ni réponse WhatsApp IA.
5. Crédits distincts de l'abonnement : abonnement actif ET crédits disponibles sont requis.
6. Les crédits sont débités côté serveur, avec journal d'usage idempotent.
7. Les coûts WhatsApp/Meta sont suivis séparément des crédits IA.
8. Les crédits ne réactivent jamais un abonnement expiré.
9. Chariow et Maketou restent des moyens de paiement des abonnements NEXORA, selon les connexions déjà existantes à vérifier.
10. Chaque entreprise connecte ses propres prestataires de paiement pour ses ventes. Les encaissements des vendeurs restent distincts des revenus d'abonnement NEXORA.

## 5. Règles WhatsApp Business

- Connexion via le parcours officiel Meta/WhatsApp Business Platform.
- Un numéro professionnel connecté est automatiquement associé au chatbot de son espace de travail.
- Webhooks entrants vérifiés, déduplication des événements et gestion des erreurs.
- Réponse générée par le moteur IA central, ici routé via OmniRoute.
- Envoi par l'API WhatsApp officielle.
- Modes automatique, assisté et humain.
- Respect des fenêtres de service, modèles approuvés, consentements et politiques Meta.
- Isolation stricte des numéros, tokens, messages et historiques par entreprise.
- En cas d'abonnement expiré ou de crédits épuisés, suspendre les réponses IA ; ne pas envoyer de message promotionnel de substitution non autorisé.

## 6. Plan d'implémentation, ordre obligatoire

### Phase A — sécurisation de la fondation
- Définir et tester les deux modes d'accès IA : chat public invité protégé et espace connecté authentifié.
- Créer les routes serveur Gemini/OmniRoute, avec vérification de jeton Firebase pour les espaces connectés et protection anti-abus adaptée au chat public.
- Introduire l'adaptateur IA côté serveur compatible OmniRoute ; aucun secret fournisseur dans le bundle client.
- Conserver Gemini/Coach José comme comportement métier et prompt dédié.
- Ajouter les contrôles serveur d'abonnement et d'entitlements ; essai de sept jours mesuré depuis une date serveur fiable.
- Réviser les règles Firestore et les permissions admin après inventaire des requêtes existantes.
- Exécuter les tests de non-régression du chat public, du catalogue, du suivi des prospects et de l'espace connecté avant de retirer l'ancien chemin.

### Phase B — comptes et facturation
- Modèle Workspace/Tenant et membres.
- Abonnement, essais, renouvellement, impayés, suspension et réactivation.
- Confirmation de paiement exclusivement par webhook vérifié.
- Portefeuille de crédits, réservation/débit atomique, journal idempotent et alertes.
- Connexions Chariow/Maketou pour les abonnements NEXORA à confirmer dans les configurations existantes.

### Phase C — commerce multi-entreprises
- Catalogue indépendant par entreprise.
- Constructeur de pages/boutiques.
- Constructeur de chatbot et base de connaissances.
- CRM, commandes, analytics et notifications.

### Phase D — intégrations externes
- WhatsApp Business Platform : OAuth/onboarding, webhooks, envoi et gestion des conversations.
- Connecteurs de paiement indépendants : liens externes d'abord, API/webhooks quand disponibles.
- Tableau de bord de connexions et tests de santé.

### Phase E — validation et livraison
- Tests d'isolation entre tenants.
- Tests de suspension après essai, impayé et épuisement de crédits.
- Tests OmniRoute et fournisseur de secours.
- Tests WhatsApp avec numéro de test autorisé.
- Tests de confirmation de paiement en environnement sandbox.
- Non-régression de Coach José/NeoLife.
- Rapport de livraison et procédure de déploiement.

## 7. État d'exécution

Cet audit est une inspection statique du code disponible sur la branche. Il ne constitue pas une validation d'exécution en production.

Aucun déploiement OmniRoute, compte Meta, numéro WhatsApp, prestataire de paiement, webhook ou secret de production ne peut être considéré comme opérationnel tant que les identifiants et tests correspondants n'ont pas été fournis et vérifiés.

Toute implémentation doit rester sur `audit/nexora-stabilisation`. Ne pas fusionner sur `main` sans revue et validation.
