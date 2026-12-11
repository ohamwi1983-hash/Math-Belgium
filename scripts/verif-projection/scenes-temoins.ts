// Scènes témoins du traceur 3D : un jeu de pages « Espace (3D) » SANS les outils du lot 3 (ombre, trois plans, deux droites,
// patron, tour), leurs scènes sérialisées (primitives arrondies). Sert à vérifier qu'une page d'avant se dessine à l'identique
// après un changement : lancé sur l'ancienne version (fichier témoin) puis sur la nouvelle (comparaison).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/scenes-temoins.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/temoins.mjs && node <tmp>/temoins.mjs <sortie.json>
import { writeFileSync } from 'node:fs'
import { nouvelEspace, nouveauPlanRegle, scene, SORTES_SOLIDES, dimsParDefaut } from '../../src/lib/projection/espace'
import type { Espace, ObjetEspace } from '../../src/lib/projection/espace'

const obj = (o: Partial<ObjetEspace> & Pick<ObjetEspace, 'id' | 'nom' | 'sorte' | 'def'>): ObjetEspace => ({ couleur: '#1d52a8', ...o }) as ObjetEspace
const pages: Espace[] = []
const base = nouvelEspace('t')
pages.push(base)
pages.push({ ...base, objets: [obj({ id: 'a', nom: 'A', sorte: 'point', def: { c: [2, 1, 3] } }), obj({ id: 'u', nom: 'u', sorte: 'vecteur', def: { c: [1, 2, -1] }, couleur: '#b23a3a' }), obj({ id: 'd', nom: 'd', sorte: 'droite', def: { point: 'A', dir: 'u' }, couleur: '#33434f' })] })
pages.push({ ...base, objets: [obj({ id: 'p1', nom: 'pi1', sorte: 'plan', def: { eq: [1, 1, 1, 3] }, couleur: '#d9822b' }), obj({ id: 'p2', nom: 'pi2', sorte: 'plan', def: { eq: [1, -2, 1, 3] }, couleur: '#3a78c2' }), obj({ id: 'p3', nom: 'pi3', sorte: 'plan', def: { eq: [0, 0, 1, 1] }, couleur: '#2f8a5f' })] })
pages.push({ ...base, objets: [obj({ id: 'p1', nom: 'pi1', sorte: 'plan', def: { eq: [1, 1, 1, 3] } }), obj({ id: 'd', nom: 'd', sorte: 'droite', def: { point: [0, 0, 0], dir: [1, 1, 1] } }), obj({ id: 'e', nom: 'e', sorte: 'droite', def: { point: [0, 3, 0], dir: [1, 0, 1] } })], masquees: [] })
for (const sorte of SORTES_SOLIDES) {
  const s: Espace = { ...base, solide: { sorte, dims: dimsParDefaut(sorte) }, axes: false }
  pages.push(s)
  pages.push({ ...s, section: nouveauPlanRegle(s, 'r'), nature: true })
  if (sorte === 'cube' || sorte === 'pave' || sorte === 'pyramide' || sorte === 'tetraedre' || sorte === 'prisme' || sorte === 'octaedre') {
    const noms = sorte === 'pyramide' ? ['S', 'A', 'B'] : ['A', 'B', 'C']
    pages.push({ ...s, objets: [obj({ id: 'i', nom: 'I', sorte: 'point', def: { milieu: [noms[0], noms[1]] } }), obj({ id: 'j', nom: 'J', sorte: 'point', def: { milieu: [noms[1], noms[2]] } }), obj({ id: 'k', nom: 'K', sorte: 'point', def: { arete: [noms[2], noms[0]], t: 0.3 } })], section: { noms: ['I', 'J', 'K'] }, nature: true })
    pages.push({ ...s, objets: [obj({ id: 'i', nom: 'I', sorte: 'point', def: { milieu: [noms[0], noms[1]] } }), obj({ id: 'j', nom: 'J', sorte: 'point', def: { milieu: [noms[1], noms[2]] } }), obj({ id: 'k', nom: 'K', sorte: 'point', def: { arete: [noms[2], noms[0]], t: 0.3 } })], section: { noms: ['I', 'J', 'K'] }, sectionMode: 'faces', sectionPas: 2, axes: true })
  }
}
pages.push({ ...base, surfaces: [{ id: 's', nom: 'f', saisie: 'x^2 - y^2', teinte: 'vif', domaine: [-3, 3, -3, 3] }] } as Espace)
pages.push({ ...base, surfaces: [{ id: 's', nom: 'S1', saisie: 'x^2 + y^2 + z^2 = 9', teinte: 'feu', domaine: [-4, 4, -4, 4], relation: true, domaineZ: [-4, 4] }] } as Espace)

const vues: [Parameters<typeof scene>[1], number, number, number][] = [
  ['cavaliere', 0, 0, 1],
  ['libre', 30, 20, 1],
  ['libre', -70, 35, 1.4],
  ['face', 0, 0, 1],
  ['dessus', 0, 0, 1],
  ['cote', 0, 0, 0.8],
]
const arrondir = (x: unknown): unknown => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : Array.isArray(x) ? x.map(arrondir) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, arrondir(v)])) : x)
const sortie: Record<string, unknown> = {}
pages.forEach((e, i) =>
  vues.forEach(([mode, theta, phi, zoom], j) => {
    const sc = scene(e, mode, { theta, phi, zoom }, { x: 240, y: 64, w: 1040, h: 540 }, { maintenant: 1_000_000, maillage: 20, maillageRelation: 12 })
    sortie[`${i}-${j}`] = arrondir({ prims: sc.prims, nature: sc.nature, natureDetail: sc.natureDetail ?? null, messageSection: sc.messageSection ?? null })
  }),
)
writeFileSync(process.argv[2] ?? 'temoins.json', JSON.stringify(sortie))
console.log(`${Object.keys(sortie).length} scènes écrites (${pages.length} pages × ${vues.length} vues).`)
