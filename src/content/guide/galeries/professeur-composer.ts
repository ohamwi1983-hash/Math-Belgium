import type { Galerie } from '../types'

/**
 * Galerie « composer un document » (`/guide/professeur/galerie/composer`) : les quatre façons de composer du panneau
 * (`/evaluation`, encadré « Façons de composer » d'`EvaluationGeneratorPanel.tsx`) et les documents qu'il produit
 * (feuille d'exercices, évaluation, examen, séries). Matière d'exemple : 6e « Fonctions logarithmes », propriétés et
 * équations (faux compte de vérification).
 */
const galerie: Galerie = {
  public: 'professeur',
  id: 'composer',
  titre: 'Composer une feuille, une évaluation, un examen',
  quoi: 'façons et documents',
  domaine: 'evaluations',
  intro:
    'Le même panneau compose une feuille d’exercices, une évaluation ou un examen. Pas le temps de tout choisir ? Une « façon de composer » remplit le document, vous ajustez ensuite. Les images du haut montrent le panneau ; celles du bas, le document obtenu, tel qu’il s’imprime.',
  ouvrir: [
    'Menu **Préparer un cours** : **Créer une feuille d’exercices** ou **Créer une évaluation ou un examen**.',
    'Cochez le ou les chapitres, puis choisissez une **façon de composer** (ou le catalogue, exercice par exercice).',
    'Touchez **Générer l’évaluation** (ou la feuille, l’examen) : les documents apparaissent, chacun avec **Ouvrir**, **Télécharger**, **Imprimer / PDF**.',
  ],
  filtres: ['Façons de composer', 'Documents'],
  rapport: 0.7,
  fiche: 'evaluation-series',
  cartes: [
    { capture: 'ga-co-equilibree', nom: 'Évaluation équilibrée', filtre: 'Façons de composer', texte: '« ≈ 6 exercices tirés sur tout le chapitre, des trois processus. » La sélection s’affiche à droite, modifiable.' },
    { capture: 'ga-co-notions', nom: 'Sur quelques notions', filtre: 'Façons de composer', texte: 'Vous cochez les notions (les points du cours), l’outil propose les exercices.' },
    { capture: 'ga-co-preparer', nom: 'Préparer l’évaluation', filtre: 'Façons de composer', texte: '« ⚙ Compétences » : vous choisissez les compétences, le temps est partagé entre elles.' },
    { capture: 'ga-co-mesure', nom: 'Sur mesure', filtre: 'Façons de composer', texte: 'Le catalogue complet, point par point : recherche, filtre Connaître / Appliquer / Transférer, exercice par exercice.' },
    { capture: 'ga-co-feuille', nom: 'Feuille d’exercices', filtre: 'Documents', texte: 'Niveau de chaque exercice, QR code « Refaire en ligne », puis « Je vérifie et je fais le point » et le corrigé.' },
    { capture: 'ga-co-evaluation', nom: 'Évaluation', filtre: 'Documents', texte: 'Cartouche de l’école, points par processus, consignes, questions et leurs points.' },
    { capture: 'ga-co-examen', nom: 'Examen', filtre: 'Documents', texte: 'Même panneau, document « Examen » : la session et les parties (ici « Partie I : Fonctions logarithmes ») ; heure, durée et total fixé se règlent dans les options.' },
    { capture: 'ga-co-series', nom: 'Plusieurs séries', filtre: 'Documents', texte: 'Séries A, B… : pour chacune, la copie, le corrigé et la grille de correction, avec leur bouton Word.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/galerie/options-document', libelle: 'Les options du document, montrées', icone: 'copie', ton: 'accent' },
    { lien: '/guide/professeur/feuille-exercices', libelle: 'Fiche « Créer une feuille d’exercices »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/examen', libelle: 'Fiche « Préparer un examen »', icone: 'fiche', ton: 'plan' },
  ],
}

export default galerie
