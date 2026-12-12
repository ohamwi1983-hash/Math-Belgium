/**
 * Renvois « (cours, point 4) » des GÉNÉRATEURS traduits à l'affichage (« Renumérotation des points », 12/12/2026).
 *
 * ≈ 1 300 renvois sont écrits en dur dans les générateurs (`src/entrainement/**`), avec le numéro du SITE. On ne réécrit
 * aucun générateur : quand « Mon ordre des points » s'applique au chapitre du générateur (professeur connecté, élève qui a
 * le code de sa classe), la page du générateur traduit À L'AFFICHAGE les seules formes ANCRÉES sur « cours » :
 * « (cours, point 4) », « Cours, point 4 : … », « (cours, points 2 et 3) », « cours (point 4) », « cours, points 2 à 4 »,
 * « cours, point 3 à point 5 » — jamais un « point » seul (point A, point d'inflexion…). Aussi « « Titre d'un chapitre »,
 * point 3 » quand le titre est EXACTEMENT celui d'un chapitre de la même année (renvoi à un autre chapitre : sa
 * numérotation à lui). Point masqué : son titre (« (cours, point « Résoudre une équation ») »), comme les renvois du cours.
 *
 * `traduireRenvoisCours` est PUR (testé seul) ; `observerRenvoisCours` pose un MutationObserver (`childList`,
 * `characterData`, sous-arbre) qui traduit chaque nœud de texte AVANT que l'écran ne se dessine (microtâche), idempotent :
 * ses propres écritures sont retirées de la file (`takeRecords`) ; un nœud que React réécrit (texte source, numéros du
 * site) est retraduit ; un nœud déjà traduit qu'on déplace n'est pas retraduit. Sans réglage : aucun observateur.
 */

/** Numéro du site → numéro affiché (`null` = masqué) et titre (court) de chaque point, pour un chapitre. */
export interface TableRenvois {
  numeros: ReadonlyMap<number, number | null>
  titres: ReadonlyMap<number, string>
}

const LISTE = String.raw`\d+(?:\s*(?:,|et|ou|à)\s*(?:points?\s+)?\d+)*`
/** « cours, point 4 », « Cours, points 2 et 3 », « cours (point 4 », « cours, point 3 à point 5 ». */
const RE_COURS = new RegExp(String.raw`\b([Cc]ours)(\s*,\s*|\s*\(\s*)(points?)(\s+)(${LISTE})\b`, 'g')
/** « « Limites et asymptotes », point 3 » (titre exact d'un chapitre de la même année). */
const RE_TITRE = new RegExp(String.raw`«\s*([^«»]{3,120}?)\s*»(\s*,\s*)(points?)(\s+)(${LISTE})\b`, 'g')

/** Vrai si la table ne change rien (numérotation du site). */
export function tableIdentite(t: TableRenvois): boolean {
  for (const [site, affiche] of t.numeros) if (affiche !== site) return false
  return true
}

function enumerer(morceaux: string[], liaison: string): string {
  if (morceaux.length <= 1) return morceaux.join('')
  return `${morceaux.slice(0, -1).join(', ')} ${liaison} ${morceaux[morceaux.length - 1]}`
}

/** Traduit la liste « 4 », « 2 et 3 », « 2 à 4 », « 3 à point 5 », « 1, 2 ou 3 » ; `null` si un numéro est inconnu. */
function traduireListe(liste: string, t: TableRenvois): string | null {
  const nums = [...liste.matchAll(/\d+/g)].map((m) => Number(m[0]))
  if (nums.some((n) => !t.numeros.has(n))) return null
  const affiche = (n: number) => t.numeros.get(n) ?? null
  const nom = (n: number) => `« ${t.titres.get(n) ?? n} »`
  if (nums.length === 1) {
    const a = affiche(nums[0])
    return a === null ? nom(nums[0]) : String(a)
  }
  const plage = nums.length === 2 && /\sà\s/.test(liste)
  const liaison = /\sou\s/.test(liste) ? 'ou' : 'et'
  const membres = plage ? Array.from({ length: Math.max(0, nums[1] - nums[0] + 1) }, (_, i) => nums[0] + i) : nums
  if (membres.some((n) => !t.numeros.has(n))) return null
  const visibles = membres.map(affiche).filter((x): x is number => x !== null).sort((a, b) => a - b)
  const masques = membres.filter((n) => affiche(n) === null).map(nom)
  const contigus = visibles.length >= 2 && visibles.every((v, i) => i === 0 || v === visibles[i - 1] + 1)
  if (plage && contigus && masques.length === 0) return `${visibles[0]} à ${visibles[visibles.length - 1]}`
  return enumerer([...visibles.map(String), ...masques], liaison)
}

/**
 * Traduit les renvois d'un texte. `table` : chapitre du générateur ; `autre(titre)` : table d'un autre chapitre de la même
 * année désigné par son titre exact (ou `null`). Même texte si rien ne change.
 */
export function traduireRenvoisCours(texte: string, table: TableRenvois | null, autre?: (titre: string) => TableRenvois | null): string {
  if (!/\d/.test(texte) || !/oint/.test(texte)) return texte
  let res = texte
  if (table && /ours/.test(res)) {
    res = res.replace(RE_COURS, (tout, mot: string, sep: string, motPoint: string, esp: string, liste: string) => {
      const tr = traduireListe(liste, table)
      return tr === null ? tout : `${mot}${sep}${motPoint}${esp}${tr}`
    })
  }
  if (autre && res.includes('«')) {
    res = res.replace(RE_TITRE, (tout, titre: string, sep: string, motPoint: string, esp: string, liste: string) => {
      const t = autre(titre.trim())
      const tr = t ? traduireListe(liste, t) : null
      const fin = `${sep}${motPoint}${esp}${liste}`
      return tr === null ? tout : `${tout.slice(0, tout.length - fin.length)}${sep}${motPoint}${esp}${tr}`
    })
  }
  return res
}

/* --------------------------------------------------------------------------------- observateur du DOM */

/** Nœuds écrits par la traduction : texte source et texte rendu. */
const ecrits = new WeakMap<Text, { source: string; rendu: string }>()

/** Pose la traduction sur `racine` (document.body pour couvrir aussi les fenêtres portées hors du conteneur). Rend la
 * fonction qui l'arrête ET remet les textes source. */
export function observerRenvoisCours(racine: Node, traduire: (s: string) => string): () => void {
  const touches = new Set<Text>()
  const traiter = (n: Text, depuisReact: boolean) => {
    const deja = ecrits.get(n)
    // Nœud déjà traduit qu'on retrouve tel quel (déplacé, ou nouvelle lecture) : rien à faire.
    if (!depuisReact && deja && deja.rendu === n.data) return
    const source = n.data
    const rendu = traduire(source)
    if (rendu !== source) {
      ecrits.set(n, { source, rendu })
      touches.add(n)
      n.data = rendu
    } else if (deja) ecrits.delete(n)
  }
  const parcourir = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) return traiter(n as Text, false)
    if (n.nodeType !== Node.ELEMENT_NODE && n.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return
    if (n instanceof Element && (n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.closest('textarea, [contenteditable="true"]'))) return
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT)
    for (let t = w.nextNode(); t; t = w.nextNode()) traiter(t as Text, false)
  }
  const obs = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData' && r.target.nodeType === Node.TEXT_NODE) traiter(r.target as Text, true)
      else for (const a of r.addedNodes) parcourir(a)
    }
    // Nos propres écritures ne reviennent jamais dans la file (pas de boucle).
    obs.takeRecords()
  })
  parcourir(racine)
  obs.observe(racine, { childList: true, characterData: true, subtree: true })
  return () => {
    obs.disconnect()
    for (const n of touches) {
      const e = ecrits.get(n)
      if (e && n.data === e.rendu) n.data = e.source
      ecrits.delete(n)
    }
  }
}
