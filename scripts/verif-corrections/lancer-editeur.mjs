// Lance editeur.essai.ts (esbuild → node) : modèle de l'éditeur du mode correction et compteur de lisibilité.
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const ici = dirname(fileURLToPath(import.meta.url))
const sortie = join(tmpdir(), 'verif-corrections-editeur.mjs')
// `?raw` (Vite) : le fichier tel quel, en chaîne.
const brut = {
  name: 'raw',
  setup(b) {
    b.onResolve({ filter: /\?raw$/ }, (a) => ({ path: join(a.resolveDir, a.path.replace(/\?raw$/, '')), namespace: 'raw' }))
    b.onLoad({ filter: /.*/, namespace: 'raw' }, (a) => ({ contents: `export default ${JSON.stringify(readFileSync(a.path, 'utf8'))}`, loader: 'js' }))
  },
}
await build({ entryPoints: [join(ici, 'editeur.essai.ts')], bundle: true, platform: 'node', format: 'esm', outfile: sortie, loader: { '.css': 'empty' }, logLevel: 'error', plugins: [brut] })
execFileSync('node', [sortie], { stdio: 'inherit' })
