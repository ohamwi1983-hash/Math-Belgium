import type { Depliage } from '../types'

/**
 * Partie « M’entraîner » du guide élève en images (`/guide/eleve/domaine/entrainer`, vitrine lot B du 12/12/2026) : une carte par
 * possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture d'un téléphone
 * (`scripts/guide/scenes/vitrine-b-eleve.mjs`, scènes `ee-*`). Tutoiement, français facile (phrases courtes, ≤ 20 mots) ;
 * chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'eleve',
  domaine: 'entrainer',
  intro: 'Des exercices corrigés tout de suite, ou une feuille à imprimer. Chaque image est une vraie image du site.',
  ouvrir: ['Sur l’accueil, touche **M’entraîner**.', 'Choisis ton chapitre.'],
  cartes: [
    { rang: 0, capture: 'ee-corriges', rapport: 1.4, texte: 'Tous les exercices du chapitre, corrigés tout de suite. **À revoir** vient d’abord, puis **nouveau**.' },
    { rang: 1, capture: 'ee-aide', rapport: 1.4, texte: '**Aide** te donne un indice : ici, les cases à compter sont surlignées. **Aide suivante** en donne un autre.' },
    { rang: 2, capture: 'ee-corrige', rapport: 1.4, texte: 'La réponse se lit ligne par ligne. **Ligne suivante** montre la ligne d’après ; **Écouter** la lit.' },
    { rang: 3, capture: 'ee-fin-exercice', rapport: 1.4, texte: 'L’exercice est fini : ton bilan et un conseil. Puis **Un autre exercice**, le cours ou ta progression.' },
    { rang: 4, capture: 'ee-feuille', rapport: 1.4, texte: 'Une feuille à imprimer : rapide, tout le chapitre ou sur mesure. Ou une **interro blanche** de 20 minutes.' },
    { rang: 5, capture: 'ee-type', rapport: 1.4, texte: '**Type d’exercice** : choisis la situation et ce qu’on cherche. **Revenir au hasard** remet le tirage au hasard.' },
    { rang: 6, capture: 'ec-eleve', rapport: 1.4, texte: '**Énoncé complet** : tout l’énoncé d’un coup. Tu résous sur papier, puis **Voir la résolution détaillée**.' },
    { rang: 7, capture: 'ee-exemples', rapport: 1.4, texte: '**Voir un exemple de chaque type** : un énoncé de chaque type, comme sur ta feuille. **+ Ajouter à ma feuille** en met un.' },
  ],
  voirAussi: [
    { lien: '/guide/eleve/faire-exercice', libelle: 'Comment faire un exercice', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/eleve/je-bloque', libelle: 'Quand tu bloques', icone: 'crayon', ton: 'sky' },
    { lien: '/guide/eleve/domaine/interro', libelle: 'Préparer mon interro, en images', icone: 'calendrier', ton: 'rose' },
  ],
}

export default depliage
