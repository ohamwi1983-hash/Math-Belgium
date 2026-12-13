import type { AidePage } from './guideEleve'
import { GUIDE_PROFESSEUR, ficheProfesseur, type FicheProfesseur } from './liensGuide'

/**
 * Aide « ? » des pages du professeur (chantier « Guide et aides », 12/12/2026, maquette 04) : même bouton et même
 * bulle que côté élève, au VOUVOIEMENT — deux phrases (à quoi sert la page, quoi faire), « En savoir plus dans le
 * guide › » vers la fiche du contrat (`liensGuide.ts`) et, sur le tableau de bord, « Revoir la visite guidée ».
 * Logique PURE (adresse + fragment). Contrôlée au build : `scripts/verifier-aides-pages.mjs`.
 */

/** Événement local : « Revoir la visite guidée » du tableau de bord (bulle « ? », lien `?visite=espace`). */
export const EVENEMENT_VISITE_ESPACE = 'visite:espace'

const prof = (titre: string, phrases: [string, string], fiche: FicheProfesseur | null, visite?: string): AidePage => ({
  titre,
  phrases,
  cote: 'professeur',
  guide: fiche ? ficheProfesseur(fiche) : GUIDE_PROFESSEUR,
  ...(visite ? { visite } : {}),
})

const FEUILLE: [string, [string, string], FicheProfesseur] = [
  'Feuille d’exercices',
  ['Ici, vous créez une feuille d’exercices à imprimer, avec son corrigé.', 'Choisissez le chapitre et les exercices, puis téléchargez la feuille ; enregistrée, elle rejoint « Mes documents ».'],
  'feuille-exercices',
]

/**
 * Aide d'une page du professeur, `null` si la page n'en est pas une (ou est réservée à l'administrateur).
 * `professeur` : un professeur est connecté — les pages communes (`/exercice`, `/{niveau}/{chapitre}/exercices`)
 * prennent alors l'aide du professeur, sinon celle de l'élève (`guideEleve.ts::aideDePage`).
 */
export function aideProfesseur(chemin: string, fragment: string, professeur: boolean): AidePage | null {
  const c = chemin.replace(/\/+$/, '') || '/'
  // Pages communes à l'élève et au professeur.
  if (c === '/exercice' || /^\/[^/]+\/[^/]+\/exercices$/.test(c)) return professeur ? prof(...FEUILLE) : null
  // Panneau « Imprimer le chapitre » (réservé au professeur connecté).
  if (/^\/[^/]+\/[^/]+\/imprimer$/.test(c) && !c.startsWith('/carnet/') && !c.startsWith('/classe/'))
    return prof('Imprimer le chapitre', ['Ce panneau règle l’impression du chapitre : les parties gardées, les exercices et la mise en page.', 'Sans rien changer, vous obtenez l’impression habituelle ; cochez ce que vous voulez garder, puis imprimez.'], 'imprimer-chapitre')

  switch (c) {
    case '/espace':
      return prof('Tableau de bord', ['Votre journée en un coup d’œil : vos heures de cours d’aujourd’hui, puis les évaluations et devoirs à venir.', 'Touchez « Projeter » pour ouvrir le cours d’une heure, « Noter la séance » pour garder la matière vue.'], 'tableau-de-bord', EVENEMENT_VISITE_ESPACE)
    case '/espace/preparer':
      if (fragment === 'remediation') return prof('Feuille de remédiation', ['Une feuille de remédiation part d’une évaluation corrigée : des exercices ciblés sur ce qui a coincé.', 'Touchez « Commencer », puis, sous l’évaluation enregistrée voulue, « Feuille de remédiation ».'], 'remediation')
      return prof('Préparer un cours', ['Tout ce qui sert en classe ou sur papier : projeter un chapitre, créer une feuille d’exercices, une évaluation ou une remédiation.', 'Choisissez ce que vous préparez : chaque carte ouvre le bon outil, et ce que vous enregistrez arrive dans « Mes documents ».'], 'preparer-projeter')
    case '/evaluation':
      return prof('Évaluation ou examen', ['Ici, vous composez une évaluation ou un examen : chapitres, exercices, points, et plusieurs séries si vous le voulez.', 'Choisissez les exercices, ajustez les points, puis téléchargez la version papier et son corrigé.'], 'evaluation-series')
    case '/coffre':
      return prof('Mes documents', ['Les évaluations, feuilles et projections annotées que vous avez enregistrées, et ce que des collègues vous ont partagé.', 'Rouvrez un document pour le réimprimer ou le modifier, ou partagez-le avec un collègue par un lien.'], 'partager')
    case '/profil':
      if (fragment === 'ordre-chapitres') return prof('Mon ordre des chapitres', ['L’ordre dans lequel vous voyez les chapitres de chaque année, avec vos numéros.', 'Rangez-les une fois : vos documents, le site et la page de vos élèves suivent cet ordre.'], 'ordre-chapitres')
      return prof('Réglages', ['Votre profil, vos écoles et l’en-tête imprimé sur les copies de vos élèves.', 'Remplissez l’en-tête une fois : il est repris sur chaque évaluation et chaque feuille d’exercices.'], 'en-tete-copies')
    case '/connexion':
      return prof('Connexion', ['Cette page ouvre votre espace professeur : classes, cours à préparer et documents.', 'Entrez l’adresse e-mail et le mot de passe de votre compte ; « Mot de passe oublié ? » vous envoie un lien.'], null)
    case '/inscription':
      return prof('Créer un compte', ['Un compte professeur s’ouvre avec un code d’invitation.', 'Entrez le code reçu, votre adresse e-mail et un mot de passe : vous arrivez ensuite sur votre tableau de bord.'], null)
    case '/mot-de-passe':
      return prof('Mot de passe', ['Cette page sert à choisir un nouveau mot de passe pour votre compte.', 'Entrez deux fois le nouveau mot de passe ; un lien expiré se redemande par « Mot de passe oublié ? ».'], null)
    case '/carnet':
      return prof('Mes classes', ['Votre journal de classe : pour chaque classe, la matière vue, la prochaine heure et ce qui est annoncé.', 'Ouvrez une classe pour noter une séance, ou passez par « Ma semaine » pour noter plusieurs heures.'], 'noter-seance')
    case '/carnet/aujourdhui':
      return prof('Aujourd’hui', ['Vos heures de cours du jour, tirées de votre horaire, avec la matière à noter.', 'Touchez « Noter la séance » après chaque heure : la matière vue est gardée dans le journal de la classe.'], 'noter-seance')
    case '/carnet/semaine':
      return prof('Ma semaine', ['Toutes vos heures de la semaine, avec ce qui est déjà noté et ce qui reste à noter.', 'Touchez une heure pour noter sa matière ; les flèches passent à la semaine d’avant ou d’après.'], 'noter-seance')
    case '/carnet/agenda':
      return prof('Agenda', ['Les évaluations, devoirs et événements prévus pour vos classes, période par période.', 'Touchez une évaluation ou un devoir pour ouvrir sa fiche, la modifier ou la supprimer.'], 'annoncer')
    case '/carnet/annoncer':
      return prof('Annoncer une évaluation ou un devoir', ['Ici, vous annoncez une évaluation ou donnez un devoir : date, chapitres, points et exercices.', 'Enregistrez : l’annonce rejoint votre agenda et, si la page de la classe est publiée, vos élèves la voient.'], 'annoncer')
    case '/carnet/horaire':
      return prof('Mon horaire', ['Votre grille de la semaine : quelle classe, quel jour, à quelle heure.', 'Remplissez-la une fois en début d’année : le tableau de bord en tire vos cours du jour.'], 'horaire')
    case '/carnet/classes':
      return prof('Mes classes', ['Ici, vous ajoutez, renommez ou retirez vos classes.', 'Créez chaque classe une fois : elle apparaît ensuite dans votre horaire, votre journal et vos annonces.'], 'horaire')
    case '/carnet/nouvelle-annee':
      return prof('Nouvelle année scolaire', ['Archivez les classes de l’an passé (rien n’est effacé), créez les nouvelles et reprenez vos annotations de projection d’une ancienne classe du même niveau.', 'Votre horaire de la semaine repart vide ; la grille de l’école est gardée.'], 'nouvelle-annee')
    case '/carnet/reglages':
      return prof('Réglages de l’agenda', ['Les dates de remise des bulletins, le texte de l’agenda scolaire et l’horaire des séances.', 'Réglez-les une fois en début d’année : le journal et le tableau de bord les suivent.'], 'horaire')
  }
  if (/^\/carnet\/classe\/[^/]+\/eleves$/.test(c))
    return prof('Page des élèves', ['Ce que vos élèves voient avec le code de la classe, sans compte : interros, devoirs, matière vue.', 'Choisissez ce qui est publié, puis donnez le code ou le QR code à vos élèves.'], 'page-classe')
  if (/^\/carnet\/classe\/[^/]+$/.test(c))
    return prof('Une classe', ['Le journal de cette classe : les séances notées, la matière vue et ce qui est annoncé.', 'Ajoutez une séance pour garder la matière vue ; touchez une évaluation ou un devoir pour ouvrir sa fiche.'], 'noter-seance')
  if (c.startsWith('/carnet/')) return prof('Mes classes', ['Votre journal de classe : pour chaque classe, la matière vue, la prochaine heure et ce qui est annoncé.', 'Ouvrez une classe pour noter une séance, ou passez par « Ma semaine » pour noter plusieurs heures.'], 'noter-seance')
  if (c.startsWith('/partage/'))
    return prof('Document partagé', ['Un collègue vous a partagé ce document par un lien.', 'Ajoutez-le à vos documents : vous en gardez une copie, imprimée avec votre école et votre nom.'], 'partager')
  return null
}
