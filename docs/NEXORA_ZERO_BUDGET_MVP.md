# NEXORA — Plan d'exécution MVP à budget initial nul

Date : 2026-11-29
Dépôt : neodigitalstartupacademy-droid/GMBC-OS-Neolife-Automation
Branche de travail : audit/nexora-stabilisation
Budget autorisé au démarrage : **0 FCFA**

## Objectif

Faire évoluer l'application existante en plateforme SaaS internationale de commerce intelligent, sans réécriture générale et sans casser Coach José. Construire d'abord les fondations et un MVP vérifiable avec les ressources déjà disponibles.

## Produit cible

Chaque entrepreneur pourra créer un espace de travail, publier un catalogue ou une boutique, configurer un chatbot IA avec sa propre base de connaissances, gérer prospects/clients/commandes dans un CRM, puis connecter ses propres canaux et prestataires. Les produits physiques, numériques, services, formations et livres sont pris en charge.

Les canaux envisagés comprennent le chatbot web, WhatsApp Business officiel et un module d'appels vocaux IA pour les prospects ayant demandé un rappel ou donné un consentement valable. Les paiements des clients finaux sont encaissés par les prestataires connectés par chaque vendeur. Les abonnements NEXORA constituent un circuit distinct.

## Garde-fous financiers

- Aucun achat, abonnement ou crédit payant sans accord explicite.
- Aucun service gratuit n'est considéré comme illimité ou garanti.
- Les tests de paiement, appels et webhooks sont simulés tant qu'un environnement fournisseur réel n'est pas configuré.
- Ne jamais annoncer une fonction de production si elle n'a pas été testée en conditions réelles.
- Les prix et quotas des forfaits seront déterminés après mesure des coûts.

## Ordre de livraison

### Étape 0 — état réel du dépôt
- Lire package.json, scripts, structure des dossiers et configurations.
- Vérifier build, lint et tests existants.
- Identifier les fonctions Coach José à protéger.
- Établir une liste des secrets et de leur exposition, sans afficher les valeurs.

### Étape 1 — sécurité minimale
- Supprimer toute exposition de clé IA fournisseur dans le bundle navigateur.
- Créer une route serveur authentifiée avant de déplacer les appels IA.
- Vérifier les Firebase ID tokens côté serveur.
- Fermer les lectures/écritures Firestore trop larges.
- Définir une identité admin vérifiée côté serveur, jamais par simple email codé dans le frontend.

### Étape 2 — isolation multi-entreprises
- Modèle Workspace, Membership, rôle et propriétaire.
- Chaque ressource commerciale appartient à un workspace.
- Autoriser les accès par appartenance et rôle, avec tests croisés entre deux entreprises.
- Isoler catalogue, chatbot, documents, prospects, commandes, intégrations et journaux.

### Étape 3 — abonnement et crédits
- Essai de 7 jours calculé par horodatage serveur à la création du compte.
- Après l'essai, abonnement mensuel ou annuel confirmé par webhook de paiement vérifié.
- Abonnement actif ET crédits disponibles requis pour les opérations IA.
- Journal de crédits immuable, réservations atomiques et idempotence.
- Alertes de seuil ; blocage des opérations IA payantes à zéro crédit.
- Les crédits ne réactivent jamais un abonnement expiré.

### Étape 4 — expérience commerce et CRM
- Création d'une boutique/catalogue par workspace.
- Fiches produits et services.
- Constructeur de chatbot et base de connaissances par workspace.
- CRM, pipeline, commandes, suivi et analytics.
- Aperçu public et partage de pages.
- Tâches de rappel, préférences de contact, consentement et liste d'opposition pour les suivis vocaux futurs.

### Étape 5 — connecteurs de communication et de paiement
- Paiements d'abonnement NEXORA via Chariow/Maketou, à vérifier avec les intégrations existantes.
- Paiements vendeurs via connecteurs indépendants et liens de paiement d'abord.
- WhatsApp Business officiel : onboarding, webhooks vérifiés, déduplication, fenêtre de service et modèles approuvés.
- Appels vocaux IA : commencer par simulation locale ; appels réels uniquement avec consentement, identification IA, opposition, limites pays/horaires, transfert humain et fournisseur approuvé.
- Secrets et jetons isolés par workspace.

### Étape 6 — validation
- Build/test automatisés.
- Tests de permissions et isolation multi-tenant.
- Tests d'expiration essai/abonnement et de crédits.
- Tests d'échec fournisseur sans double débit.
- Tests consentement, opposition et blocage d'appels non autorisés.
- Tests de non-régression de Coach José et de son contexte NeoLife.
- Rapport explicite : opérationnel, partiel, simulé ou bloqué par accès/coût.

## Critères de sortie du MVP

Un utilisateur test peut créer un compte, bénéficier d'un essai borné à 7 jours, créer son workspace, préparer une boutique et un chatbot, gérer des prospects, voir son statut d'abonnement et son solde de crédits. Les actions IA passent exclusivement par un backend protégé. Les paiements, WhatsApp et appels vocaux sont marqués « actifs » uniquement après validation réelle.

## Statut initial

Ce plan ne signifie pas que ces fonctions sont déjà livrées. La prochaine action technique est l'inspection complète des scripts et de la structure, puis le premier build de référence avant modification du code applicatif.
