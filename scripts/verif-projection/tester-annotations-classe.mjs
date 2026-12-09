// Lance les tests purs des annotations par classe, de la synchronisation avec le compte, des cours projetés publiés et des
// séances de l'année publiées (09/12/2026, 0020) : `node scripts/verif-projection/tester-annotations-classe.mjs`.
// esbuild assemble `annotations-classe.test.ts` avec les modules du site dans un dossier temporaire (registre des
// générateurs remplacé par un registre vide, comme `tester-page-classe-eleve.mjs`), puis node l'exécute.
import { build } from 'esbuild'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ici = dirname(fileURLToPath(import.meta.url))
const dossier = await mkdtemp(join(tmpdir(), 'tests-annotations-classe-'))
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
    entryPoints: [join(ici, 'annotations-classe.test.ts')],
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
