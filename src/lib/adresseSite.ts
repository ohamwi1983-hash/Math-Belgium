// Adresse publique du site — SOURCE UNIQUE côté application (13/12/2026, migration de Vercel vers Cloudflare).
//
// Toute adresse absolue du site (canonique, `og:url`, JSON-LD, liens copiés dans l'agenda, QR codes, pieds des fiches,
// liens imprimés sur les évaluations…) se construit à partir d'ici, jamais d'une chaîne recopiée dans un fichier.
// Équivalent pour les scripts Node (sitemap, vérifications) : `scripts/adresse-site.mjs` — les deux sont comparés au
// build par `scripts/verifier-adresse-site.mjs` (qui refuse aussi toute ancienne adresse ailleurs dans `src/`).

/** Adresse du site, sans « / » final. */
export const ADRESSE_SITE = 'https://math-belgium.com'

/** Nom de domaine seul (pieds de page, texte lisible : « math-belgium.com — … »). */
export const DOMAINE_SITE = 'math-belgium.com'

/** Ancienne adresse (Vercel), devenue une page de transfert : seule origine admise pour recevoir les données
 * locales d'un appareil (script en ligne d'`index.html`, `#mb-transfert=`). */
export const ANCIENNE_ADRESSE = 'https://math-belgium.vercel.app'
