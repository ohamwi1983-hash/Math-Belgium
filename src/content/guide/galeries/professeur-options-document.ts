import type { Galerie } from '../types'

/**
 * Galerie des options du document (`/guide/professeur/galerie/options-document`) : chaque option de « Options du
 * document » du panneau (`blocOptions` d'`EvaluationGeneratorPanel.tsx`) et chaque document produit, montrés APPLIQUÉS
 * sur la même évaluation (6e « Fonctions logarithmes ») : le document ouvert par « Ouvrir », en haut de page.
 */
const galerie: Galerie = {
  public: 'professeur',
  id: 'options-document',
  titre: 'Les options du document, montrées',
  quoi: 'options et documents',
  domaine: 'evaluations',
  intro:
    'Une évaluation produit une copie, un corrigé et une grille, par série ; une case de plus et vous avez la version aménagée, le formulaire en annexe, deux colonnes… Chaque image est le document lui-même, ouvert depuis « Documents générés », pour la même évaluation.',
  ouvrir: [
    'Dans le panneau, touchez **Options du document** : cases « Mise en page ».',
    'Cochez une option, puis **Générer l’évaluation**.',
    'Dans « Documents générés », **Ouvrir** montre le document ; **Word** le donne en fichier à modifier.',
  ],
  filtres: ['Documents', 'Mise en page'],
  rapport: 1.25,
  fiche: 'evaluation-series',
  cartes: [
    { capture: 'ga-co-evaluation', nom: 'Copie de l’élève', filtre: 'Documents', texte: 'La copie de la série A, telle qu’elle s’imprime : aucune place de réponse, l’élève répond sur une feuille à part.' },
    { capture: 'ga-op-corrige', nom: 'Corrigé', filtre: 'Documents', texte: 'Le corrigé détaillé « comme au tableau », étape par étape, avec ce que chaque calcul utilise.' },
    { capture: 'ga-op-grille', nom: 'Grille de correction', filtre: 'Documents', texte: 'Pour corriger vite : les réponses, puis les points de chaque étape, les erreurs fréquentes et ce qu’on accepte.' },
    { capture: 'ga-op-amenagee', nom: 'Version aménagée en plus', filtre: 'Documents', texte: 'Même énoncé et mêmes points ; police très lisible, grand interligne, une question par page.' },
    { capture: 'ga-op-je-verifie', nom: 'Je vérifie (feuille d’exercices)', filtre: 'Documents', texte: 'Dans la feuille d’exercices : les réponses brèves, « Je fais le point » à cocher, puis le corrigé détaillé.' },
    { capture: 'ga-op-word', nom: 'Word', filtre: 'Documents', texte: '« Documents générés » : Ouvrir, Télécharger, Imprimer / PDF, et Word pour la copie, le corrigé et la grille.' },
    { capture: 'ga-op-formulaire', nom: 'Joindre le formulaire du chapitre en annexe', filtre: 'Mise en page', texte: 'Une page « Annexe — Formulaire » à la fin de la copie, de la version aménagée et de la feuille ; jamais au corrigé.' },
    { capture: 'ga-op-deux-colonnes', nom: 'Économie de papier (deux colonnes)', filtre: 'Mise en page', texte: 'Marges réduites, énoncés en deux colonnes (copie et feuille d’exercices).' },
    { capture: 'ga-op-titres', nom: 'Afficher les titres des points du cours', filtre: 'Mise en page', texte: 'Chaque question rappelle le point du cours d’où elle vient (« 1. Propriétés du logarithme »).' },
    { capture: 'ga-op-duree', nom: 'Afficher la durée estimée', filtre: 'Mise en page', texte: 'La durée estimée est imprimée sur la copie (ici « Durée : 30 minutes », à la fin des consignes).' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/galerie/composer', libelle: 'Composer une feuille, une évaluation, un examen', icone: 'crayon', ton: 'accent' },
    { lien: '/guide/professeur/evaluation-series', libelle: 'Fiche « Créer une évaluation, des séries… »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur#evaluations', libelle: 'Évaluations et examens dans le catalogue', icone: 'copie', ton: 'accent' },
  ],
}

export default galerie
