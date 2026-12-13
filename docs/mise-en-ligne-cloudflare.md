# Mise en ligne sur Cloudflare (math-belgium.com)

Depuis le 13/12/2026, le site est servi par **Cloudflare** à l'adresse **https://math-belgium.com**. Il est construit et
envoyé par **GitHub Actions** à chaque envoi sur `main` (fichier `.github/workflows/mise-en-ligne-cloudflare.yml`,
réglages de Cloudflare dans `wrangler.jsonc`). L'ancienne adresse `math-belgium.vercel.app` deviendra ensuite une
**page de transfert** (dossier `transfert-vercel/`) : elle emporte les données gardées dans le navigateur de chaque
appareil (progression, réglages de lecture, code de classe…) vers la nouvelle adresse, puis y redirige.

Pourquoi : le compte Vercel gratuit a été suspendu une fois (plus d'un million de requêtes CDN en 30 jours) ; chez
Cloudflare, les requêtes de fichiers statiques ne sont pas comptées.

Les étapes se font une seule fois, dans l'ordre. Rien n'est à faire sur votre ordinateur.

## 1. Créer le jeton d'envoi (Cloudflare)

1. Connectez-vous à Cloudflare, puis cliquez sur votre profil (en haut à droite) → **My Profile** → **API Tokens**.
2. **Create Token** → modèle **« Edit Cloudflare Workers »** → **Use template**.
3. Dans « Account Resources », choisissez votre compte ; dans « Zone Resources », choisissez **math-belgium.com**.
4. **Continue to summary** → **Create Token**. Copiez le jeton affiché (il ne sera plus montré) : il sert à l'étape 3.

Si le premier envoi (étape 4) échoue sur le domaine personnalisé (message qui parle de « custom domain », de « zone » ou
de « DNS »), modifiez ce jeton (**API Tokens** → les trois points → **Edit**) et ajoutez la permission
**Zone → DNS → Edit** pour la zone **math-belgium.com**, puis relancez l'envoi.

## 2. Noter l'identifiant du compte (Cloudflare)

Dans le menu de gauche, **Workers & Pages** : l'**Account ID** est affiché dans la colonne de droite. Copiez-le.

## 3. Donner les deux valeurs à GitHub

Sur GitHub, ouvrez le dépôt du site → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**,
deux fois :

| Nom (exactement) | Valeur |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | le jeton de l'étape 1 |
| `CLOUDFLARE_ACCOUNT_ID` | l'identifiant de l'étape 2 |

Ces valeurs restent secrètes : GitHub ne les montre plus jamais, même à vous. Ne les écrivez nulle part ailleurs (ni
dans un fichier du dépôt, ni dans un message).

Aucune autre clé n'est nécessaire : la clé **publique** de Supabase est déjà dans le dépôt (`.env.production`).

## 4. Lancer le premier envoi

Sur GitHub, onglet **Actions** → **« Mise en ligne (Cloudflare) »** (à gauche) → **Run workflow** → **Run workflow**.

La construction complète (contrôles, pages pré-rendues, plan du site) prend un bon quart d'heure. Une coche verte = le
site est en ligne. Une croix rouge : ouvrez l'envoi pour lire le message ; « Secrets Cloudflare manquants » renvoie à
l'étape 3.

Ensuite, chaque envoi sur `main` met le site à jour tout seul. Comme avant, **regroupez les mises en ligne** (un envoi par
lot validé) : un nouvel envoi annule celui qui tourne encore.

## 5. Vérifier le site

Ouvrez **https://math-belgium.com** : l'accueil, un chapitre (par exemple https://math-belgium.com/4e/… depuis l'accueil),
la connexion professeur, la recherche. Une adresse qui se termine par « / » est redirigée vers la même sans « / ».

## 6. Supabase : autoriser la nouvelle adresse

Tableau de bord Supabase → **Authentication** → **URL Configuration** :

- **Site URL** : `https://math-belgium.com`
- **Redirect URLs** : **ajoutez** `https://math-belgium.com/**`. **Gardez** `https://math-belgium.vercel.app/**` (et
  `http://localhost:5173/**`) pendant la transition : un e-mail de confirmation déjà envoyé mène encore à l'ancienne adresse.

Sans cette étape, les liens des e-mails (confirmation d'inscription, mot de passe oublié) ramèneraient à l'ancienne
adresse.

## 7. (Facultatif) www.math-belgium.com → math-belgium.com

Dans Cloudflare, zone **math-belgium.com** :

1. **DNS** → **Records** → **Add record** : type **A**, nom **www**, adresse IPv4 **192.0.2.0**, **Proxied** (nuage
   orange) → **Save**. (Cette adresse n'est jamais jointe : Cloudflare répond avant, par la redirection ci-dessous.)
2. **Rules** → **Redirect Rules** → **Create rule** : « Wildcard pattern », URL de départ `https://www.*`, URL d'arrivée
   `https://${1}`, code **301**, cochez **Preserve query string** → **Deploy**.

## 8. Google Search Console

1. **Ajouter une propriété** → type **Domaine** → `math-belgium.com`. La vérification se fait par DNS : Cloudflare propose
   de l'ajouter tout seul (bouton de connexion à Cloudflare), sinon copiez l'enregistrement TXT proposé dans **DNS** →
   **Records**.
2. Envoyez le plan du site : `https://math-belgium.com/sitemap.xml`.
3. **Après** la mise en place de la page de transfert sur l'ancienne adresse (second envoi, voir plus bas) : dans
   l'ancienne propriété `math-belgium.vercel.app`, **Paramètres** → **Changement d'adresse** → nouvelle propriété
   `math-belgium.com`. Le fichier de vérification de l'ancienne propriété reste en place sur l'ancienne adresse.

## 9. AVANT la page de transfert : exporter les capsules vocales

Les capsules vocales de l'outil de l'administrateur (`/admin/capsules`) sont gardées **dans le navigateur, liées à
l'ancienne adresse**, et ne sont **pas transférées** (trop lourdes pour l'adresse de transfert). Sur l'appareil qui les a
enregistrées, ouvrez `https://math-belgium.vercel.app/admin/capsules` et téléchargez le .zip de chaque capsule à garder
**avant** le second envoi.

Même chose pour les **annotations de la projection** (gardées elles aussi dans la base du navigateur, pas transférées) :
celles qui ont été envoyées à votre compte reviennent après la reconnexion sur math-belgium.com ; ouvrez une fois, connecté,
chaque projection annotée sur l'ancienne adresse avant le second envoi pour qu'elle parte vers le compte.

## La page de transfert (second envoi, quand Cloudflare marche)

Une fois les étapes 1 à 6 faites et le site vérifié sur math-belgium.com, le second envoi remplace le site de l'ancienne
adresse par la page de transfert (`transfert-vercel/`, réglée par `vercel.json`) :

- une visite de `math-belgium.vercel.app/…` emporte, UNE fois par appareil, les données gardées dans ce navigateur vers
  la même page de `math-belgium.com` (jamais la session de connexion : le professeur se reconnecte une fois). Les données
  voyagent dans la partie `#…` de l'adresse, qui n'est jamais envoyée à un serveur ; une donnée déjà présente sur la
  nouvelle adresse n'est jamais écrasée ;
- les visites suivantes sont simplement redirigées (même page, même recherche, même `#…`) ;
- les robots d'indexation reçoivent une redirection permanente (301) vers la nouvelle adresse ;
- l'application installée sur l'écran d'accueil affiche « Le site a déménagé » : la réinstaller depuis la nouvelle
  adresse (menu du navigateur → Ajouter à l'écran d'accueil).

Vercel ne construit plus rien ensuite, sauf si `transfert-vercel/` ou `vercel.json` changent.
