# NEXORA — Stratégie OmniRoute sans dépense initiale

Statut : décision de travail — OmniRoute Cloud payant reporté ; auto-hébergement/local réservé aux tests.
Branche : `audit/nexora-stabilisation`
Date : 2026-11-29

## 1. Décision budgétaire

Le budget de démarrage autorisé est de **0 FCFA**. En conséquence :
- ne pas souscrire OmniRoute Cloud ;
- ne pas créer de serveur payant ;
- ne pas activer de fournisseur IA payant ;
- ne pas acheter de domaine, crédits, publicité ou abonnement supplémentaire ;
- ne pas engager de dépense sans autorisation explicite.

OmniRoute est un logiciel open source sous licence MIT. Cette licence ne rend pas gratuits l'hébergement public permanent, le matériel, la bande passante, les fournisseurs IA ou les coûts WhatsApp/Meta.

## 2. Options réalistes

### A. Développement et tests locaux
Utiliser OmniRoute auto-hébergé sur une machine de développement, uniquement pour les essais. Garder l'API liée à localhost et ne pas exposer un port de développement sur Internet. Les tests peuvent utiliser un fournisseur et un quota gratuits uniquement si ses conditions l'autorisent et si le quota est effectivement disponible.

### B. Déploiement public ultérieur
Un service SaaS mondial exige un environnement HTTPS disponible en permanence, une surveillance, des sauvegardes et des limites d'usage. Aucun hébergement gratuit permanent n'est présumé. Avant le lancement public, vérifier les quotas, limites, conditions commerciales et coûts réels de chaque service.

### C. Passerelle IA interchangeable
Conserver `server/services/omniRouteClient.ts` comme adaptateur serveur futur. Il ne doit pas être activé tant que l'URL, la clé, le modèle, le backend sécurisé et le fournisseur IA ne sont pas réellement configurés et testés. `AI_GATEWAY_ENABLED=false` reste la valeur sûre par défaut.

## 3. Architecture de sécurité obligatoire

Navigateur / WhatsApp
→ API NEXORA authentifiée
→ résolution du compte et de l'espace de travail
→ vérification de l'essai ou de l'abonnement
→ vérification/réservation atomique des crédits
→ adaptateur IA côté serveur
→ fournisseur autorisé
→ journal d'usage et réponse.

Les secrets fournisseurs ne doivent jamais être intégrés au bundle frontend, à un dépôt Git, à une capture ou à un message. Une instance locale ne doit jamais être rendue publiquement accessible sans authentification, contrôle d'accès, HTTPS et configuration de sécurité.

## 4. Limites du MVP à coût zéro

Le MVP peut avancer sans acheter de service :
1. audit et stabilisation du code existant ;
2. séparation du domaine Coach José/NeoLife et des espaces NEXORA génériques ;
3. modèle de données multi-tenant et règles d'accès ;
4. interfaces de boutique, chatbot, CRM et tableau de bord ;
5. contrats d'intégration et simulateurs de paiement/webhooks clairement marqués comme tests ;
6. tests locaux et non-régression.

Les fonctions nécessitant un service externe payant ou un accès de production ne seront pas déclarées opérationnelles avant un test réel.

## 5. Conditions de passage en production

Avant ouverture au public, vérifier :
- backend HTTPS et authentification serveur ;
- isolation des entreprises et des données ;
- secrets dans un gestionnaire sécurisé ;
- essai de 7 jours calculé côté serveur ;
- abonnement payé requis après l'essai ;
- portefeuille de crédits distinct de l'abonnement, avec écritures atomiques et idempotentes ;
- limites de débit, quotas, journaux et alertes de coûts ;
- fournisseurs IA et WhatsApp autorisés et configurés ;
- paiements vendeurs séparés des paiements d'abonnement NEXORA ;
- sauvegardes, surveillance et procédure de restauration ;
- tests de sécurité et non-régression Coach José.

## 6. Règles commerciales à préserver

- Aucun forfait gratuit permanent.
- Essai initial de 7 jours, puis abonnement mensuel ou annuel.
- Crédits IA inclus selon le forfait et éventuellement rechargeables ; crédits et abonnement restent deux conditions indépendantes.
- Les crédits ne réactivent jamais un abonnement expiré.
- Les coûts WhatsApp/Meta sont suivis séparément.
- Chariow et Maketou sont les circuits d'abonnement NEXORA à vérifier dans les connexions existantes.
- Chaque vendeur connecte ses propres moyens d'encaissement ; les ventes lui sont versées directement par son prestataire. NEXORA ne mélange pas les fonds des vendeurs avec ses revenus d'abonnement.
- Aucun tarif, quota ou revenu n'est présenté comme acquis avant mesure et validation.

## 7. Protection de Coach José

Coach José reste l'assistant spécialisé NeoLife de l'écosystème. Le travail NEXORA doit réutiliser les composants génériques sans remplacer ni effacer son identité, son contexte métier, sa base de connaissances SAB, son catalogue, ses parcours et ses intégrations existantes. Toute migration IA se fait derrière un feature flag, avec tests de non-régression et possibilité de retour arrière.

## 8. Prochaine séquence d'exécution

1. Vérifier scripts, dépendances, build et structure réelle du dépôt.
2. Sécuriser les appels IA actuellement exposés côté navigateur.
3. Introduire progressivement une API serveur minimale et authentifiée.
4. Concevoir le modèle Workspace/Tenant et les règles Firestore.
5. Implémenter essai/abonnement/crédits côté serveur.
6. Construire les fonctions commerce et CRM par modules.
7. Ajouter les connecteurs externes seulement après validation de leur coût et de leurs conditions.
8. Tester, documenter les limites et ne déployer que les fonctions réellement opérationnelles.

Ce document est un plan de travail. Il ne certifie pas que les fonctions listées sont déjà développées ou disponibles en production.
