// Lance les tests purs de « Ma préparation » (26/12/2026) : `node scripts/verif-projection/tester-preparation.mjs`.
// Clés (aucune collision), couches (fusion, séparation, jumeaux), magasin (« J'écris dans », gomme ⁄ annuler par couche), export.
// esbuild assemble `preparation.test.ts` avec les modules du site dans un dossier temporaire (registre des
// générateurs remplacé par un registre vide, comme `tester-page-classe-eleve.mjs`), puis node l'exécute.
import { build } from 'esbuild'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ici = dirname(fileURLToPath(import.meta.url))
const dossier = await mkdtemp(join(tmpdir(), 'tests-preparation-'))
const sortie = join(dossier, 'tests.mjs')
const registreVide = {
  name: 'registre-vide',
  setup(b) {
    b.onResolve({ filter: /(^|\/)registry$/ }, (a) => (a.importer.includes('/src/') ? { path: 'registre-vide', namespace: 'vide' } : undefined))
    b.onLoad({ filter: /.*/, namespace: 'vide' }, () => ({ contents: 'export const ENTRAINEMENT_REGISTRY = {}; export const LEVEL_LABELS = {};', loader: 'js' }))
  },
}
try {
  await build({
    entryPoints: [join(ici, 'preparation.test.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: sortie,
    jsx: 'automatic',
    loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff2': 'empty', '.jpg': 'empty' },
    plugins: [registreVide],
    logLevel: 'error',
    banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
  })
  await import(pathToFileURL(sortie).href)
} finally {
  await rm(dossier, { recursive: true, force: true })
}
