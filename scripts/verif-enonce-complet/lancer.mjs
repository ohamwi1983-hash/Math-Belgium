// Lance chaque `*.test.ts` de ce dossier (esbuild → node) : mode « Énoncé complet » des générateurs (17/12/2026).
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const ici = dirname(fileURLToPath(import.meta.url))
const seul = process.argv[2]
for (const f of readdirSync(ici).filter((n) => n.endsWith('.test.ts') && (!seul || n.startsWith(seul))).sort()) {
  const sortie = join(tmpdir(), `verif-enonce-complet-${f.replace(/\.test\.ts$/, '')}.mjs`)
  await build({
    entryPoints: [join(ici, f)],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: sortie,
    loader: { '.css': 'empty' },
    // « ./calculatriceScientifique » (.ts) à côté de « CalculatriceScientifique.tsx » : le .ts d'abord.
    resolveExtensions: ['.ts', '.tsx', '.mjs', '.js', '.json'],
    logLevel: 'error',
    define: { 'import.meta.env': '{"DEV":false,"PROD":true,"MODE":"test"}' },
    // Ressources importées par Vite (`?url`, `?raw`, polices, images) : vides en test.
    plugins: [
      {
        name: 'ressources-vides',
        setup(b) {
          // Imports relatifs résolus à la CASSE EXACTE (« ./calculatriceScientifique » .ts et
          // « ./CalculatriceScientifique » .tsx dans le même dossier).
          b.onResolve({ filter: /^\.\.?\/[^?]*$/ }, (a) => {
            const cible = join(a.resolveDir, a.path)
            const dossier = dirname(cible)
            const nom = cible.slice(dossier.length + 1)
            let fichiers
            try {
              fichiers = readdirSync(dossier)
            } catch {
              return undefined
            }
            for (const ext of ['', '.ts', '.tsx', '.mjs', '.js', '.json']) if (fichiers.includes(nom + ext) && (ext !== '' || /\.\w+$/.test(nom))) return { path: join(dossier, nom + ext) }
            if (fichiers.includes(nom)) for (const ext of ['.ts', '.tsx', '.js']) if (readdirSync(join(dossier, nom)).includes(`index${ext}`)) return { path: join(dossier, nom, `index${ext}`) }
            return undefined
          })
          b.onResolve({ filter: /\?(url|raw|inline)$|\.(woff2?|png|jpe?g|svg|webp)$/ }, (a) => ({ path: a.path, namespace: 'vide' }))
          b.onLoad({ filter: /.*/, namespace: 'vide' }, () => ({ contents: 'export default ""', loader: 'js' }))
        },
      },
    ],
  })
  console.log(`— ${f}`)
  execFileSync('node', [sortie], { stdio: 'inherit' })
}
