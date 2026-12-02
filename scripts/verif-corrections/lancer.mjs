// Lance logique.test.ts (esbuild → node).
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
const ici = dirname(fileURLToPath(import.meta.url))
const sortie = join(tmpdir(), 'verif-corrections-logique.mjs')
await build({ entryPoints: [join(ici, 'logique.test.ts')], bundle: true, platform: 'node', format: 'esm', outfile: sortie, loader: { '.css': 'empty' }, logLevel: 'error', alias: {} })
execFileSync('node', [sortie], { stdio: 'inherit' })
