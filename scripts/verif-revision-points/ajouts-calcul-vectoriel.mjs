// Vérification de l'enrichissement SANS redécoupage du 4e « Calcul vectoriel » (17/12/2026).
//
//   node scripts/verif-revision-points/ajouts-calcul-vectoriel.mjs [commit-de-reference]   (défaut : 77311a24)
//
// Le chapitre d'avant est relu depuis git (copie temporaire `__ancien__calcul-vectoriel.ts`, retirée à la fin) et comparé
// au chapitre d'aujourd'hui : mêmes points (ids, ordre, champs d'en-tête), chaque point garde ses anciens blocs IDENTIQUES
// aux mêmes rangs (seuls des ajouts à la fin), mêmes cartes « Teste-toi » aux mêmes indices (ajouts à la fin seulement),
// intro, synthèse, formulaire et lexique inchangés. Aucun `anciensIds` / `origineBlocs` (rien n'est redécoupé).
import { execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'vite'

const REF = process.argv[2] ?? '77311a24'
const CHEMIN = 'src/content/chapters/4e/calcul-vectoriel.ts'
const COPIE = 'src/content/chapters/4e/__ancien__calcul-vectoriel.ts'

let ok = 0
let echecs = 0
const verifier = (cond, message) => {
  if (cond) ok++
  else {
    echecs++
    console.error(`✗ ${message}`)
  }
}
// JSON sans les fonctions (courbes) : les blocs sont des données. Les liens vers des chapitres redécoupés le 17/12/2026 sont
// ramenés à leur cible d'avant : « Géométrie analytique plane » (`#reperer` → `#vectorielle-parametriques`, point `directeur`)
// et « Équations et inéquations du second degré » (`#resoudre` → `#formule-discriminant`, par sens).
const versAvantEq = (v) =>
  v
    .replaceAll('4e/equations-inequations-second-degre#formule-discriminant', '4e/equations-inequations-second-degre#resoudre')
    .replaceAll('4e/geometrie-analytique-plane#vectorielle-parametriques', '4e/geometrie-analytique-plane#reperer')
const j = (x) => JSON.stringify(x, (k, v) => (typeof v === 'function' ? `fn:${v.toString()}` : typeof v === 'string' ? versAvantEq(v) : v))

writeFileSync(COPIE, execFileSync('git', ['show', `${REF}:${CHEMIN}`], { encoding: 'utf8', maxBuffer: 64 << 20 }))
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
try {
  const avant = (await vite.ssrLoadModule('/' + COPIE)).calculVectoriel
  const apres = (await vite.ssrLoadModule('/' + CHEMIN)).calculVectoriel

  for (const champ of Object.keys({ ...avant, ...apres })) {
    if (champ === 'sections') continue
    verifier(j(avant[champ]) === j(apres[champ]), `champ du chapitre « ${champ} » inchangé`)
  }
  verifier(j(avant.sections.map((s) => s.id)) === j(apres.sections.map((s) => s.id)), `mêmes ids de points dans le même ordre (${apres.sections.length})`)

  const ajouts = []
  for (const [i, sa] of avant.sections.entries()) {
    const sn = apres.sections[i]
    if (!sn) continue
    for (const champ of Object.keys({ ...sa, ...sn })) {
      if (champ === 'blocks' || champ === 'cartes') continue
      verifier(j(sa[champ]) === j(sn[champ]), `${sa.id} : champ « ${champ} » inchangé`)
    }
    verifier(!sn.anciensIds && !sn.origineBlocs && !sn.origineCartes, `${sa.id} : ni anciensIds ni origineBlocs ni origineCartes`)
    verifier(sn.blocks.length >= sa.blocks.length, `${sa.id} : aucun bloc retiré`)
    // Vidéos du professeur (playlist du 25/12/2026, une par point) : une vidéo d'avant remplacée À SA PLACE ; un point sans
    // vidéo reçoit la sienne À LA FIN (ajout, compté ci-dessous). L'introduction garde sa vidéo.
    const videoRemplacee = (b, n) => b.kind === 'video' && n?.kind === 'video' && /^[\w-]{11}$/.test(n.youtubeId ?? '')
    sa.blocks.forEach((b, r) => verifier(j(b) === j(sn.blocks[r]) || videoRemplacee(b, sn.blocks[r]), `${sa.id}:${r} (${b.kind}) identique au même rang`))
    if (sa.id !== 'revision') verifier(sn.blocks.filter((b) => b.kind === 'video').length === 1, `${sa.id} : une vidéo du professeur`)
    const ca = sa.cartes ?? []
    const cn = sn.cartes ?? []
    verifier(cn.length >= ca.length && cn.length <= 4, `${sa.id} : cartes gardées, 4 au plus (${ca.length} → ${cn.length})`)
    ca.forEach((c, k) => verifier(j(c) === j(cn[k]), `${sa.id}:${k} carte identique au même indice`))
    const nouveaux = sn.blocks.slice(sa.blocks.length)
    if (nouveaux.length || cn.length > ca.length)
      ajouts.push(`${sa.id} (point ${sn.number}) : +${nouveaux.length} bloc(s) [${nouveaux.map((b) => b.kind + (b.badge ? ` « ${b.badge} »` : b.label ? ` « ${b.label} »` : b.titre ? ` « ${b.titre} »` : b.kind === 'subheading' ? ` « ${b.text} »` : '')).join(', ')}], +${cn.length - ca.length} carte(s)`)
  }
  console.log('Ajouts :\n  ' + ajouts.join('\n  '))
} finally {
  await vite.close()
  rmSync(COPIE, { force: true })
}
console.log(`\n${ok} vérifications réussies, ${echecs} échec(s).`)
process.exit(echecs ? 1 : 0)
