/**
 * « Tout le contenu du site » (`/guide/contenu`, 12/12/2026) : forme de l'inventaire LÉGER écrit par
 * `scripts/guide/inventaire-contenu.mjs` (`contenuResume.ts`, `contenuDetail.ts`) — noms, codes, ids et liens seulement,
 * jamais les données complètes des chapitres.
 */

/** Chiffres du site, comptés sur les données des chapitres. */
export interface ChiffresContenu {
  annees: number
  chapitres: number
  /** Points du cours (sections). */
  points: number
  /** Exercices interactifs (générateurs différents cités par les chapitres, quiz compris). */
  exercices: number
  /** Quiz de fin de chapitre (compris dans `exercices`). */
  quiz: number
  /** Ateliers « Manipule toi-même » différents. */
  ateliers: number
  /** Exemples résolus (hors démonstrations). */
  exemples: number
  demonstrations: number
  /** Cartes « Teste-toi ». */
  cartes: number
  /** Mots du cours (lexiques). */
  mots: number
  /** Figures du cours. */
  figures: number
}

export interface ChapitreResume {
  slug: string
  titre: string
  points: number
  exercices: number
  ateliers: number
  exemples: number
  cartes: number
  mots: number
}

export interface AnneeResume {
  slug: string
  label: string
  chapitres: ChapitreResume[]
}

export interface ResumeContenu {
  chiffres: ChiffresContenu
  annees: AnneeResume[]
}

export interface ExerciceContenu {
  titre: string
  /** Code du générateur (« gen30 », « 6gen58 »). */
  code: string
  /** Compétences (Connaître, Appliquer, Transférer), si connues. */
  competences?: string[]
  /** Même lien que la carte « S'entraîner » du cours (`generatorLink`). */
  href: string
  /** Générateur encore hébergé ailleurs : ouvert dans un nouvel onglet. */
  externe?: true
}

export interface AtelierContenu {
  /** `label` du bloc. */
  nom: string
  tag: string
}

export interface PointContenu {
  n: number
  /** Id de la section (`#id`). */
  id: string
  /** Titre court, en texte brut. */
  titre: string
  exercices: ExerciceContenu[]
  ateliers: AtelierContenu[]
}

export interface DetailChapitreContenu {
  /** Ateliers de « Avant de commencer » (sur la carte du chapitre). */
  avant?: AtelierContenu[]
  points: PointContenu[]
  /** Quiz de fin de chapitre. */
  quiz: ExerciceContenu[]
}
