// Adresse publique du site pour les scripts Node (sitemap, vérifications, captures du guide).
// Copie de `src/lib/adresseSite.ts` (source de l'application) : `scripts/verifier-adresse-site.mjs` vérifie au build
// que les deux disent la même chose.

/** Adresse du site, sans « / » final. */
export const ADRESSE_SITE = 'https://math-belgium.com'

/** Nom de domaine seul. */
export const DOMAINE_SITE = 'math-belgium.com'

/** Ancienne adresse (Vercel), devenue une page de transfert (`transfert-vercel/`). */
export const ANCIENNE_ADRESSE = 'https://math-belgium.vercel.app'
