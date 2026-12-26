/**
 * « Ma préparation » (26/12/2026) — une préparation de la projection faite À L'AVANCE, par chapitre et par professeur,
 * valable pour TOUTES ses classes de l'année du chapitre (la clé du chapitre contient déjà le niveau), et reprise l'année
 * suivante sans rien faire. Logique PURE (aucun React, aucun stockage, aucun réseau : testable par esbuild + node).
 *
 * Stockage SANS migration :
 * - navigateur : clé de conservation `<niveau>/<slug>--preparation` (IndexedDB, repli `localStorage`
 *   `projection-annotations:<clé>`), qui ne collisionne ni avec « Sans classe » (`<niveau>/<slug>`) ni avec une classe
 *   (`<niveau>/<slug>@<id>`) : aucun slug du site ne contient « -- » (contrôle au build, `verifier-liens-chapitres.mjs`) ;
 * - compte : `projection_annotations` (0020), `chapitre = '<niveau>/<slug>--preparation'`, `classe_id` NULL (la contrainte
 *   du chapitre l'accepte) ; même moteur de synchronisation que les annotations par classe.
 *
 * En classe, DEUX COUCHES dans le même magasin d'annotations : la préparation (dessous) et la couche du jour (classe
 * choisie, ou « Sans classe »). Un élément, une page ajoutée ou un exercice projeté de la préparation porte la marque
 * `prep: true` tant qu'il vit dans la projection (jamais dans ce qui est gardé : `separer` la retire). Les éléments de la
 * préparation passent AVANT ceux du jour dans chaque page (dessinés dessous) ; ses pages ajoutées et ses exercices passent
 * avant ceux du jour dans le fil de la diapo.
 *
 * « Jumeaux » : après « Faire de ces annotations ma préparation », la classe garde ses annotations (mêmes ids que la
 * préparation). Pour ne pas tout montrer deux fois, un élément / une page / un exercice du jour qui porte l'id d'un objet de
 * la préparation n'est pas montré tant que la préparation est affichée ; il reste gardé tel quel (rendu par `separer`).
 */
import type { DonneesAnnotations, ElementAnnotation, FondBlanc, PageBlanche } from './annotations'
import type { PageExercice } from './exerciceTableau'

export const SUFFIXE_PREPARATION = '--preparation'
/** Sentinelle de « classe » de la projection en MODE PRÉPARATION (`&preparation=1`) : jamais un id de classe (uuid). */
export const CLASSE_PREPARATION = 'preparation'

export type ChapitreCle = { levelSlug: string; slug: string }

export const estClassePreparation = (c: unknown): boolean => c === CLASSE_PREPARATION
/** Chapitre de la préparation dans le compte, ET clé de conservation dans le navigateur. */
export const chapitrePreparation = (c: ChapitreCle) => `${c.levelSlug}/${c.slug}${SUFFIXE_PREPARATION}`
export const estChapitrePreparation = (chapitre: string) => chapitre.endsWith(SUFFIXE_PREPARATION)
/** `<niveau>/<slug>` d'une clé de conservation (classe `@…` et suffixe de préparation retirés). */
export const chapitreDeCle = (cle: string) => cle.split('@')[0].replace(/--preparation$/, '')

// ---------- couches ----------

export type Couche = 'jour' | 'prep'
/** État PARTAGÉ des couches en classe (absent : pas de couches — mode préparation, comportement d'avant). */
export interface Couches {
  /** « Afficher ma préparation » (cacher la cache aussi sur l'écran de la classe). */
  afficher: boolean
  /** « J'écris dans » : couche du jour (défaut) ou « Ma préparation ». */
  ecriture: Couche
}

type Marque = { prep?: boolean }
export const estPrep = (x: unknown): boolean => !!x && typeof x === 'object' && (x as Marque).prep === true
export function marquer<T extends object>(x: T): T {
  return estPrep(x) ? x : ({ ...x, prep: true } as T)
}
export function demarquer<T extends object>(x: T): T {
  if (!(x && typeof x === 'object' && 'prep' in x)) return x
  const { prep: _p, ...reste } = x as T & Marque
  void _p
  return reste as T
}

/** Jour seulement : objets de la classe cachés derrière leur jumeau de la préparation (rendus tels quels à `separer`). */
export interface Jumeaux {
  pages: Record<string, ElementAnnotation[]>
  blanches: Record<string, PageBlanche[]>
  exercices: Record<string, PageExercice[]>
}
export const jumeauxVides = (): Jumeaux => ({ pages: {}, blanches: {}, exercices: {} })

const vide = (d: Pick<DonneesAnnotations, 'pages' | 'blanches'> & Partial<Pick<DonneesAnnotations, 'exercices'>> | null | undefined) =>
  !d || (d.pages.every(([, l]) => l.length === 0) && Object.values(d.blanches).every((l) => l.length === 0) && Object.values(d.exercices ?? {}).every((l) => l.length === 0))

/** La préparation a-t-elle quelque chose d'écrit ? */
export const preparationNonVide = (d: DonneesAnnotations | null | undefined): boolean => !vide(d)

/**
 * Données affichées en classe : préparation (marquée, dessous) + couche du jour. Sans préparation (absente, vide ou
 * cachée), les données du jour sont rendues TELLES QUELLES (aucune marque, rien de caché : comportement d'avant).
 */
export function fusionner(prep: DonneesAnnotations | null | undefined, jour: DonneesAnnotations | null | undefined): { donnees: DonneesAnnotations | null; jumeaux: Jumeaux } {
  if (!prep || vide(prep)) return { donnees: jour ?? null, jumeaux: jumeauxVides() }
  const jumeaux = jumeauxVides()
  const pages = new Map<string, ElementAnnotation[]>()
  for (const [k, l] of prep.pages) if (l.length) pages.set(k, l.map((e) => marquer(e)))
  for (const [k, l] of jour?.pages ?? []) {
    const ids = new Set((pages.get(k) ?? []).map((e) => e.id))
    const liste = pages.get(k) ?? []
    for (const e of l) {
      const e2 = demarquer(e)
      if (ids.has(e2.id)) (jumeaux.pages[k] ??= []).push(e2)
      else liste.push(e2)
    }
    if (liste.length) pages.set(k, liste)
  }
  const fusionListes = <T extends { id: string }>(a: Record<string, T[]> | undefined, b: Record<string, T[]> | undefined, cache: Record<string, T[]>): Record<string, T[]> => {
    const res: Record<string, T[]> = {}
    const idsPrep = new Set<string>()
    for (const [k, l] of Object.entries(a ?? {})) {
      if (!l.length) continue
      res[k] = l.map((x) => marquer(x))
      for (const x of l) idsPrep.add(x.id)
    }
    for (const [k, l] of Object.entries(b ?? {})) {
      for (const x of l) {
        const x2 = demarquer(x)
        if (idsPrep.has(x2.id)) (cache[k] ??= []).push(x2)
        else (res[k] ??= []).push(x2)
      }
    }
    return res
  }
  const blanches = fusionListes(prep.blanches, jour?.blanches, jumeaux.blanches)
  const exercices = fusionListes(prep.exercices, jour?.exercices, jumeaux.exercices)
  const ecrans = { ...(prep.ecrans ?? {}), ...(jour?.ecrans ?? {}) }
  const donnees: DonneesAnnotations = {
    v: 1,
    pages: [...pages],
    blanches,
    vues: { ...prep.vues, ...(jour?.vues ?? {}) },
    fond: jour?.fond ?? prep.fond ?? 'uni',
    ...(Object.keys(exercices).length ? { exercices } : {}),
    ...(Object.keys(ecrans).length ? { ecrans } : {}),
    maj: Math.max(prep.maj ?? 0, jour?.maj ?? 0),
  }
  return { donnees, jumeaux }
}

/**
 * Sépare les données affichées en classe : couche du jour (à garder sous la clé de la classe, jumeaux rendus) et
 * préparation (marques retirées). `base` = la préparation lue au lancement : ses vues et son fond sont repris tels quels
 * (naviguer en classe ne « modifie » pas la préparation).
 */
export function separer(d: DonneesAnnotations, jumeaux: Jumeaux = jumeauxVides(), base: DonneesAnnotations | null = null): { jour: DonneesAnnotations; prep: DonneesAnnotations } {
  const pagesJ: [string, ElementAnnotation[]][] = []
  const pagesP: [string, ElementAnnotation[]][] = []
  const vus = new Set<string>()
  for (const [k, l] of d.pages) {
    vus.add(k)
    const p = l.filter((e) => estPrep(e)).map((e) => demarquer(e))
    const j = [...(jumeaux.pages[k] ?? []), ...l.filter((e) => !estPrep(e))]
    if (p.length) pagesP.push([k, p])
    if (j.length) pagesJ.push([k, j])
  }
  for (const [k, l] of Object.entries(jumeaux.pages)) if (!vus.has(k) && l.length) pagesJ.push([k, [...l]])
  const separerListes = <T extends { id: string }>(o: Record<string, T[]> | undefined, cache: Record<string, T[]>) => {
    const p: Record<string, T[]> = {}
    const j: Record<string, T[]> = {}
    const cles = new Set([...Object.keys(o ?? {}), ...Object.keys(cache)])
    for (const k of cles) {
      const l = o?.[k] ?? []
      const lp = l.filter((x) => estPrep(x)).map((x) => demarquer(x))
      const lj = [...(cache[k] ?? []), ...l.filter((x) => !estPrep(x))]
      if (lp.length) p[k] = lp
      if (lj.length) j[k] = lj
    }
    return { p, j }
  }
  const b = separerListes(d.blanches, jumeaux.blanches)
  const x = separerListes(d.exercices, jumeaux.exercices)
  // Vues : celles qui mènent à une page de la classe ; la préparation garde les siennes.
  const idsJour = new Set(Object.values(b.j).flatMap((l) => l.map((p) => p.id)))
  const vuesJ: Record<string, string> = {}
  for (const [k, id] of Object.entries(d.vues)) if (idsJour.has(id)) vuesJ[k] = id
  // Écrans du générateur figés : avec la couche qui a écrit sur cette page (les deux si les deux y ont écrit).
  const mapP = new Map(pagesP)
  const mapJ = new Map(pagesJ)
  const ecransP: NonNullable<DonneesAnnotations['ecrans']> = {}
  const ecransJ: NonNullable<DonneesAnnotations['ecrans']> = {}
  for (const [k, e] of Object.entries(d.ecrans ?? {})) {
    if (mapP.get(k)?.length) ecransP[k] = e
    if (mapJ.get(k)?.length) ecransJ[k] = e
  }
  const fondP: FondBlanc = base?.fond ?? 'uni'
  const jour: DonneesAnnotations = {
    v: 1,
    pages: pagesJ,
    blanches: b.j,
    vues: vuesJ,
    fond: d.fond,
    ...(Object.keys(x.j).length ? { exercices: x.j } : {}),
    ...(Object.keys(ecransJ).length ? { ecrans: ecransJ } : {}),
    maj: d.maj,
  }
  const prep: DonneesAnnotations = {
    v: 1,
    pages: pagesP,
    blanches: b.p,
    vues: { ...(base?.vues ?? {}) },
    fond: fondP,
    ...(Object.keys(x.p).length ? { exercices: x.p } : {}),
    ...(Object.keys(ecransP).length ? { ecrans: ecransP } : {}),
    maj: base?.maj ?? d.maj,
  }
  return { jour, prep }
}

/** « Nouvelle séance » en classe : la couche du jour part, la préparation reste (affichée, marquée). */
export function seulementPreparation(d: DonneesAnnotations, base: DonneesAnnotations | null): DonneesAnnotations | null {
  const { prep } = separer(d, jumeauxVides(), base)
  return fusionner(prep, null).donnees
}

// ---------- résumés et textes ----------

const GENRES_GRAPHIQUES = new Set(['courbe', 'espace'])

/** « 9 diapos annotées · 2 pages ajoutées · 1 graphique » : diapos écrites, pages ajoutées écrites, pages avec un graphique. */
export function resumePreparation(d: DonneesAnnotations | null | undefined): { diapos: number; pages: number; graphiques: number } {
  if (!d) return { diapos: 0, pages: 0, graphiques: 0 }
  const pages = new Map(d.pages)
  let diapos = 0
  let graphiques = 0
  for (const [k, l] of d.pages) {
    if (!l.length) continue
    if (k.startsWith('d:')) diapos++
    if (l.some((e) => GENRES_GRAPHIQUES.has(String((e as { genre?: string }).genre)))) graphiques++
  }
  let ajoutees = 0
  for (const l of Object.values(d.blanches)) for (const p of l) if ((pages.get(`b:${p.id}`)?.length ?? 0) > 0) ajoutees++
  return { diapos, pages: ajoutees, graphiques }
}

const pluriel = (n: number, mot: string, accord = '') => `${n} ${mot}${n > 1 ? 's' : ''}${accord ? ` ${accord}${n > 1 ? 's' : ''}` : ''}`

/** Date courte « 26/12/2026 » (fuseau de Bruxelles). */
export function dateCourte(ms: number): string {
  if (!ms) return ''
  try {
    return new Intl.DateTimeFormat('fr-BE', { timeZone: 'Europe/Brussels', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(ms))
  } catch {
    const d = new Date(ms)
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
  }
}

export function texteResumePreparation(d: DonneesAnnotations | null | undefined): string {
  const r = resumePreparation(d)
  const morceaux = [r.diapos ? pluriel(r.diapos, 'diapo', 'annotée') : '', r.pages ? pluriel(r.pages, 'page', 'ajoutée') : '', r.graphiques ? pluriel(r.graphiques, 'graphique') : ''].filter(Boolean)
  if (d?.maj) morceaux.push(`modifiée le ${dateCourte(d.maj)}`)
  return morceaux.join(' · ')
}

/** « la 4Gb », « la 4Gb et la 4Gc », « la 4Gb, la 4Gc et la 4Gd ». */
export function listeClasses(noms: string[]): string {
  const l = noms.map((n) => `la ${n}`)
  if (l.length <= 1) return l.join('')
  return `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}`
}

/**
 * Phrase de la boîte de fin (maquette 4) : « Votre préparation n'a pas changé : la 4Gb la retrouvera telle quelle. » ;
 * modifiée pendant le cours : « Votre préparation a été modifiée pendant ce cours : la 4Gb la retrouvera ainsi. ».
 */
export function phrasePreparationFin(p: { modifiee: boolean; autres: string[] }): { gras: string; suite: string } {
  const qui = p.autres.length ? listeClasses(p.autres) : 'vos prochaines projections de ce chapitre'
  const verbe = p.autres.length > 1 || !p.autres.length ? 'la retrouveront' : 'la retrouvera'
  return p.modifiee
    ? { gras: 'Votre préparation a été modifiée pendant ce cours', suite: ` : ${qui} ${verbe} ainsi.` }
    : { gras: 'Votre préparation n’a pas changé', suite: ` : ${qui} ${verbe} telle quelle.` }
}
