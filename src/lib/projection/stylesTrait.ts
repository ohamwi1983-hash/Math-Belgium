/**
 * Couleurs et styles de trait de la projection (demande du professeur du 15/12/2026) : courbes du traceur 2D, aires sous ⁄ entre
 * les courbes, formes posées sur une diapo (trait droit, flèche, rectangle, ellipse). PUR : aucune dépendance au DOM.
 *
 * Un seul réglage partagé, `StyleTrait` ; champ FACULTATIF des éléments (`Courbe.trait`, `ParMorceaux.trait`, `Forme.trait`) :
 * absent = trait continu, rendu d'avant à l'identique (séances enregistrées et annotations publiées comprises).
 * Les longueurs des motifs sont PROPORTIONNELLES à l'épaisseur du trait (lisibles en fin et en épais, à l'écran et à l'export).
 */

export type StyleTrait = 'continu' | 'discontinu' | 'tirets' | 'points' | 'mixte'
export const STYLES_TRAIT: StyleTrait[] = ['continu', 'discontinu', 'tirets', 'points', 'mixte']
/** Noms montrés au professeur (« Style du trait : traits discontinus »). */
export const NOMS_STYLES_TRAIT: Record<StyleTrait, string> = {
  continu: 'Trait continu',
  discontinu: 'Traits discontinus',
  tirets: 'Traits pointillés',
  points: 'Pointillé',
  mixte: 'Tirets et points',
}
export const estStyleTrait = (s: unknown): s is StyleTrait => STYLES_TRAIT.includes(s as StyleTrait)
/** Style lu avec tolérance : absent ou inconnu = trait continu. */
export const styleTraitDe = (s: unknown): StyleTrait => (estStyleTrait(s) ? s : 'continu')
/** Champ à poser dans l'élément : rien pour le trait continu (l'élément reste celui d'avant). */
export const champTrait = (s: StyleTrait): { trait?: StyleTrait } => (s === 'continu' ? {} : { trait: s })

/**
 * Motif du trait (`setLineDash` du canvas, `stroke-dasharray` du SVG), en px, pour une épaisseur `e`. Bouts ronds (`rond`,
 * d'office : courbes et formes) : chaque tiret déborde de e ⁄ 2 de chaque côté, le motif en tient compte.
 * - « Traits discontinus » : tirets LONGS (5e) séparés de 3e ;
 * - « Traits pointillés » : tirets COURTS (2e) séparés de 2e ;
 * - « Pointillé » : points ronds (tiret de longueur nulle, bout rond = point de diamètre e), espacés de 2,2e de centre à centre ;
 * - « Tirets et points » (ajout du professeur, même jour) : trait mixte —.—.—. — tiret de 4e, point rond, blancs de 1,2e.
 */
export function motifTrait(style: StyleTrait | undefined, epaisseur: number, rond = true): number[] {
  const e = Math.max(1, epaisseur)
  const r = (v: number) => Math.round(v * 100) / 100
  switch (style) {
    case 'discontinu':
      return rond ? [r(4 * e), r(4 * e)] : [r(5 * e), r(3 * e)]
    case 'tirets':
      return rond ? [r(e), r(3 * e)] : [r(2 * e), r(2 * e)]
    case 'points':
      return rond ? [0, r(2.2 * e)] : [r(e), r(1.2 * e)]
    case 'mixte':
      return rond ? [r(3 * e), r(2.2 * e), 0, r(2.2 * e)] : [r(4 * e), r(1.2 * e), r(e), r(1.2 * e)]
    default:
      return []
  }
}

/** Même motif pour un attribut `stroke-dasharray` (undefined = trait continu). */
export function dasharrayTrait(style: StyleTrait | undefined, epaisseur: number, rond = true): string | undefined {
  const m = motifTrait(style, epaisseur, rond)
  return m.length ? m.join(' ') : undefined
}

// ---------- couleurs ----------

/** Couleurs des courbes : celles du stylo (rouge, bleu, vert, noir, jaune foncé — l'ordre d'avant, les nouvelles courbes les
 * prennent toujours dans le même ordre) + quatre teintes foncées LISIBLES sur le repère blanc (contraste ≥ 3 sur #fff). */
export const COULEURS_COURBES_PLUS = [
  { valeur: '#6b3fa0', nom: 'Violet' },
  { valeur: '#c4621d', nom: 'Orange' },
  { valeur: '#0f7c80', nom: 'Sarcelle' },
  { valeur: '#b0307a', nom: 'Magenta' },
]

/** Palette des aires (déplacée ici de `aireCourbes.ts`, mêmes valeurs) : remplissage translucide (0,38) et trait foncé (bornes,
 * cadre de l'étiquette). Les QUATRE premières sont celles d'avant, prises d'office dans cet ordre par une nouvelle aire
 * (`couleurAireLibre`) ; les suivantes ne viennent que du choix du professeur dans l'onglet Aire (15/12/2026). Distinctes des
 * couleurs des courbes ; jamais la couleur seule : chaque zone porte son étiquette « A₁ = … ». */
export const COULEURS_AIRES_AUTO: { fond: string; trait: string; nom: string }[] = [
  { fond: '#e0913f', trait: '#b65c1f', nom: 'orange' },
  { fond: '#8e6bd1', trait: '#5b3d9e', nom: 'violet' },
  { fond: '#2aa5b8', trait: '#17707f', nom: 'turquoise' },
  { fond: '#d9559b', trait: '#a02a6a', nom: 'rose' },
]
export const COULEURS_AIRES_CHOIX: { fond: string; trait: string; nom: string }[] = [
  ...COULEURS_AIRES_AUTO,
  { fond: '#4fae5c', trait: '#2b7537', nom: 'vert' },
  { fond: '#4a86d4', trait: '#22508f', nom: 'bleu' },
  { fond: '#e8c22e', trait: '#8a6d00', nom: 'jaune' },
  { fond: '#8a97a1', trait: '#4f5b64', nom: 'gris' },
]
/** Trait foncé d'une couleur d'aire (inconnue ou absente : l'orange d'avant). */
export const traitAire = (couleur?: string) => COULEURS_AIRES_CHOIX.find((c) => c.fond === couleur)?.trait ?? '#b65c1f'

/** Remplissage d'une forme : couleur (absente = aucun remplissage, la forme d'avant) et intensité 0–1 (absente = 30 %). */
export const OPACITE_REMPLISSAGE = 0.3
export const opaciteDe = (o: unknown): number => (typeof o === 'number' && Number.isFinite(o) ? Math.max(0, Math.min(1, o)) : OPACITE_REMPLISSAGE)
/** Intensité affichée (« 30 % »), par pas de 5 %. */
export const pourcentOpacite = (o: unknown): number => Math.round(opaciteDe(o) * 100)
/** Les figures fermées (rectangle, ellipse) se remplissent ; trait droit et flèche : style seulement. */
export const formeFermee = (sorte: string): boolean => sorte === 'rectangle' || sorte === 'ellipse'

/** Nom d'une couleur d'une palette (« rouge »), sinon son code. */
export function nomCouleurDans(c: string, palettes: { valeur: string; nom: string }[][]): string {
  for (const p of palettes) {
    const k = p.find((x) => x.valeur.toLowerCase() === c.toLowerCase())
    if (k) return k.nom.toLowerCase()
  }
  return c
}
