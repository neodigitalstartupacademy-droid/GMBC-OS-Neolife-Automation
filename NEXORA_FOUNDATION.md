# NEXORA — fondations produit

## Positionnement
NEXORA est une plateforme SaaS universelle permettant à chaque entreprise, commerçant,
créateur, formateur ou professionnel de créer et piloter ses assistants IA, ses offres,
ses contacts, ses conversations et ses automatisations.

**Signature :** Connect. Create. Grow.  
**Crédit produit :** Powered by NDSA.

## Règle d'architecture
NEXORA devient le socle multi-espaces. Les données de chaque client sont rattachées à un
`workspaceId`. L'accès doit être contrôlé côté serveur et par les règles Firestore,
pas uniquement par l'interface.

## Modules fonctionnels cibles
1. Espaces professionnels et membres.
2. Créateur d'assistants IA et configuration de leur identité.
3. Base de connaissances : texte, FAQ, fichiers et sites web.
4. Catalogue universel : produits physiques/digitaux, livres, formations, services et abonnements.
5. Contacts, prospects, conversations et historique.
6. Canaux de diffusion : web en premier, puis WhatsApp, Messenger, Instagram et API selon les connexions disponibles.
7. Automatisations et suivi d'activité.
8. Abonnements, quotas et facturation.

## Séparation des applications existantes
- Coach José reste une application autonome spécialisée NeoLife et accompagnement métier.
- Les fonctions NeoLife historiques restent isolées du catalogue universel NEXORA.
- Campus en Poche, WASSAFRICA et les autres applications NDSA ne sont pas fusionnés dans ce dépôt.
- Une intégration future entre applications passera par des API explicites, sans partage implicite des bases de données.

## Sécurité et non-régression
- Chaque document métier NEXORA devra porter un `workspaceId`.
- Un utilisateur ne peut accéder qu'aux espaces dont il est membre.
- Les rôles owner/admin/editor/viewer doivent être vérifiés côté serveur et dans Firestore.
- Les secrets IA et clés de paiement restent côté serveur.
- Les imports de fichiers doivent être contrôlés (taille, type, droits d'accès et suppression).
- Les écritures NEXORA sont interdites tant que les règles Firestore et les tests d'isolation multi-tenant ne sont pas prêts.
- Ne pas modifier les domaines, DNS, projets Vercel ou déploiements de production dans le cadre de cette phase.
- Aucun changement ne doit être fusionné dans `main` sans validation explicite.

## État de cette livraison
Cette étape ajoute uniquement les types TypeScript et ce document d'architecture.
Elle ne crée pas encore de collections Firestore, ne modifie aucune règle de sécurité,
ne migre aucune donnée et ne change aucun parcours existant.
