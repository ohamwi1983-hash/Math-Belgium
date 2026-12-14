// Lance les tests purs de 64gen43–48 (chantier GÉNÉRATEURS A, chapitre 4 « Géométrie analytique de l'espace ») : compile `ch4-A-pur.ts` avec esbuild (alias @src) puis l'exécute.
// Usage : node scripts/verif-6e4h/ch4-A-pur.mjs [N] [filtre]
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '../..')
const sortie = join(mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'ch4-a-pur-')), 'ch4-a-pur.cjs')
execFileSync(join(RACINE, 'node_modules/.bin/esbuild'), [join(ICI, 'ch4-A-pur.ts'), '--bundle', '--platform=node', `--alias:@src=${join(RACINE, 'src')}`, '--define:import.meta.env.DEV=false', '--loader:.css=empty', `--outfile=${sortie}`, '--log-level=error'])
execFileSync('node', [sortie, ...process.argv.slice(2)], { stdio: 'inherit' })
