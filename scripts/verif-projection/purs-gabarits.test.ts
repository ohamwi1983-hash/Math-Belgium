// Tests des parties PURES des gabarits de la planche « Nouveaux gabarits » (29/11/2026) — NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-gabarits.test.ts --bundle --platform=node --format=esm --outfile=<tmp>/g.mjs && node <tmp>/g.mjs
import assert from 'node:assert/strict'
import {
  ajouterColonne,
  ajouterLigne,
  aideAjoutStat,
  angleAccroche,
  basculerDerivee2,
  cadreCercle,
  cheminsSymbole,
  lireSymbole,
  saisieVersLatex,
  SYMBOLES_VARIATION,
  tournerStat,
  disposer,
  latexAngle,
  latexNombre,
  latexProba,
  lireAngle,
  lireCinq,
  nouveauGabarit,
  peutAjouterColonne,
  peutAjouterLigne,
  reglagesComplets,
  REGLAGES_DEFAUT,
  retirerColonneDE,
  retirerLigneDE,
  texteAngle,
  totauxDE,
  TYPES_GABARITS,
  valeursTrigo,
  angleTriangleSuivant,
  controleLoi,
  evidenceSuivante,
  formeTriangleSuivante,
  GROUPES_MENU,
  NOUVEAUX_GABARITS,
  placerGauss,
  pointGauss,
  typeConnu,
  angleSolution,
  aideAjout2V,
  cumulsHisto,
  lignes2V,
  lireHisto,
  nomsMachines,
  sorteCadreSuivante,
  SORTES_CADRE,
  ajouterDroite,
  basculerRepli,
  changerResultatDroite,
  droitesDe,
  droitesSuperposees,
  effectifsVenn,
  noeudsRepliables,
  repliesDe,
  retirerDroite,
} from '../../src/lib/projection/gabarits'
import type { Gabarit } from '../../src/lib/projection/gabarits'
import { carreauDe, valider } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const LIGNES_TOUTES = (g: Gabarit) => Object.values(g.r.lignesStat).every(Boolean)
const avec = (g: Gabarit, cases: Record<string, string>, p: Partial<Gabarit> = {}): Gabarit => ({ ...g, ...p, cases: { ...g.cases, ...cases } })

test('types : les dix gabarits d’avant d’abord, les six du lot 1, puis les sept du lot 2 ; menu en groupes (chaque type une seule fois)', () => {
  assert.deepEqual(TYPES_GABARITS, ['signes', 'variations', 'arbre', 'venn', 'droite', 'statistique', 'valeurs', 'moustaches', 'doubleEntree', 'cercle', 'horner', 'triangle', 'loi', 'gauss', 'pascal', 'libre', 'histogramme', 'deuxVariables', 'dichotomie', 'composition', 'solutions', 'multiplicatif', 'cadre'])
  const dansMenu = GROUPES_MENU.flatMap((g) => g.types)
  assert.deepEqual([...dansMenu].sort(), [...TYPES_GABARITS].sort())
  assert.equal(new Set(dansMenu).size, dansMenu.length)
  assert.deepEqual(GROUPES_MENU.map((g) => g.nom), ['Fonctions et algèbre', 'Statistique et probabilités', 'Géométrie et nombres', 'Autres'])
  for (const t of ['horner', 'triangle', 'loi', 'gauss', 'pascal', 'libre'] as const) assert.ok(NOUVEAUX_GABARITS.includes(t))
})
test('réglages : données anciennes ou abîmées → valeurs par défaut', () => {
  const r = reglagesComplets({ facteurs: 3 } as never)
  assert.equal(r.facteurs, 3)
  assert.equal(r.axeDe, 0)
  assert.equal(r.axeA, 14)
  assert.equal(r.lignesDE, 2)
  assert.equal(r.gradCercle, '30-45')
  const x = reglagesComplets({ axeDe: 5, axeA: 2, lignesDE: 40, colonnesDE: 1, gradCercle: 'n’importe' } as never)
  assert.deepEqual([x.axeDe, x.axeA, x.lignesDE, x.colonnesDE, x.gradCercle], [0, 14, 6, 2, '30-45'])
  // Plus de 40 graduations : retour à l'axe par défaut.
  const y = reglagesComplets({ axeDe: 0, axeA: 100, axePas: 1 })
  assert.deepEqual([y.axeDe, y.axeA, y.axePas], [0, 14, 1])
})
test('les sept gabarits existants se disposent comme avant (dimensions relevées sur la version d’avant, 98a3f56)', () => {
  const dims = (['signes', 'variations', 'arbre', 'venn', 'droite', 'statistique', 'valeurs'] as const).map((t) => {
    const d = disposer(nouveauGabarit(t, REGLAGES_DEFAUT, 'x'))
    return [t, Math.round(d.w), Math.round(d.h), d.cases.length]
  })
  assert.deepEqual(dims, [
    ['signes', 854, 288, 23],
    ['variations', 708, 292, 17],
    ['arbre', 756, 472, 16],
    ['venn', 560, 390, 6],
    ['droite', 1140, 170, 0],
    ['statistique', 820, 192, 21],
    ['valeurs', 600, 128, 12],
  ])
})

// ---------- boîte à moustaches ----------
test('boîte : rien tant que vide, attente, erreurs claires, dessin quand les cinq sont rangés', () => {
  const g = nouveauGabarit('moustaches', REGLAGES_DEFAUT, 'b')
  assert.equal(lireCinq(g, 'a').etat, 'vide')
  assert.equal(lireCinq(avec(g, { a0: '2' }), 'a').etat, 'attente')
  const e = lireCinq(avec(g, { a0: '2', a1: '6', a2: '6', a3: '9', a4: '12abc' }), 'a')
  assert.equal(e.etat, 'erreur')
  assert.match(e.message!, /max : « 12abc » n'est pas un nombre/)
  assert.match(lireCinq(avec(g, { a0: '2', a1: '9', a2: '6', a3: '9', a4: '12' }), 'a').message!, /croissant/)
  assert.match(lireCinq(avec(g, { a0: '−2', a1: '6', a2: '6', a3: '9', a4: '12' }), 'a').message!, /sort de l'axe \(de 0 à 14\)/)
  const ok = lireCinq(avec(g, { a0: '2', a1: '6', a2: '6', a3: '9', a4: '12' }), 'a')
  assert.deepEqual(ok.valeurs, [2, 6, 6, 9, 12])
  // Virgule décimale et « − » acceptés.
  const g2 = { ...g, r: reglagesComplets({ ...g.r, axeDe: -5, axeA: 5 }) }
  assert.deepEqual(lireCinq(avec(g2, { a0: '−4,5', a1: '-1', a2: '0,5', a3: '2', a4: '4' }), 'a').valeurs, [-4.5, -1, 0.5, 2, 4])
})
test('boîte : le gabarit dessine ce qui est tapé (rectangle de Q₁ à Q₃, médiane), deuxième série en option', () => {
  const g = avec(nouveauGabarit('moustaches', REGLAGES_DEFAUT, 'b'), { a0: '2', a1: '6', a2: '6', a3: '9', a4: '12' })
  const d = disposer(g)
  const rect = d.formes.find((f) => f.f === 'rect')
  assert.ok(rect && rect.f === 'rect')
  // Axe de 0 à 14 : 14 graduations de U px ; Q₁ = 6, Q₃ = 9 → largeur 3 U.
  const U = (d.w - 190 - 60) / 14
  assert.ok(Math.abs(rect.w - 3 * U) < 1e-6)
  assert.equal(d.cases.filter((c) => !c.inerte).length, 5)
  const g2 = { ...g, r: reglagesComplets({ ...g.r, series: 2 }) }
  const d2 = disposer(g2)
  assert.equal(d2.cases.filter((c) => !c.inerte).length, 10)
  assert.ok(d2.h > d.h)
  // Rien n'est calculé : aucune case imposée hors des étiquettes.
  assert.ok(d2.cases.every((c) => c.inerte || c.latex === undefined))
})

// ---------- tableau à double entrée ----------
test('double entrée : totaux calculés (gris, « calculé »), seulement quand la ligne est complète', () => {
  const g = nouveauGabarit('doubleEntree', REGLAGES_DEFAUT, 'd')
  const d0 = disposer(g)
  assert.equal(d0.cases.find((c) => c.id === 'tg')!.latex, '')
  const p = avec(g, { 'c0-0': '6', 'c0-1': '12', 'c1-0': '9' })
  const d1 = disposer(p)
  const c = (id: string) => d1.cases.find((x) => x.id === id)!
  assert.equal(c('tl0').latex, '18')
  assert.equal(c('tl0').calcule, true)
  assert.equal(c('tl0').inerte, true)
  assert.equal(c('tl1').latex, '')
  assert.equal(c('tc0').latex, '15')
  const t = totauxDE(avec(p, { 'c1-1': '13' }))
  assert.deepEqual([t.lignes, t.colonnes, t.total], [[18, 22], [15, 25], 40])
  // Décimaux (probabilités tapées) : virgule.
  assert.equal(totauxDE(avec(g, { 'c0-0': '0,15', 'c0-1': '0,3', 'c1-0': '0,25', 'c1-1': '0,3' })).total, 1)
  assert.equal(latexNombre(0.45), '0{,}45')
  assert.equal(latexNombre(1 / 3), '\\frac{1}{3}')
})
test('double entrée : vérifier (coche verte si juste) et pas calculés', () => {
  const g = avec(nouveauGabarit('doubleEntree', REGLAGES_DEFAUT, 'd'), { 'c0-0': '6', 'c0-1': '12', 'c1-0': '9', 'c1-1': '13', tl0: '18', tl1: '21' }, { totaux: 'verifier' })
  const d = disposer(g)
  assert.equal(d.cases.find((c) => c.id === 'tl0')!.inerte, undefined)
  const coches = d.formes.filter((f) => f.f === 'chemin' && f.bord === '#009E73')
  assert.equal(coches.length, 1)
  const aucun = disposer({ ...g, totaux: 'aucun' })
  assert.equal(aucun.formes.filter((f) => f.f === 'chemin').length, 0)
  assert.ok(aucun.cases.filter((c) => /^t/.test(c.id)).every((c) => !c.inerte && !c.calcule))
})
test('double entrée : vue « probabilités » (fraction non simplifiée ou décimal), N inconnu dit en clair', () => {
  const base = avec(nouveauGabarit('doubleEntree', REGLAGES_DEFAUT, 'd'), { 'c0-0': '6', 'c0-1': '12', 'c1-0': '9', 'c1-1': '13' }, { vueDE: 'probabilites' })
  const d = disposer(base)
  const c = (id: string) => d.cases.find((x) => x.id === id)!
  assert.equal(c('c0-0').latex, '\\frac{6}{40}')
  assert.equal(c('tl0').latex, '\\frac{18}{40}')
  assert.equal(c('tg').latex, '1')
  assert.match(c('etq-n').latex!, /N = 40/)
  const dd = disposer({ ...base, formatProba: 'decimal' })
  assert.equal(dd.cases.find((x) => x.id === 'c0-0')!.latex, '0{,}15')
  assert.equal(latexProba(6, 40, 'fraction'), '\\frac{6}{40}')
  const vide = disposer(avec(base, { 'c1-1': '' }))
  assert.match(vide.cases.find((x) => x.id === 'etq-n')!.latex!, /remplissez d'abord toutes les cases/)
})
test('double entrée : + ligne / + colonne (jusqu’à 6), retirer une ligne / colonne (au moins 2) en gardant le contenu', () => {
  let g = avec(nouveauGabarit('doubleEntree', REGLAGES_DEFAUT, 'd'), { r0: 'Fille', r1: 'Garçon', 'c0-0': '6', 'c1-0': '9', 'c1-1': '13', tl1: '22' })
  assert.ok(peutAjouterLigne(g) && peutAjouterColonne(g))
  g = ajouterLigne(g)!
  assert.equal(g.r.lignesDE, 3)
  g = avec(g, { r2: 'Autre', 'c2-1': '4' })
  for (let i = 0; i < 5; i++) g = ajouterColonne(g) ?? g
  assert.equal(g.r.colonnesDE, 6)
  assert.ok(!peutAjouterColonne(g))
  const sans = retirerLigneDE(g, 1)!
  assert.equal(sans.r.lignesDE, 2)
  assert.deepEqual([sans.cases.r0, sans.cases.r1, sans.cases['c1-1'], sans.cases['c0-0'], sans.cases.tl1], ['Fille', 'Autre', '4', '6', undefined])
  assert.equal(retirerLigneDE(sans, 0), null)
  const col = retirerColonneDE(avec(g, { k0: 'Oui', k1: 'Non' }), 0)!
  assert.equal(col.cases.k0, 'Non')
  assert.equal(col.cases['c2-0'], '4')
  assert.equal(col.r.colonnesDE, 5)
})

// ---------- cercle trigonométrique ----------
test('cercle : valeurs exactes, signes du quadrant, « pas défini »', () => {
  const v150 = valeursTrigo(150)
  assert.equal(v150.cos.latex, '-\\frac{\\sqrt{3}}{2}')
  assert.equal(v150.sin.latex, '\\frac{1}{2}')
  assert.equal(v150.tan.latex, '-\\frac{\\sqrt{3}}{3}')
  assert.equal(v150.cot.latex, '-\\sqrt{3}')
  assert.equal(valeursTrigo(90).tan.defini, false)
  assert.equal(valeursTrigo(90).tan.latex, '\\text{pas défini}')
  assert.equal(valeursTrigo(0).cot.defini, false)
  assert.equal(valeursTrigo(180).cot.defini, false)
  assert.equal(valeursTrigo(270).tan.defini, false)
  assert.equal(valeursTrigo(90).cot.latex, '0')
  assert.equal(valeursTrigo(225).tan.latex, '1')
  assert.equal(valeursTrigo(-45).sin.latex, '-\\frac{\\sqrt{2}}{2}')
  assert.equal(valeursTrigo(300).cos.latex, '\\frac{1}{2}')
  assert.equal(valeursTrigo(37).cos.exacte, false)
  assert.match(valeursTrigo(37).cos.latex, /^\\approx 0\{,\}799$/)
})
test('cercle : angle tapé en degrés ou en radians (π), texte et LaTeX', () => {
  assert.equal(lireAngle('150', 'deg'), 150)
  assert.equal(lireAngle('−30', 'deg'), -30)
  assert.equal(lireAngle('abc', 'deg'), null)
  assert.ok(Math.abs(lireAngle('5π/6', 'rad')! - 150) < 1e-9)
  assert.ok(Math.abs(lireAngle('5pi/6', 'rad')! - 150) < 1e-9)
  assert.equal(latexAngle(150, 'deg'), '150^\\circ')
  assert.equal(latexAngle(150, 'rad'), '\\frac{5\\pi}{6}')
  assert.equal(texteAngle(150, 'rad'), '5π/6')
  assert.equal(texteAngle(180, 'rad'), 'π')
  assert.equal(texteAngle(270, 'rad'), '3π/2')
  assert.equal(texteAngle(150, 'deg'), '150')
})
test('cercle : M accroché aux graduations à moins de 6°, sinon au degré', () => {
  const a = (deg: number) => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)] as const
  assert.equal(angleAccroche(...a(148), '30-45'), 150)
  assert.equal(angleAccroche(...a(140), '30'), 140)
  assert.equal(angleAccroche(...a(137), '45'), 135)
  assert.equal(angleAccroche(...a(358), 'aucune'), 0)
})
test('cercle : tangente / cotangente agrandissent le cadre ; cases de lecture, M et « pas défini »', () => {
  const g = nouveauGabarit('cercle', REGLAGES_DEFAUT, 'c')
  assert.equal(disposer(g).poignees!.length, 0)
  const base = cadreCercle(g)
  const tc = cadreCercle({ voir: { tan: true, cot: true } })
  assert.ok(tc.h > base.h && tc.w > base.w)
  const d = disposer({ ...g, angle: '150', voir: { cos: true, sin: true, tan: true, cot: true, associe: true } })
  const ids = d.cases.map((c) => c.id)
  for (const id of ['vcos', 'vsin', 'vtan', 'vcot', 'etq-m', 'etq-mp', 'etq-angle']) assert.ok(ids.includes(id), id)
  assert.equal(d.poignees!.length, 1)
  // Couleur ET trait distincts pour les quatre lignes.
  const traits = new Set(d.formes.filter((f) => f.f === 'ligne' && (f.ep ?? 0) >= 6).map((f) => (f.f === 'ligne' ? `${f.couleur}|${f.tirets ?? 'plein'}` : '')))
  assert.equal(traits.size, 4)
  const d90 = disposer({ ...g, angle: '90', voir: { tan: true } })
  assert.match(d90.cases.find((c) => c.id === 'vtan')!.latex!, /pas défini/)
  const ex = disposer({ ...g, angle: '150', voir: { exactes: true } })
  assert.equal(ex.cases.find((c) => c.id === 'vcos')!.latex, '-\\frac{\\sqrt{3}}{2}')
  assert.equal(ex.cases.find((c) => c.id === 'vcos')!.inerte, true)
})

// ---------- fonds ----------
test('taille des carreaux : 28, 40 ou 56 px ; autre valeur → 40', () => {
  assert.equal(carreauDe({ carreau: 28 }), 28)
  assert.equal(carreauDe({ carreau: 33 }), 40)
  assert.equal(carreauDe(null), 40)
})
test('conservation : papier pointé, repère vierge et taille des carreaux relus ; fond inconnu → uni', () => {
  const d = valider({ v: 1, pages: [], vues: {}, fond: 'pointe', maj: 1, blanches: { x: [{ id: 'a', fond: 'repereVierge', carreau: 56 }, { id: 'b', fond: 'pointe', carreau: 33 }, { id: 'c', fond: 'papyrus' }] } })!
  assert.equal(d.fond, 'pointe')
  assert.deepEqual(
    d.blanches.x.map((p) => [p.fond, p.carreau]),
    [
      ['repereVierge', 56],
      ['pointe', undefined],
      ['uni', undefined],
    ],
  )
})

// ---------- retours du 02/12/2026 : tableau statistique tourné, tableau de variations avec f″ ----------
test('réglages : une ancienne séance (sans orientation ni f″) se relit à l’identique (horizontal, sans f″)', () => {
  const r = reglagesComplets({ colonnes: 4, derivee: false } as never)
  assert.equal(r.orientationStat, 'horizontal')
  assert.equal(r.derivee2, false)
  const abime = reglagesComplets({ orientationStat: 'diagonal', derivee2: 'oui' } as never)
  assert.deepEqual([abime.orientationStat, abime.derivee2], ['horizontal', false])
  assert.equal(reglagesComplets({ orientationStat: 'vertical', derivee2: true }).orientationStat, 'vertical')
  // Ancien gabarit enregistré (r sans les nouveaux champs) : même disposition que la version d'avant.
  const ancien = nouveauGabarit('statistique', REGLAGES_DEFAUT, 's')
  delete (ancien.r as Partial<typeof REGLAGES_DEFAUT>).orientationStat
  const d = disposer({ ...ancien, r: reglagesComplets(ancien.r) })
  assert.deepEqual([d.w, d.h, d.cases.length], [820, 192, 21])
  const varAncien = nouveauGabarit('variations', REGLAGES_DEFAUT, 'v')
  delete (varAncien.r as Partial<typeof REGLAGES_DEFAUT>).derivee2
  const dv = disposer({ ...varAncien, r: reglagesComplets(varAncien.r) })
  assert.deepEqual([dv.w, dv.h, dv.cases.length], [708, 292, 17])
})
test('empreinte : les dix gabarits, le tableau de variations (1 à 4 intervalles) et le tableau statistique (18 réglages) se disposent OCTET POUR OCTET comme avant (relevée sur 2879980)', () => {
  // Les dix types d'avant le lot 1 (liste figée : le lot 1 en ajoute six, qui ne doivent rien changer ici).
  const confs: [string, Partial<typeof REGLAGES_DEFAUT>][] = ['signes', 'variations', 'arbre', 'venn', 'droite', 'statistique', 'valeurs', 'moustaches', 'doubleEntree', 'cercle'].map((t) => [t, {}])
  for (const intervalles of [1, 2, 3, 4]) for (const derivee of [true, false]) confs.push(['variations', { intervalles, derivee }])
  for (const colonnes of [2, 5, 10])
    for (const total of [true, false])
      for (const m of [1, 3, 31]) confs.push(['statistique', { colonnes, total, lignesStat: { valeur: !!(m & 1), effectif: !!(m & 2), cumule: !!(m & 4), frequence: !!(m & 8), frequenceCumulee: !!(m & 16) } }])
  const cases = { 'd-0': '+', 'fl-0': '↗', 'fl-1': '\\', 'c-valeur-0': '12', l1: 'x+3', z10: 'non A', a0: '2', a1: '6', a2: '6', a3: '9', a4: '12', 'c0-0': '6', 'fh-0': '-inf', v1: '1/2', x: "f'(x)", y: 'Effectif n_i', z: 'convexe' }
  let tout = ''
  for (const [t, r] of confs) tout += JSON.stringify(disposer({ ...nouveauGabarit(t as Gabarit['type'], reglagesComplets(r), 'x'), cases, angle: '150' }))
  let h = 0x811c9dc5
  for (let i = 0; i < tout.length; i++) {
    h ^= tout.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  assert.equal(h.toString(16), 'a8c45935')
})
test('tableau de variations : dispositions sans f″ identiques (1 à 4 intervalles, avec / sans f′), avec f″ une ligne de plus', () => {
  for (const intervalles of [1, 2, 3, 4])
    for (const derivee of [true, false]) {
      const g = nouveauGabarit('variations', { ...REGLAGES_DEFAUT, intervalles, derivee }, 'v')
      const sans = disposer(g)
      // Sans f″ : la disposition est EXACTEMENT celle d'avant (aucune case, aucun trait ajouté).
      assert.equal(sans.h, 66 + (derivee ? 66 : 0) + 160)
      assert.ok(!sans.cases.some((c) => /^(ld2|d2|fm)/.test(c.id)))
      const avec2 = disposer({ ...g, r: reglagesComplets({ ...g.r, derivee2: true }) })
      assert.equal(avec2.w, sans.w)
      assert.equal(avec2.h, sans.h + 66)
      const ids = avec2.cases.map((c) => c.id)
      assert.ok(ids.includes('ld2'))
      assert.equal(ids.filter((id) => /^d2-/.test(id)).length, intervalles)
      assert.equal(ids.filter((id) => /^d2z-/.test(id)).length, intervalles - 1)
      assert.equal(ids.filter((id) => /^fm-/.test(id)).length, intervalles - 1)
      // Les cases d'avant gardent leurs identifiants ; la ligne de f″ est juste au-dessus de celle de f.
      for (const id of sans.cases.map((c) => c.id)) assert.ok(ids.includes(id), id)
      const yF = avec2.cases.find((c) => c.id === 'lf')!.y
      assert.equal(avec2.cases.find((c) => c.id === 'ld2')!.y, yF - 66)
      assert.equal(avec2.cases.find((c) => c.id === 'ld2')!.defaut, "f''(x)")
      // Rien n'est calculé : aucune case imposée.
      assert.ok(avec2.cases.every((c) => c.latex === undefined && !c.inerte))
    }
})
test('tableau de variations : ajouter / retirer la ligne f″ garde ce qui est tapé', () => {
  let g = avec(nouveauGabarit('variations', REGLAGES_DEFAUT, 'v'), { 'd-0': '+', 'fl-0': '↗ convexe' })
  assert.equal(basculerDerivee2(g, false), null)
  g = basculerDerivee2(g, true)!
  assert.equal(g.r.derivee2, true)
  g = avec(g, { 'd2-0': '+', 'd2-1': '-', 'd2z-1': '0' })
  const sans = basculerDerivee2(g, false)!
  assert.equal(sans.r.derivee2, false)
  assert.equal(disposer(sans).cases.some((c) => c.id.startsWith('d2')), false)
  assert.equal(sans.cases['d2-1'], '-')
  const remis = basculerDerivee2(sans, true)!
  assert.deepEqual([remis.cases['d2-0'], remis.cases['d2-1'], remis.cases['d2z-1'], remis.cases['fl-0']], ['+', '-', '0', '↗ convexe'])
  assert.equal(basculerDerivee2(nouveauGabarit('signes', REGLAGES_DEFAUT, 's'), true), null)
})
test('symboles : ∪ ∩ et quatre flèches courbées — touches du clavier, mots courts, signe devant ; le reste reste du texte', () => {
  // Chaque touche écrit un texte que la lecture reconnaît (y compris les quatre flèches en S).
  assert.deepEqual(
    SYMBOLES_VARIATION.map((x) => lireSymbole(x.texte)?.s),
    SYMBOLES_VARIATION.map((x) => x.s),
  )
  assert.deepEqual(SYMBOLES_VARIATION.map((x) => x.nom), [
    'convexe (∪)',
    'concave (∩)',
    'croissante et convexe',
    'croissante et concave',
    'décroissante et convexe',
    'décroissante et concave',
    'croissante, concave puis convexe',
    'croissante, convexe puis concave',
    'décroissante, concave puis convexe',
    'décroissante, convexe puis concave',
  ])
  // Flèches en S en mots courts.
  assert.equal(lireSymbole('/ccv cvx')?.s, 'croissanteConcaveConvexe')
  assert.equal(lireSymbole('/cvx-ccv')?.s, 'croissanteConvexeConcave')
  assert.equal(lireSymbole('\\∩∪')?.s, 'decroissanteConcaveConvexe')
  assert.equal(lireSymbole('↘ convexe puis concave')?.s, 'decroissanteConvexeConcave')
  assert.equal(lireSymbole('/cvx cvx'), null)
  assert.equal(saisieVersLatex('/ccv cvx'), '\\nearrow_{\\cap\\cup}')
  assert.equal(lireSymbole('cvx')?.s, 'convexe')
  assert.equal(lireSymbole(' CCV ')?.s, 'concave')
  assert.deepEqual(lireSymbole('+ ∪'), { signe: '+', s: 'convexe' })
  assert.deepEqual(lireSymbole('−ccv'), { signe: '-', s: 'concave' })
  assert.equal(lireSymbole('/cvx')?.s, 'croissanteConvexe')
  assert.equal(lireSymbole('/ ccv')?.s, 'croissanteConcave')
  assert.equal(lireSymbole('\\cvx')?.s, 'decroissanteConvexe')
  assert.equal(lireSymbole('↘∩')?.s, 'decroissanteConcave')
  for (const t of ['convexe', 'croissante convexe', 'U', '+', '↗', '', 'x+1', 'cvxx']) assert.equal(lireSymbole(t), null, t)
  assert.equal(saisieVersLatex('∪'), '\\cup')
  assert.equal(saisieVersLatex('+ ∩'), '+\\,\\cap')
  assert.equal(saisieVersLatex('↗ convexe'), '\\nearrow_{\\cup}')
  // Les signes et flèches droites d'avant ne changent pas.
  assert.deepEqual(['+', '-', '0', '‖', '↗', '↘', '/', '\\', '-inf'].map(saisieVersLatex), ['+', '-', '0', '\\|', '\\nearrow', '\\searrow', '\\nearrow', '\\searrow', '-\\infty'])
  assert.equal(saisieVersLatex('convexe'), '\\text{convexe}')
  // Point d'inflexion.
  assert.equal(saisieVersLatex('P.I.'), '\\text{P.I.}')
  assert.equal(saisieVersLatex('2 P.I.'), '2\\ \\text{P.I.}')
  assert.equal(saisieVersLatex('-1 (P.I.)'), '-1\\ \\text{P.I.}')
})
test('symboles : dessins distincts ; la pointe suit le sens (monte / descend, finit raide / à plat)', () => {
  const fl = ['croissanteConvexe', 'croissanteConcave', 'decroissanteConvexe', 'decroissanteConcave'] as const
  const chemins = fl.map((s) => cheminsSymbole(s))
  assert.equal(new Set(chemins.map((c) => c.trait)).size, 4)
  assert.ok(chemins.every((c) => c.pointe))
  // Pointe : sommet = 2e point du triangle ; base = milieu des deux autres → direction de la fin de la flèche.
  const dir = (p: string) => {
    const [ax, ay, tx, ty, bx, by] = p.match(/-?\d+(\.\d+)?/g)!.map(Number)
    return [tx - (ax + bx) / 2, ty - (ay + by) / 2]
  }
  const [cc, ccv, dc, dcv] = chemins.map((c) => dir(c.pointe!))
  assert.ok(cc[1] < 0 && Math.abs(cc[1]) > Math.abs(cc[0]), 'croissante convexe : finit raide, vers le haut')
  assert.ok(ccv[0] > 0 && Math.abs(ccv[0]) > Math.abs(ccv[1]), 'croissante concave : finit à plat, vers la droite')
  assert.ok(dc[0] > 0 && Math.abs(dc[0]) > Math.abs(dc[1]), 'décroissante convexe : finit à plat, vers la droite')
  assert.ok(dcv[1] > 0 && Math.abs(dcv[1]) > Math.abs(dcv[0]), 'décroissante concave : finit raide, vers le bas')
  assert.equal(cheminsSymbole('convexe').pointe, undefined)
  assert.notEqual(cheminsSymbole('convexe').trait, cheminsSymbole('concave').trait)
  assert.ok(chemins.every((c) => !c.inflexion))
})
test('flèches en S : dessins distincts, point d’inflexion au milieu, pointe dans le bon sens', () => {
  const fs = ['croissanteConcaveConvexe', 'croissanteConvexeConcave', 'decroissanteConcaveConvexe', 'decroissanteConvexeConcave'] as const
  const ch = fs.map((s) => cheminsSymbole(s))
  const tous = [...ch, ...(['croissanteConvexe', 'croissanteConcave', 'decroissanteConvexe', 'decroissanteConcave'] as const).map((s) => cheminsSymbole(s))]
  assert.equal(new Set(tous.map((c) => c.trait)).size, 8)
  assert.ok(ch.every((c) => c.pointe && c.inflexion && /^M [\d.]+ [\d.]+ C /.test(c.trait)))
  // Point d'inflexion vers le milieu du carré 48 × 48.
  for (const c of ch) assert.ok(Math.abs(c.inflexion![0] - 24) < 4 && Math.abs(c.inflexion![1] - 24) < 4, JSON.stringify(c.inflexion))
  const dir = (p: string) => {
    const [ax, ay, tx, ty, bx, by] = p.match(/-?\d+(\.\d+)?/g)!.map(Number)
    return [tx - (ax + bx) / 2, ty - (ay + by) / 2]
  }
  const [a, b, c, d] = ch.map((x) => dir(x.pointe!))
  assert.ok(a[1] < 0 && Math.abs(a[1]) > Math.abs(a[0]), 'croissante, concave puis convexe : finit raide vers le haut')
  assert.ok(b[0] > 0 && Math.abs(b[0]) > Math.abs(b[1]), 'croissante, convexe puis concave : finit à plat')
  assert.ok(c[0] > 0 && Math.abs(c[0]) > Math.abs(c[1]), 'décroissante, concave puis convexe : finit à plat')
  assert.ok(d[1] > 0 && Math.abs(d[1]) > Math.abs(d[0]), 'décroissante, convexe puis concave : finit raide vers le bas')
})
test('tableau statistique vertical : une ligne par valeur, mêmes cases (transposition), « Total » en bas', () => {
  const h = avec(nouveauGabarit('statistique', REGLAGES_DEFAUT, 's'), { 'c-valeur-0': '12', 'c-effectif-0': '3', 'c-valeur-4': '20', 't-effectif': '25', 'l-effectif': 'n_i' })
  const dh = disposer(h)
  const v = tournerStat(h)!
  assert.equal(v.r.orientationStat, 'vertical')
  assert.deepEqual(v.cases, h.cases)
  const dv = disposer(v)
  assert.deepEqual(dv.cases.map((c) => c.id).sort(), dh.cases.map((c) => c.id).sort())
  const cH = (id: string) => dh.cases.find((c) => c.id === id)!
  const cV = (id: string) => dv.cases.find((c) => c.id === id)!
  assert.equal(cV('t-valeur').defaut, 'Total')
  // Transposition : en horizontal, la valeur j est en colonne j (même ligne) ; en vertical, en ligne j (même colonne).
  assert.equal(cH('c-valeur-0').y, cH('c-valeur-4').y)
  assert.ok(cH('c-valeur-4').x > cH('c-valeur-0').x)
  assert.equal(cV('c-valeur-0').x, cV('c-valeur-4').x)
  assert.ok(cV('c-valeur-4').y > cV('c-valeur-0').y)
  assert.equal(cV('c-effectif-0').y, cV('c-valeur-0').y)
  assert.ok(cV('c-effectif-0').x > cV('c-valeur-0').x)
  // « Total » : dernière colonne en horizontal, dernière ligne en vertical.
  assert.ok(cH('t-effectif').x > cH('c-effectif-4').x)
  assert.ok(cV('t-effectif').y > cV('c-effectif-4').y)
  assert.equal(cV('l-effectif').y, 0)
  // Dimensions : 3 caractéristiques × 210 ; en-tête 64 + 5 valeurs × 58 + total 58.
  assert.deepEqual([dv.w, dv.h], [630, 412])
  // Retourner : tout revient (place, taille, cases).
  assert.deepEqual(tournerStat(v), h)
})
test('tableau statistique : « + colonne » / « + ligne » gardent leur sens dans chaque orientation', () => {
  const h = nouveauGabarit('statistique', REGLAGES_DEFAUT, 's')
  // Horizontal : + colonne = une valeur ; + ligne = la caractéristique suivante (effectif cumulé).
  assert.equal(ajouterColonne(h)!.r.colonnes, 6)
  assert.equal(ajouterLigne(h)!.r.lignesStat.cumule, true)
  assert.equal(aideAjoutStat(h, 'ligne'), 'Ajouter « Effectif cumulé »')
  assert.equal(aideAjoutStat(h, 'colonne'), 'Une valeur de plus')
  const v = tournerStat(h)!
  // Vertical : + ligne = une valeur ; + colonne = la caractéristique suivante.
  assert.equal(ajouterLigne(v)!.r.colonnes, 6)
  assert.equal(ajouterColonne(v)!.r.lignesStat.cumule, true)
  assert.equal(ajouterColonne(v)!.r.orientationStat, 'vertical')
  assert.equal(aideAjoutStat(v, 'ligne'), 'Une valeur de plus')
  let plein = h
  for (let i = 0; i < 5; i++) plein = ajouterLigne(plein) ?? plein
  assert.ok(LIGNES_TOUTES(plein))
  assert.equal(peutAjouterLigne(plein), false)
  assert.equal(ajouterLigne(plein), null)
  assert.equal(peutAjouterColonne(tournerStat(plein)!), false)
  assert.equal(peutAjouterLigne(tournerStat(plein)!), true)
  let dix = v
  for (let i = 0; i < 8; i++) dix = ajouterLigne(dix) ?? dix
  assert.equal(dix.r.colonnes, 10)
  assert.equal(peutAjouterLigne(dix), false)
})
test('tableau statistique tourné : réduit s’il ne tient plus dans la page, retourné il reprend sa taille', () => {
  const h = nouveauGabarit('statistique', { ...REGLAGES_DEFAUT, colonnes: 10 }, 's')
  const v = tournerStat(h)!
  const dv = disposer(v)
  assert.ok(v.k < h.k, `réduit (${v.k} < ${h.k})`)
  assert.ok(v.y >= 70 && v.y + dv.h * v.k <= 656 + 1e-6)
  assert.equal(v.kVoulu, h.k)
  const r = tournerStat(v)!
  assert.equal(r.k, h.k)
  assert.equal(r.kVoulu, undefined)
  // Taille changée à la main entre-temps : on la garde.
  assert.equal(tournerStat({ ...v, k: 0.5 })!.k, 0.5)
  assert.equal(tournerStat(nouveauGabarit('valeurs', REGLAGES_DEFAUT, 'x')), null)
})
// ---------- lot 1 de « projection 3 » (11/12/2026) ----------
const ids = (g: Gabarit) => disposer(g).cases.filter((c) => !c.inerte).map((c) => c.id)
const pose = (t: Gabarit['type'], r: Partial<typeof REGLAGES_DEFAUT> = {}) => nouveauGabarit(t, reglagesComplets({ ...REGLAGES_DEFAUT, ...r }), 'n')
const dansLeCadre = (g: Gabarit) => {
  const d = disposer(g)
  return d.cases.every((c) => c.x >= -0.5 && c.y >= -0.5 && c.x + c.w <= d.w + 0.5 && c.y + c.h <= d.h + 0.5)
}

test('lot 1 — réglages : absents (ancienne séance) ou abîmés → valeurs par défaut, bornés', () => {
  const r = reglagesComplets({ facteurs: 2 } as never)
  assert.deepEqual([r.degreHorner, r.formeTriangle, r.angleTriangle, r.colonnesLoi, r.esperanceLoi, r.sommeLoi, r.controleLoi, r.orientationLoi], [3, 'acutangle', 'B', 4, false, true, false, 'horizontal'])
  assert.deepEqual([r.gaussMax, r.gaussModule, r.gaussArgument, r.gaussConjugue, r.lignesPascal, r.numerosPascal, r.evidencePascal, r.formePascal, r.rempliesPascal], [5, true, false, false, 6, true, -1, 'triangle', false])
  assert.deepEqual([r.lignesLibre, r.colonnesLibre, r.enteteLigneLibre, r.enteteColonneLibre], [3, 4, true, false])
  const x = reglagesComplets({ degreHorner: 40, formeTriangle: 'carré', angleTriangle: 'Z', colonnesLoi: 1, controleLoi: 'oui', gaussMax: 0, lignesPascal: 30, evidencePascal: 12, formePascal: 'rond', lignesLibre: 0, colonnesLibre: 99 } as never)
  assert.deepEqual([x.degreHorner, x.formeTriangle, x.angleTriangle, x.colonnesLoi, x.controleLoi, x.gaussMax, x.lignesPascal, x.evidencePascal, x.formePascal, x.lignesLibre, x.colonnesLibre], [6, 'acutangle', 'B', 2, false, 2, 10, 9, 'triangle', 1, 12])
  // Ligne en évidence au-delà des lignes montrées : ramenée à la dernière.
  assert.equal(reglagesComplets({ lignesPascal: 4, evidencePascal: 8 }).evidencePascal, 3)
})
test('lot 1 — lecture tolérante : un type inconnu est ignoré (rien à dessiner, jamais d’erreur)', () => {
  assert.equal(typeConnu('horner'), true)
  assert.equal(typeConnu('histogrammes'), false)
  assert.equal(typeConnu(undefined), false)
  const d = disposer({ ...nouveauGabarit('libre', REGLAGES_DEFAUT, 'x'), type: 'histogrammes' as never })
  assert.deepEqual([d.formes.length, d.cases.length], [0, 0])
})

test('Horner : 3n + 3 cases (racine, coefficients, produits, sommes), identifiants stables, reste encadré, rien de calculé', () => {
  for (let n = 1; n <= 6; n++) {
    const g = pose('horner', { degreHorner: n })
    const l = ids(g)
    assert.equal(l.length, 3 * n + 3)
    assert.deepEqual(l.filter((i) => i.startsWith('c-')), Array.from({ length: n + 1 }, (_, j) => `c-${j}`))
    assert.deepEqual(l.filter((i) => i.startsWith('p-')), Array.from({ length: n }, (_, j) => `p-${j + 1}`))
    assert.deepEqual(l.filter((i) => i.startsWith('s-')), Array.from({ length: n + 1 }, (_, j) => `s-${j}`))
    assert.ok(l.includes('r'))
  }
  const g = avec(pose('horner'), { 'c-0': '1', 'c-1': '-6', 'c-2': '11', 'c-3': '-6', r: '1' })
  const d = disposer(g)
  const reste = d.cases.find((c) => c.id === 's-3')!
  assert.equal(reste.nom, 'reste')
  assert.equal(d.cases.find((c) => c.id === 'c-0')!.nom, 'coefficient de x³')
  const cadre = d.formes.find((f) => f.f === 'rect' && f.bord === '#b65c1f')
  assert.ok(cadre && cadre.f === 'rect' && cadre.x <= reste.x && cadre.x + cadre.w >= reste.x + reste.w && cadre.y <= reste.y, 'coin du reste encadré')
  assert.ok(d.cases.every((c) => c.latex === undefined && !c.calcule), 'rien n’est calculé')
  assert.equal(ajouterColonne(g)!.r.degreHorner, 4)
  assert.equal(peutAjouterColonne(pose('horner', { degreHorner: 6 })), false)
  assert.equal(ajouterLigne(g), null)
})

test('triangle : neuf cases (sommets, côtés, angles) dans chaque forme, mêmes identifiants, tout dans le cadre', () => {
  const attendus = ['A', 'B', 'C', 'a', 'b', 'c', 'alpha', 'beta', 'gamma']
  for (const formeTriangle of ['acutangle', 'obtusangle', 'rectangle'] as const) {
    const g = pose('triangle', { formeTriangle, angleTriangle: 'aucun' })
    assert.deepEqual([...ids(g)].sort(), [...attendus].sort())
    assert.ok(dansLeCadre(g), formeTriangle)
    // Noms par défaut : A, B, C ; a, b, c ; α, β, γ (renommables : ce sont des cases).
    const d = disposer(g)
    assert.deepEqual(['A', 'a', 'alpha'].map((id) => d.cases.find((c) => c.id === id)!.defaut), ['A', 'a', 'α'])
  }
  assert.equal(saisieVersLatex('α'), '\\alpha ')
  // Rectangle : étiquettes hypoténuse / opposé / adjacent relatives à l'angle choisi.
  const rb = disposer(pose('triangle', { formeTriangle: 'rectangle', angleTriangle: 'B' }))
  const etq = (d: ReturnType<typeof disposer>, id: string) => d.cases.find((c) => c.id === id)
  assert.equal(etq(rb, 'etq-hyp')!.latex, '\\text{hypoténuse}')
  assert.equal(etq(rb, 'etq-opp')!.latex, '\\text{côté opposé à }\\widehat{B}')
  assert.ok(rb.cases.every((c) => c.x >= -0.5 && c.x + c.w <= rb.w + 0.5))
  // Angle B : l'opposé est b = [AC] (sous le triangle), l'adjacent c = [AB] (à gauche) ; angle C : l'inverse.
  const b = etq(rb, 'b')!
  const opp = etq(rb, 'etq-opp')!
  assert.ok(Math.abs(opp.y - b.y) < 80, 'opposé à B près du côté b')
  const rc = disposer(pose('triangle', { formeTriangle: 'rectangle', angleTriangle: 'C' }))
  assert.equal(etq(rc, 'etq-opp')!.latex, '\\text{côté opposé à }\\widehat{C}')
  assert.ok(Math.abs(etq(rc, 'etq-adj')!.y - etq(rc, 'b')!.y) < 80, 'adjacent à C près du côté b')
  // Sommet renommé : l'étiquette suit.
  const renomme = disposer(avec(pose('triangle', { formeTriangle: 'rectangle', angleTriangle: 'B' }), { B: 'M' }))
  assert.equal(etq(renomme, 'etq-adj')!.latex, '\\text{côté adjacent à }\\widehat{M}')
  // Pas d'étiquette hors du triangle rectangle ou avec « aucun ».
  assert.equal(disposer(pose('triangle', { formeTriangle: 'acutangle', angleTriangle: 'B' })).cases.some((c) => c.id.startsWith('etq-')), false)
  assert.equal(disposer(pose('triangle', { formeTriangle: 'rectangle', angleTriangle: 'aucun' })).cases.some((c) => c.id.startsWith('etq-')), false)
  // Angle droit marqué (carré, pas un arc) en A.
  assert.ok(rb.formes.some((f) => f.f === 'chemin' && !f.d.includes('A ')))
  // Forme et angle suivants (barre de l'objet) : les cases tapées restent.
  const t = avec(pose('triangle'), { a: '5 cm', alpha: '40°' })
  const t2 = formeTriangleSuivante(t)!
  assert.equal(t2.r.formeTriangle, 'obtusangle')
  assert.deepEqual(t2.cases, t.cases)
  assert.equal(formeTriangleSuivante(formeTriangleSuivante(formeTriangleSuivante(t2)!)!)!.r.formeTriangle, 'obtusangle')
  assert.equal(angleTriangleSuivant(t), null)
  const tr = pose('triangle', { formeTriangle: 'rectangle', angleTriangle: 'B' })
  assert.deepEqual([angleTriangleSuivant(tr)!.r.angleTriangle, angleTriangleSuivant(angleTriangleSuivant(tr)!)!.r.angleTriangle], ['C', 'aucun'])
})

test('loi de X : lignes xᵢ, P (et en option xᵢ·P, xᵢ²·P), colonne Σ ; mêmes identifiants à la verticale', () => {
  const g = pose('loi')
  assert.deepEqual(ids(g), ['l-x', 'c-x-0', 'c-x-1', 'c-x-2', 'c-x-3', 'l-p', 'c-p-0', 'c-p-1', 'c-p-2', 'c-p-3', 't-p'])
  const d = disposer(g)
  assert.equal(d.cases.find((c) => c.id === 't-x')!.latex, '\\Sigma')
  assert.equal(saisieVersLatex(d.cases.find((c) => c.id === 'l-p')!.defaut!), 'P(X=x_i)')
  const tout = pose('loi', { esperanceLoi: true, varianceLoi: true })
  assert.equal(ids(tout).length, 4 * 6 - 1)
  assert.equal(saisieVersLatex(disposer(tout).cases.find((c) => c.id === 'l-x2p')!.defaut!), 'x_i^2\\cdot P(X=x_i)')
  const v = pose('loi', { esperanceLoi: true, varianceLoi: true, orientationLoi: 'vertical' })
  assert.deepEqual([...ids(v)].sort(), [...ids(tout)].sort())
  const dv = disposer(v)
  const cv = (id: string) => dv.cases.find((c) => c.id === id)!
  assert.ok(cv('c-x-1').x === cv('c-x-0').x && cv('c-x-1').y > cv('c-x-0').y, 'vertical : une ligne par valeur')
  // Sans colonne Σ : plus de t-…
  assert.equal(ids(pose('loi', { sommeLoi: false })).some((i) => i.startsWith('t-')), false)
  // Rien n'est calculé sans le contrôle : les cases Σ restent à remplir.
  const plein = avec(g, { 'c-p-0': '0,1', 'c-p-1': '0,2', 'c-p-2': '0,3', 'c-p-3': '0,4' })
  assert.ok(disposer(plein).cases.every((c) => !c.calcule))
})
test('loi de X : contrôle Σ P = 1 (option) — seulement si toutes les probabilités sont lisibles ; coche si 1, message sinon', () => {
  const g = pose('loi', { controleLoi: true })
  assert.deepEqual(controleLoi(g), { somme: null, juste: false })
  const partiel = avec(g, { 'c-p-0': '1/4', 'c-p-1': '1/4', 'c-p-2': '1/4' })
  assert.equal(controleLoi(partiel).somme, null)
  const d0 = disposer(partiel)
  assert.equal(d0.cases.find((c) => c.id === 't-p')!.latex, '')
  assert.match(d0.cases.find((c) => c.id === 'etq-controle')!.latex!, /dès que toutes les probabilités sont tapées/)
  assert.equal(controleLoi(avec(partiel, { 'c-p-3': 'un quart' })).somme, null)
  const juste = avec(partiel, { 'c-p-3': '0,25' })
  assert.deepEqual(controleLoi(juste), { somme: 1, juste: true })
  const dj = disposer(juste)
  const tp = dj.cases.find((c) => c.id === 't-p')!
  assert.deepEqual([tp.latex, tp.calcule, tp.inerte], ['1', true, true])
  assert.ok(dj.formes.some((f) => f.f === 'chemin' && f.bord === '#009E73'), 'coche verte')
  const faux = avec(partiel, { 'c-p-3': '0,15' })
  const df = disposer(faux)
  assert.equal(df.cases.find((c) => c.id === 't-p')!.latex, '0{,}9')
  assert.match(df.cases.find((c) => c.id === 'etq-controle')!.latex!, /vaut \} 0\{,\}9 .*doit valoir 1/)
  assert.equal(df.formes.some((f) => f.f === 'chemin' && f.bord === '#009E73'), false)
  // Hauteur constante (message réservé) : le tableau ne saute pas pendant la saisie.
  assert.equal(disposer(g).h, df.h)
})
test('loi de X : tourner, « + colonne » / « + ligne » gardent leur sens', () => {
  const h = avec(pose('loi'), { 'c-x-0': '2', 'c-p-0': '1/6' })
  const v = tournerStat(h)!
  assert.equal(v.r.orientationLoi, 'vertical')
  assert.equal(v.r.orientationStat, h.r.orientationStat)
  assert.deepEqual(v.cases, h.cases)
  assert.equal(tournerStat(v)!.r.orientationLoi, 'horizontal')
  assert.equal(ajouterColonne(h)!.r.colonnesLoi, 5)
  assert.equal(ajouterLigne(h)!.r.esperanceLoi, true)
  assert.equal(ajouterLigne(ajouterLigne(h)!)!.r.varianceLoi, true)
  assert.equal(ajouterLigne(ajouterLigne(ajouterLigne(h)!)!), null)
  assert.equal(ajouterLigne(v)!.r.colonnesLoi, 5)
  assert.equal(ajouterColonne(v)!.r.esperanceLoi, true)
})

test('plan de Gauss : cases a, b, |z|, arg z, forme trigonométrique ; point placé aux coordonnées TAPÉES seulement', () => {
  const g = pose('gauss')
  assert.deepEqual(ids(g), ['a', 'b', 'mod', 'arg', 'trig'])
  assert.equal(disposer(g).poignees!.length, 0)
  assert.equal(pointGauss(g), null)
  assert.equal(pointGauss({ ...g, zRe: '3', zIm: 'deux' }), null)
  assert.equal(pointGauss({ ...g, zRe: '6', zIm: '0' }), 'dehors')
  const z = { ...g, zRe: '3', zIm: '−2' }
  assert.deepEqual(pointGauss(z), { re: 3, im: -2 })
  const d = disposer(z)
  assert.deepEqual(ids(z), ['nz', 'a', 'b', 'mod', 'arg', 'trig'])
  assert.equal(d.poignees!.length, 1)
  // Le point est là où on l'a tapé : 3 unités à droite, 2 en bas de l'origine.
  const p = d.poignees![0]
  const U = 540 / (2 * 5 + 1.4)
  assert.ok(Math.abs(p.x - p.cx - 3 * U) < 1e-6 && Math.abs(p.y - p.cy - 2 * U) < 1e-6)
  // Module et argument ne sont JAMAIS calculés : aucune case imposée hors des étiquettes.
  assert.ok(d.cases.every((c) => c.inerte || c.latex === undefined))
  assert.ok(d.cases.every((c) => !c.calcule))
  // Options : module (segment), argument (arc), conjugué (nom z̄).
  const sans = disposer({ ...z, r: reglagesComplets({ ...z.r, gaussModule: false }) })
  assert.ok(sans.formes.length < d.formes.length)
  const conj = { ...z, r: reglagesComplets({ ...z.r, gaussConjugue: true, gaussArgument: true }) }
  assert.ok(ids(conj).includes('nzb'))
  assert.equal(saisieVersLatex(disposer(conj).cases.find((c) => c.id === 'nzb')!.defaut!), '\\overline{z}')
  assert.ok(dansLeCadre(conj))
  // Nom du point changé : les étiquettes suivent (« |w| = »).
  assert.equal(disposer(avec(z, { nz: 'w' })).cases.find((c) => c.id === 'etq-mod')!.latex, '|w| =')
})
test('plan de Gauss : point glissé accroché au demi-carreau, dans les axes', () => {
  const g = pose('gauss')
  const U = 540 / (2 * 5 + 1.4)
  assert.deepEqual(placerGauss(g, 2.2 * U, -1.4 * U), { zRe: '2', zIm: '1,5' })
  assert.deepEqual(placerGauss(g, -40 * U, 40 * U), { zRe: '−5', zIm: '−5' })
  assert.deepEqual(placerGauss(g, 0.1, 0.1), { zRe: '0', zIm: '0' })
})

test('Pascal : une case par coefficient (vides), numéros en option, ligne en évidence, forme triangle ou tableau', () => {
  for (let N = 1; N <= 10; N++) assert.equal(ids(pose('pascal', { lignesPascal: N })).length, (N * (N + 1)) / 2)
  const g = pose('pascal')
  const d = disposer(g)
  assert.ok(d.cases.filter((c) => !c.inerte).every((c) => c.defaut === undefined && c.hachuree), 'rien n’est rempli d’office')
  assert.equal(d.cases.filter((c) => c.id.startsWith('etq-n')).length, 6)
  assert.equal(disposer(pose('pascal', { numerosPascal: false })).cases.filter((c) => c.inerte).length, 0)
  // Forme tableau : mêmes identifiants, numéros n et p.
  const t = pose('pascal', { formePascal: 'tableau' })
  assert.deepEqual(ids(t), ids(g))
  assert.equal(disposer(t).cases.filter((c) => c.id.startsWith('etq-p')).length, 6)
  // Option décochée d'office : lignes 0 et 1 remplies de 1.
  const rem = disposer(pose('pascal', { rempliesPascal: true }))
  assert.deepEqual(['k0-0', 'k1-0', 'k1-1', 'k2-0'].map((id) => rem.cases.find((c) => c.id === id)!.defaut), ['1', '1', '1', undefined])
  // Ligne en évidence : un cadre orangé de plus ; aucune → 0 → … → 5 → aucune.
  const cadre = (x: Gabarit) => disposer(x).formes.filter((f) => f.f === 'rect' && f.bord === '#b65c1f').length
  assert.equal(cadre(g), 0)
  let e = g
  const vus: number[] = []
  for (let i = 0; i < 7; i++) {
    e = evidenceSuivante(e)!
    vus.push(e.r.evidencePascal)
  }
  assert.deepEqual(vus, [0, 1, 2, 3, 4, 5, -1])
  assert.equal(cadre(pose('pascal', { evidencePascal: 3 })), 1)
  assert.ok(dansLeCadre(pose('pascal', { lignesPascal: 10, evidencePascal: 9 })))
  assert.equal(ajouterLigne(g)!.r.lignesPascal, 7)
  assert.equal(peutAjouterLigne(pose('pascal', { lignesPascal: 10 })), false)
  assert.equal(ajouterColonne(g), null)
})

test('tableau libre : n × m cases vierges (1 à 12), en-têtes en option (non hachurés), + colonne / + ligne', () => {
  const g = pose('libre')
  assert.equal(ids(g).length, 12)
  const d = disposer(g)
  assert.deepEqual(d.cases.filter((c) => !c.hachuree).map((c) => c.id), ['c0-0', 'c0-1', 'c0-2', 'c0-3'])
  const deux = disposer(pose('libre', { enteteColonneLibre: true }))
  assert.equal(deux.cases.filter((c) => !c.hachuree).length, 4 + 2)
  assert.equal(disposer(pose('libre', { enteteLigneLibre: false })).cases.filter((c) => !c.hachuree).length, 0)
  assert.equal(ids(pose('libre', { lignesLibre: 12, colonnesLibre: 12 })).length, 144)
  assert.equal(ids(pose('libre', { lignesLibre: 1, colonnesLibre: 1 })).length, 1)
  assert.equal(ajouterColonne(g)!.r.colonnesLibre, 5)
  assert.equal(ajouterLigne(g)!.r.lignesLibre, 4)
  assert.equal(peutAjouterColonne(pose('libre', { colonnesLibre: 12 })), false)
  assert.equal(peutAjouterLigne(pose('libre', { lignesLibre: 12 })), false)
})

test('lot 1 — saisie libre : lettres grecques, °, √, ², ·, z̄, fonctions droites ; majuscules jamais lues en minuscules', () => {
  assert.equal(saisieVersLatex('40°'), '40^{\\circ}')
  assert.equal(saisieVersLatex('z̄'), '\\overline{z}')
  assert.equal(saisieVersLatex('alpha'), '\\alpha')
  assert.equal(saisieVersLatex('E(X)'), 'E(X)')
  assert.equal(saisieVersLatex('P(A)'), 'P(A)')
  assert.equal(saisieVersLatex('arg z'), '\\arg \\ z')
  assert.equal(saisieVersLatex('√13(cos 33,7° + i sin 33,7°)'), '\\sqrt{13}(\\cos \\ 33{,}7^{\\circ}\\ +\\ i\\ \\sin \\ 33{,}7^{\\circ})')
  assert.equal(saisieVersLatex('β = 35°'), '\\beta \\ =\\ 35^{\\circ}')
  // Inchangés : expressions, fractions, signes, texte.
  assert.deepEqual(['x+3', '1/2', '0,25', 'convexe', 'Total'].map(saisieVersLatex), ['x + 3', '\\frac{1}{2}', '0{,}25', '\\text{convexe}', '\\text{Total}'])
})

test('lot 1 — nouveaux gabarits posés : dans la page (sous la petite barre), échelle ≤ 1', () => {
  for (const t of ['horner', 'triangle', 'loi', 'gauss', 'pascal', 'libre'] as const)
    for (const r of [{}, { degreHorner: 6, formeTriangle: 'rectangle' as const, esperanceLoi: true, varianceLoi: true, controleLoi: true, lignesPascal: 10, lignesLibre: 12, colonnesLibre: 12 }]) {
      const g = pose(t, r)
      const d = disposer(g)
      assert.ok(g.k <= 1 && g.x >= 0 && g.x + d.w * g.k <= 1280 + 1 && g.y >= 96 && g.y + d.h * g.k <= 720, `${t} ${JSON.stringify(r)} : ${g.x},${g.y} k ${g.k} (${d.w} × ${d.h})`)
    }
})

// ---------- lot 2 de « projection 3 » (11/12/2026) ----------
const LOT2 = ['histogramme', 'deuxVariables', 'dichotomie', 'composition', 'solutions', 'multiplicatif', 'cadre'] as const
const tous = (g: Gabarit) => disposer(g).cases
const tex = (g: Gabarit, id: string) => tous(g).find((c) => c.id === id)?.latex

test('lot 2 — menu (quatre groupes, chaque type une fois), pastilles, réglages absents ou abîmés → défauts bornés', () => {
  assert.deepEqual(GROUPES_MENU.find((g) => g.nom === 'Autres')!.types, ['libre', 'cadre'])
  for (const t of LOT2) assert.ok(NOUVEAUX_GABARITS.includes(t) && typeConnu(t))
  const r = reglagesComplets({ facteurs: 2 } as never)
  assert.deepEqual(
    [r.modeHisto, r.colonnesHisto, r.maxHisto, r.pasHisto, r.cumulHisto, r.points2V, r.xy2V, r.x22V, r.y22V, r.somme2V, r.orientation2V],
    ['histogramme', 4, 10, 1, false, 5, true, true, false, true, 'vertical'],
  )
  assert.deepEqual([r.etapesDicho, r.fonctionDicho, r.longueurDicho, r.ordreCompo, r.troisCompo, r.domainesCompo, r.equationCercle, r.casesMulti, r.libellesMulti, r.sorteCadre, r.lignesCadre, r.titreCadre], [4, true, false, 'fg', false, true, 'sin', 3, false, 'definition', 3, true])
  const x = reglagesComplets({ modeHisto: 'camembert', colonnesHisto: 50, maxHisto: -3, points2V: 1, orientation2V: 'diagonal', etapesDicho: 0, ordreCompo: 'hf', equationCercle: 'cot', casesMulti: 12, sorteCadre: 'théorème', lignesCadre: 99 } as never)
  assert.deepEqual([x.modeHisto, x.colonnesHisto, x.maxHisto, x.points2V, x.orientation2V, x.etapesDicho, x.ordreCompo, x.equationCercle, x.casesMulti, x.sorteCadre, x.lignesCadre], ['histogramme', 10, 10, 2, 'vertical', 1, 'fg', 'sin', 8, 'definition', 10])
  // Axe de l'histogramme : plus de 40 graduations, ou un pas plus grand que l'axe → l'axe par défaut.
  assert.deepEqual([reglagesComplets({ maxHisto: 100, pasHisto: 1 }).maxHisto, reglagesComplets({ maxHisto: 5, pasHisto: 10 }).pasHisto, reglagesComplets({ maxHisto: 25, pasHisto: 5 }).maxHisto], [10, 1, 25])
})

test('histogramme : cases (bornes ou valeurs, effectifs), mêmes effectifs dans les deux formes, nom des axes', () => {
  const h = pose('histogramme')
  assert.deepEqual(ids(h), ['ay', 'ax', 'b-0', 'b-1', 'b-2', 'b-3', 'b-4', 'l-n', 'n-0', 'n-1', 'n-2', 'n-3'])
  const b = pose('histogramme', { modeHisto: 'batons', colonnesHisto: 5 })
  assert.deepEqual(ids(b), ['ay', 'ax', 'l-v', 'v-0', 'v-1', 'v-2', 'v-3', 'v-4', 'l-n', 'n-0', 'n-1', 'n-2', 'n-3', 'n-4'])
  assert.equal(tous(h).find((c) => c.id === 'ay')!.defaut, 'n_i')
  assert.ok(tous(h).filter((c) => /^(n|b)-/.test(c.id)).every((c) => c.hachuree && c.latex === undefined))
  assert.equal(ajouterColonne(h)!.r.colonnesHisto, 5)
  assert.equal(peutAjouterColonne(pose('histogramme', { colonnesHisto: 10 })), false)
  assert.equal(ajouterLigne(h), null)
})

test('histogramme : les barres se DESSINENT depuis les effectifs tapés (lisible / illisible / négatif / au-dessus de l’axe)', () => {
  const barres = (g: Gabarit) => disposer(g).formes.filter((f) => f.f === 'rect' && f.bord === '#1d52a8') as Extract<ReturnType<typeof disposer>['formes'][number], { f: 'rect' }>[]
  const vide = pose('histogramme')
  assert.equal(barres(vide).length, 0)
  const g = avec(vide, { 'n-0': '6', 'n-1': '7', 'n-2': '4', 'n-3': '3' })
  const bs = barres(g)
  assert.equal(bs.length, 4)
  // Hauteurs proportionnelles aux effectifs tapés (axe de 0 à 10 sur 300 px), barres COLLÉES (classes contiguës).
  assert.deepEqual(bs.map((r) => Math.round(r.h)), [180, 210, 120, 90])
  for (let j = 1; j < 4; j++) assert.equal(bs[j].x, bs[j - 1].x + bs[j - 1].w)
  assert.equal(lireHisto(g).message, null)
  const illisible = avec(g, { 'n-1': 'sept' })
  assert.equal(barres(illisible).length, 3)
  assert.match(lireHisto(illisible).message!, /Colonne 2 : « sept » n'est pas un nombre/)
  assert.ok(tous(illisible).find((c) => c.id === 'etq-message')!.latex!.includes('sept'))
  assert.match(lireHisto(avec(g, { 'n-2': '-4' })).message!, /négatif/)
  const haut = avec(g, { 'n-3': '12' })
  assert.equal(barres(haut).length, 3)
  assert.match(lireHisto(haut).message!, /12 dépasse l'axe \(jusqu'à 10\)/)
  assert.equal(barres(reglerAxe(haut, 15, 5)).length, 4)
  // Bâtons : un trait par valeur, séparés ; mêmes effectifs (les cases `n-j` suivent).
  const bat = { ...g, r: reglagesComplets({ ...g.r, modeHisto: 'batons' }) }
  const traits = disposer(bat).formes.filter((f) => f.f === 'rect' && f.fond === '#1d52a8' && !f.bord) as { y: number; h: number; w: number }[]
  assert.equal(traits.length, 4)
  // Bâtons : 12 px de large, posés SUR l'axe (ils ne le dépassent pas).
  assert.ok(traits.every((r) => r.w === 12 && Math.abs(r.y + r.h - traits[0].y - traits[0].h) < 1e-9))
  assert.equal(barres(bat).length, 0)
  assert.ok(disposer(g).cases.every((c) => !c.calcule), 'sans l’option, rien n’est calculé')
})
function reglerAxe(g: Gabarit, maxHisto: number, pasHisto: number): Gabarit {
  return { ...g, r: reglagesComplets({ ...g.r, maxHisto, pasHisto }) }
}

test('histogramme : polygone des effectifs cumulés (option, calculé) — seulement quand tous les effectifs sont lisibles', () => {
  const g = pose('histogramme', { cumulHisto: true, maxHisto: 20, pasHisto: 2 })
  assert.equal(cumulsHisto(g), null)
  assert.ok(tex(g, 'etq-message')!.includes('dès que tous les effectifs'))
  const presque = avec(g, { 'n-0': '6', 'n-1': '7', 'n-2': '4' })
  assert.equal(cumulsHisto(presque), null)
  assert.ok(tous(presque).filter((c) => c.id.startsWith('cum-')).every((c) => c.latex === '' && !c.calcule))
  const plein = avec(presque, { 'n-3': '3' })
  assert.deepEqual(cumulsHisto(plein), [6, 13, 17, 20])
  const cum = tous(plein).filter((c) => c.id.startsWith('cum-'))
  assert.deepEqual(cum.map((c) => c.latex), ['6', '13', '17', '20'])
  assert.ok(cum.every((c) => c.calcule && c.inerte))
  const poly = disposer(plein).formes.find((f) => f.f === 'chemin' && f.bord === '#b65c1f')
  assert.ok(poly && poly.f === 'chemin' && poly.d.split(/[ML]/).filter((x) => x.trim()).length === 5, 'cinq points (départ à 0, puis les quatre bornes supérieures)')
  assert.equal(tous(plein).find((c) => c.id === 'etq-message'), undefined)
  // Cumuls au-dessus de l'axe : message, pas de polygone.
  const court = reglerAxe(plein, 10, 1)
  assert.ok(tex(court, 'etq-message')!.includes('montent jusqu')) 
  assert.equal(disposer(court).formes.some((f) => f.f === 'chemin' && f.bord === '#b65c1f'), false)
  // Bâtons : pas de ligne cumulée.
  assert.equal(tous({ ...plein, r: reglagesComplets({ ...plein.r, modeHisto: 'batons' }) }).some((c) => c.id.startsWith('cum-')), false)
})

test('deux variables : xᵢ, yᵢ (+ xᵢyᵢ, xᵢ², yᵢ²), ligne Σ ; vertical d’office, tourner transpose (mêmes cases), + colonne / + ligne', () => {
  const g = pose('deuxVariables')
  assert.deepEqual(lignes2V(g.r).map((l) => l.id), ['x', 'y', 'xy', 'x2'])
  const l = ids(g)
  assert.equal(l.length, 4 + 4 * 5 + 3)
  assert.ok(l.includes('c-xy-4') && l.includes('t-x2') && !l.includes('t-x'))
  assert.equal(tex(g, 't-x'), '\\Sigma')
  assert.ok(tous(g).every((c) => !c.calcule), 'rien n’est calculé')
  const a0 = tous(g).find((c) => c.id === 'c-x-0')!
  const a1 = tous(g).find((c) => c.id === 'c-x-1')!
  assert.ok(a1.y > a0.y && a1.x === a0.x, 'vertical : une ligne par point')
  const t = tournerStat(avec(g, { 'c-y-2': '7' }))!
  assert.equal(t.r.orientation2V, 'horizontal')
  assert.equal(t.cases['c-y-2'], '7')
  const b1 = tous(t).find((c) => c.id === 'c-x-1')!
  assert.ok(b1.x > tous(t).find((c) => c.id === 'c-x-0')!.x)
  // Vertical : « + ligne » = un point de plus ; « + colonne » = yᵢ² (la colonne suivante).
  assert.equal(ajouterLigne(g)!.r.points2V, 6)
  assert.equal(ajouterColonne(g)!.r.y22V, true)
  assert.equal(aideAjout2V(g, 'colonne'), 'Ajouter yᵢ²')
  assert.equal(aideAjout2V(t, 'colonne'), 'Un point de plus (xᵢ ; yᵢ)')
  assert.equal(peutAjouterColonne(pose('deuxVariables', { y22V: true })), false)
  assert.ok(!ids(pose('deuxVariables', { somme2V: false })).some((i) => i.startsWith('t-')))
})

test('dichotomie : colonnes a, b, m, f(m), signe, nouvel intervalle (+ b − a), une ligne par étape, ligne f(x), rien de calculé', () => {
  const g = pose('dichotomie')
  const l = ids(g)
  assert.deepEqual(l.slice(0, 2), ['fx', 'i0'])
  assert.deepEqual(l.filter((i) => i.startsWith('h-')), ['h-a', 'h-b', 'h-m', 'h-fm', 'h-s', 'h-int'])
  assert.equal(l.length, 2 + 6 + 6 * 4)
  assert.ok(l.includes('int-3') && !l.includes('a-4'))
  assert.deepEqual(tous(g).filter((c) => /^etq-n\d/.test(c.id)).map((c) => c.latex), ['1', '2', '3', '4'])
  assert.ok(tous(g).filter((c) => !c.inerte).every((c) => c.latex === undefined && !c.calcule))
  const avecLg = pose('dichotomie', { longueurDicho: true, fonctionDicho: false })
  assert.ok(ids(avecLg).includes('lg-0') && !ids(avecLg).includes('fx'))
  const plus = ajouterLigne(avec(g, { 'a-0': '1', 's-0': '-' }))!
  assert.equal(plus.r.etapesDicho, 5)
  assert.ok(ids(plus).includes('m-4') && plus.cases['s-0'] === '-')
  assert.equal(peutAjouterLigne(pose('dichotomie', { etapesDicho: 12 })), false)
  assert.equal(ajouterColonne(g), null)
})

test('composition : machines dans l’ordre où elles agissent, noms symboliques qui suivent les noms tapés, trois machines, domaines', () => {
  assert.deepEqual(nomsMachines(reglagesComplets({})), ['g', 'f'])
  assert.deepEqual(nomsMachines(reglagesComplets({ ordreCompo: 'gf' })), ['f', 'g'])
  assert.deepEqual(nomsMachines(reglagesComplets({ troisCompo: true })), ['h', 'g', 'f'])
  assert.deepEqual(nomsMachines(reglagesComplets({ troisCompo: true, ordreCompo: 'gf' })), ['f', 'g', 'h'])
  const g = pose('composition')
  assert.deepEqual(ids(g), ['e-0', 'nom-0', 'e-1', 'nom-1', 'e-2', 'expr-0', 'dom-0', 'expr-1', 'dom-1', 'compo', 'domc'])
  assert.deepEqual([tex(g, 'etq-e1'), tex(g, 'etq-e2'), tex(g, 'etq-compo'), tex(g, 'etq-domc')], ['g(x)', 'f(g(x))', '(f \\circ g)(x) =', '\\text{dom } (f \\circ g) ='])
  // Noms TAPÉS : les noms symboliques suivent (aucun calcul).
  const u = avec(g, { 'nom-0': 'u', 'nom-1': 'v', 'e-0': '2' })
  assert.deepEqual([tex(u, 'etq-e2'), tex(u, 'etq-expr0'), tex(u, 'etq-compo')], ['v(u(x))', 'u(x) =', '(v \\circ u)(x) ='])
  assert.ok(tous(u).filter((c) => /^(e-[12]|expr|dom|compo)/.test(c.id)).every((c) => c.hachuree && c.latex === undefined))
  const gf = { ...g, r: reglagesComplets({ ...g.r, ordreCompo: 'gf' as const }) }
  assert.deepEqual([tex(gf, 'etq-e2'), tous(gf).find((c) => c.id === 'nom-0')!.defaut], ['g(f(x))', 'f'])
  const trois = pose('composition', { troisCompo: true, domainesCompo: false })
  assert.ok(ids(trois).includes('nom-2') && ids(trois).includes('e-3') && !ids(trois).some((i) => i.startsWith('dom')))
  assert.equal(tex(trois, 'etq-e3'), 'f(g(h(x)))')
})

test('solutions sur le cercle : second point placé (π − α, −α, α + π), cases vides « + 2kπ » / « + kπ », le cercle d’avant intact', () => {
  assert.deepEqual([angleSolution(30, 'sin'), angleSolution(30, 'cos'), angleSolution(30, 'tan'), angleSolution(-40, 'sin')], [150, -30, 210, 220])
  const g = pose('solutions')
  assert.equal(g.angle, '')
  const d0 = disposer(g)
  assert.equal(d0.poignees?.length ?? 0, 0)
  assert.deepEqual(ids(g), ['x1', 'x2'])
  assert.deepEqual([tex(g, 'etq-eq'), tex(g, 'etq-k1')], ['\\sin x = \\sin \\alpha', '+ k \\cdot 360^{\\circ}'])
  const a = { ...g, angle: '30' }
  const d = disposer(a)
  assert.equal(d.poignees?.[0].id, 'M')
  assert.ok(ids(a).includes('va'))
  assert.equal(tex(a, 'etq-p2'), '180^{\\circ} - \\alpha')
  // Second point : même hauteur que M pour le sinus (π − α), dessiné en vert.
  const M = d.poignees![0]
  const p2 = d.formes.find((f) => f.f === 'cercle' && f.bord === '#2f7a4f' && f.r === 12)!
  assert.ok(p2.f === 'cercle' && Math.abs(p2.cy - M.y) < 1e-6 && Math.abs(p2.cx - (2 * M.cx - M.x)) < 1e-6)
  const cos = { ...a, r: reglagesComplets({ ...a.r, equationCercle: 'cos' as const }) }
  const q = disposer(cos).formes.find((f) => f.f === 'cercle' && f.bord === '#2f7a4f' && f.r === 12)!
  assert.ok(q.f === 'cercle' && Math.abs(q.cx - M.x) < 1e-6 && Math.abs(q.cy - (2 * M.cy - M.y)) < 1e-6)
  assert.equal(tex(cos, 'etq-p2'), '-\\alpha')
  const tan = { ...a, unite: 'rad' as const, angle: 'π/6', r: reglagesComplets({ ...a.r, equationCercle: 'tan' as const }) }
  assert.deepEqual(ids(tan), ['va', 'x1'])
  // La case de la valeur a ne cache jamais le nom α (tangente : tous deux près de M, à droite).
  for (const angle of ['10', '30', '60', '-30', '150', '200']) {
    const cs = tous({ ...tan, unite: 'deg', angle })
    const [va, l1] = [cs.find((c) => c.id === 'va'), cs.find((c) => c.id === 'etq-p1')!]
    assert.ok(!va || !(va.x < l1.x + l1.w && l1.x < va.x + va.w && va.y < l1.y + l1.h && l1.y < va.y + va.h), `tan ${angle}° : a et α se chevauchent`)
  }
  assert.deepEqual([tex(tan, 'etq-k1'), tex(tan, 'etq-p2')], ['+ k\\pi', '\\alpha + \\pi'])
  assert.equal(tex({ ...a, unite: 'rad' as const, angle: 'pi/6' }, 'etq-k2'), '+ 2k\\pi')
  // Rien n'est calculé : les solutions restent vides.
  assert.ok(tous(a).filter((c) => /^x\d$/.test(c.id)).every((c) => c.hachuree && c.latex === undefined))
  // Le dessin du cercle (axes, graduations, arc de l'angle) est celui du cercle trigonométrique.
  const cercleSeul = disposer({ ...nouveauGabarit('cercle', REGLAGES_DEFAUT, 'x'), angle: '30', voir: { cos: false, sin: false } })
  for (const f of cercleSeul.formes) assert.ok(d.formes.some((x) => JSON.stringify(x) === JSON.stringify(f)))
  assert.equal(tex({ ...a, angle: 'trente' }, 'etq-p2'), undefined)
})

test('principe multiplicatif : « _ × _ × _ » (2 à 8), nombre de choix sous chaque case, produit, libellés en option', () => {
  const g = pose('multiplicatif')
  assert.deepEqual(ids(g), ['s-0', 'n-0', 's-1', 'n-1', 's-2', 'n-2', 'p'])
  assert.equal(disposer(g).formes.filter((f) => f.f === 'texte' && f.t === '×').length, 4)
  const lib = pose('multiplicatif', { libellesMulti: true, casesMulti: 8 })
  assert.equal(ids(lib).filter((i) => i.startsWith('e-')).length, 8)
  assert.equal(peutAjouterColonne(lib), false)
  assert.equal(ajouterColonne(avec(g, { 'n-0': '10' }))!.cases['n-0'], '10')
  assert.equal(ajouterColonne(g)!.r.casesMulti, 4)
  assert.ok(tous(avec(g, { 'n-0': '4', 'n-1': '3', 'n-2': '2' })).every((c) => c.latex === undefined || c.inerte), 'le produit n’est jamais calculé')
})

test('cadre du cours : cinq sortes aux couleurs des encadrés, mot écrit, titre en option, lignes alignées à gauche', () => {
  assert.deepEqual(SORTES_CADRE.map((c) => c.nom), ['Définition', 'Propriété', 'Méthode', 'Attention', 'Exemple'])
  const g = pose('cadre')
  assert.deepEqual(ids(g), ['titre', 't-0', 't-1', 't-2'])
  const d = disposer(g)
  assert.ok(d.formes.some((f) => f.f === 'texte' && f.t === 'Définition' && f.couleur === '#24603e'))
  assert.ok(d.formes.some((f) => f.f === 'rect' && f.fond === '#2f7a4f'))
  assert.ok(tous(g).filter((c) => c.id.startsWith('t-')).every((c) => c.gauche && c.hachuree))
  const att = sorteCadreSuivante(sorteCadreSuivante(sorteCadreSuivante(avec(g, { 't-0': 'a² + b² = c²' })))!)!
  assert.equal(att.r.sorteCadre, 'attention')
  assert.equal(att.cases['t-0'], 'a² + b² = c²')
  assert.ok(disposer(att).formes.some((f) => f.f === 'texte' && f.t === '⚠ Attention'))
  assert.equal(ajouterLigne(g)!.r.lignesCadre, 4)
  assert.deepEqual(ids(pose('cadre', { titreCadre: false, lignesCadre: 1 })), ['t-0'])
  assert.equal(sorteCadreSuivante(pose('libre')), null)
})

test('lot 2 — texte libre : élision et ordinal écrits en texte ; « f\'(x) » (prime) et les dispositions d’avant inchangés', () => {
  assert.equal(saisieVersLatex('le carré de l’hypoténuse'), '\\text{le}\\ \\text{carré}\\ \\text{de}\\ \\text{l’}\\text{hypoténuse}')
  assert.equal(saisieVersLatex("d'un triangle"), '\\text{d’}\\text{un}\\ \\text{triangle}')
  assert.equal(saisieVersLatex('2e chiffre'), '\\text{2e}\\ \\text{chiffre}')
  assert.ok(saisieVersLatex('1er choix').startsWith('\\text{1er}'))
  assert.ok(!saisieVersLatex("f'(x)").includes('text'))
  assert.ok(!saisieVersLatex('a² = b² + c²').includes('text'))
})

test('lot 2 — posés dans la page (sous la petite barre), échelle ≤ 1, dispositions sans erreur au maximum des réglages', () => {
  for (const t of LOT2)
    for (const r of [{}, { colonnesHisto: 10, cumulHisto: true, points2V: 12, y22V: true, orientation2V: 'horizontal' as const, etapesDicho: 12, longueurDicho: true, troisCompo: true, casesMulti: 8, libellesMulti: true, lignesCadre: 10, equationCercle: 'tan' as const }]) {
      const g = pose(t, r)
      const d = disposer({ ...g, angle: '135' })
      assert.ok(g.k <= 1 && g.x >= 0 && g.x + d.w * g.k <= 1280 + 1 && g.y >= 96 && g.y + d.h * g.k <= 720, `${t} ${JSON.stringify(r)} : ${g.x},${g.y} k ${g.k} (${d.w} × ${d.h})`)
      const vus = new Set<string>()
      for (const c of d.cases) {
        assert.ok(!vus.has(c.id), `${t} : identifiant ${c.id} en double`)
        vus.add(c.id)
        assert.ok(c.x >= -1 && c.y >= -1 && c.x + c.w <= d.w + 1 && c.y + c.h <= d.h + 1, `${t} : case ${c.id} hors du cadre`)
      }
    }
})


// ---------- lot 3 (11/12/2026) : arbre plus grand, Venn avec probabilités, droites superposées ----------

const DEFAUT2 = { g: '1', d: '+∞', gOuvert: true, dOuvert: true }
const empreinte = (t: string) => {
  let h = 0x811c9dc5
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16)
}
test('lot 3 — arbre, Venn et droite graduée d’AVANT disposés octet pour octet comme avant (relevée sur ada689e)', () => {
  const confs: [Gabarit['type'], Partial<typeof REGLAGES_DEFAUT>, Partial<Gabarit>][] = []
  for (const [niveaux, branches] of [[2, 2], [2, 3], [3, 2]]) confs.push(['arbre', { niveaux, branches }, {}])
  for (const ensembles of [2, 3]) confs.push(['venn', { ensembles }, {}])
  for (const [de, a, pas] of [[-5, 5, 1], [0, 20, 1], [-2, 2, 0.5], [0, 100, 10]])
    for (const it of [
      { intervalles: [{ g: '−2', d: '3', gOuvert: true, dOuvert: false }], combinaison: 'reunion' as const },
      { intervalles: [{ g: '-inf', d: '1', gOuvert: true, dOuvert: false }, { g: '2', d: '+∞', gOuvert: false, dOuvert: true }], combinaison: 'reunion' as const },
      { intervalles: [{ g: '-3', d: '4', gOuvert: false, dOuvert: false }, { g: '0', d: '+∞', gOuvert: true, dOuvert: true }], combinaison: 'intersection' as const },
      { intervalles: [{ g: 'x', d: '4', gOuvert: false, dOuvert: false }], combinaison: 'reunion' as const },
    ])
      confs.push(['droite', { de, a, pas }, it])
  const cases = { 'n1-0': 'R', 'p1-0': '5/8', 'f2-1': '15/56', z10: 'non A', z11: '3', e0: 'Filles', z111: '2', z000: '0,25' }
  let tout = ''
  for (const [t, r, p] of confs) tout += JSON.stringify(disposer({ ...nouveauGabarit(t, reglagesComplets({ ...REGLAGES_DEFAUT, ...r }), 'x'), ...p, cases }))
  assert.equal(empreinte(tout), 'dc489e7a')
  // Une ancienne séance (réglages sans les champs du lot 3) se relit pareil.
  let ancien = ''
  for (const [t, r, p] of confs) {
    const g = { ...nouveauGabarit(t, reglagesComplets({ ...REGLAGES_DEFAUT, ...r }), 'x'), ...p, cases }
    for (const k of ['produitArbre', 'vueVenn', 'formatVenn', 'droitesNb', 'resultatDroite'] as const) delete (g.r as Partial<typeof REGLAGES_DEFAUT>)[k]
    ancien += JSON.stringify(disposer({ ...g, r: reglagesComplets(g.r) }))
  }
  assert.equal(empreinte(ancien), 'dc489e7a')
})
test('lot 3 — réglages : absents → le gabarit d’avant ; abîmés → bornés ; 4 niveaux toujours à 2 branches, 3 × 3 permis', () => {
  const r = reglagesComplets({})
  assert.deepEqual([r.produitArbre, r.vueVenn, r.formatVenn, r.droitesNb, r.resultatDroite], [true, 'effectifs', 'fraction', 1, 'aucun'])
  const x = reglagesComplets({ niveaux: 9, branches: 3, produitArbre: 'non', vueVenn: 'x', formatVenn: 1, droitesNb: 7, resultatDroite: 'tout' } as never)
  assert.deepEqual([x.niveaux, x.branches, x.produitArbre, x.vueVenn, x.formatVenn, x.droitesNb, x.resultatDroite], [4, 2, true, 'effectifs', 'fraction', 3, 'aucun'])
  assert.deepEqual([reglagesComplets({ niveaux: 3, branches: 3 }).branches, reglagesComplets({ niveaux: 1 }).niveaux, reglagesComplets({ droitesNb: 0 }).droitesNb], [3, 2, 1])
})
test('arbre 3 × 3 et 4 niveaux : toutes les cases (événements, probabilités, produits), identifiants stables, rien de calculé', () => {
  const a33 = pose('arbre', { niveaux: 3, branches: 3 })
  const d33 = disposer(a33)
  // 3 + 9 + 27 nœuds, autant de probabilités, 27 produits.
  assert.equal(d33.cases.filter((c) => c.id.startsWith('n')).length, 39)
  assert.equal(d33.cases.filter((c) => c.id.startsWith('p')).length, 39)
  assert.equal(d33.cases.filter((c) => c.id.startsWith('f')).length, 27)
  assert.ok(d33.cases.every((c) => !c.latex && !c.calcule), 'rien de calculé')
  assert.deepEqual(['n1-0', 'n2-4', 'n3-26', 'p3-13', 'f3-0'].map((id) => d33.cases.some((c) => c.id === id)), [true, true, true, true, true])
  assert.deepEqual([d33.cases.find((c) => c.id === 'n1-2')!.defaut, d33.cases.find((c) => c.id === 'n2-5')!.defaut, d33.cases.find((c) => c.id === 'n3-26')!.defaut], ['C', 'F', 'I'])
  const d42 = disposer(pose('arbre', { niveaux: 4, branches: 2 }))
  assert.equal(d42.cases.filter((c) => c.id.startsWith('f')).length, 16)
  assert.deepEqual([d42.cases.find((c) => c.id === 'n4-0')!.defaut, d42.cases.find((c) => c.id === 'n4-1')!.defaut], ['D', 'non D'])
  // Cases dans le cadre, jamais l'une sur l'autre (les probabilités des branches non plus).
  for (const d of [d33, d42]) {
    for (const c of d.cases) assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= d.w + 0.5 && c.y + c.h <= d.h + 0.5, `${c.id} dans le cadre`)
    for (let i = 0; i < d.cases.length; i++)
      for (let j = i + 1; j < d.cases.length; j++) {
        const [p, q] = [d.cases[i], d.cases[j]]
        const recouvre = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x) > 0.5 && Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) > 0.5
        assert.ok(!recouvre, `${p.id} et ${q.id} ne se recouvrent pas`)
      }
  }
  // Lisible : 16 chemins → cases d'au moins 36 px, texte ≥ 22 px (à l'échelle 1) ; posé dans la page.
  assert.ok(Math.min(...d42.cases.map((c) => c.h)) >= 36 && Math.min(...d42.cases.filter((c) => c.id.startsWith('n')).map((c) => c.taille ?? 30)) >= 26)
  for (const g of [a33, pose('arbre', { niveaux: 4, branches: 2 })]) {
    const d = disposer(g)
    assert.ok(g.k <= 1 && g.y >= 70 && g.y + d.h * g.k <= 656 && g.x >= 0 && g.x + d.w * g.k <= 1280, `${g.r.niveaux} × ${g.r.branches} dans la page`)
  }
  // Changer un réglage garde ce qui est tapé dans les cases qui existent encore.
  const rempli = avec(pose('arbre', { niveaux: 2, branches: 3 }), { 'n1-0': 'R', 'p1-0': '1/3', 'p2-4': '1/2' })
  const plus = { ...rempli, r: reglagesComplets({ ...rempli.r, niveaux: 3 }) }
  const dp = disposer(plus)
  assert.ok(['n1-0', 'p1-0', 'p2-4'].every((id) => dp.cases.some((c) => c.id === id)) && plus.cases['p2-4'] === '1/2')
})
test('arbre : case « produit » en option, nœuds repliés (trois points, cases gardées, arbre qui regrandit), lecture tolérante', () => {
  const sans = disposer(pose('arbre', { produitArbre: false }))
  const avecP = disposer(pose('arbre'))
  assert.equal(sans.cases.filter((c) => c.id.startsWith('f')).length, 0)
  assert.ok(sans.w < avecP.w && sans.h === avecP.h)
  assert.equal(disposer(pose('arbre', { niveaux: 4, branches: 2, produitArbre: false })).cases.filter((c) => c.id.startsWith('f')).length, 0)
  let g = avec(pose('arbre', { niveaux: 3, branches: 3 }), { 'n2-4': 'X', 'p3-14': '0,2' })
  assert.deepEqual(noeudsRepliables(g).length, 12)
  const h0 = disposer(g)
  const taille0 = Math.min(...h0.cases.map((c) => c.taille ?? 30))
  g = basculerRepli(g, '1-1')!
  g = basculerRepli(g, '1-2')!
  assert.deepEqual(g.replies, ['1-1', '1-2'])
  const h1 = disposer(g)
  assert.ok(!h1.cases.some((c) => c.id === 'n2-4' || c.id === 'p3-14'), 'branches cachées')
  assert.equal(g.cases['n2-4'], 'X', 'ce qui est tapé reste')
  assert.equal(h1.cases.filter((c) => c.id.startsWith('f')).length, 9)
  assert.equal(h1.formes.filter((f) => f.f === 'cercle' && f.r === 3.5).length, 6, 'trois points après chaque nœud replié')
  assert.ok(Math.min(...h1.cases.map((c) => c.taille ?? 30)) > taille0, 'l’arbre regrandit')
  assert.deepEqual(noeudsRepliables(g).map((x) => `${x.id}${x.replie ? '+' : ''}`), ['1-0', '2-0', '2-1', '2-2', '1-1+', '1-2+'])
  g = basculerRepli(basculerRepli(g, '1-1')!, '1-2')!
  assert.equal(g.replies, undefined)
  assert.ok(disposer(g).cases.some((c) => c.id === 'n2-4') && JSON.stringify(disposer(g)) === JSON.stringify(h0), 'déplié : comme avant')
  // Nœud d'un niveau qui n'existe pas, feuille, donnée abîmée : ignorés.
  assert.equal(basculerRepli(g, '3-0'), null)
  assert.equal(basculerRepli(g, '1-7'), null)
  assert.equal(basculerRepli(pose('venn'), '1-0'), null)
  assert.deepEqual([...repliesDe({ ...g, replies: ['1-0', 'x', 4, '3-1', '2-99'] as never })], ['1-0'])
  assert.deepEqual([...repliesDe({ ...g, replies: 'oui' as never })], [])
  // Petit arbre replié : probabilités au milieu des branches (comme avant) ; grand arbre : juste avant le nœud.
  const petit = disposer(basculerRepli(pose('arbre', { niveaux: 3, branches: 2 }), '1-1')!)
  const p = petit.cases.find((c) => c.id === 'p1-0')!
  const n = petit.cases.find((c) => c.id === 'n1-0')!
  assert.ok(p.x + p.w < n.x - 30, 'au milieu de la branche')
  const grand = disposer(pose('arbre', { niveaux: 4, branches: 2 }))
  const pg = grand.cases.find((c) => c.id === 'p4-3')!
  const ng = grand.cases.find((c) => c.id === 'n4-3')!
  assert.ok(Math.abs(pg.x + pg.w - ng.x) <= 8 && Math.abs(pg.y + pg.h / 2 - (ng.y + ng.h / 2)) < 0.5, 'juste avant le nœud, à sa hauteur')
  // Notations du cours tapées : P(B|A), P_A(B), P(A ∩ B).
  assert.deepEqual(['P(B|A)', 'P_A(B)', 'P(A ∩ B)'].map(saisieVersLatex), ['P(B|A)', 'P_A(B)', 'P(A\\ \\cap \\ B)'])
})
test('Venn : vue « probabilités » comme le tableau à double entrée — n / N seulement quand toutes les zones sont tapées', () => {
  const vide = disposer(pose('venn', { vueVenn: 'probabilites' }))
  const avant = disposer(pose('venn'))
  assert.equal(vide.h, avant.h + 60)
  assert.ok(vide.cases.filter((c) => c.id.startsWith('z')).every((c) => c.latex === '' && c.inerte), 'zones vides d’office (inertes)')
  assert.ok(vide.cases.find((c) => c.id === 'etq-n')!.latex!.includes('Tapez'))
  // Mêmes places que la vue « effectifs » : rien ne saute.
  for (const c of avant.cases) {
    const v = vide.cases.find((x) => x.id === c.id)!
    assert.deepEqual([v.x, v.y, v.w, v.h], [c.x, c.y, c.w, c.h])
  }
  const g = avec(pose('venn', { vueVenn: 'probabilites' }), { z10: '12', z11: '8', z01: '15' })
  assert.ok(disposer(g).cases.filter((c) => c.id.startsWith('z')).every((c) => c.latex === ''), 'une zone vide → rien')
  const plein = avec(g, { z00: '5' })
  assert.deepEqual(effectifsVenn(plein).total, 40)
  const dp = disposer(plein)
  assert.deepEqual(['z10', 'z11', 'z01', 'z00'].map((id) => dp.cases.find((c) => c.id === id)!.latex), ['\\frac{12}{40}', '\\frac{8}{40}', '\\frac{15}{40}', '\\frac{5}{40}'])
  assert.ok(dp.cases.find((c) => c.id === 'etq-n')!.latex!.includes('N = 40'))
  const dec = disposer({ ...plein, r: reglagesComplets({ ...plein.r, formatVenn: 'decimal' }) })
  assert.deepEqual(['z10', 'z00'].map((id) => dec.cases.find((c) => c.id === id)!.latex), ['0{,}3', '0{,}125'])
  // Vue « effectifs » de la même séance : les effectifs tapés, au clavier.
  const eff = disposer({ ...plein, r: reglagesComplets({ ...plein.r, vueVenn: 'effectifs' }) })
  assert.ok(eff.cases.filter((c) => c.id.startsWith('z')).every((c) => !c.inerte && c.latex === undefined))
  // Trois ensembles : huit zones.
  const t = avec(pose('venn', { ensembles: 3, vueVenn: 'probabilites' }), { z100: '1', z010: '2', z001: '3', z110: '4', z101: '5', z011: '6', z111: '7', z000: '12' })
  const dt = disposer(t)
  assert.equal(effectifsVenn(t).total, 40)
  assert.equal(dt.cases.find((c) => c.id === 'z111')!.latex, '\\frac{7}{40}')
  assert.equal(dt.cases.filter((c) => c.id.startsWith('z') && c.latex).length, 8)
  // Effectif illisible : rien (jamais d'erreur).
  assert.equal(effectifsVenn(avec(plein, { z11: 'huit' })).total, null)
})
test('droites superposées : 1 à 3 droites sur la même graduation, nom de chaque condition à gauche, dernière droite vide', () => {
  assert.equal(droitesSuperposees(pose('droite')), false)
  const g = pose('droite', { droitesNb: 3, resultatDroite: 'intersection' })
  assert.ok(droitesSuperposees(g))
  assert.equal(g.autresDroites?.length, 2)
  assert.deepEqual(g.resultat, [])
  const d = disposer(g)
  assert.deepEqual(d.cases.map((c) => c.id), ['cond-0', 'cond-1', 'cond-2', 'etq-op'])
  assert.ok(d.cases.slice(0, 3).every((c) => c.hachuree && !c.defaut), 'noms des conditions vides d’office, hachurés')
  assert.equal(d.cases[3].latex, '\\cap')
  // Même graduation : les graduations de chaque droite ont les mêmes abscisses.
  const traits = d.formes.filter((f): f is Extract<typeof f, { f: 'ligne' }> => f.f === 'ligne' && f.x1 === f.x2 && f.y2 - f.y1 === 28)
  const parLigne = new Map<number, number[]>()
  for (const f of traits) parLigne.set(f.y1, [...(parLigne.get(f.y1) ?? []), Math.round(f.x1)])
  const abscisses = [...parLigne.values()]
  assert.ok(abscisses.length === 4 && abscisses.every((l) => l.length === 11 && l.join() === abscisses[0].join()), 'graduations alignées (quatre droites)')
  // Dernière droite : aucun bloc gardé / exclu (rien de calculé).
  const yRes = Math.max(...d.formes.filter((f): f is Extract<typeof f, { f: 'ligne' }> => f.f === 'ligne' && f.ep === 3 && f.y1 === f.y2 && f.x2 - f.x1 > 500).map((f) => f.y1))
  assert.equal(d.formes.filter((f) => f.f === 'rect' && Math.abs(f.y + f.h / 2 - yRes) < 1).length, 0)
  // La classe donne la réponse : elle est dessinée comme une condition.
  const rempli = { ...g, resultat: [{ g: '1', d: '3', gOuvert: true, dOuvert: false }] }
  assert.ok(disposer(rempli).formes.filter((f) => f.f === 'rect' && Math.abs(f.y + f.h / 2 - yRes) < 1).length >= 2)
  // Aucun pointillé vertical aux bornes (décision du professeur, 11/12/2026 : ils souffleraient la réponse).
  assert.equal(d.formes.filter((f) => f.f === 'ligne' && f.pointille).length, 0)
  // Posé dans la page, échelle ≤ 1.
  assert.ok(g.k <= 1 && g.y >= 70 && g.y + d.h * g.k <= 656 && g.x >= 0 && g.x + d.w * g.k <= 1280)
  // Une droite + dernière droite ∪ : deux rangées.
  const un = disposer(pose('droite', { resultatDroite: 'reunion' }))
  assert.deepEqual(un.cases.map((c) => [c.id, c.latex]), [['cond-0', undefined], ['etq-op', '\\cup']])
})
test('droites superposées : + droite, retirer (les suivantes remontent, noms compris), dernière droite gardée, lecture tolérante', () => {
  let g = avec(pose('droite'), { 'cond-0': 'x > -2' })
  g = ajouterDroite(g)!
  assert.equal(g.r.droitesNb, 2)
  assert.deepEqual(droitesDe(g)[1].intervalles, [DEFAUT2])
  g = ajouterDroite(avec(g, { 'cond-1': 'x > 1' }))!
  g = avec(g, { 'cond-2': 'x ≤ 4' })
  assert.equal(ajouterDroite(g), null)
  const sans2 = retirerDroite(g, 1)!
  assert.equal(sans2.r.droitesNb, 2)
  assert.deepEqual([sans2.cases['cond-0'], sans2.cases['cond-1'], sans2.cases['cond-2']], ['x > -2', 'x ≤ 4', undefined])
  assert.deepEqual(droitesDe(sans2)[1].intervalles[0].d, '4')
  const sans1 = retirerDroite(g, 0)!
  assert.deepEqual([droitesDe(sans1)[0].intervalles[0].g, sans1.cases['cond-0']], ['1', 'x > 1'])
  assert.equal(retirerDroite(pose('droite'), 0), null)
  // Dernière droite cachée puis remise : ses intervalles reviennent.
  let r = changerResultatDroite({ ...g, resultat: [{ g: '1', d: '4', gOuvert: true, dOuvert: false }] }, 'intersection')!
  r = changerResultatDroite(changerResultatDroite(r, 'aucun')!, 'reunion')!
  assert.deepEqual([r.r.resultatDroite, r.resultat?.length], ['reunion', 1])
  // Données abîmées : ignorées, jamais d'erreur.
  const abime = { ...pose('droite', { droitesNb: 3, resultatDroite: 'reunion' }), autresDroites: [null, [{ g: 2 }, { g: '0', d: '5', gOuvert: 'x' }]] as never, resultat: 'non' as never }
  const da = disposer(abime)
  assert.deepEqual(droitesDe(abime)[1].intervalles, [])
  assert.deepEqual(droitesDe(abime)[2].intervalles, [{ g: '0', d: '5', gOuvert: false, dOuvert: false }])
  assert.equal(da.cases.length, 4)
  // Saisie libre des conditions : ≤ ≥ ≠ (ou <= >= !=), « et », « ou ».
  assert.deepEqual(['x>2', 'x <= 3', 'x ≥ -1 et x < 5', 'x != 0'].map(saisieVersLatex), ['x>2', 'x\\ \\leq \\ 3', 'x\\ \\geq \\ -1\\ \\text{et}\\ x\\ <\\ 5', 'x\\ \\neq \\ 0'])
})

console.log(`\n${n} tests réussis.`)
