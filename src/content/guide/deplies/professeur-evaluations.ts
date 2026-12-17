import type { CarteDepliee, Depliage } from '../types'

/**
 * Domaine « evaluations » du catalogue professeur en images (vitrine du 12/12/2026) : une carte par possibilité, même rang que
 * dans `catalogue.ts`, chacune avec une vraie capture (scènes `pa-ev-…` et `pa-examen` de
 * `scripts/guide/scenes/pa-professeur-a.mjs`). Vouvoiement ; libellés recopiés du code.
 */
const ONGLETS = ['Composer', 'Documents', 'Enregistrer'] as const

const CARTES: CarteDepliee[] = [
  { rang: 0, capture: 'pa-ev-catalogue', onglet: 'Composer', texte: 'Le catalogue, point par point : une recherche (« équation »), les filtres Connaître, Appliquer, Transférer, puis formules, démonstrations, questions ouvertes, vrai / faux et générateurs, chacun avec ses points.' },
  { rang: 1, capture: 'pa-ev-points', onglet: 'Composer', texte: '**Total voulu** et **Ajuster au total** mettent les points à l’échelle ; le cadenas garde ceux d’une question. **Total par compétence** règle Connaître, Appliquer et Transférer chacun à part.' },
  { rang: 2, capture: 'pa-ev-series', onglet: 'Composer', texte: 'Deux séries (« + » de **Séries**) et **Différent pour chaque série** coché sur la ligne : la série A reçoit une variante, la série B l’autre.' },
  { rang: 3, capture: 'pa-ev-amenagee', onglet: 'Documents', texte: 'La version aménagée de la série A : mêmes questions, même barème, police lisible et grand interligne. Case **Version aménagée en plus** des options.' },
  { rang: 4, capture: 'pa-ev-grille', onglet: 'Documents', texte: 'La grille de correction : les réponses en tête, puis chaque question étape par étape avec ses points, les erreurs fréquentes et ce qu’il faut accepter.' },
  { rang: 5, capture: 'pa-ev-documents', onglet: 'Documents', texte: '**Documents générés** : copie, corrigé, grille et version aménagée de chaque série, à **Ouvrir**, **Télécharger**, **Imprimer / PDF** ou en **Word**. **Tout télécharger** d’un coup.' },
  { rang: 6, capture: 'pa-examen', onglet: 'Composer', texte: 'Document : **Examen**. « Préparer l’examen » suit votre répartition (25 % / 50 % / 25 %), un **Total voulu** fixe la note ; parties, heure, durée et consignes se règlent dans les options.' },
  { rang: 7, capture: 'pa-ev-options', onglet: 'Documents', texte: '**Mise en page** : version aménagée en plus, formulaire du chapitre en annexe, deux colonnes, titres des points, durée estimée ; puis vos consignes, une par ligne.' },
  { rang: 8, capture: 'pa-ev-connaitre', onglet: 'Composer', texte: 'Dans chaque point, côté Connaître : **Formule**, **Formule + démonstration** (« Voir et choisir »), questions ouvertes de compréhension et **Vrai / Faux (avec justification)**, chacun avec ses points.' },
  { rang: 9, capture: 'pa-ev-document', onglet: 'Enregistrer', texte: 'En haut du panneau : **Reprendre** le dernier document, **Récents**, puis le **titre** imprimé, la classe, la date et le **nom du fichier** (« 2 – Interro — logarithmes » : numéro automatique, modifiable). « Tout effacer » (dans Mon évaluation) vide la sélection, après confirmation.' },
  { rang: 10, capture: 'pa-ev-versions', onglet: 'Enregistrer', texte: 'Chaque enregistrement garde une version : la fiche du document, dans Mes documents, les liste avec **Revenir à cette version**. Dix versions au plus par document.' },
  { rang: 11, capture: 'pa-ev-periode', onglet: 'Enregistrer', texte: 'Ouvert depuis une classe, le panneau lit la date : « Peu de temps pour corriger — évaluation du 16/12 pour la 6e B », deux jours de classe avant la remise des points.' },
]

const depliage: Depliage = {
  public: 'professeur',
  domaine: 'evaluations',
  intro: 'Composer, répartir les points, imprimer en séries, en Word ou sur papier. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: [
    '**Préparer un cours** › **Créer une évaluation ou un examen** (ou depuis une classe : « Préparer l’évaluation »).',
    'Choisissez les chapitres, composez (catalogue ou **Façons de composer**), réglez séries et options.',
    '**Générer l’évaluation**, puis **Enregistrer dans mes documents (questions comprises)**.',
  ],
  onglets: ONGLETS,
  ficheParDefaut: 'evaluation-series',
  cartes: CARTES,
  voirAussi: [
    { lien: '/guide/professeur/evaluation-series', libelle: 'Fiche « Créer une évaluation, des séries… »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/examen', libelle: 'Fiche « Préparer un examen »', icone: 'copie', ton: 'accent' },
    { lien: '/guide/professeur/domaine/exercices', libelle: 'Exercices et générateurs, en images', icone: 'crayon', ton: 'good' },
  ],
}

export default depliage
