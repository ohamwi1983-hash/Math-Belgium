/**
 * Modèle de l'éditeur du mode correction — logique PURE (sans DOM), testée seule.
 *
 * Un texte RichText (`$…$`, `**…**`, `[[niveau/slug#section|texte]]`, voir `components/Math.tsx`) devient une
 * suite d'ATOMES : un caractère (gras ou non), une formule (jeton), un lien nommé (jeton). L'éditeur affiche les
 * atomes, la frappe et les boutons les modifient, et `serialiser` redonne EXACTEMENT la mini-syntaxe (c'est elle
 * qui est enregistrée). Aller-retour sans perte : `serialiser(analyser(t)) === t` pour tout texte du site (vérifié
 * sur toutes les cibles modifiables de tous les chapitres) — seule exception théorique : deux gras collés
 * `**a****b**`, qui redeviennent `**ab**` (aucun dans le contenu).
 *
 * Règles de la mini-syntaxe respectées à l'écriture : un gras ne contient jamais de formule ni de lien (ils ne
 * seraient pas reparsés) — le gras est coupé autour d'eux ; une formule ne contient pas de `$`.
 */

export type Atome =
  | { t: 'c'; ch: string; b: boolean }
  | { t: 'f'; tex: string }
  | { t: 'l'; brut: string; reference: string; section?: string; texte?: string }

/** Même expression que `RichText` (`components/Math.tsx`). */
const TOKEN_RE = /\$([^$]+)\$|\*\*([^*]+)\*\*|\[\[([^\]|#]+?)(?:#([^\]|]+?))?(?:\|([^\]]+?))?\]\]/g

export function analyser(texte: string): Atome[] {
  const out: Atome[] = []
  // Unités UTF-16 (comme les positions du DOM) : une paire de substitution fait deux atomes, recollés à l'écriture.
  const texteSimple = (s: string, b: boolean) => {
    for (let i = 0; i < s.length; i++) out.push({ t: 'c', ch: s[i], b })
  }
  let dernier = 0
  TOKEN_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = TOKEN_RE.exec(texte)) !== null) {
    if (m.index > dernier) texteSimple(texte.slice(dernier, m.index), false)
    if (m[1] !== undefined) out.push({ t: 'f', tex: m[1] })
    else if (m[2] !== undefined) texteSimple(m[2], true)
    else out.push({ t: 'l', brut: m[0], reference: m[3], section: m[4], texte: m[5] })
    dernier = TOKEN_RE.lastIndex
  }
  if (dernier < texte.length) texteSimple(texte.slice(dernier), false)
  return out
}

export function serialiser(atomes: Atome[]): string {
  let s = ''
  let i = 0
  while (i < atomes.length) {
    const a = atomes[i]
    if (a.t === 'f') {
      s += `$${a.tex}$`
      i++
    } else if (a.t === 'l') {
      s += a.brut
      i++
    } else {
      let run = ''
      const b = a.b
      while (i < atomes.length) {
        const x = atomes[i]
        if (x.t !== 'c' || x.b !== b) break
        run += x.ch
        i++
      }
      // Un gras vide ou fait d'astérisques ne se relirait pas : écrit tel quel (sans gras).
      s += b && run.length > 0 && !run.includes('*') ? `**${run}**` : run
    }
  }
  return s
}

/** Formule → atome ; `$` retiré (une formule ne peut pas en contenir). */
export function atomeFormule(tex: string): Atome {
  return { t: 'f', tex: tex.replace(/\$/g, '').trim() || 'x' }
}

/** Lien nommé `[[niveau/slug#section|texte]]` (texte facultatif ; `[`, `]` retirés du texte). */
export function atomeLien(reference: string, section: string | undefined, texte: string | undefined): Atome {
  const t = texte?.replace(/[[\]]/g, '').trim() || undefined
  const brut = `[[${reference}${section ? `#${section}` : ''}${t ? `|${t}` : ''}]]`
  return { t: 'l', brut, reference, section, texte: t }
}

const LETTRE = /[\p{L}\p{N}'’-]/u

/** Bornes du mot autour d'une position (pour « Gras » sans sélection). */
export function motAutour(atomes: Atome[], pos: number): [number, number] {
  const estLettre = (i: number) => {
    const a = atomes[i]
    return !!a && a.t === 'c' && LETTRE.test(a.ch)
  }
  let a = pos
  let b = pos
  while (a > 0 && estLettre(a - 1)) a--
  while (b < atomes.length && estLettre(b)) b++
  return [a, b]
}

/** Met en gras (ou retire le gras si tout l'est déjà) les caractères de [a, b). */
export function basculerGras(atomes: Atome[], a: number, b: number): Atome[] {
  const zone = atomes.slice(a, b).filter((x): x is Extract<Atome, { t: 'c' }> => x.t === 'c')
  if (zone.length === 0) return atomes
  const tout = zone.every((x) => x.b)
  return atomes.map((x, i) => (i >= a && i < b && x.t === 'c' ? { ...x, b: !tout } : x))
}

/** Remplace [a, b) par des atomes. */
export function remplacer(atomes: Atome[], a: number, b: number, par: Atome[]): Atome[] {
  return [...atomes.slice(0, a), ...par, ...atomes.slice(b)]
}

/** Texte collé : une ligne, sans retours (la mini-syntaxe n'a pas de paragraphe), lu comme du RichText. */
export function atomesColles(texte: string): Atome[] {
  return analyser(texte.replace(/\r?\n+/g, ' '))
}

/** Texte « plat » pour le compteur : un atome = un caractère (formule / lien = `formule`). */
export function textePlat(atomes: Atome[], formule: string): string {
  return atomes.map((a) => (a.t === 'c' ? a.ch : formule)).join('')
}

/** Formules dont le `$` est orphelin (mode « Code ») : nombre de `$` impair hors formules reconnues. */
export function dollarOrphelin(texte: string): boolean {
  const reste = texte.replace(TOKEN_RE, '')
  return reste.includes('$')
}

// ---------------------------------------------------------------------------------------------------------------
// Différences entre deux versions (historique) : mots et jetons
// ---------------------------------------------------------------------------------------------------------------

export interface MorceauDiff {
  type: 'pareil' | 'retire' | 'ajoute'
  texte: string
}

/** Découpe RichText en jetons comparables : formule / lien / gras entiers, mots et espaces. */
function jetonsDiff(texte: string): string[] {
  const out: string[] = []
  let dernier = 0
  TOKEN_RE.lastIndex = 0
  let m: RegExpExecArray | null
  const mots = (s: string) => {
    for (const x of s.match(/\s+|[^\s]+/gu) ?? []) out.push(x)
  }
  while ((m = TOKEN_RE.exec(texte)) !== null) {
    if (m.index > dernier) mots(texte.slice(dernier, m.index))
    out.push(m[0])
    dernier = TOKEN_RE.lastIndex
  }
  if (dernier < texte.length) mots(texte.slice(dernier))
  return out
}

/** Différence mot à mot (plus longue sous-suite commune) ; les morceaux restent de la mini-syntaxe valide. */
export function differences(avant: string, apres: string): MorceauDiff[] {
  const a = jetonsDiff(avant)
  const b = jetonsDiff(apres)
  const n = a.length
  const m = b.length
  if (n * m > 400_000) return [{ type: 'retire', texte: avant }, { type: 'ajoute', texte: apres }]
  const t: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const out: MorceauDiff[] = []
  const pousser = (type: MorceauDiff['type'], texte: string) => {
    const d = out[out.length - 1]
    if (d && d.type === type) d.texte += texte
    else out.push({ type, texte })
  }
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      pousser('pareil', a[i])
      i++
      j++
    } else if (t[i + 1][j] >= t[i][j + 1]) pousser('retire', a[i++])
    else pousser('ajoute', b[j++])
  }
  while (i < n) pousser('retire', a[i++])
  while (j < m) pousser('ajoute', b[j++])
  return out
}
