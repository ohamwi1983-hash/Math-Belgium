import type { ChapterContent } from '../../types'
import { sectionsArcs, recapItemsArcs, formulaireGroupesArcs } from './fonctions-trigonometriques/partie-arcs'
import { sectionsCercleFonctions, recapItemsCercleFonctions, formulaireGroupesCercleFonctions } from './fonctions-trigonometriques/partie-cercle-fonctions'
import { sectionsSinusoides, recapItemsSinusoides, formulaireGroupesSinusoides } from './fonctions-trigonometriques/partie-sinusoides'
import { sectionsModeliser, recapItemsModeliser, formulaireGroupesModeliser } from './fonctions-trigonometriques/partie-modeliser'
import { lexiqueFonctionsTrigonometriques } from '../../lexiques/5e-6h/fonctions-trigonometriques'

/**
 * 5e (6h) — Fonctions trigonométriques (manuel du professeur, chapitre « Fonctions trigonométriques », p. 66–101).
 * Décision du professeur (02/12/2026) : se calquer sur le chapitre 5e (4h) « Trigonométrie » (contenu et
 * générateurs) et y ajouter ce que la 4h ne couvre pas : cercle trigonométrique et radian en détail, fonctions sinus,
 * cosinus et tangente étudiées comme fonctions, angles associés, son, courant alternatif, marées. Les équations, les
 * inéquations et les extremums d'une sinusoïde n'y sont pas (un autre chapitre de 5e (6h) les traitera).
 * Les 11 points vivent dans quatre fichiers, un par partie (`fonctions-trigonometriques/partie-*.ts`).
 * En français simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/5e-6h/fonctions-trigonometriques.ts`. Calculatrice : Casio Graph Math+. Historique :
 * `.claude/rules/content-history.md`, section C56.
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
    "Quatre réglages les ajustent : amplitude, période, déphasage et décalage vertical. " +
    "Elles décrivent ainsi une grande roue, un son, un courant électrique ou une marée.",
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
        'Pour une mesure principale : mon résultat est-il bien dans $]-\\pi\\,;\\pi]$, et pas dans $[0\\,;2\\pi[$ ? ' +
          'Ai-je retiré ou ajouté des tours de $2\\pi$ jusqu\'à y arriver ?',
        'Pour un modèle en physique : ai-je écrit les unités ? La période $T$ et le décalage $\\Phi$ sont des ' +
          'durées, en secondes. La fréquence $f$ est en hertz, $\\varphi$ en radians et la longueur d\'onde ' +
          '$\\lambda$ en mètres.',
      ],
    },
    forward:
      "En 6e, tu retrouveras $\\arcsin$, $\\arccos$ et $\\arctan$, déjà utilisés ici comme touches de calculatrice. " +
      "Tu les étudieras comme de vraies fonctions, les fonctions cyclométriques " +
      "([[6e-6h/fonctions-reciproques-cyclometriques#definir-arcfonctions]]). " +
      "Tu verras aussi les dérivées de sinus et de cosinus, puis celles de ces nouvelles fonctions " +
      "([[6e-6h/fonctions-reciproques-cyclometriques#derivees]]). " +
      "Trouver toutes les solutions d'une équation trigonométrique, enfin, se fera dans un autre chapitre de 5e.",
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
  lexique: lexiqueFonctionsTrigonometriques,
}
