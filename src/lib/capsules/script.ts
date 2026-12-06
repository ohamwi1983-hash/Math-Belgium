/**
 * Capsules vocales (outil de l'administrateur, `/admin/capsules`) — logique PURE : lecture et
 * validation du script JSON, modèle de rythme du prompteur, durées estimées, identifiant du script,
 * contenu de `durees.json`. Aucune dépendance au DOM. Schéma documenté dans `docs/capsules-vocales.md`.
 *
 * Le modèle de rythme reprend À L'IDENTIQUE le prototype validé par le professeur
 * (`(0,065 × n + 0,15) / k` par mot, pauses de ponctuation, `k = wpm / 150`) : la durée estimée sert
 * de cible à l'animation, elle ne doit pas changer d'une version à l'autre.
 */

export const WPM_MIN = 90
export const WPM_MAX = 190
export const WPM_PAS = 5
export const WPM_DEFAUT = 140
/** Vitesse de référence du modèle (k = wpm / 150). */
export const WPM_BASE = 150
/** Durée maximale d'une pastille de silence `[Xs]`, en secondes. */
export const PAUSE_MAX = 30

export interface SceneCapsule {
  id: number
  titre: string
  /** Rappel de ce qui est à l'écran (texte brut, jamais injecté en HTML). */
  ecran: string
  /** Texte à dire, avec les pastilles `[1.5s]`. */
  texte: string
}

export interface ScriptCapsule {
  version: 1
  titre: string
  niveau: string
  chapitre: string
  etape: string
  scenes: SceneCapsule[]
}

export type ResultatLecture = { ok: true; script: ScriptCapsule; id: string } | { ok: false; erreurs: string[] }

/** Une pastille de silence bien écrite : `[1s]`, `[0.8s]`, `[1.5s]` (point décimal, suivi de « s »). */
const RE_PAUSE = /^\[(\d+(?:\.\d+)?)s\]$/
const RE_FIN_PHRASE = /[.!?…]$/

const LIMITE_ERREURS = 12

function texte(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

/** Fautes de pastilles d'un texte (un `[` ou `]` qui n'est pas une pastille `[Xs]` séparée par des espaces). */
export function erreursPauses(t: string): string[] {
  const erreurs: string[] = []
  for (const tk of t.trim().split(/\s+/)) {
    if (!tk) continue
    const m = tk.match(RE_PAUSE)
    if (m) {
      const d = parseFloat(m[1])
      if (!(d > 0)) erreurs.push(`pastille « ${tk} » : la durée doit être plus grande que 0`)
      else if (d > PAUSE_MAX) erreurs.push(`pastille « ${tk} » : ${PAUSE_MAX} secondes au plus`)
      continue
    }
    if (tk.includes('[') || tk.includes(']')) {
      erreurs.push(`pastille mal formée « ${tk} » : écrivez par exemple [1s] ou [1.5s] (point décimal, suivi de « s »), séparée des mots par des espaces`)
    }
  }
  return erreurs
}

/** Hachage FNV-1a 32 bits, en hexadécimal (identifiant de repli, empreinte d'un texte de scène). */
export function hachage(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

/** « Le domaine de définition » → « le-domaine-de-definition ». */
export function slugCapsule(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
}

/**
 * Identifiant du script (clé des prises enregistrées) : `chapitre/etape/slug-du-titre` quand les trois
 * sont donnés, sinon `h-<hachage>` du script relu (titre et scènes). Deux capsules ne partagent jamais
 * leurs prises.
 */
export function identifiantScript(s: ScriptCapsule): string {
  const slug = slugCapsule(s.titre)
  if (s.chapitre && s.etape && slug) return `${s.chapitre}/${s.etape}/${slug}`
  return `h-${hachage(JSON.stringify({ titre: s.titre, niveau: s.niveau, chapitre: s.chapitre, etape: s.etape, scenes: s.scenes }))}`
}

/** Lit et valide un script collé ou chargé depuis un fichier. Toutes les fautes trouvées sont rendues. */
export function lireScript(brut: string): ResultatLecture {
  let donnees: unknown
  try {
    donnees = JSON.parse(brut)
  } catch (e) {
    return { ok: false, erreurs: [`Ce texte n'est pas du JSON valide (${e instanceof Error ? e.message : 'erreur de lecture'}). Vérifiez les guillemets droits "…", les virgules entre les éléments et les accolades.`] }
  }
  if (!donnees || typeof donnees !== 'object' || Array.isArray(donnees)) {
    return { ok: false, erreurs: ['Le script doit être un objet JSON : { "version": 1, "titre": …, "scenes": [ … ] }.'] }
  }
  const o = donnees as Record<string, unknown>
  const erreurs: string[] = []
  if (o.version !== 1) erreurs.push(`« version » doit valoir 1 (trouvé : ${o.version === undefined ? 'rien' : JSON.stringify(o.version)}).`)
  for (const cle of ['titre', 'niveau', 'chapitre', 'etape'] as const) {
    if (o[cle] !== undefined && typeof o[cle] !== 'string') erreurs.push(`« ${cle} » doit être un texte entre guillemets.`)
  }
  const scenes: SceneCapsule[] = []
  if (!Array.isArray(o.scenes) || o.scenes.length === 0) {
    erreurs.push('« scenes » doit être une liste non vide : [ { "id": 1, "titre": …, "texte": … }, … ].')
  } else {
    const vus = new Set<number>()
    o.scenes.forEach((brute, i) => {
      const nom = `Scène n° ${i + 1} de la liste`
      if (!brute || typeof brute !== 'object' || Array.isArray(brute)) {
        erreurs.push(`${nom} : doit être un objet { "id": …, "titre": …, "texte": … }.`)
        return
      }
      const sc = brute as Record<string, unknown>
      const id = sc.id
      const idOk = typeof id === 'number' && Number.isInteger(id) && id >= 1
      const ici = idOk ? `Scène ${id}` : nom
      if (!idOk) erreurs.push(`${nom} : « id » doit être un nombre entier à partir de 1 (trouvé : ${id === undefined ? 'rien' : JSON.stringify(id)}).`)
      else if (vus.has(id)) erreurs.push(`${ici} : l'« id » ${id} est déjà utilisé par une autre scène.`)
      else vus.add(id)
      const titre = texte(sc.titre)
      if (!titre) erreurs.push(`${ici} : « titre » manquant ou vide.`)
      if (sc.ecran !== undefined && typeof sc.ecran !== 'string') erreurs.push(`${ici} : « ecran » doit être un texte.`)
      const t = texte(sc.texte)
      if (!t) erreurs.push(`${ici} : « texte » manquant ou vide.`)
      else {
        for (const p of erreursPauses(t)) erreurs.push(`${ici} : ${p}.`)
        if (t.split(/\s+/).every((tk) => RE_PAUSE.test(tk))) erreurs.push(`${ici} : le texte ne contient que des pastilles de silence, aucun mot à dire.`)
      }
      if (idOk) scenes.push({ id, titre, ecran: texte(sc.ecran), texte: t })
    })
  }
  if (erreurs.length > 0) {
    const vus = erreurs.slice(0, LIMITE_ERREURS)
    if (erreurs.length > LIMITE_ERREURS) vus.push(`… et ${erreurs.length - LIMITE_ERREURS} autre(s) problème(s).`)
    return { ok: false, erreurs: vus }
  }
  const script: ScriptCapsule = { version: 1, titre: texte(o.titre), niveau: texte(o.niveau), chapitre: texte(o.chapitre), etape: texte(o.etape), scenes }
  return { ok: true, script, id: identifiantScript(script) }
}

// ---------- Modèle de rythme (identique au prototype) ----------

export function coefficient(wpm: number): number {
  return wpm / WPM_BASE
}

/** Durée d'un mot : (0,065 × n + 0,15) / k, n = lettres et chiffres du mot. */
export function dureeMot(mot: string, k: number): number {
  const n = mot.replace(/[^\p{L}\p{N}]/gu, '').length
  return (0.065 * n + 0.15) / k
}

/** Silence après un mot selon sa ponctuation finale. */
export function pauseApres(mot: string, k: number): number {
  if (RE_FIN_PHRASE.test(mot)) return 0.55 / k
  if (/[:;]$/.test(mot)) return 0.35 / k
  if (/,$/.test(mot)) return 0.25 / k
  return 0
}

export interface Jeton {
  /** Rang dans la scène (mots et pastilles confondus). */
  i: number
  /** Mot tel qu'écrit, ou pastille. */
  texte: string
  pause: boolean
  /** Durée de la pastille, en secondes (pastille seulement). */
  duree: number
  debut: number
  fin: number
}

export interface Phrase {
  jetons: Jeton[]
}

export interface Chronologie {
  phrases: Phrase[]
  jetons: Jeton[]
  total: number
  mots: number
}

/** Découpe la scène en phrases et place chaque mot / pastille dans le temps (secondes depuis le départ). */
export function chronologie(texteScene: string, wpm: number): Chronologie {
  const k = coefficient(wpm)
  const phrases: Phrase[] = []
  const jetons: Jeton[] = []
  let courante: Phrase | null = null
  let t = 0
  let mots = 0
  for (const tk of texteScene.trim().split(/\s+/)) {
    if (!tk) continue
    if (!courante) {
      courante = { jetons: [] }
      phrases.push(courante)
    }
    const m = tk.match(RE_PAUSE)
    if (m) {
      const d = parseFloat(m[1])
      const j: Jeton = { i: jetons.length, texte: tk, pause: true, duree: d, debut: t, fin: t + d }
      courante.jetons.push(j)
      jetons.push(j)
      t += d
      continue
    }
    const d = dureeMot(tk, k)
    const j: Jeton = { i: jetons.length, texte: tk, pause: false, duree: 0, debut: t, fin: t + d }
    courante.jetons.push(j)
    jetons.push(j)
    mots++
    t += d + pauseApres(tk, k)
    if (RE_FIN_PHRASE.test(tk)) {
      courante = null
      t += 0.1 / k
    }
  }
  return { phrases, jetons, total: t, mots }
}

/** Durée estimée d'une scène à cette vitesse (= `chronologie(…).total`). */
export function dureeEstimee(texteScene: string, wpm: number): number {
  return chronologie(texteScene, wpm).total
}

/** Jeton en cours au temps `tt` (−1 : rien encore) et s'il est encore surligné (jusqu'à 0,35 s après sa fin). */
export function positionLecture(jetons: Jeton[], tt: number): { idx: number; allume: boolean } {
  if (tt < 0) return { idx: -1, allume: false }
  let idx = -1
  for (let i = 0; i < jetons.length; i++) {
    if (tt >= jetons[i].debut) idx = i
    else break
  }
  return { idx, allume: idx >= 0 && tt <= jetons[idx].fin + 0.35 }
}

/** « 1,5 s » pour une pastille. */
export function textePause(d: number): string {
  return `${String(d).replace('.', ',')} s`
}

/** « ≈ 21 s » / « ≈ 2 min 05 s ». */
export function texteDuree(s: number): string {
  const r = Math.round(s)
  if (r < 60) return `${r} s`
  return `${Math.floor(r / 60)} min ${String(r % 60).padStart(2, '0')} s`
}

/** « 22,3 s » pour une durée mesurée. */
export function texteSecondes(s: number, decimales = 1): string {
  return `${s.toFixed(decimales).replace('.', ',')} s`
}

// ---------- Fichiers exportés ----------

/** Extension du fichier audio selon le type reçu de `MediaRecorder`. */
export function extensionAudio(mime: string): 'webm' | 'm4a' | 'ogg' {
  const m = (mime || '').toLowerCase()
  if (m.includes('ogg')) return 'ogg'
  if (m.includes('mp4') || m.includes('aac') || m.includes('m4a')) return 'm4a'
  return 'webm'
}

/** `scene-01.webm` : numéro = `id` de la scène sur deux chiffres (au moins). */
export function nomFichierScene(id: number, mime: string): string {
  return `scene-${String(id).padStart(2, '0')}.${extensionAudio(mime)}`
}

/** `capsule-le-domaine-de-definition-voix.zip`. */
export function nomZip(script: ScriptCapsule, id: string): string {
  const slug = slugCapsule(script.titre) || slugCapsule(id) || 'sans-titre'
  return `capsule-${slug}-voix.zip`
}

export interface PriseResume {
  sceneId: number
  mime: string
  /** Durée mesurée de l'enregistrement (pauses exclues), en secondes. */
  duree: number
  /** Vitesse du prompteur pendant la prise. */
  wpm: number
}

/** Contenu de `durees.json` (une entrée par scène enregistrée, dans l'ordre du script). */
export function dureesJson(script: ScriptCapsule, wpm: number, prises: PriseResume[]) {
  const parScene = new Map(prises.map((p) => [p.sceneId, p]))
  return {
    titre: script.titre,
    chapitre: script.chapitre,
    etape: script.etape,
    wpm,
    prises: script.scenes
      .filter((s) => parScene.has(s.id))
      .map((s) => {
        const p = parScene.get(s.id)!
        return {
          scene: s.id,
          titre: s.titre,
          fichier: nomFichierScene(s.id, p.mime),
          duree_s: Math.round(p.duree * 100) / 100,
          cible_s: Math.round(dureeEstimee(s.texte, p.wpm) * 10) / 10,
          wpm: p.wpm,
        }
      }),
  }
}

/** Script d'exemple (bouton « Charger l'exemple »), celui de `docs/capsules-vocales.md`. */
export const SCRIPT_EXEMPLE = `{
  "version": 1,
  "titre": "Le domaine de définition",
  "niveau": "5e (6h)",
  "chapitre": "limites-et-asymptotes",
  "etape": "domaine-operations",
  "scenes": [
    { "id": 1, "titre": "Accroche",
      "ecran": "Une calculatrice qui affiche « Erreur » pour 1 ÷ 0 puis pour √(−4).",
      "texte": "Imagine que tu demandes à ta calculatrice : un divisé par zéro. [1s] Elle refuse. Et la racine carrée de moins quatre ? [1s] Elle refuse aussi." },
    { "id": 2, "titre": "C'est quoi dom f ?",
      "ecran": "« dom f = ensemble des x pour lesquels on peut calculer f(x) » ; le sigle CE apparaît.",
      "texte": "Le domaine de f, qu'on écrit dom f, c'est l'ensemble de tous les x pour lesquels on peut calculer f de x. [1.5s] Chacune de ces opérations impose une condition d'existence, qu'on abrège C E." }
  ]
}
`
