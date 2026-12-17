import type { Depliage } from '../types'

/**
 * Domaine « Mes documents » du catalogue professeur en images (`/guide/professeur/domaine/documents`, vitrine lot B du
 * 12/12/2026) : une carte par possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture
 * (`scripts/guide/scenes/vitrine-b-professeur.mjs`, scènes `pb-docs-*` : une évaluation de 6e enregistrée par le vrai
 * panneau). Vouvoiement ; chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'professeur',
  domaine: 'documents',
  intro: 'Ce que vous enregistrez depuis le panneau des feuilles et des évaluations suit votre compte, sur tous vos appareils : à retrouver, réimprimer, partager. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: [
    'Dans le panneau d’une feuille ou d’une évaluation : **Enregistrer dans mes documents**.',
    'Menu de gauche : **Mes documents**, puis choisissez une ligne : sa fiche s’ouvre.',
  ],
  cartes: [
    { rang: 0, capture: 'pb-docs-liste', texte: 'La liste de vos documents, chacun sous son nom « numéro – classe – titre » : recherche, filtres par type et par **Classe** (vos classes, celles de l’an passé à part, « Sans classe »), **Trier par** nom (1, 2… 10), date ou chapitre. Une ligne choisie ouvre sa fiche à côté.' },
    { rang: 1, capture: 'pb-docs-reimprimer', texte: 'Les questions sont figées à l’enregistrement : la copie, le corrigé et la grille se relisent et s’impriment depuis la fiche. Une mise à jour du site ne les change pas.' },
    { rang: 2, capture: 'pb-docs-actions', texte: '**Renommer** : le nouveau titre se tape dans la fiche, puis **Enregistrer le titre**. Sous le titre : type, niveau, chapitre, questions et points.' },
    { rang: 3, capture: 'pb-docs-versions', texte: 'Chaque enregistrement garde une version (dix au plus) ; **Revenir à cette version** reprend une version d’avant. Dessous : Ouvrir dans le panneau, Renommer, Partager, Dupliquer, version de rattrapage, Supprimer.' },
    { rang: 4, capture: 'pb-docs-partage', texte: '**Partager** crée un lien pour un collègue connecté : il ajoute une copie à ses documents. Votre école et votre nom ne sont pas transmis ; **Arrêter le partage** quand vous voulez.' },
    { rang: 5, capture: 'pb-docs-projections', texte: 'Vos projections annotées (stylo, surligneur, pages blanches, courbes), chapitre par chapitre. **Ouvrir la projection** pour la reprendre, ou télécharger le PowerPoint ou le PDF annoté.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/partager', libelle: 'Fiche « Partager avec un collègue »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur#evaluations', libelle: 'Créer une évaluation', icone: 'copie', ton: 'accent' },
    { lien: '/guide/professeur/feuille-exercices', libelle: 'Fiche « Feuille d’exercices »', icone: 'crayon', ton: 'sky' },
  ],
}

export default depliage
