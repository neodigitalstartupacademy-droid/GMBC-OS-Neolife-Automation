# NEXORA — Rapport d'audit technique et plan de travail (Phase 1)

Date : 2026-11-29
Dépôt : `neodigitalstartupacademy-droid/GMBC-OS-Neolife-Automation`
Branches inspectées : `main`, `audit/gmbc-os-phase-1`, `audit/nexora-stabilisation`, `fix/nexora-security-foundation`
Auteur : Ingénieur logiciel senior Z.ai (mission NEXORA)

---

## 0. Méthode et vérifications réellement effectuées

Cet audit repose sur l'inspection intégrale des 4 branches (fichiers, commits, dépendances, configuration), la lecture des règles Firestore, de la configuration Vite, des fonctions serveur et des documents d'audit existants, **et sur une vérification expérimentale** : la branche candidate a été installée et compilée localement.

Vérifications expérimentales conduites sur `audit/gmbc-os-phase-1` :

| Vérification | Résultat |
| --- | --- |
| `npm ci` (dépendances verrouillées) | OK |
| `npm run lint` (`tsc --noEmit`) | 0 erreur |
| `npm run build` (Vite 6 production) | OK — 3 077 modules, 6,1 s, `dist/` généré |
| Clé Gemini dans le bundle `dist/` | **Absente** (aucune occurrence) |
| Clés/secrets dans le bundle | Seule la clé web Firebase (identifiant public par conception, protégée par les règles Firestore) |
| `googleAccessToken` encore référencé | **Oui** — `DashboardPage.tsx` lignes 155 et 165 (synchro Google Sheets cassée, voir §2) |
| Auth e-mail/mot de passe | **Absente** (Google uniquement) |
| PR ouvertes sur le dépôt | Aucune |

Aucune fonctionnalité n'a été testée en exécution réelle (pas d'environnement de déploiement dans le cadre de cet audit). Les statuts « opérationnelle » ci-dessous signifient donc : **code complet, compilé et typé sans erreur**.

---

## 1. État réel du projet et des branches

### 1.1 Vue d'ensemble

Le dépôt contient l'application **GMBC-OS** : un produit historique centré NeoLife (Coach José IA, catalogue santé/agriculture/revenus, gestion de prospects « leads », codes promo, parrainage), généré depuis AI Studio, déployé sur Firebase (Auth + Firestore + Storage), avec une intégration Gemini **historiquement côté navigateur**.

Pile technique (conforme au cahier des charges) : React 19, TypeScript 5.8, Vite 6, React Router 7, Firebase 12, `@google/genai` (déplacée côté serveur dans la branche recommandée), Recharts, Tailwind CSS 4, Lucide React, Motion.

### 1.2 Comparatif des branches

| Branche | Commits | Contenu réel | Sécurité | Verdict |
| --- | --- | --- | --- | --- |
| `main` (ebf5201) | 3 (avril–mai 2026) | GMBC-OS NeoLife complet | **Failles critiques actives** | Ne pas développer dessus |
| `audit/nexora-stabilisation` (ffc80ff9) | main + 14 (aujourd'hui) | Documentation d'audit (excellente) + adaptateur serveur OmniRoute | Code **non corrigé** (clé Gemini toujours dans le bundle) | Source documentaire à récupérer |
| `fix/nexora-security-foundation` (9217cf8e) | précédente + 3 | 1 durcissement de règles (lecture `admins` restreinte) + plan de remédiation | Code **non corrigé** | Source documentaire |
| `audit/gmbc-os-phase-1` (36d23143) | main + 27 (aujourd'hui) | **Corrections de sécurité réelles + identité NEXORA + fonctions serveur + règles durcies + types multi-espaces + CI** | Correcte sur l'essentiel, résidus à traiter | **Base de travail recommandée** |

### 1.3 Ce que la branche recommandée a déjà réalisé

`audit/gmbc-os-phase-1` contient, vérifiés par lecture directe du code :

- **Retrait de la clé Gemini du bundle navigateur** (`vite.config.ts` nettoyé, `geminiService.ts` côté client n'appelle plus Gemini directement).
- **Gateway IA serveur** au format Netlify Functions : `api/chat.ts` (public, bornes de validation, limitation de débit), `api/announcement.ts` (réservé administrateurs), `api/_lib/ai.ts` (Gemini primaire + repli OmniRoute optionnel compatible OpenAI), `api/_lib/verify-admin.ts` (vérification du jeton Firebase + document `admins/{uid}` via API REST, sans SDK Admin lourd).
- **Les deux usages IA du client passent par le serveur** : `ChatPage` → `/api/chat`, `AdminPage` → `/api/announcement` (vérifié dans le code).
- **Règles Firestore durcies** : lecture d'un profil limitée à son propriétaire ou à un admin, suppression du champ `googleAccessToken`, validation à l'écriture des produits/promos, annuaire public minimal `referralCodes` (carte de parrainage non sensible), lecture `admins` limitée au marqueur personnel, refus explicite par défaut (default deny).
- **Autorisation admin fiable** : `ProtectedRoute` vérifie `admins/{uid}` dans Firestore (plus d'e-mail codé en dur).
- **Identité NEXORA** : nouvelle page d'accueil universelle sur `/`, ancienne page GMBC préservée sur `/legacy` ; `index.html` mis à jour ; navigation clarifiant le module historique.
- **Modèle de domaine multi-espaces** (`src/types/nexora.ts`) : Workspace, Membership (owner/admin/editor/viewer), Assistant, KnowledgeSource, Offer (produits physiques/numériques/livres/formations/services/abonnements), Contact, Conversation, Message, Automation, Subscription — + spécification de sécurité multi-tenant détaillée (`NEXORA_SECURITY_MODEL.md`).
- **CI GitHub Actions** (lint + build) — limitée à cette seule branche pour l'instant.

Aucun travail n'a été supprimé ; `main` n'a pas été modifiée ; les branches ne sont pas fusionnées entre elles.

---

## 2. Rapport demandé en 5 catégories

### 2.1 Fonctionnalités opérationnelles (code complet, compilation et typage validés)

1. **Chaîne de build complète** React 19 + TypeScript + Vite 6 + Tailwind 4 (vérifiée expérimentalement).
2. **Routage SPA** : `/` (accueil NEXORA), `/legacy` (GMBC-OS), `/chat`, `/catalog`, `/login`, `/dashboard`, `/profile`, `/admin`.
3. **Authentification Google** (Firebase Auth, popup) + création automatique du profil utilisateur et de la carte de parrainage publique.
4. **Chat public Coach José** avec tunnel de conversion prospects (création de leads anonyme, conservée volontairement) — désormais routé vers la gateway serveur.
5. **Page d'accueil NEXORA universelle** (positionnement SaaS, mention explicite que Coach José reste une application distincte).
6. **Tableau de bord distributeur** : statistiques prospects, suivi, mise à jour des statuts/notes.
7. **Interface d'administration GMBC** : gestion utilisateurs, prospects, produits, promos, annonces (+ génération d'annonces par IA désormais protégée).
8. **Catalogue produits + promotions** en lecture publique.
9. **Notifications in-app** et **sélecteur de langue** (fr/en/es/pt avec détection navigateur + IP).
10. **Synthèse vocale navigateur** (TTS).
11. **Gateway IA serveur prête pour Netlify Functions** (code complet, non encore déployée ni testée en exécution).
12. **CI GitHub Actions** (installation verrouillée, lint, build).

### 2.2 Fonctionnalités présentes mais incomplètes

1. **Gateway IA serveur** : le code est prêt mais **non routable sur Netlify tant que `netlify.toml` n'existe pas** (fourni dans cette livraison) et non testée en exécution (nécessite `GEMINI_API_KEY` côté serveur uniquement).
2. **Règles Firestore durcies** : présentes dans le dépôt mais **non déployées** (aucun `firebase.json`, aucun pipeline) et sans tests d'émulateur. Le déploiement reste une action manuelle à effectuer (voir §6).
3. **Modèle multi-espaces NEXORA** : types TypeScript et spécification de sécurité complets, mais **aucune interface, aucune collection, aucune règle** associée — purement préparatoire.
4. **Synchronisation Google Sheets** : **cassée sur la branche recommandée** (régression assumée) — `LoginPage` ne collecte plus le jeton OAuth (correction de sécurité légitime) mais `DashboardPage` (lignes 155 et 165) attend toujours `users/{uid}.googleAccessToken`, champ désormais interdit par les règles. À reconstruire via un relais serveur (mission D9).
5. **Essai gratuit** : `subscription.ts` traite tout statut `trial` comme actif **sans date de fin** — aucune expiration, contraire aux règles de gestion NEXORA (essai de 7 jours).
6. **Internationalisation** : mécanisme présent mais ~11 clés de traduction, exclusivement liées à l'offre NeoLife historique ; la couverture FR/EN/ES exigée pour NEXORA reste à construire.
7. **Métadonnées** : `metadata.json` décrit toujours GMBC-OS « MLM » ; `package.json` s'appelle `react-example` ; le README est encore le modèle AI Studio.
8. **Dépendances inutilisées** : `express`, `dotenv`, `tsx`, `autoprefixer`, `@types/express` (à retirer avec précaution après vérification des usages).

### 2.3 Problèmes techniques

1. **Absence de `netlify.toml`** (avant cette livraison) : routes React en 404 au rafraîchissement (pas de repli SPA) et fonctions `/api/*` non routées. → Corrigé dans cette livraison.
2. **CI limitée à une seule branche** (`audit/gmbc-os-phase-1`). L'extension à `nexora/development` est bloquée par une protection GitHub : une application GitHub ne peut pas modifier les fichiers `.github/workflows/*` sans la permission dédiée `workflows`. Ajout manuel d'une ligne requis (voir §6) ; en attendant, la validation de n'importe quelle branche reste déclenchable manuellement via `workflow_dispatch` (onglet Actions → « NEXORA branch validation » → Run workflow).
3. **Aucun test automatisé** : pas de tests unitaires, pas de tests de règles Firestore (émulateur), pas de tests de parcours (chat public, admin, isolation multi-tenant).
4. **Bundle monolithique de 1,55 Mo** (gzip 420 Ko) sans découpage de code — à optimiser en phase 8.
5. **Base Firestore non par défaut** (`ai-studio-99f1bf64-caaf-48fd-8c0c-60553e755617`) : doit être explicitement préservée dans toute configuration serveur (déjà correctement gérée dans `verify-admin.ts` avec valeurs par défaut).
6. **Limitation de débit en mémoire** de `api/chat.ts` : efficace par instance serverless uniquement — insuffisant en production multi-instance (reconnu dans le code lui-même) ; le rate limiting de l'hébergeur et/ou App Check seront nécessaires.
7. **Détection de langue par service tiers** (`ipapi.co`, timeout 3 s, échec silencieux) : dépendance externe et point de confidentialité à revoir.
8. **Pas de procédure documentée** de purge des jetons `googleAccessToken` existants dans les documents Firestore ni de migration des essais (ajout de `trialEndsAt`).
9. **Clés traduisibles et navigation** encore centrées sur l'offre NeoLife pour la partie héritée (acceptable : la page `/legacy` doit continuer de fonctionner sans régression).

### 2.4 Risques de sécurité

**Risques actifs sur `main`, `audit/nexora-stabilisation` et `fix/nexora-security-foundation`** (hérités de `main`, code identique) :

| # | Risque | Gravité | Corrigé sur la base recommandée ? |
| --- | --- | --- | --- |
| S1 | Clé Gemini injectée dans le bundle navigateur (`define` Vite) | Critique | Oui |
| S2 | Jeton Google OAuth stocké dans `users/{uid}` et lisible par tout utilisateur authentifié | Critique | Oui (collecte supprimée + champ interdit) |
| S3 | Autorisation admin par e-mail codé en dur côté navigateur | Élevée | Oui (`admins/{uid}` + vérification serveur) |
| S4 | Lecture de la collection `admins` par tout utilisateur connecté | Élevée | Oui |
| S5 | Liste `users` autorisée via un correctif approximatif (`referralCode == request.query.limit`) | Élevée | Oui (liste réservée aux admins) |
| S6 | Essai gratuit jamais expirant | Moyenne | Non (à corriger en phase 3) |
| S7 | Création anonyme de leads sans protection anti-abus robuste | Moyenne | Partiellement (documenté, à durcir) |

**Risques résiduels sur la base recommandée** :

1. **Rotation de la clé Gemini** : la clé actuelle doit être considérée comme potentiellement exposée (elle était injectée dans les builds précédents de l'application AI Studio). À faire tourner dans la console Google AI Studio, puis configurer **uniquement** dans les variables d'environnement Netlify. Aucun secret n'est présent dans l'historique Git du dépôt (vérifié) — seule la clé web Firebase (publique par conception) y figure.
2. **`/api/chat` sans restriction d'origine ni App Check** : n'importe quel site peut consommer le quota Gemini ; la limitation de débit en mémoire n'atténue que partiellement. À traiter en phase 2 (App Check ou restriction d'origine via `APP_ORIGIN` déjà prévu dans `.env.example`).
3. **Purge des jetons OAuth historiques** : les jetons `googleAccessToken` déjà écrits dans Firestore doivent être supprimés des documents existants (ils ne sont plus accessibles par les règles, mais doivent être purgés des données).
4. **Authentification Google uniquement** : l'inscription e-mail/mot de passe, la réinitialisation et la vérification d'e-mail exigées par NEXORA restent à construire (elles réduiront aussi la dépendance au fournisseur d'identité unique).
5. **Amorçage admin** : les règles interdisent l'écriture dans `admins` (`write: if false`) — la création du premier document admin est une opération manuelle en console (voulu, mais à documenter dans le runbook de déploiement).

### 2.5 Fonctionnalités manquantes pour NEXORA (gap analysis vs cahier des charges D1–D13)

| Module exigé | État actuel | Écart |
| --- | --- | --- |
| D1 Gestion des utilisateurs SaaS | Auth Google + profils individuels | Organisations, rôles/permissions, collaborateurs, tableaux individuels : **types uniquement** |
| D2 Tableau de bord NEXORA | Tableau de bord « distributeur » GMBC (prospects) | CA, commandes, clients, boutiques, produits, activité IA, conversations, stats réelles : **inexistant** |
| D3 Constructeur de chatbots | Coach José unique, instructions fixes | Création/config par utilisateur, personnalité, langue, documents, FAQ, test, publication, lien partageable, widget : **inexistant** |
| D4 IA multi-fournisseurs | Gateway Gemini + repli OmniRoute | Architecture extensible amorcée ; à consolider ( quotas, journal d'usage) |
| D5 Boutiques/produits/commandes | Catalogue NeoLife global en lecture seule | Boutiques par utilisateur, produits numériques/livres/formations/services/abonnements, prix, promotions, stocks, panier, commandes, historique : **inexistant** |
| D6 Pages de vente | Aucun | Constructeur no-code, modèles, témoignages, formulaires, liens de paiement : **inexistant** |
| D7 CRM | Leads NeoLife simples | Contacts, segmentation, rappels, historique complet : **inexistant** |
| D8 Automatisations | Aucun | Déclencheurs, actions, historique d'exécutions, gestion d'erreurs : **inexistant** |
| D9 Intégrations | Google Sheets (cassé), OmniRoute (serveur) | Architecture extensible, webhooks, messagerie : **à construire** |
| D10 Paiements | Aucun | Maketou/Chariow + prestataire propre à chaque boutique + vérification serveur : **inexistant** |
| D11 Abonnements | Types + document de plans (branche stabilisation) | Offres Gratuit/Essentiel/Professionnel/Business, essais, quotas, renouvellements, contrôles serveur : **inexistant** |
| D12 Administration générale | Page admin GMBC (utilisateurs/leads/produits/promos/annonces) | Gestion organisations, abonnements, quotas, statistiques, erreurs : **partiel** |
| D13 Interface multilingue | Coquille NEXORA + i18n 4 langues (11 clés, contenu NeoLife) | Navigation cible complète (12 entrées), FR/EN/ES généralisés : **partiel** |

---

## 3. Décision : branche de base et branche de travail

- **Base de travail retenue : `audit/gmbc-os-phase-1`** — seule branche portant des corrections de sécurité réelles et l'identité NEXORA, dont le build est vérifié (compilation + typage + bundle sans secret).
- **Branche dédiée créée : `nexora/development`** (depuis `audit/gmbc-os-phase-1`), qui devient la branche de développement NEXORA. `main` n'est modifiée ni directement ni par fusion.
- **Récupérations futures prévues (sans fusion automatique)** : documents de `audit/nexora-stabilisation` (`NEXORA_EXECUTION_AUDIT.md`, `docs/NEXORA_TIERED_SUBSCRIPTIONS.md`, `server/services/omniRouteClient.ts`, etc.) par cherry-pick ciblé, et le durcissement `admins` de `fix/nexora-security-foundation` (déjà couvert par les règles de la base retenue).
- Les branches d'audit existantes sont conservées intactes.

---

## 4. Plan de travail (aligné sur les phases H du mandat)

**Phase 1 — Audit et stabilisation (en cours, cette livraison)**
- Audit complet des 4 branches + vérification expérimentale du build. ✔
- Création de `nexora/development`. ✔
- `netlify.toml` (repli SPA + routage `/api/*` + fonctions `api/`). ✔
- Élargissement de la CI à `nexora/development` : action manuelle à une ligne requise (voir §6), l'automatisation étant bloquée par la permission `workflows` de l'application GitHub.
- Suite à faire : purge des `googleAccessToken` dans Firestore, rotation de la clé Gemini, déploiement manuel initial des règles durcies + tests d'émulateur, README NEXORA.

**Phase 2 — Sécurité et architecture multi-organisations**
- Règles Firestore multi-workspaces selon `NEXORA_SECURITY_MODEL.md` (collections `nexora*`, adhésions, `getAfter()` pour création atomique, filtres `workspaceId` obligatoires).
- App Check ou restriction d'origine sur `/api/*` ; rate limiting partagé (table d'usage Firestore).
- Tests d'émulateur de toutes les règles (isolation entre espaces incluse).

**Phase 3 — Comptes, rôles et abonnements**
- Inscription e-mail/mot de passe + réinitialisation + vérification ; essai 7 jours avec `trialEndsAt` serveur ; plans Gratuit/Essentiel/Professionnel/Business (5 000 / 12 000 / 25 000 FCFA/mois, à confirmer) ; quotas (assistants, boutiques, consommation IA, stockage, collaborateurs) contrôlés côté serveur.

**Phase 4 — Boutiques, produits et commandes**
- Boutiques multiples par organisation ; types d'offres D5 ; catalogue/catégories/fiches/images/prix/promotions/stocks ; panier, commandes, historique.

**Phase 5 — Constructeur de chatbots et bases de connaissances**
- Création d'assistants sans code (nom, personnalité, instructions, langue) ; documents/FAQ/base de connaissances ; test, publication, lien partageable, widget intégrable.

**Phase 6 — CRM et automatisations**
- CRM universel (prospects, clients, segmentation, statuts, rappels, historique) ; moteur d'automatisations (déclencheurs, actions, historique, erreurs).

**Phase 7 — Paiements et intégrations**
- Abonnements NEXORA (Maketou/Chariow à étudier et tester réellement) ; prestataire propre à chaque boutique sans commission au lancement ; vérification serveur des transactions ; Google Sheets reconstruit via relais serveur ; webhooks.

**Phase 8 — Tests, optimisation et déploiement Netlify**
- Tests d'isolation multi-tenant, non-régression Coach José/`/legacy`, découpage du bundle (1,55 Mo), préchargement des langues, déploiement production sur Netlify après validation.

---

## 5. Prérequis Netlify (déploiement future)

1. **Connexion du dépôt dans Netlify** — action du propriétaire du compte (aucun accès Netlify n'est disponible côté Z.ai ; aucun projet Vercel ne doit être créé pour NEXORA).
2. **Configuration de build** (fournie par le `netlify.toml` livré) : commande `npm run build`, répertoire de publication `dist`, répertoire de fonctions `api`, bundler `esbuild`, Node 22.
3. **Redirections** (fournies) : `/api/*` → `/.netlify/functions/:splat` (fonctions), `/*` → `/index.html` (repli SPA React Router). L'ordre est important : `/api/*` d'abord.
4. **Branches Netlify** : production = `main` (uniquement après validation finale), branche de déploiement continu = `nexora/development`, Deploy Previews sur les pull requests. Aucun déploiement de production sans validation explicite.
5. **Variables d'environnement Netlify** (jamais dans GitHub, jamais de préfixe `VITE_`) :

   | Variable | Obligatoire | Rôle |
   | --- | --- | --- |
   | `GEMINI_API_KEY` | Oui (pour l'IA) | Clé **recréée/tournée** après retrait du bundle — à configurer uniquement dans Netlify |
   | `FIREBASE_API_KEY` | Oui (annonces admin) | Clé web du projet (celle de `firebase-applet-config.json`) |
   | `FIREBASE_PROJECT_ID` | Non (valeur par défaut incluse) | `project-ebe0f114-d5a2-4605-afb` |
   | `FIRESTORE_DATABASE_ID` | Non (valeur par défaut incluse) | `ai-studio-99f1bf64-caaf-48fd-8c0c-60553e755617` |
   | `GEMINI_MODEL` | Non | Modèle par défaut si l'on veut le changer |
   | `OMNIROUTE_BASE_URL` / `OMNIROUTE_API_KEY` / `OMNIROUTE_MODEL` | Non (désactivées) | Repli IA optionnel — laisser vides tant que non testé |
   | `AI_GATEWAY_ENABLED` | Non (`false`) | Désactive la gateway payante par défaut |

6. **Actions Firebase manuelles préalables** (runbook) :
   - Déployer les règles `firestore.rules` durcies (console Firebase ou CLI `firebase deploy --only firestore:rules`) — aucun pipeline n'existe encore.
   - Créer manuellement le document `admins/{uid}` du compte propriétaire (l'écriture est interdite par les règles, c'est voulu).
   - Purger les champs `googleAccessToken` des documents `users` existants.
   - Vérifier que le fournisseur Google est actif dans Firebase Authentication.
7. **Vérification avant tout déploiement de production** : build CI vert, fonctions testées en preview avec `GEMINI_API_KEY` configurée, parcours chat public + connexion + admin vérifiés sans régression.

---

## 6. Actions réalisées dans cette livraison (Phase 1)

1. Audit intégral des 4 branches avec vérification expérimentale (installation, typage, build, inspection du bundle).
2. Création de la branche **`nexora/development`** depuis `audit/gmbc-os-phase-1` (recommandée comme base : corrections de sécurité réelles, identité NEXORA, build vérifié).
3. Commit de ce rapport d'audit sur la branche.
4. Commit de **`netlify.toml`** (préparation du déploiement Netlify : repli SPA, routage des fonctions, Node 22, `esbuild`) — sans déclencher aucun déploiement.
5. **Extension de la CI non réalisable par automatisation** : la protection GitHub des fichiers de workflow interdit à l'application de modifier `.github/workflows/*`. Action manuelle à une ligne : sur la branche `nexora/development`, ajouter `- nexora/development` sous `on.push.branches` dans `.github/workflows/nexora-validation.yml` (édition directe dans l'interface GitHub). En attendant, la validation de toute branche reste déclenchable manuellement via `workflow_dispatch`.
6. Aucune modification de `main`, aucune fusion, aucune suppression de travail existant.
