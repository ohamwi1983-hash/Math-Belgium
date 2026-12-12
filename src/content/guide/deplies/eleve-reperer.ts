import type { Depliage } from '../types'

/**
 * Partie « Me repérer » du guide élève en images (`/guide/eleve/domaine/reperer`, vitrine lot B du 12/12/2026) : une carte par
 * possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture d'un téléphone
 * (`scripts/guide/scenes/vitrine-b-eleve.mjs`, scènes `ee-*`). Tutoiement, français facile (phrases courtes, ≤ 20 mots) ;
 * chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'eleve',
  domaine: 'reperer',
  intro: 'Trouver ce que tu cherches, sur ton téléphone. Chaque image est une vraie image du site.',
  cartes: [
    { rang: 0, capture: 'ee-chercher', rapport: 1.4, texte: 'Touche la loupe et tape un mot. Tu trouves les points et les mots du cours qui en parlent.' },
    { rang: 1, capture: 'ee-aide-page', rapport: 1.4, texte: 'Touche **?** en haut : deux phrases expliquent la page. **En savoir plus** ouvre le guide.' },
    { rang: 2, capture: 'ee-barre', rapport: 1.4, texte: 'Sur téléphone, la barre du bas : Accueil, Cours, M’entraîner, Mon interro. Toujours sous ton pouce.' },
    { rang: 3, capture: 'ee-appareil', rapport: 1.4, texte: '« Gardé sur cet appareil, jamais envoyé. » Ta progression reste sur ton téléphone. Ton professeur ne la voit pas.' },
  ],
  voirAussi: [
    { lien: '/guide/eleve', libelle: 'Tout le guide élève', icone: 'eleve', ton: 'accent' },
    { lien: '/guide/eleve/ma-progression', libelle: 'Comment lire ta progression', icone: 'tableau', ton: 'sky' },
    { lien: '/guide/eleve/domaine/classe', libelle: 'Ma classe, en images', icone: 'qr', ton: 'good' },
  ],
}

export default depliage
