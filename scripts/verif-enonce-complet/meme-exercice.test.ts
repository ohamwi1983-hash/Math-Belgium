/*
 * Tests purs de « même exercice » en basculant « Pas à pas ⁄ Énoncé complet » (18/12/2026) :
 * `node scripts/verif-enonce-complet/lancer.mjs meme-exercice`.
 * 1. Règle d'or : `genererAvecCode` rend toujours la même instance qu'un rejeu direct sous `avecGraine` (rien de filtré,
 *    la note de l'exercice affiché ne change rien au tirage).
 * 2. Tirage neuf (`tirerSansCasParticulier`, avec ou sans profil) : toujours sous une graine notée ; rejouer cette graine
 *    redonne l'instance (même empreinte).
 * 3. Pour CHAQUE adaptateur (générateur à interrupteur) : 3 tirages neufs « Énoncé complet » (libres) + 1 par variante du
 *    catalogue (au plus 6) → l'exercice noté (graine, variante, indice) rejoué par le code de reprise donne la même empreinte
 *    (c'est ce que fait « Énoncé complet » → « Pas à pas » → « Énoncé complet »).
 * 4. Cycle de la reprise : tour, oubli (« Nouvel exercice »), autre générateur, empreinte différente refusée.
 */
import { EVALUATION_ADAPTER_REGISTRY } from '../../src/lib/evaluationAdapterRegistry'
import { tirerInstance } from '../../src/lib/enonceComplet'
import { avecGraine, genererAvecCode, lireCodeDepuisUrl } from '../../src/entrainement/export/codeExercice'
import { tirerSansCasParticulier, casParticulierFacultatif } from '../../src/entrainement/export/casParticulierFacultatif'
import { construireAvecVarianteId as construireOmbre, genererExerciceOmbreSoleil, varianteLibreAppliOmbreSoleil } from '../../src/entrainement/4e/generateurs/ombreSoleil'
import { construireAvecVariante as construireParallelisme, genererExerciceDemontrerParallelisme, varianteLibreAppliDemontrerParallelisme } from '../../src/entrainement/4e/generateurs/demontrerParallelisme'
import { profilDemontrerParallelisme } from '../../src/entrainement/4e/generateurs/demontrerParallelisme/profil'
import { varianteLibre56gen54, variante56gen54 } from '../../src/entrainement/5e-6h/App56gen54'
import { genererExerciceComposerFonctions } from '../../src/entrainement/5e-6h/generateurs56/composerFonctions'
import {
  codeDeReprise,
  controlerReprise,
  exerciceAffiche,
  marquerTour,
  oublierExerciceAffiche,
  preparerReprise,
  preciserVarianteIndex,
  repriseDuTour,
  repriseUtilisee,
  signatureInstance,
} from '../../src/entrainement/export/exerciceAffiche'

let ok = 0
const echecs: string[] = []
function verifier(cond: unknown, quoi: string) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    if (echecs.length < 40) console.log(`  ✗ ${quoi}`)
  }
}

// Page d'un générateur simulée (la note n'est prise que sur `/entrainement/<chantier>/<id>`).
const g = globalThis as unknown as { location?: { pathname: string; search: string }; window?: unknown }
function page(id: string) {
  g.location = { pathname: `/entrainement/4e/${id}`, search: '' }
  g.window = { location: g.location }
}

// ---------------------------------------------------------------- 1. empreinte
verifier(signatureInstance({ a: 1, b: [1, 2] }) === signatureInstance({ a: 1, b: [1, 2] }), 'empreinte stable')
verifier(signatureInstance({ a: 1 }) !== signatureInstance({ a: 2 }), 'empreinte différente')
verifier(signatureInstance({ f: (x: number) => x + 1 }) !== signatureInstance({ f: (x: number) => x + 2 }), 'fonctions par leur source')
verifier(signatureInstance({ n: NaN, i: Infinity, u: undefined }) !== null, 'nombres non finis et undefined')
const cycle: Record<string, unknown> = { a: 1 }
cycle.moi = cycle
verifier(signatureInstance(cycle) !== null, 'référence circulaire')

// ---------------------------------------------------------------- 2. tirages neufs et règle d'or
page('gen0')
marquerTour('gen0|0')
const tirage = () => ({ x: Math.floor(Math.random() * 1000), y: Math.random() })
for (let i = 0; i < 20; i++) {
  const x = tirerSansCasParticulier(undefined, tirage)
  const e = exerciceAffiche('gen0')
  verifier(e && signatureInstance(avecGraine(e.graine, tirage)) === signatureInstance(x), `sans profil : graine notée rejouée (${i})`)
  const cas = casParticulierFacultatif<{ x: number; y: number }>('gen0', (v) => ({ casParticulier: v.x < 500 ? 'petit' : null }))
  const y = tirerSansCasParticulier(cas, tirage, 'v1')
  const f = exerciceAffiche('gen0')
  verifier(f && f.varianteId === 'v1' && signatureInstance(avecGraine(f.graine, tirage)) === signatureInstance(y) && y.x >= 500, `avec profil : graine de l'instance RETENUE (${i})`)
  const code = { graine: 1 + i * 7919, varianteIndex: null }
  verifier(signatureInstance(genererAvecCode(code, undefined, tirage, undefined)) === signatureInstance(avecGraine(code.graine, tirage)), `règle d'or : rejeu d'un code inchangé (${i})`)
}
verifier(exerciceAffiche('autre') === null, 'exercice d’un autre générateur jamais rendu')
marquerTour('gen0|1')
verifier(exerciceAffiche('gen0') === null, 'exercice d’un tour précédent jamais rendu')

// ---------------------------------------------------------------- 3. chaque adaptateur : E → P → E
let adaptateurs = 0
let reprises = 0
const ecarts: string[] = []
for (const [id, a] of Object.entries(EVALUATION_ADAPTER_REGISTRY)) {
  adaptateurs++
  page(id)
  const variantes = (a.genererInstanceAvecVariante ? (a.catalogueVariantes ?? []).filter((v) => !v.retiree) : []).slice(0, 6)
  const essais: (string | null)[] = [null, null, null, ...variantes.map((v) => v.id)]
  for (const [k, v] of essais.entries()) {
    const tour = `${id}|${k * 2}`
    marquerTour(tour)
    let instance: never
    try {
      instance = tirerInstance(id, a, v)
    } catch {
      continue // déjà compté par purs.test.ts
    }
    const i = v === null ? null : (a.catalogueVariantes ?? []).findIndex((c) => c.id === v)
    preciserVarianteIndex(i)
    const note = exerciceAffiche(id)
    if (!note || note.signature !== signatureInstance(instance)) {
      ecarts.push(`${id} ${v ?? 'libre'} : exercice non noté`)
      continue
    }
    // Bascule : le tour suivant reprend l'exercice ; « Pas à pas » le relit par `lireCodeDepuisUrl` (chemin du QR).
    preparerReprise(`${id}|${k * 2 + 1}`, note)
    marquerTour(`${id}|${k * 2 + 1}`)
    const code = lireCodeDepuisUrl()
    if (!code) {
      ecarts.push(`${id} ${v ?? 'libre'} : pas de code de reprise`)
      continue
    }
    const rejoue = genererAvecCode(code, a.catalogueVariantes, () => a.genererInstance(), a.genererInstanceAvecVariante ? (x) => a.genererInstanceAvecVariante!(x) : undefined)
    if (signatureInstance(rejoue) === note.signature && repriseUtilisee()) reprises++
    else ecarts.push(`${id} ${v ?? 'libre'} : rejeu différent`)
  }
}
verifier(ecarts.length === 0, `adaptateurs : ${ecarts.length} écarts (${ecarts.slice(0, 6).join(' ; ')})`)
console.log(`  ${adaptateurs} adaptateurs, ${reprises} reprises rejouées à l'identique`)

// ---------------------------------------------------------------- 4. cycle de la reprise
page('gen1')
marquerTour('gen1|0')
tirerSansCasParticulier(undefined, tirage)
const affiche = exerciceAffiche('gen1')!
preparerReprise('gen1|1', affiche)
verifier(repriseDuTour() === null, 'reprise inactive avant le tour suivant')
marquerTour('gen1|1')
verifier(repriseDuTour()?.graine === affiche.graine, 'reprise active au tour suivant')
verifier(codeDeReprise() === null, 'sans indice de variante connu : pas de code pour les écrans')
preparerReprise('gen1|1', { ...affiche, varianteIndex: null })
verifier(codeDeReprise()?.graine === affiche.graine, 'tirage libre : code de reprise')
preparerReprise('gen1|1', { ...affiche, varianteId: 'v', varianteIndex: null })
verifier(codeDeReprise() === null, 'variante d’indice inconnu : pas de code')
preparerReprise('gen1|1', { ...affiche, varianteIndex: null })
verifier(!controlerReprise({ autre: true }) && !repriseUtilisee(), 'empreinte différente : reprise refusée')
preparerReprise('gen1|1', { ...affiche, varianteIndex: null })
oublierExerciceAffiche()
verifier(repriseDuTour() === null && exerciceAffiche('gen1') === null, '« Nouvel exercice » : exercice et reprise oubliés')
marquerTour('gen1|2')
preparerReprise('gen1|3', null)
marquerTour('gen1|3')
verifier(repriseDuTour() === null, 'rien à reprendre : aucune reprise')

// ---------------------------------------------------------------- 5. P → E des tirages libres « variante d'abord »
// gen41, gen103, 56gen54 tirent, en « Pas à pas », des variantes que le tirage libre de l'adaptateur ne tire pas : la
// variante est tirée d'abord et notée avec la graine ; « Énoncé complet » rejoue (graine, indice de la variante dans SON
// catalogue) — même empreinte attendue, pour chaque tirage, et loi des variantes inchangée.
{
  const cas: { id: string; libre: () => string | null; variante: (v: string) => unknown; adapt: () => unknown; profil?: unknown; part: [string[], number] }[] = [
    { id: 'gen41', libre: varianteLibreAppliOmbreSoleil, variante: (v) => construireOmbre(v as never), adapt: genererExerciceOmbreSoleil, part: [['solidePose'], 1 / 4] },
    { id: 'gen103', libre: varianteLibreAppliDemontrerParallelisme, variante: construireParallelisme, adapt: genererExerciceDemontrerParallelisme, profil: casParticulierFacultatif('gen103', profilDemontrerParallelisme), part: [['alignes'], 1 / 3] },
    { id: '56gen54', libre: varianteLibre56gen54, variante: variante56gen54, adapt: genererExerciceComposerFonctions, part: [[], 1 / 3] },
  ]
  for (const c of cas) {
    const a = (EVALUATION_ADAPTER_REGISTRY as Record<string, { catalogueVariantes?: { id: string }[]; genererInstance: () => unknown; genererInstanceAvecVariante?: (id: string) => unknown }>)[c.id]!
    page(c.id)
    marquerTour(`${c.id}|0`)
    let memes = 0
    let ajoutees = 0
    const N = 300
    for (let i = 0; i < N; i++) {
      const v = c.libre()
      const x = v !== null ? tirerSansCasParticulier(c.profil as never, () => c.variante(v), v) : tirerSansCasParticulier(c.profil as never, c.adapt)
      if (v !== null) ajoutees++
      const e = exerciceAffiche(c.id)!
      const idx = e.varianteId === null ? null : (a.catalogueVariantes ?? []).findIndex((w) => w.id === e.varianteId)
      if (idx === -1) continue
      const rejoue = genererAvecCode({ graine: e.graine, varianteIndex: idx }, a.catalogueVariantes, () => a.genererInstance(), a.genererInstanceAvecVariante ? (id) => a.genererInstanceAvecVariante!(id) : undefined)
      if (signatureInstance(rejoue) === signatureInstance(x)) memes++
    }
    verifier(memes === N, `${c.id} : Pas à pas → Énoncé complet, ${memes} / ${N} rejoués à l'identique`)
    const p = ajoutees / N
    verifier(Math.abs(p - c.part[1]) < 0.09, `${c.id} : variantes ajoutées ${(p * 100).toFixed(0)} % (attendu ≈ ${(c.part[1] * 100).toFixed(0)} %)`)
    console.log(`  ${c.id} : ${memes} / ${N} rejoués, variantes ajoutées ${(p * 100).toFixed(0)} %`)
  }
}

console.log(`\nMême exercice : ${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
