import type { ChapterContent } from '../../types'
import { sectionsArcs, recapItemsArcs, formulaireGroupesArcs } from './fonctions-trigonometriques/partie-arcs'
import { sectionsCercleFonctions, recapItemsCercleFonctions, formulaireGroupesCercleFonctions } from './fonctions-trigonometriques/partie-cercle-fonctions'
import { sectionsSinusoides, recapItemsSinusoides, formulaireGroupesSinusoides } from './fonctions-trigonometriques/partie-sinusoides'
import { sectionsModeliser, recapItemsModeliser, formulaireGroupesModeliser } from './fonctions-trigonometriques/partie-modeliser'
import { lexiqueFonctionsTrigonometriques } from '../../lexiques/5e-6h/fonctions-trigonometriques'

/**
 * 5e (6h), chapitre 2 — Fonctions trigonométriques (manuel du professeur, chapitre « Fonctions trigonométriques »,
 * p. 66–101). Décision du professeur (02/12/2026) : se calquer sur le chapitre 5e (4h) « Trigonométrie » (contenu et
 * générateurs) et y ajouter ce que la 4h ne couvre pas (cercle trigonométrique et radian en détail, fonctions sinus,
 * cosinus et tangente étudiées comme fonctions, angles associés, son, courant alternatif, marées). Les équations, les
 * inéquations et les extremums d'une sinusoïde n'y sont PAS (un autre chapitre de 5e (6h) les traite).
 * Les 11 points vivent dans quatre fichiers (un par partie) pour que plusieurs chantiers les écrivent en parallèle.
 * Squelette du coordinateur (chantier C56) ; plan des chantiers : `.claude/rules/content-history.md`. Pas encore en
 * français simple déclaré (`scripts/lisibilite/chapitres-francais-simple.json`) : le chantier de rédaction le fera,
 * avec le lexique `src/content/lexiques/5e-6h/fonctions-trigonometriques.ts`. Calculatrice : Casio Graph Math+.
 */
export const fonctionsTrigonometriques: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 2,
  title: 'Fonctions trigonométriques',
  slug: 'fonctions-trigonometriques',
  lede:
    "On mesure les angles en radians et on enroule la droite des réels autour du cercle trigonométrique. " +
    "Sinus, cosinus et tangente deviennent alors de vraies fonctions, qui se répètent. " +
    "Avec quatre réglages (amplitude, période, déphasage, décalage vertical), elles décrivent une grande roue, un son, un courant électrique ou une marée.",
  sections: [...sectionsArcs, ...sectionsCercleFonctions, ...sectionsSinusoides, ...sectionsModeliser],
  formulaire: {
    groups: [...formulaireGroupesArcs, ...formulaireGroupesCercleFonctions, ...formulaireGroupesSinusoides, ...formulaireGroupesModeliser],
  },
  recap: {
    items: [...recapItemsArcs, ...recapItemsCercleFonctions, ...recapItemsSinusoides, ...recapItemsModeliser],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        'Ai-je bien converti tout angle en degrés vers les radians avant d\'utiliser $s=r\\theta$ ou ' +
          '$A=\\dfrac{1}{2}r^2\\theta$ ?',
        'Pour une sinusoïde : ai-je distingué la pulsation $\\omega$ de la période $T$ ' +
          '($T=\\dfrac{2\\pi}{\\omega}$, jamais l\'inverse) ? Et le déphasage $\\varphi$ du décalage ' +
          'horizontal $\\Phi$ ?',
        // ⟨à rédiger (R) : une question sur la mesure principale (dans ]−π ; π], pas [0 ; 2π[) et une sur les unités
        //   (secondes, hertz, mètres) en modélisation.⟩
      ],
    },
    // ⟨à rédiger (R) : `forward` (en 6e : arcsin, arccos, arctan comme fonctions ; dérivées de sin et cos) — reprendre celui
    //   de la 4h SANS la phrase sur les extremums ; nommer aussi le chapitre des équations trigonométriques de 5e (6h)
    //   par un lien nommé quand il existera.⟩
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai ou faux — tout le chapitre',
      generatorId: '56gen42',
      description: [
        'Huit thèmes couvrent tout le chapitre. ' +
          'D’abord les radians et les secteurs, le cercle trigonométrique, les fonctions sinus, cosinus et tangente, les angles associés. ' +
          'Puis les paramètres d’une sinusoïde, la lecture graphique, la modélisation, le son et les marées. ' +
          'Choisis un thème et réponds vrai ou faux : la justification est toujours révélée.',
      ],
      chantier: '5e-6h',
      whereLabel: '5e (6h) → « 42. Fonctions trigonométriques — quiz vrai/faux »',
    },
  },
  // Lexique : copie filtrée du lexique 4h (étapes remappées) — à compléter par le chantier de rédaction.
  lexique: lexiqueFonctionsTrigonometriques,
}
