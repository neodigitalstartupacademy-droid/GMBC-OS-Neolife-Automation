# NEXORA — Module d'appels vocaux IA pour le suivi des prospects

Statut : spécification produit et technique ; aucun appel réel activé.
Budget initial : 0 FCFA — aucune souscription téléphonique ou vocale sans accord explicite.

## 1. Objectif

Permettre à chaque entreprise disposant d'un workspace NEXORA de suivre les prospects qui ont explicitement demandé à être rappelés ou qui ont donné un consentement valide aux appels automatisés. L'assistant vocal doit être transparent, utile, bref et capable de transférer vers un humain.

Ce module est transversal et multi-tenant. Les données, voix, scripts, numéros et journaux d'un workspace ne doivent jamais être accessibles à un autre. Coach José peut utiliser le module dans son propre workspace sans mélanger son contexte NeoLife avec les autres entreprises.

## 2. Parcours prospect

1. Le prospect demande un rappel ou donne un consentement explicite.
2. NEXORA enregistre la source, la date, le texte/version du consentement, le numéro, le fuseau horaire et les préférences de contact.
3. Un conseiller ou une règle autorisée programme un rappel dans les horaires permis.
4. Avant de lancer l'appel, le serveur vérifie l'abonnement, les crédits, les quotas, le consentement non révoqué, la liste d'opposition, le fuseau horaire et la limite de tentatives.
5. L'agent vocal annonce qu'il est une IA et précise l'entreprise représentée.
6. Il explique la raison du rappel, répond dans les limites de la base de connaissances du workspace, pose quelques questions de qualification et propose un transfert humain si nécessaire.
7. Il accepte immédiatement les demandes d'arrêt et enregistre l'opposition.
8. Après l'appel, NEXORA consigne le résultat, le résumé, les actions promises et la prochaine étape CRM.

## 3. Modes de fonctionnement

- **Rappel demandé** : appel déclenché après une demande explicite du prospect.
- **Rappel assisté** : l'IA prépare le script et le conseiller valide l'appel.
- **Appel avec transfert humain** : l'IA qualifie puis transfère à un conseiller disponible.
- **Suivi non vocal** : si aucun consentement aux appels n'existe, utiliser uniquement un canal autorisé et accepté par le prospect.

Pas de campagnes d'appels froids automatisées, de listes achetées, de numérotation massive, de dissimulation de l'identité, de contournement des refus ou de relances après opposition.

## 3 bis. Canaux d'appel : téléphone et WhatsApp Business

Le module doit proposer deux canaux distincts, activables séparément par chaque workspace :

### A. Appel téléphonique classique (PSTN/mobile)

- L'entreprise connecte un numéro téléphonique qu'elle possède ou qu'un fournisseur autorisé lui attribue.
- Le prospect reçoit un appel ordinaire sur son téléphone, sans devoir ouvrir WhatsApp.
- Le fournisseur de téléphonie gère l'acheminement, le numéro, les minutes, les événements d'appel et, si disponible, le transfert vers un conseiller.
- Le numéro, le pays, les coûts par minute et les règles locales doivent être validés avant activation.

### B. Appel WhatsApp Business

- L'entreprise connecte son compte et son numéro via l'intégration officielle Meta/WhatsApp Business Platform, avec les permissions et le parcours d'autorisation applicables.
- L'appel passe par WhatsApp ; il ne doit pas être présenté comme un appel mobile classique.
- L'éligibilité dépend des capacités d'appel officiellement ouvertes au compte, du pays, du type d'appel, des autorisations Meta et du fournisseur technique retenu.
- Ne jamais supposer que tout numéro WhatsApp Business ou tout pays est automatiquement éligible. Vérifier les prérequis et les restrictions avant d'afficher le canal comme activable.
- Si l'appel WhatsApp n'est pas disponible, proposer le rappel téléphonique classique uniquement si l'entreprise l'a configuré et si le prospect a consenti à ce canal.

### Règles communes

- Le prospect choisit ou accepte explicitement le canal de rappel ; consentir à WhatsApp ne vaut pas automatiquement consentement à un appel téléphonique classique, et inversement.
- Conserver le canal, la preuve et la portée du consentement dans le CRM.
- Les deux canaux utilisent le même moteur d'éligibilité, les mêmes règles d'opposition, les mêmes plafonds et le même historique CRM, mais des connecteurs techniques séparés.
- L'interface NEXORA affiche séparément le statut de connexion, la disponibilité et le coût estimé de chaque canal.
- Ne pas basculer automatiquement d'un canal à l'autre après un échec sans autorisation couvrant explicitement le canal de remplacement.

## 4. Architecture proposée

CRM / fiche prospect
→ tâche de rappel planifiée
→ service serveur de conformité et d'éligibilité
→ orchestrateur d'appel
→ fournisseur téléphonique / API voix
→ agent vocal IA temps réel
→ outils CRM strictement limités au workspace
→ résumé et résultat d'appel.

Composants logiques à séparer :
- voiceConsentService : collecte, preuve, retrait et liste d'opposition ;
- voiceEligibilityService : horaires, pays, limites et règles de contact ;
- voiceCallProvider : interface interchangeable vers un fournisseur téléphonique ;
- voiceAgentService : dialogue temps réel et outils autorisés ;
- voiceCallLedger : coûts, durée, statut, crédits et idempotence ;
- voiceWebhookController : vérification des signatures, déduplication et événements ;
- voiceCallSummaryService : résumé et mise à jour CRM.

Aucun de ces composants n'est déclaré implémenté par la présente spécification.

## 5. Données à conserver

Pour chaque appel :
- workspaceId et prospectId ;
- numéro et pays au format international ;
- source et preuve du consentement, horodatage, version du texte et statut de retrait ;
- fuseau horaire, créneau demandé et politique appliquée ;
- fournisseur, identifiant externe, statut, durée et coût estimé/réel ;
- statut final : répondu, sans réponse, occupé, échec, transféré, rappel demandé, opposition ;
- résumé factuel et prochaine action ;
- identifiant d'idempotence et traces techniques minimales.

Ne pas enregistrer l'audio par défaut. Si l'enregistrement est activé ultérieurement, il faut une base légale appropriée, un consentement distinct lorsque requis, une annonce claire, une durée de conservation limitée et des contrôles d'accès stricts.

## 6. Sécurité et prévention des abus

- Appels sortants uniquement après consentement valide et vérifiable.
- Identification claire de l'entreprise et de la nature IA de l'agent.
- Option d'opposition simple et immédiate pendant l'appel.
- Liste d'opposition centralisée par workspace et respectée par tous les workflows.
- Limites de tentatives, de fréquence et d'horaires par pays/fuseau.
- Aucune décision sensible ou promesse commerciale non validée.
- Transfert vers un humain en cas de demande, d'incertitude ou de sujet sensible.
- Vérification des webhooks et des événements fournisseurs.
- Contrôle d'accès tenant-scoped, chiffrement des secrets et minimisation des données.
- Vérification des règles locales applicables dans chaque pays avant activation.
- Pas de clonage de voix ou d'imitation d'une personne sans autorisation explicite et vérifiable.

## 7. Budget et activation progressive

À budget initial nul :
- concevoir le CRM, les tâches de rappel, les préférences et le registre de consentement ;
- construire une simulation locale d'appel et un script de dialogue ;
- mesurer les durées et estimer les coûts sans lancer d'appel externe ;
- ne pas acheter de numéro, crédit téléphonique, minutes, service de synthèse vocale ou fournisseur temps réel.

L'appel réel exige un fournisseur de téléphonie, un moteur vocal temps réel, une disponibilité réseau, et souvent des frais par minute ou par usage. Le quota gratuit éventuel doit être vérifié selon pays, conditions et disponibilité ; ne pas supposer qu'il existe. L'activation de production est bloquée tant que le coût, les règles applicables et les paramètres du fournisseur ne sont pas validés et autorisés.

## 8. Critères de validation avant production

- Tests consentement accordé, absent, expiré et révoqué.
- Tests liste d'opposition et blocage de toute nouvelle tentative.
- Tests fuseaux horaires, jours/heures permis et limites de fréquence.
- Tests séparation entre deux workspaces.
- Tests webhooks falsifiés, dupliqués et rejoués.
- Tests panne fournisseur, coupure d'appel et absence de double facturation.
- Tests transfert humain et demande d'arrêt.
- Tests de coûts, plafonds, quotas et arrêt automatique.
- Revue juridique locale par pays cible.
- Tests de non-régression Coach José et des autres canaux.

## 9. Indicateurs CRM

Suivre au minimum : rappels demandés, appels autorisés, appels aboutis, prospects qualifiés, rendez-vous pris, transferts humains, refus, oppositions, durée moyenne et coût par résultat. Ne pas optimiser sur le seul volume d'appels ; respecter le consentement et la qualité du suivi.
