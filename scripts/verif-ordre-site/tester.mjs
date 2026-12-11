// Lance les tests purs de « Mon ordre des chapitres » appliqué au site (11/12/2026) : `node scripts/verif-ordre-site/tester.mjs`.
// esbuild assemble `purs.test.ts` avec les modules du site, dans un dossier temporaire, puis node l'exécute.
// Le registre des générateurs (`src/entrainement/registry.ts`, imports dynamiques de toutes les applis) est remplacé par un
// registre vide : aucun test n'en dépend, et l'assembler tirerait plus de mille fichiers.
import { build } from 'esbuild'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ici = dirname(fileURLToPath(import.meta.url))
const dossier = await mkdtemp(join(tmpdir(), 'tests-ordre-site-'))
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
    entryPoints: [join(ici, 'purs.test.ts')],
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
