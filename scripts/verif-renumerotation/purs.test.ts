// « Renumérotation des points dans l'ordre du professeur » (12/12/2026) — logique pure : esbuild + node.
//   node scripts/verif-renumerotation/tester.mjs
// Numérotation (sans réglage = identité, ordre, masqué = null, absents à la fin, id inconnu), syntaxe des renvois du cours
// (simple, liste, « ou », plage contiguë ou non, masqué = titre), chapitre ouvert (texte du site identique) et vue
// renumérotée, liens nommés vers un autre chapitre (libellé, texte choisi « point 7 »), traduction des renvois
// « (cours, point n) » des générateurs.
import '../verif-ordre-points/globaux'
import { chapitreDansMonOrdre, estNumerotationDuSite, numeroAffichePoint, numerotationPoints, siteVersProf, tableRenvoisDe, type OrdrePoints } from '../../src/lib/ordrePoints'
import { formaterRenvoi, lireRenvoi, resoudreRenvois, texteBrutDe } from '../../src/lib/renvoisPoints'
import { resoudreLien, resoudreReference, texteSansLiens } from '../../src/lib/lienChapitre'
import { traduireRenvoisCours, tableIdentite } from '../../src/lib/traductionRenvoisCours'
import { findChapter, LEVELS, LEVELS_BRUTS } from '../../src/content/chaptersIndex'

let ok = 0
let ko = 0
const v = (c: boolean, m: string) => {
  if (c) ok++
  else {
    ko++
    console.log('ÉCHEC', m)
  }
}
const eg = (a: unknown, b: unknown, m: string) => v(JSON.stringify(a) === JSON.stringify(b), `${m} — obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`)

/* --------------------------------------------------------------------------------- numérotation */
const ch = findChapter('4e', 'calcul-vectoriel')!
const ids = ch.sections.map((s) => s.id)
const [a, b, c, d, e] = ids
const CLE = '4e/calcul-vectoriel'
eg([...numerotationPoints(ch, null).values()], ch.sections.map((s) => s.number), 'sans réglage : numéros du site (identité)')
v(estNumerotationDuSite(ch, null), 'sans réglage : numérotation du site')
const r1 = { ordre: [c, a, b], masques: [] as string[] }
eg([c, a, b, d, e].map((x) => numeroAffichePoint(ch, x, r1)), [1, 2, 3, 4, 5], 'ordre partiel : 1, 2, 3 puis les absents à la fin dans l’ordre du site')
const r2 = { ordre: [e, d, c, b, a], masques: [d] }
eg([e, d, c, b, a].map((x) => numeroAffichePoint(ch, x, r2)), [1, null, 2, 3, 4], 'point masqué : aucun numéro, les suivants se resserrent')
eg(numeroAffichePoint(ch, 'inconnu', r2), null, 'id inconnu : null')
eg([...numerotationPoints(ch, { ordre: ['zz', b, a], masques: [] }).entries()].slice(0, 2), [[b, 1], [a, 2]], 'id inconnu dans le réglage : ignoré')
eg(numeroAffichePoint(ch, a, { ordre: ids, masques: ids.slice() }), 1, 'tous masqués (abîmé) : masquage ignoré')
v(!estNumerotationDuSite(ch, r2), 'réglage qui change l’ordre : pas la numérotation du site')
v(estNumerotationDuSite(ch, { ordre: ids, masques: [] }), 'ordre du site sans masque : numérotation du site')
const t = siteVersProf(ch, r2)
eg([t.get(5), t.get(4), t.get(1)], [1, null, 4], 'siteVersProf : 5 → 1, 4 → masqué, 1 → 4')

/* --------------------------------------------------------------------------------- syntaxe des renvois */
const S = [
  { id: 'p1', number: 1, title: 'Un', titreCourt: 'Un court' },
  { id: 'p2', number: 2, title: 'Deux' },
  { id: 'p3', number: 3, title: 'Trois $x$' },
  { id: 'p4', number: 4, title: 'Quatre' },
]
eg(lireRenvoi('p2', S), { ids: ['p2'], plage: false, liaison: 'et' }, 'lecture : simple')
eg(lireRenvoi('#p1..#p3', S)?.ids, ['p1', 'p2', 'p3'], 'lecture : plage')
eg(lireRenvoi('p3..p1', S), null, 'plage à l’envers : refusée')
eg(lireRenvoi('p1,p9', S), null, 'id inconnu : refusé')
eg(lireRenvoi('p1|et', S), null, 'option inconnue : refusée')
eg(formaterRenvoi('p2', S), '2', 'site : simple')
eg(formaterRenvoi('p1,#p2,#p4', S), '1, 2 et 4', 'site : liste')
eg(formaterRenvoi('p1,#p2,#p3|ou', S), '1, 2 ou 3', 'site : liste « ou »')
eg(formaterRenvoi('p2..#p4', S), '2 à 4', 'site : plage')
const inverse = (id: string) => ({ p1: 4, p2: 3, p3: 2, p4: 1 })[id] ?? null
eg(formaterRenvoi('p1', S, inverse), '4', 'professeur : simple')
eg(formaterRenvoi('p1,#p2', S, inverse), '3 et 4', 'professeur : liste triée')
eg(formaterRenvoi('p1..#p3', S, inverse), '2 à 4', 'professeur : plage restée contiguë')
const troue = (id: string) => ({ p1: 1, p2: 4, p3: 2, p4: 3 })[id] ?? null
eg(formaterRenvoi('p1..#p2', S, troue), '1 et 4', 'professeur : plage non contiguë → liste')
const masque = (id: string) => ({ p1: null, p2: 1, p3: 2, p4: 3 })[id] ?? null
eg(formaterRenvoi('p1', S, masque), '« Un court »', 'masqué : titre court entre guillemets')
eg(formaterRenvoi('p1..#p3', S, masque), '1, 2 et « Un court »', 'masqué dans une plage : liste, titre à la fin')
eg(resoudreRenvois('voir le point [[#p3]] (et les points [[#p1,#p2]]).', S, masque), 'voir le point 2 (et les points 1 et « Un court »).', 'texte : renvois résolus, mot « point » intact')

/* --------------------------------------------------------------------------------- chapitres ouverts */
let renvois = 0
let identiques = true
for (const l of LEVELS_BRUTS) {
  for (const brut of l.chapters) {
    const ouvert = LEVELS.find((x) => x.slug === l.slug)!.chapters.find((x) => x.slug === brut.slug)!
    const json = JSON.stringify(ouvert)
    if (json.includes('[[#')) identiques = false
    renvois += (JSON.stringify(brut).match(/\[\[#/g) ?? []).length
  }
}
v(identiques, 'chapitres ouverts : plus aucun « [[# » dans le texte du site')
v(renvois >= 390, `renvois écrits dans le cours : ${renvois}`)
// 5e (6h) « Nombres réels et suites » : « au point 8 » (suites géométriques) dans un texte de la partie « suites ».
const nrs = findChapter('5e-6h', 'nombres-reels-suites')!
const CLE_NRS = '5e-6h/nombres-reels-suites'
const idsNrs = nrs.sections.map((s) => s.id)
const chaines: string[] = []
const parcourir = (x: unknown): void => {
  if (typeof x === 'string') chaines.push(x)
  else if (Array.isArray(x)) x.forEach(parcourir)
  else if (x && typeof x === 'object') Object.values(x).forEach(parcourir)
}
parcourir(nrs)
const texteSite = chaines.find((s) => s.includes('formule du point 8'))
v(!!texteSite, 'texte de test trouvé (« la formule du point 8 »)')
if (texteSite) {
  const brutTexte = texteBrutDe(nrs, texteSite)
  v(!!brutTexte && brutTexte.includes('[[#suites-geometriques]]'), 'table site → brut : texte brut retrouvé')
  const reglage: OrdrePoints = { [CLE_NRS]: { ordre: [...idsNrs].reverse(), masques: [] } }
  const vue = chapitreDansMonOrdre(nrs, reglage, { avecMasques: true })
  const j = JSON.stringify(vue)
  v(j.includes('formule du point 7') && !j.includes('formule du point 8'), 'vue renumérotée (ordre inversé, 14 points) : « point 8 » devient « point 7 »')
  v(vue.sections[0].id === 'credit' && vue.sections[0].number === 1, 'vue : premier point = « credit », numéro 1')
  const masqueGeo: OrdrePoints = { [CLE_NRS]: { ordre: idsNrs, masques: ['suites-geometriques'] } }
  const vueM = JSON.stringify(chapitreDansMonOrdre(nrs, masqueGeo, { avecMasques: false }))
  const titre = nrs.sections.find((s) => s.id === 'suites-geometriques')!
  v(vueM.includes(`formule du point « ${titre.titreCourt ?? titre.title} »`), 'point masqué : son titre à la place du numéro')
  v(chapitreDansMonOrdre(nrs, null, { avecMasques: true }) === nrs, 'sans réglage : même objet (visiteur, pré-rendu)')
}

/* --------------------------------------------------------------------------------- liens nommés */
const ref = '5e-6h/nombres-reels-suites#suites-arithmetiques'
eg(resoudreReference(ref, null)?.libelle, '« Nombres réels et suites », point 7', 'lien : libellé du site')
const inv: OrdrePoints = { [CLE_NRS]: { ordre: [...idsNrs].reverse(), masques: [] } }
eg(resoudreReference(ref, inv)?.libelle, '« Nombres réels et suites », point 8', 'lien : numéro du professeur pour CE chapitre')
eg(resoudreLien('5e-6h/nombres-reels-suites', 'suites-arithmetiques', 'point 7', inv).texte, 'point 8', 'texte choisi « point 7 » : suit la numérotation')
eg(resoudreLien('5e-6h/nombres-reels-suites', 'suites-arithmetiques', 'point 7', null).texte, 'point 7', 'texte choisi : identique sans réglage')
eg(resoudreLien('5e-6h/nombres-reels-suites', 'suites-arithmetiques', 'la suite', inv).texte, 'la suite', 'texte choisi ordinaire : inchangé')
const masqueAr: OrdrePoints = { [CLE_NRS]: { ordre: idsNrs, masques: ['suites-arithmetiques'] } }
v(/point « .+ »$/.test(resoudreReference(ref, masqueAr)?.libelle ?? ''), 'lien vers un point masqué : son titre')
v(texteSansLiens(`voir [[${ref}]]`) === 'voir « Nombres réels et suites », point 7', 'texte brut (sans réglage) : inchangé')

/* --------------------------------------------------------------------------------- générateurs : « (cours, point n) » */
const T = { numeros: new Map<number, number | null>([[1, 3], [2, 1], [3, 2], [4, null], [5, 4]]), titres: new Map([[1, 'Un'], [2, 'Deux'], [3, 'Trois'], [4, 'Quatre'], [5, 'Cinq']]) }
const tr = (s: string) => traduireRenvoisCours(s, T)
eg(tr('Relis la définition (cours, point 1).'), 'Relis la définition (cours, point 3).', '« (cours, point 1) »')
eg(tr('Cours, point 2 : la formule'), 'Cours, point 1 : la formule', '« Cours, point 2 : »')
eg(tr('(cours, points 1 et 2)'), '(cours, points 1 et 3)', '« points 1 et 2 » : liste triée')
eg(tr('cours (point 3)'), 'cours (point 2)', '« cours (point 3) »')
eg(tr('cours, points 1 à 3'), 'cours, points 1 à 3', 'plage 1 à 3 (2, 3, 1 → 1 à 3)')
eg(tr('cours, points 2 à 3'), 'cours, points 1 à 2', 'plage 2 à 3 → 1 à 2 (contiguë)')
eg(tr('cours, point 3 à point 5'), 'cours, point 2, 4 et « Quatre »', 'plage « point 3 à point 5 » avec un masqué')
eg(tr('(cours, point 4)'), '(cours, point « Quatre »)', 'point masqué : son titre')
eg(tr('le point A est à 4 cm (point 2)'), 'le point A est à 4 cm (point 2)', 'jamais un « point » seul')
eg(tr('(cours, point 9)'), '(cours, point 9)', 'numéro inconnu : inchangé')
eg(tr(tr('(cours, point 1)')), '(cours, point 2)', 'NB : la fonction pure n’est pas idempotente (le DOM l’est : nœuds marqués)')
const autre = (titre: string) => (titre === 'Limites et asymptotes' ? T : null)
eg(traduireRenvoisCours('« Limites et asymptotes », point 5', null, autre), '« Limites et asymptotes », point 4', 'autre chapitre de la même année : sa numérotation')
eg(traduireRenvoisCours('« Autre titre », point 5', null, autre), '« Autre titre », point 5', 'titre inconnu : inchangé')
v(tableIdentite(tableRenvoisDe(ch, null)), 'sans réglage : table identité (aucun observateur)')
v(!tableIdentite(tableRenvoisDe(ch, { [CLE]: r2 })), 'avec réglage : table non identité')

console.log(`${ok} vérifications, ${ko} échec(s)`)
if (ko) process.exit(1)
