// Lance le contrôle « constante d'intégration k » de 64gen16–64gen27 (6e (4h)) : compile `ch2-constante-k.ts` avec esbuild
// (alias @src) puis l'exécute. Usage : node scripts/verif-6e4h/ch2-constante-k.mjs [N] [--contextes]
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '../..')
const sortie = join(mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'ch2-k-')), 'ch2-constante-k.cjs')
execFileSync(join(RACINE, 'node_modules/.bin/esbuild'), [join(ICI, 'ch2-constante-k.ts'), '--bundle', '--platform=node', `--alias:@src=${join(RACINE, 'src')}`, '--define:import.meta.env.DEV=false', '--loader:.css=empty', '--loader:.svg=text', `--outfile=${sortie}`, '--log-level=error'])
execFileSync('node', [sortie, ...process.argv.slice(2)], { stdio: 'inherit' })
