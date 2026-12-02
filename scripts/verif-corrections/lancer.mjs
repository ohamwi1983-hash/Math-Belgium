// Lance chaque `*.test.ts` de ce dossier (esbuild → node) : logique.test.ts (socle), liste.test.ts (onglet de l'administration)…
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const ici = dirname(fileURLToPath(import.meta.url))
for (const f of readdirSync(ici).filter((n) => n.endsWith('.test.ts')).sort()) {
  const sortie = join(tmpdir(), `verif-corrections-${f.replace(/\.test\.ts$/, '')}.mjs`)
  await build({ entryPoints: [join(ici, f)], bundle: true, platform: 'node', format: 'esm', outfile: sortie, loader: { '.css': 'empty' }, logLevel: 'error', alias: {} })
  console.log(`— ${f}`)
  execFileSync('node', [sortie], { stdio: 'inherit' })
}
