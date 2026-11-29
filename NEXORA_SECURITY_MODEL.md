# NEXORA — modèle de sécurité multi-espace

Statut : spécification préparatoire. Ce document ne modifie pas les règles Firestore et n'active aucune collection.

## Objectif

Chaque entreprise possède un espace de travail indépendant. Toutes les ressources privées sont rattachées à un `workspaceId`. Un membre ne peut lire ou modifier que les ressources des espaces auxquels il appartient, selon son rôle.

NEXORA ne doit jamais utiliser le rôle historique `users/{uid}.role` comme preuve d'accès à un espace de travail. Les droits NEXORA sont portés par une adhésion explicite.

## Collections proposées

| Chemin | Données | Accès prévu |
| --- | --- | --- |
| `nexoraWorkspaces/{workspaceId}` | identité, slug, propriétaire, statut, langue, dates | membres de l'espace |
| `nexoraMemberships/{workspaceId}_{uid}` | workspaceId, userId, rôle, dates | membre concerné et administrateurs de l'espace |
| `nexoraAssistants/{assistantId}` | configuration de l'assistant, workspaceId, statut | membres autorisés |
| `nexoraKnowledgeSources/{sourceId}` | métadonnées de documents et sources, workspaceId | membres autorisés ; contenu servi par API contrôlée |
| `nexoraOffers/{offerId}` | produits, livres, services, cours, prix, publication | membres ; lecture publique limitée via API |
| `nexoraContacts/{contactId}` | prospects et clients | membres autorisés |
| `nexoraConversations/{conversationId}` | assistant, canal, contact, workspaceId | membres autorisés |
| `nexoraMessages/{messageId}` | messages et conversation, workspaceId | membres autorisés ; accès public via API de conversation |
| `nexoraAutomations/{automationId}` | déclencheurs et actions | propriétaires et administrateurs ; exécution serveur |
| `nexoraSubscriptions/{workspaceId}` | offre, état, période, références fournisseur | lecture limitée au propriétaire ; écriture serveur uniquement |

Les identifiants de documents ne sont pas des mécanismes d'autorisation. Chaque lecture et chaque écriture doivent vérifier l'appartenance au workspace.

## Rôles

- `owner` : contrôle complet de l'espace et de ses membres.
- `admin` : gestion opérationnelle, assistants, contenus et membres hors transfert de propriété.
- `editor` : création et modification des assistants, offres, contacts et conversations.
- `viewer` : lecture seule.

Les rôles et les identifiants d'espace ne sont jamais acceptés aveuglément depuis le navigateur.

## Création atomique d'un espace

1. L'utilisateur est authentifié par Firebase Authentication.
2. Le client génère un identifiant d'espace aléatoire.
3. Une seule transaction/batch crée le document workspace et l'adhésion initiale `owner`.
4. Les règles doivent utiliser `getAfter()` pour exiger que les deux documents existent dans le même commit et que leurs `userId`, `workspaceId` et `ownerUserId` correspondent.
5. Une création partielle (workspace sans owner, ou adhésion sans workspace) doit être refusée.
6. Le client ne peut jamais créer une adhésion `admin`, `editor` ou `viewer` pour un autre utilisateur.

## Invitations et administration des membres

Les invitations, changements de rôle, révocations et transferts de propriété passent par une fonction serveur authentifiée. Elle vérifie l'identité du demandeur, son adhésion active et son rôle, valide l'invitation, puis écrit les changements. Les clients ne peuvent pas modifier directement leur propre rôle ni promouvoir un autre compte.

## Règles d'accès par ressource

Pour chaque document privé :
- lecture : membre actif du workspace ;
- création : membre avec rôle autorisé et `workspaceId` cohérent ;
- mise à jour : le `workspaceId` ne peut pas changer et les champs sensibles sont protégés ;
- suppression : propriétaire ou administrateur, selon la ressource ;
- abonnement, paiements, droits et journaux sensibles : écriture serveur uniquement.

Les requêtes de liste doivent inclure un filtre `workspaceId == currentWorkspaceId`. Les règles Firestore ne filtrent pas automatiquement les résultats : une requête qui pourrait retourner des documents d'autres espaces doit échouer.

## Chatbot public

Un visiteur public ne reçoit jamais un accès Firestore direct aux espaces, aux membres, aux documents de connaissance ou aux conversations internes. Le chatbot public passe par une API qui :
- résout uniquement un assistant publié ;
- ne charge que les sources rattachées à cet assistant et au même workspace ;
- applique une limitation de débit et des limites de taille ;
- ne retourne jamais les instructions système privées, les documents bruts, les secrets ou les données d'autres clients ;
- écrit les conversations avec une identité de canal contrôlée côté serveur.

## Données historiques

Les collections historiques `users`, `leads`, `announcements`, `products`, `promos`, `referralCodes` et `admins` restent séparées. Aucun transfert automatique vers NEXORA n'est prévu. Coach José demeure une application spécialisée distincte.

## Tests obligatoires avant activation

- utilisateur anonyme : refus de toute lecture/écriture privée ;
- utilisateur authentifié sans adhésion : refus ;
- membre d'un workspace A : accès autorisé à A et refusé à B ;
- viewer : lecture autorisée, écriture refusée ;
- editor : accès aux ressources éditoriales, gestion des rôles refusée ;
- admin : gestion de l'espace autorisée, transfert de propriété refusé ;
- owner : contrôle de son espace autorisé ;
- création workspace sans adhésion owner dans le même batch : refus ;
- adhésion owner sans workspace correspondant : refus ;
- falsification de `workspaceId`, `userId`, `ownerUserId` ou rôle : refus ;
- mutation de `workspaceId` après création : refus ;
- accès public à un assistant brouillon ou aux données internes : refus ;
- aucune régression sur les règles des collections historiques.

## Condition de mise en service

Ne pas déployer les nouvelles règles ni écrire dans les collections NEXORA tant que les règles Firestore, les fonctions serveur et les tests d'émulateur correspondants ne sont pas disponibles et validés. La présence de types TypeScript ou d'une interface ne constitue pas une sécurité.
