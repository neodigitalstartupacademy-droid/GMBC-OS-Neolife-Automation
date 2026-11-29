# NEXORA — Abonnements par paliers et modules à la carte

Statut : spécification produit et commerciale ; tarifs et quotas non encore fixés.
Règle budgétaire : aucune souscription externe ni dépense de développement payante sans autorisation explicite.

## 1. Principe commercial

NEXORA adopte un modèle hybride :
- un **palier de base** qui détermine le niveau de capacité et les fonctions essentielles ;
- des **modules avancés optionnels** que l'abonné choisit selon ses besoins ;
- des **quotas d'usage** adaptés aux coûts variables (IA, voix, WhatsApp, stockage, automatisations).

Le prix final de l'abonnement est calculé à partir du palier de base, des modules activés, des limites choisies et de la périodicité mensuelle ou annuelle. Un client ne paie pas un module qu'il n'a pas activé. Aucun prix n'est fixé dans ce document.

## 2. Paliers proposés (noms provisoires)

| Palier | Profil | Positionnement fonctionnel |
|---|---|---|
| Essentiel | Indépendant / démarrage | Une boutique ou page, catalogue, chatbot de base, CRM simple et suivi manuel |
| Croissance | Petite entreprise | Plusieurs parcours, automatisations de base, CRM enrichi, analytics et intégrations usuelles |
| Professionnel | Équipe commerciale | Plusieurs agents/utilisateurs, automatisations avancées, segmentation, rapports et workflows |
| Entreprise | Organisation multi-équipe | Gestion avancée des rôles, espaces/équipes, API, gouvernance, journaux et assistance prioritaire selon offre |

Ces paliers sont une proposition de conception, pas des forfaits publiés. Les limites chiffrées (utilisateurs, boutiques, contacts, stockage, messages, opérations IA) seront décidées après tests et calcul des coûts.

## 3. Modules avancés activables à la carte

Exemples de modules indépendants, selon compatibilité du palier :
- **WhatsApp Business officiel** : connexion du numéro, conversations et automatisations autorisées.
- **Appels vocaux IA** : rappels consentis, qualification, transfert humain et résumés.
- **CRM avancé** : pipelines multiples, scoring, segmentation, tâches et rapports.
- **Automatisations avancées** : déclencheurs, séquences, règles et intégrations.
- **Équipe et rôles avancés** : plusieurs collaborateurs, permissions et validation.
- **Analytics avancés** : tableaux de bord, attribution et exports.
- **API et intégrations** : webhooks, API et connecteurs tiers.
- **Boutiques / marques multiples** : plusieurs vitrines et domaines, selon les capacités disponibles.
- **Base de connaissances étendue** : documents, volumes et capacités supérieurs.
- **Support renforcé** : niveau de service correspondant au contrat.

La disponibilité d'un module dépend du palier minimal requis, des capacités techniques et du pays. L'interface doit afficher clairement les prérequis avant activation.

## 4. Calcul du montant

Montant périodique =
**prix du palier**
+ **prix des modules optionnels activés**
+ **options de capacité choisies**
+ **consommation variable explicitement autorisée**, le cas échéant.

Présenter avant confirmation :
- le détail de chaque ligne ;
- les quotas inclus et limites ;
- les éventuels frais de fournisseur externe ;
- la périodicité, taxes et devise selon le pays ;
- le montant total aujourd'hui et au renouvellement ;
- les conséquences d'une désactivation ou d'un dépassement.

Aucun dépassement payant silencieux. Si un quota est épuisé, l'utilisateur reçoit une alerte et choisit entre attendre le renouvellement, acheter un pack de crédits ou autoriser un coût supplémentaire plafonné, lorsque ce mécanisme est légal et disponible.

## 5. Séparer abonnement, crédits IA et coûts fournisseurs

Trois notions ne doivent pas être confondues :
1. **Abonnement** : donne accès au palier et aux modules pendant une période payée.
2. **Crédits IA NEXORA** : unité interne de consommation pour les opérations IA, avec solde et historique.
3. **Frais des prestataires** : appels téléphoniques, minutes vocales, WhatsApp/Meta, paiement, stockage ou autres services tiers, suivis distinctement.

Les crédits ne réactivent jamais un abonnement expiré. Un abonnement actif ne garantit pas une utilisation illimitée. Les coûts fournisseurs peuvent être inclus dans un quota clairement affiché ou facturés directement par le prestataire au client, selon le connecteur et les conditions validées.

## 6. Essai et changements de formule

- Essai initial de 7 jours, calculé côté serveur, sans renouvellement payant implicite.
- L'utilisateur choisit le palier et les modules qu'il souhaite tester parmi les options autorisées pour l'essai.
- À la fin de l'essai, un abonnement mensuel ou annuel doit être confirmé pour conserver les fonctions payantes.
- Mise à niveau : activation après paiement confirmé ; calcul transparent du prorata si cette option est retenue.
- Réduction de palier ou retrait de module : prise d'effet au prochain renouvellement, sauf demande explicite et traitement des fonctions dépendantes.
- Annulation : accès maintenu jusqu'à la fin de la période déjà payée, sauf obligation légale ou fraude.
- Historiser les changements de plan, modules, quotas, consentements et factures.

## 7. Modèle technique à implémenter

Entités recommandées :
- `Plan` : code, nom, périodicité, prix par devise/pays, statut et version.
- `Feature` : code stable, description, catégorie, coût variable estimé et règles de sécurité.
- `PlanEntitlement` : fonctions incluses et limites du palier.
- `AddOn` : module optionnel, prix, quota, palier minimal et dépendances.
- `WorkspaceSubscription` : workspace, plan, modules activés, statut, période et version de contrat.
- `UsageMeter` : compteurs par workspace, période, fonctionnalité et fournisseur.
- `CreditLedger` : écritures immuables de crédits et identifiants d'idempotence.
- `SubscriptionEvent` : paiement, activation, renouvellement, changement, annulation et webhook traité.

Toutes les autorisations doivent être calculées et vérifiées côté serveur. L'interface ne doit jamais pouvoir s'accorder elle-même un module ou augmenter son quota.

## 8. Règles de sécurité et de facturation

- Vérifier l'abonnement actif et l'entitlement correspondant à chaque opération protégée.
- Réserver/débiter les crédits de façon atomique et idempotente.
- Dédupliquer les webhooks de paiement et vérifier leurs signatures.
- Empêcher l'accès à un module après expiration ou désactivation.
- Conserver un historique d'audit et une facture lisible.
- Ne pas mélanger les abonnements NEXORA encaissés par NEXORA avec les paiements des ventes de chaque commerçant.
- Les vendeurs connectent leurs propres prestataires pour encaisser leurs clients.
- Ne pas publier de tarif ou de quota avant mesure des coûts, tests de charge et validation des marges.

## 9. Expérience utilisateur attendue

L'écran « Choisir mon abonnement » doit permettre :
1. de comparer les paliers ;
2. de sélectionner un palier ;
3. de cocher les modules avancés souhaités ;
4. de voir les modules incompatibles ou nécessitant un palier supérieur ;
5. de choisir mensuel ou annuel ;
6. de voir les quotas inclus, les coûts variables et le total détaillé ;
7. de confirmer seulement après affichage du récapitulatif complet.

Le tableau de bord doit afficher le palier actif, les modules actifs, la prochaine échéance, les usages consommés, les crédits restants et les alertes.

## 10. État de livraison

Ce document spécifie le comportement attendu. Il ne signifie pas que le catalogue de plans, le calculateur, les paiements ou le moteur d'entitlements sont déjà implémentés.
