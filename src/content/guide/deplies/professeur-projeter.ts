import type { CarteDepliee, Depliage } from '../types'

/**
 * Domaine « projeter » du catalogue professeur en images (vitrine du 12/12/2026) : une carte par possibilité, même rang que
 * dans `catalogue.ts`, chacune avec une vraie capture (scènes `pa-…` de `scripts/guide/scenes/pa-professeur-a.mjs`, sauf
 * le menu des gabarits, scène commune). Vouvoiement ; libellés des boutons recopiés du code.
 */
const ONGLETS = ['Lanceur', 'Diapos', 'Écrire', 'Écran blanc', 'Barre du bas', 'Fin de séance'] as const

const CARTES: CarteDepliee[] = [
  { rang: 0, capture: 'pa-lanceur', onglet: 'Lanceur', texte: 'Cochez les **Points à projeter** (« Tous » les coche tous), puis, sous **Inclure**, ce que les diapos montrent : L’essentiel, figures, exemples résolus, cartes « Teste-toi »… Le lanceur s’ouvre par le bouton **Projeter** de la page du chapitre.' },
  { rang: 1, capture: 'pa-diapo', onglet: 'Diapos', texte: 'Un exemple résolu se dévoile une étape à la fois : ici l’étape 2 sur 4, la suite attend. Flèche →, Espace, télécommande ou glisser au doigt pour avancer.' },
  { rang: 2, capture: 'pa-deux-ecrans', onglet: 'Lanceur', texte: 'Deux vraies fenêtres côte à côte : l’écran de la classe et votre vue (diapo, suivante, notes et corrigé, minuteur, temps écoulé). Dans le lanceur : **Deux écrans : notes + diapo suivante sur le portable**.' },
  { rang: 3, capture: 'pa-stylo', onglet: 'Écrire', texte: 'Un mot entouré au stylo, une ligne passée au surligneur ; la palette montre les couleurs, le **Nuancier**, trois épaisseurs, la gomme et « Tout effacer sur cette page ». Touche [[S]] ou [[H]], puis la pastille en bas à gauche.' },
  { rang: 4, capture: 'pa-planche-annuler', onglet: 'Écrire', texte: 'La planche des raccourcis le rappelle : [[Ctrl]] + [[Z]] annule le dernier geste, [[Ctrl]] + [[Y]] le refait. Les flèches ↶ et ↷ de la palette du stylo font la même chose.' },
  { rang: 5, capture: 'pa-texte', onglet: 'Écrire', texte: 'Une formule tapée au clavier, posée sur la diapo, puis une flèche et une ellipse tracées par-dessus. Touche [[T]] pour le texte ; les formes sont dans la palette du stylo, bouton **Formes**.' },
  { rang: 6, capture: 'pa-instruments', onglet: 'Écrire', texte: 'Sur une page quadrillée : l’équerre graduée et son rapporteur, un arc tracé au compas et la calculatrice, dont le résultat exact (5/6) est épinglé en bas à gauche. Touches [[Q]], [[C]] et [[K]].' },
  { rang: 7, capture: 'pa-blanc', onglet: 'Écran blanc', texte: 'Trois pages blanches pour la même diapo (2 / 3 en haut à gauche) ; le menu du fond propose uni, quadrillé, repère, papier pointé, repère vierge, espace 3D et la taille des carreaux. Touche [[B]], puis « + » pour une nouvelle page.' },
  { rang: 8, capture: 'gabarit-menu', cadre: [0, 0, 82], onglet: 'Écran blanc', texte: 'Le menu **Gabarit** de l’écran blanc : 23 gabarits en quatre groupes, chacun réglé à droite avec son aperçu. **Poser sur la page**, puis remplissez-le devant la classe.' },
  { rang: 9, capture: 'pa-copier', onglet: 'Écran blanc', texte: 'La figure de la diapo, copiée sur une page blanche pour écrire autour. Touche [[X]], tirez un cadre autour du morceau, puis **Coller sur une page blanche**.' },
  { rang: 10, capture: 'pa-minuteur', onglet: 'Barre du bas', texte: 'Le minuteur tourne en haut à droite, visible de la classe ; sa palette propose 1, 2, 3, 5 ou 10 min et **Arrêter**. [[G]] montre toutes les diapos en vignettes, [[F]] passe en plein écran.' },
  { rang: 11, capture: 'pa-planche', onglet: 'Barre du bas', texte: 'La touche [[?]] (ou le bouton « ? ») affiche toutes les touches et chaque outil de la barre du bas, dans l’ordre. En deux écrans, seul votre écran la montre.' },
  { rang: 12, capture: 'pa-atelier', onglet: 'Diapos', texte: 'L’atelier « fais varier a, b et c » occupe presque toute la diapo et se manipule en direct ; **Plein écran** l’agrandit encore. Les vidéos du cours ont aussi leur diapo, lue en grand.' },
  { rang: 13, capture: 'pa-exercice', onglet: 'Diapos', texte: 'Le vrai générateur s’ouvre par-dessus la diapo « S’entraîner » : la classe cherche, vous ouvrez l’**Aide** et validez au tableau. Bouton **Projeter un exercice** de la diapo.' },
  { rang: 14, capture: 'pa-participation', onglet: 'Barre du bas', texte: 'Le podium projeté : les trois premiers et les points gagnés aujourd’hui, jamais le bas du classement. Les points se donnent d’un toucher sur le prénom (bouton **Points de participation**) ; la liste reste sur votre appareil.' },
  { rang: 15, capture: 'pa-video', onglet: 'Barre du bas', texte: 'Avant de filmer : le micro et son niveau en direct, **Tester (5 s)**, la qualité, et ce qui est enregistré ou jamais (liste des élèves, vos notes). La vidéo reste sur votre appareil.' },
  { rang: 16, capture: 'pa-classes', onglet: 'Lanceur', texte: 'Dans le lanceur, la **Classe** choisie (4e C) a ses propres annotations : « 1 diapo annotée dans ces points », gardées aussi dans votre compte. **Avec mes annotations** les reprend au téléchargement.' },
  { rang: 17, capture: 'pa-telecharger', onglet: 'Barre du bas', texte: 'Une diapo annotée et le menu **Télécharger** : **PowerPoint annoté**, **PDF annoté**, **Choisir les pages…** (25 pages sur 25 : tout part d’office), la classe concernée, et **Nouvelle séance** pour repartir d’une page propre.' },
  { rang: 18, capture: 'pa-publier', onglet: 'Fin de séance', texte: 'En quittant une projection annotée pour une classe : « Publier ces annotations sur la page de la 4e C ? ». **Oui, publier** donne aux élèves une copie figée des diapos et du PDF, retirée quand vous le décidez. Juste au-dessus, **Choisir les pages…** retire ce que vous ne voulez pas publier.' },
  { rang: 19, capture: 'pa-quitter', onglet: 'Fin de séance', texte: 'Pendant l’heure de la 4e C, **Quitter** propose « Noter la séance de la 4e C ? » : les points montrés sont déjà cochés, le devoir est facultatif. **Enregistrer dans Mes classes**, ou **Plus tard**.' },
  { rang: 20, capture: 'pa-choix-pages', onglet: 'Fin de séance', texte: '**Choisir les pages…** (menu **Télécharger**, ou la boîte de fin) : une vignette par diapo, feuille ajoutée et écran du générateur annoté, rangées par point, avec **Tout le point** et **Seulement ce que j’ai annoté**. Une page décochée ne part ni dans le PowerPoint, ni dans le PDF, ni sur la page de la classe ; vos annotations, elles, restent gardées.' },
  { rang: 21, capture: 'pp-mode', onglet: 'Lanceur', texte: 'Le mode préparation : le bandeau bleu rappelle que la préparation « vaut pour toutes vos classes de 4e ». Tous les outils habituels ; **Terminer la préparation** ramène au lanceur. Dans le lanceur : **Ma préparation** › **Préparer ou modifier à l’avance**.' },
  { rang: 22, capture: 'pp-ecrire-dans', onglet: 'Écrire', texte: 'En classe, la préparation (en bleu) est dessous, l’annotation du jour (en rouge) par-dessus ; chacune garde les couleurs choisies. Dans la palette du stylo : **J’écris dans** « 4e C · aujourd’hui » ou « Ma préparation », et **Afficher ma préparation**. La légende en haut à droite ne passe jamais sur l’écran de la classe en deux écrans.' },
]

const depliage: Depliage = {
  public: 'professeur',
  domaine: 'projeter',
  intro: 'Le cours devient des diapos ; vous écrivez dessus, sur un ou deux écrans, et vous retrouvez tout le lendemain. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: [
    '**Préparer un cours** › **Projeter un chapitre**, ou le bouton **Projeter** sur la page d’un chapitre.',
    'Cochez les points et ce que les diapos montrent, choisissez la classe.',
    '**Lancer (plein écran)** — ou **Télécharger en PowerPoint** / **en PDF** sans projecteur.',
  ],
  note: 'Tout ce que vous écrivez est gardé **pour chaque classe**, dans votre compte : annuler ([[Ctrl]] + [[Z]]), rétablir, deux écrans, PowerPoint et PDF annotés.',
  onglets: ONGLETS,
  ficheParDefaut: 'preparer-projeter',
  cartes: CARTES,
  voirAussi: [
    { lien: '/guide/professeur/domaine/traceur-2d', libelle: 'Le traceur 2D en images', icone: 'courbe', ton: 'sky' },
    { lien: '/guide/professeur/instruments', libelle: 'Fiche « Écrire et utiliser les instruments »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/deux-ecrans', libelle: 'Fiche « Projeter sur deux écrans »', icone: 'ecran', ton: 'accent' },
  ],
}

export default depliage
