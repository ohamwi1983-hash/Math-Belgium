import type { Galerie } from '../types'

/**
 * Galerie du panneau « Imprimer le chapitre » (`/guide/professeur/galerie/impression`) : UN réglage changé à la fois
 * (`routes/ImpressionPage.tsx`, libellés recopiés), le reste par défaut ; l'image montre l'aperçu du panneau (les pages
 * telles qu'elles sortent de l'imprimante), agrandi : les trois premières pages de 4e « La fonction du second degré ».
 */
const galerie: Galerie = {
  public: 'professeur',
  id: 'impression',
  titre: 'Imprimer le chapitre : chaque réglage, montré',
  quoi: 'réglages',
  domaine: 'imprimer',
  intro:
    'Le panneau « Imprimer le chapitre » règle ce qui sort de l’imprimante. Chaque image montre les premières pages de l’aperçu après UN réglage changé (le reste par défaut), pour le même chapitre.',
  ouvrir: [
    'Sur la page d’un chapitre, menu **Imprimer** : **Plus de réglages d’impression…** (professeur connecté).',
    'Changez un réglage : l’**aperçu** à droite se recalcule, avec le nombre de pages.',
    '**Imprimer**, ou **Télécharger le fichier (A4)** pour l’imprimer plus tard.',
  ],
  filtres: ['Quoi imprimer', 'Dans chaque point', 'À compléter', 'Mise en page'],
  rapport: 0.46,
  fiche: 'imprimer-chapitre',
  cartes: [
    { capture: 'ga-imp-entier', nom: 'Le chapitre entier', filtre: 'Quoi imprimer', texte: 'Réglage d’office : le chapitre comme l’imprime le bouton « Imprimer ».' },
    { capture: 'ga-imp-points', nom: 'Des points choisis', filtre: 'Quoi imprimer', texte: 'Vous cochez les points à imprimer (ici, sans les deux premiers) ; introduction, synthèse, formulaire en plus.' },
    { capture: 'ga-imp-essentiel', nom: 'L’essentiel', filtre: 'Quoi imprimer', texte: 'Définitions, propriétés, méthodes : la fiche à réviser.' },
    { capture: 'ga-imp-formulaire', nom: 'Le formulaire', filtre: 'Quoi imprimer', texte: 'Toutes les formules du chapitre, seules.' },
    { capture: 'ga-imp-lexique', nom: 'Les mots du cours', filtre: 'Quoi imprimer', texte: 'Le lexique, avec un exemple par mot.' },
    { capture: 'ga-imp-sans-solution', nom: 'Exemples résolus : Sans', filtre: 'Dans chaque point', texte: 'Sans les exemples ; les démonstrations restent.' },
    { capture: 'ga-imp-sais-tu', nom: '« Le sais-tu ? »', filtre: 'Dans chaque point', texte: 'Les encadrés d’histoire des maths, ajoutés au cours.' },
    { capture: 'ga-imp-completer', nom: 'Chapitre à compléter', filtre: 'À compléter', texte: 'Des vides que l’élève remplit pendant le cours : mots importants, formules, solutions des exemples. La version professeur, remplie, s’imprime à part.' },
    { capture: 'ga-imp-amenagee', nom: 'Version aménagée', filtre: 'Mise en page', texte: 'Grande police lisible, texte non justifié, un point par page.' },
    { capture: 'ga-imp-grande', nom: 'Taille du texte : Grande', filtre: 'Mise en page', texte: 'Petite, normale ou grande.' },
    { capture: 'ga-imp-noir-blanc', nom: 'Noir et blanc', filtre: 'Mise en page', texte: 'Encadrés en traits noirs : rien ne se perd sur une imprimante noir et blanc.' },
    { capture: 'ga-imp-saut-points', nom: 'Chaque point sur une nouvelle page', filtre: 'Mise en page', texte: 'Sinon, les points se suivent (moins de papier).' },
    { capture: 'ga-imp-page-garde', nom: 'Page de garde avec sommaire', filtre: 'Mise en page', texte: 'Une première page avec le titre et la liste des points.' },
    { capture: 'ga-imp-nom', nom: 'Ligne « Nom, classe, date »', filtre: 'Mise en page', texte: 'En haut de la première page (vue agrandie).' },
    { capture: 'ga-imp-cartouche', nom: 'Cartouche de l’école', filtre: 'Mise en page', texte: 'Votre école et votre nom, repris de votre profil (vue agrandie).' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/imprimer-chapitre', libelle: 'Fiche « Imprimer un chapitre à compléter »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur#imprimer', libelle: 'Imprimer un chapitre dans le catalogue', icone: 'imprimante', ton: 'accent' },
    { lien: '/guide/professeur/galerie/options-document', libelle: 'Les options du document, montrées', icone: 'copie', ton: 'accent' },
  ],
}

export default galerie
