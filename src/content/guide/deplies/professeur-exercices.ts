import type { CarteDepliee, Depliage } from '../types'

/**
 * Domaine « exercices » du catalogue professeur en images (vitrine du 12/12/2026) : une carte par possibilité, même rang que
 * dans `catalogue.ts`, chacune avec une vraie capture (scènes `pa-…` de `scripts/guide/scenes/pa-professeur-a.mjs`, et
 * `exercice`, scène commune). Vouvoiement ; libellés recopiés du code.
 */
const CARTES: CarteDepliee[] = [
  { rang: 0, capture: 'pa-generateur', texte: 'Un générateur en ligne, tel que vos élèves le voient : la réponse fausse s’encadre en rouge, **Aide** donne une piste pour cet exercice (les valeurs surlignées dans la liste), puis **Aide supplémentaire**. Depuis l’onglet **Exercices** de chaque chapitre.' },
  { rang: 1, capture: 'exercice', texte: 'Le panneau **Créer une feuille d’exercices** : nom, classe, date, niveau, un ou plusieurs chapitres. Ici, quatre exercices déjà proposés d’après la matière vue.' },
  { rang: 2, capture: 'pa-feuille-qr', texte: 'Sur la feuille imprimée, chaque exercice a son QR code « Refaire en ligne avec les aides » et son code : l’élève scanne et retrouve exactement cet exercice.' },
  { rang: 3, capture: 'pa-feuille-corrige', texte: 'Le **Corrigé détaillé**, en fin de feuille : chaque étape avec « Ce qu’on utilise », le calcul aligné et commenté, le résultat encadré.' },
  { rang: 4, capture: 'pa-feuille-niveaux', texte: 'Chaque variante annonce son niveau et sa durée (« niv. 2 · facile · ≈ 8 min ») ; **Ma feuille** fait le total : exercices, minutes, niveaux de 1 à 5.' },
  { rang: 5, capture: 'pa-feuille-amenagee', texte: 'Option **Version aménagée en plus** : les mêmes exercices, police plus lisible, grand interligne, une question par page.' },
  { rang: 6, capture: 'pa-remediation', texte: 'Sur une évaluation enregistrée, **Feuille de remédiation** : cochez les questions ratées, puis **Créer la feuille** — chaque exercice revient avec d’autres nombres, corrigé et QR code compris.' },
  { rang: 7, capture: 'pa-exemples', texte: 'À droite du nom d’un générateur, **Voir des exemples** : un énoncé tiré au hasard pour chaque variante, tel qu’il sera imprimé, avec son niveau et sa durée. **Autre exemple** en tire un autre ; **+ Ajouter à la feuille** fait comme la pastille. Rien n’est ajouté sans votre clic.' },
]

const depliage: Depliage = {
  public: 'professeur',
  domaine: 'exercices',
  intro: 'Des exercices tirés au hasard, en ligne ou sur papier, toujours corrigés. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: [
    '**Préparer un cours** › **Créer une feuille d’exercices** › **Commencer ›**.',
    'Choisissez les chapitres, puis les exercices (catalogue ou **Façons de composer**).',
    '**Générer la feuille d’exercices** : énoncé, « Je vérifie » et corrigé.',
  ],
  note: 'Les générateurs et les feuilles d’exercices sont publics : vos élèves s’en servent aussi pour préparer leurs évaluations.',
  ficheParDefaut: 'feuille-exercices',
  cartes: CARTES,
  voirAussi: [
    { lien: '/guide/professeur/feuille-exercices', libelle: 'Fiche « Créer une feuille d’exercices »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/domaine/evaluations', libelle: 'Évaluations et examens, en images', icone: 'copie', ton: 'accent' },
    { lien: '/guide/eleve/faire-exercice', libelle: 'Ce que voit l’élève : faire un exercice', icone: 'eleve', ton: 'good' },
  ],
}

export default depliage
