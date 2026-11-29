// Lance les tests purs de « Je n'ai pas compris ce point » : `node scripts/tester-pas-compris.mjs`.
// esbuild assemble `scripts/tests-pas-compris.ts` avec les modules du site (imports sans extension, contenu des
// chapitres), dans un dossier temporaire, puis node l'exécute. Aucun navigateur.
import { build } from 'esbuild'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ici = dirname(fileURLToPath(import.meta.url))
const dossier = await mkdtemp(join(tmpdir(), 'tests-pas-compris-'))
const sortie = join(dossier, 'tests.mjs')
try {
  await build({
    entryPoints: [join(ici, 'tests-pas-compris.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: sortie,
    jsx: 'automatic',
    loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff2': 'empty' },
    logLevel: 'error',
    banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
  })
  await import(pathToFileURL(sortie).href)
} finally {
  await rm(dossier, { recursive: true, force: true })
}
