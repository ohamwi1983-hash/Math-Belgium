import type { Depliage } from '../types'

/**
 * Domaine « La page de classe pour vos élèves » du catalogue professeur en images
 * (`/guide/professeur/domaine/page-classe`, vitrine lot B du 12/12/2026) : une carte par possibilité, même rang que dans
 * `catalogue.ts`, chacune avec une vraie capture (`scripts/guide/scenes/vitrine-b-professeur.mjs`, scènes `pb-*`).
 * Vouvoiement ; chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'professeur',
  domaine: 'page-classe',
  intro: 'Un code de six caractères, sans compte élève : vos élèves voient seulement ce que vous publiez, et ne vous envoient rien. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: [
    '**Mes classes** › la page d’une classe › **Page des élèves**.',
    '**Créer le code** la première fois : le QR code et le code apparaissent.',
  ],
  note: 'La page se met à jour toute seule quand vous notez une séance, annoncez une interro ou donnez un devoir.',
  ficheParDefaut: 'page-classe',
  cartes: [
    { rang: 0, capture: 'pb-code', texte: '**Projeter le code en classe** : le QR code et le code en grand, sur l’écran de la classe. « Aucun nom, aucun compte : rien ne t’est demandé. »' },
    { rang: 1, capture: 'pb-couper', texte: '**Nouveau code** : l’ancien cesse de marcher. **Couper le code** ferme la page, après une confirmation dans la page ; « Nouveau code » la rouvrira.' },
    { rang: 2, capture: 'pb-publie', texte: 'Un interrupteur par rubrique : prochaines interros, devoirs à rendre, matière vue, heure des séances, votre nom. Dessous, « Jamais publié » rappelle ce qui ne part jamais.' },
    { rang: 3, capture: 'pb-apercu', texte: '**Voir comme un élève** ouvre exactement la page que vos élèves voient avec le code : la classe, les prochains jours, le chapitre en cours. Rien n’est gardé sur votre appareil.' },
    { rang: 4, capture: 'pb-cours-projetes', texte: 'Les projections annotées publiées pour la classe, avec leur date et la place de leur PDF. **Retirer** enlève un cours de la page des élèves.' },
    { rang: 5, capture: 'pb-recevoir', texte: '« Recevoir les « pas encore compris » de cette classe » : désactivé d’office, ici activé. Un élève qui a le code prévient alors, sans son nom, à la fin d’un point.' },
    { rang: 6, capture: 'ec-classe', texte: '« Exercices en ligne » : **Pas à pas** (un écran par étape) ou **Énoncé complet** (tout l’énoncé, puis la résolution détaillée), montré d’office à vos élèves qui ont le code. Chacun peut changer sur son appareil.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/page-classe', libelle: 'Fiche « Publier la page de classe »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/domaine/classes', libelle: 'Mes classes en images', icone: 'classes', ton: 'good' },
    { lien: '/guide/eleve/rejoindre-classe', libelle: 'Ce que fait l’élève avec le code', icone: 'eleve', ton: 'sky' },
  ],
}

export default depliage
