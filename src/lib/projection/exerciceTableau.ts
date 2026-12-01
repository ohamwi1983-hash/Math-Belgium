/**
 * « Projeter un exercice » (décision du professeur du 01/12/2026, remplace la version papier P1 du 28/11/2026) : sur la
 * diapo « S'entraîner », le VRAI générateur de ce site s'ouvre par-dessus la diapo, dans la scène — saisie, Aide, Je
 * bloque, Valider, écrans successifs, corrigé du générateur —, dans une `iframe` de même origine vers sa route réelle
 * (`/entrainement/<niveau>/<id>?projection=1`) ; la couche d'annotations de la projection reste par-dessus.
 *
 * Ce module est PUR (types, clés des pages d'annotation, lecture tolérante, échelles, messages) : aucun registre
 * d'adaptateurs n'est chargé (le générateur se charge lui-même dans l'iframe, comme pour un élève).
 *
 * Pages d'annotation : une par exercice projeté ET par écran du générateur — `x:<id>` (premier écran du premier
 * exercice), `x:<id>:e<essai>-<écran>` ensuite. L'iframe signale l'écran affiché (« Étape k / n » de
 * `BarreGenerateur`) et chaque nouvel exercice (« Nouvel exercice » du générateur) par `postMessage` : passer à
 * l'écran suivant donne une page vierge, revenir retrouve les traits. Rien n'est envoyé au serveur.
 */

/** Un exercice du générateur projeté, rattaché à la clé de la diapo « S'entraîner » d'où on l'a ouvert (`EtatProjection.exercices`). */
export interface PageExercice {
  id: string
  /** Identifiant du générateur (« gen14 »). */
  gen: string
  /** Numéro de l'exercice projeté depuis cette diapo (1, 2, 3…). */
  n: number
  /** Exercices faits dans le générateur depuis l'ouverture (0 = le premier ; « Nouvel exercice » ajoute 1). */
  essai: number
  /** Écran affiché du générateur (« Étape k / n » : k, 1-indexé ; 0 = inconnu, générateur sans écrans publiés). */
  etape: number
  /** Nombre d'écrans de l'exercice (0 = inconnu). */
  total: number
  /** Taille au tableau (indice dans `TAILLES_GENERATEUR`). */
  taille: number
}

/** Agrandissement du générateur dans la scène (A− / A+) : l'iframe est rendue sur 1 280 / k × 720 / k px puis agrandie
 * ×k (transformation CSS : pointeurs exacts, figures et champs agrandis comme le texte). */
export const TAILLES_GENERATEUR = [1, 1.15, 1.3, 1.5, 1.75, 2] as const
export const TAILLE_DEPART = 2

export const bornerTaille = (t: number) => Math.max(0, Math.min(TAILLES_GENERATEUR.length - 1, Math.round(t)))

/** Clé d'annotation d'un écran du générateur : `x:<id>` (premier écran du premier exercice), sinon `x:<id>:e<essai>-<écran>`. */
export function clePageExercice(id: string, essai = 0, etape = 0): string {
  return essai <= 0 && etape <= 1 ? `x:${id}` : `x:${id}:e${essai}-${etape}`
}

/** Clé de la page d'annotation affichée pour un exercice projeté. */
export const clePageDe = (p: PageExercice) => clePageExercice(p.id, p.essai, p.etape)

/** Essai et écran lus dans une clé de page d'exercice (null : autre page, ou ancienne page de corrigé P1 `x:<id>:<k>`). */
export function lireClePageExercice(cle: string, id: string): { essai: number; etape: number } | null {
  if (cle === `x:${id}`) return { essai: 0, etape: 1 }
  const m = cle.startsWith(`x:${id}:`) ? /^e(\d+)-(\d+)$/.exec(cle.slice(id.length + 3)) : null
  return m ? { essai: Number(m[1]), etape: Number(m[2]) } : null
}

/** Pages annotées d'un exercice projeté (au moins un élément), dans l'ordre (exercice, écran). */
export function pagesAnnoteesExercice(p: Pick<PageExercice, 'id'>, pages: Map<string, unknown[]>): { cle: string; essai: number; etape: number }[] {
  const res: { cle: string; essai: number; etape: number }[] = []
  for (const [cle, l] of pages) {
    if (!l?.length) continue
    const e = lireClePageExercice(cle, p.id)
    if (e) res.push({ cle, ...e })
  }
  return res.sort((a, b) => a.essai - b.essai || a.etape - b.etape)
}

export function nouvellePageExercice(gen: string, n: number, taille = TAILLE_DEPART): PageExercice {
  return { id: `x${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, gen, n, essai: 0, etape: 0, total: 0, taille: bornerTaille(taille) }
}

/**
 * Lecture tolérante d'un exercice gardé (conservation, message reçu). Une page de l'ancienne version papier (P1 : `code`,
 * `pas`, `page`, `reponse`, `chercher`) est lue comme un exercice du générateur au premier écran : ses traits de l'énoncé
 * (`x:<id>`) restent exportés, ceux des pages du corrigé (`x:<id>:<k>`) sont simplement ignorés. Jamais d'erreur.
 */
export function pageExerciceDepuis(p: unknown): PageExercice | null {
  if (!p || typeof p !== 'object') return null
  const x = p as Partial<PageExercice>
  if (typeof x.id !== 'string' || !x.id || typeof x.gen !== 'string' || !x.gen) return null
  const entier = (v: unknown, def: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : def)
  return { id: x.id, gen: x.gen, n: Math.max(1, entier(x.n, 1)), essai: entier(x.essai, 0), etape: entier(x.etape, 0), total: entier(x.total, 0), taille: bornerTaille(entier(x.taille, TAILLE_DEPART)) }
}

export function validerExercices(brut: unknown): Record<string, PageExercice[]> {
  const res: Record<string, PageExercice[]> = {}
  if (!brut || typeof brut !== 'object') return res
  for (const [cle, l] of Object.entries(brut as Record<string, unknown>)) {
    if (!Array.isArray(l)) continue
    const ok = l.map(pageExerciceDepuis).filter((p): p is PageExercice => p !== null)
    if (ok.length) res[cle] = ok
  }
  return res
}

/** Adresse du générateur projeté (même origine) : sa route réelle, en mode projection. */
export const urlGenerateurProjete = (chantier: string, gen: string) => `/entrainement/${encodeURIComponent(chantier)}/${encodeURIComponent(gen)}?projection=1`

// ---------- messages de l'iframe (`EntrainementPage` en mode projection) vers la projection ----------

export const SOURCE_MESSAGE_GENERATEUR = 'math-belgium-generateur'

/** Écran affiché et exercice en cours, envoyés par le générateur projeté à chaque changement. */
export interface MessageGenerateur {
  source: typeof SOURCE_MESSAGE_GENERATEUR
  type: 'ecran'
  /** Exercices commencés depuis l'ouverture (0 = le premier). */
  essai: number
  etape: number
  total: number
}

export function lireMessageGenerateur(d: unknown): MessageGenerateur | null {
  if (!d || typeof d !== 'object') return null
  const m = d as Partial<MessageGenerateur>
  if (m.source !== SOURCE_MESSAGE_GENERATEUR || m.type !== 'ecran') return null
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0)
  return { source: SOURCE_MESSAGE_GENERATEUR, type: 'ecran', essai: n(m.essai), etape: n(m.etape), total: n(m.total) }
}

/** Libellé d'un écran pour les notes et l'export (« exercice 2 · étape 3 / 4 »). */
export function libelleEcran(essai: number, etape: number, total = 0): string {
  const ex = essai > 0 ? `exercice ${essai + 1}` : ''
  const et = etape > 0 ? `étape ${etape}${total > 0 ? ` / ${total}` : ''}` : ''
  return [ex, et].filter(Boolean).join(' · ')
}
