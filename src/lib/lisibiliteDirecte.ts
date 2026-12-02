/**
 * Compteur de lisibilité DANS LE NAVIGATEUR (mode correction de l'administrateur, 0018) — logique PURE.
 *
 * Mêmes règles que le contrôle du site (`scripts/controle-lisibilite.mjs`, `scripts/lisibilite/mesure.mjs`) :
 * - une phrase finit après « . ! ? … » suivis d'une espace puis d'une majuscule, d'un chiffre, d'un guillemet,
 *   d'une parenthèse ou d'une formule ; conseil : 25 mots au plus ;
 * - un jeton qui contient une lettre = un mot ; une suite de jetons sans lettre (« 3, 5, 3, 7 ») = UN mot ;
 *   une formule = un mot ;
 * - mots de manuel : la liste noire `scripts/lisibilite/mots-de-manuel.json` (mots entiers, sans casse ni
 *   accents), admis s'ils sont au lexique du chapitre ;
 * - mots du cours repérés : `lib/motsDuCours.ts` (même repérage que les soulignés de l'élève).
 *
 * Il CONSEILLE et ne bloque JAMAIS : aucune fonction ne refuse un texte.
 *
 * Entrée : un texte « plat » où chaque formule (et chaque lien nommé) tient en UN caractère `FORMULE`
 * (`\uE000`, zone d'usage privé) — l'éditeur le construit à partir de son modèle (un atome = un caractère), ce qui donne des
 * positions directement utilisables pour les soulignés. `platDepuisRichText` le construit depuis la
 * mini-syntaxe (mode « Code », aperçu).
 */

import type { MotDuCours } from '../content/types'
import { compilerLexique, normaliser, occurrences, formesDe } from './motsDuCours'
import manuelBrut from '../../scripts/lisibilite/mots-de-manuel.json?raw'

/** Caractère qui remplace une formule (ou un lien nommé) dans le texte plat. */
export const FORMULE = '\uE000'

export const MOTS_CONSEILLES = 25

export interface EntreeManuel {
  mot: string
  formes?: string[]
  remplacer: string
}

let manuelCache: EntreeManuel[] | null = null
/** Liste noire des mots de manuel (fichier partagé avec le contrôle du site). */
export function motsDeManuel(): EntreeManuel[] {
  if (!manuelCache) {
    try {
      const d = JSON.parse(manuelBrut) as { mots?: EntreeManuel[] }
      manuelCache = Array.isArray(d.mots) ? d.mots.filter((m) => typeof m?.mot === 'string' && typeof m?.remplacer === 'string') : []
    } catch {
      manuelCache = []
    }
  }
  return manuelCache
}

export interface PhraseMesuree {
  /** Début et fin (exclue) dans le texte plat. */
  debut: number
  fin: number
  mots: number
}

export interface MotManuelTrouve {
  debut: number
  fin: number
  /** Mot de la liste (forme de base). */
  mot: string
  /** Texte trouvé tel qu'il est écrit. */
  ecrit: string
  /** Conseil du fichier (« pourtant, mais »). */
  remplacer: string
  /** Propositions de remplacement en un clic (courtes, sans parenthèse) ; vide = conseil seul. */
  propositions: string[]
}

export interface Lisibilite {
  phrases: PhraseMesuree[]
  totalMots: number
  longues: PhraseMesuree[]
  manuel: MotManuelTrouve[]
  /** Mots du cours repérés (forme de base du lexique), dans l'ordre d'apparition, sans doublon. */
  motsCours: string[]
}

const FIN_PHRASE = new RegExp(`(?<=[.!?…])\\s+(?=[A-ZÀ-ÖØ-Ý0-9«(${FORMULE}])`, 'gu')

/** Phrases d'un texte plat, avec leur place (une phrase sans lettre ni chiffre ni formule est ignorée). */
export function phrasesPlat(plat: string): PhraseMesuree[] {
  const out: PhraseMesuree[] = []
  let debut = 0
  const ajouter = (a: number, b: number) => {
    let x = a
    let y = b
    while (x < y && /\s/u.test(plat[x])) x++
    while (y > x && /\s/u.test(plat[y - 1])) y--
    const t = plat.slice(x, y)
    if (!new RegExp(`[\\p{L}\\p{N}${FORMULE}]`, 'u').test(t)) return
    out.push({ debut: x, fin: y, mots: nombreMotsPlat(t) })
  }
  FIN_PHRASE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = FIN_PHRASE.exec(plat)) !== null) {
    ajouter(debut, m.index)
    debut = m.index + m[0].length
  }
  ajouter(debut, plat.length)
  return out
}

/** Mots d'une phrase (règle du contrôle du site, formule = un mot). */
export function nombreMotsPlat(phrase: string): number {
  let n = 0
  let suiteSansLettre = false
  for (const jeton of phrase.replace(new RegExp(FORMULE, 'g'), ` ${FORMULE} `).split(/\s+/u)) {
    if (!jeton) continue
    if (/\p{L}/u.test(jeton)) {
      n++
      suiteSansLettre = false
    } else if (new RegExp(`[\\p{N}${FORMULE}]`, 'u').test(jeton)) {
      if (!suiteSansLettre) n++
      suiteSansLettre = true
    }
  }
  return n
}

const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Propositions en un clic d'un conseil « pourtant, mais » : alternatives courtes, sans parenthèse ni « ou ». */
export function propositionsDe(remplacer: string): string[] {
  if (/[()]/.test(remplacer)) return []
  return remplacer
    .split(/\s*,\s*/)
    .map((x) => x.trim())
    .filter((x) => x && !/\bou\b/.test(x) && x.split(/\s+/).length <= 4)
    .slice(0, 2)
}

/** Mots de manuel d'un texte plat (hors mots expliqués au lexique). */
export function motsDeManuelDans(plat: string, lexique: MotDuCours[] = []): MotManuelTrouve[] {
  const auLexique = new Set(lexique.flatMap((m) => formesDe(m)).map((f) => normaliser(f).n.replace(/\s+/g, ' ')))
  const { n, index } = normaliser(plat)
  const out: MotManuelTrouve[] = []
  for (const e of motsDeManuel()) {
    if (auLexique.has(normaliser(e.mot).n.replace(/\s+/g, ' '))) continue
    const formes = [...new Set([e.mot, ...(e.formes ?? [])])].map((f) => normaliser(f).n).sort((a, b) => b.length - a.length)
    const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${formes.map((f) => echapper(f).replace(/ /g, '\\s+')).join('|')})(?![\\p{L}\\p{N}])`, 'gu')
    let m: RegExpExecArray | null
    while ((m = re.exec(n)) !== null) {
      const debut = index[m.index]
      const fin = index[m.index + m[0].length - 1] + 1
      if (out.some((o) => o.debut < fin && o.fin > debut)) continue
      out.push({ debut, fin, mot: e.mot, ecrit: plat.slice(debut, fin), remplacer: e.remplacer, propositions: propositionsDe(e.remplacer) })
    }
  }
  return out.sort((a, b) => a.debut - b.debut)
}

/** Analyse complète d'un texte plat. */
export function analyserPlat(plat: string, lexique: MotDuCours[] = []): Lisibilite {
  const phrases = phrasesPlat(plat)
  const motsCours: string[] = []
  if (lexique.length) {
    const lc = compilerLexique(lexique)
    // Les formules ne sont jamais des mots du cours : le caractère de formule sépare les mots.
    for (const o of occurrences(lc, plat.replace(new RegExp(FORMULE, 'g'), ' '))) {
      const mot = lexique[o.mot]?.mot
      if (mot && !motsCours.includes(mot)) motsCours.push(mot)
    }
  }
  return {
    phrases,
    totalMots: phrases.reduce((s, p) => s + p.mots, 0),
    longues: phrases.filter((p) => p.mots > MOTS_CONSEILLES),
    manuel: motsDeManuelDans(plat, lexique),
    motsCours,
  }
}

const TOKEN_RE = /\$([^$]+)\$|\*\*([^*]+)\*\*|\[\[([^\]|#]+?)(?:#([^\]|]+?))?(?:\|([^\]]+?))?\]\]/g

/** Texte plat d'une chaîne RichText (formule et lien nommé = un caractère, gras = son texte). */
export function platDepuisRichText(texte: string): string {
  return texte.replace(TOKEN_RE, (_m, f: string | undefined, g: string | undefined) => (f !== undefined ? FORMULE : g !== undefined ? g : FORMULE))
}

/** Analyse d'une chaîne RichText (mode « Code »). Les positions renvoyées sont celles du texte plat. */
export function analyserRichText(texte: string, lexique: MotDuCours[] = []): Lisibilite {
  return analyserPlat(platDepuisRichText(texte), lexique)
}
