import type { CarteDepliee, Depliage } from '../types'

/**
 * Domaine « imprimer » du catalogue professeur en images (vitrine du 12/12/2026) : une carte par possibilité, même rang que
 * dans `catalogue.ts`, chacune avec une vraie capture (scènes `pa-imp-…` de `scripts/guide/scenes/pa-professeur-a.mjs`).
 * Vouvoiement ; libellés recopiés du code.
 */
const CARTES: CarteDepliee[] = [
  { rang: 0, capture: 'pa-imp-menu', texte: 'Le menu **Imprimer** du chapitre : Chapitre entier, version aménagée, formulaire seul ou aménagé — ce que voient aussi vos élèves. Vous seul avez en plus **Plus de réglages d’impression…**.' },
  { rang: 1, capture: 'pa-imp-quoi', texte: '**Quoi imprimer ?** Le chapitre entier, des points choisis, l’essentiel, le formulaire ou les mots du cours. Ici **Des points choisis**, avec le nombre de pages de chaque point.' },
  { rang: 2, capture: 'pa-imp-dans', texte: '**Dans chaque point** : exemples résolus avec ou sans solution, puis un interrupteur par sorte d’encadré — méthodes, pièges, « Pour comprendre », « Le sais-tu ? »…' },
  { rang: 3, capture: 'pa-imp-completer', texte: '**Chapitre à compléter** : les mots importants, les formules des encadrés et les solutions des exemples deviennent des vides ; **Place pour écrire** normale ou grande.' },
  { rang: 4, capture: 'pa-imp-mise', texte: '**Mise en page** : version normale ou aménagée, taille du texte, couleur ou noir et blanc, chaque point sur une nouvelle page, page de garde, ligne « Nom, classe, date ».' },
  { rang: 5, capture: 'pa-imp-fichier', texte: 'L’aperçu compte les pages et propose **Imprimer la version élève**, **Imprimer la version professeur** (vides remplis en violet) ou le fichier A4 de chacune, à imprimer plus tard.' },
]

const depliage: Depliage = {
  public: 'professeur',
  domaine: 'imprimer',
  intro: 'Le cours sur papier, entier ou choisi, normal, aménagé ou à compléter. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: [
    'Sur la page d’un chapitre, touchez **Imprimer**.',
    'Choisissez **Plus de réglages d’impression…** : le panneau « Imprimer le chapitre » s’ouvre.',
    'Réglez, regardez l’**Aperçu**, puis **Imprimer** ou **Télécharger le fichier (A4)**.',
  ],
  note: 'Sans rien changer, le panneau donne l’impression habituelle du chapitre.',
  ficheParDefaut: 'imprimer-chapitre',
  cartes: CARTES,
  voirAussi: [
    { lien: '/guide/professeur/imprimer-chapitre', libelle: 'Fiche « Imprimer un chapitre à compléter »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/ordre-chapitres', libelle: 'Mon ordre des chapitres', icone: 'liste', ton: 'plan' },
    { lien: '/guide/professeur/domaine/exercices', libelle: 'Exercices et générateurs, en images', icone: 'crayon', ton: 'good' },
  ],
}

export default depliage
