/*
 * Documents papier réels du chantier GÉNÉRATEURS B 6e (4h), « Variables aléatoires et lois de probabilités », 64gen90–64gen97 (adaptation de
 * `ch6-B-documents.mjs`) : `ch7-B-documents-navigateur.ts` est empaqueté (esbuild, navigateur) et
 * exécuté dans une page du build de test servi en local (le pipeline lit les feuilles de style KaTeX de la page) ; il rend
 * évaluations (2 séries, interdite / autorisée), aménagées, corrigés, grilles, feuilles d'exercices. Chaque HTML est
 * ensuite ouvert à 680 px en impression (largeur utile A4) puis 820 et 1 280 px à l'écran : débordement horizontal (page ou élément qui sort du cadre), `.katex-error`, « $ ».
 *   node scripts/verif-6e4h/ch7-B-documents.mjs <build> <dossier de sortie>
 */
import { build } from 'esbuild'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { navigateur, serveur } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

const ici = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const SORTIE = process.argv[3]
mkdirSync(SORTIE, { recursive: true })
const paquet = join(SORTIE, 'ch7-B-documents-navigateur.js')
await build({
  entryPoints: [join(ici, 'ch7-B-documents-navigateur.ts')],
  bundle: true,
  platform: 'browser',
  format: 'iife',
  outfile: paquet,
  loader: { '.css': 'empty' },
  resolveExtensions: ['.ts', '.tsx', '.mjs', '.js', '.json'],
  logLevel: 'error',
  define: { 'import.meta.env': '{"DEV":false,"PROD":true,"MODE":"test","VITE_SUPABASE_URL":"https://faux.supabase.co","VITE_SUPABASE_ANON_KEY":"faux"}', 'process.env.NODE_ENV': '"production"' },
  plugins: [
    {
      name: 'ressources-vides',
      setup(b) {
        b.onResolve({ filter: /^\.\.?\/[^?]*$/ }, (a) => {
          const cible = join(a.resolveDir, a.path)
          const dossier = dirname(cible)
          const nom = cible.slice(dossier.length + 1)
          let fichiers
          try {
            fichiers = readdirSync(dossier)
          } catch {
            return undefined
          }
          for (const ext of ['', '.ts', '.tsx', '.mjs', '.js', '.json']) if (fichiers.includes(nom + ext) && (ext !== '' || /\.\w+$/.test(nom))) return { path: join(dossier, nom + ext) }
          if (fichiers.includes(nom)) for (const ext of ['.ts', '.tsx', '.js']) if (readdirSync(join(dossier, nom)).includes(`index${ext}`)) return { path: join(dossier, nom, `index${ext}`) }
          return undefined
        })
        b.onResolve({ filter: /\?(url|raw|inline)$|\.(woff2?|png|jpe?g|svg|webp)$/ }, (a) => ({ path: a.path, namespace: 'vide' }))
        b.onLoad({ filter: /.*/, namespace: 'vide' }, () => ({ contents: 'export default ""', loader: 'js' }))
      },
    },
  ],
})

const srv = await serveur(BUILD)
const b = await navigateur()
const page = await b.newPage()
const erreurs = []
page.on('pageerror', (e) => erreurs.push(String(e)))
await page.goto(`${commun.BASE}/entrainement/6e-4h/64gen90`, { waitUntil: 'networkidle' })
await page.addScriptTag({ content: readFileSync(paquet, 'utf8') })
const r = await page.evaluate(async () => await window.__genererDocs())
for (const l of r.journal) console.log(l)
for (const f of r.fichiers) writeFileSync(join(SORTIE, `${f.nom}.${f.ext}`), Buffer.from(f.base64, 'base64'))

let mesures = 0
const defauts = []
for (const f of r.fichiers.filter((x) => x.ext === 'html')) {
  // 680 px = largeur utile d'une page A4 (marges 1,5 cm) EN IMPRESSION ; 820 / 1 280 px = aperçu à l'écran (feuille A4 de 210 mm).
  for (const w of [680, 820, 1280]) {
    await page.emulateMedia({ media: w === 680 ? 'print' : 'screen' })
    await page.setViewportSize({ width: w, height: 1000 })
    await page.goto(pathToFileURL(join(SORTIE, `${f.nom}.html`)).href, { waitUntil: 'load' })
    await page.waitForTimeout(150)
    const m = await page.evaluate(() => {
      const largeur = document.documentElement.clientWidth
      const sorties = []
      for (const el of document.querySelectorAll('body *')) {
        const st = getComputedStyle(el)
        if (st.display === 'none' || st.position === 'fixed') continue
        // un élément rogné ou défilant par son parent ne compte pas : seul ce qui dépasse la page
        const rect = el.getBoundingClientRect()
        if (rect.width === 0) continue
        if (rect.right > largeur + 1) {
          let p = el.parentElement
          let cache = false
          while (p && p !== document.body) {
            const ps = getComputedStyle(p)
            if (/(hidden|auto|scroll|clip)/.test(ps.overflowX)) {
              cache = true
              break
            }
            p = p.parentElement
          }
          if (!cache) sorties.push(`${el.tagName}.${el.className?.baseVal ?? el.className} ${Math.round(rect.right)}`)
        }
      }
      return {
        sw: document.documentElement.scrollWidth,
        largeur,
        katex: document.querySelectorAll('.katex-error').length,
        dollar: document.body.innerText.includes('$'),
        sorties: sorties.slice(0, 3),
      }
    })
    mesures++
    if (m.sw > m.largeur + 1 || m.sorties.length || m.katex || m.dollar) defauts.push(`${f.nom} ${w}px ${JSON.stringify(m)}`)
  }
}
await b.close()
srv.close()
console.log(`${r.fichiers.length} fichiers (${r.fichiers.filter((x) => x.ext === 'html').length} HTML), ${mesures} mesures de largeur ; ${defauts.length} défaut(s) ; ${erreurs.length} erreur(s) de page`)
for (const d of [...defauts, ...erreurs].slice(0, 40)) console.log(' - ' + d)
process.exit(defauts.length || erreurs.length || r.echecs ? 1 : 0)
