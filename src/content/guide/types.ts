/**
 * Guide du site (12/12/2026) : catalogue de TOUTES les possibilités (professeur et élève) + fiches pas à pas.
 * Comme les chapitres : un gabarit (`src/components/guide/**`), le contenu en DONNÉES (ce dossier).
 * Règles d'écriture et de maintenance : `.claude/rules/guide.md`.
 */

export type PublicGuide = 'professeur' | 'eleve'

/** Teintes des pastilles d'icône (jetons du site). */
export type TonGuide = 'accent' | 'good' | 'sky' | 'plan' | 'rose' | 'tip'

export type NomIconeGuide =
  | 'livre'
  | 'crayon'
  | 'calendrier'
  | 'aa'
  | 'ecran'
  | 'courbe'
  | 'cube'
  | 'copie'
  | 'imprimante'
  | 'classes'
  | 'qr'
  | 'dossier'
  | 'reglage'
  | 'cartes'
  | 'boussole'
  | 'eleve'
  | 'prof'
  | 'fiche'
  | 'tableau'
  | 'partage'
  | 'liste'
  | 'haut-parleur'
  | 'annonce'

/** Une possibilité du catalogue : une carte. */
export interface Possibilite {
  titre: string
  /** Une phrase : ce que ça permet. */
  texte: string
  /** Où le trouver (court). */
  ou: string
  /** Slug de la fiche « Comment faire › » (même public que le catalogue). */
  fiche?: string
  /** Pastille « nouveau » (ajouté ces derniers jours). */
  nouveau?: boolean
  /** Pastille « aussi élèves » (public, sans connexion) — catalogue professeur seulement. */
  aussiEleves?: boolean
  /** Mots en plus pour la recherche (synonymes, touches…). */
  motsCles?: string
  /** Id d'une galerie du même public (`galeries/<public>-<id>.ts`) : lien « Voir les 23 gabarits › ». */
  galerie?: string
}

/** Vignette d'un domaine : une capture du guide, éventuellement recadrée (pourcentages de l'image). */
export interface Vignette {
  capture: string
  legende?: string
  /** Recadrage en % de l'image : [x, y, largeur] ; la hauteur suit `rapport` (hauteur / largeur du cadre). */
  cadre?: [number, number, number]
  rapport?: number
}

export interface Domaine {
  id: string
  titre: string
  icone: NomIconeGuide
  ton: TonGuide
  /** Phrase d'introduction du domaine (catalogue professeur). */
  phrase?: string
  /** « Où » du domaine (catalogue professeur). */
  ou?: string
  /** Slugs des fiches pas à pas du domaine. */
  fiches: string[]
  vignette?: Vignette
  possibilites: Possibilite[]
}

/** Pastille numérotée posée en HTML par-dessus une capture : elle renvoie à l'étape `n` de la fiche. */
export interface PastilleFiche {
  n: number
  /** Repère mesuré par `scripts/guide/capturer.mjs` (nom dans `captures.json`). */
  repere: string
  /** Encadrer le repère (défaut : oui). */
  cadre?: boolean
  /** Coin où poser la pastille (défaut : haut-gauche). */
  coin?: 'haut-gauche' | 'haut-droite' | 'bas-gauche' | 'bas-droite' | 'centre'
}

export interface CaptureFiche {
  capture: string
  legende: string
  pastilles?: PastilleFiche[]
}

export interface Fiche {
  slug: string
  public: PublicGuide
  titre: string
  /** Une ligne : sous le titre des cartes, meta description. */
  resume: string
  /** Pastille de lieu (« Projection », « Mes classes »…). */
  lieu: string
  minutes: number
  intro: string
  /** 3 à 6 étapes. Mini-syntaxe : **gras**, `code tapé`, [[B]] = touche du clavier. */
  etapes: string[]
  captures: CaptureFiche[]
  /** Encadré final (facultatif), même mini-syntaxe. */
  astuce?: string
  /** Adresses `/guide/...` (ou du site) avec leur libellé. */
  voirAussi: { lien: string; libelle: string; icone: NomIconeGuide; ton: TonGuide }[]
  motsCles?: string
}

/** Repère mesuré sur une capture : boîte en % de l'image. */
export interface RepereCapture {
  x: number
  y: number
  l: number
  h: number
}

/** Une capture produite par le script (entrée de `captures.json`). */
export interface CaptureGuide {
  /** Fichier dans `public/guide/` (WebP). */
  fichier: string
  largeur: number
  hauteur: number
  reperes: Record<string, RepereCapture>
}

/** Carte d'une page « domaine en images » : une vraie capture par possibilité. */
export interface CarteDepliee {
  /** Rang de la possibilité dans le domaine (0 = première carte du catalogue). */
  rang: number
  /** Scène de `scripts/guide/capturer.mjs` (entrée de `captures.ts`). */
  capture: string
  /** Recadrage en % de l'image : [x, y, largeur] ; la hauteur suit le format de la carte (16:9, ou `rapport`). */
  cadre?: [number, number, number]
  /** Rapport hauteur / largeur de l'image de la carte (défaut 0,5625 = 16:9 ; téléphone : 1,6 par ex.). */
  rapport?: number
  /** Filtre (onglet du traceur, lieu…) ; doit être un des `onglets` du domaine, s'il y en a. */
  onglet?: string
  /** Étiquette de la carte à la place de `${prefixeOnglet}${onglet}`, facultatif. */
  etiquette?: string
  /** Deux phrases au plus : ce qu'on voit sur l'image et comment l'obtenir. Mini-syntaxe des fiches. */
  texte: string
}

/**
 * Page « domaine en images » (`/guide/<public>/domaine/<id>`) : UNE carte par possibilité du domaine du catalogue (même
 * rang), chacune avec une vraie capture. Un fichier par domaine dans `src/content/guide/deplies/` (`export default`),
 * réuni par `index.ts` ; un domaine sans carte n'a pas de page (le catalogue ne montre pas le lien).
 */
export interface Depliage {
  public: PublicGuide
  /** Id du domaine du catalogue (`DOMAINES_PROFESSEUR` / `DOMAINES_ELEVE`). */
  domaine: string
  /** Phrase d'introduction de la page. */
  intro: string
  /** « Pour l'ouvrir » : 1 à 3 étapes numérotées (mini-syntaxe), facultatif. */
  ouvrir?: string[]
  /** Encadré « i » sous les étapes, facultatif. */
  note?: string
  /** Filtres proposés au-dessus des cartes (dans l'ordre), facultatif. */
  onglets?: readonly string[]
  /** Étiquette d'une carte : `${prefixe}${onglet}` (« Onglet Aire ») ; défaut : l'onglet seul. */
  prefixeOnglet?: string
  /** Fiche « Comment faire › » d'une carte dont la possibilité n'en a pas (slug du même public), facultatif. */
  ficheParDefaut?: string
  cartes: CarteDepliee[]
  voirAussi?: Fiche['voirAussi']
}

/** Carte d'une galerie : UNE variante (un gabarit, un fond, un réglage…), une vraie capture. */
export interface CarteGalerie {
  /** Scène de `scripts/guide/capturer.mjs` (entrée de `captures.ts`). */
  capture: string
  /** Nom EXACT de la variante sur le site (texte brut). */
  nom: string
  /** Une phrase (mini-syntaxe des fiches) : ce qu'on voit, ce que ça permet. */
  texte: string
  /** Recadrage en % de l'image : [x, y, largeur] (la hauteur suit le format de la carte), facultatif. */
  cadre?: [number, number, number]
  /** Rapport hauteur / largeur de l'image de CETTE carte, à la place de celui de la galerie. */
  rapport?: number
  /** Filtre (famille, groupe…) ; doit être un des `filtres` de la galerie, s'il y en a. */
  filtre?: string
}

/**
 * Galerie (`/guide/<public>/galerie/<id>`, 12/12/2026) : toutes les VARIANTES d'une possibilité montrées une par une (les
 * 23 gabarits, les fonds de page, les réglages de lecture…). Un fichier par galerie dans `src/content/guide/galeries/`
 * (`export default`), réuni par `index.ts`. Une possibilité du catalogue y renvoie par son champ `galerie`.
 */
export interface Galerie {
  public: PublicGuide
  /** Identifiant dans l'adresse. */
  id: string
  titre: string
  /** Mot au pluriel du lien « Voir les 23 gabarits › » (« gabarits », « fonds de page »…). */
  quoi: string
  /** Domaine du catalogue (icône, teinte, fil d'Ariane). */
  domaine: string
  intro: string
  /** « Pour l'ouvrir » : 1 à 3 étapes numérotées (mini-syntaxe), facultatif. */
  ouvrir?: string[]
  /** Encadré « i », facultatif. */
  note?: string
  /** Filtres au-dessus des cartes (dans l'ordre), facultatif. */
  filtres?: readonly string[]
  /** Rapport hauteur / largeur des images (défaut 0,625). L'image entière est montrée (jamais rognée), centrée. */
  rapport?: number
  /** Images de téléphone (portrait) : grille plus serrée. */
  telephone?: boolean
  /** Fiche « Comment faire › » (slug du même public), facultatif. */
  fiche?: string
  cartes: CarteGalerie[]
  voirAussi?: Fiche['voirAussi']
}
