/**
 * Page « Symboles » (retour du professeur du 13/12/2026 : « pourquoi pas tan et les autres ? Le signe = ou le E à l'envers
 * barré pour “n'existe pas” ») — PUR, aucune dépendance au DOM. Une seule liste, partagée par les trois usages :
 * - les petits claviers des gabarits (`ClavierCase`) : la touche écrit `t` dans la case, que `saisieVersLatex` lit
 *   (ℝ → \mathbb{R}, ∄ → \nexists, tan → \tan…) ;
 * - l'éditeur du cadre du cours et l'outil « Texte » (mini-syntaxe du site, `renduTexte`) : la touche écrit `tex` (LaTeX),
 *   tel quel en « Formule », entre `$…$` dans une phrase (`insererSymbole`).
 * Rangés par familles (six onglets) ; vingt symboles au plus par famille (deux rangées de dix : la page tient dans la
 * taille du plus petit clavier, trois rangées dont celle des onglets).
 */

export type FamilleSymboles = 'fonctions' | 'relations' | 'ensembles' | 'logique' | 'grec' | 'divers'

export interface SymboleClavier {
  /** Ce que la touche écrit dans une case de gabarit (lu par `saisieVersLatex`). */
  t: string
  /** Curseur placé `tRecul` caractères avant la fin de `t` (« |x| » : entre les deux barres). */
  tRecul?: number
  /** LaTeX écrit dans une formule (cadre, outil « Texte »). */
  tex: string
  /** Curseur placé `texRecul` caractères avant la fin de `tex` (`\sqrt{}` : entre les accolades). */
  texRecul?: number
  /** Dessin de la touche (KaTeX) ; absent = `tex`. */
  affiche?: string
  /** Nom accessible (lecteur d'écran, bulle), en français. */
  nom: string
}

export interface Famille {
  id: FamilleSymboles
  /** Libellé court de l'onglet (une touche de 44 px). */
  court: string
  nom: string
  symboles: SymboleClavier[]
}

const S = (t: string, tex: string, nom: string, plus: Partial<SymboleClavier> = {}): SymboleClavier => ({ t, tex, nom, ...plus })

export const FAMILLES_SYMBOLES: Famille[] = [
  {
    id: 'fonctions',
    court: 'f(x)',
    nom: 'Fonctions',
    symboles: [
      S('sin ', '\\sin', 'sinus'),
      S('cos ', '\\cos', 'cosinus'),
      S('tan ', '\\tan', 'tangente'),
      S('cot ', '\\cot', 'cotangente'),
      S('arcsin ', '\\arcsin', 'arc sinus'),
      S('arccos ', '\\arccos', 'arc cosinus'),
      S('arctan ', '\\arctan', 'arc tangente'),
      S('ln ', '\\ln', 'logarithme népérien'),
      S('log ', '\\log', 'logarithme décimal'),
      S('exp ', '\\exp', 'exponentielle'),
      S('e', 'e', 'nombre e'),
      S('lim ', '\\lim', 'limite'),
      S('||', '||', 'valeur absolue', { tRecul: 1, texRecul: 1, affiche: '|x|' }),
      S('√', '\\sqrt{}', 'racine carrée', { texRecul: 1, affiche: '\\sqrt{\\phantom{x}}' }),
      S('∛', '\\sqrt[3]{}', 'racine cubique', { texRecul: 1, affiche: '\\sqrt[3]{\\phantom{x}}' }),
      S('^', '^{}', 'exposant (puissance)', { texRecul: 1, affiche: '\\square^{n}' }),
      S('_', '_{}', 'indice', { texRecul: 1, affiche: '\\square_{i}' }),
      S('′', "'", 'prime (dérivée)', { affiche: "f'" }),
      S(' ∘ ', '\\circ', 'rond (composée)'),
      S('∫', '\\int', 'intégrale'),
    ],
  },
  {
    id: 'relations',
    court: '= ≠',
    nom: 'Relations',
    symboles: [
      S(' = ', '=', 'égal'),
      S(' ≠ ', '\\neq', 'différent'),
      S(' < ', '<', 'strictement plus petit'),
      S(' > ', '>', 'strictement plus grand'),
      S(' ≤ ', '\\leq', 'plus petit ou égal'),
      S(' ≥ ', '\\geq', 'plus grand ou égal'),
      S(' ≈ ', '\\approx', 'environ égal'),
      S(' ≡ ', '\\equiv', 'identique (congru)'),
    ],
  },
  {
    id: 'ensembles',
    court: '∈ ℝ',
    nom: 'Ensembles',
    symboles: [
      S(' ∈ ', '\\in', 'appartient à'),
      S(' ∉ ', '\\notin', 'n’appartient pas à'),
      S(' ⊂ ', '\\subset', 'est inclus dans'),
      S(' ⊄ ', '\\not\\subset', 'n’est pas inclus dans'),
      S(' ∪ ', '\\cup', 'réunion'),
      S(' ∩ ', '\\cap', 'intersection'),
      S(' ∖ ', '\\setminus', 'privé de'),
      S('∅', '\\varnothing', 'ensemble vide'),
      S('ℕ', '\\mathbb{N}', 'ensemble des naturels'),
      S('ℤ', '\\mathbb{Z}', 'ensemble des entiers'),
      S('ℚ', '\\mathbb{Q}', 'ensemble des rationnels'),
      S('ℝ', '\\mathbb{R}', 'ensemble des réels'),
      S('ℂ', '\\mathbb{C}', 'ensemble des complexes'),
      S('ℝ₀', '\\mathbb{R}_0', 'réels privés de zéro'),
      S('[', '[', 'crochet ouvrant'),
      S(']', ']', 'crochet fermant'),
      S(' ; ', ';', 'point-virgule (intervalle)'),
      S('{', '\\{', 'accolade ouvrante'),
      S('}', '\\}', 'accolade fermante'),
    ],
  },
  {
    id: 'logique',
    court: '⇒ ∀',
    nom: 'Logique',
    symboles: [
      S(' ⇒ ', '\\Rightarrow', 'implique'),
      S(' ⇐ ', '\\Leftarrow', 'est impliqué par'),
      S(' ⇔ ', '\\Leftrightarrow', 'équivaut à'),
      S('∀', '\\forall', 'pour tout'),
      S('∃', '\\exists', 'il existe'),
      S('∄', '\\nexists', 'il n’existe pas'),
      S('∃!', '\\exists!', 'il existe un seul'),
      S('¬', '\\neg', 'non (négation)'),
      S(' ∧ ', '\\land', 'et (logique)'),
      S(' ∨ ', '\\lor', 'ou (logique)'),
      S(' et ', '\\text{ et }', 'et', { affiche: '\\text{et}' }),
      S(' ou ', '\\text{ ou }', 'ou', { affiche: '\\text{ou}' }),
    ],
  },
  {
    id: 'grec',
    court: 'α β',
    nom: 'Lettres grecques',
    symboles: [
      S('α', '\\alpha', 'alpha'),
      S('β', '\\beta', 'bêta'),
      S('γ', '\\gamma', 'gamma'),
      S('δ', '\\delta', 'delta'),
      S('ε', '\\varepsilon', 'epsilon'),
      S('θ', '\\theta', 'thêta'),
      S('λ', '\\lambda', 'lambda'),
      S('μ', '\\mu', 'mu'),
      S('π', '\\pi', 'pi'),
      S('ρ', '\\rho', 'rhô'),
      S('σ', '\\sigma', 'sigma'),
      S('τ', '\\tau', 'tau'),
      S('φ', '\\varphi', 'phi'),
      S('ω', '\\omega', 'oméga'),
      S('Δ', '\\Delta', 'delta majuscule'),
      S('Π', '\\Pi', 'pi majuscule'),
      S('Σ', '\\Sigma', 'sigma majuscule (somme)'),
      S('Ω', '\\Omega', 'oméga majuscule'),
    ],
  },
  {
    id: 'divers',
    court: '∞ ±',
    nom: 'Divers',
    symboles: [
      S('∞', '\\infty', 'infini'),
      S('±', '\\pm', 'plus ou moins'),
      S(' × ', '\\times', 'fois'),
      S(' · ', '\\cdot', 'point (fois)'),
      S(' ÷ ', '\\div', 'divisé par'),
      S('°', '^{\\circ}', 'degré', { affiche: '\\square^{\\circ}' }),
      S('%', '\\%', 'pour cent'),
      S('(', '(', 'parenthèse ouvrante'),
      S(')', ')', 'parenthèse fermante'),
      S(' → ', '\\to', 'tend vers (flèche)'),
      S(' ↦ ', '\\mapsto', 'a pour image'),
      S(' ⊥ ', '\\perp', 'perpendiculaire'),
      S(' ∥ ', '\\parallel', 'parallèle'),
      S('∠', '\\angle', 'angle'),
      S('!', '!', 'factorielle'),
      S('…', '\\ldots', 'points de suspension'),
    ],
  },
]

export const familleSymboles = (id: FamilleSymboles): Famille => FAMILLES_SYMBOLES.find((f) => f.id === id) ?? FAMILLES_SYMBOLES[0]

/** Où le symbole est écrit : une case de gabarit (texte lu par `saisieVersLatex`), une phrase (mini-syntaxe du site :
 * `$…$`) ou une formule entière (« Formule » de l'outil Texte et du cadre). */
export type ModeInsertion = 'case' | 'phrase' | 'formule'

/** LaTeX inséré : une commande en lettres (`\in`) est suivie d'une espace (sinon `\in x` deviendrait `\inx`). */
const texInsere = (s: SymboleClavier) => (/\\[a-zA-Z]+$/.test(s.tex) ? `${s.tex} ` : s.tex)

/** Nombre de `$` non échappés (`\$`) dans un texte. */
const dollars = (t: string) => (t.match(/(^|[^\\])\$/g) ?? []).length

/**
 * Insère un symbole à la place de la sélection [a ; b] (curseur si a = b) ; rend le nouveau texte et la place du curseur.
 * Rien n'est jamais retiré d'autre que la sélection. Règle d'une PHRASE (mini-syntaxe du site, comme l'outil « Texte ») :
 * - curseur DANS une formule `$…$` (nombre impair de `$` avant lui) : le LaTeX y est écrit tel quel ;
 * - curseur juste APRÈS une formule (`…$x$|`) : le symbole rejoint cette formule (« $x \in \mathbb{R}$ » en deux touches) ;
 * - sinon : nouvelle formule `$…$`, curseur après elle (on continue la phrase) — dans un modèle (`\sqrt{}`), entre les accolades.
 */
export function insererSymbole(valeur: string, a: number, b: number, s: SymboleClavier, mode: ModeInsertion): { valeur: string; curseur: number } {
  const debut = Math.max(0, Math.min(a, b, valeur.length))
  const fin = Math.max(debut, Math.min(Math.max(a, b), valeur.length))
  const avant = valeur.slice(0, debut)
  const apres = valeur.slice(fin)
  if (mode === 'case') {
    const v = avant + s.t + apres
    return { valeur: v, curseur: debut + s.t.length - (s.tRecul ?? 0) }
  }
  let tex = texInsere(s)
  const recul = s.texRecul ?? 0
  if (mode === 'formule' || dollars(avant) % 2 === 1) {
    // Commande en lettres juste avant (« \in » tapé sans espace) et symbole qui commence par une lettre : une espace.
    if (/\\[a-zA-Z]+$/.test(avant) && /^[a-zA-Z]/.test(tex)) tex = ` ${tex}`
    return { valeur: avant + tex + apres, curseur: debut + tex.length - recul }
  }
  if (avant.endsWith('$') && !avant.endsWith('\\$') && dollars(avant) >= 2) {
    const dedans = avant.slice(0, -1)
    if (/\\[a-zA-Z]+$/.test(dedans) && /^[a-zA-Z]/.test(tex)) tex = ` ${tex}`
    const v = `${dedans}${tex}$${apres}`
    return { valeur: v, curseur: recul ? dedans.length + tex.length - recul : dedans.length + tex.length + 1 }
  }
  const morceau = `$${tex}$`
  return { valeur: avant + morceau + apres, curseur: recul ? debut + 1 + tex.length - recul : debut + morceau.length }
}
