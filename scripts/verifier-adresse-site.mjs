// Contrôle bloquant du build (13/12/2026, migration de Vercel vers Cloudflare) : l'adresse du site est écrite à UN
// seul endroit.
//
// 1. `src/lib/adresseSite.ts` (application) et `scripts/adresse-site.mjs` (scripts Node) disent la même chose ;
// 2. plus aucune ancienne adresse (`math-belgium.vercel.app`) dans `src/` hors `adresseSite.ts` ;
// 3. `public/robots.txt` annonce le sitemap à la bonne adresse ;
// 4. le script de réception des données d'`index.html` n'accepte que l'ancienne adresse (même valeur) ;
// 5. page de transfert (`transfert-vercel/`, si elle existe) : elle envoie vers l'adresse du site, et seulement là.
//
// Usage : node scripts/verifier-adresse-site.mjs   (lancé par `npm run build`).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as scripts from './adresse-site.mjs'

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..')
const erreurs = []
const lire = (chemin) => readFileSync(join(RACINE, chemin), 'utf8')

// 1. Les deux sources disent la même chose.
const source = lire('src/lib/adresseSite.ts')
for (const nom of ['ADRESSE_SITE', 'DOMAINE_SITE', 'ANCIENNE_ADRESSE']) {
  const m = source.match(new RegExp(`export const ${nom} = '([^']+)'`))
  if (!m) erreurs.push(`src/lib/adresseSite.ts : ${nom} introuvable (forme attendue : export const ${nom} = '…')`)
  else if (m[1] !== scripts[nom]) erreurs.push(`${nom} : '${m[1]}' dans src/lib/adresseSite.ts, '${scripts[nom]}' dans scripts/adresse-site.mjs`)
}
if (`https://${scripts.DOMAINE_SITE}` !== scripts.ADRESSE_SITE) erreurs.push(`DOMAINE_SITE (${scripts.DOMAINE_SITE}) ne correspond pas à ADRESSE_SITE (${scripts.ADRESSE_SITE})`)
if (scripts.ADRESSE_SITE.endsWith('/') || scripts.ANCIENNE_ADRESSE.endsWith('/')) erreurs.push('adresses à écrire sans « / » final')

// 2. Aucune ancienne adresse ailleurs dans `src/`.
const ancienDomaine = scripts.ANCIENNE_ADRESSE.replace(/^https:\/\//, '')
function parcourir(dossier) {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom)
    if (statSync(chemin).isDirectory()) parcourir(chemin)
    else if (/\.(ts|tsx|js|mjs|css|json|html)$/.test(nom)) {
      const rel = relative(RACINE, chemin).split('\\').join('/')
      if (rel === 'src/lib/adresseSite.ts') continue
      const lignes = readFileSync(chemin, 'utf8').split('\n')
      lignes.forEach((l, i) => {
        if (l.includes(ancienDomaine)) erreurs.push(`${rel}:${i + 1} : ancienne adresse « ${ancienDomaine} » — utiliser src/lib/adresseSite.ts`)
      })
    }
  }
}
parcourir(join(RACINE, 'src'))

// 3. robots.txt.
const robots = lire('public/robots.txt')
if (!robots.includes(`Sitemap: ${scripts.ADRESSE_SITE}/sitemap.xml`)) erreurs.push(`public/robots.txt : la ligne « Sitemap: ${scripts.ADRESSE_SITE}/sitemap.xml » manque`)
if (robots.includes(ancienDomaine)) erreurs.push('public/robots.txt : ancienne adresse')

// 4. Réception des données (index.html) : origine admise = ANCIENNE_ADRESSE.
const index = lire('index.html')
const reception = index.match(/var ANCIENNE = '([^']+)'/)
if (!reception) erreurs.push("index.html : script de réception des données introuvable (var ANCIENNE = '…')")
else if (reception[1] !== scripts.ANCIENNE_ADRESSE) erreurs.push(`index.html : la réception accepte '${reception[1]}', l'ancienne adresse est '${scripts.ANCIENNE_ADRESSE}'`)

// 5. Page de transfert de l'ancienne adresse.
if (existsSync(join(RACINE, 'transfert-vercel/index.html'))) {
  const transfert = lire('transfert-vercel/index.html')
  const cible = transfert.match(/var NOUVELLE = '([^']+)'/)
  if (!cible) erreurs.push("transfert-vercel/index.html : adresse de destination introuvable (var NOUVELLE = '…')")
  else if (cible[1] !== scripts.ADRESSE_SITE) erreurs.push(`transfert-vercel/index.html : envoie vers '${cible[1]}', l'adresse du site est '${scripts.ADRESSE_SITE}'`)
}

if (erreurs.length) {
  console.error(`✗ Adresse du site : ${erreurs.length} problème(s)`)
  for (const e of erreurs) console.error(`  - ${e}`)
  process.exit(1)
}
console.log(`Adresse du site : ${scripts.ADRESSE_SITE} (une seule source, aucune ancienne adresse dans src/)`)
