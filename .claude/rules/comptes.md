---
paths:
  - "src/lib/supabase.ts"
  - "src/lib/aidesProfesseur.ts"
  - "src/lib/nouveautes.ts"
  - "src/lib/compte*"
  - "src/lib/coffre*"
  - "src/lib/questionsFigees*"
  - "src/lib/documentConception*"
  - "scripts/verif-panneau-eval/**"
  - "src/components/compte/**"
  - "src/routes/{Connexion,Inscription,Profil,Coffre,Admin,MotDePasse,Evaluation,Carnet,Exercice,ChapterExercice,Partage,Espace,Preparer}*"
  - "src/lib/espaceProfesseur.ts"
  - "src/lib/annonceClasse.ts"
  - "src/lib/partage*"
  - "src/lib/carnet*"
  - "src/lib/horaire.ts"
  - "src/lib/repartitionProcessus.ts"
  - "src/components/admin/conception/ReglageRepartition.tsx"
  - "src/lib/calendrierFwb.ts"
  - "src/lib/agenda*"
  - "src/components/carnet/**"
  - "src/routes/ClassePage.tsx"
  - "src/lib/pageClasse*"
  - "src/lib/ordreChapitres.ts"
  - "src/lib/ordrePoints*"
  - "src/lib/logoEcole.ts"
  - "src/lib/logoImage.ts"
  - "src/lib/premiersPas.ts"
  - "src/components/eleve/classe.css"
  - "src/lib/evaluationAnnoncee.ts"
  - "src/components/eleve/BlocEvaluation.tsx"
  - "src/components/eleve/blocEvaluation.css"
  - "scripts/verif-espace/**"
  - "src/lib/nouvelleAnnee*"
  - "scripts/verif-nouvelle-annee/**"
  - "supabase/**"
  - ".env*"
---

# Comptes professeurs (Supabase) — phase 1

Seul backend du site : **Supabase** (Postgres + Auth + Row Level Security), projet `qklnpxofjsxyubdyyrgl`
(région Europe, offre gratuite). Cours, générateurs ET feuilles d'exercices restent PUBLICS (décision de
l'utilisateur, après mise en service : ses élèves préparent leurs évaluations avec les feuilles
d'exercices) ; seuls le panneau des évaluations / examens (`/evaluation`), le coffre, le profil et
l'administration sont derrière la connexion.
Aucune donnée d'élève. Phase 2 (faite, section « Phase 2 » en fin de fichier) : carnet de matière vue (`/carnet`),
puis son horaire de la semaine (`0003_horaire.sql`, sous-section « Horaire de la semaine ») et l'heure
zéro (`0004_heure_zero.sql`, même sous-section), puis l'agenda d'une période (sous-section « Agenda d'une
période », sans migration), puis l'agenda : événements, périodes du bulletin et heures effectives
(`0006_agenda.sql`, sous-section « Événements et bulletin »), puis devoirs, évaluations et texte en rubriques
pour l'agenda scolaire (`0007_devoirs_evaluations.sql`, sous-section « Devoirs, évaluations et texte en rubriques »), puis
les générateurs choisis dans l'annonce d'une évaluation (`0008_evaluation_generateurs.sql`, sous-section « Générateurs de
l'évaluation annoncée »). Répartition d'EXAMEN Connaître / Appliquer / Transférer (« Préparer
l'examen ») mémorisée dans le profil : `0005_repartition.sql` (section « Répartition mémorisée » en fin
de fichier).
Partage d'un enregistrement du coffre avec un collègue par un lien : `0009_partages_plans.sql` (section « Partage
entre collègues » après « Page « Mon coffre » refondue »). Plus tard (pas fait) : envoi direct par adresse, partage du carnet.
Page de classe à code pour les élèves SANS compte (`/classe`), publiée depuis le carnet : `0010_page_classe.sql` (section
« Page de classe » en fin de fichier). « Mon ordre des chapitres » du professeur (et plus jamais le numéro du site sur ce que
voient les élèves) : `0011_ordre_chapitres.sql` (section « Mon ordre des chapitres (0011) » en fin de fichier). Logo FACULTATIF de
chaque école sur les documents : `0012_logo_ecole.sql` (section « Premiers pas et logo de l'école » en fin de fichier).
Compétences évaluées d'une évaluation annoncée (facultatif) : `0013_evaluation_competences.sql` (section « Évaluations et
devoirs annoncés : contenu précisé, fiche, modification, suppression » en fin de fichier).
« Pas encore compris » signalés SANS NOM par les élèves, option par classe désactivée d'office : `0014_pas_compris.sql` (section
« « Pas encore compris » : l'option du professeur (0014) » en fin de fichier) ; le PASSAGE désigné par l'élève (rang + type du
bloc, facultatif) : `0015_pas_compris_passage.sql` (section « Le passage désigné (0015) » juste après) ; la QUESTION de l'élève
(case « Joindre ma question », facultative, 200 caractères, supprimable par le professeur) : `0016_pas_compris_question.sql`
(section « La question de l'élève (0016) » juste après) ; PLUSIEURS passages par point, l'élève compté une fois (lot aléatoire
par point et par appareil) : `0017_pas_compris_plusieurs_passages.sql` (section « Plusieurs passages par point (0017) » juste
après).
« Copie figée des questions » d'un enregistrement du coffre (texte exact des documents, vu et imprimé depuis la fiche, jamais
partagé) : `0019_questions_figees.sql` (section « Copie figée des questions » en fin de fichier).
Annotations de projection PAR CLASSE gardées dans le compte, « Cours projetés » publiés sur la page de classe (lecture seule +
PDF stocké) et toutes les séances de l'année sur la page de classe : `0020_annotations_projection.sql` (section « Annotations de
projection par classe, cours projetés et séances de l'année (0020) » en fin de fichier).
Document en cours du panneau (nom, classe, date, « Reprendre » / récents), document RATTACHÉ à une évaluation annoncée (clé
`plans.contenu.rattachement`, sans migration), versions d'un document (10 au plus, « Revenir à cette version ») et version de
rattrapage : `0021_versions_documents.sql` (section « Document en cours, rattachement au carnet et versions (0021) » en fin de
fichier).
« Mon ordre des chapitres » appliqué au SITE (professeur connecté et élève qui a le code de sa classe : ordre + numéros du
professeur), ordre publié avec la page de classe : `0022_ordre_page_classe.sql` (section « Votre ordre + vos numéros sur le
site (0022) » juste après « Mon ordre des chapitres (0011) »).
« Mon ordre des points » (ordre et masquage des points d'un chapitre par le professeur, points RENUMÉROTÉS dans son ordre depuis
le 12/12/2026 ; projection, page
du chapitre pour lui et pour l'élève qui a le code de sa classe, outils du carnet) : `0023_ordre_points.sql` (section « Mon ordre
des points (0023) » juste après « Votre ordre + vos numéros sur le site (0022) »).
« Passer à la nouvelle année scolaire » (classes archivées, consultables en lecture seule dans « Années précédentes » ; nouvelles
classes qui reprennent les annotations de projection d'une ancienne classe du même niveau ; horaire de la semaine remis à zéro) :
`0024_nouvelle_annee.sql` (section « Nouvelle année scolaire (0024) » en fin de fichier).
« Exercices en ligne » : mode des générateurs (« Pas à pas » ⁄ « Énoncé complet ») montré d'office aux élèves qui ont le code
de la classe, FACULTATIF : `0026_mode_exercices_page_classe.sql` (section « Exercices en ligne : mode des générateurs de la
classe (0026) » en fin de fichier).
Nom des documents enregistrés (« numéro – classe – titre », distinct du titre imprimé), tri et filtre par classe de Mes
documents : sans migration ; format du nom réglable dans « Mon profil » : `0025_nom_documents.sql` FACULTATIVE (section « Nom
des documents, tri et filtre par classe » en fin de fichier).

## Décisions de l'utilisateur

- Inscription UNIQUEMENT avec un code d'invitation généré par l'administrateur (l'utilisateur).
- Identifiant = e-mail + mot de passe ; « mot de passe oublié » par e-mail (flux Supabase).
- Profil : nom affiché sur les copies + une ou plusieurs écoles (nom, adresse), une par défaut.
- Panneau : école par défaut pré-remplie, liste déroulante s'il y en a plusieurs ; elle alimente le
  cartouche (surtitre, adresse), la copie Word et l'examen ; le nom du professeur vient du profil.
- Coffre : les `PlanDocument` (JSON tel quel) sont stockés dans le compte ; import en un clic des
  enregistrements du navigateur (`evaluationLocal.ts::lirePlansEnregistres`, clé
  `math-belgium-evaluations-enregistrees` ; ils ne sont pas effacés).
- `/admin` : générer des codes (usage unique, expiration, note), révoquer, voir qui les a utilisés,
  lister les professeurs, désactiver / réactiver.
- Espace professeur : vouvoiement partout (décision du 01/12/2026) ; côté élève : tutoiement. Tout texte que
  voit le professeur (`/espace`, `/carnet/**`, `/espace/preparer`, `/coffre`, `/partage`, `/profil`, `/admin`,
  connexion / inscription / mot de passe, panneaux `/evaluation` et `/exercice`, projection côté professeur :
  lanceur, barres, vue à deux écrans, outils, enregistrement, participation) dit « vous » / « Choisissez ».
  Restent au tutoiement les textes destinés aux élèves même vus depuis l'espace : diapos (« Teste-toi »,
  « Scanne pour t'entraîner »), consigne projetée de la page des élèves, aperçu « Publié par ton professeur »,
  « Pour t'entraîner » du texte copié pour les élèves, exemples de consignes papier (« Écris au stylo… »),
  « Tu es élève ? » de la page de connexion. Messages SQL des migrations (`raise exception`) : les trois qui tutoyaient (0001 `admin_definir_actif`, 0009
  `partages_plans_avant_insertion`, 0010 `nouveau_code_classe`) sont passés au vouvoiement par 0018 (fonctions recréées).

## Configuration

- `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (clé **publishable** `sb_publishable_…`, nouveau nom de
  la clé « anon » ; acceptée par supabase-js 2.118 — vérifié contre le vrai projet : requêtes reçues,
  erreurs PGRST et non 401). Valeurs PUBLIQUES versionnées dans **`.env.production`** (lu par Vite au
  build de production — GitHub Actions pour Cloudflare depuis le 13/12/2026 — : aucun secret à régler). `.env.example` sans valeurs ; `.env.local` (non
  suivi) pour le développement. **Jamais** de clé `service_role` / `sb_secret_…` dans le dépôt ni le
  client : toute la sécurité vient du RLS.
- Sans ces variables (`npm run dev`, ou build sans `.env.production`) : `supabaseConfigure()` faux →
  en-tête inchangé (aucun lien de compte), pages réservées « Connexion indisponible (configuration
  manquante) », `/admin` garde l'ancien mot de passe `lib/adminAuth.ts` + le panneau des évaluations.
- `@supabase/supabase-js` version EXACTE (2.118.0), chargé par `import()` dynamique : jamais dans le
  paquet principal ; une page de cours ne le télécharge que si une session est stockée
  (`localStorage['math-belgium-auth']`, `jetonStockePresent`) ou si l'URL porte des jetons d'e-mail.

## Schéma (`supabase/migrations/0001_comptes.sql`, UN fichier collable dans l'éditeur SQL)

| Table | Colonnes | RLS |
| --- | --- | --- |
| `profils` | `id` (= `auth.users.id`, cascade), `nom_affiche`, `est_admin` (faux), `actif` (vrai), dates ; + `repartition` jsonb (0005) | lecture : le sien (même désactivé) ou admin ; modification : `nom_affiche` (et `repartition` depuis 0005) SEULS (droits de colonne), le sien, actif ; pas d'insert/delete client |
| `ecoles` | `proprietaire` (défaut `auth.uid()`), `nom`, `adresse`, `par_defaut` (index unique partiel : une par professeur) | les siennes, compte actif |
| `invitations` | `code` (A–Z0–9, unique), `cree_par`, `expire_le`, `note`, `utilise_par`, `utilise_par_email`, `utilise_le`, `revoque` | lecture admin ; écriture par les fonctions seulement |
| `plans` | `proprietaire`, `type` (`exercice`/`evaluation`/`examen`/`remediation`), `titre`, `contenu` jsonb (objet, ≤ 2 Mo), dates | les siens, compte actif |

`anon` n'a AUCUN droit sur les tables. Compte désactivé (`actif = false`) : plus rien (lecture
comprise) sauf son propre profil (pour afficher « Compte désactivé »). L'admin NE voit PAS les plans ni
les écoles des professeurs. Toutes les fonctions SECURITY DEFINER ont `set search_path = ''`.

**Inscription** : `signUp({ email, password, options: { data: { code_invitation, nom_affiche },
emailRedirectTo } })` → déclencheur `inscription_par_invitation` (after insert on `auth.users`) : code
absent / inconnu / révoqué / utilisé / expiré → exception → l'insertion est annulée et `signUp` échoue
(GoTrue renvoie « Database error saving new user », 500, `unexpected_failure` — le message SQL précis ne
remonte pas). Sinon le code est marqué utilisé (`for update` : deux inscriptions simultanées ne peuvent
pas réussir) et le profil créé. Le site appelle d'abord `verifier_code_invitation(code)` (anon, renvoie
`valide`/`inconnu`/`utilise`/`expire`/`revoque`) pour un message clair. Codes : 12 symboles parmi 32
(sans 0/O/1/I), `gen_random_uuid` (aucune extension) ; le site retire espaces et tirets et met en
majuscules (`normaliserCodeInvitation` = `public.normaliser_code`).

RPC : `definir_ecole_par_defaut(p_ecole)`, `supprimer_mon_compte()` (plans, écoles, profil, puis
`auth.users` ; refusé au DERNIER admin actif), `admin_generer_codes(p_nombre 1–50, p_expire_le,
p_note)`, `admin_revoquer_code(p_id)` (non utilisé seulement), `admin_lister_invitations()` (avec nom /
e-mail de l'utilisateur), `admin_lister_professeurs()` (inscription, dernière connexion, nombre de plans
et d'écoles), `admin_definir_actif(p_id, p_actif)` (jamais soi-même). Toutes vérifient `est_admin()`.

Partage (fait autrement, 0009) : PAS de politique ajoutée sur `plans` — un lien = une COPIE figée dans
`partages_plans`, lue par jeton via des fonctions SECURITY DEFINER (section « Partage entre collègues »). Phase 2 : `classes`, `seances`, `carnet_reglages` (`0002_carnet.sql`, voir plus bas).

## Code

- `lib/supabase.ts` : `supabaseConfigure`, `chargerSupabase` (singleton ; flux « implicit » : le lien
  d'e-mail marche sur un autre appareil), `jetonStockePresent`, `jetonsDansUrl`. Faux client de test :
  `window.__MB_FAUX_SUPABASE__`, lu SEULEMENT si `import.meta.env.DEV`.
- `lib/compteValidation.ts` (PUR) : validations (mot de passe ≥ 8, e-mail, nom, école, titre),
  `messageErreur` (erreurs Supabase → français), `typeDuPlan`, `routeDuPlan`, `ecoleParDefaut`,
  `cartoucheDepuisCompte`, `retourSur` (retour interne seulement), `plansLocauxAImporter` (sans doublon).
- `lib/compteDonnees.ts` : une fonction par opération (client injecté), `ErreurCompte` au message traduit.
- `lib/compteContexte.tsx` : `CompteProvider` (autour des routes, `App.tsx`), `useCompte({ demarrer })`,
  états `indisponible` / `inactif` / `chargement` / `anonyme` / `connecte`. Jamais d'appel Supabase dans le
  rappel `onAuthStateChange` (verrou de supabase-js) : `setTimeout`. Après `signIn`, attendre
  `etat === 'connecte'` avant de naviguer (sinon la garde voit encore `anonyme`).
- `components/compte/PageReservee.tsx` : `PageCompte` (cadre + `usePageNonIndexee` ; `sansTete` : la page porte son `<h1>`), `EnTeteCompte`, `PageReservee`
  (garde : sans session → `/connexion?retour=…`, désactivé → message, `admin`), `MessageIndisponible`.
  `Champ.tsx` : label, aide, erreur reliée (`aria-describedby`, `aria-invalid`), œil « Afficher le mot de
  passe » dans le champ ; jamais de filtre de frappe ni de champ numérique (règle CLAUDE.md). `MenuCompte.tsx` : en-tête (visiteur : « Professeur » → `/connexion?retour=…` ; connecté : pastille « Mon compte » — voir « Bannière et pages d'accès » en fin de fichier).
- Routes : `/connexion` (`?oubli=1` : lien de réinitialisation → `/mot-de-passe`), `/inscription`
  (`?code=` pré-rempli), `/mot-de-passe`, `/profil`, `/coffre`, `/evaluation` (panneau évaluations /
  examens pour tous les professeurs), `/admin` (`AdminComptes`). `/exercice` et `/…/exercices` sont
  PUBLIQUES (pas de `PageReservee`). **Qui voit quoi** (décision de l'utilisateur, 21/11/2026) :
  professeur connecté (`estConnecteActif(useCompte())`, `useCompte()` SANS `demarrer`) → panneau des
  feuilles d'exercices tel quel (école/nom, coffre) ; visiteur non connecté (élève, ou Supabase non
  configuré) → assistant « Me préparer à l'évaluation » (`components/eleve/AssistantEleve.tsx`, feuille
  d'exercices ou évaluation blanche, voir `.claude/rules/feuilles-evaluations.md`) avec un lien
  discret « Je suis professeur : me connecter » (`/connexion?retour=<page>`, masqué si `indisponible`) ;
  session stockée en cours de lecture (`chargement`) → « Chargement… » (aucune bascule visible).
  L'assistant n'enregistre rien (ni coffre, ni navigateur, ni historique). `/evaluation` reste réservée.
  **« Voir comme un élève »** (décision de l'utilisateur) : lien dans le bandeau du panneau professeur ;
  `?vue=eleve` montre l'assistant au professeur connecté, avec un bandeau « Revenir à ma page ».
  Aucune n'est pré-rendue (`scripts/routes.mjs` ne liste que l'accueil et les chapitres) ;
  toutes `noindex`. Vérifié (Playwright, faux client) : sans compte → assistant sur les deux pages,
  compte simulé → panneau, `/evaluation` sans compte → `/connexion?retour=%2Fevaluation`.
- Panneau (`EvaluationGeneratorPanel`) : connecté → `cartouche` (école choisie + `nom_affiche`) dans
  `EnTeteEvaluation` et appliqué à tout rendu (`rendrePlan`, même un plan rechargé ; changer d'école
  re-rend les documents avec les mêmes graines) ; enregistrer / lister / supprimer via le coffre ;
  `?plan=<id>` charge un plan du coffre ; bouton d'import des enregistrements locaux. Sans session :
  stockage du navigateur, comme avant. L'historique anti-doublon reste local (par appareil).
- Cartouche : `entrainement/export/cartouche.ts` (`CARTOUCHE_DEFAUT` = anciennes constantes
  « Collège Saint-Pierre… M. Hamwi », repli sans cartouche → documents IDENTIQUES à avant) ; utilisé
  par la copie, le corrigé, l'examen (HTML) et le Word. L'aménagée, la grille et la feuille d'exercices
  n'impriment pas d'école (inchangé ; depuis 0012 elles impriment le LOGO de l'école s'il existe) ; la feuille d'exercices et son aménagée impriment le NOM du
  professeur en en-tête et en pied de page (« M. Hamwi » sans session). Connecté sans école : rien à la place de l'école (jamais l'école
  d'un autre professeur).

## Mise en service (guide détaillé pour l'utilisateur : rapport du chantier, `MISE-EN-SERVICE.md`)

1. SQL Editor → coller TOUT `0001_comptes.sql` → Run (relançable sans danger).
2. Authentication → URL Configuration : Site URL `https://math-belgium.com` ; Redirect URLs
   `https://math-belgium.com/**`, `https://math-belgium.vercel.app/**` (GARDÉE pendant la transition : e-mails déjà
   envoyés, page de transfert de l'ancienne adresse) et `http://localhost:5173/**`. Depuis le 13/12/2026 (migration vers
   Cloudflare, `docs/mise-en-ligne-cloudflare.md`, étape 6 ; avant : Site URL `https://math-belgium.vercel.app`). Les
   liens des e-mails suivent l'origine de la page (`emailRedirectTo`/`redirectTo` = `location.origin`) ou, à défaut, la
   Site URL.
3. Authentication → Providers → Email : garder « Confirm email » ; longueur minimale 8.
4. Premier code : `insert into public.invitations (code, note, expire_le) values ('PREMIERCODE1',
   'Compte administrateur', now() + interval '7 days');` → s'inscrire sur `/inscription` → confirmer
   l'e-mail → `update public.profils set est_admin = true where id = (select id from auth.users where
   email = '…');`. Ensuite les codes se génèrent depuis `/admin`.

## Limites de l'offre gratuite

- Projet **mis en veille après une semaine sans activité** : le réveiller depuis le tableau de bord
  (le site affiche « Serveur injoignable… réessaie dans une minute »). Les données sont conservées.
- **E-mails intégrés très limités** (quelques e-mails par heure, pour tout le projet) : confirmation
  d'inscription et mot de passe oublié peuvent être refusés (« Trop de demandes… »). Prévoir un SMTP
  (Authentication → Emails → SMTP Settings : Brevo, Resend…) dès qu'il y a plusieurs collègues.
- 500 Mo de base, 50 000 utilisateurs actifs par mois : sans objet ici (un plan ≈ quelques Ko).

## Vérifications faites / à refaire

- Postgres 16 local + faux schéma `auth` (rôles anon/authenticated/supabase_auth_admin, `auth.uid()`
  par `request.jwt.claim.sub`, droits par défaut Supabase) : migration exécutée deux fois, 72
  vérifications (inscription refusée / acceptée, RLS de chaque table, désactivation, admin, suppression).
- Playwright contre un build `NODE_ENV=development vite build --mode test` (le serveur de dev sert trop
  de modules pour le panneau : `ERR_INSUFFICIENT_RESOURCES`) avec un faux client injecté.
- À tester contre le VRAI projet après exécution du SQL : voir le rapport du chantier (déclencheur sur
  `auth.users` et message de `signUp`, `delete from auth.users` dans `supprimer_mon_compte` avec le rôle
  `postgres` de Supabase, e-mails, redirections).

## Phase 2 — carnet de matière vue (`/carnet`, `supabase/migrations/0002_carnet.sql`)

Décisions de l'utilisateur : carnet rattaché au compte, page réservée (`PageReservee`), AUCUNE donnée
d'élève (classes « 5e B » et séances seulement) ; partage entre collègues plus tard.

**Schéma** (`0002_carnet.sql`, idempotent, à coller APRÈS 0001 dans SQL Editor → Run ; résultat
attendu « Success. No rows returned ») :

| Table | Colonnes | Contraintes |
| --- | --- | --- |
| `classes` | `proprietaire` (défaut `auth.uid()`), `ecole_id`, `nom` (1–40), `niveau` (levelSlug facultatif), dates ; + `archivee_le`, `annee_scolaire` (0024) | unique `(proprietaire, ecole_id, lower(btrim(nom)))` — PARTIEL `where archivee_le is null` depuis 0024 (même nom d'index) ; FK COMPOSÉE `(ecole_id, proprietaire) → ecoles (id, proprietaire)` on delete cascade |
| `seances` | `proprietaire`, `classe_id`, `date_seance` (défaut aujourd'hui), `heure_debut` / `heure_fin` (time, nullables), `numero_heure` (1–15, nullable), `niveau` + `chapitre` (slugs), `parties` jsonb, `generateurs` jsonb, `devoir` / `remarque` (≤ 2 000), dates | fin > début, pas de fin sans début ; jsonb = tableau de textes (`tableau_de_textes` : parties ≤ 300 × 200 car., générateurs ≤ 100 × 40) ; FK COMPOSÉE `(classe_id, proprietaire) → classes (id, proprietaire)` on delete cascade |
| `carnet_reglages` | `proprietaire` (clé), `format_horaire` (`plage` / `numero`), `duree_heure` (20–240 min) | une ligne par professeur |

RLS des trois tables : `proprietaire = auth.uid() and est_actif()` (lecture ET écriture, comme `ecoles`
et `plans`) ; `anon` sans aucun droit ; l'admin ne voit pas les carnets. **Cohérence propriétaire par
les clés étrangères composées** (contrainte ajoutée `ecoles_id_proprietaire_uniq unique (id,
proprietaire)`) : puisque le RLS impose `proprietaire = auth.uid()`, une classe ne peut viser qu'une
école à soi, une séance qu'une classe à soi — vérifié par Postgres, sans rien révéler des lignes des
autres. Cascade école → classes → séances ; `supprimer_mon_compte()` (0001) efface toujours tout, sans
modification. Vérifié sur Postgres 16 local (faux schéma `auth`, 0001 puis 0002 exécutés deux fois,
données conservées) : 66 vérifications (lecture / écriture croisées refusées, rattachement à la classe
ou à l'école d'un autre refusé — 23503 —, propriétaire changé refusé — 42501 —, compte désactivé,
`anon`, limites jsonb et textes, cascades, suppression de compte).

**0002 pas encore appliqué** : `carnetDonnees.ts::ErreurCarnet.tableAbsente` (codes PGRST205 / PGRST204 /
42P01 / PGRST202 ou « schema cache ») → la page affiche « Carnet pas encore activé : colle le fichier
0002_carnet.sql… » ; tout le reste du site est inchangé (aucune autre page ne lit ces tables).

**Parties cochées** (`seances.parties`) : `sectionId` (section entière) ou `sectionId/slug` (sous-partie =
bloc `subheading` de premier niveau de la section ; slug du titre sans accents, `-2` en cas de doublon :
stable si on insère une sous-partie ailleurs, à changer avec soin si on renomme un titre). Toutes les
sous-parties cochées → enregistré comme section entière (`normaliserParties`) ; un id inconnu du contenu
est conservé (rien n'est perdu si le cours change). Générateurs proposés = cartes « S'entraîner » du
chapitre (`generateursChapitre`, ids `6gen13`, `gen7`…).

**Code** :
- `lib/carnet.ts` (PUR, testé par esbuild + node, 85 vérifications) : `structureChapitre`,
  `normaliserParties`, `unitesCouvertes`, horaire (`plageTexte` « 08h50 → 09h40 » via
  `examen.ts::heureTexte`, `numeroHeureTexte` « 3e heure », `horaireTexte(s, format)` avec repli sur
  l'autre écriture, `horaireParDefaut` = horaire de la dernière séance de la classe le même jour de la
  semaine, sinon l'heure actuelle arrondie à 5 min + durée), `erreursSeance`, `resoudreSeance` →
  `texteSmartschool` (date, horaire, classe, chapitre, parties avec lien
  `https://math-belgium.com/{niveau}/{chapitre}#{sectionId}` (`SITE_URL` = `adresseSite.ts::ADRESSE_SITE`) — ancres = `id` des sections de
  `ChapterPage`, générateurs avec lien, devoir ; la REMARQUE n'est jamais copiée) et `htmlSmartschool`
  (même contenu, liens cliquables si l'éditeur accepte le collage riche), `progressionClasse`
  (première date par unité, reste), `matiereDepuis(seances, date)` (sections ayant au moins une
  sous-partie cochée depuis la date incluse ; un seul niveau, le plus fréquent, les autres signalés).
- `lib/carnetMatiere.ts` (sans dépendance, partagé avec le panneau) : `encoderMatiere` /
  `decoderMatiere` (tolérant) / `urlEvaluationMatiere`.
- `lib/carnetFiche.ts` : fiche A4 HTML autonome ; ouverte par un LIEN `target=_blank` sur une URL blob
  (`#imprimer` → `print()` au chargement, jamais `window.open`) ou téléchargée (nom ASCII
  `seance-6e-a-2026-11-16.html` : un accent dans `download` fait perdre le nom dans Chromium).
- `lib/carnetDonnees.ts` : une fonction par opération (client injecté), `ErreurCarnet`.
- `routes/CarnetPage.tsx` + `components/carnet/` (`GestionClasses`, `FormulaireSeance`, `CarteSeance`,
  `ProgressionClasse`, `EvaluationMatiere`, `outilsCarnet` : presse-papiers avec repli texte à copier à
  la main, classe active mémorisée en `localStorage` par appareil). Sans école : invitation à en
  ajouter une dans `/profil`. Formulaire : date `type="date"`, heures `type="time"`, numéro d'heure en
  liste, jamais de champ numérique libre ; « déjà vu le … » à côté des parties déjà vues par la classe ;
  la case de section coche toutes ses sous-parties (état indéterminé si partiel). Progression : par
  chapitre (ceux du niveau de la classe + ceux des séances), date de la première fois, « reste », et
  pour chaque partie la date dans les AUTRES classes du même niveau.
- Réglage du format d'horaire et de la durée d'une heure : `carnet_reglages` (mémorisé dans le compte).

**Routes et liens** : `/carnet` (réservée, `noindex`, non pré-rendue, lien « Carnet de matière vue »
dans `MenuCompte`) et ses sous-pages `/carnet/*` (voir « Interface refondue » ci-dessous).
`?chapitre=<niveau>/<chapitre>` ouvre le panneau « Noter la séance » sur ce chapitre (classe
du même niveau choisie). Bouton « Carnet » dans `OutilsChapitre` seulement si `useCompte().etat ===
'connecte'` et profil actif — `useCompte()` SANS `demarrer` : un visiteur sans session stockée ne
télécharge ni supabase-js ni le code du carnet (vérifié par Playwright).

**Panneau des évaluations, `?matiere=`** (`EvaluationGeneratorPanel`, effet à côté de `?plan=`) :
`/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,limites&depuis=2026-11-01&classe=6e%20A`
règle niveau / heures, coche ces chapitres et met UN exercice sur la première variante disponible
(non exclue faute de calculatrice) de chaque générateur des sections listées ; processus affiché =
celui du premier générateur retenu ; bandeau `.admin-eval-carnet` en tête (« Matière vue en 6e A
depuis le 01/11/2026 : n sections, m générateurs pré-sélectionnés… ») ; les trois paramètres sont
retirés de l'URL. Sans le paramètre, ou sur une page verrouillée (`/…/exercices`) : comportement
inchangé. Générateurs choisis dans le carnet (`chapitre:sections|gen,gen`, 0008) : voir « Générateurs de l'évaluation
annoncée » plus bas.

**Vérifications** (Playwright sur un build `NODE_ENV=development vite build --mode test` avec des
variables Supabase factices et le faux client `window.__MB_FAUX_SUPABASE__`, iPhone 13 et 1 280 px,
clair et sombre ; 240+ vérifications) : classes (ajout, doublon refusé, renommage, suppression),
séance (création, modification, heure de fin refusée, numéro d'heure), copie Smartschool (presse-papiers
relu), fiche (onglet ouvert, téléchargement), progression, évaluation → `/evaluation` pré-sélectionné
(exercices seulement dans les sections vues), « 0002 non appliqué », sans école, page de cours en
visiteur (aucun bouton, supabase-js non téléchargé) et en professeur (bouton → séance pré-remplie) ;
0 erreur console, `scrollWidth` = largeur.

**Mise en service** : SQL Editor → coller TOUT `0002_carnet.sql` → Run → « Success. No rows returned » ;
recharger `/carnet` (Supabase peut mettre quelques secondes à voir les nouvelles tables). À vérifier
contre le vrai projet : création de classe / séance, refus d'une école d'un autre (impossible depuis le
site, à tester au besoin dans l'éditeur SQL avec deux comptes).

### Horaire de la semaine (`supabase/migrations/0003_horaire.sql`, dans `/carnet`)

Décisions de l'utilisateur : grille horaire PAR ÉCOLE (une seule source), heures des pauses et fin des
cours CALCULÉES (jamais saisies), mercredi = heures du matin par défaut (réglable), heures doubles =
UNE séance, congés = calendrier officiel FWB, semaine A / B PLUS TARD (non faite, schéma prêt).

**Schéma 0003** (idempotent, à coller APRÈS 0001 et 0002 ; « Success. No rows returned ») :

| Table | Colonnes | Contraintes |
| --- | --- | --- |
| `horaires_ecoles` | clé `(ecole_id, proprietaire)`, `debut` (time 06:00–20:00, défaut 08:45), `duree_heure` (20–240, défaut 50), `nombre_heures` (1–15, défaut 7), `pauses` jsonb (défaut récréation 20 min après H2 + midi 60 min après H4), `heures_mercredi` (NULL = heures avant midi, 0–nombre), `exceptions` jsonb, dates | `pauses_horaire_valides` (≤ 6 objets `{apres 1…n−1, duree 5–180, type recreation/midi/autre}`, exactement ces clés, une par position, ≤ 1 midi) ; `exceptions_horaire_valides` (≤ 15 `{heure 1…n, debut "HH:MM", fin "HH:MM"}`, fin > début, une par heure) ; `journee_horaire_tient` (fin calculée ≤ 23h59) ; FK COMPOSÉE `(ecole_id, proprietaire) → ecoles` on delete cascade |
| `horaire_cases` | `proprietaire`, `ecole_id`, `jour` (1 = lundi … 5), `heure` (1–15), `classe_id`, `semaine` (NULL ; 'A'/'B' prévu plus tard), dates | unique `(proprietaire, ecole_id, jour, heure, coalesce(semaine,'*'))` ; FK `(ecole_id, proprietaire) → ecoles` et FK `(classe_id, ecole_id, proprietaire) → classes (id, ecole_id, proprietaire)` (contrainte ajoutée `classes_id_ecole_proprietaire_uniq`) : une case ne vise qu'une école à soi ET une classe à soi DE CETTE ÉCOLE ; cascades |
| `seances` | + `numero_heure_fin` (NULL ; 2–15, > `numero_heure`, exige `numero_heure`) | anciennes séances intactes |

Clé `(ecole_id, proprietaire)` et non `ecole_id` seule : viser l'école d'un autre donne 23503, sans
révéler (23505) qu'elle a une grille. Déclencheur `classes_change_ecole_horaire` (SECURITY INVOKER) :
une classe qui change d'école quitte l'horaire de l'ancienne (sinon la FK composée bloquerait la
modification). RLS des deux tables comme 0002 (`proprietaire = auth.uid() and est_actif()`, `anon`
sans droit). `supprimer_mon_compte()` inchangé : tout part en cascade. Vérifié sur Postgres 16 local
(faux schéma `auth`, 0001 + 0002 + données, puis 0003 exécuté TROIS fois sans perte) : 90 vérifications
(lecture / écriture croisées, rattachement à l'école / la classe d'un autre — 23503 —, classe d'une
autre école du même professeur — 23503 —, propriétaire changé — 42501 —, doublons — 23505 —, toutes
les limites — 23514 —, désactivation, `anon`, cascades école / classe / changement d'école,
suppression de compte). Semaine A / B plus tard : 0004 non destructive (référence de la semaine A dans
`carnet_reglages`, règle « une case NULL exclut A et B au même endroit ») + site.

**0003 pas appliqué** : `carnetDonnees.ts::chargerHoraire` renvoie `actif: false` (table absente), les
séances sont lues / écrites SANS `numero_heure_fin` (`listerSeances(c, horaire)`, `ligneSeance`), la
section « Mon horaire » affiche « Horaire pas encore activé : colle le fichier 0003_horaire.sql… » ;
tout le reste du carnet marche comme avant.

**Règles de calcul** (`lib/horaire.ts`, PUR, 116 vérifications esbuild + node dont l'exemple de
l'utilisateur au détail près : 08h45, 09h35, récréation 10h25 → 10h45, 10h45, 11h35, midi 12h25 →
13h25, 13h25, 14h15, 15h05, fin 15h55 ; écoles à 3 heures avant la récréation, 2 / 4 l'après-midi,
45 et 55 min) :
- `journee(g, jour)` : H1 au début des cours ; chaque heure dure `duree_heure` ; la suivante commence
  à la fin de la précédente + la pause placée « après » elle. Heure corrigée à la main (`exceptions`) :
  garde ses heures, les suivantes repartent de SA fin (chevauchement refusé par `erreursGrille`).
  Mercredi : `heuresDuMercredi` = réglage, sinon `apres` du midi, sinon toutes.
- Heures doubles (`creneauxSemaine`) : numéros consécutifs, même école, même classe → un créneau
  « H1–H2 (08h45 → 10h25) », `nbHeures` 2 — à travers une récréation ou une pause « autre », JAMAIS à
  travers le midi (matin et après-midi = deux séances). Une séance enregistrée depuis un créneau porte
  `numero_heure`, `numero_heure_fin`, `heure_debut`, `heure_fin`.
- `creneauxDuJour(date)` : rien les week-ends / congés / vacances FWB ; `creneauPropose` = créneau en
  cours, sinon le plus proche (égalité → celui qui vient de finir), préférence possible (classes du
  niveau du chapitre).
- `seanceDuCreneau` : même classe, même date, numéros qui se recouvrent (sinon plages ; une séance
  sans horaire couvre tous les créneaux de sa classe ce jour-là).
- `creneauxOublies` : de `depuis` (défaut `depuisParDefaut` = 14 derniers jours de classe, aujourd'hui
  compris) à maintenant ; congés exclus ; une case ne compte qu'à partir de son `cree_le` (remplir
  l'horaire aujourd'hui ne crée pas d'oubli rétroactif).
- `heuresRestantes` : de maintenant (créneaux pas encore commencés) au jour choisi inclus, congés
  exclus ; heure double = 2 heures, 1 séance ; `aConfirmer` si une année au calendrier inconnu.
- `chevauchements` : heures de deux écoles qui se recouvrent le même jour.
- Format : `carnet.ts::horaireTexte(s, format, avecGrille)` → « H2 (09h35 → 10h25) » / « H1–H2 (…) »
  quand l'école de la classe a une grille et que la séance a numéro + plage ; sinon réglage plage /
  numéro d'avant (« 1re–2e heures » pour une heure double). Smartschool et la fiche A4 suivent
  (`resoudreSeance(…, { avecGrille })`).

**Calendrier FWB** (`lib/calendrierFwb.ts`, données en code, une entrée par année scolaire, source et
date de consultation en commentaire) : 2025-2026, 2026-2027, 2027-2028 et 2028-2029 recopiés des PDF
officiels d'enseignement.be (page https://www.enseignement.be/calendrier-scolaire, PDF
`…/menu_courtoisie/calendrier_scolaire/2024_Cal_Obli_2526.pdf`, `2026_Cal_Obli_2627.pdf`,
`2026_Cal_Obli_2728.pdf`, `2026_Cal_Obli_2829.pdf`, consultés le 21/11/2026 ; 2026-2027 recoupé avec la
circulaire 9753 du 24/06/2026). Jours de congé = ceux surlignés sur les PDF (mardi gras compris quand il
tombe hors détente). Année absente → `etatJour` « inconnu » (jour de semaine compté comme jour de
classe possible) et l'interface affiche « Calendrier FWB 2029-2030 à confirmer ». Ajouter une année :
recopier son PDF officiel, source + date, `verifie: true`.

**Interface** (`CarnetPage` + `components/carnet/` ; emplacements d'AVANT la refonte du 21/11/2026, le
contenu de chaque bloc est conservé — voir « Interface refondue ») :
- « Mon horaire » (après « Mes classes », visible dès qu'il y a une classe ; ouvert d'office tant que
  l'horaire est vide) : `MonHoraire` → onglets d'école (plusieurs écoles), alerte de chevauchement,
  `GrilleEcole` (création pré-remplie avec la grille d'exemple de l'utilisateur ; début `type="time"`,
  durées / nombres / positions en listes, aperçu « Journée calculée » en direct, « Corriger » une heure,
  « Fin des cours », mercredi), puis « Semaine — École » : tableau jours × heures dès 720 px
  (`useEcranLarge`), un jour à la fois sur téléphone ; chaque case = liste des classes DE CETTE ÉCOLE
  ou « — » (enregistrée aussitôt). Raccourcir la grille retire (après confirmation) les cases hors
  grille. « Ma semaine complète » résume toutes les écoles.
- « Aujourd'hui » (en tête dès que l'horaire a une case) : créneaux du jour (« en cours » / « le plus
  proche »), « Noter la séance » ou « Séance notée ✓ » (ouvre la séance), autre jour au choix,
  congé / week-end / « calendrier à confirmer » ; « Séances à noter » (oubliées, depuis une date
  mémorisée par appareil, défaut 14 jours de classe, 12 visibles puis « Afficher les n »).
- « Heures restantes » : « 14 heures avec 4Ge d'ici le 18 décembre 2026 (9 séances) », date par défaut
  = dernier jour de classe avant le prochain congé FWB (`prochainConge`).
- `FormulaireSeance` : liste « Créneau de l'horaire » des créneaux du jour choisi (règle classe,
  numéros, plage ; changer de date ou de classe suit) + « Autre horaire (saisie libre) ». Nouvelle
  séance, « Noter », oubliée, bouton « Carnet » d'un chapitre (`?chapitre=`) : créneau pré-rempli.

**Vérifications** : Playwright sur un build de test (faux client étendu aux deux tables, option
`horaireAbsent` qui refuse aussi `numero_heure_fin` — 42703), heure figée (`page.clock`, Europe/Brussels),
iPhone 13 et 1 280 px, clair et sombre : 360 vérifications (grille et aperçu, correction d’heure,
semaine, Aujourd'hui, séance pré-remplie + autre créneau / autre date, heure double en base,
Smartschool, oubliées et « Noter », congés, 2030 à confirmer, deux écoles + chevauchement, heures
restantes, grille raccourcie, chapitre → créneau, 0003 absent) ; 0 erreur console, `scrollWidth` =
largeur. Le parcours Playwright de la phase 2 repasse aussi (carnet sans horaire).

**Mise en service** : SQL Editor → New query → coller TOUT `0003_horaire.sql` → Run → « Success. No
rows returned » ; recharger `/carnet` → « Mon horaire ». À vérifier contre le vrai projet : grille,
cases, séance « H1–H2 » (colonne `numero_heure_fin`).

**Heure zéro (H0, `supabase/migrations/0004_heure_zero.sql`)** — décisions de l'utilisateur : certaines
écoles (dont la sienne) ont, exceptionnellement, une heure AVANT H1. Case « Cette école a une heure zéro
(H0) » dans la grille, décochée par défaut ; H0 JUSTE AVANT H1, SANS pause, MÊME durée que les autres
heures (grille de l'utilisateur : H0 07h55 → 08h45), corrigeable avec « Corriger » ; mercredi aussi.
H1 … Hn GARDENT numéros et horaires : rien ne bouge dans les cases ni dans les séances existantes. Deux
usages : H0 FIXE (ligne H0 en haut de la semaine, une classe ; comptée dans Aujourd'hui, Séances à noter,
Heures restantes) et H0 PONCTUELLE (« — » dans l'horaire : jamais d'oubli ni d'heure restante, mais le
formulaire de séance propose « H0 (07h55 → 08h45) · heure zéro ponctuelle » pour la date choisie, sans
classe imposée). Format « H0 (07h55 → 08h45) » / « H0–H1 (07h55 → 09h35) » partout (carnet, Smartschool,
fiche A4) ; sans grille, réglage numéro : « heure zéro », « heure zéro et 1re heure », « heure zéro à
2e heure » (jamais « 0e heure »).

- **Schéma 0004** (idempotent, à coller APRÈS 0001–0003 ; « Success. No rows returned ») :
  `horaires_ecoles.heure_zero boolean not null default false` ; contraintes ÉLARGIES sous LEURS noms
  (remplacées seulement si elles ont encore l'ancienne définition, repérée par `pg_get_constraintdef`,
  donc relançable et sans réécriture de données) : `horaire_cases_heure_check` 0–15,
  `seances_numero_heure_check` 0–15 (noms donnés par Postgres aux CHECK de colonne de 0003 / 0002),
  `seances_numero_heure_fin_valide` 1–15 et > `numero_heure` (« H0–H1 »),
  `horaires_ecoles_exceptions_valides` → `exceptions_horaire_valides(j, n, heure_zero)` (heure 0 permise
  SEULEMENT si `heure_zero`, ≤ 16 corrections) ; nouvelle `horaires_ecoles_heure_zero_tient`
  (`heure_zero_tient(debut, duree, exceptions)` : H0 non corrigée = début de H1 — corrigé ou non — moins
  la durée ≥ 00h00, jamais la veille ; corrigée, ses « HH:MM » sont forcément dans la journée).
  `journee_horaire_tient` inchangée (H0 est avant H1, la fin ne bouge pas). Relancer 0003 après 0004 ne
  rétrécit rien (ses contraintes sont créées « si absentes »). RLS, droits, FK et cascades inchangés ;
  nouvelles fonctions : `revoke … from public, anon`, `grant execute … to authenticated`. Une case H0
  d'une école sans heure zéro n'est pas refusée par la base (comme une case au-delà du nombre
  d'heures) : le site la retire et l'ignore.
- **Calcul** (`lib/horaire.ts`) : `journee` ajoute `{ numero: 0 }` EN TÊTE (`heures[0]`) si `heure_zero`
  et au moins une heure ce jour-là ; NE PLUS indexer `heures[numero - 1]` : `heureDe(j, numero)`,
  `premiereHeure(g)` (0 ou 1). `erreursGrille` : correction de H0 sans heure zéro, H0 la veille, H0 qui
  finit après le début de H1. Heure double : règle existante (`heureFin === heure - 1`, pas de pause
  « après 0 ») → « H0–H1 », « H0–H2 ». `creneauxPonctuels(date, grilles, cases)` : H0 des écoles à heure
  zéro sans case H0 ce jour-là (`classe_id` vide, `ponctuel: true`), jamais dans `creneauxDuJour`.
  `casesHorsGrille` : cases H0 sans heure zéro (ou mercredi sans cours) en plus des heures supprimées.
  PIÈGE : le numéro 0 est FAUX en JavaScript — tout test `if (s.numero_heure)` devient `!== null`
  (`seanceDuCreneau`, `horaireTexte`, `horaireParDefaut`, `ligneSeance`, formulaire).
- **0004 pas appliqué** : `carnetDonnees.ts::lireGrilles` lit avec `heure_zero`, et sur 42703 / PGRST204
  mentionnant `heure_zero` relit SANS la colonne → `DonneesHoraire.heureZero` faux ; `ligneGrille` n'écrit
  alors ni la colonne ni une correction de H0, les cases H0 sont ignorées ; la case de la grille est
  désactivée avec « Heure zéro pas encore activée : colle le fichier 0004_heure_zero.sql… » ; la liste
  des numéros ne propose « heure zéro » que si 0004 est appliqué. Tout le reste comme avant.
- **Interface** : `GrilleEcole` (case + aide, H0 dans l'aperçu et « Corriger H0 » — « H1 et la suite ne
  bougent pas », mercredi « H0 → H4 ») ; décocher H0 avec des cases H0 → confirmation « … (heure zéro
  retirée) … Les séances déjà notées sont conservées » puis suppression de ces cases (comme raccourcir la
  grille) ; `MonHoraire` (ligne H0, mercredi d'après `journee(g, 3)`, aide fixe / ponctuelle) ;
  `FormulaireSeance` (H0 ponctuelle : la choisir garde la classe ; changer de classe la garde ; changer de
  date reprend la H0 ponctuelle de la même école ce jour-là, sinon la règle des créneaux de la classe).
- **Vérifications** : Postgres 16 local (faux schéma `auth`, 0001–0003 + données, 0004 exécuté trois
  fois — instantané des lignes identique —, 0003 relancé après 0004, 0004 encore) : 81 vérifications
  (H0 / H0–H1 / H0–H2 acceptées, -1 / 16 / fin ≤ début refusés, correction de H0 sans heure zéro ou
  décocher en la gardant refusés, H0 la veille refusée, 16 corrections, RLS croisé, `anon`, désactivé,
  cascades, suppression de compte) + les 90 de 0003 repassent avec 0004. Logique : 82 vérifications
  esbuild + node (journée de l'utilisateur avec H0, correction, mercredi, H0–H1, ponctuelle sans oubli,
  heures restantes, formats) ; les suites horaire (116) et carnet (85) repassent. Playwright (faux client
  étendu : option `heureZeroAbsent`, contrôles 0…15 et fin > début) iPhone 13 et 1 280 px, clair et
  sombre : 274 vérifications (case cochée / décochée avec case H0, aperçu, correction, ligne H0, Aujourd'hui
  H0–H1 en cours, séance H0–H1 + Smartschool, H0 ponctuelle, heures restantes, « heure zéro » en numéro,
  0004 absent) ; 0 erreur console, `scrollWidth` = largeur ; le parcours de 0003 (360) repasse.
- **Mise en service** : SQL Editor → New query → coller TOUT `0004_heure_zero.sql` → Run → « Success. No
  rows returned » ; recharger `/carnet` → Mon horaire → Modifier la grille → cocher « Cette école a une
  heure zéro (H0) » → Enregistrer. À vérifier contre le vrai projet : case H0, séance « H0–H1 ».

### Agenda d'une période (dans `/carnet`, AUCUNE migration)

Demande de l'utilisateur : télécharger / imprimer pas seulement la séance, mais « l'agenda complet allant
d'une période à une autre ». Tout se calcule à partir des séances existantes : marche avec ou sans
0003 / 0004 (sans grille : format d'horaire du réglage, comme les cartes de séance). Choix par défaut
(ajustables par l'utilisateur) :
- Bloc « Agenda d'une période » (`components/carnet/AgendaPeriode.tsx`), après la classe active, avant
  « Mon horaire » : classe (suit la classe active tant qu'on n'en a pas choisi une ici) ou « Toutes mes
  classes » ; Du / Au en `type="date"` ; raccourcis « Cette semaine » (lundi → vendredi), « Ce mois-ci »
  (1er → dernier jour), « Depuis la rentrée » (rentrée FWB → aujourd'hui), « Du dernier congé à
  aujourd'hui » (premier jour de classe après les dernières vacances de plusieurs jours finies, été
  compris → aujourd'hui ; PÉRIODE PAR DÉFAUT) ; cases « Inclure les liens » (cochée), « Inclure mes
  remarques » (DÉCOCHÉE : note privée, comme Smartschool ; vaut pour les trois sorties), et pour
  toutes les classes « Une section par classe » (décochée : un tableau chronologique unique avec une
  colonne Classe). Résumé en direct (« 5 séances · 7 heures de cours · 1 chapitre · 4 sections pour
  5e B du … ») ; période vide → « Aucune séance notée pour … : rien à imprimer », boutons désactivés ;
  dates inversées → erreur. Pas de limite de durée.
- Sorties : **Imprimer l'agenda** (`ouvrirFiche` : lien `target=_blank` vers une URL blob `#imprimer`,
  jamais `window.open`), **Télécharger (HTML A4)** (nom ASCII `agenda-5e-b-2026-09-01-au-2026-12-18.html`,
  `agenda-toutes-classes-…`), **Copier pour Smartschool** (texte + HTML riche, repli texte à copier à la
  main).
- `lib/carnetAgenda.ts` (PUR, 103 vérifications esbuild + node) : `periodeRaccourci`, `rentreeDe`,
  `debutDepuisDernierConge`, `congesDeLaPeriode` (congés FWB + vacances d'été entre deux années,
  réduits à leurs jours de semaine dans la période ; un congé tombé un week-end n'est pas cité),
  `construireAgenda` (bornes INCLUSES, ordre date → heure → classe ; `groupes` : un seul, ou un par
  classe), `blocsParSemaine` (« Semaine du 15 septembre », année ajoutée si la période couvre deux
  années civiles ; un congé est annoncé UNE fois, dans la première semaine qu'il touche ; semaine
  entièrement en congé sans séance → seulement la ligne du congé ; semaine de classe sans séance →
  « Aucune séance notée cette semaine. », sauf si elle commence après aujourd'hui), `syntheseAgenda`
  (séances, heures via `carnet.ts::heuresSeance` — « H1–H2 » = 2 ; sans numéro de fin, plage ÷ durée
  d'une heure arrondie, ≥ 1 —, chapitres et sections distincts, détail par classe),
  `texteSmartschoolAgenda` / `htmlSmartschoolAgenda` (chaque séance = `texteSmartschool(r, { liens,
  remarque })`, même format que la copie d'une séance ; options par défaut : liens, sans remarque),
  `nomFichierAgenda`, `periodeTexte` (« du lundi 1er septembre au vendredi 18 décembre 2026 »).
- `lib/carnetFiche.ts::agendaPeriodeHtml` : même style que la fiche d'une séance ; en-tête (école(s),
  professeur, « Agenda — 5e B » / « Agenda — toutes les classes », période en toutes lettres, classes) ;
  lignes en grille (Date · horaire | [Classe] | Matière vue : chapitre, parties, exercices, devoir,
  remarque si cochée ; « 2 heures » sous l'horaire d'une heure double) ; chaque séance `break-inside:
  avoid`, titre de semaine collé à sa première ligne (`.tete-semaine`) ; « une section par classe » :
  saut de page entre classes + synthèse par classe ; synthèse globale à la fin ; pied de page `@page`
  « professeur · titre » à gauche, « page n / N » à droite (boîtes de marge : Chromium / Edge ; ignoré
  ailleurs, jamais bloquant). Aucune figure, aucune ressource externe (une année entière ≈ 200 Ko).
- `texteSmartschool` / `htmlSmartschool` ont gagné des options `{ liens, remarque }` ; sans option :
  sortie d'une séance IDENTIQUE à avant (remarque jamais copiée).
- **Vérifications** : logique 103 (bornes, raccourcis, congés 2026-2027 et été, semaines, futur, heures
  doubles, synthèse, textes, remarques exclues par défaut, documents) ; suites carnet (85), horaire (116),
  heure zéro (82) repassent. Playwright (build de test, faux client, heure figée au samedi 21/11/2026,
  iPhone 13 et 1 280 px, clair et sombre, + 0003 absent) : 215 vérifications (défauts, raccourcis,
  imprimer → onglet blob `#imprimer`, téléchargements et noms, presse-papiers relu avec / sans remarques
  et liens, toutes les classes en tableau et par classe, période vide, dates inversées, repli de copie,
  `page.pdf` A4 + `pdftotext -layout` : « page n / N » et nom du professeur sur chaque page, aucune
  séance coupée, aucun titre de semaine orphelin) ; 0 erreur console, `scrollWidth` = largeur.

### Interface refondue (21/11/2026 : menu + « Aujourd'hui » + « Ma semaine » + page par classe, AUCUNE migration)

Décision de l'utilisateur (maquettes A + B + C) : la longue page unique est remplacée par un menu et des
vues ; RIEN n'a disparu (classes, écoles, horaire et grille avec H0, réglages, agenda, évaluation,
progression, fiches, séances à rattraper, messages, cas sans école / sans classe / horaire vide).
- Routes (`App.tsx` : `/carnet/*`, garde `PageReservee` inchangée, `PageCompte large`, jamais pré-rendues) :
  `/carnet` Aujourd'hui (depuis le 27/11/2026 : `/carnet/aujourdhui` ; `/carnet` = vue d'ensemble de « Mes classes », voir « Espace professeur » en fin de fichier) · `/carnet/semaine` · `/carnet/classe/:id` (mémorisée comme classe active) ·
  `/carnet/classes` (`GestionClasses`, « Ajouter une classe ») · `/carnet/agenda` (`?classe=` présélectionne)
  · `/carnet/horaire` (`MonHoraire`) · `/carnet/reglages` ; adresse inconnue → `/carnet`.
- Menu : `MenuCarnet` a disparu le 22/11/2026, repris dans `MenuEspace` (voir « Harmonisation « Mon
  espace » » en fin de fichier) — « n à noter » = créneaux du jour passés / en cours sans séance, nombre
  de séances par classe ; téléphone : barre fixe en bas (Aujourd'hui · Semaine · Classes · Plus,
  feuilles au-dessus, Échap / clic à côté). Classe CSS
  `.carnet-barre-bas` (`.carnet-barre` = barre de progression d'`index.css`, ne pas réutiliser).
- `Aujourdhui` : heures du jour (`journeeCarnet.ts::lignesDuJour` : H0 → Hn, heures doubles, libres
  regroupées, récréation / midi ; plusieurs écoles le même jour → créneaux seuls), créneau proposé
  encadré, notée → « ✓ Noté » + `ActionsSeance`, sinon « Noter la séance » (+ « dernière fois : … ») ;
  carte « Maintenant » sur téléphone ; colonne : À rattraper (jours précédents, date mémorisée, 12 puis
  « Afficher les n »), Où en sont mes classes, raccourcis. En-tête « Période n · semaine n »
  (`outilsCarnet::reperesScolaires` : vacances de plusieurs jours passées + semaines ayant un jour de
  classe FWB). Séances du jour hors horaire listées dessous ; horaire vide / 0003 absent → invitation.
- `MaSemaine` : `journeeCarnet.ts::grilleSemaine` (rangées = heures des écoles actives + pauses de
  l'école par défaut ; `rowSpan` des heures doubles, heures sans cours regroupées, congé FWB = colonne
  grisée) ; case notée → panneau de la séance, « Noter » → panneau pré-rempli ; téléphone : un jour à la
  fois ; « Imprimer la semaine » = `agendaPeriodeHtml` du lundi au vendredi (toutes classes, sans
  remarques) ; `Planification` (heures restantes) dessous, ancre `#heures-restantes`.
- `PageClasse` (REFAITE le 01/12/2026 : voir « Page d'une classe : « Aujourd'hui d'abord » » en fin de fichier ; ce qui suit
  est l'état d'avant) : en-tête (niveau, h/semaine = cases de l'horaire, école, séances, « Modifier la classe »
  → `FormClasse` + suppression), fil par semaine (2 semaines en entier, puis lignes compactes, 4 semaines
  puis « Voir les semaines précédentes »), progression à droite (chapitre en cours, ✓ / ▸ / ○ avec dates,
  « Comparer avec » une classe du même niveau, autres chapitres, `ProgressionClasse` complète repliée),
  `EvaluationMatiere` (`#evaluation`).
- Panneau commun `PanneauLateral` (portail, `role="dialog"` + `aria-modal`, focus piégé, Échap, focus
  rendu, clic sur le voile SANS effet) : `FormulaireSeance` (résumé classe · date · créneau + « changer »,
  chapitre en cours proposé — suit la classe tant qu'il n'a pas été choisi, sauf `?chapitre=` —, « vu le /
  commencé le », aperçu Smartschool en direct, Annuler / Enregistrer / « Enregistrer et copier » : la copie
  est lancée AVANT l'enregistrement, repli texte à copier si refusée) ; séance ouverte = `CarteSeance`.
- Une action principale par séance (`CarteSeance.tsx::ActionsSeance` : Copier pour Smartschool) + menu
  « … » (`MenuActions` : `role="menu"`, flèches, Échap) : fiche, télécharger, modifier, supprimer.
  `contexteCarnet.ts::resoudre` = mêmes options qu'avant → textes / fiches IDENTIQUES.
- Styles : `components/carnet/carnet.css` (importé par `CarnetPage`, morceau à la demande), couleurs de
  classe `.carnet-c0…c5` (rang dans la liste), jetons clair / sombre.
- **Vérifications** (Vite de développement + faux client, heure figée vendredi 20/11/2026 11h50,
  données fictives : 1 école à H0, 3 classes, 17 cases, 25 séances) : 216 vérifications Playwright
  (1 280 px et iPhone 13) dont non-régression contre l'interface d'avant — 25 textes Smartschool,
  25 fiches, 4 agendas (texte + HTML) identiques octet pour octet —, panneau (pré-remplissage, focus
  piégé, Échap, enregistrer et copier = aperçu, modifier, supprimer), semaine (heure double, mercredi,
  Armistice, Toussaint), classe, barre du bas, `?chapitre=`, cas vides ; 82 captures (clair + sombre),
  `scrollWidth` = largeur, 0 erreur console.

### Événements et bulletin (`supabase/migrations/0006_agenda.sql`, dans `/carnet`, maquettes du 22/11/2026)

Décisions de l'utilisateur : événements (sortie, voyage scolaire, journée pédagogique, conseil de classe,
absence du professeur, session d'examens, interrogation, autre) pour TOUTES les classes d'une école ou CERTAINES ; pendant un
événement les classes concernées n'ont pas cours (heures SUPPRIMÉES) ; « J'accompagne » supprime aussi les
heures du professeur avec ses AUTRES classes pendant l'événement ; une INTERROGATION (une classe, une date,
heure et chapitre facultatifs) ne supprime rien. ABSENCE DU PROFESSEUR (ajoutée le 22/11/2026, « prévois
parmi les événements l'absence du professeur aussi ») : concerne TOUTES ses classes de l'école de
l'événement (`toutes_classes = true`, `accompagne = false`, ni Toutes / Certaines ni « J'accompagne » dans
le formulaire), journée entière ou certaines heures, du / au, intitulé facultatif (« Formation »,
« Maladie »). Pas de semaines A / B (`semaine` reste NULL). Périodes du
bulletin par école ET par année scolaire (date de remise des points de P1 … Pn), seuil d'avertissement en
jours de classe (défaut 3, 0–15). AUCUNE donnée d'élève.

**Schéma 0006** (idempotent, à coller APRÈS 0005 ; « Success. No rows returned » ; vérifié sur Postgres 16
local, 0001 → 0005 + données puis 0006 exécuté CINQ fois et 0002 → 0005 relancés après lui, données
identiques — 135 vérifications, outils `agenda-evenements/test_sql.py` du dossier de travail).
**Recolle 0006 si tu l'avais déjà collé** avant l'ajout de l'absence du professeur : la liste des types est
la contrainte `evenements_type_check` (nom que Postgres avait donné au CHECK de colonne de la première
version), retirée et reposée à CHAQUE exécution par un seul `alter table … drop constraint if exists …, add
constraint …` juste après le `create table if not exists` (la colonne `type` n'a plus de CHECK en ligne) ;
idem pour `evenements_absence_professeur` (`type <> 'absence_professeur' or (toutes_classes and not
accompagne)`). Vérifié (`agenda-absence/test_absence_sql.py`, 108 vérifications) : ancien 0006 + événements
de tous les anciens types puis nouveau 0006 ×5 (données, RLS, politiques, droits, déclencheurs identiques ;
seules ces deux contraintes changent), nouveau 0006 seul ×3, 0002 → 0005 relancés après, absence acceptée
(journée, heures, deux jours), « certaines » / « J'accompagne » / `classe_id` / liaison refusés (23514), RLS
croisé, `anon`, suppression de compte ; les 135 vérifications d'origine repassent. La contrainte qui
imposerait des classes à « certaines » n'existe pas (événement sans classe restante ignoré par le site) :
rien à changer puisque l'absence est toujours « toutes ».

| Table | Colonnes | Contraintes |
| --- | --- | --- |
| `evenements` | `proprietaire`, `ecole_id`, `type` (8 valeurs, `evenements_type_check`), `intitule` (≤ 120, vide = nom du type), `du`, `au`, `journee_entiere`, `heure_debut` / `heure_fin` (0–15 : H0 permise comme 0004), `toutes_classes`, `accompagne`, `classe_id` + `chapitre` (« niveau/slug ») de l'interro, dates | `au >= du`, ≤ 366 jours, années 2000–2100 ; journée entière ⟺ heures NULL, sinon fin ≥ début ; interro ⟺ `classe_id` + une date + pas « toutes » + pas « J'accompagne » (sinon `classe_id` et `chapitre` NULL) ; absence ⟹ « toutes » et pas « J'accompagne » ; FK `(ecole_id, proprietaire) → ecoles` et `(classe_id, ecole_id, proprietaire) → classes` (cascade, ON UPDATE CASCADE : l'interro suit sa classe qui change d'école) |
| `evenements_classes` | `evenement_id`, `classe_id`, `ecole_id`, `proprietaire` | clé `(evenement_id, classe_id, proprietaire)` ; FK `(evenement_id, ecole_id, proprietaire) → evenements` et `(classe_id, ecole_id, proprietaire) → classes` (cascades) : un événement à soi, une classe à soi DE LA MÊME ÉCOLE |
| `periodes_bulletin` | `proprietaire`, `ecole_id`, `annee_scolaire` (« 2026-2027 », années consécutives), `numero` (1–8), `remise` (1er août → 31 juillet de l'année) | uniques `(proprietaire, ecole_id, annee_scolaire, numero)` et `(proprietaire, ecole_id, remise)` ; FK école (cascade) |
| `carnet_reglages` | + `seuil_avertissement` (défaut 3) | `carnet_reglages_seuil_valide` 0–15 |

Liaison plutôt qu'un tableau `uuid[]` : un élément de tableau ne porte pas de clé étrangère (il faudrait
un déclencheur pour vérifier propriétaire ET école, et rien ne retirerait une classe supprimée) ; la FK
composée le garantit, la cascade nettoie, le RLS s'applique ligne par ligne. Déclencheurs SECURITY INVOKER
(`search_path = ''`) : `evenements_classes_coherence` (pas de liaison sur un événement « toutes » ou une
interro — 23514), `evenements_retirer_liaisons` (passage à « toutes », à interro ou changement d'école →
liaisons retirées), `classes_change_ecole_agenda` (une classe qui change d'école quitte les événements de
l'ancienne). RLS des trois tables comme 0002 (`proprietaire = auth.uid() and est_actif()`, `anon` sans
droit, l'admin ne voit rien) ; `supprimer_mon_compte()` inchangé (cascade).

**0006 pas appliqué** : `agendaDonnees.ts::chargerAgenda` renvoie `AGENDA_INACTIF` (tables absentes —
`ErreurCarnet.tableAbsente` — ou colonne `seuil_avertissement` inconnue) ; le carnet marche comme avant
(aucune heure barrée, rien de nouveau dans Aujourd'hui / Ma semaine / la page classe) ; « + Événement »
ouvre le panneau avec « Agenda pas encore activé : colle le fichier 0006_agenda.sql… », Réglages affiche le
même message à la place des périodes. Une panne de lecture de l'agenda ne bloque pas le carnet.

**Règles de calcul** (`lib/agendaEvenements.ts`, PUR, 126 vérifications esbuild + node — dont le scénario
exact des maquettes : 5e B, 7 h prévues du jeu. 3/12 au ven. 11/12, − théâtre, − JP = 5 h ; 2 jours pour
corriger le 9/12 ; interro du 14/12 → période 3 —, Noël / Toussaint, plusieurs jours, J'accompagne dans la
même école et dans une autre, toutes / certaines, période sans date suivante, renumérotation) :
- Heure supprimée (`raisonSuppression`) : événement non-interro du jour qui CONCERNE la classe (interro :
  sa classe ; « toutes » : les classes de SON école ; sinon les liées encore existantes) et couvre l'heure
  (journée entière, ou numéro entre `heure_debut` et `heure_fin`) — prioritaire —, sinon événement
  « J'accompagne » d'autres classes : journée entière → toute la journée (toutes écoles) ; certaines heures →
  même école par numéro, autre école par recouvrement de la plage horaire (grille de l'école de
  l'événement). À égalité, le plus ancien créé. Événement « certaines » sans classe restante : ignoré.
- `predicatSuppression` → option `supprimee` de `horaire.ts` (`creneauxDuJour`, `creneauxOublies`,
  `heuresRestantes`, filtre `garder` de `creneauxSemaine`) : sans elle, comportement d'avant (les suites
  horaire 116, heure zéro 82, carnet 85, agenda 103 repassent). Une heure supprimée n'est ni « à noter », ni
  « à rattraper », ni comptée dans « Heures restantes ».
- `journeeAgenda(date)` : créneaux qui ont lieu + `supprimes` (heures consécutives même classe même
  événement regroupées) + événements du jour ; `journeeCarnet.ts::lignesDuJour` / `grilleSemaine` reçoivent
  l'agenda en option (ligne / cellule `supprime`).
- Jours de classe (`joursDeClasse(apres, jusqua, ecole)`) : APRÈS `apres`, jusqu'à `jusqua` INCLUS, jours
  ouvrables hors congés FWB et hors événements « journée entière + toutes les classes » de l'école — une
  absence du professeur d'une journée entière en est un, une absence de certaines heures non
  (`texteSansCours` : « (la journée pédagogique ne compte pas) », « (ton absence ne compte pas) », article
  par type : « le voyage scolaire », « le conseil de classe »…).
- Absence du professeur (`titreEvenement` / `motifCourt`) : « Absence du professeur (formation) » —
  l'intitulé en précision, jamais à la place du type, minuscule initiale sauf sigle ; « Pas cours — absence
  du professeur (formation) » sur les heures barrées (puce courte « Absence » dans Aujourd'hui), ligne
  « Absence du professeur (formation) − n h » du compteur ; `quiTexte` : « toutes tes classes » (« … de
  l'école » s'il a des classes ailleurs). Tests : `agenda-absence/absence.test.ts` (45 vérifications, dont
  jeu. 10 → ven. 11/12 de la 1re à la 3e heure : 4e A · 2 h — 5e B · 2 h, l'autre école intacte, compteur,
  heures restantes, à rattraper, jours de classe).
- Période d'une date : première remise ≥ date (même année scolaire) ; après la dernière → `numero + 1`,
  remise `null` (« date de remise pas encore fixée dans tes réglages »).
- Avertissements (`avertissementsInterro`) : « apres » si la date est STRICTEMENT après la remise de la
  période en cours (prochaine remise ≥ aujourd'hui, même année) — « Comptera pour la période n » + raison ;
  « peu-de-temps » si jours de classe entre l'interro (exclue) et la remise de SA période (incluse) ≤ seuil
  — le jour de la remise compte (mer. 9/12 → ven. 11/12 = 2 : jeu., ven.). Les deux peuvent coexister.
- Heures effectives (`compteurHeures`) : heures de l'horaire de la classe d'aujourd'hui (heures déjà
  commencées exclues) à `jusqua` inclus, congés FWB déduits (« prévues »), moins une ligne par événement
  (« − n h », détail « jeu. 3/12 · 3e h », au-delà de deux dates « du … au … »), accompagnement compris.
  Jusqu'à la prochaine remise ET jusqu'à la fin de l'année (`finDAnnee` : veille de la session d'examens de
  JUIN de l'école qui concerne la classe, sinon dernier jour de classe FWB).
- Renumérotation des périodes (`planRenumerotation`) : P1 = la plus tôt ; ordre des mises à jour qui ne
  heurte jamais l'unicité (montées du plus grand au plus petit, puis descentes) ; une date déplacée au-delà
  d'une voisine est refusée (« … supprime cette période et ajoute-la à sa nouvelle date »).
- Formats : « jeu. 3/12 », « vendredi 11/12 », réglages « ven. 04/06/2027 », ordinaux « 1re / 3e », H0.

**Interface** (`components/carnet/` + `agenda.css`, importé par `CarnetPage` après `carnet.css`) :
- `ContexteCarnet` gagne `agenda`, `ctxAgenda` (horaire + événements + classes, `null` sans 0003 ou 0006),
  `nouvelEvenement(prerempli)`, `ouvrirEvenement(e)` ; panneau `{ type: 'evenement' }` dans `CarnetPage`.
- `FormulaireEvenement` (dans `PanneauLateral`) : type en puces (radios ; « Absence du professeur » après
  « Conseil de classe », icône personne barrée, teinte `--bad`), intitulé (« Intitulé (facultatif) » pour
  l'absence, qui remplace Toutes / Certaines et « J'accompagne » par « Toutes tes classes : tes heures de
  cours pendant … sont supprimées »), école (si plusieurs),
  du / au, « Journée entière » / « Certaines heures » (de la / à la : numéros de la grille de l'école,
  « heure zéro (H0) »), « Toutes » / « Certaines » (pastilles = cases), « J'accompagne », résumé « Heures
  supprimées : 5e B · 3e h — 6e C · 4e h (tu accompagnes). Rien n'est noté… » ; Interrogation : classe, date,
  heure facultative (créneaux de la classe ce jour-là), chapitre (niveau de la classe), avertissements en
  direct, « Enregistrer l'interrogation ». Supprimer : confirmation DANS le panneau (focus Annuler, Échap
  l'annule sans fermer le panneau). Toucher un événement (bandeau, case barrée, puce, ligne) rouvre le même
  formulaire. Aucun champ numérique.
- `Aujourdhui` : « + Événement » ; bandeaux des événements du jour (« Théâtre — 5e B (3e à 5e heure). Tu
  accompagnes : … ») ; heures supprimées barrées « Pas cours — théâtre … » / « Pas cours — tu accompagnes la
  5e B : … » + puce du type, sans « Noter » ; « Interro · Suites ⚠ 2 jours pour corriger » sur le créneau ;
  repère « Remise des points P2 : vendredi 11/12 — dans 5 jours de classe (…) » (une ligne par école qui a
  des périodes) ; carte « Heures de cours effectives d'ici le 11/12 » (classes de l'horaire, liens vers la
  page classe). « À rattraper » et la pastille « n à noter » ignorent les heures supprimées.
- `MaSemaine` : « + Événement » ; rangée d'en-tête par jour (événements sans heure de cours propre, puce
  « Remise des points P2 ») ; cases « pas cours » barrées ; interro dans la case ; téléphone : mêmes puces
  au-dessus du jour ; colonne « Heures effectives restantes » (→ remise, → juin), carte de remise (« P3
  ensuite »), « Événements de la semaine » ; `Planification` déduit les heures supprimées.
- `PageClasse` → `HeuresEffectives.tsx::CompteurClasse` : deux grands chiffres (bandeau sombre), « Détail
  jusqu'au 11/12 » ligne par ligne (horaire hebdomadaire, prévues, chaque événement « − n h », il reste),
  « À venir pour la 5e B » (puces, avertissements), « + Événement pour la 5e B ».
- `AgendaPeriode` : « Événements de la période » (classe choisie : ceux qui la concernent ou dont
  l'accompagnement touche ses heures), heures barrées « Pas cours : 5e B · 3e h — … », « + Événement ». Le
  document imprimé / Smartschool de l'agenda est INCHANGÉ (séances seulement).
- Réglages (« Réglages du carnet ») : `ReglagesAgenda` (école si plusieurs, année scolaire en cours / suivante,
  P1 … Pn avec « · examens de décembre ensuite » quand une session d'examens de l'école commence dans les
  21 jours, crayon → date + Enregistrer / Annuler / « Supprimer la période » avec confirmation dans la page,
  « + Ajouter une période », seuil − / + enregistré à chaque clic) puis le réglage d'horaire d'avant.
- Panneau « Évaluations et examens » : `EvaluationMatiere` ajoute `cid=<classe>` à `urlEvaluationMatiere` ;
  le panneau le retire de l'URL et affiche `AvertissementEvaluation` (lecture de la classe + `chargerAgenda`
  par `import()`, `avertissement-evaluation.css`) d'après le champ Date de l'en-tête : « Comptera pour la
  période 3 — évaluation du 14/12 pour la 5e B… », « Peu de temps pour corriger… ». Classe inconnue (panneau
  ouvert sans passer par le carnet), feuille d'exercices, 0006 absent ou aucune période : rien.

**Vérifications** (dossier de travail `agenda-evenements/` : `test_sql.py`, `agenda-evenements.test.ts`,
`faux-supabase.js` étendu — tables, option `agendaAbsent`, contraintes, déclencheur, cascades —,
`donnees.mjs` = scénario des maquettes, jeudi 3/12/2026 9h40, `parcours.mjs`, `captures.mjs`) : Playwright
sur un build `NODE_ENV=development vite build --mode test`, iPhone 13 et 1 280 px, clair et sombre : 439
vérifications (heures barrées partout, bandeaux, repère de remise, compteurs = valeurs de la logique pure,
semaine, création / modification / suppression de chaque type, J'accompagne, erreurs, Échap, avertissements
dans le formulaire et dans le panneau d'évaluation — et rien sans `cid` —, périodes : ajout au milieu,
suppression, date refusée, seuil, agenda d'une période, 0006 absent, cibles ≥ 44 px, aucun champ
numérique, `scrollWidth` = largeur, 0 erreur console).

**Mise en service** : SQL Editor → New query → coller TOUT `0006_agenda.sql` → Run → « Success. No rows
returned » ; recharger `/carnet` → Réglages → « Périodes du bulletin » (dates de remise) → « + Événement ».
Déjà collé avant l'ajout de l'absence du professeur : recoller TOUT `0006_agenda.sql` (même résultat, rien
n'est perdu) — sinon l'enregistrement d'une absence est refusé : `ErreurCarnet` reconnaît
`evenements_type_check` (23514) et affiche « Type d'événement inconnu du serveur : recolle tout le fichier
…0006_agenda.sql… ».
À vérifier contre le vrai projet : création d'un événement « certaines classes » (liaison), interro,
périodes et seuil.

### Devoirs, évaluations et texte en rubriques (`supabase/migrations/0007_devoirs_evaluations.sql`, maquettes « Noter » et « Texte » du 24/11/2026)

Décisions de l'utilisateur (maquettes validées) : le panneau « Noter la séance » gagne un bloc **Devoir**
(consigne, « Pour le », exercices en ligne joints) et un bloc **Évaluation** (annoncer une interro, interro
faite aujourd'hui, contrôle / bilan) ; le texte « Copier pour Smartschool » devient un texte en **rubriques
activables** (🎯 Objectif, 📘 Vu en classe, 🧭 Compétences travaillées, ✏️ Pour s'entraîner, 📌 Devoir pour
le …, 📅 Interro annoncée), choix mémorisé dans les réglages. AUCUNE donnée d'élève.

**Schéma 0007** (idempotent, à coller APRÈS 0006 ; « Success. No rows returned ») — des COLONNES, pas de
nouvelle table : un devoir et une évaluation sont notés avec une séance (un par séance), lus et écrits
avec elle ; les politiques RLS de 0002 (`proprietaire = auth.uid() and est_actif()`, toutes opérations,
`anon` sans droit) couvrent déjà ces colonnes, sans jointure ni seconde écriture qui pourrait échouer à
moitié. L'interro annoncée reste un ÉVÉNEMENT de l'agenda (0006 : une seule source pour sa date et son
heure, modifiable depuis l'agenda) ; la séance n'en garde que le lien.

| Table | Colonnes ajoutées | Contraintes |
| --- | --- | --- |
| `seances` | `devoir_pour` date, `devoir_generateurs` jsonb (`[]`), `objectif` text (`''`), `competences` jsonb (`[]`), `evaluation_type` (`annonce` / `faite` / `bilan`, NULL), `evaluation_parties` jsonb (`[]`), `evaluation_evenement` uuid | `seances_devoir_pour_valide` (≥ `date_seance`, ≤ + 366 j) ; `tableau_de_textes` : exercices ≤ 100 × 40, compétences ≤ 12 × 80, parties ≤ 100 × 80 ; objectif ≤ 300 ; `seances_evaluation_coherente` (sans type : ni parties ni lien ; « faite » : pas de lien) ; FK COMPOSÉE `seances_evaluation_evenement_du_proprietaire (evaluation_evenement, proprietaire) → evenements (id, proprietaire) ON DELETE SET NULL (evaluation_evenement)` (contrainte ajoutée `evenements_id_proprietaire_uniq` ; liste de colonnes de SET NULL : Postgres ≥ 15, Supabase l'est) |
| `carnet_reglages` | `rubriques` jsonb (NULL = défaut), `competences_transversales` jsonb (NULL = liste proposée) | `rubriques_texte_valides(j)` (objet, clés `objectif`/`processus`/`transversales`/`liens`/`emojis`, valeurs booléennes ; `immutable`, `search_path = ''`, `anon` sans droit d'exécution) ; liste ≤ 12 × 80 |

Lier l'interro d'un autre professeur : 23503 (sans rien révéler) ; supprimer l'interro dans l'agenda remet
seulement le lien à NULL (la séance garde son type « annonce » : le texte omet alors la ligne de l'interro
et le formulaire dit « supprimée de l'agenda : Enregistrer la recrée ») ; supprimer la classe emporte
séances et interros (cascades existantes) ; `supprimer_mon_compte()` inchangé. Vérifié sur Postgres 16
local (faux schéma `auth`, 0001 → 0006 + données, 0007 ×4, 0002 → 0006 relancés après lui puis 0007 encore :
données, contraintes, politiques, droits et déclencheurs identiques) : 100 vérifications (dossier de
travail `carnet-devoir/test_sql.py` : valeurs par défaut des anciennes lignes, écriture / relecture, toutes
les limites — 23514 —, NOT NULL — 23502 —, interro d'un autre — 23503, superutilisateur compris —, RLS
croisé, insertion au nom d'un autre — 42501 —, `anon` — 42501 —, SET NULL, compte désactivé, cascade de la
classe, suppression de compte).

**0007 pas appliqué** : `carnetDonnees.ts::chargerSeances` lit avec les colonnes de 0007 et, sur 42703 /
PGRST204 mentionnant l'une d'elles (`colonne0007Absente`), relit SANS → `devoirs: false` ; `ligneSeance`
n'écrit alors jamais ces colonnes ; `lireReglagesTexte` → `actif: false` (défauts). Le carnet marche comme
avant : la consigne du devoir reste (colonne de 0002), « Pour le », les exercices joints et le bloc
Évaluation affichent « Pas encore activé : … colle le fichier 0007_devoirs_evaluations.sql… »
(`FormulaireSeance.tsx::MessageDevoirsInactif`), le texte en rubriques se copie (rubriques réglables pour la
session, rien de mémorisé), Réglages affiche le même message à la place de la liste. Un 23514 / 23503 de ces
colonnes a son message (`ErreurCarnet`).

**Logique PURE** (`lib/carnetDevoirs.ts`, 98 vérifications esbuild + node, `carnet-devoir/devoirs.test.ts`) :
- `prochainsCours({ classeId, apres, grilles, cases, evenements, classes, n })` : jours de cours EFFECTIFS
  de la classe strictement après `apres` (horaire de la classe, week-ends / congés / vacances FWB exclus par
  `creneauxDuJour`, heures supprimées par l'agenda exclues par `predicatSuppression` — journée pédagogique,
  sortie de la classe, absence du professeur, « J'accompagne » ; une interro ne supprime rien), avec le
  premier créneau du jour ; horizon 120 jours ; classe sans case → `[]`. `choixDeLaDate` (puce retrouvée à la
  modification), `dateCourteDevoir` (« jeu. 26/11 »). Tests : maquette (mar. 24/11 → jeu. 26/11, lun.
  30/11), Noël, Toussaint + fête des morts, Armistice, mardi gras, carnaval, JP, absence, sortie de la
  classe ou à d'autres heures, J'accompagne, voyage de toute l'école.
- `devoirsARendre(seances, date, classe?)`, `devoirsEntre`, `aUnDevoir` (consigne OU exercices joints),
  `resumeDevoir`.
- `processusDeduits(generateurs, processusDe)` : processus des exercices faits ET joints au devoir ; la
  table (`evaluationPayload.ts::GENERATEURS_EVALUATION_PILOTE`, `processus ?? 2` comme `lignesInitiales`)
  est INJECTÉE ; générateur absent de la table : ignoré, jamais deviné.
- `objectifPropose(parties, chapitre)` : « Je suis capable d'expliquer et d'utiliser : <titres des
  sous-parties cochées, ou titre court de la section entière> . » — il n'existe PAS de champ « objectif »
  dans le contenu ; la phrase est une PROPOSITION à reformuler, jamais présentée comme venant du programme.
  `essentielsDesParties` : « L'essentiel » des sections touchées, montré à côté comme aide (jamais copié).
- `donneesTexteAgenda(seance, r, { lienGenerateur, processusDe, evenement, objectif, transversales })` →
  `texteAgenda(d, rubriques)` / `htmlAgenda(d, rubriques)` : en-tête « Mardi 24 novembre 2026 · H4 (11h35 →
  12h25) · 5Ge », « MATHÉMATIQUES — Chapitre 3 : Suites », puis les rubriques non vides séparées par une ligne
  vide : objectif ; « • § 3 Titre » + « – sous-partie » + lien de l'ancre ; « • Processus : Appliquer (…) ·
  Transférer (…) » et « • Transversales : … » (rubrique omise si les deux sont coupés ou vides) ; « • titre —
  lien » des exercices faits ; « Devoir pour le jeudi 26/11 » (ou « Devoir ») + consigne + exercices joints ;
  « Interro annoncée : lundi 7/12 (H2) — § 2 et § 3 (suites géométriques, convergence et divergence). »
  (« Contrôle-bilan annoncé : … », « 📝 Interro faite en classe — … »). Rubriques (`Rubriques`, maquette) :
  objectif, processus, transversales, liens, émojis — Vu en classe, Pour s'entraîner, Devoir et Interro
  apparaissent dès qu'ils ont un contenu. HTML : titres en gras, listes imbriquées, liens cliquables.
  La remarque n'est JAMAIS copiée. `lireRubriques` / `lireCompetences` (tolérants), `erreurCompetence`.
- `COMPETENCES_TRANSVERSALES_DEFAUT` (S'approprier une situation · Raisonner et argumenter · Communiquer
  en langage mathématique · Généraliser et structurer · Utiliser un outil numérique) : liste PROPOSÉE, pas
  officielle — l'école peut suivre FESeC ou WBE (pas encore précisé par l'utilisateur) : renommable,
  complétable, supprimable dans les réglages.
- `carnet.ts` : `Seance` / `SaisieSeance` + champs facultatifs de 0007, `TypeEvaluation`, `OBJECTIF_MAX`,
  `erreursSeance` (`devoirPour` : pas avant la séance, ≤ un an ; `objectif` ≤ 300).

**Interface** :
- `FormulaireSeance` (titre « Noter la séance ») : blocs repliables `BlocFormulaire` (bouton
  `aria-expanded`, résumé quand replié — « 2 parties · 2 exercices », « pour le jeu. 26/11 », « interro
  lun. 7/12 ») : Matière vue (chapitre, parties, exercices faits — inchangés), Devoir (consigne ; « Pour le » =
  puces radio « prochain cours · jeu. 26/11 » / « lun. 30/11 » / « Autre date… » + `type="date"`, prochain
  cours d'office ; sans horaire : autre date seule ; exercices en ligne à joindre = générateurs du chapitre ;
  note « Le devoir apparaît aussi dans l'agenda du jeudi 26/11 (« À rendre ») et dans la page de la
  classe »), Évaluation (type en puces ; « Pas d'évaluation pour cette séance » pour retirer ; annonce /
  bilan : date — proposée au premier cours au moins une semaine après — et heure facultative = créneaux de
  la classe ce jour-là ; parties = sections déjà vues par la classe dans le chapitre + cochées aujourd'hui,
  toutes cochées ; `AvertissementsInterro` de 0006 ; « Préparer l'évaluation » = `urlEvaluationMatiere`
  (`?matiere=` + `classe` + `cid`) et « Choisir dans mon coffre » = `/coffre?niveau=<levelSlug>&q=<titre
  court du chapitre>`, LIENS dans un nouvel onglet : la saisie reste dans le panneau), Remarque privée, aperçu
  du texte. Pied : Annuler · Enregistrer et copier · Enregistrer (principal). Annonce / bilan sans 0006 :
  puces désactivées + `MessageAgendaInactif`.
- `CarnetPage.enregistrerSeance(s, copier, annonce)` : annonce / bilan → crée (ou MET À JOUR, jamais de
  doublon) l'événement « Interrogation » (intitulé « Contrôle-bilan » pour un bilan, chapitre de la séance),
  puis la séance avec `evaluation_evenement` ; échec de la séance → l'interro qu'on vient de créer est
  retirée ; passer à « faite » ou retirer l'évaluation supprime l'interro liée. Message « Séance enregistrée.
  Interro du lundi 7/12 ajoutée à l'agenda. ». Supprimer une séance garde son interro dans l'agenda.
- Copie : « Copier pour Smartschool » (`ActionsSeance`, « Enregistrer et copier ») = `contexteCarnet.ts::
  textesSeance` avec les rubriques mémorisées ; l'objectif n'y figure que s'il a été validé dans le panneau
  du texte (la phrase proposée n'est jamais copiée sans relecture). Le menu « … » gagne « Texte pour l'agenda
  scolaire (rubriques)… » → `TexteAgenda.tsx` (panneau large `PanneauLateral large`, 1 180 px) : texte exact à
  gauche (`<pre>`), à droite « Ce que contient le texte » (5 cases de la maquette, mémorisées dès qu'on les
  change), objectif pré-rempli modifiable (« Reprendre la phrase proposée », L'essentiel replié en aide),
  puces des compétences transversales de la liste (`aria-pressed`, ✓ ; une compétence cochée puis renommée
  dans la liste reste affichée), « Copier pour Smartschool » (objectif et compétences enregistrés avec la
  séance, `enregistrerTexteSeance`). L'agenda d'une période garde son texte d'avant (`texteSmartschool`).
- Processus : table chargée À PART (`components/carnet/processusCarnet.ts`, `import()` de
  `evaluationPayload.ts` — ≈ 1,9 Mo / 0,5 Mo compressé, partagé avec le panneau des évaluations — lancé 400 ms
  après l'affichage du carnet) ; avant son arrivée, le texte n'a pas de ligne « Processus ».
- « À rendre » (`DevoirsARendre.tsx`, bouton qui ouvre la séance où le devoir a été donné) : Aujourd'hui
  (sur le premier créneau de la classe ce jour-là, sinon liste en tête), Ma semaine (rangée d'en-tête du
  jour, à côté des événements et des remises), page de la classe (« À rendre en 5Ge », 4 semaines),
  Agenda d'une période (« Devoirs à rendre de la période »). Carte de séance : « Devoir pour le jeudi 26/11 »,
  exercices joints, « Évaluation : interro annoncée le lundi 7/12 (H2) — § 2, § 3 ».
- Réglages du carnet : `ReglagesTexteAgenda` (rubriques par défaut ; « Mes compétences transversales » :
  renommer — Entrée / Échap —, retirer, ajouter — doublon refusé, 12 au plus —, « Revenir à la liste
  proposée » ; « pas une liste officielle … (FESeC, WBE…) »).
- Coffre : `?q=` pré-remplit la recherche, `?niveau=` filtre le niveau s'il est présent dans le coffre ;
  les deux sont retirés de l'adresse après lecture.
- Styles : fin de `carnet.css` (blocs sur fond `--paper`, puces `.agenda-choix` de l'agenda, `.carnet-a-rendre`
  sur `--accent-soft`, compétences cochées `--good-soft` ; clair et sombre par les jetons).

**Vérifications** (dossier de travail `carnet-devoir/` : `devoirs.test.ts`, `test_sql.py`, `faux-supabase.js`
étendu — colonnes 0007, option `devoirsAbsent` (42703 / PGRST204), contraintes, SET NULL —, `donnees.mjs` =
maquette, mardi 24/11/2026 12h30, `parcours.mjs`, captures dans `captures/`) : Playwright sur un build
`NODE_ENV=development vite build --mode test` (variables Supabase factices dans `.env.test.local`, non suivi),
iPhone 13 et 1 280 px, clair et sombre — 363 vérifications : puces « Pour le » (maquette, JP du 26/11 qui
décale à lun. 30/11), chaque « Pour le » enregistré puis retrouvé, date avant la séance refusée, exercices
joints, interro annoncée (événement créé : date, heure, classe, chapitre ; avertissement « 4 jours de
classe »), faite (événement retiré), contrôle-bilan (« Contrôle-bilan », journée), nouvelle annonce = même
événement mis à jour, « À rendre » dans Aujourd'hui / Ma semaine / page classe / agenda d'une période,
`?matiere=` → panneau d'évaluation « Matière vue en 5Ge : 2 sections », lien du coffre, copie relue (texte et
HTML) avec rubriques coupées / rétablies, collage réel dans un `<textarea>` et en HTML, objectif et
compétences enregistrés, compétences renommées / ajoutées / retirées (doublon refusé), 0007 absent (messages,
séance enregistrée sans ces colonnes, aucune écriture de colonne 0007, copie), cibles ≥ 44 px, aucun champ
numérique, `scrollWidth` = largeur, 0 erreur console. `npm run build` : 24 pages.

**Mise en service** : SQL Editor → New query → coller TOUT `0007_devoirs_evaluations.sql` → Run → « Success.
No rows returned » ; recharger `/carnet` → Noter la séance → blocs Devoir et Évaluation ; Réglages → « Texte
pour l'agenda scolaire » (adapter la liste des compétences au programme de l'école). À vérifier contre le
vrai projet : séance avec devoir pour le prochain cours, interro annoncée (événement créé, lien), copie dans
Smartschool (émojis lisibles ? sinon décocher « Émojis de section »).

### Générateurs de l'évaluation annoncée (`supabase/migrations/0008_evaluation_generateurs.sql`, décision du 24/11/2026 : « toutes les propositions »)

Dans le bloc **Évaluation** de « Noter la séance » (annonce, contrôle-bilan ET « faite aujourd'hui »), sous chaque section
cochée de « Matière (parties vues) », la liste de SES générateurs — ceux du panneau des évaluations
(`evaluationPayload.ts::GENERATEURS_EVALUATION_PILOTE`, ordre de la table), libellé de la table sans « (id) », sinon titre de
la carte « S'entraîner » du chapitre, sinon nom du document, code en gris, processus en pastille `conc-pc` (couleurs
`--procN`, nom lu par les lecteurs d'écran). Tous cochés quand on coche la section (cocher une section recoche tous ses
générateurs) ; le professeur décoche ceux qu'il ne veut pas ; décocher la section retire ses générateurs. Résumé « 3
exercices sur 6 retenus pour « Préparer l'évaluation » et pour le lien d'entraînement des élèves » ; aucun coché → « …
reprendra les n exercices de ces parties ». Cases ≥ 44 px (`.carnet-eval-gens`, fin de `carnet.css`), lisible à 390 px.
La table arrive par `processusCarnet.ts` (`generateursEvaluation(chapitreSlug)`, même `import()` que les processus, jamais
dans le paquet du carnet) ; avant son arrivée : « Chargement des exercices de ces parties… ».

**Règle de stockage** : `seances.evaluation_generateurs` = générateurs RETENUS ; **vide = tous** ceux des sections évaluées
(règle d'avant 0008, aucune migration de données ; enregistré vide aussi quand tout reste coché — un générateur ajouté plus
tard à la table est alors pris — ou quand rien n'est coché, ce que le résumé dit). Rouverte, la séance recoche les retenus
(décochés = générateurs des sections évaluées absents de la liste) ; un id inconnu de la table (contenu modifié) est gardé
tel quel à l'enregistrement.

**Schéma 0008** (idempotent, à coller APRÈS 0007 ; « Success. No rows returned ») : `seances.evaluation_generateurs jsonb
not null default '[]'` ; `seances_evaluation_generateurs_valides` (`tableau_de_textes`, 100 × 40, comme
`devoir_generateurs`) ; `seances_evaluation_generateurs_coherents` (`evaluation_type is not null or evaluation_generateurs =
'[]'`, comme les parties de 0007) ; commentaire de colonne ; RLS / droits de 0002 rappelés, rien d'autre. AUCUNE donnée
d'élève. Vérifié sur Postgres 16 local (faux schéma `auth`, 0001 → 0007 + données, 0008 ×3, 0002 → 0007 relancés après lui
puis 0008 encore : données, contraintes, politiques, droits identiques) : 52 vérifications (dossier de travail
`annonce-evaluation/test_sql.py` : défaut des anciennes lignes, 100 × 40 accepté, 101 / 41 car. / vide / nombre / objet
refusés — 23514 —, NULL — 23502 —, générateurs sans évaluation ou évaluation retirée en les gardant — 23514, superutilisateur
compris —, RLS croisé, `anon` — 42501 —, compte désactivé, suppression de compte).

**0008 pas appliqué** : `carnetDonnees.ts::chargerSeances` lit avec la colonne, et sur 42703 / PGRST204 la mentionnant
(`colonne0008Absente`) relit sans → `generateursEval: false` (`ContexteCarnet.generateursEval`) ; `ligneSeance` ne l'écrit
alors jamais. Le formulaire garde la liste et le choix : il vaut pour le lien « Préparer l'évaluation » ouvert depuis le
panneau et pour le texte copié à l'enregistrement (« Enregistrer et copier » lit la saisie), pas pour une réouverture ; note
discrète « Pour garder les générateurs choisis, applique la migration 0008 (…) ». 0007 absent : comme avant (bloc
Évaluation « Pas encore activé »).

**« Préparer l'évaluation »** (lien du carnet) : `carnetMatiere.ts::encoderMatiere` ajoute, seulement pour un choix PARTIEL,
`|gen,gen` après les sections d'un chapitre (`5e-4h~suites:suites-geometriques,convergence|5gen15,5gen46,5gen16`) ;
`decoderMatiere` le lit (id mal formé ignoré) ; un lien sans « | » garde le comportement d'avant. Panneau
(`EvaluationGeneratorPanel`, effet `?matiere=`) : avec des générateurs, UN exercice (première variante disponible) sur
chaque générateur COCHÉ seulement (un chapitre du lien sans générateur garde tous ceux de ses sections) ; bandeau « Matière
vue en 5Ge : 2 sections, 3 générateurs choisis dans le carnet (un exercice chacun ; les autres générateurs de ces sections
ne sont pas pris)… » ; boutons **« Composer selon la durée »** (ouvre « Façons de composer », la carte « Préparer
l'évaluation » et son réglage des compétences, et compose) et **« Tout le catalogue »** (lève la limite). État
`generateursCarnet` (clés `composer.ts::cleGenerateurComposer(chapitre, gen)`) → `ContexteComposition.generateursPermis` pour
la façon « evaluation » seulement (les autres façons et le catalogue restent complets) : `composer.ts::unites` ne garde que
ces lignes d'exercice (ni vrai/faux, ni formule, ni autre générateur) ; `processusComposables` aussi (le réglage des
compétences dit « aucun exercice ici » / « aucun exercice parmi les générateurs choisis dans le carnet » — prop `ou` de
`ReglageCompetences`). Message de composition « … Seulement les 3 générateurs choisis dans le carnet. » ; durée remplie <
85 % de la cible (`ResultatComposition.duree`) → « Ces générateurs ne remplissent que ≈ m min sur les 50 min visées : ajoute
des questions à la main, ou « Tout le catalogue » » ; rien de composable → « Rien à proposer avec les 3 générateurs choisis
dans le carnet pour … ». Panneau ouvert sans ces paramètres : rien ne change (`generateursPermis` absent).

**Lien élève dans le texte de l'annonce** (`carnetDevoirs.ts`, texte ET HTML de `TexteAgenda` / « Copier pour Smartschool » /
« Enregistrer et copier ») : sous « 📅 Interro annoncée… » (et « Contrôle-bilan annoncé… », pas « faite »), ligne « Pour
t'entraîner : https://math-belgium.com/{niveau}/{chapitre}/exercices?notions=id1,id2&exos=gen,gen »
(`carnetMatiere.ts::urlEntrainementEleve`, `EvaluationTexte.entrainementEleve`, `PREFIXE_ENTRAINEMENT_ELEVE`) ; `&exos=`
seulement si des générateurs sont retenus ; seulement avec la rubrique « Liens » ; HTML : lien cliquable. Page publique
(assistant « Me préparer à l'évaluation », `.claude/rules/feuilles-evaluations.md`, « Parcours élève ») ; aucun nom d'élève,
rien n'est enregistré.

**Vérifications** (dossier de travail `annonce-evaluation/` : `purs.test.ts` — 19 vérifications : ancien lien décodé et
ré-encodé à l'identique, aller-retour avec générateurs, id mal formé, lien élève, texte et HTML de l'annonce / du bilan /
d'une interro faite, sans liens, sans 0008 —, `faux-supabase.js` étendu — colonne, option `evaluationGenerateursAbsent`
(42703 / PGRST204), contraintes —, `parcours.mjs` sur un build `NODE_ENV=development vite build --mode test`, iPhone 13 et
1 280 px, clair et sombre — 174 vérifications : 2 sections et 6 générateurs cochés d'office, pastilles, 3 décochés,
section décochée / recochée, lien du panneau, cases ≥ 44 px, aucun champ numérique, enregistré puis rouvert (cases
gardées), tout recoché = liste vide et lien d'avant, copie texte + HTML avec le lien élève, panneau du texte, panneau des
évaluations : exactement 5gen15, 5gen46, 5gen16 (un exercice chacun), « Composer selon la durée » : seulement eux,
compétence sans exercice → message, « Tout le catalogue » : d'autres générateurs reviennent, assistant élève : notions
cochées, filtre coché, liste des types sans les générateurs décochés, valeurs inconnues ignorées ; sans 0008 : note,
choix gardé dans le lien et le texte copié, séance enregistrée sans la colonne, colonne jamais écrite ; `scrollWidth` =
largeur, 0 erreur console). Captures dans `annonce-evaluation/captures/`.

**Mise en service** : SQL Editor → New query → coller TOUT `0008_evaluation_generateurs.sql` → Run → « Success. No rows
returned » ; recharger `/carnet` → Noter la séance → Évaluation → décocher un exercice → Enregistrer → rouvrir. À vérifier
contre le vrai projet : la séance rouverte garde les cases ; le texte copié dans Smartschool ouvre l'assistant élève avec
les notions cochées.

## Page « Mon profil » refondue (21/11/2026 : proposition A, style du carnet, AUCUNE migration)

Décision de l'utilisateur (maquettes `AStyleCarnet` / `AStyleTelephone`). RIEN n'a disparu (nom affiché
et sa validation, écoles : ajouter / modifier / supprimer / par défaut, état vide, messages, e-mail,
mot de passe, coffre et déconnexion — dans le menu —, suppression du compte, chargement / indisponible).
- `PageCompte large sansTete` : le `<h1>` est dans le bandeau sombre (initiale, « ESPACE PROFESSEUR »,
  pastilles des écoles) ; `EnTeteCompte` en repli tant que le profil n'est pas prêt.
- `components/compte/MenuEspace.tsx` : menu « Mon espace » (Mon profil · Carnet · Feuilles · Évaluations
  et examens · Mon coffre | Administration si admin · Se déconnecter) ; téléphone : barre du bas
  (Carnet · Feuilles · Coffre · Profil · Plus). Réutilise les CLASSES CSS du menu du carnet
  (`carnet.css`, importé par `ProfilPage`) et `MenuActions` (« … ») sans les modifier — menu unique
  depuis l'harmonisation (fin de fichier).
- Cartes « Sur les copies » (pastille « ✓ enregistré » / « non enregistré », Enregistrer / Annuler),
  « Mes écoles » (couleur = rang, `.carnet-c0…c5` ; par défaut encadrée ; « Mettre par défaut » ; état
  de l'horaire du carnet LU par `import()` de `carnetDonnees.ts::chargerHoraire` : « ✓ Horaire H0–H7 »,
  « Grille H1–H7 · semaine à remplir », « Horaire à remplir », rien si 0003 absent ; lien
  `/carnet/horaire?ecole=<id>` — `MonHoraire` ouvre l'onglet de cette école, sinon l'école par défaut
  comme avant ; « … » Modifier / Supprimer avec confirmation DANS la page — focus sur Annuler, Échap —,
  qui dit que classes, séances et horaire de l'école partent aussi (cascade) ; « + Ajouter une école »
  ouvre le formulaire, ouvert d'office sans école), « Mon compte » (suppression : confirmation intégrée
  au lieu de `window.confirm`, même RPC).
- `components/compte/ApercuCartouche.tsx` (« Ce qui s'imprime ») : `cartoucheDepuisCompte` →
  `cartoucheEffectif`, mêmes morceaux que `morceauxSurtitre`, adresse en ligne méta, pied de page de la
  feuille ; nom SAISI (non enregistré), école par défaut ou ses valeurs en cours de modification (ou la
  future première école) ; ce qui diffère de l'enregistré ou a le focus est surligné (`<mark>`). Colonne
  de droite collante ; contenu étroit (`@container` < 758 px) : en tête, compact.
- Styles `components/compte/profil.css` (jetons, bandeau / panneau sombres dans les deux thèmes).
- Vérifié (Vite de développement + faux client avec `definir_ecole_par_defaut`, données fictives, 1 280 px
  et iPhone 13, clair et sombre) : 172 vérifications Playwright (0 / 1 / 2 écoles, horaire rempli /
  grille seule / vide / 0003 absent, frappe du nom et de l'adresse → aperçu surligné, nom vide refusé,
  par défaut, suppression avec Échap puis cascade, ajout, menu « Plus », lien `?ecole=`, déconnexion,
  cibles ≥ 44 px sur téléphone) ; `scrollWidth` = largeur, 0 erreur console.

## Page « Mon coffre » refondue (21/11/2026 : proposition B « Liste et fiche détaillée », AUCUNE migration)

Décision de l'utilisateur (maquettes `BListe` / `Telephone` + « Ranger par : récents / chapitre » repris de
C). RIEN n'a disparu (chargement, erreur — avec « Réessayer » —, coffre vide avec liens `/exercice` et
`/evaluation`, import des enregistrements du navigateur, renommer avec `erreurTitrePlan`, dupliquer,
supprimer, « Ouvrir dans le panneau » = `routeDuPlan` + `?plan=`, messages `role=status/alert`).
- `routes/CoffrePage.tsx` : `PageCompte large sansTete` + `MenuEspace` (Mon coffre actif), bandeau sombre
  (classes `profil-bandeau…` de `profil.css`, sous-titre « n enregistrements · suivent ton compte… »,
  pastilles par type), bandeau d'import, pastilles de type (comptes après filtres niveau + recherche) et de
  niveau (niveaux présents, seulement s'il y en a ≥ 2), recherche, « Ranger par » (`localStorage`
  `math-belgium-coffre-ranger`, commodité), liste (boutons, `aria-current`) et fiche (`aria-labelledby`).
  Sélection dans `?id=` (`replace` : un retour arrière depuis le panneau rouvre la même fiche ; « Ouvrir »
  pose `?id=` avant de naviguer) ; ordinateur : le plus récent par défaut ; liste et fiche empilées (écran
  étroit) : la fiche est amenée à l'écran. Suppression confirmée DANS la fiche (focus sur Annuler, Échap),
  plus de `window.confirm`. Téléphone (< 760 px) : pas de fiche par défaut ; un choix ouvre un tiroir fixe
  au-dessus de la barre « Mon espace » (réduit : type, date, titre, résumé, « Ouvrir dans le panneau » +
  « … » `MenuActions` — Voir le contenu, Renommer, Dupliquer, Supprimer… ; poignée = fiche complète ;
  × ou Échap ferme et rend le focus à la ligne).
- `lib/coffreResume.ts` (PUR) : AUCUN générateur relancé, tout vient du `PlanDocument` stocké et de
  `chaptersIndex.ts`. Questions = série A rangée par processus comme la copie, tous les vrai/faux = une
  question, exercices d'une même ligne (`ElementPlan.ligne` + générateur + processus) = une question
  (approximation : l'impression regroupe aussi selon la consigne de chaque instance, ce qui demande le
  générateur) ; titre = carte « S'entraîner » du générateur (`titreGenerateur`), question ouverte =
  « Démonstration / Formule / Compréhension — section ». Points stockés ; examen « total fixé » : total
  imprimé (clés de `partiesExamen`) + note de mise à l'échelle ; feuille / remédiation : pas de points ni de
  calculatrice. **Pas de durée** (elle demande `niveauEtDuree` sur chaque instance retirée). Recherche
  (`normaliserRecherche` : sans accents ni casse, ponctuation = espace) sur titre, type, niveau, « ch n »,
  titres complet et court (`titreCourtChapitre`) ; un nombre seul est un mot entier (« ch 1 » ≠ « ch 10 »).
  Lien remédiation → évaluation : `contenu.remediation.titreSource` = titre du coffre ou titre du
  document sans préfixe (renommer l'évaluation dans le coffre ne casse pas le lien) ; plusieurs : même
  niveau, puis la plus récente créée avant ; aucune → « (pas dans ton coffre) ». « Par chapitre » : niveau
  → chapitre (ordre et titres réels) → plus récent d'abord, « Plusieurs chapitres » en fin de niveau,
  remédiation SOUS son évaluation si celle-ci est affichée.
- Styles `components/compte/coffre.css` (après `carnet.css` et `profil.css`, sans les modifier) : type =
  `--sky` / `--accent` / `--plan` / `--good` (`.coffre-t-*`), processus 1/2/3 = `--sky` / `--accent` /
  `--plan` ; miniature papier blanche (cartouche école · professeur de `cartoucheDepuisCompte`).
- Vérifié (Vite de développement + faux client étendu à `plans` — titre vide / type inconnu refusés,
  panne de lecture —, données fictives : 0, 1 et 9 enregistrements des 4 types et 3 niveaux, remédiation
  liée, examen sur 4 chapitres à total fixé, 3 enregistrements locaux ; 1 280 / 1 024 / 800 px et iPhone 13,
  clair et sombre) : 185 vérifications Playwright (filtres, recherche sans accents, rangement, `?id=` et
  rechargement, renommer — vide refusé, Échap —, dupliquer, supprimer — Échap, confirmer, remédiation
  orpheline —, ouvrir puis retour arrière, import, panne puis Réessayer, tiroir : focus, poignée, « … »,
  Échap, ×, cibles ≥ 44 px) ; `scrollWidth` = largeur, 0 erreur console.

## Partage entre collègues (25/11/2026 : `supabase/migrations/0009_partages_plans.sql`)

Décisions du professeur (toutes les recommandations acceptées) : dans « Mon coffre », « Partager » sur un
enregistrement (évaluation, examen, feuille, remédiation : le coffre les range de la même façon) crée un lien
`/partage/<jeton>` + « Copier le lien » ; le destinataire DOIT être un professeur connecté ; il voit titre,
chapitre(s), nombre de questions, durée estimée, « partagé par <nom affiché> », puis « Ajouter à mon coffre ».
**Copie, pas document partagé** : l'ajout met une COPIE dans SES `plans`, rien ne remonte (dans aucun sens).
Contenu partagé = réglages (chapitres, lignes / variantes, points, options, consignes, graines) ; cartouche
école / professeur RETIRÉ (le destinataire imprime avec le sien) ; rien sur les classes ni le carnet. À
l'import : « Mêmes exercices » (mêmes graines, épreuve commune entre classes parallèles — DÉFAUT) ou « Nouveaux
exercices » (même structure, nouveau tirage). Expiration 30 jours ; « Arrêter le partage » le désactive tout
de suite. Pas d'envoi direct par adresse (plus tard si besoin). AUCUNE donnée d'élève.

**Schéma 0009** (idempotent, ne dépend que de 0001, à coller APRÈS 0008 ; « Success. No rows returned ») :

| Table | Colonnes | Règles |
| --- | --- | --- |
| `partages_plans` | `jeton` (64 hex = deux `gen_random_uuid` sans tirets, 244 bits, tiré par la base, unique), `proprietaire` (défaut `auth.uid()`), `plan_id` (origine, NULL si supprimé), `type`, `titre` (1–200), `resume` jsonb (objet ≤ 4 Ko), `contenu` jsonb (copie figée, objet ≤ 2 Mo), `cree_le`, `expire_le`, `revoque` / `revoque_le`, `nombre_ajouts` | FK composée `(plan_id, proprietaire) → plans (id, proprietaire)` ON DELETE SET NULL (plan_id) (contrainte ajoutée `plans_id_proprietaire_uniq`) : un partage ne vise qu'un plan à soi, et survit à sa suppression ; `partages_plans_dates_valides` (expire ≤ créé + 30 j) |
| `partages_ajouts` | `(partage_id, destinataire)` clé, `ajoute_le` | AUCUN droit client : tenue par `ajouter_partage` (un collègue compte une fois) |

- Déclencheur `partages_plans_avant_insertion` (SECURITY INVOKER) : retire `entete.cartouche` du contenu, impose
  `revoque = false`, `nombre_ajouts = 0`, `cree_le = now()`, `expire_le = now() + 30 jours` ; refuse un 101e
  partage ACTIF du professeur (23514, message en français).
- Droits : `anon` RIEN (tables et fonctions) ; `authenticated` : `select`, `delete` et
  `insert (plan_id, type, titre, resume, contenu)` SEULEMENT (droits de colonne : jeton, dates, révocation,
  compteur, propriétaire → 42501) ; pas d'`update` (arrêter = fonction). RLS : le propriétaire lit / crée /
  supprime SES partages, compte actif. Un collègue ne lit JAMAIS la table : aucune liste, aucune recherche →
  aucune énumération ; l'admin ne voit rien de plus.
- `lire_partage(p_jeton)` (SECURITY DEFINER, `search_path = ''`) : professeur connecté ET actif (sinon 42501) ;
  jeton exact au format `^[0-9a-f]{64}$` ; renvoie `statut` `ok` (titre, type, résumé, contenu, `partage_par` =
  `nom_affiche`, dates, `deja_ajoute`, `est_proprietaire`) / `expire` (date seule) / `revoque` (arrêté, ou
  compte de l'auteur désactivé) / `inconnu` — aucun contenu hors `ok`.
- `ajouter_partage(p_jeton, p_mode 'memes' | 'nouveaux', p_contenu)` : mêmes contrôles (P0002 inconnu, P0001
  arrêté / expiré, 22023 mode ou plan invalide) ; `memes` = la copie figée, `nouveaux` = le plan re-tiré envoyé
  par le site (objet ≤ 2 Mo ; le lecteur pourrait de toute façon l'enregistrer) ; cartouche retiré ; insère
  dans `plans` (propriétaire = l'appelant, type et titre du partage) ; compteur +1 au premier ajout d'un
  collègue, jamais pour le propriétaire ; renvoie l'id du nouvel enregistrement.
- `arreter_partage(p_id)` : ses partages seulement (P0002 sinon), définitif (« Partager à nouveau » crée un
  nouveau lien). `supprimer_mon_compte()` inchangé : partages et ajouts partent en cascade avec le profil ;
  les copies déjà ajoutées par les collègues restent.

**Code** :
- `lib/partages.ts` (client injecté) : `listerPartages` (`{ actif: false }` sans 0009), `creerPartage` (résumé
  `resumePartage` + `planSansCartouche`), `arreterPartage`, `lirePartage` (`statut: 'absent'` sans 0009),
  `ajouterPartage`, `partagesAbsents` (PGRST205 / PGRST202 / 42P01 / 42883 / « schema cache »), `PartagesAbsents`,
  `etatPartage` (`actif` / `expire` / `arrete`), `partageDuPlan` (le plus récent de l'enregistrement),
  `urlPartage` (`window.location.origin`), `texteAjouts`, `jetonValide` (un jeton mal formé n'est jamais envoyé).
- `lib/partageTirage.ts` (LOURD, `import()` sur la page du lien seulement) : `nouveauTirage` = pipeline du
  panneau (`construireItemsPayload` → `construirePlan`, nombre de séries du plan, sans cartouche — jamais un
  second moteur ; une ligne « groupe à verdict » re-tire ses variantes réelles, comme tout nouveau tirage) ;
  `peutRetirer` (faux pour une remédiation ou hors génération locale) ; `dureeEstimeePlan` = `dureeEstimeeMinutes`
  des items de la série A (même calcul que la copie, arrondi aux 5 min).
- Coffre (`routes/CoffrePage.tsx`) : partages lus à côté des plans (une panne ne bloque jamais le coffre) ;
  fiche : bouton « Partager » (« Partager à nouveau » après un lien arrêté / expiré), bloc « Partager avec un
  collègue » (`BlocPartage`, `.coffre-partage` de `coffre.css`) : « Partagé · ajouté par n collègue(s) · expire
  le … », lien en lecture seule + « Copier le lien » (focus après création ; repli : sélectionner à la main),
  texte d'aide (connecté, copie, école et nom non transmis), « Arrêter le partage » avec confirmation DANS le bloc
  (focus Annuler, Échap) ; lien arrêté / expiré : « Partage arrêté » / « Lien expiré le … » + compteur. Liste :
  « · partagé » dans la ligne d'un lien actif. Téléphone : « … » du tiroir → « Partager » / « Lien de partage »
  (ouvre la fiche complète). 0009 absente : le bouton affiche « Applique la migration 0009 pour partager : … ».
- Page `/partage/:jeton` (`routes/PartagePage.tsx`, `components/compte/partage.css`, chargée à la demande,
  `noindex`, jamais pré-rendue) : `PageReservee` (visiteur → `/connexion?retour=/partage/<jeton>`, retour après
  connexion) ; `MenuEspace` + bandeau (titre du document, « Partagé par … · lien valable jusqu'au … ») ; carte
  « Ce que contient le document » (partagé par, niveau, chapitre(s), questions · points · séries, durée estimée
  « calcul… » puis « ≈ n min », questions de la série A par compétence) ; carte « Ajouter à mon coffre » (radios
  « Mêmes exercices » — défaut — / « Nouveaux exercices », désactivé avec sa raison pour une remédiation ; avis
  « déjà ajouté » / « ton propre partage ») → « ✓ Ajouté » (focus), « Ouvrir dans le panneau » (`?plan=` : le
  panneau applique l'école et le nom du DESTINATAIRE — `rendrePlan`) et « Voir dans mon coffre ». Refus :
  « Ce partage a été arrêté », « Ce lien a expiré » (30 jours), « Lien de partage inconnu », « Partage pas encore
  activé » (0009 absente).

**Vérifications** (dossier de travail `partage-evaluations/`) :
- `test_sql.py` (Postgres 16 local, faux schéma `auth`, 0001 → 0008 + données, 0009 ×3, 0001 → 0008 relancés
  après, 0009 encore) : 115 vérifications — sortie vide, plans / partages / contraintes / droits identiques à
  chaque relance ; jeton 64 hex différent à chaque lien, 30 jours, cartouche retiré ; jeton / expiration /
  compteur / propriétaire choisis par le client refusés (42501), plan d'un autre (23503), titre vide ou > 200,
  type inconnu, contenu non objet ou > 2 Mo, résumé > 4 Ko (23514), pas d'UPDATE ; un collègue ne voit aucune
  ligne de la table ni de `partages_ajouts` ; `anon` refusé partout ; lecture par jeton exact (mal formé,
  inexistant, en majuscules → inconnu), ajout « mêmes » (graines identiques, sans cartouche) et « nouveaux »
  (plan envoyé gardé, cartouche retiré), compteur de collègues distincts (le propriétaire ne compte pas),
  erreurs 22023 / P0002 ; comptes désactivés (lecteur 42501, auteur → `revoque`) ; arrêt (un autre → P0002,
  idempotent, copies gardées) ; expiration (statut, ajout refusé, > 30 jours refusé même au superutilisateur) ;
  100 partages actifs au plus ; plan d'origine supprimé (lien NULL, copie lisible) ; suppressions de comptes.
- Playwright (`parcours.mjs`, build `NODE_ENV=development vite build --mode test` servi sur :5985, faux client
  `faux-supabase.js` étendu — « serveur » de partages commun aux onglets en `localStorage`, deux onglets = deux
  professeurs, option `partagesAbsent`) : 1 280 px et iPhone 13, clair et sombre —
  81 vérifications : « Partager » → lien `/partage/<64 hex>`, état « Partagé · pas encore ajouté par un collègue
  · expire le » (+ 30 jours), focus sur « Copier le lien », presse-papiers relu, « · partagé » dans la liste,
  insertion limitée aux cinq colonnes, copie figée sans cartouche ; second onglet = autre professeur : titre,
  « partagé par M. Essai » (civilité insécable), niveau, chapitre, questions, durée « ≈ 30 min », « Mêmes
  exercices » coché d'office → copie dans SON coffre aux graines identiques, sans cartouche ; « déjà ajouté » ;
  « Nouveaux exercices » → mêmes lignes, mêmes séries, mêmes générateurs (variantes réelles du groupe à verdict
  de gen1 re-tirées), graines différentes, en-tête gardé ; compteur 1 collègue (même collègue deux fois) ;
  « Ouvrir dans le panneau » → plan chargé avec l'école de B, jamais celle de A ; A voit « ajouté par 1
  collègue » ; « Arrêter le partage » (focus Annuler, Échap, focus rendu, confirmer) → « Partage arrêté »,
  « Partager à nouveau », lien refusé « Ce partage a été arrêté » ; nouveau lien expiré → « Ce lien a expiré »
  et « Lien expiré le … » dans le coffre ; jeton inexistant / mal formé (aucun appel) → inconnu ; remédiation :
  « Nouveaux exercices » désactivé avec sa raison, ajout « mêmes » ; son propre partage → avis ; visiteur non
  connecté → `/connexion?retour=/partage/<jeton>` ; 0009 absente → coffre normal, « Applique la migration 0009
  pour partager », page du lien « Partage pas encore activé » ; téléphone : « … » du tiroir → « Partager »,
  boutons, choix et bouton d'ajout ≥ 44 px ; `scrollWidth` = largeur partout, 0 erreur console. Captures dans
  `partage-evaluations/captures/`.

**Mise en service** : SQL Editor → New query → coller TOUT `0009_partages_plans.sql` → Run → « Success. No rows
returned » ; recharger `/coffre` → choisir une évaluation → « Partager » → « Copier le lien » → l'ouvrir avec
un autre compte professeur → « Ajouter à mon coffre ». À vérifier contre le vrai projet : création du lien
(droits de colonne), lecture par un autre compte, ajout dans les deux modes, arrêt, compteur.

## Page « Administration » refondue (22/11/2026 : proposition B « tableaux » + deux ajouts de C, AUCUN SQL)

Décision de l'utilisateur (maquette `BTableaux`). RIEN n'a disparu (générer avec les mêmes validations,
codes à transmettre + « Copier le lien d'inscription », révoquer, qui a utilisé quel code, liste des
professeurs, désactiver / réactiver — jamais soi-même —, liens `/evaluation` et `/exercice`, messages
`role=status/alert`, chargement). Sans Supabase : `AdminHistorique` INCHANGÉ.
- `AdminPage` : `PageCompte large sansTete` + `EnTeteCompte` en repli tant qu'il n'y a pas de profil
  administrateur actif ; `routes/AdminComptes.tsx` dans `MenuEspace` (Administration active).
- Bandeau sombre (bouclier, « tu ne vois ni les coffres, ni les écoles, ni les carnets… », liens,
  pastilles : actifs, codes en attente, désactivés et « à accompagner » si > 0). Onglets `role=tablist`
  (flèches, Début / Fin, tabindex itinérant) ; `?onglet=codes`, sinon Professeurs.
- Professeurs : recherche nom + e-mail (`normaliserRecherche` : sans accents ni casse, chaque mot), puces
  Tous / Actifs / Désactivés / À accompagner / Sans connexion depuis 30 jours (non vides + Tous + l'active),
  tableau (nom, e-mail, « via K7QM-… · note » en petit, état, inscrit le, dernière connexion relative,
  enregistrements, écoles), ligne choisie = `?prof=<id>` (`replace`). Fiche à droite (téléphone < 760 px :
  cartes + tiroir `PanneauLateral`) : initiale, via le code (code complet + note ; « premier compte » pour
  l'admin sans code), dernière connexion détaillée, « n enregistrements · n écoles » + « tu vois des
  nombres… », Désactiver avec confirmation DANS la fiche (focus Annuler, Échap), Réactiver direct.
- Ajouts de C, côté client : **par quel code** = `invitations.utilise_par === professeurs.id` ; **à
  accompagner** = actif, pas toi, `nombre_plans === 0` (pastille, puce, phrase « Inscrite le …, pas encore
  d'école ni d'enregistrement » / « 1 école renseignée, pas encore d'enregistrement » ; accord d'après la
  civilité du nom affiché). « Sans connexion depuis 30 jours » : actif, pas toi, jamais connecté ou > 30 j.
- Codes : puces En attente (défaut) / Utilisés / Expirés / Révoqués / Tous (même priorité d'état
  qu'avant), tableau (code, note, état + date — « jusqu'au … · encore n jours » —, créé le, utilisé par →
  lien `?prof=`), « … » (`MenuActions`) sur les codes en attente seulement : Copier le lien (presse-papiers,
  repli : champ en lecture seule à copier à la main) et Révoquer (confirmation dans la page).
- « + Inviter » (barre des deux onglets, et l'état vide « Aucun code en attente : + Inviter ») : panneau
  `PanneauLateral` — note « Pour qui ? », nombre (1–50, `lireEntier`, jamais filtré), expiration 7 j /
  30 j (défaut) / sans limite / une date (`finDeJournee` ; vide ou passée refusée) — puis codes à
  transmettre (focus sur la première copie), « Générer d'autres codes » ; l'onglet Codes se recharge et
  marque les nouveaux (« nouveau »).
- Logique PURE `lib/compteAdmin.ts` ; styles `components/compte/admin.css` (après `carnet.css` et
  `profil.css`, sans les modifier ; `page-tool` élargie à 1 320 px pour ce seul écran).
- Vérifié (Vite de développement + faux client étendu aux cinq RPC admin, navigation interne par
  `popstate` — recharger l'application à chaque étape donne `ERR_INSUFFICIENT_RESOURCES` —, données
  fictives : 7 professeurs, 11 codes des 4 états ; 1 280 px et iPhone 13, clair et sombre) : 262
  vérifications Playwright (puces, recherche avec accents, via, à accompagner, fiche et `?prof=`,
  désactiver avec Échap puis confirmer puis réactiver, jamais soi-même, onglets au clavier, filtres de
  codes, lien utilisé par → fiche, copie relue + repli, révoquer avec Échap, générer — validations,
  arguments RPC, sans limite = null —, état vide, erreur de chargement, non-admin, page historique, cibles
  ≥ 44 px, tiroir) ; `scrollWidth` = largeur, 0 erreur console.
- 3e onglet **« Corrections du cours »** (`?onglet=corrections`, 02/12/2026, mode correction 0018) : voir
  `.claude/rules/mode-correction.md`, « Onglet « Corrections du cours » de l'administration ».

## Harmonisation « Mon espace » (22/11/2026 : bandeau sombre + menu unique, AUCUN SQL)

> **Remplacée le 27/11/2026** par « Espace professeur : tableau de bord et quatre portes » (fin de fichier) : le menu
> « Mon espace » ci-dessous (carnet dépliable, barre Carnet · Feuilles · Coffre · Profil · Plus) et le bandeau SOMBRE dans
> l'espace n'existent plus. Ce qui suit reste l'historique (bandeau commun, pastilles du carnet, menu compact des pages
> de conception, barre « Ma feuille · Générer » au-dessus de la barre du bas — toujours vrais).

Décision de l'utilisateur : le carnet et les pages de conception (professeur connecté) prennent le bandeau
sombre et le menu `MenuEspace` du profil, du coffre et de l'administration ; contenu et fonctionnement
des pages inchangés.
- `components/compte/BandeauEspace.tsx` : bandeau commun (classes `profil-bandeau…`, depuis le 22/11/2026 dans `bandeau-espace.css` ;
  pastille ronde, « ESPACE PROFESSEUR », `<h1>`, `apresTitre`, `pastilles` = `<li>`, `fin`). Profil et
  coffre l'utilisent (DOM identique, captures avant / après identiques au pixel près hors chevron du
  menu) ; l'administration garde `admin-bandeau` (jetons `--admin-*`).
- `MenuEspace` = menu UNIQUE : « Carnet de matière vue » se déplie (bouton `aria-expanded`, chevron) en
  Aujourd'hui (« n à noter ») · Ma semaine · Mes classes (couleur + nombre de séances, + Ajouter une
  classe) · Agenda d'une période · Mon horaire · Réglages ; déplié d'office dans `/carnet/*` (prop
  `carnet` : classes, séances, à noter), replié ailleurs (déplié à la main : « Mes classes » au lieu de la
  liste). Défilement en haut / vers l'ancre au changement de sous-page du carnet (repris de `MenuCarnet`).
  Téléphone : UNE barre — dans le carnet Aujourd'hui · Semaine · Classes · Plus (Plus = Agenda, Mon
  horaire, Réglages, puis Mon profil, Mon coffre, Feuilles, Évaluations, Administration si admin, Se
  déconnecter : les trois vues du quotidien en classe à un geste), ailleurs Carnet · Feuilles · Coffre ·
  Profil · Plus (inchangée).
- Carnet (`CarnetPage`) : `PageCompte sansTete` + `EnTeteCompte` en repli ; bandeau « Carnet de matière
  vue » (titre fixe : les vues gardent leur propre titre — date, semaine, classe) avec pastilles
  « Période n · semaine n » (`texteReperes` d'aujourd'hui), « n à noter » (accent) et « n classes »,
  visibles aussi sur téléphone. Le surtitre de repères d'`Aujourdhui` / `MaSemaine` ne s'affiche plus
  que s'il DIFFÈRE de celui du bandeau (autre semaine) : jamais doublé. Tous les états (chargement,
  0002 absent, erreur, sans école) sont dans le même cadre.
- Conception (`components/compte/EspaceConception.tsx`, professeur connecté SEULEMENT : `/exercice`,
  `/…/exercices`, `/evaluation`) : `MenuEspace compact` (colonne d'icônes de 760 à 1 359 px — libellés
  visuellement masqués mais lus, `title`, cibles 48 px —, menu complet dès 1 360 px, `page-tool` élargie
  à 1 440 px : le panneau garde au moins la largeur d'avant), bandeau (icône feuille / évaluation,
  titre — « Feuille d'exercices — Calcul vectoriel » + « 4e · chapitre 6 » sur une page de chapitre —,
  pastilles école choisie · niveau (sauf page de chapitre) · « n exercices choisis », lien « Voir comme
  un élève », même `?vue=eleve`). Pastilles : prop `onResume` du panneau (lecture seule, effet) vers un
  petit magasin (`useSyncExternalStore`) : seul le bandeau se re-rend. Téléphone : la barre « Ma feuille
  · Générer » du panneau est remontée AU-DESSUS de la barre du menu (`.espace-conception
  .conc-barre-mobile`), jamais superposée. Visiteur, élève, « vue élève » et `/admin` historique :
  inchangés (aucun bandeau ni menu).
- Vérifié (Vite de développement + faux client, données fictives du carnet, du coffre et de l'admin,
  heure figée au 20/11/2026 11h50 ; 1 440 / 1 280 / 1 024 / 800 px et iPhone 13, clair et sombre) :
  450 vérifications Playwright (menu déplié / replié au clavier, `aria-current`, classes et compteurs,
  sous-pages, panneau Noter, barre du bas et feuille « Plus », menu d'icônes, pastille = compte du
  panneau, Aperçu, mode examen, vue élève aller-retour, visiteur sans bandeau, `scrollWidth` = largeur,
  0 erreur console hors document blob de l'Aperçu — `ERR_INVALID_URL`, antérieur) ; le parcours du carnet
  refondu (216, dont 25 textes Smartschool, 25 fiches, 4 agendas identiques à la référence) repasse.

## Répartition mémorisée (22/11/2026 : `supabase/migrations/0005_repartition.sql`)

Décision de l'utilisateur : la répartition Connaître / Appliquer / Transférer est RÉGLABLE et la
valeur du professeur est mémorisée dans son profil. Défaut 25 / 50 / 25 (`REPARTITION_PROCESSUS`).
**Sens de 0005 depuis la décision du 22/11/2026** : `profils.repartition` est la répartition d'EXAMEN
du professeur — elle ne vaut QUE pour « Préparer l'examen » (mode examen du panneau), seul endroit où
le réglage mémorisé et « Enregistrer comme ma répartition d'examen » apparaissent. Évaluations et
feuilles d'exercices (« hyper flexible ») : compétences cochées, temps à parts égales, ajustable pour
le document seulement, jamais mémorisé ; assistant élève (visiteurs) : parts égales pour la feuille,
parts au hasard ou réglées par l'élève pour l'évaluation blanche. Aucun changement SQL (colonne, contrainte, droits identiques). Logique de
composition et interface : `.claude/rules/feuilles-evaluations.md` (« Façons de composer »).

**Schéma 0005** (idempotent, ne dépend que de 0001 ; « Success. No rows returned », 0005 exécutée trois
fois sur des données réelles sans rien changer) :
- `profils.repartition jsonb` (`add column if not exists`), **NULL = défaut du site** (tous les profils
  existants, et chaque nouvelle inscription) ; sinon `{"connaitre": 30, "appliquer": 45, "transferer":
  25}`.
- Contrainte `profils_repartition_valide` (ajoutée si absente) = `public.repartition_valide(j)`
  (`immutable`, `set search_path = ''`, `case` sans conversion hasardeuse) : objet à EXACTEMENT ces trois
  clés, nombres entiers écrits sans signe ni décimale (`25` ; `25.0`, `-5`, `"25"`, `null`, booléen
  refusés), chacun ≤ 100, somme 100. Exécution : `revoke … from public, anon`, `grant execute … to
  authenticated` (une contrainte appelle la fonction avec les droits de celui qui écrit).
- Droits : `grant update (repartition) on public.profils to authenticated` (droit de COLONNE, comme
  `nom_affiche` : `est_admin`, `actif`, `id`, dates restent refusés — 42501), `revoke all on
  public.profils from anon`. Lecture : déjà couverte par le `grant select` de 0001. RLS et politiques
  INCHANGÉS : on ne lit que son profil (l'administrateur lit les profils, répartition comprise, comme le
  nom), on ne modifie que le sien et seulement compte actif (`profils_modification`) ; compte désactivé :
  lecture de son profil, modification sans effet (0 ligne). `supprimer_mon_compte()` inchangé (la ligne
  part avec le profil).
- **0001 retouché** (sans effet sans 0005) : son `revoke all … from authenticated` retire aussi les
  droits de colonne ; un bloc `do` redonne `update (repartition)` si la colonne existe. 0001 reste donc
  « relançable sans danger » même après 0005 (vérifié : droits identiques, enregistrement possible).

**Code** :
- `lib/repartitionProcessus.ts` (pur) : `RepartitionPourcents`, `REPARTITION_DEFAUT` (tiré de la
  constante), `repartitionValide` (même règle que la contrainte), `fractionsRepartition`,
  `texteRepartition(compact, r)` (espace insécable avant « % »), `ajusterRepartition` (boutons − / +).
- `lib/compteDonnees.ts` : `lireRepartition(c, id)` — lue À PART de `lireProfil` (inchangé : sans 0005
  rien d'autre ne casse) → `{ actif: true, repartition | null }` ou `{ actif: false }` ;
  `enregistrerRepartition(c, id, r)` (défaut écrit NULL ; `false` si 0005 absente) ;
  `colonneRepartitionAbsente` (42703 / PGRST204 / « schema cache » / « does not exist » mentionnant
  `repartition`). `messageErreur` : 23514 sur `repartition` → « Répartition refusée… ».
- `components/admin/conception/ReglageRepartition.tsx` : `useRepartitionProfesseur(compte)` (état
  `memo` : `sans-compte` / `chargement` / `active` / `absente` / `erreur` ; valeur de session gardée en
  mémoire du module : elle survit au passage `/exercice` ↔ `/evaluation`, pas à un rechargement ; une
  valeur réglée avant la fin de la lecture n'est pas écrasée) et `ReglageRepartition` (panneau « Ta
  répartition d'examen », affiché seulement en mode examen ; la lecture du profil se fait quand même
  au chargement du panneau, sans effet hors examen).
- **0005 pas appliquée** : réglage et composition marchent pour la session ; le panneau affiche
  « Mémorisation pas encore activée : colle le fichier 0005_repartition.sql dans l'éditeur SQL de
  Supabase (SQL Editor → coller tout le fichier → Run). En attendant, ce réglage vaut pour cette
  session. » (aussi après « Enregistrer », qui n'écrit rien). **Sans compte** (Supabase non configuré,
  `/admin` historique) : 25 / 50 / 25 réglable pour la session, pas de bouton « Enregistrer », note
  « Sans compte connecté, ce réglage vaut pour cette session seulement. ».

**Vérifications** (outils dans le dossier de travail `repartition/` : `test_sql.py`, `faux_auth.sql`,
`composer.cjs`, `ui.mjs`, `faux-supabase.js` étendu) :
- Postgres 16 local + faux schéma `auth` (0001 → 0004 + données, puis 0005 ×3, ×2 encore avec des
  valeurs enregistrées, 0001 relancé, 0005 encore) : 93 vérifications — sortie vide (« No rows
  returned »), données identiques, contrainte une seule fois, seuls droits ajoutés = `UPDATE
  (repartition)` d'`authenticated`, RLS / politiques inchangés ; lecture / écriture de SA répartition
  (0/100/0, 100/0/0, clés dans un autre ordre, 33/34/33, NULL, avec `nom_affiche` dans la même
  requête), celle d'un autre refusée (0 ligne, même pour l'admin en écriture), 17 valeurs invalides
  refusées (23514 : somme 95 / 105, clé manquante / en trop / mal nommée, négatif, 25.5, 25.0, "25",
  null, > 100, booléen, tableau, nombre, texte, objet imbriqué, `{}` ; aussi pour le superutilisateur),
  `est_admin` / `actif` / `id` / dates refusés (42501, seuls ou avec `repartition`), ni insert ni delete,
  `anon` (lecture, écriture, fonction : 42501), compte désactivé puis réactivé, inscription après 0005
  (NULL), suppression de compte. Les suites 0003 (90) et 0004 (81) repassent avec 0001 retouché.
- Playwright (Vite de développement, faux client étendu : option `repartitionAbsente` — 42703 en
  lecture, PGRST204 en écriture — et contrainte imitée), 1 280 px et iPhone 13 : 138 vérifications
  (carte et nom accessible, réglage, total 100 à chaque clic, bornes, retour au défaut, enregistrement
  en base, Échap + focus rendu, rechargement → valeur relue, composition qui suit la répartition — 0 %
  jamais choisi —, `/evaluation` avec la valeur du profil puis examen, 0005 absente, sans compte,
  cibles ≥ 44 px, aucun champ numérique, `scrollWidth` = largeur, 0 erreur console). Depuis la
  décision « examen seulement » (dossier de travail `repartition-examen/ui.mjs`, 174 vérifications) :
  feuille et évaluation n'affichent ni la répartition mémorisée ni « Enregistrer » et ne modifient
  jamais le profil ; examen : répartition du profil (20 / 60 / 20) affichée, réglée (20 / 50 / 30),
  enregistrée en base, relue après rechargement.

**Mise en service** : SQL Editor → New query → coller TOUT `0005_repartition.sql` → Run → « Success. No
rows returned » ; recharger `/evaluation` → Document : Examen → « Préparer l'examen » → Modifier →
régler → « Enregistrer comme ma répartition d'examen ». À vérifier contre le vrai projet : enregistrement puis
rechargement (valeur relue), message « Répartition refusée » impossible depuis le site (les boutons ne
produisent que des valeurs valides).

## Bannière, menu « Mon compte » et pages d'accès (22/11/2026 : maquettes « A », AUCUN SQL)

> **27/11/2026** : le menu de la pastille ne garde plus que l'essentiel (nom et e-mail, « Espace professeur », « Retour au
> site élève », Administration pour l'admin, « Se déconnecter ») — voir « Espace professeur : tableau de bord et quatre
> portes ». Les groupes Préparer · Mes outils · Mon compte décrits ci-dessous ont disparu.

Décision de l'utilisateur (« J'accepte tes recommandations ») : bannière A (claire), menu A (liste groupée),
pages de compte telles que dessinées ; bannière B (sombre) et menu en tuiles NON retenus. Champs, libellés,
aides, erreurs, validations et flux Supabase (code d'invitation, lien par e-mail, `?retour=`, `?oubli=1`,
garde des pages réservées) inchangés.
- `SiteHeader` : logo (carré marine arrondi, courbe orange, `aria-hidden`) + « Chapitres de maths »
  (Fraunces, sans retour à la ligne dès 360 px) ; téléphone : loupe = bouton bordé de 44 px ; ordinateur
  (≥ 900 px) : champ de recherche à droite, à côté du compte (`RechercheSite` inchangé) ; fil d'Ariane
  toujours SOUS la ligne. `theme-color` : `#ffffff` en clair, `#161f27` (= `--surface` sombre) en sombre
  (`media`), manifeste PWA `#ffffff` : plus d'orange.
- `MenuCompte` : visiteur → bouton bordé « Professeur » (icône personne, 44 px ; absent de `/connexion`,
  `/inscription`, `/mot-de-passe`) ; connecté → pastille ronde (initiale du `nom_affiche` sans la civilité :
  « M. Essai » → E) + ▾, `aria-label="Mon compte"`, `aria-expanded`, `aria-controls`. Menu `nav` : en-tête
  (initiale, nom, « Espace professeur »), Préparer (Feuilles d'exercices, Évaluations et examens) · Mes outils
  (Mon coffre, Carnet de matière vue) · Mon compte (Mon profil, Administration + badge « admin », admin
  seulement) — mêmes six liens, même ordre ; « Tu es ici » + fond orange pâle + `aria-current="page"`
  (`"true"` sur une sous-page du carnet) ; « Se déconnecter » à part, en rouge. Lignes ≥ 48 px. Téléphone
  (< 760 px) : tiroir par le bas + voile (voile, Échap, lien, glisser vers le bas ; page bloquée dessous) ;
  ordinateur : liste de 300 px ancrée à droite (clic à côté, Échap, Tab hors du menu). Focus sur le premier
  lien à l'ouverture, rendu au bouton (Échap, voile) ; `prefers-reduced-motion` : aucune animation. En-tête
  passé à `z-index: 90` tant que le menu est ouvert (au-dessus des barres fixes des pages).
- Icônes au trait communes : `components/compte/IconesEspace.tsx` (sorties de `MenuEspace`, qui les
  réexporte ; sans dépendance, car `MenuCompte` est dans le paquet principal), mode `compte` = 20 px.
- Pages d'accès : `components/compte/PageAcces.tsx` (+ `acces.css`, chargé avec ces pages) — bandeau
  `BandeauEspace` (icône clé / enveloppe / personne), carte blanche, champs 52 px, bouton principal orange
  plein pleine largeur, liens secondaires sous un filet, fond uni ; phrase « Tu es élève ? Pas besoin de
  compte… Retour aux chapitres » sur connexion et inscription ; ordinateur (≥ 860 px) : bandeau (+ « Prépare
  tes feuilles, évaluations et examens… ») et phrase élève à gauche, carte à droite. `MessageAcces` :
  pastille verte (« E-mail envoyé », « Presque fini ! », « Mot de passe modifié. ») ou rouge (« Ce lien ne
  fonctionne plus » + message d'avant). Inscription : la phrase d'introduction est devenue le sous-titre du
  bandeau (« Réservée aux professeurs, avec un code d'invitation donné par l'administrateur du site. »).
  `PageCompte` / `EnTeteCompte` restent pour les autres pages.
- Règles du bandeau sorties de `profil.css` vers `components/compte/bandeau-espace.css` (importé par
  `BandeauEspace.tsx`), à l'identique : les pages d'accès n'importent pas `profil.css` (qui doit rester
  APRÈS `carnet.css` : le charger plus tôt depuis `/connexion` inverserait l'ordre au passage vers `/profil`).
- Vérifié (dossier de travail `banniere/` : `verifier.mjs`, `captures.mjs`, `faux-supabase.js` étendu à
  `signInWithPassword` / `resetPasswordForEmail` / `updateUser` / `signUp` / `signOut` + options `anonyme`,
  `recuperation`) : visiteur sur le build de PRODUCTION, professeur et flux simulés sur un build
  `NODE_ENV=development vite build --mode test` + faux client ; iPhone 13, 360 px, 1 000 et 1 280 px, clair
  et sombre — 726 vérifications (une ligne dès 360 px, 44 / 48 / 52 px, `?retour=`, œil dans le champ, menu
  admin / non admin, « Tu es ici », Échap, voile, clic à côté, Tab, glisser, déconnexion, connexion →
  `?retour=`, lien envoyé, inscription, nouveau mot de passe, `MenuEspace` intact, `scrollWidth` =
  largeur), 0 erreur console ; sous l'en-tête, captures de `/profil` et `/coffre` identiques au pixel près
  avant / après (bandeau déplacé sans changement). Captures avant / après dans `banniere/captures/`.
  `npm run build` : 24 pages pré-rendues, accueil avec ses 23 liens de chapitres.

## Page de classe (25/11/2026 : `supabase/migrations/0010_page_classe.sql`, planche 12 des maquettes « côté élève »)

Décisions du professeur (planche 12 validée) : l'élève ouvre `/classe` avec un CODE de 6 caractères (ou le QR code
`/classe?code=…`), une seule fois ; rien ne lui est demandé (aucun nom, aucune adresse, aucun compte) ; il voit la
prochaine interro (date, heure si publiée, compte à rebours, étapes avec précision, « Pour t'entraîner », « Préparer mon
interro »), les devoirs à rendre et les 3 dernières séances (lien vers chaque étape). Côté professeur, dans le carnet :
QR + code, « Projeter le code en classe », « Nouveau code », « Couper le code », interrupteurs de ce qui est publié,
« Jamais publié », « Voir comme un élève ». **Le serveur ne contient QUE ce que le professeur publie ; aucune donnée
d'élève ne remonte** (côté élève, seuls le code et la dernière version vue sont gardés dans le navigateur).

**Schéma 0010** (idempotent, à coller APRÈS 0009 ; il ne dépend que de 0001 / 0002 ; « Success. No rows returned ») :

| Table | Colonnes | Règles |
| --- | --- | --- |
| `pages_classe` | clé `(classe_id, proprietaire)`, `code` (NULL = coupé, unique, `^[A-HJ-NP-Z2-9]{6}$`), `code_cree_le`, `publier_interros` / `publier_devoirs` / `publier_matiere` (vrai), `publier_heure` / `publier_nom` (FAUX par défaut), `contenu` jsonb, `publie_le`, dates | FK COMPOSÉE `(classe_id, proprietaire) → classes` (cascade : classe ou compte supprimés → page supprimée ; viser la classe d'un autre → 23503 sans révéler qu'elle a une page) ; `pages_classe_contenu_valide` (objet ≤ 64 Ko, clés `v`, `interros`, `devoirs`, `seances` SEULES, listes en tableaux) ; déclencheur `pages_classe_avant_ecriture` (`publie_le` posé quand le contenu change) |
| `essais_page_classe` | `cle` (`ip:<md5(sel \| ip)>` ou `global`), `debut`, `nombre` | AUCUN droit client (RLS sans politique) |
| `page_classe_sel` | une ligne : sel aléatoire tiré une fois | AUCUN droit client |

- Droits : `anon` RIEN sur les tables ; `authenticated` : `select`, `delete`, `insert (classe_id, publier_*, contenu)`,
  `update (publier_*, contenu)` SEULEMENT (droits de colonne : code, dates, propriétaire → 42501). RLS « le sien, compte
  actif » (`proprietaire = auth.uid() and est_actif()`), comme le carnet. L'administrateur ne voit rien de plus.
- `nouveau_code_classe(p_classe)` (SECURITY DEFINER, `search_path = ''`) : professeur actif (42501 sinon), classe à soi
  (P0002 sinon) ; tire le code PAR LA BASE (`tirer_code_classe`, interne : 6 octets d'un `gen_random_uuid` % 32, alphabet
  de 0001 sans 0/O/1/I ; collision → nouveau tirage), crée la page si besoin ; l'ancien code cesse aussitôt.
  `couper_code_classe(p_classe)` : code → NULL (contenu gardé ; « Nouveau code » rouvre).
- `lire_page_classe(p_code)` (SECURITY DEFINER, `search_path = ''`, SEULE fonction ouverte à `anon` ; aussi
  `authenticated` pour « Voir comme un élève ») : code normalisé (espaces, tirets, majuscules) ; renvoie un jsonb
  `{statut:'ok', classe, mis_a_jour, [professeur], [interros], [devoirs], [seances]}` — seules les rubriques cochées,
  « heure » retirée des interros et des séances si l'heure n'est pas publiée, interros passées et devoirs rendus retirés
  (date de Bruxelles), nom du professeur ajouté SEULEMENT si coché (jamais stocké dans le contenu), jamais l'école ;
  `{statut:'inconnu'}` pour un code mal formé, inconnu, renouvelé, coupé ou un compte désactivé (une seule réponse : rien
  ne dit si un code a existé) ; `{statut:'trop_essais', reessayer_dans}`.
- **Limitation des essais** (méthode et limites, aussi en tête du fichier SQL) : seuls les essais RATÉS comptent ; par
  adresse IP hachée (md5 avec le sel secret, jamais l'adresse en clair ; en-têtes `cf-connecting-ip`, sinon premier
  `x-forwarded-for`, sinon `x-real-ip`) : 30 ratés / 10 minutes (une classe entière derrière le wifi de l'école peut se
  tromper) ; pour tout le site : 600 ratés / heure (filet si l'IP change à chaque essai). Au-delà : « trop_essais » SANS
  regarder le code (sinon le blocage laisserait deviner les bons codes). Limites : si l'en-tête IP pouvait être imité,
  seul le plafond global resterait ; un plafond global atteint bloque aussi, pour l'heure, les élèves qui TAPENT un code
  (ceux qui l'ont gardé voient la dernière version). 32⁶ ≈ 1,07 milliard de codes : avec 1 000 pages et le plafond global
  atteint en continu, ≈ 75 jours en moyenne pour tomber sur UNE page (dates d'interro et devoirs, sans aucun nom).
  Ménage des vieux compteurs (> 1 jour) à 2 % des appels.

**Ce qui est publié / jamais publié** (`lib/pageClasseContenu.ts::construireContenuPage`, logique PURE) :
- interros : événements « Interrogation » de LA classe (0006) à partir d'aujourd'hui, 3 au plus — date, heure (si
  publiée : « 2e heure » au réglage « numéro », « 09h35 → 10h25 » au réglage « plage », calculée sur la grille de
  l'école ; jamais « H2 »), type interro / contrôle-bilan, titre court du chapitre, étapes = `evaluation_parties` de la
  séance qui l'a annoncée (0007) avec une précision d'après ce que la CLASSE a vu dans le chapitre jusqu'à la date : étape
  vue en entier → aucune (une liste de sous-titres gênait la lecture), en partie → la liste la plus courte (« seulement :
  … » ou « sans : … ») ; générateurs = `evaluation_generateurs` retenus (0008), sinon ceux des étapes ;
- devoirs : remise à partir d'aujourd'hui (sans date : donnés ces 7 derniers jours), 6 au plus — texte du devoir TEL
  QU'ÉCRIT (affiché en texte brut, `pre-line`), exercices joints ;
- séances : les 3 dernières jusqu'à aujourd'hui — date, heure (si publiée), chapitre, étapes vues (sous-parties si
  partielles) ; depuis le 04/12/2026, suivies des séances ANTÉRIEURES du chapitre en cours (voir « Page de classe des élèves
  refaite » en fin de fichier) ; depuis le 09/12/2026, TOUTES les séances de l'année scolaire (rentrée FWB → aujourd'hui,
  250 au plus, plus récentes d'abord ; « Voir les séances précédentes » côté élève, et « Revoir le cours de ce jour » sous une
  séance dont la projection annotée a été publiée — section « Annotations de projection par classe… (0020) » en fin de
  fichier) ;
- JAMAIS : remarque de séance, objectif et compétences, école, autres classes, autres événements (sorties, absences…),
  nom du professeur (ajouté par la base seulement si coché). Titres d'étapes en RichText (KaTeX côté élève), liens
  construits côté élève à partir des slugs / ids validés (aucune URL stockée).

**Publication : AUTOMATIQUE** (choix « le plus sûr » demandé) — `CarnetPage::synchroniserPages` : dès que les données du
carnet changent (toute action passe par `charger()` : séance, interro, devoir, événement, réglage de la page, et chaque
ouverture du carnet, donc chaque nouveau jour), la copie de chaque classe dont le code est actif est recalculée et
republiée SI elle diffère de celle du serveur (`memeContenu` : JSON à clés triées, Postgres réordonne les clés d'un
jsonb) ; une interro déplacée ou supprimée ne reste jamais affichée parce qu'on a oublié un bouton. « Mettre à jour
maintenant » relit le carnet et force la vérification (« déjà à jour » sinon). Une panne de publication s'affiche dans la
page des élèves ; une panne de lecture des pages ne bloque jamais le carnet.

**Code** :
- `lib/pageClasse.ts` (PUR et LÉGER, seul fichier lu par la page élève avec `pageClasseDonnees.ts`) : alphabet,
  `normaliserCodeClasse` (espaces, tirets « - ‐ – — − », points, majuscules ; la SAISIE n'est jamais filtrée),
  `erreurCodeClasse` (messages à hauteur d'élève, avant tout appel), `codeAffiche` (« K7Q-4MX »), types du contenu,
  `lireReponsePageClasse` (lecture tolérante et bornée : ids / slugs / dates validés), `pageAuJour` (la version gardée
  est refiltrée à la date du jour), `lienEtape`, dates (« Jeudi 3 décembre », « hier à 16 h 20 », espaces insécables),
  mémoire de l'appareil (clés `classe:code` et `classe:derniere` SEULES, try/catch partout ; depuis le 11/12/2026 aussi
  `classe:ordre`, l'ordre des chapitres reçu — section « Votre ordre + vos numéros sur le site (0022) »). **Point d'accroche du plan
  de révision (lot S)** : `ROUTE_PLAN_REVISION` (`null` tant que le plan n'existe pas : bouton absent) → `lienPlanRevision`
  = `<route>?date=AAAA-MM-JJ&chapitre=<niveau>/<chapitre>&etapes=<id>,<id>` (à lire par le plan pour se pré-remplir) ;
  le jour où la route existe, y mettre son chemin : le bouton « Mon plan de révision jusqu'au … » apparaît sous
  « Préparer mon interro ».
- `lib/pageClasseDonnees.ts` : `chargerPagesClasse` (`{ actif: false }` sans 0010 : PGRST205 / PGRST202 / 42P01 /
  42883), `nouveauCode`, `couperCode`, `enregistrerReglagesPage`, `publierContenu`, `lirePageClasse` (élève : `absente`,
  `injoignable` pour toute panne réseau ou serveur en veille), `ErreurPageClasse` (messages traduits).
- `routes/ClassePage.tsx` + `components/eleve/classe.css` (route `/classe` publique, chargée à la demande, `noindex`,
  JAMAIS pré-rendue) : `?code=` lu UNE fois (mode strict de React compris) puis retiré de l'adresse
  (`history.replaceState`) avant tout appel ; `?apercu=1` (« Voir comme un élève ») : bandeau, rien n'est gardé, pas de
  « Quitter ». Saisie : champ texte libre (pas d'`inputmode`, `autocapitalize="characters"`), aucun placeholder (il
  ressemblait à un vrai code). « Scanner le QR code » de la maquette remplacé par une phrase « Scanne-le avec l'appareil
  photo de ton téléphone » (le QR porte l'adresse `/classe?code=…` ; un lecteur dans la page demanderait la caméra et
  `BarcodeDetector`, absent de Safari). Page : carte sombre de la prochaine interro (jetons inversés, lisible dans les deux
  thèmes), interros suivantes en cartes claires, « Aucune interro annoncée pour l'instant » si la rubrique est publiée mais
  vide ; une rubrique non publiée n'apparaît pas. Une version gardée s'affiche tout de suite (« vérification des
  nouveautés… ») puis est remplacée. Code inconnu : « ne correspond à aucune classe » ; code gardé devenu inconnu
  (renouvelé / coupé) : tout est oublié, « Ce code ne marche plus : … Demande-lui le nouveau code » ; hors ligne / serveur
  injoignable : dernière version vue, « reçue aujourd'hui à 8 h 12 », « Réessayer » (et relance à l'événement `online`) ;
  trop d'essais : idem avec « réessaie dans n minutes » ; 0010 absente : « pas encore activée » ; Supabase non configuré :
  « Page de classe indisponible ». Pied : code + « Quitter cette classe sur cet appareil ». Fond uni.
- Carnet : `components/carnet/PageClasseEleves.tsx` + `page-classe-eleves.css`, sous-page `/carnet/classe/:id/eleves`
  (bouton « Page des élèves » de `PageClasse`, pastille « publiée » / « code coupé ») ; « Créer le code » → QR
  (`entrainement/export/qrSvg.ts`, fond blanc), code, « Projeter le code en classe » (portail plein écran, plein écran du
  navigateur demandé, fond blanc dans les deux thèmes, QR ≈ 58–66 vh, code en 12 vw, Échap / « Fermer », focus rendu),
  « Nouveau code », « Couper le code » (confirmation DANS la page, focus Annuler, Échap), cinq interrupteurs
  (`role="switch"`, 72 × 44 px), « Jamais publié », « Publié le … En ce moment : 1 interro à venir, 2 devoirs… »,
  « Mettre à jour maintenant », « Voir comme un élève » (nouvel onglet). Textes au vouvoiement, comme la maquette.
- **0010 pas appliquée** : le carnet marche comme avant ; la page des élèves dit « Pour activer la page de classe, collez
  0010… » ; la page élève dit « pas encore activée ».

**Vérifications** (dossier de travail `eleve-C/`) :
- `test_sql.py` (Postgres 16 local, faux schéma `auth`, 0001 → 0009 + données, 0010 ×3 — sortie vide, données / sel /
  sécurité / contraintes identiques —, 0001 → 0009 relancés après, 0010 encore) : 125 vérifications — droits `anon` /
  `authenticated` (tables, fonctions, `tirer_code_classe`, compteurs, sel), colonnes interdites (code, `publie_le`,
  propriétaire) 42501, RLS croisé (lecture, modification, suppression, nouveau code / coupure sur la classe d'un autre),
  23503 sans révéler, contenu (tableau, clé `remarque`, > 64 Ko) 23514, code ambigu refusé au superutilisateur, lecture
  (clés publiques seulement, aucune remarque ni école, interro passée / devoir rendu retirés, heure et nom selon les
  interrupteurs, rubriques coupées absentes, saisie tolérante), renouvelé / coupé → inconnu, 30 codes distincts, codes mal
  formés (dont une injection), compte désactivé, limite IP (31e essai bloqué même avec le bon code, autre IP libre, IP
  hachée, fenêtre écoulée), plafond global, `cf-connecting-ip`, sans en-tête, ménage, cascades classe / compte.
- `purs.test.ts` (esbuild + node, 37 vérifications) : normalisation et messages du code, liens (slug / id mal formés
  refusés), plan de révision (sans / avec route), dates et « hier à 16 h 20 », lecture tolérante (ids, dates, clés
  inconnues ignorées), `pageAuJour`, contenu (rien de privé, autre classe, séance future ignorée, devoirs datés puis sans
  date récents, heure « plage » / « numéro » / heure double / journée entière, précisions « seulement » / « sans »),
  `memeContenu` (ordre des clés).
- `parcours.mjs` (Vite de développement :5315 + faux client `faux-supabase.js` étendu : « serveur » de pages commun aux
  onglets, options `anonyme`, `pagesClasseAbsent`, `pagesClasseEchec`, `lectureEchoue`), iPhone 13 et 1 280 px, clair et
  sombre — 347 vérifications : bouton « Page des élèves », création du code (format, QR, « Publiée »), contenu publié
  (clés, rien de privé : remarques, objectif, autre classe, école, sortie, nom ; interro, étapes, générateurs, devoirs,
  séances, sans heure), interrupteurs heure (republication « 09h35 → 10h25 ») et nom, « Voir comme un élève »,
  projection (code ≥ 48 px, tout tient à l'écran, QR ≥ 300 px, focus, Échap), saisie élève (champ texte libre, noindex,
  5 saisies mal formées refusées SANS appel, saisie jamais filtrée, code inconnu, code en minuscules avec tiret long),
  page élève (classe, « Publié par », titre, date et heure, « dans 8 jours », liens d'étapes, « Préparer mon interro »,
  pas de plan sans lot S, devoirs, séances, rien de privé, `localStorage` = `classe:code` + `classe:derniere` SEULS,
  aucune écriture serveur, Tab → lien d'étape avec contour visible), rechargement direct, hors ligne (version datée), trop
  d'essais, QR (`?code=` retiré, code gardé), aperçu (bandeau, rien gardé), nouveau code (ancien → « ne marche plus »,
  tout oublié), couper (confirmation, Échap, coupé → saisie), publication automatique à l'ouverture du carnet, « déjà à
  jour », interro supprimée → retirée, rubriques coupées absentes, quitter, 0010 absente (carnet intact, messages),
  panne de lecture (aucun « Créer le code »), sans configuration ; cibles ≥ 44 px (téléphone), `scrollWidth` = largeur,
  0 erreur console. Captures dans `eleve-C/captures/`.

**Mise en service** : SQL Editor → New query → coller TOUT `0010_page_classe.sql` → Run → « Success. No rows returned » ;
recharger `/carnet` → une classe → « Page des élèves » → « Créer le code ». À vérifier contre le vrai projet : création
du code, publication automatique (« Publié le … »), lecture par un téléphone SANS compte (`/classe`, code tapé puis QR),
« Nouveau code » (l'ancien refusé), « Couper le code », et que la limite d'essais reconnaît bien l'adresse (en-têtes de
la passerelle Supabase : `select current_setting('request.headers', true)` depuis une fonction de test au besoin).

## Mon ordre des chapitres (0011) — 25/11/2026 : `supabase/migrations/0011_ordre_chapitres.sql`

Décisions du professeur : (1) **plus jamais le numéro de chapitre du SITE sur ce que voient les élèves** — documents imprimés
et Word (feuille, évaluation, aménagée, corrigé, grille, examen, remédiation, annexe formulaire), diapositives et PowerPoint,
export HTML et impression du cours, page de classe, texte pour l'agenda scolaire, évaluation blanche / feuille de l'assistant
élève, pages de générateurs imprimées : TITRE seul (« 4e · Géométrie dans l'espace »), ou le numéro DU PROFESSEUR s'il a rangé
ses chapitres (« 4e · Chapitre 3 — Géométrie dans l'espace ») ; sur le site public (accueil, page de chapitre à l'écran,
recherche, Mon suivi, plan) le numéro du site restait un repère (**remplacé le 11/12/2026** : le professeur connecté et l'élève
qui a le code de sa classe voient le site dans l'ordre et avec les numéros du professeur — section « Votre ordre + vos numéros
sur le site (0022) » ci-dessous ; le visiteur garde l'ordre du site) ; (2) **« Mon ordre »** : par année, le professeur range les chapitres ; ses
outils (carnet, page de classe, coffre, page de conception) et ses documents suivent ce rangement ; un chapitre absent du
rangement (ajouté au site plus tard) vient à la fin dans l'ordre du site ; « Revenir à l'ordre du site » ; « Ne pas numéroter
mes documents » (titre seul même avec un ordre). AUCUNE donnée d'élève.

**Schéma 0011** (idempotent, à coller APRÈS 0010, suppose 0001 et 0002 ; « Success. No rows returned ») : deux COLONNES de
`carnet_reglages` — `ordre_chapitres jsonb` (NULL = ordre du site ; sinon `{ "4e": [slugs…], … }`, contrainte
`carnet_reglages_ordre_chapitres_valide` = `public.ordre_chapitres_valide(j)` : objet ≤ 8 clés `^[a-z0-9][a-z0-9-]{0,19}$`,
listes de 1 à 40 slugs distincts `^[a-z0-9][a-z0-9-]{0,79}$` ; `immutable`, `search_path = ''`, `anon` sans droit d'exécution)
et `ordre_sans_numero boolean not null default false`. **Pourquoi `carnet_reglages` et pas `profils`** : ses droits sont donnés
à la TABLE (0002) — une colonne de plus est couverte sans droit de colonne, et relancer 0001 / 0002 ne retire rien (un droit
de colonne sur `profils` serait effacé par le `revoke all` de 0001, cf. 0005). RLS de 0002 inchangé (le sien, compte actif ;
`anon` rien ; l'admin ne voit rien) ; `supprimer_mon_compte()` inchangé (cascade). Vérifié sur Postgres 16 local (faux
schéma `auth`, 0001 → 0010 + données, 0011 ×3, 0001 → 0010 relancés, 0011 encore) : 86 vérifications (dossier de travail
`ordre-chapitres/test_sql.py` : sortie vide, données / contraintes / sécurité identiques, valeurs valides — 40 chapitres,
8 niveaux, slug de 80 car., objet vide, NULL —, 23 valeurs invalides refusées — 23514, superutilisateur compris —, NULL du
booléen — 23502 —, RLS croisé, insertion au nom d'un autre — 42501 —, `anon` — 42501 —, compte désactivé, suppression).

**5e (6h), 26/11/2026 — aucune migration** : la clé `"5e-6h"` respecte déjà la contrainte (format d'un niveau, 4
années ≤ 8 clés) ; la carte « Mon ordre » a un onglet par année de `LEVELS` (4 onglets), le carnet propose le niveau
aux classes (`classes.niveau` / `seances.niveau` : `^[a-z0-9-]{1,20}$`, 0002). Le commentaire d'en-tête de 0011
(« 4e, 5e 4h, 6e 6h ») n'est qu'un exemple : fichier inchangé, rien à recoller.

**0011 pas appliquée** : `compteDonnees.ts::lireOrdreChapitres` → `{ actif: false }` (42703 / PGRST204 mentionnant
`ordre_chapitres` / `ordre_sans_numero`, ou table absente) ; le site garde l'ordre du site et imprime le titre seul ; la carte
du profil dit « Applique la migration 0011… » (boutons désactivés) ; rien n'est écrit.

**Code** :
- `lib/ordreChapitres.ts` — la SEULE règle, tout le monde passe par lui : `chapitresDansMonOrdre(niveau, ordre, chapitres?)`,
  `numeroAffiche(chapitre, ordre)` (ce que voient les élèves : numéro du professeur ou `null`, jamais le site),
  `numeroRepere` (outils du professeur : le sien, à défaut celui du site), `libelleChapitre` (« Chapitre 3 — Titre » /
  « Titre », option `titre`), `surtitreChapitre`, `prefixeChapitre`, `titreSectionImprime` (réécrit AU RENDU le titre de
  section stocké « 8. Titre — 2. Section » d'un plan multi-chapitres), `lireRangement` (lecture tolérante = contrainte SQL),
  `estOrdreDuSite`, `rangementNormalise`. Ordre du professeur connecté gardé dans le module (`ordreCourant()`,
  `useOrdreChapitres()` par `useSyncExternalStore`) : lu par `CompteProvider` à la connexion (`lireOrdreChapitres`, à part du
  profil : une panne ou 0011 absente ne bloque rien), remis à « sans-compte » à la déconnexion. Les modules de documents, purs,
  le lisent sans injection.
- `compteDonnees.ts` : `lireOrdreChapitres` (`ligneExiste`), `enregistrerOrdreChapitres` (aucune année rangée → NULL ; ligne
  créée si besoin, 23505 → mise à jour), `ordreChapitresAbsent`.
- Écran : `components/compte/OrdreChapitresCarte.tsx` + `ordre-chapitres.css`, carte « Mon ordre des chapitres » de « Mon
  profil » (ancre `#ordre-chapitres`, amenée à l'écran) : onglets par année (`role=tablist`, flèches / Début / Fin, « ton
  ordre » / « ordre du site »), liste `<ol>` avec pastilles de numéro (en direct, orange quand l'ordre est réglé), « n° 8 sur le
  site » en petit, « Monter » / « Descendre » de 44 px (libellés lus, texte masqué sous 560 px ; le focus suit le chapitre, et
  passe à l'autre bouton au bord), glisser-déposer à la souris en plus, annonce `aria-live` « … : chapitre 1 sur 8 »,
  « Revenir à l'ordre du site » (par année), case « Ne pas numéroter mes documents », aperçu « Sur tes documents : « 4e ·
  Chapitre 1 — … » », pastille « non enregistré », Enregistrer / Annuler, retour « Enregistré. … ». Une année remise à l'ordre
  du site par les flèches reste « réglée » (le professeur en veut les numéros) : seul « Revenir à l'ordre du site » la retire.
  Liens : réglages du carnet (fieldset « Ordre des chapitres ») et « Noter la séance » (sous la liste des chapitres, nouvel
  onglet : la saisie reste).
- Documents (`evaluationLocal.ts`) : AU RENDU, avec l'ordre du professeur qui IMPRIME (`ordreDuPlan` ; un plan partagé
  s'imprime avec l'ordre du destinataire ; `EnTeteEvaluation.sansOrdreProfesseur`, posé par `compositionEleve.ts`, force le
  titre seul côté élève, même en « Voir comme un élève ») : `surtitreDuPlan` (plan d'un chapitre : surtitre recalculé, même
  pour un ancien plan « 4e · Chapitre 8 »), `avecTitresImprimes` (titres de section multi-chapitres, lignes de groupes
  comprises), `annexeFormulaire(chapitre, ordre)`. Le plan enregistré, ses graines, les QR `?code=`, les partages et la
  remédiation ne changent pas (forme canonique stockée : titres « 8. … — » de `construireItemsPayload`, surtitre neuf stocké
  sans numéro). Panneau de conception : chapitres proposés et puces dans l'ordre du professeur, numéros `numeroRepere`, lignes
  d'un document multi-chapitres triées par chapitre dans cet ordre (copie, corrigé, examen « par chapitre »).
- Carnet : `carnet.ts::resoudreSeance` → `chapitre.numero` (IMPRIMÉ : Smartschool, fiche, agenda, texte en rubriques ;
  `null` = titre seul) et `chapitre.repere` (carte de séance) ; `chapitresDeLaClasse`, `progressionClasse`, liste « Chapitre »
  de « Noter la séance », `EvaluationMatiere`, synthèse de l'agenda : ordre / numéros du professeur. `CarnetPage` re-rend quand
  l'ordre arrive et n'auto-publie la page de classe qu'une fois l'ordre lu. Page de classe : titre publié « Chapitre 1 —
  Suites » ou « Suites » (`pageClasseContenu.ts::titreChapitre`), republié tout seul quand l'ordre change.
- Coffre : `coffreResume.ts::chapitresDuPlan` → `numeroRepere` (résumé « Ch. n », recherche « ch n », « Ranger par
  chapitre » dans l'ordre du professeur ; page d'un partage : ordre du destinataire).
- Site : impression / export du cours — `ChapterPage` et `Formulaire` portent deux spans, `.ecran-seul` (numéro du site,
  repère) et `.impression-seule` (niveau seul ou numéro du professeur), classes d'`index.css` ; `buildHtml.ts` retire
  `.ecran-seul` du clone ; diapo de titre et sujet du PowerPoint : `surtitreChapitre` ; nom du fichier exporté
  `{niveau}-{slug}.html` ; pages de générateurs : les 350+ « Chapitre n — Titre » écrits dans les applis (`.app-subtitle`,
  déjà masqués à l'écran) ne s'impriment plus, `EntrainementPage` imprime « niveau · libellé » (`.gen-chapitre-imprime`) —
  aucun générateur réécrit ; liste des chapitres de l'assistant élève : titres seuls.

**Vérifications** (dossier de travail `ordre-chapitres/`) : `test_sql.py` (86) ; `purs.test.ts` (esbuild + node, 49 : lecture
tolérante, ordre partiel / slug inconnu / absents à la fin, numéros affichés / repères, « ne pas numéroter », titres de
section réécrits, annexe, carnet — Smartschool texte et HTML, agenda scolaire, synthèse, progression —, coffre) ; `docs.cjs`
(documents RÉELS sur le Vite de développement : évaluation 2 chapitres et 1 chapitre en 2 séries + aménagées + corrigés +
grilles, feuille + aménagée, examen par chapitre, feuille de l'assistant élève, Word copie / corrigé / grille, dans les trois
cas sans ordre / ordre / ne pas numéroter — 710 vérifications : 0 « Chapitre 8 » ni « 8. Géométrie » du site, surtitres et
titres de section attendus, annexe, plan enregistré inchangé, 252 mesures à 680 (impression) / 820 / 1 280 px : 0 formule
sortie, 0 `.katex-error`) ; `parcours.mjs` (Vite de développement :5345 + faux client `faux-supabase.js` étendu — options
`ordre`, `sansNumero`, `ordreAbsent`, contrainte imitée —, iPhone 13 et 1 280 px, clair et sombre : 195 vérifications —
carte, clavier, focus, annonce, boutons, onglets, enregistrement / relecture / NULL / ne pas numéroter, page du chapitre à
l'écran « 4e — Chapitre 8 » et imprimée « 4e — Chapitre 1 » / « 4e », page de classe « Chapitre 1 — Suites » puis « Suites »
sans 0011, lien des réglages → carte à l'écran, 0011 absente, accueil, cibles ≥ 44 px, `scrollWidth` = largeur, 0 erreur
console) ; `generateurs.mjs` (25 : pages de générateurs imprimées, visiteur et professeur). Captures dans
`ordre-chapitres/captures/`.

**Mise en service** : SQL Editor → New query → coller TOUT `0011_ordre_chapitres.sql` → Run → « Success. No rows returned » ;
recharger `/profil` → « Mon ordre des chapitres » → ranger → Enregistrer. À vérifier contre le vrai projet : enregistrement
(ligne `carnet_reglages` créée si absente), rechargement, documents et page de classe avec le numéro du professeur.

## Votre ordre + vos numéros sur le site (0022) — 11/12/2026 : `supabase/migrations/0022_ordre_page_classe.sql`

Souci du professeur : « Lorsqu'un prof choisit son ordre de chapitre dans les réglages, les chapitres restent dans l'ordre défini
par défaut aussi bien pour le professeur (lorsqu'il est connecté) que pour l'élève (après avoir introduit son code classe). »
**Cause** : c'était le comportement VOULU du 25/11 (le site public gardait l'ordre et les numéros du site). L'enregistrement,
lui, marchait (vérifié contre le faux Supabase : `carnet_reglages.ordre_chapitres` écrit, relu après rechargement de `/profil`,
appliqué aux documents) ; seule restriction connue : la page de classe n'est republiée qu'à l'ouverture de Mes classes.
**Nouvelle décision** (« votre ordre + vos numéros ») : pour le PROFESSEUR CONNECTÉ et pour l'ÉLÈVE qui a entré le code de sa
classe, le site montre les chapitres d'une année RANGÉE dans l'ordre du professeur, numérotés 1, 2, 3… (titres seuls s'il a
coché « Ne pas numéroter mes documents ») ; une année non rangée garde l'ordre et les numéros du site ; le visiteur sans compte
ni code : RIEN ne change. Documents, carnet, coffre, projection : inchangés (déjà dans l'ordre du professeur ; `numeroAffiche`
ne lit toujours que l'ordre du professeur connecté — l'élève imprime le niveau seul).

**Une seule règle** (`lib/ordreChapitres.ts`) : `ordreQuiSApplique(prof, classe)` (pur) = ordre du professeur connecté s'il en a
un (`etat: 'active'` et ordre non nul), sinon l'ordre de la classe dont l'élève a gardé le code, sinon `null` ; `ordreDuSite()` /
`useOrdreDuSite()` (`{ ordre, source: 'professeur' | 'classe' | null }`, `useSyncExternalStore`, même abonnés que l'ordre du
professeur, instantané stable) ; `chapitresDuSite(niveau, ordre, chapitres?)` (= `chapitresDansMonOrdre`), `numeroDuSite(chapitre,
ordre)` (année rangée → rang ou `null` si « ne pas numéroter » ; sinon `chapterNumber`), `rangDuSite` (tri), `ordrePublie(niveau)`
(ce que publie le carnet), `ordreDepuisPublie`. L'ordre de la classe est relu à l'événement `classe:ordre-modifie` et à
`storage`.

**Où** (site, écran seulement) : accueil (`HomePage` : liste triée, pastille / « Chapitre n » — pastille à point sans numéro —,
note « Dans votre ordre des chapitres, avec vos numéros (réglage « Mon ordre des chapitres » de votre compte). » / « Dans l'ordre
de ton professeur, avec ses numéros. » / « … , sans numéros » — RIEN dans l'ordre du site : l'ancienne phrase « Numérotés dans
l'ordre du site… » a disparu ; `data-ordre="site|perso"` sur la liste), page de chapitre (`.ecran-seul` de l'en-tête et du
`Formulaire`, surtitre de la colonne d'une étape ; `.impression-seule` inchangé), recherche (`chercher(requete, année, ordre)` :
« Chapitre 2 · 4e », « Chapitre · 4e » sans numéro, égalités triées dans l'ordre), M'entraîner (liste par année : « 1. Titre »
pour une année rangée, titres seuls sinon comme avant ; chapitre de départ), Ma progression (onglets), plan de révision (liste
« n. Titre », « Ch. n, point k », chapitre proposé), assistant élève (ordre de la liste, titres seuls). Pas de navigation
« chapitre précédent / suivant » sur le site : rien à changer.

**Élève avec code** : le carnet publie l'ordre de l'ANNÉE DE LA CLASSE (`classes.niveau`) avec la page
(`pageClasseContenu.ts::construireContenuPage` → `contenu.ordre = { niveau, chapitres: ordre COMPLET de l'année — absents du
rangement déjà à la fin —, numeroter }`, seulement si cette année est rangée), republiée toute seule quand l'ordre change
(`synchroniserPages` dépend déjà de l'ordre). `lire_page_classe` (0022) le renvoie ; côté élève `pageClasse.ts::lireOrdrePublie`
(lecture tolérante = contrainte SQL ; slug inconnu ignoré à l'affichage), `PageEleve.ordre`, gardé par `garderPage` dans la
dernière version ET à part, clé `classe:ordre` = `{ code, niveau, chapitres, numeroter }` (`garderOrdreClasse`,
`lireOrdreClasseGarde` : ne vaut que si `code` = `classe:code`) — l'accueil, M'entraîner… l'appliquent sans réseau ; page reçue
sans ordre → clé retirée ; « Quitter cette classe » (`oublierClasse`) l'efface. Vaut pour l'année de la classe seulement. Rien
ne quitte l'appareil.

**Schéma 0022** (idempotent, à coller APRÈS 0021 ; suppose 0010 et 0014 — s'arrête avec un message clair sinon ; « Success. No
rows returned ») : fonction `ordre_page_classe_valide(j)` (`immutable`, `search_path = ''`, `anon` sans droit d'exécution,
`authenticated` oui : la contrainte s'exécute avec les droits de celui qui écrit) — NULL ou objet aux trois clés exactement
`niveau` (`^[a-z0-9][a-z0-9-]{0,19}$`), `chapitres` (1 à 40 textes distincts `^[a-z0-9][a-z0-9-]{0,79}$`), `numeroter`
(booléen) ; contrainte `pages_classe_contenu_valide` reposée (`drop … add`) avec la clé `ordre` en plus et
`ordre_page_classe_valide(contenu -> 'ordre')` (reste comme 0020 : 256 Ko, mêmes clés, mêmes listes) ; `lire_page_classe`
recréée = celle de 0014 À L'IDENTIQUE + `ordre` (toujours renvoyé quand il existe et est valide : pas une rubrique, aucun
interrupteur ne le coupe, aucune donnée d'élève) ; droits de la fonction redonnés à l'identique. **0020 retouché** (sans effet
sans 0022) : sa contrainte n'est reposée que si la contrainte en place ne connaît pas `ordre` (`pg_get_constraintdef`) —
relancer 0020 après 0022 ne retire plus la clé (sinon : refus des pages déjà publiées avec leur ordre). **Recoller 0010 ou 0014 après
0022 remet LEUR `lire_page_classe`** (sans `ordre` : les élèves reverraient l'ordre du site) : recoller alors 0022 (même règle
qu'entre 0010 et 0014, voir plus haut).

**Sans 0022** : la publication ne doit JAMAIS échouer — `pageClasseDonnees.ts::publierContenu` envoie la copie avec `ordre` ;
refus 23514 nommant `pages_classe_contenu` alors que la copie a un ordre → retenu pour la visite (`ordrePageRefuse`) et
republiée aussitôt SANS l'ordre (puis le repli 64 Ko de 0020 si besoin) ; ensuite `contenuAPublier` retire l'ordre AVANT la
comparaison du carnet (`synchroniserPages`) : pas de republication en boucle, une seule requête refusée par visite. Renvoie
`{ publieLe, contenu }`. Les élèves voient l'ordre du site (rien de cassé, aucun message d'erreur).

**Clignotement** : les pages pré-rendues restent dans l'ordre du site (DOM pour Google inchangé). Professeur : l'ordre arrive
avec la lecture du compte (async) → la liste se range après coup (non évité). Élève : ordre lu SYNCHRONE au premier rendu ; pour
le moment entre le HTML pré-rendu et React, le script en ligne d'`index.html` (après celui de `data-annee-accueil`) pose
`<html data-ordre-attente="<niveau>">` si `classe:ordre` vaut pour `classe:code` → règles : liste de CETTE année
(`[data-annee-bloc] .accueil-chapitres[data-ordre="site"]`, générées dans `REGLES_ANNEES`), `.chapter-head .ecran-seul`,
`.formulaire-meta .ecran-seul`, `.cote-titre .eyebrow` en `visibility: hidden` ; `App.tsx` retire l'attribut au premier rendu
(`useLayoutEffect` : React a remplacé le DOM pré-rendu), filet de 4 s si le JS ne démarre pas.

**Profil** : texte de la carte « Mon ordre des chapitres » (le site aussi, pour vous et vos élèves qui ont le code), aide de
« Ne pas numéroter » (aussi sur le site), message après « Enregistrer » (« Le site, vos documents… ; la page de vos classes sera
republiée avec lui à la prochaine ouverture de Mes classes »).

**Vérifications** : `test_sql.py` (Postgres 16 local, faux schéma `auth`, 0001 → 0021 puis 0022 ×3 : 123 vérifications —
avant 0022 la clé `ordre` est refusée (23514, contrainte nommée), 0022 ×2 et ×3 sortie vide et données / contraintes /
fonctions / droits / politiques identiques, même lecture qu'avant pour une copie sans ordre, 5 valeurs valides, 23 invalides
refusées (+ 3 au superutilisateur), anciennes règles intactes, `lire_page_classe` renvoie l'ordre tel quel (rubriques coupées
comprises, compte désactivé → inconnu), sécurité (`anon` : fonction et table 42501, autre professeur 0 ligne), limite d'essais
inchangée, 0020 / 0010 / 0014 relancées après 0022 (0014 retire l'ordre de la lecture, 0022 recollée le remet), 0001 → 0021
relancées puis 0022, message clair sans 0014, cascade à la suppression du compte) ; `scripts/verif-ordre-site/tester.mjs`
(esbuild + node, 75 : règle, ordre partiel, slug inconnu, autre année, ne pas numéroter, lecture tolérante, mémoire de
l'appareil — autre code, stockage abîmé, oubli —, professeur > classe, copie publiée, repli sans 0022 sans boucle, recherche) ;
`scripts/verif-ordre-site/verif.mjs` (Playwright, build de test + faux client `faux-supabase.js` étendu — contrainte imitée,
`ordre` renvoyé, option `sans0022` — : 75 vérifications, visiteur inchangé, professeur qui range sa 4e → base écrite et relue,
accueil, page de chapitre, colonne d'étape, recherche, M'entraîner, Ma progression, plan, ne pas numéroter ; carnet qui publie
la 6e B avec l'ordre ; élève avant / après, autre année = site, filet `index.html`, rien envoyé, ne pas numéroter, quitter ; sans
0022 ; téléphone 390 × 844 clair et sombre ; 0 erreur console). Captures : dossier de travail `ordre-site/`.

**Mise en service** : SQL Editor → New query → coller TOUT `0022_ordre_page_classe.sql` → Run → « Success. No rows returned » ;
ouvrir Mes classes (la page de chaque classe d'une année rangée est republiée avec l'ordre) ; sur un téléphone d'élève qui a le
code, ouvrir `/classe` puis l'accueil. À vérifier contre le vrai projet : publication avec `ordre` (pas de 23514), lecture par
code (`ordre` présent), accueil de l'élève rangé.

## Mon ordre des points (0023) — 12/12/2026 : `supabase/migrations/0023_ordre_points.sql`

Demande du professeur : « qu'il puisse choisir l'ordre des points au sein d'un chapitre. La projection devra normalement suivre
son ordre. » Décisions (questions posées) : (1) ~~numéros : ceux du site, toujours~~ — **REMPLACÉE le 12/12/2026 par la
renumérotation** (sous-section « Renumérotation dans l'ordre du professeur » ci-dessous) ; (2) **qui voit l'ordre** : le
professeur connecté et l'élève qui a le code de sa classe (comme 0022) ; visiteur sans compte ni code : RIEN ne change ;
(3) **masquer** : un point que le professeur ne voit pas en classe disparaît de la projection (sauf « Montrer les points
masqués ») et, pour ses élèves avec le code, de la page du chapitre ; pour lui, il reste visible, signalé « Masqué pour vos
élèves ». Jamais d'effet sur les données stockées (ids des sections, `parcours:*`, annotations, « pas encore compris », plans) ;
impression du chapitre et exports : ~~l'ordre du site~~ (depuis le 12/12/2026 : l'ordre du professeur connecté, voir plus bas).
AUCUNE donnée d'élève.

**Schéma 0023** (idempotent, à coller APRÈS 0022 ; s'arrête avec un message clair sans 0011 ou sans 0022 ; « Success. No rows
returned ») : colonne `carnet_reglages.ordre_points jsonb` (NULL = aucun réglage ; droits par la TABLE comme 0011, RLS de 0002
inchangé) = `{ "niveau/slug": { "ordre": [ids], "masques": [ids] } }`, contrainte `carnet_reglages_ordre_points_valide` =
`public.ordre_points_valide(j)` (`immutable`, `search_path = ''`, `anon` sans exécution, `authenticated` oui) : objet ≤ 120 clés
`^[a-z0-9][a-z0-9-]{0,19}/[a-z0-9][a-z0-9-]{0,79}$`, valeur objet aux clés `ordre` (obligatoire, 1 à 40 ids distincts
`^[A-Za-z0-9_-]{1,80}$` — les `section.id` du site, dont le camelCase de 4e « Calcul vectoriel ») et `masques` (facultative, ids
distincts PRIS DANS `ordre`, moins nombreux que `ordre` : au moins un point visible). Page de classe : clé `points` facultative
(même forme, chapitres de l'ANNÉE de la classe seulement), contrainte `pages_classe_contenu_valide` reposée avec `points` en plus
(le reste comme 0022) ; `lire_page_classe` = celle de 0022 À L'IDENTIQUE + `points` (toujours renvoyée quand elle existe et est
valide : pas une rubrique). **0022 retouché** (sans effet sans 0023) : sa contrainte n'est reposée que si la contrainte en place
ne connaît pas `ordre_points_valide` (relancer 0022 après 0023 ne refuse plus les pages publiées avec leurs points ; sa
`lire_page_classe` n'a pas `points` : recoller alors 0023 — même règle qu'entre 0014 et 0022). 0020 ne touche déjà plus une
contrainte qui connaît `ordre`.

**0023 pas appliquée** : `compteDonnees.ts::lireOrdrePointsCompte` → `{ actif: false }` (42703 / PGRST204 mentionnant
`ordre_points`, ou table absente) — lu À PART de l'ordre des chapitres (une panne ne touche que ce réglage) ; la carte dit
« Appliquez la migration 0023… » et désactive « Ordre des points » (l'ordre des chapitres reste réglable) ; publication de la page :
`pageClasseDonnees.ts::publierContenu` retire D'ABORD `points` sur un refus 23514 (`pointsPageRefuses`, une seule requête refusée
par visite, `contenuAPublier` compare sans la clé : pas de republication en boucle), puis `ordre` si 0022 manque aussi ; le site
garde l'ordre des points du site.

**Une seule règle** (`lib/ordrePoints.ts`, lecture tolérante sans dépendance dans `lib/ordrePointsLecture.ts`, lue aussi par
`pageClasse.ts`) : `sectionsDansMonOrdre(chapitre, réglage, { avecMasques })` (sans réglage : le MÊME tableau ; section absente
du réglage → à la fin, à sa place du site ; id inconnu ignoré ; masques effectifs `masquesEffectifs` : connus, jamais tous),
`chapitreDansMonOrdre`, `numeroDuPoint` (= `section.number`), `reglageNormalise` (ordre COMPLET enregistré, ordre du site sans
masque → rien), `resumeReglagePoints` (« points : votre ordre, 2 masqués »), `pointsPublies(niveau)`, état du professeur
(`definirEtatOrdrePoints`, `useEtatOrdrePoints`, `ordrePointsCourant` — lu par `CompteProvider` à la connexion, comme 0011),
`ordrePointsQuiSApplique(prof, classe)` (professeur avec réglage > classe gardée > rien), `ordrePointsDuSite()` /
`useOrdrePointsDuSite()` (`useSyncExternalStore`, relu à `classe:ordre-modifie` et `storage`), `chapitreDuSite(chapitre, site)`
(professeur : masqués gardés ; classe : retirés), `masquesSignales` (professeur seulement).

**Élève avec le code** : le carnet publie `contenu.points` (`pageClasseContenu.ts::construireContenuPage`, republiée toute seule
quand le réglage arrive / change : `CarnetPage` attend aussi la lecture des points) ; côté élève `PageEleve.points`
(`lirePointsPublies`), gardé par `garderPage` (dernière version) ET à part, clé `classe:ordre-points` = `{ code, points }`
(`garderOrdrePointsClasse`, `lireOrdrePointsClasseGarde` : ne vaut que pour `classe:code`) ; page reçue sans points → clé retirée ;
« Quitter cette classe » l'efface. Rien ne quitte l'appareil.

**Réglage** (`OrdreChapitresCarte.tsx` + `OrdrePointsChapitre.tsx`, `ordre-chapitres.css`) : sous le titre de chaque chapitre de
la carte « Mon ordre des chapitres », bouton « Ordre des points ▾ » (`aria-expanded`, 44 px) et résumé « points : votre ordre,
1 masqué » ; la liste du chapitre se déplie SOUS sa ligne (`li.ordre-points-zone`, focus sur son titre « Points de « … » »,
« Fermer » rend le focus au bouton) : « Point 5 — titre court », « Masquer » (`aria-pressed`, ligne en pointillés grisée, « masqué
pour vos élèves » ; désactivé sur le dernier point visible), « Monter » / « Descendre » (44 px, le focus suit le point et passe à
l'autre bouton au bord, annonce `aria-live` « Point 5 « … » : 1e sur 10. »), glisser-déposer à la souris, « Revenir à l'ordre du
site » (ce chapitre), pastille « non enregistré » et « Enregistrer » / « Annuler » COMMUNS à la carte (une seule ligne
`carnet_reglages` : chapitres puis points). Téléphone : titre sur sa ligne, boutons dessous, rien de plus large que l'écran.

**Où l'ordre s'applique** :
- Projection : `LanceurProjection` (ordre du professeur, points masqués retirés de « Points à projeter » et des diapos ; lien
  « Montrer les points masqués (n) » ; « Tous » ne coche que les points montrés ; le choix mémorisé garde ses ids — un masqué
  coché reste dans le choix sans être projeté tant que la liste est cachée) ; `diapos.ts::construireDiapos` suit l'ORDRE de
  `choix.etapes` (doublon / id inconnu ignorés ; un choix d'avant, dans l'ordre du site, ne change pas) → projection, deux écrans,
  PowerPoint / PDF, « Revoir le cours » suivent l'adresse `etapes=` ; numéros du professeur depuis le 12/12/2026 (« Point 1 · … »).
- Page du chapitre (`ChapterPage`) : `chapitreVue` = `chapitreDuSite` pour la carte (`ListeEtapes`, groupement par `partie` =
  suites CONSÉCUTIVES dans l'ordre montré), la colonne de gauche, l'en-tête d'étape (`texteRangPoint` ; depuis le 12/12/2026 « point 1 / 9 », numéro du professeur), « Tu en es au point n sur N », précédent / suivant, fin du point, progression
  (lues comptées sur les points montrés), Réviser (fiche, Teste-toi), Exercices (« Pour commencer » par rang). Le DOM du chapitre
  (pré-rendu, impression, export) : ordre du site pour le visiteur ; depuis le 12/12/2026, ordre de la vue (papier du professeur). Élève avec le code : `#idMasque` → la carte. Professeur : pastille
  « masqué pour vos élèves » et encadré « Masqué pour vos élèves… » dans le point. Visiteur : même tableau, rien ne change.
- Recherche (`rechercheIndex.ts::chercher(…, points)`) : point masqué absent pour l'élève avec le code, à égalité les points dans
  l'ordre ; accueil (progression, « Reprendre »), M'entraîner, fin d'exercice (« Passer au point n »), Ma progression et plan de
  révision (`suiviChapitre(chapitreDuSite(…))`), page de classe de l'élève (points lus).
- Outils du professeur : `carnet.ts::structureChapitre` suit l'ordre du professeur connecté, masqués GARDÉS et marqués `masque`
  → « Noter la séance », annonce d'une évaluation (pastille « masqué pour vos élèves »), « Matière vue », progression des
  classes, tableau de bord, textes Smartschool, page de classe publiée.
- Inchangés (papier / documents / outils internes) : impression et export du chapitre, panneau des évaluations et feuilles,
  assistant élève, coffre, partages, « pas encore compris » (points d'avant), corrections de l'administrateur.

**Vérifications** : `scripts/verif-ordre-points/test_sql.py` (Postgres 16 local, faux schéma `auth`, 0001 → 0022 puis 0023 ×3 :
152 vérifications — avant 0023 colonne inconnue 42703 et clé `points` refusée 23514 ; 0023 ×2 et ×3 sortie vide, tout identique ;
9 valeurs valides, 22 invalides refusées (+ 3 au superutilisateur) ; RLS croisé, insertion au nom d'un autre 42501, `anon` 42501,
compte désactivé ; page : points valides / invalides, `lire_page_classe` renvoie `points` tels quels (rubriques coupées comprises) ;
limite d'essais inchangée ; 0022, 0020, 0010, 0011, 0002 relancées après 0023 sans erreur (contrainte gardée ; 0022 retire
`points` de la lecture, 0023 recollée la remet) ; 0001 → 0022 relancées puis 0023 : tout identique ; message clair sans 0011 /
sans 0022 ; cascade à la suppression du compte) ; `scripts/verif-ordre-points/tester.mjs` (esbuild + node, 80 : lecture tolérante, ordre partiel, id inconnu, absents à la fin, masques jamais tous, numéros du site,
professeur > classe > site, mémoire de l'appareil — autre code, stockage abîmé, page sans points, « Quitter » —, copie publiée
de l'année de la classe, repli sans 0023 puis sans 0022 sans boucle, diapos dans l'ordre, carnet, recherche) ; Playwright
`scripts/verif-espace/verif-ordre-points.mjs <build de test>` (faux client étendu : `ordre_points`, clé `points`, `sans0023`) :
89 vérifications (réglage à la souris et au clavier — focus qui suit le point, annonce —, masquer, glisser-déposer, dernier
point visible non masquable, Annuler, base écrite et relue après rechargement ; lanceur — ordre, masqué absent, « Montrer les points
masqués (1) », « Tous » —, adresse `etapes=` dans l'ordre, première diapo « Point 5 », choix mémorisé en ids ; page du professeur —
ordre, parties regroupées, masqué signalé, point suivant / précédent — ; carnet qui publie les points de la 6e B seulement ; élève
avec le code (iPhone 13, clair et sombre) — ordre, masqué absent, `#equations` → carte, « point 5 · 1er sur 9 », progression sur 9,
rien envoyé — ; visiteur inchangé ; sans 0023 ; téléphone 390 × 844 et 1 280 × 800, clair et sombre ; cibles ≥ 44 px ;
`scrollWidth` = largeur ; 0 erreur console). Suites relancées : `verif-ordre-site/verif.mjs` (75 ; une clé React en double dans la
recherche — un mot du cours et son point ont la même adresse, défaut antérieur — corrigée : clé = type + adresse + titre),
`verif-espace/verif-page-classe.mjs` (306), `verif-projection/verif-deux-ecrans.mjs` (18), tests purs `verif-ordre-site` (75),
`tester-page-classe-eleve` (82), `tester-pas-compris` (35), `tester-plan-revision` (21). Captures : dossier de travail `ordre-points/`.

### Renumérotation dans l'ordre du professeur (12/12/2026, AUCUNE migration : 0023 suffit)

Demande du professeur : « que les points soient renumérotés dans mon ordre, comme pour les chapitres ». Décisions : (1) **1, 2,
3… dans son ordre**, partout où l'ordre s'applique déjà (professeur connecté, élève qui a le code : même source
`ordrePointsQuiSApplique`) ; visiteur sans compte ni code et pré-rendu : numéros du site, RIEN ne change ; (2) **point masqué :
AUCUN numéro** — seuls les points visibles sont numérotés (mêmes numéros pour le professeur et ses élèves) ; chez le
professeur, « masqué, sans numéro » (pastille « – », « Point masqué, sans numéro » dans la méta, « Masqué, sans numéro » dans la
carte du réglage) ; un renvoi vers un point masqué le nomme par son titre court : « au point « Résoudre une équation » »,
« (cours, point « … ») », « « Chapitre », point « … » » (même formulation partout : `ordrePoints.ts::pointDe`, `motPoint`) ;
(3) **papier du professeur connecté = son ordre et ses numéros, points masqués non imprimés** (élève avec le code : ordre de sa
classe, masqués absents ; visiteur et pré-rendu : ordre du site) ; (4) texte stocké, ids, progression, annotations, documents
enregistrés, séances déjà notées : INCHANGÉS.

**Une seule règle** (`lib/ordrePoints.ts`) : `numerotationPoints(chapitre, réglage)` (id → numéro affiché | `null`, mêmes règles
que `sectionsDansMonOrdre`, en cache), `numeroAffichePoint`, `siteVersProf` (numéro du site → affiché), `estNumerotationDuSite`,
`tableRenvoisDe` ; `chapitreDansMonOrdre` / `chapitreDuSite` rendent une VUE renumérotée (`section.number` = numéro affiché,
0 = masqué, `numeroSite` = celui du site ; textes à renvoi recalculés — `content-authoring.md`, « Renvoi à un point du MÊME
chapitre ») ; sans réglage : le même objet. Aides d'affichage : `pointDe`, `prefixeNumero`, `prefixeNumeroPoint`, `motPoint`,
`nomNumero`, `numeroVue`. `numeroDuPoint` (numéro du site) a disparu. Les « point 5 · 1er sur 9 » / « Tu en es au point 5 (le 3e
sur 9) » ont disparu : le rang EST le numéro (« point 3 / 8 », total = points numérotés).

**Affichages qui passent par la règle** : page du chapitre (carte, colonne, en-tête d'étape, méta, pastille de la section, `NavEtape`,
fin du point, « Écouter le point », Réviser — fiche, cartes « Teste-toi » —, Exercices, lexique « Revoir le point », « Ce chapitre
utilise… » et « Ce point utilise », « Je n'ai pas compris ce point » — kicker, « Ce point s'appuie sur… », « Il saura… »), projection
(`ProjectionCorrigee` attend la lecture du réglage puis vue renumérotée : lanceur, diapo de titre « Point 1 · … » — masqué : sans
numéro —, fil, vignettes, notes, copie, PowerPoint / PDF ; « Revoir le cours » des élèves), « Je bloque » (vue avec masqués,
renvois traduits), carnet (`structureChapitre` → numéros du professeur, 0 = masqué : Noter la séance, parties de l'évaluation,
Matière vue / Points projetés, carte de séance, texte Smartschool et texte pour l'agenda GÉNÉRÉS MAINTENANT, « dernière fois »,
« Projeter le point n », annonce d'une évaluation, page de classe publiée — `numero: 0` pour un masqué, affiché sans numéro côté
élève), page de classe et carte « Ma classe » (`BlocEvaluation`), Ma progression, plan de révision (« Point n », « Ch. n, point k »),
recherche (`siteVersProf` au moment de la recherche), accueil (« Reprendre : chapitre, point n »), M'entraîner, page d'un générateur
(« Aller au point n du cours », `FinExercice`), panneau « Aa » (aperçu), panneau des évaluations (« Question de démonstration (point
n) », titres des points, notions) et documents imprimés par le professeur connecté (`evaluationLocal.ts::avecTitresImprimes` :
« 2. Section » et « Point n — titre » de « Je fais le point » au RENDU ; plan d'élève : numéros du site ; plan enregistré inchangé),
liens nommés d'autres chapitres (`lienChapitre.ts::resoudreReference(ref, ordre)`, `CibleResolue.point`), carte du réglage
(« Point 1 — titre » en direct pendant qu'on déplace, « n° 5 sur le site » en petit, phrase d'explication).

**Renvois des générateurs** (`lib/traductionRenvoisCours.ts`, `EntrainementPage`) : `traduireRenvoisCours` (PUR) traduit les formes
ancrées sur « cours » et « « Titre exact d'un chapitre de l'année », point n » ; `observerRenvoisCours(document.body, …)` posé en
`useLayoutEffect` SEULEMENT quand un réglage change la numérotation du chapitre (ou d'un chapitre de l'année) — sans réglage, aucun
observateur. MutationObserver `childList` + `characterData`, traduction en microtâche (avant l'affichage), ses propres écritures
retirées de la file (`takeRecords`), nœuds traduits marqués (`WeakMap` source / rendu : un nœud déplacé n'est pas retraduit, un nœud
que React réécrit l'est), textes source remis au démontage. Couvre l'appli, « Je bloque », corrigé, aides, `FinExercice` et fenêtres
portées dans `body`. Générateur projeté DANS la projection (`SceneGenerateur`) : couvert aussi — l'`iframe` charge la vraie route
`/entrainement/<niveau>/<id>?projection=1`, dont `EntrainementPage` lit le même réglage (session et `localStorage` de même origine) ;
vérifié par `scripts/verif-renumerotation/verif-projection-generateur.mjs` (gen4 projeté : « (cours, point 5) » du site → « point 4 »
avec l'ordre, inchangé sans). Non couvert : widgets en Shadow DOM.

**Papier** : `ChapterPage` rend le DOM dans l'ordre de la vue (visiteur : ordre du site, DOM pré-rendu inchangé) ; point masqué du
professeur = `no-export` (ni imprimé ni exporté) ; `ImpressionPage` travaille sur `chapitreDansMonOrdre(…, { avecMasques: false })`
(liste des points, garde, essentiel, mots du cours, source cachée). Mode correction (administrateur) : la page garde le texte et l'ordre
du site (cibles et empreintes de 0018).

**Vérifications** : `scripts/verif-renumerotation/tester.mjs` (esbuild + node : numérotation, syntaxe des renvois, chapitre ouvert,
vue renumérotée, liens nommés, traduction des générateurs) ; `scripts/verif-ordre-points/tester.mjs` (attentes passées à la
renumérotation) ; build (`verifier-liens-chapitres.mjs` : renvois du cours) ; comparaison du texte de toutes les pages pré-rendues
avant / après ; Playwright `scripts/verif-espace/verif-ordre-points.mjs` (« Point 1 », masqué sans numéro, papier du professeur) et
`scripts/verif-renumerotation/verif-generateurs.mjs` (tous les générateurs, ordre inversé + un masqué).

**Mise en service** : SQL Editor → New query → coller TOUT `0023_ordre_points.sql` → Run → « Success. No rows returned » ; recharger
/profil → « Mon ordre des chapitres » → onglet de l'année → « Ordre des points » d'un chapitre → ranger / masquer → Enregistrer ;
ouvrir Mes classes (la page des classes de cette année est republiée avec les points). À vérifier contre le vrai projet :
enregistrement (`ordre_points`), publication avec `points` (pas de 23514), lecture par code (`points` présent).

## Espace professeur : tableau de bord et quatre portes (27/11/2026 : maquettes « dashboard », « classes », « préparer », « téléphone » validées, AUCUNE migration)

Demande du professeur : l'espace professeur était « trop alambiqué » (deux menus rangés différemment, fonctions là où on ne
les attend pas, pas de point de départ, noms obscurs). Décision : « je valide tout ça » + « des noms plus clairs reflétant
les réelles fonctionnalités ». Les FONCTIONS ne changent pas (carnet, coffre, profil, panneau, partage, page de classe,
projection) ; les données Supabase et les migrations non plus ; le côté élève, la recherche et les pages pré-rendues non plus.

**Noms** (menu, titres, `document.title`, boutons, aides ; côté ÉLÈVE inchangé ; documents IMPRIMÉS inchangés — la fiche A4
et l'agenda gardent « Carnet de matière vue » en surtitre, non-régression octet pour octet des chantiers précédents) :

| Avant | Maintenant | Adresse (inchangée) |
| --- | --- | --- |
| (rien) | **Tableau de bord** | `/espace` (nouvelle) |
| Carnet de matière vue | **Mes classes** (h1 « Votre journal de classe », vouvoiement depuis le 01/12/2026) | `/carnet` = vue d'ensemble ; l'ancien « Aujourd'hui » → `/carnet/aujourdhui` |
| Page de classe (des élèves) | **Page des élèves** | `/carnet/classe/:id/eleves` |
| (projection depuis un chapitre seulement) | **Préparer un cours** | `/espace/preparer` (nouvelle) |
| Feuilles d'exercices | **Créer une feuille d'exercices** | `/exercice`, `/…/exercices` |
| Évaluations et examens | **Créer une évaluation ou un examen** | `/evaluation` |
| Remédiation | **Feuille de remédiation** | `/evaluation#remediation` (ouvre les enregistrements) |
| Mon coffre | **Mes documents** (h1 « Ce que tu as enregistré ») | `/coffre`, `/partage/:jeton` |
| Mon profil + ordre des chapitres + réglages du carnet | **Réglages** | `/profil` (ancres `#profil`, `#ecoles`, `#cartouche`, `#ordre-chapitres`, `#agenda`, `#compte`) ; « Réglages de l'agenda » = `/carnet/reglages` (même page qu'avant, rangée sous Réglages) |

Alias : `/espace/classes` → `/carnet`, `/espace/documents` → `/coffre`, `/espace/reglages` → `/profil` (`Navigate replace`).
Toutes les anciennes adresses répondent comme avant ; une adresse inconnue sous `/carnet/` → `/carnet`.

**« Point », jamais « étape » / « § n » / « section n »** pour une partie d'un chapitre (28/11/2026, décision du professeur,
aussi dans l'espace professeur) : tableau de bord, vue d'ensemble, Préparer un cours, « Matière vue à noter », Noter la
séance, carte de séance, Smartschool / texte pour l'agenda scolaire (« • Point 3 : titre », « — points 2 et 3 »), agenda
d'une période (« n points »), page des élèves, panneau des évaluations. Liste complète et ce qui reste « étape » :
`content-authoring.md`, « Vocabulaire ». Le texte des documents imprimés change donc (fiche, agenda, texte copié) : les
anciennes comparaisons « octet pour octet » ne valent plus pour ces mots ; les séances enregistrées ne changent pas.

**Menu UNIQUE** `components/compte/MenuEspace.tsx` (même API : `children`, `carnet`, `compact`) + `espace.css` (importé par
lui, donc par TOUTES les pages professeur : tableau de bord, Mes classes, Préparer, conception, Mes documents, partage,
Réglages, administration). `PORTES` (exporté) = Tableau de bord + quatre portes, chacune avec `sous` (sous-entrées),
`phrase` (sous le titre), `court` (téléphone), `liens` (cartes du tableau de bord) ; `porteDe(chemin)` dit la porte active
(`/carnet/reglages` et `/profil` → Réglages ; `/exercice`, `/evaluation`, `/…/exercices`, `/espace/preparer` → Préparer ;
`/coffre`, `/partage/…` → Mes documents). Ordinateur (≥ 760 px) : colonne de gauche (carte blanche collante) « ESPACE
PROFESSEUR », portes à pastille d'icône colorée (classes `--good`, préparer `--sky`, documents `--plan`), sous-entrées de la
porte ACTIVE dépliées (sous-entrée active : `aria-current="page"`, filet orange ; une sous-entrée à ancre — `/profil#compte` —
n'est active qu'avec son ancre), puis Administration (admin), Retour au site élève, Se déconnecter. `compact` (pages de
conception) : colonne d'icônes de 760 à 1 359 px, libellés lus et en infobulle. Téléphone (< 760 px) : barre fixe Accueil ·
Classes · Préparer · Documents · Réglages (`--ep-barre` = 62 px : le tiroir du coffre et la barre « Ma feuille · Générer » se
posent au-dessus) et les sous-entrées de la porte active en onglets défilants (`.ep-onglets`, 44 px) en tête du contenu ;
Administration et déconnexion : pastille du compte. Pastille « n à noter » sur Mes classes dans le carnet (prop `carnet`).
Changement d'adresse : défilement vers l'ancre (huit essais espacés, le contenu arrive après) sinon en haut.

**En-têtes clairs** : dans `.ep-cadre`, `BandeauEspace` (`profil-bandeau…`) devient l'en-tête de la maquette — surtitre =
la porte (mono, majuscules, gris), grand titre Fraunces, phrase (`ep-phrase`), pastilles claires, action à droite (`fin`) ;
l'initiale / l'icône ronde est masquée. Les pages d'accès (connexion…) et l'administration (`admin-bandeau`) gardent leur
bandeau sombre. Surtitres : la date (tableau de bord), « Mes classes » / « Réglages » (`/carnet/reglages`), « Préparer un
cours » (pages de conception, `EspaceConception`), « Mes documents », « Mes documents · document partagé ».

**Tableau de bord** `routes/EspacePage.tsx` (réservé, `PageReservee`, ni pré-rendu ni indexé) = page d'arrivée après la
connexion (`compteValidation.ts::retourSur`, défaut `/espace` ; un `?retour=` explicite reste prioritaire ; inscription avec
session ouverte → `/espace` ; le lien de confirmation par e-mail mène aussi à `/espace`, décision du 27/11/2026 : la carte « Premiers pas » y propose d’abord l’école ; couvert par la Redirect URL `https://math-belgium.com/**` de la mise en service — `https://math-belgium.vercel.app/**` avant le 13/12/2026).
Données : `lib/espaceProfesseur.ts::chargerDonneesEspace` = mêmes lectures que le carnet (classes, horaire, agenda — panne
tolérée —, séances ; 0002 absent → `carnetAbsent`).
- « Aujourd'hui » (`coursDuJour`, sur `journeeCarnet.ts::lignesDuJour` : créneaux + heures supprimées par l'agenda) : heure,
  classe, chapitre en cours (`resumeClasse` : chapitre de la DERNIÈRE séance, `titreCourtChapitre`) et étape
  (`etapeEnCours` : dernière étape touchée si pas finie, sinon la suivante), « matière vue notée ✓ », puces « devoir à
  rendre » / interro (jour même ou dans les 14 jours) ; action : **Projeter** (`lienProjection` →
  `/{niveau}/{chapitre}?etape=<id>#projeter`) si un chapitre est en cours et le créneau n'est pas « à noter », sinon **Noter
  la matière vue** (`/carnet/aujourdhui?noter=<classe>` : `CarnetPage` ouvre « Noter la séance » sur le premier créneau
  d'aujourd'hui non noté de la classe, paramètre retiré de l'adresse) ; heure supprimée : « Pas cours — motif ». Téléphone :
  texte court (« Suites, point 7 ») et boutons icônes 48 px (`aria-label` complet). « Ma semaine › », « Voir la journée en
  détail › » (`/carnet/aujourdhui`). Sans classe : « Pas encore de classe… » + Mes classes ; sans horaire : « … remplis-le »
  + Mon horaire ; week-end / congé / été : une phrase.
- « À venir » (`aVenir`, 21 jours, 6 au plus) : interrogations (« Évaluation 6e B — Coniques », puce rose), autres
  événements (« Journée pédagogique — toutes les classes »), devoirs à rendre (« Devoir 5e A — Nombres réels »), remises du
  bulletin (« Bulletin — remise des points P2 ») ; chaque ligne mène à la classe / la semaine / les réglages ; « Agenda
  complet › » (`/carnet/agenda`).
- Les quatre portes en cartes (titre lien, phrase, liens directs ; téléphone : carte cliquable avec le résumé `court`).
- Carte « Premiers pas » EN TÊTE (avant « Aujourd'hui ») tant qu'il reste une étape et qu'elle n'est pas masquée : section
  « Premiers pas et logo de l'école » en fin de fichier.

**Mes classes** (`/carnet`, `components/carnet/VueEnsembleClasses.tsx`) : une carte par classe — nom (lien vers la classe),
niveau, « En cours : <chapitre>, étape n », barre `role="progressbar"` des étapes touchées / étapes du chapitre, « n étapes
sur m vues · prochain cours … » (`reperesClasse` : plus tard aujourd'hui, sinon `prochainsCours`), prochaine évaluation (rouge),
séances à noter (`creneauxOublies`, 14 derniers jours de classe) ; boutons Matière vue (`/carnet/classe/:id`), Devoirs et
évaluations (`#evaluation` de la page de classe), Page des élèves. En-tête « Votre journal de classe » + « + Ajouter une classe ».
L'ancien « Aujourd'hui » vit sur `/carnet/aujourdhui` (lien depuis Ma semaine — « Aujourd'hui en détail » — et le tableau de
bord ; la sous-entrée « Ma semaine » est active dessus). Plus de liste des classes dans le menu : la vue d'ensemble la remplace.

**Préparer un cours** (`routes/PreparerPage.tsx`, `/espace/preparer`) : quatre cartes (`#projeter`, `#feuille`, `#evaluation`,
`#remediation`), une phrase chacune. Projeter : année (`LEVELS`, celle de l'accueil par défaut) + chapitre dans l'ordre du
professeur (`chapitresDansMonOrdre`, numéros `numeroRepere`) → « Choisir les étapes » = `/{niveau}/{chapitre}#projeter` ; le
bouton Projeter des pages de chapitre reste. Feuille : `/exercice`. Évaluation : `/evaluation` + « Reprendre un document
enregistré » (`/coffre`). Remédiation : elle part d'une évaluation enregistrée (elle n'existe que dans le panneau) — la carte
le dit et « Commencer » ouvre `/evaluation#remediation` : `EvaluationGeneratorPanel` ouvre d'office les « Enregistrements,
import et historique » (`<details id="remediation">`), où chaque évaluation a son bouton « Feuille de remédiation ».
Lanceur de projection : `?etape=<id>` coche cette étape (les autres réglages mémorisés gardés ; `LanceurProjection.tsx`).

**Mes documents** (`/coffre`) : liste et fiche inchangées, plus « Partagés » (`#partages` : « Par moi » = liens ACTIFS de
`partages_plans`, titre → fiche, « ajouté par n collègue · expire le … » ; « Avec moi » = une phrase : la copie ajoutée par
le lien d'un collègue arrive dans la liste, elle n'est pas marquée à part — 0009 ne garde aucune trace côté destinataire) et
« Projections annotées » (`components/compte/ProjectionsAnnotees.tsx`, `#projections` : chapitres dont le navigateur garde des
annotations — `lireAnnotations` de chaque chapitre, IndexedDB puis `localStorage` —, « n diapos annotées · n pages blanches »,
« Ouvrir la projection » → `#projeter`, d'où l'on télécharge le PowerPoint / PDF annoté).

**Réglages** (`/profil` réorganisé, titre « Réglages ») : Mon profil (nom sur les copies, `#profil`), Mes écoles (`#ecoles`),
En-tête des copies (l'aperçu du cartouche, `#cartouche`), Mon ordre des chapitres (même composant, `#ordre-chapitres`),
Réglages de l'agenda (`#agenda` : phrase + liens vers `/carnet/reglages` et Mon horaire ; la page du carnet n'est pas
déplacée — elle a besoin de tout le contexte du carnet —, elle est rangée sous la porte Réglages), Mon compte (`#compte`).

**Menu du compte** (`MenuCompte`, pastille de l'en-tête) : nom et e-mail, « Espace professeur » (`/espace`, « Tu es ici » sur
toute page professeur), « Retour au site élève », Administration (admin), « Se déconnecter ».

**Vérifications** (dossier de travail `espace-prof/` : `faux-supabase.js` étendu — `signInWithPassword`, session gardée au
rechargement —, `donnees.mjs` — professeur à 3 classes, horaire, séances, interro et devoir à venir, journée pédagogique,
remise P2 ; professeur tout neuf ; admin non connecté —, `verif.mjs`, `sonde.mjs`) : build `NODE_ENV=development vite build
--mode test` (variables factices dans `.env.test.local`, non suivi), heure figée au vendredi 27/11/2026 10h00, 1 280 px et
iPhone 13, clair et sombre — 486 vérifications : cours du jour et leurs actions (Projeter à l'étape en cours → lanceur, une
étape cochée ; Noter → panneau de la bonne classe), À venir, quatre portes, cartes des classes, Préparer (projection d'un
chapitre choisi), Mes documents (partagé par moi, projection annotée), Réglages (sections, ancre amenée à l'écran,
sous-entrée active), 15 anciennes adresses (même menu, bonne porte, `/espace/reglages` → `/profil`, `/evaluation#remediation`
ouvert), menu du compte (prof / admin), connexion → `/espace`, `?retour=/coffre` prioritaire, professeur neuf, cibles ≥ 44 px,
`scrollWidth` = largeur, 0 erreur console. Captures dans `espace-prof/captures/`.

## Annoncer une évaluation / Donner un devoir (27/11/2026 : maquette « annonce » validée, AUCUNE migration)

> **28/11/2026** : l'étape « Sur quoi ? » (nom libre, compétences, plusieurs chapitres, points et exercices), l'aperçu = bloc
> publié, la fiche, la modification et la suppression sont décrits dans « Évaluations et devoirs annoncés : contenu précisé,
> fiche, modification, suppression » (fin de fichier) ; ce qui suit reste vrai pour le reste (adresse, Quand ?, Publier,
> séance d'annonce, rappels).

Décision du professeur : UN composant « Annoncer une évaluation » (et « Donner un devoir », même modèle), en trois étapes,
présent sur le tableau de bord, la carte de chaque classe, la page de la classe (et la fin de projection, chantier M : il
suffit d'un lien).

**Adresse** : `/carnet/annoncer?classe=<id>&quoi=devoir&chapitre=<niveau>/<slug>` (tout facultatif ; `quoi` absent =
évaluation ; sans classe : la classe active, liste « Classe » s'il y en a plusieurs ; sans chapitre : celui en cours de la
classe). Sous-page du carnet (`CarnetPage`, route `annoncer`) : elle profite du contexte du carnet ET de la publication
automatique de la page des élèves (`synchroniserPages` après `charger()`). Sans classe : invitation à en ajouter une.

**Écran** (`components/carnet/AnnoncerEvaluation.tsx` + `annonce.css`) : en-tête clair (`BandeauEspace`, surtitre « Mes
classes › 6e B », h1 « Annoncer une évaluation » / « Donner un devoir », lien « Plutôt donner un devoir › », repère des
trois étapes Quand · Sur quoi · Publier — `aria-current="step"` sur la première incomplète) ; carte de gauche :
- **Quand ?** — puces des trois prochains cours EFFECTIFS de la classe (`carnetDevoirs.ts::prochainsCours` : horaire,
  congés FWB, heures supprimées par l'agenda), « lun. 30/11 · 4e h » (`annonceClasse.ts::heureCourteCreneau`), + « autre
  date… » (date + heure facultative parmi les créneaux de la classe ce jour-là) ; évaluation : la première puce à ≥ 5 jours
  est choisie d'office ; devoir : le prochain cours. « Proposés d'après ton horaire de la 6e B. » ; avertissements de
  remise des points (`AvertissementsInterro`, 0006) ;
- **Sur quoi ?** — Interro / Contrôle-bilan (évaluation), chapitre (ordre du professeur, `numeroRepere`), étapes à cocher
  avec « vue jeudi » / « vue le 12/11 » / « commencée … » / « pas encore vue » (`etatsEtapes`, d'après les séances de la
  classe) — évaluation : étapes vues ou commencées cochées d'office ; devoir : la dernière touchée ; puis « Exercices pour
  se préparer — proposés d'après les étapes cochées » : évaluation = générateurs de la table du panneau
  (`GENERATEURS_EVALUATION_PILOTE` via `processusCarnet.ts::generateursEvaluation`, chargée à part), tous retenus, le
  professeur décoche (`aria-pressed`) ; devoir = cartes « S'entraîner » des étapes, toutes jointes ; devoir : consigne
  (texte libre, telle quelle sur la page des élèves) ;
- à droite **« Ce que verront tes élèves »** (« Interro vendredi 4/12 (dans 7 jours) », « Coniques — étapes 1, 2 »,
  « Je prépare mon interro › » = VRAI lien vers le plan prérempli des élèves, nouvel onglet) et **Publier** : page des
  élèves (✓ si elle est publiée et montre les évaluations / devoirs ; sinon une phrase et le lien vers « Page des élèves ») ;
  agenda (✓ ; « rappel 7 jours et 2 jours avant, sur ton tableau de bord ») ; case « Copier le texte pour le journal de
  classe / Smartschool » (« Voir le texte copié ») ; « Annoncer » / « Donner le devoir » et « Annoncer et préparer
  l'évaluation › » (→ `urlEvaluationMatiere` : `/evaluation?matiere=…|gen,…&classe=…&cid=…`, panneau prérempli).
  Choix assumés : la page des élèves et l'agenda sont des ÉTATS (cases vertes non cliquables) — la publication de la page
  est automatique pour tout le carnet et une évaluation n'existe que par son événement d'agenda ; un « non » par annonce
  demanderait une colonne (migration) que rien d'autre n'utiliserait.

**Écritures** (`CarnetPage::annoncer`, mêmes fonctions que « Noter la séance ») — logique pure `lib/annonceClasse.ts` :
- évaluation : `ajouterEvenement` (« Interrogation », date, heure ou journée, classe, `niveau/chapitre`, intitulé
  « Contrôle-bilan » pour un bilan), puis la **séance d'annonce** reçoit `evaluation_type` (`annonce` / `bilan`),
  `evaluation_parties` (étapes), `evaluation_evenement`, `evaluation_generateurs` (retenus ; tout retenu = liste VIDE,
  règle de 0008) ; échec de la séance → l'événement créé est retiré ; sans 0007 : l'événement seul ;
- devoir : la séance d'annonce reçoit `devoir` (consigne), `devoir_pour`, `devoir_generateurs` ; sans 0007 : consigne
  seule, précédée de « Pour le jeudi 3/12 : » ;
- **séance d'annonce** (`seanceSupport`) : la séance D'AUJOURD'HUI de la classe sur le même chapitre et encore libre (pas
  d'évaluation / pas de devoir) est COMPLÉTÉE (`saisieDepuisSeance` : rien n'est perdu — matière, horaire, objectif…) ;
  sinon `nouvelleSeanceSupport` : séance du jour SANS matière vue, à l'heure du cours de la classe EN COURS s'il y en a un
  (elle est alors la séance de ce cours, que le professeur complètera), sinon `heure_debut` = heure de l'annonce (arrondie
  aux 5 min), sans numéro : hors cours, elle ne couvre aucun créneau (`seanceDuCreneau`) — rien ne disparaît des séances
  « à noter » ;
- la page des élèves (`pageClasseContenu.ts`) n'affiche pas une séance sans matière vue parmi les « dernières séances » ;
  l'interro y apparaît avec ses étapes et ses exercices, le devoir avec sa consigne ;
- copie : texte du carnet (`donneesTexte` + `texteAgenda` / `htmlAgenda`, rubriques du professeur) réduit à l'annonce
  (`DonneesTexteAgenda.sansVu` : pas de rubrique « Vu en classe » de repli), lancée AVANT l'écriture (geste de
  l'utilisateur) ; repli : texte à copier à la main ;
- après : message « Interro du vendredi 4/12 annoncée à la 6e B… » sur la page de la classe (ou `/evaluation`).

**Rappels J−7 / J−2** (`espaceProfesseur.ts::rappelEvaluation`, pur) : de J−7 à J−3 « J−n : à préparer », J−2 / J−1 « J−n :
copies prêtes ? », le jour même « aujourd'hui » — pastille `.ep-rappel` sur la ligne de l'évaluation dans « À venir » du
tableau de bord et sur la carte de la classe (Mes classes). Boutons : « À venir » du tableau de bord (Annoncer une
évaluation · Donner un devoir), chaque carte de « Mes classes », la page de la classe.

**Plan des élèves** : « Je prépare mon interro » (page de classe, accueil) ouvre
`/suivi/plan?date=…&niveau=…&chapitre=…&etapes=…&gen=…&type=bilan` (`pageClasse.ts::lienPlanRevision(interro)`) — voir
`.claude/rules/cote-eleve.md`, « Ma progression et plan de révision ».

**Vérifications** (dossier de travail `suite-A/` : `verif-A.mjs`, `faux-supabase.js` et `donnees.mjs` du chantier
précédent, build `NODE_ENV=development vite build --mode test`, heure figée au vendredi 27/11/2026 10h00, 1 280 px et
iPhone 13, clair et sombre) : 352 vérifications Playwright, 0 échec — tableau de bord
(boutons, rappel « J−4 : à préparer », contraste ≥ 4,5), cartes de « Mes classes » et page de la classe (boutons, rappel),
annonce 6e B (fil, trois étapes, puces « lun. 30/11 · 4e h » / « mar. 1/12 · 1re h » / « ven. 4/12 · 3e h » + autre date,
ven. 4/12 choisi d'office, « vue lundi » / « vue mardi » / « pas encore vue », exercices de la table, aperçu « Interro
vendredi 4/12 (dans 7 jours) », lien du plan prérempli, page des élèves et agenda ✓, erreur sans étape + focus + rien
d'écrit, exercice décoché, texte copié sans « Vu en classe », événement H3 créé, séance d'annonce à 10h00 sans matière ni
numéro, page des élèves republiée avec étapes et exercices — sans la séance d'annonce parmi les dernières séances —, le
cours de 10h45 reste à noter, « À venir » avec « J−7 »), 5e A (séance du jour H1 complétée, matière gardée) + « Annoncer et
préparer » → `/evaluation?matiere=…&cid=…`, devoir 4e C (prochain cours d'office, exercices joints d'office, erreur sans
consigne ni exercice, devoir pour le 1/12 avec l'exercice choisi), 0006 absente (bouton désactivé, message), 0007 absente
(événement seul), page de classe → lien du plan avec `gen` ; côté élève (plan prérempli, trois questions, cases cochées
d'office, « tu y as eu des difficultés mercredi », jour raté sans jargon, « Ma progression ») ; cibles ≥ 44 px, aucun
champ numérique, `scrollWidth` = largeur, 0 erreur console. `npm run build` : 26 pages pré-rendues, identiques à la
référence sauf « Ma progression » dans la carte de l'accueil. Captures dans `suite-A/captures/`.

## Matière vue proposée en fin de projection (chantier M, 27/11/2026 : maquette « fin-projection » validée, AUCUNE migration)

Décision du professeur : pendant une projection lancée par un professeur connecté, ce qui est MONTRÉ est repéré et, en
quittant, SI la projection a eu lieu pendant une heure de cours de l'horaire d'une classe de l'année du chapitre, le site
propose « Noter la séance de la 5e A ? » — points projetés et générateurs ouverts pré-cochés, « vu en partie »,
devoir facultatif ; rien n'est écrit sans le clic « Enregistrer dans Mes classes ». Hors des heures de cours (préparation
chez soi), week-end, congé, heure supprimée par l'agenda : rien (la sortie est celle d'avant). AUCUNE donnée d'élève.

**Suivi** (`components/projection/MatiereFinProjection.tsx::useMatiereProjection`, seule la fenêtre qui pilote : un écran ou
la vue du professeur ; jamais l'écran de la classe) — `lib/projection/suiviProjection.ts`, rien ne quitte le navigateur :
- diapos atteintes (`etat.index`, clés stables de `diapos.ts`) et générateurs ouverts par le bouton « Ouvrir le générateur »
  des cartes S'entraîner (`a[data-generateur]` de `Diapo.tsx`, `click` / `auxclick` en capture ; le QR code scanné ne laisse
  aucune trace : pas compté). Deux écrans : la fenêtre des diapos signale le clic à la vue du professeur par
  `BroadcastChannel` `math-belgium-projection-suivi:<niveau>/<slug>` ;
- `sessionStorage` `projection-suivi:<niveau>/<slug>` = `{ id, debut, vues, generateurs, enregistre }` (par onglet : survit
  au rechargement de la page, oublié en quittant la projection — `terminer` —, une nouvelle projection repart de zéro) ;
- le carnet (classes, horaire 0003, agenda 0006 facultatif, séances avec 0007 / 0008 si présents) est lu en arrière-plan
  1,2 s après l'ouverture (`lib/projection/matiereDonnees.ts::chargerDonneesMatiere`, mêmes fonctions que `CarnetPage`) ;
  une panne ou un carnet absent : simplement rien à proposer.

**Logique PURE** (`lib/projection/matiereProjetee.ts`, 74 vérifications esbuild + node, `suite-M/purs.test.ts`) :
- `etapesMontrees(chapitre, diapos, vues)` : une étape figure dès qu'une de ses diapos a été atteinte (ordre du chapitre) ;
  `vues` / `total` = diapos de l'étape DANS cette projection (« 14 diapos sur 14 montrées » / « 6 diapos sur 15 : vue en
  partie ») ; sous-parties touchées : une diapo de bloc (`<id>:<rang>`, `~<page>` d'un exemple découpé) appartient au
  dernier intertitre `subheading` de premier niveau qui la précède — même découpage que `carnet.ts::structureChapitre` ;
  titre, L'essentiel et cartes Teste-toi ne sont rattachés à aucune sous-partie.
- `unitesProposees` : étape montrée en entier (ou sans sous-partie) → l'étape entière ; en partie → les sous-parties
  touchées, à défaut la première (l'étape a été COMMENCÉE). Les sous-parties ne sont affichées (cochables) que pour une
  étape vue en partie ; la case de l'étape est indéterminée tant que toutes ne sont pas cochées.
- `creneauDeLaProjection` : créneau (heure double comprise) d'AUJOURD'HUI d'une classe dont `niveau` = l'année du chapitre
  (une classe sans niveau ne compte pas), commencé au plus tard à la fin de la projection et fini au plus tôt 10 min
  (`TOLERANCE_FIN_MINUTES` : on quitte à la sonnerie) avant son début ; plusieurs → le plus long recouvrement. Heures
  supprimées par l'agenda exclues (`predicatSuppression`), congés FWB et week-ends exclus (`creneauxDuJour`). Projection
  commencée la veille : début = minuit.
- `seanceACompleter` / `saisieMatiere` : la séance déjà notée pour ce créneau (`seanceDuCreneau` : même classe, même date,
  heures qui se recouvrent ; sans créneau : la séance du jour) sur le MÊME chapitre est COMPLÉTÉE — parties réunies
  (`unitesCouvertes` + `normaliserParties`, rien n'est retiré, ids inconnus gardés), générateurs ajoutés à la suite,
  consigne ajoutée sur une nouvelle ligne (`devoirComplete`, rien si déjà présente), « Pour le » posé seulement s'il
  manquait, tout le reste gardé (devoir joint, évaluation et son interro, objectif, compétences, remarque) ; idempotent
  (enregistrer deux fois ne double rien). Une séance d'un AUTRE chapitre sur ce créneau : la nouvelle est ajoutée à côté
  (dit dans la boîte). Nouvelle séance : horaire du créneau (`numero_heure`, `numero_heure_fin` d'une heure double,
  `heure_debut` / `heure_fin`), colonnes 0007 neutres ; sans 0007, aucune colonne 0007 écrite.
- `lirePropositions` (lecture tolérante, 14 jours au plus) / `avecProposition` (même id remplacé, 10 au plus).

**Boîte de fin de projection** (`DialogueFinProjection`, `ProjectionPage.tsx` : `quitter` calcule la proposition) : la boîte
« Télécharger tes annotations ? » d'avant GAGNE la proposition — une seule boîte : surtitre « Fin de la projection », titre
« Noter la séance de la 6e B ? », « Vendredi 27/11, 3e heure (10h45) — d'après ton horaire. » + « Changer de classe
ou de date » (classe — celles de l'année d'abord —, date `type="date"`, heure = créneaux de la classe ce jour-là ou « Sans
heure précise » ; « — choisi par toi. »), « Points projetés », « Exercices ouverts pendant le cours » (« 6gen58 — titre de
la carte »), « Devoir pour la prochaine fois » (case + consigne libre, jamais filtrée ; « pour le lun. 30/11 (prochain
cours) » = `prochainsCours` avec 0007, sinon sans date), « ✓ Enregistrer dans Mes classes » (principal, focus d'office),
avec des annotations « Télécharger le PowerPoint annoté » + « PDF annoté » dans la même rangée (le téléchargement ne quitte
plus : la proposition reste à traiter) et « n diapos annotées : elles restent gardées dans ce navigateur », « Plus tard »,
« Ne rien noter » (décision du 27/11/2026 : quitte sans rien écrire NI garder — `onRienNoter` de `FormulaireMatiere`,
absent ailleurs ; `quitter` → `matiere.terminer()`), « Rester dans la projection » (Échap, sans ouvrir la vue d'ensemble). Après l'enregistrement : « Matière vue enregistrée »,
« ✓ Matière vue enregistrée : 6e B, vendredi 27/11 (3e heure). » + « Quitter la projection » (focus), téléchargements,
« Rester » ; la même séance de projection ne propose plus rien. Séances relues juste avant d'écrire (jamais de doublon).
Sans proposition : l'ancienne boîte, inchangée. Boîte toujours claire (`.theme-clair`), voile fixe, défile si l'écran est
bas (téléphone : tient à l'écran). Styles : `components/carnet/matiere-projetee.css` (préfixe `mv-`).

**« Plus tard »** et page quittée sans répondre (onglet fermé, rechargement, retour arrière : `pagehide` / démontage) : la
proposition est gardée dans `localStorage` `espace:matiere-a-noter` (même id : remplacée, jamais doublée). Carte « Matière
vue à noter » (`components/carnet/MatiereProjetee.tsx::MatiereANoter`) en tête de « Aujourd'hui » de Mes classes
(`/carnet/aujourdhui`) et du tableau de bord (`/espace`, au-dessus d'Aujourd'hui / À venir) : « 6e B · vendredi 27/11,
3e heure — Projeté : Coniques, point 1 », « Noter » (même formulaire `FormulaireMatiere` dans `PanneauLateral`, carnet relu à
l'ouverture ; enregistré → message, la page se recharge) et « Oublier » (retirée de ce navigateur ; rien n'était écrit).
Classe supprimée depuis ou chapitre inconnu : ignorée. Rien s'il n'y a rien. Tableau de bord, « Aujourd'hui » (décision du
27/11/2026) : le bouton « Noter la séance » d'un cours pour lequel une proposition est gardée (même classe, aujourd'hui,
même `creneau.debut`) ouvre directement ce formulaire prérempli (`ouvrirProposition(id)` → événement
`mv:ouvrir-proposition` écouté par `MatiereANoter`) ; sans proposition, le lien vers le panneau de Mes classes d'avant.
Documents imprimés de Mes classes (`lib/carnetFiche.ts`) : surtitre « Matière vue · école · professeur » (fiche d'une séance)
et « Mathématiques · école · professeur » (agenda), au lieu de « Carnet de matière vue ».

**Vérifications** (dossier de travail `suite-M/` : `purs.test.ts` + `bundle.mjs` — esbuild avec résolution sensible à la
casse, le disque de la machine ne l'est pas —, `verif.mjs`, `faux-supabase.js` et `donnees.mjs` du chantier « Espace
professeur ») : build `NODE_ENV=development vite build --mode test`, heure figée (`page.clock`), 1 280 px et iPhone 13, clair
et sombre — 143 vérifications : proposition pendant la 3e heure de la 6e B (étapes, « vue en partie »,
sous-parties, générateur, prochain cours), Échap, enregistrement (séance H3, parties, générateur, devoir, « Pour le »),
relance = séance complétée sans doublon, séance existante de la 5e A complétée, « Plus tard » → cartes d'Aujourd'hui et du
tableau de bord → panneau → « Changer de classe ou de date » → enregistré → retirée, « Oublier », hors heures / autre année
/ samedi : rien, annotations + proposition dans une seule boîte, le soir l'ancienne boîte, deux écrans (clic dans la
fenêtre des diapos compté, proposition dans la vue du professeur seulement), rechargement et retour arrière, cibles ≥ 44 px,
`scrollWidth` = largeur, 0 erreur console. `npm run build` : 26 pages pré-rendues identiques (hashes neutralisés).
## Premiers pas et logo de l'école (27/11/2026 : maquette « premiers » validée, `supabase/migrations/0012_logo_ecole.sql`)

Décisions du professeur (suite de l'espace professeur, chantier P) : (1) une carte « Premiers pas » sur le tableau de bord,
six étapes cochées AUTOMATIQUEMENT d'après les données réelles, « Masquer » mémorisé et réaffichable depuis Réglages, qui
disparaît quand tout est fait ; (2) un logo FACULTATIF par école (Réglages → En-tête des copies), imprimé à gauche dans la
cartouche de tous les documents du professeur. AUCUNE donnée d'élève.

**Premiers pas** (`components/compte/CartePremiersPas.tsx` + `premiers-pas.css`, logique `lib/premiersPas.ts`) — dans
`EspacePage`, EN TÊTE (avant « Aujourd'hui », comme la maquette), professeur connecté actif seulement (page réservée) ; rien
tant que les données du tableau de bord et l'ordre des chapitres ne sont pas lus (pas de clignotement) :

| Étape | Cochée quand | Bouton |
| --- | --- | --- |
| 1 Ton école | `compte.ecoles.length > 0` | Ajouter mon école → `/profil#ecoles` |
| 2 Tes classes | une classe (0002 ; table absente = non) | Ajouter mes classes → `/carnet/classes` |
| 3 Ton horaire | une grille d'école ET au moins une case de la semaine (0003 ; même test que `coursDuJour`) | Saisir mon horaire → `/carnet/horaire` |
| 4 Ton ordre des chapitres (facultatif) | ordre enregistré (`useOrdreChapitres` : `active` et `ordre !== null`) OU « Passer cette étape » (repère du navigateur, par professeur) ; 0011 absente : seulement « Passer » | Ranger mes chapitres → `/profil#ordre-chapitres` |
| 5 Projeter un premier chapitre | repère LOCAL `espace:premiere-projection` posé par `LanceurProjection` au clic « Lancer » (`noterProjectionLancee`, rien n'est envoyé) | Projeter un chapitre → `/espace/preparer#projeter` |
| 6 Annoncer une évaluation | une interrogation dans l'agenda (0006, passée ou à venir) ou une séance `evaluation_type` « annonce » / « bilan » (0007) | Annoncer une évaluation → `lienAnnoncerEvaluation(1re classe)` = `/carnet/annoncer?classe=:id` (écran « Annoncer une évaluation », chantier A), sinon `/carnet/annoncer` |

Barre `role="progressbar"` « n sur 6 · environ 10 minutes en tout », phrase de la maquette, grille de 3 cartes (2 sous
1 100 px, 1 sur téléphone : étapes faites réduites à une ligne) ; étape faite : pastille verte ✓, titre barré, « — fait » lu ;
première étape à faire = `aria-current="step"`, encadrée orange, bouton PRINCIPAL ; les autres étapes à faire gardent un bouton
discret (« chacune avec un bouton vers le bon écran »). « Masquer » : repère `espace:premiers-pas:masque:<uid>` (navigateur),
la carte part et une note (focus) dit « … réafficher dans Réglages » (lien `/profil#premiers-pas`) pour cette visite ;
Réglages montre alors une carte « Premiers pas » (`ReafficherPremiersPas`, ancre `#premiers-pas`, avant « Mon compte »)
avec « Réafficher sur le tableau de bord » — absente quand la carte est visible. Repères relus à chaud (événement maison
`premiers-pas:change` + `storage` des autres onglets). Toute écriture locale en try/catch (navigation privée : la carte
reste utilisable, le choix vaut pour la visite). Six sur six : plus rien.

**Logo de l'école — schéma 0012** (idempotent, à coller APRÈS 0011, suppose 0001 ; « Success. No rows returned ») : colonne
`ecoles.logo text` (NULL = pas de logo) + contrainte `ecoles_logo_valide` : NULL, ou ≤ 210 000 caractères ET
`^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$` (rien d'autre qu'une image base64 ne peut y être écrit — le texte
est inséré tel quel dans un `src`). RLS et droits INCHANGÉS (politique `ecoles_proprietaire` de 0001 : ses écoles, compte
actif ; droits donnés à la TABLE, donc la colonne est couverte et relancer 0001 ne retire rien ; `anon` rien ; l'admin ne voit
pas les écoles). **Pourquoi une colonne et pas Supabase Storage** : ≤ 150 Ko, un logo par école ; la colonne hérite du RLS sans
rien ouvrir (pas de seau ni de politiques de stockage à garder justes), part avec l'école / le compte (cascade), se lit par une
requête ordinaire. Vérifié sur Postgres 16 local (faux schéma `auth`, 0001 → 0011 + données, 0012 ×3, 0001 → 0011 relancés,
0012 encore) : 76 vérifications (dossier de travail `suite-P/test_sql.py` : sortie vide, anciennes lignes à NULL et rien
d'autre changé, sécurité identique hors droits hérités de la colonne, PNG / JPEG / WEBP / 210 000 car. acceptés, 15 valeurs
refusées — 23514, superutilisateur compris : trop long, SVG, GIF, URL, `javascript:`, guillemet, espace, `=` au milieu,
retour à la ligne… —, RLS croisé, `anon` 42501, admin, compte désactivé, logo gardé après les relances, suppressions).

**0012 pas appliquée** : `logoEcole.ts::lireLogos` → `{ actif: false }` (42703 / PGRST204 mentionnant `logo`) ; Réglages :
bouton DÉSACTIVÉ « Applique la migration 0012 pour ajouter un logo » + explication ; rien n'est écrit ; documents
inchangés ; tout le reste comme avant.

**Code** :
- `lib/logoEcole.ts` : `lireLogos` (`select('id, logo')`, À PART de `lireEcoles` — la liste des écoles du contexte est chargée
  sur chaque page, un logo ≈ 200 Ko n'y a pas sa place), `enregistrerLogo` (`null` = retirer ; `false` sans 0012 ; 23514 →
  message), magasin par professeur (`useLogosEcoles(client, uid)` : une lecture par session, relue pour un autre compte ;
  `majLogoLocal` après un enregistrement), `ecolesAvecLogo`, `planSansLogo` (appelé par `compteDonnees.ts::enregistrerPlanCoffre` :
  un plan du coffre n'emporte JAMAIS le logo — il est remis au rendu depuis l'école choisie ; un partage retire déjà tout le
  cartouche).
- `lib/logoImage.ts::preparerLogo` (navigateur, avant tout envoi) : PNG / JPG / WEBP (≤ 15 Mo d'origine), redessiné sur un
  canevas à 600 px de large et 300 px de haut au plus ; transparence détectée → PNG (fond transparent gardé), sinon JPEG
  0,92 → 0,6 ; > 150 Ko → réduit × 0,8 (jusqu'à 120 px) ; dernier recours fond blanc + JPEG.
- `compteValidation.ts` : `Ecole.logo?` (facultatif), `cartoucheDepuisCompte(profil, ecole)` ajoute `logo` s'il est valide ;
  `entrainement/export/cartouche.ts` : `CartoucheEcole.logo?`, `MOTIF_LOGO`, `LOGO_MAX_CARACTERES`, `logoValide`,
  `logoCartouche` ; `cartoucheEffectif` garde un logo valide et rien d'autre.
- Panneau (`EvaluationGeneratorPanel`) : écoles enrichies par `ecolesAvecLogo` (école choisie, plan rechargé, changement
  d'école) → le cartouche de TOUS les rendus porte le logo. Documents : `.claude/rules/feuilles-evaluations.md` (puce
  « Cartouche »).
- Réglages (`ProfilPage`) : `ApercuCartouche` montre le logo de l'école affichée à gauche de la cartouche (même proportion que
  la copie) et reçoit en enfant `components/compte/LogoEcoleReglage.tsx` (« Logo de l'école (facultatif) », une ligne par école :
  vignette sur fond blanc, « Ajouter le logo de l'école » / « Remplacer le logo » qui ouvre le sélecteur de fichier
  `accept="image/png,image/jpeg,image/webp"`, « Retirer le logo », message `role=status` « Logo de « … » enregistré (11 Ko,
  600 × 250 px, fond transparent gardé) » ou erreur ; boutons 44 px ; styles en fin de `profil.css`).

**Vérifications** (dossier de travail `suite-P/`) : `test_sql.py` (76) ; `docs.cjs` (451 : non-régression contre f88341d sur
52 documents, logo PNG et JPEG dans chaque document HTML — une fois, à gauche du texte, ≈ 57 px de haut, texte alternatif,
rien ne dépasse à 680 (impression) / 820 / 1 280 px — et dans chaque Word — image dans `word/media`, première image du
document dans le tableau d'en-tête, 1,5 cm —, logo invalide ignoré : documents = sans logo ; Word convertis en PDF et relus) ;
`verif.mjs` (build `NODE_ENV=development vite build --mode test`, faux client `faux-supabase.js` étendu — option `logoAbsent`
(42703 / PGRST204), contrainte imitée —, 1 280 px et iPhone 13, clair et sombre : 200 vérifications — professeur neuf 0 sur 6,
liens des six boutons, un seul principal, clic → `/profil#ecoles`, données de la maquette 2 sur 6, professeur équipé 4 sur 6,
« Passer » → 5, clic « Lancer » d'un chapitre → repère posé, 6 sur 6 → plus de carte, ordre enregistré, 0011 / 0002 absents,
Masquer (note, focus, mémorisé, Réglages → Réafficher), PNG 1 200 × 500 transparent → PNG 600 × 250 ≤ 150 Ko, JPEG bruité
3 000 × 2 000 → JPEG ≤ 150 Ko, relu au rechargement, fichier texte refusé sans écriture, Retirer, deux écoles, 0012 absente
sans écriture, panneau : plan rouvert du coffre → copie HTML et Word avec le logo, enregistré dans le coffre SANS logo,
cibles ≥ 44 px, `scrollWidth` = largeur, 0 erreur console). Captures dans `suite-P/captures/` et `suite-P/docs/logo/`.

**Mise en service** : SQL Editor → New query → coller TOUT `0012_logo_ecole.sql` → Run → « Success. No rows returned » ;
recharger `/profil` → « En-tête des copies » → « Ajouter le logo de l'école ». À vérifier contre le vrai projet :
enregistrement (taille réelle acceptée par PostgREST), relecture, impression d'une copie et d'un Word avec le logo.

## Évaluations et devoirs annoncés : contenu précisé, fiche, modification, suppression (28/11/2026 : maquettes 1a, 1b, 2, 3, 4 validées, `supabase/migrations/0013_evaluation_competences.sql` facultative)

Demande du professeur : dire précisément ce qui est évalué (nom libre, compétences, plusieurs chapitres, points et
exercices), pouvoir rouvrir une évaluation annoncée (fiche), la modifier ou la supprimer, et que les élèves voient
exactement le même contenu. Même logique pour les devoirs. AUCUNE donnée d'élève côté serveur, aucune clé secrète.

**Logique PURE** : `lib/evaluationAnnoncee.ts` (sans React ni Supabase) — noms, dates, contenu, encodage, messages.

**Nom de l'évaluation** (« Sur quoi ? ») : puces Interro (d'office) / Contrôle / Bilan / « autre nom… » (champ texte libre,
jamais filtré, `NOM_MAX` = 60, `erreurNom`). Stocké dans `evenements.intitule` (0006) : `''` = Interro, sinon le nom tel quel
(`intituleDeNom`) ; lu par `nomEvaluation(intitule, typeSeance)` — l'ancien « Contrôle-bilan » (et une séance `bilan` à
intitulé vide) se lit « Contrôle-bilan ». `designation(nom)` donne l'article et l'accord (« le contrôle », « la remédiation »,
« l'évaluation « … » ») de tous les messages. `evaluation_type` de la séance : `bilan` pour Bilan / Contrôle-bilan,
sinon `annonce` (`typeDeNom`). Le nom remplace « Interro » PARTOUT où l'évaluation est citée (Ma semaine, Aujourd'hui,
heures effectives, agenda d'une période, tableau de bord, vue d'ensemble, page des élèves, carte « Ma classe », plan).

**Compétences** 1 Connaître · 2 Appliquer · 3 Transférer (couleurs `--proc1/2/3`, cochées d'office) : décocher retire ses
exercices, et les points qui n'en ont plus (`pointVisible`). Gardées par `seances.evaluation_competences` (0013) ;
**sans 0013** : `{1}` ∪ compétences des exercices retenus (`contenuEnregistre`) et note discrète au professeur
(`.annonce-note-0013`, « Pour garder le choix des compétences, applique la migration 0013… »). Ligne « Connaître :
questions « formule » et quiz vrai/faux des points cochés » par chapitre, avec le code du quiz (`recap.entrainement`,
`quizDuChapitre`) ; case à cocher (absente si le chapitre n'a pas de quiz).

**Plusieurs chapitres** : le chapitre en cours s'ouvre d'office ; **règle du chapitre précédent** (`chapitrePrecedent`,
dite sous la liste) : autre chapitre de la même année dont la dernière séance AVEC matière vue date de ≤ 14 jours
(`JOURS_CHAPITRE_PRECEDENT`) ; ses points vus ces 7 derniers jours (`JOURS_POINTS_PRECEDENT`) sont cochés. « + Ajouter un
chapitre » (liste dans l'ordre du professeur, `chapitresDeLAnnee`), « Retirer ce chapitre × ». `chapitreEnCours`
(`outilsCarnet.ts`) et `resumeClasse` (`espaceProfesseur.ts`) ignorent depuis ce chantier les séances SANS matière vue
(séance d'annonce d'une évaluation ou d'un devoir) — sinon une annonce sur l'ancien chapitre le redevenait « en cours ».
**Points** : numéro + titre, JAMAIS le mot « étape » (professeur ET élèves) ; état « vue lundi 23/11 (il y a 4 jours) »,
« vue hier », « vue aujourd'hui », « commencée jeudi 26/11 (hier) », « pas encore vue » (`texteVu`) ; vus / commencés cochés.
Exercices sous leur point (`exercicesDuPoint` : table du panneau `GENERATEURS_EVALUATION_PILOTE`, libellé sans « (id) »,
sinon carte « S'entraîner ») avec pastille de compétence et code ; toucher = retirer (barré, `aria-pressed`).

**Encodage** (tables existantes ; `stockageDepuisContenu` / `choixDepuisStockage`, aller-retour testé) :
- `evenements.chapitre` = PREMIER chapitre (`niveau/slug`, contrainte 0006 inchangée) ;
- `seances.evaluation_parties` : id seul = point du chapitre de la séance (format d'avant, lu tel quel), `slug#section` = point
  d'un AUTRE chapitre de la même année (≤ 67 caractères < limite 80 de 0007) ; chapitre retenu sans point = aucune entrée ;
- `seances.evaluation_generateurs` : exercices retenus + codes de quiz retenus ; **vide = tous** (règle de 0008, anciennes
  annonces) ; tout retenu → vide ;
- `seances.evaluation_competences` (0013) : `[1,2,3]` sous-ensemble ; vide = déduites.
L'identifiant de l'événement est tiré par le site (`crypto.randomUUID`, `ajouterEvenement(c, s, id)`) AVANT l'écriture :
le texte copié contient déjà le lien du plan avec `id=` (même texte depuis l'annonce et depuis la fiche).

**Aperçu = bloc publié** : `pageClasseContenu.ts::interroPubliee(e, contenu, …)` construit l'`InterroPubliee` de la page des
élèves ; l'aperçu « Ce que verront tes élèves », la fiche, `/classe` et la carte « Ma classe » rendent CE bloc avec le même
composant `components/eleve/BlocEvaluation.tsx` (+ `blocEvaluation.css`, classes `be-*`) ; « Copier le texte »
(`textesBloc` : texte ET HTML, mêmes lignes, codes compris, lien du plan) dit la même chose. `InterroPubliee` gagne
(facultatifs, lecture tolérante `lireChapitres`) `id`, `nom`, `competences`, `chapitres[{ niveau, chapitre, titre,
points[{ id, numero, titre, precision, exercices[{ id, titre, competence }] }], connaitre }]` ; les anciens champs
(chapitre, étapes, générateurs du premier chapitre) restent remplis pour une page déjà gardée sur un téléphone.
Téléphone (conteneur < 520 px) : codes en ligne, « Voir les noms des exercices » ; plus large : une rangée par exercice.

**Fiche** (`components/carnet/FicheEvaluation.tsx` — `FicheEvaluation`, `FicheDevoir` — + `fiche.css`, classes `fi-*`) dans
`PanneauLateral` (prop `feuille` : feuille du bas avec poignée sous 760 px) : étiquette mauve `--plan` « Interro · 6e B »,
titre, date + heure + « dans n jours » + rappel J−7 / J−2, nom, compétences, contenu par chapitre, publiée (page des élèves,
agenda), annoncée le, « Ce que voient tes élèves » (repli), **Modifier**, **Préparer l'évaluation ›**, **Copier le texte**,
et à part, en rouge, **Supprimer l'évaluation…**. Ouverte depuis : l'étiquette de Ma semaine (bouton SÉPARÉ de la case,
`.agenda-etiquette-eval`, ≥ 44 px sur téléphone), « À venir » du tableau de bord, la carte de la classe (vue d'ensemble),
la page de la classe, l'agenda d'une période, Aujourd'hui (interros du jour), « Événements de la semaine » — tout
événement « Interrogation » ouvert par `ouvrirEvenement` ouvre la fiche (plus le formulaire d'événement), et les puces
« À rendre » ouvrent `FicheDevoir`. Adresses : `/carnet/classe/:id?fiche=<événement>` et `?devoir=<séance>` (lues puis
retirées). Contexte : `ouvrirFiche`, `ouvrirFicheDevoir` (`contexteCarnet.ts`).

**Modifier** : `/carnet/annoncer?classe=<id>&modifier=<événement>` (devoir : `&quoi=devoir&modifier=<séance>`) — même écran,
prérempli (`choixDepuisStockage`), bandeau « Tu modifies l'interro du vendredi 4/12 (6e B)… », ancienne date barrée en
tirets + « date changée — avant : … », marques « ajouté » / « retiré », carte « Ce qui va changer » (`changementsEvaluation`),
case « Copier un message pour prévenir les élèves » cochée avec le texte (`messageModification`), « Enregistrer les
modifications » / « Annuler » ; met à jour la MÊME évaluation (`modifierEvenement` + la même séance d'annonce), puis rouvre la
fiche. **Supprimer** : confirmation DANS la fiche (`role="alertdialog"`, Échap = « Garder l'interro », jamais `confirm()`),
« Ce qui sera retiré » / « Ce qui reste », case du message (`messageSuppression`), « Supprimer l'interro » / « Garder
l'interro », pas d'annulation : l'événement ET le contenu partent (champs d'évaluation de la séance d'annonce remis à vide, ou
la séance supprimée si elle n'avait rien d'autre — `seanceSansRienDAutre`) ; la page des élèves se republie seule. Devoirs :
même logique (`changementsDevoir`, `messageModificationDevoir`, `messageSuppressionDevoir`, consigne / date / exercices
retirés).

**Schéma 0013** (idempotent, à coller APRÈS 0012 ; « Success. No rows returned ») : `seances.evaluation_competences jsonb not
null default '[]'`, contrainte `seances_evaluation_competences_valides` = `public.competences_evaluation_valides(j)`
(tableau d'au plus 3 entiers distincts parmi 1, 2, 3 ; `immutable`, `search_path = ''`, `anon` sans droit d'exécution) ;
PAS de contrainte de cohérence avec `evaluation_type` (le carnet d'avant, qui n'écrit pas la colonne, doit pouvoir retirer
une évaluation) ; RLS / droits de 0002 rappelés. Vérifié sur Postgres 16 local (table `seances` minimale + rôles imités, 0013
×3) : anciennes lignes `[]`, une seule contrainte, 4 valeurs valides acceptées, 11 invalides refusées (4, 0, doublon, 4
éléments, texte, 1,5, objet, nombre, null JSON, `[null]`, NULL SQL), fonction refusée à `anon`. **0013 pas appliquée** :
`carnetDonnees.ts::lireCompetencesEvaluation` → `{ actif: false }` (42703 / PGRST204 mentionnant la colonne,
`colonne0013Absente`), rien n'est écrit, tout marche avec les compétences déduites. **Mise en service** : SQL Editor → New
query → coller TOUT `0013_evaluation_competences.sql` → Run → recharger `/carnet` → Annoncer une évaluation → décocher
Transférer → Annoncer → rouvrir la fiche (Transférer reste décochée).

**Côté élève** (voir `.claude/rules/cote-eleve.md`, « Évaluation annoncée : contenu, changement, retrait ») : `/classe` et la
carte « Ma classe » montrent le même bloc (codes = liens vers les générateurs) ; « Je prépare mon interro » préremplit le plan
avec tous les chapitres, points et exercices ; l'appareil garde la dernière version (`classe:derniere`) et signale « date
changée », « Ton interro a changé », « Cette interro a été retirée par ton professeur ».

**Outils de vérification DANS le dépôt** (`scripts/verif-espace/`, jamais importés par l'application) :
- `faux-supabase.js` — faux client injecté par `window.__MB_FAUX_SUPABASE__` (lu seulement si `import.meta.env.DEV`) : base
  en `sessionStorage` (survit aux navigations), requêtes `select / insert / update / delete / upsert` avec filtres
  (`eq`, `neq`, `in`, `is`, `not`, `gte`, `lte`, `order`, `limit`, `single`, `maybeSingle`), RPC `lire_page_classe`, `nouveau_code_classe`,
  `couper_code_classe`, `definir_ecole_par_defaut`, session, journal des écritures `window.__MB_JOURNAL__`, base lisible
  `window.__MB_FAUX_DB__`, option `sans0013` (42703 sur la colonne) ;
- `donnees.mjs` — données d'exemple (professeur, école, 6e B / 5e A / 4e C, horaire, séances sur deux chapitres consécutifs,
  interro au FORMAT D'AVANT, devoir, pages des élèves) et heure de référence `MAINTENANT` (vendredi 27/11/2026 10 h) ;
- `serveur.mjs` — serveur statique avec repli SPA (`demarrerServeur(dossier, port)`) ;
- `verif.mjs` — parcours Playwright (iPhone 13 et 1 280 px, clair et sombre, + sans 0013) : annonce (puces, nom, compétences,
  chapitre précédent, points, exercices, aperçu = bloc publié, texte copié relu), fiche (depuis Ma semaine, le tableau de
  bord, la classe), page des élèves et carte « Ma classe », plan prérempli multi-chapitres, modification (rôles des chapitres,
  date changée, marques, récapitulatif, message, même événement), avis « a changé » / « retirée » côté élève, suppression
  (confirmation, Échap, événement et contenu retirés, page republiée), devoir (fiche, modifier, supprimer), cibles ≥ 44 px,
  aucun champ numérique, `scrollWidth` = largeur, 0 erreur console ; captures dans le dossier donné ;
- `sonde.mjs` — ouvre une adresse et affiche le texte d'un sélecteur (débogage).
- `verif-page-classe.mjs` — page d'UNE classe refondue (01/12/2026) : voir « Page d'une classe : « Aujourd'hui d'abord » ».
Usage : `NODE_ENV=development npx vite build --mode test --outDir <build>` (aucune variable Supabase : en développement, le
faux client injecté suffit) puis `node scripts/verif-espace/verif.mjs <build> <dossier-captures>`. Résultat du chantier :
378 vérifications, 0 échec.

## « Pas encore compris » : l'option du professeur (0014) — 29/11/2026, planche 5 de « Je n'ai pas compris ce point »

Décision du professeur (TOUT retenu) : tout « Je n'ai pas compris ce point » marche sans rien envoyer (côté élève :
`cote-eleve.md`, section du même nom). Cette option s'en écarte SEULEMENT sur demande de l'élève : bouton « Prévenir sans
mon nom », jamais coché d'office, une fois par point et par appareil ; elle ne marche que si le professeur l'active pour la
classe ET si l'élève a entré le code de classe. Envoyé : code de la classe, chapitre et point, réponse choisie, jour ;
jamais : nom, identifiant de l'élève ou de l'appareil, question écrite, résultats, progression. Limite honnête (dite dans
le fichier SQL) : sans identifiant, un élève qui vide son navigateur peut signaler deux fois ; les comptes sont des
indications.

**Schéma 0014** (`supabase/migrations/0014_pas_compris.sql`, idempotent, à coller APRÈS 0013 ; suppose 0001, 0002, 0010 ;
« Success. No rows returned » ; **à coller par le professeur, jamais exécuté par le site**) :
- `pages_classe.recevoir_pas_compris boolean not null default false` (+ `grant insert / update (recevoir_pas_compris)` à
  `authenticated`, droits de colonne comme les interrupteurs de 0010) ;
- table `pas_compris_signalements` (`id` identité, `classe_id`, `proprietaire`, `chapitre` `^[a-z0-9-]{1,20}/[a-z0-9-]{1,80}$`,
  `section` `^[A-Za-z0-9_.-]{1,80}$`, `reponse` NULL ou `mot` / `exemple` / `avant` / `sais-pas`, `jour` date de Bruxelles) ;
  FK composée `(classe_id, proprietaire) → classes` (cascade : classe ou compte supprimés → signalements supprimés) ; index
  `(proprietaire, classe_id, jour)` et `(jour)`. RLS : `select` du propriétaire seulement, compte actif ; `anon` RIEN ;
  `authenticated` ni insert ni update ni delete ;
- `signaler_pas_compris(p_code, p_chapitre, p_section, p_reponse)` (SECURITY DEFINER, `search_path = ''`, `anon` +
  `authenticated`, renvoie `void`) : efface d'abord les signalements de plus de 30 jours ; données mal formées, code
  inconnu / coupé, compte désactivé, classe sans l'option, ou 200 signalements déjà reçus ce jour pour cette classe → ne
  fait RIEN, même réponse (rien à deviner : la fonction ne dit jamais si un code existe, elle ne sert donc pas à chercher
  des codes et n'a pas besoin du compteur d'essais de `lire_page_classe`) ; sinon une ligne ;
- `lire_pas_compris(p_jours default 14)` (SECURITY DEFINER, `authenticated`, compte actif sinon 42501) : comptes par classe,
  chapitre, point et réponse des siens ; efface aussi ce qui a plus de 30 jours (le site lit la table, RLS « le sien ») ;
- `lire_page_classe` REDÉFINIE (copie de 0010 + `pas_compris: true` quand l'option est active) — recoller 0014 si 0010 est
  recollé après (sinon le bouton des élèves disparaît ; rien d'autre ne casse).

**Code** :
- `lib/pageClasseDonnees.ts` : `chargerPagesClasse` lit `recevoir_pas_compris` et, sans 0014 (`pasComprisAbsent` : 42703 /
  PGRST204 / PGRST205 / PGRST202 / 42P01 / 42883 mentionnant `pas_compris`), relit sans la colonne → `PageClasseProf.
  recevoir_pas_compris = null` ; `enregistrerPasCompris(c, classe, oui)` ; `chargerSignalements(c, depuis)` (`{ actif:
  false }` sans 0014) ; `signalerPasCompris(c, code, chapitre, section, réponse)` (élève, `false` si pas envoyé). `lib/pageClasse.ts` :
  `PageEleve.pasCompris` (lu de `pas_compris === true`, gardé dans `classe:derniere`).
- Page des élèves (`PageClasseEleves`) : 6e interrupteur « Recevoir les « pas encore compris » de cette classe » (désactivé
  d'office, description au vouvoiement), seulement si 0014 est collée et la page créée ; enregistré tout de suite
  (`CarnetPage`, message « Vous recevrez les « pas encore compris » de cette classe, sans nom. »).
- Vue d'ensemble de Mes classes (`VueEnsembleClasses`, demande du professeur du 29/11/2026) : bouton « Difficultés signalées » (« Difficultés signalées (n) » s'il y a des signalements) juste sous « Matière vue », seulement si l'option est active ou si des signalements restent ; il mène à `/carnet/classe/:id#ce-qui-coince` (la page défile jusqu'à la carte, `id="ce-qui-coince"`).
- Vue de la classe (Mes classes, `PageClasse`) : carte « Difficultés signalées · 14 derniers jours » (`components/carnet/
  CeQuiCoince.tsx` + `ce-qui-coince.css`) — depuis le 01/12/2026 DANS le bloc repliable « Difficultés signalées » (ancre
  `#ce-qui-coince` sur le bloc, qui s'ouvre) et une ligne dans « À surveiller » ; avant : juste sous l'en-tête — « Signalé par vos élèves, sans nom. Un élève compte une fois
  par point. », une ligne par point (« Chapitre · point n », titre court, barre empilée par réponse `role="img"` décrite en
  mots — l'exemple `--accent`, un mot `--sky`, avant `--plan`, ne sait pas dire gris —, « 4 l'exemple · 2 un mot · 1 avant »,
  « 7 élèves »), légende, « Projeter le point n » (point le plus signalé, `projection/diapos.ts::urlProjection`, inclusions
  par défaut, route de projection gardée). Signalements lus par `CarnetPage::charger` (`JOURS_CE_QUI_COINCE` = 14). Option
  coupée mais signalements récents : la carte reste avec « Réception coupée… ». 0014 absente, panne de lecture, page de
  classe inexistante ou option coupée sans signalement : rien, sans erreur. « Prévoir pour la prochaine séance » de la
  maquette n'est pas fait (aucun brief précis) : à décider.
- Faux client (`scripts/verif-espace/faux-supabase.js`) : colonne `recevoir_pas_compris` (défaut faux), table
  `pas_compris_signalements`, `signaler_pas_compris` (journal `__MB_JOURNAL__`), `lire_page_classe` + `pas_compris`, option
  `sans0014`.

**Vérifications** : `scripts/verif-espace/verif-pas-compris.mjs` (build `NODE_ENV=development vite build --mode test`) —
carte (deux points, signalement de plus de 14 jours non compté, ordre, répartition, lien de projection, cibles ≥ 44 px),
interrupteur (coupé → enregistré, la carte le dit), autre classe sans carte, sans 0014 (ni carte ni interrupteur, cinq
interrupteurs d'avant), côté élève (envoi = quatre clés exactement, jamais la question) ; iPhone 13 et 1 280 px, clair et
sombre, 0 erreur console. Le SQL n'a PAS été exécuté sur un Postgres local dans ce chantier (Postgres 16 présent mais
inaccessible depuis le dossier de travail) : à vérifier au collage — « Success. No rows returned », relancer une 2e fois,
puis interrupteur, un signalement depuis un téléphone avec le code, la carte.

**Mise en service** : SQL Editor → New query → coller TOUT `0014_pas_compris.sql` → Run → « Success. No rows returned » ;
recharger `/carnet` → une classe → « Page des élèves » → activer « Recevoir les « pas encore compris » de cette classe » ;
un élève qui a entré le code (après la relecture de la page de classe) voit « Prévenir sans mon nom » à la fin d'un point.

### Le passage désigné (0015) — 30/11/2026, « Montre-moi ce que tu n'as pas compris »

Décision du professeur (29–30/11/2026) : l'élève précise QUEL passage du point il n'a pas compris (côté élève :
`cote-eleve.md`, « Je n'ai pas compris ce point »). Avec l'option de 0014 et le bouton explicite « Prévenir sans mon nom », le
signalement porte EN PLUS l'identifiant STABLE du passage : rang du bloc dans la section (comme les annotations de
projection ; −1 = encadré « L'essentiel » du point) + son type (`Block['kind']`, `essentiel`). JAMAIS de texte libre : le
libellé est recalculé côté professeur à partir du contenu (`lib/passagesPoint.ts::passageDe(section, { i, k })` → `nom`) ;
un rang dont le type ne correspond plus (contenu modifié) se lit « un passage modifié depuis ».

**Schéma 0015** (`supabase/migrations/0015_pas_compris_passage.sql`, idempotent, à coller APRÈS 0014 ; « Success. No rows
returned » ; à coller par le professeur, jamais exécuté par le site) :
- `pas_compris_signalements.bloc smallint` et `bloc_type text`, NULL d'office ; contrainte `pas_compris_bloc_valide` =
  `coalesce((les deux NULL) or (bloc −1…499 et bloc_type ~ '^[a-zA-Z]{1,30}$' et (bloc = −1 ⟺ bloc_type = 'essentiel')),
  false)` — le `coalesce` est NÉCESSAIRE (piège trouvé au test : sans lui, une moitié NULL donne NULL et un CHECK laisse
  passer) ;
- `signaler_pas_compris(p_code, p_chapitre, p_section, p_reponse, p_bloc int, p_bloc_type text)` : NOUVELLE signature, mêmes
  règles que 0014 (code, option, compte actif, 200 par classe et par jour, ménage des 30 jours, ne renvoie rien), passage
  mal formé (moitié NULL, hors bornes, type non alphabétique, −1 sans « essentiel » ou l'inverse) → ne fait RIEN ; PAS de
  valeur par défaut pour `p_bloc` / `p_bloc_type` (sinon un appel PostgREST à quatre arguments nommés serait ambigu entre les
  deux fonctions) ;
- l'ANCIENNE signature à quatre arguments est redéfinie pour passer par la nouvelle sans passage : elle marche toujours (un
  site d'avant, ou 0014 recollée après 0015 — sa propre version marche aussi) ; droits : `anon` + `authenticated` sur les
  deux, rien à `public` ;
- lecture du professeur inchangée (RLS « le sien » ; le droit de SELECT de 0014 est donné à la TABLE, les nouvelles
  colonnes sont donc lisibles par le propriétaire seulement) ; `lire_pas_compris` inchangée.

**Code** : `pageClasseDonnees.ts::signalerPasCompris(c, code, chapitre, section, réponse, passage?)` — avec un passage,
appel à six arguments ; erreur « fonction inconnue » (`passageAbsent` : PGRST202 / 42883 / 42703 / PGRST204 mentionnant `bloc`
ou la fonction) → aussitôt l'appel à quatre arguments (signalement SANS le passage, « C'est envoyé ») ; `chargerSignalements`
lit `bloc, bloc_type` et, sans 0015, relit sans (aucune erreur). `pasCompris.ts::regrouperSignalements` → `LigneCoince.passages`
(`{ i, k, n }`, le plus montré d'abord ; vide sans 0015). Carte « Difficultés signalées » (`CeQuiCoince.tsx::PassagesMontres`) :
sous la répartition, « Passages montrés : **3 élèves** sur l'exemple résolu 2, **1** sur la méthode « La règle du seuil ». »
(4 passages au plus, puis « n sur d'autres passages ») ; la réponse `exemple` s'affiche désormais « un passage » (« 4 un
passage · 2 un mot · 1 avant »), légende « un passage montré ». Faux client : option `sans0015` (colonnes 42703, fonction à six
arguments PGRST202 journalisée `rpc-refuse`), lignes `select` de la table journalisées.

**Vérifications** : Postgres 16 local (faux schéma `auth` minimal, 0001 → 0002 → 0010 → 0014 → 0015 ×2 → 0014 → 0015 :
« No rows returned » à chaque fois) — anon : ancienne signature, nouvelle (arguments nommés), code tapé autrement, six
passages mal formés et un code inconnu sans effet, trois arguments ; anon ne lit rien, le propriétaire lit ses lignes avec
le passage, un autre professeur 0 ligne, écriture directe refusée (42501), contrainte (23514 ×3, superutilisateur compris),
option coupée sans effet, limite de 200 par jour, droits des deux signatures. Playwright `verif-pas-compris.mjs` : carte
détaillée par passage, lecture avec les colonnes, sans 0015 (carte d'avant, relue sans les colonnes ; élève : envoi refusé
puis renvoyé à quatre arguments, « C'est envoyé »), 0 erreur console.

**Mise en service** : SQL Editor → New query → coller TOUT `0015_pas_compris_passage.sql` → Run → « Success. No rows
returned ». Rien à régler : les signalements suivants portent le passage, et la carte les détaille.

### La question de l'élève (0016) — 01/12/2026, « envoyer sa question au professeur »

Décision du professeur (01/12/2026) : la question écrite dans « On le garde pour plus tard » peut PARTIR avec le signalement,
garde-fous proposés et acceptés : seulement avec l'option de 0014 et un code gardé, case « Joindre ma question » jamais cochée
d'office sous un avertissement visible (« N'écris pas ton nom ni celui d'un camarade… »), 200 caractères au plus, une question
par point et par appareil (côté élève : `cote-eleve.md`, « Envoyer sa question »). Toujours ni nom, ni identifiant d'élève ou
d'appareil.

**Schéma 0016** (`supabase/migrations/0016_pas_compris_question.sql`, idempotent, à coller APRÈS 0015 ; « Success. No rows
returned » ; à coller par le professeur, jamais exécuté par le site) :
- `pas_compris_signalements.question text` NULL d'office ; contrainte `pas_compris_question_valide` (NULL, ou 1–200
  caractères sans caractère de contrôle U+0001–001F / 007F–009F ni de sens d'écriture U+202A–202E / 2066–2069) ;
- `nettoyer_question_pas_compris(text)` (immutable, `search_path = ''`, AUCUN droit client) : contrôles → espace, espaces
  regroupés, `btrim`, vide → NULL ;
- `signaler_pas_compris(p_code, p_chapitre, p_section, p_reponse, p_bloc int, p_bloc_type text, p_question text)` : NOUVELLE
  signature, SANS défaut (sinon un appel à six arguments nommés serait ambigu) ; mêmes règles que 0014 / 0015 (code, option,
  compte actif, passage, 200 par classe et par jour, ménage des 30 jours, ne renvoie rien) ; question > 2 000 caractères
  avant nettoyage ou > 200 après → ne fait RIEN ; la signature à six arguments est redéfinie pour passer par elle (question
  NULL), celle à quatre passe déjà par celle à six (0015) ; recoller 0014 ou 0015 après 0016 remet LEUR version (sans
  question) : rien ne casse ; droits `anon` + `authenticated` sur les trois, rien à `public` ;
- `supprimer_question_pas_compris(p_id bigint) returns boolean` (SECURITY DEFINER, `authenticated` seulement, compte actif
  sinon 42501) : `question = null` sur SA ligne (le signalement reste compté) ; ligne d'un autre ou déjà vide → `false` ;
  ménage des 30 jours. RPC plutôt qu'un droit `update (question)` : le `revoke all … from authenticated` de 0014, s'il est
  recollé, ne la retire pas ;
- lecture : RLS de 0014 inchangé (le propriétaire seulement ; le SELECT est donné à la TABLE, la colonne est couverte) ;
  `anon` rien ; écriture directe refusée.

**Code** : `pageClasseDonnees.ts::signalerPasCompris(…, passage?, question?)` → `true` / `'sans-question'` (0016 absente :
`questionAbsente` — PGRST202 / 42883 / 42703 / PGRST204 mentionnant `question` ou la fonction — puis renvoi à six, sinon quatre
arguments) / `false` ; `chargerSignalements` lit `id, …, bloc, bloc_type, question`, puis sans `question`, puis sans le passage ;
`supprimerQuestionPasCompris(c, id)`. `pasCompris.ts::regrouperSignalements` → `LigneCoince.questions` (`QuestionRecue` : id,
jour, texte BRUT borné à 200, passage ; la plus récente d'abord ; vide sans 0016). Carte « Difficultés signalées »
(`CeQuiCoince.tsx::QuestionsRecues`, styles en fin de `ce-qui-coince.css`) : sous chaque point qui en a, « 2 questions reçues
sur le point 4 », « Envoyées sans nom par vos élèves. Supprimez celles qui ne conviennent pas. » (vouvoiement de la carte),
par question « jeu. 26/11 · passage : l'exemple résolu 2 » (libellé recalculé du cours) puis le texte en TEXTE BRUT (enfant
React : jamais HTML ni RichText — `<b>x</b>` et `$x$` s'affichent tels quels), « Supprimer » (≥ 44 px) → confirmation DANS la
carte (« Supprimer cette question ? Elle disparaît pour de bon ; le signalement reste compté. », focus sur Annuler, Échap
annule et rend le focus) → `CarnetPage::agir` (« Question supprimée. », relecture), focus sur le titre des questions (ou de la
carte s'il n'en reste plus) ; 5 visibles puis « Afficher les n autres questions ». Rien d'autre ne change.

**Vérifications** : Postgres 16 local (faux schéma `auth`, 0001 → 0002 → 0010 → 0014 → 0015 → 0016 ×2 → 0014 → 0015 → 0016 :
sans erreur, données gardées) — anon : 4, 6 et 7 arguments (nommés), question nettoyée (`E'  Pourquoi\n\t13 ?\u0007  <b>x</b>
$x$  '` → « Pourquoi 13 ? <b>x</b> $x$ »), vide → NULL (signalement gardé), 200 « é » acceptés, 201 et 5 000 ignorés, sens
d'écriture retiré, moitié de passage et code inconnu sans effet ; anon ne lit pas, ne supprime pas, n'exécute pas le
nettoyage (42501) ; propriétaire : lit ses questions, UPDATE / DELETE directs refusés (42501), supprime la sienne (`t` puis
`f`, signalement gardé) ; autre professeur : 0 ligne, `f` ; compte désactivé : 42501 ; contrainte (23514 ×3,
superutilisateur compris : 201, vide, retour à la ligne) ; option coupée sans effet ; 200 par jour ; ménage des 30 jours ;
droits des cinq fonctions. Faux client : option `sans0016`, `supprimer_question_pas_compris` journalisée. Playwright
`verif-pas-compris.mjs` (694 vérifications) et tests purs : voir `cote-eleve.md`.

**Mise en service** : SQL Editor → New query → coller TOUT `0016_pas_compris_question.sql` → Run → « Success. No rows
returned ». Rien à régler : la case apparaît déjà chez les élèves (sans 0016, leur question ne part pas et ils en sont
avertis) ; les questions suivantes s'affichent dans la carte.

### Plusieurs passages par point (0017) — 01/12/2026, « l'élève peut ne pas comprendre plusieurs passages d'un même point »

Demande du professeur (01/12/2026) : l'élève désigne PLUSIEURS passages d'un même point, le professeur les voit tous ; un
élève compte toujours UNE fois par point (côté élève : `cote-eleve.md`, « Plusieurs passages par point »). Chaque signalement
d'un point porte un identifiant de **lot** aléatoire tiré par l'appareil pour CE point (jamais réutilisé pour un autre point
ni un autre chapitre : il ne relie aucun signalement entre points, ce n'est pas un identifiant d'élève) ; une ligne par
passage, même lot ; le professeur compte les lots distincts. Toujours ni nom, ni identifiant d'élève ou d'appareil, ni
résultat.

**Schéma 0017** (`supabase/migrations/0017_pas_compris_plusieurs_passages.sql`, idempotent, à coller APRÈS 0016 ; « Success. No
rows returned » — deux NOTICE « already exists, skipping » à la 2e exécution, comme les autres fichiers ; à coller par le
professeur, jamais exécuté par le site) :
- `pas_compris_signalements.lot uuid` NULL d'office ; index UNIQUE partiel `pas_compris_signalements_lot_passage` sur
  `(lot, coalesce(bloc, -2), coalesce(bloc_type, ''))` `where lot is not null` (−2 / '' = « sans passage », hors des valeurs
  de `pas_compris_bloc_valide`) : relancer un envoi ne double rien (`insert … on conflict do nothing`) ;
- `signaler_pas_compris(p_code, p_chapitre, p_section, p_reponse, p_bloc int, p_bloc_type text, p_question text, p_lot uuid)` :
  NOUVELLE signature, SANS défaut (sinon un appel à sept arguments nommés serait ambigu) ; mêmes règles que 0014–0016 (code,
  option, compte actif, passage, question nettoyée ≤ 200, 200 LIGNES par classe et par jour — inchangé, compté en lignes —,
  ménage des 30 jours, ne renvoie rien) ; avec un lot : lot déjà utilisé pour un autre point / chapitre / classe → rien ;
  30 lignes déjà dans le lot → rien ; question ignorée si une ligne du lot en a déjà une (UNE question par point et par
  appareil) ; la signature à SEPT arguments est redéfinie pour passer par elle (lot NULL), celles à six (0016) et quatre
  (0015) passent déjà par celle à sept ; recoller 0014, 0015 ou 0016 après 0017 remet LEUR version (envois sans lot, une
  ligne = un élève) : rien ne casse ; droits `anon` + `authenticated` sur les quatre, rien à `public` ;
- `lire_pas_compris` redéfinie (même sortie qu'en 0014) : `count(distinct coalesce(lot::text, id::text))` ;
- RLS inchangée (le propriétaire seulement : SELECT donné à la TABLE en 0014, la colonne est couverte ; `anon` rien ;
  écriture directe refusée) ; `supprimer_question_pas_compris` (0016) inchangée et toujours valable.

**Code** : `pageClasseDonnees.ts::signalerPasComprisLot(c, { code, chapitre, section, reponse, passages, question, lot })` →
`{ envoye, lot, passages (partis), question, questionPerdue }` — une ligne par passage (8 arguments, `p_question` sur la
première seulement) ; erreur « fonction inconnue » au PREMIER appel (`lotAbsent` : PGRST202 / 42883 / 42703 / PGRST204
mentionnant `lot` ou la fonction) → `signalerPasCompris` d'avant (7 / 6 / 4 arguments) avec le premier passage seulement ;
une panne en cours de route rend ce qui est parti. `chargerSignalements` lit `…, question, lot`, puis sans `lot`, puis sans
`question`, puis sans le passage. `pasCompris.ts::regrouperSignalements` : un élève = un LOT (sans lot : la ligne, par son
`id`) — `total` = lots distincts, `parReponse` = réponse de chaque lot (première ligne qui en a une), `passages[].n` = lots
distincts ayant désigné ce passage, triés du plus cité au moins cité puis par rang ; questions inchangées. Carte « Difficultés
signalées » (`CeQuiCoince.tsx::PassagesMontres`) : « Passages montrés : **3 élèves** sur l'exemple résolu 2, 2 sur le
paragraphe « … », 1 sur … » — TOUS les passages ; au-delà de 4, bouton « et n autres passages » (`.cqc-autres-passages`,
`aria-expanded`, ≥ 44 px) qui déplie le reste, « Moins de passages » pour replier (remplace « n sur d'autres passages ») ;
le compte du point « n élèves » est celui des lots ; questions (0016) inchangées ; rien d'autre ne change. Faux client
(`scripts/verif-espace/faux-supabase.js`) : colonne `lot`, fonction à huit arguments (unicité lot + passage, 30 par lot, lot
d'un autre point ignoré, une question par lot), option `sans0017` (colonne 42703, fonction PGRST202 journalisée `rpc-refuse`).

**Vérifications** : Postgres 16 local (faux schéma `auth`, 0001 → 0002 → 0010 → 0014 → 0015 → 0016 + 3 signalements d'avant →
0017 ×2 → 0014 → 0015 → 0016 → 0017 : sans erreur, données gardées) — 29 vérifications automatiques + 4 erreurs attendues :
anciennes lignes sans lot gardées ; un lot à trois passages (3 lignes, une seule question nettoyée sur la 1re ligne, 2e
question ignorée), envoi relancé sans doublon, autre lot, lot réutilisé pour un autre point / chapitre / classe ignoré, lot
sans passage (une ligne même relancé), mal formés ignorés, signatures à 4 / 6 / 7 arguments toujours là (sans lot) ; anon ne
lit pas (42501) ; propriétaire : lit `lot`, « dispersion » = 3 lots pour 6 lignes, passage à 2 lots, `lire_pas_compris` par
lots (lignes d'avant = un élève chacune), suppression de question (0016) puis signalement gardé ; UPDATE / INSERT directs
refusés (42501) ; autre professeur : 0 ligne, `lire_pas_compris` vide ; doublon (lot, passage) refusé même au
superutilisateur (23505) ; plafond de 30 lignes par lot ; option coupée ; 200 lignes par classe et par jour ; ménage des 30
jours ; droits des quatre signatures et de `lire_pas_compris` ; RLS active ; index présent une fois. Entre-deux (0014–0016
recollés après 0017) : la fonction à sept arguments de 0016 marche (sans lot), celle à huit aussi. Faux client et
Playwright `verif-pas-compris.mjs` : voir `cote-eleve.md`.

**Mise en service** : SQL Editor → New query → coller TOUT `0017_pas_compris_plusieurs_passages.sql` → Run → « Success. No rows
returned ». Rien à régler : les envois suivants portent le lot ; la carte compte les lots et détaille tous les passages.

## Page d'une classe : « Aujourd'hui d'abord » (01/12/2026, décision du professeur : « A, vouvoiement partout, et regroupe séances et progression », AUCUNE migration)

Maquettes validées : proposition A (téléphone 390 px et ordinateur 1 280 px), tableau « Où va chaque bloc ». `/carnet/classe/:id`
(`components/carnet/PageClasse.tsx` + `page-classe.css`, importé par lui). RIEN n'a disparu : chaque bloc d'avant a sa place
ci-dessous. Rien de plus n'est lu ni envoyé au serveur ; tout se calcule à partir du carnet (horaire 0003, agenda 0006, séances,
devoirs 0007, « pas encore compris » 0014–0017).

- **En-tête court** : sur la page d'UNE classe, `CarnetPage::cadre` ne pose plus le bandeau « Mes classes — journal de classe »
  (`surClasse`, comme `surAnnonce`) ; la vue d'ensemble et les autres sous-pages le gardent. La page porte : fil d'Ariane `nav`
  « Mes classes › 4Gb » (lien vers `/carnet`, `aria-current`) + « Période 2 · semaine 13 » (`texteReperes`), `h1` = nom de la
  classe (pastille de couleur), ligne d'infos (niveau · h/semaine · école · n séances notées), pastille « ✓ Page des élèves
  publiée » (ou « Page des élèves : code coupé »), bouton **« ⋯ Plus »** = `MenuActions` (prop `etiquette` : texte visible ;
  `ActionMenu.pastille` : indication à droite lue avec l'entrée ; `separe` : filet avant l'entrée ; clavier inchangé : flèches,
  Début / Fin, Échap rend le focus) : Modifier la classe (le formulaire d'avant, suppression comprise) · Page des élèves
  (« publiée » / « code coupé ») · Agenda de la classe · Élèves sur cet appareil (n) — `PanneauLateral` avec `EditeurEleves`
  (liste gardée sur l'appareil, texte d'avant) — · Imprimer l'agenda de la période (filet avant ; `construireAgenda` +
  `agendaPeriodeHtml` de la classe, période par défaut de l'agenda « du dernier congé à aujourd'hui », sans remarques, avec
  liens ; période vide : message ; `dureeHeure` du réglage passé par `CarnetPage`).
- **Carte « Aujourd'hui »** (`AujourdhuiClasse.tsx::CarteAujourdhui`, `etatDuJour`) : cours le plus récent PAS ENCORE NOTÉ —
  créneau d'aujourd'hui déjà commencé, sinon `creneauxOublies` des 14 derniers jours de classe (heures supprimées par l'agenda
  exclues) — : « Aujourd'hui · mardi 1/12 · 5e heure » / « À rattraper · mercredi 25/11 · 1re heure », « Cours de 12h50 pas
  encore noté » / « Cours du mercredi 25/11 (08h25) pas encore noté », SEUL bouton principal « Noter la séance de 12h50 » /
  « Noter la séance du mer. 25/11 » (`onNoterCreneau` = `CarnetPage::noterCreneau` : panneau pré-rempli sur ce créneau),
  « n autres séances à noter › » (`/carnet/aujourdhui`, « À rattraper »). Sans cours à noter : « Prochain cours : aujourd'hui ·
  3e heure (10h20) — point 3 à finir / à voir » (plus tard aujourd'hui, sinon `prochainsCours`), « Projeter le point n » en
  principal, « Noter la séance » en secondaire (principal s'il n'y a rien à projeter) ; sans horaire : « Aucun cours de la 4Gb
  dans votre horaire » + lien Mon horaire. « Dernière fois (lun. 30/11) : Ch. 2, point 2 vu, point 3 « Signe d'un produit »
  commencé. » = dernière séance AVEC matière vue (une séance d'annonce ne compte pas), vu / commencé d'après la progression de la
  classe. « Projeter le point n » = `resumeClasse` + `lienProjection` (point en cours, comme le tableau de bord). Donnée absente →
  ligne absente, rien d'inventé.
- **« À surveiller »** (`ASurveiller`) : 3 lignes au plus, chacune un lien vers son détail — devoir à rendre le plus proche
  (`devoirsEntre`, 28 jours ; `?devoir=`), prochaine évaluation (`prochaineInterro`, « Interro mardi 8/12 » + pastille « J−n »,
  matière `texteMatiere(contenuEnregistre(…))`, « publiée aux élèves » si la page est publiée ; `?fiche=`), élèves qui bloquent
  (point le plus signalé de `regrouperSignalements` : « 3 élèves bloquent sur le point 4 », titre, questions reçues, autres
  points ; `#ce-qui-coince`, ouvre le bloc). Rien : une phrase.
- **Quatre blocs repliables** (`BlocClasse.tsx` : `h2` > bouton `aria-expanded` / `aria-controls`, résumé chiffré visible ouvert
  ou fermé et lu avec le titre, contenu toujours monté — l'état de la date, de la comparaison survit au repli — et masqué par
  `hidden`). État PAR APPAREIL (`useBlocsClasse`, `localStorage` `carnet:page-classe:blocs` = `{ ouverts, vue }`, try/catch
  partout) ; sans choix mémorisé : tout replié sur téléphone, « Où en est la classe » et « Évaluations et devoirs » ouverts dès
  1 100 px. Ancres (ouvrent le bloc SANS mémoriser, puis le ramènent à l'écran et y mettent le focus) : `#ou-en-est`
  (`#progression`, `#seances`), `#evaluation` (`#evaluations`, `#a-rendre`), `#ce-qui-coince`, `#heures`. `?fiche=` / `?devoir=`
  inchangés (lus par `CarnetPage`).
  1. **Où en est la classe** (`#ou-en-est`, résumé « Ch. 2 · 3 / 8 points » + mini-barre) : progression par point du chapitre en
     cours (ex-« Progression » : ✓ / ▸ / ○ avec dates, « + n points », autres chapitres, « n élèves bloquent » sous un point
     signalé) ET fil des séances (2 semaines en entier, puis lignes compactes, « Voir les semaines précédentes ») — bascule « Par
     séance / Par point » (`aria-pressed`, mémorisée) quand le contenu fait moins de 600 px, l'un au-dessus de l'autre (points
     d'abord) au-delà ; en bas du bloc : « Comparer avec » (classe du même niveau) et « Progression détaillée ». « Copier pour
     Smartschool » et « … » des séances inchangés.
  2. **Évaluations et devoirs** (`#evaluation`, résumé « 1 évaluation · 1 devoir » / « Rien d'annoncé ») : FUSION de « À venir
     pour la 4Gb » (`LigneAVenir`, exportée de `HeuresEffectives`) + remise des points (→ `/carnet/reglages`), « À rendre en 4Gb »
     (`ListeARendre`), Annoncer une évaluation, Donner un devoir, « Créer une évaluation sur la matière vue » (`EvaluationMatiere`
     refait : datée d'office depuis le lendemain de la DERNIÈRE évaluation — interro passée de l'agenda ou interro « faite » d'une
     séance —, à défaut depuis le début du chapitre en cours ; « Depuis la dernière évaluation (lun. 23/11) : 4 séances, Ch. 2
     points 1, 2 et 3. », « Ouvrir le panneau › » = même `urlEvaluationMatiere`, « Changer la date » montre le champ et le
     détail), « + Autre événement » (agenda actif), « Agenda de la classe › ».
  3. **Difficultés signalées** (`#ce-qui-coince`, résumé « 5 élèves · point 2 · 14 jours » / « n points · 14 jours » / « Rien de
     signalé » / « Réception coupée ») : la carte `CeQuiCoince` inchangée dedans (seul son cadre se fond dans le bloc ; sa mise en
     page suit la largeur du bloc, `@container pcbloc`). Bloc absent dans les mêmes cas qu'avant la carte.
  4. **Heures de cours** (`#heures`, résumé « 12 h avant la remise des points P2 » / « n h d'ici la fin de l'année ») :
     `CompteurClasse sansAVenir` (bandeau sombre + détail d'avant). Absent sans agenda (0006) ou sans heure dans l'horaire.
- **Mise en page** : une colonne sur téléphone (Aujourd'hui, À surveiller, les quatre blocs) ; contenu ≥ 820 px (`@container pc`) :
  grille deux colonnes — Aujourd'hui puis Où en est la classe à gauche, À surveiller puis les trois autres blocs à droite — sans
  changer l'ordre du DOM (= ordre de lecture du téléphone). Cibles ≥ 44 px, jetons du site (clair / sombre / thèmes « Aa »).
- **Un seul nom** (décision du professeur du 01/12/2026, PARTOUT dans l'espace professeur : Ma semaine, Aujourd'hui, tableau de bord, fin de projection, bouton « Carnet » des chapitres) : « Noter la séance de 12h50 » (cours désigné) ou « Noter la séance » ; même écriture des
  chapitres dans le fil (lignes compactes comprises), la progression, les autres chapitres et la matière vue : « Ch. 2 — titre ».
- **Vouvoiement** dans tous les textes de la page et de ce qu'elle monte : `CarteSeance` (copie, « Remarque (pour vous
  seulement) »), `CompteurClasse` (« d'après votre horaire », « vous accompagnez »), `EvaluationMatiere`, `ProgressionClasse`,
  `EditeurEleves` (aussi dans la projection), `InvitationPeriodes` (`AgendaUi`), `FormClasse` (« Choisissez une école. »).
- **Vérification** : `scripts/verif-espace/verif-page-classe.mjs <build> [captures]` (données `donnees.mjs` + interro et « pas
  encore compris » de la 4e C, cours de la 6e B tous notés) — iPhone 13 et 1 280 px, clair et sombre : 306 vérifications (fil
  d'Ariane sans bandeau, infos, pastille, carte à rattraper / d'aujourd'hui / prochain cours, UN bouton principal, À surveiller et
  ses trois liens, quatre blocs et leurs résumés, repliés d'office sur téléphone, mémoire après rechargement, bascule, deux
  colonnes sur ordinateur, « Ch. n — titre », contenu des blocs, « Changer la date », vouvoiement, jamais « étape »,
  `#evaluation` et `#ce-qui-coince` ouvrent le bon bloc à l'écran, `?devoir=` / `?fiche=`, lignes d'À surveiller → fiches, menu
  Plus au clavier, élèves sur cet appareil, Modifier la classe, « Noter la séance de 08h25 » → panneau sur la 1re heure, cibles
  ≥ 44 px, `scrollWidth` = largeur, 0 erreur console). `verif.mjs` (fiche depuis « À surveiller » et depuis `#evaluation`) et
  `verif-pas-compris.mjs` (carte ouverte par `#ce-qui-coince`) mis à jour.

## Habillage de l'espace professeur (02/12/2026, décision du professeur : direction A « Même maison » + deux emprunts à B, AUCUNE migration)

Maquettes validées (`maquette-design-prof/` : `02-A-principes`, `03-A-ordinateur`, `04-A-telephone`, `08-decisions`, écrans
`A-tableau-*`, `A-classes-*`). L'espace professeur reprend le langage de l'accueil élève ; emprunts à B : **grands chiffres
Fraunces** pour les heures et les dates, et (Ma semaine, étape 2) le code **plein = noté / doux = à venir** (jetons prêts :
`--c` plein, `--c-doux` doux, `--c-encre` texte sur doux, `--carnet-sur-couleur` texte sur plein). **Étape 1 (faite)** :
fondations + tableau de bord + vue d'ensemble de Mes classes. **Étape 2 (faite, voir plus bas)** : Ma semaine, page d'une
classe, Aujourd'hui en détail, agenda, Mon horaire, Ajouter une classe, annoncer, fiche, page des élèves, Réglages de
l'agenda. Les FONCTIONS, libellés testés et classes CSS (`ep-classe-actions`, `ep-bouton`, `carnet-*`, `pc-*`, `cqc-*`…) ne
changent pas.

**Fondations** (`components/compte/espace.css`, importé par `MenuEspace` donc par toutes les pages professeur) :
- **Jetons** (`:root`, clair / sombre ; repris dans les deux sens par les thèmes « Aa » de `lecture.css`, ligne `--carnet-*`) :
  `--ep-rayon` 14 (carte), `--ep-rayon-tuile` 12 (tuile d'icône), `--ep-rayon-bouton` 10 (bouton, champ), pilule 999 ;
  carte de nuit `--ep-nuit` (#182430 / #0b1117), `--ep-sur-nuit`, `--ep-sur-nuit-doux`, `--ep-sur-nuit-accent` (cuivre clair :
  heures, liens, « Maintenant »), `--ep-sur-nuit-vert` (« ✓ Notée ») ; `--ep-code` (IBM Plex Mono, VRAI code seulement).
  Aucune ombre (filet `--line-soft`), sauf la barre du bas (0 −4 px 16 px à 5 %). Espacements 8 · 12 · 16 · 20 · 28 ; menu
  232 px ; page jusqu'à 1 320 px (conception : 1 440).
- **Fond uni** : `body:has(.ep-cadre) { background: var(--paper) }` (comme `body:has(.accueil)`) — plus de quadrillage.
- **Rayons et polices dans tout l'espace** : `.ep-cadre:not(.compact)` et le panneau latéral (portail `.carnet-panneau-fond`)
  redéfinissent `--radius` → 10 px (l'ancien 3 px de `carnet.css`, `profil.css`, `coffre.css`, `agenda.css`, `admin.css`…) et
  `--mono` → Work Sans ; les cartes (`.carnet-carte`, `.carnet-bloc`, `.carnet-semaine-cadre`, `.carnet-seance`, `.profil-carte`,
  `.coffre-liste/fiche`, `.admin-*`, `.pce-cadre`…) passent à 14 px. Un vrai code garde `--ep-code` (`.pce-code-texte`,
  `.pce-lien-court`, `.fi-code`, `.admin-code`, `.admin-mono`, `.annonce-code`, `.be-code`). Pages de conception (`compact` :
  panneaux `/exercice`, `/evaluation`) : seuls le menu, l'en-tête et le fond sont habillés (le panneau garde ses styles).
- **Surtitres et étiquettes** : en gras, JAMAIS en capitales (`text-transform: none`, première lettre en majuscule) — liste dans
  `espace.css` (`.carnet-surtitre`, `.carnet-date`, `.agenda-surtitre`, `.annonce-surtitre`, `.pc-ariane ol`, `.pc-jour-quand`,
  `.pc-surv-titre`, `.coffre-date`, `.profil-etiquette`…). Restent en capitales : les aperçus de documents imprimés
  (cartouche du profil, miniature du coffre).
- **En-têtes de page** (`BandeauEspace` dans `.ep-cadre`) : surtitre Work Sans 600 14 px `--accent-ink` (« Mardi 1er décembre ·
  période 2, semaine 13 », « Mes classes · période 2, semaine 13 »), titre Fraunces 700 40 px (30 px sur téléphone), phrase
  16 px `--ink-soft`, pastilles en chips (`--surface-2`, filet ; « n à noter » pleine cuivre).
- **Boutons** `.ep-bouton` (≥ 44 px, Work Sans 600, rayon 10) : contour par défaut, `principal` = plein cuivre, `clair` (sur la
  carte de nuit), `discret` (sans contour) ; `.carnet-bouton` passe à 44 px / 600. `.ep-lien` = lien d'action souligné cuivre
  foncé. Chips `.ep-chip` (`evaluation` rouge, `devoir`, `ok` vert, `jn` ambre, `anoter` plein cuivre). Pastille de classe
  `.ep-cl` (pleine) / `.ep-cl.doux`. Tuile `.ep-tuile`. Icônes au trait `IconeTrait` (`IconesEspace.tsx` : chevron, horloge,
  liste, page, plus, devoir, évaluation, projeter, question, coche).
- **Cuivre = actions seulement** : une seule action PLEINE cuivre par bloc ; le cuivre n'est plus jamais la couleur d'une
  classe ni d'un état choisi (menu, étape « courante » des Premiers pas). **Couleurs de classe** (`carnet.css`, rang dans la
  liste) : `.carnet-c0` ciel, `c1` rose (était le cuivre), `c2` violet, `c3` vert sarcelle (`--carnet-sarcelle*`, était `--good`),
  `c4` brun (`--histoire`), `c5` olive (`--carnet-olive*`) ; jetons sarcelle / olive clair + sombre + thèmes « Aa ». Vaut aussi
  pour les écoles du profil (`ProfilPage`, `carnet-c${i % 6}`).
- **Menu latéral** `MenuEspace` (structure et liens INCHANGÉS) : sans boîte, « Espace professeur » en gras (plus de capitales
  mono), porte active en ENCRE PLEINE (`--ink` / `--surface`, tuile d'icône translucide), tuiles colorées (tableau de bord
  cuivre doux, classes vert, préparer ciel, documents violet, réglages gris), sous-entrées sous un filet vertical, sous-entrée
  active = carte blanche à filet (plus de trait cuivre). **Téléphone** : la maquette garde les trois repères (onglets, fil
  d'Ariane de la page d'une classe, barre du bas) — rien n'est retiré ; les onglets des sous-pages deviennent une PISTE GRISE
  (comme les onglets d'année de l'accueil : fond `--line-soft`, onglet choisi en encre pleine), qui défile seule ; barre du bas
  inchangée (active `--accent-ink`, 500 / 700).

**Tableau de bord** (`routes/EspacePage.tsx` + `espace-pages.css`, maquettes `A-tableau-pc|tel|pc-sombre`) : en-tête (date en
toutes lettres `habillageEspace.ts::dateLongue` + repères), **Premiers pas en UNE ligne** (`CartePremiersPas` : anneau « n/6 »
`role="progressbar"`, « Premiers pas · n réglages sur 6 », « Prochaine étape : votre ordre des chapitres (facultatif). », bouton
PLEIN de l'étape, « Voir les 6 étapes » / « Replier les étapes » (`aria-expanded`, la grille d'avant se déplie dessous, boutons
d'étape en contour, « Passer cette étape » gardé), « Masquer » (mémorisé comme avant) ; téléphone : bouton plein pleine
largeur, « Voir les 6 étapes » et « Masquer » dessous — la maquette n'y montrait pas « Voir les étapes », gardé pour ne pas
perdre « Passer cette étape »), « Matière vue à noter » (inchangée), puis **« Aujourd'hui » dans une carte de nuit** (heures
`habillageEspace.ts::heureFr` « 10 h 20 » en Fraunces 600 20 px cuivre clair, pastille pleine de la classe, « Chapitre — point
n », « « titre du point » · en cours / matière vue à noter / heure double », puces d'évaluation et de devoir ; cours en cours :
« Maintenant · 3e heure », fond translucide, trait cuivre à gauche ; séance notée : « ✓ Notée » (finie : plus d'action) ; à
noter : « Noter la séance » — PLEIN pour le cours en cours, sinon le premier à noter, les autres en contour — + « Projeter » ;
à venir : « Projeter » (« Noter la séance » si aucun chapitre) ; « Ma semaine › », « Voir la journée en détail › ») à côté
d'**« À venir »** (tuile de date « mer. · 2 · déc. », grand chiffre, rouge pour une évaluation ; « Interro · [5e A] » en pastille
douce de la classe, détail, rappel J−n ; « Agenda complet » en lien ; « Annoncer une évaluation » et « Donner un devoir » en bas,
en contour). `AVenir` gagne `titre`, `classeId`, `detail` (le `texte` d'avant reste). Puis les **quatre portes** : tuile d'icône,
titre Work Sans 700, phrase, liens à chevron sous des filets ; téléphone : carte d'une ligne (tuile, titre, résumé, chevron,
toute la carte cliquable).

**Mes classes — vue d'ensemble** (`VueEnsembleClasses.tsx`, maquettes `A-classes-pc|tel`) : en-tête propre à `/carnet`
(`CarnetPage::cadre`, classe `ep-tete-ensemble` : surtitre « Mes classes · période 2, semaine 13 », « Votre journal de classe »,
phrase, chips « n séances à noter » + « n classes », « + Ajouter une classe » — les autres sous-pages gardent le bandeau d'avant
jusqu'à l'étape 2, qui leur a donné leur propre en-tête). Carte par classe : pastille de couleur, nom (Fraunces 700 28 px, lien), chip « n à noter »
(`RepereClasse.aNoterNombre`), « 4e · 4 h/semaine » (cases de l'horaire), « En cours » + chapitre (Fraunces) + « point n
« titre » », barre des points vus DANS LA COULEUR DE LA CLASSE + « n points sur m vus », « Prochain cours : **aujourd'hui,
10 h 20** » (`RepereClasse.prochain`, `quandProchainCours`), évaluation en rouge (lien vers la fiche) + rappel, « Aucune
évaluation annoncée » (agenda actif), « Matière vue de … à noter » ou « ✓ Tout est noté » (horaire saisi) ; actions en **lignes
à chevron** (`ul.ep-classe-actions` > `a.ep-bouton.ep-ligne`, icône, libellé + nom de la classe lu) : Matière vue, Difficultés
signalées (n) (si l'option 0014 est active, juste sous Matière vue), Devoirs et évaluations, Page des élèves, Annoncer une
évaluation, Donner un devoir ; téléphone : deux colonnes de boutons à contour (la dernière seule sur toute la largeur).

**Étape 2 — sous-pages de Mes classes** (maquettes `A-semaine-pc|tel`, `A-classe-pc|tel|pc-sombre`, code plein / doux de
`B-semaine-*`) ; styles : `components/carnet/habillage-carnet.css` (NOUVEAU, importé par `CarnetPage` APRÈS `carnet.css`,
`agenda.css`, `profil.css`, `espace-pages.css`), section « Ma semaine » de `carnet.css`, `page-classe.css` :
- **En-tête propre de chaque sous-page** (`components/carnet/TeteSousPage.tsx`, classes `ep-tete-sous`, `ep-fil`,
  `ep-tete-chips`, `ep-tete-sous-actions`) au lieu du bandeau « Votre journal de classe » répété : fil `nav` « Mes classes ·
  Ma semaine » (surtitre cuivre foncé 600 14 px, premier maillon = lien de 44 px, `aria-current` sur le dernier), `h1` Fraunces
  700 40 px (30 px sur téléphone), phrase, chips (`ep-chip`), rangée d'actions. `CarnetPage::cadre` : bandeau seulement pour la
  vue d'ensemble ; en-tête fixe (`teteFixe`) pour Réglages de l'agenda (fil « Réglages · Réglages de l'agenda », lien `/profil`),
  Mon horaire, Ajouter une classe, Agenda (« Agenda d'une période ») et pour Ma semaine / Aujourd'hui pendant le chargement ;
  aucun pour la page d'une classe, Annoncer (les leurs), Ma semaine et Aujourd'hui une fois chargés (titre = semaine / jour
  affiché) et la page des élèves (`PageClasseEleves` : fil « Mes classes · 4e C · Page des élèves », classe `pce-tete` gardée).
  Les anciens `h2` de section (Mon horaire, Mes classes, Agenda d'une période) restent pour les lecteurs d'écran (`carnet-sr`).
- **Ma semaine** (`MaSemaine.tsx`, toujours `.carnet-vue-semaine`) : en-tête « Semaine du 23 au 27 novembre », chips
  « Période 2 · semaine 12 » + « n notées » (`ep-chip ok`) + « n à noter » (`ep-chip anoter`, pleine s'il y en a ;
  `ul.carnet-compte-semaine role=status`) ; piste grise « ‹ Cette semaine › » (`ep-piste-semaine` : flèches rondes de 44 px aux
  MÊMES `aria-label` « Semaine précédente / suivante », « Cette semaine » blanche quand c'est la semaine affichée — désactivée
  comme avant), « Aujourd'hui en détail », « Imprimer la semaine » (icône `imprimer`), « + Événement » plein (`ep-bouton`).
  Grille : jour = « lun. » + GRAND CHIFFRE Fraunces (aujourd'hui : tuile encre pleine + « aujourd'hui »), heures « H1 » +
  « 8 h 25 » en Fraunces (`habillageEspace.ts::heureFr`), pauses sous un filet pointillé ; cases : **notée = PLEINE** (`--c`,
  texte `--carnet-sur-couleur`, coche dans un rond `carnet-case-coche`), **à venir = DOUCE** (`--c-doux` + filet de la couleur),
  **à noter / en cours = l'ACTION** (fond de la page, contour cuivre 2 px, crayon + « Noter la séance » en cuivre foncé ; en
  cours : fond cuivre très doux), heures sans cours / congés / supprimées **hachurées** ; heures libres sans cadre ; étiquette
  d'évaluation (`agenda-etiquette-eval`, bouton à part) en rouge doux. Légende visuelle (`carnet-semaine-legende` : Notée
  (couleur pleine) · À venir (couleur douce) · Noter la séance (contour cuivre) · Pas cours) au-dessus de la phrase d'aide
  (inchangée). Téléphone : onglets de jour en piste grise (« lun. » + grand chiffre, choisi en encre pleine — texte de l'onglet
  « lun.23 », les tests cherchent le chiffre), titre du jour en `h2` Fraunces, « Libre » sous un filet. Colonne de droite en
  cartes A : « Heures effectives restantes » (titre Fraunces `ep-carte-titre`, classe = pastille douce `ep-cl doux` dans un
  lien de 48 px `agenda-heures-lien`), remise des points (`agenda-remise` : carte à tuile d'icône `agenda-remise-tuile`, vaut
  aussi pour le repère d'Aujourd'hui), « Événements de la semaine ». « Imprimer la semaine » = même `agendaPeriodeHtml`
  (document imprimé INCHANGÉ).
- **Page d'une classe** : fil d'Ariane souligné (Work Sans 16 px, plus de capitales), nom Fraunces 44 px (34 px téléphone),
  « ⋯ Plus » 48 px ; **carte « Aujourd'hui » = carte de NUIT** (`--ep-nuit`, surtitre cuivre clair, titre Fraunces 28 px,
  « Dernière fois » en `--ep-sur-nuit-doux`, bouton plein « ✓ Noter la séance … » — toujours `carnet-bouton principal`, UN
  seul par page —, liens cuivre clair à chevron, secondaire en contour clair) ; heures à la française dans la carte
  (`heureFr` : « Cours de 8 h 25 pas encore noté », « Noter la séance de 8 h 25 », « 3e heure (10 h 20) ») — tests mis à
  jour ; « À surveiller » : lignes de 64 px à tuile d'icône 44 px (`IconeTrait` : devoir cuivre doux, évaluation rouge doux,
  question violet doux) et chevron ; blocs = cartes A (titre Fraunces 22 px, résumé à droite ≤ 17 caractères par ligne,
  mini-barre 100 px, chevron dans une tuile grise 40 px qui tourne) ; progression en **cercles** (vu : rond vert + coche
  blanche ; commencé : anneau encre + point, titre et date en gras ; à venir : anneau gris), titre du chapitre en Fraunces
  souligné ; séances en **cartes douces** (`--surface-2`) ; « Évaluations et devoirs » : dates en **tuiles** (`LigneAVenir`
  prop `tuile` + `TuileDate` = `ep-date` du tableau de bord, rouge pour une évaluation ; remise des points idem, date lue
  par `carnet-sr`), matière vue en cadre pointillé ; compteur des heures en carte de nuit.
- **Aujourd'hui en détail** : en-tête propre (date en titre, chips repères + « Aujourd'hui »), même piste « ‹ Aujourd'hui › »
  (« Jour précédent / suivant »), « Autre jour », « + Événement » ; « Matière vue à noter » passée par la prop `avant`
  d'`Aujourdhui` (entre l'en-tête et la journée) ; heures « H1 » + « 8 h 25 » Fraunces, cartes 14 px ; « À rattraper » : la
  date garde sa largeur, le bouton passe dessous dans une colonne étroite.
- **Agenda, Mon horaire, Ajouter une classe, Réglages** : section = carte A (surface, filet, rayon 14, 22 × 24 px, ≤ 980 px),
  sous-titres Fraunces, numéros de période neutres (plus de cuivre). **Annoncer** : étape actuelle et puces choisies en ENCRE
  PLEINE (le cuivre reste aux actions), cartes 22 × 24 px, questions en Fraunces. **Fiche / panneau** : titre Fraunces 26 px,
  × rond de 44 px, étiquette en pilule, lignes de la fiche dans une carte à filet.
- **Laissé tel quel** (à revoir si le professeur le demande) : mise en page des formulaires (Mon horaire / grille, Réglages,
  Agenda d'une période, Noter la séance), lignes d'exercices retenus d'Annoncer (fond cuivre doux), lignes « Où en sont mes
  classes » d'Aujourd'hui (liens < 44 px, d'avant), l'heure « 08h25 → 09h15 » DANS les cases du téléphone et les cartes de
  séance (format du carnet, partagé avec Smartschool).

**Vérifications** : `scripts/verif-espace/verif.mjs`, `verif-page-classe.mjs`, `verif-pas-compris.mjs`,
`scripts/verif-projection/verif-deux-ecrans.mjs` sur le build de test ; captures dsf 3 (tableau de bord et vue d'ensemble,
téléphone 390 px et 1 280 px, clair et sombre ; Ma semaine et page d'une classe ; `/` et un chapitre élève identiques avant /
après au pixel près). Étape 2 : 382 / 306 / 867 / 18 vérifications, 0 échec ; captures de Ma semaine, de la page d'une
classe (arrivée, blocs ouverts), d'Aujourd'hui en détail, d'Annoncer, de la fiche et des sous-pages, 390 px et 1 280 px, clair
et sombre ; `/` et `/5e-4h/suites` identiques octet pour octet avant / après.

## Compteur d'évaluations et de devoirs par classe (02/12/2026, décision du professeur : « Tableau de bord + classe », AUCUNE migration)

Demande : « combien j'ai fait d'évaluations (et devoirs) pendant la période… avant la fin de la remise des points ». Rien de
nouveau sur le serveur, aucune donnée d'élève : tout se calcule à partir du carnet (périodes et interros de 0006, séances et
devoirs de 0002 / 0007).

**Logique PURE** `lib/compteurEvaluations.ts` (léger : `agendaEvenements`, `calendrierFwb`, `carnetDevoirs::aUnDevoir` et
`nomEvaluation.ts` — `nomEvaluation` sorti d'`evaluationAnnoncee.ts`, qui le réexporte, pour ne pas tirer la table des
générateurs) :
- **Période** (`periodesDeLAnnee`, `indicePeriodeEnCours`, `periodeEnCours`) : périodes du bulletin de l'école DE LA CLASSE
  pour l'année scolaire d'aujourd'hui (triées par date) ; P1 = de la rentrée FWB (`rentreeFwb` : calendrier officiel, sinon
  1er septembre) à sa remise ; Pn = du lendemain de la remise précédente à SA remise INCLUSE (le jour de la remise compte
  encore pour la période) ; après la dernière remise : Pn+1 sans date (« date de remise pas encore fixée ») jusqu'au 31/07 ;
  aucune période (0006 absente ou rien de réglé) : « depuis la rentrée » jusqu'au 31/07.
- **Évaluations** (`compterPeriode`) : événements « Interrogation » de la classe datés dans la période (nom :
  `nomEvaluation(intitule, type de la séance d'annonce)` → « Interro », « Contrôle-bilan », nom libre) + interros « faites »
  notées dans une séance (`evaluation_type = 'faite'`). Jamais de double compte : une séance d'annonce (`annonce` / `bilan`)
  n'est jamais comptée elle-même — l'évaluation est son événement, à SA date ; une annonce dont l'événement a été supprimé
  n'est plus une évaluation ; une interro « faite » notée le JOUR d'une interro de l'agenda de la même classe est la même
  évaluation. Faite = date ≤ aujourd'hui (aujourd'hui compris), à venir = date future : « 2 évaluations (+ 1 à venir) ».
- **Devoirs** : séances de la classe avec `aUnDevoir` (consigne ou exercices joints) dont `date_seance` est dans la période ;
  « à rendre » = remise ≥ aujourd'hui : « 5 devoirs (dont 1 à rendre) ». Un devoir donné en P1 et rendu en P2 compte en P1.
- Textes : `texteEvaluations`, `texteDevoirs`, `textePeriode` (« P2, remise le 11/12 »), `bornesPeriode` (« du 17/10 au
  11/12 »), `repereRemise` (« remise dans 7 jours de classe » = `joursDeClasse`, « remise aujourd'hui », « remise passée ») ;
  `compteursClasses` = une ligne par classe dans l'ordre donné ; la parenthèse « (+ 1 à venir) » ne se coupe jamais
  (`components/carnet/sansCouper.tsx`, classe `pc-sans-couper`).
- 0006 absente : interros faites seulement, depuis la rentrée ; 0007 absente : interros de l'agenda seulement, devoirs par la
  consigne (aucun « à rendre »). Jamais d'erreur.

**Tableau de bord** (`EspacePage.tsx::CarteCompteurPeriode`, `espace-pages.css`, classes `ep-compteur*`) : carte « Évaluations
et devoirs de la période » entre « Aujourd'hui / À venir » et les quatre portes (si au moins une classe) ; une ligne-lien par
classe (ordre du carnet) vers `/carnet/classe/:id#evaluation` : pastille douce de la couleur de la classe, deux grands
chiffres Fraunces (évaluations en rouge, devoirs), période + repère de la remise ; lu « 5e A : 2 évaluations (+ 1 à venir) ·
2 devoirs — P2, remise le 18/12 remise dans 15 jours de classe ». Classe sans période : « Depuis la rentrée · dates de remise
à fixer » et, sous la liste, « Sans date de remise, le compteur part de la rentrée — fixez vos dates de remise dans les
réglages » (lien `/carnet/reglages`). Téléphone : classe et chevron, puis les deux chiffres côte à côte, puis la période.

**Page d'une classe** (`components/carnet/CompteurPeriode.tsx`, styles en fin de `page-classe.css`, classes `pc-compteur*`) :
EN TÊTE du bloc « Évaluations et devoirs » (`#evaluation`, aussi `#compteur-periode`) : « Compteur de la période », ‹ P1 ·
passée › / « P2 · en cours » (boutons ronds de 44 px, `aria-label` « Période précédente : P1 », désactivés aux bouts ; absents
sans période), « P2 · du 24/10 au 18/12 · remise dans 15 jours de classe », deux grands chiffres, puis « Évaluations »
(tuile de date rouge, nom · chapitre, puce « à venir » / « faite en classe ») et « Devoirs donnés » (tuile, « pour le … »,
résumé, puce « à rendre ») — deux colonnes quand le bloc fait ≥ 720 px. Chaque évaluation de l'agenda ouvre sa fiche
(`?fiche=`), chaque devoir sa fiche (`?devoir=`), une interro « faite » sa séance (`ctx.voir`). Sans période : « Depuis la
rentrée (24/08) — fixez vos dates de remise dans les réglages ». Le résumé du bloc (« 1 évaluation · 1 devoir » = à venir)
est inchangé.

**Vérifications** : `scripts/verif-espace/compteur-evaluations.test.ts` (esbuild + node, commande en tête du fichier : bornes
— veille / jour / lendemain de la remise, rentrée, après la dernière remise, sans période, autre année, désordre —, repère
de la remise et JP, double compte annonce + événement et « faite » le même jour, faite / à venir, noms, devoirs, sans 0006 /
0007, plusieurs écoles) ; `scripts/verif-espace/verif-compteur.mjs <build> [captures]` (données de `donnees.mjs` étendues
DANS le script : P1, 2e école sans période, interros et devoirs de la 5e A ; faux client : options `sans0006`, `sans0007`
ajoutées à `faux-supabase.js` ; port `PORT_VERIF`, défaut 5467) — iPhone 13 et 1 280 px (dsf 2), clair et sombre : 181
vérifications (carte : ordre, chiffres, période, « remise dans 15 jours de classe », note et lien des réglages, couleurs, lien
→ `#evaluation` ouvert et compteur à l'écran ; page : période, chiffres, liste sans double compte, fiches `?fiche=` / `?devoir=`,
séance d'une interro faite, ‹ P1 › ; 3e D sans période ; 0006 absente ; 0007 absente ; cibles ≥ 44 px, `scrollWidth` =
largeur, 0 erreur console) ; logique : 63. Non-régression : `verif.mjs` 382, `verif-page-classe.mjs` 306, 0 échec.

## Copie figée des questions (02/12/2026 : décision du professeur, `supabase/migrations/0019_questions_figees.sql`)

Demande : « je ne peux QUE sauvegarder la conception, j'aimerais aussi sauvegarder les questions ». « Enregistrer dans mes
documents (questions comprises) » garde le plan (réglages + graines : « Ouvrir dans le panneau » inchangé) ET le texte exact
des documents du panneau (copie de chaque série, corrigé, grille, aménagée ; examen ; feuille d'exercices / remédiation :
feuille + aménagée), montré et imprimé depuis la fiche du coffre sans repasser par la conception, à l'abri des mises à jour
des générateurs. AUCUNE donnée d'élève.

**Stockage — table à part, pas `plans.contenu`** (mesuré, `genererDocumentsDepuisPlan` réel) : HTML bruts 14,2 Mo pour une
évaluation 6e de 2 séries + aménagées (8 documents), dont ≈ 1,5 Mo de CSS KaTeX autonome (polices en `data:`) PAR document ;
sans ce CSS 2,2 Mo ; gzip + base64 ≈ 170 Ko ; 4 séries ≈ 330 Ko ; examen 4 chapitres × 2 séries (40 questions) ≈ 610 Ko ;
feuille + aménagée ≈ 155 Ko. Ça tiendrait dans les 2 Mo de `contenu`, mais : (1) `listerPlans` (coffre ET panneau) lit le
`contenu` de TOUS les enregistrements à chaque ouverture — chaque ligne pèserait 15 à 50 fois plus ; (2) les documents figés
portent école, nom et logo, or le partage (0009) copie `contenu` : une table jamais lue par `lire_partage` /
`ajouter_partage` garantit que rien de personnel ne part.

**Schéma 0019** (idempotent, ne dépend que de 0001, à coller APRÈS 0018 ; « Success. No rows returned ») :
`plans_questions_figees` — `plan_id` (clé), `proprietaire` (défaut `auth.uid()`), `fige_le` (posé par le déclencheur
`plans_questions_figees_dater` à chaque écriture, jamais par le client), `format` (`gzip-base64` / `json`), `documents`
(libellés seuls `[{type, serie, libelle}]`, tableau ≤ 16 Ko), `donnees` (1 à 3 000 000 caractères) ; FK composée
`(plan_id, proprietaire) → plans (id, proprietaire)` ON DELETE CASCADE (contrainte `plans_id_proprietaire_uniq` ajoutée si
0009 n'est pas collée) : copie d'un plan d'un autre → 23503 sans rien révéler, supprimée avec son enregistrement / le compte
(`supprimer_mon_compte()` inchangé). RLS « le sien, compte actif » (comme `plans`) ; `anon` rien ; l'admin rien de plus.

**Code** :
- `lib/questionsFigees.ts` (PUR) : `figerDocuments` (CSS KaTeX remplacé par une marque, bloc `<style>` de chaque document
  gardé une fois dans `styles`, grosses images `data:` — logo — une fois dans `ressources`), `restaurerDocument` (identique
  octet pour octet, CSS KaTeX du site remis), `encoderQuestionsFigees` (`CompressionStream('gzip')` + base64 ; sans
  compression : JSON ; > 2 900 000 caractères → `trop-gros`), `decoderQuestionsFigees` (jamais d'exception : `navigateur`
  sans `DecompressionStream`, `illisible`), `lireQuestionsFigees` (tolérant), aides d'affichage (`seriesFigees`,
  `documentsDeLaSerie` copie → corrigé → grille → aménagée, `documentParDefaut` = copie de la série A, `nomFichierFige`
  ASCII). `lib/questionsFigeesDocuments.ts` : blobs du pipeline → valeur stockée, et HTML autonome
  (`obtenirCssKatexAutonome`). `lib/coffreFigees.ts` (client injecté) : `listerDatesFigees` (plan_id + date seulement),
  `lireFigeesDuPlan` (une ligne, pour la fiche), `enregistrerFigees` (upsert `onConflict: 'plan_id'`), `copierFigees`
  (Dupliquer), `figeesAbsentes` / `MESSAGE_0019` (0019 absente → `{ actif: false }`, jamais bloquant).
- Panneau (`enregistrerPlanCourant`, seul changement) : copie calculée AVANT d'insérer le plan à partir des `documents` du
  panneau (toujours ceux de `planCourant`), puis écrite à côté ; messages « … enregistré dans vos documents. Questions
  comprises… », sans 0019 « Pour garder aussi les questions, appliquez la migration 0019… », trop gros / panne : le plan est
  quand même enregistré et le message le dit. Bouton « Enregistrer dans mes documents (questions comprises) ». Sans compte
  (stockage du navigateur, `/admin` historique seulement) : inchangé — pas de copie (localStorage ≈ 5 Mo pour 60 plans, et
  aucun écran pour la voir).
- Coffre (`components/compte/QuestionsFigeesBloc.tsx`, `.coffre-figees-bloc` de `coffre.css`) : section « Questions » de la
  fiche (et du tiroir ; « … » → « Voir les questions » l'amène à l'écran) : « Questions figées le mercredi 2 décembre 2026 à
  15 h 40 : le texte exact… », pastilles Série A / B… puis Copie / Corrigé / Grille / Aménagée, aperçu = le document réel
  (iframe `srcdoc` isolée `sandbox=""`, sans le script `#imprimer`, page de 820 px réduite à la largeur, papier blanc dans les
  deux thèmes), « Imprimer » (lien `target=_blank` vers une URL blob `#imprimer`, jamais `window.open`), « Télécharger
  (HTML) » (nom ASCII), « Ouvrir en grand ». RIEN n'est recalculé (aucun module du pipeline chargé). Ancien enregistrement :
  « Questions pas encore figées… » + « Figer les questions » (pipeline chargé à la demande, graines du plan, école par défaut
  avec son logo) ; copie illisible : « Figer à nouveau ». Dupliquer recopie la copie figée. Partage : aide « La copie figée
  des questions (qui les porte) reste chez vous : votre collègue reçoit les exercices et peut figer ses propres documents ».

**Vérifications** : `test_0019.sql` + `lancer.sh` (Postgres 16 local, faux schéma `auth`, 0001 → 0018, 0019 ×3, 0001 → 0019
relancés : copies, contraintes, politique, droits identiques) — 32 vérifications (défaut du propriétaire, date du serveur,
23503 / 42501 / 23514 / 23505, 3 000 000 acceptés, upsert, B et l'admin ne voient rien, `anon` refusé, partage et
`lire_partage` / `ajouter_partage` sans copie ni école, compte désactivé, cascades plan et compte) ; tests purs (esbuild +
node, 53) ; Playwright `scripts/verif-espace/verif-questions-figees.mjs` (faux client étendu : table, option `sans0019`,
partages minimaux) — 71 vérifications : évaluation 2 séries + aménagée, copie gzip, `plans.contenu` sans document, 8
documents du coffre = ceux du panneau (texte comparé), Imprimer (onglet blob, CSS KaTeX remis), Télécharger, aucun module
lourd chargé, ancien plan figé = panneau, partage sans document ni école, Dupliquer, Supprimer, « Ouvrir dans le panneau »,
0019 absente (coffre et panneau), iPhone 13 et 1 280 px, clair et sombre, cibles ≥ 44 px, `scrollWidth` = largeur, 0 erreur
console. **Piège d'outil** : les scripts d'initialisation Playwright sont injectés dans l'iframe `sandbox` (« Blocked script
execution in 'about:srcdoc' ») — filtré, et l'aperçu est contrôlé à part (ni `<script>` ni `on…=`).

**Mise en service** : SQL Editor → New query → coller TOUT `0019_questions_figees.sql` → Run → « Success. No rows
returned » ; recharger `/evaluation` → Générer → « Enregistrer dans mes documents (questions comprises) » → Mes documents →
section « Questions ». À vérifier contre le vrai projet : écriture de la copie (taille de requête ≈ 200–700 Ko), relecture,
« Figer les questions » d'un ancien enregistrement.

## Page de classe des élèves refaite (04/12/2026 : maquette A « Ma semaine d'abord » + deux emprunts à B, AUCUNE migration)

Décision du professeur (maquettes `maquettes-classe/A.html`, `B.html` du dossier de travail). L'espace professeur ne change
pas (seuls le compte « n dernières séances » et la description de l'interrupteur « Matière vue » de `PageClasseEleves`
disent ce qui est publié en plus). Tous les états d'avant sont gardés : saisie du code, code inconnu, code qui ne marche
plus, hors ligne / trop d'essais (version gardée datée), 0010 absente, non configuré, aperçu `?apercu=1`, rubriques non
publiées absentes, pied (« Rien ne t'est demandé… », code, « Quitter cette classe sur cet appareil »).

**Publié en plus** (`pageClasseContenu.ts::seancesPubliees`, clés de 0010 inchangées — `v, interros, devoirs, seances`) :
après les 3 dernières séances, les séances ANTÉRIEURES du chapitre en cours de la classe (niveau + chapitre de la dernière
séance), dans la même liste `seances`, mêmes champs qu'avant (date, heure si publiée, niveau, chapitre, titre, étapes),
30 au plus (`pageClasse.ts::MAX_SEANCES_PUBLIEES`, aussi la borne de lecture `lireSeances`) ; garde-fou de taille : au-delà de
60 000 caractères, les séances antérieures partent une à une (jamais les 3 dernières). Rien de privé de plus. La
republication automatique du carnet s'en charge (`memeContenu` voit la différence une fois, puis rien). Côté élève,
« Mes dernières séances » n'en montre que 3 (`MAX_SEANCES_AFFICHEES`) ; une ancienne copie à 3 séances reste lue (le chapitre
en cours n'a alors que les points de ces séances).

**Gardé sur l'appareil, jamais envoyé** : case « J'ai fait mon devoir » — clé `classe:devoirs-faits` = `{ v: 1, f: [clé…] }`,
80 coches au plus (les plus anciennes partent), clé d'un devoir = `donne_le|pour|empreinte` (FNV-1a 32 bits du texte et des
ids des exercices joints : un devoir modifié redevient « à faire » ; la clé ne recopie pas le texte), try/catch partout ;
oubliée avec le code (`oublierClasse` : « Quitter », code qui ne marche plus). Aperçu du professeur : la case se coche en
mémoire seulement, la progression de l'appareil n'est pas montrée. Clés `classe:*` : `code`, `derniere`, `devoirs-faits`.

**Structure** (`routes/ClassePage.tsx::VuePage`, logique PURE `lib/pageClasseVue.ts`, styles en fin de
`components/eleve/classe.css`) :
- **En-tête de classe** (violet `--plan` de la carte « Ma classe » de l'accueil, icône, « MA CLASSE · MATHS », nom en `<h1>`
  `tabIndex=-1` qui reçoit le focus à l'ouverture SANS contour visible) + UNE phrase-résumé (`resumeClasse`) : interro la
  plus proche « Interro mardi, dans 4 jours. » (nom du professeur ; « aujourd'hui », « demain (samedi) », jour de la
  semaine jusqu'à 6 jours, « mardi 8/12 » au-delà) + devoirs non cochés à rendre avant elle « Avant, 1 devoir pour lundi. » ;
  sans interro « 1 devoir pour lundi, dans 3 jours. » ; sinon « Rien à rendre cette semaine. » / « Tes devoirs sont faits. »
  + « En classe, vous êtes sur le chapitre **Logarithmes**. » ; puis « Publié par ton professeur · mis à jour … ».
- **Mes prochains jours** (`elementsFrise`) : frise verticale depuis « Aujourd'hui · <date réelle> », une puce par jour ;
  DEVOIRS en tickets compacts (emprunt à B : « Devoir », texte du professeur en `pre-line` avec insécables, « dans 3 jours »,
  exercice joint en lien discret, case « fait » de 52 px — vraie case à cocher, nom accessible « J'ai fait mon devoir : … —
  pour toi seul, gardé sur ce téléphone ») ; INTERRO en grande carte DE NUIT dans les deux thèmes (jetons `--cl-nuit` /
  `--cl-sur-nuit*` de `classe.css`, valeurs d'`espace.css`, repris sous `data-theme` ; contrastes mesurés ≥ 8:1) : nom ·
  heure, chapitre(s), date (« date changée — avant : … »), compte à rebours, « À savoir » (points avec l'état de l'élève),
  exercices (4 puis « Voir les n autres ») et quiz « Connaître », « Préparer mon interro » (`lienPlanRevision`). Calme : une
  ligne « Rien d'annoncé : ni interro, ni devoir. ». Téléphone : la frise sort de sa carte, la carte de nuit prend toute la
  largeur.
- **Le chapitre en cours** (`chapitreEnCours` : chapitre de la dernière séance, points vus = toutes ses séances publiées,
  dernier jour vu) : « Chapitre n » SEULEMENT si le titre publié porte le numéro du professeur (`separerNumero`), titre du
  contenu, barre d'un segment par point (`segmentsChapitre` : compris / en cours / vu en classe), repère « ta classe en est
  ici » (`rangClasse`), « Toi : n points compris · Ta classe : n points vus sur N », points vus avec « ✓ compris » /
  « en cours » / « vu en classe mercredi » et la pastille « interro mardi » (emprunt à B, `pointsInterro`), « Reprendre /
  Commencer au point n » (`pointReprise`), « M'entraîner sur ce point » (premier générateur du point), « Voir les N points du
  chapitre », « Un point pas clair ? Prévenir sans mon nom » SEULEMENT si `pasCompris` (lien `/{niveau}/{slug}?aides=1#point`
  : le panneau « Je n'ai pas compris ce point » et son envoi existant), « Ta progression reste sur cet appareil. ».
  Progression = celle des pages de chapitre (`parcoursChapitre.ts::lireParcours`, clé `parcours:niveau/slug`), lecture
  seule, relue à `storage` et au retour sur la page. Structure et générateurs du chapitre lus dans `chaptersIndex.ts`, déjà
  dans le paquet principal (accueil, pages de chapitre) : rien de plus dans le morceau de la page.
- **Raccourcis** (ordinateur seulement ; sur téléphone la barre du bas élève les porte) : « M'entraîner »
  (`/entrainer?niveau=&chapitre=`), « Préparer mon interro » (plan de l'interro la plus proche, sinon `/suivi/plan`).
- **Mes dernières séances** (`groupesSeances`) : les 3 plus récentes regroupées par chapitre (« en cours » sur le premier),
  date + heure si publiée, points (précision « seulement : … »), « Revoir le point » et « M'entraîner » (premier générateur
  du point, sinon pas de bouton).
- Mise en page : une colonne ; dès 900 px, en-tête sur toute la largeur puis deux colonnes (plein : prochains jours à gauche,
  chapitre + raccourcis + séances à droite ; calme : prochains jours puis séances à gauche, chapitre collant à droite).
  Bouton cuivre plein : `color-mix(--accent 80 %, --accent-ink)` (≥ 4,5:1 ; 4,49 avant).

**Vérifications** : `node scripts/verif-espace/tester-page-classe-eleve.mjs` (82 tests purs : dates relatives, clé et coches,
phrase-résumé, frise, chapitre en cours, regroupement, états, pastille, copie publiée avec les séances antérieures, 30 au
plus, `memeContenu`, lecture élève) ; `scripts/verif-espace/verif-classe-eleve.mjs <build de test> [captures]` (faux client,
heure figée vendredi 27/11/2026 10 h, iPhone 13 et 1 280 px, clair et sombre — 250 vérifications : résumé, frise, tickets,
contrastes de la carte de nuit, chapitre, séances 3 sur 4, raccourcis, case gardée après rechargement sans écriture serveur,
clés locales, hors ligne / trop d'essais / 0010 absente, quitter, « Prévenir sans mon nom » seulement si activé, aperçu,
saisie et focus sans contour, QR, rubriques non publiées, cibles ≥ 44 px, `scrollWidth`, 0 erreur console, jamais « étape »
ni numéro de chapitre du site) ; `faux-supabase.js` : pannes de `lire_page_classe` par
`localStorage['faux-supabase:panne-page']` ; `verif.mjs` (sélecteurs de la page des élèves mis à jour : `.cl-interro`,
`a.cl-gen`, `a.cl-preparer`, `.cl-classe-nom`) et `verif-page-classe.mjs` repassent.


## Panneau « Imprimer le chapitre » (05/12/2026 : maquette A validée, AUCUNE migration)

Route RÉSERVÉE `/{niveau}/{slug}/imprimer` (`routes/ImpressionPage.tsx`, `lazy` dans `App.tsx`) : `PageReservee` comme les
autres pages professeur (sans session → `/connexion?retour=/{niveau}/{slug}/imprimer`, retour après la connexion ; compte
désactivé → message), `usePageNonIndexee` (`noindex`), absente de `scripts/routes.mjs` (toujours 28 pages pré-rendues,
sitemap inchangé). Vouvoiement (« Choisissez ce que vous voulez imprimer ») ; le texte IMPRIMÉ (cartouche, page de garde,
mots du cours) s'adresse aux élèves. Entrées « Plus de réglages d'impression… » (menu « Imprimer » d'`OutilsChapitre` et
section du bas `ExportSection`) : seulement si `useCompte()` (SANS `demarrer`) est `connecte` avec profil actif — un
visiteur ne télécharge pas supabase-js et garde le menu d'avant, sans aucune mention du panneau. Lectures seules :
cartouche (`cartoucheDepuisCompte` + école par défaut + logo 0012, comme les feuilles), ordre des chapitres (0011, numéro
du professeur sur la page de garde et le cartouche) et, pour le bouton « Les points de l'évaluation du jj/mm »,
`lib/impression/evaluationsChapitre.ts` : événements « Interrogation » à venir (0006, `chargerAgenda`) + séance d'annonce
(0007, `evaluation_evenement`, `evaluation_parties`) décodés par `evaluationAnnoncee.ts::choixDepuisStockage` ; bouton
seulement si l'évaluation cite des points de CE chapitre (2 au plus, la plus proche d'abord). Sans 0006 / 0007 ou en cas de
panne : pas de bouton. Rien n'est écrit côté serveur ; réglages gardés par chapitre dans le navigateur
(`localStorage` `impression:{niveau}/{slug}`, try/catch). Détail du document : `export-pipeline.md`, « Panneau
« Imprimer le chapitre » ».

## Capsules vocales (06/12/2026 : outil de l'administrateur, AUCUNE migration)

Route `/admin/capsules` (`routes/AdminCapsulesPage.tsx`, `lazy` dans `App.tsx`) : MÊME garde que `/admin` — `PageCompte`
(`noindex`) + `PageReservee admin` (sans session → `/connexion?retour=%2Fadmin%2Fcapsules` ; compte désactivé → message ;
professeur non administrateur → « Page réservée à l'administrateur du site » ; Supabase non configuré → « Connexion
indisponible »). Absente de `scripts/routes.mjs` (28 pages pré-rendues, sitemap inchangé), aucun poids dans le paquet
principal (l'icône micro est dans `MenuEspace.tsx`, pas dans `IconesEspace.tsx` qui est chargé partout). Entrées, admin
seulement : `MenuEspace` (ligne « Capsules vocales » sous « Administration », `porteDe` = `admin`, `aria-current` à l'adresse
exacte) et lien « Outil : capsules vocales » du bandeau de `/admin` (le seul chemin sur téléphone, où `MenuEspace` n'affiche
pas l'administration). Vouvoiement ; « Vos enregistrements restent sur cet appareil. » dans le bandeau.
- **100 % côté client** : l'outil n'appelle JAMAIS Supabase ni le réseau (la garde lit seulement le profil, comme `/admin`).
  Prises dans IndexedDB (`lib/capsules/stockage.ts` : base `capsules-vocales`, magasin `prises`, clé `<id du script>::<id de
  scène>` ; sans IndexedDB, en mémoire avec un avertissement), dernier script dans `localStorage['capsules:dernier-script']`.
- Code : `lib/capsules/script.ts` (PUR : validation du JSON, modèle de rythme IDENTIQUE au prototype du professeur,
  identifiant `chapitre/etape/slug-du-titre` sinon `h-<FNV-1a>`, `durees.json`), `lib/capsules/zip.ts` (zip « stored » +
  CRC-32 à table, noms UTF-8), `components/capsules/CapsulesVocales.tsx` + `capsules.css` (après `carnet.css`, `profil.css`,
  `admin.css`). Format du script, règles d'écriture du texte, contenu du .zip : `docs/capsules-vocales.md`.
- Écarts voulus avec le prototype : durée mesurée SANS le temps de pause (l'enregistreur est mis en pause) ; pause désactivée
  pendant le compte à rebours ; chaque prise garde sa vitesse (`wpm` par prise dans `durees.json`, `cible_s` à cette
  vitesse) et l'empreinte du texte (« Le texte de cette scène a changé depuis la prise ») ; fichiers numérotés par `id`.
- Micro demandé seulement dans un geste (iOS), `AudioContext` repris dans le geste, format `audio/webm;codecs=opus` →
  `audio/mp4` → `audio/ogg;codecs=opus`, flux coupé en quittant la page, verrou de veille pendant lecture et enregistrement.
- Vérifié (Playwright, build `NODE_ENV=development vite build --mode test` + `scripts/verif-espace/faux-supabase.js`,
  Chromium avec faux micro ; 1 280 px et 390 × 800, clair et sombre) : 69 vérifications — chargement, JSON invalides, enregistrement à 190 mots/min, pause
  exclue, zip (`unzip -t`, `durees.json`), rechargement, Refaire / Arrêter, barre d'espace, micro refusé
  (`--deny-permission-prompts`, Chromium « nouveau headless » : l’ancien renvoie NotSupportedError), visiteur / professeur non
  administrateur refusés, 0 erreur console, aucun appel réseau ; build de production (`vite preview`) : visiteur redirigé, accueil
  sans entrée ni supabase-js (10) ; logique pure (rythme identique au prototype à 90–190 mots/min, validations, CRC-32) : 31.
  Pas testé : le vrai micro d’un smartphone.


## Annotations de projection par classe, cours projetés et séances de l'année (0020) — 09/12/2026

Demandes du professeur (09/12/2026) : (1) « J'ai plusieurs classes de 4e (4Gb, 4Ge). Si je projette le cours pour la 4Gb et
que je fais des annotations, elle sera différente de la projection pour la 4Ge ? » → oui ; « j'aimerais ne pas les perdre si
je passe à un autre navigateur » ; (2) publier la projection annotée d'une classe sur sa PAGE DE CLASSE (élèves sans compte) :
lecture seule ET PDF stocké, seulement avec son accord, jusqu'à ce qu'il la retire ; (3) page de classe : « Voir les séances
précédentes » (toute l'année) et « Revoir le cours de ce jour » sous chaque séance dont la projection a été publiée.
Côté projection (classe, conservation, synchronisation, conflit, lecture seule) : `.claude/rules/chapter-components.md`,
« Projection annotée ». AUCUNE donnée d'élève : seulement les traits, textes et pages blanches du professeur.

**Schéma 0020** (`supabase/migrations/0020_annotations_projection.sql`, UN fichier, idempotent, à coller APRÈS 0019 ; suppose
0001, 0002 et 0010 ; « Success. No rows returned ») :

| Objet | Contenu | Règles |
| --- | --- | --- |
| `projection_annotations` | `prof_id` (défaut `auth.uid()`), `chapitre` (`niveau/slug`), `classe_id` (NULL = « Sans classe »), `classe_cle` (générée : id en texte ou `''`), `format` (`gzip-base64` / `json`), `donnees`, `taille`, `version`, `maj`, `cree_le` | unique `(prof_id, chapitre, classe_cle)` (NULL ne casse pas l'unicité) ; ≤ 2 Mo (`taille` et `char_length(donnees)`) ; chapitre au format d'un slug ; FK COMPOSÉE `(classe_id, prof_id) → classes (id, proprietaire)` on delete cascade (classe d'un autre : 23503 sans rien révéler) ; déclencheur : `version` +1 et `maj = now()` à chaque écriture (posés par la base), propriétaire / chapitre / classe immuables, 300 lignes au plus par professeur |
| `projection_publications` | `prof_id`, `classe_id` (non NULL), `chapitre`, `titre` (≤ 200, numéro du professeur s'il numérote, jamais celui du site), `jour` (date de Bruxelles, défaut), `choix` (points + inclusions projetés, objet ≤ 8 Ko), `format`, `donnees` (COPIE FIGÉE), `taille`, `pdf_chemin`, `pdf_taille` (≤ 15 Mio), `pdf_url` (https, ≤ 2 000), `pdf_expire`, `publie_le` | unique `(prof_id, classe_id, chapitre, jour)` : republier le même jour REMPLACE ; FK composée vers la classe (cascade) ; déclencheur : chemin du PDF imposé `<prof>/<classe>/<publication>.pdf` (sinon 23514 « Chemin du PDF invalide »), 200 publications et 250 Mo de PDF au plus par professeur (23514, message en français), `publie_le` posé quand la copie change |
| seau Storage `projections` | PRIVÉ, `application/pdf` seulement, 15 Mio par fichier (`insert … on conflict (id) do update` : remis à ses réglages à chaque exécution) | politiques sur `storage.objects` (supprimées puis recréées) : le professeur ne lit / ajoute / remplace / supprime que sous SON dossier (`(storage.foldername(name))[1] = auth.uid()`), compte actif ; `anon` : rien (aucune liste possible) |
| `page_classe_par_code(code)` | interne, SECURITY DEFINER, `search_path = ''`, AUCUN client ne l'exécute | MÊMES protections que `lire_page_classe` (0010) : code normalisé, compte du professeur actif, essais RATÉS comptés dans les MÊMES compteurs `essais_page_classe` (30 par IP hachée / 10 min, 600 pour tout le site / heure ; au-delà « trop_essais » SANS regarder le code) |
| `lire_cours_projetes(code)` | `anon` + `authenticated` | `{statut:'ok', cours:[{id, chapitre, titre, jour, publie_le, pdf}]}` (60 au plus, plus récents d'abord) ; jamais les annotations |
| `lire_cours_projete(code, id)` | `anon` + `authenticated` | une publication DE LA CLASSE DU CODE : `choix`, `format`, `donnees`, `pdf_url` si encore valable ; id inconnu / d'une autre classe / mal formé → `absent` (non compté : il faut déjà le bon code) |
| `pages_classe_contenu_valide` | 64 Ko → **256 Ko** (toutes les séances de l'année) | mêmes clés seules, mêmes listes ; `drop constraint if exists … add constraint` ; relancer 0010 ensuite ne rétrécit rien |

Droits : `anon` rien sur les tables ; `authenticated` : `select`, `delete` ; `insert (chapitre, classe_id, format, donnees, taille)` /
`update (format, donnees, taille)` sur les annotations, `insert (classe_id, chapitre, titre, choix, format, donnees, taille)` /
`update (titre, choix, format, donnees, taille, pdf_*)` sur les publications (droits de colonne : propriétaire, version, dates →
42501). RLS : le sien, compte actif (`prof_id = auth.uid() and est_actif()`) ; l'administrateur ne voit rien de plus.
`supprimer_mon_compte()` inchangé : lignes en cascade avec le profil (les PDF restent alors dans le seau ; « Retirer » les supprime).
**Vérifié** sur Postgres 16 local (faux schémas `auth` / `storage`, 0001 → 0020, 0020 ×3, 0010 relancé après 0020) : insertions
« Sans classe » / 4Gb / 4Ge, doublon 23505, version +1, version périmée → 0 ligne, `prof_id` 42501, classe d'un autre 23503,
plus de 2 Mo 23514, chapitre mal formé 23514, publication + doublon du jour 23505, chemin du PDF d'un autre 23514, fichier dans le
dossier d'un autre refusé (RLS), un autre professeur ne voit / ne modifie / ne supprime rien, fonction interne refusée,
`anon` 42501 sur les tables, lecture par code (liste, un cours, id inconnu / mal formé → absent, mauvais code → inconnu), 31
essais ratés → « trop_essais » même avec le bon code, page de classe 234 Ko acceptée / 300 Ko refusée, cascade de la classe.

**Synchronisation** (`lib/projection/annotationsCompte.ts`, `synchroCompte.ts`, `synchroAnnotations.ts` PUR) : le navigateur
reste la source immédiate (IndexedDB) ; envoi 5 s après le dernier changement (au plus 30 s), à la page cachée et en quittant,
`fetch` keepalive à la fermeture (≤ 60 Ko : clé publique + jeton de session, PATCH filtré sur la version) ; lecture au lancement ;
décision par EMPREINTE du contenu (`decider`) ; conflit → le plus récent gardé, l'autre mis de côté dans le navigateur et
proposé (« Garder celle-ci / Reprendre l'autre »). Les annotations « Sans classe » d'avant partent au compte au premier
lancement. 0020 absente (PGRST205 / PGRST202 / 42P01 / « schema cache ») : tout marche comme avant, indicateur « Gardées dans
ce navigateur ». Requêtes : une lecture par chapitre et classe au lancement, puis au plus un envoi toutes les 5 s pendant qu'on
écrit (aucune rafale : une ligne par chapitre et classe, version entière remplacée).

**Taille mesurée** (`node scripts/verif-projection/tester-annotations-classe.mjs`, traits réalistes : 35 à 145 points au dixième) :
séance typique (14 diapos × 6 traits, 2 pages blanches) JSON 140 Ko → **60 Ko** compressés (43 %) ; séance chargée (30 diapos ×
15 traits, 6 pages blanches + courbes) 799 Ko → **341 Ko** ; la borne de 2 Mo = séance démesurée (120 diapos × 60 traits ≈
5,1 Mo, refusée proprement : « Trop volumineuses pour votre compte »). 500 Mo de base : ≈ 8 000 séances typiques.

**Cours projetés** (`lib/projection/publicationsCours.ts`) : `publierCours` (copie figée encodée ; ligne du jour reprise si elle
existe ; PDF ALLÉGÉ fabriqué chez le professeur — images 1 280 × 720, JPEG 0,72 — envoyé `upsert` au chemin imposé, URL signée
365 jours ; PDF > 15 Mo ou refusé : publié sans PDF, avec un message ; ancien PDF retiré s'il ne correspond plus), `listerCoursClasse`,
`retirerCours` (fichier PUIS ligne), `placePdf`, `renouvelerUrls` (URL qui expire dans moins de 60 jours re-signée à l'ouverture
de la page des élèves du carnet). **Pourquoi une URL signée longue et pas courte** : Postgres ne sait pas signer une URL de
Storage (il faudrait la clé secrète, jamais dans le site) et une politique `anon` sur le seau permettrait de LISTER tous les
fichiers ; le professeur (propriétaire) signe à la publication, seules les fonctions à code la donnent, « Retirer » supprime le
fichier (l'URL meurt avec lui). Limite : une URL recopiée reste valable jusqu'au retrait (comme un PDF téléchargé).
- Fin de projection (vue qui pilote) : « Publier ces annotations sur la page de la 4Gb ? Oui, publier / Pas cette fois » DANS
  la boîte existante (Matière vue proposée ou « Télécharger vos annotations ? ») — jamais une boîte de plus, rien sans accord.
- Page des élèves du carnet (`/carnet/classe/:id/eleves`, `components/carnet/CoursProjetesProf.tsx`) : « Cours projetés publiés »
  par chapitre, plus récents d'abord, date, « PDF 412 Ko » / « sans PDF », place des PDF « … sur 250 Mo », « Retirer »
  (confirmation dans la ligne, Échap / Annuler) ; 0020 absente : « collez … 0020 … ».
- Page de classe (`/classe`) : carte « Cours projetés » (par chapitre, plus récents d'abord, « · PDF ») lue par
  `lire_cours_projetes` seulement une fois la page confirmée par le serveur (jamais pour un code douteux) ; « Revoir le cours de
  ce jour » sous une séance (même chapitre, même jour : `pageClasseVue.ts::coursDuJour`). « Voir comme un élève » : même
  affichage (état de navigation `{ code, apercu }` vers la lecture seule, rien n'est gardé).
- Lecture seule `/classe/cours/:id` (`components/projection/RevoirCours.tsx`, publique, `noindex`, non pré-rendue, `lazy`) : code
  de l'appareil (`classe:code`) ou de la page qui y mène ; aucun outil, rien d'enregistré, rien d'écrit côté serveur ; « Télécharger
  en PDF » (fabriqué sur l'appareil de l'élève) et « PDF du professeur ». Mauvais code : « Le code de ta classe ne marche plus » ;
  publication retirée : « Ce cours n'est plus publié ».

**« Ma préparation » (26/12/2026) — AUCUNE migration** (le professeur colle le SQL lui-même : une voie sûre existait). La
préparation d'un chapitre (projection préparée à l'avance, valable pour toutes les classes de l'année — `chapter-components.md`,
« Ma préparation ») est une ligne ordinaire de `projection_annotations` : `chapitre = '<niveau>/<slug>--preparation'`,
`classe_id` NULL (`classe_cle = ''`). La contrainte `^[a-z0-9][a-z0-9-]{0,19}/[a-z0-9][a-z0-9-]{0,79}$` l'accepte ; aucun slug du
site ne contient « -- » et chaque clé de préparation respecte la contrainte (contrôle bloquant de `verifier-liens-chapitres.mjs`).
Unicité `(prof_id, chapitre, classe_cle)`, version, borne de 2 Mo, plafond de 300 lignes (une de plus par chapitre préparé), RLS,
droits de colonne : inchangés. **Lecteurs vérifiés** : `nouvelleAnneeDonnees.ts` (`annotationsParClasse`, `chapitresAnnotes`,
`reprendreAnnotations` filtrent sur `classe_cle` = id de classe ET écartent tout chapitre `--preparation`), `nouvelleAnnee.ts::
compterAnnotations` (idem, lignes et clés locales), `annotations.ts::copierAnnotationsLocales` (idem) — une préparation n'apparaît
jamais comme un chapitre ni comme une classe, et n'est jamais copiée vers une nouvelle classe : elle reste au professeur et vaut
l'année suivante sans rien faire. `ProjectionsAnnotees` (Mes documents) ne lit que « Sans classe » ; l'administrateur ne lit pas
cette table. Lecture du compte : `annotationsCompte.ts` traduit les clés de diapo par le chapitre SANS le suffixe
(`preparation.ts::chapitreDeCle`). 0020 absente : préparation gardée dans ce navigateur (« Gardées dans ce navigateur »).

**Pages choisies à la publication** (13/12/2026, « Choisir les pages à partager » de la projection annotée — détail :
`chapter-components.md`, « Projection annotée ») — **AUCUNE migration** : `projection_publications.choix` est un objet jsonb
libre (≤ 8 000 octets, aucune liste de clés imposée par 0020) ; il gagne la clé FACULTATIVE `pages` = `{ "sauf": [clés] }` ou
`{ "seulement": [clés] }` (la liste la plus courte ; clés STABLES `d:<clé de diapo>`, `b:<id de feuille>`, `x:<id>…` d'écran du
générateur, jamais des rangs). Absente quand tout est partagé : la ligne est alors exactement celle d'avant. Un point dont
aucune page n'est gardée sort de `etapes`. Les annotations des pages décochées ne sont PAS dans `donnees` (`donneesPartagees`) ni
dans le PDF stocké : rien de ce que le professeur a décoché n'est publié. Lecture (`synchroAnnotations.ts::lireChoixPublie` →
`choixPages.ts::lireChoixPages`) tolérante : clé absente ou abîmée → tout ce que contient la copie, comme une publication
d'avant. Republier le même jour remplace la copie (règle inchangée). Taille garantie : pire chapitre du site, une page sur deux
décochée, 5 684 octets ; au-delà de 8 000, les clés de feuilles / écrans (déjà absentes de la copie) quittent la liste « sauf ».

**Séances de l'année sur la page de classe** (`pageClasseContenu.ts::seancesPubliees`) : toutes les séances de la classe depuis la
rentrée FWB (`carnetAgenda.ts::rentreeDe`, les 3 dernières toujours), 250 au plus (`MAX_SEANCES_PUBLIEES`), plus récentes d'abord,
compactes (date, heure si publiée, chapitre, points vus) ; jamais publié : inchangé (remarque, objectif, compétences, école…).
Mesuré : 150 séances d'une année ≈ 34 Ko (un point par séance, heure publiée). Copie > 240 Ko : les plus anciennes partent
(`pageClasse.ts::rognerContenu`). **0020 pas collée** (limite de 64 Ko de 0010) : `publierContenu` réessaie aussitôt avec la copie
rognée à 60 Ko (les plus anciennes séances partent, jamais les 3 dernières) — limite : la comparaison avec la copie complète
republie alors à chaque ouverture du carnet jusqu'à 0020. Côté élève (`ClassePage.tsx::DernieresSeances`,
`pageClasseVue.ts::groupesPrecedentes`) : sous les 3 dernières, « Voir les séances précédentes (n) » déplie les séances
antérieures regroupées par chapitre (groupes consécutifs), plus récentes d'abord, par tranches de 15 (« Voir plus (k encore) »),
« Masquer les séances précédentes » ; carnet : résumé « 3 dernières séances (et n précédentes de l'année, derrière « Voir les
séances précédentes ») ».

**Vérifications** : `node scripts/verif-projection/tester-annotations-classe.mjs` (logique pure) ;
`scripts/verif-projection/verif-annotations-classe.mjs <build de test> <captures>` (Playwright, faux Supabase étendu : tables
`projection_annotations` / `projection_publications`, Storage en mémoire, `lire_cours_projetes` / `lire_cours_projete`, options
`sans0020`, panne `localStorage['faux-supabase:panne-annotations'] = 'hors-ligne'`, « serveur » remplacé au prochain chargement
`localStorage['faux-supabase:db-suivante']` pour simuler deux navigateurs) — 70 vérifications pures, 103 Playwright (heure figée
mercredi 9/12/2026 8 h 40 : 4e C proposée ; ancienne conservation « Sans classe » relue à l'identique ; 4e C / 4e D distinctes,
rechargement, « Nouvelle séance » d'une seule classe ; autre navigateur ; hors ligne puis `online` ; conflit et « Reprendre
l'autre » ; deux écrans ; export PDF ; publication, page de classe téléphone clair / sombre, séances précédentes par tranches, lien
du jour, lecture seule, PDF de l'élève, mauvais code, « Voir comme un élève », « Retirer » ; visiteur). Suites relancées :
`verif-ecran-blanc` (83), `verif-deux-ecrans` (18), `verif-classe-eleve` (250), `verif-page-classe` (306),
`tester-page-classe-eleve.mjs` (82, attentes passées à « toute l'année »).
**PDF publié mesuré** (25 diapos, une annotée) : **1,1 Mo** allégé (export plein : 2,7 Mo) → 250 Mo par professeur ≈ 220 cours
publiés ; 1 Go de Storage gratuit ≈ 900 cours pour tout le projet (« Retirer » libère la place ; plafond SQL par professeur).

**Mise en service** : SQL Editor → New query → coller TOUT `0020_annotations_projection.sql` → Run → « Success. No rows returned »
(le seau `projections` apparaît dans Storage). À vérifier contre le vrai projet : envoi des annotations et version, lecture sur un
autre navigateur, publication (PDF dans `projections/<prof>/<classe>/…`, URL signée qui s'ouvre sur un téléphone sans compte),
« Retirer » (fichier supprimé), et que les politiques de Storage acceptent `storage.foldername` (fonction de Supabase).

## Document en cours, rattachement au carnet et versions (0021) — 09/12/2026

Demande du professeur : la sauvegarde du panneau (`/evaluation`, `/exercice`) était « trop basique et peu intuitive ». Trois
améliorations choisies (PAS l'enregistrement automatique) : (a) nom, classe et date en haut du panneau, repris dans Mes documents
et le nom des fichiers ; (b) « Reprendre » / récents dans le panneau ; (c) document lié au carnet + versions. Le panneau lui-même
(bloc « Document », « Tout effacer », total par compétence) : `.claude/rules/feuilles-evaluations.md`, « Panneau de conception :
document en cours, « Tout effacer », total par compétence ». Vouvoiement partout ; AUCUNE donnée d'élève ; aucune clé secrète.

**Stockage — ce qui réutilise `plans`, ce qui demande 0021** :
- **Rattachement** (classe du carnet : id + nom ; évaluation annoncée : `evenements.id` ; rôle « rattrapage » + document d'origine)
  : clé FACULTATIVE `plans.contenu.rattachement` (`PlanDocument.rattachement`, lecture tolérante
  `lib/documentConception.ts::lireRattachement`) — AUCUNE migration : quelques dizaines d'octets, lus par la fiche du carnet avec
  un filtre jsonb côté serveur (`documentConceptionDonnees.ts::documentsDeLEvenement` :
  `.eq('contenu->rattachement->>evenementId', id)` — seules les lignes rattachées sont lues). Le nom de la classe est gardé à
  côté de l'id pour l'affichage (classe renommée ou supprimée). JAMAIS partagé : `partages.ts::planSansCartouche` retire la clé
  (le partage ne transmet « rien sur les classes ni le carnet ») et 0021 le garantit côté base.
- **Versions** : table `plans_versions` (0021) — pas une liste dans `contenu` : la liste du coffre et du panneau lit `contenu` de
  TOUS les enregistrements à chaque ouverture (dix versions la rendraient jusqu'à dix fois plus lourde) et le partage (0009) copie
  `contenu` (l'historique partirait avec un lien).

**Schéma 0021** (`supabase/migrations/0021_versions_documents.sql`, idempotent, à coller APRÈS 0020 ; ne dépend que de 0001,
0009 facultative ; « Success. No rows returned ») :

| Table | Colonnes | Règles |
| --- | --- | --- |
| `plans_versions` | `id`, `plan_id`, `proprietaire` (défaut `auth.uid()`), `numero` (1, 2, 3… par document), `enregistre_le`, `motif` (`enregistrement` / `creation` / `retour` / `rattrapage`), `titre` (1–200), `contenu` jsonb (objet ≤ 2 Mo) | FK composée `(plan_id, proprietaire) → plans (id, proprietaire)` ON DELETE CASCADE (`plans_id_proprietaire_uniq` ajoutée si absente) : document d'un autre → 23503 ; unique `(plan_id, numero)` ; déclencheurs SECURITY INVOKER `plans_versions_numeroter` (numéro et date posés par la base, verrou sur le plan) et `plans_versions_borner` (**10 versions au plus** : les plus anciennes partent) |

Droits : `authenticated` `select`, `delete`, `insert (plan_id, motif, titre, contenu)` SEULEMENT (numéro, date, propriétaire →
42501), pas d'`update` ; `anon` rien ; RLS « la sienne, compte actif » comme `plans` ; l'administrateur ne voit rien de plus.
Partage : si `partages_plans` existe, déclencheur `partages_plans_sans_rattachement` (à CÔTÉ de celui de 0009, qui n'est pas
modifié : recoller 0009 ne le retire pas) → `contenu - 'rattachement'`. `supprimer_mon_compte()` inchangé (cascade).

**0021 pas appliquée** : `listerVersions` / `ajouterVersion` → `{ actif: false }` / `null` (PGRST205 / 42P01 / « schema cache »,
`tableAbsente`) ; « Enregistrer » met quand même le document à jour et ajoute « Pour garder les versions de vos documents,
appliquez la migration 0021… » (`MESSAGE_0021`) ; la section « Versions » de la fiche affiche ce même message. Rattachement,
« Reprendre », récents, classe, rattrapage : marchent sans 0021.

**Code** :
- `lib/documentConception.ts` (PUR et léger, importé par le panneau, le coffre et la fiche du carnet) : `RattachementDocument`,
  `lireRattachement`, `titreParDefaut`, `dateRelative` / `texteModifie` (« modifiée hier », « le 2 décembre »),
  `typesDuPanneau`, `documentsRecents`, `parametresPreparation` / `lirePreparation` (paramètres de « Préparer le document »),
  `libelleMotif`, `titreRattrapage`, `VERSIONS_MAX` = 10.
- `lib/documentConceptionDonnees.ts` (client injecté) : `listerClassesConception` + `classesDeLAnnee` (classes du carnet ; 0002
  absente → aucune), `listerVersions` (dates seules), `ajouterVersion`, `revenirAVersion` (le document reprend contenu et titre de
  la version, une version « retour » est gardée, la copie figée 0019 — qui correspondait à l'autre version — est retirée : la fiche
  propose « Figer les questions », mêmes graines donc mêmes exercices), `documentsDeLEvenement`, `MESSAGE_0021`.
- `compteDonnees.ts::mettreAJourPlanCoffre` (update `type`, `titre`, `contenu` ; logo jamais stocké, comme à la création).
- Panneau (`EvaluationGeneratorPanel`) : document ouvert `documentCourant` (`coffre` / `navigateur`), « Enregistrer » = mise à jour
  + version (`creation` puis `enregistrement`), « Enregistrer comme nouveau document » ; paramètres du carnet lus avec `?matiere=`
  puis retirés de l'adresse.
- **Coffre** (`routes/CoffrePage.tsx`) : étiquettes de la fiche « Classe 4Gb », « Date du document : 14/12/2026 », « Lié à une
  évaluation de Mes classes », « Version de rattrapage » ; recherche sur le nom de la classe (`coffreResume.ts::texteRecherche`) ;
  section **« Versions »** (`components/compte/VersionsDocument.tsx`, après « Questions ») : « Version 3 · mercredi 9 décembre
  2026 à 15 h 40 · enregistrement » (titre de la version s'il diffère), « la plus récente », « Revenir à cette version »
  (confirmation DANS la fiche, focus sur Annuler, Échap), « 10 versions au plus… » ; bouton **« Faire une version de
  rattrapage »** (copie au NOUVEAU tirage par le pipeline du panneau — `partageTirage.ts::nouveauTirage`, `import()` à la demande
  — même structure, mêmes points, mêmes séries et options, nommée « … — rattrapage » et imprimée « … — rattrapage », rattachée à la
  même classe / évaluation, rôle `rattrapage`, version `rattrapage` ; désactivé pour une remédiation ; ses questions se figent
  depuis sa fiche) ; `?voir=questions` (lien « Imprimer » de la fiche du carnet) amène la section « Questions » à l'écran puis est
  retiré de l'adresse.
- **Fiche d'une évaluation annoncée** (`components/carnet/FicheEvaluation.tsx`) : « Préparer l'évaluation » devient **« Préparer
  le document »** (lien `?matiere=` d'avant + `evenement`, `date`, `comp` — seulement si une ou deux compétences —, `nom`) ; ligne
  **« Document »** (`useDocumentsRattaches`, lue à part : une panne ne bloque jamais la fiche) : « Interro 5e A — Suites · modifié
  aujourd'hui — Ouvrir (`/evaluation?plan=`) / Imprimer (`/coffre?id=…&voir=questions`) », puis les rattrapages ; le bouton devient
  « Préparer un autre document ». Supprimer l'évaluation ne supprime pas ses documents (« Ce qui reste » le disait déjà).
- Faux client (`scripts/verif-espace/faux-supabase.js`) : table `plans_versions` (numéro, date, borne de 10, colonnes interdites,
  23503, cascade), option `sans0021`, filtre jsonb `->` / `->>` dans `eq`, `rattachement` retiré à l'insertion d'un partage.

**Vérifications** :
- SQL (Postgres 16 local, faux schémas `auth` / `storage`, 0001 → 0021, 0021 ×3, 0001 / 0009 / 0019 relancés après) : 20 vérifications (dossier de travail `sql0021/` : 12 enregistrements → 10 versions gardées, numéros 3 → 12 et date posés par la base, propriétaire par défaut, numéro / date choisis par le client 42501, update 42501, plan d'un autre 23503, titre vide / contenu non objet / motif inconnu 23514, B ne lit ni ne supprime les versions de A, filtre jsonb `contenu->'rattachement'->>'evenementId'`, partage : `rattachement` retiré par la base, `anon` 42501, compte désactivé : rien, cascade du plan ; droits relus : `SELECT, DELETE` + `INSERT (contenu, motif, plan_id, titre)` ; les deux déclencheurs de `partages_plans` présents après avoir recollé 0009).
- Tests purs : `node scripts/verif-panneau-eval/lancer.mjs` (73, voir `feuilles-evaluations.md`).
- Playwright `scripts/verif-panneau-eval/verif-panneau.mjs` (build `NODE_ENV=development vite build --mode test`, faux client,
  1 280 px et iPhone 13, clair et sombre) : 111 vérifications — nom proposé « Évaluation 6e B — … » (classe du carnet, classes de l'année seulement), sans classe = titre d'avant, date ; « Tout effacer » (confirmation dans le panneau, focus « Garder », Échap, effacé, nom et classe gardés, « Annuler » rend la sélection) ; total par compétence 20 puis 12,5 (exact, autres compétences intactes, total général qui suit, message), compétence sans question, saisie illisible, total général ensuite (30, proportions) ; Générer, Enregistrer (version 1, rattaché à la 6e B, titre imprimé = nom), « Enregistrer les modifications » (même document, version 2), « Enregistrer comme nouveau document » ; rechargement → « Reprendre : … (modifiée aujourd'hui) », « Récents (2) », repris (nom, classe, mêmes codes d'exercices et mêmes points) ; « Nouveau document » + Annuler ; fiche du carnet → « Préparer le document » (lien : évaluation, date, nom, classe) → panneau prérempli « Interro 5e A — Suites », 5e A, 3/12, exercices de l'annonce → enregistré rattaché → fiche « Document : … Ouvrir / Imprimer » (liens), « Préparer un autre document » ; version 2 (nom changé) → coffre (étiquettes classe / date / lien), « Versions » (2) → revenir à la version 1 (titre et exercices revenus, version « retour », 3 versions) → « Faire une version de rattrapage » (même structure et mêmes points, autre tirage, rattachée, « … — rattrapage ») → fiche : document puis rattrapage ; partage sans `rattachement` ; ancien document (sans clé) relu : nom = titre du coffre, aucune classe, mêmes codes, enregistré sans clé ajoutée, exercices et lignes identiques ; sans 0021 : enregistré + message, « Versions » : message ; téléphone (sombre) : cibles ≥ 44 px (bloc document, panier, fiche), `scrollWidth` = largeur ; 0 erreur console, aucune fenêtre `prompt`. Captures relues : `scratchpad/panneau-eval/`.
- Suites relancées : `verif-questions-figees.mjs` (71 ; nom saisi dans le bloc au lieu de la fenêtre), `verif.mjs` (382 ; « Préparer le document »), `verif-compteur.mjs` (181), `verif-page-classe.mjs` (306), `scripts/verif-series/lancer.mjs` (993) — 0 échec.

**Mise en service** : SQL Editor → New query → coller TOUT `0021_versions_documents.sql` → Run → « Success. No rows returned » ;
recharger `/evaluation` → Générer → « Enregistrer dans mes documents » → changer un réglage → Générer → « Enregistrer les
modifications » → Mes documents → section « Versions » (2 versions) → « Revenir à cette version ». À vérifier contre le vrai
projet : numéro et date posés par la base, borne de 10, filtre jsonb de la fiche du carnet (`contenu->rattachement->>evenementId`),
partage sans `rattachement`.


## Aides « ? », visite guidée et Nouveautés (12/12/2026, chantier « Guide et aides », lot G2, AUCUNE migration)

Maquettes `04-aide-prof-bulle-ordi`, `06-visite-prof-bulle`, `07-carte-nouveautes-ordi`. Côté élève et logique commune :
`cote-eleve.md`, « Aides « ? » et guide ». Rien n'est envoyé : visite et Nouveautés sont mémorisées dans le navigateur.
- **« ? » sur toutes les pages professeur** (même bouton et même bulle que l'élève, dans `SiteHeader`), VOUVOIEMENT,
  `lib/aidesProfesseur.ts` : deux phrases + « En savoir plus dans le guide › » vers la fiche du contrat — `/espace` →
  `tableau-de-bord` (+ « Revoir la visite guidée ») ; `/carnet`, `/carnet/aujourdhui`, `/carnet/semaine`,
  `/carnet/classe/:id` → `noter-seance` ; `/carnet/annoncer`, `/carnet/agenda` → `annoncer` ; `/carnet/horaire`,
  `/carnet/classes`, `/carnet/reglages` → `horaire` ; `/carnet/classe/:id/eleves` → `page-classe` ; `/evaluation` →
  `evaluation-series` ; `/exercice` et `/…/exercices` (professeur connecté) → `feuille-exercices` ; `/…/imprimer` →
  `imprimer-chapitre` ; `/coffre`, `/partage/:jeton` → `partager` ; `/profil` → `en-tete-copies`, `/profil#ordre-chapitres` →
  `ordre-chapitres` ; `/espace/preparer` → `preparer-projeter` (`#remediation` → `remediation`) ; connexion, inscription,
  mot de passe → `/guide/professeur`. Administration : aucune aide (hors du guide).
- **« Guide et aide »** (`/guide/professeur`, icône `IconeAide`) : colonne du menu `MenuEspace` (avant « Retour au site
  élève ») et menu du compte (`MenuCompte`, seul accès sur téléphone).
- **Visite guidée du tableau de bord** (`components/compte/VisiteEspace.tsx`, mécanique `Visite`) : 5 bulles — menu
  (`data-visite="menu"` sur `ul.ep-portes` ET la barre du bas), Aujourd'hui, À venir, Premiers pas (sautée si la carte est
  masquée), « ? » — à la PREMIÈRE arrivée sur `/espace` une fois les données lues (clé `espace:visite` = `1`), relancée par
  « Revoir la visite guidée » (événement `visite:espace`) et par **`/espace?visite=espace`** (`LIEN_VISITE_ESPACE`, pour le
  guide ; paramètre retiré de l'adresse). Dernier bouton « Terminer ».
- **Carte « Nouveautés »** (`components/compte/CarteNouveautes.tsx` + `nouveautes.css`, au-dessus de « Premiers pas ») :
  liste VERSIONNÉE `lib/nouveautes.ts` (`NOUVEAUTES` : `id`, date, 3 lignes au plus — icône, titre, phrase, lien vers une
  fiche —, bouton « Découvrir le nouveau guide »), affichée tant que sa version n'est pas masquée (`espace:nouveautes-masquees`
  = id) ; « Masquer » → note « Nouveautés masquées. Vous les retrouvez dans le guide. » (focus). Une nouvelle version = un
  nouvel `id` : la carte revient d'elle-même. Première version (12/12/2026) : traceur réduit comme une fenêtre, aire exacte
  et cadres déplaçables, parcours élève plus clair, nouveau guide.

## Nouvelle année scolaire (0024) — 13/12/2026 : `supabase/migrations/0024_nouvelle_annee.sql`

Proposition acceptée par le professeur (13/12/2026) : archiver les classes de l'année finie (elles disparaissent du quotidien
mais restent consultables en lecture seule, avec leur matière vue, leurs évaluations et leurs annotations) ; créer les classes
de la nouvelle année (annotations de projection reprises d'une ancienne classe, ordre des chapitres et des points, nouveau
code de page de classe, l'ancien coupé) ; vider l'horaire de la semaine et rappeler les dates de remise. **Correction du
professeur le même jour** (« un professeur garde rarement les mêmes classes, encore moins le même horaire ») : TOUTES les
classes non archivées de l'année finie cochées d'office ; liste des nouvelles classes VIDE au départ, pas de « Reprendre les
noms de l'an passé » (le nom peut quand même être celui d'une classe archivée) ; annotations appariées par NIVEAU — proposée
d'office : l'ancienne classe du même niveau qui en a le plus, sinon « Aucune » ; horaire de la semaine REMIS À ZÉRO d'office
(pas de case), grilles des écoles gardées ; carte saisonnière dès qu'il reste des classes non archivées d'une année
précédente. Vouvoiement ; AUCUNE donnée d'élève.

**Schéma 0024** (idempotent, à coller APRÈS 0023 ; ne suppose que 0002 — 0003 et 0010 pris en compte s'ils existent ;
« Success. No rows returned ») :

| Objet | Contenu |
| --- | --- |
| `classes.archivee_le` (timestamptz, NULL) | NULL = classe du quotidien ; sinon « Années précédentes » (lecture seule) |
| `classes.annee_scolaire` (text, NULL) | « 2026-2027 » (contrainte `classes_annee_scolaire_valide` : `AAAA-AAAA`, années consécutives, 2000–2099) ; posée par le site à l'archivage (année de la DERNIÈRE séance de la classe), à défaut par la base d'après la date de l'archivage (août et après : l'année qui commence) ; posée aussi à la création par l'assistant (année des nouvelles classes) |
| `classes_nom_unique` | devient PARTIEL `where archivee_le is null`, MÊME nom (remplacé seulement s'il n'a pas encore de `WHERE` : relancer 0002 ensuite, `create unique index if not exists`, ne remet pas l'index complet) — on recrée « 4Gb » alors que l'ancienne est archivée ; deux classes ACTIVES du même nom dans la même école : toujours 23505 (aussi pour « Remettre dans mes classes ») |
| `classes_avant_archivage` (BEFORE UPDATE OF `archivee_le`, INVOKER) | année posée si absente |
| `classes_apres_archivage` (AFTER UPDATE OF `archivee_le`, SECURITY DEFINER, `search_path = ''`) | à l'archivage : code de la page des élèves COUPÉ (`code`, `code_cree_le` → NULL ; contenu gardé) et cases de l'horaire de la classe retirées — seulement pour `new.id` ET `new.proprietaire` (la mise à jour de `classes` est déjà passée par le RLS) ; tables cherchées par `to_regclass` (sans 0003 / 0010 : rien). DEFINER car le professeur n'a pas le droit d'écrire `pages_classe.code` (droits de colonne de 0010) |
| `refuser_classe_archivee` (INVOKER) + `classe_est_archivee(uuid)` | lecture seule EN BASE : nouvelle séance ou séance déplacée vers une classe archivée (`seances_classe_archivee`, BEFORE INSERT OR UPDATE OF `classe_id`), case d'horaire (`horaire_cases_classe_archivee`), nouveau code de page (`pages_classe_code_archivee`, BEFORE INSERT OR UPDATE OF `code`, si `code` non NULL) → 23514 « Cette classe est archivée : remettez-la dans vos classes… ». Les séances déjà notées ne sont pas gardées par un déclencheur sur leurs autres colonnes (le `ON DELETE SET NULL` de 0007 doit pouvoir s'appliquer) : le site les montre en lecture seule |

RLS / droits : inchangés — les politiques de 0002 (le sien, compte actif ; `anon` rien ; l'administrateur ne voit rien)
couvrent les nouvelles colonnes (droits donnés à la TABLE). Fonctions : `revoke … from public, anon`, `classe_est_archivee`
exécutable par `authenticated`, `classes_apres_archivage` par personne (déclencheur seulement). `supprimer_mon_compte()`
inchangé (cascade, classes archivées comprises).

**Reprise des annotations : PAR LE SITE** (choix le plus simple et sûr : aucune fonction SQL de plus, droits et RLS du
professeur de 0020) — `nouvelleAnneeDonnees.ts::reprendreAnnotations` lit les chapitres de `projection_annotations` de
l'ancienne classe (`classe_cle`), puis chaque ligne (une à la fois, jusqu'à 2 Mo), et l'INSÈRE pour la nouvelle classe
(`chapitre`, `classe_id`, `format`, `donnees`, `taille` : seules colonnes permises) ; une ligne déjà présente pour la nouvelle
classe → 23505, passée, JAMAIS écrasée. Les cours projetés PUBLIÉS (`projection_publications`) ne sont pas copiés. Copie
LOCALE : `annotations.ts::copierAnnotationsLocales` copie dans ce navigateur (IndexedDB, repli `localStorage`, clé
`…@<id>`) les chapitres que le compte n'avait pas (0020 absente, jamais envoyés), sans écraser ; ceux du compte sont relus
par la projection au premier lancement (`synchroCompte.ts::reconcilier` : navigateur vide → version du compte ; local et
compte identiques → rien, jamais de conflit).

**Ordre des chapitres et des points** : rien à copier — 0011 / 0022 / 0023 sont dans `carnet_reglages` (par professeur et
par NIVEAU), pas par classe : les nouvelles classes le suivent d'office (l'étape 3 de l'assistant le dit).
**Horaire** : `horaire_cases` (classe par case : vidé) ≠ `horaires_ecoles` (début, durée, pauses, mercredi, heure zéro :
dépend de l'école, GARDÉ) — `carnetDonnees.ts::viderHoraireSemaine` filtre sur le propriétaire (l'API refuse un DELETE
sans filtre).

**Sans 0024** : `carnetDonnees.ts::lireClasses` lit avec les colonnes et, sur 42703 / PGRST204 les mentionnant
(`colonne0024Absente`), relit sans → `archivage: false` ; tout marche comme avant, `/carnet/nouvelle-annee` dit « Pour
utiliser cette fonction, collez d'abord 0024_nouvelle_annee.sql dans Supabase » et ne fait rien ; « Passer à la nouvelle
année scolaire… » en bas de Mes classes ajoute « (demande la migration 0024) » ; aucune écriture sur `classes`.

**Un seul filtre** : `lib/nouvelleAnnee.ts::classesActives` — `carnetDonnees.ts::listerClasses` ne renvoie que les classes
ACTIVES (donc projection « pour quelle classe » — `AnnotationsClasse`, lanceur —, fin de projection `matiereDonnees.ts`,
participation, tableau de bord `chargerDonneesEspace` : compteur, Aujourd'hui, À venir, carte Premiers pas) ;
`CarnetPage::charger` lit TOUT (`lireClasses`) puis garde `donnees.classes` = actives (tout le carnet : vue d'ensemble,
Aujourd'hui, Ma semaine, horaire — cases des classes archivées retirées de l'affichage —, Noter la séance, Annoncer,
événements, agenda, page des élèves publiée, pastilles du menu) et `donnees.toutesClasses` (« Années précédentes », page
d'une classe archivée, assistant) ; panneau des évaluations : `documentConceptionDonnees.ts::listerClassesConception` filtre
aussi (même détection, recopiée pour ne pas tirer le carnet dans le panneau). Historique voulu : séances, événements et
annotations des classes archivées restent lus.

**Où et quand** :
- Entrées : fieldset « Nouvelle année scolaire » en tête de `/carnet/reglages` (`#nouvelle-annee`) et ligne « Nouvelle année
  scolaire ? Passer à la nouvelle année scolaire… » en bas de la vue d'ensemble (`ClasseArchivee.tsx::AnneesPrecedentes`).
  Pas d'entrée de plus dans le menu (sans encombrer).
- Carte saisonnière (`components/compte/CarteRentree.tsx` + `nouvelle-annee-carte.css`, tableau de bord après
  « Nouveautés ») : du 1er juillet au 30 septembre (`enPeriodeDeRentree`), s'il reste des classes actives créées / utilisées
  pendant une année scolaire précédente (`carteRentreeVisible` / `classesAArchiver`), « Nouvelle année scolaire : préparer vos
  classes », « Passer à la nouvelle année scolaire › », « Plus tard » (clé `espace:nouvelle-annee-plus-tard` = année de la
  rentrée, try/catch : revient l'année suivante).
- Année « nouvelle » (`anneeNouvelle`) : dès le 1er juillet, l'année qui commence ; avant, celle en cours. Année d'une classe
  (`anneeDeLaClasse`) : `annee_scolaire` posée, sinon celle de sa dernière séance (`calendrierFwb.ts::anneeScolaireDe`), sinon
  celle de sa création.
- Assistant `/carnet/nouvelle-annee` (`components/carnet/NouvelleAnnee.tsx` + `nouvelle-annee.css`, classes `na-*` ; route
  de `CarnetPage`, garde `PageReservee`, `noindex`, jamais pré-rendue ; en-tête propre `TeteSousPage`) : étapes numérotées
  (pastilles, titre de l'étape en cours seul sur téléphone), focus sur le titre de l'étape à chaque changement —
  1. **Classes à archiver** : toutes les classes actives, celles de l'année finie cochées d'office (« année 2026-2027 » /
     « année en cours (…) »), résumé (niveau, école si plusieurs, n séances, dernier cours) ; « Rien n'est effacé : vous pourrez
     toujours les consulter dans « Années précédentes ». » ;
  2. **Nouvelles classes** : liste VIDE, « + Ajouter une nouvelle classe » (focus sur le nom), nom (champ libre, jamais
     filtré), niveau, école (si plusieurs), « Reprendre les annotations de projection de » (`anciennesPourAnnotations` : groupe
     « Même niveau (4e) » d'abord, la plus annotée en tête — « 4Gb — 2 chapitres annotés » —, puis « Autres niveaux » ;
     anciennes = celles qu'on archive + déjà archivées ; proposée d'office `annotationsProposees` tant que le professeur n'a pas
     choisi ; phrase de l'intérêt « explications de l'an passé pour ce niveau »), « Retirer » ; erreurs `erreursNouvellesClasses`
     (nom d'une classe qui RESTE active, doublon entre lignes, trop long, école) montrées au « Suivant » ; comptage des
     annotations `annotationsParClasse` (compte + clés de ce navigateur, `compterAnnotations`) ;
  3. **Ordre des chapitres** : « Rien à copier » + lien `/profil#ordre-chapitres` + codes de page de classe ;
  4. **Horaire et périodes** : « Votre horaire de la semaine repart vide : vous le referez avec vos nouvelles classes » (lien
     Mon horaire), grilles gardées, « Fixez les dates de remise de la nouvelle année » (→ `/carnet/reglages`) ;
  5. **Récapitulatif** puis « Passer à la nouvelle année » → `nouvelleAnneeDonnees.ts::passerNouvelleAnnee` : archiver (RPC
     `couper_code_classe` si le code est actif — la base le fait aussi —, `archiverClasse`, `retirerCasesClasse`), vider
     l'horaire de la semaine, créer (`ajouterClasse` avec `annee_scolaire`) et reprendre les annotations ; s'arrête à la
     première erreur en disant ce qui est fait ; résultat « Bienvenue en 2027-2028 » : classes archivées et pages coupées,
     horaire remis à zéro, liens vers les nouvelles classes (« annotations de la 4Gb reprises (3 chapitres) »), « Années
     précédentes », rappel des dates de remise et de l'horaire.
- « Années précédentes » (`<details id="annees-precedentes">`, replié, ouvert d'office par le lien `/carnet#annees-precedentes`)
  en bas de la vue d'ensemble, groupé par année (`anneesPrecedentes`, la plus récente d'abord).
- Classe archivée (`/carnet/classe/:id`, `RouteClasse` prop `archivee` → `ClasseArchivee.tsx::PageClasseArchivee`) : fil
  « Mes classes › Années précédentes › 4Gb », bandeau « Classe archivée — 2026-2027 » (lecture seule, page des élèves coupée),
  menu « Plus » = « Remettre dans mes classes » (confirmation dans la page ; avertit si une classe active porte le même nom —
  le serveur refuse alors, 23505, message de `ErreurCarnet`) ; Matière vue (`ProgressionClasse` + fil des séances), Évaluations
  et devoirs (interros de l'agenda, interros faites, devoirs), Annotations de projection (chapitres gardés, `chapitresAnnotes`).
  Aucun bouton d'ajout ni de modification. `/carnet/classe/:id/eleves` d'une classe archivée : message + lien vers la lecture
  seule. Code coupé : l'élève voit « Ce code ne marche plus » / « ne correspond à aucune classe » (comportement de 0010) ; une
  nouvelle classe reçoit son propre code quand le professeur la publie.
- Aide « ? » (`aidesProfesseur.ts`) et guide : possibilité « Passer à la nouvelle année scolaire » (domaine « Mes classes »,
  `nouveau`, carte en images `na-assistant`), fiche `/guide/professeur/nouvelle-annee` (5 étapes, captures `na-etape-1`,
  `na-etape-2`, `na-annees` — `scripts/guide/scenes/na-nouvelle-annee.mjs`, juillet 2027).

**Vérifications** :
- SQL (Postgres 16 local, faux schémas `auth` / `storage`, 0001 → 0023 + données, 0024 ×3, 0002 / 0003 / 0010 relancés après,
  0024 encore — classes identiques, index toujours partiel ; dossier de travail `nouvelle-annee/sql/` : `lancer.sh`,
  `donnees.sql`, `essais.sql`) : 33 vérifications — doublon actif 23505, années invalides 23514, archivage (année, séances et
  annotations gardées, code coupé / contenu gardé, cases de la classe retirées, autres cases et grille gardées, ancien code
  « inconnu » pour l'élève, année posée par la base en juillet), nouvelle « 4Gb », annotations reprises par insertion et ligne
  existante jamais écrasée (23505), séance / séance déplacée / case / nouveau code sur une classe archivée 23514, horaire
  vidé grille gardée, « Remettre » refusé (même nom) puis accepté (5A, séance et nouveau code ensuite), RLS croisé, `anon`
  42501, suppression du compte.
- Logique pure : `scripts/verif-nouvelle-annee/nouvelle-annee.test.ts` (esbuild + node, commande en tête) — 43.
- Playwright : `scripts/verif-nouvelle-annee/verif-nouvelle-annee.mjs <build de test> [captures]` (faux client étendu :
  colonnes, nom unique partiel, déclencheurs, refus, option `sans0024` ; données de `donnees.mjs` + une 4Gb annotée ; heure
  figée lundi 5/7/2027) — 1 280 et 390 px, clair et sombre : 351 vérifications (carte et « Plus tard », entrée des
  Réglages, cinq étapes, base, IndexedDB, ancien code côté élève, Mes classes et « Années précédentes », lecture seule,
  « Remettre » refusé puis accepté, sélecteurs — annoncer, horaire, compteur, projection —, annotations dans le lanceur de la
  nouvelle 4Gb, décembre : pas de carte ni de case cochée, sans 0024 ; cibles ≥ 44 px, `scrollWidth` = largeur, 0 erreur
  console). Captures relues : `scratchpad/nouvelle-annee/captures/`.

**Mise en service** : SQL Editor → New query → coller TOUT `0024_nouvelle_annee.sql` → Run → « Success. No rows returned » ;
recharger `/carnet/reglages` → « Passer à la nouvelle année scolaire… ». À vérifier contre le vrai projet : archivage (code
coupé par le déclencheur DEFINER, cases retirées), recréer une classe du même nom, reprise des annotations (lignes insérées,
relues par la projection sur un autre navigateur), « Remettre dans mes classes ».

## Exercices en ligne : mode des générateurs de la classe (0026, 17/12/2026)

Décision du professeur (maquette 3, volet « Mode par défaut de la classe ») : dans les générateurs, un interrupteur « Pas à
pas ⁄ Énoncé complet » (côté élève : `cote-eleve.md`, « Pas à pas ⁄ Énoncé complet ») ; le professeur choisit, pour la page de
sa classe, le mode montré D'OFFICE à ses élèves ; l'élève qui a le code le reçoit tant qu'il n'a pas choisi lui-même sur son
appareil. AUCUNE donnée d'élève : son choix et ses exercices ne remontent pas.

- **Migration FACULTATIVE `0026_mode_exercices_page_classe.sql`** (à coller APRÈS 0023 ; elle s'arrête avec un message clair
  sans 0014 ⁄ 0023 ; idempotente) : colonne `pages_classe.mode_exercices text` (NULL = « Pas à pas », sinon `pas-a-pas` ⁄
  `enonce-complet`, contrainte `pages_classe_mode_exercices_valide`), droits de colonne `insert` ⁄ `update` pour
  `authenticated` (comme `recevoir_pas_compris` de 0014), RLS de 0010 inchangé ; `lire_page_classe` reprise de 0023 À
  L'IDENTIQUE + `mode_exercices` quand il est réglé (pas une rubrique : aucun interrupteur ne le coupe). Une COLONNE plutôt
  qu'une clé de `contenu` : c'est un réglage (comme `publier_*`), pas une donnée recalculée depuis le carnet ; la
  contrainte du contenu et la publication automatique ne changent pas. À savoir : recoller 0010, 0014, 0020, 0022 ou 0023
  APRÈS 0026 remet LEUR `lire_page_classe` (élèves revenus en « Pas à pas » d'office) et recoller 0010 retire aussi les droits
  de colonne : recoller alors 0026. Une migration future qui redéfinit `lire_page_classe` reprend le bloc « 0026 ».
- **Professeur** (`PageClasseEleves.tsx::ModeExercicesClasse`, page des élèves, sous les interrupteurs) : `fieldset`
  « Exercices en ligne : façon montrée d'office », deux radios natives en pastilles ≥ 44 px (« Pas à pas » d'office), phrase
  d'explication ; `pageClasseDonnees.ts::enregistrerModeExercices` (`pas-a-pas` écrit NULL), message « Exercices en ligne :
  vos élèves voient d'abord « Énoncé complet ». ». Lecture : `chargerPagesClasse` lit les colonnes facultatives 0014 et 0026
  et relit sans celle qui manque (`modeExercicesAbsent` : 42703 ⁄ PGRST204 mentionnant `mode_exercices`) ;
  `PageClasseProf.mode_exercices` `undefined` = 0026 absente → réglage désactivé avec « Pour activer ce réglage, collez
  … 0026_mode_exercices_page_classe.sql … En attendant, vos élèves voient « Pas à pas ». ». Rien d'autre ne change.
- **Élève** : `pageClasse.ts::lireReponsePageClasse` lit `mode_exercices` (`PageEleve.modeExercices`), `garderPage` le garde
  dans `classe:derniere` ; `modeExercices.ts::modeDeLaClasse` le lit (seulement pour le code gardé) ; « Quitter cette classe »
  l'oublie avec la page. Sans 0026 : aucune clé, « Pas à pas ».
- **Vérifications** : Postgres 16 local + faux schéma `auth` ⁄ `storage` (0001 → 0024 puis 0026 ×3, dossier de travail
  `generateurs-enonce-complet/sql/test_0026.sh`) : 24 vérifications (sans 0026 : pas de clé, colonne inconnue ; sortie vide ;
  défaut NULL sans clé ; `enonce-complet` ⁄ `pas-a-pas` ⁄ NULL acceptés et transmis, valeur inconnue refusée — 23514 —, code
  toujours refusé — 42501 —, page d'un autre professeur intouchée, `anon` refusé en lecture et écriture, relance sans perte,
  0023 recollé après retire la clé puis 0026 la remet, `pas_compris` + `ordre` + `mode_exercices` ensemble, message sans
  0023, cascade). Faux client `scripts/verif-espace/faux-supabase.js` : colonne par défaut, option `sans0026`. Playwright :
  `scripts/verif-enonce-complet/verif-navigateur.mjs` (partie « page de classe »).

## Nom des documents, tri et filtre par classe — 17/12/2026 (0025 FACULTATIVE : `supabase/migrations/0025_nom_documents.sql`)

Demande du professeur : le titre ne doit pas être le nom du fichier sauvegardé ; nom « numéro – classe – titre » (numéro
AUTOMATIQUE, modifiable) ; mêmes noms pour les fichiers téléchargés ; dans Mes documents, trier par nom et par date, filtrer par
classe (plusieurs classes d'un même niveau) ; format du nom réglable dans les réglages. Vouvoiement ; aucune donnée d'élève.

- **Logique PURE** `lib/nomDocument.ts` : `FormatNom` (`elements` parmi numero / classe / titre / date / type / chapitre, le
  titre toujours présent ; `separateur` « – » / « - » / « _ »), `FORMAT_NOM_DEFAUT` = numéro – classe – titre,
  `formatNomValide` (= contrainte SQL), `composerNom` (éléments vides sautés : « 12 – Interro » sans classe ; la classe est
  RETIRÉE du titre qui la contient, `titreSansClasse` : « 12 – 4e B – Évaluation — Suites », jamais « … Évaluation 4e B — … »),
  numéros (`lireNumero`, `numeroDansNom` — « 2026-2027 » n'en est pas un —, `remplacerNumero`, `numeroDuDocument` : SEULEMENT
  pour un document créé avec un numéro, le nom l'emporte s'il a été renommé « 15 – … », `prochainNumero` = plus grand + 1,
  `nomAvecNumero` : copie à numéro neuf, un ancien nom le reçoit en tête si le format commence par le numéro), fichiers
  (`nomFichierLisible` : accents GARDÉS, `\ / : * ? " < > |` et contrôles remplacés, ni point ni espace final, noms réservés de
  Windows, 150 car. ; `titreFichierDocument` / `nomFichierDocument` « 12 – 4e B – Interro – série A – corrigé.html » ;
  `quoiDuDocument` ; `avecTitreHtml`), `comparerNoms` (tri NATUREL, `Intl.Collator('fr', { numeric, sensitivity: 'base' })`).
- **Numéro** : `PlanDocument.numeroDocument` (clé facultative de `plans.contenu`, aucune migration ; jamais lue par le
  pipeline ; retirée des partages par `partages.ts::planSansCartouche` — le collègue numérote les siens). Ancien document :
  aucun numéro, son nom reste. Ré-enregistré : GARDE son numéro. « Enregistrer comme nouveau document », « Dupliquer »
  (`compteDonnees.ts::dupliquerPlan(c, plan, tous, format)` → « 13 – 4e B – Interro (copie) ») et la version de rattrapage
  (« 13 – 4e B – Interro — rattrapage », titre imprimé « … — rattrapage » comme avant) : numéro NEUF. Une feuille de remédiation
  créée depuis une évaluation ouverte est un NOUVEAU document (avant, « Enregistrer » remplaçait l'évaluation ouverte).
- **Panneau** (`EvaluationGeneratorPanel`) : « Titre (imprimé) » (`#eval-titre`, imprimé, suit classe et chapitres tant qu'il
  n'est pas changé — inchangé), puis « N° du document » (`#eval-numero-document`, texte libre) et « Nom du fichier »
  (`#eval-nom-fichier`) : proposé d'office tant qu'il n'est pas modifié ; modifié → plus réécrit, aide « Proposé : « … »
  Reprendre ce nom » ; le N° et le numéro DANS le nom se suivent l'un l'autre ; nom vidé = nom proposé ; figé (comme le titre)
  pour un document rouvert ou enregistré. Rouvrir : titre = `entete.titre` du plan (le titre imprimé, plus le nom du coffre).
  Numéro tiré au moment d'enregistrer (liste du coffre relue, ou ce navigateur sans compte : même format). Lien « Régler le
  format » → `/profil#nom-documents`.
- **Fichiers** : HTML (« Télécharger », « Tout télécharger »), Word (« … – série A – corrigé.docx »), configuration JSON, copies
  figées de Mes documents (`questionsFigees.ts::nomFichierFige(titre, doc, séparateur)`, avant ASCII) ; « Ouvrir » / « Imprimer
  / PDF » / téléchargement : le `<title>` du document devient le nom du fichier (`blobNomme`, texte lu à la génération : le
  clic reste synchrone) — le navigateur le propose pour le PDF ; le CORPS (titre imprimé compris) ne change pas, la copie
  figée et l'aperçu gardent les documents tels quels. **Piège de test** : Chromium sans locale UTF-8 (`LANG` vide du
  conteneur) remplace tout nom non ASCII d'un `download` par « download » (cause de l'ancien « un accent fait perdre le nom ») :
  lancer Playwright avec `LANG=C.UTF-8`.
- **Mes documents** (`CoffrePage`) : « Trier par » (`select[data-action="trier"]`, `coffreResume.ts::TRIS_COFFRE` /
  `trierCoffre`) : date (récents d'abord = DÉFAUT, l'ordre d'avant ; anciens d'abord), nom (1, 2… 10 ; Z → A), chapitre (le
  rangement d'avant, remédiations sous leur évaluation) ; mémorisé (`math-belgium-coffre-ranger`, ancienne clé, « chapitre »
  gardé). Filtre « Classe » (`.coffre-classes`, `classesDesDocuments` / `cleClasseDocument` : id de la classe, sinon nom gardé ;
  classes du carnet relues avec les archivées, `documentConceptionDonnees.ts::listerClassesCoffre`) : « Toutes », vos classes
  (nom ACTUEL), puis celles de l'an passé après un séparateur (pastille pointillée + « 2025-2026 » / « an passé » : deux « 4e A »
  restent distinctes), « Sans classe » ; se combine avec type, niveau, recherche ; chaque rangée compte ce que laissent les
  autres filtres ; compteur visible « n documents affichés sur N » + « Effacer les filtres » ; téléphone : pastilles de classe
  qui passent à la ligne. Ligne de la liste : classe ajoutée à la méta.
- **Réglage du format** (« Mon profil », carte `components/compte/NomDocumentsCarte.tsx` + `nom-documents.css`, ancre
  `#nom-documents`, lien du menu Réglages « Nom des documents ») : éléments (Monter / Descendre / Retirer, 44 px ; « + Date du
  document », « + Type de document », « + Chapitre »), séparateur (radios), aperçu en direct (« 12 – 4e B – Interro
  trigonométrie », fichier, sans classe), Enregistrer / Annuler / « Revenir au format proposé » ; ne renomme JAMAIS un document
  enregistré. Classes propres `nom-docs-*` (les sélecteurs `.ordre-*` des scripts visent la carte « Mon ordre »). Format lu une
  fois par session : `lib/formatNomCompte.ts` (`useFormatNomDocuments`, `definirFormatNomCourant` après l'enregistrement).
  Stockage : il n'existait AUCUNE colonne libre de préférences (les jsonb de `carnet_reglages` / `profils` ont des contraintes
  strictes) → **0025** : `carnet_reglages.nom_documents jsonb` (NULL = défaut), contrainte `carnet_reglages_nom_documents_valide`
  (`nom_documents_valide`, `immutable`, `search_path = ''`, `anon` sans droit), RLS de 0002 (chaque professeur sa ligne).
  **Sans 0025** : format par défaut ; un format choisi est gardé sur l'appareil (`localStorage`
  `math-belgium-format-nom-documents`) et la carte dit « appliquez la migration 0025… » (`compteDonnees.ts::nomDocumentsAbsent`).
- Faux client : colonne `nom_documents` (contrainte imitée), option `sans0025`. Guide : catalogue (« Document en cours »,
  « Retrouver vos documents », « Nom des documents enregistrés » — `nouveau`), cartes en images, fiche « Créer une évaluation »
  (étape 1), captures `evaluation`, `pa-ev-document`, `pb-docs-liste`, `pb-nom-documents`.

**Vérifications** : SQL (Postgres 16 local, faux schéma `auth`, 0001 + 0002 + données, 0025 ×3, 0001 / 0002 relancés puis 0025
encore ; dossier de travail `noms-documents/sql/test.sh`) : 40 vérifications ; tests purs `node scripts/verif-noms-documents/lancer.mjs`
(105) ; Playwright `LANG=C.UTF-8 node scripts/verif-noms-documents/verif-noms.mjs <build de test>` (voir son en-tête) : 132
vérifications (3 documents 4e A / 4e B / sans classe, nom modifié gardé, numéro gardé, « comme nouveau », fichiers HTML / Word /
onglet / copie figée, tri, filtre, dupliquer, réglage avec et sans 0025, 1 280 px et iPhone 13, clair et sombre). Suites
relancées : `verif.mjs` (382), `verif-pas-compris.mjs` (867), `verif-classe-eleve.mjs` (250), `verif-ordre-points.mjs` (104),
`verif-questions-figees.mjs` (71), `verif-panneau.mjs` (116), `tester-page-classe-eleve.mjs` (82), guide (`verif-guide` 1 417,
`verif-contenu` 539, `verif-galeries` 225), `npm run build` (144 pages).

**Mise en service** (facultative) : SQL Editor → New query → coller TOUT `0025_nom_documents.sql` → Run → « Success. No rows
returned » ; recharger `/profil#nom-documents`. Sans elle, tout marche (format par défaut, réglage gardé par appareil).
