# NEXORA — Benchmark fonctionnel et cahier de conception

Version : 1.0  
Statut : spécification de travail — branche `audit/gmbc-os-phase-1`  
Positionnement : plateforme SaaS universelle de création et de gestion d'assistants IA commerciaux et opérationnels.  
Signature : **Connect. Create. Grow.**  
Crédit produit : **Powered by NDSA**

## 1. Décision produit

NEXORA ne doit pas être un simple générateur de FAQ. Il doit permettre à une personne ou une organisation de créer un espace professionnel, configurer un ou plusieurs assistants IA, leur transmettre des connaissances fiables, leur attribuer des tâches autorisées, publier ces assistants sur des canaux accessibles et suivre les interactions commerciales ou de service.

Les clients visés incluent notamment les commerçants, auteurs, éditeurs, formateurs, consultants, associations, PME, créateurs et agences. Les offres peuvent être physiques ou numériques : livres, produits, prestations, formations, abonnements, événements et services.

**Séparation des produits :** Coach José Assistant reste une application spécialisée et autonome. NEXORA peut ultérieurement lui proposer une intégration API, sans absorber son identité, son application ou ses données. Campus en Poche et WASSAFRICA restent également indépendants.

## 2. Benchmark : principes à retenir

| Référence | Fonction observée dans la documentation publique | Principe à adapter |
|---|---|---|
| Chatbase | Sources de connaissances et intégrations permettant à l'agent de consulter des informations et d'effectuer certaines actions | Démarrage simple, sources faciles à connecter, actions clairement autorisées |
| Botpress | Éditeur visuel, workflows, bases de connaissances, tables, actions, émulateur de test et API | Puissance progressive : commencer sans code, ouvrir les réglages avancés ensuite |
| Systeme.io | Site, tunnels, emails, formations, produits physiques, CRM, sous-comptes et automatisations | Réunir les opérations courantes d'une petite entreprise dans un espace cohérent |
| Fin / Intercom | Entraînement, tests avant publication, déploiement multicanal, analyse et transfert à un humain | Contrôle qualité, supervision et continuité entre IA et équipe humaine |
| Shopify | Gestion du commerce, du catalogue et des commandes | Séparer proprement produits, variantes, prix, stock, commandes et clients |

Références publiques consultées :
- Botpress Studio : https://botpress.com/fr/features/ai-agent-studio/
- Chatbase Integrations : https://www.chatbase.com/integrations
- Systeme.io Features : https://systeme.io/features
- Fin AI Agent explained : https://www.intercom.com/help/en/articles/7120684-fin-ai-agent-explained
- Shopify : https://www.shopify.com/

Ce benchmark est une analyse de documentation publique, pas un audit de comptes payants ni un test pratique de chaque offre.

## 3. Architecture fonctionnelle cible — écran par écran

### Écran 1 — Accueil public NEXORA
Objectif : expliquer la valeur en moins d'une minute et conduire à la création d'un espace.
- Promesse claire : créer un assistant IA qui connaît l'activité et aide à informer, servir et vendre.
- Cas d'usage illustrés : boutique, livre/auteur, formation, service professionnel, entreprise.
- Démonstration courte d'une conversation.
- CTA principal : « Créer mon espace » ; CTA secondaire : « Voir comment ça marche ».
- Tarification et limites affichées sans promesses non vérifiables.
- Ne pas présenter NEXORA comme exclusivement NeoLife, MLM ou vente de produits numériques.

Critères d'acceptation : le visiteur comprend que les assistants sont personnalisables, peuvent utiliser ses contenus et peuvent être publiés ; aucun CTA ne mène à une page inexistante.

### Écran 2 — Inscription et création d'espace
Objectif : créer un compte et un espace de travail isolé.
- Inscription / connexion.
- Nom de l'activité, secteur, pays, langue principale et fuseau horaire.
- Type d'espace : activité personnelle, entreprise ou agence.
- Création atomique de l'espace et de son propriétaire.
- Toute ressource créée ensuite est rattachée à un workspace.
- Un utilisateur peut rejoindre plusieurs espaces avec des rôles distincts.

Critères d'acceptation : aucun utilisateur ne peut lire ou modifier les données d'un autre espace en changeant un identifiant côté client ; la création incomplète ne laisse pas d'espace orphelin.

### Écran 3 — Tableau de bord
Objectif : rendre l'état de l'activité compréhensible.
- Cartes : assistants actifs, conversations, prospects, offres, commandes et tâches en attente.
- Activité récente.
- Alertes : source de connaissance en erreur, assistant non publié, demande à reprendre par un humain.
- Raccourcis : créer un assistant, ajouter une connaissance, créer une offre.
- Les métriques sans données affichent un état vide explicatif, jamais des chiffres fictifs.

Critères d'acceptation : chaque indicateur provient de données réelles du workspace et respecte ses droits d'accès.

### Écran 4 — Mes assistants
Objectif : créer et gérer plusieurs assistants dans le même espace.
- Liste avec nom, rôle, langue, état brouillon/publié et canal.
- Création depuis zéro ou modèle sectoriel.
- Duplication contrôlée d'un assistant.
- Archivage et suppression avec confirmation.
- Historique des versions/configurations.

Critères d'acceptation : un assistant appartient à un seul workspace ; un utilisateur ne peut pas le déplacer ou le consulter depuis un autre espace sans autorisation.

### Écran 5 — Créateur d'assistant
Objectif : définir identité, mission et limites.
- Nom, avatar, description et message d'accueil.
- Mission et tâches permises.
- Ton, langue(s), style de réponse.
- Public cible et informations à collecter.
- Instructions métier et sujets à escalader.
- Sources de connaissances autorisées.
- Règles de refus, limites et transfert à un humain.
- Paramètres avancés repliés par défaut.

Critères d'acceptation : l'assistant ne prétend pas connaître une information absente de ses sources ; il peut signaler son incertitude et proposer un contact humain.

### Écran 6 — Centre de connaissances
Objectif : fournir à l'assistant des informations vérifiables.
- Import de PDF, DOCX, TXT, CSV et contenus texte.
- Ajout d'URL de pages web, si l'extraction est prise en charge.
- FAQ manuelle.
- Catalogue et fiches de services structurés.
- Statut par source : en attente, traitement, prêt, erreur.
- Date de dernière synchronisation et possibilité de retirer une source.
- Indication de la provenance des réponses lorsque cela est possible.

Critères d'acceptation : une source en erreur n'est pas présentée comme indexée ; les contenus restent isolés par workspace ; une suppression retire aussi les fragments indexés associés.

### Écran 7 — Scénarios, règles et actions
Objectif : permettre à l'assistant d'accomplir des tâches encadrées.
- Déclencheur, condition, action et résultat attendu.
- Exemples : qualifier une demande, recueillir un contact, transmettre une demande, orienter vers une offre, préparer un rendez-vous.
- Actions intégrées clairement identifiées.
- Confirmation humaine pour toute action sensible ou irréversible.
- Journal des actions et erreurs.
- Version initiale sous forme de règles simples ; éditeur visuel avancé dans une phase ultérieure.

Critères d'acceptation : aucune action externe n'est exécutée sans autorisation explicite, contrôle côté serveur et journalisation.

### Écran 8 — Catalogue et offres
Objectif : permettre de présenter et vendre différents types d'offres.
- Types : produit physique, produit numérique, livre, formation, service, abonnement, événement.
- Nom, description, images, prix, devise, disponibilité et statut.
- Variantes et stock pour les produits physiques si le module est activé.
- Liens de paiement ou intégration de paiement selon les fournisseurs disponibles dans le pays.
- Conditions de livraison, accès ou exécution.
- L'assistant peut rechercher et présenter une offre active ; il ne doit pas inventer un prix ou une disponibilité.

Critères d'acceptation : le prix affiché vient du catalogue courant ; une offre inactive ne peut pas être proposée comme disponible.

### Écran 9 — Contacts et CRM
Objectif : organiser les prospects et clients.
- Fiche contact, coordonnées et consentements.
- Source d'acquisition et historique des interactions.
- Étapes configurables du pipeline.
- Notes et tâches de suivi.
- Détection des doublons.
- Export contrôlé selon les droits.

Critères d'acceptation : accès limité au workspace ; consentements et préférences de communication conservés ; données personnelles non exposées publiquement.

### Écran 10 — Conversations et transfert humain
Objectif : superviser les échanges.
- Boîte de réception unifiée.
- Filtres par assistant, statut, canal et date.
- Résumé du contexte pour la personne qui reprend la conversation.
- Prise en charge humaine, reprise par l'IA et clôture explicites.
- Signalement des questions sans réponse et des réponses à vérifier.

Critères d'acceptation : le transfert conserve le contexte utile ; l'utilisateur sait lorsqu'il parle à une personne ou à un assistant.

### Écran 11 — Publication et canaux
Objectif : rendre l'assistant accessible.
- Lien public partageable.
- Widget web intégrable avec script.
- Personnalisation visuelle du widget.
- Paramètres de domaine et de confidentialité.
- Connecteurs de messagerie et API ajoutés seulement après validation technique et conformité de chaque canal.
- Statut de publication, version publiée et bouton de désactivation.

Critères d'acceptation : un assistant brouillon n'est pas publiquement accessible ; les clés secrètes ne sont jamais envoyées au navigateur.

### Écran 12 — Automatisations
Objectif : réduire les tâches répétitives.
- Déclencheurs : nouveau contact, nouvelle conversation, commande, demande de suivi.
- Conditions et actions configurables.
- Modèles réutilisables.
- Historique d'exécution, erreurs et possibilité de désactiver.
- Limites d'exécution et protection contre les boucles.

Critères d'acceptation : une automatisation ne se déclenche que dans son workspace ; les exécutions sont idempotentes lorsque nécessaire.

### Écran 13 — Analyses
Objectif : mesurer l'utilité réelle.
- Conversations et utilisateurs actifs.
- Questions résolues / non résolues avec définition transparente.
- Prospects collectés.
- Clics vers les offres et conversions si la mesure est disponible.
- Temps de réponse et transferts humains.
- Coûts d'utilisation IA et quotas.

Critères d'acceptation : aucune conversion n'est comptée sans événement réel ; les définitions des métriques sont visibles.

### Écran 14 — Membres, rôles et sécurité
Objectif : gérer équipes et agences.
- Rôles : propriétaire, administrateur, éditeur, lecteur.
- Invitations sécurisées.
- Gestion des accès et révocation.
- Journal des opérations importantes.
- Cloisonnement strict des workspaces.
- Contrôle des abonnements et quotas côté serveur.

Critères d'acceptation : tests automatisés d'accès inter-espaces, d'élévation de privilèges et d'accès anonyme ; les rôles ne sont jamais décidés uniquement par le navigateur.

### Écran 15 — Facturation et abonnement
Objectif : proposer une offre compréhensible et contrôlable.
- Plans, quotas, période d'essai et statut d'abonnement.
- Historique des paiements et factures si le fournisseur le permet.
- Gestion des moyens de paiement via un prestataire adapté.
- Gestion des échecs et renouvellements.
- Prix et disponibilité adaptés aux pays et devises réellement pris en charge.

Critères d'acceptation : aucun prix, paiement ou abonnement n'est déclaré confirmé sans retour du prestataire ; les quotas sont appliqués côté serveur.

## 4. Ordre de réalisation recommandé

| Priorité | Lot | Résultat attendu | Condition de passage |
|---|---|---|---|
| P0 | Sécurité multi-espace et fondations de données | Workspaces, membres, rôles, isolation et tests | Tests de sécurité verts |
| P1 | Parcours de création et tableau de bord | Un utilisateur crée et retrouve son espace | Parcours complet sans données fictives |
| P2 | Créateur d'assistant et connaissances | Assistant configurable qui répond à partir de sources | Tests de réponses et d'absence de source |
| P3 | Test, publication et widget | Assistant testable puis partageable | Contrôle brouillon/publié et secrets côté serveur |
| P4 | Offres, contacts et conversations | Assistant capable d'orienter vers des offres et de transmettre les demandes | Données réelles, droits vérifiés |
| P5 | Actions et automatisations | Tâches limitées, journalisées et supervisables | Idempotence et contrôles serveur |
| P6 | Analytics, abonnement et modèles | Pilotage et monétisation | Métriques et quotas vérifiés |

## 5. Ce qu'il faut éviter

- Construire un éditeur visuel complexe avant d'avoir un parcours de création simple qui fonctionne.
- Ajouter simultanément tous les canaux de messagerie.
- Stocker des données multi-entreprises sans règles de sécurité et tests d'isolation.
- Mettre des clés API ou des privilèges administrateur dans le navigateur.
- Afficher des statistiques fictives pour remplir le tableau de bord.
- Promettre des paiements, synchronisations ou intégrations qui ne sont pas réellement connectés.
- Coupler NEXORA aux données ou au déploiement de Coach José, Campus en Poche ou WASSAFRICA.
- Remplacer les parcours historiques sans plan de migration et validation de non-régression.

## 6. Première livraison à viser

La première version réellement utile doit permettre à un utilisateur de :
1. créer son compte et son espace ;
2. créer un assistant avec une identité et une mission ;
3. importer au moins une source de connaissances ;
4. tester les réponses dans un simulateur ;
5. publier un lien de démonstration contrôlé ;
6. consulter les conversations et reprendre une demande ;
7. gérer les accès de son espace.

Le catalogue, le CRM avancé, les automatisations visuelles et la facturation complète viennent après cette boucle fonctionnelle.

## 7. Contraintes de livraison et de non-régression

- Développement uniquement sur `audit/gmbc-os-phase-1` tant qu'une autre stratégie n'a pas été explicitement approuvée.
- Ne pas fusionner dans `main` sans autorisation explicite.
- Ne pas déployer et ne pas modifier DNS, domaines ou projets Vercel sans autorisation explicite.
- Ne modifier ni `gmbcoreos.com`, ni `wassafrica.vercel.app`, ni Campus en Poche, ni Coach José Assistant.
- Avant toute livraison : lint, build, tests unitaires et tests de règles Firestore ; relever les échecs au lieu de les masquer.
- Toute migration doit être réversible ou accompagnée d'une procédure de restauration.
