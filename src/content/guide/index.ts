import { DOMAINES_ELEVE, DOMAINES_PROFESSEUR } from './catalogue'
import { FICHES_ELEVE } from './fichesEleve'
import { FICHES_PROFESSEUR } from './fichesProfesseur'
import { CONTENU } from './contenuResume'
import type { Depliage, Domaine, Fiche, Galerie, PublicGuide } from './types'

export { DOMAINES_ELEVE, DOMAINES_PROFESSEUR, FICHES_ELEVE, FICHES_PROFESSEUR }
export { CAPTURES } from './captures'
/** « Tout le contenu du site » (12/12/2026) : inventaire léger écrit par `scripts/guide/inventaire-contenu.mjs`. */
export { CONTENU }
export const LIEN_CONTENU = '/guide/contenu'
export const lienContenuChapitre = (niveau: string, slug: string) => `${LIEN_CONTENU}/${niveau}/${slug}`

/**
 * Domaines « en images » (`/guide/<public>/domaine/<id>`) : un fichier par domaine dans `./deplies/` (`export default`),
 * réunis ici sans liste à tenir à jour. Seuls ceux qui ont des cartes ont une page.
 */
const MODULES_DEPLIES = import.meta.glob<{ default: Depliage }>('./deplies/*.ts', { eager: true })
export const DEPLIES: Depliage[] = Object.values(MODULES_DEPLIES)
  .map((m) => m.default)
  .filter((d) => d.cartes.length > 0)
export const depliageDe = (p: PublicGuide, domaine: string): Depliage | undefined => DEPLIES.find((d) => d.public === p && d.domaine === domaine)
export const lienDepliage = (d: Pick<Depliage, 'public' | 'domaine'>) => `/guide/${d.public}/domaine/${d.domaine}`

/** Galeries (`/guide/<public>/galerie/<id>`) : un fichier par galerie dans `./galeries/`, réunies sans liste à tenir. */
const MODULES_GALERIES = import.meta.glob<{ default: Galerie }>('./galeries/*.ts', { eager: true })
export const GALERIES: Galerie[] = Object.values(MODULES_GALERIES)
  .map((m) => m.default)
  .filter((g) => g.cartes.length > 0)
export const galerieDe = (p: PublicGuide, id: string): Galerie | undefined => GALERIES.find((g) => g.public === p && g.id === id)
export const lienGalerie = (g: Pick<Galerie, 'public' | 'id'>) => `/guide/${g.public}/galerie/${g.id}`

export const domainesDe = (p: PublicGuide): Domaine[] => (p === 'professeur' ? DOMAINES_PROFESSEUR : DOMAINES_ELEVE)
export const fichesDe = (p: PublicGuide): Fiche[] => (p === 'professeur' ? FICHES_PROFESSEUR : FICHES_ELEVE)
export const trouverFiche = (p: PublicGuide, slug: string): Fiche | undefined => fichesDe(p).find((f) => f.slug === slug)
export const lienFiche = (f: Pick<Fiche, 'public' | 'slug'>) => `/guide/${f.public}/${f.slug}`
export const nombrePossibilites = (p: PublicGuide) => domainesDe(p).reduce((t, d) => t + d.possibilites.length, 0)
/** Ancre d'une carte du catalogue : `#p-<domaine>-<rang>`. */
export const ancrePossibilite = (d: Domaine, rang: number) => `p-${d.id}-${rang + 1}`

/** Toutes les adresses publiques du guide (pré-rendu, sitemap, contrôle des liens au build). */
export function routesGuide(): string[] {
  return [
    '/guide',
    '/guide/eleve',
    '/guide/professeur',
    ...DEPLIES.map(lienDepliage),
    LIEN_CONTENU,
    ...CONTENU.annees.flatMap((a) => a.chapitres.map((c) => lienContenuChapitre(a.slug, c.slug))),
    ...GALERIES.map(lienGalerie),
    ...FICHES_PROFESSEUR.map(lienFiche),
    ...FICHES_ELEVE.map(lienFiche),
  ]
}

/* ------------------------------------------------------------------------------------- recherche */

export interface ResultatGuide {
  public: PublicGuide
  sorte: 'fiche' | 'possibilite'
  titre: string
  texte: string
  /** Où (possibilité) ou lieu (fiche). */
  ou: string
  lien: string
  domaine?: string
  score: number
}

interface Entree extends Omit<ResultatGuide, 'score'> {
  champTitre: string
  champTout: string
}

/** Sans accents ni casse ; la ponctuation devient une espace. */
export function normaliser(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`«»"“”()[\]{}.,;:!?·/\\|*_+=<>~#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const sansSyntaxe = (s: string) => s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\[\[([^\]]+)\]\]/g, '$1')

let index: Entree[] | null = null
function construire(): Entree[] {
  const e: Entree[] = []
  for (const p of ['professeur', 'eleve'] as const) {
    for (const f of fichesDe(p)) {
      const texte = sansSyntaxe([f.resume, f.intro, ...f.etapes, f.astuce ?? ''].join(' '))
      e.push({ public: p, sorte: 'fiche', titre: f.titre, texte: f.resume, ou: f.lieu, lien: lienFiche(f), champTitre: normaliser(f.titre), champTout: normaliser(`${f.titre} ${f.lieu} ${texte} ${f.motsCles ?? ''}`) })
    }
    for (const d of domainesDe(p)) {
      d.possibilites.forEach((c, i) => {
        e.push({
          public: p,
          sorte: 'possibilite',
          titre: c.titre,
          texte: c.texte,
          ou: c.ou,
          domaine: d.titre,
          lien: `/guide/${p}#${ancrePossibilite(d, i)}`,
          champTitre: normaliser(c.titre),
          champTout: normaliser(`${c.titre} ${c.texte} ${c.ou} ${d.titre} ${c.motsCles ?? ''}`),
        })
      })
    }
  }
  return e
}

/**
 * Recherche dans le guide, sans serveur : chaque mot tapé doit se trouver (début de mot) dans le titre, le texte, le
 * « où » ou les mots-clés ; le titre compte plus, les fiches et le public demandé passent devant.
 */
export function chercherGuide(requete: string, prefere?: PublicGuide, max = 12): ResultatGuide[] {
  const mots = normaliser(requete).split(' ').filter((m) => m.length > 0)
  if (mots.length === 0 || (mots.length === 1 && mots[0].length < 2)) return []
  index ??= construire()
  const res: ResultatGuide[] = []
  for (const x of index) {
    const tout = ` ${x.champTout}`
    if (!mots.every((m) => tout.includes(` ${m}`))) continue
    const titre = ` ${x.champTitre}`
    let score = mots.filter((m) => titre.includes(` ${m}`)).length * 3
    if (x.sorte === 'fiche') score += 2
    if (prefere && x.public === prefere) score += 4
    const { champTitre: _t, champTout: _a, ...r } = x
    void _t
    void _a
    res.push({ ...r, score })
  }
  return res.sort((a, b) => b.score - a.score || a.titre.localeCompare(b.titre, 'fr')).slice(0, max)
}
