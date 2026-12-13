import type { Depliage } from '../types'

/**
 * Domaine « Mes classes » du catalogue professeur en images (`/guide/professeur/domaine/classes`, vitrine lot B du
 * 12/12/2026) : une carte par possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture
 * (`scripts/guide/scenes/vitrine-b-professeur.mjs`, scènes `pb-*` : build de test + faux compte, vendredi 27/11/2026).
 * Vouvoiement ; chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'professeur',
  domaine: 'classes',
  intro: 'Votre journal de classe : la journée, la semaine, chaque classe, ce que vous avez vu et ce qui arrive. Une carte par possibilité ; chaque image est une vraie capture du site (un compte d’exemple, le vendredi 27 novembre).',
  ouvrir: [
    'Connectez-vous : vous arrivez sur le **Tableau de bord**.',
    'Menu de gauche (en bas sur téléphone) : **Mes classes**, puis Vue d’ensemble, Ma semaine, Agenda, Mon horaire.',
    'Touchez le nom d’une classe pour ouvrir **sa page**.',
  ],
  note: 'Aucune donnée d’élève : des classes (« 5e A »), des séances et des dates seulement.',
  onglets: ['Tableau de bord', 'Mes classes', 'Ma semaine', 'Agenda', 'Page d’une classe'],
  cartes: [
    { rang: 0, capture: 'pb-tableau', onglet: 'Tableau de bord', texte: 'Vos heures du jour, une par ligne, avec **Noter la séance** et **Projeter**. À droite, « À venir » : devoirs et interros, avec **Annoncer une évaluation** et **Donner un devoir**.' },
    { rang: 1, capture: 'pb-premiers', onglet: 'Tableau de bord', texte: 'Six étapes : votre école, vos classes, votre horaire, votre ordre des chapitres, un premier chapitre projeté, une évaluation annoncée. Celles qui sont faites se barrent seules ; chaque bouton ouvre le bon écran.' },
    { rang: 2, capture: 'pb-ensemble', onglet: 'Mes classes', texte: 'Une carte par classe : chapitre et point en cours, progression, prochain cours, prochaine évaluation (« J−6 : à préparer »). Dessous : Matière vue, Devoirs et évaluations, Page des élèves, Annoncer une évaluation, Donner un devoir.' },
    { rang: 3, capture: 'pb-horaire', onglet: 'Mes classes', etiquette: 'Mon horaire', texte: 'La grille de l’école est calculée (heures, récréation, midi) ; choisissez une classe par case. Deux heures de suite avec la même classe forment une heure double.' },
    { rang: 4, capture: 'pb-noter', onglet: 'Tableau de bord', etiquette: 'Noter la séance', texte: 'Le panneau arrive avec la classe, la date et l’heure déjà remplies (« changer » au besoin). Choisissez le chapitre, cochez les points vus : « vu le 20/11 » rappelle ce que la classe a déjà vu.' },
    { rang: 5, capture: 'pb-texte-agenda', onglet: 'Page d’une classe', etiquette: 'Texte pour l’agenda', texte: 'Le texte exact à coller dans Smartschool, en rubriques : objectif, vu en classe avec les liens, interro annoncée. À droite, cochez ce que le texte contient.' },
    { rang: 6, capture: 'pb-semaine', onglet: 'Ma semaine', texte: 'Toutes vos classes de la semaine : couleur pleine = séance notée, contour cuivré = **Noter la séance**. À droite, les heures effectives restantes jusqu’à la remise des points et jusqu’à la fin de l’année.' },
    { rang: 7, capture: 'pb-agenda', onglet: 'Agenda', texte: 'Une classe, deux dates ou un raccourci (« Du dernier congé à aujourd’hui »…). Puis **Imprimer l’agenda**, **Télécharger (HTML A4)** ou **Copier pour Smartschool**.' },
    { rang: 8, capture: 'pb-evenement', onglet: 'Ma semaine', etiquette: '+ Événement', texte: 'Sortie, voyage scolaire, journée pédagogique, conseil de classe, absence du professeur, session d’examens, interrogation. Puis un intitulé, les dates (du … au …) et la durée : journée entière ou certaines heures.' },
    { rang: 9, capture: 'pb-periodes', onglet: 'Tableau de bord', texte: 'Pour chaque classe : évaluations et devoirs depuis le début de la période, et la remise des points (« P2, remise le 18/12, dans 15 jours de classe »).' },
    { rang: 10, capture: 'pb-heures', onglet: 'Page d’une classe', texte: 'Les heures de cours qui restent à la classe : 12 h d’ici la remise des points, 97 h d’ici la fin de l’année. Le détail suit, d’après votre horaire et les congés.' },
    { rang: 11, capture: 'pb-progression', onglet: 'Page d’une classe', texte: '« Où en est la classe » : les points du chapitre vus (avec leur date) et à voir, et combien d’élèves bloquent sur un point. Les autres chapitres de l’année suivent.' },
    { rang: 12, capture: 'pb-annoncer', onglet: 'Page d’une classe', texte: 'Trois étapes : Quand (le prochain cours est proposé), Sur quoi (nom, compétences, chapitres, points, exercices), Publier. À droite, « Ce que verront vos élèves », en direct.' },
    { rang: 13, capture: 'pb-devoir', onglet: 'Page d’une classe', texte: 'La fiche d’un devoir : consigne, date de remise, exercices en ligne joints, où il est publié. **Modifier**, **Copier le texte** ou **Supprimer le devoir…**.' },
    { rang: 14, capture: 'pb-coince', onglet: 'Page d’une classe', texte: '« Difficultés signalées » : par point, combien d’élèves ont dit « pas encore compris », et ce qui coince. Les questions reçues arrivent sans nom ; vous pouvez les supprimer.' },
    { rang: 15, capture: 'na-assistant', onglet: 'Mes classes', etiquette: 'Nouvelle année', texte: 'L’assistant en cinq étapes : les classes de l’an passé à archiver, puis vos nouvelles classes. Pour une nouvelle 4Gb, les annotations de projection de l’ancienne classe du même niveau sont proposées d’office.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/domaine/page-classe', libelle: 'La page de classe en images', icone: 'qr', ton: 'good' },
    { lien: '/guide/professeur/noter-seance', libelle: 'Fiche « Noter une séance »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/annoncer', libelle: 'Fiche « Annoncer une évaluation ou un devoir »', icone: 'annonce', ton: 'rose' },
  ],
}

export default depliage
