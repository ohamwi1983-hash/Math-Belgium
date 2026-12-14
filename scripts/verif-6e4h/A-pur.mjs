// Lance les tests purs de 64gen1–8 (chantier GÉNÉRATEURS A) : compile `A-pur.ts` avec esbuild (alias @src) puis l'exécute.
// Usage : node scripts/verif-6e4h/A-pur.mjs [N]
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '../..')
const sortie = join(mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'a-pur-')), 'a-pur.cjs')
execFileSync(join(RACINE, 'node_modules/.bin/esbuild'), [join(ICI, 'A-pur.ts'), '--bundle', '--platform=node', `--alias:@src=${join(RACINE, 'src')}`, '--define:import.meta.env.DEV=false', '--loader:.css=empty', `--outfile=${sortie}`, '--log-level=error'])
execFileSync('node', [sortie, process.argv[2] ?? '500'], { stdio: 'inherit' })
