// Tests purs de la page « Symboles » et du cadre du cours écrit comme une zone de texte (13/12/2026) — NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-symboles.test.ts --bundle --platform=node --format=esm --outfile=<tmp>/s.mjs && node <tmp>/s.mjs
import assert from 'node:assert/strict'
import katex from 'katex'
import { renduCaseCadre, saisieVersLatex } from '../../src/lib/projection/gabarits'
import type { Gabarit } from '../../src/lib/projection/gabarits'
import { FAMILLES_SYMBOLES, insererSymbole } from '../../src/lib/projection/symboles'
import type { SymboleClavier } from '../../src/lib/projection/symboles'
import { renduTexte } from '../../src/lib/projection/posees'

let n = 0
function test(nom: string, f: () => void) {
  f()
  n++
  console.log(`✓ ${nom}`)
}
const rendable = (tex: string) => {
  katex.renderToString(tex, { throwOnError: true, strict: 'error' })
  return true
}
const sym = (nom: string): SymboleClavier => {
  for (const f of FAMILLES_SYMBOLES) for (const s of f.symboles) if (s.nom === nom) return s
  throw new Error(`symbole inconnu : ${nom}`)
}

/** Relevé sur le code d'AVANT ce chantier (d65f997) : des saisies sans les nouveaux symboles gardent leur LaTeX à l'identique. */
const AVANT: [string, string][] = [
  ["0", "0"],
  ["Théorème de Pythagore", "\\text{Théorème}\\ \\text{de}\\ \\text{Pythagore}"],
  ["Dans un triangle rectangle,", "\\text{Dans}\\ \\text{un}\\ \\text{triangle}\\ \\text{rectangle}{,}"],
  ["le carré de l’hypoténuse vaut", "\\text{le}\\ \\text{carré}\\ \\text{de}\\ \\text{l’}\\text{hypoténuse}\\ \\text{vaut}"],
  ["a² = b² + c²", "a^2\\ =\\ b^2\\ +\\ c^2"],
  ["Une fonction f est continue en a si", "\\text{Une}\\ \\text{fonction}\\ f\\ \\text{est}\\ \\text{continue}\\ \\text{en}\\ a\\ \\text{si}"],
  ["f(x) = 2x + 1", "f(x)\\ =\\ 2x\\ +\\ 1"],
  ["x+3", "x + 3"],
  ["(x-1)(x+3)", "\\left(x - 1\\right)\\,\\left(x + 3\\right)"],
  ["0,25", "0{,}25"],
  ["1/2", "\\frac{1}{2}"],
  ["-inf", "-\\infty"],
  ["+∞", "+\\infty"],
  ["‖", "\\|"],
  ["↗", "\\nearrow"],
  ["↘", "\\searrow"],
  ["+", "+"],
  ["-", "-"],
  ["non A", "\\overline{A}"],
  ["!B", "\\overline{B}"],
  ["2 P.I.", "2\\ \\text{P.I.}"],
  ["/cvx", "\\nearrow_{\\cup}"],
  ["∪", "\\cup"],
  ["E(X)", "E(X)"],
  ["P(A ∩ B)", "P(A\\ \\cap \\ B)"],
  ["x ≥ 2 et x < 5", "x\\ \\geq \\ 2\\ \\text{et}\\ x\\ <\\ 5"],
  ["x <= 3", "x\\ \\leq \\ 3"],
  ["α", "\\alpha "],
  ["alpha", "\\alpha"],
  ["cos 30°", "\\cos \\ 30^{\\circ}"],
  ["√13", "\\sqrt{13}"],
  ["√(x+1)", "\\sqrt{x + 1}"],
  ["z̄", "\\overline{z}"],
  ["x_i", "x_i"],
  ["2e", "2\\,\\mathrm{e}"],
  ["1er", "\\text{1er}"],
  ["l'aire", "\\text{l’}\\text{aire}"],
  ["f'(x)", "f'(x)"],
  ["sin x", "\\sin\\left(x\\right)"],
  ["tan x", "\\tan\\left(x\\right)"],
  ["ln 2", "\\ln\\left(2\\right)"],
  ["|x|", "\\left|x\\right|"],
  ["3·4", "3 \\times 4"],
  ["2 × 5", "2 \\times 5"],
  ["Si Δ > 0, deux racines", "\\text{Si}\\ \\Delta \\ >\\ 0{,}\\ \\text{deux}\\ \\text{racines}"],
  ["x = 2", "x\\ =\\ 2"],
  ["e", "e"],
  ["π/2", "\\frac{\\pi}{2}"],
  ["12 cm", "12\\ \\text{cm}"],
  ["a^2 + b^2", "a^2\\ +\\ b^2"],
  ["Δ = b² − 4ac", "\\Delta \\ =\\ b^2\\ -\\ 4\\text{ac}"],
  ["La dérivée de f est f'", "\\text{La}\\ \\text{dérivée}\\ \\text{de}\\ f\\ \\text{est}\\ f'"],
  ["Propriété : ...", "\\text{Propriété}\\ :\\ ..."],
  ["100 %", "100\\ \\%"],
  ["{1 ; 2 ; 3}", "\\{1\\ ;\\ 2\\ ;\\ 3\\}"],
  ["A = (2 ; 3)", "A\\ =\\ (2\\ ;\\ 3)"],
  ["θ", "\\theta "],
  ["σ²", "\\sigma ^2"],
  ["x̄ = 12,5", "\\overline{x}\\ =\\ 12{,}5"],
]

test('saisieVersLatex : saisies d’avant inchangées (relevé sur d65f997)', () => {
  assert.ok(AVANT.length >= 50)
  for (const [s, l] of AVANT) assert.equal(saisieVersLatex(s), l, s)
})

test('Familles : six, vingt symboles au plus chacune, noms en français, aucun doublon dans une famille', () => {
  assert.deepEqual(
    FAMILLES_SYMBOLES.map((f) => f.id),
    ['fonctions', 'relations', 'ensembles', 'logique', 'grec', 'divers'],
  )
  for (const f of FAMILLES_SYMBOLES) {
    assert.ok(f.symboles.length > 0 && f.symboles.length <= 20, f.id)
    assert.equal(new Set(f.symboles.map((s) => s.t)).size, f.symboles.length, f.id)
    for (const s of f.symboles) assert.ok(s.nom.length >= 2, s.nom)
  }
})

test('Chaque symbole : dessin de la touche, LaTeX inséré et case tapée rendus par KaTeX (strict)', () => {
  for (const f of FAMILLES_SYMBOLES)
    for (const s of f.symboles) {
      assert.ok(rendable(s.affiche ?? s.tex), `touche ${s.nom}`)
      assert.ok(rendable(s.tex.replace(/\{\}$/, '{x}').replace(/^[_^']/, 'x$&')), `tex ${s.nom}`)
      // Dans une case (seul, puis entre deux valeurs) : `saisieVersLatex` le lit, KaTeX le rend sans avertissement.
      // (« ^ » et « _ » seuls attendent leur exposant / indice : vérifiés avec lui.)
      for (const v of s.t === '^' || s.t === '_' ? [`x${s.t}2`] : [s.t.trim(), `x${s.t}2`]) assert.ok(rendable(saisieVersLatex(v)), `case « ${v} » → ${saisieVersLatex(v)}`)
    }
})

test('Case : symboles rendus (ℝ, ∄, ⇒, tan, arcsin, ∈, =, ℝ₀, ∛, ∘, ≈…)', () => {
  assert.equal(saisieVersLatex('ℝ'), '\\mathbb{R}')
  assert.equal(saisieVersLatex('∄'), '\\nexists ')
  assert.equal(saisieVersLatex('∄ x'), '\\nexists \\ x')
  assert.match(saisieVersLatex('A ⇒ B'), /\\Rightarrow/)
  assert.match(saisieVersLatex('A ⇔ B'), /\\Leftrightarrow/)
  assert.equal(saisieVersLatex('tan'), '\\tan ')
  assert.equal(saisieVersLatex('tan x'), '\\tan\\left(x\\right)')
  assert.equal(saisieVersLatex('arcsin'), '\\arcsin ')
  assert.match(saisieVersLatex('arcsin x'), /^\\arcsin /)
  assert.match(saisieVersLatex('arctan(x)'), /\\arctan/)
  assert.equal(saisieVersLatex('lim'), '\\lim ')
  assert.equal(saisieVersLatex('x ∈ ℝ'), 'x\\ \\in \\ \\mathbb{R}')
  assert.equal(saisieVersLatex('='), '=')
  assert.equal(saisieVersLatex('ℝ₀'), '\\mathbb{R}_{0}')
  assert.equal(saisieVersLatex('∛8'), '\\sqrt[3]{8}')
  assert.match(saisieVersLatex('f∘g'), /f\\circ g/)
  assert.match(saisieVersLatex('π ≈ 3,14'), /\\approx/)
  assert.match(saisieVersLatex('∃! x'), /\\exists!/)
  assert.match(saisieVersLatex('f′(x)'), /f'\(x\)/)
  assert.match(saisieVersLatex('A ∖ B'), /\\setminus/)
  assert.match(saisieVersLatex('x → +∞'), /\\to .*\\infty/)
})

test('Case : touches qui gardent leur sens d’avant (∞ seul, ‖, ∪ du tableau de variations)', () => {
  assert.equal(saisieVersLatex('∞'), '+\\infty')
  assert.equal(saisieVersLatex('-∞'), '-\\infty')
  assert.equal(saisieVersLatex('∪'), '\\cup')
  assert.equal(saisieVersLatex('||'), '\\|')
})

test('Insertion dans une case : à la place de la sélection, curseur après (ou dans le modèle)', () => {
  assert.deepEqual(insererSymbole('x  ℝ', 1, 2, sym('appartient à'), 'case'), { valeur: 'x ∈  ℝ', curseur: 4 })
  assert.deepEqual(insererSymbole('abc', 1, 2, sym('il n’existe pas'), 'case'), { valeur: 'a∄c', curseur: 2 })
  assert.deepEqual(insererSymbole('', 0, 0, sym('valeur absolue'), 'case'), { valeur: '||', curseur: 1 })
  assert.deepEqual(insererSymbole('x', 9, 9, sym('tangente'), 'case'), { valeur: 'xtan ', curseur: 5 })
})

test('Insertion en formule : LaTeX tel quel, espace après une commande, modèle entre accolades', () => {
  assert.deepEqual(insererSymbole('x', 1, 1, sym('appartient à'), 'formule'), { valeur: 'x\\in ', curseur: 5 })
  assert.deepEqual(insererSymbole('', 0, 0, sym('racine carrée'), 'formule'), { valeur: '\\sqrt{}', curseur: 6 })
  assert.deepEqual(insererSymbole('\\in', 3, 3, sym('nombre e'), 'formule'), { valeur: '\\in e', curseur: 5 })
  assert.equal(renduTexte({ saisie: insererSymbole('x ', 2, 2, sym('ensemble des réels'), 'formule').valeur, formule: true }).sorte, 'formule')
})

test('Insertion dans une phrase : $…$ autour, rejoint la formule juste avant, dedans tel quel', () => {
  // Nouvelle formule, curseur après elle (on continue la phrase).
  assert.deepEqual(insererSymbole('Il ', 3, 3, sym('il n’existe pas'), 'phrase'), { valeur: 'Il $\\nexists $', curseur: 14 })
  // Deux touches de suite : une seule formule « $x \in \mathbb{R}$ ».
  const a = insererSymbole('$x$', 3, 3, sym('appartient à'), 'phrase')
  assert.deepEqual(a, { valeur: '$x\\in $', curseur: 7 })
  const b = insererSymbole(a.valeur, a.curseur, a.curseur, sym('ensemble des réels'), 'phrase')
  assert.equal(b.valeur, '$x\\in \\mathbb{R}$')
  assert.equal(b.curseur, b.valeur.length)
  // Curseur DANS une formule : tel quel.
  assert.deepEqual(insererSymbole('$x  1$', 3, 3, sym('différent'), 'phrase'), { valeur: '$x \\neq  1$', curseur: 8 })
  // Modèle : curseur entre les accolades, DANS la formule.
  assert.deepEqual(insererSymbole('', 0, 0, sym('racine carrée'), 'phrase'), { valeur: '$\\sqrt{}$', curseur: 7 })
  // Rendu : une phrase (formules KaTeX dedans).
  assert.equal(renduTexte({ saisie: b.valeur, formule: false }).sorte, 'phrase')
  // « \$ » échappé : ce n'est pas la fin d'une formule.
  assert.deepEqual(insererSymbole('5 \\$', 4, 4, sym('pour cent'), 'phrase'), { valeur: '5 \\$$\\%$', curseur: 8 })
})

test('Cadre : règle de compatibilité (rendu absent = rendu d’avant, lecture tolérante)', () => {
  const base = { type: 'cadre' } as Pick<Gabarit, 'type' | 'rendus'>
  assert.equal(renduCaseCadre(base, 't-0'), null)
  assert.equal(renduCaseCadre({ ...base, rendus: {} }, 't-0'), null)
  assert.equal(renduCaseCadre({ ...base, rendus: { 't-0': 'phrase' } }, 't-0'), 'phrase')
  assert.equal(renduCaseCadre({ ...base, rendus: { 't-0': 'formule' } }, 't-0'), 'formule')
  assert.equal(renduCaseCadre({ ...base, rendus: { 't-0': 'phrase' } }, 't-1'), null)
  assert.equal(renduCaseCadre({ ...base, rendus: { 't-0': 'abime' as never } }, 't-0'), null)
  assert.equal(renduCaseCadre({ ...base, rendus: 'abime' as never }, 't-0'), null)
  assert.equal(renduCaseCadre({ type: 'signes', rendus: { 't-0': 'phrase' } }, 't-0'), null)
  // Anciennes lignes de cadre (celles de la vérification du lot 2) : même LaTeX qu'avant.
  const lignes = ['Théorème de Pythagore', 'Dans un triangle rectangle,', 'le carré de l’hypoténuse vaut', 'a² = b² + c²', 'Une fonction f est continue en a si']
  assert.equal(AVANT.filter(([s]) => lignes.includes(s)).length, lignes.length)
  for (const [s, l] of AVANT.filter(([s]) => lignes.includes(s))) assert.equal(saisieVersLatex(s), l)
})

test('Cadre en phrase / formule : même règle que l’outil « Texte »', () => {
  assert.deepEqual(renduTexte({ saisie: 'Si $\\frac{1}{x}$ et **gras**', formule: false }), { sorte: 'phrase', texte: 'Si $\\frac{1}{x}$ et **gras**' })
  assert.deepEqual(renduTexte({ saisie: 'f(x) = 2,5x', formule: true }), { sorte: 'formule', latex: 'f(x) = 2{,}5x' })
})

console.log(`\n${n} tests réussis.`)
