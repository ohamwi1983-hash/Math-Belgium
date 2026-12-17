import type { AdaptateurFeuilleExercices, BlocCorrection, EtapeCorrection, FragmentConsigne, SectionExercice } from '../entrainement/export/genererFeuilleExercices'
import { tirerSansCasParticulier, type CasParticulierFacultatif } from '../entrainement/export/casParticulierFacultatif'
import { estLignePiege } from '../entrainement/export/corrigeTableau'

/**
 * Mode « Énoncé complet » des générateurs (décision du professeur du 17/12/2026, maquette 3 : interrupteur « Pas à pas ⁄
 * Énoncé complet ») — logique PURE, sans React. L'énoncé ENTIER d'un coup (l'élève résout sur papier), puis la résolution
 * détaillée « comme au tableau » : les MÊMES sources que la feuille d'exercices, jamais une seconde rédaction —
 * - l'instance est tirée par l'adaptateur papier du générateur (`AdaptateurFeuilleExercices`, registre
 *   `lib/evaluationAdapterRegistry.ts`, déjà passé par `versionPapier` : tournures d'écran réécrites pour le papier) ; un
 *   cas particulier facultatif n'est jamais tiré d'office (même filtre que le générateur en ligne) ;
 * - l'énoncé = `enoncePapier(instance).section` (énoncé + consigne globale, vraies questions a) b) c) seulement) ;
 * - la résolution = `correctionDetaillee(instance)`, rangée par ÉTAPE comme le corrigé imprimé
 *   (`evaluationLocal.ts::appliquerEnoncePapier` + `assemblerEvaluationHtml.ts::etapesCorrigeParEtapeHtml`) : « Étape n —
 *   consigne de l'écran n », puis ses lignes ; les lignes sans étape (synthèse) à la fin ;
 * - « Vérifier » ma réponse finale : SEULEMENT quand la réponse brève de l'adaptateur (`reponseBreve`, celle de « Je vérifie »)
 *   est une valeur NUMÉRIQUE EXACTE lisible sans ambiguïté (`reponseVerifiable`) : un nombre, une fraction, une racine, π ;
 *   ou plusieurs SOLUTIONS d'une même inconnue (« x₁ = … et x₂ = … », « S = {… ; …} », ordre libre). Jamais une valeur
 *   arrondie (« ≈ »), une unité, un texte, un intervalle, une expression : alors pas de case (aucune vérification
 *   approximative inventée).
 */

/* ------------------------------------------------------------------------------ exercice complet */

/** Une étape de la résolution : « Étape n — consigne » (n = écran du générateur), puis ses lignes. */
export interface EtapeResolution {
  /** Numéro de l'étape (écran du générateur) ; `null` : lignes sans étape (synthèse finale), ou corrigé sans étapes. */
  numero: number | null
  /** Lettre de la VRAIE question papier qui couvre l'étape (énoncé à plusieurs questions a) b)…). */
  question?: string
  /** Consigne de l'écran, sans son préfixe « Étape n — » ; `null` sans titre. */
  consigne: FragmentConsigne[] | null
  lignes: EtapeCorrection[]
}

export interface ExerciceComplet {
  enonce: SectionExercice
  etapes: EtapeResolution[]
  /** Ancien corrigé (blocs) — seulement si l'adaptateur n'a pas de corrigé « comme au tableau ». */
  ancienne: BlocCorrection[] | null
  /** Réponse brève (« Je vérifie »). */
  reponseBreve: FragmentConsigne[] | null
  /** Réponse vérifiable, ou `null` : pas de case « Ta réponse finale ». */
  reponse: ReponseAttendue | null
}

type Adaptateur = AdaptateurFeuilleExercices<never>

const LETTRES = 'abcdefghijklmnopqrstuvwxyz'

/** « Étape 2 (le discriminant) — Calcule Δ. » → « Calcule Δ. » (même règle que `evaluationLocal.ts::sansPrefixeEtape`). */
export function sansPrefixeEtape(consigne: FragmentConsigne[]): FragmentConsigne[] {
  const [premier, ...suite] = consigne
  if (!premier || premier.type !== 'texte') return consigne
  const reste = premier.valeur.replace(/^Étape \d+(?: \([^)]*\))? — /, '').replace(/^Étape \d+ \(([^)]*)\) : /, '$1 : ')
  return reste === premier.valeur ? consigne : [{ ...premier, valeur: reste }, ...suite]
}

/** Tire une instance NEUVE (jamais un cas particulier facultatif, comme le générateur en ligne). `varianteId` : variante
 * choisie (catalogue de l'adaptateur, même convention que `SelecteurVarianteDev`), sinon tirage libre. */
export function tirerInstance(id: string, adaptateur: Adaptateur, varianteId?: string | null): never {
  const cas: CasParticulierFacultatif<never> | undefined = adaptateur.profilInstance ? { id: `enonce-complet:${id}`, profil: adaptateur.profilInstance, parametres: adaptateur.parametresAuChoix } : undefined
  const generer = varianteId && adaptateur.genererInstanceAvecVariante ? () => adaptateur.genererInstanceAvecVariante!(varianteId) : () => adaptateur.genererInstance()
  return tirerSansCasParticulier(cas, generer, varianteId ?? null)
}

/** Variantes proposées (celles du `SelecteurVarianteDev` : catalogue de l'adaptateur, variantes retirées exclues). */
export function variantesProposees(adaptateur: Adaptateur): { id: string; label: string }[] {
  if (!adaptateur.genererInstanceAvecVariante) return []
  return (adaptateur.catalogueVariantes ?? []).filter((v) => !v.retiree).map((v) => ({ id: v.id, label: v.label }))
}

/** Énoncé, résolution par étapes et réponse vérifiable d'une instance. */
export function exerciceComplet(adaptateur: Adaptateur, instance: never): ExerciceComplet {
  const ecrans = adaptateur.construireEnonce(instance)
  const papier = adaptateur.enoncePapier?.(instance)
  const enonce = papier?.section ?? ecrans
  const reponseBreve = papier?.reponseBreve ?? adaptateur.reponseBreve?.(instance) ?? null
  const lignes = adaptateur.correctionDetaillee?.(instance) ?? []
  const etapes = lignes.length > 0 ? rangerParEtape(lignes, ecrans, papier ? enonce : null, papier?.etapesParQuestion) : []
  return {
    enonce,
    etapes,
    ancienne: lignes.length > 0 ? null : adaptateur.construireCorrection(instance),
    reponseBreve,
    reponse: reponseBreve ? reponseVerifiable(reponseBreve) : null,
  }
}

/**
 * Lignes du corrigé rangées par étape. Énoncé papier SANS les sous-questions d'écran (cas général) : une étape par écran
 * (`sousQuestion` = lettre de l'écran), titrée par la consigne de l'écran ; renvois « sur a) et b) » réécrits « sur les
 * étapes 1 et 2 » (ou vers la lettre de la vraie question papier). Sans énoncé papier : les sous-questions sont DANS
 * l'énoncé, l'étape garde sa lettre (« a) »).
 */
export function rangerParEtape(lignes: EtapeCorrection[], ecrans: SectionExercice, papier: SectionExercice | null, etapesParQuestion?: string[][]): EtapeResolution[] {
  const nEcrans = ecrans.questions.length
  const lettre = (l?: string) => (l ? l.toLowerCase().replace(/\)$/, '') : undefined)
  const numero = (l?: string) => {
    const i = l ? LETTRES.indexOf(lettre(l)!) : -1
    return i >= 0 && i < nEcrans ? i + 1 : undefined
  }
  if (!papier) {
    // Pas d'énoncé papier : les lettres renvoient aux questions de l'énoncé affiché.
    const groupes: EtapeResolution[] = []
    for (const l of lignes) {
      const q = lettre(l.sousQuestion)
      const dernier = groupes[groupes.length - 1]
      if (dernier && dernier.question === q) dernier.lignes.push({ ...l, sousQuestion: undefined })
      else groupes.push({ numero: null, question: q, consigne: null, lignes: [{ ...l, sousQuestion: undefined }] })
    }
    return groupes
  }
  const plusieursQuestions = papier.questions.length > 1
  const questionDeLEtape = new Map<string, string>()
  etapesParQuestion?.forEach((ls, q) => ls.forEach((l) => questionDeLEtape.set(l, LETTRES[q] ?? String(q + 1))))
  const questionPapier = (l?: string) => (plusieursQuestions && l ? questionDeLEtape.get(lettre(l)!) : undefined)
  const renvoi = (l: string) => questionPapier(l) ?? numero(l)
  const reecrire = (t: string) =>
    nEcrans < 2
      ? t
      : t.replace(/\b(sur|en) ([a-z])\)(?: et ([a-z])\))?/g, (tout, prep: string, l1: string, l2?: string) => {
          const r1 = renvoi(l1)
          const r2 = l2 ? renvoi(l2) : undefined
          if (r1 === undefined || (l2 && r2 === undefined)) return tout
          const q = typeof r1 === 'string'
          if (r2 === undefined) return q ? `${prep} ${r1})` : `${prep === 'sur' ? 'sur' : 'à'} l'étape ${r1}`
          return q ? `${prep} ${r1}) et ${r2})` : `${prep === 'sur' ? 'sur les' : 'aux'} étapes ${r1} et ${r2}`
        })
  const propres = lignes.map((l) => ({ ...l, fragments: l.fragments.map((f) => (f.type === 'texte' ? { ...f, valeur: reecrire(f.valeur) } : f)) }))
  if (nEcrans < 2) return [{ numero: null, consigne: null, lignes: propres.map((l) => ({ ...l, sousQuestion: undefined })) }]
  const etapes: EtapeResolution[] = []
  ecrans.questions.forEach((q, i) => {
    const groupe = propres.filter((l) => numero(l.sousQuestion) === i + 1)
    if (groupe.length === 0) return
    etapes.push({ numero: i + 1, question: questionPapier(LETTRES[i]), consigne: sansPrefixeEtape(q.consigne), lignes: groupe.map((l) => ({ ...l, sousQuestion: undefined })) })
  })
  const reste = propres.filter((l) => numero(l.sousQuestion) === undefined)
  if (reste.length > 0) etapes.push({ numero: null, consigne: null, lignes: reste.map((l) => ({ ...l, sousQuestion: undefined })) })
  return etapes
}

/* ------------------------------------------------------------------------------ réponse vérifiable */

/** Réponse finale vérifiable : une ou plusieurs valeurs numériques EXACTES. */
export interface ReponseAttendue {
  valeurs: number[]
  /** Plusieurs solutions d'une même inconnue, ou un ensemble : l'ordre ne compte pas. */
  ordreLibre: boolean
  /** Une valeur au moins est irrationnelle (racine, π) ou une fraction non décimale : une écriture décimale tronquée en
   * est une valeur APPROCHÉE (message propre, jamais « faux »). */
  exacteNonDecimale: boolean
  /** Exemple du champ (« ex : … »), choisi pour ne valoir AUCUNE des valeurs attendues. */
  exemple: string
  /** Unité de la réponse (« cm », « ° ») : facultative dans la saisie. */
  unite: string | null
}

const RELATIONS_INTERDITES = /\\(?:approx|simeq|sim|le|ge|leq|geq|lt|gt|neq|ne|in|notin|cup|cap|infty|text|textrm|mathrm|operatorname|vec|overrightarrow|begin|lim|int|sum|mathbb|circ|pm|mp|Rightarrow|Leftrightarrow|iff)(?![a-zA-Z])|≈|<|>|%|°/

/** Unité EN FIN de la valeur (« 36\text{ cm} », « 12\ \text{km/h} », « 35^\circ ») : retirée et gardée à part. Seulement un
 * mot d'unité court (lettres, « / », ², ³, €) — jamais un mot de liaison ni une phrase. */
function extraireUnite(membre: string): { reste: string; unite: string | null } {
  const degre = /^(.*?)\s*(?:\^\s*\{?\\circ\}?|°)\s*$/.exec(membre)
  if (degre) return { reste: degre[1], unite: '°' }
  const m = /^(.*?)(?:\s|\\,|\\;|\\ |~)*\\(?:text|textrm|mathrm)\{\s*([^{}]{1,12}?)\s*\}(?:\^\{?([23])\}?)?\s*$/.exec(membre)
  if (!m) return { reste: membre, unite: null }
  const mot = m[2].replace(/\\,/g, '').trim() + (m[3] === '2' ? '²' : m[3] === '3' ? '³' : '')
  if (!/^[a-zA-Zµ€²³/.]{1,10}$/.test(mot.replace(/\s/g, '')) || /^(?:ou|et|pas|non|oui|sur|car|donc|soit|avec|sans)$/i.test(mot)) return { reste: membre, unite: null }
  return { reste: m[1], unite: mot }
}

/** Texte permis ENTRE deux formules de la réponse brève (liaison seulement). */
const LIAISON = /^\s*(?:et|ou|;|,)?\s*$/

/** Découpe à « sep » au niveau 0 (hors accolades et parenthèses). */
function decouperNiveau0(s: string, sep: string): string[] {
  const res: string[] = []
  let p = 0
  let debut = 0
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '\\') {
      // commande : on saute le nom ; « \{ » et « \} » comptent comme des accolades
      const m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i))
      if (m) {
        if (m[1] === '{' || m[1] === 'left') p++
        else if (m[1] === '}' || m[1] === 'right') p--
        i += m[0].length - 1
        continue
      }
    }
    if (c === '{' || c === '(' || c === '[') p++
    else if (c === '}' || c === ')' || c === ']') p--
    else if (p === 0 && s.startsWith(sep, i)) {
      res.push(s.slice(debut, i))
      debut = i + sep.length
      i += sep.length - 1
    }
  }
  res.push(s.slice(debut))
  return res
}

/** Retire les accolades qui entourent TOUTE la formule (« {N=1560} »). */
function sansAccoladesExterieures(s: string): string {
  let t = s.trim()
  while (t.startsWith('{') && t.endsWith('}')) {
    let p = 0
    let ferme = -1
    for (let i = 0; i < t.length; i++) {
      if (t[i] === '\\') {
        i++
        continue
      }
      if (t[i] === '{') p++
      else if (t[i] === '}') {
        p--
        if (p === 0) {
          ferme = i
          break
        }
      }
    }
    if (ferme !== t.length - 1) break
    t = t.slice(1, -1).trim()
  }
  return t
}

/* Petit évaluateur EXACT au sens « à 1e-12 près » : nombres, + − × ÷, puissances entières, fractions, racines, π. */

type Jeton = { t: 'n'; v: number } | { t: 'o'; v: string } | { t: '('; } | { t: ')' } | { t: 'f'; v: 'sqrt' } | { t: 'pi' }

function analyser(jetons: Jeton[]): number | null {
  let i = 0
  const voir = () => jetons[i]
  const somme = (): number | null => {
    let a = produit()
    if (a === null) return null
    while (voir() && voir().t === 'o' && ((voir() as { v: string }).v === '+' || (voir() as { v: string }).v === '-')) {
      const op = (jetons[i++] as { v: string }).v
      const b = produit()
      if (b === null) return null
      a = op === '+' ? a + b : a - b
    }
    return a
  }
  const debutFacteur = (j: Jeton | undefined) => !!j && (j.t === 'n' || j.t === '(' || j.t === 'f' || j.t === 'pi')
  const produit = (): number | null => {
    let a = unaire()
    if (a === null) return null
    for (;;) {
      const j = voir()
      if (j && j.t === 'o' && (j.v === '*' || j.v === '/')) {
        i++
        const b = unaire()
        if (b === null) return null
        if (j.v === '/' && b === 0) return null
        a = j.v === '*' ? a * b : a / b
      } else if (debutFacteur(j)) {
        // multiplication implicite : 2√3, 3π, 2(…)
        const b = puissance()
        if (b === null) return null
        a = a * b
      } else return a
    }
  }
  const unaire = (): number | null => {
    const j = voir()
    if (j && j.t === 'o' && (j.v === '-' || j.v === '+')) {
      i++
      const a = unaire()
      return a === null ? null : j.v === '-' ? -a : a
    }
    return puissance()
  }
  const puissance = (): number | null => {
    const a = atome()
    if (a === null) return null
    const j = voir()
    if (j && j.t === 'o' && j.v === '^') {
      i++
      const b = unaire()
      if (b === null || !Number.isInteger(b) || Math.abs(b) > 20) return null
      return a ** b
    }
    return a
  }
  const atome = (): number | null => {
    const j = jetons[i++]
    if (!j) return null
    if (j.t === 'n') return j.v
    if (j.t === 'pi') return Math.PI
    if (j.t === 'f') {
      const a = puissanceOuAtomeApresRacine()
      return a === null || a < 0 ? null : Math.sqrt(a)
    }
    if (j.t === '(') {
      const a = somme()
      if (!voir() || voir().t !== ')') return null
      i++
      return a
    }
    return null
  }
  const puissanceOuAtomeApresRacine = (): number | null => atome()
  const r = somme()
  return r !== null && i === jetons.length && Number.isFinite(r) ? r : null
}

/** LaTeX d'une VALEUR (« -\dfrac{7}{2} », « 2\sqrt{3} », « 1\,560 », « 0{,}75 ») → nombre, ou `null` si ce n'en est pas une. */
export function valeurLatex(latex: string): number | null {
  let s = sansAccoladesExterieures(latex)
  if (!s || RELATIONS_INTERDITES.test(s)) return null
  s = s
    .replace(/\\(?:left|right|displaystyle|textstyle)\b/g, '')
    .replace(/\{,\}/g, '.')
    .replace(/(\d)\s*(?:\\,|\\ |\\;|\\!|~|\\thinspace)\s*(?=\d{3}(?!\d))/g, '$1')
    .replace(/\\(?:,|;|:|!| |quad|qquad)/g, ' ')
    .replace(/\\(?:d|t)?frac\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, '(($1)/($2))')
  // fractions imbriquées une fois de plus
  s = s.replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))')
  if (/\\(?:d|t)?frac/.test(s)) return null
  s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, 'R($1)').replace(/\\sqrt\s*(\d+)/g, 'R($1)')
  s = s.replace(/\\pi\b/g, 'P').replace(/\\(?:cdot|times)/g, '*').replace(/\\div/g, '/').replace(/[{}]/g, (c) => (c === '{' ? '(' : ')'))
  if (/\\|[a-zA-Z]/.test(s.replace(/[RP]/g, ''))) return null
  return evaluerTexte(s.replace(/R/g, '√').replace(/P/g, 'π'))
}

function jetonsDe(texte: string): Jeton[] | null {
  const s = texte.replace(/\s+/g, '')
  const jetons: Jeton[] = []
  let i = 0
  while (i < s.length) {
    const reste = s.slice(i)
    const nombre = /^(\d+(?:\.\d+)?|\.\d+)/.exec(reste)
    if (nombre) {
      jetons.push({ t: 'n', v: Number(nombre[1]) })
      i += nombre[1].length
      continue
    }
    const c = s[i]
    if ('+-*/^'.includes(c)) jetons.push({ t: 'o', v: c })
    else if (c === '(') jetons.push({ t: '(' })
    else if (c === ')') jetons.push({ t: ')' })
    else if (c === '√') jetons.push({ t: 'f', v: 'sqrt' })
    else if (c === 'π') jetons.push({ t: 'pi' })
    else return null
    i++
  }
  return jetons
}

function evaluerTexte(s: string): number | null {
  const jetons = jetonsDe(s)
  if (!jetons || jetons.length === 0) return null
  return analyser(jetons)
}

/** Nom d'inconnue sans indice (« x_1 », « x_{2} », « x_\text{max} » → « x ») ; `null` si ce n'est pas un nom simple. */
function baseInconnue(gauche: string): string | null {
  const g = sansAccoladesExterieures(gauche).replace(/\s+/g, '')
  const m = /^([a-zA-Z]|\\[a-zA-Z]+)(?:_\{?[0-9a-z]+\}?)?$/.exec(g)
  return m ? m[1] : null
}

interface ItemReponse {
  valeur: number
  base: string | null
  aGauche: boolean
}

/** Une formule de la réponse brève → ses valeurs (« x = 3 », « S = \{-2\,;\,3\} », « 56-28=28 ») ou `null`. */
function itemsFormule(latex: string): { items: ItemReponse[]; ensemble: boolean; unite: string | null } | null {
  const brut = sansAccoladesExterieures(latex.trim().replace(/[.,;]\s*$/, ''))
  const { reste, unite } = extraireUnite(brut)
  const s = reste.trim()
  if (!s || RELATIONS_INTERDITES.test(s)) return null
  // « x = a \text{ ou } x = b » : déjà refusé (\text) ; « x = a \;\text{ou}\; … » idem — pas de cas ambigu.
  const membres = decouperNiveau0(s, '=').map((m) => m.trim())
  if (membres.some((m) => m === '')) return null
  const dernier = membres[membres.length - 1]
  const ensemble = /^\\\{(.*)\\\}$/.exec(dernier.replace(/\\left|\\right/g, '').trim())
  let gauche: string | null = null
  if (membres.length > 1) {
    // chaîne « 56-28=28 » : tous les membres sont des nombres ; sinon le premier est le nom (un seul nom permis)
    const premierNombre = valeurLatex(membres[0]) !== null
    if (!premierNombre) gauche = membres[0]
    const milieu = membres.slice(premierNombre ? 0 : 1, -1)
    if (milieu.some((m) => valeurLatex(m) === null)) return null
  }
  const base = gauche === null ? null : baseInconnue(gauche)
  if (ensemble) {
    if (gauche !== null && !/^S$|^\\mathcal\{S\}$/.test(gauche.replace(/\s+/g, ''))) return null
    const elements = decouperNiveau0(ensemble[1], ';').map((e) => e.trim()).filter((e) => e !== '')
    const valeurs = elements.map(valeurLatex)
    if (valeurs.length === 0 || valeurs.some((v) => v === null)) return null
    return { items: (valeurs as number[]).map((v) => ({ valeur: v, base: 'S', aGauche: true })), ensemble: true, unite }
  }
  const v = valeurLatex(dernier)
  if (v === null) return null
  return { items: [{ valeur: v, base, aGauche: gauche !== null }], ensemble: false, unite }
}

const EXEMPLES = ['13/7', '-41', '2,5', '17/3', '-1/9', '83']

/**
 * Réponse brève → réponse vérifiable, ou `null` (pas de case). Accepté : une seule formule numérique (avec ou sans nom
 * « x = »), ou plusieurs formules d'une MÊME inconnue séparées par « et », « ou », « ; », ou un ensemble « S = {… ; …} ».
 * Refusé : tout texte autre qu'une liaison, une valeur approchée, une unité, un intervalle, une expression littérale, deux
 * grandeurs différentes (« a = 2 et b = 3 » : l'ordre de saisie serait ambigu).
 */
export function reponseVerifiable(reponseBreve: FragmentConsigne[]): ReponseAttendue | null {
  const formules = reponseBreve.filter((f) => f.type === 'latex')
  if (formules.length === 0) return null
  const textes = reponseBreve.filter((f) => f.type === 'texte')
  // Texte permis : liaisons entre deux formules, point final.
  for (let k = 0; k < reponseBreve.length; k++) {
    const f = reponseBreve[k]
    if (f.type !== 'texte') continue
    const t = f.valeur.trim()
    const dernierFragment = k === reponseBreve.length - 1
    // Étiquette en tête (« Hauteur : »), sans chiffre ni mot de verdict : elle nomme la valeur, rien de plus.
    const etiquette = k === 0 && /^[A-Za-zÀ-ÿ’' ]{1,40}:$/.test(t) && !/\b(?:oui|non|aucun|aucune|impossible|pas)\b/i.test(t)
    if (!etiquette && (dernierFragment ? !/^[.]?$/.test(t) : !LIAISON.test(t))) return null
  }
  void textes
  const items: ItemReponse[] = []
  let ensemble = false
  const unites = new Set<string | null>()
  for (const f of formules) {
    const r = itemsFormule(f.valeur)
    if (!r) return null
    items.push(...r.items)
    ensemble ||= r.ensemble
    unites.add(r.unite)
  }
  if (unites.size > 1) return null
  const unite = [...unites][0] ?? null
  if (items.length === 0 || items.length > 6) return null
  if (items.length > 1 && !ensemble) {
    // Plusieurs valeurs : les solutions d'UNE inconnue (x₁, x₂ ou x et x), jamais des grandeurs différentes.
    const bases = new Set(items.map((x) => x.base))
    if (bases.size !== 1 || items[0].base === null) return null
  }
  if (ensemble && formules.length > 1) return null
  const valeurs = items.map((x) => x.valeur)
  const latexTout = formules.map((f) => f.valeur).join(' ')
  const exacteNonDecimale = /\\sqrt|\\pi/.test(latexTout) || valeurs.some((v) => !estDecimalFini(v))
  const autresQue = (v: number) => !valeurs.some((w) => egal(v, w))
  const choix = EXEMPLES.filter((e) => autresQue(lireNombreSaisi(e) ?? NaN))
  const exemple = valeurs.length === 1 ? choix[0] : `${choix[0]} et ${choix[1]}`
  return { valeurs, ordreLibre: items.length > 1, exacteNonDecimale, exemple, unite }
}

function estDecimalFini(v: number): boolean {
  // décimal à au plus 6 chiffres après la virgule (0,75 ; 12,5) : une fraction comme 1/3 ou une racine n'en est pas un
  return Math.abs(v * 1e6 - Math.round(v * 1e6)) < 1e-6
}

function egal(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b))
}

/** Un nombre tapé (« −3,5 », « 7/2 », « 2√3 », « sqrt(3) », « 3pi », « 1 560 ») → valeur, ou `null` (illisible). */
export function lireNombreSaisi(brut: string): number | null {
  let s = brut
    .trim()
    .replace(/[−–—]/g, '-')
    .replace(/[×·*]/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
  // nom « x = » ou « x₁ = » éventuel : seule compte la valeur après le dernier « = »
  if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1)
  s = s.replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1').replace(/(\d),(\d)/g, '$1.$2')
  s = s.replace(/(?:sqrt|racine|rac)\s*/gi, '√').replace(/pi/gi, 'π')
  if (/[a-zA-Z,]/.test(s)) return null
  return evaluerTexte(s)
}

export type VerdictReponse = { statut: 'juste' | 'faux' | 'approchee' | 'illisible'; message: string }

export const MESSAGE_ILLISIBLE_REPONSE =
  'Réponse non reconnue : écris un nombre, par exemple 7/2, −2,5, 2√3 (ou 2sqrt(3)) ; plusieurs valeurs : sépare-les par « et ». Cette saisie ne compte pas comme une tentative.'

/** Vérifie la réponse finale tapée (frappe jamais filtrée : seule la lecture juge). */
export function verifierReponse(saisie: string, attendue: ReponseAttendue): VerdictReponse {
  const morceaux = saisie
    .split(/\s*(?:;|\bet\b|\bou\b|&)\s*/i)
    .map((m) => m.trim())
    .filter((m) => m !== '')
  const sansUnite = (m: string) => {
    if (!attendue.unite) return m
    const u = attendue.unite === '°' ? '(?:°|degrés?)' : attendue.unite.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&').replace(/²/g, '(?:²|2|\\^2)').replace(/³/g, '(?:³|3|\\^3)')
    return m.replace(new RegExp(`\\s*${u}\\s*$`, 'i'), '')
  }
  const lues = morceaux.map((m) => lireNombreSaisi(sansUnite(m)))
  if (morceaux.length === 0 || lues.some((v) => v === null)) return { statut: 'illisible', message: MESSAGE_ILLISIBLE_REPONSE }
  const valeurs = lues as number[]
  const restantes = [...attendue.valeurs]
  let toutesJustes = valeurs.length === restantes.length
  if (toutesJustes) {
    if (attendue.ordreLibre) {
      for (const v of valeurs) {
        const k = restantes.findIndex((w) => egal(v, w))
        if (k < 0) {
          toutesJustes = false
          break
        }
        restantes.splice(k, 1)
      }
    } else toutesJustes = valeurs.every((v, k) => egal(v, attendue.valeurs[k]))
  }
  if (toutesJustes) return { statut: 'juste', message: 'Juste ! Compare ta démarche avec la résolution détaillée.' }
  // Valeur approchée d'une valeur exacte (racine, π, fraction non décimale) : dite, jamais « faux ».
  const decimale = (m: string) => /\d[.,]\d/.test(m) && !/√|sqrt|rac|π|pi|\//i.test(m)
  if (
    attendue.exacteNonDecimale &&
    valeurs.length === attendue.valeurs.length &&
    morceaux.some(decimale) &&
    valeurs.every((v) => attendue.valeurs.some((w) => Math.abs(v - w) <= 0.01 * Math.max(1, Math.abs(w))))
  ) {
    return { statut: 'approchee', message: 'C’est une valeur approchée : on demande la valeur exacte (fraction, racine ou π). Cette saisie ne compte pas comme une tentative.' }
  }
  return { statut: 'faux', message: 'Ce n’est pas la réponse attendue. Relis ta démarche, puis ouvre la résolution détaillée.' }
}

/* ------------------------------------------------------------------------------ projection : pas à pas */

/** Nombre de « pas » de la résolution projetée : une ligne de corrigé par clic (le titre d'une étape vient avec sa
 * première ligne ; les pièges d'une étape à la fin de celle-ci). Ancien corrigé : un bloc par clic. */
export function nombreDePas(ex: Pick<ExerciceComplet, 'etapes' | 'ancienne'>): number {
  if (ex.etapes.length > 0) return ex.etapes.reduce((s, e) => s + e.lignes.length, 0)
  return ex.ancienne?.length ?? 0
}

/** Lignes d'une étape dans l'ordre d'affichage (lignes normales puis pièges, comme le corrigé imprimé). */
export function lignesDansLOrdre(lignes: EtapeCorrection[]): EtapeCorrection[] {
  return [...lignes.filter((l) => !estLignePiege(l)), ...lignes.filter(estLignePiege)]
}
