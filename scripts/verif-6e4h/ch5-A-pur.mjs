// Lance les tests purs de 64gen57–62 (chantier GÉNÉRATEURS A, chapitre 5 « Probabilité ») : compile `ch5-A-pur.ts` avec esbuild (alias @src) puis l'exécute.
// Usage : node scripts/verif-6e4h/ch5-A-pur.mjs [N]
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '../..')
const sortie = join(mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'ch5-a-pur-')), 'ch5-a-pur.cjs')
execFileSync(join(RACINE, 'node_modules/.bin/esbuild'), [join(ICI, 'ch5-A-pur.ts'), '--bundle', '--platform=node', `--alias:@src=${join(RACINE, 'src')}`, '--define:import.meta.env.DEV=false', '--loader:.css=empty', `--outfile=${sortie}`, '--log-level=error'])
execFileSync('node', [sortie, process.argv[2] ?? '500', RACINE], { stdio: 'inherit' })
