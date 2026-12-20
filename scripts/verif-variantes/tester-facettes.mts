/*
 * Tests PURS du découpeur des libellés de variantes (`src/entrainement/components/facettesVariantes.ts`, 17/12/2026).
 * NON importé par l'application.
 *
 * Usage : node --experimental-strip-types scripts/verif-variantes/tester-facettes.mts [libelles.json]
 *
 * Sans argument : cas écrits à la main. Avec le relevé de `extraire-libelles.mjs` : en plus, TOUS les libellés réels du
 * site (aucun plantage, chaque variante atteignable par une combinaison de pastilles, chaque combinaison possible
 * non grisée, ids compatibles cohérents) et les chiffres du découpage (deux rangées / une rangée / repli).
 */
import { readFileSync } from 'node:fs'
import {
  choixValide,
  choixVide,
  facettesDe,
  idsCompatibles,
  libelleHasard,
  resumeChoix,
  sansLettre,
  separerPrecision,
  tirerId,
  valeurPossible,
  type Facettes,
  type OptionVariante,
  majusculeInitiale,
} from '../../src/entrainement/components/facettesVariantes.ts'

let ok = 0
const echecs: string[] = []
function verifier(c: boolean, quoi: string) {
  if (c) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}
const egal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/* 1. Morceaux. */
verifier(sansLettre("A · Hauteur d'un jet d'eau") === "Hauteur d'un jet d'eau", 'lettre « A · » retirée')
verifier(sansLettre('B2 · Deux nombres') === 'Deux nombres', 'lettre « B2 · » retirée')
verifier(sansLettre('D — Coefficients depuis une racine donnée') === 'Coefficients depuis une racine donnée', 'lettre « D — » retirée')
verifier(sansLettre('Famille A — coût degré 2') === 'coût degré 2', '« Famille A — » retiré')
verifier(sansLettre('Exponentielle — A — Même base') === 'Exponentielle — Même base', 'lettre seule entre deux « — » retirée')
verifier(sansLettre('1a. Règle de base — sans trig') === 'Règle de base — sans trig', 'numéro « 1a. » retiré')
verifier(sansLettre('A. Dérivée d\'un produit simple') === 'Dérivée d\'un produit simple', 'lettre « A. » retirée')
verifier(sansLettre('C(a). Marges, aire totale fixée') === 'Marges, aire totale fixée', 'lettre « C(a). » retirée')
verifier(sansLettre('P(A ∩ B) donnée — Cartes') === 'P(A ∩ B) donnée — Cartes', '« P(A ∩ B) » gardé')
for (const [a, b] of [['asymptote oblique', 'Asymptote oblique'], ['à la calculatrice', 'À la calculatrice'], ['exercice « À la limite ? »', 'Exercice « À la limite ? »'], ['k constant', 'k constant'], ['ln(x)/x : bénéfice moyen', 'ln(x)/x : bénéfice moyen'], ['sin α = k', 'sin α = k'], ['ax + b + c/(x − p)', 'ax + b + c/(x − p)'], ['f∘g seul', 'f∘g seul'], ['ch donné, trouver sh', 'ch donné, trouver sh'], ['x² + p', 'x² + p'], ['pH', 'pH'], ['Équation', 'Équation']] as const)
  verifier(majusculeInitiale(a) === b, `majuscule : « ${a} » → « ${b} »`)
verifier(sansLettre('1 exclusion, AV simple') === '1 exclusion, AV simple', '« 1 exclusion » gardé')
verifier(sansLettre('A avancé — point anguleux') === 'A avancé — point anguleux', '« A avancé » gardé (pas une lettre seule)')
verifier(sansLettre('Aire du triangle') === 'Aire du triangle', 'mot commençant par une majuscule gardé')
verifier(egal(separerPrecision('Équation (seuil ponctuel)'), { texte: 'Équation', precision: 'seuil ponctuel' }), 'précision finale mise à part')
verifier(egal(separerPrecision('Image f(x)'), { texte: 'Image f(x)', precision: null }), '« f(x) » n’est pas une précision')
verifier(egal(separerPrecision('Produit x·(aˣ − 1)'), { texte: 'Produit x·(aˣ − 1)', precision: null }), '« x·(aˣ − 1) » n’est pas une précision')
verifier(egal(separerPrecision('Somme (a (b))'), { texte: 'Somme', precision: 'a (b)' }), 'parenthèses imbriquées')
verifier(egal(separerPrecision('(seul)'), { texte: '(seul)', precision: null }), 'parenthèse seule gardée')

/* 2. Deux axes (maquette). */
const maquette: OptionVariante[] = [
  { id: 'jet::eq', label: "A · Hauteur d'un jet d'eau (fonction donnée) — Équation (seuil ponctuel)" },
  { id: 'jet::ineq', label: "A · Hauteur d'un jet d'eau (fonction donnée) — Inéquation (intervalle)" },
  { id: 'nb::eq', label: 'B · Deux nombres — Équation (seuil ponctuel)' },
  { id: 'enclos::eq', label: 'C · Enclos contre un mur — Équation (seuil ponctuel)' },
  { id: 'enclos::ineq', label: 'C · Enclos contre un mur — Inéquation (intervalle)' },
]
const f = facettesDe(maquette)
verifier(!f.repli && f.axes.length === 2, 'maquette : deux rangées')
verifier(egal(f.axes.map((a) => a.nom), ['situation', 'cherche']), 'situation puis ce qu’on cherche')
verifier(f.axes[0].valeurs.length === 3 && f.axes[1].valeurs.length === 2, '3 situations, 2 « ce qu’on cherche »')
verifier(f.axes[0].valeurs[0].texte === "Hauteur d'un jet d'eau" && f.axes[0].valeurs[0].precision === 'fonction donnée', 'texte et précision')
verifier(libelleHasard(f.axes[1]) === 'Les deux' && libelleHasard(f.axes[0]) === 'Au hasard', '« Les deux » pour deux valeurs')
const deuxNombres = f.axes[0].valeurs[1].cle
const inequation = f.axes[1].valeurs[1].cle
verifier(!valeurPossible(f, 1, inequation, [deuxNombres, null]), 'combinaison absente grisée (deux nombres × inéquation)')
verifier(!valeurPossible(f, 0, deuxNombres, [null, inequation]), 'et dans l’autre sens')
verifier(valeurPossible(f, 0, deuxNombres, [null, null]), 'au hasard sur l’autre axe : possible')
verifier(egal(idsCompatibles(f, [null, inequation]), ['jet::ineq', 'enclos::ineq']), '« Au hasard » × inéquation = les deux inéquations')
verifier(egal(idsCompatibles(f, choixVide(f)), maquette.map((o) => o.id)), 'tout au hasard = toutes')
verifier(resumeChoix(f, [f.axes[0].valeurs[0].cle, f.axes[1].valeurs[0].cle]) === "Hauteur d'un jet d'eau · Équation", 'résumé de la pastille')
verifier(resumeChoix(f, choixVide(f)) === 'Au hasard', 'résumé au hasard')
verifier(tirerId(f, [null, inequation], () => 0.99) === 'enclos::ineq' && tirerId(f, [null, inequation], () => 0) === 'jet::ineq', 'tirage parmi les compatibles')
verifier(choixValide(f, [deuxNombres, inequation]) === null, 'choix gardé impossible : oublié')
verifier(choixValide(f, ['inconnu', null]) === null, 'choix gardé inconnu : oublié')
verifier(egal(choixValide(f, [deuxNombres, null]), [deuxNombres, null]), 'choix gardé valide : relu')
verifier(choixValide(f, [null]) === null, 'choix gardé de mauvaise longueur : oublié')

/* 3. Un axe, côté constant, repli. */
const unAxe = facettesDe([
  { id: 'a', label: 'A · Factorisation' },
  { id: 'b', label: 'B · Forme canonique' },
])
verifier(!unAxe.repli && unAxe.axes.length === 1 && unAxe.axes[0].nom === 'type', 'sans « — » : une rangée')
verifier(egal(unAxe.axes[0].valeurs.map((v) => v.texte), ['Factorisation', 'Forme canonique']), 'lettres retirées')
const constant = facettesDe([
  { id: 'a', label: 'A · Jet d’eau — Équation' },
  { id: 'b', label: 'B · Jet d’eau — Inéquation' },
])
verifier(constant.axes.length === 1 && constant.axes[0].nom === 'cherche', 'situation constante : une rangée « ce qu’on cherche »')
const melange = facettesDe([
  { id: 'a', label: 'A · Jet — Équation' },
  { id: 'b', label: 'B · Deux nombres' },
])
verifier(melange.repli && melange.axes[0].valeurs.length === 2, 'libellés mélangés : repli')
const trois = facettesDe([
  { id: 'a', label: 'Un — b — c' },
  { id: 'b', label: 'Un — b — d' },
])
verifier(trois.repli, 'trois parties : repli')
const bijection = facettesDe([
  { id: 'a', label: 'A · Un — x' },
  { id: 'b', label: 'B · Deux — y' },
  { id: 'c', label: 'C · Trois — z' },
])
verifier(bijection.repli && bijection.axes[0].valeurs[0].texte === 'Un — x', 'aucune valeur partagée : repli, libellé sans lettre')
const memes = facettesDe([
  { id: 'a', label: 'A · Même' },
  { id: 'b', label: 'B · Même' },
])
verifier(egal(memes.axes[0].valeurs.map((v) => v.texte), ['A · Même', 'B · Même']), 'libellés identiques sans lettre : lettres gardées')
const doublon = facettesDe([
  { id: 'a', label: 'Même' },
  { id: 'b', label: 'Même' },
])
verifier(new Set(doublon.axes[0].valeurs.map((v) => v.cle)).size === 2, 'libellés en double : clés distinctes')
verifier(facettesDe([]).axes.length === 0, 'aucune option')
verifier(facettesDe([{ id: 'x', label: 'A · Seul — x' }]).axes.length === 1, 'une seule option : une rangée')

/* 4. Tous les libellés réels du site. */
function controlerReel(id: string, fa: Facettes, opts: OptionVariante[]) {
  // Chaque variante atteignable : choisir ses valeurs sur chaque axe donne exactement elle (ou elle parmi d'autres en repli d'id).
  for (const v of fa.variantes) {
    const ids = idsCompatibles(fa, v.cles)
    if (!ids.includes(v.id)) verifier(false, `${id} : variante ${v.id} inatteignable`)
    if (ids.length !== 1) verifier(false, `${id} : combinaison de ${v.id} ambiguë (${ids.length})`)
  }
  // Chaque valeur de chaque axe est possible quand l'autre axe est au hasard.
  fa.axes.forEach((a, i) =>
    a.valeurs.forEach((val) => {
      if (!valeurPossible(fa, i, val.cle, choixVide(fa))) verifier(false, `${id} : valeur « ${val.cle} » jamais possible`)
    }),
  )
  if (fa.variantes.length !== opts.length) verifier(false, `${id} : ${fa.variantes.length} variantes au lieu de ${opts.length}`)
}

const fichier = process.argv[2]
if (fichier) {
  const releve = JSON.parse(readFileSync(fichier, 'utf8')) as { id: string; chantier: string; options: OptionVariante[] }[]
  const avec = releve.filter((r) => r.options.length > 0)
  let deux = 0
  let une = 0
  let repli = 0
  let libelles = 0
  const raisons = new Map<string, number>()
  const avant = echecs.length
  for (const r of avec) {
    libelles += r.options.length
    let fa: Facettes
    try {
      fa = facettesDe(r.options)
    } catch (e) {
      verifier(false, `${r.id} : plantage ${String(e)}`)
      continue
    }
    controlerReel(r.id, fa, r.options)
    if (fa.repli) {
      repli++
      raisons.set(fa.raison ?? '?', (raisons.get(fa.raison ?? '?') ?? 0) + 1)
    } else if (fa.axes.length === 2) deux++
    else une++
  }
  verifier(echecs.length === avant, `${avec.length} générateurs réels : aucun plantage, chaque variante atteignable`)
  console.log(`Relevé : ${avec.length} générateurs avec un choix du type, ${libelles} libellés.`)
  console.log(`  deux rangées : ${deux} · une rangée : ${une} · repli (une pastille par libellé) : ${repli}`)
  for (const [r, n] of raisons) console.log(`    repli — ${r} : ${n}`)
}

console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
