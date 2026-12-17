import type { Depliage } from '../types'

/**
 * Domaine « Réglages » du catalogue professeur en images (`/guide/professeur/domaine/reglages`, vitrine lot B du
 * 12/12/2026) : une carte par possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture
 * (`scripts/guide/scenes/vitrine-b-professeur.mjs`, scènes `pb-*`). Vouvoiement ; chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'professeur',
  domaine: 'reglages',
  intro: 'À régler une fois, en début d’année : votre nom et vos écoles, l’en-tête des copies, l’ordre de vos chapitres et de leurs points, le nom de vos documents, l’agenda et votre compte. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: ['Menu de gauche (« Plus » sur téléphone) : **Réglages**.'],
  cartes: [
    { rang: 0, capture: 'pb-profil', texte: 'Le nom affiché sur les copies, puis vos écoles : adresse, école **par défaut**, horaire. À droite, l’en-tête des copies suit en direct.' },
    { rang: 1, capture: 'pb-entete', texte: 'L’en-tête tel qu’il s’imprime : école, matière, votre nom. Le logo de l’école, ajouté ici, s’imprime à gauche de l’en-tête.' },
    { rang: 2, capture: 'pb-ordre', texte: 'Rangez les chapitres de chaque année avec **Monter** et **Descendre** : vos numéros suivent (« n° 2 sur le site » en petit). Vos documents et la page des élèves suivent cet ordre.' },
    { rang: 3, capture: 'pb-reglages-agenda', texte: 'Les périodes du bulletin : la date de remise des points de chaque période, et **Ajouter une période**. Plus bas, la même page règle le texte pour l’agenda scolaire.' },
    { rang: 4, capture: 'pb-compte', texte: 'Votre adresse e-mail et **Changer** pour le mot de passe. **Supprimer mon compte** dit d’abord tout ce qui part ; seul **Supprimer définitivement mon compte** le fait.' },
    { rang: 5, capture: 'pb-ordre-points', texte: 'Sous un chapitre, **Ordre des points** : rangez ses points avec **Monter** et **Descendre**, et **Masquer** ceux que vous ne voyez pas en classe. Les points sont renumérotés 1, 2, 3… dans votre ordre (« n° 5 sur le site » en petit ; un point masqué n’a pas de numéro) ; la projection, la page du chapitre et le papier suivent.' },
    { rang: 6, capture: 'pb-nom-documents', texte: '**Nom des documents enregistrés** : les éléments du nom proposé (numéro, classe, titre ; **+ Date du document**, **+ Type de document**, **+ Chapitre**), leur ordre avec les flèches, le séparateur. L’aperçu suit en direct ; les documents déjà enregistrés gardent leur nom.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/ordre-chapitres', libelle: 'Fiche « Mon ordre des chapitres »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/en-tete-copies', libelle: 'Fiche « En-tête des copies »', icone: 'copie', ton: 'accent' },
    { lien: '/guide/professeur/horaire', libelle: 'Fiche « Remplir mon horaire »', icone: 'calendrier', ton: 'good' },
  ],
}

export default depliage
