import { estJour, type Jour } from './planRevision'

/**
 * Plan de révision gardé dans CE navigateur (`localStorage`, clé versionnée `suivi:plan:v1`) : les
 * réglages choisis par l'élève et les cases cochées. Rien n'est envoyé. Le calcul du plan est dans
 * `planRevision.ts` (pur), l'affichage dans `routes/PlanRevisionPage.tsx`.
 *
 * Point d'accroche pour la page de classe et l'accueil : `lienPlanRevision()` construit
 * `/suivi/plan?date=AAAA-MM-JJ&niveau=…&chapitre=…&etapes=id1,id2&gen=g1,g2&type=bilan` (`gen` et
 * `type` facultatifs ; même format que `pageClasse.ts::lienPlanRevision`) — la page ouvre le plan
 * prérempli (date de l'interro publiée, étapes et exercices annoncés) ; l'élève confirme. Rien n'est
 * remplacé sans son accord.
 */

export interface PlanGarde {
  /** Premier jour du plan. */
  debut: Jour
  interro: Jour
  minutes: number
  jourLibre: number | null
  niveau: string
  /** Étapes choisies : `{slugChapitre}#{idSection}`, dans l'ordre du cours. */
  etapes: string[]
  /** Identifiants des tâches cochées. */
  faites: string[]
  /** Interro annoncée par le professeur (page de classe, « Je prépare mon interro ») : facultatif. */
  annonce?: boolean
  /** Contrôle-bilan (sinon interro). */
  bilan?: boolean
  /** Générateurs retenus par le professeur pour cette interro (ils passent en premier dans le plan). */
  gens?: string[]
  /** Nom de l'évaluation choisi par le professeur (« Contrôle », « Examen blanc »…), depuis le 28/11/2026. */
  nom?: string
  /** Identifiant de l'évaluation annoncée (page de classe) : son appareil la retrouve dans `classe:derniere`. */
  annonceId?: string
  /** Empreinte de l'annonce au moment du plan (`pageClasse.ts::signatureAnnonce`) : « Ton interro a changé ». */
  signature?: string
}

import { pointActuelDe, pointsActuelsDe } from './correspondancePointsSite'

export const CLE_PLAN = 'suivi:plan:v1'
/** Minutes par jour proposées (15 : la maquette « plan-eleve » du 27/11/2026, choix par défaut). */
export const MINUTES_POSSIBLES = [10, 15, 20, 30] as const
export const MINUTES_DEFAUT = 15

export function lirePlan(): PlanGarde | null {
  let v: unknown
  try {
    const brut = window.localStorage.getItem(CLE_PLAN)
    if (!brut) return null
    v = JSON.parse(brut)
  } catch {
    return null
  }
  if (!v || typeof v !== 'object') return null
  const p = v as Partial<PlanGarde>
  if (!estJour(p.debut) || !estJour(p.interro) || typeof p.niveau !== 'string') return null
  const minutes = MINUTES_POSSIBLES.includes(p.minutes as 10) ? (p.minutes as number) : 20
  const jourLibre = typeof p.jourLibre === 'number' && p.jourLibre >= 0 && p.jourLibre <= 6 ? p.jourLibre : null
  // Chapitre redécoupé (`correspondancePoints.ts`) : un ancien point du plan devient tous ses héritiers ; les tâches
  // cochées suivent (relire, cartes : chaque héritier ; exercice, exemple : l'héritier principal).
  const etapes = traduireEtapesPlan(p.niveau, Array.isArray(p.etapes) ? p.etapes.filter((x): x is string => typeof x === 'string') : [])
  const faites = traduireFaitesPlan(p.niveau, Array.isArray(p.faites) ? p.faites.filter((x): x is string => typeof x === 'string').slice(-2000) : [])
  const gens = Array.isArray(p.gens) ? p.gens.filter((x): x is string => typeof x === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x)).slice(0, 20) : []
  return {
    debut: p.debut,
    interro: p.interro,
    minutes,
    jourLibre,
    niveau: p.niveau,
    etapes,
    faites,
    ...(p.annonce === true ? { annonce: true } : {}),
    ...(p.bilan === true ? { bilan: true } : {}),
    ...(gens.length > 0 ? { gens } : {}),
    ...(typeof p.nom === 'string' && p.nom.trim() ? { nom: p.nom.trim().slice(0, 80) } : {}),
    ...(typeof p.annonceId === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(p.annonceId) ? { annonceId: p.annonceId } : {}),
    ...(typeof p.signature === 'string' ? { signature: p.signature.slice(0, 4000) } : {}),
  }
}

/** Étapes `chapitre#section` d'un plan gardé, anciens points remplacés par leurs héritiers (sans doublon). */
export function traduireEtapesPlan(niveau: string, etapes: string[]): string[] {
  const res: string[] = []
  for (const e of etapes) {
    const [chapitre, section] = e.split('#')
    const liste = section === undefined ? [e] : pointsActuelsDe(niveau, chapitre, [section]).map((x) => `${chapitre}#${x}`)
    for (const x of liste) if (!res.includes(x)) res.push(x)
  }
  return res
}

/** Tâches cochées d'un plan gardé (`jour:type:chapitre#section[:revue][#i]`, `planRevision.ts`) : celles d'un ancien point
 * sont recopiées sur ses héritiers (relire, cartes) ou sur son héritier principal (exercices, exemple). */
export function traduireFaitesPlan(niveau: string, faites: string[]): string[] {
  const res: string[] = []
  for (const f of faites) {
    const m = /^([^:]+):(relire|ex|exemple|cartes):([a-z0-9-]+)#([^:#]+)(.*)$/.exec(f)
    let liste = [f]
    if (m) {
      const [, jour, type, chapitre, section, reste] = m
      const tous = pointsActuelsDe(niveau, chapitre, [section])
      if (tous.length > 1 || tous[0] !== section) liste = (type === 'relire' || type === 'cartes' ? tous : [pointActuelDe(niveau, chapitre, section)]).map((x) => `${jour}:${type}:${chapitre}#${x}${reste}`)
    }
    for (const x of liste) if (!res.includes(x)) res.push(x)
  }
  return res
}

/** `false` si le stockage est indisponible (le plan vaut alors pour la visite seulement). */
export function ecrirePlan(p: PlanGarde): boolean {
  try {
    window.localStorage.setItem(CLE_PLAN, JSON.stringify(p))
    return true
  } catch {
    return false
  }
}

export function effacerPlan(): void {
  try {
    window.localStorage.removeItem(CLE_PLAN)
  } catch {
    // Stockage indisponible : rien n'était gardé.
  }
}

/** Lien vers le plan de révision, prérempli (page de classe, accueil « Je prépare mon interro »). */
export function lienPlanRevision(o: { date?: Jour; niveau?: string; chapitre?: string; etapes?: string[]; generateurs?: string[]; bilan?: boolean } = {}): string {
  const q = new URLSearchParams()
  if (o.date) q.set('date', o.date)
  if (o.niveau) q.set('niveau', o.niveau)
  if (o.chapitre) q.set('chapitre', o.chapitre)
  if (o.etapes?.length) q.set('etapes', o.etapes.join(','))
  if (o.generateurs?.length) q.set('gen', o.generateurs.join(','))
  if (o.bilan) q.set('type', 'bilan')
  const s = q.toString().replace(/%2C/g, ',')
  return `/suivi/plan${s ? `?${s}` : ''}`
}
