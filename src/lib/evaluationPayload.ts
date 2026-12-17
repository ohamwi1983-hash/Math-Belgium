import type { Block, ChapterSection, FormulaireData } from '../content/types'
import type { CatalogueVarianteEntree } from '../entrainement/export/genererFeuilleExercices'
import type { OrganisationExamen, TotalExamen } from '../entrainement/export/examen'
import type { CartoucheEcole } from '../entrainement/export/cartouche'
import { EVALUATION_ADAPTER_REGISTRY } from './evaluationAdapterRegistry'

/**
 * Pont vers le « Générateur d'évaluations » de plateforme-maths — /admin construit un payload
 * compact (identifiants seulement pour les exercices générés et le vrai/faux, plateforme-maths
 * ayant déjà ces données ; texte complet pour les questions ouvertes, dérivées ici du contenu déjà
 * écrit dans ce dépôt) et ouvre cette URL. Portée actuelle : seul 6e (6h), Chapitre 1 — Fonctions
 * réciproques & cyclométriques, est réellement câblé côté plateforme-maths (les autres
 * niveaux/chapitres restent sélectionnables dans le formulaire mais désactivés « bientôt »,
 * l'armature niveau/heures/chapitre étant pensée pour être générique dès ce lot).
 */

export const EVALUATION_BASE_URL_6E_6H = 'https://plateforme-maths.vercel.app/6e-6h/evaluation'
/** 4e n'a pas de préfixe de chantier dans ses URL (voir `.claude/rules/content-authoring.md`,
 * convention de lien vers un générateur) — sa page `/evaluation` est donc à la racine. */
export const EVALUATION_BASE_URL_4E = 'https://plateforme-maths.vercel.app/evaluation'
export const EVALUATION_BASE_URL_5E_4H = 'https://plateforme-maths.vercel.app/5e-4h/evaluation'

/** Niveau + nombre d'heures ne se combinent pas librement : seules ces 5 combinaisons existent
 * (voir `LEVELS` dans `chaptersIndex.ts`) — 4e, 5e (4h), 5e (6h), 6e (4h), 6e (6h) ; la 5e (6h) et la 6e (4h)
 * n'existent que dans ce dépôt (génération locale, pas d'URL plateforme-maths). `null` = pas de chapitres pour cette
 * combinaison. */
export type NiveauCode = '4e' | '5e' | '6e'

export const HEURES_PAR_NIVEAU: Record<NiveauCode, string[]> = {
  '4e': [],
  '5e': ['4H', '5H', '6H'],
  '6e': ['4H', '5H', '6H'],
}

const NIVEAU_HEURES_VERS_LEVELSLUG: Record<string, string> = {
  '4e|': '4e',
  '5e|4H': '5e-4h',
  '6e|6H': '6e-6h',
  '5e|6H': '5e-6h',
  '6e|4H': '6e-4h',
}

export function resoudreLevelSlug(niveau: NiveauCode, heures: string): string | null {
  return NIVEAU_HEURES_VERS_LEVELSLUG[`${niveau}|${heures}`] ?? null
}

/** Inverse de `resoudreLevelSlug` — utilisé par `EvaluationGeneratorPanel` en mode verrouillé
 * (page `/{levelSlug}/{chapterSlug}/exercices`, voir `ChapterExercicePage.tsx`) pour retrouver le
 * `niveau`/`heures` à partir du seul `levelSlug` déjà connu de l'URL de la page de chapitre. */
export function resoudreNiveauHeures(levelSlug: string): { niveau: NiveauCode; heures: string } | null {
  for (const [cle, valeur] of Object.entries(NIVEAU_HEURES_VERS_LEVELSLUG)) {
    if (valeur === levelSlug) {
      const [niveau, heures] = cle.split('|')
      return { niveau: niveau as NiveauCode, heures }
    }
  }
  return null
}

/** Sert au bloc titre imprimé (« Classe : 4G..... », « 4ème » du pied de page) — jamais le
 * « nombre d'heures » du chantier plateforme-maths ci-dessus (notion indépendante, voir
 * `HEURES_SEMAINE_DEFAUT`). */
export const NIVEAU_NUMERO: Record<NiveauCode, number> = { '4e': 4, '5e': 5, '6e': 6 }

/** Volume horaire hebdomadaire par défaut affiché « Mathématiques {X}h/sem » — valeur observée sur
 * un modèle réel par niveau, modifiable dans le formulaire (une classe précise peut différer). Sans
 * rapport avec `HEURES_PAR_NIVEAU` ci-dessus : celui-ci détermine quel chantier plateforme-maths
 * (donc quels générateurs) est utilisé, celui-là n'est qu'un texte affiché sur la copie. */
export const HEURES_SEMAINE_DEFAUT: Record<NiveauCode, string> = { '4e': '5', '5e': '4', '6e': '6' }

/** Volume affiché par défaut pour un couple niveau / heures : le nombre d'heures du chantier quand il
 * y en a un (« 6H » → 6 : 5e (6h) imprime « 6h/sem », pas les 4 h de la 5e (4h)), sinon
 * `HEURES_SEMAINE_DEFAUT` (4e, sans heures). Mêmes valeurs qu'avant pour 4e, 5e (4h) et 6e (6h). */
export function heuresSemaineDefaut(niveau: NiveauCode, heures: string): string {
  const m = /^(\d+)H$/.exec(heures)
  return m ? m[1] : HEURES_SEMAINE_DEFAUT[niveau]
}

/** Chapitres ayant un « générateur d'évaluations » fonctionnel côté plateforme-maths — les autres
 * apparaissent dans le sélecteur mais restent désactivés. Déplacé dans `chapitresFonctionnels.ts`
 * (voir son en-tête — évite que ce fichier, volumineux et en croissance, finisse dans le chunk
 * principal via `ExerciseGeneratorSection.tsx`, qui n'a besoin que de ces quelques éléments) —
 * réexporté tel quel, aucun import existant ailleurs à changer. */
export { LEVELSLUG_FONCTIONNEL_6E, LEVELSLUG_FONCTIONNEL_4E, LEVELSLUG_FONCTIONNEL_5E, LEVELSLUG_FONCTIONNEL_5E_6H, LEVELSLUG_FONCTIONNEL_6E_4H, CHAPITRE_FONCTIONNEL_SLUG, estChapitreFonctionnel, type ChapitreFonctionnel } from './chapitresFonctionnels'
import { LEVELSLUG_FONCTIONNEL_6E, LEVELSLUG_FONCTIONNEL_4E, LEVELSLUG_FONCTIONNEL_5E, type ChapitreFonctionnel } from './chapitresFonctionnels'
import { catalogueAvecGroupes, variantesDe } from '../entrainement/export/groupesVerdict'
import { QUESTIONS_FORMULES } from './questionsFormules'
import { varianteToujoursExacte } from './tirageInstance'
import { texteSansLiens } from './lienChapitre'
import { differentParSerieActif, ligneDeLaSerie, repartirEntreSeries, repartitionChoix, repartitionExercice } from './repartitionSeries'
import { GENERATEURS_EVALUATION_PILOTE, type GeneratorConfig } from './generateursPilote'
import { pointsActuels } from './correspondancePoints'

const EVALUATION_BASE_URL_PAR_LEVELSLUG: Record<string, string> = {
  [LEVELSLUG_FONCTIONNEL_6E]: EVALUATION_BASE_URL_6E_6H,
  [LEVELSLUG_FONCTIONNEL_4E]: EVALUATION_BASE_URL_4E,
  [LEVELSLUG_FONCTIONNEL_5E]: EVALUATION_BASE_URL_5E_4H,
}

export type IdGenerateurPilote =
  | '6gen1' | '6gen2' | '6gen3' | '6gen4' | '6gen5' | '6gen6' | '6gen7' | '6gen8' | '6gen9' | '6gen10' | '6gen11' | '6gen12'
  | '6gen152' | '6gen153' | '6gen154' | '6gen155'
  | '6gen148' | '6gen149' | '6gen150' | '6gen151'
  | '6gen156' | '6gen157' | '6gen158' | '6gen159'
  | '6gen144'
  | '6gen147'
  | '6gen145'
  | '6gen146'
  | '6gen13' | '6gen14' | '6gen15' | '6gen16' | '6gen17' | '6gen18' | '6gen19' | '6gen20' | '6gen21' | '6gen22' | '6gen90' | '6gen85' | '6gen91' | '6gen88' | '6gen86' | '6gen92' | '6gen89' | '6gen87'
  | '6gen43' | '6gen44' | '6gen45' | '6gen46' | '6gen47' | '6gen48'
  | '6gen100' | '6gen101' | '6gen102' | '6gen103' | '6gen104'
  | '6gen105' | '6gen106' | '6gen107' | '6gen108' | '6gen109'
  | '6gen49' | '6gen50' | '6gen51' | '6gen52' | '6gen53'
  | '6gen110' | '6gen111' | '6gen112' | '6gen113' | '6gen114' | '6gen115'
  | '6gen116' | '6gen117' | '6gen118' | '6gen119' | '6gen120' | '6gen121' | '6gen122'
  | '6gen23' | '6gen24' | '6gen25' | '6gen26' | '6gen27' | '6gen28' | '6gen29' | '6gen77' | '6gen84' | '6gen82' | '6gen78' | '6gen80' | '6gen83' | '6gen79' | '6gen81'
  | '6gen34' | '6gen35' | '6gen36' | '6gen37' | '6gen38' | '6gen39' | '6gen40' | '6gen41' | '6gen42' | '6gen93' | '6gen95' | '6gen94' | '6gen97' | '6gen96' | '6gen98' | '6gen99'
  | '6gen30' | '6gen31' | '6gen32' | '6gen33' | '6gen74' | '6gen75' | '6gen76'
  | '6gen160' | '6gen161' | '6gen162' | '6gen163'
  | '6gen54' | '6gen55' | '6gen56' | '6gen57'
  | '6gen128' | '6gen129' | '6gen130' | '6gen131'
  | '6gen123' | '6gen124' | '6gen125' | '6gen126' | '6gen127'
  | '6gen58' | '6gen59' | '6gen60' | '6gen61' | '6gen62' | '6gen63'
  | '6gen132' | '6gen133' | '6gen134' | '6gen135' | '6gen136' | '6gen137'
  | '6gen138' | '6gen139' | '6gen140' | '6gen141' | '6gen142' | '6gen143'
  | 'gen1' | 'gen2' | 'gen3' | 'gen4' | 'gen5' | 'gen6' | 'gen7' | 'gen8' | 'gen9' | 'gen55' | 'gen57' | 'gen10' | 'gen11' | 'gen12' | 'gen13' | 'gen67' | 'gen68' | 'gen69' | 'gen70' | 'gen71' | 'gen72'
  | 'gen113' | 'gen114' | 'gen115' | 'gen116' | 'gen117' | 'gen118' | 'gen119' | 'gen120' | 'gen121' | 'gen122'
  | 'gen123' | 'gen124' | 'gen125'
  | 'gen126' | 'gen127' | 'gen128'
  | 'gen30' | 'gen31' | 'gen32' | 'gen33' | 'gen34' | 'gen35' | 'gen36' | 'gen37' | 'gen38' | 'gen108' | 'gen111' | 'gen109' | 'gen110' | 'gen112'
  | 'gen14' | 'gen15' | 'gen16' | 'gen17' | 'gen18' | 'gen19' | 'gen58' | 'gen73' | 'gen74' | 'gen76' | 'gen80' | 'gen75' | 'gen81' | 'gen79' | 'gen77' | 'gen78'
  | 'gen20' | 'gen21' | 'gen22' | 'gen23' | 'gen24' | 'gen25' | 'gen26' | 'gen27' | 'gen28' | 'gen29' | 'gen84' | 'gen86' | 'gen91' | 'gen87' | 'gen90' | 'gen82' | 'gen89' | 'gen88' | 'gen85' | 'gen83' | 'gen129' | 'gen130'
  | 'gen42' | 'gen43' | 'gen44' | 'gen45' | 'gen46' | 'gen47' | 'gen48' | 'gen49' | 'gen50' | 'gen51' | 'gen52' | 'gen53' | 'gen54' | 'gen92' | 'gen93' | 'gen94' | 'gen95' | 'gen96' | 'gen97' | 'gen98' | 'gen99' | 'gen131' | 'gen132'
  | 'gen39' | 'gen40' | 'gen41' | 'gen100' | 'gen101' | 'gen103' | 'gen102' | 'gen105' | 'gen104' | 'gen107' | 'gen106' | 'gen133' | 'gen134'
  | 'gen135'
  | '5gen1' | '5gen2' | '5gen3' | '5gen4' | '5gen5'
  | '5gen63'
  | '5gen62'
  | '5gen61'
  | '5gen58' | '5gen59' | '5gen60'
  | '5gen6' | '5gen7' | '5gen8' | '5gen9' | '5gen10' | '5gen11' | '5gen12' | '5gen13'
  | '5gen50' | '5gen51' | '5gen52' | '5gen53' | '5gen54' | '5gen55' | '5gen56' | '5gen57'
  | '5gen14' | '5gen15' | '5gen16' | '5gen17' | '5gen18' | '5gen19' | '5gen44' | '5gen45' | '5gen46' | '5gen47' | '5gen48' | '5gen49'
  | '5gen20' | '5gen21' | '5gen22' | '5gen23' | '5gen24'
  | '5gen64' | '5gen65' | '5gen66' | '5gen67'
  | '5gen25' | '5gen26' | '5gen27' | '5gen28' | '5gen29' | '5gen30' | '5gen31' | '5gen32' | '5gen33' | '5gen34' | '5gen35'
  | '5gen68' | '5gen69' | '5gen70'
  | '5gen71' | '5gen72'
  | '5gen73' | '5gen74' | '5gen75'
  | '5gen78' | '5gen79' | '5gen80' | '5gen81'
  | '5gen76' | '5gen77' | '5gen36' | '5gen37' | '5gen38'
  | '56gen1' | '56gen2' | '56gen3' | '56gen4' | '56gen5' | '56gen6' | '56gen7' | '56gen8' | '56gen9' | '56gen10' | '56gen11' | '56gen12'
  | '56gen20' | '56gen21' | '56gen22'
  | '56gen23' | '56gen24' | '56gen25' | '56gen26' | '56gen27' | '56gen28'
  | '56gen14' | '56gen15' | '56gen16' | '56gen17' | '56gen18' | '56gen19'
  | '56gen29' | '56gen30' | '56gen31' | '56gen32' | '56gen33' | '56gen34' | '56gen35' | '56gen36' | '56gen37'
  | '56gen38' | '56gen39' | '56gen40' | '56gen41'
  | '56gen43' | '56gen44' | '56gen45' | '56gen46'
  | '56gen47' | '56gen48' | '56gen49' | '56gen50'
  | '56gen51' | '56gen52' | '56gen53' | '56gen54' | '56gen55' | '56gen56' | '56gen57' | '56gen58'
  | '56gen59' | '56gen60' | '56gen61' | '56gen62' | '56gen63' | '56gen64'
  | '56gen71' | '56gen72' | '56gen73' | '56gen74'
  | '56gen66' | '56gen67' | '56gen68' | '56gen69' | '56gen70'
  | '56gen75' | '56gen76' | '56gen77' | '56gen78' | '56gen79' | '56gen80'
  | '56gen82' | '56gen83' | '56gen84' | '56gen85' | '56gen86' | '56gen87' | '56gen88' | '56gen89' | '56gen90' | '56gen91'
  | '56gen92' | '56gen93' | '56gen94' | '56gen95' | '56gen96' | '56gen97' | '56gen98' | '56gen99' | '56gen100'
  | '56gen102' | '56gen103' | '56gen104' | '56gen105'
  | '56gen106' | '56gen107' | '56gen108'
  | '56gen109' | '56gen110' | '56gen111' | '56gen112' | '56gen113' | '56gen114' | '56gen115' | '56gen116' | '56gen117'
  | '56gen119' | '56gen120' | '56gen121' | '56gen122' | '56gen123' | '56gen124' | '56gen125'
  | '56gen126' | '56gen127' | '56gen128' | '56gen129'
  // 56gen131–142 : « Géométrie vectorielle du plan et de l'espace », calcul vectoriel dans l'espace (GÉNÉRATEURS A)
  | '56gen131' | '56gen132' | '56gen133' | '56gen134' | '56gen135' | '56gen136' | '56gen137' | '56gen138' | '56gen139' | '56gen140' | '56gen141' | '56gen142'
  // 56gen143–151 (chantier GÉNÉRATEURS B, « Géométrie vectorielle du plan et de l'espace », 13/12/2026)
  | '56gen143' | '56gen144' | '56gen145' | '56gen146' | '56gen147' | '56gen148' | '56gen149' | '56gen150' | '56gen151'
  // 56gen153–164 : « Géométrie analytique de l'espace », droites et plans de l'espace (GÉNÉRATEURS A)
  | '56gen153' | '56gen154' | '56gen155' | '56gen156' | '56gen157' | '56gen158' | '56gen159' | '56gen160' | '56gen161' | '56gen162' | '56gen163' | '56gen164'
  // 56gen177–180 : « Détective d'erreurs » (continuité, équations trigonométriques, orthogonalité, géométrie vectorielle ; 14/12/2026)
  | '56gen177' | '56gen178' | '56gen179' | '56gen180'
  // --- 56gen165–175 (chantier GÉNÉRATEURS B, « Géométrie analytique de l'espace », 14/12/2026 ; quiz 56gen176 : thèmes) ---
  | '56gen165' | '56gen166' | '56gen167' | '56gen168' | '56gen169' | '56gen170' | '56gen171' | '56gen172' | '56gen173' | '56gen174' | '56gen175'
  // --- fin 56gen165–176 ---
  // 64gen1–8 : 6e (4h), « Fonctions exponentielles et logarithmes », copies de générateurs de la 6e (6h) (GÉNÉRATEURS A, 14/12/2026)
  | '64gen1' | '64gen2' | '64gen3' | '64gen4' | '64gen5' | '64gen6' | '64gen7' | '64gen8'
  // --- 64gen9–16 (chantier GÉNÉRATEURS B, 6e (4h) « Fonctions exponentielles et logarithmes », 14/12/2026 ; quiz 64gen15 : thèmes) ---
  | '64gen9' | '64gen10' | '64gen11' | '64gen12' | '64gen13' | '64gen14'
  // --- fin 64gen9–16 ---
  // --- 64gen16–21 (chantier GÉNÉRATEURS A, 6e (4h) « Intégrales et primitives », 14/12/2026) ---
  | '64gen16' | '64gen17' | '64gen18' | '64gen19' | '64gen20' | '64gen21'
  // --- fin 64gen16–21 ---
  // --- 64gen28–34 (chantier GÉNÉRATEURS A, 6e (4h) « Calcul vectoriel dans l'espace », 14/12/2026) ---
  | '64gen28' | '64gen29' | '64gen30' | '64gen31' | '64gen32' | '64gen33' | '64gen34'
  // --- fin 64gen28–34 ---
  // --- 64gen43–48 (chantier GÉNÉRATEURS A, 6e (4h) « Géométrie analytique de l'espace », 14/12/2026) ---
  | '64gen43' | '64gen44' | '64gen45' | '64gen46' | '64gen47' | '64gen48'
  // --- fin 64gen43–48 ---
  // --- 64gen22–27 (chantier GÉNÉRATEURS B, 6e (4h) « Intégrales et primitives », 14/12/2026 ; quiz 64gen27 : thèmes) ---
  | '64gen22' | '64gen24' | '64gen25' | '64gen26'
  // --- fin 64gen22–27 ---
  // --- 64gen35–42 (chantier GÉNÉRATEURS B, 6e (4h) « Calcul vectoriel dans l'espace », 14/12/2026 ; quiz 64gen42 : thèmes) ---
  | '64gen35' | '64gen36' | '64gen37' | '64gen38' | '64gen39' | '64gen40' | '64gen41'
  // --- fin 64gen35–42 ---
  // --- 64gen49–56 (chantier GÉNÉRATEURS B, 6e (4h) « Géométrie analytique de l'espace », 14/12/2026 ; quiz 64gen56 : thèmes) ---
  | '64gen49' | '64gen50' | '64gen51' | '64gen52' | '64gen53' | '64gen55'
  // --- fin 64gen49–56 ---
  // --- 64gen57–62 (chantier GÉNÉRATEURS A, 6e (4h) « Probabilité », 14/12/2026) ---
  | '64gen57' | '64gen58' | '64gen59' | '64gen60' | '64gen61' | '64gen62'
  // --- fin 64gen57–62 ---
  // --- 64gen63–69 (chantier GÉNÉRATEURS B, 6e (4h) « Probabilité », 14/12/2026 ; quiz 64gen67 : thèmes) ---
  | '64gen63' | '64gen64' | '64gen65' | '64gen66'
  // --- fin 64gen63–69 ---
  // --- 64gen70–75 (chantier GÉNÉRATEURS A, 6e (4h) « Analyse combinatoire », 14/12/2026) ---
  | '64gen70' | '64gen71' | '64gen72' | '64gen73' | '64gen74' | '64gen75'
  // --- fin 64gen70–75 ---
  // --- 64gen76–82 (chantier GÉNÉRATEURS B, 6e (4h) « Analyse combinatoire », 14/12/2026 ; quiz 64gen80 : thèmes) ---
  | '64gen76' | '64gen77' | '64gen78' | '64gen79'
  // --- fin 64gen76–82 ---
  // --- 64gen83–89 (chantier GÉNÉRATEURS A, 6e (4h) « Variables aléatoires et lois de probabilités », 15/12/2026) ---
  | '64gen83' | '64gen84' | '64gen85' | '64gen86' | '64gen87' | '64gen88' | '64gen89'
  // --- fin 64gen83–89 ---
  // --- 64gen90–99 (chantier GÉNÉRATEURS B, 6e (4h) « Variables aléatoires et lois de probabilités », 15/12/2026 ; quiz 64gen97 : thèmes) ---
  | '64gen90' | '64gen91' | '64gen92' | '64gen93' | '64gen94' | '64gen95' | '64gen96'
  // --- fin 64gen90–99 ---

export type { GeneratorConfig }

export interface QuizThemeConfig {
  chapitreSlug: string
  sectionId: string
  quizTheme: string
  label: string
  /** Réservé aux chapitres servis par `AppEvaluation6e.tsx` (2 banques sur la même page) — voir
   * `CHAPITRE_NUMERO`. Absent pour 4e (une seule banque sur sa propre page). */
  quizChapitre?: ChapitreFonctionnel
}

export { GENERATEURS_EVALUATION_PILOTE }

/** Correspondance section Math-Belgium ↔ thème(s) de la banque vrai/faux plateforme-maths — même
 * principe que `GENERATEURS_EVALUATION_PILOTE` (une section peut avoir plusieurs thèmes, ex.
 * chapitre 1 de 4e : 3 thèmes pour « Étudier », 2 pour « Transformer »), scopée par `chapitreSlug`
 * pour la même raison. */
export const QUIZ_THEMES_EVALUATION_PILOTE: QuizThemeConfig[] = [
  { chapitreSlug: 'fonctions-reciproques-cyclometriques', sectionId: 'definir-reciproque', quizTheme: 'injectiviteSurjectiviteBijectivite', label: '', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-reciproques-cyclometriques', sectionId: 'proprietes-arcfonctions', quizTheme: 'fonctionsCyclometriques', label: 'arcsin, arccos, arctan', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-reciproques-cyclometriques', sectionId: 'composer-arcfonctions', quizTheme: 'compositionsArcTrig', label: 'Composer arcfonction et fonction trigonométrique', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-reciproques-cyclometriques', sectionId: 'equations', quizTheme: 'equationsCyclometriques', label: '', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-reciproques-cyclometriques', sectionId: 'derivees', quizTheme: 'deriveesCyclometriques', label: '', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-reciproques-cyclometriques', sectionId: 'graphiques', quizTheme: 'graphiquesCyclometriques', label: '', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-reciproques-cyclometriques', sectionId: 'etude', quizTheme: 'etudeFonctionCyclometrique', label: '', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'puissances-reelles', quizTheme: 'puissancesNombreE', label: 'Puissances à exposant réel et nombre e', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'calcul-limites', quizTheme: 'limitesExponentielles', label: 'Calcul de limites', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'deriver-exponentielle', quizTheme: 'domaineDeriveeExponentielles', label: 'Domaine et dérivée', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'graphique', quizTheme: 'graphiquesDeriveeExponentielles', label: '', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'equations', quizTheme: 'equationsExponentielles', label: '', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'inequations', quizTheme: 'inequationsExponentielles', label: '', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'etude', quizTheme: 'etudeFonctionExponentielle', label: '', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'modeles-exponentiels', quizTheme: 'exponentiellesProblemes', label: 'Exponentielles : problèmes', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-exponentielles', sectionId: 'reconnaitre-exponentielle', quizTheme: 'modeleExponentiel', label: 'Reconnaître et construire un modèle exponentiel', quizChapitre: 2 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'calculer-logarithmes', quizTheme: 'proprietesLogarithme', label: 'Propriétés du logarithme', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'equations', quizTheme: 'equationsExpLog', label: '', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'inequations', quizTheme: 'inequationsLogarithme', label: '', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'deriver-logarithmes', quizTheme: 'domaineDeriveeLogarithme', label: '', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'exprimer-avec-exp', quizTheme: 'limitesLogarithme', label: 'Calculer des limites', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'parametres', quizTheme: 'parametresGraphiques', label: '', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'hyperboliques', quizTheme: 'sinusCosinusHyperboliques', label: '', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'graphique', quizTheme: 'graphiqueDeriveeLogarithme', label: '', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'etude', quizTheme: 'etudeFonctionLogarithme', label: '', quizChapitre: 3 },
  { chapitreSlug: 'fonctions-logarithmes', sectionId: 'problemes', quizTheme: 'logarithmesProblemes', label: '', quizChapitre: 3 },
  // Audit 6e ch. 6 (décision J) : les 7 banques vrai/faux de 6e déjà chargées par
  // `lib/banquesVraiFaux.ts` mais jamais câblées ici — un thème par générateur, donc par section.
  // `quizChapitre` = numéro du chapitre (sert seulement à l'URL plateforme-maths) ; omis pour les
  // chapitres 9 et 10, hors du type `ChapitreFonctionnel` (1–8) et sans page distante.
  { chapitreSlug: 'primitives-integrales', sectionId: 'primitives-usuelles', quizTheme: 'calculPrimitives', label: 'Calcul de primitives', quizChapitre: 4 },
  { chapitreSlug: 'primitives-integrales', sectionId: 'conditioninitiale', quizTheme: 'quellePrimitive', label: '', quizChapitre: 4 },
  { chapitreSlug: 'primitives-integrales', sectionId: 'calcul-integrale-definie', quizTheme: 'integralesDefinies', label: 'Intégrales définies', quizChapitre: 4 },
  { chapitreSlug: 'primitives-integrales', sectionId: 'aires', quizTheme: 'calculAires', label: '', quizChapitre: 4 },
  { chapitreSlug: 'primitives-integrales', sectionId: 'volumes', quizTheme: 'volumesRevolution', label: '', quizChapitre: 4 },
  { chapitreSlug: 'primitives-integrales', sectionId: 'longueurarc', quizTheme: 'longueurArc', label: '', quizChapitre: 4 },
  { chapitreSlug: 'primitives-integrales', sectionId: 'problemes', quizTheme: 'integralesProblemes', label: '', quizChapitre: 4 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'inverse-quotient', quizTheme: 'operationsBase', label: 'Opérations de base et puissances de i', quizChapitre: 5 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'racines-carrees', quizTheme: 'affixesRacines', label: 'Affixes et racines carrées', quizChapitre: 5 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'equationscomplexes', quizTheme: 'equationsComplexes', label: '', quizChapitre: 5 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'proprietes-trigo', quizTheme: 'formeTrigonometrique', label: 'Forme trigonométrique, module et argument', quizChapitre: 5 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'formulemoivre', quizTheme: 'formuleMoivre', label: '', quizChapitre: 5 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'racinesniemes', quizTheme: 'racinesNiemes', label: '', quizChapitre: 5 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'transformationsplan', quizTheme: 'transformationsPlan', label: '', quizChapitre: 5 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'trianglescomplexes', quizTheme: 'trianglesComplexes', label: '', quizChapitre: 5 },
  { chapitreSlug: 'nombres-complexes', sectionId: 'problemesavances', quizTheme: 'complexesAvances', label: '', quizChapitre: 5 },
  { chapitreSlug: 'probabilites', sectionId: 'venn-tableau', quizTheme: 'probabilitesEnsembles', label: 'Probabilités et ensembles', quizChapitre: 6 },
  { chapitreSlug: 'probabilites', sectionId: 'arbre-pondere', quizTheme: 'tiragesArbres', label: 'Tirages, arbres et dénombrement', quizChapitre: 6 },
  { chapitreSlug: 'probabilites', sectionId: 'probabilites-totales-bayes', quizTheme: 'independanceBayes', label: 'Indépendance, conditionnement et Bayes', quizChapitre: 6 },
  { chapitreSlug: 'probabilites', sectionId: 'probabilitesproblemes', quizTheme: 'probabilitesProblemes', label: '', quizChapitre: 6 },
  { chapitreSlug: 'analyse-combinatoire', sectionId: 'denombrer-groupements', quizTheme: 'denombrementFondamental', label: 'Dénombrement fondamental et arrangements', quizChapitre: 7 },
  { chapitreSlug: 'analyse-combinatoire', sectionId: 'denombrements-combines', quizTheme: 'denombrementCombine', label: 'Dénombrement combiné et sélections contraintes', quizChapitre: 7 },
  { chapitreSlug: 'analyse-combinatoire', sectionId: 'binome-newton', quizTheme: 'binomeNewton', label: 'Binôme de Newton', quizChapitre: 7 },
  { chapitreSlug: 'analyse-combinatoire', sectionId: 'denombrementproblemes', quizTheme: 'denombrementProblemes', label: '', quizChapitre: 7 },
  { chapitreSlug: 'analyse-combinatoire', sectionId: 'probabilitehypergeometrique', quizTheme: 'probabiliteHypergeometrique', label: '', quizChapitre: 7 },
  { chapitreSlug: 'analyse-combinatoire', sectionId: 'binomialesequence', quizTheme: 'binomialeSequence', label: '', quizChapitre: 7 },
  { chapitreSlug: 'variables-aleatoires', sectionId: 'esperance-ecart-type', quizTheme: 'variablesDiscretesEsperance', label: 'Variables aléatoires discrètes et espérance', quizChapitre: 8 },
  { chapitreSlug: 'variables-aleatoires', sectionId: 'bernoulli-binomiale', quizTheme: 'loiBinomiale', label: 'Loi binomiale', quizChapitre: 8 },
  { chapitreSlug: 'variables-aleatoires', sectionId: 'calculer-avec-phi', quizTheme: 'loiNormale', label: 'Loi normale', quizChapitre: 8 },
  { chapitreSlug: 'variables-aleatoires', sectionId: 'epreuves-composees-bayes', quizTheme: 'extensionsBinomialeNormaleBayes', label: 'Extensions : binomiale, normale et Bayes', quizChapitre: 8 },
  { chapitreSlug: 'variables-aleatoires', sectionId: 'loipoisson', quizTheme: 'loiPoisson', label: '', quizChapitre: 8 },
  { chapitreSlug: 'variables-aleatoires', sectionId: 'variablecontinue', quizTheme: 'densiteUniformeContinue', label: '', quizChapitre: 8 },
  { chapitreSlug: 'lieux-geometriques', sectionId: 'triangle-coordonnees', quizTheme: 'pointsDroitesRemarquablesTriangle', label: 'Points et droites remarquables du triangle' },
  { chapitreSlug: 'lieux-geometriques', sectionId: 'equation-cercle', quizTheme: 'cercles', label: 'Cercles' },
  { chapitreSlug: 'lieux-geometriques', sectionId: 'lieux-elimination', quizTheme: 'lieuxGeometriquesParametres', label: '' },
  { chapitreSlug: 'lieux-geometriques', sectionId: 'methode-generatrices', quizTheme: 'methodeGeneratrices', label: '' },
  { chapitreSlug: 'lieux-geometriques', sectionId: 'methode-generale-demonstration', quizTheme: 'methodeDemonstrationLieuParametrique', label: '' },
  { chapitreSlug: 'lieux-geometriques', sectionId: 'lieu-parametrique', quizTheme: 'methodeDemonstrationLieuParametrique', label: '' },
  { chapitreSlug: 'coniques', sectionId: 'caracteriser-hyperbole', quizTheme: 'identificationConiques', label: 'Identifier et caractériser une conique' },
  { chapitreSlug: 'coniques', sectionId: 'caracteristiques-communes', quizTheme: 'equationDepuisCaracteristiques', label: "Équation d'une conique depuis ses éléments" },
  { chapitreSlug: 'coniques', sectionId: 'airefocale', quizTheme: 'aireExcentriciteConique', label: '' },
  { chapitreSlug: 'coniques', sectionId: 'intersection', quizTheme: 'intersectionsConiques', label: '' },
  { chapitreSlug: 'coniques', sectionId: 'tangentes-pente-et-point', quizTheme: 'tangentesConique', label: 'Tangentes à une conique' },
  { chapitreSlug: 'coniques', sectionId: 'proprietes-optiques', quizTheme: 'proprietesOptiquesConiques', label: 'Propriétés optiques des coniques' },
  { chapitreSlug: 'coniques', sectionId: 'caracteristiques-communes', quizTheme: 'excentriciteReduction', label: 'Excentricité, directrices et réduction' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'allure-parabole', quizTheme: 'coefficientsAllure', label: 'Coefficients et allure' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'lire-coefficients', quizTheme: 'lectureGraphique', label: 'Lire a, b et c sur un graphique' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'tableau-valeurs', quizTheme: 'differencesSecondes', label: 'Tableau de valeurs et différences secondes' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'zeros', quizTheme: 'racinesFactorisation', label: 'Zéros par factorisation' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'domaine-image', quizTheme: 'domaineImageTableaux', label: 'Domaine, image et tableaux' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'translations', quizTheme: 'transformationsGraphiques', label: 'Transformations graphiques' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'forme-canonique', quizTheme: 'formeCanoniqueSommet', label: 'Forme canonique, sommet et axe' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'forme-canonique', quizTheme: 'completerCarre', label: 'Compléter le carré' },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'trois-ecritures', quizTheme: 'troisEcritures', label: "Trois écritures et retrouver l'équation" },
  { chapitreSlug: 'fonction-second-degre', sectionId: 'optimum', quizTheme: 'optimisation', label: 'Optimisation' },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'resoudre', quizTheme: 'vocabulaire', label: 'Vocabulaire', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'resoudre', quizTheme: 'sansDiscriminant', label: 'Sans discriminant', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'resoudre', quizTheme: 'discriminant', label: 'Discriminant', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'resoudre', quizTheme: 'demonstration', label: 'Démonstration', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'resoudre', quizTheme: 'sommeProduitRacines', label: 'Somme et produit des racines', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'resoudre', quizTheme: 'factorisationGenerale', label: 'Factorisation générale', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'signe-trinome', quizTheme: 'inequations', label: '', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'simplifier', quizTheme: 'fractionsRationnelles', label: '', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'inconnue-denominateur', quizTheme: 'inconnueDenominateur', label: '', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'inequations-rationnelles', quizTheme: 'inequationsRationnelles', label: '', quizChapitre: 2 },
  { chapitreSlug: 'equations-inequations-second-degre', sectionId: 'contexte', quizTheme: 'enContexte', label: '', quizChapitre: 2 },
  { chapitreSlug: 'caracteristiques-fonctions-reference', sectionId: 'image-zeros', quizTheme: 'vocabulaire', label: 'Vocabulaire', quizChapitre: 3 },
  { chapitreSlug: 'caracteristiques-fonctions-reference', sectionId: 'algebrique', quizTheme: 'sixFonctions', label: 'Les 6 fonctions de référence', quizChapitre: 3 },
  { chapitreSlug: 'caracteristiques-fonctions-reference', sectionId: 'algebrique', quizTheme: 'carreCube', label: 'Carré et cube', quizChapitre: 3 },
  { chapitreSlug: 'caracteristiques-fonctions-reference', sectionId: 'algebrique', quizTheme: 'racines', label: 'Racines carrée et cubique', quizChapitre: 3 },
  { chapitreSlug: 'caracteristiques-fonctions-reference', sectionId: 'algebrique', quizTheme: 'inverse', label: 'Inverse', quizChapitre: 3 },
  { chapitreSlug: 'caracteristiques-fonctions-reference', sectionId: 'algebrique', quizTheme: 'valeurAbsolue', label: 'Valeur absolue', quizChapitre: 3 },
  { chapitreSlug: 'caracteristiques-fonctions-reference', sectionId: 'transformations', quizTheme: 'transformations', label: '', quizChapitre: 3 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'frequences', quizTheme: 'effectifsFrequences', label: '', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'histogramme', quizTheme: 'graphiques', label: '', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'moyenne', quizTheme: 'moyenne', label: '', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'position', quizTheme: 'medianeQuartiles', label: 'Médiane et quartiles', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'position', quizTheme: 'mode', label: 'Mode', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'boite', quizTheme: 'boiteMoustaches', label: '', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'dispersion', quizTheme: 'dispersion', label: '', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'tchebychev', quizTheme: 'bienaymeTchebychev', label: '', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'comparaison', quizTheme: 'comparaisonSeries', label: '', quizChapitre: 4 },
  { chapitreSlug: 'statistique-descriptive', sectionId: 'revision', quizTheme: 'vocabulaire', label: 'Vocabulaire', quizChapitre: 4 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'cercle', quizTheme: 'placementCercle', label: '', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'remarquables', quizTheme: 'valeursRemarquables', label: '', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'identite', quizTheme: 'identiteFondamentale', label: '', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'associes', quizTheme: 'anglesAssocies', label: '', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'equations', quizTheme: 'resoudreAngle', label: 'Équations de base', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'equations', quizTheme: 'equationsContexte', label: 'Équations à transformer et rotations', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'quelle-formule', quizTheme: 'triangleQuelconque', label: 'Lois des sinus et des cosinus', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'aire-triangle', quizTheme: 'aireCasAmbigu', label: 'Aire et cas ambigu', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'triangulation', quizTheme: 'trianglesLies', label: 'Triangulation', quizChapitre: 5 },
  { chapitreSlug: 'cercle-trigonometrique-triangles', sectionId: 'triangulation', quizTheme: 'forcesCaps', label: 'Forces, caps et visées', quizChapitre: 5 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'relation', quizTheme: 'relationVectorielle', label: '', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'multiplicationReperes', quizTheme: 'combinaisonLineaire', label: '', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'multiplicationGeometrique', quizTheme: 'constructionGraphique', label: '', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'colinearite', quizTheme: 'colinearite', label: '', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'vecteurs-orthogonaux', quizTheme: 'orthogonalite', label: 'Orthogonalité et Pythagore généralisé', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'orthogonalite', quizTheme: 'quadrilateresConstructions', label: 'Quadrilatères et constructions', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'norme', quizTheme: 'normeDistance', label: '', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'chasles', quizTheme: 'chasles', label: '', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'comparaison', quizTheme: 'comparaisonVisuelle', label: '', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'applications', quizTheme: 'applicationsPhysiques', label: 'Résultante de deux vecteurs', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'applications', quizTheme: 'vecteursContexte', label: 'Vecteurs en contexte', quizChapitre: 6 },
  { chapitreSlug: 'calcul-vectoriel', sectionId: 'decompositionGeometrique', quizTheme: 'decomposerDemontrer', label: '', quizChapitre: 6 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'ecrire-equation', quizTheme: 'equationDroite', label: "Équation d'une droite", quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'lire-tracer', quizTheme: 'lectureGraphiqueDroite', label: 'Lecture graphique', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'lire-tracer', quizTheme: 'constructionDroite', label: 'Construction graphique', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'caracteristiques', quizTheme: 'caracteristiquesDroite', label: '', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'perpendiculaires', quizTheme: 'relationsDroites', label: 'Parallèles et perpendiculaires', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'perpendiculaires', quizTheme: 'parametresMobiles', label: 'Paramètres et mobiles', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'intersection', quizTheme: 'intersectionDroites', label: '', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'distance', quizTheme: 'distancePointDroite', label: 'Distance point-droite', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'distance', quizTheme: 'triangleProjete', label: 'Triangle, projeté, symétrique', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'cercle', quizTheme: 'equationCercleGraphe', label: 'Forme graphique', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'cercle', quizTheme: 'centreRayonCercle', label: 'Centre et rayon', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'cercle', quizTheme: 'cercleConditions', label: 'Tangente, position, conditions', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'equation-parabole', quizTheme: 'equationParaboleGraphe', label: 'Forme graphique', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'equation-parabole', quizTheme: 'sommetFoyerParabole', label: 'Sommet et foyer', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'foyer-directrice', quizTheme: 'constructionParabole', label: 'Construction', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'notion-lieu', quizTheme: 'lieuxDeuxCercles', label: 'Lieux et deux cercles', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-analytique-plane', sectionId: 'lieux', quizTheme: 'lieuxGeometriques', label: '', quizChapitre: 7 },
  { chapitreSlug: 'geometrie-dans-espace', sectionId: 'cavaliere', quizTheme: 'perspectiveCavaliere', label: '', quizChapitre: 8 },
  { chapitreSlug: 'geometrie-dans-espace', sectionId: 'deux-droites', quizTheme: 'plansEtDroites', label: '', quizChapitre: 8 },
  { chapitreSlug: 'geometrie-dans-espace', sectionId: 'position', quizTheme: 'positionDroitePlan', label: '', quizChapitre: 8 },
  { chapitreSlug: 'geometrie-dans-espace', sectionId: 'parallelisme', quizTheme: 'parallelismePercee', label: '', quizChapitre: 8 },
  { chapitreSlug: 'geometrie-dans-espace', sectionId: 'section', quizTheme: 'sectionPlaneSolide', label: '', quizChapitre: 8 },
  { chapitreSlug: 'geometrie-dans-espace', sectionId: 'point-de-fuite', quizTheme: 'perspectiveCentrale', label: '', quizChapitre: 8 },
  { chapitreSlug: 'geometrie-dans-espace', sectionId: 'ombre', quizTheme: 'ombreSoleil', label: '', quizChapitre: 8 },
  { chapitreSlug: 'fonctions-composees', sectionId: 'domaine', quizTheme: 'vocabulaire', label: 'Vocabulaire', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-composees', sectionId: 'domaine', quizTheme: 'domaineRationnel', label: 'Domaine — fonctions rationnelles', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-composees', sectionId: 'domaine', quizTheme: 'domaineRacines', label: 'Domaine — racines', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-composees', sectionId: 'decomposer', quizTheme: 'decomposition', label: '', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-composees', sectionId: 'composer', quizTheme: 'composition', label: 'Expressions', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-composees', sectionId: 'composer', quizTheme: 'domaineComposee', label: 'Domaine d’une composée', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-composees', sectionId: 'graphique', quizTheme: 'lectureGraphique', label: '', quizChapitre: 1 },
  { chapitreSlug: 'fonctions-composees', sectionId: 'contexte', quizTheme: 'problemesContexte', label: '', quizChapitre: 1 },
  { chapitreSlug: 'trigonometrie', sectionId: 'arcs-secteurs', quizTheme: 'arcsEtSecteurs', label: '', quizChapitre: 2 },
  // Le thème « Radians, arcs, secteurs et polygones » couvre aussi le § 2 (polygones, arcs sur k côtés).
  { chapitreSlug: 'trigonometrie', sectionId: 'polygones', quizTheme: 'arcsEtSecteurs', label: '', quizChapitre: 2 },
  { chapitreSlug: 'trigonometrie', sectionId: 'parametres', quizTheme: 'parametresSinusoide', label: '', quizChapitre: 2 },
  { chapitreSlug: 'trigonometrie', sectionId: 'lecture-graphique', quizTheme: 'graphesSinusoides', label: '', quizChapitre: 2 },
  { chapitreSlug: 'trigonometrie', sectionId: 'equations', quizTheme: 'equationsTrigonometriques', label: 'Équations trigonométriques', quizChapitre: 2 },
  { chapitreSlug: 'trigonometrie', sectionId: 'equations', quizTheme: 'identitesEtFactorisation', label: 'Produit nul, substitution, égalité', quizChapitre: 2 },
  { chapitreSlug: 'trigonometrie', sectionId: 'extremums', quizTheme: 'extremumsSinusoide', label: '', quizChapitre: 2 },
  { chapitreSlug: 'trigonometrie', sectionId: 'geometrie-cercle', quizTheme: 'geometrieEtModelisation', label: '', quizChapitre: 2 },
  { chapitreSlug: 'trigonometrie', sectionId: 'modeliser', quizTheme: 'geometrieEtModelisation', label: '', quizChapitre: 2 },
  { chapitreSlug: 'suites', sectionId: 'suites-arithmetiques', quizTheme: 'suitesArithmetiques', label: '', quizChapitre: 3 },
  { chapitreSlug: 'suites', sectionId: 'suites-geometriques', quizTheme: 'suitesGeometriques', label: '', quizChapitre: 3 },
  { chapitreSlug: 'suites', sectionId: 'convergence', quizTheme: 'convergenceDivergence', label: '', quizChapitre: 3 },
  { chapitreSlug: 'suites', sectionId: 'problemes-classiques', quizTheme: 'problemesClassiques', label: '', quizChapitre: 3 },
  { chapitreSlug: 'suites', sectionId: 'comparaison-suites', quizTheme: 'comparaisonNumerique', label: '', quizChapitre: 3 },
  { chapitreSlug: 'suites', sectionId: 'recurrente-affine', quizTheme: 'suiteRecurrenteAffine', label: '', quizChapitre: 3 },
  { chapitreSlug: 'suites', sectionId: 'recurrente-affine', quizTheme: 'transversal', label: 'Transversal (tout le chapitre)', quizChapitre: 3 },
  { chapitreSlug: 'limites-asymptotes', sectionId: 'limites-calcul', quizTheme: 'reconnaissanceEtCalcul', label: '', quizChapitre: 4 },
  { chapitreSlug: 'limites-asymptotes', sectionId: 'limites-calcul', quizTheme: 'operationsEtFormes', label: 'Opérations et formes', quizChapitre: 4 },
  { chapitreSlug: 'limites-asymptotes', sectionId: 'limites-calcul', quizTheme: 'gaucheDroiteExistence', label: 'Gauche, droite et existence', quizChapitre: 4 },
  { chapitreSlug: 'limites-asymptotes', sectionId: 'asymptote-oblique', quizTheme: 'asymptoteOblique', label: '', quizChapitre: 4 },
  { chapitreSlug: 'limites-asymptotes', sectionId: 'lecture-graphique', quizTheme: 'lectureGraphique', label: '', quizChapitre: 4 },
  { chapitreSlug: 'limites-asymptotes', sectionId: 'limites-contexte', quizTheme: 'limitesEnContexte', label: '', quizChapitre: 4 },
  { chapitreSlug: 'limites-asymptotes', sectionId: 'etude-complete', quizTheme: 'etudeComplete', label: '', quizChapitre: 4 },
  { chapitreSlug: 'limites-asymptotes', sectionId: 'etude-complete', quizTheme: 'piegesClassiques', label: 'Pièges classiques', quizChapitre: 4 },
  { chapitreSlug: 'derivees-applications', sectionId: 'signe-derivees', quizTheme: 'reconnaissanceGraphique', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'definition-derivee', quizTheme: 'calculParDefinition', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'fonction-derivee', quizTheme: 'fonctionDerivee', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'tangentes', quizTheme: 'tangentes', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'etude-locale', quizTheme: 'etudeLocaleEtGraphique', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'lecture-graphique-derivees', quizTheme: 'etudeLocaleEtGraphique', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'etudier-fonction', quizTheme: 'etudeComplete', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'optimisation-geometrique', quizTheme: 'optimisation', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'contexte-economique', quizTheme: 'economie', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'extrema-bornes', quizTheme: 'extremaBornes', label: '', quizChapitre: 5 },
  { chapitreSlug: 'derivees-applications', sectionId: 'vitesse-position', quizTheme: 'mouvement', label: '', quizChapitre: 5 },
  { chapitreSlug: 'statistique-deux-variables', sectionId: 'nuage-point-moyen', quizTheme: 'nuagePointMoyen', label: '', quizChapitre: 6 },
  { chapitreSlug: 'statistique-deux-variables', sectionId: 'ajustement', quizTheme: 'ajustement', label: '', quizChapitre: 6 },
  { chapitreSlug: 'statistique-deux-variables', sectionId: 'mayer', quizTheme: 'mayer', label: '', quizChapitre: 6 },
  { chapitreSlug: 'statistique-deux-variables', sectionId: 'moindres-carres', quizTheme: 'moindresCarres', label: '', quizChapitre: 6 },
  { chapitreSlug: 'statistique-deux-variables', sectionId: 'correlation', quizTheme: 'correlation', label: '', quizChapitre: 6 },
  { chapitreSlug: 'statistique-deux-variables', sectionId: 'interpreter', quizTheme: 'interpreter', label: '', quizChapitre: 6 },
  // 5e (6h), « Nombres réels et suites » : quiz 56gen13 (banque `5e-6h/generateurs56/quizNombresReelsSuites/banqueChapitre.ts`),
  // un thème par étape ; `quizChapitre` omis (aucune page d'évaluation distante pour la 5e (6h)).
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'irrationnels', quizTheme: 'irrationnels', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'ecritures-decimales', quizTheme: 'ecrituresDecimales', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'axiomes', quizTheme: 'quantificateursAxiomes', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'valeur-absolue', quizTheme: 'valeurAbsolue', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'approcher-densite', quizTheme: 'densiteApproximation', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'definir-suite', quizTheme: 'suiteRecurrenteAffine', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'suites-arithmetiques', quizTheme: 'suitesArithmetiques', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'suites-geometriques', quizTheme: 'suitesGeometriques', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'suites-geometriques', quizTheme: 'comparaisonNumerique', label: 'Comparaison numérique de deux suites' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'limite-suite', quizTheme: 'convergenceDivergence', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'sommes-infinies', quizTheme: 'problemesClassiques', label: 'Problèmes classiques sur les suites' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'sommes-infinies', quizTheme: 'transversal', label: 'Synthèse sur les suites' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'interets', quizTheme: 'interetsSimplesComposes', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'taux-equivalents', quizTheme: 'tauxEquivalents', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'annuites', quizTheme: 'annuites', label: '' },
  { chapitreSlug: 'nombres-reels-suites', sectionId: 'credit', quizTheme: 'creditTaeg', label: '' },
  // 5e (6h), « Fonctions trigonométriques » : quiz 56gen42 (chantier D2), thèmes reliés aux points du chapitre.
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'encadrer-pi', quizTheme: 'arcsEtSecteurs', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'arcs-secteurs', quizTheme: 'arcsEtSecteurs', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'polygones', quizTheme: 'arcsEtSecteurs', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'geometrie-cercle', quizTheme: 'geometrieEtModelisation', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'cercle-radian', quizTheme: 'cercleTrigonometrique', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'sinus-cosinus', quizTheme: 'fonctionsTrigonometriques', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'sinus-cosinus', quizTheme: 'anglesAssocies', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'tangente', quizTheme: 'fonctionsTrigonometriques', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'parametres', quizTheme: 'parametresSinusoide', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'lecture-graphique', quizTheme: 'graphesSinusoides', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'modeliser', quizTheme: 'geometrieEtModelisation', label: '' },
  { chapitreSlug: 'fonctions-trigonometriques', sectionId: 'ondes-marees', quizTheme: 'sonCourantMarees', label: '' },
  // 5e (6h), « Limites et asymptotes » : quiz 56gen65 (chantier D2, 04/12/2026), thèmes reliés aux points du chapitre
  // (etudeComplete et piegesClassiques : sur l'id du point « Étude complète » une fois le point 15 découpé).
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'domaine-operations', quizTheme: 'operationsComposition', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'composer-decomposer', quizTheme: 'operationsComposition', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'limite-reel', quizTheme: 'gaucheDroiteExistence', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'limites-infinies', quizTheme: 'gaucheDroiteExistence', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'definition-formelle', quizTheme: 'definitionsFormelles', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'sandwich-comparaison', quizTheme: 'sandwichComparaison', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'regles-calcul', quizTheme: 'operationsEtFormes', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'regles-calcul', quizTheme: 'droiteAcheveeComposee', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'rationnelles-reel', quizTheme: 'reconnaissanceEtCalcul', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'rationnelles-infini', quizTheme: 'reconnaissanceEtCalcul', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'binome-conjugue', quizTheme: 'reconnaissanceEtCalcul', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'limites-trigonometriques', quizTheme: 'limitesTrigonometriques', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'asymptotes-cauchy', quizTheme: 'asymptoteOblique', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'asymptotes-irrationnelles', quizTheme: 'fonctionsIrrationnelles', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'lecture-graphique', quizTheme: 'lectureGraphique', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'contexte-etude', quizTheme: 'limitesEnContexte', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'etude-fonction', quizTheme: 'etudeComplete', label: '' },
  { chapitreSlug: 'limites-et-asymptotes', sectionId: 'etude-fonction', quizTheme: 'piegesClassiques', label: '' },
  // 5e (6h), « Continuité » : quiz 56gen81 (chantier GÉNÉRATEURS, 06/12/2026), un thème par point ; les pièges avec le dernier.
  { chapitreSlug: 'continuite', sectionId: 'continuite-reel', quizTheme: 'continuiteReel', label: '' },
  { chapitreSlug: 'continuite', sectionId: 'critere-epsilon-delta', quizTheme: 'critereEpsilonDelta', label: '' },
  { chapitreSlug: 'continuite', sectionId: 'continuite-intervalle', quizTheme: 'continuiteIntervalle', label: '' },
  { chapitreSlug: 'continuite', sectionId: 'partie-entiere', quizTheme: 'partieEntiere', label: '' },
  { chapitreSlug: 'continuite', sectionId: 'valeurs-intermediaires', quizTheme: 'valeursIntermediaires', label: '' },
  { chapitreSlug: 'continuite', sectionId: 'valeurs-intermediaires', quizTheme: 'piegesClassiques', label: '' },
  // 5e (6h), « Orthogonalité dans l'espace » : quiz 56gen130 (chantier GÉNÉRATEURS, 13/12/2026), un thème par point ; le
  // critère d'orthogonalité de deux droites avec « droite perpendiculaire à un plan », les pièges avec les droites orthogonales.
  { chapitreSlug: 'orthogonalite-espace', sectionId: 'droites-orthogonales', quizTheme: 'droitesOrthogonales', label: '' },
  { chapitreSlug: 'orthogonalite-espace', sectionId: 'droites-orthogonales', quizTheme: 'piegesClassiques', label: '' },
  { chapitreSlug: 'orthogonalite-espace', sectionId: 'droite-perpendiculaire-plan', quizTheme: 'droitePlan', label: '' },
  { chapitreSlug: 'orthogonalite-espace', sectionId: 'critere-droites-orthogonales', quizTheme: 'droitePlan', label: '' },
  { chapitreSlug: 'orthogonalite-espace', sectionId: 'plans-perpendiculaires', quizTheme: 'plansPerpendiculaires', label: '' },
  { chapitreSlug: 'orthogonalite-espace', sectionId: 'perpendiculaire-commune', quizTheme: 'perpendiculaireCommune', label: '' },
  { chapitreSlug: 'orthogonalite-espace', sectionId: 'distances', quizTheme: 'distances', label: '' },
  { chapitreSlug: 'orthogonalite-espace', sectionId: 'plan-mediateur', quizTheme: 'planMediateur', label: '' },
  // 5e (6h), « Géométrie vectorielle du plan et de l'espace » : quiz 56gen152 (chantier GÉNÉRATEURS B, 13/12/2026), thèmes de
  // la partie « produit scalaire ». Ids de section du plan du cours (ajustés à la fusion).
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'produit-scalaire', quizTheme: 'nombreOuVecteur', label: '' },
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'produit-scalaire', quizTheme: 'definition', label: '' },
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'projection-orthogonale', quizTheme: 'projection', label: '' },
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'proprietes-produit-scalaire', quizTheme: 'proprietes', label: '' },
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'produit-scalaire-composantes', quizTheme: 'composantes', label: '' },
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'vecteurs-orthogonaux', quizTheme: 'orthogonalite', label: '' },
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'vecteurs-orthogonaux', quizTheme: 'piegesClassiques', label: '' },
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'al-kashi', quizTheme: 'alKashi', label: '' },
  { chapitreSlug: 'geometrie-vectorielle', sectionId: 'travail-force', quizTheme: 'travail', label: '' },
  // --- 56gen165–176 : quiz 56gen176 (chantier GÉNÉRATEURS B, « Géométrie analytique de l'espace », 14/12/2026). Ids de section
  // du plan du cours (ajustés à la fusion). ---
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'equations-parametriques-droite', quizTheme: 'droites', label: '' },
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'equations-plan', quizTheme: 'plans', label: '' },
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'vecteur-normal', quizTheme: 'vecteurNormal', label: '' },
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'parallelisme-orthogonalite', quizTheme: 'positions', label: '' },
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'matrices-determinants', quizTheme: 'matrices', label: '' },
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'mineurs-cofacteurs', quizTheme: 'determinants', label: '' },
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'methode-gauss', quizTheme: 'systemes', label: '' },
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'regle-cramer', quizTheme: 'cramer', label: '' },
  { chapitreSlug: 'geometrie-analytique-espace', sectionId: 'interpretation-geometrique', quizTheme: 'piegesClassiques', label: '' },
  // --- fin 56gen165–176 ---
  // 5e (6h), « Dérivées et applications » : quiz 56gen101 (chantier D2, 07/12/2026), thèmes reliés aux points du chapitre
  // (dix thèmes de la 4h, dix nouveaux).
  { chapitreSlug: 'derivees-et-applications', sectionId: 'nombre-derive', quizTheme: 'calculParDefinition', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'nombre-derive', quizTheme: 'definitionFormelle', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'equation-tangente', quizTheme: 'tangentes', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'fonction-derivee-usuelles', quizTheme: 'exposantsRationnels', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'fonction-derivee-usuelles', quizTheme: 'fonctionDerivee', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'regles-derivation', quizTheme: 'fonctionDerivee', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'regles-derivation', quizTheme: 'derivableContinue', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'derivee-composee', quizTheme: 'composee', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'points-non-derivables', quizTheme: 'pointsNonDerivables', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'lagrange-croissance', quizTheme: 'lagrangeRolle', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'lagrange-croissance', quizTheme: 'reconnaissanceGraphique', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'extremums-etude-locale', quizTheme: 'etudeLocaleEtGraphique', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'extremums-etude-locale', quizTheme: 'extremaBornes', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'concavite-inflexion', quizTheme: 'concavite', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'concavite-inflexion', quizTheme: 'reconnaissanceGraphique', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'lecture-graphique-fprime', quizTheme: 'etudeLocaleEtGraphique', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'etude-complete-derivees', quizTheme: 'etudeComplete', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'regle-hospital', quizTheme: 'hospital', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'approximation-newton', quizTheme: 'newtonRaphson', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'approximation-newton', quizTheme: 'tangentes', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'optimiser-geometrie', quizTheme: 'optimisation', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'cout-marginal-benefice', quizTheme: 'economie', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'vitesses-taux-lies', quizTheme: 'mouvement', label: '' },
  { chapitreSlug: 'derivees-et-applications', sectionId: 'vitesses-taux-lies', quizTheme: 'tauxLies', label: '' },
  // 5e (6h), « Statistique à deux variables » : quiz 56gen118 (copie de 5gen82, banque `5e-6h/generateurs56/quizStatDeuxVariables/banque.ts`),
  // un thème par point ; `quizChapitre` omis (aucune page d'évaluation distante pour la 5e (6h)).
  { chapitreSlug: 'statistique-a-deux-variables', sectionId: 'nuage-et-point-moyen', quizTheme: 'nuagePointMoyen', label: '' },
  { chapitreSlug: 'statistique-a-deux-variables', sectionId: 'ajuster-affine-ou-pas', quizTheme: 'ajustement', label: '' },
  { chapitreSlug: 'statistique-a-deux-variables', sectionId: 'droite-de-mayer', quizTheme: 'mayer', label: '' },
  { chapitreSlug: 'statistique-a-deux-variables', sectionId: 'droite-moindres-carres', quizTheme: 'moindresCarres', label: '' },
  { chapitreSlug: 'statistique-a-deux-variables', sectionId: 'covariance-et-correlation', quizTheme: 'correlation', label: '' },
  { chapitreSlug: 'statistique-a-deux-variables', sectionId: 'interpreter-la-liaison', quizTheme: 'interpreter', label: '' },
  // --- 64gen15 (chantier GÉNÉRATEURS B, 14/12/2026) : quiz vrai/faux 6e (4h), banque `6e-4h/generateurs64/quizExpLog/…/banqueChapitre.ts`,
  // `quizChapitre` omis (génération locale) ; ids de section PROVISOIRES (plan du chantier COURS). ---
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'exponentielle', quizTheme: 'puissancesNombreE', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'croissance-exponentielle', quizTheme: 'modeleExponentiel', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'proprietes', quizTheme: 'proprietesLogarithme', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'equations', quizTheme: 'equationsExponentielles', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'equations', quizTheme: 'equationsExpLog', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'derivees', quizTheme: 'domaineDeriveeExponentielles', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'derivees', quizTheme: 'domaineDeriveeLogarithme', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'derivees', quizTheme: 'graphiquesDeriveeExponentielles', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'derivees', quizTheme: 'graphiqueDeriveeLogarithme', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'graphique-logarithme', quizTheme: 'parametresGraphiques', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'hospital', quizTheme: 'limitesHospital', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'problemes', quizTheme: 'exponentiellesProblemes', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'echelles', quizTheme: 'logarithmesProblemes', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'inequations', quizTheme: 'inequationsExponentielles', label: '' },
  { chapitreSlug: 'fonctions-exponentielles-logarithmes', sectionId: 'inequations', quizTheme: 'inequationsLogarithme', label: '' },
  // --- fin 64gen15 ---
  // --- 64gen27 (chantier GÉNÉRATEURS B, 14/12/2026) : quiz vrai/faux 6e (4h) « Intégrales et primitives », banque
  // `6e-4h/generateurs64/quizIntegrales/…/banqueChapitre.ts`, `quizChapitre` omis (génération locale) ; ids de section du plan du COURS. ---
  { chapitreSlug: 'integrales-primitives', sectionId: 'theoreme-fondamental', quizTheme: 'integralesDefinies', label: '' },
  { chapitreSlug: 'integrales-primitives', sectionId: 'primitive', quizTheme: 'quellePrimitive', label: '' },
  { chapitreSlug: 'integrales-primitives', sectionId: 'primitives-usuelles', quizTheme: 'calculPrimitives', label: '' },
  { chapitreSlug: 'integrales-primitives', sectionId: 'aire-courbe', quizTheme: 'calculAires', label: '' },
  { chapitreSlug: 'integrales-primitives', sectionId: 'volumes', quizTheme: 'volumesRevolution', label: '' },
  { chapitreSlug: 'integrales-primitives', sectionId: 'applications', quizTheme: 'integralesProblemes', label: '' },
  // --- fin 64gen27 ---
  // --- 64gen42 (chantier GÉNÉRATEURS B, 14/12/2026) : quiz vrai/faux 6e (4h) « Calcul vectoriel dans l'espace », banque propre
  // `6e-4h/generateurs64/quizVecteursEspace64/banque.ts`, `quizChapitre` omis (génération locale) ; ids de section du plan du COURS. ---
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'repere', quizTheme: 'repere', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'distance-origine', quizTheme: 'distances', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'vecteurs', quizTheme: 'vecteurs', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'colineaires-coplanaires', quizTheme: 'colineaires', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'colineaires-coplanaires', quizTheme: 'coplanaires', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'composantes', quizTheme: 'composantes', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'composantes-ab-milieu', quizTheme: 'composantes', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'distance-norme', quizTheme: 'distances', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'distance-norme', quizTheme: 'piegesClassiques', label: '' },
  { chapitreSlug: 'calcul-vectoriel-espace', sectionId: 'orthogonaux', quizTheme: 'orthogonaux', label: '' },
  // --- fin 64gen42 ---
  // --- 64gen56 (chantier GÉNÉRATEURS B, 14/12/2026) : quiz vrai/faux 6e (4h) « Géométrie analytique de l'espace », banque propre
  // `6e-4h/generateurs64/quizAnalytiqueEspace64/banque.ts`, `quizChapitre` omis (génération locale) ; ids de section du plan du COURS. ---
  { chapitreSlug: 'analytique-espace', sectionId: 'vecteur-directeur', quizTheme: 'droites', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'equations-droite', quizTheme: 'droites', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'equations-plan', quizTheme: 'plans', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'traces-plan', quizTheme: 'plans', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'vecteur-normal', quizTheme: 'vecteurNormal', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'droites-orthogonales', quizTheme: 'positions', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'parallelisme-orthogonalite', quizTheme: 'positions', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'intersection-deux-plans', quizTheme: 'troisPlans', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'trois-plans', quizTheme: 'troisPlans', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'methode-gauss', quizTheme: 'systemes', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'interpretation-solutions', quizTheme: 'systemes', label: '' },
  { chapitreSlug: 'analytique-espace', sectionId: 'interpretation-solutions', quizTheme: 'piegesClassiques', label: '' },
  // --- fin 64gen56 ---
  // --- 64gen67 (chantier GÉNÉRATEURS B, 14/12/2026) : quiz vrai/faux 6e (4h) « Probabilité », banque triée ⁄ réécrite
  // `6e-4h/generateurs64/quizProbabilite64/…/banque.ts`, `quizChapitre` omis (génération locale) ; un thème par point du COURS. ---
  { chapitreSlug: 'probabilite', sectionId: 'experience-aleatoire', quizTheme: 'experienceAleatoire', label: '' },
  { chapitreSlug: 'probabilite', sectionId: 'operations-evenements', quizTheme: 'operations', label: '' },
  { chapitreSlug: 'probabilite', sectionId: 'frequence-probabilite', quizTheme: 'frequence', label: '' },
  { chapitreSlug: 'probabilite', sectionId: 'proprietes', quizTheme: 'proprietes', label: '' },
  { chapitreSlug: 'probabilite', sectionId: 'equiprobabilite', quizTheme: 'equiprobabilite', label: '' },
  { chapitreSlug: 'probabilite', sectionId: 'arbre-pondere', quizTheme: 'arbre', label: '' },
  { chapitreSlug: 'probabilite', sectionId: 'venn-tableau', quizTheme: 'vennTableau', label: '' },
  { chapitreSlug: 'probabilite', sectionId: 'probabilite-conditionnelle', quizTheme: 'conditionnelle', label: '' },
  // --- fin 64gen67 ---
  // --- 64gen80 (chantier GÉNÉRATEURS B, 14/12/2026) : quiz vrai/faux 6e (4h) « Analyse combinatoire » (slug `combinatoire`),
  // banque triée `6e-4h/generateurs64/quizCombinatoire64/…/banque.ts`, `quizChapitre` omis (génération locale) ; un thème par
  // point du COURS (thème = id du point). ---
  { chapitreSlug: 'combinatoire', sectionId: 'groupements', quizTheme: 'groupements', label: '' },
  { chapitreSlug: 'combinatoire', sectionId: 'arrangements', quizTheme: 'arrangements', label: '' },
  { chapitreSlug: 'combinatoire', sectionId: 'permutations', quizTheme: 'permutations', label: '' },
  { chapitreSlug: 'combinatoire', sectionId: 'permutations-repetitions', quizTheme: 'permutations-repetitions', label: '' },
  { chapitreSlug: 'combinatoire', sectionId: 'combinaisons', quizTheme: 'combinaisons', label: '' },
  { chapitreSlug: 'combinatoire', sectionId: 'reconnaitre-groupement', quizTheme: 'reconnaitre-groupement', label: '' },
  { chapitreSlug: 'combinatoire', sectionId: 'probabilites', quizTheme: 'probabilites', label: '' },
  { chapitreSlug: 'combinatoire', sectionId: 'triangle-pascal', quizTheme: 'triangle-pascal', label: '' },
  // --- fin 64gen80 ---
  // --- 64gen97 (chantier GÉNÉRATEURS B, 15/12/2026) : quiz vrai/faux 6e (4h) « Variables aléatoires et lois de probabilités » (slug
  // `lois-probabilite`), banque triée `6e-4h/generateurs64/quizLois64/…/banque.ts`, `quizChapitre` omis (génération locale) ; un thème
  // par point du plan du COURS (Poisson : seulement au point `loi-poisson`). ---
  { chapitreSlug: 'lois-probabilite', sectionId: 'variable-discrete', quizTheme: 'variableDiscrete', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'esperance-variance', quizTheme: 'esperanceVariance', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'loi-uniforme-discrete', quizTheme: 'loiUniformeDiscrete', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'loi-binomiale', quizTheme: 'loiBinomiale', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'variable-continue', quizTheme: 'variableContinue', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'discrete-ou-continue', quizTheme: 'discreteOuContinue', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'loi-uniforme-continue', quizTheme: 'loiUniformeContinue', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'loi-normale', quizTheme: 'loiNormale', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'calculer-loi-normale', quizTheme: 'calculerLoiNormale', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'suit-loi-normale', quizTheme: 'suitLoiNormale', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'approximation-normale', quizTheme: 'approximationNormale', label: '' },
  { chapitreSlug: 'lois-probabilite', sectionId: 'loi-poisson', quizTheme: 'loiPoisson', label: '' },
  // --- fin 64gen97 ---
]

export function generateursPourSection(chapitreSlug: string, sectionId: string): GeneratorConfig[] {
  return GENERATEURS_EVALUATION_PILOTE.filter((g) => g.chapitreSlug === chapitreSlug && g.sectionId === sectionId)
}

export function themesPourSection(chapitreSlug: string, sectionId: string): QuizThemeConfig[] {
  return QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === chapitreSlug && t.sectionId === sectionId)
}

/** Lu directement depuis `EVALUATION_ADAPTER_REGISTRY[generatorId].catalogueVariantes` — SOURCE
 * UNIQUE, celle réellement utilisée pour générer chaque instance (`genererInstanceAvecVariante`
 * dans chaque `exportEvaluation.ts`) : aucune copie manuelle entretenue à part, donc aucun risque
 * de divergence — ajouter/renommer une variante dans un générateur (son `index.ts` et son
 * `exportEvaluation.ts`) suffit, le panel /admin suit automatiquement.
 *
 * Un adaptateur sans `catalogueVariantes` (son `genererInstanceAvecVariante` est alors absent
 * aussi, voir `evaluationLocal.ts`) ne force rien de particulier : `genererInstance()` tire
 * entièrement au hasard quel que soit l'id envoyé. Le panel /admin a quand même besoin d'UNE ligne
 * pour permettre de choisir un nombre d'exercices — on synthétise donc une unique entrée
 * générique plutôt que de faire disparaître purement et simplement ce générateur du formulaire.
 * `[]` seulement si `generatorId` est absent du registre (ex. une banque vrai/faux, qui n'a pas
 * d'adaptateur du tout). */
const CATALOGUE_VARIANTE_PAR_DEFAUT: CatalogueVarianteEntree[] = [{ id: 'defaut', label: 'Tirage aléatoire' }]

/** Libellé de la case « inclure un cas particulier » d'un générateur — `null` s'il n'a pas de
 * profil d'instance (tirage équilibré non disponible, aucune case affichée). */
export function libelleCasParticulier(generatorId: IdGenerateurPilote): string | null {
  const adaptateur = EVALUATION_ADAPTER_REGISTRY[generatorId]
  return adaptateur?.profilInstance && adaptateur.libelleCasParticulier ? adaptateur.libelleCasParticulier : null
}

/** Paramètres que le professeur peut inclure ou non (cases du panneau) — `[]` si le générateur n'en
 * propose pas. */
export function parametresAuChoix(generatorId: IdGenerateurPilote): { id: string; label: string }[] {
  const adaptateur = EVALUATION_ADAPTER_REGISTRY[generatorId]
  return adaptateur?.profilInstance && adaptateur.parametresAuChoix ? adaptateur.parametresAuChoix : []
}

/** `true` si toutes les questions de ce générateur exigent une calculatrice (avertissement du panneau
 * quand le professeur choisit « calculatrice interdite »). */
export function calculatriceIndispensable(generatorId: IdGenerateurPilote, variantesChoisies?: string[]): boolean {
  const valeur = EVALUATION_ADAPTER_REGISTRY[generatorId]?.calculatriceIndispensable
  if (Array.isArray(valeur)) return (variantesChoisies ?? []).some((v) => varianteExigeCalculatrice(generatorId, v))
  return !!valeur
}

/** `true` si CETTE variante exige toujours la calculatrice (`calculatriceIndispensable` donné sous
 * forme de liste de variantes). Décision de l'utilisateur : une telle variante est EXCLUE d'une
 * évaluation « calculatrice interdite » (case grisée dans le panneau, retirée des items). */
export function varianteExigeCalculatrice(generatorId: string, varianteId: string): boolean {
  const adaptateur = EVALUATION_ADAPTER_REGISTRY[generatorId]
  const valeur = adaptateur?.calculatriceIndispensable
  // Groupe « à verdict » : exclu seulement si TOUS ses membres exigent la calculatrice.
  return Array.isArray(valeur) && variantesDe(adaptateur, varianteId).every((v) => valeur.includes(v))
}

/** Symétrique de `varianteExigeCalculatrice` pour une évaluation « calculatrice autorisée » (décision de
 * l'utilisateur, 24/11/2026) : variante dont TOUTES les instances sont `calcul: 'exacte'` — exclue
 * (rangée grisée « se fait sans calculatrice », retirée des items). Détection : `tirageInstance.ts`. */
export { varianteToujoursExacte }

/** `true` si toutes les variantes proposées du générateur se font sans calculatrice. */
export function generateurToujoursExact(generatorId: IdGenerateurPilote, mode: 'evaluation' | 'exercice' = 'evaluation'): boolean {
  const catalogue = catalogueVariantesExercice(generatorId, mode)
  return catalogue.length > 0 && catalogue.every((v) => varianteToujoursExacte(generatorId, v.id))
}

/** Nom lisible d'un générateur (titre de son document, sans « — Évaluation »). */
export function nomGenerateur(generatorId: IdGenerateurPilote): string {
  const titre = EVALUATION_ADAPTER_REGISTRY[generatorId]?.titreDocument
  return titre ? titre.replace(/\s*—\s*Évaluation$/, '') : generatorId
}

/** Titre de l'exercice tel que le cours l'affiche (bloc `entrainement` de la section, cherché aussi
 * dans les blocs imbriqués), `null` si la section n'en a pas. */
function titreEntrainement(blocs: unknown, generatorId: string): string | null {
  if (!Array.isArray(blocs)) return null
  for (const bloc of blocs as Record<string, unknown>[]) {
    if (!bloc || typeof bloc !== 'object') continue
    if (bloc.kind === 'entrainement' && bloc.generatorId === generatorId && typeof bloc.title === 'string') return bloc.title
    for (const enfant of [bloc.blocks, bloc.items, bloc.steps]) {
      const trouve = titreEntrainement(enfant, generatorId)
      if (trouve) return trouve
    }
  }
  return null
}

/** Nom d'un générateur dans la page de conception, le même partout (retour de l'utilisateur : le code
 * « genN » n'apparaissait que dans les sections à plusieurs générateurs) : libellé explicite de
 * `GENERATEURS_EVALUATION_PILOTE` s'il existe, sinon titre de l'exercice dans le cours, sinon titre
 * du document ; toujours suivi du code du générateur. Jamais imprimé sur les feuilles. */
export function libelleGenerateurPanneau(section: ChapterSection, generatorId: string): string {
  const config = GENERATEURS_EVALUATION_PILOTE.find((g) => g.sectionId === section.id && g.generatorId === generatorId)
  const explicite = config?.label.replace(/\s*\([^()]*\)\s*$/, '').trim()
  const base = explicite || titreEntrainement(section.blocks, generatorId) || nomGenerateur(generatorId as IdGenerateurPilote)
  return base === generatorId ? generatorId : `${base} (${generatorId})`
}

/** Rangées de variantes du panneau. En ÉVALUATION, chaque groupe « à verdict »
 * (`groupesVerdict` de l'adaptateur) remplace ses membres par UNE rangée (décision de l'utilisateur :
 * choisir « Δ < 0 », c'est donner le verdict) ; un membre déjà demandé (`clesActives`, plan enregistré
 * avant le regroupement) reste affiché. Feuille d'exercices : variantes séparées. */
export function catalogueVariantesExercice(generatorId: IdGenerateurPilote, mode: 'evaluation' | 'exercice' = 'exercice', clesActives: string[] = []): CatalogueVarianteEntree[] {
  const adaptateur = EVALUATION_ADAPTER_REGISTRY[generatorId]
  if (!adaptateur) return []
  if (adaptateur.catalogueVariantes && adaptateur.catalogueVariantes.length > 0) {
    // Une entrée `retiree` (variante retirée, gardée pour les indices des `?code=`) n'est jamais proposée.
    const catalogue = adaptateur.catalogueVariantes.filter((v) => !v.retiree)
    return mode === 'evaluation' ? catalogueAvecGroupes(catalogue, adaptateur.groupesVerdict, clesActives) : catalogue
  }
  return CATALOGUE_VARIANTE_PAR_DEFAUT
}

/** Fragment texte/latex — même forme que `FragmentConsigne` côté plateforme-maths
 * (`src/ui/formatEquationDroite.ts`), pour que les questions ouvertes envoyées dans le payload s'y
 * rendent en vrai KaTeX plutôt qu'en texte brut. */
export interface FragmentTexte {
  type: 'texte' | 'latex'
  valeur: string
}

export interface QuestionOuverte {
  enonce: FragmentTexte[]
  corrige: FragmentTexte[][]
  /** Identifiant stable dans sa section (« Formule » : `id` de la banque `lib/questionsFormules/`,
   * le texte de l'ancienne formule quand la question la reprend ; « Formule + démonstration » : le
   * titre du bloc) — sert au choix explicite des questions par le professeur
   * (`LigneSelection.choix`). Jamais envoyé dans le payload. */
  id?: string
  /** Titre lisible pour le sélecteur du panneau (RichText), et énoncé source (RichText). */
  titre?: string
  apercu?: string
  /** Points de CETTE question quand le professeur l'a choisie et lui a donné son propre barème
   * (`LigneSelection.pointsParChoix`) — sinon les points de la ligne. */
  points?: number
}

/** Découpe la mini-syntaxe `RichText` (`$latex$`, `**gras**`, voir `.claude/rules/
 * content-authoring.md`) en fragments texte/latex distincts — chaque segment `$...$` devient un
 * fragment `latex` (rendu KaTeX côté plateforme-maths), au lieu de laisser les signes `$` et le code
 * LaTeX brut s'afficher littéralement sur la copie imprimée. Le gras n'a pas d'équivalent dans
 * `FragmentTexte` et est donc aplati (délimiteurs retirés, texte conservé). */
function parseRichText(texte: string): FragmentTexte[] {
  // Correspondances des exemples clés (`\htmlClass{m1}{…}`, option élève à l'écran seulement) : retirées
  // ici, le papier et le Word ne les connaissent pas (KaTeX sans `trust` les écrirait en rouge).
  const sansGras = texteSansLiens(texte).replace(/\*\*(.*?)\*\*/g, '$1').replace(/\\htmlClass\{m[1-3]\}/g, '')
  const morceaux = sansGras.split(/\$([^$]+)\$/g)
  const fragments: FragmentTexte[] = []
  morceaux.forEach((valeur, i) => {
    if (valeur === '') return
    fragments.push({ type: i % 2 === 1 ? 'latex' : 'texte', valeur })
  })
  return fragments.length > 0 ? fragments : [{ type: 'texte', valeur: '' }]
}

function extraireParagraphes(blocks: Block[]): FragmentTexte[][] {
  return blocks.filter((b): b is Extract<Block, { kind: 'para' }> => b.kind === 'para').map((b) => parseRichText(b.text))
}

/**
 * Phrasé soigné des questions « formules/démonstrations » du chapitre pilote — un simple label de
 * bloc recopié tel quel (ex. « Exemple résolu — décomposition de f ») n'est pas une consigne, juste
 * un titre. Chaque section a ici un énoncé écrit à la main par position (0-indexée, dans l'ordre
 * des blocs `exemple`/`exempleLibre` de la section), à la forme impérative attendue d'un énoncé
 * d'évaluation (« Démontre que… », « Démontre la relation suivante : … », etc.). Chaque futur
 * chapitre ajouté demandera sa propre liste, construite au cas par cas — une section absente de
 * cette table (ou un index sans entrée) retombe sur le label brut, voir `deriveQuestionsOuvertes`.
 */
/** Énoncé APPARIÉ PAR CLÉ à son bloc d'exemple (robuste à l'ajout/au déplacement d'un bloc dans la
 * section, contrairement à l'appariement par position) : `cle` doit apparaître dans le `label`
 * (`exempleLibre`) ou le `badge` (`exemple`) du bloc — ou, pour un bloc sans titre, dans le texte de
 * ses deux premiers paragraphes. Comparaison sensible à la casse, espaces normalisés. Une entrée
 * texte simple reste appariée par position (ancien format, encore utilisé par les autres chapitres). */
export interface EnonceDemonstrationCle {
  cle: string
  enonce: string
}

type EntreeEnonceDemonstration = string | undefined | EnonceDemonstrationCle

const ENONCES_DEMONSTRATION: Record<string, Record<string, EntreeEnonceDemonstration[]>> = {
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est un morceau du
  // label du bloc d'exemple du cours (`src/content/chapters/6e-6h/fonctions-reciproques-cyclometriques.ts`).
  // Énoncés de démonstration sans méthode ; les deux démonstrations de arccos′ ont le même énoncé.
  'fonctions-reciproques-cyclometriques': {
  // Redécoupage du 17/12/2026 : anciens points `reciproques` (→ 4 points) et `cyclometriques` (→ 3 points), énoncés
  // rangés au point où leur bloc est allé ; énoncés nouveaux pour les exemples tirés du manuel.
  'definir-reciproque': [
    { cle: 'si f est injective, sa relation réciproque est une fonction', enonce: "Démontre que si $f$ est injective, sa relation réciproque est une fonction." },
    { cle: 'la réciproque de f⁻¹ est f', enonce: "Soit $f$ injective. Démontre que $f^{-1}$ est injective, que $(f^{-1})^{-1} = f$, et que, pour $g$ injective, $g = f^{-1} \\iff f = g^{-1}$." },
    { cle: 'injective, surjective ou bijective', enonce: "Pour $f(x) = \\dfrac{5}{x-1}$ et $g(x) = x^2$, dis si la fonction est injective, sur quel ensemble elle est surjective, et entre quels ensembles $f$ est une bijection." },
  ],
  'trouver-reciproque': [
    { cle: 'décomposition de f', enonce: "Détermine l'expression de $f^{-1}$ pour $f(x) = \\dfrac{5}{x-1}$, en décomposant $f$ en une chaîne d'opérations élémentaires puis en la défaisant dans l'ordre inverse." },
    { cle: 'Exemple résolu — permutation', enonce: "Retrouve $f^{-1}$ pour $f(x) = \\dfrac{5}{x-1}$ par la méthode de la permutation (échanger $x$ et $y$, puis isoler $y$)." },
    { cle: 'tracer le graphe de f⁻¹', enonce: "Trace le graphe de la réciproque de $f(x) = \\dfrac{5}{x-1}$ à partir de quelques points du graphe de $f$ et de ses asymptotes, puis contrôle avec l'expression de $f^{-1}$." },
    { cle: 'des degrés Celsius aux degrés Fahrenheit', enonce: "Une température de $c$ degrés Celsius vaut $f(c) = \\dfrac{9}{5}c + 32$ degrés Fahrenheit. Détermine $f^{-1}$, puis la température qui a la même valeur dans les deux échelles." },
  ],
  'restreindre-domaine': [
    { cle: 'retour sur y = x²', enonce: "Explique pourquoi $f : \\mathbb{R} \\to \\mathbb{R} : x \\mapsto x^2$ n'a pas de relation réciproque fonctionnelle, et détermine la réciproque de sa restriction à $\\mathbb{R}^+$." },
    { cle: "restreindre un trinôme pour l'inverser", enonce: "Pour $f(x) = x^2 - 4x + 1$, détermine une restriction de $f$ qui admet une réciproque, puis l'expression, le domaine et l'image de cette réciproque." },
    { cle: 'une balle lancée', enonce: "La hauteur d'une balle, en mètres, vaut $h(t) = 20t - 5t^2$ pour $t \\in [0\\,;4]$ secondes. Choisis une restriction de $h$ qui admet une réciproque, détermine l'instant où la balle monte à une hauteur $x$ donnée, puis les instants où elle est à 15 m." },
  ],
  'deriver-reciproque': [
    { cle: 'dérivée de la racine cubique', enonce: "Pour $f(x) = x^3$, calcule $(\\sqrt[3]{x})'$ à l'aide du théorème de la dérivée d'une réciproque." },
    { cle: 'vérification croisée', enonce: "Pour $f(x) = \\dfrac{5}{x-1}$ et $f^{-1}(x) = 1 + \\dfrac{5}{x}$, calcule $(f^{-1})'(-5)$ de deux façons différentes, et vérifie que les deux méthodes concordent." },
    { cle: "nombre dérivé d'une réciproque sans connaître son expression", enonce: "Soit $f(x) = x^3 + x$. Justifie que $f$ admet une réciproque dérivable en $2$, puis calcule $(f^{-1})'(2)$." },
  ],
  'definir-arcfonctions': [
    { cle: 'la touche sin⁻¹', enonce: "Résous $\\sin(x) = 0{,}75$ en radians. Quelle solution donne la touche $\\sin^{-1}$ de la calculatrice, et comment trouve-t-on toutes les autres ?" },
  ],
  'proprietes-arcfonctions': [
    { cle: 'arcsin est impaire', enonce: 'Démontre que arcsin est une fonction impaire.' },
    { cle: 'arccos(x) + arccos(−x) = π', enonce: "Démontre que, pour tout $x \\in [-1;1]$, $\\arccos(x) + \\arccos(-x) = \\pi$." },
    { cle: 'arctan est impaire', enonce: 'Démontre que arctan est une fonction impaire.' },
  ],
  'composer-arcfonctions': [
    { cle: 'arcsin(sin θ) = θ exactement', enonce: "Démontre que, pour tout réel $\\theta$, $\\arcsin(\\sin\\theta) = \\theta \\iff \\theta \\in [-\\pi/2 ; \\pi/2]$." },
    { cle: "ramener l'angle dans l'image", enonce: "Calcule, si elles existent : $\\arcsin\\left(\\sin \\dfrac{5\\pi}{6}\\right)$, $\\arccos\\left(\\cos\\left(-\\dfrac{\\pi}{3}\\right)\\right)$, $\\arctan\\left(\\tan \\dfrac{3\\pi}{4}\\right)$ et $\\arcsin\\left(\\tan \\dfrac{\\pi}{3}\\right)$." },
    { cle: 'cos(arcsin x) = √(1 − x²) et sin(arccos x)', enonce: "Démontre que, pour tout $x \\in [-1;1]$, $\\cos(\\arcsin x) = \\sqrt{1-x^2}$ et $\\sin(\\arccos x) = \\sqrt{1-x^2}$, puis déduis-en $\\tan(\\arcsin x)$ et $\\tan(\\arccos x)$." },
    { cle: 'cos(arctan x) = 1 / √(1 + x²)', enonce: "Démontre que, pour tout réel $x$, $\\cos(\\arctan x) = \\dfrac{1}{\\sqrt{1+x^2}}$, puis déduis-en $\\sin(\\arctan x)$." },
    { cle: "fonction trigonométrique d'une arcfonction", enonce: "Calcule $\\cos\\left(\\arcsin \\dfrac{3}{5}\\right)$, $\\tan\\left(\\arccos\\left(-\\dfrac{1}{2}\\right)\\right)$ et $\\sin(\\arctan 2)$, puis exprime $\\cos(\\arcsin 3x)$ en fonction de $x$." },
  ],
  equations: [
    { cle: 'arcsin(u) + arccos(u) = π⁄2', enonce: "Démontre que, pour tout $u \\in [-1;1]$, $\\arcsin(u) + \\arccos(u) = \\pi/2$." },
    { cle: 'la même arcfonction des deux côtés', enonce: "Résous l'équation $\\arcsin(2x-1) = \\arcsin(x)$." },
    { cle: 'quand la CE rejette une solution', enonce: "Résous l'équation $\\arccos(x^2-1) = \\arccos(1-x)$." },
    { cle: "avec arctan, aucune condition d'existence", enonce: "Résous l'équation $\\arctan(x^2 - 2) = \\arctan(x)$." },
    { cle: 'une arcfonction égale à un angle', enonce: "Résous les équations $\\arccos(2x-1) = \\dfrac{2\\pi}{3}$, $\\arcsin(x^2-1) = -\\dfrac{\\pi}{6}$, $\\arctan(3x+1) = \\dfrac{\\pi}{2}$ et $\\arccos(x+1) = -\\dfrac{\\pi}{4}$." },
    { cle: 'une solution parasite', enonce: "Résous l'équation $\\arcsin(4x) = \\arccos(3x)$." },
    { cle: 'appliquer sin sans perdre de solution', enonce: "Résous l'équation $\\arctan(x) = \\arcsin\\left(\\dfrac{x}{\\sqrt{2}}\\right)$." },
  ],
  derivees: [
    { cle: 'dérivée de arcsin', enonce: "Démontre que $\\arcsin'(x) = \\dfrac{1}{\\sqrt{1-x^2}}$ pour tout $x \\in \\; ]-1;1[$." },
    { cle: "dérivée de arccos par l'identité complémentaire", enonce: "Démontre que $\\arccos'(x) = -\\dfrac{1}{\\sqrt{1-x^2}}$ pour tout $x \\in \\; ]-1;1[$." },
    { cle: 'dérivée de arccos par la méthode directe', enonce: "Démontre que $\\arccos'(x) = -\\dfrac{1}{\\sqrt{1-x^2}}$ pour tout $x \\in \\; ]-1;1[$." },
    { cle: 'dérivée de arctan', enonce: "Démontre que $\\arctan'(x) = \\dfrac{1}{1+x^2}$ pour tout réel $x$." },
    { cle: 'dérivable ni en 1, ni en −1', enonce: "Démontre que arcsin n'est dérivable ni en $1$, ni en $-1$." },
    { cle: 'Exemple résolu — dérivée composée', enonce: "Calcule la dérivée de $\\arcsin(2x-1)$ et précise où elle est valable." },
    { cle: 'arctan(3x) et arccos(x²)', enonce: "Calcule les dérivées de $\\arctan(3x)$ et de $\\arccos(x^2)$, en précisant où elles sont valables." },
    { cle: 'arctan(x) + arctan(1⁄x) = π⁄2', enonce: "Démontre que, pour tout $x > 0$, $\\arctan(x) + \\arctan\\left(\\dfrac{1}{x}\\right) = \\dfrac{\\pi}{2}$." },
    { cle: "la meilleure distance pour regarder l'écran", enonce: "Un écran est accroché entre les hauteurs $1$ et $4$ au-dessus des yeux d'un spectateur, placé à la distance $x > 0$ du mur. Il le voit sous l'angle $\\theta(x) = \\arctan\\left(\\dfrac{4}{x}\\right) - \\arctan\\left(\\dfrac{1}{x}\\right)$. Détermine la distance qui rend cet angle maximal." },
  ],
  graphiques: [
    { cle: 'lire f(x) = π⁄2 + 2·arcsin(x − 1)', enonce: "Pour $f(x) = \\dfrac{\\pi}{2} + 2\\arcsin(x-1)$, détermine le domaine, l'image, le sens de variation, les extremums, la parité et l'ordonnée à l'origine." },
    { cle: 'lire g(x) = π⁄2 − 2·arctan(x + 1)', enonce: "Pour $g(x) = \\dfrac{\\pi}{2} - 2\\arctan(x+1)$, détermine le domaine, l'image, le sens de variation, les asymptotes et l'ordonnée à l'origine, puis dis si $g$ est impaire." },
  ],
  etude: [
    { cle: 'étude de g(x) = arctan(x) − x⁄2', enonce: "Étudie complètement la fonction $g(x) = \\arctan(x) - \\dfrac{x}{2}$ : domaine, parité, limites et asymptotes, sens de variation et extremums." },
    { cle: 'étude de f(x) = x·arctan(x)', enonce: "Étudie complètement la fonction $f(x) = x\\arctan(x)$ : domaine, parité, limites et asymptotes, sens de variation et extremum." },
  ],
  },
  // 6e (4h) — Fonctions exponentielles et logarithmes (`src/content/chapters/6e-4h/fonctions-exponentielles-logarithmes/`).
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est un morceau du label du bloc d'exemple.
  // Démonstrations = celles du manuel 4h (produit, puissance, quotient, changement de base, (aˣ)′, (logₐ x)′).
  'fonctions-exponentielles-logarithmes': {
  reciproque: [
    { cle: 'la réciproque de 5 ⁄ (x − 1)', enonce: "Détermine l'expression de la réciproque de la fonction $f$ définie par $f(x) = \\dfrac{5}{x-1}$, puis vérifie-la sur une valeur." },
    { cle: 'la réciproque de x² n’est pas une fonction', enonce: "Détermine la réciproque de la fonction $f$ définie par $f(x) = x^2$ et explique pourquoi elle n'est pas une fonction." },
  ],
  injective: [
    { cle: 'le cube et la racine cubique', enonce: "Justifie que $f : \\mathbb{R} \\to \\mathbb{R} : x \\mapsto x^3$ admet une fonction réciproque, puis donne cette réciproque." },
    { cle: 'restreindre le carré pour l’inverser', enonce: "Donne la réciproque de $x \\mapsto x^2$ restreinte à $\\mathbb{R}^+$, puis celle de $x \\mapsto x^2$ restreinte à $\\mathbb{R}^-$, en précisant à chaque fois l'ensemble de départ et l'ensemble d'arrivée." },
  ],
  'croissance-exponentielle': [
    { cle: 'des bactéries qui doublent toutes les demi-heures', enonce: "Une culture compte 200 bactéries au départ ; leur nombre double toutes les demi-heures. Écris le nombre de bactéries $f(x)$ après $x$ heures, puis calcule $f(1{,}5)$." },
    { cle: 'les abonnés d’une chaîne vidéo', enonce: "Une chaîne compte $1\\,200$, $1\\,500$, $1\\,870$, $2\\,350$ et $2\\,930$ abonnés aux mois 0 à 4. Le modèle est-il linéaire ou exponentiel ? Donne son expression et estime le nombre d'abonnés au mois 6." },
  ],
  exponentielle: [
    { cle: 'calculer des puissances sans calculatrice', enonce: "Calcule sans calculatrice : $8^{\\frac{2}{3}}$, $27^{-\\frac{1}{3}}$, $2^{1{,}5} \\cdot 2^{0{,}5}$, $\\left(5^{\\sqrt{2}}\\right)^{\\sqrt{2}}$ et $4^{0{,}5} \\cdot 9^{0{,}5}$." },
  ],
  'graphique-exponentielle': [
    { cle: 'le graphique de 2ˣ⁻¹ + 3', enonce: "À partir du graphique de $y = 2^x$, construis celui de $y = 2^{x-1} + 3$. Donne son domaine, son image, son asymptote et ses limites en $-\\infty$ et en $+\\infty$." },
  ],
  logarithme: [
    { cle: 'calculer un logarithme sans calculatrice', enonce: "Calcule sans calculatrice : $\\log_2 8$, $\\log_5 \\dfrac{1}{25}$, $\\log_4 2$ et $\\log_{\\frac{1}{3}} 9$." },
    { cle: 'passer d’une écriture à l’autre', enonce: "Détermine $r$ tel que $\\log r = \\dfrac{1}{2}$, puis $x$ tel que $\\ln x = 3$, puis $x$ tel que $10^x = 7$. Que valent $\\ln 1$, $\\ln e$ et $\\log 1\\,000$ ?" },
  ],
  'graphique-logarithme': [
    { cle: 'domaine et graphique de log₃(x − 1)', enonce: "Donne le domaine, la racine et l'asymptote de $f(x) = \\log_3(x - 1)$, puis compare son graphique à celui de $g(x) = \\log_3 x - 1$." },
  ],
  proprietes: [
    { cle: 'logarithme d’un produit', enonce: "Démontre que, pour $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$ et $x, y > 0$, $\\log_a(x \\cdot y) = \\log_a x + \\log_a y$." },
    { cle: 'logarithme d’une puissance', enonce: "Démontre que, pour $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$, $x > 0$ et $r$ réel, $\\log_a x^r = r \\cdot \\log_a x$." },
    { cle: 'logarithme d’un quotient', enonce: "Démontre que, pour $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$ et $x, y > 0$, $\\log_a \\dfrac{x}{y} = \\log_a x - \\log_a y$." },
    { cle: 'utiliser les trois règles', enonce: "Sachant que $\\log 2 \\approx 0{,}301$ et $\\log 5 \\approx 0{,}699$, calcule sans calculatrice $\\log 500$ et $\\log 32$, puis exprime $\\ln \\dfrac{e^2}{5}$ à l'aide de $\\ln 5$." },
    { cle: 'Démonstration — changement de base', enonce: "Démontre que, pour $a, b \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$ et $x > 0$, $\\log_a x = \\dfrac{\\log_b x}{\\log_b a}$." },
    { cle: 'un logarithme à la calculatrice', enonce: "Calcule à la calculatrice, à $10^{-4}$ près : $\\log_2 10$ et $\\log_3 50$. Calcule aussi $\\log_5 0{,}2$ et explique le résultat." },
  ],
  equations: [
    { cle: 'mettre une puissance en évidence', enonce: "Résous l'équation $2^{x+2} + 2^{x+1} = 24$." },
    { cle: 'même base e', enonce: "Résous l'équation $e^{2x-1} - \\dfrac{1}{e^3} = 0$." },
    { cle: 'substitution t = eˣ', enonce: "Résous l'équation $e^{2x} + 2e^x - 8 = 0$." },
    { cle: 'isoler la puissance, puis prendre ln', enonce: "Résous l'équation $5e^{2-x} + 3 = 18$." },
    { cle: 'deux bases différentes', enonce: "Résous l'équation $2^{x+1} = 3^{x-1}$." },
    { cle: 'l’inconnue dans la base', enonce: "Résous l'équation $\\log_x 9 = 2$." },
    { cle: 'regrouper, puis vérifier la condition d’existence', enonce: "Résous l'équation $\\ln x + \\ln(x - 2) = \\ln 3$." },
    { cle: 'une propriété d’abord, puis le second degré', enonce: "Résous l'équation $2\\ln 2 + \\ln(x^2 - 1) = \\ln(6x)$." },
  ],
  problemes: [
    { cle: 'combien d’années pour doubler', enonce: "On place $1\\,000$ € à intérêts composés, au taux de 2,5 % par an. Au bout de combien d'années le capital aura-t-il doublé ?" },
    { cle: 'une voiture qui perd de la valeur', enonce: "Une voiture neuve coûte $24\\,000$ € et perd 15 % de sa valeur chaque année. Que vaut-elle après 10 ans ? Au cours de quelle année passe-t-elle sous $6\\,000$ € ?" },
    { cle: 'demi-vie du césium 137', enonce: "Un élément radioactif suit $N(t) = N_0 \\cdot e^{-\\lambda t}$. Montre que sa demi-vie vaut $\\dfrac{\\ln 2}{\\lambda}$. Le césium 137 a une demi-vie de 30 ans : au bout de combien de temps 99 % des atomes auront-ils disparu ?" },
  ],
  derivees: [
    { cle: 'Démonstration — dérivée de aˣ', enonce: "En admettant que $(e^x)' = e^x$, démontre que, pour $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$, $(a^x)' = a^x \\cdot \\ln a$." },
    { cle: 'dériver des exponentielles', enonce: "Calcule les dérivées de $e^{3x^2+1}$, de $5^{2x-1}$ et de $x \\cdot e^x$." },
    { cle: 'Démonstration — dérivée de logₐ x', enonce: "En admettant que $(\\ln x)' = \\dfrac{1}{x}$, démontre que, pour $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$ et $x > 0$, $(\\log_a x)' = \\dfrac{1}{x \\cdot \\ln a}$." },
    { cle: 'dériver des logarithmes', enonce: "Calcule les dérivées de $\\ln(x^2 + 3)$, de $\\log(4x - 1)$ et de $\\dfrac{\\ln x}{x}$, en précisant où elles sont valables." },
    { cle: 'tangente et sens de variation', enonce: "Donne la tangente à la courbe de $\\ln x$ au point $(1\\,;0)$, puis au point $(e\\,;1)$. Étudie ensuite le sens de variation de $f(x) = x\\ln x - x$ sur $]0\\,;+\\infty[$." },
  ],
  hospital: [
    { cle: 'une forme 0 ⁄ 0', enonce: "Calcule $\\lim\\limits_{x \\to 2} \\dfrac{x^3 - 3x - 2}{x^2 - 4}$ et $\\lim\\limits_{x \\to 1} \\dfrac{\\ln x}{x - 1}$." },
    { cle: 'une forme ∞ ⁄ ∞, deux fois', enonce: "Calcule $\\lim\\limits_{x \\to +\\infty} \\dfrac{e^x}{x^2}$." },
    { cle: 'une forme 0 · ∞ réécrite en quotient', enonce: "Calcule $\\lim\\limits_{x \\to 0^+} x\\ln x$." },
  ],
  echelles: [
    { cle: 'lire une échelle logarithmique', enonce: "Sur une échelle logarithmique de base 10, quel nombre est placé à 3,2 unités de l'origine ? À quelle distance de l'origine faut-il placer $40\\,000$ ?" },
    { cle: 'deux entreprises, même taux de croissance', enonce: "Deux chiffres d'affaires de $40\\,000$ € et de $900\\,000$ € augmentent chacun de 12 % par an. Explique pourquoi leurs graphiques sont deux droites parallèles dans un repère semi-logarithmique." },
    { cle: 'linéariser des données', enonce: "Des mesures annuelles valent $65$ ; $84{,}5$ ; $109{,}9$ ; $142{,}8$ et $185{,}6$ pour $x = 1$ à $5$. En calculant $z = \\ln y$, montre qu'elles suivent un modèle exponentiel et donne ce modèle." },
  ],
  inequations: [
    { cle: 'inéquation exponentielle, base plus grande que 1', enonce: "Résous l'inéquation $2^{x^2 - 3} \\leq 2$." },
    { cle: 'base entre 0 et 1 : le sens s’inverse', enonce: "Résous les inéquations $0{,}5^{3x} \\geq 0{,}5^6$ et $\\left(\\dfrac{1}{3}\\right)^x < 5$." },
    { cle: 'Exemple résolu — inéquation logarithmique', enonce: "Résous l'inéquation $\\log_2(x - 3) \\leq 3$." },
    { cle: 'base 1 ⁄ 2 et condition d’existence', enonce: "Résous l'inéquation $\\log_{\\frac{1}{2}}(2x - 1) > -2$." },
  ],
  },
  // 6e (4h) — Intégrales et primitives (`src/content/chapters/6e-4h/integrales-primitives/`).
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est un morceau du label du bloc d'exemple.
  // Démonstrations = celles du manuel 4h (∫ = F(b) − F(a), indépendance de la primitive, composées, par parties).
  'integrales-primitives': {
  'integrale-definie': [
    { cle: 'encadrer une distance à partir de vitesses', enonce: "La vitesse d'une voiture, relevée toutes les 5 secondes, vaut 0, 10, 17, 22 puis 25 m/s (de $t = 0$ à $t = 20$ s) et augmente sans cesse. Encadre la distance parcourue pendant ces 20 secondes." },
    { cle: 'encadrer l’aire sous y = x² entre 1 et 2', enonce: "En découpant $[1\\,;2]$ en 4 sous-intervalles de même longueur, encadre l'aire sous la courbe $y = x^2$ entre $x = 1$ et $x = 2$ par les rectangles inférieurs et supérieurs." },
  ],
  approximation: [
    { cle: 'quatre méthodes pour l’aire sous y = x²', enonce: "Avec 4 sous-intervalles, calcule une valeur approchée de $\\int_1^2 x^2\\,dx$ par la méthode du point milieu, puis par la méthode des trapèzes." },
    { cle: 'la distance de freinage d’un train', enonce: "Un train freine ; sa vitesse vaut $v(t) = 18 - 0{,}5t^2$ (en m/s) jusqu'à l'arrêt. Estime la distance parcourue avant l'arrêt par la méthode des trapèzes, avec des intervalles d'une seconde." },
  ],
  proprietes: [
    { cle: 'calculer avec les propriétés', enonce: "On sait que $\\int_0^3 f(x)\\,dx = 5$ et $\\int_3^7 f(x)\\,dx = -2$. Calcule $\\int_0^7 f(x)\\,dx$, $\\int_7^3 f(x)\\,dx$ et $\\int_0^3 \\big(2f(x) + 1\\big)\\,dx$." },
    { cle: 'une intégrale qui n’est pas une aire', enonce: "Sans primitive, calcule $\\int_1^6 (-x + 4)\\,dx$ à l'aide de figures simples, puis l'aire de la surface comprise entre la droite $y = -x + 4$, l'axe des abscisses et les droites $x = 1$ et $x = 6$. Compare." },
  ],
  primitive: [
    { cle: 'reconnaître une primitive', enonce: "Justifie que $x^3 - 2x + 7$ est une primitive de $3x^2 - 2$, que $\\ln(5x)$ est une primitive de $\\dfrac{1}{x}$ sur $]0\\,;+\\infty[$ et que $\\sin x$ est une primitive de $\\cos x$." },
    { cle: 'vérifier une primitive en dérivant', enonce: "Vérifie si $F$ est une primitive de $f$ : $F(x) = (2x^2 - 1)^3$ et $f(x) = 12x(2x^2 - 1)^2$ ; $F(x) = e^{-2x+3}$ et $f(x) = -2e^{-2x+3}$ ; $F(x) = \\dfrac{1}{2}\\sin(4x + 1)$ et $f(x) = \\cos(4x + 1)$." },
    { cle: 'trois primitives à choisir', enonce: "Détermine la primitive $F$ de $f$ qui vérifie la condition donnée : $f(x) = 4x - 3$ et $F(2) = 1$ ; $f(x) = \\dfrac{3}{x}$ sur $]0\\,;+\\infty[$ et $F(e) = 5$ ; $f(x) = 2\\cos x$ et $F\\!\\left(\\dfrac{\\pi}{2}\\right) = 0$." },
  ],
  'theoreme-fondamental': [
    { cle: 'Démonstration — une intégrale se calcule avec une primitive', enonce: "En admettant le théorème d'existence, démontre que si $F$ est une primitive de $f$ continue sur $[a\\,;b]$, alors $\\int_a^b f(t)\\,dt = F(b) - F(a)$." },
    { cle: 'Démonstration — le résultat ne dépend pas de la primitive choisie', enonce: "Démontre que le nombre $F(b) - F(a)$ ne dépend pas de la primitive $F$ de $f$ choisie." },
    { cle: 'calculer des intégrales définies', enonce: "Calcule $\\int_{-1}^{2} (3x^2 + 4x)\\,dx$, $\\int_0^{\\pi} \\sin x\\,dx$, $\\int_1^{e} \\dfrac{1}{x}\\,dx$ et $\\int_1^2 x^2\\,dx$." },
  ],
  'primitives-usuelles': [
    { cle: 'primitives de fonctions usuelles', enonce: "Calcule $\\int x\\sqrt{x}\\,dx$, $\\int \\left(3\\cos x - \\dfrac{5}{x}\\right)dx$, $\\int (2x + 1)(x - 3)\\,dx$ et $\\int \\dfrac{x^2 + 1}{x - 2}\\,dx$." },
    { cle: 'Démonstration — primitives des fonctions composées', enonce: "Soit $F$ une primitive de $f$. Démontre que $\\int f\\big(g(x)\\big) \\cdot g'(x)\\,dx = F\\big(g(x)\\big) + k$." },
    { cle: 'reconnaître la forme d’une composée', enonce: "Calcule $\\int 3x^2 \\cos(x^3)\\,dx$ et $\\int \\dfrac{2x + 3}{x^2 + 3x - 1}\\,dx$." },
    { cle: 'ajuster un facteur numérique', enonce: "Calcule, après ajustement numérique, $\\int \\dfrac{1}{(3x + 1)^2}\\,dx$ et $\\int x^2 e^{2x^3}\\,dx$." },
  ],
  methodes: [
    { cle: 'une substitution t = x² + 1', enonce: "Calcule $\\int 2x\\sqrt{x^2 + 1}\\,dx$ par substitution." },
    { cle: 'un changement de variable t = x − 2', enonce: "Calcule $\\int \\dfrac{x}{(x - 2)^2}\\,dx$ par un changement de variable." },
    { cle: 'Démonstration — formule de l’intégration par parties', enonce: "Démontre, à partir de la dérivée d'un produit, que $\\int f(x) \\cdot g'(x)\\,dx = f(x) \\cdot g(x) - \\int f'(x) \\cdot g(x)\\,dx$." },
    { cle: 'par parties pour x · sin x', enonce: "Calcule $\\int x\\sin x\\,dx$ par parties." },
    { cle: 'le facteur 1 caché dans ln x', enonce: "Calcule $\\int \\ln x\\,dx$ sur $]0\\,;+\\infty[$ par parties." },
    { cle: 'deux intégrations par parties qui se répondent', enonce: "Calcule $\\int e^x \\sin x\\,dx$." },
  ],
  'changement-bornes': [
    { cle: 'deux méthodes pour la même intégrale', enonce: "Calcule $\\int_1^{e^2} \\dfrac{\\ln x}{x}\\,dx$ de deux manières : en revenant à la variable $x$, puis en adaptant les bornes." },
    { cle: 'un changement de variable avec ses bornes', enonce: "Calcule $\\int_0^3 \\dfrac{x}{\\sqrt{x + 1}}\\,dx$ en posant $t = x + 1$." },
  ],
  'aire-courbe': [
    { cle: 'une courbe au-dessus de l’axe', enonce: "Calcule l'aire de la surface comprise entre la parabole $y = -x^2 + 6x - 5$ et l'axe $Ox$." },
    { cle: 'une courbe qui traverse l’axe', enonce: "Calcule l'aire de la surface comprise entre la courbe $y = x^2 - 1$, l'axe $Ox$ et les droites $x = 0$ et $x = 2$. Compare avec $\\int_0^2 (x^2 - 1)\\,dx$." },
  ],
  'aire-deux-courbes': [
    { cle: 'une parabole et une droite', enonce: "Calcule l'aire de la surface limitée par la parabole $y = 4 - x^2$ et la droite $y = x + 2$." },
    { cle: 'Archimède et les trois aires égales', enonce: "Vérifie que les courbes $y = x^2$ et $y = \\sqrt{x}$ partagent le carré de sommets $(0\\,;0)$, $(1\\,;0)$, $(1\\,;1)$ et $(0\\,;1)$ en trois parties de même aire." },
    { cle: 'deux courbes qui se croisent trois fois', enonce: "Calcule l'aire de la surface limitée par les courbes $y = x^3$ et $y = x$." },
  ],
  volumes: [
    { cle: 'retrouver le volume d’un cône', enonce: "Utilise le calcul intégral pour établir la formule du volume d'un cône droit de rayon $R$ et de hauteur $h$." },
    { cle: 'retrouver le volume d’une boule', enonce: "Utilise le calcul intégral pour établir la formule du volume d'une boule de rayon $R$." },
    { cle: 'un réservoir sphérique rempli en partie', enonce: "Un réservoir a la forme d'une boule de rayon 5 m. Calcule le volume d'eau qu'il contient quand l'eau monte jusqu'à 3 m du fond." },
    { cle: 'un paraboloïde dans son cylindre', enonce: "Compare le volume engendré par la rotation de $y = 2\\sqrt{x}$ sur $[0\\,;4]$ autour de $Ox$ et celui du cylindre de rayon 4 et de hauteur 4." },
  ],
  applications: [
    { cle: 'la valeur moyenne d’un stock', enonce: "Pendant 20 jours, le stock d'un magasin vaut $f(t) = \\dfrac{600}{t + 10}$ pièces au jour $t$. Calcule le stock moyen sur cette période." },
    { cle: 'une distance de freinage', enonce: "Une voiture freine ; sa vitesse vaut $v(t) = 20 - 4t$ (en m/s). Calcule la distance qu'elle parcourt avant de s'arrêter." },
    { cle: 'quelle décélération pour s’arrêter à temps', enonce: "Une moto roule à 15 m/s et doit pouvoir s'arrêter en 20 m au plus. Quelle décélération constante faut-il ?" },
    { cle: 'étirer un ressort', enonce: "Une force de 60 N allonge un ressort de 2 cm. Calcule le travail nécessaire pour faire passer son allongement de 3 cm à 7 cm." },
    { cle: 'du coût marginal au coût total', enonce: "Le coût marginal d'un produit vaut $C_m(q) = 3 - 0{,}002q$ et les frais fixes s'élèvent à 50 €. Détermine le coût total et le coût moyen de $q$ unités." },
    { cle: 'le surplus des consommateurs', enonce: "La demande d'un bien est modélisée par $f(x) = 8e^{-0{,}5x}$ (prix en euros, quantité en milliers d'unités) et le prix du marché vaut 2 €. Calcule la valeur exacte du surplus des consommateurs." },
  ],
  },
  // 6e (4h) — Géométrie analytique de l'espace (`src/content/chapters/6e-4h/analytique-espace/`).
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge ou le label du bloc d'exemple.
  // Démonstration = celle du manuel 4h (équation d'un plan par un point et un vecteur normal).
  'analytique-espace': {
  'vecteur-directeur': [
    { cle: 'quatre droites dans un parallélépipède', enonce: "$ABCDEFGH$ est un parallélépipède : $E$ est au-dessus de $A$, $F$ de $B$, $G$ de $C$ et $H$ de $D$. Sur quelle droite se trouve le point $P$ si : (1) $\\vec{AP} = k \\cdot \\vec{AB}$ ; (2) $\\vec{AP} = k \\cdot \\vec{BC}$ ; (3) $\\vec{AP} = \\vec{AE} + k \\cdot \\vec{AC}$ ; (4) $\\vec{AP} = \\vec{AB} + k \\cdot \\vec{BH}$ ?" },
    { cle: 'des points sur la diagonale [AG]', enonce: "Le point $P$ est sur la diagonale $[AG]$ d'un parallélépipède $ABCDEFGH$. Exprime $\\vec{AP}$ en fonction de $\\vec{AG}$. (a) $P$ est le milieu de $[AG]$. (b) $P$ est deux fois plus loin de $A$ que de $G$." },
    { cle: 'des plans et des droites particuliers', enonce: "Écris une équation de chaque plan. (a) Le plan parallèle à $xOy$, trois unités en dessous. (b) Le plan parallèle à $yOz$ qui passe par $(4\\,;-3\\,;2)$. (c) Le plan perpendiculaire à l'axe $Oz$ au point $(0\\,;0\\,;6)$. Écris des équations de chaque droite. (d) La droite parallèle à $Oz$ par $(1\\,;2\\,;3)$. (e) La droite perpendiculaire au plan $xOz$ par $(-1\\,;2\\,;4)$." },
  ],
  'equations-droite': [
    { cle: 'une diagonale dans un repère', enonce: "On place un repère sur les arêtes d'un pavé $OABCDEFG$ : $O$ est l'origine, $A(1\\,;0\\,;0)$, $C(0\\,;2\\,;0)$ et $D(0\\,;0\\,;3)$. Le point $P(x\\,;y\\,;z)$ vérifie $\\vec{AP} = k \\cdot \\vec{AG}$. Exprime $x$, $y$ et $z$ en fonction de $k$." },
    { cle: 'la droite par deux points', enonce: "Écris l'équation vectorielle, des équations paramétriques et des équations cartésiennes de la droite $AB$, avec $A(1\\,;2\\,;-3)$ et $B(0\\,;4\\,;5)$." },
    { cle: 'éliminer r : aucune composante nulle', enonce: "Trouve des équations cartésiennes de $d \\equiv \\begin{cases} x = 1 + 2r \\\\ y = -3r \\\\ z = 2 - r \\end{cases}$" },
    { cle: 'éliminer r : une composante nulle', enonce: "Trouve des équations cartésiennes de $d \\equiv \\begin{cases} x = 1 \\\\ y = 1 + 3r \\\\ z = 2 - r \\end{cases}$" },
    { cle: 'trois points d’une droite', enonce: "On donne $d \\equiv \\begin{cases} x = 1 + r \\\\ y = 1 - 2r \\\\ z = -3 + r \\end{cases}$. Calcule les coordonnées du point $A$ d'abscisse $-3$, du point $B$ d'ordonnée $5$ et du point $C$ de cote $0$." },
    { cle: 'un point est-il sur la droite ?', enonce: "On donne $d \\equiv \\begin{cases} x = 1 + r \\\\ y = 1 - 2r \\\\ z = -3 + r \\end{cases}$. Les points $M(2\\,;-1\\,;-2)$ et $N(3\\,;-3\\,;0)$ sont-ils sur $d$ ?" },
    { cle: 'une droite parallèle à une droite donnée', enonce: "Écris des équations cartésiennes de la droite qui passe par $A(1\\,;2\\,;-3)$ et qui est (a) parallèle à $d \\equiv \\dfrac{x - 1}{3} = \\dfrac{y + 2}{5} = z + 1$ ; (b) parallèle à l'axe $Ox$." },
  ],
  'equations-plan': [
    { cle: 'des plans dans un pavé', enonce: "$OABCDEFG$ est un pavé droit : $A$, $B$, $C$ sont au sol avec $O$, et $D$, $E$, $F$, $G$ sont au-dessus de $O$, $A$, $B$, $C$. Dans quel plan est le point $P$ si : (1) $\\vec{AP} = r\\,\\vec{AB} + s\\,\\vec{OA}$ ; (2) $\\vec{AP} = r\\,\\vec{AB} + s\\,\\vec{AE}$ ; (3) $\\vec{AP} = r\\,\\vec{AE} + s\\,\\vec{OC}$ ?" },
    { cle: 'un plan dans un repère', enonce: "On place un repère sur un pavé $OABCDEFG$ : $O$ est l'origine, $A(2\\,;0\\,;0)$, $C(0\\,;3\\,;0)$ et $D(0\\,;0\\,;4)$. Le point $P(x\\,;y\\,;z)$ vérifie $\\vec{AP} = r\\,\\vec{AG} + s\\,\\vec{AE}$. Trouve des équations paramétriques et une équation cartésienne de son plan." },
    { cle: 'les équations du plan par trois points', enonce: "On donne $A(1\\,;1\\,;-1)$, $B(2\\,;2\\,;0)$ et $C(2\\,;5\\,;2)$. Vérifie que ces points ne sont pas alignés, puis écris les équations du plan $ABC$." },
    { cle: 'des points d’un plan', enonce: "(a) On donne $\\alpha \\equiv 3x + 2y - 5z = -4$. Trouve le point $A$ d'abscisse $3$ et d'ordonnée $1$. Trouve le point $B$ d'ordonnée $4$ et de cote $1$, puis le point $C$ d'abscisse $-5$ et de cote $3$. (b) Donne un vecteur directeur du plan $\\beta \\equiv 2x - 3y + z = 1$." },
  ],
  'traces-plan': [
    { cle: 'les traces de 4x + 6y + 3z − 12 = 0', enonce: "Représente le plan $\\pi \\equiv 4x + 6y + 3z - 12 = 0$ par ses traces." },
    { cle: 'un plan parallèle à l’axe Oy', enonce: "Représente le plan $\\pi \\equiv 4x + 3z - 12 = 0$." },
    { cle: 'deux plans à représenter', enonce: "Trouve les points où les plans $\\alpha \\equiv x + y + z = 4$ et $\\beta \\equiv 3x + y + 2z = 6$ coupent les axes. Donne la trace de $\\beta$ sur le plan $xOy$." },
    { cle: 'un plan donné par ses points sur les axes', enonce: "Un plan $\\pi$ coupe les axes en $A(1\\,;0\\,;0)$, $B(0\\,;3\\,;0)$ et $C(0\\,;0\\,;-2)$. Vérifie que $x + \\dfrac{y}{3} - \\dfrac{z}{2} = 1$ est une équation de $\\pi$." },
  ],
  'vecteur-normal': [
    { cle: 'Démonstration — l’équation d’un plan par un point et un vecteur normal', enonce: "Dans un repère orthonormé, le plan $\\pi$ passe par $A(x_A\\,;y_A\\,;z_A)$ et a pour vecteur normal $\\vec{n}\\begin{pmatrix} a \\\\ b \\\\ c \\end{pmatrix}$. Démontre qu'une équation de $\\pi$ est $a(x - x_A) + b(y - y_A) + c(z - z_A) = 0$." },
    { cle: 'un vecteur normal et un point donnés', enonce: "Écris une équation cartésienne du plan $\\pi$ de vecteur normal $\\vec{n}\\begin{pmatrix} 1 \\\\ -2 \\\\ 3 \\end{pmatrix}$, qui comprend le point $A(1\\,;0\\,;-4)$." },
    { cle: 'le plan perpendiculaire à une droite', enonce: "On donne $A(1\\,;0\\,;3)$, $B(3\\,;-2\\,;4)$ et $C(4\\,;0\\,;10)$. Le plan $\\pi$ comprend $C$ et la droite $AB$ lui est perpendiculaire. Écris une équation de $\\pi$. Les points $D(6\\,;1\\,;8)$ et $E(4\\,;-3\\,;5)$ sont-ils dans $\\pi$ ?" },
    { cle: 'trois plans à écrire', enonce: "Écris une équation cartésienne de chaque plan. (a) Par $A(2\\,;-1\\,;-1)$, de vecteur normal $\\begin{pmatrix} 1 \\\\ 0 \\\\ 1 \\end{pmatrix}$. (b) Par $A(2\\,;-1\\,;3)$, perpendiculaire à la droite de vecteur directeur $\\begin{pmatrix} 3 \\\\ -1 \\\\ -4 \\end{pmatrix}$. (c) Par $A(1\\,;2\\,;-1)$, orthogonal à la droite $AB$, avec $B(3\\,;-4\\,;-2)$." },
  ],
  'droites-orthogonales': [
    { cle: 'les arêtes d’un pavé droit', enonce: "$ABCDEFGH$ est un pavé droit : $E$ est au-dessus de $A$, $F$ de $B$, $G$ de $C$ et $H$ de $D$. Quelles arêtes sont sur des droites perpendiculaires à $AB$ ? Lesquelles sur des droites orthogonales à $AB$ sans la couper ?" },
    { cle: 'trouver m pour des droites orthogonales', enonce: "Détermine $m$ pour que les droites $d_1 \\equiv \\dfrac{x + 2}{3} = \\dfrac{y}{2} = z + 1$ et $d_2 \\equiv \\dfrac{x - 2}{2} = y + 2 = \\dfrac{z}{m}$ soient orthogonales." },
    { cle: 'orthogonales, mais pas perpendiculaires', enonce: "Les droites $d_1 \\equiv \\begin{cases} x = 1 + 2r \\\\ y = -r \\\\ z = 3 + r \\end{cases}$ et $d_2 \\equiv \\begin{cases} x = s \\\\ y = 2 + s \\\\ z = -1 - s \\end{cases}$ sont-elles orthogonales ? Sont-elles perpendiculaires ?" },
  ],
  'parallelisme-orthogonalite': [
    { cle: 'trier huit plans', enonce: "Parmi $\\pi_1 \\equiv 2x - 3y + 5z = 7$, $\\pi_2 \\equiv -3x - y + 2z = 1$, $\\pi_3 \\equiv x - y - z = 2$, $\\pi_4 \\equiv x - 2z = 5$, $\\pi_5 \\equiv 2x - 5y + z = 3$, $\\pi_6 \\equiv 3x + y - 2z = 8$, $\\pi_7 \\equiv 2x - 4z + 3 = 0$ et $\\pi_8 \\equiv x + 2z = -3$, lesquels sont parallèles ? perpendiculaires ?" },
    { cle: 'une droite parallèle à un plan', enonce: "Vérifie que la droite $d \\equiv \\begin{cases} x = -2 + 3r \\\\ y = 1 - 4r \\\\ z = -5 + 4r \\end{cases}$ est parallèle au plan $\\pi \\equiv 4x - 3y - 6z - 5 = 0$. Est-elle dans le plan ?" },
    { cle: 'deux plans parallèles : trouver m', enonce: "Quelle valeur faut-il donner à $m$ pour que les plans $\\pi_1 \\equiv mx + (m + 6)y + 2z - 1 = 0$ et $\\pi_2 \\equiv 3x + my - 2z + 5 = 0$ soient parallèles ?" },
    { cle: 'deux plans perpendiculaires : trouver m', enonce: "Détermine $m$ pour que les plans $\\pi_1 \\equiv x + my - z + 5 = 0$ et $\\pi_2 \\equiv 2mx - y + 2z = 0$ soient perpendiculaires." },
    { cle: 'un plan parallèle à un plan donné', enonce: "Écris une équation cartésienne du plan qui passe par $A(1\\,;-1\\,;-2)$ et qui est parallèle au plan $\\pi \\equiv 2x - 3y + 5z = 1$." },
    { cle: 'parallélisme et orthogonalité : vrai ou faux ?', enonce: "Vrai ou faux ? (a) Deux droites sont parallèles si elles ont un même vecteur directeur. (b) Deux plans sont parallèles si un vecteur directeur de l'un est un vecteur directeur de l'autre. (c) Deux droites parallèles à un même plan sont parallèles. (d) Une droite est perpendiculaire à un plan si un de ses vecteurs directeurs est un vecteur normal au plan." },
  ],
  'intersection-deux-plans': [
    { cle: 'la droite commune à deux plans', enonce: "Écris des équations paramétriques de la droite d'intersection des plans $\\alpha \\equiv 2x + y - z - 3 = 0$ et $\\beta \\equiv x + y + z - 1 = 0$." },
    { cle: 'un plan du repère et un autre plan', enonce: "Écris des équations paramétriques et cartésiennes de la droite d'intersection du plan $xOy$ et du plan $\\pi \\equiv 3x - 2y + z = 1$." },
    { cle: 'une droite incluse dans un plan', enonce: "Vérifie que la droite $d \\equiv \\begin{cases} 5x - 3y + 2z - 5 = 0 \\\\ 2x - y - z - 1 = 0 \\end{cases}$ est incluse dans le plan $\\pi \\equiv 4x - 3y + 7z - 7 = 0$." },
    { cle: 'le point de percée de la droite AB', enonce: "Détermine le point de percée de la droite $AB$, avec $A(-2\\,;1\\,;2)$ et $B(0\\,;3\\,;2)$, dans le plan $\\pi \\equiv 2x - y + 3z - 2 = 0$." },
    { cle: 'les points de percée dans les plans du repère', enonce: "Détermine les points de percée de la droite $d \\equiv \\begin{cases} 2x + y - z = 3 \\\\ x + y + z = -1 \\end{cases}$ dans les trois plans du repère." },
    { cle: 'sécantes ou gauches ?', enonce: "(a) $d_1 \\equiv x - 1 = \\dfrac{y - 1}{2} = \\dfrac{z - 1}{3}$ et $d_2 \\equiv \\dfrac{x - 2}{2} = y - 3 = \\dfrac{z - 4}{4}$. (b) $d_1 \\equiv \\begin{cases} x = 3 + r \\\\ y = r \\\\ z = 1 + 3r \\end{cases}$ et $d_2 \\equiv x - 4 = \\dfrac{y + 1}{6} = 4 - z$." },
    { cle: 'deux droites parallèles', enonce: "Quelle est la position des droites $d_1 \\equiv \\begin{cases} x = 3 + 2r \\\\ y = -1 + r \\\\ z = 1 - r \\end{cases}$ et $d_2 \\equiv \\begin{cases} x = -1 + 4s \\\\ y = 2s \\\\ z = 4 - 2s \\end{cases}$ ?" },
  ],
  'trois-plans': [
    { cle: 'lire la position sur les équations', enonce: "Quelle est la position des trois plans ? (a) $\\alpha \\equiv x + y + z = 1$, $\\beta \\equiv 2x + 2y + 2z = 5$ et $\\gamma \\equiv x - y = 0$. (b) $\\alpha \\equiv x + y + z = 1$, $\\beta \\equiv 2x + 2y + 2z = 2$ et $\\gamma \\equiv 3x + 3y + 3z = 6$." },
  ],
  'methode-gauss': [
    { cle: 'les trois transformations élémentaires', enonce: "Applique chaque transformation élémentaire à la matrice $\\left(\\begin{array}{ccc|c} 1 & -1 & 1 & 7 \\\\ 1 & 1 & -1 & 1 \\\\ -1 & 1 & 1 & 3 \\end{array}\\right)$." },
    { cle: 'Gauss pas à pas', enonce: "Résous $\\begin{cases} x + y + z = 6 \\\\ 2x - y + 3z = 8 \\\\ 2x - 2y + z = -5 \\end{cases}$ par la méthode de Gauss." },
    { cle: 'Gauss avec des coefficients plus grands', enonce: "Résous $\\begin{cases} 2x + 3y + 4z = 53 \\\\ 3x + 5y - 4z = 2 \\\\ 4x + 7y - 2z = 31 \\end{cases}$ par la méthode de Gauss." },
    { cle: 'Gauss avec une solution en fractions', enonce: "Résous $\\begin{cases} x - y + 2z = 1 \\\\ x + 12y + z = 5 \\\\ 3x - 12y + 8z = 1 \\end{cases}$ par la méthode de Gauss." },
  ],
  'interpretation-solutions': [
    { cle: 'une solution unique : un point', enonce: "Résous $\\begin{cases} x + y + z = 0 \\\\ 2x - 2y + z = -5 \\\\ 3x + y + 2z = 1 \\end{cases}$ et interprète la solution." },
    { cle: 'une ligne de zéros : une droite', enonce: "En résolvant un système par la méthode de Gauss, on obtient la matrice échelonnée $\\left(\\begin{array}{ccc|c} 1 & 3 & 2 & 6 \\\\ 0 & 3 & -4 & -1 \\\\ 0 & 0 & 0 & 0 \\end{array}\\right)$. Que peut-on dire de l'intersection des trois plans ?" },
    { cle: 'simplement indéterminé, après une permutation', enonce: "Résous $\\begin{cases} 7x + 4y + 7z + 1 = 0 \\\\ 2x - y - z + 2 = 0 \\\\ x + 2y + 3z - 1 = 0 \\end{cases}$ et interprète les solutions." },
    { cle: 'une droite commune, autre exemple', enonce: "Résous $\\begin{cases} x - 2y + 3z = 3 \\\\ 2x + 3y - 2z = 6 \\\\ 4x - y + 4z = 12 \\end{cases}$ et interprète les solutions." },
    { cle: 'impossible : trois droites parallèles', enonce: "Résous $\\begin{cases} x + y + z = 2 \\\\ x - y + z = 0 \\\\ 2x + 2z = 5 \\end{cases}$ et interprète." },
    { cle: 'doublement indéterminé : un seul plan', enonce: "Résous $\\begin{cases} x - 2y + z = 1 \\\\ 2x - 4y + 2z = 2 \\\\ -3x + 6y - 3z = -3 \\end{cases}$ et interprète." },
  ],
  problemes: [
    { cle: 'des jeunes qui nettoient un ruisseau', enonce: "Vingt-six jeunes nettoient les bords d'un ruisseau, en trois équipes. Chaque jeune de la première équipe travaille 8 heures et ramène 3 sacs. Dans la deuxième : 10 heures et 4 sacs. Dans la troisième : 4 heures et 2 sacs. Chaque heure est payée 2 €. On a payé 344 € et récolté 72 sacs. Combien de jeunes compte chaque équipe ?" },
    { cle: 'le prix des places d’un match', enonce: "Un groupe de supporters compte 3 abonnés, 2 étudiants et 5 personnes au tarif général. Au premier match, tout le groupe paie 133 €. Au deuxième, un abonné et un étudiant sont absents : le groupe paie 110 €. Au troisième, tous sont là, mais un étudiant a oublié sa carte et paie le tarif général : 137 €. Quel est le prix de chaque place ?" },
    { cle: 'trois âges à retrouver', enonce: "Mon âge et celui de mon père font ensemble 56 ans. Mon père et mon grand-père ont ensemble 100 ans. Mon âge et celui de mon grand-père font 80 ans. Quel est l'âge de chacun ?" },
    { cle: 'la section d’un cube par un plan', enonce: "Le cube $OABCDEFG$ a des arêtes de longueur $3$ : $A(3\\,;0\\,;0)$, $C(0\\,;3\\,;0)$, $D(0\\,;0\\,;3)$. On place $P$, $Q$, $R$ tels que $\\vec{AP} = \\dfrac{2}{3}\\vec{AB}$, $\\vec{FQ} = \\dfrac{2}{3}\\vec{FG}$ et $\\vec{DR} = \\dfrac{1}{3}\\vec{DG}$. Écris une équation du plan $PQR$ et trouve ses points d'intersection avec les arêtes du cube." },
    { cle: 'un tétraèdre régulier dans un cube', enonce: "On donne $A(3\\,;0\\,;3)$, $B(3\\,;3\\,;0)$ et $C(0\\,;3\\,;3)$. Avec l'origine $O$, ils forment un tétraèdre. Est-il régulier ? Écris une équation du plan $ABC$. Calcule la distance de $O$ au plan $ABC$." },
  ],
  },
  // 6e (4h) — Calcul vectoriel dans l'espace (`src/content/chapters/6e-4h/calcul-vectoriel-espace/`).
  // 6e (4h) « Analyse combinatoire » (slug `combinatoire`, 14/12/2026). Appariement PAR CLÉ (build strict :
  // `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge ou le label du bloc d'exemple. Démonstrations = celles du manuel 4h.
  combinatoire: {
  groupements: [
    { cle: 'décrire le code de l’immeuble', enonce: "Un code d'accès est formé de trois lettres différentes choisies parmi A, B, C, D et E. Décris ce groupement (tous les éléments ou une partie, ordre, répétition), puis compte les codes possibles." },
    { cle: 'nombres de cinq chiffres tous différents', enonce: "Combien de nombres de cinq chiffres tous différents peut-on écrire ? Utilise le procédé des petites cases." },
    { cle: 'se terminer par 9, commencer par 12', enonce: "Parmi les nombres de cinq chiffres tous différents, combien se terminent par 9 ? Combien commencent par 12 ?" },
    { cle: 'Exemple — contenir le chiffre 5, en passant par le contraire', enonce: "Parmi les $27\\,216$ nombres de cinq chiffres tous différents, combien contiennent le chiffre 5 ? Passe par le contraire." },
    { cle: 'skis alpins ou skis de randonnée', enonce: "Un magasin vend des skis alpins (12 marques, 3 modèles et 10 tailles par marque) et des skis de randonnée (14 marques, 5 modèles et 13 tailles par marque). Combien de paires de skis différentes a-t-il ?" },
  ],
  arrangements: [
    { cle: 'nombres de quatre chiffres différents avec 1, 2, 5, 7, 8 et 9', enonce: "Combien de nombres de quatre chiffres tous différents peut-on écrire avec les chiffres 1, 2, 5, 7, 8 et 9 ?" },
    { cle: 'un podium de 3 coureurs parmi 8', enonce: "Huit coureurs prennent le départ d'une course. Combien de podiums (1er, 2e, 3e) sont possibles ?" },
    { cle: 'les mêmes chiffres, répétition permise', enonce: "Avec les chiffres 1, 2, 5, 7, 8 et 9, combien de nombres de quatre chiffres peut-on écrire si un chiffre peut se répéter ?" },
    { cle: 'des mots de deux lettres', enonce: "On compte 6 voyelles (a, e, i, o, u, y) et 20 consonnes. Combien de « mots » de 2 lettres ? De 2 lettres différentes ? Commençant par une consonne et finissant par une voyelle ? Dont la 1re lettre est b, c ou d et la 2e a, e, i ou o ?" },
  ],
  permutations: [
    { cle: 'mots de quatre lettres avec A, E, M et R', enonce: "Combien de « mots » de quatre lettres différentes, avec ou sans sens, peut-on écrire avec les lettres A, E, M et R ?" },
    { cle: 'Démonstration — (n + 1)! = (n + 1) · n!', enonce: "Démontre que $(n+1)! = (n+1) \\cdot n!$." },
    { cle: 'Démonstration — Aₙᵖ = n! ÷ (n − p)!', enonce: "Démontre que $A_n^p = \\dfrac{n!}{(n-p)!}$." },
    { cle: 'Démonstration — (n + 1)! ÷ (n − 1)! = n² + n', enonce: "Démontre que $\\dfrac{(n+1)!}{(n-1)!} = n^2 + n$." },
    { cle: 'calculer des quotients de factorielles', enonce: "Calcule $\\dfrac{70!}{69!}$, $\\dfrac{9!}{6!}$, $\\dfrac{15!}{11!}$ et $\\dfrac{7!}{10!}$ sans calculer les factorielles en entier." },
    { cle: 'ranger treize livres', enonce: "De combien de façons peut-on ranger sur une étagère 6 livres de français, 3 de mathématique et 4 de sciences, tous différents ? Et si les livres d'une même matière doivent rester ensemble ?" },
    { cle: 'six personnes autour d’une table ronde', enonce: "Benoît et ses 5 amis s'assoient autour d'une table ronde ; seules les places des uns par rapport aux autres comptent. Combien de dispositions sont possibles ?" },
  ],
  'permutations-repetitions': [
    { cle: 'les anagrammes du mot INTERPRETE', enonce: "Combien d'anagrammes a le mot INTERPRETE ?" },
    { cle: 'Démonstration — pourquoi diviser 10! par 2! · 3! · 2!', enonce: "Justifie que le nombre de mots formés avec les lettres de INTERPRETE est $\\dfrac{10!}{2!\\,3!\\,2!}$." },
    { cle: 'les prénoms KARIM, ANNE, YVETTE et CLEMENCE', enonce: "Combien d'anagrammes ont les prénoms KARIM, ANNE, YVETTE et CLEMENCE ?" },
    { cle: 'distribuer neuf cadeaux à quatre enfants', enonce: "On distribue 9 cadeaux différents à 4 enfants : le plus jeune en reçoit 3, chacun des trois autres en reçoit 2. De combien de façons ?" },
    { cle: 'les lettres b, c, d groupées', enonce: "On écrit des mots de 5 lettres avec a, b, c, d et e, chacune une fois. Combien ont b, c et d côte à côte dans l'ordre alphabétique ? Et côte à côte dans n'importe quel ordre ?" },
  ],
  combinaisons: [
    { cle: 'Démonstration — Cₙᵖ = Aₙᵖ ÷ Pₚ, en regroupant les listes', enonce: "Justifie que $C_n^p = \\dfrac{A_n^p}{P_p} = \\dfrac{n!}{p!\\,(n-p)!}$ en regroupant les listes ordonnées qui donnent le même groupe." },
    { cle: 'des équipes de trois parmi dix personnes', enonce: "Combien d'équipes de trois personnes peut-on former avec un groupe de dix personnes ?" },
    { cle: 'choisir 7 éléments parmi 30', enonce: "Combien de combinaisons simples de 7 éléments choisis parmi 30 ?" },
    { cle: 'les diagonales d’un polygone convexe', enonce: "Combien de diagonales a un polygone convexe à $n$ côtés ? Donne le résultat pour 4, 5, 7, 9, 10 et 103 côtés." },
    { cle: 'tirer trois cartes d’un jeu de 32', enonce: "On tire 3 cartes d'un jeu de 32 cartes. Combien de tirages différents ? Combien avec 3 carreaux ? Combien avec 1 as et 2 rois ?" },
    { cle: 'une main de 13 cartes avec les 4 as', enonce: "Combien de mains de 13 cartes dans un jeu de 52 cartes ? Combien contiennent les 4 as ? Combien contiennent les 4 as, les 4 rois et les 4 dames ?" },
    { cle: 'inviter six amis parmi dix', enonce: "Benoît invite 6 amis parmi ses 10 amis. Combien de choix s'il ne peut pas inviter ensemble deux amis qui ne s'entendent pas ? Combien si, à la place, deux amis forment un couple qu'il ne peut pas séparer ?" },
    { cle: 'une délégation avec au moins une fille', enonce: "Une classe compte 8 garçons et 6 filles. Combien de délégations de 3 élèves comptent au moins une fille ?" },
  ],
  'reconnaitre-groupement': [
    { cle: 'Exemple — reconnaître douze groupements', enonce: "Pour chaque situation, donne le type de groupement et le nombre de possibilités : un nombre de 3 chiffres différents avec 5 chiffres non nuls donnés ; une main de 8 cartes d'un jeu de 32 ; un mot de 3 lettres ; un code bancaire de 4 chiffres différents ; un président, un secrétaire et un trésorier parmi 34." },
    { cle: 'une équipe de football de onze joueurs', enonce: "De combien de façons 11 élèves forment-ils une équipe de football où chacun a un poste précis ? Et s'il y a 14 élèves ? Et avec 14 élèves sans donner de poste ?" },
    { cle: 'des plaques d’immatriculation', enonce: "Combien de plaques peut-on fabriquer avec 2 lettres suivies de 3 chiffres ? Et avec 2 lettres différentes, sans O ni I, suivies de 3 chiffres différents ?" },
    { cle: 'les pièces d’un jeu de dominos', enonce: "Chaque domino porte deux nombres de 0 à 6 et chaque pièce est unique. Justifie que le jeu compte 28 pièces." },
    { cle: 'deux dés pareils ou de couleurs différentes', enonce: "On lance deux dés et on note la paire de nombres obtenue. Combien de résultats si les dés sont discernables ? S'ils sont identiques ?" },
    { cle: 'les pièces du jeu de Triominos', enonce: "Une pièce de Triominos est un triangle dont les trois coins portent un nombre de 0 à 5 ; chaque pièce est unique, et trois nombres différents se lisent en croissant dans le sens des aiguilles d'une montre. Combien de pièces compte le jeu ?" },
    { cle: 'des colliers et des bracelets assortis', enonce: "6 perles de couleurs différentes sont enfilées en ligne sur un collier qu'on ne retourne pas. Pour chaque collier, on veut un bracelet fermé avec les perles dans le même ordre. Combien de colliers ? Faut-il fabriquer chaque bracelet en 6 exemplaires ?" },
  ],
  probabilites: [
    { cle: 'ouvrir la porte au hasard', enonce: "Un code est formé de 3 lettres différentes parmi A, B, C, D, E. On tape 3 lettres différentes au hasard : quelle est la probabilité que la porte s'ouvre ? Et pour un code de 4 chiffres différents suivis d'une lettre parmi A et B ?" },
    { cle: 'des ampoules défectueuses', enonce: "Une boîte contient 15 ampoules, dont 4 défectueuses ; on en prend 3 au hasard. Calcule la probabilité que les 3 soient défectueuses, qu'exactement 2 le soient, qu'aucune ne le soit, qu'au moins une le soit." },
    { cle: 'emprunter trois calculatrices', enonce: "4 calculatrices défectueuses sont mélangées à 20 qui marchent. Un élève en emprunte 3. Quelle est la probabilité qu'aucune ne soit défectueuse ?" },
    { cle: 'trois boules sans remise, puis avec remise', enonce: "Une urne contient 5 boules blanches, 2 rouges et 9 noires. On tire 3 boules l'une après l'autre, sans remise. Probabilité qu'elles soient de trois couleurs différentes ? De la même couleur ? Mêmes questions avec remise." },
    { cle: 'quatre jetons de lettres posés en ligne', enonce: "Un sac contient 26 jetons, un par lettre (6 voyelles avec le y, 20 consonnes). On tire 4 jetons l'un après l'autre et on les pose de gauche à droite. Probabilité d'obtenir 4 consonnes ? Le mot MARE ?" },
    { cle: 'cinq chansons dans un ordre au hasard', enonce: "Un lecteur joue 5 chansons dans un ordre au hasard. Combien d'ordres possibles ? Probabilité de commencer par la chanson 3 ? De commencer par la 2 et de finir par la 4 ?" },
    { cle: 'quatre fiches tirées à l’examen', enonce: "Un élève tire 4 fiches parmi 60 ; il n'a étudié que 20 sujets. Probabilité qu'il connaisse les quatre fiches ? Aucune ? Exactement trois ?" },
    { cle: 'gagner au Lotto', enonce: "Au Lotto, on coche 6 numéros parmi 45 ; au tirage sortent 6 numéros puis un complémentaire. Avec une grille, probabilité de gagner le gros lot ? Le rang 2 (5 des 6 numéros et le complémentaire) ?" },
    { cle: 'une machine à sous à trois roues', enonce: "Une machine à sous a 3 roues de 8 fruits différents. Combien d'affichages ? Probabilité que les trois roues montrent le même fruit ?" },
    { cle: 'Exemple — des mains de poker dans un jeu de 32 cartes', enonce: "On reçoit 5 cartes d'un jeu de 32. Combien de mains contiennent un carré ? Un brelan ? Deux paires ? Une seule paire ? Quelle est la probabilité de recevoir un carré ?" },
    { cle: 'somme 9 ou somme 10 avec trois dés', enonce: "Avec trois dés, les sommes 9 et 10 s'écrivent chacune de 6 façons. Explique pourquoi la somme 10 sort pourtant plus souvent." },
  ],
  'triangle-pascal': [
    { cle: 'développer (a + b)⁷ avec le triangle', enonce: "Sachant que $(a+b)^6 = a^6 + 6a^5b + 15a^4b^2 + 20a^3b^3 + 15a^2b^4 + 6ab^5 + b^6$, écris le développement de $(a+b)^7$ et compare ses coefficients aux nombres $C_7^p$." },
    { cle: 'Démonstration — Cₙ⁰ = Cₙⁿ = 1', enonce: "Démontre que $C_n^0 = C_n^n = 1$." },
    { cle: 'Démonstration — la relation de Pascal', enonce: "Démontre la relation de Pascal : $C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$." },
    { cle: 'Démonstration — Cₙᵖ = Cₙⁿ⁻ᵖ', enonce: "Démontre que $C_n^p = C_n^{n-p}$." },
    { cle: 'des droites, des poignées de main et des équipes', enonce: "Combien de droites passent par deux de $n$ points (jamais trois alignés), pour $n$ = 3, 4, 5, 6, 7, 10 ? Combien de poignées de main dans un groupe de 8 ? Combien d'équipes de 3 parmi 3, 4, 5, 6 personnes ? Où lit-on ces nombres dans le triangle de Pascal ?" },
    { cle: 'les chemins vers chaque boîte', enonce: "Une planche de Galton a 6 rangées d'écrous et 7 boîtes A à G. Combien de chemins une bille peut-elle suivre ? Combien mènent à chaque boîte ?" },
    { cle: 'dix mille billes sur la planche', enonce: "On verse $10\\,000$ billes sur la planche de Galton à 6 rangées. Combien de billes environ arrivent dans la boîte C ? Un forain donne-t-il la même valeur à chaque boîte ?" },
  ],
  },
  // 6e (4h) « Variables aléatoires et lois de probabilités » (slug `lois-probabilite`, 15/12/2026). Appariement PAR CLÉ
  // (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge ou le label du bloc d'exemple. Démonstrations =
  // celles du manuel 4h (E et V de la loi uniforme discrète, E et V de la loi uniforme continue, E(T) = 0 et V(T) = 1).
  'lois-probabilite': {
  'variable-discrete': [
    { cle: 'des points selon la couleur de la boule', enonce: "Une urne contient 20 boules : 10 rouges, 6 blanches et 4 bleues. On tire une boule au hasard ; une rouge rapporte 1 point, une blanche 2 points, une bleue 3 points. Écris la loi de probabilité du nombre de points $X$." },
    { cle: 'les points d’une carte tirée d’un jeu de 32', enonce: "On tire une carte d'un jeu de 32 cartes : une carte de 7 à 10 vaut 0 point, un valet 1, une dame 2, un roi 3 et un as 5. Écris la loi du nombre de points $X$, dessine son diagramme en bâtons, puis calcule la probabilité de gagner moins de 2 points." },
    { cle: 'le nombre de « face » en trois lancers', enonce: "On lance trois fois une pièce bien équilibrée. Écris la loi de probabilité du nombre $X$ de « face » obtenus." },
    { cle: 'la fonction de répartition des points d’une carte', enonce: "Pour le nombre de points $X$ d'une carte tirée d'un jeu de 32 cartes (0 de 7 à 10, 1 valet, 2 dame, 3 roi, 5 as), calcule $F(2)$, puis toutes les valeurs de la fonction de répartition $F$, et dessine son graphique." },
    { cle: 'retrouver une loi à partir de trois renseignements', enonce: "$X$ prend les valeurs 4, 5, 6 et 7, avec $P(X > 6) = \\dfrac{2}{5}$, $P(X < 6) = \\dfrac{1}{5}$ et $P(X = 4) = P(X = 5)$. Détermine la loi de $X$, puis $F(5)$ et $F(6)$." },
    { cle: 'la file d’attente à la caisse', enonce: "Le nombre $X$ de personnes devant toi à une caisse vaut 1, 2, …, 7 avec les probabilités $0{,}08$ ; $0{,}15$ ; $0{,}22$ ; $0{,}20$ ; $0{,}17$ ; $0{,}12$ ; $0{,}06$. Calcule $P(X \\geq 4)$ et $P(X \\leq 4)$. Ces deux événements sont-ils contraires ?" },
  ],
  'esperance-variance': [
    { cle: 'l’espérance des points d’une carte', enonce: "On tire une carte d'un jeu de 32 cartes : 0 point de 7 à 10, 1 pour un valet, 2 pour une dame, 3 pour un roi, 5 pour un as. Calcule l'espérance du nombre de points et dis ce qu'elle représente." },
    { cle: 'la variance des points d’une carte', enonce: "Pour le nombre de points $X$ d'une carte tirée d'un jeu de 32 cartes ($E(X) = 1{,}375$), calcule la variance et l'écart-type de $X$." },
    { cle: 'E(X), V(X) et σ(X) d’une loi à cinq valeurs', enonce: "$X$ prend les valeurs 2, 3, 4, 5 et 6 avec les probabilités $0{,}15$ ; $0{,}25$ ; $0{,}30$ ; $0{,}20$ ; $0{,}10$. Vérifie que c'est une loi de probabilité, puis calcule $E(X)$, $V(X)$ et $\\sigma(X)$." },
    { cle: 'espérance et écart-type de la loi retrouvée', enonce: "$X$ vaut 4, 5, 6 ou 7 avec les probabilités $0{,}1$ ; $0{,}1$ ; $0{,}4$ ; $0{,}4$. Calcule $E(X)$, $V(X)$ et $\\sigma(X)$." },
    { cle: 'gagner ou perdre la valeur du dé', enonce: "On lance un dé équilibré. Si le résultat est un nombre premier, le joueur gagne ce nombre d'euros ; sinon, il perd ce nombre d'euros. Ce jeu est-il équitable ?" },
    { cle: 'ce jeu est-il favorable ?', enonce: "Le gain d'un joueur vaut $-2$ € avec la probabilité $0{,}4$, $3$ € avec la probabilité $0{,}35$ et $5$ € avec la probabilité $0{,}25$. Ce jeu est-il favorable, équitable ou défavorable ?" },
    { cle: 'combien payer pour que le jeu soit équitable ?', enonce: "On lance trois pièces équilibrées. On reçoit 1 € pour trois « face », $0{,}50$ € pour deux, $0{,}30$ € pour un et $0{,}20$ € pour aucun. Combien faut-il payer pour jouer, si le jeu doit être équitable ?" },
    { cle: 'une urne et trois gains', enonce: "Une urne contient 5 boules vertes, 3 rouges et 2 bleues. Une bleue fait gagner 10 €, une rouge 5 €, une verte fait perdre 1 €. Écris la loi du gain et calcule son espérance." },
    { cle: 'un séjour avec option : la recette attendue', enonce: "Un séjour coûte 250 € en train ou 170 € en bus ; l'option « visites » coûte 60 € de plus. 40 % des clients prennent le train, dont 10 % des clients avec l'option ; la moitié des clients en bus prend l'option. Quelle recette l'agence peut-elle espérer pour 80 clients ?" },
  ],
  'loi-uniforme-discrete': [
    { cle: 'une urne de sept boules numérotées', enonce: "On tire une boule au hasard parmi sept boules numérotées de 1 à 7. Écris la loi du numéro $X$, puis calcule $E(X)$, $V(X)$ et $\\sigma(X)$." },
    { cle: 'Démonstration — E(X) = (n + 1) ÷ 2', enonce: "$X$ suit la loi uniforme sur $\\{1\\,;2\\,;\\ldots\\,;n\\}$. Démontre que $E(X) = \\dfrac{n+1}{2}$." },
    { cle: 'Démonstration — V(X) = (n² − 1) ÷ 12', enonce: "$X$ suit la loi uniforme sur $\\{1\\,;2\\,;\\ldots\\,;n\\}$. Sachant que $1^2 + 2^2 + \\cdots + n^2 = \\dfrac{n(n+1)(2n+1)}{6}$, démontre que $V(X) = \\dfrac{n^2-1}{12}$." },
    { cle: 'un dé, puis une urne de 25 boules', enonce: "On lance un dé équilibré ; $X$ est le résultat. On tire une boule parmi 25 boules numérotées de 1 à 25 ; $Y$ est son numéro. Quelle loi suivent $X$ et $Y$ ? Calcule leurs espérances et leurs variances." },
  ],
  'loi-binomiale': [
    { cle: 'répondre au hasard à un questionnaire', enonce: "Un questionnaire a 5 questions à 4 réponses, dont une seule est correcte. Un candidat répond au hasard. Quelle est la probabilité qu'il ait exactement 3 bonnes réponses ? Qu'il en ait moins de 4 ?" },
    { cle: 'tirer quatre fois une boule, avec remise', enonce: "Une urne contient 5 boules rouges et 3 blanches. On tire 4 fois une boule, en la remettant chaque fois. Écris la loi du nombre $X$ de boules blanches et dessine son diagramme en bâtons." },
    { cle: 'espérance et écart-type des boules blanches', enonce: "$X \\sim \\mathcal{B}(4\\,;0{,}375)$ compte les boules blanches tirées. Calcule $E(X)$, $V(X)$ et $\\sigma(X)$, et dis ce que signifie $E(X)$." },
    { cle: 'un caractère transmis aux enfants', enonce: "Un caractère se transmet à chaque enfant avec la probabilité $0{,}58$, indépendamment. Une famille a 5 enfants. Calcule la probabilité que le caractère soit présent chez les 5 enfants, chez exactement 2, chez au moins 3, puis l'espérance du nombre d'enfants qui l'ont." },
    { cle: 'deux et deux, ou trois et un ?', enonce: "Dans une famille de quatre enfants, est-il plus probable d'avoir deux filles et deux garçons, ou trois enfants du même sexe et un de l'autre ? On suppose qu'une fille et un garçon ont la même chance." },
    { cle: 'combien de tentatives au basket ?', enonce: "Un joueur réussit un tir 7 fois sur 10, ses tirs étant indépendants. Quelle est la probabilité qu'il réussisse au moins un panier en 5 tentatives ? Combien de tentatives faut-il, au minimum, pour que cette probabilité dépasse $0{,}95$ ?" },
  ],
  'variable-continue': [
    { cle: 'où s’arrête la flèche de la roue ?', enonce: "La flèche d'une roue graduée de 0 à 12 s'arrête au hasard. Quelle est la probabilité qu'elle s'arrête entre 1 et 2 ? Entre 10 et 12 ? Entre 5 et 8 ? Entre $1{,}5$ et $6{,}25$ ? Exactement sur $2{,}576$ ?" },
    { cle: 'vérifier une densité, puis calculer avec elle', enonce: "On donne $f(x) = \\dfrac{x}{9} + \\dfrac{1}{6}$ sur $[0\\,;3]$ et $f(x) = 0$ ailleurs. Justifie que $f$ est une densité de probabilité, puis calcule $P(1 \\leq X \\leq 2)$, la fonction de répartition sur $[0\\,;3]$, $E(X)$ et $V(X)$." },
  ],
  'discrete-ou-continue': [
    { cle: 'classer six variables aléatoires', enonce: "Dis si chaque variable est discrète ou continue, et avec quel outil on calcule une probabilité : le nombre d'appels en une heure, le temps d'attente à un guichet, le nombre de « pile » en 10 lancers, la masse d'une pomme, une note entière sur 20, le point d'arrêt de la flèche d'une roue." },
  ],
  'loi-uniforme-continue': [
    { cle: 'Démonstration — E(X) = (a + b) ÷ 2 et V(X) = (b − a)² ÷ 12', enonce: "$X$ a une densité constante $k$ sur $[a\\,;b]$ et nulle ailleurs. Détermine $k$, puis démontre que $E(X) = \\dfrac{a+b}{2}$ et $V(X) = \\dfrac{(b-a)^2}{12}$." },
    { cle: 'une densité constante sur [−1 ; 4]', enonce: "$X$ a pour densité $f(x) = k$ sur $[-1\\,;4]$ et $0$ ailleurs. Détermine $k$, $E(X)$, $V(X)$ et la fonction de répartition sur $[-1\\,;4]$." },
    { cle: 'attendre un bus qui passe toutes les 20 minutes', enonce: "Un bus passe toutes les 20 minutes et tu arrives au hasard : ton temps d'attente suit la loi uniforme sur $[0\\,;20]$. Calcule la probabilité d'attendre au plus 5 minutes, plus de 12 minutes, puis $E(X)$ et $\\sigma(X)$." },
    { cle: 'un intervalle qui déborde de [a ; b]', enonce: "Un train arrive au hasard entre 7 h 10 et 7 h 30 ; $X$, le nombre de minutes après 7 h, suit la loi uniforme sur $[10\\,;30]$. Calcule $P(X \\leq 15)$, puis la probabilité qu'il arrive entre 7 h 20 et 7 h 40." },
    { cle: 'la durée d’un trajet', enonce: "La durée d'un trajet, en heures, suit la loi uniforme sur $[0\\,;1]$. Quelle est la probabilité qu'elle soit comprise entre 15 et 30 minutes ?" },
  ],
  'loi-normale': [
    { cle: 'X ∼ 𝒩(50 ; 10), hors de [30 ; 70]', enonce: "Les scores à un test suivent la loi $\\mathcal{N}(50\\,;10)$. Estime la part des candidats dont le score est hors de $[30\\,;70]$, puis la part de ceux qui dépassent 70." },
    { cle: 'lire μ et σ sur une figure', enonce: "Le nombre de globules rouges suit une loi normale ; $68{,}3\\,\\%$ des personnes ont entre $4{,}3$ et $5{,}5$ millions par mm³. Les normes vont de $3{,}7$ à $6{,}1$. Combien de personnes sur $100\\,000$ sont hors normes ?" },
    { cle: 'des pièces de 20 mm', enonce: "La longueur des pièces d'une machine suit une loi normale ; $95{,}4\\,\\%$ mesurent entre $19{,}6$ et $20{,}4$ mm. Une pièce est refusée si sa longueur sort de $[19{,}4\\,;20{,}6]$. Quelle part des pièces est refusée ?" },
  ],
  'calculer-loi-normale': [
    { cle: 'Démonstration — E(T) = 0 et V(T) = 1', enonce: "$X$ suit la loi $\\mathcal{N}(\\mu\\,;\\sigma)$ et $T = \\dfrac{X - \\mu}{\\sigma}$. À l'aide des propriétés $E(X + k) = E(X) + k$, $V(kX) = k^2V(X)$ et $V(X + k) = V(X)$, démontre que $E(T) = 0$ et $V(T) = 1$." },
    { cle: 'X ∼ 𝒩(50 ; 10) : P(X ≤ 65), P(X ≥ 65), P(X ≤ 35)', enonce: "Les scores à un test suivent la loi $\\mathcal{N}(50\\,;10)$. Calcule la probabilité d'obtenir au plus 65 points, au moins 65 points, puis au plus 35 points." },
    { cle: 'une loi normale de paramètres 12 et 4', enonce: "$X$ suit la loi $\\mathcal{N}(12\\,;4)$. Calcule $P(X \\leq 9)$, $P(X \\geq 17)$ et $P(9 \\leq X \\leq 14)$." },
    { cle: 'les températures d’un mois d’été', enonce: "En juillet, la température maximale du jour suit une loi normale de moyenne 22 °C et d'écart-type 3 °C. Quelle est la probabilité qu'elle soit comprise entre 22 °C et 27 °C ? Qu'elle dépasse 28 °C ?" },
    { cle: 'l’effectif attendu dans une école', enonce: "La taille des 1 200 élèves d'une école suit la loi $\\mathcal{N}(170\\,;8)$, en cm. Combien d'élèves mesurent plus de 180 cm, environ ?" },
    { cle: 'la taille de jeunes de 18 ans', enonce: "La taille de jeunes de 18 ans suit une loi normale de moyenne $1{,}72$ m et d'écart-type $0{,}12$ m. Quelle est la probabilité qu'un jeune mesure moins de $1{,}55$ m ? Entre $1{,}65$ et $1{,}80$ m ? Plus de 2 m ?" },
    { cle: 't tel que Φ(t) = 0,95, puis le seuil des 5 % meilleurs', enonce: "Détermine $t$ tel que $\\Phi(t) = 0{,}95$. Les scores à un test suivent la loi $\\mathcal{N}(50\\,;10)$ : à partir de quel score fait-on partie des 5 % meilleurs ?" },
    { cle: 'les notes d’un concours', enonce: "Les notes d'un concours suivent la loi $\\mathcal{N}(72\\,;15)$. Les 20 % les mieux classés sont admis d'office : quelle note faut-il au minimum ? Les 15 % les moins bien classés sont exclus : en dessous de quelle note ?" },
    { cle: 'une pièce est-elle conforme ?', enonce: "La longueur des pièces d'une machine suit la loi $\\mathcal{N}(20\\,;0{,}2)$, en mm. Une pièce est correcte si sa longueur est comprise entre $19{,}5$ et $20{,}5$ mm. Quelle est la probabilité qu'une pièce soit refusée ?" },
  ],
  'suit-loi-normale': [
    { cle: 'les sachets de sucre suivent-ils une loi normale ?', enonce: "On a pesé 1 000 sachets de sucre : moyenne $\\approx 50{,}02$ dg, écart-type $\\approx 3{,}21$ dg, classe la plus fréquente $[49\\,;50[$, 500 sachets sous 50 dg ; 657 sachets à moins d'un écart-type de la moyenne, 936 à moins de deux, tous à moins de trois. Peut-on accepter une loi normale ? Estime alors la probabilité qu'un sachet pèse moins de 47 dg." },
    { cle: 'une série qui n’est pas en cloche', enonce: "Les notes d'un examen ont pour moyenne 11, pour médiane 13 et pour mode 15. Peut-on accepter qu'elles suivent une loi normale ?" },
  ],
  'approximation-normale': [
    { cle: '100 lancers d’une pièce', enonce: "On lance 100 fois une pièce équilibrée ; $X$ compte les « pile ». Vérifie que l'on peut approcher la loi de $X$ par une loi normale, puis estime $P(X \\leq 55)$ et $P(X \\leq 60)$." },
    { cle: 'la germination de 1 000 graines', enonce: "Une graine germe avec la probabilité $0{,}6$, indépendamment des autres. On sème 1 000 graines. Estime la probabilité qu'au plus 620 graines germent." },
  ],
  'loi-poisson': [
    { cle: 'un standard téléphonique', enonce: "Un standard reçoit en moyenne $0{,}8$ appel par minute. Calcule la probabilité qu'en une minute il ne reçoive aucun appel, un seul appel, plus d'un appel. Calcule ensuite la probabilité qu'il reçoive exactement 10 appels en 10 minutes." },
    { cle: 'des voitures au péage', enonce: "En moyenne, 5 voitures par minute se présentent à un péage. Quelle est la probabilité qu'exactement 8 voitures se présentent en une minute ? Quel paramètre faut-il pour 15 minutes ?" },
    { cle: 'approcher 𝓑(50 ; 0,08) par une loi de Poisson', enonce: "$8\\,\\%$ des pièces d'une production sont défectueuses ; on en prélève 50. Vérifie que l'on peut approcher le nombre de pièces défectueuses par une loi de Poisson, puis estime $P(X \\leq 1)$." },
    { cle: 'des personnes allergiques', enonce: "$1\\,\\%$ des personnes sont allergiques à un produit. Dans un groupe de 500 personnes, calcule la probabilité qu'il y ait exactement 3 personnes allergiques, puis au moins 3, avec la loi binomiale et avec la loi de Poisson." },
    { cle: 'des virus dans un liquide', enonce: "$100$ cm³ de liquide contiennent 100 virus. On injecte 1 cm³ à chacun de 100 animaux ; un seul virus suffit pour qu'un animal tombe malade. Combien d'animaux, environ, ne tomberont pas malades ?" },
  ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge ou le label du bloc d'exemple.
  // Démonstrations = celles du manuel 4h (distance à l'origine, composantes de AB, milieu, critère d'orthogonalité).
  'calcul-vectoriel-espace': {
  repere: [
    { cle: 'représenter le point A(2 ; 3 ; 1)', enonce: "Représente le point $A(2\\,;3\\,;1)$ dans un repère orthonormé de l'espace. Explique ta construction." },
    { cle: 'un point au-dessus, un point en dessous', enonce: "Représente les points $A(2\\,;3\\,;1)$ et $B(-2\\,;1\\,;-2)$ dans un même repère orthonormé de l'espace." },
    { cle: 'les sommets d’un parallélépipède', enonce: "Le parallélépipède rectangle $OABCDEFG$ a $O$ pour sommet ; $A$ est sur $Ox$, $C$ sur $Oy$, $D$ sur $Oz$, avec $|OA| = 2$, $|OC| = 4$ et $|OD| = 3$ ; $E$, $F$, $G$ sont au-dessus de $A$, $B$, $C$. Donne les coordonnées des huit sommets." },
  ],
  'distance-origine': [
    { cle: 'Démonstration — la distance à l’origine, par Pythagore deux fois', enonce: "Démontre que, dans un repère orthonormé de l'espace, la distance du point $A(x_A\\,;y_A\\,;z_A)$ à l'origine vaut $\\sqrt{x_A^2 + y_A^2 + z_A^2}$." },
    { cle: 'les diagonales d’un parallélépipède', enonce: "Dans un repère orthonormé, on donne $E(2\\,;0\\,;3)$ et $F(2\\,;4\\,;3)$. Calcule $|OE|$ et $|OF|$." },
    { cle: 'des coordonnées négatives', enonce: "Calcule la distance à l'origine des points $P(-2\\,;-3\\,;4)$ et $Q(3\\,;2\\,;-2)$." },
    { cle: 'le téléphone et le coin de la classe', enonce: "Un téléphone est posé au point $T(1{,}5\\,;2\\,;0{,}75)$, en mètres, l'origine étant un coin de la classe. À quelle distance de ce coin est-il ?" },
  ],
  vecteurs: [
    { cle: 'Exemple résolu — trois vecteurs qui ne sont pas dans un même plan', enonce: "On donne trois vecteurs $\\vec{u}$, $\\vec{v}$, $\\vec{w}$ qui ne sont pas dans un même plan. Vérifie que $(\\vec{u} + \\vec{v}) + \\vec{w} = \\vec{u} + (\\vec{v} + \\vec{w})$." },
    { cle: 'six sommes dans un cube', enonce: "$ABCDEFGH$ est un cube. Écris avec un seul vecteur : $\\vec{AB} + \\vec{BF}$ ; $\\vec{CD} + \\vec{CG}$ ; $\\vec{AE} + \\vec{FG}$ ; $\\vec{EF} - \\vec{BF}$ ; $\\vec{AC} - \\vec{HD}$ ; $\\vec{DB} - \\vec{HF}$." },
    { cle: 'placer des points dans un cube', enonce: "$ABCDEFGH$ est un cube. Place les points $I$, $K$ et $L$ tels que $\\vec{AI} = \\vec{EH} + \\vec{BF}$, $\\vec{BK} = \\vec{AH} + \\dfrac{1}{2}\\vec{GE}$ et $\\vec{DL} = \\vec{BF} + \\vec{DB} + \\vec{GC}$." },
    { cle: 'quatre vecteurs dans un parallélépipède', enonce: "$ABCDEFGH$ est un parallélépipède rectangle ; $\\vec{u} = \\vec{AB}$, $\\vec{v} = \\vec{AD}$ et $\\vec{t} = \\vec{AE}$. Construis $\\vec{u} + \\vec{v} + \\vec{t}$, $\\vec{u} + \\vec{v} + \\dfrac{1}{2}\\vec{t}$, $\\dfrac{1}{2}(\\vec{u} + \\vec{v}) + \\vec{t}$ et $\\vec{u} + \\vec{v} - \\vec{t}$." },
  ],
  'colineaires-coplanaires': [
    { cle: 'vecteurs colinéaires dans un cube', enonce: "Dans le cube $OABCDEFG$, cite deux vecteurs colinéaires à chacun des vecteurs $\\vec{DE}$, $\\vec{OC}$, $\\dfrac{1}{2}\\vec{BG}$ et $\\dfrac{3}{4}\\vec{CG}$." },
    { cle: 'trois points alignés dans un cube', enonce: "$ABCDEFGH$ est un cube et $M$ est le point de rencontre des diagonales du rectangle $ABGH$. Démontre que $E$, $M$ et $C$ sont alignés." },
    { cle: 'coplanaires ou non dans un cube', enonce: "Dans le cube $OABCDEFG$, dis si les vecteurs sont coplanaires : (1) $\\vec{OA}$, $2\\vec{OB}$, $-3\\vec{OC}$ ; (2) $\\vec{OA}$, $\\vec{AE}$, $\\vec{FC}$ ; (3) $\\vec{OB}$, $2\\vec{DF}$, $\\vec{OC}$ ; (4) $\\vec{OA}$, $\\vec{OE}$, $\\vec{DG}$." },
    { cle: 'Exemple résolu — deux droites sécantes donnent quatre points coplanaires', enonce: "Cinq points $A$, $B$, $C$, $D$, $E$ de l'espace vérifient $\\vec{AE} + 2\\vec{BE} = \\vec{0}$ et $\\vec{CE} + 3\\vec{DE} = \\vec{0}$. Démontre que $A$, $B$, $C$ et $D$ sont coplanaires." },
    { cle: 'Exemple résolu — quatre points coplanaires dans un tétraèdre', enonce: "$SABC$ est un tétraèdre ; $\\vec{SD} = \\dfrac{2}{3}\\vec{SA}$, $\\vec{AE} = \\dfrac{1}{3}\\vec{AB}$, $\\vec{BF} = \\dfrac{2}{3}\\vec{BC}$ et $\\vec{CG} = \\dfrac{1}{3}\\vec{CS}$. Exprime $\\vec{DE}$ en fonction de $\\vec{SB}$, puis justifie que $D$, $E$, $F$, $G$ sont coplanaires." },
  ],
  composantes: [
    { cle: 'deux avions vus de la tour de contrôle', enonce: "Un avion est à 1 km vers l'est de la tour de contrôle, 4 km vers le nord et 700 m d'altitude ; un second est à 5 km vers l'est, 6 km vers le nord et 4 200 m d'altitude. Décris la position de chaque avion par un vecteur dont les composantes sont en km." },
    { cle: 'une somme et un produit par un réel', enonce: "Soit $\\vec{u}\\begin{pmatrix} 1 \\\\ 2 \\\\ -1 \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 0 \\\\ -2 \\\\ 5 \\end{pmatrix}$. Calcule les composantes de $\\vec{u} + \\vec{v}$, de $3\\vec{u}$ et de $2\\vec{u} - \\vec{v}$." },
    { cle: 'les sommets d’un cube dans un repère', enonce: "On construit un repère orthonormé sur le cube $OABCDEFG$ d'arête $2$ ($A$ sur $Ox$, $C$ sur $Oy$, $D$ sur $Oz$). Donne les coordonnées des sommets, puis celles du point $P$ tel que $\\vec{OP} = \\dfrac{1}{4}\\vec{OB}$." },
  ],
  'composantes-ab-milieu': [
    { cle: 'Démonstration — les composantes du vecteur AB', enonce: "Démontre que le vecteur $\\vec{AB}$, avec $A(x_A\\,;y_A\\,;z_A)$ et $B(x_B\\,;y_B\\,;z_B)$, a pour composantes $\\begin{pmatrix} x_B-x_A \\\\ y_B-y_A \\\\ z_B-z_A \\end{pmatrix}$." },
    { cle: 'composantes de AB dans l’espace', enonce: "On donne $A(1\\,;-1\\,;2)$ et $B(2\\,;3\\,;-1)$. Calcule les composantes de $\\vec{AB}$." },
    { cle: 'quatre vecteurs dans le cube d’arête 2', enonce: "Dans le cube $OABCDEFG$ d'arête $2$ placé dans un repère ($A$ sur $Ox$, $C$ sur $Oy$, $D$ sur $Oz$), calcule les composantes de $\\vec{AB}$, $\\vec{AC}$, $\\vec{AG}$ et $\\vec{DB}$." },
    { cle: 'une combinaison de vecteurs', enonce: "On donne $A(1\\,;2\\,;-1)$, $B(2\\,;1\\,;0)$, $C(3\\,;2\\,;-7)$ et $D(1\\,;1\\,;1)$. Calcule les composantes de $\\vec{u} = \\vec{AB}$, $\\vec{v} = \\vec{CD}$, $\\vec{u} + \\vec{v}$ et $2\\vec{u} - 3\\vec{v}$." },
    { cle: 'un point défini par une égalité de vecteurs', enonce: "On donne $A(1\\,;2\\,;-1)$, $B(2\\,;1\\,;0)$ et $C(3\\,;2\\,;-7)$. Calcule les coordonnées du point $M$ tel que $\\vec{BM} = \\dfrac{1}{2}\\vec{AC}$." },
    { cle: 'Démonstration — les coordonnées du milieu', enonce: "Démontre que le milieu $M$ du segment $[AB]$, avec $A(x_A\\,;y_A\\,;z_A)$ et $B(x_B\\,;y_B\\,;z_B)$, a pour coordonnées $\\left(\\dfrac{x_A+x_B}{2}\\,;\\dfrac{y_A+y_B}{2}\\,;\\dfrac{z_A+z_B}{2}\\right)$." },
    { cle: 'Autre chemin — le milieu avec l’égalité AM = MB', enonce: "Utilise l'égalité $\\vec{AM} = \\vec{MB}$ pour calculer les coordonnées du milieu $M$ du segment $[AB]$, avec $A(x_A\\,;y_A\\,;z_A)$ et $B(x_B\\,;y_B\\,;z_B)$." },
    { cle: 'un milieu et trois centres dans le cube', enonce: "Calcule le milieu de $[AB]$ avec $A(3\\,;-1\\,;4)$ et $B(-1\\,;5\\,;0)$. Puis, dans le cube $OABCDEFG$ d'arête $2$ placé dans un repère, calcule le centre de la face $OABC$, celui de la face $BCGF$ et le centre du cube." },
    { cle: 'trois points alignés', enonce: "On donne $A(1\\,;2\\,;3)$, $B(2\\,;-1\\,;4)$ et $C(3\\,;-4\\,;5)$. Ces points sont-ils alignés ?" },
    { cle: 'un point dans le plan (ABC) : trouver m', enonce: "On donne $A(1\\,;-2\\,;0)$, $B(0\\,;1\\,;3)$, $C(-1\\,;2\\,;1)$ et $D(2\\,;-3\\,;m)$. Quelle valeur faut-il donner à $m$ pour que $D$ soit dans le plan $(ABC)$ ?" },
  ],
  'distance-norme': [
    { cle: 'la distance entre les deux avions', enonce: "Deux avions sont aux points $A_1(1\\,;4\\,;0{,}7)$ et $A_2(5\\,;6\\,;4{,}2)$ d'un repère d'origine la tour de contrôle, en km. Calcule la distance de chaque avion à la tour, puis la distance entre les deux avions." },
    { cle: 'la longueur d’une poutre', enonce: "Une poutre repose sur le sol d'un local et s'appuie dans le coin des murs : dans un repère en mètres, ses bouts sont $P(3\\,;2\\,;0)$ et $H(0\\,;0\\,;3)$. Calcule la longueur de la poutre." },
    { cle: 'nature d’un triangle de l’espace', enonce: "On donne $A(2\\,;0\\,;1)$, $B(3\\,;2\\,;3)$ et $C(4\\,;1\\,;-1)$. Quelle est la nature du triangle $ABC$ ?" },
    { cle: 'distance avec un paramètre', enonce: "On donne $A(1\\,;2\\,;0)$ et $B(x\\,;4\\,;-1)$. Pour quelles valeurs de $x$ a-t-on $|AB| = 3$ ?" },
    { cle: 'Exemple résolu — un losange dans un cube', enonce: "Un cube $ABCDEFGH$ d'arête $4$ est placé dans un repère : $A(0\\,;0\\,;0)$, $B(4\\,;0\\,;0)$, $D(0\\,;4\\,;0)$, $E(0\\,;0\\,;4)$. $I$ est le milieu de $[AE]$ et $J$ celui de $[CG]$. Justifie que $H$, $I$, $B$ et $J$ sont coplanaires, puis calcule l'aire du quadrilatère $HIBJ$." },
  ],
  orthogonaux: [
    { cle: 'Démonstration — le critère d’orthogonalité, par Pythagore', enonce: "Démontre que deux vecteurs non nuls orthogonaux $\\vec{u}\\begin{pmatrix} x_u \\\\ y_u \\\\ z_u \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} x_v \\\\ y_v \\\\ z_v \\end{pmatrix}$ vérifient $x_u x_v + y_u y_v + z_u z_v = 0$." },
    { cle: 'orthogonaux ou non dans un cube d’arête 2', enonce: "Dans le cube $OABCDEFG$ d'arête $2$ placé dans un repère, les vecteurs suivants sont-ils orthogonaux ? (1) $\\vec{OA}$ et $\\vec{CG}$ ; (2) $\\vec{OE}$ et $\\vec{BG}$ ; (3) $\\vec{DE}$ et $\\dfrac{1}{2}\\vec{OG}$ ; (4) $\\vec{DF}$ et $\\vec{GB}$." },
    { cle: 'un vecteur orthogonal à deux vecteurs', enonce: "Vérifie que $\\vec{u}\\begin{pmatrix} 3 \\\\ 1 \\\\ 1 \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 1 \\\\ 2 \\\\ -5 \\end{pmatrix}$ sont orthogonaux. Détermine ensuite $a$ et $b$ pour que $\\vec{w}\\begin{pmatrix} 1 \\\\ a \\\\ b \\end{pmatrix}$ soit orthogonal à $\\vec{u}$ et à $\\vec{v}$." },
    { cle: 'colinéaires ou orthogonaux selon m', enonce: "On donne $A(1\\,;2\\,;-1)$, $B(-3\\,;m\\,;1)$, $C(2\\,;-1\\,;2)$ et $D(0\\,;2\\,;3)$. Quelle valeur faut-il donner à $m$ pour que $\\vec{AB}$ et $\\vec{CD}$ soient colinéaires ? Et pour qu'ils soient orthogonaux ?" },
    { cle: 'Exemple résolu — un rectangle dans un cube', enonce: "$ABCDEFGH$ est un cube d'arête $2$ ; $M$, $N$, $P$, $Q$ sont les milieux de $[AB]$, $[BC]$, $[GH]$ et $[HE]$. Justifie que $M$, $N$, $P$, $Q$ sont coplanaires, démontre que $MNPQ$ est un rectangle et calcule son aire." },
  ],
  },
  // 6e (4h) — Probabilité (`src/content/chapters/6e-4h/probabilite/`).
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge ou le label du bloc d'exemple.
  // Démonstrations = celles du manuel 4h (formule de la probabilité conditionnelle, par le tableau et par l'arbre).
  probabilite: {
  'experience-aleatoire': [
    { cle: 'la catégorie d’épreuves d’un dé', enonce: "On lance un dé cubique bien équilibré et on lit le nombre sur la face du dessus. Donne la catégorie d'épreuves $\\Omega$ de cette expérience aléatoire." },
    { cle: 'un dé à 12 faces', enonce: "On lance une fois un dé à 12 faces bien équilibré, numérotées de 1 à 12. Donne la catégorie d'épreuves, cite un événement impossible, un événement élémentaire et un événement certain, puis écris l'événement « obtenir un multiple de 4 » sous forme d'ensemble." },
    { cle: 'trois lancers d’une pièce', enonce: "On lance trois fois de suite une pièce de monnaie et on note la suite des piles et des faces. Écris $\\Omega$, l'événement $A$ « obtenir deux piles et une face » et son contraire $\\overline{A}$." },
  ],
  'operations-evenements': [
    { cle: 'ou et et avec un dé', enonce: "On lance un dé. $A$ : « obtenir un nombre pair » et $B$ : « obtenir au moins 4 ». Écris les événements « $A$ ou $B$ » et « $A$ et $B$ » sous forme d'ensembles." },
    { cle: 'ou et et avec un jeu de cartes', enonce: "On tire une carte d'un jeu de 52 cartes. $A$ : « tirer un cœur » et $B$ : « tirer un roi ». Décris les événements « $A$ ou $B$ » et « $A$ et $B$ » et dis combien de cartes chacun contient." },
    { cle: 'deux tirages avec remise', enonce: "Une urne contient 5 boules rouges et 3 boules vertes. On tire une boule, on la remet, puis on tire une seconde boule. Les événements « la première boule est rouge » et « la seconde boule est verte » sont-ils indépendants ? Justifie." },
    { cle: 'indépendants ou pas ?', enonce: "Les résultats sont-ils indépendants ? (a) On jette un dé et une pièce. (b) On tire deux billes sans remise d'une boîte. (c) Deux joueurs tirent un penalty l'un après l'autre. (d) On tire les boules du Lotto une à une. Justifie chaque réponse." },
  ],
  'frequence-probabilite': [
    { cle: 'un dé suspect lancé 6 000 fois', enonce: "On lance un dé 6 000 fois ; les faces 1 à 6 sortent dans l'ordre 998, 602, 1 003, 1 001, 1 395 et 1 001 fois. Estime la probabilité de chaque face. Le dé est-il bien équilibré ?" },
    { cle: 'estimer la chance d’un 421', enonce: "Un tableur simule 10 séries de 1 000 lancers de trois dés et compte les « 421 » : 30, 24, 28, 31, 22, 26, 29, 25, 27 et 30. Estime la probabilité d'obtenir 421." },
    { cle: 'le lièvre et la tortue', enonce: "Au jeu du lièvre et de la tortue, un 6 fait gagner le lièvre ; sinon la tortue avance d'une case et gagne si elle franchit 6 cases avant le premier 6. Sur 40 parties simulées, la tortue en gagne 13. Estime la probabilité de gagner de chacun." },
  ],
  proprietes: [
    { cle: 'un dé truqué', enonce: "Un dé est truqué : le 6 sort avec la probabilité $\\dfrac{1}{4}$ et les autres faces sont équiprobables. Calcule la probabilité d'obtenir 2, de ne pas obtenir 2, d'obtenir un nombre pair, puis un nombre impair." },
    { cle: 'trois étagères au supermarché', enonce: "Un client se sert en haut d'un rayon deux fois plus souvent qu'en bas, et au milieu cinq fois plus souvent qu'en bas. Donne la probabilité de chacune des trois étagères." },
    { cle: 'deux élèves face à un problème', enonce: "Deux élèves cherchent un problème sans se parler ; ils le résolvent avec les probabilités $0{,}8$ et $0{,}5$. Quelle est la probabilité que le problème ne soit pas résolu ?" },
    { cle: 'retrouver P(B) quand A et B sont indépendants', enonce: "$A$ et $B$ sont deux événements indépendants, avec $P(A) = 0{,}4$ et $P(A \\text{ ou } B) = 0{,}7$. Calcule $P(B)$." },
    { cle: 'le lièvre et la tortue : le calcul', enonce: "Au jeu du lièvre et de la tortue, la tortue gagne si les 6 premiers lancers d'un dé ne donnent jamais 6. Calcule la probabilité de gagner de la tortue et celle du lièvre." },
  ],
  equiprobabilite: [
    { cle: 'au moins 3 avec un dé', enonce: "On lance un dé bien équilibré. Calcule la probabilité de l'événement « obtenir au moins 3 »." },
    { cle: 'tirer une carte', enonce: "On tire une carte au hasard d'un jeu de 52 cartes. Calcule la probabilité de tirer une carte rouge, une dame, un pique, une figure." },
    { cle: 'contre-exemple : la somme de deux dés', enonce: "On lance deux dés et on note la somme : il y a 11 sommes possibles. Peut-on dire que la probabilité d'obtenir une somme impaire vaut $\\dfrac{5}{11}$ ? Calcule-la." },
    { cle: 'qui a le plus de chances de gagner ?', enonce: "Léa et Tom lancent deux dés bien équilibrés. Léa gagne si la somme vaut 9, Tom si elle vaut 6. Qui a le plus de chances de gagner ?" },
    { cle: 'le 421, calculé a priori', enonce: "On lance trois dés bien équilibrés. Calcule la probabilité d'obtenir un 4, un 2 et un 1, dans n'importe quel ordre." },
    { cle: 'équiprobables ou pas ?', enonce: "Les résultats sont-ils équiprobables ? (a) La nationalité d'une personne choisie parmi 3 Belges et 5 Italiens. (b) La lettre d'un carton tiré parmi B, A, N, A, N, E. (c) La valeur d'une carte tirée d'un jeu de 52. Si oui, donne leur probabilité." },
    { cle: 'trois lettres dans trois enveloppes', enonce: "On glisse au hasard trois lettres dans trois enveloppes adressées, une par enveloppe. Calcule la probabilité que chaque lettre soit dans la bonne enveloppe, qu'une seule le soit, qu'aucune ne le soit." },
    { cle: 'un parachutiste sur une cible', enonce: "Un parachutiste se pose au hasard sur une cible de trois cercles de même centre, de rayons 10 m, 30 m et 50 m. La probabilité d'une zone est proportionnelle à son aire. Calcule la probabilité de chaque zone, puis celle de se poser dans le disque de rayon 30 m." },
  ],
  'arbre-pondere': [
    { cle: 'une urne, deux tirages avec remise', enonce: "Une urne contient 2 boules bleues et 3 orange. On tire deux boules avec remise. Construis l'arbre pondéré et calcule la probabilité de tirer une bleue puis une orange." },
    { cle: 'orange au second tirage', enonce: "Une urne contient 2 boules bleues et 3 orange ; on tire deux boules avec remise. Calcule la probabilité d'obtenir une boule orange au second tirage." },
    { cle: 'deux rouges, avec ou sans remise', enonce: "Une urne contient 5 boules rouges et 3 bleues ; on tire deux boules. Calcule $P(RR)$ avec remise, puis sans remise. Sans remise, calcule aussi la probabilité d'obtenir exactement une rouge, puis au moins une rouge." },
    { cle: 'deux couleurs différentes', enonce: "Une urne contient 5 boules bleues et 4 rouges. On tire deux boules sans remise. Calcule la probabilité d'obtenir deux boules de couleurs différentes." },
    { cle: 'trois tirages : avec et sans remise', enonce: "Une urne contient 7 boules vertes et 3 jaunes ; on tire trois boules. Calcule la probabilité de tirer trois boules de même couleur, puis deux vertes et une jaune, avec remise puis sans remise." },
    { cle: 'garçons et filles dans une famille de trois enfants', enonce: "La fréquence des naissances de filles se stabilise à $48{,}65\\,\\%$ ; on suppose les naissances indépendantes. Dans une famille de trois enfants, calcule la probabilité d'avoir exactement un garçon, au moins un garçon, au moins un enfant de chaque sexe." },
    { cle: 'montage en série ou en parallèle', enonce: "Deux composants indépendants fonctionnent avec les probabilités $0{,}9$ et $0{,}8$. Calcule la probabilité que l'appareil fonctionne s'ils sont montés en série, puis en parallèle." },
  ],
  'venn-tableau': [
    { cle: 'les vacances de 150 élèves', enonce: "Sur 150 élèves, 70 sont partis à l'étranger, 50 ont rejoint leur famille et 30 ont rejoint leur famille à l'étranger. Construis le diagramme de Venn, puis calcule la probabilité qu'un élève choisi au hasard soit parti à l'étranger mais pas en famille, puis en famille ou à l'étranger." },
    { cle: 'natation et tennis en vacances', enonce: "Un camp accueille 90 personnes : 50 font de la natation, 40 du tennis, dont 15 font aussi de la natation. Quelle est la probabilité qu'une personne choisie au hasard ne pratique aucun de ces deux sports ?" },
    { cle: 'trois langues sur 60 élèves', enonce: "Sur 60 élèves, 30 apprennent l'anglais, 24 l'allemand et 20 le néerlandais ; 10 apprennent l'anglais et l'allemand, 8 l'anglais et le néerlandais, 6 l'allemand et le néerlandais, et 3 les trois. Quelle est la probabilité qu'un élève choisi au hasard apprenne exactement une de ces langues ?" },
    { cle: 'un club de sport', enonce: "Un club de natation et de judo compte 80 inscrits, dont 45 filles ; chaque membre suit un seul sport. Le judo compte 30 élèves, dont 18 garçons. Complète un tableau à double entrée et calcule la probabilité qu'un membre choisi au hasard soit une fille qui fait de la natation." },
    { cle: 'viande et glace au menu', enonce: "Dans un restaurant, 70 % des menus proposent de la viande, 40 % de la glace et 15 % ni l'une ni l'autre. Présente les données dans un tableau à double entrée, puis calcule $P(V \\text{ et } G)$, $P(V \\text{ et } \\overline{G})$ et $P(V \\text{ ou } G)$." },
  ],
  'probabilite-conditionnelle': [
    { cle: 'un judoka au hasard', enonce: "Un club compte 80 inscrits ; 30 font du judo, dont 18 garçons. On choisit un membre au hasard. Quelle est la probabilité que ce soit un garçon, si on sait qu'il fait du judo ?" },
    { cle: 'Démonstration — la formule, à partir d’un tableau', enonce: "Les résultats d'une expérience sont équiprobables et rangés dans un tableau à double entrée. Justifie, à partir des effectifs du tableau, que $P(B|A) = \\dfrac{P(A \\cap B)}{P(A)}$." },
    { cle: 'un sondage avant une élection', enonce: "On interroge 200 personnes, dont 120 femmes. Parmi les femmes, 30 % votent B et 20 % votent A ; parmi les hommes, 25 % votent C ; au total, 40 % votent B. Calcule $P(\\text{A})$, $P(\\text{A ou C} \\,|\\, \\text{femme})$ et $P(\\text{homme} \\,|\\, \\text{B})$." },
    { cle: 'Démonstration — la formule, à partir des arbres', enonce: "À partir d'un arbre pondéré dont le premier niveau porte $G$ et le second $E$, justifie que $P(E|G) = \\dfrac{P(E \\cap G)}{P(G)}$." },
    { cle: 'indépendants ou pas ?', enonce: "Dans une école de 120 étudiants (60 filles, 60 garçons), 40 étudiants choisissent l'allemand, dont 20 filles, et 25 l'italien, dont 10 filles. Le choix de l'allemand est-il indépendant du fait d'être une fille ? Et celui de l'italien ?" },
    { cle: 'tirer les cartes', enonce: "On tire une carte d'un jeu de 52 cartes. $A$ : « carte rouge », $B$ : « dame », $C$ : « pique », $D$ : « figure ». Calcule $P(B|C)$ et $P(D|A)$. $B$ et $C$ sont-ils indépendants ?" },
    { cle: 'le contrôle technique', enonce: "25 % des véhicules ont des freins défectueux ; 40 % d'entre eux ont aussi un éclairage défectueux, contre 10 % des véhicules aux freins bien réglés. Calcule la probabilité qu'un véhicule ait un éclairage défectueux, puis la probabilité que ses freins soient défectueux sachant que son éclairage est bon." },
    { cle: 'deux dés et une information', enonce: "On lance deux dés bien équilibrés. On sait qu'au moins un des deux résultats est pair. Quelle est la probabilité que la somme soit au plus 7 ?" },
  ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge (ou le
  // label, ou le début du contenu) du bloc d'exemple du cours (`src/content/chapters/6e-6h/fonctions-exponentielles.ts`).
  'fonctions-exponentielles': {
  // Redécoupage du 17/12/2026 : les anciens « limites », « derivee » et « problemes » répartis entre les points 1 à 6, 8 et 12.
  'lineaire-ou-exponentielle': [
    { cle: 'comparer les deux modèles', enonce: "Une surface d'aire $S_0$ double chaque semaine. Démontre que, après $t$ semaines, elle vaut $S_0 \\cdot 2^t$ pour tout $t$ **rationnel**, positif ou négatif, et pas seulement pour un nombre entier de semaines." },
    { cle: 'avancer et reculer de quelques jours', enonce: "Une tache de lentilles d'eau couvre $3$ m² d'un étang et double chaque semaine. Calcule la surface couverte 10 jours plus tard, puis 2 jours plus tôt, au centième près." },
  ],
  'definir-exponentielle': [
    { cle: 'reconnaître une fonction exponentielle', enonce: "Parmi les fonctions $5^x$, $x^5$, $2^{x-3}$, $\\dfrac{1}{3^x}$, $(\\cos 1)^x$ et $\\left(\\sin\\dfrac{\\pi}{2}\\right)^x$, définies sur $\\mathbb{R}$, lesquelles sont des fonctions exponentielles ? Lesquelles sont un multiple d'une fonction exponentielle ? Justifie." },
  ],
  'courbe-exponentielle': [
    { cle: 'lire la base sur la courbe', enonce: "La courbe d'une fonction $f(x) = a^x$ passe par le point $\\left(2\\,;\\dfrac{9}{4}\\right)$. Détermine la base $a$, puis dis si $f$ est croissante ou décroissante." },
    { cle: 'déplacer la courbe de 2ˣ', enonce: "À partir de la courbe de $y = 2^x$, décris la courbe de $f(x) = 2^x + 3$ et celle de $g(x) = 2^{x-1}$ : asymptote et image du point $(0\\,;1)$." },
  ],
  'puissances-reelles': [
    { cle: 'une exponentielle est toujours strictement positive', enonce: "Démontre que, pour $a \\in \\mathbb{R}_0^+$ et tout réel $x$, $a^x > 0$." },
    { cle: 'une seule puissance, sans calculatrice', enonce: "Écris chaque nombre comme une seule puissance, puis calcule-le sans calculatrice : $A = 3^{\\sqrt{2}+1} \\cdot 3^{1-\\sqrt{2}}$, $B = \\dfrac{5^{2+\\pi}}{5^{\\pi}}$, $C = \\left(7^{\\sqrt{3}}\\right)^{\\sqrt{3}}$, $D = 2^{\\sqrt{5}} \\cdot 0{,}5^{\\sqrt{5}}$." },
  ],
  'reconnaitre-exponentielle': [
    { cle: "le rapport ne dépend que de l'écart", enonce: "Démontre que, pour $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$ et $f(x) = k \\cdot a^x$ ($k \\neq 0$), le rapport $\\dfrac{f(s)}{f(r)}$ ne dépend que de l'écart $s-r$, et non des valeurs de $r$ et $s$ elles-mêmes." },
    { cle: 'des mesures tous les 5 ans', enonce: "Le nombre d'abonnés à un service de vélos partagés, relevé tous les 5 ans, vaut $12\\,000$, $15\\,000$, $18\\,800$ puis $23\\,400$. Montre qu'un modèle exponentiel convient, écris-le avec $t$ en années, puis prévois le nombre d'abonnés 5 ans après le dernier relevé." },
    { cle: 'Une population de 1000 individus', enonce: 'Une population de 1000 individus croît de 5 % par an. Détermine une expression de $Q(t)$, puis calcule la population après 10 ans.' },
  ],
  'deriver-exponentielle': [
    { cle: "$f(x) = 5^x \\implies", enonce: "Calcule la dérivée de chacune des fonctions suivantes, en justifiant à chaque fois la présence ou l'absence d'un facteur $\\ln$ : $f(x)=5^x$, $g(x)=e^{3x-1}$, $k(x)=3^{x^4-x}$, $m(x)=e^{\\sin(x)}$." },
    { cle: '$h(x) = e^{\\sqrt{x-2}}$', enonce: "Détermine le domaine de définition de $h(x) = e^{\\sqrt{x-2}}$, en justifiant la contrainte imposée par chacune des deux fonctions composées." },
    { cle: 'la dérivée de aˣ est un multiple de aˣ', enonce: "Démontre, à partir de la définition du nombre dérivé, que pour $a \\in \\mathbb{R}_0^+$ et $f(x)=a^x$, on a $f'(x) = f'(0) \\cdot a^x$." },
    { cle: 'pourquoi exp est sa propre dérivée', enonce: "En admettant que $\\ln(e) = 1$, démontre que $(e^x)' = e^x$." },
    { cle: 'la limite de (1 + k⁄x)ˣ', enonce: "Démontre, à partir de la définition de $e$, que pour $k > 0$ : $\\displaystyle\\lim_{x \\to +\\infty} \\left(1+\\dfrac{k}{x}\\right)^x = e^k$." },
    { cle: 'le signe de ln(a)', enonce: "Démontre que $\\ln(a) > 0$ si $a > 1$ et que $\\ln(a) < 0$ si $0 < a < 1$, puis déduis-en le sens de variation de $x \\mapsto a^x$." },
    { cle: 'une vitesse proportionnelle à la quantité', enonce: "Le corps élimine un médicament à une vitesse proportionnelle à la quantité encore présente. Il en reste $40$ mg deux heures après la prise et $32$ mg quatre heures après. Calcule la quantité restante après 8 heures, puis la dose prise." },
  ],
  graphique: [
    { cle: 'les variations de f lues sur le graphique de f′', enonce: "On donne le graphique de $f'(x) = x \\cdot e^x$, sans l'expression de $f$. Détermine, à partir de ce graphique, les variations de $f$, ses extremums, sa concavité et ses points d'inflexion." },
    { cle: 'parité et dérivée', enonce: "Soit $f$ dérivable sur $\\mathbb{R}$. Démontre que si $f$ est paire, $f'$ est impaire, et que si $f$ est impaire, $f'$ est paire." },
    { cle: '$f(x) = \\dfrac{e^x+e^{-x}}{2}$ (paire)', enonce: "Pour $f(x) = \\dfrac{e^x+e^{-x}}{2}$, démontre que $f$ est paire et que sa dérivée $f'(x) = \\dfrac{e^x-e^{-x}}{2}$ est impaire." },
  ],
  'calcul-limites': [
    { cle: 'forme ∞ · 0', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} x^2 \\cdot e^{-x}$." },
    { cle: 'la limite fondamentale en 0', enonce: "Démontre que, pour $a \\in \\mathbb{R}_0^+$, $\\displaystyle\\lim_{x \\to 0} \\dfrac{a^x - 1}{x} = \\ln(a)$, puis déduis-en $\\displaystyle\\lim_{x \\to 0} \\dfrac{e^x - 1}{x}$." },
    { cle: "l'exponentielle domine toute puissance de x", enonce: "Démontre que, pour $a > 1$ et tout entier naturel $n$, $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{x^n}{a^x} = 0$." },
    { cle: 'forme 0⁄0 — règle de L’Hôpital', enonce: "Calcule $\\displaystyle\\lim_{x \\to 0} \\dfrac{\\sin(4x)}{e^{2x} - 1}$ en vérifiant les conditions de la règle utilisée." },
    { cle: 'deux applications successives', enonce: "Calcule $\\displaystyle\\lim_{x \\to 0} \\dfrac{e^{x} - 1 - x}{x^2}$." },
  ],
  equations: [
    { cle: "principe d'équivalence", enonce: "Démontre que, pour $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$, $a^x = a^y \\iff x = y$, puis explique pourquoi la condition $a \\neq 1$ est indispensable." },
    { cle: '$3^{2x-1} = 3^5$', enonce: "Résous l'équation $3^{2x-1} = 3^5$." },
    { cle: 'exposant du second degré', enonce: "Résous l'équation $5^{4t^2} = 5^{3t+1}$." },
    { cle: '$4^x - 3 \\cdot 2^x + 2 = 0$', enonce: "Résous l'équation $4^x - 3 \\cdot 2^x + 2 = 0$." },
    { cle: 'le côté droit à réécrire', enonce: "Résous l'équation $4^{x-1} = \\dfrac{\\sqrt{2}}{8}$." },
    { cle: 'une puissance en évidence', enonce: "Résous l'équation $2^{x+3} - 2^{x} = 56$." },
  ],
  inequations: [
    { cle: 'base 2 > 1', enonce: "Résous l'inéquation $2^{x-1} \\ge 8$." },
    { cle: 'base 1⁄2, entre 0 et 1', enonce: "Résous l'inéquation $\\left(\\dfrac{1}{2}\\right)^x < 8$." },
    { cle: 'cas 0 < a < 1', enonce: "Démontre que, pour $0 < a < 1$, $a^x < a^y \\iff x > y$, puis déduis-en les trois autres cas ($\\le$, $>$, $\\ge$)." },
    { cle: 'cas a > 1', enonce: "Démontre que, pour $a > 1$, $a^x < a^y \\iff x < y$, puis déduis-en les trois autres cas ($\\le$, $>$, $\\ge$)." },
    { cle: 'base entre 0 et 1, exposant du second degré', enonce: "Résous l'inéquation $0{,}315^{x^2} < 0{,}315^{2x+3}$." },
    { cle: 'base e > 1', enonce: "Résous l'inéquation $e^{4t-2} < e^{6t-5}$." },
    { cle: "signe d'un produit avec une exponentielle", enonce: "Résous l'inéquation $(x-2)\\left(e^{x}-1\\right) < 0$." },
  ],
  etude: [
    { cle: '$f(x) = x \\cdot e^x$', enonce: "Étudie complètement la fonction $f(x) = x \\cdot e^x$ : domaine, limites et asymptotes, sens de variation et extremum, concavité et point d'inflexion." },
    { cle: '$f(x) = e^{-x^2}$', enonce: "Étudie complètement la fonction $f(x) = e^{-x^2}$ : domaine, signe, limites et asymptote, sens de variation et extremum, concavité et points d'inflexion." },
    { cle: 'une asymptote oblique', enonce: "Montre que la droite $y = 2x - 1$ est asymptote oblique à la courbe de $f(x) = 2x - 1 + e^{-x}$ en $+\\infty$, précise la position de la courbe par rapport à cette droite, et étudie la limite de $f$ en $-\\infty$." },
  ],
  'modeles-exponentiels': [
    { cle: '$p(t) = 1 - e^{-0{,}1t}$', enonce: "Pour le modèle de saturation $p(t) = 1 - e^{-0{,}1t}$, explique pourquoi $p(t)$ se rapproche de 100 % sans jamais l'atteindre, puis calcule $p(10)$." },
    { cle: 'un pneu qui se dégonfle', enonce: "La pression d'un pneu de vélo qui fuit vaut $p(t) = 2 + 4e^{-0{,}25t}$ (en bar, $t$ en heures). Vers quelle pression tend-elle ? Après combien de temps descend-elle à 3 bar ?" },
    { cle: 'un café qui refroidit', enonce: "Un café est servi à 84 °C ; il mesure 36 °C après une demi-heure et 24 °C après une heure. Avec $t$ en quarts d'heure et le modèle $T(t) = L + C \\cdot q^t$, détermine $q$, $C$ et $L$, puis prévois la température après une heure et demie." },
    { cle: 'le pic de concentration', enonce: "La concentration d'un médicament vaut $C(t) = 5t \\cdot e^{-0{,}5t}$ (en mg/L, $t$ en heures, $t \\ge 0$). Détermine l'instant où elle est maximale et la valeur de ce maximum." },
  ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge (ou le
  // label) du bloc d'exemple du cours (`src/content/chapters/4e/fonction-second-degre.ts`).
  'fonction-second-degre': {
  'lire-coefficients': [
    { cle: 'lire a, b, c sur un graphique', enonce: "Une parabole est ouverte vers le bas, coupe l'axe des y au point d'ordonnée 3, et son sommet a pour abscisse −1. Détermine le signe des coefficients a, b et c de son équation $f(x) = ax^2 + bx + c$." },
  ],
  'tableau-valeurs': [
    { cle: 'reconnaître via un tableau', enonce: "Détermine si la fonction donnée par le tableau de valeurs $x=0,1,2,3,4$ et $f(x)=1,2,5,10,17$ est du premier ou du second degré, en justifiant." },
    { cle: 'une bille qui tombe', enonce: "On lâche une bille du haut d'une tour. Après $t = 0$, $1$, $2$, $3$ et $4$ secondes, elle a parcouru $d = 0$, $5$, $20$, $45$ et $80$ mètres. Montre, à l'aide des différences, que d est une fonction du second degré de t, puis retrouve son expression." },
  ],
  'sommet-axe': [
    { cle: 'application directe', enonce: "Détermine les coordonnées du sommet de la parabole d'équation $f(x)=2x^2-8x+3$." },
    { cle: "l'abscisse du sommet", enonce: "Démontre que le sommet de la parabole d'équation $f(x)=ax^2+bx+c$ (avec $a \\neq 0$) a pour abscisse $x_S=-\\dfrac{b}{2a}$." },
    { cle: 'le sommet par le milieu des zéros', enonce: "Un ballon frappé depuis le sol a pour hauteur $h(t) = 20t - 5t^2$ (en m, $t$ en secondes). Détermine les zéros de h, puis, à l'aide de leur milieu, la hauteur maximale du ballon et l'instant où il l'atteint." },
  ],
  'domaine-image': [
    { cle: 'cas a > 0', enonce: "Détermine l'ensemble image de la fonction $f(x)=3(x+1)^2-3$, en justifiant." },
  ],
  'zeros': [
    { cle: 'zéros par factorisation', enonce: "Détermine les zéros de la fonction $f(x)=(x-1)(x-4)$ sans développer." },
    { cle: 'combien de zéros ? la place du sommet', enonce: "Sans dessiner, détermine le nombre de zéros de $f(x) = x^2 - 4x + 7$, de $g(x) = -x^2 + 2x + 3$ et de $k(x) = x^2 - 6x + 9$, à l'aide de leur sommet et du signe de a." },
  ],
  'translations': [
    { cle: 'translations combinées', enonce: "Décris les translations qui transforment le graphe de $y=x^2$ en celui de $y=(x-3)^2+2$, puis calcule l'ordonnée du point d'abscisse 5 de ce graphe." },
  ],
  'forme-canonique': [
    { cle: 'a = 1', enonce: "Écris la fonction $f(x)=x^2-6x+5$ sous forme canonique, puis donne les coordonnées du sommet de sa parabole." },
    { cle: 'a ≠ 1', enonce: "Écris la fonction $f(x)=2x^2-8x+3$ sous forme canonique, puis donne les coordonnées du sommet de sa parabole." },
    { cle: 'la forme canonique générale', enonce: "Démontre que toute fonction $f(x)=ax^2+bx+c$ (avec $a \\neq 0$) peut s'écrire $f(x)=a(x-x_S)^2+y_S$, et exprime $x_S$ et $y_S$ en fonction de a, b et c." },
    { cle: "l'image, grâce à un carré positif", enonce: "Soit $f(x)=a(x-x_S)^2+y_S$ avec $a>0$. Démontre que $\\operatorname{im} f=[y_S\\,;\\,{+\\infty}[$, puis donne l'image de f lorsque $a<0$." },
  ],
  'trois-ecritures': [
    { cle: 'de la forme canonique aux deux autres', enonce: "Écris la fonction $f(x) = 2(x-3)^2 - 8$ sous forme développée, puis sous forme factorisée." },
    { cle: 'sommet et un point', enonce: "Une parabole a pour sommet $S(2\\,;\\,-1)$ et passe par le point $(0\\,;\\,3)$. Détermine son équation, sous forme canonique puis développée." },
    { cle: 'deux zéros et un point', enonce: "Une parabole coupe l'axe des x en −1 et en 3, et passe par le point $(1\\,;\\,-8)$. Détermine son équation." },
  ],
  'modeliser': [
    { cle: 'enclos', enonce: "Un fermier dispose de 40 m de clôture pour fermer un enclos rectangulaire adossé à un mur (le mur forme un des côtés et n'a pas besoin de clôture). Exprime l'aire $A(x)$ de l'enclos en fonction de la largeur $x$ (en mètres) des deux côtés perpendiculaires au mur, puis détermine le domaine de $x$ imposé par le contexte." },
  ],
  'optimum': [
    { cle: 'le sommet tombe dans le domaine', enonce: "L'aire d'un enclos vaut $A(x)=-2x^2+40x$ (en m²), avec $x \\in\\ ]0\\,;\\,20[$. Détermine la largeur $x$ qui rend l'aire maximale, puis calcule cette aire maximale." },
    { cle: 'cas 2 — le sommet tombe hors du domaine', enonce: "L'aire d'un enclos vaut $A(x) = -2x^2 + 40x$ (en m²), mais une contrainte impose $x \\in [12\\,;\\,20[$. Détermine l'aire maximale réellement atteignable, en justifiant." },
    { cle: 'trajectoire — hauteur maximale', enonce: "Un ballon est lancé depuis 25 m de haut ; sa hauteur (en m) après t secondes vaut $h(t) = -5t^2 + 20t + 25$, pour $t \\in [0\\,;\\,5]$. Détermine la hauteur maximale atteinte et l'instant où elle est atteinte." },
    { cle: "deux rangées de fil le long d'une rivière", enonce: "Un éleveur dispose de 600 m de fil pour clôturer un pré rectangulaire le long d'une rivière (le côté de la rivière n'est pas clôturé). Il tend deux rangées de fil. Détermine les dimensions du pré dont l'aire est maximale, et cette aire." },
  ],
  },


  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge (ou le
  // label) du bloc d'exemple du cours (`src/content/chapters/4e/equations-inequations-second-degre.ts`).
  // Les deux démonstrations de § resoudre ont des labels distincts dans le cours (« … relations de
  // Viète », « … forme factorisée ») : elles aussi sont appariées par clé.
  'equations-inequations-second-degre': {
  resoudre: [
    { cle: 'mise en évidence — c = 0', enonce: "Résous l'équation $2x^2-6x=0$ par une méthode rapide, sans calculer le discriminant." },
    { cle: 'différence de deux carrés', enonce: "Résous l'équation $2x^2-18=0$ par une méthode rapide, sans calculer le discriminant." },
    { cle: 'carré parfait', enonce: "Résous l'équation $2x^2-12x+18=0$ en reconnaissant un carré parfait, sans calculer le discriminant." },
    { cle: 'formule du discriminant', enonce: "Démontre que les solutions de $ax^2+bx+c=0$ (avec $a \\neq 0$) sont $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$ lorsque $\\Delta = b^2-4ac \\geq 0$, et qu'il n'y a aucune solution réelle si $\\Delta < 0$." },
    { cle: 'cas général', enonce: "Résous l'équation $2x^2-10x+8=0$ à l'aide du discriminant." },
    { cle: 'coefficients irrationnels', enonce: "Résous l'équation $x^2+2\\sqrt{2}\\,x-6=0$, puis l'équation $x^2+6\\sqrt{2}\\,x+18=0$, en simplifiant les racines." },
    { cle: 'équation sans solution', enonce: "Montre que les équations $3x^2+12=0$ et $x^2-2x+5=0$ n'ont aucune solution réelle." },
    { cle: 'mise en évidence généralisée', enonce: "Résous l'équation $(x+2)^2=3(x+2)$ sans développer, en mettant en évidence un facteur commun." },
    { cle: 'relations de Viète', enonce: "On suppose $\\Delta \\geq 0$ ; les racines de $ax^2+bx+c=0$ sont alors $x_1 = \\dfrac{-b+\\sqrt{\\Delta}}{2a}$ et $x_2 = \\dfrac{-b-\\sqrt{\\Delta}}{2a}$. Démontre que $x_1+x_2 = -\\dfrac{b}{a}$ et que $x_1 \\cdot x_2 = \\dfrac{c}{a}$." },
    { cle: 'forme factorisée', enonce: "Démontre que, si $\\Delta \\geq 0$ et $x_1,x_2$ sont les racines de $ax^2+bx+c=0$, alors $a(x-x_1)(x-x_2) = ax^2+bx+c$." },
    { cle: 'application directe', enonce: "Écris une équation du second degré de la forme $x^2-Sx+P=0$ dont les solutions sont $x_1=2$ et $x_2=5$, à l'aide de la somme $S$ et du produit $P$ des racines." },
    { cle: 'Démonstration — racine évidente', enonce: "Démontre que, si $a+b+c=0$ (avec $a \\neq 0$), alors $1$ est une solution de l'équation $ax^2+bx+c=0$ et l'autre solution vaut $\\dfrac{c}{a}$." },
    { cle: 'racine évidente — a + b + c = 0', enonce: "Résous l'équation $3x^2 - 5x + 2 = 0$ sans calculer le discriminant, en repérant une racine évidente." },
    { cle: 'signe des racines', enonce: "Sans calculer les racines, détermine leur signe pour l'équation $x^2 - 3x - 10 = 0$, puis pour l'équation $2x^2 + 7x + 3 = 0$." },
    { cle: 'paramètre m — racine double', enonce: "Détermine les valeurs du réel m pour lesquelles l'équation $x^2 + mx + 4 = 0$ admet une racine double, puis discute le nombre de solutions selon m." },
    { cle: 'équation bicarrée', enonce: "Résous l'équation $x^4 - 5x^2 + 4 = 0$ à l'aide de la substitution $t = x^2$." },
  ],
  'signe-trinome': [
    { cle: 'symbole large', enonce: "Résous l'inéquation $x^2-x-6 \\geq 0$ en étudiant le signe du trinôme." },
    { cle: 'Δ < 0 : toujours du signe de a', enonce: "Résous les inéquations $x^2 + x + 1 > 0$ et $x^2 + x + 1 < 0$." },
    { cle: 'Δ = 0 : nul en un seul point', enonce: "Résous les inéquations $x^2 - 6x + 9 > 0$ et $x^2 - 6x + 9 \\le 0$." },
    { cle: "ramener à 0 d'abord", enonce: "Résous l'inéquation $x^2 < 4x$." },
    { cle: 'Démonstration — signe du trinôme', enonce: "Lorsque $\\Delta > 0$, on note $x_1 < x_2$ les racines du trinôme $ax^2+bx+c$. Démontre que le trinôme a le signe de $a$ à l'extérieur de $[x_1;x_2]$ et le signe opposé entre $x_1$ et $x_2$. Démontre ensuite que, si $\\Delta \\le 0$, il a le signe de $a$ partout où il ne s'annule pas." },
    { cle: 'lire f(x) ≥ k sur la parabole', enonce: "On donne la parabole d'équation $y=-x^2+4x+1$ et la droite $y=4$. Lis sur le graphique l'ensemble des solutions de l'inéquation $-x^2+4x+1 \\geq 4$, puis vérifie-le par le calcul." },
  ],
  'signe-produit': [
    { cle: '3 facteurs', enonce: "Étudie le signe du produit $(x-1) \\cdot x \\cdot (x-3)$ à l'aide d'un tableau de signes à 3 facteurs, puis résous l'inéquation $(x-1) \\cdot x \\cdot (x-3) > 0$." },
    { cle: 'facteur irréductible et facteur de pente négative', enonce: "Résous l'inéquation $(2 - x)\\left(x^2 + 2x + 5\\right) \\ge 0$ à l'aide d'un tableau de signes." },
  ],
  simplifier: [
    { cle: 'racine commune', enonce: "Simplifie la fraction rationnelle $\\dfrac{2x^2-6x}{x^2-x-6}$ : pose ses conditions d'existence, puis factorise le numérateur et le dénominateur." },
    { cle: 'facteurs opposés', enonce: "Simplifie la fraction rationnelle $\\dfrac{6-2x}{x^2-9}$, en posant ses conditions d'existence." },
    { cle: 'différence de deux carrés au numérateur', enonce: "Simplifie la fraction rationnelle $\\dfrac{x^2-4}{x+2}$, en posant sa condition d'existence." },
  ],
  'inconnue-denominateur': [
    { cle: 'racine étrangère', enonce: "Résous l'équation $\\dfrac{5}{x-2} = \\dfrac{3x-3}{x^2-x-2}$, en posant d'abord ses conditions d'existence." },
    { cle: 'toutes les solutions sont rejetées', enonce: "Résous l'équation $\\dfrac{1}{x-2} + \\dfrac{1}{x+2} = \\dfrac{4}{x^2-4}$, en posant d'abord ses conditions d'existence." },
  ],
  'inequations-rationnelles': [
    { cle: 'quotient simple', enonce: "Résous l'inéquation $\\dfrac{x-2}{x+1} \\geq 0$, en posant la condition d'existence et en construisant un tableau de signes faisant apparaître la valeur non définie." },
    { cle: 'second membre non nul', enonce: "Résous l'inéquation $\\dfrac{x}{x-1} \\le 2$, en posant la condition d'existence et en construisant un tableau de signes." },
    { cle: 'dénominateur au carré', enonce: "Résous l'inéquation $\\dfrac{x+3}{(x-1)^2} > 0$." },
  ],
  contexte: [
    { cle: 'touche-t-il le sol', enonce: "Un ballon est lancé vers le haut depuis une hauteur de 25 m ; sa hauteur (en mètres) après $t$ secondes vaut $h(t)=-5t^2+20t+25$. À quel instant touche-t-il le sol ?" },
    { cle: 'au-dessus du point de départ', enonce: "Un ballon est lancé vers le haut depuis une hauteur de 25 m ; sa hauteur (en mètres) après $t$ secondes vaut $h(t)=-5t^2+20t+25$. Pendant quel intervalle de temps se trouve-t-il au-dessus de son point de départ ?" },
    { cle: 'un enclos de 40 m de clôture', enonce: "Avec 40 m de clôture, on construit un enclos rectangulaire de côté x (en m), d'aire $A(x) = x(20-x)$, avec $0 < x < 20$. Détermine les valeurs de x pour lesquelles l'aire vaut au moins 96 m²." },
  ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge du bloc
  // d'exemple du cours (`src/content/chapters/4e/caracteristiques-fonctions-reference.ts`).
  'caracteristiques-fonctions-reference': {
    // Redécoupage du 17/12/2026 (16 points) : énoncés rangés sous l'id ACTUEL du point de leur exemple.
    'definition-fonction': [
      { cle: 'a comme carré', enonce: "Explique pourquoi la relation « a comme carré » est une fonction, alors que la relation « est le carré de » n'en est pas une. Montre-le aussi sur les courbes de $y = x^2$ et de $y^2 = x$, à l'aide d'une droite verticale." },
    ],
    domaine: [
      { cle: 'lire un domaine en trois morceaux', enonce: "La courbe d'une fonction f a trois morceaux : une asymptote verticale en $x = -1$, un rond plein en $(3\\,;1{,}25)$ qui termine le deuxième morceau, puis un troisième morceau qui commence par un rond vide en $(4\\,;-1)$. Détermine le domaine de f : écris chaque morceau par une inégalité et par un intervalle, puis donne $\\text{dom}\\,f$." },
    ],
    'image-zeros': [
      { cle: 'tout lire sur une même courbe', enonce: "Sur le graphique de $f(x) = \\dfrac{(x+3)(x-1)(x-4)}{4}$, lis les zéros de f, son ordonnée à l'origine, l'image de 2 et les antécédents de $-2{,}5$. Donne aussi le signe de $f(x)$." },
    ],
    parite: [
      { cle: 'vérifier la parité par le calcul', enonce: "Étudie la parité de $f(x) = x^3 - 4x$, de $g(x) = x^2 + 1$ et de $h(x) = x^2 + x$ : chacune est-elle paire, impaire, ou ni l'une ni l'autre ? Justifie par un calcul ou par un contre-exemple." },
    ],
    variations: [
      { cle: 'un maximum qui change', enonce: "La fonction $f(x) = 0{,}1x^3 - 1{,}2x$ est représentée sur $[-5\\,;5]$. Donne ses variations, puis son maximum et son minimum sur $[-3\\,;3]$ et sur $[-5\\,;5]$." },
    ],
    'resoudre-graphiquement': [
      { cle: 'résoudre graphiquement', enonce: "À l'aide du graphique de la fonction $f(x) = (x-1)^2 - 2$, définie sur ℝ, résous graphiquement $f(x) = 2$ et $f(x) > 2$, puis donne son ensemble image." },
      { cle: 'comparer deux fonctions', enonce: "On trace sur un même graphique les fonctions $f(x) = (x-1)^2 - 2$ et $g(x) = x - 1$. Résous graphiquement $f(x) = g(x)$ et $f(x) > g(x)$." },
      { cle: 'quand on ne sait pas calculer', enonce: "À l'aide de la courbe de $f(x) = x^3 - 3x$, donne des valeurs approchées des solutions de $x^3 - 3x = 1$, puis les solutions exactes de $x^3 - 3x = x$." },
    ],
    racines: [
      { cle: 'le domaine et le zéro', enonce: "Donne le domaine et le zéro de $f(x) = \\sqrt{x+3}$, de $g(x) = \\sqrt{2-x}$ et de $h(x) = -\\sqrt{x+3}$." },
    ],
    inverse: [
      { cle: 'un rectangle d', enonce: "Un rectangle a une aire de 12 cm². Sa base mesure b cm et sa hauteur h cm. Exprime h en fonction de b et donne le domaine imposé par la situation, puis trouve la base quand $h = 2{,}5$." },
    ],
    'valeur-absolue': [
      { cle: 'la courbe de |x', enonce: "Trace la courbe de $|x^2 - 2x - 3|$ à partir de celle de $x^2 - 2x - 3$. Explique ce que devient la partie de la courbe située sous l'axe Ox." },
    ],
    algebrique: [
      { cle: 'valeur absolue — deux équations', enonce: "Étudie algébriquement la fonction $f(x) = |2x-3| - 5$ : détermine sa condition d'existence, son domaine de définition et ses zéros." },
      { cle: 'niveau 2 — racine', enonce: "Étudie algébriquement la fonction $f(x) = \\sqrt{x+2} - x$ : détermine sa condition d'existence, son domaine de définition et ses zéros, en posant la condition de validité et en vérifiant chaque solution candidate." },
      { cle: 'niveau 2 — valeur absolue', enonce: "Étudie algébriquement la fonction $f(x) = |x-3| - 2x$ : détermine sa condition d'existence, son domaine de définition et ses zéros, en distinguant les deux cas selon le signe de $x-3$." },
      { cle: 'inverse', enonce: "Étudie algébriquement la fonction $f(x) = \\dfrac{1}{2x+4} - \\dfrac{1}{3}$ : détermine sa condition d'existence, son domaine de définition et ses zéros." },
      { cle: 'racine carrée', enonce: "Étudie algébriquement la fonction $f(x) = \\sqrt{2x-4} - \\dfrac{1}{2}$ : détermine sa condition d'existence, son domaine de définition et ses zéros." },
    ],
    transformations: [
      { cle: 'lire les 8 paramètres', enonce: "Pour $f(x) = -2\\sqrt{-2(x-1)} + 3$, identifie les paramètres de la formule unifiée (avec $g(x) = \\sqrt{x}$), détermine le domaine et le point caractéristique, puis construis la courbe étape par étape à partir de $\\sqrt{x}$." },
      { cle: 'inverse, translations', enonce: "Pour $f(x) = \\dfrac{1}{x-3} + 2$, identifie les transformations (TH et TV) appliquées à la fonction de référence $x \\mapsto \\dfrac{1}{x}$, puis donne les équations des asymptotes de son graphique." },
    ],
    'forme-canonique': [
      { cle: 'racine carrée — coefficient sous la racine', enonce: "Écris $f(x) = \\sqrt{4x-8}$ sous forme canonique en mettant le coefficient de $x$ en évidence sous la racine, puis donne CH et TH." },
      { cle: 'cube — coefficient de x', enonce: "Écris $f(x) = (2x-6)^3$ sous forme canonique en mettant le coefficient de $x$ en évidence dans le cube, puis donne CH et TH." },
      { cle: 'inverse — division', enonce: "Écris $f(x) = \\dfrac{2x+7}{x+3}$ sous la forme $\\dfrac{1}{x-TH} + TV$ en faisant apparaître $x+3$ au numérateur, puis donne TH et TV." },
      { cle: 'valeur absolue — facteur commun', enonce: "Écris $f(x) = |2x+6|$ sous la forme $EV \\cdot |x-TH| + TV$, puis donne TH, EV et TV." },
    ],
    'domaine-image-transformee': [
      { cle: 'suivre le domaine', enonce: "Une fonction $f$ a pour domaine $\\text{dom}\\,f = \\mathopen{]}-5\\,;\\,3]$ et pour ensemble image $\\text{im}\\,f = [-2\\,;\\,+\\infty\\mathclose{[}$. Son graphique subit une symétrie d'axe Ox (SOX), puis une translation horizontale TH de $-5$ ; on note $g$ la fonction obtenue. Détermine le domaine et l'ensemble image de $g$." },
    ],
  },

  // Appariement PAR CLÉ (build strict) — clé = badge ou label du bloc d'exemple du cours
  // (`src/content/chapters/4e/statistique-descriptive.ts`).
  'statistique-descriptive': {
  frequences: [
    { cle: 'liste brute, n = 20', enonce: "Voici le nombre de livres lus en un an par 20 élèves : 3 ; 5 ; 3 ; 7 ; 5 ; 12 ; 5 ; 3 ; 7 ; 5 ; 3 ; 12 ; 7 ; 5 ; 3 ; 7 ; 5 ; 12 ; 3 ; 5. Construis le tableau des effectifs : valeurs distinctes $x_i$ dans l'ordre croissant, effectifs $n_i$, fréquences $f_i$ (en %), effectifs cumulés et fréquences cumulées." },
  ],
  histogramme: [
    { cle: '4 classes, amplitude 2', enonce: "Voici le temps d'écran quotidien (en h) de 20 élèves : 1 ; 2 ; 3,5 ; 0,5 ; 6 ; 4 ; 1,5 ; 2,5 ; 5 ; 8 ; 0,5 ; 3 ; 1,8 ; 2,2 ; 4,5 ; 7 ; 1,2 ; 3,8 ; 5,5 ; 2,7. Répartis ces données dans les classes $[0\\,;2[$, $[2\\,;4[$, $[4\\,;6[$ et $[6\\,;8]$, donne l'effectif et la fréquence de chaque classe, puis construis l'histogramme." },
  ],
  moyenne: [
    { cle: 'données discrètes', enonce: "Calcule la moyenne pondérée $\\bar{x}$ de la série de valeurs $x_i=2,6,9,12$ et d'effectifs respectifs $n_i=5,8,4,3$." },
    { cle: 'données en classes', enonce: "Calcule une valeur approchée de la moyenne d'une série regroupée en classes $[0\\,;\\,4[$, $[4\\,;\\,8[$, $[8\\,;\\,12[$ et $[12\\,;\\,16[$, d'effectifs respectifs 5, 8, 4 et 3, en utilisant le centre de chaque classe." },
    { cle: 'la note à obtenir', enonce: "Léa a obtenu 12, 9 et 14 sur 20 aux trois premiers contrôles. Quelle note doit-elle obtenir au quatrième, qui compte autant que les autres, pour atteindre une moyenne de 12 ? Est-ce possible ?" },
  ],
  position: [
    { cle: 'données discrètes, n = 20', enonce: "Détermine la médiane, le premier quartile $Q_1$ et le troisième quartile $Q_3$ de la série de valeurs $x_i=2,6,9,12$ et d'effectifs respectifs $n_i=5,8,4,3$ (effectif total $n=20$), à l'aide de la règle du seuil strictement dépassé sur les effectifs cumulés." },
    { cle: 'liste brute ordonnée', enonce: "Détermine le mode de la série ordonnée suivante : 1,8 ; 1,8 ; 2,6 ; 2,6 ; 2,6 ; 2,6 ; 2,7 ; 2,9 ; 3,0 ; 3,1 ; 3,1 ; 3,1 ; 3,3 ; 3,3 ; 3,5 ; 3,9 ; 4,0 ; 4,1 ; 4,1 ; 4,3." },
    { cle: 'lire la médiane sur le polygone', enonce: "Une série est regroupée en classes $[0\\,;\\,4[$, $[4\\,;\\,8[$, $[8\\,;\\,12[$ et $[12\\,;\\,16[$, d'effectifs respectifs 5, 8, 4 et 3. Trace le polygone des effectifs cumulés, puis lis graphiquement la médiane." },
    { cle: 'classe modale', enonce: "Détermine la classe modale d'une série regroupée en classes $[0\\,;\\,4[$, $[4\\,;\\,8[$, $[8\\,;\\,12[$ et $[12\\,;\\,16[$, d'effectifs respectifs 5, 8, 4 et 3." },
    { cle: 'deux modes', enonce: "Détermine le ou les modes de la série : 2 ; 3 ; 3 ; 3 ; 5 ; 6 ; 7 ; 7 ; 7 ; 9." },
  ],
  dispersion: [
    { cle: 'x̄ donné, n = 24', enonce: "Calcule la variance puis l'écart-type de la série de valeurs $x_i=6,8,12,14$ et d'effectifs respectifs $n_i=5,8,4,7$ (effectif total $n=24$), sachant que $\\bar{x}=10$." },
    { cle: 'la série des sections 3 et 4', enonce: "Calcule la variance puis l'écart-type de la série de valeurs $x_i=2,6,9,12$ et d'effectifs respectifs $n_i=5,8,4,3$, sachant que $\\bar{x}=6{,}5$ (écart-type au centième, à partir de la variance arrondie à 2 décimales)." },
    { cle: 'conversion en degrés Fahrenheit', enonce: "Une série de températures a pour moyenne 15 °C, médiane 14 °C, étendue 12 °C, variance 16 et écart-type 4 °C. On convertit chaque température en degrés Fahrenheit : on la multiplie par 1,8, puis on ajoute 32. Sans recalculer les valeurs une à une, détermine la moyenne, la médiane, l'étendue, la variance et l'écart-type des températures en degrés Fahrenheit." },
  ],
  tchebychev: [
    { cle: 'k = 2', enonce: "À l'aide de l'inégalité de Bienaymé-Tchebychev, détermine le pourcentage minimal des valeurs d'une série qui se trouvent dans l'intervalle $[\\bar{x}-2\\sigma\\,;\\,\\bar{x}+2\\sigma]$." },
    { cle: 'à partir du pourcentage', enonce: "On veut qu'au moins 95 % des valeurs d'une série se trouvent dans l'intervalle $[\\bar{x}-k\\sigma\\,;\\,\\bar{x}+k\\sigma]$. À l'aide de l'inégalité de Bienaymé-Tchebychev, détermine la valeur de k à utiliser." },
    { cle: '40 élèves', enonce: "Une classe de 40 élèves a obtenu une moyenne de 12 avec un écart-type de 2. À l'aide de l'inégalité de Bienaymé-Tchebychev, détermine le nombre minimal d'élèves dont la note est comprise entre 8 et 16." },
  ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge (ou le
  // label) du bloc d'exemple du cours (`src/content/chapters/4e/cercle-trigonometrique-triangles.ts`).
  // Les blocs sans badge ni label (§ remarquables n° 1 et 2) restent appariés par position : entrée texte
  // simple au même rang. Redécoupage du 15/12/2026 : l'ancien « triangle » réparti entre loi-sinus, loi-cosinus, aire-triangle.
  'cercle-trigonometrique-triangles': {
    cercle: [
      { cle: 'réduire puis situer', enonce: "Pour un angle de 430°, détermine son angle réduit dans $[0°\\,;\\,360°[$, son quadrant, l'angle du premier quadrant, puis les signes de son sinus, de son cosinus et de sa tangente." },
      { cle: 'angle négatif', enonce: "Pour un angle de −120°, détermine son angle réduit dans $[0°\\,;\\,360°[$, son quadrant et l'angle du premier quadrant, puis les signes de son sinus, de son cosinus et de sa tangente." },
      { cle: "plus d'un tour", enonce: "Pour un angle de 1000°, détermine son angle réduit dans $[0°\\,;\\,360°[$, son quadrant et l'angle du premier quadrant, puis les signes de son sinus, de son cosinus et de sa tangente." },
    ],
    identite: [
      { cle: 'Formule', enonce: "Énonce l'identité fondamentale $\\cos^2\\theta + \\sin^2\\theta = 1$, valable pour tout angle $\\theta$, et explique comment elle permet de retrouver $\\cos\\theta$ à partir de $\\sin\\theta$ (ou l'inverse)." },
      { cle: 'sin θ = 3⁄5', enonce: "Sachant que $\\sin\\theta = \\dfrac{3}{5}$ et que $\\theta \\in\\ ]90°\\,;\\,180°[$, calcule la valeur exacte de $\\cos\\theta$ et de $\\tan\\theta$." },
      { cle: 'cos θ = −1⁄3', enonce: "Sachant que $\\cos\\theta = -\\dfrac{1}{3}$ et que $\\theta \\in\\ ]180°\\,;\\,270°[$, calcule la valeur exacte de $\\sin\\theta$ et de $\\tan\\theta$." },
      { cle: 'à partir de tan θ', enonce: "Sachant que $\\tan\\theta = 2$ et que $\\theta \\in\\ ]180°\\,;\\,270°[$, calcule la valeur exacte de $\\cos\\theta$ et de $\\sin\\theta$ à l'aide de la relation $1 + \\tan^2\\theta = \\dfrac{1}{\\cos^2\\theta}$." },
      { cle: 'Démonstration — la relation entre tan θ et cos θ', enonce: "Démontre que, pour tout angle $\\theta$ tel que $\\cos\\theta \\neq 0$, $1 + \\tan^2\\theta = \\dfrac{1}{\\cos^2\\theta}$." },
    ],
    remarquables: [
      { cle: 'triangle rectangle isocèle', enonce: "À l'aide d'un triangle rectangle isocèle dont les côtés de l'angle droit mesurent 1, démontre que $\\sin 45° = \\cos 45° = \\dfrac{\\sqrt{2}}{2}$, puis déduis-en $\\tan 45°$." },
      { cle: 'demi-triangle équilatéral', enonce: "Sachant que $\\sin 60° = \\dfrac{\\sqrt{3}}{2}$, $\\cos 60° = \\dfrac{1}{2}$ et $\\tan 60° = \\sqrt{3}$, déduis-en les valeurs exactes de $\\sin 30°$, $\\cos 30°$ et $\\tan 30°$, en utilisant le fait que 30° et 60° sont les deux angles aigus d'un même triangle rectangle." },
      { cle: 'quadrant III', enonce: "Calcule la valeur exacte de $\\cos 210°$ sans calculatrice, en passant par l'angle du premier quadrant." },
      { cle: 'quadrants II et IV', enonce: "Calcule sans calculatrice la valeur exacte de $\\tan 150°$ et de $\\sin 315°$." },
    ],
    associes: [
      { cle: 'Démonstration — les règles des angles associés', enonce: "Démontre que, pour tout angle $\\theta$ : $\\sin(180°-\\theta)=\\sin\\theta$ et $\\cos(180°-\\theta)=-\\cos\\theta$ ; $\\sin(-\\theta)=-\\sin\\theta$ et $\\cos(-\\theta)=\\cos\\theta$ ; $\\sin(180°+\\theta)=-\\sin\\theta$ et $\\cos(180°+\\theta)=-\\cos\\theta$ ; $\\sin(90°-\\theta)=\\cos\\theta$ et $\\cos(90°-\\theta)=\\sin\\theta$. Déduis-en $\\tan(180°-\\theta)$ et $\\tan(90°-\\theta)$." },
      { cle: 'à partir de sin 35°', enonce: "Sachant que $\\sin 35° \\approx 0{,}574$ et $\\cos 35° \\approx 0{,}819$, détermine sans calculatrice $\\sin 145°$ et $\\cos 215°$, en nommant la famille d'angles associés utilisée." },
      { cle: 'enchaîner deux familles', enonce: "Sachant que $\\sin 67° \\approx 0{,}921$ et $\\cos 67° \\approx 0{,}391$, détermine $\\sin 157°$ sans calculatrice, en enchaînant deux familles d'angles associés." },
      { cle: 'retrouver la règle de 90° + θ', enonce: "Exprime $\\sin(90°+\\theta)$ et $\\cos(90°+\\theta)$ en fonction de $\\sin\\theta$ et $\\cos\\theta$, en enchaînant deux familles d'angles associés, puis applique le résultat à $\\theta = 35°$." },
      { cle: 'appliquer 90° + θ', enonce: "Sans calculatrice, calcule les valeurs exactes de $\\sin 120°$, $\\cos 120°$ et $\\tan 120°$ en écrivant $120° = 90° + 30°$." },
      { cle: "valeur exacte d'une expression", enonce: "Calcule sans calculatrice la valeur exacte de $\\sin 150° + \\cos 240° \\cdot \\tan 315°$." },
    ],
    equations: [
      { cle: 'cos α = −1⁄2', enonce: "Résous l'équation $\\cos\\alpha = -\\dfrac{1}{2}$ pour $\\alpha \\in [0°\\,;\\,360°[$." },
      { cle: 'sin α = −√2⁄2', enonce: "Résous l'équation $\\sin\\alpha = -\\dfrac{\\sqrt{2}}{2}$ pour $\\alpha \\in [0°\\,;\\,360°[$." },
      { cle: 'tan α = −√3', enonce: "Résous l'équation $\\tan\\alpha = -\\sqrt{3}$ pour $\\alpha \\in [0°\\,;\\,360°[$." },
      { cle: 'sin α = sin 40°', enonce: "Résous l'équation $\\sin\\alpha = \\sin 40°$ pour $\\alpha \\in [0°\\,;\\,360°[$." },
      { cle: 'sin α = sin 200°', enonce: "Résous l'équation $\\sin\\alpha = \\sin 200°$ pour $\\alpha \\in [0°\\,;\\,360°[$." },
      { cle: 'cos α = 0,3', enonce: "À l'aide de la calculatrice, résous l'équation $\\cos\\alpha = 0{,}3$ pour $\\alpha \\in [0°\\,;\\,360°[$ (angles au dixième de degré)." },
      { cle: '4 sin² α − 3 = 0', enonce: "Résous l'équation $4\\sin^2\\alpha - 3 = 0$ pour $\\alpha \\in [0°\\,;\\,360°[$." },
      { cle: 'sin α · (2 cos α − 1) = 0', enonce: "Résous l'équation $\\sin\\alpha \\cdot (2\\cos\\alpha - 1) = 0$ pour $\\alpha \\in [0°\\,;\\,360°[$." },
    ],
    'loi-sinus': [
      { cle: 'Démonstration — la loi des sinus', enonce: "Démontre la loi des sinus : dans tout triangle $ABC$, $\\dfrac{a}{\\sin\\hat{A}} = \\dfrac{b}{\\sin\\hat{B}} = \\dfrac{c}{\\sin\\hat{C}}$." },
      { cle: 'AAS —', enonce: "Dans le triangle $ABC$, on donne $\\hat{A} = 40°$, $\\hat{B} = 75°$ et $c = 10$. Calcule $\\hat{C}$, puis les côtés $a$ et $b$ (au centième)." },
      { cle: 'Démonstration — combien de triangles en SSA ?', enonce: "Dans le triangle $ABC$, on donne un angle aigu $\\hat{A}$ et les côtés $b = AC$ et $a = BC$ ; on note $h = b\\sin\\hat{A}$. Démontre qu'aucun triangle ne convient si $a < h$, qu'un seul convient si $a = h$ ou si $a \\geq b$, et que deux conviennent si $h < a < b$." },
      { cle: 'SSA —', enonce: "Dans le triangle $ABC$, on donne $\\hat{A} = 30°$, $b = 8$ et $a = 5$. Détermine combien de triangles conviennent, puis calcule pour chacun $\\hat{B}$, $\\hat{C}$ (au dixième de degré) et $c$ (au centième)." },
    ],
    'loi-cosinus': [
      { cle: 'SSS —', enonce: "Dans le triangle $ABC$, on donne $a = 7$, $b = 5$ et $c = 8$. Calcule ses trois angles (au dixième de degré)." },
      { cle: 'Démonstration — la loi des cosinus', enonce: "Démontre la loi des cosinus : dans tout triangle $ABC$, $a^2 = b^2+c^2-2bc\\cos\\hat{A}$." },
      { cle: 'SAS', enonce: "Dans le triangle $ABC$, on donne $b=8$, $c=6$ et $\\hat{A}=60°$. Calcule le côté $a$, les angles $\\hat{B}$ et $\\hat{C}$, puis l'aire du triangle (longueurs et aire au centième, angles au dixième de degré)." },
    ],
    'aire-triangle': [
      { cle: "Démonstration — l'aire d'un triangle", enonce: "Démontre que l'aire de tout triangle $ABC$ vaut $\\dfrac{1}{2}\\,bc\\sin\\hat{A}$." },
      { cle: "aire d'un quadrilatère", enonce: "Le quadrilatère convexe $ABCD$ a pour côtés $AB = 6$, $AD = 5$, $BC = 4$ et $CD = 5$, avec $\\hat{A} = 70°$. Calcule son aire (au centième)." },
    ],
    triangulation: [
      { cle: 'côté partagé', enonce: "Un terrain a la forme du quadrilatère $ABCD$, partagé en deux triangles par la diagonale $[AC]$. On mesure $AB = 12$ m, $BC = 15$ m, $\\widehat{ABC} = 80°$, $\\widehat{CAD} = 45°$ et $\\widehat{ACD} = 60°$. Calcule la longueur du côté $[CD]$." },
      { cle: 'angle partagé depuis un seul point', enonce: "Depuis un point $O$, on vise un repère $M$ situé à 6 m de hauteur sur un mât vertical (angle d'élévation de 20°), puis le sommet $T$ du mât (angle d'élévation de 50°). Calcule la hauteur totale du mât." },
      { cle: 'hauteur inaccessible', enonce: "Depuis un point $A$, l'angle d'élévation vers le sommet $S$ d'une tour vaut $\\alpha = 28°$. On s'approche de 40 m de la tour, jusqu'au point $B$ aligné avec $A$ et le pied $F$ de la tour : l'angle d'élévation vaut alors $\\beta = 52°$. Calcule la hauteur de la tour." },
      { cle: 'deux navires', enonce: "Deux navires quittent le même port $O$ vers les destinations $A$ et $B$, distantes de 40 km. On connaît les angles $\\widehat{OAB} = 50°$ et $\\widehat{OBA} = 60°$. Il reste au premier navire 10 km à parcourir, au second 8 km. Quelle distance sépare alors les deux navires ?" },
    ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge du bloc
  // d'exemple du cours (`src/content/chapters/4e/geometrie-dans-espace.ts`).
  'geometrie-dans-espace': {
    position: [
      { cle: 'cube ABCDEFGH', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, face supérieure $EFGH$, $E$ au-dessus de $A$, $G$ au-dessus de $C$), détermine la position relative de la droite $(AG)$ et du plan $(EFGH)$ en justifiant, puis précise leur éventuel point d'intersection." },
      { cle: 'une droite parallèle au plan', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$), détermine la position relative de la droite $(AB)$ et du plan $(EFGH)$, en justifiant." },
    ],
    section: [
      { cle: '4 faces traversées', enonce: "Un plan coupe les 4 arêtes verticales du parallélépipède rectangle $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$). On connaît les points $P$ sur $[AE]$, $Q$ sur $[BF]$ et $R$ sur $[CG]$, à trois hauteurs différentes. Explique comment construire la section du parallélépipède par ce plan, en justifiant chaque côté tracé, en particulier la construction du quatrième sommet $S$ sur l'arête $[DH]$." },
      { cle: 'tétraèdre', enonce: "Dans un tétraèdre $ABCD$, on place $P$ sur $[AB]$, $Q$ sur $[AC]$ et $R$ sur $[BD]$, la droite $(PQ)$ n'étant pas parallèle à $(BC)$. Explique comment construire la section du tétraèdre par le plan $(PQR)$, en justifiant la construction du point auxiliaire." },
      { cle: 'deux sommets par face traversée', enonce: "Un plan $\\pi$, qui ne passe par aucun sommet d'un solide, traverse une face convexe de ce solide. Démontre que la section du solide par $\\pi$ a exactement deux sommets sur cette face." },
      { cle: 'section triangulaire', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$, $F$ au-dessus de $B$), $P$ est sur $[AB]$, $Q$ sur $[BC]$ et $R$ sur $[BF]$. Construis la section du cube par le plan $(PQR)$ et précise sa nature." },
    ],
    ombre: [
      { cle: 'objet à 2 points', enonce: "Une barre rigide relie les sommets de deux piquets verticaux plantés dans un sol plan. L'ombre d'un autre piquet donne la direction des rayons du soleil. Explique comment construire l'ombre complète de la barre sur le sol, en justifiant la construction." },
      { cle: 'les ombres de deux poteaux verticaux sont parallèles', enonce: "Au soleil, les rayons sont parallèles. Deux poteaux verticaux sont plantés dans un sol plan. Démontre que les droites qui portent leurs ombres sont parallèles (ou confondues)." },
      { cle: 'passent par L₀', enonce: "Une lampe ponctuelle $L$ éclaire un sol plan ; $L_0$ est le point du sol situé à la verticale de $L$. Démontre que la droite qui porte l'ombre d'un poteau vertical, planté ailleurs qu'en $L_0$, passe par $L_0$." },
    ],
    'deux-droites': [
      { cle: 'Démonstration — (AB) et (CG) sont gauches', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$, $G$ au-dessus de $C$), démontre que les droites $(AB)$ et $(CG)$ sont gauches." },
      { cle: 'trois paires de droites dans le cube', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$), détermine la position relative des droites $(AG)$ et $(CE)$, puis de $(BD)$ et $(FH)$, puis de $(EB)$ et $(DG)$. Justifie chaque réponse." },
    ],
    'deux-plans': [
      { cle: "Démonstration par l", enonce: "Démontre que si un plan $\\pi$ coupe deux plans parallèles $\\alpha$ et $\\alpha'$ suivant des droites $d$ et $d'$, alors $d$ et $d'$ sont parallèles." },
      { cle: 'deux plans parallèles coupés par un troisième', enonce: "Dans le cube $ABCDEFGH$, le plan $(ACGE)$ coupe la base $(ABCD)$ et la face $(EFGH)$. Que peut-on dire des droites $(AC)$ et $(EG)$ ? Justifie." },
      { cle: 'deux noms pour un même plan', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$, $F$ au-dessus de $B$), $I$ est le milieu de $[AE]$ et $J$ celui de $[BF]$. Détermine la position relative des plans $(ABJ)$ et $(EFI)$, en justifiant." },
      { cle: 'Démonstration — la propriété 2', enonce: "Soit $\\alpha$ et $\\alpha'$ deux plans parallèles, et $d$ une droite qui coupe $\\alpha$ en un seul point. Démontre que $d$ coupe aussi $\\alpha'$ en un seul point." },
      { cle: 'la droite commune passe par le point commun', enonce: "Deux plans distincts $\\alpha$ et $\\beta$ ont un point commun $A$ ; on admet qu'ils ont une droite commune $d$. Démontre, par l'absurde, que $d$ passe par $A$." },
    ],
    'trois-plans': [
      { cle: 'trois plans du cube sans point commun', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$), les plans $(ABC)$, $(ABF)$ et $(DCF)$ ont-ils un seul point commun, une droite commune ou aucun point commun ? Justifie." },
      { cle: "les droites d'intersection de trois plans", enonce: "Trois plans distincts sont sécants deux à deux. Démontre que leurs trois droites d'intersection sont soit concourantes en un même point, soit parallèles, soit confondues." },
    ],
    'parallelisme': [
      { cle: 'deux plans parallèles dans le cube', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$), démontre que les plans $(AFH)$ et $(BDG)$ sont parallèles." },
      { cle: 'une droite parallèle à un plan', enonce: "Dans le tétraèdre $ABCD$, $I$ est le milieu de $[DA]$ et $J$ celui de $[DB]$. Démontre que la droite $(IJ)$ est parallèle au plan $(ABC)$." },
      { cle: "le critère de parallélisme d'une droite et d'un plan", enonce: "Une droite $d$ est parallèle à une droite $d'$ d'un plan $\\alpha$, et elle n'est pas incluse dans $\\alpha$. Démontre que $d$ n'a aucun point commun avec $\\alpha$." },
    ],
    'point-de-percee': [
      { cle: 'point de percée hors du solide', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$, $F$ au-dessus de $B$), $J$ est le milieu de $[BF]$. Construis le point de percée $K$ de la droite $(AJ)$ dans le plan $(EFGH)$ et précise sa position." },
      { cle: 'une perche au-dessus du sol', enonce: "Une perche droite est tenue au-dessus d'un sol plat ; ses bouts sont $M$ et $N$, et l'on connaît leurs pieds $M_1$ et $N_1$ (les points du sol situés à leur verticale). Explique comment construire le point où la droite $(MN)$ perce le sol, en justifiant le choix du plan auxiliaire." },
    ],
    'intersection-plans': [
      { cle: 'intersection de deux plans', enonce: "Dans le cube $ABCDEFGH$, détermine la droite d'intersection des plans $(ACGE)$ et $(BDHF)$." },
      { cle: 'le théorème du toit', enonce: "Deux plans sécants $\\alpha$ et $\\beta$ se coupent suivant une droite $\\Delta$. Le plan $\\alpha$ contient une droite $d$, le plan $\\beta$ une droite $d'$, et $d \\parallel d'$. Démontre que $\\Delta$ est parallèle à $d$ (ou confondue avec $d$)." },
      { cle: 'un point commun et une direction', enonce: "Dans le cube $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$, $F$ au-dessus de $B$), détermine la droite d'intersection des plans $(ABG)$ et $(DCF)$." },
      { cle: 'trois points alignés sur une pyramide', enonce: "Dans la pyramide $SABC$, $M$, $N$ et $P$ sont des points des arêtes $[SA]$, $[SB]$ et $[SC]$, distincts des sommets. Les droites $(MN)$ et $(AB)$ se coupent en $I$, $(NP)$ et $(BC)$ en $J$, $(MP)$ et $(AC)$ en $K$. Démontre que $I$, $J$ et $K$ sont alignés." },
    ],
    'point-de-fuite': [
      { cle: 'des fuyantes parallèles ont un même point de fuite', enonce: "En perspective centrale, l'œil $O$ regarde à travers une vitre plane. Deux droites $d_1$ et $d_2$ sont parallèles, et non parallèles à la vitre. Démontre que leurs images sur la vitre passent par un même point." },
      { cle: "le milieu d'une fuyante par les diagonales", enonce: "Un rectangle $ABCD$ est dessiné en perspective centrale ; ses côtés $[AD]$ et $[BC]$ sont parallèles à la vitre. Démontre que, sur le dessin, la parallèle à ces côtés menée par le point d'intersection des diagonales coupe $[AB]$ en l'image de son vrai milieu." },
    ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge (ou le
  // label) du bloc d'exemple du cours (`src/content/chapters/4e/calcul-vectoriel.ts`).
  'calcul-vectoriel': {
    chasles: [
      { cle: 'chaîne de 3 vecteurs', enonce: "Réduis la somme $\\vec{AB}+\\vec{BC}+\\vec{CD}$ à un seul vecteur, à l'aide de la relation de Chasles." },
      { cle: 'démontrer une égalité vectorielle', enonce: "Démontre que $\\vec{AB}+\\vec{CD}=\\vec{AD}+\\vec{CB}$, quels que soient les points $A$, $B$, $C$ et $D$." },
      { cle: 'un point défini par une égalité', enonce: "Le point $M$ vérifie $2\\vec{MA}+\\vec{MB}=\\vec{0}$. Exprime $\\vec{AM}$ en fonction de $\\vec{AB}$." },
      { cle: 'réordonner et retourner', enonce: "Réduis l'expression $\\vec{AB}+\\vec{CD}+\\vec{BC}-\\vec{AD}$ à l'aide de la relation de Chasles." },
      { cle: 'le milieu par Chasles', enonce: "Soit $I$ le milieu de $[AB]$. Démontre que $\\vec{IA}+\\vec{IB}=\\vec{0}$, puis que, pour tout point $M$, $\\vec{MA}+\\vec{MB}=2\\vec{MI}$." },
      { cle: 'sommes dans un hexagone régulier', enonce: "$ABCDEF$ est un hexagone régulier de centre $O$. Écris chaque somme comme un seul vecteur, nommé par deux points de la figure : $\\vec{OA}+\\vec{OC}$, $\\vec{AB}+\\vec{CD}$ et $\\vec{AB}+\\vec{DE}$." },
    ],
    composantes: [
      { cle: 'composantes de AB', enonce: "On donne les points $A(2\\,;\\,-1)$ et $B(5\\,;\\,3)$. Calcule les composantes du vecteur $\\vec{AB}$." },
    ],
    additionReperes: [
      { cle: 'somme de deux vecteurs', enonce: "On donne $\\vec{u}\\begin{pmatrix}2\\\\3\\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix}-1\\\\4\\end{pmatrix}$. Calcule les composantes du vecteur $\\vec{u}+\\vec{v}$." },
    ],
    multiplicationReperes: [
      { cle: 'vecteur nommé', enonce: "On donne $\\vec{u}\\begin{pmatrix}2\\\\-1\\end{pmatrix}$ et les points $A(3\\,;\\,5)$ et $B(6\\,;\\,2)$. Calcule les composantes du vecteur $3\\vec{u}-\\vec{AB}$." },
      { cle: 'décomposer un vecteur en repère', enonce: "Décompose le vecteur $\\vec{u}\\begin{pmatrix}5\\\\1\\end{pmatrix}$ selon les vecteurs $\\vec{v}\\begin{pmatrix}1\\\\1\\end{pmatrix}$ et $\\vec{w}\\begin{pmatrix}1\\\\-1\\end{pmatrix}$, c'est-à-dire trouve les réels $a$ et $b$ tels que $\\vec{u}=a\\vec{v}+b\\vec{w}$." },
    ],
    norme: [
      { cle: 'Pythagore', enonce: "Démontre que, pour deux points $A(x_A\\,;\\,y_A)$ et $B(x_B\\,;\\,y_B)$, $\\|\\vec{AB}\\| = \\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$." },
      { cle: 'la norme de k·u', enonce: "Démontre que, pour tout vecteur $\\vec{u}$ et tout réel $k$, $\\|k\\cdot\\vec{u}\\| = |k|\\cdot\\|\\vec{u}\\|$." },
      { cle: 'distance entre deux points', enonce: "Calcule la distance entre les points $A(1\\,;\\,1)$ et $B(4\\,;\\,5)$." },
      { cle: 'distance avec un paramètre', enonce: "On donne les points $A(1\\,;\\,2)$ et $B(x\\,;\\,6)$. Détermine les valeurs de $x$ pour lesquelles $AB = 5$." },
      { cle: "nature d'un triangle", enonce: "On donne les points $A(1\\,;\\,1)$, $B(4\\,;\\,2)$ et $C(0\\,;\\,4)$. Détermine la nature du triangle $ABC$ en calculant les longueurs de ses côtés." },
    ],
    relation: [
      { cle: 'translation puis milieu', enonce: "On donne le point $A(1\\,;\\,1)$ et le vecteur $\\vec{u}\\begin{pmatrix}4\\\\2\\end{pmatrix}$. Détermine les coordonnées du point $B$, image de $A$ par la translation de vecteur $\\vec{u}$, puis celles du milieu $M$ de $[AB]$." },
      { cle: "quatrième sommet d'un parallélogramme", enonce: "On donne les points $A(1\\,;\\,1)$, $B(5\\,;\\,2)$ et $C(6\\,;\\,5)$. Détermine les coordonnées du point $D$ tel que $ABCD$ soit un parallélogramme." },
      { cle: "symétrique d'un point", enonce: "On donne les points $A(1\\,;\\,2)$ et $B(4\\,;\\,3)$. Détermine les coordonnées du point $A'$, symétrique de $A$ par rapport à $B$." },
      { cle: 'les coordonnées du milieu', enonce: "On donne les points $A(x_A\\,;\\,y_A)$ et $B(x_B\\,;\\,y_B)$. À partir de l'égalité $\\vec{AM}=\\dfrac{1}{2}\\vec{AB}$, qui caractérise le milieu $M$ de $[AB]$, démontre que $x_M=\\dfrac{x_A+x_B}{2}$ et $y_M=\\dfrac{y_A+y_B}{2}$." },
      { cle: 'parallélogramme et diagonales de même milieu', enonce: "Dans un repère, on donne quatre points $A$, $B$, $C$ et $D$. Démontre que $\\vec{AB}=\\vec{DC}$ si et seulement si les segments $[AC]$ et $[BD]$ ont le même milieu : $ABCD$ est un parallélogramme si et seulement si ses diagonales ont le même milieu." },
      { cle: 'relation générale AM', enonce: "On donne les points $A(1\\,;\\,1)$ et $B(7\\,;\\,4)$. Détermine les coordonnées du point $M$ tel que $\\vec{AM}=\\dfrac{2}{3}\\vec{AB}$." },
    ],
    colinearite: [
      { cle: 'alignement', enonce: "Les points $A(0\\,;\\,0)$, $B(2\\,;\\,1)$ et $C(6\\,;\\,3)$ sont-ils alignés ? Justifie à l'aide du critère de colinéarité de deux vecteurs." },
      { cle: 'critère de colinéarité', enonce: "Démontre que deux vecteurs $\\vec{u}\\begin{pmatrix}x_u\\\\y_u\\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix}x_v\\\\y_v\\end{pmatrix}$ sont colinéaires si et seulement si $x_u\\cdot y_v - y_u\\cdot x_v = 0$." },
      { cle: 'trois points non alignés', enonce: "Les points $A(1\\,;\\,2)$, $B(3\\,;\\,3)$ et $C(6\\,;\\,5)$ sont-ils alignés ? Justifie par le calcul." },
      { cle: 'colinéarité avec un paramètre', enonce: "Détermine les valeurs de $x$ pour lesquelles les vecteurs $\\vec{u}\\begin{pmatrix}2\\\\x\\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix}x\\\\8\\end{pmatrix}$ sont colinéaires." },
      { cle: 'sans repère : trois points alignés', enonce: "$ABCD$ est un parallélogramme, $I$ est le milieu de $[DC]$ et $E$ est le point tel que $\\vec{DE}=\\dfrac{1}{3}\\vec{DB}$. Démontre que les points $A$, $E$ et $I$ sont alignés." },
      { cle: 'vecteur nul ou colinéaires pour tout a', enonce: "On donne $\\vec{u}\\begin{pmatrix}-4\\\\6\\end{pmatrix}$, $\\vec{v}\\begin{pmatrix}a\\\\2a\\end{pmatrix}$ et $\\vec{w}\\begin{pmatrix}2a\\\\-3a\\end{pmatrix}$. Pour quelles valeurs de $a$ le vecteur $\\vec{v}$ est-il colinéaire à $\\vec{u}$ ? Et le vecteur $\\vec{w}$ ? Commente les résultats." },
    ],
    orthogonalite: [
      { cle: 'angle droit', enonce: "On donne $\\vec{AB}\\begin{pmatrix}3\\\\4\\end{pmatrix}$ et $\\vec{AC}\\begin{pmatrix}-4\\\\3\\end{pmatrix}$. Le triangle $ABC$ est-il rectangle en $A$ ? Justifie." },
      { cle: 'cette formule', enonce: "Démontre que si $\\vec{u}\\begin{pmatrix}x_u\\\\y_u\\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix}x_v\\\\y_v\\end{pmatrix}$ sont orthogonaux, alors $x_u\\cdot x_v+y_u\\cdot y_v=0$." },
      { cle: 'Pythagore généralisé', enonce: "Dans un triangle $ABC$, on note $\\vec{AB}\\begin{pmatrix}x_1\\\\y_1\\end{pmatrix}$ et $\\vec{AC}\\begin{pmatrix}x_2\\\\y_2\\end{pmatrix}$. Démontre que $BC^2 = AB^2 + AC^2 - 2(x_1x_2+y_1y_2)$, puis déduis-en que $ABC$ est rectangle en $A$ si et seulement si $x_1x_2+y_1y_2=0$." },
      { cle: 'triangle donné par ses sommets', enonce: "On donne les points $A(1\\,;\\,1)$, $B(4\\,;\\,2)$ et $C(0\\,;\\,4)$. Le triangle $ABC$ est-il rectangle en $A$ ? Justifie à l'aide des composantes." },
      { cle: 'orthogonalité avec un paramètre', enonce: "Détermine la valeur de $x$ pour laquelle les vecteurs $\\vec{u}\\begin{pmatrix}x\\\\3\\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix}4\\\\-2\\end{pmatrix}$ sont orthogonaux." },
      { cle: "nature d'un quadrilatère", enonce: "On donne les points $A(1\\,;\\,0)$, $B(5\\,;\\,2)$, $C(4\\,;\\,4)$ et $D(0\\,;\\,2)$. Détermine la nature du quadrilatère $ABCD$ (parallélogramme, losange, rectangle ou carré). Justifie par des calculs vectoriels." },
      { cle: 'jamais colinéaires et orthogonaux', enonce: "Démontre que deux vecteurs non nuls ne peuvent pas être à la fois colinéaires et orthogonaux." },
      { cle: 'vecteur nul ou orthogonaux pour tout a', enonce: "On donne $\\vec{u}\\begin{pmatrix}4\\\\1\\end{pmatrix}$, $\\vec{v}\\begin{pmatrix}a\\\\2a\\end{pmatrix}$ et $\\vec{w}\\begin{pmatrix}a\\\\-4a\\end{pmatrix}$. Pour quelles valeurs de $a$ le vecteur $\\vec{v}$ est-il orthogonal à $\\vec{u}$ ? Et le vecteur $\\vec{w}$ ? Commente les résultats." },
    ],
    applications: [
      { cle: 'deux forces', enonce: "Deux forces de normes $F_1 = 50$ N et $F_2 = 30$ N s'appliquent au même point et forment entre elles un angle de 60°. Calcule la norme de leur résultante, puis l'angle qu'elle forme avec la force $\\vec{F_1}$ (au dixième de degré)." },
      { cle: 'le « + »', enonce: "Deux forces $\\vec{F_1}$ et $\\vec{F_2}$ s'appliquent au même point et forment un angle $\\theta$. Démontre que la norme $R$ de leur résultante vérifie $R^2 = F_1^2 + F_2^2 + 2F_1F_2\\cos\\theta$." },
      { cle: 'résultante par les composantes', enonce: "Deux forces de normes $F_1 = 50$ N et $F_2 = 30$ N forment un angle de 60°. En plaçant $\\vec{F_1}$ le long de l'axe horizontal, calcule les composantes de leur résultante, puis sa norme et l'angle qu'elle forme avec $\\vec{F_1}$." },
      { cle: 'traverser une rivière', enonce: "Un nageur traverse une rivière de largeur 40 m, où le courant, parallèle aux rives, va à 0,6 m/s. Il nage perpendiculairement aux rives à 0,8 m/s (vitesse par rapport à l'eau). Combien de temps dure la traversée, à quelle distance du point situé juste en face de son départ accoste-t-il, et quelle est sa vitesse réelle ?" },
      { cle: 'équilibre de trois forces', enonce: "Un lustre immobile est soumis à son poids $\\vec{F_1}\\begin{pmatrix}0\\\\-150\\end{pmatrix}$, à la tension d'un premier câble $\\vec{F_2}\\begin{pmatrix}-80\\\\80\\end{pmatrix}$ et à la tension $\\vec{F_3}$ d'un second câble (composantes en N). Détermine les composantes de $\\vec{F_3}$, son intensité (valeur exacte et arrondie au dixième) et l'angle qu'elle forme avec l'horizontale." },
      { cle: 'forces perpendiculaires', enonce: "Deux forces perpendiculaires, d'intensités 160 N et 120 N, s'appliquent au même point. Calcule l'intensité de leur résultante, puis l'angle qu'elle forme avec la force de 160 N (au dixième de degré)." },
      { cle: 'viser pour avancer plein sud', enonce: "Un hélicoptère vole à 130 km/h par rapport à l'air. Un vent d'est souffle à 50 km/h. Le pilote veut avancer plein sud. Détermine l'angle entre la direction qu'il doit viser et le sud (au dixième de degré), puis sa vitesse par rapport au sol." },
    ],
    directeur: [
      { cle: "vecteur directeur à partir de l'équation", enonce: "Donne un vecteur directeur de la droite $d$ d'équation $y = 2x - 1$, puis deux autres vecteurs directeurs de $d$." },
      { cle: 'pourquoi (1 ; m) dirige', enonce: "Démontre que le vecteur $\\begin{pmatrix}1\\\\m\\end{pmatrix}$ est un vecteur directeur de la droite $d$ d'équation $y = mx + p$." },
    ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge ou le
  // label du bloc d'exemple du cours (`src/content/chapters/4e/geometrie-analytique-plane.ts`).
  // Démonstrations D1–D11 (lot F de l'audit) : énoncés sans méthode.
  'geometrie-analytique-plane': {
    'vectorielle-parametriques': [
      { cle: 'la forme paramétrique, depuis', enonce: "La droite $d$ passe par $A(x_0\\,;\\,y_0)$ et admet $\\vec{u}\\begin{pmatrix}a\\\\b\\end{pmatrix}$, non nul, comme vecteur directeur. Démontre que $d$ admet la représentation paramétrique $\\begin{cases} x = x_0+t \\cdot a \\\\ y = y_0+t \\cdot b \\end{cases}$, avec $t \\in \\mathbb{R}$." },
      { cle: 'des paramétriques aux points de la droite', enonce: "La droite $d$ passe par $A(-1\\,;\\,4)$ et $B(1\\,;\\,3)$. Écris des équations paramétriques de $d$. Détermine le point où $d$ coupe l'axe $Ox$ et le nombre $z$ pour lequel $C(5\\,;\\,z)$ est sur $d$, puis dis si $E(3\\,;\\,1)$ est sur $d$." },
    ],
    'equation-cartesienne': [
      { cle: 'pourquoi (−b ; a) dirige', enonce: "Soit $d$ la droite d'équation $ax + by + c = 0$, avec $a$ et $b$ non tous deux nuls. Démontre que le vecteur $\\begin{pmatrix}-b\\\\a\\end{pmatrix}$ est un vecteur directeur de $d$." },
      { cle: '4 formes', enonce: "La droite $d$ passe par $A(1\\,;\\,1)$ et admet $\\vec{u}\\begin{pmatrix}2\\\\1\\end{pmatrix}$ comme vecteur directeur. Écris-en une équation paramétrique, une équation cartésienne, l'équation explicite en $y$ et l'équation explicite en $x$." },
      { cle: "des paramétriques à l'équation cartésienne", enonce: "La droite $d$ a pour équations paramétriques $\\begin{cases} x = -1+2t \\\\ y = 4-t \\end{cases}$. Détermine une équation cartésienne de $d$." },
    ],
    caracteristiques: [
      { cle: 'pente, angles', enonce: "Pour la droite $d : y = \\sqrt{3}\\,x + 2$, détermine sa pente, l'angle qu'elle forme avec l'axe $Ox$, l'angle qu'elle forme avec l'axe $Oy$ et son ordonnée à l'origine." },
      { cle: 'pente négative', enonce: "Pour la droite $d : 2x+2y-3=0$, détermine sa pente, l'angle qu'elle forme avec l'axe $Ox$, l'angle qu'elle forme avec l'axe $Oy$ et son ordonnée à l'origine." },
      { cle: 'angle non remarquable', enonce: "Pour la droite $d : y = 2x-3$, détermine sa pente, l'angle qu'elle forme avec l'axe $Ox$ et avec l'axe $Oy$ (au dixième de degré), puis son ordonnée à l'origine." },
      { cle: 'pente par deux points', enonce: "La droite $d$ passe par $A(-2\\,;\\,5)$ et $B(4\\,;\\,1)$. Calcule sa pente, puis l'angle qu'elle forme avec l'axe $Ox$, au dixième de degré près." },
      { cle: 'pourquoi la pente vaut tan', enonce: "Une droite $d$, non verticale, forme un angle $\\theta$ avec l'axe $Ox$. Démontre que sa pente $m$ vaut $\\tan\\theta$." },
    ],
    'ecrire-equation': [
      { cle: 'point et angle de 30° avec Oy', enonce: "La droite $d$ passe par $A(2\\,;\\,-1)$ et forme un angle de $30^\\circ$ avec l'axe $Oy$. Détermine un vecteur directeur de $d$ à coordonnées exactes, puis une équation de $d$." },
      { cle: 'par deux points, puis deux points de même abscisse', enonce: "Détermine une équation de la droite $d$ qui passe par $A(1\\,;\\,-2)$ et $B(3\\,;\\,4)$, puis une équation de la droite $e$ qui passe par $C(3\\,;\\,-1)$ et $D(3\\,;\\,4)$." },
    ],
    paralleles: [
      { cle: 'parallèle par un point', enonce: "Détermine une équation cartésienne de la droite $d'$ parallèle à $d : 3x-y+2=0$ et passant par $A(1\\,;\\,4)$." },
      { cle: 'ne diffèrent que par c', enonce: "Soit $d$ la droite d'équation $ax + by + c = 0$. Démontre que toute droite parallèle à $d$ admet une équation de la forme $ax + by + c' = 0$, puis que toute droite d'équation $ax + by + c' = 0$ est parallèle à $d$." },
      { cle: 'deux droites parallèles ont la même pente', enonce: "Deux droites non verticales ont pour pentes $m$ et $m'$. Démontre qu'elles sont parallèles si et seulement si $m = m'$." },
    ],
    perpendiculaires: [
      { cle: 'perpendiculaire par un point', enonce: "Détermine une équation cartésienne et un vecteur directeur de la droite $d'$ perpendiculaire à $d : x-2y+1=0$ et passant par $C(3\\,;\\,-1)$." },
      { cle: 'reconnaître la relation', enonce: "Les droites $d_1 : y = 2x+1$ et $d_2 : x+2y-4=0$ sont-elles parallèles, perpendiculaires, ou ni l'un ni l'autre ? Justifie." },
      { cle: "d'où vient m·m′", enonce: "Deux droites perpendiculaires, dont aucune n'est verticale, ont pour pentes $m$ et $m'$. Démontre que $m \\cdot m' = -1$." },
      { cle: "droite dépendant d'un paramètre", enonce: "Détermine la ou les valeurs du réel $m$ pour lesquelles la droite $d_m : (m^2-4)x+(m-2)y+3=0$ est horizontale." },
    ],
    intersection: [
      { cle: 'substitution', enonce: "Détermine la position relative des droites $d_1 : x-2y+1=0$ et $d_2 : 2x+y-5=0$ puis, si elles sont sécantes, les coordonnées de leur point d'intersection." },
      { cle: 'parallèles ou confondues', enonce: "Détermine la position relative des droites $d_1 : 2x-4y+2=0$ et $d_2 : x-2y+1=0$, puis celle de $d_2$ et $d_3 : x-2y+5=0$." },
      { cle: 'une droite sous forme paramétrique', enonce: "Détermine le point d'intersection des droites $d_1 : \\begin{cases} x = 1+2t \\\\ y = 3-t \\end{cases}$ et $d_2 : x+y-6=0$." },
    ],
    distance: [
      { cle: 'distance point-droite', enonce: "Calcule la distance du point $C(-7\\,;\\,7)$ à la droite $d : 4x-3y-1=0$ sans formule toute faite : construis la perpendiculaire à $d$ passant par $C$, détermine son pied $H$, puis calcule $\\|\\vec{CH}\\|$." },
      { cle: 'les coordonnées du symétrique', enonce: "Soit $H(x_H\\,;\\,y_H)$ le projeté orthogonal du point $A(x_A\\,;\\,y_A)$ sur une droite $d$. Démontre que le symétrique $A'$ de $A$ par rapport à $d$ a pour coordonnées $(2x_H - x_A\\,;\\,2y_H - y_A)$." },
      { cle: 'hauteurs et orthocentre', enonce: "Dans le triangle de sommets $A(0\\,;\\,0)$, $B(6\\,;\\,0)$ et $C(2\\,;\\,4)$, détermine une équation des hauteurs issues de $A$ et de $B$, puis les coordonnées de l'orthocentre $H$." },
      { cle: 'distance entre deux droites parallèles', enonce: "Calcule la distance entre les droites parallèles $d_1 : y = 2x+1$ et $d_2 : y = 2x-4$, sans formule toute faite." },
    ],
    'notion-lieu': [
      { cle: 'la médiatrice comme lieu', enonce: "Détermine une équation du lieu des points $M(x\\,;\\,y)$ équidistants de $A(1\\,;\\,2)$ et $B(5\\,;\\,4)$, puis reconnais ce lieu." },
      { cle: "à une distance donnée d'une droite", enonce: "Détermine les équations du lieu des points situés à la distance $10$ de la droite $d \\equiv 3x+4y-12=0$." },
      { cle: 'la médiatrice, en coordonnées', enonce: "Soient $A$ et $B$ deux points distincts. Démontre que l'ensemble des points $M$ tels que $MA = MB$ est une droite, perpendiculaire à $(AB)$ et passant par le milieu de $[AB]$." },
    ],
    cercle: [
      { cle: "l'équation du cercle, par Pythagore", enonce: "Démontre que le cercle de centre $C(x_0\\,;\\,y_0)$ et de rayon $r$ a pour équation $(x-x_0)^2+(y-y_0)^2=r^2$." },
      { cle: 'la tangente est perpendiculaire au rayon', enonce: "Soit un cercle de centre $C$ et $P$ un point de ce cercle. Démontre que la droite qui passe par $P$, perpendiculaire à $(CP)$, n'a aucun autre point commun avec le cercle." },
      { cle: 'rayon indirect', enonce: "Écris l'équation du cercle de centre $C(1\\,;\\,1)$ passant par le point $P(4\\,;\\,5)$." },
      { cle: 'compléter le carré', enonce: "Montre que l'équation $2x^2+2y^2-8x+12y-24=0$ est celle d'un cercle, puis détermine son centre et son rayon." },
      { cle: 'un second membre négatif', enonce: "L'équation $x^2+y^2-2x+4y+10=0$ est-elle celle d'un cercle ? Justifie en complétant les carrés." },
      { cle: 'tangente en un point du cercle', enonce: "Écris une équation de la tangente au cercle $(x-1)^2+(y-1)^2=25$ en son point $P(4\\,;\\,5)$." },
      { cle: 'cercle passant par trois points', enonce: "Détermine une équation du cercle qui passe par les points $A(4\\,;\\,5)$, $B(-2\\,;\\,5)$ et $C(6\\,;\\,1)$." },
      { cle: 'droite et cercle : distance et rayon', enonce: "Détermine la position relative de la droite $d : x+2y+5=0$ et du cercle $\\Gamma : x^2+y^2-6x-2y-8=0$ en comparant la distance du centre de $\\Gamma$ à $d$ avec le rayon." },
    ],
    'equation-parabole': [
      { cle: "l'équation x² = 2py", enonce: "Démontre que la parabole de foyer $F\\left(0\\,;\\,\\dfrac{p}{2}\\right)$ et de directrice $y=-\\dfrac{p}{2}$, avec $p \\neq 0$, a pour équation $x^2=2py$." },
      { cle: 'le foyer de la parabole y = ax²', enonce: "Soit $a \\neq 0$. Démontre que la parabole d'équation $y = ax^2$ a pour foyer $F\\left(0\\,;\\,\\dfrac{1}{4a}\\right)$ et pour directrice la droite $y = -\\dfrac{1}{4a}$." },
      { cle: 'axe vertical', enonce: "Une parabole d'axe vertical a pour sommet $S(1\\,;\\,-1)$ et pour foyer $F(1\\,;\\,1)$. Détermine son paramètre $p$, son équation et l'équation de sa directrice." },
      { cle: 'équation développée', enonce: "Pour la parabole d'équation $y^2-6y-4x+5=0$, détermine son sommet, son paramètre $p$, son foyer et l'équation de sa directrice." },
      { cle: 'p négatif', enonce: "Une parabole d'axe vertical a pour sommet $S(2\\,;\\,1)$ et pour foyer $F(2\\,;\\,-1)$. Détermine son paramètre $p$, son équation et l'équation de sa directrice." },
      { cle: 'directrice verticale, points sur les axes', enonce: "Une parabole a pour foyer $F(3\\,;\\,-1)$ et pour directrice $d : x = -1$. Détermine son équation, puis ses points d'intersection avec les axes du repère." },
    ],
    lieux: [
      { cle: 'droite ∩ cercle', enonce: "Détermine les coordonnées des points d'intersection de la droite $d : y = x$ et du cercle $c : (x-1)^2+y^2=5$." },
      { cle: 'droite et parabole tangentes', enonce: "Détermine les points communs à la parabole $x^2 = 4y$ et à la droite $y = x-1$. Que peut-on dire de la droite ?" },
      { cle: 'à partir de deux phrases', enonce: "Détermine les points communs au lieu des points équidistants de $A(0\\,;\\,0)$ et $B(4\\,;\\,0)$, et au lieu des points situés à une distance $\\sqrt{13}$ de l'origine." },
      { cle: 'deux cercles', enonce: "Détermine les points d'intersection des cercles $x^2+y^2=25$ et $(x-8)^2+y^2=25$." },
      { cle: "droite parallèle à l'axe d'une parabole", enonce: "Détermine les points communs à la parabole $x^2 = 4y$ et à la droite $x = 2$. La droite est-elle tangente à la parabole ?" },
      { cle: 'la soustraction de deux équations', enonce: "Deux cercles $\\Gamma_1$ et $\\Gamma_2$ ont des centres distincts $C_1$ et $C_2$. Démontre que la différence de leurs équations développées est l'équation d'une droite perpendiculaire à $(C_1C_2)$, et que leurs points communs sont les points de cette droite qui appartiennent à $\\Gamma_1$." },
    ],
  },

  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge (ou le label) du bloc
  // d'exemple du chapitre 5e (6h) « Limites et asymptotes » (`src/content/chapters/5e-6h/limites-et-asymptotes/
  // partie-*.ts`). Blocs copiés de la 5e (4h) : mêmes énoncés que 'limites-asymptotes' et 'fonctions-composees'
  // (asymptote oblique notée y = mx + p) ; exemples nouveaux : énoncés écrits par le chantier R5 (04/12/2026).
  'limites-et-asymptotes': {
    'domaine-operations': [
      { cle: "domaine non borné", enonce: "Détermine le domaine de définition de $f(x) = \\dfrac{\\sqrt{2x+6}}{x-1}$." },
      { cle: "domaine borné, exclusion interne", enonce: "Détermine le domaine de définition de $f(x) = \\dfrac{\\sqrt{9-x^2}}{x+1}$." },
      { cle: "Exemple résolu — une fraction sous une racine : le tableau de signes", enonce: "Détermine le domaine de définition de $f(x) = \\sqrt{\\dfrac{x-1}{x+2}}$ à l'aide d'un tableau de signes." },
      { cle: "racine au dénominateur — condition stricte", enonce: "Détermine le domaine de définition de $f(x) = \\dfrac{x+4}{\\sqrt{6-2x}}$." },
      { cle: "Démonstration — une racine au dénominateur impose radicande > 0", enonce: "Pour $f(x) = \\dfrac{N(x)}{\\sqrt{u(x)}}$, où le numérateur $N$ est défini pour tout réel, démontre que les conditions « $u(x) \\ge 0$ » et « $\\sqrt{u(x)} \\ne 0$ » reviennent à la seule condition $u(x) > 0$." },
      { cle: "dénominateur du second degré", enonce: "Détermine le domaine de définition de $f(x) = \\dfrac{2x+1}{x^2-5x+6}$." },
      { cle: "Exemple résolu — domaines et zéros de f + g, f · g et f ⁄ g", enonce: "On sait seulement que $\\operatorname{dom} f = [4\\,;\\,7]$, $\\operatorname{dom} g = [5\\,;\\,9]$, que les zéros de $f$ sont $4$ et $6$ et que ceux de $g$ sont $6$ et $7$. Détermine les domaines de $f + g$, $f \\cdot g$ et $\\dfrac{f}{g}$, puis ce que l'on peut dire de leurs zéros." },
      { cle: "coûts, recettes, profits", enonce: "Une entreprise fabrique des sièges : $12{,}5$ UM de matière par siège, $4\\,030$ UM de coûts fixes par mois, et chaque siège se vend $28$ UM. Exprime le coût total $C(x)$, la recette $R(x)$, le profit $P(x)$ et le coût moyen $M(x)$ pour $x$ sièges, puis calcule $M(260)$ et $P(260)$ et interprète." },
    ],
    'composer-decomposer': [
      { cle: "f∘g et g∘f en expressions", enonce: "Pour $f(x) = x^2+1$ et $g(x) = 2x-3$, écris $(f\\circ g)(x)$ et $(g\\circ f)(x)$, puis vérifie tes deux formules en $x = 1$." },
      { cle: "Démonstration — la composée de deux fonctions affines est affine", enonce: "Démontre que la composée de deux fonctions affines $f(x) = mx + p$ et $g(x) = m'x + p'$ est une fonction affine ; donne sa pente et son ordonnée à l'origine." },
      { cle: "3 étages", enonce: "Décompose $h(x) = 5 - \\sqrt[3]{|x|}$ en une suite de fonctions de référence, de l'intérieur vers l'extérieur." },
      { cle: "4 étages", enonce: "Décompose $h(x) = \\sqrt{|3x-5|+2}$ en une suite de fonctions de référence, de l'intérieur vers l'extérieur." },
      { cle: "substituer, puis simplifier", enonce: "Pour $f(x) = \\dfrac{3}{x}$ et $g(x) = \\dfrac{7}{4x+6}$, écris $(f\\circ g)(x)$ sous forme simplifiée et détermine $\\operatorname{dom}(f\\circ g)$." },
      { cle: "Démonstration — pourquoi dom(f∘g) exige x ∈ dom g et g(x) ∈ dom f", enonce: "Démontre que $\\operatorname{dom}(f\\circ g) = \\{x \\in \\operatorname{dom} g : g(x) \\in \\operatorname{dom} f\\}$." },
      { cle: "domaine non vide", enonce: "Pour $f(x) = \\sqrt{-3x+6}$ et $g(x) = \\sqrt{-2x+4}$, écris $(g\\circ f)(x)$ et détermine $\\operatorname{dom}(g\\circ f)$." },
      { cle: "domaine vide", enonce: "Pour $f(x) = \\sqrt{x-10}$ et $g(x) = -x^2$, écris $(f\\circ g)(x)$ et détermine $\\operatorname{dom}(f\\circ g)$." },
      { cle: "lecture pas à pas", enonce: "À partir des graphes de f et de g, calcule $(g\\circ f)(2)$ en détaillant les deux lectures successives." },
      { cle: "deux prix en chaîne", enonce: "Un décorateur achète un vase de $x$ heures de travail $A = -0{,}01x^2 + 9x + 52$ euros et le revend $V = 2{,}1A + 3$ euros. Calcule le prix de vente d'un vase fait en $8$ heures, puis écris $V$ directement en fonction de $x$." },
      { cle: "composer pour répondre : la pression double", enonce: "Le volume d'un gaz vaut $V(t) = 0{,}020 - 0{,}001t^2$ m³ ($0 \\le t \\le 4$) et sa pression $p = \\dfrac{5\\,432}{V}$ Pa. Écris $p$ en fonction de $t$, puis détermine quand la pression du départ a doublé." },
      { cle: "trois étages, avec un sinus", enonce: "Décompose $f(x) = \\sin^2(3x - 1)$ en trois fonctions simples, de l'intérieur vers l'extérieur, puis calcule $f(1{,}2)$ étage par étage (angles en radians)." },
      { cle: "les deux ordres, deux domaines", enonce: "Pour $f(x) = 3x - 1$ et $g(x) = \\sqrt{x}$, écris $(g\\circ f)(x)$ et $(f\\circ g)(x)$ et détermine le domaine de chacune." },
      { cle: "même formule que x, pas la même fonction", enonce: "Pour $f(x) = x^2$ et $g(x) = \\sqrt{x}$, écris $(g\\circ f)(x)$ et $(f\\circ g)(x)$ avec leurs domaines. La fonction $f\\circ g$ est-elle la fonction $x \\mapsto x$ ? Justifie." },
      { cle: "trois étages : h∘g∘f", enonce: "Pour $f(x) = x + 4$, $g(x) = \\dfrac{2}{x}$ et $h(x) = \\sqrt{x}$, écris $(h\\circ g\\circ f)(x)$ et détermine son domaine, étage par étage." },
    ],
    'limite-reel': [
      { cle: "quand la limite n'existe pas — limites différentes à gauche et à droite", enonce: "Soit $f(x) = x+3$ si $x \\leq 2$, et $f(x) = x-3$ si $x > 2$. La limite $\\displaystyle\\lim_{x \\to 2} f(x)$ existe-t-elle ? Justifie à l'aide des limites à gauche et à droite." },
      { cle: "Exemple résolu — deviner la limite de (2x − 5) ⁄ (x − 1)² en 1", enonce: "Soit $f(x) = \\dfrac{2x-5}{(x-1)^2}$. Calcule les images de $1 - \\dfrac{1}{10^n}$ et de $1 + \\dfrac{1}{10^n}$ pour $n = 1$ à $4$, devine $\\lim\\limits_{x \\to 1} f(x)$, puis explique ce résultat par le signe du numérateur et du dénominateur." },
      { cle: "deux limites à gauche, devinées avec une suite", enonce: "À l'aide d'une suite de valeurs de $x$ qui tend vers le point par la gauche, devine $\\lim\\limits_{x \\to 2^-} \\dfrac{5x-6}{x-2}$ et $\\lim\\limits_{x \\to -1^-} \\dfrac{3x}{(x+1)^2}$." },
      { cle: "Exemple résolu — deux suites, deux résultats : x + cos(π ⁄ x) en 0", enonce: "Soit $f(x) = x + \\cos\\dfrac{\\pi}{x}$ (angles en radians). Calcule les images des suites $0{,}1$ ; $0{,}01$ ; $0{,}001$… et $0{,}3$ ; $0{,}03$ ; $0{,}003$…, qui tendent toutes deux vers $0$. Que peux-tu en conclure pour la limite de $f$ en $0$ ?" },
    ],
    'limites-infinies': [
      { cle: "Exemple résolu — la fonction (2x − 5) ⁄ (x + 3) près de −3", enonce: "Soit $f(x) = \\dfrac{2x-5}{x+3}$. À l'aide de tableaux de valeurs, détermine $\\lim\\limits_{x \\to -3^-} f(x)$ et $\\lim\\limits_{x \\to -3^+} f(x)$. La limite en $-3$ existe-t-elle ? Quelle asymptote en déduis-tu ?" },
      { cle: "Exemple résolu — la même fonction quand x part vers l’infini", enonce: "Soit $f(x) = \\dfrac{2x-5}{x+3}$. À l'aide des images des puissances de $10$ et de leurs opposés, devine $\\lim\\limits_{x \\to +\\infty} f(x)$ et $\\lim\\limits_{x \\to -\\infty} f(x)$. Quelle asymptote en déduis-tu, et de quel côté de cette droite est la courbe ?" },
      { cle: "un gaz qui se répand", enonce: "Deux moles d'oxygène occupent $0{,}48$ m³ à $293$ K. Sa pression vaut $P = \\dfrac{nRT}{V}$ Pa, avec $n = 2$, $R = 8{,}315$ et $T = 293$. Calcule la pression de départ, puis détermine $\\lim\\limits_{V \\to +\\infty} P(V)$ et interprète." },
      { cle: "Exemple résolu — même limite en zéro ?", enonce: "Compare les limites en $0$ de $f_1(x) = \\dfrac{1}{x^2}$ et de $f_2(x) = \\dfrac{1}{x^2 + 0{,}1}$. Pourquoi leurs graphiques, dans une petite fenêtre, peuvent-ils tromper ?" },
      { cle: "Exemple résolu — lire les limites et les asymptotes sur deux graphiques", enonce: "On donne les graphiques de $f(x) = 3 - \\dfrac{1}{x+1}$ et de $g(x) = 1 + \\dfrac{2x}{x^2-1}$. Traduis ce que fait chaque courbe en termes de limites, puis écris l'équation de chaque asymptote." },
    ],
    'definition-formelle': [
      { cle: "trouver δ pour ε = 0,01, puis pour n'importe quel ε", enonce: "Soit $f(x) = 3 + 2(x-1)\\sin\\dfrac{1}{x-1}$. Trouve une distance $\\delta$ telle que $|x - 1| < \\delta$ entraîne $|f(x) - 3| < 0{,}01$, puis une distance $\\delta$ qui convient pour n'importe quelle marge $\\varepsilon > 0$." },
      { cle: "quand aucun δ ne marche : le saut", enonce: "Soit $f(x) = x + 3$ si $x \\le 2$, et $f(x) = x - 3$ si $x > 2$. À l'aide de la définition avec $\\varepsilon$ et $\\delta$, explique pourquoi $f$ n'a pas de limite en $2$." },
      { cle: "vérifier une limite avec la définition — une fonction affine", enonce: "À l'aide de la définition avec $\\varepsilon$ et $\\delta$, montre que $\\lim\\limits_{x \\to 1} (2x + 1) = 3$." },
      { cle: "vérifier une limite à l'infini avec la définition", enonce: "À l'aide de la définition, montre que $\\lim\\limits_{x \\to +\\infty} \\left(2 + \\dfrac{1}{x}\\right) = 2$. Quel seuil $r$ convient pour $\\varepsilon = 0{,}01$ ?" },
      { cle: "Démonstration — une limite est unique (cas réel)", enonce: "Démontre que si $f(x)$ tend vers $b$ et vers $b'$ quand $x$ tend vers le réel $a$ (avec $b$ et $b'$ réels), alors $b = b'$." },
      { cle: "vérifier une limite infinie à gauche avec la définition", enonce: "À l'aide de la définition, montre que $\\lim\\limits_{x \\to 2^-} \\dfrac{4}{x-2} = -\\infty$. Quelle distance $\\delta$ convient pour le seuil $s = -1\\,000$ ?" },
      { cle: "Démonstration — limites à gauche et à droite différentes : pas de limite", enonce: "Démontre que si la limite à gauche et la limite à droite de $f$ en $a$ sont deux réels différents, alors $f$ n'a pas de limite en $a$." },
      { cle: "lire deux limites différentes sur un graphique", enonce: "Sur le graphique d'une fonction $f$, la courbe arrive à gauche de $-1$ au point $(-1\\,;2)$ et repart à droite du point vide $(-1\\,;4)$. Donne les limites à gauche et à droite de $f$ en $-1$. La limite de $f$ en $-1$ existe-t-elle ?" },
      { cle: "Démonstration — la limite d’une somme (facultatif)", enonce: "Soit $\\lim\\limits_{x \\to a} f(x) = b$ et $\\lim\\limits_{x \\to a} g(x) = c$, avec $b$ et $c$ réels, et $a$ adhérent au domaine de $f + g$. Démontre avec $\\varepsilon$ et $\\delta$ que $\\lim\\limits_{x \\to a} \\big(f(x) + g(x)\\big) = b + c$." },
      { cle: "Démonstration — la limite d’une fonction composée (facultatif)", enonce: "Soit $\\lim\\limits_{x \\to a} f(x) = b$ et $\\lim\\limits_{y \\to b} g(y) = c$ ($b$ et $c$ réels), et $a$ adhérent au domaine de $g \\circ f$. Démontre avec la définition que $\\lim\\limits_{x \\to a} g\\big(f(x)\\big) = c$." },
    ],
    'sandwich-comparaison': [
      { cle: "la fonction du point 5, sans ε ni δ", enonce: "Soit $f(x) = 3 + 2(x-1)\\sin\\dfrac{1}{x-1}$. Encadre $f(x)$ pour $x > 1$ et pour $x < 1$, puis déduis-en $\\lim\\limits_{x \\to 1} f(x)$ par le théorème du sandwich." },
      { cle: "Démonstration — le théorème du sandwich (cas d’un réel)", enonce: "Soit $g(x) \\le f(x) \\le h(x)$ pour tout $x$ assez proche du réel $a$, avec $\\lim\\limits_{x \\to a} g(x) = \\lim\\limits_{x \\to a} h(x) = L$ ($L$ réel). Démontre avec la définition que $\\lim\\limits_{x \\to a} f(x) = L$." },
      { cle: "sin x ⁄ x en +∞", enonce: "Calcule $\\lim\\limits_{x \\to +\\infty} \\dfrac{\\sin x}{x}$ à l'aide d'un encadrement." },
      { cle: "quatre limites par encadrement", enonce: "Calcule par encadrement les limites de $x^2\\sin\\dfrac{1}{x}$ en $0$, de $(x-3)^2\\cos(x^2+x+4)$ en $3$, de $\\dfrac{x\\sin(1-x)}{x^2+7x}$ en $+\\infty$ et de $(x-1)\\cos\\dfrac{\\pi}{x-1}$ en $1$." },
      { cle: "x + sin x en +∞", enonce: "Calcule $\\lim\\limits_{x \\to +\\infty} (x + \\sin x)$ à l'aide du théorème de comparaison." },
    ],
    'regles-calcul': [
      { cle: "lire les tableaux — des limites sans aucun calcul", enonce: "Quand $x \\to -2$, $f(x) \\to 3$ et $g(x) \\to 2$. Quand $x \\to +\\infty$, $u(x) \\to +\\infty$ et $v(x) \\to -4$. Donne la limite de $f + g$ en $-2$, puis celles de $u + v$, $u \\cdot v$ et $\\dfrac{v}{u}$ en $+\\infty$, en citant la règle utilisée." },
      { cle: "Démonstration — la limite d'une somme est la somme des limites", enonce: "Soit $\\lim\\limits_{x \\to a} f(x) = m$ et $\\lim\\limits_{x \\to a} g(x) = p$, avec $a$, $m$ et $p$ réels. Démontre avec la définition que $\\lim\\limits_{x \\to a} \\big(f(x) + g(x)\\big) = m + p$." },
      { cle: "limite d'une composée — l'étage intérieur d'abord", enonce: "Calcule $\\lim\\limits_{x \\to +\\infty} \\sqrt{1+\\dfrac{1}{x^2}}$, $\\lim\\limits_{x \\to +\\infty} \\sin\\dfrac{1}{x}$ et $\\lim\\limits_{x \\to +\\infty} \\cos\\dfrac{1}{x}$ à l'aide de la limite d'une fonction composée." },
    ],
    'rationnelles-reel': [
      { cle: "vraie asymptote verticale — le numérateur ne s'annule PAS", enonce: "Calcule $\\displaystyle\\lim_{x \\to -3^-} \\dfrac{2x-5}{x+3}$ et $\\displaystyle\\lim_{x \\to -3^+} \\dfrac{2x-5}{x+3}$, puis interprète graphiquement le résultat." },
      { cle: "racine double au dénominateur — même signe des deux côtés", enonce: "Calcule $\\displaystyle\\lim_{x \\to 1^-} \\dfrac{x+2}{(x-1)^2}$ et $\\displaystyle\\lim_{x \\to 1^+} \\dfrac{x+2}{(x-1)^2}$, puis interprète graphiquement. Compare avec les limites de $\\dfrac{x+2}{x-1}$ à gauche et à droite de 1." },
      { cle: "point vide — un trou invisible sur le graphique", enonce: "Calcule $\\displaystyle\\lim_{x \\to -3} \\dfrac{x^2-9}{x+3}$, puis décris le graphique de cette fonction au voisinage de $x = -3$." },
      { cle: "forme k⁄0 — des suites vers 2, puis le signe du dénominateur", enonce: "Calcule $\\lim\\limits_{x \\to 2^-} \\dfrac{x^2-5}{x-2}$ et $\\lim\\limits_{x \\to 2^+} \\dfrac{x^2-5}{x-2}$. La limite en $2$ existe-t-elle ?" },
      { cle: "forme 0 ⁄ 0 — factorisation", enonce: "Calcule $\\lim\\limits_{x \\to 2} \\dfrac{x^2-5x+6}{x-2}$." },
      { cle: "forme 0 ⁄ 0 — deux fonctions qui coïncident sans être égales", enonce: "Soit $f(x) = \\dfrac{x^2-5x+6}{x^2-3x+2}$ et $g(x) = \\dfrac{x-3}{x-1}$. Donne le domaine de $f$, calcule $\\lim\\limits_{x \\to 2} f(x)$, puis explique pourquoi $f$ et $g$ coïncident sans être égales." },
      { cle: "trois limites à justifier — remplacer, puis choisir le bon cas", enonce: "Justifie : $\\lim\\limits_{x \\to 2} \\dfrac{3x^2-5x-2}{x^2-5x+6} = -7$ ; $\\lim\\limits_{x \\to -1^-} \\dfrac{3x^2+7x+5}{x^2-2x-3} = +\\infty$ ; $\\lim\\limits_{x \\to 1} \\dfrac{x^2+x-2}{x^3-x^2+x-1} = \\dfrac{3}{2}$." },
    ],
    'rationnelles-infini': [
      { cle: "forme ∞⁄∞ — mise en évidence du terme dominant", enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{3x^2-5x+1}{x^2+2}$ en mettant en évidence le terme dominant au numérateur et au dénominateur." },
      { cle: "terme dominant — trois autres cas", enonce: "Calcule $\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{2x^3-x}{x^2+1}$, puis $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{5x+1}{x^2-3}$, puis $\\displaystyle\\lim_{x \\to +\\infty} \\left(x^3-5x^2\\right)$." },
      { cle: "Démonstration — degrés égaux : la limite vaut le rapport des coefficients dominants", enonce: "Soit $f(x) = \\dfrac{ax^2+bx+c}{a'x^2+b'x+c'}$, avec $a \\neq 0$ et $a' \\neq 0$. Démontre que $\\displaystyle\\lim_{x \\to +\\infty} f(x) = \\lim_{x \\to -\\infty} f(x) = \\dfrac{a}{a'}$." },
      { cle: "polynômes — mettre la plus haute puissance en évidence", enonce: "Calcule les limites en $+\\infty$ et en $-\\infty$ de $x^4+3x^3-2x+1$, puis de $7x^3-5x+2$, en mettant la plus haute puissance de $x$ en évidence." },
      { cle: "forme ∞⁄∞ — trois fonctions, trois résultats", enonce: "Calcule les limites en $+\\infty$ et en $-\\infty$ de $\\dfrac{3x^2-7x+2}{x^2-x-6}$, de $\\dfrac{8x}{3x^2+1}$ et de $\\dfrac{x^2-5}{x-2}$." },
      { cle: "des résultats à justifier — le terme dominant", enonce: "Justifie : $\\lim\\limits_{x \\to +\\infty} \\left(\\dfrac{x^3}{3}-5x^2+1\\right) = +\\infty$ ; $\\lim\\limits_{x \\to -\\infty} (5x^2-4x^3+2) = +\\infty$ ; $\\lim\\limits_{x \\to +\\infty} (-3x^4+8x-2) = -\\infty$ ; $\\lim\\limits_{x \\to -\\infty} \\dfrac{4x^3-2x+1}{3x-4} = +\\infty$." },
    ],
    'binome-conjugue': [
      { cle: "forme ∞−∞ — expression conjuguée", enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left(\\sqrt{x^2+1} - x\\right)$ à l'aide de l'expression conjuguée." },
      { cle: "forme ∞−∞ avec une limite non nulle — conjuguée, puis terme dominant", enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left(\\sqrt{x^2+4x} - x\\right)$." },
      { cle: "racine en −∞ — √(x²) = |x| = −x", enonce: "Calcule $\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{\\sqrt{x^2+1}}{x}$, puis compare avec la limite en $+\\infty$." },
      { cle: "forme 0 ⁄ 0 avec une racine — conjuguée au numérateur", enonce: "Calcule $\\lim\\limits_{x \\to 4} \\dfrac{\\sqrt{x}-2}{x-4}$." },
      { cle: "différence de deux racines — la mise en évidence seule ne suffit pas", enonce: "Calcule $\\lim\\limits_{x \\to +\\infty} \\left(\\sqrt{2x^2-3x}-\\sqrt{2x^2+5x}\\right)$." },
      { cle: "quotient avec des racines en −∞ — la conjuguée au dénominateur", enonce: "Calcule $\\lim\\limits_{x \\to -\\infty} \\dfrac{\\sqrt{5x^2-7x}-\\sqrt{x^2+9}}{2x+\\sqrt{4x^2-7}}$." },
      { cle: "discuter selon r — la valeur qui donne 0 ⁄ 0", enonce: "Discute, selon la valeur du réel $r$, la limite $\\lim\\limits_{x \\to 2} \\dfrac{2x-3r}{3x^2-12}$." },
      { cle: "discuter selon r — avec des racines carrées", enonce: "Discute, selon la valeur du réel $r$, la limite $\\lim\\limits_{x \\to 0} \\dfrac{r+\\sqrt{x^2+r^2}}{-2+\\sqrt{x^2+4}}$." },
    ],
    'limites-trigonometriques': [
      { cle: "Démonstration — pourquoi sin x ⁄ x tend vers 1 en 0", enonce: "En comparant, sur le cercle trigonométrique, $\\sin x$, l'arc $x$ et $\\tan x$ pour $x \\in \\left]0\\,;\\dfrac{\\pi}{2}\\right[$, démontre que $\\lim\\limits_{x \\to 0} \\dfrac{\\sin x}{x} = 1$." },
      { cle: "faire apparaître sin u ⁄ u", enonce: "Calcule en $0$ les limites de $\\dfrac{\\sin 2x}{x}$, de $\\dfrac{\\sin 3x}{2x}$, de $\\dfrac{\\tan x}{x}$ et de $\\dfrac{1-\\cos x}{x}$." },
      { cle: "limites trigonométriques — signe de chaque côté, composée, comparaison", enonce: "Étudie $\\lim\\limits_{x \\to 0} \\dfrac{1}{\\sin x}$, $\\lim\\limits_{x \\to \\frac{\\pi}{2}} \\dfrac{1}{\\cos x}$, $\\lim\\limits_{x \\to -\\frac{\\pi}{4}} \\dfrac{2x}{\\tan x+1}$, $\\lim\\limits_{x \\to +\\infty} \\cos\\dfrac{1}{x}$ et $\\lim\\limits_{x \\to -\\infty} (x+\\sin x)$." },
    ],
    'asymptotes-cauchy': [
      { cle: "asymptote oblique — deux méthodes, même résultat", enonce: "Soit $f(x) = \\dfrac{x^2-3x+5}{x-1}$. Détermine l'équation de son asymptote oblique par la division euclidienne, puis vérifie-la par le calcul des limites $m = \\displaystyle\\lim_{x \\to +\\infty} \\dfrac{f(x)}{x}$ et $p = \\displaystyle\\lim_{x \\to +\\infty} \\left(f(x) - mx\\right)$ (formules de Cauchy)." },
      { cle: "Démonstration — les deux méthodes donnent la même droite", enonce: "Soit $f(x) = mx+p+r(x)$, avec $m \\neq 0$ et $\\displaystyle\\lim_{x \\to +\\infty} r(x) = 0$. Démontre que $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{f(x)}{x} = m$ et que $\\displaystyle\\lim_{x \\to +\\infty} \\left(f(x)-mx\\right) = p$." },
      { cle: "asymptote oblique — dénominateur de degré 2", enonce: "Soit $f(x) = \\dfrac{2x^3+x^2-1}{x^2+1}$. Détermine son domaine, l'équation de son asymptote oblique, le point où la courbe la recoupe et la position de la courbe par rapport à cette asymptote." },
      { cle: "Exemple résolu — au-dessus, en dessous, recoupement", enonce: "Soit $f(x) = \\dfrac{x^3+3x^2+9x+1}{x^2+2x+5}$, dont la droite $d : y = x+1$ est l'asymptote oblique. Étudie la position de la courbe de $f$ par rapport à $d$ : signe de $f(x)-(x+1)$, point de recoupement éventuel, et côté par lequel la courbe s'approche de $d$ en $-\\infty$ et en $+\\infty$." },
      { cle: "Démonstration — les formules de Cauchy", enonce: "Démontre que la droite $y = mx + p$ ($m \\neq 0$) est asymptote oblique à la courbe de $f$ en $+\\infty$ si et seulement si $\\lim\\limits_{x \\to +\\infty} \\dfrac{f(x)}{x} = m$ et $\\lim\\limits_{x \\to +\\infty} \\big(f(x) - mx\\big) = p$." },
      { cle: "formules de Cauchy — une asymptote oblique des deux côtés", enonce: "Soit $f(x) = \\dfrac{3x^2}{2-x}$. Détermine son asymptote oblique à l'aide des formules de Cauchy." },
      { cle: "trois fonctions rationnelles, trois sortes d'asymptotes", enonce: "Trouve toutes les asymptotes de $f(x)=\\dfrac{3x^2-7x+2}{x^2-x-6}$, de $g(x)=\\dfrac{-3x}{x^2+1}$ et de $h(x)=\\dfrac{-x^2+5x-7}{x-3}$." },
    ],
    'asymptotes-irrationnelles': [
      { cle: "irrationnelle — pas de dénominateur, la même asymptote des deux côtés", enonce: "Soit $f(x)=\\sqrt{x^2+4}-\\sqrt{x^2-4}$. Détermine son domaine et ses asymptotes." },
      { cle: "irrationnelle — une asymptote horizontale à droite, une oblique à gauche", enonce: "Soit $f(x)=-1-2x+\\sqrt{4x^2-2x}$. Détermine son domaine et ses asymptotes, en $-\\infty$ et en $+\\infty$ séparément." },
      { cle: "irrationnelle — deux asymptotes verticales, chacune d'un seul côté", enonce: "Soit $f(x)=\\dfrac{x+\\sqrt{x^2+1}}{\\sqrt{x^2-1}}$. Détermine son domaine et ses asymptotes." },
      { cle: "Exemple résolu — six fonctions, deux côtés différents", enonce: "Détermine les asymptotes en $-\\infty$ et en $+\\infty$ de $f_1(x)=x+\\sqrt{x^2-1}$, $f_2(x)=2x+\\sqrt{x^2-1}$, $f_3(x)=x\\sqrt{x^2-1}$, $f_4(x)=x-\\sqrt{x^2-1}$, $f_5(x)=-x+\\sqrt{x^2-1}$ et $f_6(x)=x+\\dfrac{\\sqrt{x^2-1}}{x}$." },
    ],
    'lecture-graphique': [
      { cle: "lecture directe sur un graphique", enonce: "Sur le graphique d'une fonction $f$, on observe : juste à gauche de $x = 2$, la courbe plonge vers le bas ; juste à droite, elle s'envole vers le haut ; aux deux extrémités, elle s'aplatit sur la droite d'équation $y = 1$. Traduis ces observations par des limites, puis donne les équations des asymptotes." },
      { cle: "lecture directe — plusieurs asymptotes verticales", enonce: "Sur le graphique d'une fonction $g$, on observe : en $x = -1$, la courbe s'envole vers le haut à gauche et plonge vers le bas à droite ; en $x = 2$, elle plonge vers le bas à gauche et s'envole vers le haut à droite ; aux deux extrémités, elle s'aplatit sur l'axe des abscisses. Écris toutes les limites correspondantes et les équations des asymptotes." },
      { cle: "lecture — une limite finie d'un seul côté (point isolé)", enonce: "Sur le graphique d'une fonction $h$, on observe : à gauche de $x = 1$, la courbe arrive sur le point plein $(1\\,;2)$ ; à droite de $x = 1$, elle s'envole vers le haut ; vers la droite, elle s'aplatit sur la droite $y = 3$ ; vers la gauche, elle plonge sans fin. Écris les limites en $1^-$, en $1^+$, en $-\\infty$ et en $+\\infty$, puis donne les asymptotes en justifiant pourquoi $x = 1$ en est une." },
      { cle: "lecture — deux asymptotes horizontales différentes", enonce: "Sur le graphique d'une fonction $k$, on observe que la courbe s'aplatit sur la droite $y = -1$ vers la gauche et sur la droite $y = 3$ vers la droite. Écris les limites de $k$ en $-\\infty$ et en $+\\infty$ et les équations des asymptotes horizontales. Une fonction rationnelle peut-elle avoir ce comportement ? Justifie." },
      { cle: "Démonstration — une fonction rationnelle a la même limite finie en −∞ et en +∞", enonce: "Soit $f$ une fonction rationnelle telle que $\\displaystyle\\lim_{x \\to +\\infty} f(x) = L$, avec $L$ un nombre réel. Démontre que $\\displaystyle\\lim_{x \\to -\\infty} f(x) = L$." },
      { cle: "Exemple résolu — esquisser un graphique depuis ses limites", enonce: "Une fonction $f$ définie sur $\\mathbb{R}\\setminus\\{1\\}$ vérifie $\\displaystyle\\lim_{x \\to -\\infty} f(x) = 2$, $\\displaystyle\\lim_{x \\to 1^-} f(x) = +\\infty$, $\\displaystyle\\lim_{x \\to 1^+} f(x) = -\\infty$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = 2$. Donne les équations des asymptotes et décris l'allure du graphique de part et d'autre de $x = 1$." },
      { cle: "Exemple résolu — deux asymptotes et un point", enonce: "Une fonction $f(x) = \\dfrac{ax+b}{x+d}$ a pour asymptotes $x = 2$ et $y = 3$, et sa courbe passe par $A(0\\,;1)$. Détermine $a$, $b$ et $d$, puis vérifie l'asymptote verticale par une limite." },
      { cle: "lecture — une asymptote verticale, un saut et deux asymptotes différentes", enonce: "Sur le graphique d'une fonction $g$ : la courbe monte vers $+\\infty$ des deux côtés de $x = -2$ ; en $x = 1$, elle arrive à gauche sur le point plein $(1\\,;-2)$ et repart à droite du point vide $(1\\,;1)$ ; elle s'aplatit sur $y = -3$ à gauche. Lis les limites de $g$ en $-2$ et en $1$, puis donne ses asymptotes. La droite $x = 1$ est-elle une asymptote ?" },
      { cle: "Exemple résolu — six fonctions, six ensembles d'asymptotes", enonce: "Cherche les asymptotes de $f_1(x)=\\dfrac{2x+3}{x^2+4}$, $f_2(x)=\\dfrac{3}{x^2-4}$, $f_3(x)=1+\\dfrac{\\cos 3x}{x}$, $f_4(x)=\\dfrac{x^3+x^2+x-1}{x}$, $f_5(x)=\\dfrac{x^3-x^2+5x-1}{x^2+1}$ et $f_6(x)=\\dfrac{x^2-3x+4}{x-1}$, pour pouvoir associer chacune à son graphique." },
      { cle: "construction inverse — une fonction à partir de ses asymptotes", enonce: "Trouve une fonction rationnelle dont le graphique a l'asymptote verticale $x=2$ et l'asymptote horizontale $y=3$, puis une autre avec l'asymptote verticale $x=-1$ et l'asymptote oblique $y=2x+1$." },
      { cle: "construction inverse — deux asymptotes verticales", enonce: "Invente une fonction dont les asymptotes sont $x=-1$, $x=2$ et $y=2$. Invente ensuite une fonction avec l'asymptote verticale $x=-2$, l'asymptote horizontale $y=2$ et $\\lim\\limits_{x \\to 2} f(x)=+\\infty$." },
    ],
    'contexte-etude': [
      { cle: "coût unitaire — une asymptote horizontale comme valeur plancher", enonce: "Une entreprise a un coût fixe de 240 € et un coût variable de 8 € par unité ; le coût unitaire (en €) vaut $C_u(x) = 8 + \\dfrac{240}{x}$ pour $x \\geq 1$ unités produites. Calcule $\\displaystyle\\lim_{x \\to +\\infty} C_u(x)$ et interprète ce résultat dans le contexte : ce coût unitaire peut-il descendre sous cette valeur ?" },
      { cle: "Démonstration — le signe de a décide du sens", enonce: "Soit $f(x) = b + \\dfrac{a}{x+d}$, avec $a > 0$ et $d > 0$. Démontre que $f$ est décroissante sur $[0\\,;+\\infty[$ et que sa courbe ne coupe jamais la droite d'équation $y = b$." },
      { cle: "population — régression vers une valeur à long terme", enonce: "Une ville compte $P(x) = \\dfrac{5x+13}{x+2}$ milliers d'habitants, $x$ années après un recensement. Écris $P(x)$ sous la forme $b + \\dfrac{a}{x+2}$ par division euclidienne, puis détermine la population à long terme. Augmente-t-elle ou diminue-t-elle ? Justifie." },
      { cle: "eau salée — la concentration tend vers celle de la solution ajoutée", enonce: "Une cuve contient 100 L d'eau pure. On y verse 5 L d'eau salée par minute, à 30 g de sel par litre. Exprime la concentration $C(t)$ du mélange (en g/L) après $t$ minutes, puis détermine vers quelle valeur elle tend. La concentration dépasse-t-elle cette valeur ? Justifie." },
      { cle: "club — une asymptote oblique en contexte", enonce: "Un club compte $N(x) = 2x + 15 - \\dfrac{8}{x+2}$ centaines d'abonnés, $x$ mois après son ouverture. Détermine l'asymptote oblique de la courbe de $N$, la position de la courbe par rapport à elle, et interprète sa pente dans le contexte." },
      { cle: "prix de revient — une asymptote verticale sans intérêt dans le contexte", enonce: "Un service de photocopies demande $0{,}03$ € par page et $1{,}35$ € pour la reliure d'un syllabus. Exprime le coût $C(n)$ d'un syllabus de $n$ pages et le prix de revient $P(n)$ d'une page. Donne les asymptotes de $P$ et dis lesquelles ont un sens dans ce contexte." },
      { cle: "club de loisirs — combien de mois pour dépasser 1 000 membres ?", enonce: "Un club compte $f(x)=\\dfrac{x}{4}+3-\\dfrac{1}{x+2}$ centaines de membres, $x$ mois après sa création. Combien de membres a-t-il au départ, après un mois, après un an ? Après combien de mois dépasse-t-il 1 000 membres ? Le président affirme qu'à la fin, le club gagne environ 25 membres par mois : a-t-il raison ?" },
      { cle: "parachute — retrouver la constante de freinage", enonce: "Une parachutiste de $100$ kg subit son poids $mg$ ($g = 9{,}81$ m/s²) et le freinage de l'air $kv^2$. Sa vitesse tend vers $100$ m/s. Explique pourquoi, puis estime la constante $k$." },
    ],
    'etude-fonction': [
      { cle: "étude complète d'une fonction rationnelle", enonce: "Soit $f(x) = \\dfrac{x^2-2x-3}{x-1}$. Mène l'étude complète de $f$ : domaine, nature de la valeur exclue (asymptote verticale ou point vide), limites à gauche et à droite, asymptote horizontale ou oblique." },
      { cle: "étude complète avec un point vide et une asymptote verticale", enonce: "Soit $f(x) = \\dfrac{x^2-1}{x^2-3x+2}$. Mène l'étude complète de $f$ : domaine, nature de chaque valeur exclue (asymptote verticale ou point vide), limites à gauche et à droite, asymptote horizontale ou oblique, et recoupement éventuel de cette asymptote." },
      { cle: "recoupement — la courbe croise son asymptote horizontale", enonce: "Soit $f(x) = \\dfrac{x^2+x}{x^2+1}$. Détermine son asymptote horizontale, puis le point où la courbe la recoupe, et la position de la courbe par rapport à cette asymptote." },
      { cle: "étude complète — estimer f(100) et f(−100) par l'asymptote", enonce: "Soit $f(x)=\\dfrac{2x^2+3x-1}{x+2}$. Mène l'étude complète de $f$, puis donne une valeur approchée de $f(100)$ et de $f(-100)$ à l'aide de son asymptote." },
      { cle: "étude complète — une fonction avec une racine carrée", enonce: "Soit $f(x)=\\sqrt{4x^2+3x}-2x+1$. Détermine son domaine et ses asymptotes en $-\\infty$ et en $+\\infty$, puis estime $f(100)$ et $f(-100)$." },
    ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge (ou le label) du bloc
  // d'exemple du chapitre 5e (6h) « Fonctions trigonométriques » (`src/content/chapters/5e-6h/fonctions-trigonometriques/
  // partie-*.ts`). Points copiés de la 4h : mêmes énoncés que 'trigonometrie' ; exemples nouveaux : énoncés écrits par
  // le chantier R4 (02/12/2026). Aucune équation ni inéquation (hors chapitre) : seulement des valeurs et des modèles.
  'fonctions-trigonometriques': {
  'arcs-secteurs': [
    { cle: 'arc et secteur de 40°', enonce: "Un cercle a un rayon $r$. Calcule, en fonction de $r$, la longueur de l'arc et l'aire du secteur d'angle au centre $40°$." },
    { cle: 'Démonstration — longueur d\'arc et aire d\'un secteur', enonce: "Démontre que, pour un secteur circulaire de rayon $r$ et d'angle au centre $\\theta$ (en radians), la longueur de l'arc vaut $s = r\\theta$ et l'aire du secteur vaut $A = \\dfrac{1}{2}r^2\\theta$." },
    { cle: 'conversion + arc + secteur', enonce: "Un secteur circulaire a un rayon $r = 6$ cm et un angle au centre de $60°$. Convertis cet angle en radians, puis calcule la longueur de l'arc et l'aire du secteur (valeurs exactes, puis approchées au centième)." },
    { cle: 'arc et aire donnés', enonce: "Un secteur circulaire a un arc de longueur $s = 10$ cm et une aire $A = 40$ cm². Calcule son rayon, puis son angle au centre en radians et en degrés (valeur approchée au centième)." },
    { cle: 'même secteur, en degrés puis en radians', enonce: "Un disque a un rayon de 20 cm. Calcule l'aire du secteur d'angle au centre $83°$, d'abord avec la formule en degrés, puis en convertissant l'angle en radians. Calcule ensuite l'aire du secteur d'angle au centre $0{,}62$ rad (valeurs approchées au centième)." },
    { cle: 'retrouver le rayon à partir de l\'arc', enonce: "Dans un cercle, un angle au centre de $23°$ intercepte un arc de 8 cm. Calcule le rayon du cercle (valeur approchée au centième). Même question si l'angle au centre mesure $0{,}8$ rad." },
  ],
  'polygones': [
    { cle: 'hexagone inscrit — segment circulaire', enonce: "Un hexagone régulier ABCDEF est inscrit dans un cercle de centre O et de rayon $r = 4$ cm. Calcule l'aire de la région comprise entre le côté [AB] et l'arc AB (valeur exacte, puis approchée au centième)." },
    { cle: 'plusieurs côtés', enonce: "Un octogone régulier est inscrit dans un cercle de rayon $r = 6$ cm. Calcule la longueur de l'arc et l'aire du secteur qui couvrent trois côtés du polygone qui se suivent (valeurs exactes, puis approchées au centième)." },
    { cle: 'octogone inscrit — arcs nommés par leurs sommets', enonce: "Un octogone régulier ABCDEFGH est inscrit dans un cercle de centre O et de rayon 2 ; ses sommets se suivent dans cet ordre. Calcule les longueurs des arcs AB, AD et EG, puis l'aire du secteur AOB (valeurs exactes, puis approchées au centième)." },
  ],
  'geometrie-cercle': [
    { cle: 'segment circulaire + corde', enonce: "Dans un cercle de centre O et de rayon $r = 10$ cm, deux rayons OA et OB forment un angle $\\theta = \\dfrac{2\\pi}{3}$. Calcule l'aire du segment circulaire délimité par la corde [AB], puis la longueur de cette corde (valeurs approchées au centième)." },
    { cle: 'Démonstration — la corde et l\'aire du segment', enonce: "Dans un cercle de centre O et de rayon $r$, deux rayons OA et OB forment un angle au centre $\\theta$ (en radians, $0 < \\theta \\leq \\pi$). Démontre que la corde $c = |AB|$ vérifie $c^2 = 2r^2(1 - \\cos\\theta)$, puis que l'aire du segment circulaire délimité par la corde [AB] vaut $\\dfrac{1}{2}r^2(\\theta - \\sin\\theta)$." },
    { cle: 'essuie-glace — différence de deux secteurs', enonce: "Un essuie-glace pivote d'un angle de $120°$ ; son balai racle la vitre entre $10$ cm et $50$ cm du pivot. Calcule l'aire de la surface balayée (valeur exacte, puis approchée au centième)." },
    { cle: 'angle au centre à partir de la corde', enonce: "Dans un cercle de rayon $r = 10$ cm, une corde mesure $c = 12$ cm. Calcule l'angle au centre qui intercepte cette corde (en degrés et en radians), puis l'aire du segment circulaire correspondant (valeurs approchées au centième)." },
    { cle: 'lentille — deux segments circulaires', enonce: "Deux cercles de rayons $r_1 = 10$ cm et $r_2 = 8$ cm se coupent selon une corde commune de longueur $c = 12$ cm ; leurs centres sont de part et d'autre de cette corde. Calcule l'aire de la lentille, la région commune aux deux disques (valeur approchée au centième)." },
    { cle: 'essuie-glace — le balai ne part pas du pivot', enonce: "Un balai d'essuie-glace mesure 57 cm. Il commence à 25 cm du pivot et tourne d'un angle de $105°$. Calcule l'aire de la zone balayée (valeur approchée au centième)." },
    { cle: 'terrain de jeu — le projet convient-il ?', enonce: "Les points L, H et O sont alignés dans cet ordre. Le triangle LPO est rectangle en P, H est le pied de sa hauteur issue de P, $|LH| = 4{,}5$ m et $|HO| = 8$ m. Une zone de jeu doit mesurer au moins 2,5 ares. Le projet propose le secteur de centre O compris entre [OP] et [OQ], où Q est le symétrique de P par rapport à la perpendiculaire à (LO) en O (le plus petit des deux secteurs). Ce projet convient-il ?" },
    { cle: 'Deux calculs d\'aire, au centième près', enonce: "a) Un disque a un rayon de 15 cm ; une corde de 20 cm le coupe en deux parties. Calcule l'aire de la plus petite. b) Deux disques de rayons 10 cm et 8 cm se coupent ; leur corde commune mesure 5 cm et leurs centres sont de part et d'autre de cette corde. Calcule l'aire de la région commune aux deux disques (valeurs approchées au centième)." },
    { cle: 'fragment de plat — retrouver le rayon', enonce: "Un artisan trouve un morceau de plat rond. Son bord droit est une corde de 24 cm ; le bord arrondi monte à 4 cm au-dessus du milieu de cette corde (la flèche). Calcule le rayon du plat, puis le périmètre du morceau (valeur approchée au centième)." },
  ],
  'cercle-radian': [
    { cle: 'mesure principale — fraction de π', enonce: "Trouve la mesure principale de l'angle orienté de mesure $\\dfrac{17\\pi}{6}$ radians." },
    { cle: 'mesure principale — valeur décimale', enonce: "Trouve la mesure principale de l'angle orienté de mesure $-5{,}175$ rad (valeur approchée au millième)." },
    { cle: 'même angle orienté ?', enonce: "Pour chaque paire, dis si les réels $a$ et $b$ sont des mesures du même angle orienté, en justifiant : $a = \\dfrac{5\\pi}{12}$ et $b = \\dfrac{27\\pi}{12}$ ; $a = \\dfrac{5\\pi}{4}$ et $b = -\\dfrac{3\\pi}{4}$ ; $a = -\\dfrac{7\\pi}{3}$ et $b = \\dfrac{5\\pi}{3}$ ; $a = \\dfrac{2\\pi}{11}$ et $b = \\dfrac{23\\pi}{11}$." },
    { cle: 'conversions dans les deux sens', enonce: "Convertis en degrés $\\dfrac{16\\pi}{5}$, $-\\dfrac{17\\pi}{20}$ et $1{,}37$ rad. Convertis en radians $215°$, $1025°$ et $234{,}15°$ (valeurs exactes quand c'est possible, sinon approchées)." },
    { cle: 'le sinus vaut 0,7', enonce: "Repère sur le cercle trigonométrique les points des angles dont le sinus vaut $0{,}7$. Donne leurs mesures principales, en radians (au millième) et en degrés (au dixième)." },
    { cle: 'le cosinus vaut −0,3', enonce: "Repère sur le cercle trigonométrique les points des angles dont le cosinus vaut $-0{,}3$. Donne leurs mesures principales, en radians (au millième) et en degrés (au dixième)." },
    { cle: 'la tangente vaut 2', enonce: "Repère sur le cercle trigonométrique les points des angles dont la tangente vaut $2$. Donne leurs mesures principales, en radians (au millième) et en degrés (au dixième)." },
  ],
  'sinus-cosinus': [
    { cle: 'valeurs exactes par un angle associé', enonce: "Sans calculatrice, calcule les valeurs exactes de $\\sin\\dfrac{5\\pi}{6}$ et de $\\cos\\dfrac{7\\pi}{6}$, en justifiant par des angles associés." },
  ],
  'tangente': [
    { cle: 'valeurs exactes de tan', enonce: "Sans calculatrice, calcule les valeurs exactes de $\\tan\\dfrac{3\\pi}{4}$ et de $\\tan\\dfrac{7\\pi}{6}$." },
  ],
  'parametres': [
    { cle: 'Démonstration — la période et le décalage horizontal', enonce: "Soit $f(x) = A\\sin(\\omega x + \\varphi) + b$ avec $\\omega > 0$. Démontre que la période de $f$ vaut $T = \\dfrac{2\\pi}{\\omega}$, puis que $f(x) = A\\sin(\\omega(x - \\Phi)) + b$ avec $\\Phi = -\\dfrac{\\varphi}{\\omega}$." },
    { cle: 'identifier les paramètres', enonce: "On donne $f(x) = 3\\sin(2x - \\dfrac{\\pi}{3}) + 1$. Détermine l'amplitude A (puis le maximum et le minimum de f), la pulsation $\\omega$, la période T, la fréquence, le déphasage $\\varphi$, le décalage horizontal $\\Phi$ et le décalage vertical b." },
    { cle: 'pulsation qui contient π', enonce: "On donne $f(x) = 3\\sin\\left(\\pi x + \\dfrac{\\pi}{4}\\right)$. Détermine l'amplitude, le maximum et le minimum, la période, la fréquence, le déphasage $\\varphi$ et le décalage horizontal $\\Phi$." },
    { cle: 'construction complète', enonce: "On donne $f(x) = 3\\sin(2x + \\dfrac{\\pi}{4}) + 1$. Détermine A, b, la période T et le décalage horizontal $\\Phi$, puis donne les cinq points remarquables d'une période (en partant de $\\Phi$) qui permettent de tracer la courbe." },
    { cle: 'écrire un cosinus avec un sinus', enonce: "La hauteur d'une nacelle vaut $h(t) = 13 - 12\\cos\\left(\\dfrac{\\pi t}{40}\\right)$, en mètres, avec $t$ en secondes. Écris $h(t)$ sous la forme $A\\sin(\\omega t + \\varphi) + b$, puis donne sa période et son décalage horizontal." },
  ],
  'lecture-graphique': [
    { cle: 'lecture complète sur un graphique', enonce: "Le graphique d'une fonction $f(x) = A\\sin(\\omega x + \\varphi) + b$ (avec $A > 0$ et $\\omega > 0$) présente un maximum en $(1{,}5\\,;5)$, le maximum suivant en $x = 5{,}5$, et un minimum en $(3{,}5\\,;-1)$ ; la courbe traverse sa ligne moyenne en montant en $x = 0{,}5$. Détermine A, b, $\\omega$ et $\\varphi$, puis écris $f(x)$." },
    { cle: 'lecture graphique — une période en fraction de π', enonce: "Le graphique d'une fonction $f(x) = A\\sin(\\omega x + \\varphi) + b$ (avec $A > 0$ et $\\omega > 0$) présente un maximum en $\\left(\\dfrac{\\pi}{18}\\,;3\\right)$ et deux minimums qui se suivent, en $\\left(\\dfrac{7\\pi}{18}\\,;-1\\right)$ et $\\left(\\dfrac{19\\pi}{18}\\,;-1\\right)$ ; la courbe traverse sa ligne moyenne en montant en $x = -\\dfrac{\\pi}{9}$. Détermine A, b, $\\omega$, $\\varphi$ et le décalage horizontal $\\Phi$, puis écris $f(x)$." },
  ],
  'modeliser': [
    { cle: 'Exemple résolu — une grande roue', enonce: "Une grande roue a un rayon de 15 m ; le centre de la roue est situé à 17 m du sol. Elle effectue un tour complet en 8 minutes. À l'instant $t=0$ (l'embarquement), une nacelle se trouve à son point le plus bas. Détermine le modèle complet $hauteur(t) = A\\sin(\\omega t + \\varphi) + b$ (avec $t$ en minutes), en justifiant chaque paramètre, puis vérifie ton résultat en calculant $hauteur(4)$." },
    { cle: 'maximum atteint à un instant', enonce: "Dans une ville, la température moyenne mensuelle varie entre $-2$ °C et $14$ °C, avec une période de 12 mois ; le maximum est atteint en juillet, à $t_0 = 7$ ($t$ en mois). Détermine le modèle $f(t) = A\\sin(\\omega t + \\varphi) + b$, avec $\\varphi \\in \\, ]-\\pi\\,;\\pi]$, puis vérifie-le à l'aide du minimum." },
    { cle: 'départ hors d\'un extremum', enonce: "Une grande roue a un rayon de 15 m ; son centre est à 17 m du sol et elle fait un tour complet en 8 minutes. À l'instant $t = 0$, une nacelle est à $24{,}5$ m du sol et elle monte. Détermine le modèle $hauteur(t) = A\\sin(\\omega t + \\varphi) + b$ (avec $t$ en minutes) : justifie le choix de $\\varphi$ parmi les deux solutions possibles, puis vérifie ton modèle à l'aide du premier maximum." },
    { cle: 'deux points de la courbe', enonce: "La température (en °C) dans une serre suit un modèle $f(t) = 4\\sin(\\omega t + \\varphi) + 10$, avec $t$ en heures et $\\omega > 0$. À $t = 1$, il fait 10 °C ; à $t = 3$, il fait 12 °C. En chacun de ces deux instants, l'argument $\\omega t + \\varphi$ est compris entre $-\\dfrac{\\pi}{2}$ et $\\dfrac{\\pi}{2}$. Détermine $\\omega$ et $\\varphi$, puis vérifie ton modèle." },
    { cle: 'Exemple résolu — la grande roue du forain', enonce: "Une grande roue a 30 m de diamètre et son point le plus haut est à 32,5 m du sol ; elle fait 40 tours à l'heure. On suit un point P de la roue : au départ ($t = 0$), le rayon vers P fait un angle de 30° au-dessus de l'horizontale, et P monte. Calcule la vitesse angulaire (en degrés puis en radians par seconde), la période et la fréquence. Écris ensuite la hauteur de P sous la forme $f(t) = A\\sin(\\omega t + \\varphi) + b$ ($t$ en secondes) et donne son décalage horizontal." },
    { cle: 'position de départ non donnée — on la choisit', enonce: "Une grande roue a un diamètre de 50 m ; son point le plus haut est à 55 m du sol et elle fait un tour en 120 secondes. Écris une fonction $h(t) = A\\sin(\\omega t + \\varphi) + b$ qui décrit la hauteur d'un point de cette roue ($t$ en secondes). Précise la position de départ que tu choisis, puis vérifie ton modèle en un deuxième instant." },
    { cle: 'un modèle écrit avec un cosinus', enonce: "Une grande roue tourne à vitesse constante. La hauteur (en m) d'un point de la roue est $h(t) = 13 - 12\\cos\\left(\\dfrac{\\pi t}{40}\\right)$, avec $t$ en secondes. Donne la hauteur de départ, la durée d'un tour et la hauteur maximale. Écris ensuite $h$ sous la forme $A\\sin(\\omega t + \\varphi) + b$." },
    { cle: 'température sur une journée — le sens de variation choisit', enonce: "Un jour, la température varie entre 10 °C et 30 °C, avec une période de 24 heures ($t$ en heures, $t = 0$ à minuit). Elle baisse à partir de minuit et atteint la température moyenne pour la première fois à 9 h. Détermine un modèle $f(t) = A\\sin(\\omega t + \\varphi) + b$, puis calcule la température à midi (valeur exacte, puis approchée au centième)." },
    { cle: 'le jour le plus long à Juneau (Alaska)', enonce: "En 2015 (365 jours), à Juneau (Alaska), le jour le plus long est le 20 juin, 171e jour de l'année : 18 h 16 min 50 s séparent le lever du coucher du soleil. Une demi-année plus tard, le jour le plus court dure 6 h 22 min 50 s. Modélise la durée du jour $d$ (en heures) en fonction du numéro $j$ du jour par $d(j) = A\\sin(\\omega j + \\varphi) + b$, puis donne le décalage horizontal et interprète-le." },
    { cle: 'Exemple résolu — des relevés réels : les nuits à Uccle', enonce: "À Uccle, la moyenne des températures les plus basses de la nuit (relevés de 1971 à 2000) vaut, pour les mois $m = 1$ (janvier) à $m = 12$ : 0,7 ; 0,6 ; 2,9 ; 4,8 ; 8,9 ; 11,5 ; 13,6 ; 13,3 ; 10,8 ; 7,6 ; 3,7 ; 2 °C. Construis un modèle $f(m) = A\\sin(\\omega m + \\varphi) + b$ en plaçant le maximum en juillet. Compare-le ensuite aux relevés de janvier, avril, juillet et octobre, et explique l'écart d'avril." },
  ],
  'ondes-marees': [
    { cle: 'deux sons purs — période, fréquence, longueur d\'onde', enonce: "Deux sons purs sont enregistrés : la pression de l'air du premier refait le même motif toutes les 10 ms, celle du second toutes les 5 ms. Quel son est le plus aigu ? Calcule la période (en secondes), la fréquence et la longueur d'onde de chaque son ($v = 344$ m/s), puis la pulsation du second." },
    { cle: 'lire un oscillogramme', enonce: "Un oscilloscope est réglé sur 1 ms par cm et 1 V par cm. La tension (en volts) est de la forme $U(t) = a\\sin(\\omega t + \\varphi)$, avec $a > 0$ et $t$ en millisecondes. Un sommet M de la courbe est à 2 carreaux au-dessus de l'axe, en $t = 0{,}3$ ; le sommet suivant N est en $t = 2{,}7$. Donne l'expression de $U(t)$, vérifie la valeur de $U(0)$, puis calcule la fréquence de cette tension." },
    { cle: 'un courant de 50 hertz', enonce: "Dans un circuit électrique, l'intensité du courant (en ampères) vaut $i(t) = I_{\\text{max}}\\sin(100\\pi t + \\varphi)$, avec $t$ en secondes. Sur son graphique, les sommets sont à 4 A et la courbe coupe l'axe vertical en 4. Calcule la période et la fréquence de ce courant, puis donne $I_{\\text{max}}$, $i(0)$ et l'expression de $i$." },
    { cle: 'Exemple résolu — la hauteur de l\'eau, heure-marée par heure-marée', enonce: "Un jour, dans un port, la basse mer est à 5 h 53, avec 2,25 m d'eau ; la pleine mer est à 11 h 16, avec 11,3 m d'eau. Calcule l'heure-marée et le marnage. Avec la règle des douzièmes, calcule la hauteur d'eau à 7 h 41. Écris enfin un modèle sinusoïdal de la hauteur d'eau, avec $t$ en heures-marée depuis la basse mer." },
  ],
  },
  'trigonometrie': {
  'arcs-secteurs': [
    { cle: 'conversion + arc + secteur', enonce: "Un secteur circulaire a un rayon $r = 6$ cm et un angle au centre de $60°$. Convertis cet angle en radians, puis calcule la longueur de l'arc et l'aire du secteur (valeurs exactes, puis approchées au centième)." },
    { cle: 'Démonstration — longueur d\'arc et aire d\'un secteur', enonce: "Démontre que, pour un secteur circulaire de rayon $r$ et d'angle au centre $\\theta$ (en radians), la longueur de l'arc vaut $s = r\\theta$ et l'aire du secteur vaut $A = \\dfrac{1}{2}r^2\\theta$." },
    { cle: 'arc et aire donnés', enonce: "Un secteur circulaire a un arc de longueur $s = 10$ cm et une aire $A = 40$ cm². Calcule son rayon, puis son angle au centre en radians et en degrés (valeur approchée au centième)." },
  ],
  'polygones': [
    { cle: 'hexagone inscrit — segment circulaire', enonce: "Un hexagone régulier ABCDEF est inscrit dans un cercle de centre O et de rayon $r = 4$ cm. Calcule l'aire de la région comprise entre le côté [AB] et l'arc AB (valeur exacte, puis approchée au centième)." },
    { cle: 'plusieurs côtés', enonce: "Un octogone régulier est inscrit dans un cercle de rayon $r = 6$ cm. Calcule la longueur de l'arc et l'aire du secteur qui couvrent trois côtés consécutifs du polygone (valeurs exactes, puis approchées au centième)." },
  ],
  'geometrie-cercle': [
    { cle: 'segment circulaire + corde', enonce: "Dans un cercle de centre O et de rayon $r = 10$ cm, deux rayons OA et OB forment un angle $\\theta = \\dfrac{2\\pi}{3}$. Calcule l'aire du segment circulaire délimité par la corde [AB], puis la longueur de cette corde (valeurs approchées au centième)." },
    { cle: 'essuie-glace — différence de deux secteurs', enonce: "Un essuie-glace pivote d'un angle de $120°$ ; son balai racle la vitre entre $10$ cm et $50$ cm du pivot. Calcule l'aire de la surface balayée (valeur exacte, puis approchée au centième)." },
    { cle: 'angle au centre à partir de la corde', enonce: "Dans un cercle de rayon $r = 10$ cm, une corde mesure $c = 12$ cm. Calcule l'angle au centre qui intercepte cette corde (en degrés et en radians), puis l'aire du segment circulaire correspondant (valeurs approchées au centième)." },
    { cle: 'lentille — deux segments circulaires', enonce: "Deux cercles de rayons $r_1 = 10$ cm et $r_2 = 8$ cm se coupent selon une corde commune de longueur $c = 12$ cm ; leurs centres sont de part et d'autre de cette corde. Calcule l'aire de la lentille, la région commune aux deux disques (valeur approchée au centième)." },
    { cle: 'Démonstration — la corde et l\'aire du segment', enonce: "Dans un cercle de centre O et de rayon $r$, deux rayons OA et OB forment un angle au centre $\\theta$ (en radians, $0 < \\theta \\leq \\pi$). Démontre que la corde $c = |AB|$ vérifie $c^2 = 2r^2(1 - \\cos\\theta)$, puis que l'aire du segment circulaire délimité par la corde [AB] vaut $\\dfrac{1}{2}r^2(\\theta - \\sin\\theta)$." },
  ],
  'parametres': [
    { cle: 'identifier les paramètres', enonce: "On donne $f(x) = 3\\sin(2x - \\dfrac{\\pi}{3}) + 1$. Détermine l'amplitude A (puis le maximum et le minimum de f), la pulsation $\\omega$, la période T, la fréquence, le déphasage $\\varphi$, le décalage horizontal $\\Phi$ et le décalage vertical b." },
    { cle: 'construction complète', enonce: "On donne $f(x) = 3\\sin(2x + \\dfrac{\\pi}{4}) + 1$. Détermine A, b, la période T et le décalage horizontal $\\Phi$, puis donne les cinq points remarquables d'une période (en partant de $\\Phi$) qui permettent de tracer la courbe." },
    { cle: 'Démonstration — la période et le décalage horizontal', enonce: "Soit $f(x) = A\\sin(\\omega x + \\varphi) + b$ avec $\\omega > 0$. Démontre que la période de $f$ vaut $T = \\dfrac{2\\pi}{\\omega}$, puis que $f(x) = A\\sin(\\omega(x - \\Phi)) + b$ avec $\\Phi = -\\dfrac{\\varphi}{\\omega}$." },
  ],
  'lecture-graphique': [
    { cle: 'lecture complète sur un graphique', enonce: "Le graphique d'une fonction $f(x) = A\\sin(\\omega x + \\varphi) + b$ (avec $A > 0$ et $\\omega > 0$) présente un maximum en $(1{,}5\\,;5)$, le maximum suivant en $x = 5{,}5$, et un minimum en $(3{,}5\\,;-1)$ ; la courbe traverse sa ligne moyenne en montant en $x = 0{,}5$. Détermine A, b, $\\omega$ et $\\varphi$, puis écris $f(x)$." },
  ],
  'extremums': [
    { cle: 'maximums, minimums, puis extremums réunis', enonce: "On donne $f(x) = 2\\sin(3x + \\dfrac{\\pi}{6}) - 1$. Détermine séparément les abscisses des maximums, puis celles des minimums, puis tous les extremums réunis ($k \\in \\mathbb{Z}$)." },
    { cle: 'Démonstration — les extremums réunis reviennent tous les π', enonce: "Soit $f(x) = A\\sin(\\omega x + \\varphi) + b$ avec $A \\neq 0$ et $\\omega > 0$. Démontre que les abscisses de tous les extremums de $f$ (maximums et minimums réunis) forment une seule famille, de période $\\dfrac{\\pi}{\\omega}$." },
  ],
  'equations': [
    { cle: 'Démonstration — les solutions de sin x = c par symétrie', enonce: "Soit $c \\in [-1\\,;1]$ et $\\alpha$ un réel tel que $\\sin\\alpha = c$. Démontre que $\\sin x = c \\iff x = \\alpha + 2k\\pi$ ou $x = (\\pi - \\alpha) + 2k\\pi$, avec $k \\in \\mathbb{Z}$." },
    { cle: 'deux familles de solutions', enonce: "Résous $2\\cos(3x - \\dfrac{\\pi}{4}) = 1$ dans $\\mathbb{R}$, puis donne les solutions qui appartiennent à $[0\\,;2\\pi[$." },
    { cle: 'tangente — une seule famille', enonce: "Résous $\\tan\\left(2x - \\dfrac{\\pi}{3}\\right) = 1$ dans $[0\\,;2\\pi[$." },
    { cle: 'produit nul — réunion des solutions', enonce: "Résous $\\sin(x)\\cdot\\left(2\\cos(x)-1\\right) = 0$ dans $[0\\,;2\\pi[$." },
    { cle: 'à factoriser d\'abord', enonce: "Résous $\\cos^2(x) - \\dfrac{1}{2}\\cos(x) = 0$ dans $[0\\,;2\\pi[$." },
    { cle: 'une racine à rejeter', enonce: "Résous $2\\sin^2(x) - \\cos(x) + 1 = 0$ dans $[0\\,;2\\pi[$." },
    { cle: 'deux racines gardées', enonce: "Résous $2\\sin^2(x) - 3\\sin(x) + 1 = 0$ dans $[0\\,;2\\pi[$." },
    { cle: 'convertir, puis égaler les arguments', enonce: "Résous $\\cos(2x) = \\sin(x)$ dans $[0\\,;2\\pi[$." },
  ],
  'modeliser': [
    { cle: 'Exemple résolu — une grande roue', enonce: "Une grande roue a un rayon de 15 m ; le centre de la roue est situé à 17 m du sol. Elle effectue un tour complet en 8 minutes. À l'instant $t=0$ (l'embarquement), une nacelle se trouve à son point le plus bas. Détermine le modèle complet $hauteur(t) = A\\sin(\\omega t + \\varphi) + b$ (avec $t$ en minutes), en justifiant chaque paramètre, puis vérifie ton résultat en calculant $hauteur(4)$." },
    { cle: 'maximum atteint à un instant', enonce: "Dans une ville, la température moyenne mensuelle varie entre $-2$ °C et $14$ °C, avec une période de 12 mois ; le maximum est atteint en juillet, à $t_0 = 7$ ($t$ en mois). Détermine le modèle $f(t) = A\\sin(\\omega t + \\varphi) + b$, avec $\\varphi \\in \\, ]-\\pi\\,;\\pi]$, puis vérifie-le à l'aide du minimum." },
    { cle: 'deux points de la courbe', enonce: "La température (en °C) dans une serre suit un modèle $f(t) = 4\\sin(\\omega t + \\varphi) + 10$, avec $t$ en heures et $\\omega > 0$. À $t = 1$, il fait 10 °C ; à $t = 3$, il fait 12 °C. En chacun de ces deux instants, l'argument $\\omega t + \\varphi$ est compris entre $-\\dfrac{\\pi}{2}$ et $\\dfrac{\\pi}{2}$. Détermine $\\omega$ et $\\varphi$, puis vérifie ton modèle." },
    { cle: 'départ hors d\'un extremum', enonce: "Une grande roue a un rayon de 15 m ; son centre est à 17 m du sol et elle fait un tour complet en 8 minutes. À l'instant $t = 0$, une nacelle est à $24{,}5$ m du sol et elle monte. Détermine le modèle $hauteur(t) = A\\sin(\\omega t + \\varphi) + b$ (avec $t$ en minutes) : justifie le choix de $\\varphi$ parmi les deux solutions possibles, puis vérifie ton modèle à l'aide du premier maximum." },
    { cle: 'un arc, puis retour à t', enonce: "Une grande roue a un rayon de 15 m, son centre est à 17 m du sol et elle fait un tour complet en 8 minutes ; la hauteur d'une nacelle (en m) est $hauteur(t) = 15\\sin\\left(\\dfrac{\\pi}{4}t - \\dfrac{\\pi}{2}\\right) + 17$, avec $t$ en minutes. Pendant les 8 premières minutes, quand la nacelle est-elle à au moins 24,5 m du sol ? Résous $hauteur(t) \\geq 24{,}5$ pour $t \\in [0\\,;8]$." },
  ],
  },
  'suites': {
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge
  // (`exemple`) ou le label (`exempleLibre`) du bloc ; chaque énoncé reprend les nombres du cours.
  'suites-arithmetiques': [
    { cle: 'retrouver la raison', enonce: "Le premier terme d'une suite arithmétique vaut $u_1 = 7$ et son sixième terme vaut $u_6 = 22$. Calcule la raison $r$, puis écris les six premiers termes." },
    { cle: 'Démonstration — la « double échelle »', enonce: "Démontre que la somme des n premiers termes d'une suite arithmétique vaut $S_n = \\dfrac{n(u_1+u_n)}{2}$." },
    { cle: 'somme des 20 premiers termes', enonce: "Calcule la somme des 20 premiers termes d'une suite arithmétique de premier terme $u_1 = 4$ et de raison $r = 3$." },
    { cle: 'somme de u5 à u20', enonce: "La suite arithmétique $(u_n)$ est définie par $u_n = 3n + 1$. Calcule la somme $u_5 + u_6 + \\ldots + u_{20}$." },
    { cle: 'isoler x entre deux termes', enonce: "Dans une suite arithmétique de raison $r = 2$, on donne $u_3 = 2x+1$ et $u_7 = 5x-3$. Détermine $x$, puis $u_3$ et $u_7$." },
    { cle: 'isoler x dans une somme', enonce: "Une suite arithmétique a pour premier terme $u_1 = x$ et pour raison $r = 3$. La somme de ses 10 premiers termes vaut $S_{10} = 175$. Détermine $x$." },
    { cle: 'isoler le rang n', enonce: "Une suite arithmétique a pour premier terme $u_1 = 5$ et pour raison $r = 3$. Détermine le rang $n$ pour lequel $u_n = 302$." },
  ],
  'suites-geometriques': [
    { cle: 'retrouver la raison', enonce: "Le premier terme d'une suite géométrique vaut $u_1 = \\dfrac{1}{2}$ et son septième terme vaut $u_7 = 32$. Calcule la raison $q$, sachant qu'elle est positive." },
    { cle: 'Exemple résolu — intérêts simples ou intérêts composés ?', enonce: "Tu places 1 000 € à 4 % par an pendant 10 ans. On note $u_n$ le capital à la fin de la n-ième année. Exprime $u_n$ et calcule $u_{10}$, d'abord avec des intérêts simples (4 % du capital de départ chaque année), puis avec des intérêts composés (4 % du capital déjà atteint chaque année). Compare les deux placements." },
    { cle: 'Démonstration — établir la formule de la somme', enonce: "Démontre que la somme des n premiers termes d'une suite géométrique de raison $q \\neq 1$ vaut $S_n = u_1 \\times \\dfrac{1-q^n}{1-q}$." },
    { cle: 'somme des 8 premiers termes', enonce: "Calcule la somme des 8 premiers termes d'une suite géométrique de premier terme $u_1 = 3$ et de raison $q = 2$." },
    { cle: 'somme de u4 à u9', enonce: "La suite géométrique $(u_n)$ a pour premier terme $u_1 = 3$ et pour raison $q = 2$. Calcule la somme $u_4 + u_5 + \\ldots + u_9$." },
    { cle: 'isoler x entre deux termes', enonce: "Dans une suite géométrique de raison $q = 2$, on donne $u_3 = x+5$ et $u_5 = 3x+8$. Détermine $x$, puis $u_3$ et $u_5$." },
    { cle: 'trois termes consécutifs, x à trouver', enonce: "Pour quelle(s) valeur(s) de $x$ les nombres $a = x-1$, $b = 3x-3$ et $c = x+15$ sont-ils, dans cet ordre, trois termes consécutifs d'une suite géométrique ? Donne alors ces trois termes et la raison." },
    { cle: 'isoler le rang n', enonce: "Une suite géométrique a pour premier terme $u_1 = 3$ et pour raison $q = 2$. Détermine le rang $n$ pour lequel $u_n = 384$, en réduisant à la même base." },
  ],
  'convergence': [
    { cle: 'somme infinie', enonce: "Calcule la somme de tous les termes de la suite géométrique de premier terme $u_1 = 6$ et de raison $q = \\dfrac{1}{3}$ : $6 + 2 + \\dfrac{2}{3} + \\dfrac{2}{9} + \\ldots$ Justifie d'abord que cette somme existe." },
    { cle: '0,999… = 1', enonce: "Écris le nombre $0{,}999\\ldots$ (une infinité de 9) comme la somme infinie d'une suite géométrique, puis calcule cette somme." },
    { cle: 'degrés égaux', enonce: "Calcule la limite de la suite $u_n = \\dfrac{3n-1}{2n+5}$ quand $n$ tend vers $+\\infty$, en divisant le numérateur et le dénominateur par la plus haute puissance de $n$ du dénominateur." },
  ],
  'problemes-classiques': [
    { cle: "la légende de l'échiquier", enonce: "Une légende raconte qu'un roi veut récompenser l'inventeur du jeu d'échecs. L'inventeur demande un grain de blé sur la première case de l'échiquier, deux sur la deuxième, quatre sur la troisième, et ainsi de suite en doublant à chaque case, jusqu'à la 64ᵉ. Combien de grains de blé cela représente-t-il au total ? Donne la valeur exacte, puis une valeur approchée en notation scientifique." },
    { cle: 'les carrés emboîtés', enonce: "Un carré a un côté de 4 cm. En joignant les milieux de ses côtés, on obtient un deuxième carré, inscrit dans le premier. On recommence indéfiniment avec chaque nouveau carré. Calcule la somme des aires de tous les carrés." },
  ],
  'comparaison-suites': [
    { cle: 'deux villes, deux croissances', enonce: "En 2020, la ville A compte 50 000 habitants et croît de 2 000 habitants par an (croissance arithmétique). La même année, la ville B compte 30 000 habitants et croît de 8 % par an (croissance géométrique). Détermine, par balayage numérique, le premier rang — puis l'année correspondante — à partir duquel la population de B dépasse celle de A, en vérifiant explicitement que ce n'est pas encore le cas au rang précédent." },
  ],
  'recurrente-affine': [
    { cle: 'Démonstration — pourquoi L = b / (1 − a)', enonce: "Démontre que, si la suite récurrente $u_{n+1} = a \\times u_n + b$ (avec $a \\neq 1$) converge, sa limite $L$ vaut nécessairement $L = \\dfrac{b}{1-a}$." },
    { cle: 'dilution répétée', enonce: "Un aquarium contient un produit dont la concentration (en mg/L) suit la récurrence $u_{n+1} = 0{,}7 \\times u_n + 3$, avec $u_1 = 1$ : chaque semaine, 30 % du produit est filtré, puis 3 mg/L sont réintroduits. Justifie que la concentration se stabilise à long terme, et calcule vers quelle valeur." },
    { cle: 'Démonstration — la suite des écarts vₙ = uₙ − L est géométrique', enonce: "On considère la suite récurrente $u_{n+1} = a \\times u_n + b$ (avec $a \\neq 1$) et son point fixe $L = \\dfrac{b}{1-a}$. Démontre que la suite des écarts $v_n = u_n - L$ est géométrique de raison $a$, déduis-en une formule explicite de $u_n$, puis justifie que la suite converge vers $L$ lorsque $|a| < 1$." },
    { cle: "formule explicite de l'aquarium", enonce: "La concentration d'un produit dans un aquarium (en mg/L) suit la récurrence $u_{n+1} = 0{,}7\\times u_n + 3$, avec $u_1 = 1$ ; son régime permanent vaut $L = 10$. Écris $u_n$ en fonction de $n$, puis calcule $u_{10}$." },
    { cle: "le seuil de l'emprunt", enonce: "Le capital restant dû d'un emprunt (en €) suit la récurrence $u_{n+1} = 1{,}005\\times u_n - 300$ : 0,5 % d'intérêt par mois, mensualités de 300 €. Calcule le point fixe $L$ de la récurrence. Que se passe-t-il si on emprunte exactement $L$ euros ? Moins ? Plus ?" },
  ],
  },
  'limites-asymptotes': {
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge du bloc
  // `exemple`. Les exemples de LECTURE GRAPHIQUE n'ont pas leur graphique sur papier (une question
  // ouverte ne porte pas de figure) : leurs énoncés DÉCRIVENT la courbe en mots et font traduire
  // ces observations en limites et en équations d'asymptotes.
  'limites-calcul': [
    { cle: 'racine en −∞', enonce: "Calcule $\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{\\sqrt{x^2+1}}{x}$, puis compare avec la limite en $+\\infty$." },
    { cle: 'forme 0⁄0 — factorisation', enonce: "Calcule $\\displaystyle\\lim_{x \\to 2} \\dfrac{x^2-5x+6}{x-2}$ : vérifie d'abord la forme obtenue en remplaçant $x$ par 2, puis lève l'indétermination." },
    { cle: 'forme ∞⁄∞ — mise en évidence du terme dominant', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{3x^2-5x+1}{x^2+2}$ en mettant en évidence le terme dominant au numérateur et au dénominateur." },
    { cle: 'forme ∞−∞ — expression conjuguée', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left(\\sqrt{x^2+1} - x\\right)$ à l'aide de l'expression conjuguée." },
    { cle: "quand la limite n'existe pas", enonce: "Soit $f(x) = x+3$ si $x \\leq 2$, et $f(x) = x-3$ si $x > 2$. La limite $\\displaystyle\\lim_{x \\to 2} f(x)$ existe-t-elle ? Justifie à l'aide des limites à gauche et à droite." },
    { cle: 'vraie asymptote verticale', enonce: "Calcule $\\displaystyle\\lim_{x \\to -3^-} \\dfrac{2x-5}{x+3}$ et $\\displaystyle\\lim_{x \\to -3^+} \\dfrac{2x-5}{x+3}$, puis interprète graphiquement le résultat." },
    { cle: 'point vide — un trou invisible', enonce: "Calcule $\\displaystyle\\lim_{x \\to -3} \\dfrac{x^2-9}{x+3}$, puis décris le graphique de cette fonction au voisinage de $x = -3$." },
    { cle: 'racine double au dénominateur', enonce: "Calcule $\\displaystyle\\lim_{x \\to 1^-} \\dfrac{x+2}{(x-1)^2}$ et $\\displaystyle\\lim_{x \\to 1^+} \\dfrac{x+2}{(x-1)^2}$, puis interprète graphiquement. Compare avec les limites de $\\dfrac{x+2}{x-1}$ à gauche et à droite de 1." },
    { cle: 'terme dominant — trois autres cas', enonce: "Calcule $\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{2x^3-x}{x^2+1}$, puis $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{5x+1}{x^2-3}$, puis $\\displaystyle\\lim_{x \\to +\\infty} \\left(x^3-5x^2\\right)$." },
    { cle: 'Démonstration — degrés égaux', enonce: "Soit $f(x) = \\dfrac{ax^2+bx+c}{a'x^2+b'x+c'}$, avec $a \\neq 0$ et $a' \\neq 0$. Démontre que $\\displaystyle\\lim_{x \\to +\\infty} f(x) = \\lim_{x \\to -\\infty} f(x) = \\dfrac{a}{a'}$." },
    { cle: 'forme 0⁄0 avec une racine', enonce: "Calcule $\\displaystyle\\lim_{x \\to 4} \\dfrac{\\sqrt{x}-2}{x-4}$ : vérifie d'abord la forme obtenue en remplaçant $x$ par 4, puis lève l'indétermination." },
    { cle: 'forme ∞−∞ avec une limite non nulle', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left(\\sqrt{x^2+4x} - x\\right)$." },
  ],
  'asymptote-oblique': [
    { cle: 'au-dessus, en dessous, recoupement', enonce: "Soit $f(x) = \\dfrac{x^3+3x^2+9x+1}{x^2+2x+5}$, dont la droite $d : y = x+1$ est l'asymptote oblique. Étudie la position de la courbe de $f$ par rapport à $d$ : signe de $f(x)-(x+1)$, point de recoupement éventuel, et côté par lequel la courbe s'approche de $d$ en $-\\infty$ et en $+\\infty$." },
    { cle: 'asymptote oblique — deux méthodes', enonce: "Soit $f(x) = \\dfrac{x^2-3x+5}{x-1}$. Détermine l'équation de son asymptote oblique par la division euclidienne, puis vérifie-la par le calcul des limites $a = \\displaystyle\\lim_{x \\to +\\infty} \\dfrac{f(x)}{x}$ et $b = \\displaystyle\\lim_{x \\to +\\infty} \\left(f(x) - ax\\right)$." },
    { cle: 'Démonstration — les deux méthodes', enonce: "Soit $f(x) = ax+b+r(x)$, avec $a \\neq 0$ et $\\displaystyle\\lim_{x \\to +\\infty} r(x) = 0$. Démontre que $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{f(x)}{x} = a$ et que $\\displaystyle\\lim_{x \\to +\\infty} \\left(f(x)-ax\\right) = b$." },
    { cle: 'dénominateur de degré 2', enonce: "Soit $f(x) = \\dfrac{2x^3+x^2-1}{x^2+1}$. Détermine son domaine, l'équation de son asymptote oblique, le point où la courbe la recoupe et la position de la courbe par rapport à cette asymptote." },
  ],
  'lecture-graphique': [
    { cle: 'esquisser un graphique depuis ses limites', enonce: "Une fonction $f$ définie sur $\\mathbb{R}\\setminus\\{1\\}$ vérifie $\\displaystyle\\lim_{x \\to -\\infty} f(x) = 2$, $\\displaystyle\\lim_{x \\to 1^-} f(x) = +\\infty$, $\\displaystyle\\lim_{x \\to 1^+} f(x) = -\\infty$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = 2$. Donne les équations des asymptotes et décris l'allure du graphique de part et d'autre de $x = 1$." },
    { cle: 'lecture directe sur un graphique', enonce: "Sur le graphique d'une fonction $f$, on observe : juste à gauche de $x = 2$, la courbe plonge vers le bas ; juste à droite, elle s'envole vers le haut ; aux deux extrémités, elle s'aplatit sur la droite d'équation $y = 1$. Traduis ces observations par des limites, puis donne les équations des asymptotes." },
    { cle: 'lecture directe — plusieurs asymptotes verticales', enonce: "Sur le graphique d'une fonction $g$, on observe : en $x = -1$, la courbe s'envole vers le haut à gauche et plonge vers le bas à droite ; en $x = 2$, elle plonge vers le bas à gauche et s'envole vers le haut à droite ; aux deux extrémités, elle s'aplatit sur l'axe des abscisses. Écris toutes les limites correspondantes et les équations des asymptotes." },
    { cle: "une limite finie d'un seul côté", enonce: "Sur le graphique d'une fonction $h$, on observe : à gauche de $x = 1$, la courbe arrive sur le point plein $(1\\,;2)$ ; à droite de $x = 1$, elle s'envole vers le haut ; vers la droite, elle s'aplatit sur la droite $y = 3$ ; vers la gauche, elle plonge sans fin. Écris les limites en $1^-$, en $1^+$, en $-\\infty$ et en $+\\infty$, puis donne les asymptotes en justifiant pourquoi $x = 1$ en est une." },
    { cle: 'deux asymptotes horizontales différentes', enonce: "Sur le graphique d'une fonction $k$, on observe que la courbe s'aplatit sur la droite $y = -1$ vers la gauche et sur la droite $y = 3$ vers la droite. Écris les limites de $k$ en $-\\infty$ et en $+\\infty$ et les équations des asymptotes horizontales. Une fonction rationnelle peut-elle avoir ce comportement ? Justifie." },
    { cle: 'Démonstration — une fonction rationnelle a la même limite', enonce: "Soit $f$ une fonction rationnelle telle que $\\displaystyle\\lim_{x \\to +\\infty} f(x) = L$, avec $L$ un nombre réel. Démontre que $\\displaystyle\\lim_{x \\to -\\infty} f(x) = L$." },
  ],
  'limites-contexte': [
    { cle: 'coût unitaire', enonce: "Une entreprise a un coût fixe de 240 € et un coût variable de 8 € par unité ; le coût unitaire (en €) vaut $C_u(x) = 8 + \\dfrac{240}{x}$ pour $x \\geq 1$ unités produites. Calcule $\\displaystyle\\lim_{x \\to +\\infty} C_u(x)$ et interprète ce résultat dans le contexte : ce coût unitaire peut-il descendre sous cette valeur ?" },
    { cle: 'population — régression', enonce: "Une ville compte $P(x) = \\dfrac{5x+13}{x+2}$ milliers d'habitants, $x$ années après un recensement. Écris $P(x)$ sous la forme $b + \\dfrac{a}{x+2}$ par division euclidienne, puis détermine la population à long terme. Augmente-t-elle ou diminue-t-elle ? Justifie." },
    { cle: 'eau salée', enonce: "Une cuve contient 100 L d'eau pure. On y verse 5 L d'eau salée par minute, à 30 g de sel par litre. Exprime la concentration $C(t)$ du mélange (en g/L) après $t$ minutes, puis détermine vers quelle valeur elle tend. La concentration dépasse-t-elle cette valeur ? Justifie." },
    { cle: 'club — une asymptote oblique', enonce: "Un club compte $N(x) = 2x + 15 - \\dfrac{8}{x+2}$ centaines d'abonnés, $x$ mois après son ouverture. Détermine l'asymptote oblique de la courbe de $N$, la position de la courbe par rapport à elle, et interprète sa pente dans le contexte." },
    { cle: 'Démonstration — le signe de a', enonce: "Soit $f(x) = b + \\dfrac{a}{x+p}$, avec $a > 0$ et $p > 0$. Démontre que $f$ est décroissante sur $[0\\,;+\\infty[$ et que sa courbe ne coupe jamais la droite d'équation $y = b$." },
  ],
  'etude-complete': [
    { cle: 'deux asymptotes et un point', enonce: "Une fonction $f(x) = \\dfrac{ax+b}{x+d}$ a pour asymptotes $x = 2$ et $y = 3$, et sa courbe passe par $A(0\\,;1)$. Détermine $a$, $b$ et $d$, puis vérifie l'asymptote verticale par une limite." },
    { cle: "étude complète d'une fonction rationnelle", enonce: "Soit $f(x) = \\dfrac{x^2-2x-3}{x-1}$. Mène l'étude complète de $f$ : domaine, nature de la valeur exclue (asymptote verticale ou point vide), limites à gauche et à droite, asymptote horizontale ou oblique." },
    { cle: 'un point vide et une asymptote verticale', enonce: "Soit $f(x) = \\dfrac{x^2-1}{x^2-3x+2}$. Mène l'étude complète de $f$ : domaine, nature de chaque valeur exclue (asymptote verticale ou point vide), limites à gauche et à droite, asymptote horizontale ou oblique, et recoupement éventuel de cette asymptote." },
    { cle: 'recoupement', enonce: "Soit $f(x) = \\dfrac{x^2+x}{x^2+1}$. Détermine son asymptote horizontale, puis le point où la courbe la recoupe, et la position de la courbe par rapport à cette asymptote." },
    { cle: 'construction inverse', enonce: "Trouve une fonction rationnelle dont le graphique admet l'asymptote verticale $x = 2$ et l'asymptote horizontale $y = 3$, puis une autre qui admet l'asymptote verticale $x = -1$ et l'asymptote oblique $y = 2x + 1$. Vérifie chaque réponse." },
  ],
  },
  'statistique-deux-variables': {
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est un morceau du badge du
  // bloc `exemple` ou du label de l'`exempleLibre` (`src/content/chapters/5e-4h/statistique-deux-variables.ts`).
  // Les figures n'existent pas sur papier : les énoncés donnent les données en tableau ou en couples.
  'nuage-point-moyen': [
    { cle: 'nuage et point moyen de six élèves', enonce: "Six élèves notent leurs heures de révision $x_i$ et leur note sur 20 $y_i$ : $(1\\,;8)$, $(2\\,;9)$, $(3\\,;11)$, $(4\\,;12)$, $(5\\,;14)$, $(6\\,;15)$. Représente le nuage de points dans un repère bien choisi, calcule les coordonnées du point moyen $G$ et décris le sens de la relation." },
    { cle: 'retrouver deux valeurs effacées', enonce: "Dans une série de cinq couples, on connaît les abscisses $4$, $8$, $9$ et $5$ (la troisième est effacée) et les ordonnées $12$, $15$, $18$ et $13$ (la quatrième est effacée). Le point moyen du nuage est $G(6{,}4\\,;15)$. Retrouve les deux valeurs manquantes." },
  ],
  ajustement: [
    { cle: 'quatre nuages', enonce: "Pour chacune des séries suivantes, indique l'ajustement à envisager (affine, du second degré, exponentiel ou aucun) et justifie : A. température $10$ ; $20$ ; $30$ ; $40$ ; $50$ ; $60$ °C et masse de sel dissous $31$ ; $34$ ; $36$ ; $39$ ; $41$ ; $44$ g ; B. prix $40$ ; $60$ ; $80$ ; $100$ ; $120$ ; $140$ ; $160$ € et recette $70$ ; $98$ ; $115$ ; $121$ ; $116$ ; $99$ ; $72$ ; C. temps $0$ à $6$ h et bactéries $2$ ; $3$ ; $4{,}5$ ; $6{,}8$ ; $10{,}1$ ; $15{,}2$ ; $22{,}8$ milliers ; D. durée du trajet $5$ ; $8$ ; $10$ ; $12$ ; $15$ ; $18$ ; $20$ ; $25$ ; $30$ min et note $12$ ; $9$ ; $15$ ; $11$ ; $14$ ; $8$ ; $13$ ; $10$ ; $12$." },
    { cle: 'trois prévisions', enonce: "Sur dix jours d'hiver, pour des températures moyennes de $-4$ °C à $14$ °C, une droite d'ajustement du nuage (température $x$ ; consommation d'électricité $y$ en GWh) est $y = -6x + 210$. Estime la consommation pour $5$ °C, $-8$ °C et $35$ °C. Dis pour chacune s'il s'agit d'une interpolation ou d'une extrapolation, et commente sa fiabilité." },
  ],
  mayer: [
    { cle: 'espérance de vie en Belgique', enonce: "L'espérance de vie à la naissance en Belgique vaut $77{,}72$ ; $78{,}08$ ; $78{,}88$ ; $79{,}38$ ; $79{,}68$ ; $80{,}18$ ; $80{,}39$ et $80{,}59$ ans en 2000, 2002, …, 2014. En comptant les années à partir de 2000 ($x = 0$, $2$, …, $14$), détermine la droite de Mayer et vérifie qu'elle passe par le point moyen. Estime ensuite l'espérance de vie d'un enfant né en 2001 et en 2018, puis l'année où elle atteignait $79$ ans." },
    { cle: 'Démonstration — la droite de Mayer passe par le point moyen G', enonce: "Démontre que la droite de Mayer d'un nuage passe par son point moyen $G$. Montre aussi que $G$ est le milieu de $[G_1G_2]$ quand les deux groupes ont le même effectif." },
    { cle: 'n impair', enonce: "Le pourcentage de pièces défectueuses produites par une machine, les semaines $1$ à $7$, vaut $0{,}8$ ; $1{,}1$ ; $1{,}4$ ; $2{,}0$ ; $2{,}3$ ; $2{,}7$ ; $3{,}0$. Détermine la droite de Mayer (groupes de $3$ et de $4$ données) et vérifie qu'elle passe par $G$. Un entretien s'impose à $5\\,\\%$ de pièces défectueuses : quand faut-il le prévoir ?" },
    { cle: 'données en désordre', enonce: "On relève la distance domicile–école $x$ (en km) et la durée du trajet à vélo $y$ (en min) de six élèves, dans l'ordre des réponses : $(1\\,;3)$, $(9\\,;17)$, $(3\\,;7)$, $(2\\,;5)$, $(7\\,;14)$, $(5\\,;11)$. Détermine la droite de Mayer. Quelle droite obtiendrait-on en partageant les données sans les trier ? Le contrôle par le point moyen détecte-t-il cette erreur ?" },
  ],
  'moindres-carres': [
    { cle: 'la droite des moindres carrés à la main', enonce: "Détermine, à l'aide d'un tableau des écarts à la moyenne, la droite des moindres carrés du nuage $(1\\,;2)$, $(2\\,;4)$, $(3\\,;5)$, $(4\\,;4)$, $(5\\,;5)$." },
    { cle: 'pour une pente fixée', enonce: "On fixe la pente $a$ d'une droite $y = ax + b$. Démontre que la somme des carrés des écarts verticaux $\\sum \\big(y_i - (ax_i + b)\\big)^2$ est minimale pour $b = \\bar{y} - a\\bar{x}$, et déduis-en que la droite des moindres carrés passe par le point moyen." },
    { cle: 'la formule de la pente a', enonce: "Démontre que la pente de la droite des moindres carrés vaut $a = \\dfrac{\\sum (x_i-\\bar{x})(y_i-\\bar{y})}{\\sum (x_i-\\bar{x})^2}$, sachant que cette droite passe par le point moyen." },
    { cle: 'comparer Mayer et moindres carrés', enonce: "Pour le nuage $(1\\,;2)$, $(2\\,;4)$, $(3\\,;5)$, $(4\\,;4)$, $(5\\,;5)$, dont la droite des moindres carrés est $y = 0{,}6x + 2{,}2$, détermine la droite de Mayer (groupes de $2$ et de $3$ données), puis compare les sommes des carrés des écarts verticaux des deux droites. Laquelle ajuste le mieux le nuage ?" },
    { cle: 'consommation selon la puissance', enonce: "La puissance $x$ (en chevaux) et la consommation $y$ (en litres aux 100 km) de huit voitures neuves sont : $(75\\,;4{,}8)$, $(90\\,;5{,}2)$, $(105\\,;5{,}6)$, $(120\\,;6{,}0)$, $(140\\,;6{,}5)$, $(160\\,;7{,}1)$, $(180\\,;7{,}5)$, $(200\\,;8{,}2)$. À la calculatrice, détermine la droite des moindres carrés, puis estime la consommation d'une voiture de $110$ chevaux et la puissance d'une voiture qui consomme $6{,}8$ litres aux 100 km." },
  ],
  correlation: [
    { cle: 'les deux formules de la covariance', enonce: "Démontre que $\\operatorname{Cov}(x,y) = \\dfrac{1}{n}\\sum (x_i-\\bar{x})(y_i-\\bar{y}) = \\dfrac{1}{n}\\sum x_iy_i - \\bar{x}\\,\\bar{y}$." },
    { cle: 'covariance et r à la main', enonce: "Pour le nuage $(1\\,;2)$, $(2\\,;4)$, $(3\\,;5)$, $(4\\,;4)$, $(5\\,;5)$, calcule la covariance par les deux formules, les écarts-types $\\sigma_x$ et $\\sigma_y$, puis le coefficient de corrélation $r$. Interprète le résultat." },
    { cle: 'ont le même signe', enonce: "Démontre que la pente $a$ de la droite des moindres carrés, la covariance $\\operatorname{Cov}(x,y)$ et le coefficient de corrélation $r$ ont toujours le même signe." },
    { cle: 'r est compris entre', enonce: "Démontre que la plus petite somme des carrés des écarts verticaux vaut $n\\,\\sigma_y^2\\,(1 - r^2)$, et déduis-en que $-1 \\le r \\le 1$, avec $r = \\pm 1$ si et seulement si les points sont alignés." },
    { cle: 'changer d’unité', enonce: "On remplace chaque $x_i$ par $x'_i = kx_i + c$, avec $k > 0$. Démontre que le coefficient de corrélation $r$ ne change pas. Que devient $r$ si $k < 0$ ?" },
    { cle: 'boissons et abonnements', enonce: "1. Sur huit jours, la température moyenne $x$ (en °C) et le nombre de boissons vendues $y$ sont : $(8\\,;21)$, $(12\\,;29)$, $(15\\,;27)$, $(19\\,;38)$, $(22\\,;36)$, $(25\\,;47)$, $(28\\,;45)$, $(31\\,;58)$. 2. Selon le prix annuel $x$ (en euros) d'un abonnement, le nombre de jeunes $y$ prêts à s'abonner est : $(160\\,;52)$, $(180\\,;47)$, $(200\\,;41)$, $(220\\,;36)$, $(240\\,;29)$, $(260\\,;22)$, $(280\\,;15)$, $(300\\,;9)$. Pour chaque série, calcule la covariance et le coefficient de corrélation (à la calculatrice), puis interprète le sens et l'intensité de la liaison." },
    { cle: 'associer cinq nuages', enonce: "Cinq nuages de douze points sont décrits ainsi : le nuage 1 monte mais il est dispersé ; le nuage 2 est presque aligné et monte ; le nuage 3 ne montre aucune tendance ; le nuage 4 est serré autour d'une droite qui descend ; le nuage 5 descend à peine et il est très dispersé. Associe chaque nuage à son coefficient de corrélation parmi $-0{,}93$ ; $-0{,}45$ ; $0{,}05$ ; $0{,}70$ ; $0{,}99$, et justifie." },
  ],
  interpreter: [
    { cle: 'mortalité infantile', enonce: "Le taux de mortalité infantile d'un pays (décès pour 1 000 naissances), par périodes de cinq ans de 1946–1950 ($x = 1$) à 1971–1975 ($x = 6$), vaut $60$ ; $46$ ; $37$ ; $30$ ; $25$ ; $21$. Détermine la droite des moindres carrés et le coefficient de corrélation, puis estime le taux pour 2001–2005. Que penser de cette prévision ?" },
    { cle: 'retirer un point aberrant', enonce: "Six élèves donnent leur temps de révision $x$ (en heures) et leur note sur 20 $y$ : $(1\\,;6)$, $(2\\,;8)$, $(3\\,;10)$, $(4\\,;11)$, $(5\\,;14)$, $(6\\,;4)$ ; le sixième était malade le jour de l'interrogation. Calcule la droite des moindres carrés et le coefficient de corrélation avec ce point, puis sans lui, et commente." },
    { cle: 'trois corrélations', enonce: "On constate une forte corrélation entre : 1. la vente des crèmes glacées et celle des lunettes de soleil en été ; 2. le nombre de lapins d'une région et un indice boursier sur une décennie ; 3. l'alcoolémie des conducteurs et le nombre d'accidents de la route. Pour chaque situation, dis s'il y a causalité et, sinon, quelle est l'explication (cause commune, coïncidence…)." },
  ],
  },
  'statistique-a-deux-variables': {
  // 5e (6h) : repris tels quels de la 5e (4h) (copie du 08/12/2026), ids des points renommés.
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est un morceau du badge du
  // bloc `exemple` ou du label de l'`exempleLibre` (`src/content/chapters/5e-6h/statistique-a-deux-variables.ts`).
  // Les figures n'existent pas sur papier : les énoncés donnent les données en tableau ou en couples.
  'nuage-et-point-moyen': [
    { cle: 'nuage et point moyen de six élèves', enonce: "Six élèves notent leurs heures de révision $x_i$ et leur note sur 20 $y_i$ : $(1\\,;8)$, $(2\\,;9)$, $(3\\,;11)$, $(4\\,;12)$, $(5\\,;14)$, $(6\\,;15)$. Représente le nuage de points dans un repère bien choisi, calcule les coordonnées du point moyen $G$ et décris le sens de la relation." },
    { cle: 'retrouver deux valeurs effacées', enonce: "Dans une série de cinq couples, on connaît les abscisses $4$, $8$, $9$ et $5$ (la troisième est effacée) et les ordonnées $12$, $15$, $18$ et $13$ (la quatrième est effacée). Le point moyen du nuage est $G(6{,}4\\,;15)$. Retrouve les deux valeurs manquantes." },
  ],
  'ajuster-affine-ou-pas': [
    { cle: 'quatre nuages', enonce: "Pour chacune des séries suivantes, indique l'ajustement à envisager (affine, du second degré, exponentiel ou aucun) et justifie : A. température $10$ ; $20$ ; $30$ ; $40$ ; $50$ ; $60$ °C et masse de sel dissous $31$ ; $34$ ; $36$ ; $39$ ; $41$ ; $44$ g ; B. prix $40$ ; $60$ ; $80$ ; $100$ ; $120$ ; $140$ ; $160$ € et recette $70$ ; $98$ ; $115$ ; $121$ ; $116$ ; $99$ ; $72$ ; C. temps $0$ à $6$ h et bactéries $2$ ; $3$ ; $4{,}5$ ; $6{,}8$ ; $10{,}1$ ; $15{,}2$ ; $22{,}8$ milliers ; D. durée du trajet $5$ ; $8$ ; $10$ ; $12$ ; $15$ ; $18$ ; $20$ ; $25$ ; $30$ min et note $12$ ; $9$ ; $15$ ; $11$ ; $14$ ; $8$ ; $13$ ; $10$ ; $12$." },
    { cle: 'trois prévisions', enonce: "Sur dix jours d'hiver, pour des températures moyennes de $-4$ °C à $14$ °C, une droite d'ajustement du nuage (température $x$ ; consommation d'électricité $y$ en GWh) est $y = -6x + 210$. Estime la consommation pour $5$ °C, $-8$ °C et $35$ °C. Dis pour chacune s'il s'agit d'une interpolation ou d'une extrapolation, et commente sa fiabilité." },
  ],
  'droite-de-mayer': [
    { cle: 'espérance de vie en Belgique', enonce: "L'espérance de vie à la naissance en Belgique vaut $77{,}72$ ; $78{,}08$ ; $78{,}88$ ; $79{,}38$ ; $79{,}68$ ; $80{,}18$ ; $80{,}39$ et $80{,}59$ ans en 2000, 2002, …, 2014. En comptant les années à partir de 2000 ($x = 0$, $2$, …, $14$), détermine la droite de Mayer et vérifie qu'elle passe par le point moyen. Estime ensuite l'espérance de vie d'un enfant né en 2001 et en 2018, puis l'année où elle atteignait $79$ ans." },
    { cle: 'Démonstration — la droite de Mayer passe par le point moyen G', enonce: "Démontre que la droite de Mayer d'un nuage passe par son point moyen $G$. Montre aussi que $G$ est le milieu de $[G_1G_2]$ quand les deux groupes ont le même effectif." },
    { cle: 'n impair', enonce: "Le pourcentage de pièces défectueuses produites par une machine, les semaines $1$ à $7$, vaut $0{,}8$ ; $1{,}1$ ; $1{,}4$ ; $2{,}0$ ; $2{,}3$ ; $2{,}7$ ; $3{,}0$. Détermine la droite de Mayer (groupes de $3$ et de $4$ données) et vérifie qu'elle passe par $G$. Un entretien s'impose à $5\\,\\%$ de pièces défectueuses : quand faut-il le prévoir ?" },
    { cle: 'données en désordre', enonce: "On relève la distance domicile–école $x$ (en km) et la durée du trajet à vélo $y$ (en min) de six élèves, dans l'ordre des réponses : $(1\\,;3)$, $(9\\,;17)$, $(3\\,;7)$, $(2\\,;5)$, $(7\\,;14)$, $(5\\,;11)$. Détermine la droite de Mayer. Quelle droite obtiendrait-on en partageant les données sans les trier ? Le contrôle par le point moyen détecte-t-il cette erreur ?" },
  ],
  'droite-moindres-carres': [
    { cle: 'la droite des moindres carrés à la main', enonce: "Détermine, à l'aide d'un tableau des écarts à la moyenne, la droite des moindres carrés du nuage $(1\\,;2)$, $(2\\,;4)$, $(3\\,;5)$, $(4\\,;4)$, $(5\\,;5)$." },
    { cle: 'pour une pente fixée', enonce: "On fixe la pente $a$ d'une droite $y = ax + b$. Démontre que la somme des carrés des écarts verticaux $\\sum \\big(y_i - (ax_i + b)\\big)^2$ est minimale pour $b = \\bar{y} - a\\bar{x}$, et déduis-en que la droite des moindres carrés passe par le point moyen." },
    { cle: 'la formule de la pente a', enonce: "Démontre que la pente de la droite des moindres carrés vaut $a = \\dfrac{\\sum (x_i-\\bar{x})(y_i-\\bar{y})}{\\sum (x_i-\\bar{x})^2}$, sachant que cette droite passe par le point moyen." },
    { cle: 'comparer Mayer et moindres carrés', enonce: "Pour le nuage $(1\\,;2)$, $(2\\,;4)$, $(3\\,;5)$, $(4\\,;4)$, $(5\\,;5)$, dont la droite des moindres carrés est $y = 0{,}6x + 2{,}2$, détermine la droite de Mayer (groupes de $2$ et de $3$ données), puis compare les sommes des carrés des écarts verticaux des deux droites. Laquelle ajuste le mieux le nuage ?" },
    { cle: 'consommation selon la puissance', enonce: "La puissance $x$ (en chevaux) et la consommation $y$ (en litres aux 100 km) de huit voitures neuves sont : $(75\\,;4{,}8)$, $(90\\,;5{,}2)$, $(105\\,;5{,}6)$, $(120\\,;6{,}0)$, $(140\\,;6{,}5)$, $(160\\,;7{,}1)$, $(180\\,;7{,}5)$, $(200\\,;8{,}2)$. À la calculatrice, détermine la droite des moindres carrés, puis estime la consommation d'une voiture de $110$ chevaux et la puissance d'une voiture qui consomme $6{,}8$ litres aux 100 km." },
  ],
  'covariance-et-correlation': [
    { cle: 'les deux formules de la covariance', enonce: "Démontre que $\\operatorname{Cov}(x,y) = \\dfrac{1}{n}\\sum (x_i-\\bar{x})(y_i-\\bar{y}) = \\dfrac{1}{n}\\sum x_iy_i - \\bar{x}\\,\\bar{y}$." },
    { cle: 'covariance et r à la main', enonce: "Pour le nuage $(1\\,;2)$, $(2\\,;4)$, $(3\\,;5)$, $(4\\,;4)$, $(5\\,;5)$, calcule la covariance par les deux formules, les écarts-types $\\sigma_x$ et $\\sigma_y$, puis le coefficient de corrélation $r$. Interprète le résultat." },
    { cle: 'ont le même signe', enonce: "Démontre que la pente $a$ de la droite des moindres carrés, la covariance $\\operatorname{Cov}(x,y)$ et le coefficient de corrélation $r$ ont toujours le même signe." },
    { cle: 'r est compris entre', enonce: "Démontre que la plus petite somme des carrés des écarts verticaux vaut $n\\,\\sigma_y^2\\,(1 - r^2)$, et déduis-en que $-1 \\le r \\le 1$, avec $r = \\pm 1$ si et seulement si les points sont alignés." },
    { cle: 'changer d’unité', enonce: "On remplace chaque $x_i$ par $x'_i = kx_i + c$, avec $k > 0$. Démontre que le coefficient de corrélation $r$ ne change pas. Que devient $r$ si $k < 0$ ?" },
    { cle: 'boissons et abonnements', enonce: "1. Sur huit jours, la température moyenne $x$ (en °C) et le nombre de boissons vendues $y$ sont : $(8\\,;21)$, $(12\\,;29)$, $(15\\,;27)$, $(19\\,;38)$, $(22\\,;36)$, $(25\\,;47)$, $(28\\,;45)$, $(31\\,;58)$. 2. Selon le prix annuel $x$ (en euros) d'un abonnement, le nombre de jeunes $y$ prêts à s'abonner est : $(160\\,;52)$, $(180\\,;47)$, $(200\\,;41)$, $(220\\,;36)$, $(240\\,;29)$, $(260\\,;22)$, $(280\\,;15)$, $(300\\,;9)$. Pour chaque série, calcule la covariance et le coefficient de corrélation (à la calculatrice), puis interprète le sens et l'intensité de la liaison." },
    { cle: 'associer cinq nuages', enonce: "Cinq nuages de douze points sont décrits ainsi : le nuage 1 monte mais il est dispersé ; le nuage 2 est presque aligné et monte ; le nuage 3 ne montre aucune tendance ; le nuage 4 est serré autour d'une droite qui descend ; le nuage 5 descend à peine et il est très dispersé. Associe chaque nuage à son coefficient de corrélation parmi $-0{,}93$ ; $-0{,}45$ ; $0{,}05$ ; $0{,}70$ ; $0{,}99$, et justifie." },
  ],
  'interpreter-la-liaison': [
    { cle: 'mortalité infantile', enonce: "Le taux de mortalité infantile d'un pays (décès pour 1 000 naissances), par périodes de cinq ans de 1946–1950 ($x = 1$) à 1971–1975 ($x = 6$), vaut $60$ ; $46$ ; $37$ ; $30$ ; $25$ ; $21$. Détermine la droite des moindres carrés et le coefficient de corrélation, puis estime le taux pour 2001–2005. Que penser de cette prévision ?" },
    { cle: 'retirer un point aberrant', enonce: "Six élèves donnent leur temps de révision $x$ (en heures) et leur note sur 20 $y$ : $(1\\,;6)$, $(2\\,;8)$, $(3\\,;10)$, $(4\\,;11)$, $(5\\,;14)$, $(6\\,;4)$ ; le sixième était malade le jour de l'interrogation. Calcule la droite des moindres carrés et le coefficient de corrélation avec ce point, puis sans lui, et commente." },
    { cle: 'trois corrélations', enonce: "On constate une forte corrélation entre : 1. la vente des crèmes glacées et celle des lunettes de soleil en été ; 2. le nombre de lapins d'une région et un indice boursier sur une décennie ; 3. l'alcoolémie des conducteurs et le nombre d'accidents de la route. Pour chaque situation, dis s'il y a causalité et, sinon, quelle est l'explication (cause commune, coïncidence…)." },
  ],
  },
  'derivees-applications': {
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge du bloc
  // `exemple` (ou le label de l'`exempleLibre`). Les exemples de LECTURE GRAPHIQUE n'ont pas leur
  // graphique sur papier : leurs énoncés DÉCRIVENT la courbe en mots.
  'definition-derivee': [
    { cle: 'sur une fonction quadratique', enonce: "Soit $f(x) = x^2 - 3$. Calcule $f'(2)$ par la définition : $f(2)$, puis $f(2+h)$ développé, le taux d'accroissement simplifié, et enfin sa limite quand $h \\to 0$." },
    { cle: 'sur une fonction rationnelle', enonce: "Soit $f(x) = \\dfrac{2x+1}{x-1}$. Calcule $f'(2)$ par la définition, en simplifiant le taux d'accroissement par $h$ avant de passer à la limite." },
    { cle: "avec une racine (expression conjuguée)", enonce: "Soit $f(x) = \\sqrt{x+5}$. Calcule $f'(4)$ par la définition du nombre dérivé." },
  ],
  'tangentes': [
    { cle: 'tangente en un point donné', enonce: "Soit $f(x) = x^2 - 2x + 1$. Détermine l'équation de la tangente à la courbe de $f$ au point d'abscisse $3$." },
    { cle: 'approximation affine', enonce: "Estime $1{,}02^3$ sans calculatrice à l'aide de la tangente à la courbe de $f(x) = x^3$ au point d'abscisse $1$, puis compare à la valeur exacte." },
    { cle: 'double tangence', enonce: "Soit $f(x) = x^4 - 2x^2 + 2x + 1$. Détermine la tangente à la courbe de $f$ au point d'abscisse $1$, puis montre que cette droite est aussi tangente à la courbe en un second point, que tu détermineras." },
    { cle: "aucune tangente horizontale", enonce: "Soit $f(x) = x^3 - 3x^2 + 6x$. La courbe de $f$ admet-elle des tangentes horizontales ? Justifie." },
    { cle: "sur une tangente tracée", enonce: "La courbe d'une fonction $f$ passe par le point $A(1\\,;2)$ ; sa tangente en A passe aussi par le point $B(3\\,;1)$. Donne $f(1)$ et $f'(1)$, puis l'équation de la tangente en A." },
    { cle: "a est racine double de f(x) − t(x)", enonce: "Soit $f$ une fonction polynomiale et $t(x) = f(a) + f'(a)(x-a)$ sa tangente au point d'abscisse $a$. Démontre que $f(x) - t(x)$ est divisible par $(x-a)^2$." },
  ],
  'fonction-derivee': [
    { cle: 'obtenue directement par la définition', enonce: "Soit $f(x) = 2x^2 - 3x$. Détermine $f'(x)$ à partir de la définition, comme limite du taux d'accroissement $\\dfrac{f(x+h)-f(x)}{h}$." },
    { cle: 'Démonstration — 1⁄x et √x', enonce: "Démontre, à partir de la définition du nombre dérivé, que pour $f(x) = \\dfrac{1}{x}$ (avec $x \\neq 0$), $f'(x) = -\\dfrac{1}{x^2}$, et que pour $f(x) = \\sqrt{x}$ (avec $x > 0$), $f'(x) = \\dfrac{1}{2\\sqrt{x}}$." },
    { cle: 'règle du produit', enonce: "Calcule la dérivée de $f(x) = (2x+1)(x^2-3)$ à l'aide de la règle du produit, puis réduis le résultat." },
    { cle: 'règle du quotient', enonce: "Calcule la dérivée de $f(x) = \\dfrac{x^2+1}{x-2}$ à l'aide de la règle du quotient, puis réduis le numérateur." },
    { cle: 'règle de la chaîne', enonce: "Calcule la dérivée de $f(x) = (2x-1)^3$ en identifiant la fonction intérieure et la fonction extérieure." },
    { cle: "unité et signe", enonce: "La température d'une serre vaut $T(t) = -0{,}5t^2 + 4t + 12$ (en °C, $t$ en heures, $t \\in [0\\,;8]$). Calcule le taux de variation moyen de $T$ entre $t = 2$ et $t = 4$, puis $T'(3)$ et $T'(6)$, en précisant leur unité, et interprète leur signe." },
    { cle: "(k·u)′ = k·u′ et (u + v)′ = u′ + v′", enonce: "Démontre, à partir de la définition du nombre dérivé, que $(k \\cdot u)' = k \\cdot u'$ et que $(u+v)' = u' + v'$." },
    { cle: "la dérivée d’un produit", enonce: "Démontre, à partir de la définition du nombre dérivé, que $(uv)' = u'v + uv'$ pour deux fonctions $u$ et $v$ dérivables." },
    { cle: "(x²)′ = 2x", enonce: "Démontre, à partir de la définition du nombre dérivé, que $(x^2)' = 2x$ et $(x^3)' = 3x^2$, puis que $(x^n)' = n\\,x^{n-1}$ pour tout entier $n \\geq 1$." },
    { cle: "la dérivée d’un quotient", enonce: "Démontre, à partir de la définition du nombre dérivé, que $\\left(\\dfrac{1}{v}\\right)' = -\\dfrac{v'}{v^2}$, puis déduis-en que $\\left(\\dfrac{u}{v}\\right)' = \\dfrac{u'v - uv'}{v^2}$." },
    { cle: "(tan x)′", enonce: "Démontre que $(\\tan x)' = \\dfrac{1}{\\cos^2 x}$ là où $\\cos x \\neq 0$, puis que $(\\tan x)' = 1 + \\tan^2 x$." },
  ],
  'signe-derivees': [
    { cle: 'sur une cubique', enonce: "Soit $f(x) = x^3 - 3x$. Étudie le signe de $f'(x)$ et de $f''(x)$, puis déduis-en les variations de $f$, ses extremums locaux et sa concavité (avec l'éventuel point d'inflexion)." },
    { cle: "extremum intérieur", enonce: "Soit $f$ une fonction dérivable en un point $a$ intérieur à son domaine, où elle admet un maximum local. Démontre que $f'(a) = 0$." },
    { cle: "dérivable en a est continue", enonce: "Démontre qu'une fonction dérivable en $a$ est continue en $a$. La réciproque est-elle vraie ? Justifie." },
    { cle: 'Dérivée à gauche et à droite', enonce: "Étudie la dérivabilité de $f(x) = |x-2|$ en $a = 2$, puis celle de $g(x) = \\sqrt{x}$ en $a = 0$ : calcule les nombres dérivés à gauche et à droite (ou à droite seulement si la fonction n'est pas définie à gauche) et précise la nature du point (point anguleux, tangente verticale)." },
  ],
  'etude-locale': [
    { cle: 'tableau de signes complet', enonce: "Pour $f(x) = x^3 - 3x$, dresse le tableau de signes complet de $f'$, déduis-en les variations de $f$, puis classe chaque zéro de $f'$ (maximum local ou minimum local) en donnant la valeur de $f$." },
    { cle: 'point critique SANS extremum', enonce: "Soit $f(x) = x^3 + 2$. Montre que $f'(0) = 0$, puis détermine si $f$ admet un extremum en $x = 0$. Justifie par le signe de $f'$." },
    { cle: 'racines irrationnelles', enonce: "Soit $f(x) = x^3 - 3x^2 - 3x + 1$. Détermine et classe les extremums locaux de $f$, en donnant leurs abscisses et les valeurs de $f$ sous forme exacte." },
    { cle: 'domaine et colonnes ∄', enonce: "Soit $f(x) = \\dfrac{4}{(x-1)^2 - 4}$. Détermine le domaine de $f$, calcule $f'(x)$, dresse le tableau de signes de $f'$ (avec les valeurs exclues) et déduis-en les extremums locaux de $f$." },
    { cle: "tableau de f″ : concavité", enonce: "Soit $f(x) = x^3 - 3x^2 - 3x + 1$. Calcule $f''(x)$, dresse son tableau de signes et détermine la concavité de $f$ ainsi que les coordonnées de son point d'inflexion." },
    { cle: "quatre conditions", enonce: "Détermine la fonction $f(x) = ax^3 + bx^2 + cx + d$ dont la courbe passe par $A(0\\,;2)$ et par $B(2\\,;0)$, dont la tangente en A a pour pente $-3$ et qui a un point d'inflexion en $x = 1$. Vérifie ensuite la nature du point d'abscisse 1." },
  ],
  'lecture-graphique-derivees': [
    { cle: 'lecture directe', enonce: "Le graphique d'une fonction $f$ (sans formule) décroît jusqu'à un point A, croît de A jusqu'à un point B, puis décroît après B. Entre A et B, la courbe a d'abord la forme d'un bol, puis celle d'un dôme, le changement se faisant en un point P. Décris les variations de $f$, ses extremums locaux, le signe de $f'$, sa concavité et le signe de $f''$, puis indique la nature du point P." },
    { cle: "lire le graphique de f′", enonce: "On connaît seulement le graphique de la dérivée : $f'(x) = x^2 - x - 2$, une parabole qui coupe l'axe des abscisses en $-1$ et en $2$ et atteint son minimum en $x = \\frac{1}{2}$. Sans chercher $f$, détermine ses variations, ses extremums locaux, sa concavité et l'abscisse de son point d'inflexion." },
    { cle: "n'est PAS un extremum", enonce: "Le graphique d'une fonction $f$ (sans formule) croît partout ; en un point C, la tangente à la courbe est horizontale. Que vaut $f'$ en C ? Le point C est-il un extremum ? Justifie à l'aide du signe de $f'$ de part et d'autre de C." },
  ],
  'etudier-fonction': [
    { cle: 'fonction polynomiale', enonce: "Soit $f(x) = x^3 - 3x^2 + 4$. Mène l'étude complète de $f$ : domaine et limites, dérivée et extremums, concavité et point d'inflexion, points d'intersection avec les axes, puis allure du graphique." },
    { cle: 'avec asymptote oblique', enonce: "Soit $f(x) = \\dfrac{x^2-2x+5}{x-1}$. Mène l'étude complète de $f$ : domaine, limites et asymptotes, dérivée et extremums (avec leurs coordonnées), concavité, puis allure du graphique." },
  ],
  'optimisation-geometrique': [
    { cle: 'rectangle de périmètre fixé', enonce: "Un rectangle a un périmètre de 40 m. Détermine ses dimensions pour que son aire soit maximale, en justifiant la nature de l'extremum par un tableau de signes." },
    { cle: 'boîte sans couvercle', enonce: "Dans un carton carré de 30 cm de côté, on découpe un carré de côté $x$ à chaque coin, puis on relève les bords pour former une boîte sans couvercle. Détermine $x$ pour que le volume de la boîte soit maximal, en justifiant la nature de l'extremum, et calcule ce volume." },
    { cle: 'affiche avec marges', enonce: "Une affiche contient une zone imprimée rectangulaire de 32 dm², entourée d'une marge de 1 dm à gauche et à droite et de 2 dm en haut et en bas. Détermine les dimensions de la zone imprimée qui rendent la surface totale de l'affiche minimale, et donne cette surface." },
    { cle: "le plus proche", enonce: "Détermine le point $M$ de la courbe de $f(x) = \\sqrt{x}$ le plus proche du point $A(4{,}5\\,;0)$, et la distance $AM$." },
    { cle: "le rectangle d’aire maximale est un carré", enonce: "Démontre qu'à périmètre fixé, le rectangle d'aire maximale est un carré. Démontre ensuite qu'une canette cylindrique de volume $V$ fixé utilise le moins de métal (fond, couvercle et paroi) quand sa hauteur vaut le double de son rayon." },
  ],
  'contexte-economique': [
    { cle: 'discret vs dérivée', enonce: "Le coût total de production de $q$ unités vaut $C(q) = q^2 + 4q + 100$ €. Calcule le coût marginal en $q = 10$ de deux façons, $C(11) - C(10)$ et $C'(10)$, puis l'écart en pourcentage entre les deux." },
    { cle: 'bénéfice maximal, vérification', enonce: "Un produit se vend au prix $p(x) = 50 - x$ € l'unité pour $x$ unités vendues ; le coût total vaut $C(x) = x^2 + 10x + 20$ €. Détermine la quantité qui maximise le bénéfice, vérifie que la recette marginale égale alors le coût marginal, et calcule ce bénéfice maximal." },
    { cle: 'coût moyen minimal, par dichotomie', enonce: "Le coût total vaut $C(q) = q^3 - 6q^2 + 20q + 50$ (en centaines d'euros, $q$ en centaines d'unités). Établis l'équation qui donne le minimum du coût moyen $C_M(q) = \\dfrac{C(q)}{q}$, puis approche sa solution par dichotomie à partir de l'intervalle $[4\\,;5]$, en quatre étapes." },
    { cle: "Rm = Cm ; coût moyen minimal", enonce: "Démontre que, si le bénéfice $B(x) = R(x) - C(x)$ est maximal en une quantité $x$ intérieure à son domaine, alors $R'(x) = C'(x)$. Démontre ensuite que, si le coût moyen $C_M(q) = \\dfrac{C(q)}{q}$ est minimal en $q$, alors $C'(q) = C_M(q)$." },
  ],
  'extrema-bornes': [
    { cle: 'intervalle fermé', enonce: "Soit $f(t) = t^3 - 6t^2 + 9t + 2$ sur l'intervalle $[0\\,;5]$. Détermine le maximum absolu et le minimum absolu de $f$ sur cet intervalle, et les valeurs de $t$ où ils sont atteints." },
  ],
  'vitesse-position': [
    { cle: 'position, vitesse, accélération', enonce: "Un mobile a pour position $s(t) = -t^2 + 8t$ (en m, $t$ en s, $t \\in [0\\,;8]$). Détermine sa vitesse et son accélération, l'instant où il s'arrête et sa position à cet instant, puis décris le sens de son mouvement." },
    { cle: 'distance de freinage', enonce: "Une voiture roulant à 14 m/s freine avec une décélération constante de 7 m/s² : sa position depuis le début du freinage vaut $s(t) = 14t - 3{,}5t^2$ (en m, $t$ en s). Détermine l'instant de l'arrêt et la distance de freinage, puis refais le calcul pour une vitesse initiale de 21 m/s. Que constates-tu ?" },
    { cle: 'atteindre une distance', enonce: "Une voiture déjà lancée a pour position $s(t) = t^2 + 4t$ (en m, $t$ en s) jusqu'à un repère situé à 45 m du départ ; elle roule ensuite à vitesse constante jusqu'à l'arrivée, à 115 m du départ. Quand franchit-elle le repère ? À quelle vitesse (en m/s et en km/h) ? Quand arrive-t-elle ?" },
    { cle: "on s’arrête après v₀² / (2a)", enonce: "Une voiture roule à la vitesse $v_0$ (en m/s) et freine avec une décélération constante $a > 0$ (en m/s²) : sa position vaut $s(t) = v_0\\,t - \\dfrac{a}{2}\\,t^2$. Démontre que sa distance de freinage vaut $\\dfrac{v_0^2}{2a}$, puis explique ce que devient cette distance quand la vitesse double." },
  ],
  },
  'fonctions-logarithmes': {
  // Redécoupage du 16/12/2026 : les anciens « proprietes », « derivee » et « limites » répartis entre les points 1 à 6 et 9 à 11.
  'definir-logarithme': [
    { cle: 'logarithme décimal sans calculatrice', enonce: "Calcule, sans calculatrice, $\\log(100\\,000)$, $\\log(1)$, $\\log\\left(\\sqrt{10}\\right)$, $\\log\\left(\\sqrt[3]{100}\\right)$ et $\\log\\left(10^{5/3}\\right)$, en écrivant chaque nombre comme une puissance de 10." },
  ],
  'caracteristiques-graphiques': [
    { cle: 'trouver la base sur un graphique', enonce: "Le graphique d'une fonction $\\log_a$ passe par le point $(9\\,;2)$. Détermine la base $a$. Même question si le graphique passe par le point $\\left(\\dfrac{1}{4}\\,;2\\right)$, et précise chaque fois si la fonction est croissante ou décroissante." },
  ],
  'echelle-logarithmique': [
    { cle: 'deux entreprises, même taux de croissance', enonce: "Deux entreprises ont un chiffre d'affaires de $200\\,000$ € et de $3\\,000\\,000$ €, qui augmente chaque fois de 12 % par an pendant 5 ans. Montre que, dans un repère semi-logarithmique, ces deux évolutions sont représentées par deux segments parallèles, et calcule leur pente." },
    { cle: 'lire et placer sur une échelle logarithmique', enonce: "Sur une échelle logarithmique d'unité 1 cm et d'origine 1, détermine le nombre placé à 2,5 cm de l'origine, puis la distance à laquelle il faut placer $150\\,000$." },
  ],
  'calculer-logarithmes': [
    { cle: 'calculer un logarithme', enonce: "Calcule, sans calculatrice, $\\log_2(32)$, $\\log_3\\left(\\dfrac{1}{81}\\right)$, $\\log_4(8)$, $\\log_{1/2}(8)$ et $\\log(0{,}001)$, en écrivant chaque argument comme une puissance de la base." },
    { cle: 'logarithme d\'un produit', enonce: "Démontre que, pour $a>0$, $a \\neq 1$ et $x,y>0$, $\\log_a(xy) = \\log_a(x) + \\log_a(y)$." },
    { cle: 'logarithme d\'une puissance', enonce: "Démontre que, pour $a>0$, $a \\neq 1$, $x>0$ et $r \\in \\mathbb{R}$, $\\log_a(x^r) = r \\cdot \\log_a(x)$." },
    { cle: 'logarithme d\'un quotient', enonce: "Démontre que, pour $a>0$, $a \\neq 1$ et $x,y>0$, $\\log_a(x/y) = \\log_a(x) - \\log_a(y)$." },
    { cle: '\\log_2(8) - \\log_2(2)', enonce: "Calcule $\\log_2(8) - \\log_2(2)$ en te ramenant à un seul logarithme grâce aux propriétés algébriques du logarithme." },
    { cle: 'trouver des logarithmes à partir de deux autres', enonce: "On sait que $\\log_a(2) \\approx 0{,}431$ et $\\log_a(3) \\approx 0{,}683$. Sans connaître $a$, calcule une valeur approchée de $\\log_a(6)$, $\\log_a(18)$, $\\log_a\\left(\\dfrac{2}{3}\\right)$ et $\\log_a\\left(\\sqrt{3}\\right)$, en justifiant." },
    { cle: 'nombre de chiffres de 2¹⁰⁰⁰', enonce: "Détermine le nombre de chiffres de $2^{1000}$ et son premier chiffre, à l'aide du logarithme décimal." },
  ],
  'changement-de-base': [
    { cle: 'changement de base pour les exponentielles', enonce: "Démontre que, pour $a,b>0$ avec $a \\neq 1$ et $b \\neq 1$, et tout $x \\in \\mathbb{R}$, $a^x = b^{\\,x \\cdot \\log_b(a)}$ (changement de base pour les exponentielles)." },
    { cle: 'changement de base pour les logarithmes', enonce: "Démontre que, pour $a,b>0$ avec $a \\neq 1$ et $b \\neq 1$, et tout $x>0$, $\\log_a(x) = \\dfrac{\\log_b(x)}{\\log_b(a)}$ (changement de base pour les logarithmes)." },
    { cle: 'un logarithme comme multiple d’un autre', enonce: "Écris $\\log_8(x)$ comme un multiple de $\\log_2(x)$, puis détermine la base $a$ telle que $5\\log_3(x) = \\log_a(x)$ pour tout $x>0$." },
    { cle: 'encadrer et comparer des logarithmes', enonce: "Sans calculatrice, compare $\\log_2(10)$ et $\\log_3(10)$, puis $\\log_4(10)$ et $\\log_2(3)$, en justifiant." },
    { cle: 'valeur approchée par le changement de base', enonce: "Sachant que $\\log(2) \\approx 0{,}301$ et $\\log(3) \\approx 0{,}477$, calcule sans calculatrice une valeur approchée de $\\log_6(12)$, arrondie au centième, en justifiant." },
  ],
  'logarithme-neperien': [
    { cle: 'pourquoi ln est exactement logₑ', enonce: "Démontre que $\\ln(a) = \\log_e(a)$ pour tout $a>0$." },
    { cle: 'développer un logarithme', enonce: "Développe $\\ln\\left(\\dfrac{x^3\\sqrt{y}}{z^2}\\right)$ pour $x,y,z>0$, à l'aide des propriétés algébriques du logarithme." },
    { cle: 'réduire en un seul logarithme', enonce: "Écris $2\\ln(3) - \\ln(6) + \\ln(4)$ sous la forme d'un seul logarithme." },
  ],
  equations: [
    { cle: '3^x = 20', enonce: "Résous l'équation $3^x = 20$ en appliquant $\\log_3$ aux deux membres, et donne la solution exacte ainsi qu'une valeur approchée au millième." },
    { cle: '\\ln(2x-1) = 3', enonce: "Résous l'équation $\\ln(2x-1) = 3$ : détermine le domaine, applique $\\exp$ aux deux membres, puis vérifie que la solution respecte la condition d'existence." },
    { cle: 'condition d\'existence sur un argument du second degré', enonce: "Résous l'équation $\\log_3(2w^2-1) = 4$ : détermine d'abord la condition d'existence sur $w$, résous ensuite l'équation, et vérifie que les solutions obtenues la respectent." },
    { cle: 'Démonstration — égalité de deux logarithmes', enonce: "Démontre que, pour $a>0$, $a \\neq 1$ et $x,y>0$, $\\log_a(x) = \\log_a(y) \\iff x = y$." },
    { cle: 'avec rejet d\'une racine', enonce: "Résous l'équation $\\log_3(6w-1) = \\log_3(-4w^2+3)$ : détermine la condition d'existence, résous l'équation du second degré qui en résulte, puis rejette toute solution qui ne respecte pas la condition d'existence." },
    { cle: 'substitution t = logₐ(x)', enonce: "Résous l'équation $(\\ln(x))^2 - \\ln(x) - 2 = 0$ à l'aide de la substitution $t = \\ln(x)$." },
    { cle: 'deux bases différentes', enonce: "Résous l'équation $2^{x+1} = 3^x$ en appliquant $\\ln$ aux deux membres ; donne la solution exacte et une valeur approchée." },
    { cle: 'regrouper deux logarithmes, puis vérifier la CE', enonce: "Résous l'équation $\\log_2(x) + \\log_2(x-2) = 3$ en déterminant d'abord la condition d'existence." },
    { cle: 'isoler la puissance avant le logarithme', enonce: "Résous l'équation $4 \\cdot 3^{2x-1} + 7 = 15$ ; donne la solution exacte et une valeur approchée." },
    { cle: 'la base est l’inconnue', enonce: "Résous l'équation $\\log_x(27) = \\dfrac{3}{2}$, en précisant la condition d'existence." },
    { cle: 'base inconnue : changer de base, puis poser t', enonce: "Résous l'équation $\\log_x(16) - \\log_2(x) = 3$ : détermine la condition d'existence, écris tout en base 2, puis résous à l'aide de la substitution $t = \\log_2(x)$." },
  ],
  inequations: [
    { cle: 'cas 0 < a < 1', enonce: "Démontre que, pour $0<a<1$ et $u,v>0$, $\\log_a(u) < \\log_a(v) \\iff u > v$." },
    { cle: 'cas a > 1', enonce: "Démontre que, pour $a>1$ et $u,v>0$, $\\log_a(u) < \\log_a(v) \\iff u < v$." },
    { cle: 'comparaison avec une constante', enonce: "Démontre que, pour $0<a<1$, $u>0$ et $y \\in \\mathbb{R}$, $\\log_a(u) < y \\iff u > a^y$." },
    { cle: 'base e > 1', enonce: "Résous l'inéquation $\\ln(x) \\le 2$ : détermine le domaine, puis l'ensemble-solution en appliquant $\\exp$ aux deux membres." },
    { cle: 'domaine plus restrictif que la solution', enonce: "Résous l'inéquation $\\ln(x-1) > 0$ : détermine le domaine, résous l'inéquation, et vérifie que l'ensemble-solution obtenu est bien inclus dans le domaine." },
    { cle: 'même inéquation, deux bases différentes', enonce: "Résous l'inéquation $\\log_{0,5}(6w-1) \\ge \\log_{0,5}(-4w^2+3)$, puis résous la même comparaison en base $e$, $\\ln(6w-1) \\ge \\ln(-4w^2+3)$ : détermine chaque fois le domaine et compare les deux ensembles-solutions obtenus." },
    { cle: 'diviser par un logarithme négatif', enonce: "Détermine le plus petit entier $n$ tel que $0{,}8^n < 0{,}05$, en appliquant $\\ln$ aux deux membres." },
    { cle: 'comparer à une constante, dans deux bases', enonce: "Résous l'inéquation $\\log_{0{,}5}(4x-2) \\ge 3$, puis l'inéquation $\\ln(4x-2) > 1$ : détermine chaque fois le domaine, puis l'ensemble-solution." },
    { cle: 'signe d’un produit avec des exponentielles', enonce: "Résous l'inéquation $\\left(e^x - 2\\right)\\left(4 - e^x\\right) \\le 0$ à l'aide d'un tableau de signes." },
  ],
  'deriver-logarithmes': [
    { cle: 'Démonstration de ln\'(x) = 1⁄x', enonce: "Démontre que $\\ln'(x) = \\dfrac{1}{x}$ pour tout $x>0$." },
    { cle: '\\ln(x^2+1)', enonce: "Détermine le domaine puis calcule la dérivée de chacune des fonctions suivantes : $f(x) = \\ln(x^2+1)$ et $g(x) = \\ln(x-3)$." },
    { cle: 'Démonstration de logₐ\'(x)', enonce: "Démontre que $(\\log_a(x))' = \\dfrac{1}{x \\cdot \\ln(a)}$ pour $a>0$, $a \\neq 1$ et $x>0$." },
    { cle: 'ln|x² − 4|', enonce: "Détermine le domaine et la dérivée de $f(x) = \\ln\\left|x^2-4\\right|$, puis décris son comportement près de $x = -2$ et de $x = 2$." },
    { cle: 'Exemple résolu — dérivation logarithmique', enonce: "Calcule la dérivée de $f(x) = x^2 \\cdot \\sqrt{x+1}$ (pour $x>0$) en utilisant la dérivation logarithmique." },
    { cle: 'étudier un signe avec ln', enonce: "Étudie les variations de $f(x) = x\\ln(x) - x$ sur $]0;+\\infty[$." },
    { cle: 'tangente à ln passant par l\'origine', enonce: "Détermine l'équation de la tangente au graphique de $f(x) = \\ln(x)$ qui passe par l'origine du repère." },
  ],
  'croissances-comparees': [
    { cle: 'forme indéterminée 0 × (−∞)', enonce: "Calcule $\\displaystyle\\lim_{x \\to 0^+} x \\cdot \\ln(x)$, en identifiant la forme indéterminée et en citant le résultat de croissance comparée qui permet de la lever." },
    { cle: 'forme ∞ − ∞ : regrouper', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left[\\ln\\left(x^2+1\\right) - 2\\ln(x)\\right]$." },
    { cle: 'forme ∞ − ∞ : factoriser', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left(x - \\ln(x)\\right)$." },
    { cle: 'une puissance du logarithme', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{(\\ln x)^2}{x}$." },
    { cle: 'une exponentielle au dénominateur', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{4x^3 + 5x^2}{3x^2 + 1{,}5^x}$, en justifiant par une croissance comparée." },
  ],
  'exprimer-avec-exp': [
    { cle: 'réécrire une exponentielle avec une base choisie', enonce: "Montre que toute fonction $f(x) = r \\cdot a^{sx+t}$ ($a>0$, $a \\neq 1$, $r,s,t$ réels) peut s'écrire $f(x) = C \\cdot b^{kx}$ dans n'importe quelle autre base $b>0$, $b \\neq 1$, en explicitant $C$ et $k$ en fonction de $r,s,t,a,b$. Applique ensuite ce résultat à $f(x) = 4 \\cdot 3^{5x+2}$, réécrite en base $e$." },
    { cle: 'dérivée d\'une puissance à exposant variable', enonce: "Démontre que, pour $g$ dérivable et strictement positive et $h$ dérivable, $\\left((g(x))^{h(x)}\\right)' = \\left(h'(x) \\cdot \\ln(g(x)) + \\dfrac{h(x) \\cdot g'(x)}{g(x)}\\right) \\cdot (g(x))^{h(x)}$." },
    { cle: 'exposant variable, dérivée logarithmique complète', enonce: "Calcule la dérivée de $f(x) = (1+\\sqrt{x})^{2x}$ pour $x>0$, en passant par l'écriture $f(x) = e^{2x \\cdot \\ln(1+\\sqrt{x})}$." },
    { cle: '\\lim_{x \\to 1} \\dfrac{\\ln(x)}{x-1}', enonce: "Calcule $\\displaystyle\\lim_{x \\to 1} \\dfrac{\\ln(x)}{x-1}$, en posant $u=x-1$ et en te ramenant à la limite fondamentale $\\displaystyle\\lim_{u \\to 0} \\dfrac{\\ln(1+u)}{u} = 1$." },
    { cle: 'la limite qui définit e', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} \\left(1+\\dfrac{1}{x}\\right)^{x}$." },
    { cle: 'forme 0⁰ : x exposant x', enonce: "Calcule $\\displaystyle\\lim_{x \\to 0^+} x^{x}$." },
    { cle: 'forme ∞⁰ : x exposant 1⁄x', enonce: "Calcule $\\displaystyle\\lim_{x \\to +\\infty} x^{1/x}$." },
    { cle: 'forme 1 exposant l’infini avec un cosinus', enonce: "Calcule $\\displaystyle\\lim_{x \\to 0} \\left(\\cos^2(x)\\right)^{\\frac{1}{x^2}}$." },
  ],
  parametres: [
    { cle: 'passe par $(1;4)$', enonce: "Détermine $a$ et $b$ sachant que le graphique de $f(x) = a + b \\cdot \\ln(x)$ passe par le point $(1;4)$ et que sa tangente en $x=1$ a pour pente $3$." },
    { cle: 'point en x = e', enonce: "Sachant que $a=2$ et que le graphique de $f(x) = a + b \\cdot \\ln(x)$ passe par le point $(e;5)$, détermine $b$." },
    { cle: 'deux points, aucun en x = 1', enonce: "Le graphique de $f(x) = a + b\\ln(x)$ passe par les points $(e;5)$ et $\\left(e^3;11\\right)$. Détermine $a$ et $b$." },
    { cle: 'une asymptote verticale donnée', enonce: "Le graphique de $f(x) = a + b\\ln(x - c)$ admet la droite $x = 2$ comme asymptote verticale et passe par les points $(3;1)$ et $(e+2;4)$. Détermine $a$, $b$ et $c$." },
  ],
  hyperboliques: [
    { cle: 'vérification numérique', enonce: "Vérifie numériquement l'identité $\\text{ch}^2(x) - \\text{sh}^2(x) = 1$ en $x=1$, à partir des valeurs approchées $\\text{ch}(1) \\approx 1{,}5431$ et $\\text{sh}(1) \\approx 1{,}1752$." },
    { cle: 'Démonstration — ch²(x) − sh²(x) = 1', enonce: "Démontre que $\\text{ch}^2(x) - \\text{sh}^2(x) = 1$ pour tout réel $x$." },
    { cle: 'la réciproque de sh', enonce: "Démontre que la fonction sh est réciproque et que sa réciproque est $x \\mapsto \\ln\\left(x + \\sqrt{x^2+1}\\right)$." },
  ],
  graphique: [
    { cle: '$f(x) = x - \\ln(x)$', enonce: "Étudie le signe de la dérivée de $f(x) = x - \\ln(x)$ sur son domaine $]0;+\\infty[$, et déduis-en la nature et la valeur de son extremum." },
    { cle: 'lire f′ pour ln(x) − x⁄2', enonce: "Pour $f(x) = \\ln(x) - \\dfrac{x}{2}$ ($x>0$), étudie le signe et les variations de $f'$, et déduis-en les variations, l'extremum et la concavité de $f$." },
  ],
  etude: [
    { cle: 'étude complète', enonce: "Étudie complètement la fonction $f(x) = \\dfrac{\\ln(x)}{x}$ : domaine, limites et asymptotes, dérivée, variations et extremum, puis concavité et point d'inflexion." },
    { cle: 'étude courte de x·ln(x)', enonce: "Étudie la fonction $f(x) = x\\ln(x)$ : domaine, limites aux bornes, variations et extremum, concavité." },
    { cle: 'étude de ln|x² − 4|', enonce: "Étudie les variations de $f(x) = \\ln\\left|x^2-4\\right|$ : domaine, parité, asymptotes, signe de la dérivée et zéros." },
    { cle: 'vitesse qui maximise le débit', enonce: "Sur une route limitée à 90 km/h, le débit (en centaines de véhicules par heure) est $D(v) = 5v - 2v\\ln(v)$, où $v$ est la vitesse en dizaines de km/h. Détermine le domaine de $D$ dans ce contexte, puis la vitesse (en km/h) pour laquelle le débit est maximal et ce débit maximal (en véhicules par heure)." },
  ],
  problemes: [
    { cle: 'pH', enonce: "Le pH d'une solution vaut $pH = -\\log([H^+])$. Démontre que si la concentration $[H^+]$ est multipliée par $10$, le pH diminue exactement de $1$." },
    { cle: 'demi-vie radioactive', enonce: "Un modèle de décroissance radioactive s'écrit $N(t) = N_0 \\cdot e^{-\\lambda t}$. Démontre que la demi-vie $T$ (l'instant où $N(T) = N_0/2$) vaut $T = \\dfrac{\\ln(2)}{\\lambda}$." },
    { cle: 'combiner deux niveaux sonores', enonce: "Le niveau sonore vaut $L = 10 \\cdot \\log(I/I_0)$ dB. Deux machines produisent chacune $60$ dB. Démontre que, lorsqu'elles fonctionnent ensemble, le niveau vaut environ $63$ dB et non $120$ dB." },
    { cle: 'croissance logistique', enonce: "Pour le modèle de croissance logistique $y(t) = \\dfrac{k}{1+a \\cdot e^{-rt}}$, démontre que le point d'inflexion (croissance la plus rapide) a lieu en $y=k/2$, à l'instant $t = \\dfrac{\\ln(a)}{r}$, puis calcule cet instant et cette valeur pour $k=10$, $a=9$, $r=1$." },
    { cle: 'magnitude et énergie', enonce: "L'énergie $E$ (en joules) libérée par un séisme de magnitude $M$ vérifie $\\log(E) = 1{,}5M + 4{,}8$. Combien de fois plus d'énergie libère un séisme de magnitude 7 qu'un séisme de magnitude 5 ?" },
    { cle: 'datation au carbone 14', enonce: "Un os ne contient plus que 30 % du carbone 14 qu'il contenait à la mort de l'animal. Sachant que la demi-vie du carbone 14 vaut 5 730 ans, détermine l'âge de l'os." },
    { cle: 'temps de doublement', enonce: "Un capital placé à intérêts composés en continu évolue selon $C(t) = C_0\\,e^{rt}$, avec $r = 0{,}035$. Détermine le temps nécessaire pour que le capital double." },
    { cle: 'un instant précis dans le modèle logistique', enonce: "Pour le modèle logistique $y(t) = \\dfrac{10}{1 + 9e^{-t}}$, détermine l'instant où $y$ atteint la valeur 9." },
    { cle: 'linéariser un refroidissement', enonce: "Un café refroidit dans une pièce à 20 °C. L'écart $\\theta$ (en °C) entre sa température et celle de la pièce vaut 48,6 à $t = 2$ min, 39,4 à $t = 4$, 31,9 à $t = 6$, 25,8 à $t = 8$ et 20,9 à $t = 10$. Détermine un modèle $\\theta = k\\cdot a^t$, puis estime la température du café après 20 minutes." },
  ],
  },
  'primitives-integrales': {
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge
  // (`exemple`), le label (`exempleLibre`) ou, sans label, un extrait du premier paragraphe.
  // Redécoupage du 16/12/2026 : les anciens « primitives » et « integralesdefinies » répartis entre les points 1 à 6 et 8 à 13.
  'approximation-numerique': [
    { cle: "point milieu : x² − 1 sur [−2 ; 2]", enonce: "Approche $\\int_{-2}^{2}\\left(x^2-1\\right)dx$ par la méthode du point milieu, avec 8 sous-intervalles." },
    { cle: 'par la méthode des trapèzes, avec 4 sous-intervalles', enonce: "Approche $\\int_0^4 x^2 \\, dx$ par la méthode des trapèzes avec 4 sous-intervalles ($\\Delta x=1$), puis compare le résultat à la valeur exacte." },
  ],
  'proprietes-integrale': [
    { cle: 'calculer avec les propriétés, sans primitive', enonce: "Sachant que $\\int_0^5 f(x)dx = 7$ et $\\int_3^5 f(x)dx = 2$, calcule $\\int_0^3 f(x)dx$, $\\int_3^0 f(x)dx$ et $\\int_0^5 \\big(2f(x) + 1\\big)dx$, sans chercher de primitive." },
    { cle: 'encadrer une intégrale sans primitive', enonce: "Sans calculer l'intégrale, encadre $\\int_0^1 e^{x^2}\\,dx$ à l'aide du minimum et du maximum de la fonction intégrée sur $[0;1]$, puis compare-la à $\\int_0^1 e^x\\,dx$ pour améliorer la borne supérieure." },
  ],
  'notion-primitive': [
    { cle: "vérifier qu'une fonction est une primitive", enonce: "Vérifie que $F(x) = \\ln(5x)$ est une primitive de $f(x) = \\dfrac{1}{x}$ sur $]0;+\\infty[$, puis que $G(x) = \\arcsin\\left(\\dfrac{x}{2}\\right)$ est une primitive de $g(x) = \\dfrac{1}{\\sqrt{4-x^2}}$ sur $]-2;2[$." },
    { cle: "deux primitives de f diffèrent d'une constante", enonce: "Soit $F$ une primitive de $f$ sur un intervalle $I$. Démontre que $G$ est une primitive de $f$ sur $I$ si et seulement s'il existe un réel $k$ tel que $G(x) = F(x) + k$ pour tout $x$ de $I$." },
  ],
  'theoreme-fondamental': [
    { cle: 'le résultat ne dépend pas du choix de la primitive', enonce: "Démontre que la valeur de $\\int_a^b f(x)dx$ ne dépend pas du choix de la primitive utilisée pour la calculer." },
    { cle: 'la fonction aire est une primitive', enonce: "Démontre que, pour f continue, la fonction aire $A(x) = \\int_a^x f(t)dt$ est une primitive de f, puis déduis-en que $\\int_a^b f(x)dx = F(b) - F(a)$ pour toute primitive F de f." },
    { cle: 'théorème de la moyenne', enonce: "Démontre que la valeur moyenne d'une fonction f continue sur $[a;b]$ est effectivement atteinte par f en un point de $[a;b]$ (théorème de la moyenne)." },
    { cle: '$f(x) = x$ sur $[0\\,;4]$', enonce: "Calcule la valeur moyenne de $f(x) = x$ sur $[0;4]$." },
    { cle: 'valeur moyenne de sin sur [0 ; π]', enonce: "Calcule la valeur moyenne de $f(x) = \\sin(x)$ sur $[0;\\pi]$, puis détermine les points de $[0;\\pi]$ où f atteint cette valeur." },
  ],
  'primitives-usuelles': [
    { cle: 'linéarité', enonce: "Calcule $\\int \\left(3x^2 - \\dfrac{4}{x} + 2\\cos(x)\\right)dx$." },
    { cle: 'composée affine f(ax + b)', enonce: "Calcule $\\int \\cos(3x)\\,dx$, $\\int e^{2x+1}\\,dx$ et $\\int (2x+1)^5\\,dx$, puis vérifie la dernière primitive en la dérivant." },
    { cle: 'ici $u(x)=x^2$', enonce: "Calcule $\\int 2x \\cdot e^{x^2} \\, dx$ en identifiant la forme $u'e^u$ (avec $u(x)=x^2$)." },
    { cle: 'forme u′⁄u', enonce: "Calcule $\\int \\dfrac{2x}{x^2+1}\\,dx$ et $\\int \\tan(x)\\,dx$ en reconnaissant la forme $\\dfrac{u'}{u}$." },
    { cle: 'forme u′·uⁿ', enonce: "Calcule $\\int 3x^2\\left(x^3+1\\right)^4dx$." },
    { cle: 'ajuster un facteur numérique', enonce: "Calcule $\\int x\\,e^{3x^2+1}\\,dx$ et $\\int \\dfrac{5}{1+4x^2}\\,dx$ en faisant apparaître la dérivée de la fonction intérieure." },
  ],
  conditioninitiale: [
    { cle: 'f(x) = 2x, F(0) = 5', enonce: "Détermine la primitive particulière F de $f(x) = 2x$ telle que $F(0) = 5$." },
    { cle: '$f(x) = \\dfrac{1}{x}$ (pour $x > 0$), $F(1) = 2$', enonce: "Détermine la primitive particulière F de $f(x) = \\dfrac{1}{x}$ (pour $x>0$) telle que $F(1) = 2$." },
    { cle: 'un polynôme', enonce: "Détermine la primitive F de $f(x) = 3x^2 - 4x + 1$ telle que $F(2) = 3$." },
    { cle: 'une fonction trigonométrique', enonce: "Détermine la primitive F de $f(x) = \\cos(x)$ telle que $F(\\pi) = 1$." },
    { cle: 'une condition pour x < 0', enonce: "Détermine la primitive F de $f(x) = \\dfrac{1}{x}$ sur $]-\\infty;0[$ telle que $F(-1) = 2$." },
  ],
  substitution: [
    { cle: 'substitution t = eˣ', enonce: "Calcule $\\int \\dfrac{e^x}{e^{2x}+1}\\,dx$ à l'aide de la substitution $t = e^x$." },
  ],
  'changement-variable': [
    { cle: 'changement de variable x = φ(u)', enonce: "Calcule $\\int x\\sqrt{x+1}\\,dx$ à l'aide du changement de variable $u = x+1$." },
    { cle: 'changement de variable x = 2 tan α', enonce: "Calcule $\\int \\dfrac{1}{\\left(4+x^2\\right)\\sqrt{4+x^2}}\\,dx$ à l'aide du changement de variable $x = 2\\tan(\\alpha)$." },
    { cle: 'changement de variable x = 2 sin α', enonce: "Calcule $\\int \\dfrac{x^3}{\\sqrt{4-x^2}}\\,dx$ sur $]-2;2[$ à l'aide du changement de variable $x = 2\\sin(\\alpha)$." },
  ],
  'integration-parties': [
    { cle: "formule de l'intégration par parties", enonce: "Démontre la formule d'intégration par parties $\\int f(x) \\cdot g'(x) \\, dx = f(x) \\cdot g(x) - \\int f'(x) \\cdot g(x) \\, dx$." },
    { cle: 'e^x dx$ : pose', enonce: "Calcule $\\int x \\cdot e^x \\, dx$ par intégration par parties." },
    { cle: '∫ ln(x) dx : le facteur caché 1', enonce: "Calcule $\\int \\ln(x)\\,dx$ sur $]0;+\\infty[$ par intégration par parties." },
    { cle: 'deux intégrations par parties successives', enonce: "Calcule $\\int x^2 \\cdot \\sin(x) \\, dx$ en effectuant deux intégrations par parties successives." },
    { cle: 'x·arctan(x) : une fraction à transformer', enonce: "Calcule $\\int x\\arctan(x)\\,dx$ par intégration par parties." },
    { cle: 'intégration par parties cyclique', enonce: "Calcule $\\int e^x\\cos(x)\\,dx$ par deux intégrations par parties successives." },
  ],
  'fonctions-trigonometriques': [
    { cle: 'puissances de sin et cos', enonce: "Calcule $\\int \\cos^2(x)\\,dx$ et $\\int \\sin^3(x)\\,dx$." },
    { cle: 'puissances de tan', enonce: "Calcule $\\int \\tan^2(x)\\,dx$, puis $\\int \\tan^3(x)\\,dx$." },
  ],
  'fractions-rationnelles': [
    { cle: 'forme canonique : un logarithme et un arctan', enonce: "Calcule $\\int \\dfrac{2x+3}{x^2+2x+5}\\,dx$ en écrivant le dénominateur sous forme canonique." },
    { cle: 'éléments simples', enonce: "Calcule $\\int \\dfrac{1}{x^2-1}\\,dx$ sur $]1;+\\infty[$ en décomposant la fraction en éléments simples." },
    { cle: "division euclidienne d'abord", enonce: "Calcule $\\int \\dfrac{x^2+3}{x+1}\\,dx$ en commençant par une division euclidienne." },
  ],
  'calcul-integrale-definie': [
    { cle: 'substitution avec changement de bornes', enonce: "Calcule $\\int_1^2 \\dfrac{2x}{x^2+1}\\,dx$ à l'aide de la substitution $u = x^2+1$, en changeant les bornes." },
    { cle: 'changement de variable avec ses bornes', enonce: "Calcule $\\int_0^1 \\sqrt{1-x^2}\\,dx$ à l'aide du changement de variable $x = \\sin(\\alpha)$, en changeant les bornes." },
    { cle: 'intégration par parties avec des bornes', enonce: "Calcule $\\int_0^\\pi x\\sin(x)\\,dx$ par intégration par parties." },
    { cle: 'parité', enonce: "Calcule $\\int_{-2}^{2}\\left(x^3 - 5x\\right)dx$ et $\\int_{-1}^{1}\\left(x^2 + 1\\right)dx$ en exploitant la parité des fonctions intégrées." },
    { cle: 'Tu cherches m > 0', enonce: "Détermine $m > 0$ tel que $\\int_0^m 2x \\, dx = 9$." },
  ],
  aires: [
    { cle: 'f(x) = x sur [−2;3]', enonce: "Calcule l'aire comprise entre la courbe de $f(x) = x$ et l'axe des abscisses, sur $[-2;3]$." },
    { cle: 'sin sur [0 ; 2π]', enonce: "Calcule $\\int_0^{2\\pi}\\sin(x)\\,dx$, puis l'aire comprise entre la courbe de sin et l'axe des abscisses sur $[0;2\\pi]$, et compare les deux nombres." },
    { cle: 'f(x) = x², g(x) = 4', enonce: "Calcule l'aire de la région comprise entre les courbes $f(x) = x^2$ et $g(x) = 4$." },
    { cle: 'entre x³ et x', enonce: "Calcule l'aire de la région comprise entre les courbes $f(x) = x^3$ et $g(x) = x$." },
    { cle: 'sous ln(x) entre 1 et e', enonce: "Calcule l'aire comprise entre la courbe de $\\ln$, l'axe des abscisses et les droites $x = 1$ et $x = e$." },
    { cle: 'Région bordée par y=x, y=6−x', enonce: "Calcule l'aire de la région bordée par $y=x$, $y=6-x$ et l'axe des abscisses." },
    { cle: "l'aire d'un disque", enonce: "Démontre que l'aire d'un disque de rayon r vaut $\\pi r^2$." },
    { cle: "l'aire d'un trapèze", enonce: "Démontre, à l'aide d'une intégrale, que l'aire d'un trapèze de grande base $B$, de petite base $b$ et de hauteur $h$ vaut $\\dfrac{(B+b)h}{2}$." },
  ],
  volumes: [
    { cle: "d'où vient le carré", enonce: "Démontre que le volume engendré par la rotation, autour de l'axe des abscisses, de la région sous une courbe $f\\ge0$ sur $[a;b]$, vaut $V = \\pi\\int_a^b [f(x)]^2 dx$." },
    { cle: 'Rotation de f(x) = x sur [0;3]', enonce: "Calcule le volume engendré par la rotation de $f(x) = x$ sur $[0;3]$ autour de l'axe des abscisses." },
    { cle: 'la boule', enonce: "Démontre, à l'aide de la méthode des disques, que le volume d'une boule de rayon r vaut $\\dfrac{4}{3}\\pi r^3$." },
    { cle: 'un paraboloïde', enonce: "Calcule le volume engendré par la rotation de $f(x) = \\sqrt{x}$ sur $[0;4]$ autour de l'axe des abscisses." },
    { cle: 'f(x) = 3, g(x) = x sur [0;3]', enonce: "Calcule le volume engendré par la rotation, autour de l'axe des abscisses, de la région comprise entre $f(x) = 3$ et $g(x) = x$ sur $[0;3]$." },
    { cle: 'tronc de cône', enonce: "Démontre que le volume d'un tronc de cône de hauteur h, de petit rayon a et de grand rayon b vaut $V = \\dfrac{\\pi h}{3}(a^2+ab+b^2)$." },
  ],
  longueurarc: [
    { cle: "d'où vient la racine", enonce: "Démontre que la longueur d'un arc de courbe $y=f(x)$ entre $x=a$ et $x=b$ vaut $L = \\int_a^b \\sqrt{1+[f'(x)]^2} \\, dx$." },
    { cle: 'expression affine sous la racine', enonce: "Calcule la longueur de l'arc de $f(x) = \\dfrac{2}{3}x^{3/2}$ sur $[0;3]$." },
    { cle: 'un carré parfait sous la racine', enonce: "Calcule la longueur de l'arc de $f(x) = \\text{ch}(x)$ sur $[0;a]$, en repérant le carré parfait sous la racine." },
    { cle: "quand aucune primitive n'est connue", enonce: "Approche, par la méthode des trapèzes avec 4 sous-intervalles, la longueur de l'arc de $y = x^2$ sur $[0;1]$." },
    { cle: "la circonférence d'un cercle", enonce: "Démontre que la circonférence d'un cercle de rayon r vaut $2\\pi r$." },
  ],
  problemes: [
    { cle: 'a(t) = 2 (constante)', enonce: "Un mobile a une accélération $a(t) = 2$. Sachant que $v(0) = 3$ et $x(0) = 0$, détermine $v(t)$ puis $x(t)$." },
    { cle: 'déplacement ou distance parcourue', enonce: "Un mobile se déplace sur une droite avec la vitesse $v(t) = t^2 - 4t + 3$ (en m/s), pour $t \\in [0;3]$. Calcule son déplacement, puis la distance qu'il parcourt." },
    { cle: 'trapèzes sur des relevés', enonce: "La vitesse d'une voiture est relevée toutes les 10 s : 0 ; 8 ; 13 ; 15 ; 16 m/s (de $t = 0$ à $t = 40$ s). Estime la distance parcourue par la méthode des trapèzes." },
    { cle: 'débit et volume', enonce: "Une piscine se remplit avec un débit $d(t) = 12 - 0{,}1t$ (en m³/h, t en heures). Calcule le volume d'eau qui entre en 10 heures." },
    { cle: 'volume par soustraction : un bol', enonce: "Un bol a la forme d'une demi-boule de rayon extérieur 5 cm, creusée d'une demi-boule de rayon 4 cm. Calcule le volume de matière qu'il contient." },
    { cle: "coefficient de Gini d'un pays fictif", enonce: "En Valdorie, la courbe de Lorenz des revenus (part $L(x)$ du revenu total détenue par la part $x$ des ménages les plus pauvres) est modélisée par $L(x) = 0{,}6x^2 + 0{,}4x$. Interprète $L(0{,}5)$, puis calcule le coefficient de Gini de cette répartition." },
  ],
  },
  'fonctions-composees': {
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge du bloc
  // `exemple` (ou le label de l'`exempleLibre`).
    domaine: [
      { cle: 'domaine non borné', enonce: "Détermine le domaine de définition de $f(x) = \\dfrac{\\sqrt{2x+6}}{x-1}$." },
      { cle: 'exclusion interne', enonce: "Détermine le domaine de définition de $f(x) = \\dfrac{\\sqrt{9-x^2}}{x+1}$." },
      { cle: 'une fraction sous une racine', enonce: "Détermine le domaine de définition de $f(x) = \\sqrt{\\dfrac{x-1}{x+2}}$ à l'aide d'un tableau de signes." },
      { cle: 'racine au dénominateur — condition stricte', enonce: "Détermine le domaine de définition de $f(x) = \\dfrac{x+4}{\\sqrt{6-2x}}$." },
      { cle: 'impose radicande > 0', enonce: "Pour $f(x) = \\dfrac{N(x)}{\\sqrt{u(x)}}$, où le numérateur $N$ est défini pour tout réel, démontre que les conditions « $u(x) \\ge 0$ » et « $\\sqrt{u(x)} \\ne 0$ » reviennent à la seule condition $u(x) > 0$." },
      { cle: 'dénominateur du second degré', enonce: "Détermine le domaine de définition de $f(x) = \\dfrac{2x+1}{x^2-5x+6}$." },
    ],
    decomposer: [
      { cle: '3 étages', enonce: "Décompose $h(x) = 5 - \\sqrt[3]{|x|}$ en une suite de fonctions de référence, de l'intérieur vers l'extérieur." },
      { cle: '4 étages', enonce: "Décompose $h(x) = \\sqrt{|3x-5|+2}$ en une suite de fonctions de référence, de l'intérieur vers l'extérieur." },
      { cle: 'deux fonctions affines est affine', enonce: "Démontre que la composée de deux fonctions affines $f(x) = mx + p$ et $g(x) = m'x + p'$ est une fonction affine ; donne sa pente et son ordonnée à l'origine." },
      { cle: 'f∘g et g∘f en expressions', enonce: "Pour $f(x) = x^2+1$ et $g(x) = 2x-3$, écris $(f\\circ g)(x)$ et $(g\\circ f)(x)$, puis vérifie tes deux formules en $x = 1$." },
    ],
    composer: [
      { cle: 'la composition est associative', enonce: "Démontre que la composition de fonctions est associative : $(f\\circ g)\\circ h = f\\circ(g\\circ h)$." },
      { cle: 'pourquoi dom(f∘g) exige', enonce: "Démontre que $\\operatorname{dom}(f\\circ g) = \\{x \\in \\operatorname{dom} g : g(x) \\in \\operatorname{dom} f\\}$." },
      { cle: 'substituer, puis simplifier', enonce: "Pour $f(x) = \\dfrac{3}{x}$ et $g(x) = \\dfrac{7}{4x+6}$, écris $(f\\circ g)(x)$ sous forme simplifiée et détermine $\\operatorname{dom}(f\\circ g)$." },
      { cle: 'domaine non vide', enonce: "Pour $f(x) = \\sqrt{-3x+6}$ et $g(x) = \\sqrt{-2x+4}$, écris $(g\\circ f)(x)$ et détermine $\\operatorname{dom}(g\\circ f)$." },
      { cle: 'domaine vide', enonce: "Pour $f(x) = \\sqrt{x-10}$ et $g(x) = -x^2$, écris $(f\\circ g)(x)$ et détermine $\\operatorname{dom}(f\\circ g)$." },
    ],
    graphique: [
      { cle: 'lecture pas à pas', enonce: "À partir des graphes de f et de g, calcule $(g\\circ f)(2)$ en détaillant les deux lectures successives." },
    ],
    contexte: [
      { cle: 'un bidon cylindrique', enonce: "Un bidon cylindrique de rayon r et de hauteur h contient $V = 1000$ cm³, avec $V = \\pi r^2 h$. Exprime h en fonction de r, calcule $h(3)$, puis exprime l'aire latérale du bidon en fonction de r seulement." },
      { cle: 'le bidon le moins coûteux', enonce: "Un bidon cylindrique fermé a un volume fixé $V$. Démontre que son aire totale $A(r) = 2\\pi r^2 + \\dfrac{2V}{r}$ est minimale lorsque sa hauteur est égale à son diamètre (sans dérivée)." },
      { cle: 'coût unitaire à partir de deux relevés', enonce: "Le coût unitaire d'un objet est modélisé par $c(x) = a + \\dfrac{b}{x}$ (en euros), où $x$ est le nombre d'objets fabriqués. Sachant que $c(10) = 26$ et $c(40) = 11$, détermine $a$ et $b$, puis exprime le coût total $C(x)$." },
      { cle: 'bénéfice et seuil de rentabilité', enonce: "Une entreprise vend chaque objet 16 € ; son coût total vaut $C(x) = 0{,}1x^2 + 6x + 160$ (en euros, pour $x$ objets). Détermine les quantités pour lesquelles elle est rentable et son seuil de rentabilité." },
    ],
  },
  'nombres-complexes': {
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge du bloc
  // `exemple` (ou le label de l'`exempleLibre`). Redécoupage du 15/12/2026 : les anciens « operationsbase »,
  // « affixesracines » et « formetrigonometrique » répartis entre les points 1 à 6 et 8 à 10.
    'ensemble-c': [
      { cle: 'une « démonstration » de 1 = −1', enonce: "Voici une « démonstration » de $1=-1$ : $1=\\sqrt{1}=\\sqrt{(-1)\\cdot(-1)}=\\sqrt{-1}\\cdot\\sqrt{-1}=i\\cdot i=i^2=-1$. Indique l'égalité fausse et explique pourquoi elle est fausse." },
    ],
    addition: [
      { cle: 'distance entre deux points', enonce: "Dans le plan d'Argand, $A$ et $B$ ont pour affixes $z_A = 1+2i$ et $z_B = 4+6i$. Calcule la distance $AB$ et l'affixe du milieu de $[AB]$." },
    ],
    multiplication: [
      { cle: 'produit de deux complexes', enonce: "Calcule $(2+i)(3-i)$ et écris le résultat sous la forme $a+bi$." },
      { cle: 'le calcul de Bombelli', enonce: "Vérifie que $(2+i)^3=2+11i$. Déduis-en que la formule de Cardan $x=\\sqrt[3]{2+\\sqrt{-121}}+\\sqrt[3]{2-\\sqrt{-121}}$ donne la solution réelle $x=4$ de l'équation $x^3=15x+4$." },
      { cle: 'puissance de i', enonce: "Calcule $i^{2021}$, puis $i^{2022}$, en justifiant à l'aide du cycle des puissances de $i$." },
    ],
    'inverse-quotient': [
      { cle: 'quotient par le conjugué', enonce: "Écris $\\dfrac{1+i}{1-i}$ sous la forme $a+bi$, en multipliant par le conjugué du dénominateur." },
    ],
    'racines-carrees': [
      { cle: 'pourquoi la 3e équation', enonce: "On cherche $x$ et $y$ réels tels que $(x+iy)^2=a+bi$, ce qui donne le système $x^2-y^2=a$ et $2xy=b$. Démontre que $x^2+y^2=\\sqrt{a^2+b^2}$." },
      { cle: "racine carrée d'un complexe", enonce: "Détermine les deux racines carrées complexes de $3+4i$, en posant $z = x+iy$ et en utilisant le système à trois équations." },
      { cle: 'racines carrées de 5−12i', enonce: "Détermine, en détail, les deux racines carrées complexes de $5-12i$." },
    ],
    equationscomplexes: [
      { cle: 'mise sous forme canonique', enonce: "Démontre que l'équation $az^2+bz+c=0$ (avec $a,b,c$ réels, $a \\neq 0$ et $\\Delta<0$) a pour solutions dans $\\mathbb{C}$ les deux nombres conjugués $z=\\dfrac{-b\\pm i\\sqrt{|\\Delta|}}{2a}$." },
      { cle: 'discriminant négatif', enonce: "Résous $z^2+2z+5=0$ dans $\\mathbb{C}$ et vérifie que les deux solutions sont conjuguées." },
      { cle: 'deux équations bicarrées', enonce: "Résous, dans $\\mathbb{C}$, les deux équations bicarrées $z^4-5z^2+4=0$ et $z^4+5z^2+4=0$, en posant $u=z^2$ dans chacune." },
      { cle: 'coefficients complexes', enonce: "Résous $z^2-3z+(3+i)=0$ dans $\\mathbb{C}$ : calcule le discriminant, détermine une racine carrée complexe de ce discriminant, puis les deux solutions, et vérifie-les par leur somme et leur produit." },
    ],
    'module-argument': [
      { cle: 'écrire sous forme trigonométrique', enonce: "Écris $z=-2+2i\\sqrt{3}$ sous forme trigonométrique, avec un argument dans $]-\\pi\\,;\\pi]$, et contrôle le résultat avec $\\cos\\theta=\\dfrac{a}{r}$ et $\\sin\\theta=\\dfrac{b}{r}$." },
    ],
    'forme-exponentielle': [
      { cle: 'passer à la forme exponentielle', enonce: "Écris sous forme exponentielle $z_1=1+i\\sqrt{3}$, $z_2=-1-i$ et $z_3=\\sqrt{3}-i$, en donnant chaque argument dans $]-\\pi\\,;\\pi]$." },
    ],
    'proprietes-trigo': [
      { cle: 'le produit additionne les arguments', enonce: "Démontre que, pour $z_1=r_1(\\cos\\theta_1+i\\sin\\theta_1)$ et $z_2=r_2(\\cos\\theta_2+i\\sin\\theta_2)$, le produit $z_1z_2$ additionne les arguments ($z_1z_2=r_1r_2[\\cos(\\theta_1+\\theta_2)+i\\sin(\\theta_1+\\theta_2)]$) et le quotient $z_1/z_2$ les soustrait ($z_1/z_2=\\dfrac{r_1}{r_2}[\\cos(\\theta_1-\\theta_2)+i\\sin(\\theta_1-\\theta_2)]$)." },
      { cle: 'produit en forme exponentielle', enonce: "Pour $z_1 = 2e^{i\\pi/3}$ et $z_2 = 3e^{i\\pi/6}$, calcule $z_1z_2$ et $\\dfrac{z_1}{z_2}$ sous forme exponentielle, puis écris $z_1z_2$ sous la forme $a+bi$." },
      { cle: "l'inverse en forme trigonométrique", enonce: "Démontre que, pour $z=r(\\cos\\theta+i\\sin\\theta)$ non nul, $\\bar{z}=r(\\cos(-\\theta)+i\\sin(-\\theta))$ et $\\dfrac{1}{z}=\\dfrac{1}{r}(\\cos(-\\theta)+i\\sin(-\\theta))$." },
      { cle: 'la puissance, par récurrence', enonce: "Démontre par récurrence que, pour $z=r(\\cos\\theta+i\\sin\\theta)$ et tout entier naturel $n\\ge1$, $z^n=r^n(\\cos(n\\theta)+i\\sin(n\\theta))$." },
      { cle: 'cos(π⁄12) et sin(π⁄12)', enonce: "En écrivant $z=\\dfrac{1+i}{\\sqrt{3}+i}$ sous forme algébrique puis sous forme trigonométrique, détermine les valeurs exactes de $\\cos\\dfrac{\\pi}{12}$ et de $\\sin\\dfrac{\\pi}{12}$." },
    ],
    formulemoivre: [
      { cle: 'via la forme exponentielle', enonce: "Démontre la formule de Moivre, $(\\cos\\theta+i\\sin\\theta)^n=\\cos(n\\theta)+i\\sin(n\\theta)$ pour tout entier naturel $n$." },
      { cle: 'par récurrence', enonce: "Démontre la formule de Moivre, $(\\cos\\theta+i\\sin\\theta)^n=\\cos(n\\theta)+i\\sin(n\\theta)$ pour tout entier naturel $n$." },
      { cle: 'cos(2x) et sin(2x)', enonce: "En développant $(\\cos x+i\\sin x)^2$ grâce à la formule de Moivre, retrouve les formules de duplication $\\cos(2x)=\\cos^2x-\\sin^2x$ et $\\sin(2x)=2\\sin x\\cos x$." },
      { cle: 'cos(3x) et sin(3x)', enonce: "En développant $(\\cos x+i\\sin x)^3$ grâce à la formule de Moivre et au binôme de Newton, exprime $\\cos(3x)$ et $\\sin(3x)$ en fonction de $\\cos x$ et $\\sin x$." },
      { cle: 'linéariser cos²x et cos³x', enonce: "À l'aide des formules d'Euler, linéarise $\\cos^2x$ et $\\cos^3x$, puis déduis-en une primitive de $\\cos^2x$." },
    ],
    racinesniemes: [
      { cle: 'racines quatrièmes et cubiques', enonce: "Détermine les 4 racines quatrièmes de l'unité, puis les 3 racines cubiques de l'unité." },
      { cle: 'pourquoi cette somme est nulle', enonce: "Démontre que, pour tout entier $n\\ge2$, la somme des $n$ racines n-ièmes de l'unité, $\\displaystyle\\sum_{k=0}^{n-1} e^{2ik\\pi/n}$, est nulle." },
      { cle: 'racines cubiques de −8', enonce: "Détermine les racines cubiques de $-8$ sous forme exponentielle puis algébrique, et retrouve-les à partir de la factorisation $z^3+8=(z+2)(z^2-2z+4)$." },
    ],
    transformationsplan: [
      { cle: "l'addition correspond à une translation", enonce: "Démontre que, pour tout point $M$ d'affixe $z$ et $A$ le point d'affixe $c$, l'application $z \\mapsto z+c$ est la translation de vecteur $\\vec{OA}$." },
      { cle: 'combine rotation et homothétie', enonce: "Démontre que, pour $c$ complexe non nul de module $r$ et d'argument $\\alpha$, l'application $z \\mapsto c(z-z_0)+z_0$ (de centre $\\Omega$ d'affixe $z_0$) combine une rotation de centre $\\Omega$ et d'angle $\\alpha$ avec une homothétie de centre $\\Omega$ et de rapport $r$." },
      { cle: 'classer une transformation', enonce: "Détermine la nature, le centre, l'angle et le rapport de la transformation $z' = (1+i)z + 2$." },
      { cle: 'composer deux rotations', enonce: "On note $r_1$ la rotation de centre $O$ et d'angle $\\dfrac{\\pi}{2}$, et $r_2$ la rotation de centre $A(1)$ et d'angle $\\dfrac{\\pi}{2}$. Détermine l'écriture complexe, la nature et le centre de $r_2\\circ r_1$, puis de $r_1\\circ r_2$." },
    ],
    trianglescomplexes: [
      { cle: 'OBF est équilatéral', enonce: "Démontre que, pour tout point $B\\neq O$ et $F$ l'image de $B$ par la rotation de centre $O$ et d'angle $\\pi/3$ (c'est-à-dire $F=B\\cdot e^{i\\pi/3}$), le triangle $OBF$ est équilatéral." },
      { cle: 'reconnaître un triangle équilatéral', enonce: "Soit $A(1)$, $B(3)$ et $C(2+i\\sqrt{3})$. Calcule $\\dfrac{z_C-z_A}{z_B-z_A}$ sous forme exponentielle, puis déduis-en l'angle orienté $(\\overrightarrow{AB},\\overrightarrow{AC})$ et la nature du triangle $ABC$." },
    ],
    problemesavances: [
      { cle: 'z³ réel positif', enonce: "Pour $z = e^{i\\theta}$ avec $\\theta \\in [0\\,;2\\pi[$, détermine les valeurs de $\\theta$ pour lesquelles $z^3$ est un réel positif, puis celles pour lesquelles $z^3$ est un réel négatif." },
      { cle: 'lieu |z−1| = |z+i|', enonce: "Détermine le lieu des points $M$ d'affixe $z$ tels que $|z-1|=|z+i|$." },
      { cle: 'région |z−1−i| ≤ 2 et Im z > 1', enonce: "Représente dans le plan complexe l'ensemble $E$ des points $M$ d'affixe $z$ tels que $|z-1-i|\\leq 2$ et $\\mathrm{Im}(z)>1$, en précisant la nature de chaque frontière et si elle fait partie de $E$." },
      { cle: 'si |z|=1 alors |z′|=1', enonce: "Démontre que, pour $a$ complexe tel que $|a|\\neq1$, si $|z|=1$ alors $|z'|=1$, où $z'=\\dfrac{z-a}{1-\\bar{a}z}$." },
      { cle: 'circuit RLC série', enonce: "Un circuit RLC série ($R=40\\,\\Omega$, $L=50\\,\\text{mH}$, $C=50\\,\\mu\\text{F}$) est alimenté sous une tension efficace $U=230$ V de pulsation $\\omega=1000$ rad/s. En notant $j$ l'unité imaginaire ($j^2=-1$), avec $Z_L=jL\\omega$ et $Z_C=\\dfrac{1}{jC\\omega}$, calcule son impédance complexe, le déphasage $\\varphi=\\arg Z$ et l'intensité efficace $I=\\dfrac{U}{|Z|}$ ; le circuit est-il inductif ou capacitif ?" },
    ],
  },
  'probabilites': {
    // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`, audit 6e ch. 6, décision K)
    // — la clé est le badge (`exemple`) ou le label (`exempleLibre`) du bloc ; chaque énoncé
    // reprend les nombres du cours.
    'operations-evenements': [
      { cle: 'carte rouge ou as', enonce: "On tire une carte au hasard dans un jeu de 52 cartes. On note $A$ l'événement « tirer une carte rouge » et $B$ l'événement « tirer un as ». Décris les événements « $A$ et $B$ » et « $A$ ou $B$ », puis compte les cartes de chacun." },
    ],
    'frequence-probabilite': [
      { cle: 'ce dé est-il truqué ?', enonce: "On lance un dé 600 fois et on obtient 130 fois le 6. Avec la règle de décision suivante — l'écart entre une fréquence $f$ et une probabilité $p$ est significatif quand l'écart relatif $\\frac{|f-p|}{p}$ dépasse 50 % pour moins de 100 essais, 25 % de 100 à 400 essais, 18 % de 401 à 1 000 essais et 12 % au-delà —, dis si le dé peut être considéré comme équilibré. Reprends ensuite la question avec 13 fois le 6 sur 60 lancers." },
    ],
    'proprietes': [
      { cle: "pourquoi retirer l'intersection", enonce: "Démontre que, pour deux événements $A$ et $B$ quelconques, $P(A \\cup B)=P(A)+P(B)-P(A \\cap B)$." },
      { cle: 'inclusion-exclusion sur 40 personnes', enonce: "Dans un groupe de 40 personnes, 18 font partie de $A$, 15 font partie de $B$ et 6 font partie des deux. On choisit une personne au hasard. Calcule $P(A \\cup B)$, puis la probabilité qu'elle ne fasse partie ni de $A$ ni de $B$." },
    ],
    'equiprobabilite': [
      { cle: 'fléchette sur une cible', enonce: "Une fléchette atteint toujours une cible circulaire de rayon 5 cm, chaque point de la cible ayant la même chance d'être atteint. Calcule la probabilité qu'elle tombe dans la couronne comprise entre les cercles de rayons 3 cm et 5 cm (valeur exacte)." },
      { cle: 'rendez-vous entre 12 h et 13 h', enonce: "Anna et Ben arrivent chacun à un instant choisi au hasard entre 12 h et 13 h, indépendamment l'un de l'autre, et chacun attend l'autre 15 minutes avant de partir. Calcule la probabilité qu'ils se rencontrent." },
      { cle: 'un dé : au plus 2, ou un nombre premier', enonce: "On lance un dé bien équilibré. Calcule la probabilité de l'événement $A$ « obtenir au plus 2 », puis celle de l'événement $B$ « obtenir un nombre premier »." },
    ],
    'arbre-pondere': [
      { cle: 'deux rouges, avec ou sans remise', enonce: "Une urne contient 5 boules rouges et 3 boules bleues. On tire successivement 2 boules. Calcule la probabilité d'obtenir 2 boules rouges, d'abord avec remise, puis sans remise." },
    ],
    'venn-tableau': [
      { cle: 'trois langues sur 60 élèves', enonce: "Sur les 60 élèves d'une école, 30 étudient l'anglais ($A$), 24 le néerlandais ($B$) et 20 l'allemand ($C$) ; 10 étudient l'anglais et le néerlandais, 8 l'anglais et l'allemand, 6 le néerlandais et l'allemand, et 3 les trois langues. Complète le diagramme de Venn de cette situation en partant du centre, puis calcule la probabilité qu'un élève choisi au hasard étudie exactement une langue." },
      { cle: 'somme 5 avec deux dés', enonce: "On lance deux dés équilibrés à 6 faces. À l'aide d'un diagramme cartésien des 36 issues, calcule la probabilité que la somme des deux dés vaille 5." },
      { cle: 'deux cartes sans remise', enonce: "On tire successivement, sans remise, 2 cartes parmi 6 cartes numérotées de 1 à 6. À l'aide d'un diagramme cartésien, calcule la probabilité que la somme des deux numéros vaille 7, puis qu'elle vaille 8, et compare avec le lancer de deux dés." },
      { cle: 'école de musique', enonce: "Une école de musique compte 60 inscrits, dont 38 filles ; chaque élève suit un seul instrument, le piano ou la guitare. Le professeur de guitare a 28 élèves, dont 15 garçons. Complète le tableau à double entrée de cette situation, puis calcule la probabilité qu'un élève soit un garçon sachant qu'il étudie la guitare." },
    ],
    'denombrement': [
      { cle: '4 lettres, 4 enveloppes', enonce: "On glisse au hasard 4 lettres dans 4 enveloppes adressées, une lettre par enveloppe. Calcule la probabilité que toutes les lettres soient dans la bonne enveloppe, puis qu'aucune ne le soit (sachant que $D(4) = 9$), puis qu'exactement 2 le soient." },
    ],
    'probabilite-conditionnelle': [
      { cle: "pourquoi on multiplie le long d'un chemin", enonce: "Démontre que la probabilité d'un chemin d'un arbre pondéré est le produit des probabilités des branches qu'il traverse : $P(A \\cap B) = P(A) \\times P(B|A)$, puis $P(A \\cap B \\cap C) = P(A) \\times P(B|A) \\times P(C|A \\cap B)$." },
      { cle: 'le roi de cœur, sachant que la carte est un cœur', enonce: "On tire une carte au hasard dans un jeu bien mélangé de 52 cartes. Calcule la probabilité d'obtenir le roi de cœur. Que devient cette probabilité si l'on sait déjà que la carte tirée est un cœur ?" },
    ],
    'independance': [
      { cle: "les trois écritures de l'indépendance", enonce: "Démontre que les trois écritures de l'indépendance de $A$ et $B$ — $P(A|B)=P(A)$, $P(A \\cap B)=P(A) \\times P(B)$ et $P(B|A)=P(B)$ — sont équivalentes lorsque $P(A)$ et $P(B)$ sont non nulles." },
      { cle: 'cœur et figure', enonce: "On tire une carte au hasard dans un jeu de 52 cartes. On note $A$ l'événement « tirer un cœur » et $B$ l'événement « tirer une figure ». Les événements $A$ et $B$ sont-ils indépendants ? Justifie par un calcul." },
      { cle: "incompatibles, indépendants, ou ni l'un ni l'autre", enonce: "Dans une école de 200 élèves, chaque élève joue au plus d'un instrument : 80 font du sport en club ($A$) ; 40 jouent de la guitare ($G$), dont 16 font du sport ; 60 jouent du violon ($V$), dont 30 font du sport. Pour chacune des paires $A$ et $G$, $G$ et $V$, $A$ et $V$, dis si les événements sont incompatibles, indépendants, ou ni l'un ni l'autre, en justifiant par un calcul." },
      { cle: 'deux tirages : avec remise, puis sans remise', enonce: "Une urne contient 5 boules rouges et 3 boules bleues. On tire une boule, puis une deuxième. On note $A$ l'événement « la 1re boule est rouge » et $B$ l'événement « la 2e boule est bleue ». Les événements $A$ et $B$ sont-ils indépendants si l'on tire avec remise ? Et sans remise ?" },
    ],
    'probabilites-totales-bayes': [
      { cle: 'test médical : probabilités totales', enonce: "Pour un test médical, $P(\\text{malade}) = 0{,}1$, $P(T^+|\\text{malade}) = 0{,}9$ et $P(T^+|\\text{non malade}) = 0{,}2$. Calcule $P(T^+)$ à l'aide de la loi des probabilités totales." },
      { cle: 'pourquoi la formule fonctionne', enonce: "Démontre le théorème de Bayes, $P(A|B)=\\dfrac{P(B|A) \\times P(A)}{P(B)}$." },
      { cle: 'remonter du test à la maladie', enonce: "Pour un test médical, $P(\\text{malade}) = 0{,}1$, $P(T^+|\\text{malade}) = 0{,}9$ et $P(T^+) = 0{,}27$. Calcule la probabilité qu'une personne testée positive soit réellement malade, puis compare-la à $P(T^+|\\text{malade})$." },
      { cle: 'maladie rare : un test positif, puis un second', enonce: "Une maladie touche 1 % de la population. Un test de dépistage a une sensibilité de 99 % et donne 5 % de faux positifs. Calcule la probabilité qu'une personne testée positive soit malade, puis cette probabilité après un second test positif, indépendant du premier." },
    ],
    probabilitesproblemes: [
      { cle: 'arbre complet à 3 tirs', enonce: "Pour une répétition de 3 épreuves indépendantes de probabilité de succès $p = 0{,}3$, détermine, en énumérant les 8 chemins complets de l'arbre et en les regroupant par nombre de succès, la distribution complète de $P(X=k)$ pour $k = 0, 1, 2, 3$, puis vérifie que leur somme vaut 1." },
      { cle: 'la formule des épreuves répétées', enonce: "On répète $n$ fois, de façon indépendante, une épreuve dont le succès a une probabilité $p$, et on note $N_k$ le nombre de chemins de l'arbre qui comptent exactement $k$ succès. Démontre que $P(X=k) = N_k \\times p^k(1-p)^{n-k}$." },
      { cle: 'combien de lancers pour avoir au moins 95 %', enonce: "Combien de fois faut-il lancer un dé équilibré pour avoir au moins 95 % de chances d'obtenir au moins un 6 ? Résous l'inéquation à l'aide des logarithmes, puis vérifie ta réponse." },
      { cle: 'tireur', enonce: "Un tireur atteint sa cible avec une probabilité $p = 0{,}3$ à chaque tir, les tirs étant indépendants. Il tire 5 fois. En énumérant les positions possibles des 2 succès parmi les 5 tirs, calcule la probabilité qu'il atteigne la cible exactement 2 fois." },
      { cle: 'action boursière', enonce: "Chaque jour, une action est en hausse avec une probabilité $p = 0{,}6$, indépendamment des autres jours. Sur 3 jours, on note $X$ le nombre de jours de hausse. En comptant les chemins de l'arbre, calcule $P(X=k)$ pour $k = 0, 1, 2, 3$, puis vérifie que la somme de ces probabilités vaut 1." },
      { cle: 'les deux paris du chevalier de Méré', enonce: "Compare la probabilité d'obtenir au moins un 6 en 4 lancers d'un dé et celle d'obtenir au moins un double six en 24 lancers de deux dés. Lequel de ces deux paris est favorable au joueur ? Combien de lancers de deux dés faudrait-il pour que le second pari le devienne ?" },
      { cle: 'paradoxe des anniversaires', enonce: "Dans un groupe de 5 personnes, on ignore les années bissextiles et on suppose les 365 jours de naissance équiprobables. Calcule, en passant par l'événement complémentaire, la probabilité qu'au moins deux de ces personnes soient nées le même jour." },
      { cle: 'montage en série ou en parallèle', enonce: "Un appareil comporte deux composants qui tombent en panne indépendamment : le premier fonctionne avec une probabilité de 0,9, le second avec une probabilité de 0,8. Calcule la probabilité que l'appareil fonctionne si les composants sont montés en série (les deux doivent fonctionner), puis s'ils sont montés en parallèle (il suffit que l'un des deux fonctionne)." },
    ],
  },
  'analyse-combinatoire': {
    // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`, audit 6e ch. 7, lot F) — la
    // clé est le badge (`exemple`) ou le label (`exempleLibre`) du bloc ; chaque énoncé reprend les
    // nombres du cours ; une démonstration dit QUOI démontrer, jamais la méthode.
    // Redécoupage du 16/12/2026 : les anciens « denombrementfondamental », « denombrementcombine » et « binomenewton »
    // répartis entre les points 1 à 11 (clés inchangées, chaque énoncé suit son exemple).
    'denombrer-groupements': [
      { cle: 'nombres de 4 chiffres tous différents', enonce: "Combien de nombres de 4 chiffres ont leurs 4 chiffres tous différents ?" },
      { cle: 'nombres pairs de 3 chiffres', enonce: "Combien de nombres pairs de 3 chiffres ont leurs 3 chiffres tous différents ?" },
      { cle: 'décrire quatre groupements', enonce: "Décris chacun des groupements suivants : utilise-t-il tous les éléments ou une partie ? Est-il ordonné ou non ? Est-il simple ou avec répétition ? Un tiercé avec 12 chevaux, un code de carte bancaire à 4 chiffres, une main de 5 cartes, le rangement de 6 livres sur une étagère." },
    ],
    'arrangements-simples': [
      { cle: 'Aₙᵖ = n! ÷ (n − p)!', enonce: "Démontre que le nombre d'arrangements de $p$ éléments choisis parmi $n$ vaut $A_n^p = \\dfrac{n!}{(n-p)!}$." },
      { cle: 'bureau de 3 rôles parmi 15 membres', enonce: "Un club de 15 membres choisit un président, un secrétaire et un trésorier, une même personne ne pouvant pas avoir deux rôles. Combien de bureaux différents sont possibles ?" },
    ],
    'arrangements-repetition': [
      { cle: 'écrits avec 1, 2, 5, 7, 8 et 9', enonce: "Avec les chiffres 1, 2, 5, 7, 8 et 9, combien de nombres de 4 chiffres peux-tu écrire si chaque chiffre ne sert qu'une fois ? Et si un chiffre peut être répété ?" },
      { cle: 'Bₙᵖ = nᵖ', enonce: "Démontre que le nombre d'arrangements avec répétition de $n$ éléments pris $p$ à $p$ vaut $B_n^p = n^p$." },
    ],
    'permutations-simples': [
      { cle: 'mots de 4 lettres avec A, E, M, R', enonce: "Combien de mots (avec ou sans sens) peux-tu écrire en utilisant une fois chacune des lettres A, E, M et R ?" },
      { cle: "dispositions autour d'une table ronde", enonce: "Démontre que $n$ objets distincts peuvent être disposés de $(n-1)!$ façons différentes autour d'une table ronde, deux dispositions qui se déduisent l'une de l'autre par une rotation étant considérées comme identiques." },
      { cle: 'table ronde et collier à 7 éléments', enonce: "De combien de façons 7 personnes peuvent-elles s'asseoir autour d'une table ronde, si seules les places relatives comptent ? De combien de façons peut-on enfiler 7 perles toutes différentes sur un collier fermé ?" },
    ],
    'permutations-repetition': [
      { cle: '10 personnes en 3 groupes nommés', enonce: "10 élèves sont répartis en trois équipes : 5 au football, 3 au volley et 2 au tennis. Combien de répartitions sont possibles ? Calcule ce nombre de deux façons différentes." },
      { cle: 'la multinomiale comme produit de combinaisons', enonce: "Démontre que, si $n = n_1 + n_2 + \\ldots + n_r$, alors $C_n^{n_1} \\times C_{n-n_1}^{n_2} \\times \\ldots \\times C_{n_r}^{n_r} = \\dfrac{n!}{n_1! \\times n_2! \\times \\ldots \\times n_r!}$." },
      { cle: '6 personnes en 3 binômes', enonce: "De combien de façons peut-on répartir 6 élèves en 3 binômes, les binômes n'ayant ni nom ni numéro ?" },
      { cle: 'anagrammes du mot MISSISSIPPI', enonce: "Combien de mots différents peut-on écrire en permutant les 11 lettres du mot MISSISSIPPI ? Combien d'anagrammes ce mot possède-t-il ?" },
      { cle: 'anagrammes de CAHIER', enonce: "On permute les 6 lettres du mot CAHIER. Combien de mots obtient-on si les voyelles A, I et E restent côte à côte ? Combien si les lettres C et R ne sont jamais côte à côte ?" },
    ],
    'combinaisons-simples': [
      { cle: 'symétrie Cₙᵖ = Cₙⁿ⁻ᵖ', enonce: "Démontre que, pour $0 \\leq p \\leq n$, $C_n^p = C_n^{n-p}$." },
      { cle: 'aligner ou emporter 3 livres parmi 8', enonce: "Tu possèdes 8 livres. De combien de façons peux-tu en aligner 3 sur une étagère ? De combien de façons peux-tu en emporter 3 dans ton sac ? Explique le lien entre les deux résultats." },
      { cle: 'Aₙᵖ = Cₙᵖ × p!', enonce: "Démontre que $A_n^p = C_n^p \\times p!$." },
      { cle: 'D(n) = n(n − 3) ÷ 2', enonce: "Démontre qu'un polygone convexe à $n$ côtés possède $D(n) = \\dfrac{n(n-3)}{2}$ diagonales." },
      { cle: "diagonales d'un polygone à 9 côtés", enonce: "Combien de diagonales a un polygone convexe à 9 côtés ? Quel polygone convexe a exactement 27 diagonales ?" },
      { cle: 'tournoi de 45 matchs', enonce: "Dans un tournoi, chaque équipe rencontre une fois chacune des autres, et 45 matchs ont été joués en tout. Combien d'équipes participent ?" },
      { cle: 'mains de 5 cartes dans un jeu de 32', enonce: "Combien de mains différentes de 5 cartes peut-on recevoir dans un jeu de 32 cartes ?" },
    ],
    'combinaisons-repetition': [
      { cle: 'groupes de 3 lettres parmi 5', enonce: "Combien de groupes de 3 lettres, sans ordre et avec répétition, peut-on former avec les lettres A, B, C, D et E ? Compte-les de deux façons différentes." },
      { cle: 'par les étoiles et les barres', enonce: "Démontre que le nombre de façons de choisir $p$ éléments parmi $n$ types, avec répétition et sans tenir compte de l'ordre, vaut $\\Gamma_n^p = C_{n+p-1}^p$." },
      { cle: 'cornets de 3 boules parmi 4 parfums', enonce: "Un glacier propose 4 parfums. Combien de cornets de 3 boules différents peux-tu commander, si un parfum peut être répété et si l'ordre des boules ne compte pas ?" },
      { cle: 'dominos à 6 valeurs', enonce: "Chaque moitié d'un domino porte une valeur de 0 à 5, et un domino peut se retourner. Combien de dominos différents existe-t-il ?" },
      { cle: 'Cₙ² + n = Cₙ₊₁²', enonce: "Démontre que, pour tout entier $n \\geq 1$, $C_n^2 + n = C_{n+1}^2$." },
      { cle: 'résultats de 2 dés', enonce: "On lance deux dés à 6 faces. Combien de résultats différents peut-on noter si les dés sont discernables ? Et s'ils sont indiscernables ? Les résultats obtenus avec des dés indiscernables sont-ils équiprobables ?" },
    ],
    'choisir-groupement': [
      { cle: 'reconnaître le groupement, puis compter', enonce: "Pour chaque situation, reconnais le type de groupement, puis compte : (a) les podiums d'une course de 10 coureurs ; (b) les codes de 3 lettres prises parmi A, B, C, D et E, une lettre pouvant revenir ; (c) les délégations de 3 élèves dans une classe de 20 ; (d) les cornets de 2 boules choisies parmi 5 parfums, un parfum pouvant revenir." },
    ],
    'denombrements-combines': [
      { cle: '1 président et 2 vice-présidents', enonce: "Un club de 10 membres élit un président et 2 vice-présidents ; les deux vice-présidents ont le même rôle. Combien de bureaux différents sont possibles ?" },
      { cle: 'comité mixte', enonce: "Combien de comités différents peut-on former avec 2 hommes choisis parmi 8 et 2 femmes choisies parmi 6 ?" },
      { cle: 'toutes de la même section', enonce: "Une association a deux sections, l'une de 10 membres, l'autre de 15. De combien de façons peut-on choisir 3 personnes qui appartiennent toutes à la même section ?" },
      { cle: 'Xavier et Yann', enonce: "On forme un comité de 6 personnes parmi 20, dont Xavier et Yann. Combien de comités sont possibles si Xavier et Yann refusent de siéger ensemble ? Et s'ils refusent de siéger l'un sans l'autre ?" },
      { cle: 'au moins une femme', enonce: "Un club compte 8 hommes et 6 femmes. Combien de comités de 3 personnes comprennent au moins une femme ?" },
      { cle: 'contenant un 0 et un 9', enonce: "Un code de cadenas compte 4 chiffres de 0 à 9, répétitions permises. Combien de codes contiennent au moins un 0 et au moins un 9 ?" },
    ],
    'triangle-de-pascal': [
      { cle: 'relation de Pascal, par dénombrement', enonce: "Démontre que $C_n^k = C_{n-1}^{k-1}+C_{n-1}^k$ pour $1 \\leq k \\leq n-1$." },
      { cle: 'relation de Pascal, par le calcul', enonce: "Démontre que $C_{n-1}^{k-1}+C_{n-1}^k = C_n^k$ pour $1 \\leq k \\leq n-1$." },
      { cle: 'Retour au § 1', enonce: "Vérifie, en appliquant la relation de Pascal, que $C_5^3+2 \\times C_5^2+C_5^1 = C_7^3$, puis interprète ce résultat à l'aide de $\\Gamma_5^3$." },
      { cle: 'les trois propriétés sur la ligne n = 5', enonce: "Sur la ligne $n=5$ du triangle de Pascal, calcule $C_5^2$ à partir de la ligne 4, donne l'autre coefficient de la ligne qui lui est égal, puis vérifie que la somme de la ligne vaut $2^5$." },
      { cle: 'un ensemble à n éléments a 2ⁿ parties', enonce: "Démontre qu'un ensemble à $n$ éléments possède $2^n$ parties." },
      { cle: 'chemins de A à B', enonce: "Sur un quadrillage de 4 cases de large et 3 de haut, on va du coin A(0 ; 0) au coin B(4 ; 3) en avançant d'une case vers la droite ou vers le haut. Combien de chemins existe-t-il ? Combien passent par P(2 ; 1) ? Combien évitent P ?" },
      { cle: 'Cₙ⁰ = Cₙⁿ = 1', enonce: "Démontre que, pour tout entier $n$, $C_n^0 = C_n^n = 1$." },
      { cle: 'planche de Galton à 5 rangées', enonce: "Une planche de Galton a 5 rangées de clous et 6 cases ; la case $k$ reçoit les billes parties $k$ fois à droite. Combien de chemins mènent à chaque case ? Si l'on lâche 3 200 billes, combien en attend-on environ dans chaque case ?" },
    ],
    'binome-newton': [
      { cle: 'formule du binôme, par dénombrement', enonce: "Démontre que, dans le développement de $(a+b)^4$, le coefficient du terme en $a^{4-i}b^i$ est $C_4^i$, puis généralise ce résultat à $(a+b)^n$." },
      { cle: 'Développement complet de (2x − 1)⁵', enonce: "Développe complètement $(2x-1)^5$ à l'aide de la formule du binôme de Newton, puis vérifie ton résultat en $x=1$." },
      { cle: "la somme d'une ligne vaut 2ⁿ", enonce: "Démontre que $C_n^0+C_n^1+\\ldots+C_n^n = 2^n$." },
      { cle: 'terme en x² de (2x − 1)⁵', enonce: "Sans développer complètement, donne le terme en $x^2$ de $(2x-1)^5$." },
      { cle: 'terme indépendant de x', enonce: "Le développement de $\\left(x^2-\\dfrac{2}{x}\\right)^6$ possède-t-il un terme indépendant de $x$ ? Si oui, calcule-le. Même question pour $\\left(x^2-\\dfrac{2}{x}\\right)^5$." },
      { cle: 'valeur approchée de 1,01⁴', enonce: "Donne, sans calculatrice, une valeur approchée de $1{,}01^4$, puis compare-la à la valeur exacte $1{,}04060401$." },
      { cle: 'formule du binôme, par récurrence', enonce: "Démontre par récurrence que, pour tout entier $n \\geq 1$, $(a+b)^n = \\displaystyle\\sum_{i=0}^{n} C_n^i\\,a^{n-i}b^i$." },
      { cle: 'binôme et nombres complexes', enonce: "Développe $(1+i)^4$ à l'aide du binôme de Newton, puis vérifie le résultat avec la formule de Moivre." },
    ],
    denombrementproblemes: [
      { cle: 'mains « carré »', enonce: "On distribue 5 cartes d'un jeu de 32 cartes (8 hauteurs, 4 couleurs). Combien de mains contiennent un carré, c'est-à-dire les 4 cartes d'une même hauteur ?" },
      { cle: 'Toutes les mains de poker à 32 cartes', enonce: "Dans un jeu de 32 cartes (8 hauteurs, 4 couleurs), on classe les mains de 5 cartes selon la répétition des hauteurs : carré, full, brelan, deux paires, une paire, aucune hauteur répétée. Dénombre chaque catégorie, puis vérifie que leur total vaut $C_{32}^5$." },
      { cle: 'somme 9 ou somme 10', enonce: "On lance trois dés. Les sommes 9 et 10 s'écrivent chacune de 6 façons sans tenir compte de l'ordre. Laquelle des deux sommes a le plus de chances de sortir ? Justifie ta réponse." },
      { cle: '12 objets dans 3 boîtes', enonce: "On range 12 objets différents dans 3 boîtes numérotées qui contiennent exactement 6, 4 et 2 objets. Combien de rangements sont possibles ?" },
      { cle: '3 curseurs', enonce: "Une table de mixage a 3 curseurs, chacun réglable sur 4 positions. Combien de réglages sont possibles ? Et si les 3 curseurs doivent être sur des positions toutes différentes ?" },
    ],
    probabilitehypergeometrique: [
      { cle: 'la formule de la loi hypergéométrique', enonce: "Une population de $N$ éléments contient $K$ succès ; on en tire $n$ au hasard, sans remise. Démontre que la probabilité d'obtenir exactement $k$ succès vaut $P(k) = \\dfrac{C_K^k \\times C_{N-K}^{n-k}}{C_N^n}$." },
      { cle: 'contrôle de 5 pièces', enonce: "Un lot de 20 pièces contient 6 pièces défectueuses. On prélève 5 pièces au hasard, sans remise. Calcule la probabilité qu'exactement 2 d'entre elles soient défectueuses." },
      { cle: 'séquence RRB ou composition', enonce: "Une urne contient 5 boules rouges et 5 boules bleues ; on tire 3 boules, l'une après l'autre, sans remise. Calcule la probabilité d'obtenir rouge, rouge, bleue dans cet ordre, puis celle d'obtenir 2 rouges et 1 bleue dans n'importe quel ordre." },
      { cle: "composition = nombre d'ordres", enonce: "Pour une urne de 5 boules rouges et 5 boules bleues (3 tirages sans remise), démontre que la probabilité de la composition « 2 rouges et 1 bleue » est égale à $C_3^2$ fois la probabilité d'une séquence précise, et retrouve ainsi $\\dfrac{5}{12}$." },
      { cle: "deviner l'ordre exact", enonce: "Neuf jetons portent les lettres A à I. On en tire 4, l'un après l'autre, sans remise. Calcule la probabilité d'obtenir exactement la séquence B, A, C, H, puis la probabilité de deviner en plus la 5e lettre tirée." },
      { cle: 'petit loto', enonce: "Dans un petit loto, 4 numéros gagnants sont tirés parmi 10 ; tu coches 2 numéros et tu gagnes la grille s'ils sont tous les deux gagnants. Indépendamment, un numéro bonus est tiré parmi 5 et tu en coches 1. Calcule la probabilité de gagner la grille et le bonus." },
      { cle: 'piles usées', enonce: "Une boîte contient 12 piles, dont 3 sont usées. On en prend 4 au hasard, sans remise. Calcule la probabilité de n'avoir aucune pile usée, d'en avoir au moins une, puis d'en avoir au plus une." },
    ],
    binomialesequence: [
      { cle: 'les Nₖ chemins sont Cₙᵏ', enonce: "On répète $n$ fois, de façon indépendante, une épreuve dont le succès a une probabilité $p$. Démontre que la probabilité d'obtenir exactement $k$ succès vaut $P(X=k) = C_n^k \\times p^k \\times (1-p)^{n-k}$." },
      { cle: 'exactement 2 lancers francs', enonce: "Une joueuse réussit un lancer franc avec une probabilité de $0{,}4$, ses lancers étant indépendants. Sur 6 lancers, calcule la probabilité qu'elle en réussisse exactement 2." },
      { cle: 'au moins 1, au plus 5', enonce: "Une joueuse réussit un lancer franc avec une probabilité de $0{,}4$ ; elle tire 6 lancers indépendants. Calcule la probabilité qu'elle réussisse au moins 1 lancer, au plus 5 lancers, puis au moins 4 lancers." },
      { cle: 'la somme des P(X = k) vaut 1', enonce: "Démontre que, pour une loi binomiale de paramètres $n$ et $p$, $\\displaystyle\\sum_{k=0}^{n} P(X=k) = 1$." },
    ],
  },
  'lieux-geometriques': {
    // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`, audit 6e ch. 9, lot F) — la
    // clé est le badge (`exemple`) ou le label (`exempleLibre`) du bloc ; chaque énoncé reprend les
    // nombres du cours ; une démonstration dit QUOI démontrer, jamais la méthode (ni le repère).
    'choisir-repere': [
      { cle: "quel repère choisir ?", enonce: "Pour chacun des problèmes suivants, dis s'il faut un repère orthonormé ou si un repère affine suffit, et justifie : (1) montrer que les médianes d'un triangle sont concourantes ; (2) montrer que les diagonales d'un losange sont perpendiculaires ; (3) trouver le cercle qui passe par trois points." },
    ],
    'caracteriser-droite': [
      { cle: "parallèle et perpendiculaire par un point", enonce: "Dans un repère orthonormé, on donne la droite $d \\equiv 2x-3y+5=0$ et le point $A(1\\,;4)$. Écris une équation de la parallèle et de la perpendiculaire à $d$ qui passent par $A$." },
    ],
    'problemes-droite': [
      { cle: 'distance point-droite', enonce: "Calcule la distance du point $P(2\\,;-1)$ à la droite $d \\equiv 3x-4y+12=0$, puis les coordonnées du pied $H$ de la perpendiculaire menée de $P$ à $d$." },
      { cle: "Démonstration — distance d'un point à une droite", enonce: "Dans un repère orthonormé, démontre que la distance du point $P(x_P\\,;y_P)$ à la droite $d \\equiv ax+by+c=0$ vaut $\\dfrac{|ax_P+by_P+c|}{\\sqrt{a^2+b^2}}$." },
      { cle: "un sommet, un côté et une hauteur", enonce: "Dans un repère orthonormé, le triangle $ABC$ a pour sommet $A(0\\,;4)$ ; son côté $[BC]$ est sur la droite $x-2y+1=0$ et sa hauteur issue de $B$ est la droite $3x-2y+3=0$. Détermine les sommets $B$ et $C$, une équation de $(AB)$ et l'aire du triangle." },
    ],
    'triangle-coordonnees': [
      { cle: 'G, O, H du triangle', enonce: "Pour le triangle $A(0\\,;0)$, $B(8\\,;0)$, $C(1\\,;7)$, détermine le centre de gravité $G$, le centre $O$ du cercle circonscrit et l'orthocentre $H$, puis montre que $O$, $G$ et $H$ sont alignés." },
      { cle: 'les trois médianes sont concourantes', enonce: "Démontre que les trois médianes d'un triangle $ABC$ sont concourantes, et que leur point commun $G$ a pour coordonnées la moyenne des coordonnées des sommets." },
      { cle: 'la médiatrice de [AB] est exactement', enonce: "Démontre que l'ensemble des points équidistants de deux points distincts $A$ et $B$ est exactement la médiatrice de $[AB]$." },
      { cle: 'les trois médiatrices sont concourantes', enonce: "Démontre que les trois médiatrices d'un triangle sont concourantes en un point équidistant des trois sommets." },
      { cle: 'les trois hauteurs sont concourantes', enonce: "Démontre que les trois hauteurs d'un triangle sont concourantes." },
      { cle: "la droite d'Euler", enonce: "Démontre que le centre de gravité $G$, l'orthocentre $H$ et le centre $O$ du cercle circonscrit d'un triangle sont alignés, et que $\\overrightarrow{OH}=3\\,\\overrightarrow{OG}$." },
      { cle: 'le cercle des neuf points', enonce: "Démontre que les milieux des côtés d'un triangle, les pieds de ses hauteurs et les milieux de $[AH]$, $[BH]$, $[CH]$ ($H$ orthocentre) sont sur un même cercle, centré au milieu de $[OH]$ et de rayon la moitié de celui du cercle circonscrit." },
      { cle: 'milieux → sommets', enonce: "Les milieux des côtés $[BC]$, $[CA]$ et $[AB]$ d'un triangle $ABC$ sont $A'(1\\,;-1)$, $B'(4\\,;1)$ et $C'(-1\\,;2)$. Détermine les sommets $A$, $B$ et $C$." },
      { cle: 'pied de la bissectrice', enonce: "Dans le triangle $B(0\\,;0)$, $A(3\\,;4)$, $C(0\\,;4)$, la bissectrice issue de $B$ coupe $[AC]$ en $I$. Calcule les coordonnées de $I$." },
      { cle: 'théorème de la bissectrice', enonce: "Dans un triangle $ABC$, la bissectrice issue de $B$ coupe $[AC]$ en $I$. Démontre que $\\dfrac{AI}{IC}=\\dfrac{AB}{BC}$." },
      { cle: 'aire variable', enonce: "On donne $A(1\\,;1)$ et $B(5\\,;1)$. Le point $C$ parcourt la droite $d \\equiv x=3$. Détermine les positions de $C$ pour lesquelles le triangle $ABC$ a une aire égale à $6$." },
      { cle: 'symétrique', enonce: "Détermine le symétrique $Q$ du point $P(1\\,;5)$ par rapport à la droite $(AB)$, avec $A(0\\,;0)$ et $B(2\\,;1)$." },
    ],
    'equation-cercle': [
      { cle: 'cercle, point ou vide ?', enonce: "Détermine la nature de l'ensemble des points $(x\\,;y)$ tels que $2x^2+2y^2-8x+4y+10=0$." },
      { cle: 'cercle par 3 points', enonce: "Détermine le centre et le rayon du cercle qui passe par $A(5\\,;3)$, $B(-3\\,;-1)$ et $C(2\\,;-6)$." },
      { cle: '2 points, rayon donné', enonce: "Détermine les centres des cercles de rayon $5$ qui passent par $A(0\\,;0)$ et $B(6\\,;0)$." },
      { cle: 'tangent à un axe', enonce: "Détermine le cercle tangent à l'axe des abscisses au point $(3\\,;0)$ et qui passe par $A(1\\,;2)$." },
      { cle: 'corde de longueur donnée', enonce: "Le cercle de centre $\\Omega(1\\,;2)$ découpe sur la droite $d \\equiv 3x-4y+15=0$ une corde de longueur $8$. Détermine une équation de ce cercle." },
      { cle: 'cercle inscrit', enonce: "Détermine le centre et le rayon du cercle inscrit au triangle $A(0\\,;0)$, $B(3\\,;0)$, $C(0\\,;4)$, puis le centre et le rayon de son cercle exinscrit opposé à $A$." },
      { cle: 'est équidistant des trois côtés', enonce: "Dans un triangle $ABC$, on note $a=BC$, $b=CA$ et $c=AB$. Démontre que le point $\\dfrac{aA+bB+cC}{a+b+c}$ est équidistant des trois côtés du triangle." },
      { cle: "trois points : par les médiatrices", enonce: "Détermine le centre et le rayon du cercle qui passe par $A(5\\,;3)$, $B(-3\\,;-1)$ et $C(2\\,;-6)$, en cherchant le point de concours de deux médiatrices du triangle $ABC$." },
    ],
    'tangentes-cercle': [
      { cle: 'tangentes depuis un point', enonce: "Détermine les équations des tangentes au cercle $x^2+y^2=25$ menées par le point $P(0\\,;13)$, leurs points de contact et la longueur $PT$." },
      { cle: 'une tangente verticale', enonce: "Détermine les équations des tangentes au cercle $x^2+y^2=25$ menées par le point $P(5\\,;3)$." },
      { cle: 'longueur d’une tangente', enonce: "Depuis un point $P$ extérieur à un cercle de centre $O$ et de rayon $r$, on mène les deux tangentes, de points de contact $T_1$ et $T_2$. Démontre que $PT_1=PT_2=\\sqrt{OP^2-r^2}$." },
      { cle: "tangentes et points de contact", enonce: "Détermine les équations des tangentes au cercle $x^2+y^2-2x+4y-5=0$ menées par le point $P(11\\,;-2)$, puis leurs points de contact." },
    ],
    'methode-generale-demonstration': [
      { cle: "les diagonales d'un parallélogramme", enonce: "Démontre que les diagonales d'un parallélogramme se coupent en leur milieu." },
      { cle: '(Varignon)', enonce: "Démontre que les milieux des côtés d'un quadrilatère quelconque forment un parallélogramme." },
      { cle: "la médiane issue de l'angle droit", enonce: "Démontre que, dans un triangle rectangle, la médiane issue du sommet de l'angle droit mesure la moitié de l'hypoténuse." },
      { cle: 'un angle inscrit dans un demi-cercle', enonce: "Soit $P$ un point d'un cercle de diamètre $[AB]$, distinct de $A$ et de $B$. Démontre que le triangle $APB$ est rectangle en $P$." },
      { cle: "trois droites concourantes ou parallèles", enonce: "$ABCD$ est un parallélogramme et $K$ un point de la diagonale $[AC]$, autre que $A$ et $C$. La parallèle à $(AB)$ menée par $K$ coupe $[BC]$ en $E$ et $[AD]$ en $F$ ; la parallèle à $(AD)$ menée par $K$ coupe $[AB]$ en $U$ et $[CD]$ en $V$. Démontre que les droites $(AC)$, $(EU)$ et $(FV)$ sont concourantes ou parallèles, et précise quand elles sont parallèles." },
    ],
    'lieux-elimination': [
      { cle: 'somme de carrés : PA² + PB² = 54', enonce: "On donne $A(2\\,;-2)$ et $B(-4\\,;4)$. Détermine le lieu des points $P$ tels que $PA^2+PB^2=54$." },
      { cle: 'Démonstration — théorème de la médiane', enonce: "Soit $M$ le milieu d'un segment $[AB]$. Démontre que, pour tout point $P$, $PA^2+PB^2=2\\,PM^2+\\dfrac{AB^2}{2}$." },
      { cle: 'le lieu PA² − PB² = k', enonce: "Soit $A$ et $B$ deux points distincts et $k$ un réel. Démontre que l'ensemble des points $P$ tels que $PA^2-PB^2=k$ est une droite perpendiculaire à $(AB)$." },
      { cle: 'différence de carrés', enonce: "On donne $A(-2\\,;0)$ et $B(4\\,;0)$. Détermine le lieu des points $P$ tels que $PA^2-PB^2=12$." },
      { cle: 'Apollonius : PA² = 4 PB²', enonce: "On donne $A(-3\\,;0)$ et $B(3\\,;0)$. Détermine le lieu des points $P$ tels que $PA^2=4\\,PB^2$." },
      { cle: "le cercle d'Apollonius : centre et rayon", enonce: "Soit $A(-a\\,;0)$ et $B(a\\,;0)$ avec $a>0$, et $k>0$, $k\\neq1$. Démontre que l'ensemble des points $P$ tels que $PA^2=k\\cdot PB^2$ est un cercle centré sur $(AB)$, et détermine son centre et son rayon." },
      { cle: 'bissectrices de deux droites', enonce: "Détermine le lieu des points équidistants des droites $d_1 \\equiv y=0$ et $d_2 \\equiv 3x-4y=0$." },
      { cle: 'deux droites sécantes forment deux droites perpendiculaires', enonce: "Démontre que l'ensemble des points équidistants de deux droites sécantes est formé de deux droites perpendiculaires." },
      { cle: "l'angle APB est droit", enonce: "Soit $A$ et $B$ deux points distincts. Démontre que l'ensemble des points $P$ tels que l'angle $\\widehat{APB}$ est droit est le cercle de diamètre $[AB]$, privé de $A$ et de $B$." },
      { cle: 'carré plein ou octogone', enonce: "Pour le carré $[-2\\,;2]^2$, détermine le lieu des points dont la somme des distances aux quatre droites qui portent les côtés vaut $8$, puis $12$." },
      { cle: 'bande pleine ou deux droites', enonce: "Détermine le lieu des points dont la somme des distances aux droites parallèles $x=0$ et $x=5$ vaut $5$, puis $8$." },
      { cle: "somme des distances à une droite et à un point", enonce: "On donne une droite $d$ et un point $M$ qui n'est pas sur $d$. Détermine et dessine le lieu des points $P$ tels que $\\mathrm{dist}(P\\,;d)+PM=2\\,\\mathrm{dist}(M\\,;d)$." },
    ],
    'methode-generatrices': [
      { cle: 'Un rectangle et deux droites qui pivotent', enonce: "Pour le rectangle $A(0\\,;0)$, $B(4\\,;0)$, $C(4\\,;6)$, $D(0\\,;6)$, les points $Z(0\\,;\\alpha)\\in\\,]AD[$ et $Y(4\\,;\\alpha)\\in\\,]BC[$ définissent les droites $(AY)$ et $(BZ)$. Détermine le lieu du point d'intersection de $(AY)$ et $(BZ)$ lorsque $\\alpha$ parcourt $]0\\,;6[$, et précise la partie réellement décrite." },
      { cle: 'Deux céviennes mobiles', enonce: "Pour le triangle $A(0\\,;4)$, $B(0\\,;0)$, $C(6\\,;0)$ et $\\alpha\\in\\,]0\\,;4[$, la droite d'équation $y=\\alpha$ coupe $[AB]$ en $D$ et $[AC]$ en $E$. Détermine le lieu du point d'intersection de $(BE)$ et $(CD)$, précise la partie réellement décrite, et identifie la droite remarquable du triangle qui le porte." },
      { cle: 'Deux perpendiculaires mobiles', enonce: "On donne $A(3\\,;0)$, $B(-2\\,;0)$ et $C(0\\,;\\alpha)$, avec $\\alpha\\neq0$. Détermine le lieu du point d'intersection de la perpendiculaire à $(AC)$ passant par $A$ et de la perpendiculaire à $(BC)$ passant par $B$, et précise la partie réellement décrite." },
      { cle: 'Des angles α et 2α', enonce: "On donne $A(0\\,;0)$, $B(4\\,;0)$ et $\\alpha\\in\\,]0^\\circ\\,;90^\\circ[$. La droite $a$ passe par $A$ et fait l'angle $\\alpha$ avec $(AB)$ ; la droite $b$ passe par $B$ et fait l'angle $2\\alpha$ avec $(AB)$ (angles mesurés à partir du sens des $x$ croissants). Détermine le lieu du point d'intersection de $a$ et $b$, et précise la partie réellement décrite." },
      { cle: 'Une échelle qui glisse', enonce: "Une échelle de 6 m glisse : son pied reste sur le sol (axe des abscisses) et son sommet contre le mur (axe des ordonnées). Détermine le lieu du milieu de l'échelle." },
      { cle: "Le centre de gravité d'un triangle dont un sommet glisse", enonce: "On donne $B(0\\,;0)$ et $C(6\\,;0)$. Le point $A(3\\,;\\alpha)$ parcourt la droite $x=3$, avec $\\alpha\\neq0$. Détermine le lieu du centre de gravité du triangle $ABC$." },
      { cle: "les centres des rectangles inscrits", enonce: "$ABC$ est un triangle dont les angles en $A$ et en $B$ sont aigus. Un rectangle $MNPQ$ est inscrit dans le triangle, avec $M$ et $N$ sur $[AB]$, $P$ sur $[BC]$ et $Q$ sur $[CA]$. Détermine le lieu du centre de ce rectangle quand il varie, et précise la partie réellement décrite." },
    ],
    'lieu-parametrique': [
      { cle: "l'astroïde", enonce: "Détermine une équation cartésienne du lieu des points $\\left(\\cos^3\\lambda\\,;\\sin^3\\lambda\\right)$ quand $\\lambda$ parcourt $[0\\,;2\\pi[$, et précise la partie décrite." },
      { cle: 'un arc de parabole', enonce: "Détermine le lieu des points $(\\cos t\\,;\\cos 2t)$ quand $t$ parcourt $\\mathbb{R}$ : équation cartésienne et partie décrite." },
      { cle: "une droite privée d'un point", enonce: "Détermine le lieu des points $\\left(\\dfrac{1}{t+1}\\,;\\dfrac{t+3}{t+1}\\right)$ quand $t$ parcourt $\\mathbb{R}\\setminus\\{-1\\}$." },
      { cle: "des pieds de perpendiculaires", enonce: "Un point $P$ parcourt le cercle de centre $O$ et de rayon 1. $Q$ et $R$ sont les pieds des perpendiculaires menées de $P$ à deux diamètres perpendiculaires, et $M$ est le pied de la perpendiculaire menée de $P$ à $(QR)$. Détermine une représentation paramétrique du lieu de $M$." },
    ],
  },
  coniques: {
    // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`, audit 6e ch. 10, lot F) — la
    // clé est le label du bloc `exempleLibre` ; chaque énoncé reprend les nombres du cours ; une
    // démonstration dit QUOI démontrer, jamais la méthode. Convention de la parabole : y² = 2px,
    // p = dist(F ; d) (décision 1).
    'caracteriser-parabole': [
      { cle: 'équation de la parabole à partir du foyer', enonce: "Démontre que la parabole de foyer $F\\left(\\dfrac{p}{2}\\,;0\\right)$ et de directrice $d \\equiv x=-\\dfrac{p}{2}$ ($p>0$) a pour équation $y^2=2px$." },
    ],
    'caracteriser-ellipse': [
      { cle: "équation réduite de l'ellipse", enonce: "Démontre que l'ellipse de foyers $F(c\\,;0)$ et $F'(-c\\,;0)$, ensemble des points dont la somme des distances aux foyers vaut $2a$ ($a>c>0$), a pour équation $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$, avec $b^2=a^2-c^2$." },
      { cle: 'cercle aplati', enonce: "Démontre que l'ellipse $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$ ($0<b<a$) s'obtient à partir du cercle $x^2+y^2=a^2$ en multipliant l'ordonnée de chacun de ses points par $\\dfrac{b}{a}$." },
    ],
    'caracteriser-hyperbole': [
      { cle: "équation réduite de l'hyperbole", enonce: "Démontre que l'hyperbole de foyers $F(c\\,;0)$ et $F'(-c\\,;0)$, ensemble des points dont la valeur absolue de la différence des distances aux foyers vaut $2a$ ($c>a>0$), a pour équation $\\dfrac{x^2}{a^2}-\\dfrac{y^2}{b^2}=1$, avec $b^2=c^2-a^2$." },
      { cle: "les asymptotes de l'hyperbole", enonce: "Démontre que les droites $y=\\dfrac{b}{a}x$ et $y=-\\dfrac{b}{a}x$ sont asymptotes à l'hyperbole $\\dfrac{x^2}{a^2}-\\dfrac{y^2}{b^2}=1$." },
      { cle: "l'hyperbole équilatère dans le repère de ses asymptotes", enonce: "Démontre que, dans un repère orthonormé dont les axes sont portés par ses asymptotes, l'hyperbole équilatère $x^2-y^2=a^2$ a pour équation $XY=\\dfrac{a^2}{2}$." },
    ],
    'caracteristiques-communes': [
      { cle: "caractérisation foyer-directrice de l'ellipse", enonce: "Démontre que l'ellipse $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$, avec $c^2=a^2-b^2$ ($c>0$), est l'ensemble des points $P$ tels que $\\dfrac{|PF|}{\\text{dist}(P\\,;d)}=\\dfrac{c}{a}$, où $F(c\\,;0)$ et $d \\equiv x=\\dfrac{a^2}{c}$." },
      { cle: "caractérisation foyer-directrice de l'hyperbole", enonce: "Démontre que l'hyperbole $\\dfrac{x^2}{a^2}-\\dfrac{y^2}{b^2}=1$, avec $c^2=a^2+b^2$, est l'ensemble des points $P$ tels que $\\dfrac{|PF|}{\\text{dist}(P\\,;d)}=\\dfrac{c}{a}$, où $F(c\\,;0)$ et $d \\equiv x=\\dfrac{a^2}{c}$." },
      { cle: 'foyer F(0 ; 1), directrice d ≡ y = 4', enonce: "Détermine une équation de la conique de foyer $F(0\\,;1)$, de directrice $d \\equiv y=4$ et d'excentricité $\\dfrac{1}{2}$, puis identifie-la (nature, demi-axes, axe focal)." },
      { cle: 'conique centrée retrouvée par son excentricité', enonce: "a) Une conique centrée à l'origine a un foyer $F(0\\,;5)$ et une excentricité $\\dfrac{5}{3}$. Détermine sa nature, son équation, ses sommets, ses asymptotes et ses directrices. b) Une ellipse a ses foyers sur l'axe des abscisses, à la distance $8$ l'un de l'autre, et une excentricité $\\dfrac{4}{5}$. Détermine son équation et ses directrices." },
      { cle: 'théorème de Dandelin-Quételet', enonce: "Un plan coupe un cône de révolution selon une ellipse ; deux sphères inscrites dans le cône sont tangentes à ce plan en $F$ et $F'$. Démontre que $|PF|+|PF'|$ est la même pour tout point $P$ de la section." },
    ],
    'reduire-equation': [
      { cle: '16x² − 36y² + 80x + 252y − 197 = 0', enonce: "Réduis l'équation $16x^2-36y^2+80x+252y-197=0$ par translation d'axes, puis identifie la conique obtenue (nature, centre, sommets, foyers, directrices, asymptotes)." },
      { cle: 'y² − 4y − 8x + 28 = 0', enonce: "Réduis l'équation $y^2-4y-8x+28=0$ par translation d'axes, puis donne le sommet, l'axe focal, le foyer et la directrice de la parabole obtenue." },
      { cle: 'trois équations qui ne sont pas des coniques', enonce: "Détermine l'ensemble des points $(x\\,;y)$ qui vérifient chacune des équations suivantes : a) $x^2+4y^2-2x+16y+17=0$ ; b) $x^2+4y^2-2x+16y+20=0$ ; c) $x^2-4y^2-2x+1=0$." },
    ],
    airefocale: [
      { cle: "les rayons focaux en fonction de l'abscisse", enonce: "Pour tout point $P(x\\,;y)$ de l'ellipse $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$, de foyers $F(c\\,;0)$ et $F'(-c\\,;0)$ ($c^2=a^2-b^2$, $e=\\frac{c}{a}$), démontre que $|PF|=a-ex$ et $|PF'|=a+ex$, et déduis-en que $a-c\\leq|PF|\\leq a+c$." },
      { cle: 'périhélie 2 UA', enonce: "Une planète décrit une ellipse dont le Soleil occupe un foyer ; sa distance au Soleil vaut $2$ UA au périhélie et $8$ UA à l'aphélie. Détermine $a$, $c$, l'excentricité, $b$ et une équation de l'orbite." },
      { cle: '|PF| = 2·|PF′|', enonce: "Pour l'ellipse $\\dfrac{x^2}{25}+\\dfrac{y^2}{16}=1$ et un point $P$ tel que $|PF|=2\\cdot|PF'|$, calcule les rayons focaux $|PF|$ et $|PF'|$, le cosinus de l'angle $\\widehat{FPF'}$, puis l'aire du triangle $FPF'$." },
      { cle: 'aire du triangle focal', enonce: "Soit $P$ un point d'une ellipse de foyers $F$ et $F'$, de demi-petit axe $b$, non situé sur l'axe focal, et $\\theta=\\widehat{FPF'}$. Démontre que l'aire du triangle $FPF'$ vaut $b^2\\tan\\dfrac{\\theta}{2}$." },
      { cle: 'sont à la distance a des foyers', enonce: "Démontre que les sommets $(0\\,;\\pm b)$ de l'ellipse $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$ sont à la distance $a$ de chaque foyer, et déduis-en que $a^2=b^2+c^2$." },
      { cle: "Condition 1 — l'angle FBF′ est droit", enonce: "Détermine l'excentricité d'une ellipse sachant que l'angle $\\widehat{FBF'}$ est droit, où $B$ est un sommet de l'axe non focal." },
      { cle: 'Condition 2', enonce: "L'ellipse $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$ a pour foyer $F(c\\,;0)$ et pour sommets $A'(-a\\,;0)$ et $B(0\\,;b)$. Le point $P$ de l'ellipse d'abscisse $c$ et d'ordonnée positive est tel que $(OP)$ est parallèle à $(A'B)$. Détermine l'excentricité de l'ellipse." },
      { cle: 'Condition 3', enonce: "Exprime l'excentricité $e$ d'une ellipse en fonction de $k$, sachant que la distance entre ses deux directrices vaut $k$ fois la distance entre ses deux foyers. Pour quelles valeurs de $k$ une telle ellipse existe-t-elle ?" },
    ],
    intersection: [
      { cle: 'droite par A(−4 ; 0) et B(0 ; −3)', enonce: "Détermine les points d'intersection entre la droite passant par $A(-4\\,;0)$ et $B(0\\,;-3)$ et la conique de foyer $F(3\\,;-2)$, de directrice $d' \\equiv x=-\\dfrac{1}{5}$ et d'excentricité $e=\\dfrac{5}{3}$." },
      { cle: 'trois droites parallèles', enonce: "Détermine la position de chacune des droites $y=\\dfrac{1}{2}x+k$, pour $k=1$, $k=2$ et $k=3$, par rapport à l'ellipse $\\dfrac{x^2}{8}+\\dfrac{y^2}{2}=1$, et donne les points communs éventuels." },
      { cle: 'x² + 2y² = 41', enonce: "Détermine les points communs à l'ellipse $x^2+2y^2=41$ et à l'hyperbole $y^2-x^2=7$." },
    ],
    'tangente-en-un-point': [
      { cle: "pente de la tangente à l'ellipse", enonce: "Démontre que la tangente à l'ellipse $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$ en un point $P(x_P\\,;y_P)$ avec $y_P\\neq0$ a pour pente $-\\dfrac{b^2x_P}{a^2y_P}$." },
      { cle: "forme dédoublée de la tangente à l'ellipse", enonce: "Démontre que la tangente à l'ellipse $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$ en son point $P(x_P\\,;y_P)$ a pour équation $\\dfrac{x\\,x_P}{a^2}+\\dfrac{y\\,y_P}{b^2}=1$." },
      { cle: 'forme dédoublée de la tangente à la parabole', enonce: "Démontre que la tangente à la parabole $y^2=2px$ en son point $P(x_P\\,;y_P)$ a pour équation $y\\,y_P=p(x+x_P)$." },
      { cle: 'au point P(3 ; 16⁄5)', enonce: "Détermine l'équation de la tangente à l'ellipse $\\dfrac{x^2}{25}+\\dfrac{y^2}{16}=1$ au point $P\\left(3\\,;\\dfrac{16}{5}\\right)$, puis vérifie ton résultat de deux autres façons." },
      { cle: 'tangentes à une hyperbole et à une parabole', enonce: "Détermine l'équation de la tangente à l'hyperbole $\\dfrac{x^2}{9}-\\dfrac{y^2}{16}=1$ au point $P\\left(5\\,;\\dfrac{16}{3}\\right)$, puis celle de la tangente à la parabole $y^2=4x$ au point $(4\\,;4)$ et son point d'intersection avec l'axe focal." },
      { cle: "n'ont qu'un point commun avec une hyperbole", enonce: "Détermine toutes les droites qui n'ont que le point $P(5\\,;3)$ en commun avec l'hyperbole $x^2-y^2=16$, et précise laquelle est tangente." },
    ],
    'tangentes-pente-et-point': [
      { cle: 'condition de tangence', enonce: "Démontre que la droite $y=mx+k$ est tangente à l'ellipse $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$ si et seulement si $k^2=a^2m^2+b^2$." },
      { cle: 'tangentes de pente 1⁄2', enonce: "Pour l'ellipse $\\dfrac{x^2}{8}+\\dfrac{y^2}{2}=1$, détermine les tangentes de pente $\\dfrac{1}{2}$, puis les tangentes issues du point $P(0\\,;2)$ et leurs points de contact." },
      { cle: 'issues de Q(−2 ; 1)', enonce: "Détermine les tangentes à la parabole $y^2=4x$ qui passent par le point $Q(-2\\,;1)$, ainsi que leurs points de contact." },
    ],
    'proprietes-optiques': [
      { cle: 'propriété optique de la parabole', enonce: "Démontre qu'en tout point $P$ de la parabole $y^2=2px$, autre que le sommet, la tangente fait des angles de même amplitude avec la droite $(PF)$ et avec la parallèle à l'axe passant par $P$." },
      { cle: 'égalité des angles sur la parabole', enonce: "Soit $P(x_P\\,;y_P)$ un point de la parabole $y^2=2px$, de foyer $F$, avec $y_P\\neq0$ et $x_P\\neq\\dfrac{p}{2}$. À l'aide des pentes, démontre que la tangente en $P$ fait avec $(PF)$ et avec la parallèle à l'axe menée par $P$ deux angles aigus de même tangente $\\dfrac{p}{|y_P|}$." },
      { cle: "antenne parabolique", enonce: "Une antenne parabolique a un diamètre de $60$ cm et une profondeur de $9$ cm. À quelle distance de son sommet faut-il placer le capteur ? Établis ensuite cette distance en fonction du diamètre $D$ et de la profondeur $h$." },
      { cle: "propriété optique de l'ellipse", enonce: "Démontre qu'en tout point $P$ d'une ellipse de foyers $F$ et $F'$, la tangente fait des angles de même amplitude avec les droites $(PF)$ et $(PF')$." },
      { cle: 'calculer un rayon réfléchi', enonce: "Un rayon issu de $F'(-3\\,;0)$ se réfléchit sur le miroir elliptique $\\dfrac{x^2}{25}+\\dfrac{y^2}{16}=1$ au point $\\left(4\\,;\\dfrac{12}{5}\\right)$ ; un rayon issu de $F(5\\,;0)$ se réfléchit sur le miroir hyperbolique $\\dfrac{x^2}{9}-\\dfrac{y^2}{16}=1$ au point $\\left(\\dfrac{15}{4}\\,;3\\right)$ ; un rayon issu du foyer se réfléchit sur le miroir parabolique $y^2=4x$ au point $(4\\,;4)$. Détermine chaque rayon réfléchi." },
    ],
  },
  'variables-aleatoires': {
    // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`, audit 6e ch. 8, lot F) — la
    // clé est le badge (`exemple`) ou le label (`exempleLibre`) du bloc ; chaque énoncé reprend les
    // nombres du cours ; une démonstration dit QUOI démontrer, jamais la méthode.
    'loi-et-repartition': [
      { cle: 'le plus grand de deux dés', enonce: "On lance deux dés équilibrés ; $X$ est le plus grand des deux résultats (le nombre commun si les dés sont égaux). Établis la loi de probabilité de $X$ et son diagramme en bâtons, puis calcule $F(4)$, $P(X\\geq5)$ et $P(2<X\\leq5)$." },
    ],
    'esperance-ecart-type': [
      { cle: 'construire la loi, calculer E(X), V(X) et σ(X)', enonce: "Une variable aléatoire $X$ prend les valeurs $2$, $3$, $4$, $5$, $6$ avec les probabilités $0{,}15$ ; $0{,}25$ ; $0{,}30$ ; $0{,}20$ ; $0{,}10$. Vérifie que cette loi est valide, puis calcule $E(X)$, $V(X)$ et $\\sigma(X)$." },
      { cle: 'formule de König', enonce: "Démontre que, pour toute variable aléatoire discrète $X$, $V(X)=E(X^2)-[E(X)]^2$." },
      { cle: 'ce jeu est-il favorable', enonce: "À un jeu, le gain net du joueur vaut $-2$ € avec la probabilité $0{,}4$, $3$ € avec la probabilité $0{,}35$ et $5$ € avec la probabilité $0{,}25$. Ce jeu est-il favorable, équitable ou défavorable au joueur ? Justifie." },
      { cle: 'trouver la mise m qui rend le jeu équitable', enonce: "Un jeu offre un gain brut de $10$ € (probabilité $0{,}2$), de $4$ € (probabilité $0{,}3$) ou de $-6$ € (probabilité $0{,}5$). L'organisateur demande une mise $m$, retirée du gain brut. Détermine la mise qui rend le jeu équitable." },
      { cle: 'E(aX + b) = aE(X) + b', enonce: "Soit $X$ une variable aléatoire discrète et $a$, $b$ deux réels. Démontre que $E(aX+b)=a\\,E(X)+b$, que $V(aX+b)=a^2\\,V(X)$ et que $\\sigma(aX+b)=|a|\\,\\sigma(X)$." },
      { cle: 'des points aux euros', enonce: "À un jeu, le nombre de points $X$ gagnés a pour espérance $3$ et pour écart-type $2$. Chaque point rapporte $0{,}50$ €, et la partie coûte $1$ €. Calcule l'espérance, la variance et l'écart-type du gain net en euros, sans reconstruire sa loi." },
    ],
    'uniforme-discrete': [
      { cle: "résultat d'un dé équilibré", enonce: "On lance un dé équilibré à 6 faces ; $X$ est le résultat obtenu. Calcule $E(X)$ et $V(X)$." },
      { cle: 'loi uniforme sur 1, 2, …, n', enonce: "Soit $X$ une variable aléatoire uniforme sur les entiers $1, 2, \\ldots, n$. Démontre que $E(X)=\\dfrac{n+1}{2}$ et que $V(X)=\\dfrac{n^2-1}{12}$ (tu peux utiliser $\\sum_{k=1}^{n}k^2=\\dfrac{n(n+1)(2n+1)}{6}$)." },
      { cle: 'une roue à 5 secteurs égaux', enonce: "Une roue de loterie a 5 secteurs de même taille, qui rapportent 10 €, 20 €, 30 €, 40 € et 50 €. $X$ est le gain d'un tour de roue. Calcule $E(X)$ et $V(X)$ avec les formules de la loi uniforme discrète, puis vérifie $V(X)$ par la définition." },
    ],
    'bernoulli-binomiale': [
      { cle: 'tirage sans remise (10 boules, dont 4 rouges)', enonce: "Une urne contient 10 boules, dont 4 rouges. On tire 3 boules sans remise, et $X$ compte les boules rouges obtenues. Détermine la loi de probabilité de $X$, puis $E(X)$." },
      { cle: 'loi complète, espérance et écart-type de 5 tirs', enonce: "Une joueuse réussit un tir avec la probabilité $0{,}4$ ; elle tire 5 fois, ses tirs étant indépendants, et $X$ compte ses tirs réussis. Établis la loi de probabilité complète de $X$, puis calcule $E(X)$, $V(X)$ et $\\sigma(X)$." },
      { cle: 'la somme des probabilités binomiales vaut 1', enonce: "Soit $X\\sim\\mathcal{B}(n\\,;p)$. Démontre que $\\displaystyle\\sum_{k=0}^{n}P(X=k)=1$." },
      { cle: 'E(X) = 3p et V(X) = 3p(1 − p)', enonce: "Soit $X\\sim\\mathcal{B}(3\\,;p)$. Démontre que $E(X)=3p$ et que $V(X)=3p(1-p)$." },
      { cle: 'E(X) = np pour toute loi binomiale', enonce: "Soit $X\\sim\\mathcal{B}(n\\,;p)$. Démontre que $E(X)=np$." },
      { cle: 'combien de tickets pour dépasser 90 %', enonce: "Un ticket à gratter est gagnant avec la probabilité $0{,}1$, indépendamment des autres. Combien de tickets faut-il acheter, au minimum, pour que la probabilité d'avoir au moins un ticket gagnant dépasse $0{,}9$ ?" },
      { cle: 'le plus petit n tel que', enonce: "Soit $0<p<1$ et $0<s<1$. Démontre que le plus petit entier $n$ tel que $1-(1-p)^n>s$ est le plus petit entier strictement supérieur à $\\dfrac{\\ln(1-s)}{\\ln(1-p)}$." },
      { cle: 'avec ou sans remise : même espérance', enonce: "Une urne contient 10 boules, dont 4 rouges ; on tire 3 boules et $X$ compte les boules rouges. Compare la loi de $X$ quand on tire sans remise, puis avec remise, ainsi que leurs espérances et leurs variances." },
    ],
    variablecontinue: [
      { cle: 'P(a < X ≤ b) = F(b) − F(a) et P(X = a) = 0', enonce: "Soit $X$ une variable aléatoire continue de densité $f$ et de fonction de répartition $F$. Démontre que $P(a<X\\leq b)=F(b)-F(a)=\\displaystyle\\int_a^b f(t)\\,dt$, puis que $P(X=a)=0$." },
      { cle: 'densité f(t) = kt sur [0 ; 2]', enonce: "Une variable aléatoire $X$ a pour densité $f(t)=kt$ sur $[0\\,;2]$. Détermine $k$, puis calcule $P(0{,}5\\leq X\\leq1)$, $E(X)$, $V(X)$ et la fonction de répartition de $X$ sur $[0\\,;2]$." },
    ],
    discreteoucontinue: [
      { cle: 'classer six variables aléatoires', enonce: "Pour chacune des variables suivantes, dis si elle est discrète ou continue, et précise l'outil de calcul d'une probabilité (somme ou intégrale) : le nombre d'appels reçus par un standard en une heure ; le temps d'attente à un guichet ; le nombre de « pile » en 10 lancers d'une pièce ; la masse d'une pomme ; la note entière (sur 20) d'un élève ; l'angle où s'arrête une roue de loterie." },
    ],
    loiuniformecontinue: [
      { cle: 'X uniforme sur [0 ; 60]', enonce: "La trotteuse d'une horloge arrêtée au hasard indique un nombre de secondes $X$, uniforme sur $[0\\,;60]$. Calcule $E(X)$, $V(X)$ et $\\sigma(X)$." },
      { cle: 'loi uniforme sur [a ; b]', enonce: "Soit $X$ une variable aléatoire uniforme sur $[a\\,;b]$. Démontre que sa densité vaut $\\dfrac{1}{b-a}$, puis que $E(X)=\\dfrac{a+b}{2}$ et $V(X)=\\dfrac{(b-a)^2}{12}$." },
      { cle: "temps d'attente d'un bus", enonce: "Un bus passe toutes les 20 minutes ; ton temps d'attente $X$ (en minutes) suit la loi uniforme sur $[0\\,;20]$. Calcule la probabilité d'attendre au plus 5 minutes, puis plus de 12 minutes, ainsi que $E(X)$ et $\\sigma(X)$." },
      { cle: 'un intervalle qui déborde', enonce: "Un train arrive au hasard entre 7 h 10 et 7 h 30 : le nombre de minutes $X$ après 7 h suit la loi uniforme sur $[10\\,;30]$. Calcule $P(X\\leq15)$, la probabilité que le train arrive entre 7 h 20 et 7 h 40, et $E(X)$." },
      { cle: 'un nombre au hasard dans [0 ; 1]', enonce: "Un tableur tire au hasard un nombre $X$ de $[0\\,;1]$, selon la loi uniforme. Calcule $P(0{,}25\\leq X\\leq0{,}7)$, $P(X>0{,}9)$ et $F(0{,}4)$, puis $E(X)$ et $\\sigma(X)$." },
    ],
    'courbe-de-gauss': [
      { cle: 'hors de [30 ; 70]', enonce: "Les résultats à un test suivent la loi $\\mathcal{N}(50\\,;10)$. À l'aide de la règle empirique, estime la proportion des candidats dont le score est en dehors de $[30\\,;70]$, puis celle des candidats qui dépassent 70." },
    ],
    'calculer-avec-phi': [
      { cle: 'Z = (X − μ) ÷ σ', enonce: "Soit $X$ une variable aléatoire d'espérance $\\mu$ et d'écart-type $\\sigma>0$. Démontre que $Z=\\dfrac{X-\\mu}{\\sigma}$ a une espérance nulle et un écart-type égal à 1." },
      { cle: 'P(X ≤ 65), P(X ≥ 65), P(X ≤ 35)', enonce: "Les résultats à un test suivent la loi $\\mathcal{N}(50\\,;10)$. À l'aide de la table de $\\Phi$, calcule $P(X\\leq65)$, $P(X\\geq65)$ et $P(X\\leq35)$." },
      { cle: 'Φ(−z) = 1 − Φ(z)', enonce: "Soit $Z\\sim\\mathcal{N}(0\\,;1)$ et $\\Phi$ sa fonction de répartition. Démontre que $\\Phi(-z)=1-\\Phi(z)$ pour tout réel $z$, puis que $P(-k\\leq Z\\leq k)=2\\Phi(k)-1$ pour tout $k>0$." },
      { cle: 'effectif attendu dans une population', enonce: "La taille $X$ (en cm) des 1 200 élèves d'une école suit la loi $\\mathcal{N}(170\\,;8)$. Combien d'élèves mesurent plus de 180 cm, environ ?" },
      { cle: 'z tel que Φ(z) = 0,95', enonce: "Détermine $z$ tel que $\\Phi(z)=0{,}95$. Les résultats d'un test suivent la loi $\\mathcal{N}(50\\,;10)$ : à partir de quel score un candidat fait-il partie des 5 % meilleurs ?" },
      { cle: 'P(0 ≤ Z ≤ t) = 0,4', enonce: "Soit $Z\\sim\\mathcal{N}(0\\,;1)$. Détermine le réel $t>0$ tel que $P(0\\leq Z\\leq t)=0{,}4$." },
      { cle: 'retrouver la moyenne μ', enonce: "La taille d'adultes suit une loi normale d'écart-type $6$ cm, et 10 % d'entre eux mesurent plus de 185 cm. Détermine la taille moyenne $\\mu$." },
      { cle: "retrouver l'écart-type σ", enonce: "Une machine remplit des paquets de masse moyenne 500 g, selon une loi normale ; 2 % des paquets pèsent moins de 490 g. Détermine l'écart-type $\\sigma$ de la masse." },
      { cle: 'deux proportions : retrouver μ et σ', enonce: "Une variable $X$ suit une loi normale, avec $P(X\\leq40)=0{,}1587$ et $P(X\\geq80)=0{,}0228$. Détermine $\\mu$ et $\\sigma$." },
      { cle: "de part et d'autre de la moyenne", enonce: "Le temps de trajet $X$ (en minutes) d'un élève suit la loi $\\mathcal{N}(20\\,;4)$. À l'aide de la table de $\\Phi$, calcule la probabilité que le trajet dure entre 17 et 26 minutes." },
      { cle: 'intervalle centré de probabilité donnée', enonce: "La durée de vie $X$ (en heures) d'une ampoule suit la loi $\\mathcal{N}(1\\,000\\,;80)$. Détermine le réel $a>0$ tel que $P(1\\,000-a\\leq X\\leq1\\,000+a)=0{,}7$." },
    ],
    'tester-normalite': [
      { cle: '500 pains', enonce: "Une boulangerie pèse 500 pains : moyenne 402 g, médiane 401 g, mode 401 g, écart-type 6 g ; 340 pains pèsent entre 396 et 408 g, 478 entre 390 et 414 g, 499 entre 384 et 420 g. Peut-on accepter que la masse suive la loi $\\mathcal{N}(402\\,;6)$ ? Estime ensuite le nombre de pains de moins de 390 g." },
      { cle: 'une série qui ne suit pas une loi normale', enonce: "On relève l'attente de 200 clients à un guichet : moyenne 6 min, médiane 4 min, mode 2 min, écart-type 5 min. Peut-on accepter le modèle $\\mathcal{N}(6\\,;5)$ ? Justifie." },
    ],
    'binomiale-vers-normale': [
      { cle: "100 lancers d'une pièce : approcher P(X ≤ 55)", enonce: "On lance 100 fois une pièce équilibrée ; $X$ compte les « pile ». Vérifie que l'on peut approcher la loi de $X$ par une loi normale, détermine ses paramètres, puis estime $P(X\\leq55)$." },
      { cle: 'au moins 60 « pile », puis exactement 50', enonce: "On lance 100 fois une pièce équilibrée ; $X$ compte les « pile ». Estime $P(X\\geq60)$ et $P(X=50)$ par une loi normale, avec la correction de continuité." },
    ],
    'epreuves-composees-bayes': [
      { cle: 'un badge à deux épreuves indépendantes', enonce: "Pour obtenir un badge, il faut réussir deux épreuves indépendantes, de probabilités de réussite $0{,}5$ et $0{,}3$. Calcule la probabilité d'obtenir le badge en une tentative, puis le nombre minimal de tentatives indépendantes pour que la probabilité de l'obtenir au moins une fois dépasse $0{,}8$." },
      { cle: 'assurance, 3 profils de risque', enonce: "Une compagnie d'assurance classe ses clients en 3 catégories : $30\\,\\%$ à faible risque (probabilité de sinistre $0{,}10$), $45\\,\\%$ à risque moyen ($0{,}20$) et $25\\,\\%$ à haut risque ($0{,}40$). Calcule la probabilité qu'un client ait un sinistre, puis la probabilité qu'un client sinistré soit à haut risque." },
      { cle: 'formule de Bayes à 3 catégories', enonce: "Une population est partagée en trois catégories $C_1$, $C_2$, $C_3$, et $S$ est un événement de probabilité non nulle. Démontre que $P(C_j\\mid S)=\\dfrac{P(C_j)\\,P(S\\mid C_j)}{P(C_1)\\,P(S\\mid C_1)+P(C_2)\\,P(S\\mid C_2)+P(C_3)\\,P(S\\mid C_3)}$." },
      { cle: 'offre à 3 formules', enonce: "Une entreprise propose 3 formules d'abonnement : Basique à 15 € ($20\\,\\%$ des clients), Standard à 35 € ($30\\,\\%$) et Premium à 60 € (les autres clients). Calcule le prix moyen payé par un client, puis la recette attendue pour 500 clients." },
    ],
    loipoisson: [
      { cle: 'P(X = k) = P(X = k − 1) × λ/k', enonce: "Soit $X$ une variable aléatoire de Poisson de paramètre $\\lambda$. Démontre que $P(X=k)=P(X=k-1)\\times\\dfrac{\\lambda}{k}$ pour tout entier $k\\geq1$, puis que $P(X=k)\\geq P(X=k-1)$ si et seulement si $k\\leq\\lambda$." },
      { cle: 'approcher 𝓑(50 ; 0,08)', enonce: "Dans une production, $8\\,\\%$ des pièces sont défectueuses. On prélève 50 pièces ; $X$ compte les pièces défectueuses. Vérifie que l'on peut approcher la loi de $X$ par une loi de Poisson, et donne son paramètre." },
      { cle: 'au plus 1 appel, au moins 2 appels', enonce: "Un standard reçoit en moyenne 4 appels par minute ; le nombre $X$ d'appels en une minute suit la loi de Poisson de paramètre $4$. Calcule $P(X\\leq1)$, puis $P(X\\geq2)$." },
      { cle: 'ajuster λ au temps', enonce: "Un péage voit passer en moyenne 5 voitures par minute : détermine le paramètre $\\lambda$ du nombre de voitures en 15 minutes. Une usine compte en moyenne 3 pièces défectueuses pour 1 000 produites : détermine le paramètre $\\lambda$ du nombre de pièces défectueuses dans un lot de 500 pièces." },
      { cle: 'tend vers exp(−λ)', enonce: "Soit $\\lambda>0$. Démontre que $\\left(1-\\dfrac{\\lambda}{n}\\right)^n$ tend vers $e^{-\\lambda}$ quand $n$ tend vers $+\\infty$." },
      { cle: 'E(X) = λ pour une loi de Poisson', enonce: "Soit $X$ une variable aléatoire de Poisson de paramètre $\\lambda$. En admettant que $\\displaystyle\\sum_{j=0}^{+\\infty}\\dfrac{\\lambda^j}{j!}=e^{\\lambda}$, démontre que $E(X)=\\lambda$." },
      { cle: "λ inconnu, puis le seuil d'alerte", enonce: "Dans une région, la probabilité qu'aucun cas d'une maladie rare ne soit signalé un mois donné vaut $0{,}135$ ; le nombre de cas par mois suit une loi de Poisson. Détermine son paramètre, la valeur la plus probable, puis le plus petit nombre de cas $k$ tel que $P(X\\geq k)<0{,}05$." },
      { cle: "défauts d'un rouleau de tissu", enonce: "Un rouleau de 300 m de tissu a 180 petits défauts, répartis au hasard ; le nombre $X$ de défauts sur un mètre suit une loi de Poisson. Détermine $\\lambda$, puis $P(X=0)$ et $P(X\\geq2)$. Combien de mètres sans défaut attend-on sur le rouleau ?" },
    ],
  },
  // 5e (6h), « Nombres réels et suites », partie « Les nombres réels » (chantier A, 26/11/2026) — appariement PAR CLÉ
  // (badge du bloc `exemple` ou label de l'`exempleLibre`, `src/content/chapters/5e-6h/nombres-reels-suites/partie-reels.ts`).
  // Les parties « suites » et « finance » ajoutent leurs sections à côté.
  'nombres-reels-suites': {
    irrationnels: [
      { cle: '√2 n’est pas une fraction', enonce: "Démontre que $\\sqrt{2}$ est irrationnel." },
      { cle: 'pour tout nombre premier p', enonce: "Soit $p$ un nombre premier. Démontre que $\\sqrt{p}$ est irrationnel." },
      { cle: 'quatre égalités entre naturels', enonce: "Pour quels couples de naturels non nuls $(m\\,;n)$ les égalités suivantes sont-elles vérifiées : $m^2 = 7n^2$ ; $m^2 = 9n^2$ ; $m^3 = 2n^3$ ; $m^3 = 64n^3$ ? Justifie." },
      { cle: '∛7 est irrationnel', enonce: "Démontre que $\\sqrt[3]{7}$ est irrationnel. Explique pourquoi le même raisonnement ne s'applique pas à $\\sqrt[3]{64}$." },
      { cle: 'placer des nombres dans le plus petit ensemble', enonce: "Donne le plus petit ensemble ($\\mathbb{N}$, $\\mathbb{Z}$, $\\mathbb{Q}$ ou $\\mathbb{R} \\setminus \\mathbb{Q}$) qui contient chacun des nombres suivants, en justifiant : $\\sqrt{\\dfrac{9}{4}}$ ; $\\dfrac{\\sqrt{8}}{\\sqrt{2}}$ ; $\\sqrt[3]{-27}$ ; $-\\dfrac{\\sqrt{5}}{2}$ ; $3 \\cdot 10^{-6}$ ; $1 + \\sqrt{2}$." },
      { cle: 'Φ = 1 + 1/Φ', enonce: "Un rectangle d'or de longueur $L$ et de largeur $\\ell$ est semblable au rectangle obtenu en lui accolant un carré de côté $L$. Démontre que $\\Phi = \\dfrac{L}{\\ell}$ vérifie $\\Phi = 1 + \\dfrac{1}{\\Phi}$ et $\\Phi^2 - \\Phi - 1 = 0$, calcule $\\Phi$, puis démontre que $\\Phi$ est irrationnel." },
      { cle: 'calculer les réduites', enonce: "Calcule les huit premières réduites de la fraction continue de $\\Phi$, en partant de $1$ et en appliquant chaque fois $r \\mapsto 1 + \\dfrac{1}{r}$. Que reconnais-tu ? Compare-les à $\\Phi$." },
    ],
    'ecritures-decimales': [
      { cle: 'prévoir le centième chiffre', enonce: "Quel est le centième chiffre après la virgule de l'écriture décimale de $\\dfrac{2617}{7}$ ? Justifie." },
      { cle: 'repérer la période grâce aux restes', enonce: "Écris $\\dfrac{17}{70}$ en décimal en détaillant les restes successifs de la division, et donne sa période." },
      { cle: 'l’écriture décimale d’un rationnel', enonce: "Démontre que l'écriture décimale d'un rationnel $\\dfrac{m}{n}$ est limitée ou illimitée périodique, avec une période d'au plus $n - 1$ chiffres." },
      { cle: 'écriture périodique → fraction irréductible', enonce: "Écris $2{,}1\\overline{36}$ sous forme de fraction irréductible." },
      { cle: 'est celle d’un rationnel', enonce: "Démontre qu'un réel dont l'écriture décimale est limitée ou illimitée périodique est rationnel." },
      { cle: '7,0799999… = 7,08', enonce: "Démontre que $7{,}07\\overline{9} = 7{,}08$." },
      { cle: 'sans poser la division', enonce: "Sans poser la division, dis si l'écriture décimale de chaque nombre est limitée ou périodique, puis vérifie : $\\dfrac{3}{40}$ ; $\\dfrac{9}{250}$ ; $\\dfrac{7}{12}$ ; $\\dfrac{11}{24}$ ; $\\dfrac{5}{13}$." },
    ],
    axiomes: [
      { cle: 'l’ordre des quantificateurs change le sens', enonce: "Dis si chaque énoncé est vrai ou faux, et justifie : (1) $\\forall x \\in \\mathbb{R}\\ \\exists y \\in \\mathbb{R} : y > x$ ; (2) $\\exists y \\in \\mathbb{R}\\ \\forall x \\in \\mathbb{R} : y > x$." },
      { cle: 'a · 0 = 0', enonce: "Démontre, à partir des axiomes de l'addition et de la multiplication des réels, que $a \\cdot 0 = 0$ pour tout réel $a$. Cite l'axiome utilisé à chaque étape." },
      { cle: 'encadrer Φ par des intervalles emboîtés', enonce: "Les réduites $1$ ; $2$ ; $\\dfrac{3}{2}$ ; $\\dfrac{5}{3}$ ; $\\dfrac{8}{5}$ ; $\\dfrac{13}{8}$ ; $\\dfrac{21}{13}$ ; $\\dfrac{34}{21}$ sont tour à tour inférieures et supérieures au nombre d'or $\\Phi$. Écris les intervalles emboîtés qu'elles forment deux à deux, calcule leurs longueurs et explique pourquoi $\\Phi$ appartient à chacun d'eux." },
    ],
    'valeur-absolue': [
      { cle: 'distances le long d’une route', enonce: "Une boulangerie est située le long d'une route rectiligne. La maison A est à $80$ m de la boulangerie, la maison B à $25$ m. Quelles sont les distances possibles entre A et B ?" },
      { cle: '|x| ≤ y si et seulement si', enonce: "Démontre que, pour tous réels $x$ et $y$ : $|x| \\leq y \\iff -y \\leq x \\leq y$." },
      { cle: 'l’inégalité triangulaire', enonce: "Démontre que, pour tous réels $x$ et $y$ : $|x + y| \\leq |x| + |y|$." },
      { cle: 'traduire une distance en intervalle', enonce: "Écris sous forme d'intervalle ou de réunion d'intervalles l'ensemble des réels $x$ tels que : $|x - 3| \\leq 2$ ; $|2x - 5| < 3$ ; $|x + 5| > 3$." },
      { cle: 'les trois cas selon le signe de c', enonce: "Résous dans $\\mathbb{R}$ : $|x - 2| = 5$ ; $|3x + 1| = 0$ ; $|3x + 1| = -2$." },
      { cle: 'deux valeurs absolues égales', enonce: "Résous dans $\\mathbb{R}$ : $|5x + 1| = |x - 3|$." },
      { cle: 'une inéquation avec un carré', enonce: "Résous dans $\\mathbb{R}$ : $|x^2 - 4| > 2$." },
      { cle: 'comparer deux distances', enonce: "Résous dans $\\mathbb{R}$ : $|x + 6| > |x - 4|$, en interprétant chaque membre comme une distance." },
      { cle: '|x − 1| + |2x + 3|', enonce: "Écris $f(x) = |x - 1| + |2x + 3|$ sans valeur absolue." },
    ],
    'approcher-densite': [
      { cle: 'encadrer le périmètre et l’aire', enonce: "Les côtés d'un rectangle mesurent $12{,}4$ cm et $7{,}8$ cm, à $0{,}1$ cm près. Encadre son périmètre et son aire." },
      { cle: 'l’erreur se propage', enonce: "Deux longueurs $x$ et $y$ sont mesurées à $e$ près : on obtient $a$ et $b$ ($a - e > 0$, $b - e > 0$). Démontre que le périmètre $2(x + y)$ est connu à $4e$ près et l'aire $xy$ à $(a + b)\\,e + e^2$ près." },
      { cle: 'encadrer √18 à 10⁻⁴ près', enonce: "En partant d'un rectangle de dimensions $2$ et $9$, écris les encadrements successifs de $\\sqrt{18}$ donnés par l'algorithme de Héron jusqu'à pouvoir donner sa valeur approchée à $10^{-4}$ près." },
      { cle: '√A reste toujours entre', enonce: "Dans l'algorithme de Héron, $a_{n+1} = \\dfrac{1}{2}\\left(a_n + \\dfrac{A}{a_n}\\right)$ avec $A > 0$ et $a_1 > 0$. Démontre que, dès $n \\geq 2$, $\\dfrac{A}{a_n} \\leq \\sqrt{A} \\leq a_n$, et que la suite des longueurs $a_n$ diminue." },
      { cle: 'approcher √3 par une fraction', enonce: "Sachant que $0 < \\sqrt{3} - 1 < 1$, calcule $(\\sqrt{3} - 1)^2$, $(\\sqrt{3} - 1)^4$ et $(\\sqrt{3} - 1)^8$ sous la forme $u - v\\sqrt{3}$, et déduis-en une fraction proche de $\\sqrt{3}$. Estime l'erreur commise." },
      { cle: 'existe-t-il un plus petit rationnel', enonce: "Existe-t-il un plus petit rationnel dans l'intervalle $]3\\,;3{,}01]$ ? Un plus grand rationnel dans $[3\\,;3{,}01[$ ? Justifie." },
      { cle: 'entre deux rationnels, il y a un irrationnel', enonce: "Soient $a < b$ deux rationnels. Démontre que $a + \\dfrac{b - a}{\\sqrt{2}}$ est un irrationnel compris entre $a$ et $b$." },
    ],
    // Partie « Algèbre financière » (chantier C).
    interets: [
      { cle: 'valeur acquise après un an, puis après sept mois', enonce: "On place $3\\,600$ € à intérêt simple au taux annuel de $2{,}5\\,\\%$. Calcule la valeur acquise après un an, puis après sept mois." },
      { cle: 'placement du 15 mai au 22 juillet', enonce: "Un capital de $1\\,500$ € est placé à intérêt simple au taux annuel de $2{,}8\\,\\%$, du 15 mai au 22 juillet. Calcule la valeur acquise." },
      { cle: 'la suite des valeurs acquises jour après jour', enonce: "Un capital de $1\\,500$ € est placé à intérêt simple au taux annuel de $2{,}8\\,\\%$. Montre que les valeurs acquises jour après jour forment une suite arithmétique, donne son premier terme, sa raison et son terme général, puis calcule la valeur acquise au bout de $68$ jours." },
      { cle: 'retrouver la durée, le taux ou le capital', enonce: "À intérêt simple : a) $1\\,800$ € placés à $2{,}4\\,\\%$ ont rapporté $25{,}20$ € ; pendant combien de mois ? b) $3\\,000$ € empruntés sont remboursés $3\\,045$ € quatre mois plus tard ; quel est le taux annuel ? c) Un placement de huit mois à $2{,}1\\,\\%$ a rapporté $42$ € ; quel capital avait été placé ?" },
      { cle: 'la valeur acquise à intérêts composés vaut', enonce: "Démontre qu'un capital $C_0$ placé à intérêts composés au taux $i$ par période a, après $n$ périodes, la valeur acquise $C_n = C_0(1+i)^n$." },
      { cle: 'valeur acquise au bout de quatre ans', enonce: "On place $15\\,000$ € à intérêts composés au taux annuel de $2{,}5\\,\\%$ pendant quatre ans. Calcule la valeur acquise au terme du placement." },
      { cle: 'capitalisation semestrielle', enonce: "Un capital de $25\\,000$ € est placé pendant cinq ans au taux semestriel de $1{,}25\\,\\%$, les intérêts étant capitalisés chaque semestre. Calcule la valeur acquise." },
      { cle: 'valeur actuelle d’un capital futur', enonce: "Quel montant faut-il placer aujourd'hui, à intérêts composés au taux annuel de $2{,}5\\,\\%$, pour disposer de $30\\,000$ € dans quinze ans ?" },
      { cle: 'retrouver le taux', enonce: "Un capital de $4\\,000$ € placé à intérêts composés est devenu $4\\,370$ € en trois ans. Calcule le taux annuel du placement." },
      { cle: 'en combien d’années un capital double-t-il ?', enonce: "On place $1\\,000$ € à intérêts composés au taux annuel de $3\\,\\%$. Au bout de combien d'années le capital aura-t-il doublé ?" },
      { cle: 'deux ans et un trimestre', enonce: "Un capital de $2\\,000$ € est placé au taux annuel de $3\\,\\%$ pendant deux ans et un trimestre, avec la convention des banques pour une durée non entière. Calcule l'intérêt produit." },
      { cle: 'sur une fraction d’année, l’intérêt simple rapporte plus', enonce: "Soit un taux annuel $i > 0$ et un entier $k \\geq 2$. Démontre que $1 + \\dfrac{i}{k} > (1+i)^{\\frac{1}{k}}$ : sur $\\frac{1}{k}$ d'année, l'intérêt simple rapporte plus que l'intérêt composé." },
    ],
    'taux-equivalents': [
      { cle: 'les relations entre taux équivalents', enonce: "Démontre que des taux équivalents annuel, semestriel, trimestriel et mensuel vérifient $(1+i_{\\text{semestriel}})^2 = (1+i_{\\text{trimestriel}})^4 = (1+i_{\\text{mensuel}})^{12} = 1+i_{\\text{annuel}}$." },
      { cle: 'comparer trois offres de placement', enonce: "Pour placer $1\\,000$ € pendant un an, on te propose, à intérêts composés : A, $0{,}6\\,\\%$ par trimestre ; B, $0{,}19\\,\\%$ par mois ; C, $2{,}4\\,\\%$ par an. Quelle offre est la plus intéressante ? Justifie." },
      { cle: 'taux semestriel équivalent à 6 % par an', enonce: "Calcule le taux semestriel équivalent au taux annuel de $6\\,\\%$." },
      { cle: 'taux réel d’un taux mensuel', enonce: "Calcule le taux réel correspondant à un taux mensuel de $0{,}25\\,\\%$." },
      { cle: 'montant remboursé et taux réel d’un bon de caisse', enonce: "Un bon de caisse de $500$ € est placé cinq ans au taux annuel de $2{,}1\\,\\%$, intérêts capitalisés chaque année. Au terme, la banque retient un précompte de $30\\,\\%$ sur le total des intérêts. Calcule le montant remboursé et le taux réel net du placement." },
      { cle: 'dépréciation mensuelle, dépréciation annuelle', enonce: "Une voiture perd $2{,}4\\,\\%$ de sa valeur chaque mois. Quel pourcentage de sa valeur perd-elle en un an ?" },
      { cle: 'un glacier qui fond', enonce: "a) Un glacier perd $3\\,\\%$ de son volume chaque année : quel pourcentage de son volume perd-il en dix ans ? b) Un autre glacier a perdu $13\\,\\%$ de son volume en dix ans : quelle est sa perte annuelle moyenne, si elle est la même chaque année ?" },
    ],
    annuites: [
      { cle: 'cinq versements de 1 200 €', enonce: "On dépose $1\\,200$ € sur un compte d'épargne chaque 1er janvier, de 2027 à 2031, au taux annuel de $3\\,\\%$ (intérêts capitalisés). Calcule le montant disponible le 1er janvier 2031, juste après le cinquième versement, en capitalisant chaque versement." },
      { cle: 'la valeur acquise de n annuités constantes', enonce: "Démontre que la valeur acquise par $n$ versements de montant $a$, au taux $i$ par période, au moment du dernier versement, vaut $V_n = a\\cdot\\dfrac{(1+i)^n - 1}{i}$." },
      { cle: 'quinze versements de 900 €', enonce: "On verse $900$ € par an pendant quinze ans sur un compte rémunéré à $3{,}2\\,\\%$ par an (intérêts capitalisés). Calcule la valeur acquise au moment du dernier versement et les intérêts gagnés." },
      { cle: 'retrouver le montant des versements', enonce: "On veut disposer de $10\\,000$ € un an après le dernier de dix versements annuels égaux, au taux annuel de $2{,}5\\,\\%$. Quel montant faut-il verser chaque année ?" },
      { cle: 'quel budget pour des travaux ?', enonce: "Un couple peut rembourser $2\\,000$ € par an pendant quatre ans, au taux annuel de $4\\,\\%$, le premier remboursement ayant lieu un an après l'emprunt. Quel montant peut-il emprunter ?" },
      { cle: 'la valeur actuelle de n annuités constantes', enonce: "Démontre que la valeur actuelle de $n$ versements de montant $a$, au taux $i$ par période, une période avant le premier versement, vaut $V_0 = V_n(1+i)^{-n} = a\\cdot\\dfrac{1-(1+i)^{-n}}{i}$." },
      { cle: 'versements réguliers ou placement unique ?', enonce: "Le premier de deux amis verse $90$ € au début de chaque mois pendant dix ans sur un compte rémunéré à $2{,}3\\,\\%$ par an (intérêts composés) ; le second place aujourd'hui une seule somme, aux mêmes conditions, pour disposer du même capital dans dix ans. Quel montant le second doit-il placer, et de quel capital disposeront-ils ?" },
    ],
    credit: [
      { cle: 'la formule de la mensualité', enonce: "Un capital $C$ est emprunté et remboursé par $n$ mensualités égales $m$, la première un mois après l'emprunt, au taux mensuel $i$ équivalent au TAEG. Démontre que $m = \\dfrac{C\\cdot i}{1-(1+i)^{-n}}$." },
      { cle: 'mensualité et coût d’un prêt de 10 000 €', enonce: "Un prêt de $10\\,000$ €, accordé au TAEG de $6{,}4\\,\\%$, est remboursé en $12$ mensualités. Calcule la mensualité et le coût du crédit." },
      { cle: 'un scooter financé en 24 mensualités', enonce: "Un scooter de $1\\,740$ € est financé, sans acompte, par $24$ mensualités de $75$ €. Calcule le coût du financement, vérifie que le taux mensuel vaut environ $0{,}273\\,\\%$, puis déduis-en le TAEG." },
      { cle: 'les premières lignes du tableau du scooter', enonce: "Un financement de $1\\,740$ € est remboursé par $24$ mensualités de $75$ € au taux mensuel de $0{,}273\\,\\%$. Complète les trois premières lignes du tableau d'amortissement (intérêts, amortissement, capital restant dû)." },
      { cle: 'un prêt à amortissement constant', enonce: "Un prêt de $12\\,000$ € est remboursé en $60$ mois : chaque mois, la même part du capital, plus un intérêt de $0{,}4\\,\\%$ sur le capital restant dû. Quelles suites forment l'amortissement, le capital restant dû, les intérêts et les mensualités ? Calcule le total des intérêts et compare-le à celui de $60$ mensualités constantes au même taux." },
    ],
    // Partie « Les suites » (chantier B).
    'definir-suite': [
      { cle: 'calculer des termes d’une suite explicite', enonce: "La suite $(u_n)$ est définie par $u_n = \\dfrac{n}{n+1}$. Calcule $u_1$, $u_2$, $u_3$ et $u_{10}$, puis exprime $u_{n+1}$ en fonction de $n$." },
      { cle: 'conjecturer une formule explicite à partir d’une récurrence', enonce: "La suite $(u_n)$ est définie par $u_1 = 2$ et $u_{n+1} = \\dfrac{u_n}{1+u_n}$. Calcule ses quatre premiers termes, propose une formule explicite de $u_n$, puis contrôle-la sur $u_5$." },
      { cle: 'compter les points d’une suite figurée', enonce: "On construit des carrés creux de points : la figure $n$ est le bord d'un carré de $n+1$ points de côté. On note $p_n$ le nombre de points de la figure $n$. Calcule $p_1$ à $p_4$, écris une relation entre $p_{n+1}$ et $p_n$, puis une formule explicite de $p_n$, et calcule $p_{100}$." },
      { cle: 'des mesures arrondies : raison environ 0,78', enonce: "Un faisceau de rayons X d'intensité $2{,}40$ unités traverse des plaques d'un même matériau. Après $1$, $2$, $3$ et $4$ cm de matériau, on mesure, arrondies au centième, les intensités $1{,}87$ ; $1{,}46$ ; $1{,}14$ ; $0{,}89$. Ces mesures sont-elles compatibles avec une suite arithmétique ? avec une suite géométrique ? Si oui, donne une valeur approchée de la raison." },
      { cle: 'Démonstration — l’écart au point fixe est multiplié par a à chaque pas', enonce: "Soit la suite récurrente $u_{n+1} = a\\,u_n + b$, avec $a \\neq 1$, et son point fixe $L = \\dfrac{b}{1-a}$. Démontre que l'écart $v_n = u_n - L$ vérifie $v_{n+1} = a\\,v_n$, puis déduis-en une formule explicite de $u_n$." },
      { cle: 'dilution répétée dans un aquarium', enonce: "La concentration d'un produit dans un aquarium (en mg/L) suit la récurrence $u_{n+1} = 0{,}7\\,u_n + 3$, avec $u_1 = 1$. Calcule le point fixe de la récurrence, les trois premiers termes, puis écris $u_n$ en fonction de $n$ et calcule $u_{10}$." },
      { cle: 'une suite constante que la calculatrice fait exploser', enonce: "On considère la suite définie par $u_1 = \\dfrac{1}{7}$ et $u_{n+1} = 29\\,u_n - 4$. Montre que tous ses termes valent $\\dfrac{1}{7}$. Calcule ensuite $u_2$ à $u_7$ en partant de la valeur arrondie $u_1 = 0{,}142\\,857$, et explique les résultats obtenus." },
    ],
    'suites-arithmetiques': [
      { cle: 'Démonstration — les trois formules d’une suite arithmétique', enonce: "Soit $(u_n)$ une suite arithmétique de raison $r$. Démontre que $u_n = u_1 + (n-1)r$, que $u_m - u_n = (m-n)r$, puis que chaque terme, sauf le premier, est la moyenne arithmétique de ses deux voisins." },
      { cle: 'deux termes connus : retrouver la raison et le premier terme', enonce: "Dans une suite arithmétique, $u_7 = 25$ et $u_{12} = 45$. Calcule la raison, le premier terme et $u_{15}$." },
      { cle: 'quatre termes consécutifs dont on connaît la somme', enonce: "La somme de quatre termes consécutifs d'une suite arithmétique vaut $35$, et le quatrième vaut quatre fois le premier. Quels sont ces quatre nombres ?" },
      { cle: 'Démonstration — la double échelle, pour la somme des n premiers termes', enonce: "Démontre que la somme des $n$ premiers termes d'une suite arithmétique vaut $S_n = \\dfrac{n(u_1+u_n)}{2}$, puis exprime-la en fonction de $u_1$, $r$ et $n$." },
      { cle: 'somme des 12 premiers termes', enonce: "Calcule la somme des $12$ premiers termes de la suite arithmétique de premier terme $u_1 = -4$ et de raison $r = 3$." },
      { cle: 'les échelons d’une échelle', enonce: "Une échelle de cueillette a $8$ échelons dont la longueur décroît régulièrement, de $55$ cm à la base jusqu'à $20$ cm pour l'échelon du haut. Détermine la longueur des échelons intermédiaires, puis la longueur totale de bois nécessaire pour les $8$ échelons." },
      { cle: 'les économies de Vincent', enonce: "En janvier 2010, Vincent économise $12{,}50$ € ; chaque mois, il économise $1{,}20$ € de plus que le mois précédent. Combien économise-t-il en décembre 2011 ? Combien a-t-il économisé en tout de janvier 2010 à décembre 2011 ?" },
      { cle: 'calculer une somme écrite avec Σ', enonce: "Calcule $\\sum\\limits_{i=1}^{12} (1 - 2i)$." },
      { cle: 'une somme avec Σ en fonction de n', enonce: "Exprime $\\sum\\limits_{i=1}^{n} (3i - 2)$ en fonction de $n$." },
    ],
    'suites-geometriques': [
      { cle: 'Démonstration — terme général et rapport de deux termes d’une suite géométrique', enonce: "Soit $(u_n)$ une suite géométrique de raison $q$. Démontre que $u_n = u_1\\,q^{n-1}$, que $\\dfrac{u_m}{u_n} = q^{m-n}$, puis que trois termes consécutifs vérifient $u_n^2 = u_{n-1}\\,u_{n+1}$." },
      { cle: 'retrouver q à partir de u₂ et u₅', enonce: "Dans une suite géométrique, $u_2 = 392$ et $u_5 = 49$. Calcule la raison, le premier terme et $u_{10}$." },
      { cle: 'insérer cinq termes entre 2 et 31 250', enonce: "Insère cinq nombres entre $2$ et $31\\,250$ pour obtenir sept termes consécutifs d'une suite géométrique. Donne toutes les solutions." },
      { cle: 'Démonstration — la somme des n premiers termes par S − qS', enonce: "Démontre que la somme des $n$ premiers termes d'une suite géométrique de raison $q \\neq 1$ vaut $S_n = u_1\\,\\dfrac{1-q^n}{1-q}$. Que vaut cette somme si $q = 1$ ?" },
      { cle: 'le coût d’un forage', enonce: "Une entreprise de forage fait payer $100$ unités monétaires (UM) le premier mètre ; chaque mètre supplémentaire coûte $4\\,\\%$ de plus que le précédent. Calcule le coût d'un forage de $25$ m, puis la profondeur maximale possible avec un budget de $6\\,000$ UM." },
      { cle: 'la légende de l’échiquier', enonce: "Un grain de blé est posé sur la première case d'un échiquier, deux sur la deuxième, quatre sur la troisième, et ainsi de suite en doublant à chaque case, jusqu'à la 64ᵉ case. Combien de grains cela représente-t-il ? Donne la valeur exacte, puis une valeur approchée en notation scientifique." },
      { cle: '35 ; m ; 875 : arithmétique ou géométrique', enonce: "Détermine $m$ pour que $35$ ; $m$ ; $875$ soient trois termes consécutifs d'une suite arithmétique, puis d'une suite géométrique." },
      { cle: 'quatre termes consécutifs dont on connaît le produit', enonce: "Le produit de quatre termes consécutifs d'une suite géométrique vaut $256$, et le quatrième vaut quatre fois le premier. Quels sont ces quatre nombres ?" },
      { cle: 'les prévisions de Malthus', enonce: "En 1800, l'Angleterre compte $8$ millions d'habitants. On suppose que sa population augmente de $2\\,\\%$ par an, et que son agriculture, qui nourrit $10$ millions de personnes en 1800, permet d'en nourrir $500\\,000$ de plus chaque année. Calcule la population et le nombre de personnes que l'agriculture peut nourrir en 1900, puis détermine l'année à partir de laquelle l'agriculture ne suffit plus." },
    ],
    'limite-suite': [
      { cle: 'trouver le rang m pour un ε donné : forme rationnelle', enonce: "On considère la suite $u_n = \\dfrac{2n+3}{n+1}$. Détermine un rang $m$ au-delà duquel $|u_n - 2| < 10^{-3}$, puis montre qu'un tel rang existe pour tout $\\varepsilon > 0$." },
      { cle: 'trouver le rang m avec la table de la calculatrice', enonce: "On considère la suite $u_n = 3 + 5 \\times 0{,}8^n$. À partir de quel rang a-t-on $|u_n - 3| < 0{,}01$ ?" },
      { cle: 'Démonstration — une suite arithmétique de raison r > 0 tend vers +∞', enonce: "À partir de la définition de la limite, démontre qu'une suite arithmétique de raison $r > 0$ tend vers $+\\infty$." },
      { cle: 'Démonstration — qⁿ tend vers +∞ si q > 1', enonce: "Démontre que $(1+h)^n \\geq 1 + nh$ pour tout réel $h > 0$, puis que $\\lim\\limits_{n\\to+\\infty} q^n = +\\infty$ si $q > 1$." },
      { cle: 'Démonstration — qⁿ tend vers 0 si 0 < |q| < 1', enonce: "Démontre que $\\lim\\limits_{n\\to+\\infty} q^n = 0$ si $0 < |q| < 1$." },
      { cle: 'Démonstration — si q ≤ −1, la suite géométrique n’a pas de limite', enonce: "Démontre qu'une suite géométrique de raison $q \\leq -1$ n'a pas de limite." },
      { cle: 'limite d’un quotient de polynômes : degrés égaux', enonce: "Calcule $\\lim\\limits_{n\\to+\\infty} \\dfrac{3n - 1}{2n + 5}$." },
      { cle: 'Démonstration — la récurrence des rapports de Fibonacci et leur limite', enonce: "La suite de Fibonacci est définie par $F_1 = F_2 = 1$ et $F_{n+2} = F_{n+1} + F_n$. On pose $v_n = \\dfrac{F_{n+1}}{F_n}$. Démontre que $v_{n+1} = 1 + \\dfrac{1}{v_n}$, puis que, si la suite $(v_n)$ converge, sa limite est $\\Phi = \\dfrac{1+\\sqrt{5}}{2}$." },
      { cle: 'deux rapports consécutifs à moins de 10⁻⁴', enonce: "On note $v_n = \\dfrac{F_{n+1}}{F_n}$ le rapport de deux nombres de Fibonacci consécutifs. Détermine un rang à partir duquel $|v_{n+1} - v_n| < 10^{-4}$." },
      { cle: 'les puissances du nombre d’or', enonce: "Sachant que $\\Phi^2 = \\Phi + 1$, écris $\\Phi^3$, $\\Phi^4$, $\\Phi^5$ et $\\Phi^6$ sous la forme $a\\Phi + b$, avec $a$ et $b$ entiers. Que remarques-tu ?" },
    ],
    'sommes-infinies': [
      { cle: 'un carré coupé en deux, puis encore en deux', enonce: "On colorie la moitié d'un carré d'aire $1$, puis la moitié de la surface restante, et ainsi de suite indéfiniment. Exprime la somme $S_n$ des aires coloriées après $n$ étapes, puis calcule la somme de toutes les aires coloriées." },
      { cle: 'Démonstration — la somme de tous les termes d’une suite géométrique', enonce: "Démontre que, si $0 < |q| < 1$, la somme de tous les termes d'une suite géométrique de premier terme $u_1$ et de raison $q$ vaut $\\dfrac{u_1}{1-q}$." },
      { cle: 'somme infinie d’une suite géométrique', enonce: "Calcule $6 + 2 + \\dfrac{2}{3} + \\dfrac{2}{9} + \\ldots$, après avoir justifié que cette somme existe." },
      { cle: '0,999… = 1 et 7,0799… = 7,08', enonce: "Écris $0{,}999\\ldots$ et $7{,}079\\,99\\ldots$ (une infinité de $9$) à l'aide d'une somme infinie, puis calcule ces deux nombres." },
      { cle: 'la balle qui rebondit', enonce: "Une balle est lâchée d'une hauteur de $2$ m. Chaque fois qu'elle touche le sol, elle remonte à $75\\,\\%$ de sa hauteur précédente. Quelle hauteur atteint-elle après le troisième rebond ? Après combien de rebonds remonte-t-elle à moins de $15$ cm ? Quelle distance parcourt-elle en tout ?" },
      { cle: 'les vagues', enonce: "Sur un segment $[AB]$ de longueur $2$, on trace la courbe $C_1$ formée de deux demi-cercles de diamètre $1$, puis $C_2$ formée de quatre demi-cercles de diamètre $\\dfrac{1}{2}$, et ainsi de suite, chaque courbe ayant deux fois plus de demi-cercles, deux fois plus petits. Calcule la longueur de chaque courbe, puis la somme des aires des surfaces comprises entre chaque courbe et le segment $[AB]$." },
      { cle: 'un pieu enfoncé par coups successifs', enonce: "Au premier coup, un pieu s'enfonce de $2$ m dans le sol ; à chaque coup suivant, il s'enfonce de $20\\,\\%$ de moins qu'au coup précédent. Exprime la profondeur atteinte après $n$ coups. Cette profondeur est-elle limitée ?" },
      { cle: 'Démonstration — la série harmonique tend vers +∞', enonce: "Démontre que les sommes partielles de la série harmonique $1 + \\dfrac{1}{2} + \\dfrac{1}{3} + \\ldots$ tendent vers $+\\infty$, en groupant les termes en paquets qui finissent chacun à une puissance de $2$." },
      { cle: 'le flocon de von Koch', enonce: "On part d'un triangle équilatéral de côté $1$ ; à chaque étape, on partage chaque côté en trois, on construit un triangle équilatéral extérieur sur le segment du milieu et on efface ce segment. Exprime le périmètre du $n$-ième polygone et l'aire ajoutée à chaque étape, puis détermine les limites du périmètre et de l'aire." },
      { cle: 'le triangle de Sierpinski', enonce: "On part d'un triangle équilatéral de côté $10$ cm ; à chaque étape, dans chaque triangle restant, on joint les milieux des côtés et on retire le triangle central. Après $n$ étapes, exprime le nombre de triangles, leur aire totale et leur périmètre total, puis détermine les limites de ces grandeurs." },
      { cle: 'le carré tournant : l’aire ne tend pas vers 0', enonce: "On part d'un carré de $10$ cm de côté. On trace à l'intérieur un carré dont chaque sommet est sur un côté du premier, à $1$ cm d'un sommet, puis on recommence indéfiniment. Exprime le côté $c_{n+1}$ en fonction de $c_n$. La suite des aires tend-elle vers $0$ ? Justifie." },
    ],
  },
  // Appariement PAR CLÉ — la clé est le badge (ou le label) du bloc d'exemple du chapitre 5e (6h) « Continuité »
  // (`src/content/chapters/5e-6h/continuite/partie-*.ts`). Énoncés écrits par le chantier COURS (06/12/2026).
  'continuite': {
    'continuite-reel': [
      { cle: 'lire les limites du tarif de parking', enonce: "Un parking coûte : gratuit le premier quart d'heure, $1{,}50$ € jusqu'à $1$ h, $3$ € jusqu'à $2$ h, $4{,}20$ € jusqu'à $3$ h, $4{,}70$ € jusqu'à $4$ h et $5{,}20$ € jusqu'à $5$ h. On note $P(t)$ le prix pour une durée $t$ (en heures). Détermine les limites à gauche et à droite de $P$ en $t = 2$, en $t = 4$ et en $t = 4{,}3$, puis dis en lesquels de ces réels $P$ est continue." },
      { cle: 'cinq fonctions en 2 : continues ou non ?', enonce: "Les fonctions suivantes sont-elles continues en $2$ ? $f_1(x) = x^2$ si $x \\neq 2$ et $f_1(2) = 1$ ; $f_2(x) = \\sin\\dfrac{1}{x-2}$ si $x \\neq 2$ et $f_2(2) = 0$ ; $f_3(x) = \\dfrac{\\sin(x-2)}{x-2}$ si $x \\neq 2$ et $f_3(2) = 1$ ; $f_4(x) = 2x - 3$ si $x < 2$ et $3x + 1$ si $x \\geq 2$ ; $f_5(x) = x + 1$ si $x \\leq 2$ et $x - 2$ si $x > 2$. Justifie chaque réponse." },
      { cle: 'trois fonctions par morceaux en 0', enonce: "Les fonctions suivantes sont-elles continues en $0$ ? a) $f(x) = 2x + 3$ si $x < 0$, $f(x) = x^2$ si $x \\geq 0$ ; b) $f(x) = 5x - 3$ si $x < 0$, $f(x) = 4x^2 - 3$ si $x \\geq 0$ ; c) $f(0) = 4$ et $f(x) = 3(x^2 + 4)$ si $x \\neq 0$. Justifie chaque réponse." },
      { cle: 'deux valeurs du paramètre qui recollent les morceaux', enonce: "Détermine la ou les valeurs du paramètre $a$ pour lesquelles la fonction $f(x) = (ax)^2 - a$ si $x \\leq 2$, $f(x) = ax + 4$ si $x > 2$, est continue." },
      { cle: 'une seule valeur : un sinus divisé par x', enonce: "Détermine la ou les valeurs du paramètre $a$ pour lesquelles la fonction $f(x) = ax^2 - a$ si $x \\leq 0$, $f(x) = \\dfrac{(ax + 3)\\sin x}{x}$ si $x > 0$, est continue." },
    ],
    'critere-epsilon-delta': [
      { cle: 'démontrer que 2x + 3 est continue en 4', enonce: "À l'aide du critère de continuité, démontre que la fonction $f(x) = 2x + 3$ est continue en $4$." },
      { cle: 'Démonstration — 4x − 1 est continue en 3', enonce: "À l'aide du critère de continuité, démontre que la fonction $f(x) = 4x - 1$ est continue en $3$." },
      { cle: 'Démonstration — x² est continue en 2', enonce: "À l'aide du critère de continuité, démontre que la fonction $f(x) = x^2$ est continue en $2$." },
      { cle: 'Démonstration — x et les fonctions constantes sont continues en tout réel', enonce: "À l'aide du critère de continuité, démontre que la fonction $f(x) = x$ et toute fonction constante définie sur $\\mathbb{R}$ sont continues en tout réel $a$." },
      { cle: 'quand aucun δ ne convient : un saut', enonce: "À l'aide du critère de continuité, démontre que la fonction $f(x) = 2x - 3$ si $x < 2$, $f(x) = 3x + 1$ si $x \\geq 2$, n'est pas continue en $2$." },
      { cle: 'Démonstration — la somme de deux fonctions continues en a (facultatif)', enonce: "Démontre que la somme de deux fonctions continues en un réel $a$ est continue en $a$." },
      { cle: 'Démonstration — le produit de deux fonctions continues (facultatif)', enonce: "Démontre que le produit de deux fonctions partout continues est une fonction partout continue." },
      { cle: 'Démonstration — le quotient de deux fonctions continues (facultatif)', enonce: "Démontre que le quotient de deux fonctions partout continues est une fonction partout continue." },
      { cle: 'Démonstration — deux définitions de la limite, deux continuités ? (facultatif)', enonce: "Certains livres définissent la limite avec $0 < |x - a| < \\delta$ et demandent que $a$ adhère au domaine privé de $a$ (définition A). La définition « $f$ est continue en $a$ si $a \\in \\mathrm{dom}\\, f$ et $\\lim\\limits_{x \\to a} f(x) = f(a)$ » garde-t-elle le même sens avec cette définition de la limite ? Si oui, démontre-le ; sinon, donne un contre-exemple." },
    ],
    'continuite-intervalle': [
      { cle: 'Démonstration — la composée de deux fonctions continues est continue', enonce: "Démontre que si $f$ est continue en $a$ et $g$ continue en $f(a)$, alors $g \\circ f$ est continue en $a$." },
      { cle: 'Démonstration — les polynômes et les fonctions rationnelles sont partout continus', enonce: "Démontre que toute fonction puissance $x \\mapsto x^n$ ($n \\in \\mathbb{N}_0$), toute fonction polynôme et toute fonction rationnelle sont partout continues." },
      { cle: 'pourquoi cette fonction est partout continue', enonce: "Justifie que la fonction $f(x) = \\dfrac{x^3 + x + \\sqrt{1 - x^2}}{\\sin x}$ est partout continue, et donne son domaine." },
      { cle: 'une forme 0 ⁄ 0 qui recolle : le binôme conjugué', enonce: "Soit $f(-1) = 3$ et $f(x) = \\dfrac{4 - \\sqrt{-4x + 12}}{\\sqrt{8 - x} - \\sqrt{-2x + 7}}$ si $x \\neq -1$. Détermine le domaine de continuité de $f$." },
      { cle: 'une forme 0 ⁄ 0 qui ne recolle pas', enonce: "Soit $f(2) = 4$ et $f(x) = \\dfrac{\\sqrt{4 - x} - \\sqrt{x}}{x - 2}$ si $x \\neq 2$. Détermine le domaine de continuité de $f$." },
    ],
    'partie-entiere': [
      { cle: 'trois parties entières, dont un nombre négatif', enonce: "Calcule $E(5{,}432)$, $E(-7{,}637)$ et $E(\\pi)$, où $E$ désigne la fonction partie entière." },
      { cle: 'résoudre une équation avec une partie entière', enonce: "Résous l'équation $E(2x - 1) = 3$, où $E$ désigne la fonction partie entière." },
      { cle: 'où la partie entière est-elle continue ?', enonce: "Détermine le domaine de continuité de la fonction partie entière $E$. Justifie." },
      { cle: 'la partie décimale D(x) = x − E(x)', enonce: "Soit $D(x) = x - E(x)$, où $E$ désigne la fonction partie entière. Détermine les valeurs prises par $D$, puis son domaine de continuité." },
    ],
    'valeurs-intermediaires': [
      { cle: 'un zéro positif et un zéro négatif', enonce: "Soit $h(x) = 4x^6 + 5x^4 + 3x^2 - 3$. Montre que $h$ a au moins un zéro positif et un zéro négatif, puis que $5$ est l'image d'au moins un nombre positif et d'au moins un nombre négatif." },
      { cle: 'deux graphiques qui se coupent', enonce: "Soient $f(x) = 4x^7 + 3x^6 + 5x + 1$ et $g(x) = 2x^4 - x^3 + 2x - 1$. Montre que leurs graphiques ont au moins un point d'intersection d'abscisse strictement comprise entre $-1$ et $1$." },
      { cle: "Démonstration — une fonction continue qui ne s'annule pas garde son signe", enonce: "Démontre que si $f$ est continue sur $[a\\,;b]$ et si $f(x) \\neq 0$ pour tout $x \\in [a\\,;b]$, alors $f$ est de signe constant sur $\\left]a\\,;b\\right[$." },
      { cle: 'Démonstration — deux fonctions dont la différence change de signe se croisent', enonce: "Démontre que si $f$ et $g$ sont continues sur $[a\\,;b]$ et si $g(a) - f(a)$ et $g(b) - f(b)$ sont de signes contraires, alors il existe un réel $c$ compris entre $a$ et $b$ tel que $f(c) = g(c)$." },
      { cle: 'encadrer un zéro de x⁵ + x³ + 1 au dix-millième', enonce: "Soit $f(x) = x^5 + x^3 + 1$. Montre que $f$ a un zéro dans $\\left]-1\\,;0\\right[$, puis détermine une valeur approchée de ce zéro à un dix-millième près par dichotomie." },
    ],
  },
  // Appariement PAR CLÉ (build strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est le badge (ou le label) du bloc
  // d'exemple du chapitre 5e (6h) « Dérivées et applications » (`src/content/chapters/5e-6h/derivees-et-applications/
  // partie-*.ts`). Blocs copiés de la 5e (4h) : mêmes énoncés que 'derivees-applications' (même badge, ids de sections
  // 6h) ; exemples nouveaux du manuel 6h : énoncés écrits par les chantiers R1, R2, R3 (07/12/2026).
  'derivees-et-applications': {
    // Chantier R1 (points 1–5) : énoncés des exemples copiés de la 5e (4h) repris de 'derivees-applications' (même
    // badge ⁄ label), puis ceux des exemples nouveaux (manuel 6h).
    'nombre-derive': [
      { cle: 'une épidémie', enonce: "Pendant une épidémie, le nombre de malades vaut $N(t) = 24t^2 - t^3 + 50$, où $t$ compte les jours. Calcule la variation de $N$ et son taux moyen sur $[0\\,;3]$, $[3\\,;6]$, $[6\\,;9]$, $[9\\,;12]$, puis sur $[0\\,;12]$ et sur $[12\\,;18]$. Interprète la différence entre variation et taux moyen." },
      { cle: 'accroissements négatifs', enonce: "Soit $f(x) = x^2 + 5x - 8$. La variable $x$ passe de $2$ à $1{,}6$. Calcule $\\Delta x$, $\\Delta y$ et le taux moyen $\\dfrac{\\Delta y}{\\Delta x}$, puis interprète son signe sur le graphique." },
      { cle: 'sur une fonction quadratique', enonce: "Soit $f(x) = x^2 - 3$. Calcule $f'(2)$ par la définition : $f(2)$, puis $f(2+h)$ développé, le taux d'accroissement simplifié, et enfin sa limite quand $h \\to 0$." },
      { cle: 'au bout d\'un ressort', enonce: "La position d'une masse accrochée à un ressort vaut $E(t) = \\sin(1{,}21\\,t)$ ($E$ en cm, $t$ en secondes, angle en radians). Calcule sa vitesse moyenne entre $1$ et $1 + h$ pour $h = 0{,}1$, $0{,}01$, $0{,}001$ et pour les valeurs opposées, puis estime sa vitesse instantanée à l'instant $t = 1$." },
      { cle: 'sur une fonction rationnelle', enonce: "Soit $f(x) = \\dfrac{2x+1}{x-1}$. Calcule $f'(2)$ par la définition, en simplifiant le taux d'accroissement par $h$ avant de passer à la limite." },
      { cle: 'avec une racine (expression conjuguée)', enonce: "Soit $f(x) = \\sqrt{x+5}$. Calcule $f'(4)$ par la définition du nombre dérivé." },
      { cle: 'quand le nombre dérivé n\'existe pas', enonce: "Soit $f(x) = \\sqrt{2x+6}$, définie pour $x \\geq -3$. Étudie, par la définition, l'existence de $f'(-3)$, puis calcule $f'(5)$." },
    ],
    'equation-tangente': [
      { cle: 'tangente en un point donné', enonce: "Soit $f(x) = x^2 - 2x + 1$. Détermine l'équation de la tangente à la courbe de $f$ au point d'abscisse $3$." },
      { cle: 'puis la tracer avec sa pente', enonce: "Soit $f(x) = x^3 - 2x + 1$. Détermine l'équation de la tangente à la courbe de $f$ au point d'abscisse $1{,}5$, puis explique comment la tracer à l'aide de sa pente." },
      { cle: 'aucune tangente horizontale', enonce: "Soit $f(x) = x^3 - 3x^2 + 6x$. La courbe de $f$ admet-elle des tangentes horizontales ? Justifie." },
      { cle: 'sur une tangente tracée', enonce: "La courbe d'une fonction $f$ passe par le point $A(1\\,;2)$ ; sa tangente en A passe aussi par le point $B(3\\,;1)$. Donne $f(1)$ et $f'(1)$, puis l'équation de la tangente en A." },
      { cle: 'double tangence', enonce: "Soit $f(x) = x^4 - 2x^2 + 2x + 1$. Détermine la tangente à la courbe de $f$ au point d'abscisse $1$, puis montre que cette droite est aussi tangente à la courbe en un second point, que tu détermineras." },
      { cle: 'a est racine double de f(x) − t(x)', enonce: "Soit $f$ une fonction polynomiale et $t(x) = f(a) + f'(a)(x-a)$ sa tangente au point d'abscisse $a$. Démontre que $f(x) - t(x)$ est divisible par $(x-a)^2$." },
    ],
    'fonction-derivee-usuelles': [
      { cle: 'obtenue directement par la définition', enonce: "Soit $f(x) = 2x^2 - 3x$. Détermine $f'(x)$ à partir de la définition, comme limite du taux d'accroissement $\\dfrac{f(x+h)-f(x)}{h}$." },
      { cle: 'toutes les pentes', enonce: "Soit $f(x) = -2x^2 + 3x$. Détermine $f'(x)$ par la définition, puis la pente de la tangente à la courbe de $f$ aux points d'abscisses $1$, $2$, $-1$ et $\\dfrac{3}{4}$. Que se passe-t-il en $\\dfrac{3}{4}$ ?" },
      { cle: 'puis k, x, kx', enonce: "Démontre, à partir de la définition du nombre dérivé, que $(x^2)' = 2x$, que $(k)' = 0$, $(x)' = 1$ et $(kx)' = k$, puis que $(x^n)' = n\\,x^{n-1}$ pour tout entier $n \\geq 2$, à l'aide de la factorisation de $a^n - b^n$." },
      { cle: 'Démonstration — 1⁄x et √x', enonce: "Démontre, à partir de la définition du nombre dérivé, que pour $f(x) = \\dfrac{1}{x}$ (avec $x \\neq 0$), $f'(x) = -\\dfrac{1}{x^2}$, et que pour $f(x) = \\sqrt{x}$ (avec $x > 0$), $f'(x) = \\dfrac{1}{2\\sqrt{x}}$." },
      { cle: 'radicaux de même base', enonce: "Calcule sans calculatrice, en écrivant chaque radical comme une puissance : $\\sqrt[3]{5^5} \\cdot \\sqrt[6]{5^2}$, $\\sqrt[4]{7^3} \\cdot \\sqrt[8]{49}$ et $\\dfrac{\\sqrt[3]{10\\,000}}{\\sqrt[6]{100\\,000}} \\cdot \\sqrt{10}$." },
      { cle: 'sans calculatrice', enonce: "Calcule sans calculatrice $\\left(\\dfrac{1}{16}\\right)^{\\frac{5}{2}}$ et $0{,}0625^{-\\frac{1}{4}}$." },
      { cle: 'dériver un radical', enonce: "Calcule la dérivée de $f(x) = \\sqrt[11]{x^7}$ pour $x > 0$, en passant par une puissance à exposant rationnel, et écris le résultat avec un radical." },
    ],
    'regles-derivation': [
      { cle: 'dérivable en a est continue', enonce: "Démontre qu'une fonction dérivable en $a$ est continue en $a$. La réciproque est-elle vraie ? Justifie." },
      { cle: '|x| en 0', enonce: "Soit $f(x) = |x|$. Montre que $f$ est continue en $0$, mais qu'elle n'est pas dérivable en $0$, en étudiant le taux d'accroissement à gauche et à droite." },
      { cle: "(k·u)′ = k·u′ et (u + v)′ = u′ + v′", enonce: "Démontre, à partir de la définition du nombre dérivé, que $(k \\cdot u)' = k \\cdot u'$ et que $(u+v)' = u' + v'$." },
      { cle: 'le produit non', enonce: "Soient $f(x) = x^2 + 2x + 1$ et $g(x) = \\dfrac{1}{x}$. Calcule $(f \\cdot g)'(x)$ en développant d'abord le produit, puis compare avec $f'(x) \\cdot g'(x)$ et avec $f'(x)\\,g(x) + f(x)\\,g'(x)$. Que conclus-tu ?" },
      { cle: "la dérivée d’un produit", enonce: "Démontre, à partir de la définition du nombre dérivé, que $(uv)' = u'v + uv'$ pour deux fonctions $u$ et $v$ dérivables." },
      { cle: "la dérivée d’un quotient", enonce: "Démontre, à partir de la définition du nombre dérivé, que $\\left(\\dfrac{1}{v}\\right)' = -\\dfrac{v'}{v^2}$, puis déduis-en que $\\left(\\dfrac{u}{v}\\right)' = \\dfrac{u'v - uv'}{v^2}$." },
      { cle: "(tan x)′", enonce: "Démontre que $(\\tan x)' = \\dfrac{1}{\\cos^2 x}$ là où $\\cos x \\neq 0$, puis que $(\\tan x)' = 1 + \\tan^2 x$." },
      { cle: 'règle du produit', enonce: "Calcule la dérivée de $f(x) = (2x+1)(x^2-3)$ à l'aide de la règle du produit, puis réduis le résultat." },
      { cle: 'règle du quotient', enonce: "Calcule la dérivée de $f(x) = \\dfrac{x^2+1}{x-2}$ à l'aide de la règle du quotient, puis réduis le numérateur." },
      { cle: 'avec sinus et cosinus', enonce: "Calcule la dérivée de $f(x) = \\dfrac{2+\\sin x}{2+\\cos x}$ et simplifie le numérateur." },
    ],
    'derivee-composee': [
      { cle: 'règle de la chaîne', enonce: "Calcule la dérivée de $f(x) = (2x-1)^3$ en identifiant la fonction intérieure et la fonction extérieure." },
      { cle: 'puis avec un cube', enonce: "Calcule la dérivée de $f(x) = \\sin(x^2+1)$, puis celle de $q(x) = (3x^2-7x)^3$, en identifiant chaque fois la fonction intérieure et la fonction extérieure." },
      { cle: 'le carré d\'un sinus', enonce: "Calcule la dérivée de $f(x) = \\sin^2(3x+2)$ en décomposant la fonction en trois étages." },
      { cle: 'une racine d\'un quotient', enonce: "Calcule la dérivée de $f(x) = \\sqrt{\\dfrac{2+x}{2-x}}$ pour $-2 < x < 2$, puis simplifie-la." },
    ],
    // Chantier R2 (points 6–11, 07/12/2026) : énoncés des blocs copiés
    // de 'derivees-applications' repris (même clé), puis les exemples nouveaux.
    'points-non-derivables': [
      { cle: 'deux pentes en −1 pour |x² − 1|', enonce: "Soit $f(x) = |x^2 - 1|$. Calcule les limites à gauche et à droite du taux d'accroissement de $f$ en $-1$ et précise la nature du point $(-1\\,;0)$. Étudie ensuite $g(x) = \\sqrt{x+2}$ en $-2$." },
      { cle: 'Dérivée à gauche et à droite', enonce: "Étudie la dérivabilité de $f(x) = |x-2|$ en $a = 2$, puis celle de $g(x) = \\sqrt{x}$ en $a = 0$ : calcule les nombres dérivés à gauche et à droite (ou à droite seulement si la fonction n'est pas définie à gauche) et précise la nature du point (point anguleux, tangente verticale)." },
      { cle: 'classer trois points', enonce: "Précise la nature du point d'abscisse $0$ de la courbe de $f(x) = \\sqrt{x^3 + x^2}$, puis celle des points d'abscisses $0$ et $1$ de la courbe de $g(x) = \\sqrt[3]{x^3 - x^2}$ (point anguleux, point de rebroussement ou tangente verticale). Justifie par les limites du taux d'accroissement." },
      { cle: 'une fonction dérivable en un seul réel', enonce: "Soit $f(x) = x^2$ si $x$ est rationnel et $f(x) = -x^2$ sinon. Démontre que $f$ est dérivable en $0$ et que $f'(0) = 0$, puis qu'elle n'est dérivable en aucun autre réel." },
    ],
    'lagrange-croissance': [
      { cle: 'trouver le réel c du théorème de Lagrange', enonce: "Soit $f(x) = x^3 - 3x$ sur $[-2\\,;2]$. Vérifie que le théorème de Lagrange s'applique, puis détermine tous les réels $c$ de $]-2\\,;2[$ tels que $f'(c) = \\dfrac{f(2) - f(-2)}{2 - (-2)}$." },
      { cle: 'une pente de 50 % sur un toboggan', enonce: "Un toboggan descend de 2 m de haut sur 4 m de long, sans bosse ni coin. Démontre qu'en un endroit au moins, sa pente vaut $-\\frac{1}{2}$." },
      { cle: 'si f′ > 0 sur un intervalle I', enonce: "Démontre, à l'aide du théorème de Lagrange, que si $f$ est dérivable sur un intervalle $I$ et si $f'(x) > 0$ pour tout $x$ de $I$, alors $f$ est strictement croissante sur $I$." },
      { cle: 'si f′ < 0 sur un intervalle I', enonce: "Démontre que si $f$ est dérivable sur un intervalle $I$ et si $f'(x) < 0$ pour tout $x$ de $I$, alors $f$ est strictement décroissante sur $I$." },
      { cle: 'en passant de + à −', enonce: "Soit $f$ dérivable sur $]a - r\\,;a + r[$, avec $f'(a) = 0$, $f' > 0$ à gauche de $a$ et $f' < 0$ à droite. Démontre, à l'aide du théorème de Lagrange, que $f$ admet un maximum local en $a$." },
      { cle: 'sur une cubique', enonce: "Soit $f(x) = x^3 - 3x$. Étudie le signe de $f'(x)$, puis déduis-en les variations de $f$ et ses extremums locaux." },
    ],
    'extremums-etude-locale': [
      { cle: "extremum intérieur", enonce: "Soit $f$ une fonction dérivable en un point $a$ intérieur à son domaine, où elle admet un maximum local. Démontre que $f'(a) = 0$." },
      { cle: 'tableau de signes complet', enonce: "Pour $f(x) = x^3 - 3x$, dresse le tableau de signes complet de $f'$, déduis-en les variations de $f$, puis classe chaque zéro de $f'$ (maximum local ou minimum local) en donnant la valeur de $f$." },
      { cle: 'point critique SANS extremum', enonce: "Soit $f(x) = x^3 + 2$. Montre que $f'(0) = 0$, puis détermine si $f$ admet un extremum en $x = 0$. Justifie par le signe de $f'$." },
      { cle: 'racines irrationnelles', enonce: "Soit $f(x) = x^3 - 3x^2 - 3x + 1$. Détermine et classe les extremums locaux de $f$, en donnant leurs abscisses et les valeurs de $f$ sous forme exacte." },
      { cle: 'domaine et colonnes ∄', enonce: "Soit $f(x) = \\dfrac{4}{(x-1)^2 - 4}$. Détermine le domaine de $f$, calcule $f'(x)$, dresse le tableau de signes de $f'$ (avec les valeurs exclues) et déduis-en les extremums locaux de $f$." },
      { cle: 'intervalle fermé', enonce: "Soit $f(t) = t^3 - 6t^2 + 9t + 2$ sur l'intervalle $[0\\,;5]$. Détermine le maximum absolu et le minimum absolu de $f$ sur cet intervalle, et les valeurs de $t$ où ils sont atteints." },
      { cle: 'traverser un lac', enonce: "Pour traverser un lac rond de 2 km de diamètre jusqu'au point opposé, on rame à 2,5 km/h selon un angle $\\theta$, puis on marche à 5 km/h le long du bord. Le temps vaut $T(\\theta) = 0{,}8\\cos\\theta + 0{,}4\\,\\theta$ (en heures), $\\theta \\in [0\\,;\\frac{\\pi}{2}]$. Détermine le trajet le plus rapide." },
    ],
    'concavite-inflexion': [
      { cle: 'tangentes au-dessus ou en dessous de la courbe', enonce: "Soit $f(x) = \\dfrac{x^3}{3} - 2x^2 + 3x + 1$. Détermine la position de la courbe par rapport à ses tangentes en $\\frac{1}{2}$ et en $\\frac{7}{2}$, puis étudie le signe de $f''$ et donne les coordonnées du point d'inflexion." },
      { cle: 'si f″ > 0 sur un intervalle I', enonce: "Démontre que si $f''(x) > 0$ pour tout $x$ d'un intervalle $I$, alors la concavité de $f$ est tournée vers le haut sur $I$." },
      { cle: "tableau de f″ : concavité", enonce: "Soit $f(x) = x^3 - 3x^2 - 3x + 1$. Calcule $f''(x)$, dresse son tableau de signes et détermine la concavité de $f$ ainsi que les coordonnées de son point d'inflexion." },
      { cle: 'esquisser une courbe près d', enonce: "On sait que $f(0) = 2$, $f'(0) = 1$ et $f''(0) = 2$, et que $f''$ reste positive près de $0$. Esquisse la courbe de $f$ sur $[-1\\,;1]$ en justifiant." },
    ],
    'lecture-graphique-fprime': [
      { cle: 'lecture directe', enonce: "Le graphique d'une fonction $f$ (sans formule) décroît jusqu'à un point A, croît de A jusqu'à un point B, puis décroît après B. Entre A et B, la courbe a d'abord la forme d'un bol, puis celle d'un dôme, le changement se faisant en un point P. Décris les variations de $f$, ses extremums locaux, le signe de $f'$, sa concavité et le signe de $f''$, puis indique la nature du point P." },
      { cle: "n'est PAS un extremum", enonce: "Le graphique d'une fonction $f$ (sans formule) croît partout ; en un point C, la tangente à la courbe est horizontale. Que vaut $f'$ en C ? Le point C est-il un extremum ? Justifie à l'aide du signe de $f'$ de part et d'autre de C." },
      { cle: "lire le graphique de f′", enonce: "On connaît seulement le graphique de la dérivée : $f'(x) = x^2 - x - 2$, une parabole qui coupe l'axe des abscisses en $-1$ et en $2$ et atteint son minimum en $x = \\frac{1}{2}$. Sans chercher $f$, détermine ses variations, ses extremums locaux, sa concavité et l'abscisse de son point d'inflexion." },
      { cle: 'à chaque fonction, sa dérivée', enonce: "Associe chacune des fonctions $-x^2$, $3x^2 - x^3$, $-x$ et $x^2 - x$ à sa dérivée parmi $6x - 3x^2$, $-2x$, $-1$ et $2x - 1$, en justifiant par les variations de chaque fonction." },
    ],
    'etude-complete-derivees': [
      { cle: 'avec asymptote oblique', enonce: "Soit $f(x) = \\dfrac{x^2-2x+5}{x-1}$. Mène l'étude complète de $f$ : domaine, limites et asymptotes, dérivée et extremums (avec leurs coordonnées), concavité, puis allure du graphique." },
      { cle: 'fonction polynomiale', enonce: "Soit $f(x) = x^3 - 3x^2 + 4$. Mène l'étude complète de $f$ : domaine et limites, dérivée et extremums, concavité et point d'inflexion, points d'intersection avec les axes, puis allure du graphique." },
      { cle: 'avec un tableau récapitulatif', enonce: "Soit $f(x) = \\dfrac{x^2 - 3x + 2}{x^2}$. Mène l'étude complète de $f$ : domaine, zéros, asymptotes, signes de $f'$ et de $f''$ réunis dans un tableau récapitulatif, extremum et point d'inflexion, puis allure du graphique." },
      { cle: "quatre conditions", enonce: "Détermine la fonction $f(x) = ax^3 + bx^2 + cx + d$ dont la courbe passe par $A(0\\,;2)$ et par $B(2\\,;0)$, dont la tangente en A a pour pente $-3$ et qui a un point d'inflexion en $x = 1$. Vérifie ensuite la nature du point d'abscisse 1." },
      { cle: "le profil d'un toboggan", enonce: "Un toboggan descend de 2 m de haut sur 4 m de long ; sa pente est horizontale au départ et à l'arrivée. Détermine un profil $f(x) = ax^3 + bx^2 + cx + d$, avec $x \\in [0\\,;4]$, puis l'endroit où sa pente est la plus forte." },
      { cle: 'une même tangente en 1 et en −1', enonce: "Soit $f(x) = ax^4 + bx^2 + x + 3$. Détermine les valeurs des paramètres $a$ et $b$ pour lesquelles les tangentes à la courbe de $f$ aux points d'abscisses $1$ et $-1$ sont confondues, et donne cette tangente commune." },
      { cle: 'aucun extremum pour 9x³ + px − 2', enonce: "Pour quelles valeurs du paramètre $p$ la fonction $g(x) = 9x^3 + px - 2$ n'admet-elle aucun extremum ? Justifie." },
    ],
    // Chantier R3 (points 12–16) : blocs copiés de la 4h = énoncés de 'derivees-applications' (même clé), puis les nouveaux.
    'regle-hospital': [
      { cle: 'forme 0 ⁄ 0 avec un sinus', enonce: "Calcule $\\lim\\limits_{x \\to 0} \\dfrac{-x+\\sin^2 x}{x^2+x\\cos x}$ à l'aide de la règle de L'Hospital, après avoir vérifié la forme indéterminée." },
      { cle: 'forme ∞ ⁄ ∞ avec la tangente', enonce: "Calcule $\\lim\\limits_{x \\to \\frac{\\pi}{2}} \\dfrac{-3+\\tan^4 x}{2+\\tan^2 x}$ à l'aide de la règle de L'Hospital, après avoir vérifié la forme indéterminée." },
      { cle: 'deux côtés, deux limites', enonce: "Étudie $\\lim\\limits_{x \\to 0} \\dfrac{x^3+2x}{x^4+\\sin^2 x}$ : calcule la limite à gauche et la limite à droite de $0$, puis conclus sur l'existence de la limite en $0$." },
      { cle: 'limite en +∞ par la règle', enonce: "Calcule $\\lim\\limits_{x \\to +\\infty} \\dfrac{1-\\cos\\frac{1}{x}}{\\sin\\frac{1}{x}}$ à l'aide de la règle de L'Hospital." },
    ],
    'approximation-newton': [
      { cle: "approximation affine d'une puissance", enonce: "Estime $1{,}02^3$ sans calculatrice à l'aide de la tangente à la courbe de $f(x) = x^3$ au point d'abscisse $1$, puis compare à la valeur exacte." },
      { cle: 'tangente qui estime', enonce: "Soit $f(x) = -2x^3+7x^2-9$. Détermine la tangente à la courbe de $f$ au point d'abscisse $2$, puis estime $f(2{,}1)$ et $f(1{,}99)$ à l'aide de cette tangente. Compare aux valeurs données par la calculatrice." },
      { cle: 'la formule de Newton-Raphson', enonce: "Démontre que la tangente à la courbe de $f$ au point $A(x_1\\,;f(x_1))$, avec $f'(x_1) \\neq 0$, coupe l'axe des abscisses en $x_2 = x_1-\\dfrac{f(x_1)}{f'(x_1)}$." },
      { cle: 'quatre décimales', enonce: "Montre que $f(x) = x^3-2x-5$ admet un zéro dans $[2\\,;3]$, puis détermine ce zéro avec 4 décimales exactes par la méthode de Newton-Raphson, en partant de $x_1 = 3$." },
    ],
    'optimiser-geometrie': [
      { cle: 'rectangle de périmètre fixé', enonce: "Un rectangle a un périmètre de 40 m. Détermine ses dimensions pour que son aire soit maximale, en justifiant la nature de l'extremum par un tableau de signes." },
      { cle: 'boîte sans couvercle', enonce: "Dans un carton carré de 30 cm de côté, on découpe un carré de côté $x$ à chaque coin, puis on relève les bords pour former une boîte sans couvercle. Détermine $x$ pour que le volume de la boîte soit maximal, en justifiant la nature de l'extremum, et calcule ce volume." },
      { cle: 'affiche avec marges', enonce: "Une affiche contient une zone imprimée rectangulaire de 32 dm², entourée d'une marge de 1 dm à gauche et à droite et de 2 dm en haut et en bas. Détermine les dimensions de la zone imprimée qui rendent la surface totale de l'affiche minimale, et donne cette surface." },
      { cle: "le plus proche", enonce: "Détermine le point $M$ de la courbe de $f(x) = \\sqrt{x}$ le plus proche du point $A(4{,}5\\,;0)$, et la distance $AM$." },
      { cle: "le rectangle d’aire maximale est un carré", enonce: "Démontre qu'à périmètre fixé, le rectangle d'aire maximale est un carré. Démontre ensuite qu'une canette cylindrique de volume $V$ fixé utilise le moins de métal (fond, couvercle et paroi) quand sa hauteur vaut le double de son rayon." },
      { cle: 'gouttière', enonce: "Une feuille de zinc large de 36 cm est pliée en trois bandes de 12 cm pour former une gouttière ; les deux bords sont relevés du même angle $\\alpha$ par rapport au prolongement du fond. Exprime l'aire de la section en fonction de $\\alpha$, puis détermine l'angle qui la rend maximale et cette aire maximale." },
      { cle: 'station d’épuration', enonce: "Deux usines A et B sont situées à 4 km et à 2 km d'une route droite ; leurs pieds sur la route sont distants de 6 km. Une station d'épuration S, au bord de la route, est reliée à chaque usine par un tuyau droit. Détermine la position de S qui rend la longueur totale des tuyaux minimale, et cette longueur." },
    ],
    'cout-marginal-benefice': [
      { cle: 'discret vs dérivée', enonce: "Le coût total de production de $q$ unités vaut $C(q) = q^2 + 4q + 100$ €. Calcule le coût marginal en $q = 10$ de deux façons, $C(11) - C(10)$ et $C'(10)$, puis l'écart en pourcentage entre les deux." },
      { cle: 'bougies', enonce: "Un artisan fabrique $q$ bougies par jour ($q \\leq 125$), avec 60 € de coûts fixes et $2{,}5q-0{,}01q^2$ € de coûts variables. Calcule le coût moyen des 100 premières bougies, puis le coût de la 101ᵉ bougie par $C(101)-C(100)$ et par $C'(100)$." },
      { cle: 'tonne suivante', enonce: "Le coût total de production de $q$ tonnes vaut $C(q) = 0{,}05q^3-q^2+11q+2\\,450$ € ($q \\leq 80$). Compare $C(51)-C(50)$ et $C'(50)$ (écart en pourcentage de $C'(50)$), puis détermine, par la méthode de Newton-Raphson, la production qui rend le coût moyen minimal." },
      { cle: 'bénéfice maximal, vérification', enonce: "Un produit se vend au prix $p(x) = 50 - x$ € l'unité pour $x$ unités vendues ; le coût total vaut $C(x) = x^2 + 10x + 20$ €. Détermine la quantité qui maximise le bénéfice, vérifie que la recette marginale égale alors le coût marginal, et calcule ce bénéfice maximal." },
      { cle: "Rm = Cm ; coût moyen minimal", enonce: "Démontre que, si le bénéfice $B(x) = R(x) - C(x)$ est maximal en une quantité $x$ intérieure à son domaine, alors $R'(x) = C'(x)$. Démontre ensuite que, si le coût moyen $C_M(q) = \\dfrac{C(q)}{q}$ est minimal en $q$, alors $C'(q) = C_M(q)$." },
      { cle: 'coût moyen minimal, par dichotomie', enonce: "Le coût total vaut $C(q) = q^3 - 6q^2 + 20q + 50$ (en centaines d'euros, $q$ en centaines d'unités). Établis l'équation qui donne le minimum du coût moyen $C_M(q) = \\dfrac{C(q)}{q}$, puis approche sa solution par dichotomie à partir de l'intervalle $[4\\,;5]$, en quatre étapes." },
      { cle: 'loyers', enonce: "Un propriétaire loue 30 appartements à 800 € par semaine ; chaque hausse de 40 € du loyer lui fait perdre un locataire. Détermine le loyer qui rend la recette maximale, et cette recette." },
    ],
    'vitesses-taux-lies': [
      { cle: "unité et signe", enonce: "La température d'une serre vaut $T(t) = -0{,}5t^2 + 4t + 12$ (en °C, $t$ en heures, $t \\in [0\\,;8]$). Calcule le taux de variation moyen de $T$ entre $t = 2$ et $t = 4$, puis $T'(3)$ et $T'(6)$, en précisant leur unité, et interprète leur signe." },
      { cle: 'position, vitesse, accélération', enonce: "Un mobile a pour position $s(t) = -t^2 + 8t$ (en m, $t$ en s, $t \\in [0\\,;8]$). Détermine sa vitesse et son accélération, l'instant où il s'arrête et sa position à cet instant, puis décris le sens de son mouvement." },
      { cle: 'accélération moyenne', enonce: "La vitesse d'une voiture vaut $v(t) = 20+1{,}5t-0{,}04t^2$ (en m/s, $t$ en s). Calcule son accélération moyenne entre $t = 1$ et $t = 16$, puis entre $t = 1$ et $t = 3$, et enfin son accélération à l'instant $t = 1$. Que constates-tu ?" },
      { cle: 'atteindre une distance', enonce: "Une voiture déjà lancée a pour position $s(t) = t^2 + 4t$ (en m, $t$ en s) jusqu'à un repère situé à 45 m du départ ; elle roule ensuite à vitesse constante jusqu'à l'arrivée, à 115 m du départ. Quand franchit-elle le repère ? À quelle vitesse (en m/s et en km/h) ? Quand arrive-t-elle ?" },
      { cle: 'distance de freinage', enonce: "Une voiture roulant à 14 m/s freine avec une décélération constante de 7 m/s² : sa position depuis le début du freinage vaut $s(t) = 14t - 3{,}5t^2$ (en m, $t$ en s). Détermine l'instant de l'arrêt et la distance de freinage, puis refais le calcul pour une vitesse initiale de 21 m/s. Que constates-tu ?" },
      { cle: "on s’arrête après v₀² / (2a)", enonce: "Une voiture roule à la vitesse $v_0$ (en m/s) et freine avec une décélération constante $a > 0$ (en m/s²) : sa position vaut $s(t) = v_0\\,t - \\dfrac{a}{2}\\,t^2$. Démontre que sa distance de freinage vaut $\\dfrac{v_0^2}{2a}$, puis explique ce que devient cette distance quand la vitesse double." },
      { cle: 'échelle qui glisse', enonce: "Une échelle de 10 m est appuyée contre un mur vertical ; son pied s'éloigne du mur à 0,1 m/s. À quelle vitesse le haut de l'échelle descend-il quand le pied est à 3 m du mur ?" },
      { cle: 'entonnoir', enonce: "Un entonnoir conique, pointe en bas, a une hauteur de 8 cm et un rayon de 4 cm ; il se vide à 40 cm³/s. À quelle vitesse le niveau de l'eau baisse-t-il quand l'eau a une hauteur de 6 cm ?" },
    ],
  },
  'equations-inequations-trigonometriques': {
  // 5e (6h), « Équations et inéquations trigonométriques » (chantier COURS, 08/12/2026). Appariement PAR CLÉ (build
  // strict : `CHAPITRES_ENONCES_VERIFIES`) — la clé est un morceau du badge du bloc `exemple` ou du label de
  // l'`exempleLibre`. Énoncés des points 4, 5, 7 et 8 repris de 'trigonometrie' (5e 4h) quand l'exemple est le même.
    'formules-addition': [
      { cle: 'Démonstration — cos(a − b) à partir de AB² = CP²', enonce: "Sur le cercle trigonométrique de centre O, on place $A(\\cos a\\,;\\sin a)$, $B(\\cos b\\,;\\sin b)$, $C\\big(\\cos(a-b)\\,;\\sin(a-b)\\big)$ et $P(1\\,;0)$. Justifie que $AB = CP$, puis calcule $AB^2$ et $CP^2$ avec les coordonnées. Déduis-en que $\\cos(a-b) = \\cos a\\cos b + \\sin a\\sin b$." },
      { cle: 'Démonstration — cos(a + b), sin(a ± b) et tan(a ± b)', enonce: "À partir de la formule $\\cos(a-b) = \\cos a\\cos b + \\sin a\\sin b$ et des angles associés, démontre les formules de $\\cos(a+b)$, $\\sin(a-b)$, $\\sin(a+b)$, puis celle de $\\tan(a+b)$ en précisant ses conditions d'existence." },
      { cle: 'une autre preuve avec la loi des cosinus', enonce: "Dans le triangle OAB, avec $O$ le centre du cercle trigonométrique, $A(\\cos a\\,;\\sin a)$ et $B(\\cos b\\,;\\sin b)$, calcule $AB^2$ de deux façons : avec la loi des cosinus, puis comme distance entre deux points. Déduis-en la formule de $\\cos(a-b)$." },
      { cle: 'sin 15° = sin(45° − 30°)', enonce: "Calcule la valeur exacte de $\\sin 15^\\circ$ à l'aide d'une formule d'addition." },
      { cle: 'sin(a + b) avec les quadrants', enonce: "On sait que $\\sin a = -0{,}4$ avec $180^\\circ < a < 270^\\circ$, et $\\cos b = \\dfrac{1}{3}$ avec $0^\\circ < b < 90^\\circ$. Calcule les valeurs exactes de $\\sin(a+b)$ et de $\\cos(a+b)$, puis une valeur approchée de $\\tan(a+b)$." },
      { cle: 'le théorème de Ptolémée et sin(a + b)', enonce: "Démontre le théorème de Ptolémée : dans un quadrilatère ABCD inscrit dans un cercle, $AB \\cdot CD + AD \\cdot BC = AC \\cdot BD$. Applique-le ensuite au cas où [AC] est un diamètre de longueur 1, avec $\\widehat{BAC} = b$ et $\\widehat{DAC} = a$, pour retrouver la formule de $\\sin(a+b)$." },
    ],
    'duplication-carnot': [
      { cle: 'Démonstration — les formules de duplication', enonce: "À partir des formules d'addition, démontre que $\\sin 2a = 2\\sin a\\cos a$, que $\\tan 2a = \\dfrac{2\\tan a}{1 - \\tan^2 a}$, et que $\\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$." },
      { cle: 'angle aigu : sin a = 0,6', enonce: "On sait que $\\sin a = 0{,}6$ et que $a$ est un angle aigu. Calcule $\\sin 2a$, $\\cos 2a$ et $\\tan 2a$." },
      { cle: 'tan a = 5⁄3 dans le troisième quadrant', enonce: "On sait que $\\tan a = \\dfrac{5}{3}$ et que $\\pi < a < \\dfrac{3\\pi}{2}$. Calcule les valeurs exactes de $\\sin 2a$, $\\cos 2a$ et $\\tan 2a$." },
      { cle: 'Démonstration — les formules de Carnot', enonce: "Démontre les formules de Carnot : $\\cos^2 a = \\dfrac{1 + \\cos 2a}{2}$ et $\\sin^2 a = \\dfrac{1 - \\cos 2a}{2}$." },
      { cle: 'cos 15° par Carnot', enonce: "À l'aide d'une formule de Carnot, calcule la valeur exacte de $\\cos 15^\\circ$." },
      { cle: 'sin 3a = 3 sin a − 4 sin³ a', enonce: "Teste l'égalité $\\sin 3a = 3\\sin a - 4\\sin^3 a$ pour une valeur de $a$, puis démontre que c'est une identité." },
      { cle: 'une égalité qui n’est pas une identité', enonce: "L'égalité $2\\cos^2 x + 2 = 1 - \\sin 2x$ est-elle une identité ? Justifie." },
    ],
    'produit-somme': [
      { cle: 'Démonstration — un produit devient une somme', enonce: "À partir des formules d'addition, démontre que $\\sin a\\cos b = \\dfrac{1}{2}\\big(\\sin(a-b) + \\sin(a+b)\\big)$, $\\cos a\\cos b = \\dfrac{1}{2}\\big(\\cos(a-b) + \\cos(a+b)\\big)$ et $\\sin a\\sin b = \\dfrac{1}{2}\\big(\\cos(a-b) - \\cos(a+b)\\big)$." },
      { cle: 'cos 3x cos x en somme', enonce: "Écris $\\cos 3x\\cos x$ comme une somme de cosinus." },
      { cle: 'les formules de Simpson, avec p = a + b et q = a − b', enonce: "En posant $p = a + b$ et $q = a - b$, démontre les formules de Simpson : $\\sin p + \\sin q = 2\\sin\\dfrac{p+q}{2}\\cos\\dfrac{p-q}{2}$, puis $\\sin p - \\sin q$, $\\cos p + \\cos q$ et $\\cos p - \\cos q$." },
      { cle: 'sin 5x + sin 3x en produit', enonce: "Écris $\\sin 5x + \\sin 3x$ et $\\cos 5x - \\cos x$ comme des produits." },
      { cle: 'la dérivée de sin par une formule de Simpson', enonce: "À l'aide d'une formule de Simpson et de la limite $\\lim\\limits_{t \\to 0} \\dfrac{\\sin t}{t} = 1$, démontre que la dérivée de la fonction sinus en un réel $a$ vaut $\\cos a$." },
    ],
    'equations-elementaires': [
      { cle: 'Démonstration — les solutions de sin x = c par symétrie', enonce: "Soit $c \\in [-1\\,;1]$ et $\\alpha$ un réel tel que $\\sin\\alpha = c$. Démontre que $\\sin x = c \\iff x = \\alpha + 2k\\pi$ ou $x = (\\pi - \\alpha) + 2k\\pi$, avec $k \\in \\mathbb{Z}$." },
      { cle: 'deux familles de solutions', enonce: "Résous $2\\cos(3x - \\dfrac{\\pi}{4}) = 1$ dans $\\mathbb{R}$, puis donne les solutions qui appartiennent à $[0\\,;2\\pi[$." },
      { cle: 'tangente — une seule famille', enonce: "Résous $\\tan\\left(2x - \\dfrac{\\pi}{3}\\right) = 1$ dans $[0\\,;2\\pi[$." },
      { cle: 'reconnaître un sinus connu', enonce: "Résous $\\sin\\left(2x + \\dfrac{\\pi}{5}\\right) = \\dfrac{\\sqrt{3}}{2}$ dans $\\mathbb{R}$." },
      { cle: '2 cos(x⁄3 − π⁄4) = 1,2', enonce: "On donne $f(x) = 2\\cos\\left(\\dfrac{x}{3} - \\dfrac{\\pi}{4}\\right)$. Calcule sa période, puis les abscisses des points d'intersection de sa courbe avec la droite $y = 1{,}2$ (valeurs approchées au dix-millième)." },
      { cle: 'convertir, puis égaler les arguments', enonce: "Résous $\\cos(2x) = \\sin(x)$ dans $[0\\,;2\\pi[$." },
      { cle: 'cos(2x + 1) = cos(3x − 2)', enonce: "Résous $\\cos(2x + 1) = \\cos(3x - 2)$ dans $\\mathbb{R}$." },
      { cle: 'tan(2x + 1) = tan(3x − 2)', enonce: "Résous $\\tan(2x + 1) = \\tan(3x - 2)$ dans $\\mathbb{R}$, en tenant compte des conditions d'existence des tangentes." },
    ],
    'equations-formules': [
      { cle: 'produit nul — réunion des solutions', enonce: "Résous $\\sin(x)\\cdot\\left(2\\cos(x)-1\\right) = 0$ dans $[0\\,;2\\pi[$." },
      { cle: 'à factoriser d\'abord', enonce: "Résous $\\cos^2(x) - \\dfrac{1}{2}\\cos(x) = 0$ dans $[0\\,;2\\pi[$." },
      { cle: 'sin 2x + sin x = 0, de deux façons', enonce: "Résous $\\sin 2x + \\sin x = 0$ dans $\\mathbb{R}$ de deux façons : avec la formule de l'angle double, puis en écrivant $\\sin 2x = \\sin(-x)$. Vérifie que les deux réponses donnent les mêmes solutions." },
      { cle: 'sin x + sin 2x + sin 3x = 0 par Simpson', enonce: "Résous $\\sin x + \\sin 2x + \\sin 3x = 0$ dans $\\mathbb{R}$." },
      { cle: 'une racine à rejeter', enonce: "Résous $2\\sin^2(x) - \\cos(x) + 1 = 0$ dans $[0\\,;2\\pi[$." },
      { cle: 'deux racines gardées', enonce: "Résous $2\\sin^2(x) - 3\\sin(x) + 1 = 0$ dans $[0\\,;2\\pi[$." },
      { cle: 'éliminer sin² x', enonce: "Résous $\\cos^2 x - \\sin^2 x - 3\\cos x - 1 = 0$ dans $\\mathbb{R}$." },
      { cle: 'homogène de degré 3', enonce: "Résous $\\sin x\\cos^2 x + \\sin^2 x\\cos x - 2\\sin^3 x = 0$ dans $\\mathbb{R}$." },
    ],
    'a-cos-b-sin': [
      { cle: 'l’armoire', enonce: "Une armoire de 2,50 m de haut et de 1,50 m de large doit passer sous une porte de 2,20 m de haut. On la penche d'un angle $\\alpha$ ($0 \\leq \\alpha \\leq \\dfrac{\\pi}{2}$) : sa hauteur vaut alors $h(\\alpha) = 2{,}5\\sin\\alpha + 1{,}5\\cos\\alpha$. Écris $h(\\alpha)$ sous la forme $r\\sin(\\alpha + \\theta)$, puis détermine l'angle maximum pour que l'armoire passe sous la porte." },
      { cle: 'Démonstration — a cos x + b sin x = r sin(x + θ)', enonce: "Soit $a$ et $b$ deux réels non nuls et $r = \\sqrt{a^2 + b^2}$. Démontre qu'il existe un angle $\\theta$ tel que $a\\cos x + b\\sin x = r\\sin(x + \\theta)$ pour tout réel $x$, puis que l'équation $a\\cos x + b\\sin x = c$ a des solutions seulement si $c^2 \\leq a^2 + b^2$." },
      { cle: 'cos x + √3 sin x = 1', enonce: "Résous $\\cos x + \\sqrt{3}\\sin x = 1$ dans $\\mathbb{R}$." },
      { cle: '2 sin x − 3 cos x = 3', enonce: "Résous $2\\sin x - 3\\cos x = 3$ dans $\\mathbb{R}$." },
      { cle: 'aucune solution : c² > a² + b²', enonce: "L'équation $\\sin x + 2\\cos x = 3\\sqrt{2}$ a-t-elle des solutions ? Justifie." },
    ],
    'inequations-trigonometriques': [
      { cle: 'sin 3x < 1⁄2 sur le cercle', enonce: "Résous $\\sin 3x < \\dfrac{1}{2}$ dans $\\mathbb{R}$ à l'aide du cercle trigonométrique." },
      { cle: 'cos(3x − 4) < −√3⁄2', enonce: "Résous $\\cos(3x - 4) < -\\dfrac{\\sqrt{3}}{2}$ dans $\\mathbb{R}$." },
      { cle: 'tan(5x − 3) < 7', enonce: "Résous $\\tan(5x - 3) < 7$ dans $\\mathbb{R}$." },
      { cle: 'un arc, puis retour à t', enonce: "Une grande roue a un rayon de 15 m, son centre est à 17 m du sol et elle fait un tour complet en 8 minutes ; la hauteur d'une nacelle (en m) est $hauteur(t) = 15\\sin\\left(\\dfrac{\\pi}{4}t - \\dfrac{\\pi}{2}\\right) + 17$, avec $t$ en minutes. Pendant les 8 premières minutes, quand la nacelle est-elle à au moins 24,5 m du sol ? Résous $hauteur(t) \\geq 24{,}5$ pour $t \\in [0\\,;8]$." },
      { cle: 'chaud et froid', enonce: "Pendant une journée, la température (en °C, $t$ en heures après minuit) suit un modèle $f(t) = A\\sin(\\omega t + \\varphi) + b$. Le maximum vaut 10 °C, le minimum vaut −2 °C et il est atteint à 3 h ; la température baisse en début de nuit. Détermine $f(t)$, puis la durée pendant laquelle il a gelé et les heures où il a fait plus de 8 °C." },
    ],
    'extremums-sinusoide': [
      { cle: 'Démonstration — les extremums réunis reviennent tous les π', enonce: "Soit $f(x) = A\\sin(\\omega x + \\varphi) + b$ avec $A \\neq 0$ et $\\omega > 0$. Démontre que les abscisses de tous les extremums de $f$ (maximums et minimums réunis) forment une seule famille, de période $\\dfrac{\\pi}{\\omega}$." },
      { cle: 'maximums, minimums, puis extremums réunis', enonce: "On donne $f(x) = 2\\sin(3x + \\dfrac{\\pi}{6}) - 1$. Détermine séparément les abscisses des maximums, puis celles des minimums, puis tous les extremums réunis ($k \\in \\mathbb{Z}$)." },
      { cle: 'un tunnel sous une montagne', enonce: "La coupe d'une montagne a un profil $y = a\\sin(bx + c) + d$ (en m). Le sommet est 250 m au-dessus d'une voie ferrée ($y = 0$) et le fond de la vallée est 50 m sous la voie, 700 m plus loin. La voie entre dans la montagne en $O(0\\,;0)$, où le profil monte. Détermine $a$, $b$, $c$ et $d$, puis la longueur du tunnel et celle du pont, au mètre près. Que deviennent-elles si l'on rehausse la voie de 50 m ?" },
    ],
  },
  'orthogonalite-espace': {
  // 5e (6h), « Orthogonalité dans l'espace » (chantier COURS, 13/12/2026). Appariement PAR CLÉ — la clé est un morceau
  // du badge du bloc `exemple` ou du label de l'`exempleLibre`. Sommets ABCDEFGH : E au-dessus de A, F de B, G de C, H de D.
    'droites-orthogonales': [
      { cle: 'six paires de droites dans le parallélépipède', enonce: "Dans un parallélépipède rectangle $ABCDEFGH$ (base $ABCD$, $E$ au-dessus de $A$, $F$ de $B$, $G$ de $C$, $H$ de $D$), dis si les paires de droites suivantes sont perpendiculaires, orthogonales sans être perpendiculaires, ou ni l'un ni l'autre. Justifie. $(AB)$ et $(BG)$ ; $(AD)$ et $(CG)$ ; $(DC)$ et $(EB)$ ; $(ED)$ et $(BG)$ ; $(DB)$ et $(CG)$ ; $(DC)$ et $(HF)$." },
      { cle: "Combien d'arêtes ? Un cube et une arête", enonce: "Dans un cube $ABCDEFGH$, on choisit l'arête $[AB]$. Combien d'arêtes du cube sont parallèles à $(AB)$ ? Perpendiculaires à $(AB)$ ? Orthogonales à $(AB)$ ? Gauches avec $(AB)$ ? Justifie." },
    ],
    'droite-perpendiculaire-plan': [
      { cle: 'le critère, sens « seulement si »', enonce: "Démontre que si une droite $d$ est perpendiculaire à un plan $\\alpha$, alors elle est orthogonale à deux droites sécantes quelconques de $\\alpha$." },
      { cle: 'cas de deux perpendiculaires en P', enonce: "La droite $d$ perce le plan $\\alpha$ en $P$ et elle est perpendiculaire à deux droites $a'$ et $b'$ de $\\alpha$ qui se coupent en $P$. Démontre que $d \\perp \\alpha$. Indication : place sur $d$ deux points $Q$ et $R$ tels que $|PQ| = |PR|$, puis coupe $a'$, $b'$ et une troisième droite $c'$ de $\\alpha$ passant par $P$ par une droite $e$ de $\\alpha$." },
      { cle: 'le critère, cas général', enonce: "La droite $d$ est orthogonale à deux droites sécantes $a$ et $b$ du plan $\\alpha$. Démontre que $d$ perce $\\alpha$, puis que $d \\perp \\alpha$ (critère de perpendicularité d'une droite et d'un plan)." },
      { cle: 'les perpendiculaires à une droite en un de ses points', enonce: "Soit $P$ un point d'une droite $d$ et $\\pi$ le plan perpendiculaire à $d$ qui passe par $P$. Démontre que toute droite perpendiculaire à $d$ en $P$ est incluse dans $\\pi$." },
      { cle: 'deux droites perpendiculaires à un même plan sont parallèles', enonce: "Démontre que deux droites perpendiculaires à un même plan sont parallèles." },
      { cle: 'Une arête perpendiculaire à une face du cube', enonce: "Dans le cube $ABCDEFGH$, démontre que $(AB)$ est perpendiculaire au plan de la face $BCGF$. Déduis-en que $ABGH$ est un rectangle." },
      { cle: 'Une pyramide régulière à base carrée', enonce: "$SABCD$ est une pyramide régulière à base carrée, de sommet $S$. $O$ est le centre de la base et $M$ le milieu de $[AD]$. Démontre que la droite $(AD)$ est perpendiculaire au plan $(SOM)$." },
      { cle: 'le théorème des trois perpendiculaires', enonce: "Par un point $P$, on mène deux droites : l'une perpendiculaire à un plan $\\alpha$, l'autre perpendiculaire à une droite $d$ de $\\alpha$. Démontre que $d$ est perpendiculaire au plan de ces deux droites. Envisage deux cas : $P$ dans le plan $\\alpha$, puis $P$ hors du plan." },
    ],
    'critere-droites-orthogonales': [
      { cle: "le critère d'orthogonalité de deux droites", enonce: "Démontre que deux droites sont orthogonales si et seulement si l'une est incluse dans un plan perpendiculaire à l'autre." },
      { cle: 'Un tétraèdre et deux triangles isocèles', enonce: "Dans le tétraèdre $MNPQ$, le triangle $MNP$ est isocèle en $P$ et le triangle $MNQ$ est isocèle en $Q$. Démontre que la droite $(PQ)$ est orthogonale à la droite $(MN)$." },
      { cle: 'un cube de 4 cm et sa diagonale', enonce: "On considère un cube $ABCDEFGH$ d'arête $4$ cm. Le point $O$ est le centre de la face $EFGH$. a) Démontre que $(OD)$ est la droite commune aux plans $(EDG)$ et $(HDB)$. b) Dessine le rectangle $DBFH$ en vraie grandeur, places-y $O$, puis démontre que $(HB) \\perp (OD)$. c) Démontre que $(HB)$ est perpendiculaire au plan $(DEG)$." },
    ],
    'plans-perpendiculaires': [
      { cle: 'le critère de perpendicularité de deux plans', enonce: "Deux plans $\\alpha$ et $\\beta$ se coupent suivant une droite $d$. Un plan $\\gamma$ perpendiculaire à $d$ les coupe suivant $e$ et $f$. Démontre que $\\alpha \\perp \\beta$ si et seulement si $e \\perp f$." },
      { cle: 'retour au prisme droit', enonce: "Dans un prisme droit $ABCDEFGH$ à base quadrilatère, les arêtes latérales sont perpendiculaires aux bases. Voici cinq affirmations : (1) les plans $(ABF)$ et $(BFC)$ sont perpendiculaires ; (2) $(AB) \\perp (BC)$ ; (3) $(EF) \\perp (FG)$ ; (4) $(EF) \\perp (FB)$ ; (5) $(EB)$ et $(FG)$ sont orthogonales. Lesquelles sont équivalentes ? Lesquelles sont une condition nécessaire ou suffisante d'une autre ? Justifie." },
      { cle: 'Plans perpendiculaires dans un parallélépipède', enonce: "Dans le parallélépipède rectangle $ABCDEFGH$, les faces $BCGF$ et $ADHE$ sont des carrés. Trouve le plan qui contient $(DG)$ et qui est perpendiculaire à $(ABF)$, puis celui qui contient $(BG)$ et qui est perpendiculaire à $(ADH)$, enfin celui qui contient $(BG)$ et qui est perpendiculaire à $(AFC)$. Justifie." },
      { cle: 'tous les plans perpendiculaires à (EFCD)', enonce: "Dans le parallélépipède rectangle $ABCDEFGH$ dont les faces $BCGF$ et $ADHE$ sont des carrés, cite tous les plans déterminés par trois sommets qui sont perpendiculaires au plan $(EFC)$. Justifie." },
      { cle: 'des propriétés à démontrer', enonce: "Deux plans $\\alpha$ et $\\beta$ se coupent suivant une droite $m$, et ils sont tous deux perpendiculaires à un même plan $\\gamma$. Démontre que $m \\perp \\gamma$." },
    ],
    'perpendiculaire-commune': [
      { cle: 'Les milieux de deux arêtes opposées', enonce: "$SABC$ est un tétraèdre régulier. $M$ est le milieu de $[AB]$ et $P$ le milieu de $[SC]$. Démontre que $(MP)$ est une perpendiculaire commune aux droites $(AB)$ et $(SC)$." },
      { cle: 'la perpendiculaire commune existe', enonce: "Soient deux droites gauches $a$ et $b$. Décris la construction de leur perpendiculaire commune en trois étapes (plan $\\beta$ par $b$ parallèle à $a$, plan $\\alpha$ par $a$ perpendiculaire à $\\beta$, point de percée de $b$ dans $\\alpha$), puis démontre que la droite obtenue est perpendiculaire à $a$ et à $b$." },
      { cle: "il n'y a qu'une perpendiculaire commune", enonce: "Démontre que deux droites gauches n'ont qu'une seule perpendiculaire commune." },
      { cle: 'Perpendiculaires communes dans un cube', enonce: "Dans un cube $ABCDEFGH$, construis la perpendiculaire commune aux droites $(EF)$ et $(CH)$, puis aux droites $(DH)$ et $(CE)$. Justifie tes constructions." },
    ],
    'distances': [
      { cle: 'Un sommet et un plan diagonal', enonce: "Dans un cube $ABCDEFGH$ d'arête $a$, calcule la distance du sommet $A$ au plan $(BDHF)$. Justifie le pied de la perpendiculaire." },
      { cle: 'Un sommet et une diagonale du cube', enonce: "Dans un cube $ABCDEFGH$ d'arête $a$, calcule la distance du sommet $B$ à la diagonale $(AG)$." },
      { cle: 'Un sommet et le plan de ses trois voisins', enonce: "Dans un cube $ABCDEFGH$ d'arête $a$, calcule la distance du sommet $A$ au plan $(BDE)$. Indication : calcule de deux façons le volume du tétraèdre $ABDE$." },
      { cle: 'trois distances entre droites gauches du cube', enonce: "Dans un cube $ABCDEFGH$ d'arête $a$, calcule la distance entre les droites gauches $(AE)$ et $(BD)$, puis entre $(DH)$ et $(CE)$, enfin entre $(DE)$ et $(CH)$." },
      { cle: "Deux arêtes opposées d'un tétraèdre régulier", enonce: "Dans un tétraèdre régulier $SABC$ d'arête $\\ell$, calcule la distance entre les arêtes opposées $(AB)$ et $(SC)$." },
    ],
    'plan-mediateur': [
      { cle: 'le lieu des points à égale distance de A et de B', enonce: "Soient $A$ et $B$ deux points distincts et $M$ le milieu de $[AB]$. Démontre que le lieu des points de l'espace à égale distance de $A$ et de $B$ est le plan perpendiculaire à $(AB)$ qui passe par $M$ (deux parties)." },
      { cle: 'Une diagonale du cube et le plan de trois sommets', enonce: "Dans un cube $ABCDEFGH$, démontre que la diagonale $(AG)$ est perpendiculaire au plan $(BDE)$ formé par les trois sommets reliés à $A$ par une arête." },
      { cle: 'Plans médiateurs dans un cube', enonce: "Dans un cube $ABCDEFGH$, détermine le plan médiateur d'une diagonale de face, $[AC]$, puis celui de la diagonale du cube $[AG]$. Justifie." },
      { cle: "l'Atomium", enonce: "L'Atomium est formé de neuf boules : huit ont leur centre aux sommets d'un cube posé sur un sommet (une diagonale est verticale), la neuvième est au centre du cube. a) Prouve que les centres des trois boules reliées à la boule du haut (sauf la boule centrale) sont dans un même plan horizontal. b) Prouve que les milieux des six tubes qui relient deux boules autres que celles de l'axe vertical sont dans un même plan." },
    ],
  },
  'geometrie-analytique-espace': {
  // 5e (6h), « Géométrie analytique de l'espace » (chantier COURS, 14/12/2026). Appariement PAR CLÉ — la clé est le badge du
  // bloc `exemple` ou le label de l'`exempleLibre`. Sommets ABCDEFGH : E au-dessus de A, F de B, G de C, H de D.
    'vecteur-directeur-droite': [
      { cle: "quatre droites dans un parallélépipède", enonce: "$ABCDEFGH$ est un parallélépipède ($E$ au-dessus de $A$, $F$ de $B$, $G$ de $C$, $H$ de $D$). Sur quelle droite se trouve le point $P$ si : (1) $\\vec{AP} = \\lambda\\vec{AB}$ ; (2) $\\vec{AP} = \\lambda\\vec{AC}$ ; (3) $\\vec{AP} = \\vec{AE} + \\lambda\\vec{AC}$ ; (4) $\\vec{AP} = \\vec{AB} + \\lambda\\vec{BH}$ ? Justifie." },
      { cle: "des points sur la diagonale [AG]", enonce: "$ABCDEFGH$ est un parallélépipède. Exprime $\\vec{AP}$ en fonction de $\\vec{AG}$ quand : (a) $P$ est le milieu de $[AG]$ ; (b) $P$ est sur $[AG]$, deux fois plus loin de $A$ que de $G$ ; (c) $P$ est sur la droite $(AG)$, trois fois plus loin de $G$ que de $A$ (deux cas)." },
    ],
    'equations-parametriques-droite': [
      { cle: "la droite par deux points", enonce: "Écris l'équation vectorielle et des équations paramétriques de la droite $d$ qui passe par $A(2\\,;3\\,;9)$ et $B(4\\,;5\\,;2)$." },
      { cle: "un point est-il sur la droite ?", enonce: "$d \\equiv \\begin{cases} x = 2 + 2\\lambda \\\\ y = 3 + 2\\lambda \\\\ z = 9 - 7\\lambda \\end{cases}$. Les points $M(-2\\,;-1\\,;23)$ et $N(6\\,;7\\,;-4)$ sont-ils sur $d$ ? Justifie." },
      { cle: "une diagonale dans un repère", enonce: "Un repère est posé sur les arêtes d'un pavé $ABCDEFGH$ : $D(0\\,;0\\,;0)$, $A(1\\,;0\\,;0)$, $C(0\\,;2\\,;0)$ et $H(0\\,;0\\,;3)$ ($E$, $F$, $G$, $H$ au-dessus de $A$, $B$, $C$, $D$). Écris des équations paramétriques de la droite $(AG)$." },
    ],
    'equations-cartesiennes-droite': [
      { cle: "les trois cas", enonce: "Écris des équations cartésiennes de la droite : (a) par $A(2\\,;-1\\,;3)$, de vecteur directeur $(-1\\,;2\\,;-1)$ ; (b) par $A(8\\,;3\\,;2)$, de vecteur directeur $(2\\,;0\\,;1)$ ; (c) par $A(2\\,;5\\,;-1)$ et $B(2\\,;5\\,;4)$." },
      { cle: "éliminer λ dans un système", enonce: "Élimine le paramètre dans $\\begin{cases} x = 1 + \\lambda \\\\ y = -1 + 2\\lambda \\\\ z = 1 - \\lambda \\end{cases}$. Que décrivent les équations obtenues ?" },
      { cle: "de cartésiennes à paramétriques", enonce: "Écris des équations paramétriques de la droite $d \\equiv \\begin{cases} 2x + 3y - z = 1 \\\\ x + y + z = 2 \\end{cases}$ et donne un vecteur directeur de $d$." },
    ],
    'equations-plan': [
      { cle: "le plan par trois points", enonce: "Écris l'équation vectorielle et des équations paramétriques du plan qui passe par $A(1\\,;3\\,;7)$, $B(5\\,;2\\,;1)$ et $C(7\\,;8\\,;9)$. Vérifie d'abord que les trois points ne sont pas alignés." },
      { cle: "des plans dans un pavé", enonce: "$OABCDEFG$ est un pavé droit ($O$ origine, $A$ sur $Ox$, $C$ sur $Oy$, $D$ sur $Oz$ ; $E$, $F$, $G$ au-dessus de $A$, $B$, $C$). Dans quel plan est le point $P$ si : (1) $\\vec{AP} = \\lambda\\vec{AB} + \\mu\\vec{OA}$ ; (2) $\\vec{AP} = \\lambda\\vec{AB} + \\mu\\vec{AE}$ ; (3) $\\vec{AP} = \\lambda\\vec{AE} + \\mu\\vec{OC}$ ?" },
    ],
    'equation-cartesienne-plan': [
      { cle: "éliminer λ puis μ", enonce: "Trouve une équation cartésienne du plan $\\pi \\equiv \\begin{cases} x = 1 + 4\\lambda + 6\\mu \\\\ y = 3 - \\lambda + 5\\mu \\\\ z = 7 - 6\\lambda + 2\\mu \\end{cases}$ en éliminant les paramètres." },
      { cle: "un paramètre disparaît vite", enonce: "Trouve une équation cartésienne du plan $\\pi \\equiv \\begin{cases} x = 1 + 2\\lambda + 5\\mu \\\\ y = 6 - \\lambda - 2\\mu \\\\ z = 7 + 3\\lambda \\end{cases}$." },
      { cle: "un plan parallèle à un axe", enonce: "Le pavé $OABCDEFG$ a pour sommets $O(0\\,;0\\,;0)$, $A(2\\,;0\\,;0)$, $C(0\\,;3\\,;0)$ et $D(0\\,;0\\,;4)$ ($E$, $F$, $G$ au-dessus de $A$, $B$, $C$). Trouve une équation cartésienne du plan des points $P$ tels que $\\vec{AP} = \\lambda\\vec{AG} + \\mu\\vec{AE}$. Que remarques-tu ?" },
      { cle: "ce système décrit-il une droite ?", enonce: "Le système $\\begin{cases} 2x - 4y + 3z - 1 = 0 \\\\ 3x - 6y + 4{,}5z + 7 = 0 \\end{cases}$ est-il un système d'équations cartésiennes d'une droite ? Justifie." },
    ],
    'vecteur-normal': [
      { cle: "un point est dans le plan quand n · AP = 0", enonce: "Dans un repère orthonormé, le plan $\\pi$ passe par $A(x_A\\,;y_A\\,;z_A)$ et a pour vecteur normal $\\vec{n}(a\\,;b\\,;c)$. Démontre que $P(x\\,;y\\,;z)$ est dans $\\pi$ si et seulement si $a(x - x_A) + b(y - y_A) + c(z - z_A)$ $= 0$." },
      { cle: "(a ; b ; c) est normal au plan ax + by + cz = d", enonce: "Démontre que, dans un repère orthonormé, toute équation $ax + by + cz = d$ avec $(a\\,;b\\,;c) \\neq (0\\,;0\\,;0)$ est l'équation d'un plan dont $(a\\,;b\\,;c)$ est un vecteur normal." },
      { cle: "un point et un vecteur normal", enonce: "Écris une équation cartésienne du plan qui passe par $A(2\\,;5\\,;8)$, de vecteur normal $\\vec{n}(3\\,;9\\,;4)$." },
      { cle: "le plan perpendiculaire à une droite", enonce: "$A(1\\,;2\\,;5)$, $B(3\\,;9\\,;1)$ et $C(-1\\,;1\\,;3)$. Trouve une équation du plan $\\pi$ perpendiculaire à $(AB)$ qui passe par $C$, puis dis si $D(1\\,;1\\,;4)$ et $E(3\\,;-1\\,;2)$ sont dans $\\pi$." },
      { cle: "un vecteur normal à partir des équations paramétriques", enonce: "Trouve un vecteur normal et une équation cartésienne du plan $\\alpha \\equiv \\begin{cases} x = -2 + 4\\lambda + 2\\mu \\\\ y = 4 + 3\\lambda - \\mu \\\\ z = -5 - \\lambda + \\mu \\end{cases}$." },
    ],
    'traces-plan': [
      { cle: "les traces de 4x + 6y + 3z = 12", enonce: "Représente le plan $\\pi \\equiv 4x + 6y + 3z = 12$ par ses traces sur les plans du repère." },
      { cle: "un plan parallèle à l'axe Oy", enonce: "Représente le plan $\\pi \\equiv 4x + 3z = 12$. Explique pourquoi il est parallèle à un axe du repère." },
      { cle: "un plan par trois points des axes", enonce: "Un plan $\\pi$ coupe les axes en $A(1\\,;0\\,;0)$, $B(0\\,;3\\,;0)$ et $C(0\\,;0\\,;-2)$. Vérifie que $x + \\dfrac{y}{3} - \\dfrac{z}{2} = 1$ est une équation de $\\pi$." },
    ],
    'matrices-determinants': [
      { cle: "lire une matrice", enonce: "$A = \\begin{pmatrix} 4 & -2 & 0 & 3{,}5 \\\\ 4{,}2 & 3 & -4 & 7 \\\\ 0{,}25 & 0{,}5 & 1 & 2 \\end{pmatrix}$ et $B = \\begin{pmatrix} 1 & 2 & 0 \\\\ 0 & 3 & 2 \\\\ 1 & 0 & 4 \\end{pmatrix}$. Donne le genre de chaque matrice, puis les termes $a_{23}$ et $a_{14}$ de $A$." },
      { cle: "un déterminant d'ordre 2", enonce: "Calcule $\\begin{vmatrix} 1 & 3 \\\\ 5 & 2 \\end{vmatrix}$." },
      { cle: "la règle de Sarrus", enonce: "Calcule $\\begin{vmatrix} 3 & 0 & 1 \\\\ 4 & 2 & -1 \\\\ 2 & 1 & -2 \\end{vmatrix}$ par la règle de Sarrus." },
      { cle: "si cela a un sens", enonce: "Calcule le déterminant de $A = \\begin{pmatrix} 3 & 2 \\\\ 1 & 4 \\end{pmatrix}$, $B = \\begin{pmatrix} 2 & 1 & 0 \\\\ 1 & 2 & 3 \\\\ 2 & 1 & 4 \\end{pmatrix}$ et $C = \\begin{pmatrix} 1 & 3 & 2 \\\\ 5 & 4 & 1 \\end{pmatrix}$, si cela a un sens." },
    ],
    'mineurs-cofacteurs': [
      { cle: "deux mineurs, deux cofacteurs", enonce: "$A = \\begin{pmatrix} 2 & 6 & 3 \\\\ 1 & 4 & 1 \\\\ 0 & 5 & 1 \\end{pmatrix}$. Calcule le mineur et le cofacteur de $a_{22}$, puis de $a_{23}$." },
      { cle: "développer suivant la première ligne", enonce: "Démontre qu'un déterminant d'ordre 3 est égal à la somme des produits des termes de sa première ligne par leurs cofacteurs." },
      { cle: "développer suivant une colonne", enonce: "Calcule $\\begin{vmatrix} 2 & 6 & 3 \\\\ 1 & 4 & 1 \\\\ 0 & 5 & 1 \\end{vmatrix}$ en développant suivant la deuxième colonne, puis contrôle par la règle de Sarrus." },
    ],
    'proprietes-determinants': [
      { cle: "les propriétés à l'ordre 2", enonce: "Démontre, pour un déterminant d'ordre 2 : permuter deux lignes change son signe ; multiplier une ligne par $r$ le multiplie par $r$ ; ajouter à une ligne un multiple de l'autre ne le change pas ; deux lignes proportionnelles le rendent nul." },
      { cle: "les propriétés à l'ordre 3", enonce: "Démontre, pour un déterminant d'ordre 3, que deux lignes égales le rendent nul et qu'ajouter à une ligne un multiple d'une autre ligne ne le change pas." },
      { cle: "créer des zéros avant de développer", enonce: "Calcule $\\begin{vmatrix} 4 & 3 & 5 \\\\ 1 & 2 & 3 \\\\ 2 & 1 & 2 \\end{vmatrix}$ en faisant d'abord apparaître des zéros dans une colonne." },
      { cle: "sortir des facteurs", enonce: "Calcule $\\begin{vmatrix} 19 & 1 & 5 \\\\ 19 & -1 & 5 \\\\ 19 & 1 & -5 \\end{vmatrix}$ par la méthode la plus directe." },
      { cle: "un déterminant nul sans calcul", enonce: "Montre, sans le développer, que $\\begin{vmatrix} a + d & a & 2 \\\\ b + 2d & b & 4 \\\\ c + 3d & c & 6 \\end{vmatrix} = 0$ pour tous réels $a$, $b$, $c$, $d$." },
    ],
    'plan-par-determinant': [
      { cle: "le déterminant nul décrit le plan π", enonce: "Démontre que le plan par $A$, de vecteurs directeurs non parallèles $\\vec{u}$ et $\\vec{v}$, a pour équation $\\begin{vmatrix} x - x_A & x_u & x_v \\\\ y - y_A & y_u & y_v \\\\ z - z_A & z_u & z_v \\end{vmatrix} = 0$." },
      { cle: "le plan par A, B, C avec un déterminant", enonce: "Trouve, à l'aide d'un déterminant, une équation cartésienne du plan par $A(1\\,;3\\,;7)$, $B(5\\,;2\\,;1)$ et $C(7\\,;8\\,;9)$." },
      { cle: "vérifier d'abord que les points ne sont pas alignés", enonce: "Vérifie que $A(3\\,;-1\\,;2)$, $B(4\\,;-1\\,;-1)$ et $C(2\\,;0\\,;2)$ ne sont pas alignés, puis trouve une équation cartésienne du plan $(ABC)$ à l'aide d'un déterminant." },
    ],
    'parallelisme-orthogonalite': [
      { cle: "plans perpendiculaires et vecteurs normaux", enonce: "Dans un repère orthonormé, démontre que les plans $ax + by + cz = d$ et $a'x + b'y + c'z = d'$ sont perpendiculaires si et seulement si $aa' + bb' + cc' = 0$." },
      { cle: "plans parallèles, plans perpendiculaires", enonce: "Quelle est la position des plans : (a) $3x + 4{,}5y + 4z = 3$ et $6x + 9y + 8z = 1$ ; (b) $3x + 2y - z = 1$ et $-x + 4y + 5z = 0$ ? Justifie." },
      { cle: "vrai ou faux ?", enonce: "Vrai ou faux ? Justifie. (1) La droite de vecteur directeur $(2a\\,;2b\\,;2c)$ est parallèle au plan $ax + by + cz = 0$. (2) La droite $\\begin{cases} x = 2 + \\lambda \\\\ y = -2\\lambda \\\\ z = -1 + 3\\lambda \\end{cases}$ est parallèle au plan $x + 2y + z = 3$. (3) La droite $\\dfrac{x - 1}{3} = \\dfrac{2y + 1}{2} = \\dfrac{2 - z}{3}$ perce le plan $2x - 3y + 4z = 7$." },
      { cle: "trouver le paramètre m", enonce: "(a) Trouve $m$ pour que $d_1 \\equiv \\dfrac{x + 2}{3} = \\dfrac{y}{2} = z + 1$ et $d_2 \\equiv \\dfrac{x - 2}{2} = y + 2 = \\dfrac{z}{m}$ soient orthogonales. (b) Trouve $m$ pour que les plans $x + my - z + 5 = 0$ et $2mx - y + 2z = 0$ soient perpendiculaires." },
      { cle: "trier huit plans", enonce: "Parmi $\\pi_1 \\equiv 2x - 3y + 5z = 7$, $\\pi_2 \\equiv -3x - y + 2z = 1$, $\\pi_3 \\equiv x - y - z = 2$, $\\pi_4 \\equiv x - 2z = 5$, $\\pi_5 \\equiv 2x - 5y + z = 3$, $\\pi_6 \\equiv 3x + y - 2z = 8$, $\\pi_7 \\equiv 2x - 4z + 3 = 0$ et $\\pi_8 \\equiv x + 2z = -3$, cite les plans parallèles et les plans perpendiculaires." },
    ],
    'intersections': [
      { cle: "trouver un point de percée", enonce: "Trouve le point de percée de la droite $d \\equiv \\begin{cases} x = 3 - \\lambda \\\\ y = 2 + 4\\lambda \\\\ z = -1 + 2\\lambda \\end{cases}$ dans le plan $\\gamma \\equiv 4x - 3y + z - 1 = 0$." },
      { cle: "une droite parallèle au plan", enonce: "La droite $d \\equiv \\begin{cases} x = -2 + 3\\lambda \\\\ y = 1 - 4\\lambda \\\\ z = -5 + 4\\lambda \\end{cases}$ et le plan $\\pi \\equiv 4x - 3y - 6z - 5 = 0$ ont-ils des points communs ? Justifie." },
      { cle: "une droite donnée par deux plans", enonce: "Vérifie que la droite $d \\equiv \\begin{cases} 5x - 3y + 2z = 5 \\\\ 2x - y - z = 1 \\end{cases}$ est incluse dans le plan $\\pi \\equiv 4x - 3y + 7z = 7$." },
      { cle: "sécantes ou gauches ?", enonce: "Donne la position des droites, et leur point commun s'il existe : (a) $d_1 \\equiv x - 1 = \\dfrac{y - 1}{2} = \\dfrac{z - 1}{3}$ et $d_2 \\equiv \\dfrac{x - 2}{2} = y - 3 = \\dfrac{z - 4}{4}$ ; (b) $d_1 \\equiv \\begin{cases} x = 3 + \\lambda \\\\ y = \\lambda \\\\ z = 1 + 3\\lambda \\end{cases}$ et $d_2 \\equiv \\begin{cases} x = -1 + \\mu \\\\ y = 2 - 2\\mu \\\\ z = 4 + 3\\mu \\end{cases}$." },
    ],
    'distances': [
      { cle: "distance à un plan, par le pied de la perpendiculaire", enonce: "Calcule la distance du point $B(-2\\,;-4\\,;3)$ au plan $\\alpha \\equiv 2x - y + 2z + 3 = 0$ en cherchant le pied de la perpendiculaire au plan issue de $B$." },
      { cle: "la formule de la distance à un plan", enonce: "Dans un repère orthonormé, démontre que la distance du point $P(x_P\\,;y_P\\,;z_P)$ au plan $ax + by + cz = d$ vaut $\\dfrac{|ax_P + by_P + cz_P - d|}{\\sqrt{a^2 + b^2 + c^2}}$." },
      { cle: "avec la formule", enonce: "Calcule : (a) la distance de $A(0\\,;3\\,;2)$ au plan $z = 0$ ; (b) la distance de $B(-2\\,;-4\\,;3)$ au plan $2x - y + 2z + 3 = 0$ ; (c) la distance entre les plans parallèles $2x + 3y - z + 1 = 0$ et $2x + 3y - z - 5 = 0$." },
      { cle: "distance à une droite", enonce: "Calcule la distance du point $A(1\\,;1\\,;1)$ à la droite $d \\equiv \\begin{cases} x = 11 + 2\\lambda \\\\ y = 18 + 5\\lambda \\\\ z = 4 - 2\\lambda \\end{cases}$." },
      { cle: "dans un cube, sans repère puis avec", enonce: "Un cube $ABCDEFGH$ a des arêtes de longueur $2$ ($E$, $F$, $G$, $H$ au-dessus de $A$, $B$, $C$, $D$). $P$ est le centre de la face $EFGH$. Calcule la distance de $P$ à la droite $(AB)$." },
    ],
    'perpendiculaire-commune': [
      { cle: "une perpendiculaire commune", enonce: "Trouve les pieds de la perpendiculaire commune et la distance des droites gauches $d_1 \\equiv \\dfrac{x + 2}{3} = \\dfrac{y}{2} = z + 1$ et $d_2 \\equiv \\begin{cases} x = 4 + 3\\mu \\\\ y = 1 - 2\\mu \\\\ z = -5 - 4\\mu \\end{cases}$." },
    ],
    'systemes-substitution': [
      { cle: "substitution, une solution unique", enonce: "Résous par substitution $\\begin{cases} 3x_1 + 2x_2 + 3x_3 = -5 \\\\ 2x_1 - 5x_2 - 3x_3 = 4 \\\\ 2x_1 + 3x_2 - x_3 = 12 \\end{cases}$." },
      { cle: "substitution, un système impossible", enonce: "Résous par substitution $\\begin{cases} 2x_1 - 5x_2 - 3x_3 = 4 \\\\ 3x_1 + 2x_2 + 3x_3 = -5 \\\\ 4x_1 + 9x_2 + 9x_3 = 12 \\end{cases}$." },
      { cle: "substitution, une infinité de solutions", enonce: "Résous par substitution $\\begin{cases} 2x_1 - 2x_2 + 3x_3 = 3 \\\\ 3x_1 - 2x_2 - 3x_3 = 2 \\\\ -4x_1 + 2x_2 + 9x_3 = -1 \\end{cases}$." },
      { cle: "trois fois la même équation", enonce: "Résous $\\begin{cases} 3x_1 + 2x_2 + \\tfrac{2}{3}x_3 = 2 \\\\ -9x_1 - 6x_2 - 2x_3 = -6 \\\\ -6x_1 - 4x_2 - \\tfrac{4}{3}x_3 = -4 \\end{cases}$." },
      { cle: "deux solutions donnent une infinité de solutions", enonce: "Démontre que si un système d'équations linéaires à trois inconnues a deux solutions distinctes, il en a une infinité." },
      { cle: "des ensembles de solutions possibles ?", enonce: "Ces ensembles peuvent-ils être l'ensemble des solutions d'un système linéaire à trois inconnues ? (a) $\\{(3\\,;4\\,;-2)\\}$ ; (b) $\\{(3\\,;4\\,;-2)\\,;(1\\,;6\\,;-1)\\}$ ; (c) $\\varnothing$ ; (d) tous les triplets de réels ; (e) le plan des points $(2\\lambda + 5\\mu\\,;2\\lambda + 3\\mu\\,;\\lambda + 4\\mu - 2)$ avec, en plus, le point $(12\\,;8\\,;7)$. Justifie." },
    ],
    'methode-gauss': [
      { cle: "Gauss pas à pas", enonce: "Résous par la méthode de Gauss $\\begin{cases} x + y + z = 6 \\\\ 2x - y + 3z = 8 \\\\ 2x - 2y + z = -5 \\end{cases}$ et interprète géométriquement la solution." },
      { cle: "Gauss, avec des coefficients moins simples", enonce: "Résous par la méthode de Gauss $\\begin{cases} 3x_1 + 2x_2 + 3x_3 = -5 \\\\ 2x_1 - 5x_2 - 3x_3 = 4 \\\\ 2x_1 + 3x_2 - x_3 = 12 \\end{cases}$." },
      { cle: "Gauss, une infinité de solutions", enonce: "Résous par la méthode de Gauss $\\begin{cases} 2x_1 - 2x_2 + 3x_3 = 3 \\\\ 3x_1 - 2x_2 - 3x_3 = 2 \\\\ -4x_1 + 2x_2 + 9x_3 = -1 \\end{cases}$." },
      { cle: "deux systèmes rectangulaires", enonce: "Résous (a) $\\begin{cases} 3x_1 - 2x_2 + 4x_3 = 1 \\\\ x_1 - 3x_2 + 5x_3 = -4 \\end{cases}$ et (b) $\\begin{cases} 3x_1 + 2x_2 = -1 \\\\ 2x_1 + x_2 = 5 \\\\ x_1 + x_2 = 3 \\end{cases}$." },
    ],
    'regle-cramer': [
      { cle: "la règle de Cramer pour deux équations", enonce: "Soit $\\begin{cases} ax + by = e \\\\ cx + dy = f \\end{cases}$ avec $ad - cb \\neq 0$. Démontre que ce système a une seule solution, donnée par la règle de Cramer." },
      { cle: "la règle de Cramer pour trois équations", enonce: "Démontre qu'un système de trois équations à trois inconnues dont la matrice des coefficients a un déterminant non nul a une seule solution, et que $x_1 = \\dfrac{\\det A_1}{\\det A}$." },
      { cle: "Cramer pour deux inconnues", enonce: "Résous par la règle de Cramer $\\begin{cases} 2v + 3w = 3 \\\\ 4v + 5w = 4 \\end{cases}$." },
      { cle: "Cramer pour trois inconnues", enonce: "Résous par la règle de Cramer $\\begin{cases} 3x_1 + 2x_2 + 3x_3 = -5 \\\\ 2x_1 - 5x_2 - 3x_3 = 4 \\\\ 2x_1 + 3x_2 - x_3 = 12 \\end{cases}$." },
      { cle: "une solution unique ou non ?", enonce: "Avec le moins de calculs possible, dis si ces systèmes ont une solution unique. (a) $\\begin{cases} 2x + 2y + 3z = 1 \\\\ x + y + z = -1 \\\\ x + y + z = 7 \\end{cases}$ (b) $\\begin{cases} 5x - 2y + 3z = 6 \\\\ 4x - y + 2z = -5 \\end{cases}$ (c) $\\begin{cases} 3x - 2y + z = 1 \\\\ 36x - 24y + 12z = 12 \\\\ 2x - 7y - z = 2 \\end{cases}$ (d) $\\begin{cases} 5x - 4y + 2z = 3 \\\\ 4x + 2y - z = 9 \\\\ 2x + 3y - z = 2 \\end{cases}$" },
    ],
    'interpretation-geometrique': [
      { cle: "quelle est l'intersection des trois plans ?", enonce: "Détermine l'intersection des trois plans et décris leur position : (a) $x + 2y + 4z = 1$, $3x - y + z = 2$, $-x + 5y + 7z = 4$ ; (b) $-x + 3y + z = 1$, $3x - 2y + 3z = -1$, $2x + y + 4z = 0$." },
      { cle: "lire une matrice échelonnée", enonce: "En résolvant par la méthode de Gauss un système de trois plans, on obtient la matrice échelonnée $\\left(\\begin{array}{ccc|c} 1 & 3 & 2 & 6 \\\\ 0 & 3 & -4 & -1 \\\\ 0 & 0 & 0 & 0 \\end{array}\\right)$. Que peut-on dire de l'intersection des trois plans ?" },
    ],
    'discussion-parametre': [
      { cle: "discuter un système de deux équations", enonce: "Discute, selon les valeurs du réel $m$, le système $\\begin{cases} mx_1 - x_2 = 1 \\\\ 2x_1 - 2x_2 = 4 \\end{cases}$." },
      { cle: "discuter par la méthode de Gauss", enonce: "Discute, selon les valeurs du réel $m$, le système $\\begin{cases} x_1 + x_2 + 2x_3 = 1 \\\\ (2m + 2)x_1 + (2m + 1)x_2 + (3m - 3)x_3 = 4 \\\\ x_1 + 3x_2 - 3x_3 = 2m - 1 \\end{cases}$." },
      { cle: "discuter par la règle de Cramer", enonce: "Discute, selon les valeurs du réel $m$, le système $\\begin{cases} x_1 + x_2 + mx_3 = 1 \\\\ x_1 + mx_2 + x_3 = m \\\\ mx_1 + x_2 + x_3 = m^2 \\end{cases}$." },
    ],
  },
  'geometrie-vectorielle': {
  // 5e (6h), « Géométrie vectorielle du plan et de l'espace » (chantier COURS, 13/12/2026). Appariement PAR CLÉ — la clé est le badge du
  // bloc `exemple` ou le label de l'`exempleLibre`. Sommets ABCDEFGH : E au-dessus de A, F de B, G de C, H de D.
    'repere-espace': [
      { cle: "représenter le point A(1 ; 2 ; 3)", enonce: "Représente le point $A(1\\,;2\\,;3)$ dans un repère orthonormé de l'espace. Explique ta construction." },
      { cle: "un point au-dessus, un point en dessous", enonce: "Représente les points $A(1\\,;2\\,;3)$ et $B(-2\\,;1\\,;-2)$ dans un même repère orthonormé de l'espace." },
      { cle: "les sommets d'un parallélépipède", enonce: "Le parallélépipède rectangle $OABCDEFG$ a $O$ pour sommet ; $A$ est sur l'axe $Ox$, $C$ sur l'axe $Oy$ et $D$ sur l'axe $Oz$, avec $|OA| = 2$, $|OC| = 4$ et $|OD| = 3$. $E$, $F$ et $G$ sont au-dessus de $A$, $B$ et $C$. Donne les coordonnées des huit sommets." },
    ],
    'vecteurs-espace': [
      { cle: "vecteurs égaux dans un cube", enonce: "Dans un cube $ABCDEFGH$ ($E$ au-dessus de $A$, $F$ de $B$, $G$ de $C$, $H$ de $D$), cite tous les vecteurs nommés par deux sommets qui sont égaux à $\\vec{AE}$, puis ceux qui sont opposés à $\\vec{AB}$. Justifie." },
    ],
    'somme-chasles': [
      { cle: "Démonstration — l'associativité, avec trois vecteurs de l'espace", enonce: "Démontre que pour tous vecteurs $\\vec{u}$, $\\vec{v}$, $\\vec{w}$ de l'espace, $(\\vec{u} + \\vec{v}) + \\vec{w} = \\vec{u} + (\\vec{v} + \\vec{w})$." },
      { cle: "la diagonale d'un parallélépipède", enonce: "$ABCDEFGH$ est un parallélépipède rectangle. Écris $\\vec{AB} + \\vec{DH} + \\vec{EH}$ comme un seul vecteur nommé par deux sommets." },
      { cle: "quatre sommes dans un cube", enonce: "$ABCDEFGH$ est un cube. Écris chaque somme comme un seul vecteur nommé par deux sommets : $\\vec{CD} + \\vec{CG}$ ; $\\vec{AE} + \\vec{FG}$ ; $\\vec{EF} + \\vec{BF}$ ; $\\vec{AC} + \\vec{HD}$." },
      { cle: "Démonstration — deux vecteurs parallèles dans un parallélépipède", enonce: "$ABCDEFGH$ est un parallélépipède rectangle. Démontre que les vecteurs $\\vec{BA} + \\vec{DB} + \\vec{BF}$ et $\\vec{FC}$ sont colinéaires." },
    ],
    'produit-reel': [
      { cle: "trois points définis dans un cube", enonce: "$ABCDEFGH$ est un cube. Place les points $M$, $P$ et $N$ tels que $\\vec{AM} = \\vec{CG} + \\dfrac{1}{2}\\vec{FG}$, $\\vec{EP} = \\dfrac{1}{2}\\vec{AB} + \\dfrac{1}{2}\\vec{AC}$ et $\\vec{AN} = \\dfrac{1}{2}\\vec{BF} + \\vec{BC}$. Justifie." },
      { cle: "un point défini par une égalité", enonce: "Le point $M$ vérifie $2\\vec{MA} + \\vec{MB} = \\vec{0}$. Exprime $\\vec{AM}$ en fonction de $\\vec{AB}$ et situe $M$." },
    ],
    'composantes': [
      { cle: "composantes de AB dans l'espace", enonce: "On donne $A(1\\,;-1\\,;2)$ et $B(2\\,;3\\,;-1)$. Calcule les composantes de $\\vec{AB}$." },
      { cle: "une combinaison de vecteurs", enonce: "On donne $A(1\\,;2\\,;-1)$, $B(2\\,;1\\,;0)$, $C(3\\,;2\\,;-7)$ et $D(1\\,;1\\,;1)$. Soit $\\vec{u} = \\vec{AB}$ et $\\vec{v} = \\vec{CD}$. Calcule les composantes de $2\\vec{u} - 3\\vec{v}$." },
      { cle: "un point défini par une égalité vectorielle", enonce: "On donne $A(1\\,;2\\,;-1)$, $B(2\\,;1\\,;0)$ et $C(3\\,;2\\,;-7)$. Calcule les coordonnées du point $M$ tel que $\\vec{BM} = \\dfrac{1}{2}\\vec{AC}$." },
      { cle: "Démonstration — les coordonnées du milieu", enonce: "Démontre que le milieu $M$ du segment $[AB]$ a pour coordonnées $\\left(\\dfrac{x_A+x_B}{2}\\,;\\dfrac{y_A+y_B}{2}\\,;\\dfrac{z_A+z_B}{2}\\right)$." },
      { cle: "Démonstration — les coordonnées du centre de gravité", enonce: "Démontre que le centre de gravité $G$ du triangle $ABC$ a pour coordonnées les moyennes des coordonnées des trois sommets." },
      { cle: "milieu, centre de gravité et quatrième sommet", enonce: "On donne $A(2\\,;0\\,;1)$, $B(-1\\,;3\\,;4)$ et $C(5\\,;3\\,;-2)$. Calcule les coordonnées du centre de gravité $G$ du triangle $ABC$, puis celles du point $D$ tel que $ABCD$ soit un parallélogramme." },
      { cle: "le centre d'un parallélépipède", enonce: "Le parallélépipède rectangle $OABCDEFG$ a pour sommets $O(0\\,;0\\,;0)$, $A(2\\,;0\\,;0)$, $F(2\\,;4\\,;3)$ et $G(0\\,;4\\,;3)$. Calcule le milieu $K$ de $[AG]$ et vérifie que c'est aussi le milieu de $[OF]$." },
    ],
    'norme-distance': [
      { cle: "Démonstration — la norme, par Pythagore deux fois", enonce: "Démontre que, dans un repère orthonormé de l'espace, la norme du vecteur $\\vec{u}\\begin{pmatrix} x \\\\ y \\\\ z \\end{pmatrix}$ vaut $\\sqrt{x^2 + y^2 + z^2}$." },
      { cle: "la diagonale d'un parallélépipède", enonce: "Dans un repère orthonormé, $E(2\\,;0\\,;3)$ et $F(2\\,;4\\,;3)$ sont deux sommets d'un parallélépipède rectangle de sommet $O$. Calcule $|OE|$ et $|OF|$." },
      { cle: "la distance entre les deux avions", enonce: "Depuis une tour de contrôle (origine du repère, en km : $x$ vers l'est, $y$ vers le nord, $z$ vers le haut), deux avions sont repérés par les vecteurs $\\begin{pmatrix} 1 \\\\ 4 \\\\ 0{,}7 \\end{pmatrix}$ et $\\begin{pmatrix} 5 \\\\ 6 \\\\ 4{,}2 \\end{pmatrix}$. Calcule la distance de chaque avion à la tour, puis la distance entre les deux avions." },
      { cle: "distance avec un paramètre", enonce: "On donne $A(1\\,;2\\,;0)$ et $B(x\\,;4\\,;-1)$. Pour quelles valeurs de $x$ a-t-on $|AB| = 3$ ?" },
      { cle: "nature d'un triangle de l'espace", enonce: "On donne $A(2\\,;0\\,;1)$, $B(3\\,;2\\,;3)$ et $C(4\\,;1\\,;-1)$. Détermine la nature du triangle $ABC$." },
    ],
    'colinearite-alignement': [
      { cle: "trois points alignés", enonce: "Les points $A(1\\,;2\\,;3)$, $B(2\\,;-1\\,;4)$ et $C(3\\,;-4\\,;5)$ sont-ils alignés ? Justifie." },
      { cle: "trois points non alignés", enonce: "Les points $A(1\\,;-2\\,;0)$, $B(0\\,;1\\,;3)$ et $C(-1\\,;2\\,;1)$ sont-ils alignés ? Justifie." },
      { cle: "colinéarité avec un paramètre", enonce: "On donne $A(1\\,;2\\,;-1)$, $B(-3\\,;m\\,;1)$, $C(2\\,;-1\\,;2)$ et $D(0\\,;2\\,;3)$. Quelle valeur faut-il donner à $m$ pour que $\\vec{AB}$ et $\\vec{CD}$ soient colinéaires ?" },
      { cle: "Démonstration — une diagonale passe par un centre de gravité", enonce: "$ABCDEFGH$ est un parallélépipède et $K$ le centre de gravité du triangle $EBG$. Démontre que les points $D$, $K$ et $F$ sont alignés." },
      { cle: "Pour aller plus loin — un quadrilatère gauche cache un parallélogramme", enonce: "$M$, $N$, $P$, $Q$ sont quatre points de l'espace. On place $A$ sur $[MN]$ et $B$ sur $[MQ]$ avec $\\vec{MA} = \\dfrac{1}{5}\\vec{MN}$ et $\\vec{MB} = \\dfrac{1}{5}\\vec{MQ}$, puis $C$ sur $[PQ]$ et $D$ sur $[PN]$ avec $\\vec{PC} = \\dfrac{1}{5}\\vec{PQ}$ et $\\vec{PD} = \\dfrac{1}{5}\\vec{PN}$. Démontre que $ABCD$ est un parallélogramme." },
    ],
    'coplanarite': [
      { cle: "Démonstration — quatre points coplanaires", enonce: "Soit $A$, $B$, $C$ trois points non alignés et $D$ un point de l'espace. Démontre que $A$, $B$, $C$, $D$ sont coplanaires si et seulement s'il existe deux réels $r$ et $s$ tels que $\\vec{AD} = r\\vec{AB} + s\\vec{AC}$." },
      { cle: "un point dans le plan (ABC) : trouver m", enonce: "On donne $A(1\\,;-2\\,;0)$, $B(0\\,;1\\,;3)$ et $C(-1\\,;2\\,;1)$. Vérifie que ces points ne sont pas alignés, puis détermine $m$ pour que $D(2\\,;-3\\,;m)$ appartienne au plan $(ABC)$." },
      { cle: "Démonstration — deux droites sécantes donnent quatre points coplanaires", enonce: "Les points $A$, $B$, $C$, $D$, $E$ de l'espace vérifient $\\vec{AE} + 2\\vec{BE} = \\vec{0}$ et $\\vec{CE} + 3\\vec{DE} = \\vec{0}$. Démontre que $A$, $B$, $C$ et $D$ sont coplanaires." },
      { cle: "Pour aller plus loin — un losange dans un cube", enonce: "Un cube $ABCDEFGH$ d'arête $4$ est placé dans un repère orthonormé : $A(0\\,;0\\,;0)$, $B(4\\,;0\\,;0)$, $D(0\\,;4\\,;0)$, $E(0\\,;0\\,;4)$. $I$ est le milieu de $[AE]$ et $J$ celui de $[CG]$. Démontre que $H$, $I$, $B$, $J$ sont coplanaires, puis calcule l'aire du quadrilatère $HIBJ$." },
      { cle: "décomposer selon trois vecteurs", enonce: "Décompose $\\vec{u}\\begin{pmatrix} 5 \\\\ 1 \\\\ 3 \\end{pmatrix}$ selon $\\vec{v}\\begin{pmatrix} 1 \\\\ 1 \\\\ 0 \\end{pmatrix}$, $\\vec{w}\\begin{pmatrix} 1 \\\\ -1 \\\\ 0 \\end{pmatrix}$ et $\\vec{t}\\begin{pmatrix} 0 \\\\ 0 \\\\ 1 \\end{pmatrix}$." },
    ],
    'travail-force': [
      { cle: "travail moteur, travail résistant", enonce: "Un tracteur tire une remorque avec une force de $1\\,800$ N sur $100$ m, dans le sens du déplacement. Un cycliste freine dans une descente avec une force de $50$ N sur $10$ m. Calcule le travail de chacune de ces forces et dis s'il est moteur ou résistant." },
      { cle: "le cheval et le wagonnet", enonce: "Un cheval tire un wagonnet sur $100$ m avec une force de $1\\,800$ N qui fait un angle de $30^\\circ$ avec les rails. Puis, sur $350$ m, il tire avec une force de $1\\,500$ N sous un angle de $45^\\circ$. Calcule le travail effectué sur chaque trajet." },
      { cle: "retenir un chariot dans une descente", enonce: "Dans une descente, une personne retient un chariot avec une corde qui tire vers le haut de la pente, avec une force de $20$ N faisant un angle de $30^\\circ$ avec la pente. Le chariot descend de $50$ m. Calcule le travail de cette force." },
      { cle: "le monte-charge", enonce: "Un monte-charge soulève un meuble de $50$ kg de $6$ m. Le travail à fournir est-il d'environ $300$ J ou de $3\\,000$ J ? Justifie ($g = 9{,}81$ N/kg)." },
      { cle: "Pour aller plus loin — le funiculaire et le train de charbon", enonce: "a) Un funiculaire hisse une cabine de $1{,}5$ tonne le long d'une pente de $30^\\circ$, pour un dénivelé de $120$ m. Calcule le travail que doit fournir le moteur. b) Un train de charbon de $1\\,800$ tonnes descend une pente de $2\\,\\%$ sur $2\\,500$ m à vitesse constante. Calcule le travail résistant des freins ($g = 9{,}81$ N/kg)." },
    ],
    'produit-scalaire': [
      { cle: "deux produits scalaires", enonce: "Calcule $\\vec{u} \\cdot \\vec{v}$ si $\\|\\vec{u}\\| = 6$, $\\|\\vec{v}\\| = 7$ et l'angle entre les deux vecteurs vaut $40^\\circ$, puis si $\\|\\vec{u}\\| = 4{,}5$, $\\|\\vec{v}\\| = 3{,}2$ et l'angle vaut $160^\\circ$." },
      { cle: "retrouver l'angle", enonce: "On sait que $\\|\\vec{r}\\| = 3$, $\\|\\vec{s}\\| = 2$ et $\\vec{r} \\cdot \\vec{s} = 4{,}6$. Calcule l'angle entre $\\vec{r}$ et $\\vec{s}$. Est-il possible d'avoir $\\vec{r} \\cdot \\vec{s} = 7$ ? Justifie." },
    ],
    'projection-orthogonale': [
      { cle: "Démonstration — le produit scalaire par projection", enonce: "Soit $\\vec{AB}$ et $\\vec{AC}$ deux vecteurs non nuls et $E$ la projection orthogonale de $C$ sur $(AB)$. Démontre que $\\vec{AB} \\cdot \\vec{AC} = \\vec{AB} \\cdot \\vec{AE}$, en distinguant le cas d'un angle aigu, obtus ou droit." },
      { cle: "sur un quadrillage", enonce: "Sur un quadrillage d'unité $1$, on donne $A(0\\,;0)$, $B(4\\,;0)$, $C(1\\,;1)$ et $D(4\\,;4)$. Calcule $\\vec{AB} \\cdot \\vec{CD}$ par projection." },
      { cle: "dans un triangle équilatéral", enonce: "$ABC$ est un triangle équilatéral de côté $1$, $P$ le milieu de $[BC]$ et $R$ le milieu de $[AB]$. Calcule $\\vec{AB} \\cdot \\vec{AC}$, $\\vec{AB} \\cdot \\vec{BC}$, $\\vec{CR} \\cdot \\vec{AB}$ et $\\vec{BP} \\cdot \\vec{AB}$." },
      { cle: "dans un cube d'arête 2", enonce: "$ABCDEFGH$ est un cube d'arête $2$. Calcule $\\vec{AB} \\cdot \\vec{GH}$, $\\vec{AE} \\cdot \\vec{FG}$, $\\vec{AC} \\cdot \\vec{AG}$ et $\\vec{AD} \\cdot \\vec{DB}$." },
      { cle: "Pour aller plus loin — dans un tétraèdre régulier", enonce: "$SABC$ est un tétraèdre régulier d'arête $2$, $M$ le milieu de $[AB]$ et $N$ le milieu de $[SC]$. Calcule $\\vec{AB} \\cdot \\vec{BC}$ et $\\vec{AC} \\cdot \\vec{BS}$, puis démontre que $(MN)$ est perpendiculaire à $(AB)$ et à $(SC)$." },
    ],
    'proprietes-produit-scalaire': [
      { cle: "Démonstration — symétrie, carré scalaire et Cauchy-Schwarz", enonce: "Démontre que $\\vec{u} \\cdot \\vec{v} = \\vec{v} \\cdot \\vec{u}$, que $\\vec{u} \\cdot \\vec{u} = \\|\\vec{u}\\|^2$ et que $|\\vec{u} \\cdot \\vec{v}| \\leq \\|\\vec{u}\\| \\cdot \\|\\vec{v}\\|$ (inégalité de Cauchy-Schwarz)." },
      { cle: "Démonstration — l'associativité mixte", enonce: "Démontre que pour tout réel $k$ et tous vecteurs $\\vec{v}$ et $\\vec{w}$, $k(\\vec{v} \\cdot \\vec{w}) = (k\\vec{v}) \\cdot \\vec{w}$." },
      { cle: "Démonstration — la distributivité, par projection", enonce: "Démontre, à l'aide de projections orthogonales sur une droite, que $\\vec{u} \\cdot (\\vec{v} + \\vec{w}) = \\vec{u} \\cdot \\vec{v} + \\vec{u} \\cdot \\vec{w}$." },
      { cle: "Démonstration — développer un carré scalaire", enonce: "Démontre que $(\\vec{u} + \\vec{v})^2 = \\vec{u}^{\\,2} + 2\\,\\vec{u} \\cdot \\vec{v} + \\vec{v}^{\\,2}$ et $(\\vec{u} + \\vec{v}) \\cdot (\\vec{u} - \\vec{v}) = \\|\\vec{u}\\|^2 - \\|\\vec{v}\\|^2$, puis que $\\vec{u} \\cdot \\vec{v} = \\dfrac{1}{2}\\left(\\|\\vec{u} + \\vec{v}\\|^2 - \\|\\vec{u}\\|^2 - \\|\\vec{v}\\|^2\\right)$." },
      { cle: "trois vecteurs de somme nulle", enonce: "Trois vecteurs vérifient $\\vec{u} + \\vec{v} + \\vec{w} = \\vec{0}$, avec $\\|\\vec{u}\\| = 3$, $\\|\\vec{v}\\| = 4$ et $\\|\\vec{w}\\| = 5$. Calcule $\\vec{u} \\cdot \\vec{v} + \\vec{v} \\cdot \\vec{w} + \\vec{w} \\cdot \\vec{u}$." },
    ],
    'produit-scalaire-composantes': [
      { cle: "Démonstration — le produit scalaire avec les composantes", enonce: "Démontre que, dans un repère orthonormé de l'espace, $\\vec{u} \\cdot \\vec{v} = x_u x_v + y_u y_v + z_u z_v$." },
      { cle: "produits scalaires avec les composantes", enonce: "Calcule $\\vec{u} \\cdot \\vec{v}$ pour $\\vec{u}\\begin{pmatrix} 3 \\\\ 1 \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 2 \\\\ 3 \\end{pmatrix}$, puis pour $\\vec{u}\\begin{pmatrix} 1 \\\\ -1 \\\\ 2 \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 2 \\\\ 3 \\\\ -1 \\end{pmatrix}$, enfin pour $\\vec{u}\\begin{pmatrix} -1 \\\\ 3 \\\\ 0 \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 1 \\\\ -5 \\\\ 2 \\end{pmatrix}$." },
      { cle: "un point sur une droite, par le produit scalaire", enonce: "On donne $A(-1\\,;2\\,;3)$, $B(0\\,;4\\,;-1)$, $C(1\\,;-2\\,;3)$ et $D\\left(-2\\,;\\dfrac{1}{2}\\,;\\dfrac{3}{2}\\right)$. Calcule $\\vec{AB} \\cdot \\vec{CD}$, puis les coordonnées du point $E$ de la droite $(AB)$ tel que $\\vec{AE} \\cdot \\vec{AB} = 4$." },
    ],
    'angle-vecteurs': [
      { cle: "angle de deux vecteurs du plan", enonce: "Calcule l'angle entre les vecteurs $\\vec{u}\\begin{pmatrix} 3 \\\\ 1 \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 2 \\\\ 3 \\end{pmatrix}$." },
      { cle: "angle de deux vecteurs de l'espace", enonce: "Calcule l'angle entre les vecteurs $\\vec{u}\\begin{pmatrix} -2 \\\\ 0 \\\\ 3 \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 1 \\\\ 2 \\\\ -3 \\end{pmatrix}$." },
      { cle: "les angles d'un triangle de l'espace", enonce: "On donne $A(1\\,;0\\,;2)$, $B(3\\,;2\\,;1)$ et $C(0\\,;3\\,;4)$. Calcule les longueurs des côtés et les angles du triangle $ABC$." },
    ],
    'vecteurs-orthogonaux': [
      { cle: "tester l'orthogonalité dans l'espace", enonce: "Les vecteurs $\\vec{u}\\begin{pmatrix} 3 \\\\ 1 \\\\ 1 \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 1 \\\\ 2 \\\\ -5 \\end{pmatrix}$ sont-ils orthogonaux ? Justifie de deux façons : par le produit scalaire, puis par les normes." },
      { cle: "Démonstration — Pythagore avec des vecteurs", enonce: "Démontre que deux vecteurs $\\vec{u}$ et $\\vec{v}$ sont orthogonaux si et seulement si $\\|\\vec{u} + \\vec{v}\\|^2 = \\|\\vec{u}\\|^2 + \\|\\vec{v}\\|^2$." },
      { cle: "tous les vecteurs orthogonaux à un vecteur du plan", enonce: "Dans un repère orthonormé du plan, montre que $\\vec{v}\\begin{pmatrix} 2 \\\\ 5 \\end{pmatrix}$ est orthogonal à $\\vec{u}\\begin{pmatrix} 5 \\\\ -2 \\end{pmatrix}$, puis trouve tous les vecteurs orthogonaux à $\\vec{u}$." },
      { cle: "orthogonaux avec un paramètre", enonce: "Pour quelle(s) valeur(s) de $k$ les vecteurs $\\vec{u}\\begin{pmatrix} 3k+1 \\\\ 2 \\\\ k \\end{pmatrix}$ et $\\vec{v}\\begin{pmatrix} 2k^2 \\\\ 2k+1 \\\\ 2 \\end{pmatrix}$ sont-ils orthogonaux ?" },
      { cle: "un vecteur orthogonal à deux vecteurs", enonce: "Détermine $a$ et $b$ pour que $\\vec{w}\\begin{pmatrix} 1 \\\\ a \\\\ b \\end{pmatrix}$ soit orthogonal à $\\vec{u}\\begin{pmatrix} 1 \\\\ 2 \\\\ -1 \\end{pmatrix}$ et à $\\vec{v}\\begin{pmatrix} 2 \\\\ -1 \\\\ 3 \\end{pmatrix}$." },
      { cle: "parallèles ou orthogonaux selon m", enonce: "On donne $A(1\\,;2\\,;-1)$, $B(-3\\,;m\\,;1)$, $C(2\\,;-1\\,;2)$ et $D(0\\,;2\\,;3)$. Quelle valeur faut-il donner à $m$ pour que $\\vec{AB}$ et $\\vec{CD}$ soient orthogonaux ?" },
      { cle: "Démonstration — jamais colinéaires et orthogonaux à la fois", enonce: "Démontre que deux vecteurs non nuls colinéaires ne sont jamais orthogonaux." },
    ],
    'al-kashi': [
      { cle: "Démonstration — le théorème d'Al Kashi", enonce: "Dans un triangle $ABC$, on note $a = |BC|$, $b = |AC|$ et $c = |AB|$. Démontre, à l'aide du produit scalaire, que $a^2 = b^2 + c^2 - 2bc\\cos\\widehat{A}$." },
      { cle: "un triangle donné par ses sommets", enonce: "On donne $A(1\\,;0\\,;2)$, $B(3\\,;2\\,;1)$ et $C(0\\,;3\\,;4)$. Calcule $|AB|$, $|AC|$, $|BC|$ et $\\vec{AB} \\cdot \\vec{AC}$, puis vérifie le théorème d'Al Kashi pour le côté $[BC]$." },
      { cle: "Démonstration — la norme de la somme de deux forces", enonce: "Deux forces $\\vec{F_1}$ et $\\vec{F_2}$, de normes $F_1$ et $F_2$, font un angle $\\theta$. Démontre que la norme $R$ de leur somme vérifie $R^2 = F_1^2 + F_2^2 + 2F_1F_2\\cos\\theta$." },
      { cle: "force totale de deux forces", enonce: "Deux forces de $50$ N et de $30$ N s'exercent sur un même objet et font un angle de $60^\\circ$. Calcule la norme de leur somme." },
      { cle: "équilibre de trois forces dans l'espace", enonce: "Un lustre immobile est soumis à son poids $\\vec{F_1}\\begin{pmatrix} 0 \\\\ 0 \\\\ -150 \\end{pmatrix}$, à la tension d'un premier câble $\\vec{F_2}\\begin{pmatrix} -60 \\\\ 40 \\\\ 80 \\end{pmatrix}$ et à la tension $\\vec{F_3}$ d'un second câble (en newtons). Détermine $\\vec{F_3}$ et son intensité." },
    ],
    'applications-geometriques': [
      { cle: "Démonstration — le théorème de la médiane", enonce: "Dans un triangle $ABC$, $M$ est le milieu de $[BC]$. Démontre que $\\vec{AB} \\cdot \\vec{AC} = |AM|^2 - \\dfrac{|BC|^2}{4}$, que $|AB|^2 - |AC|^2 = 2\\,\\vec{MA} \\cdot \\vec{BC}$ et que $|AB|^2 + |AC|^2 = 2|AM|^2 + \\dfrac{|BC|^2}{2}$." },
      { cle: "Démonstration — un angle inscrit dans un demi-cercle est droit", enonce: "$A$ et $B$ sont deux points diamétralement opposés d'un cercle de centre $O$ et $P$ un autre point de ce cercle. Démontre, à l'aide du produit scalaire, que l'angle $\\widehat{APB}$ est droit." },
      { cle: "Démonstration — les points M tels que MA · MB = 0", enonce: "$A$ et $B$ sont deux points distincts. Détermine l'ensemble des points $M$ tels que $\\vec{MA} \\cdot \\vec{MB} = 0$, dans le plan puis dans l'espace. Justifie." },
      { cle: "Démonstration — les trois hauteurs d'un triangle se coupent en un point", enonce: "Dans un triangle $ABC$, les hauteurs issues de $B$ et de $C$ se coupent en $H$. Démontre, à l'aide du produit scalaire, que $(AH)$ est perpendiculaire à $(BC)$." },
      { cle: "Démonstration — la formule de cos(a − b)", enonce: "À l'aide du produit scalaire des vecteurs $\\vec{OA}\\begin{pmatrix} \\cos a \\\\ \\sin a \\end{pmatrix}$ et $\\vec{OB}\\begin{pmatrix} \\cos b \\\\ \\sin b \\end{pmatrix}$, démontre que $\\cos(a - b) = \\cos a\\cos b + \\sin a\\sin b$." },
      { cle: "Démonstration — une droite perpendiculaire à un plan, dans un cube", enonce: "Un cube $ABCDEFGH$ a des arêtes de $4$ cm. $I$ est sur $[AB]$ à $1$ cm de $B$ et $J$ sur $[GC]$ à $1$ cm de $G$. Démontre que la droite $(EJ)$ est perpendiculaire au plan $(HFI)$." },
      { cle: "Pour aller plus loin — un vecteur qui ne dépend pas du point M", enonce: "On donne quatre points $A$, $B$, $C$, $D$. Démontre que le vecteur $4\\vec{MA} + 3\\vec{MB} - 5\\vec{MC} - 2\\vec{MD}$ ne dépend pas du point $M$." },
    ],
  },
}

/**
 * Dérive TOUTES les questions ouvertes « formules/démonstrations » exploitables d'une section — un
 * bloc `exemple`/`exempleLibre` de premier niveau = une question. Une section sans aucun de ces
 * blocs (aucune formule/démonstration) renvoie un tableau vide, conformément à la règle donnée :
 * pas de question de ce type là où il n'y a ni formule ni démonstration. Le corrigé reste dérivé
 * mécaniquement du contenu du bloc (fiable) ; l'énoncé préfère le phrasé soigné de
 * `ENONCES_DEMONSTRATION` quand il existe, sinon retombe sur le label brut du bloc.
 */
type BlocExemple = Extract<Block, { kind: 'exemple' } | { kind: 'exempleLibre' }>

function blocsExemple(section: ChapterSection): BlocExemple[] {
  return section.blocks.filter((b): b is BlocExemple => b.kind === 'exemple' || b.kind === 'exempleLibre')
}

function normaliserCle(texte: string): string {
  return texte.replace(/\s+/g, ' ').trim()
}

/** Texte contre lequel une `cle` est cherchée : le titre du bloc s'il en a un, sinon le début de
 * son contenu. */
function texteIdentifiantBloc(bloc: BlocExemple): string {
  if (bloc.kind === 'exemple') return normaliserCle(bloc.badge || bloc.formula || '')
  if (bloc.label) return normaliserCle(bloc.label)
  const paras = bloc.blocks.filter((b): b is Extract<Block, { kind: 'para' }> => b.kind === 'para').slice(0, 2)
  return normaliserCle(paras.map((b) => b.text).join(' '))
}

export interface AppariementEnonces {
  /** Énoncé soigné par bloc (même ordre que les blocs `exemple`/`exempleLibre`), `undefined` si aucun. */
  enonces: (string | undefined)[]
  /** Clés d'énoncé qui ne trouvent aucun bloc, ou en trouvent plusieurs. */
  orphelins: { cle: string; nombreBlocs: number }[]
  /** Entrées positionnelles au-delà du nombre de blocs (énoncé sans exemple). */
  enTrop: number
  /** Index des blocs sans aucun énoncé soigné (retomberaient sur leur label brut). */
  blocsSansEnonce: number[]
}

/** Apparie les énoncés soignés d'une section à ses blocs d'exemple : d'abord par clé, puis, pour
 * les blocs restants, par position (entrées texte simple). Exporté pour la vérification au build
 * (`scripts/verifier-enonces-evaluation.mjs`). */
export function apparierEnoncesDemonstration(chapitreSlug: string, section: ChapterSection): AppariementEnonces {
  const blocs = blocsExemple(section)
  const entrees = ENONCES_DEMONSTRATION[chapitreSlug]?.[section.id] ?? []
  const enonces: (string | undefined)[] = blocs.map(() => undefined)
  const identifiants = blocs.map(texteIdentifiantBloc)
  const orphelins: { cle: string; nombreBlocs: number }[] = []
  entrees.forEach((entree) => {
    if (typeof entree !== 'object') return
    const cle = normaliserCle(entree.cle)
    const trouves = identifiants.map((id, i) => (id.includes(cle) ? i : -1)).filter((i) => i >= 0)
    if (trouves.length !== 1) {
      orphelins.push({ cle: entree.cle, nombreBlocs: trouves.length })
      return
    }
    enonces[trouves[0]] = entree.enonce
  })
  entrees.forEach((entree, index) => {
    if (typeof entree === 'string' && index < blocs.length && enonces[index] === undefined) enonces[index] = entree
  })
  const enTrop = entrees.filter((e, i) => typeof e === 'string' && i >= blocs.length).length
  const blocsSansEnonce = enonces.map((e, i) => (e === undefined ? i : -1)).filter((i) => i >= 0)
  return { enonces, orphelins, enTrop, blocsSansEnonce }
}

/** Chapitres dont l'appariement énoncé ↔ exemple est EXIGÉ complet au build (aucun énoncé orphelin,
 * aucun bloc sans énoncé). */
export const CHAPITRES_ENONCES_VERIFIES = ['fonctions-reciproques-cyclometriques', 'fonctions-exponentielles-logarithmes', 'integrales-primitives', 'calcul-vectoriel-espace', 'analytique-espace', 'probabilite', 'combinatoire', 'lois-probabilite', 'fonctions-logarithmes', 'fonctions-exponentielles', 'primitives-integrales', 'caracteristiques-fonctions-reference', 'trigonometrie', 'equations-inequations-second-degre', 'statistique-descriptive', 'suites', 'limites-asymptotes', 'fonction-second-degre', 'cercle-trigonometrique-triangles', 'geometrie-dans-espace', 'calcul-vectoriel', 'geometrie-analytique-plane', 'derivees-applications', 'nombres-complexes', 'fonctions-composees', 'probabilites', 'analyse-combinatoire', 'variables-aleatoires', 'lieux-geometriques', 'coniques', 'statistique-deux-variables', 'nombres-reels-suites', 'fonctions-trigonometriques', 'limites-et-asymptotes', 'continuite', 'derivees-et-applications', 'statistique-a-deux-variables', 'equations-inequations-trigonometriques', 'orthogonalite-espace', 'geometrie-vectorielle', 'geometrie-analytique-espace']

/** Bloc de DÉMONSTRATION (« Démonstration — … », « Démonstration alternative — … ») : seuls ces
 * blocs alimentent le type « Formule + démonstration ». Les exemples résolus (calculs) ne sont plus
 * proposés dans Connaître (décision de l'utilisateur : ils relèvent d'Appliquer, via les exercices
 * générés) — leurs énoncés soignés restent dans `ENONCES_DEMONSTRATION` (appariement contrôlé au
 * build) mais ne sont plus tirés. */
function estBlocDemonstration(bloc: BlocExemple): boolean {
  return bloc.kind === 'exempleLibre' && /^\s*démonstration/i.test(bloc.label ?? '')
}

export function deriveQuestionsOuvertes(chapitreSlug: string, section: ChapterSection): QuestionOuverte[] {
  const candidats = blocsExemple(section)
  const { enonces } = apparierEnoncesDemonstration(chapitreSlug, section)
  const garder = candidats.map(estBlocDemonstration)

  return candidats.map((candidat, index) => {
    const enonceSoigneTexte = enonces[index]

    if (candidat.kind === 'exemple') {
      const enonceBrut = [candidat.badge, candidat.formula].filter(Boolean).join(' — ')
      const enonceTexte = enonceSoigneTexte ?? (enonceBrut || "Résous l'exercice suivant.")
      const etapes = candidat.steps.map((s) => parseRichText(`${s.tag} : ${s.text}`))
      const resultat = candidat.result.text ? [parseRichText(`${candidat.result.tag} : ${candidat.result.text}`)] : []
      return { enonce: parseRichText(enonceTexte), corrige: [...etapes, ...resultat] }
    }

    const enonceTexte = enonceSoigneTexte ?? (candidat.label || 'Justifie le raisonnement suivant.')
    const corrigeParagraphes = extraireParagraphes(candidat.blocks)
    const corrige = corrigeParagraphes.length > 0 ? corrigeParagraphes : [parseRichText('Voir le cours.')]
    const titre = (candidat.label ?? '').replace(/^\s*Démonstration\s*—\s*/, '') || 'Démonstration'
    return { enonce: parseRichText(enonceTexte), corrige, id: normaliserCle(candidat.label ?? `bloc ${index}`), titre, apercu: enonceTexte }
  }).filter((_, index) => garder[index])
}

// ============================================================================
// Type « Formule » : banque ÉCRITE À LA MAIN, chapitre par chapitre (`lib/questionsFormules/`,
// décision de l'utilisateur du 22/11/2026). Elle remplace la fabrication automatique depuis le
// formulaire de fin de chapitre (membre de droite masqué, condition seule…), qui donnait des énoncés
// sans objet. Chaque question est rattachée à la section où la formule est enseignée.
// ============================================================================

/** Chapitre tel que le reçoivent les appelants : `ChapterContent` (`slug`) ou `ChapitreAvecSections`
 * (`chapitreSlug`). `sections` / `formulaire` restent dans le type pour ne rien changer aux appels. */
export interface ChapitreQuestionsFormules {
  slug?: string
  chapitreSlug?: string
  sections: ChapterSection[]
  formulaire?: FormulaireData
}

/** Questions « Formule » d'une section (`[]` si la banque n'en a pas). `id` = identifiant stable
 * (`LigneSelection.choix`), `titre` / `apercu` = énoncé (liste « Choisir » du panneau). */
export function deriveQuestionsFormules(chapitre: ChapitreQuestionsFormules, sectionId: string): QuestionOuverte[] {
  const slug = chapitre.slug ?? chapitre.chapitreSlug ?? ''
  return (QUESTIONS_FORMULES[slug]?.[sectionId] ?? []).map((q) => ({
    enonce: parseRichText(q.enonce),
    corrige: (Array.isArray(q.corrige) ? q.corrige : [q.corrige]).map(parseRichText),
    id: normaliserCle(q.id),
    titre: q.enonce,
    apercu: q.enonce,
  }))
}

/** Plan rechargé dont la ligne « Formule » (ou « Formule + démonstration ») porte un CHOIX explicite
 * d'ids qui n'existent plus dans la banque — les questions « Formule » automatiques ont été
 * remplacées par une banque écrite à la main (22/11/2026) ; une question qui reprend une ancienne
 * formule a gardé son id, les autres non. Les ids introuvables sont retirés (avec leurs points) ;
 * s'il n'en reste aucun, la ligne repasse au tirage au hasard du même nombre de questions, aux points
 * de la première question choisie. `perdus` = nombre d'ids retirés (0 : ligne inchangée). */
export function nettoyerChoixIntrouvables(ligne: LigneSelection, chapitre: ChapitreQuestionsFormules): { ligne: LigneSelection; perdus: number } {
  if ((ligne.type !== 'formule' && ligne.type !== 'demonstration') || !ligne.choix?.length) return { ligne, perdus: 0 }
  const section = chapitre.sections.find((s) => s.id === ligne.sectionId)
  if (!section) return { ligne, perdus: 0 }
  const banque = ligne.type === 'formule' ? deriveQuestionsFormules(chapitre, section.id) : deriveQuestionsOuvertes(ligne.chapitreSlug, section)
  const ids = new Set(banque.map((q) => q.id))
  const gardes = ligne.choix.filter((id) => ids.has(id))
  const perdus = ligne.choix.length - gardes.length
  if (perdus === 0) return { ligne, perdus: 0 }
  const garder = <T,>(r: Record<string, T> | undefined, cle: (id: string) => string) =>
    r ? Object.fromEntries(gardes.filter((id) => r[cle(id)] !== undefined).map((id) => [cle(id), r[cle(id)]])) : undefined
  if (gardes.length > 0) {
    return {
      ligne: { ...ligne, choix: gardes, nombre: ligne.differentParSerie ? Math.max(1, Math.min(ligne.nombre, gardes.length)) : gardes.length, pointsParChoix: garder(ligne.pointsParChoix, (id) => id), modePoints: garder(ligne.modePoints, (id) => `choix:${id}`) },
      perdus,
    }
  }
  const premiers = ligne.choix.map((id) => ligne.pointsParChoix?.[id]).find((p) => p !== undefined)
  return {
    ligne: { ...ligne, choix: undefined, pointsParChoix: undefined, modePoints: undefined, nombre: Math.min(ligne.choix.length, banque.length), points: premiers ?? ligne.points },
    perdus,
  }
}

/** Lignes d'un plan enregistré qui visent un ANCIEN point d'un chapitre redécoupé (`ChapterSection.anciensIds`,
 * `lib/correspondancePoints.ts`) : relues sous les points actuels, au rechargement seulement (le plan stocké, ses
 * graines et ses documents ne changent pas). Exercice → le point qui propose ce générateur ; vrai/faux → le point de
 * ce thème ; formule / démonstration CHOISIES → chaque question va au point dont la banque la contient (ids
 * inchangés) ; tirage au hasard (formule, démonstration, compréhension) → le nombre est réparti entre les points
 * héritiers qui ont des questions, dans l'ordre du chapitre. Rien ne bouge pour un point qui existe encore.
 * `traduites` = nombre de lignes d'origine relues autrement. */
export function traduireLignesAnciennes(lignes: LigneSelection[], chapitres: (ChapitreQuestionsFormules & { slug: string })[]): { lignes: LigneSelection[]; traduites: number } {
  let traduites = 0
  const sortie: LigneSelection[] = []
  for (const l of lignes) {
    const chapitre = chapitres.find((c) => c.slug === l.chapitreSlug)
    if (!chapitre || chapitre.sections.some((s) => s.id === l.sectionId)) {
      sortie.push(l)
      continue
    }
    const heritiers = pointsActuels(chapitre, l.sectionId)
    if (heritiers.length === 0) {
      sortie.push(l)
      continue
    }
    traduites++
    const principal = heritiers[0]
    const vers = (sectionId: string, extra: Partial<LigneSelection> = {}): LigneSelection => ({ ...l, sectionId, ...extra })
    if (l.type === 'exercice') {
      sortie.push(vers(heritiers.find((h) => generateursPourSection(l.chapitreSlug, h).some((g) => g.generatorId === l.cle)) ?? principal))
      continue
    }
    if (l.type === 'vraiFaux') {
      sortie.push(vers(heritiers.find((h) => themesPourSection(l.chapitreSlug, h).some((t) => t.quizTheme === l.cle)) ?? principal))
      continue
    }
    const banque = (h: string): string[] => {
      const section = chapitre.sections.find((s) => s.id === h)
      if (!section) return []
      if (l.type === 'formule') return deriveQuestionsFormules(chapitre, h).map((q) => q.id ?? '')
      if (l.type === 'demonstration') return deriveQuestionsOuvertes(l.chapitreSlug, section).map((q) => q.id ?? '')
      return deriveQuestionsComprehension(l.chapitreSlug, h).map((_, i) => String(i))
    }
    if ((l.type === 'formule' || l.type === 'demonstration') && l.choix?.length) {
      const parPoint = new Map<string, string[]>()
      for (const id of l.choix) {
        const h = heritiers.find((x) => banque(x).includes(id)) ?? principal
        parPoint.set(h, [...(parPoint.get(h) ?? []), id])
      }
      for (const h of heritiers) {
        const choix = parPoint.get(h)
        if (!choix) continue
        const garder = <T,>(r: Record<string, T> | undefined, cle: (id: string) => string) =>
          r ? Object.fromEntries(choix.filter((id) => r[cle(id)] !== undefined).map((id) => [cle(id), r[cle(id)]])) : undefined
        sortie.push(vers(h, {
          choix,
          nombre: l.differentParSerie ? Math.max(1, Math.min(l.nombre, choix.length)) : choix.length,
          pointsParChoix: garder(l.pointsParChoix, (id) => id),
          modePoints: l.modePoints ? { ...garder(l.modePoints, (id) => `choix:${id}`), ...(l.modePoints.ligne ? { ligne: l.modePoints.ligne } : {}) } : undefined,
        }))
      }
      continue
    }
    // Tirage au hasard : le nombre est réparti entre les points qui ont des questions (le principal s'il n'y en a aucun).
    const avecQuestions = heritiers.filter((h) => banque(h).length > 0)
    const cibles = avecQuestions.length ? avecQuestions : [principal]
    const parts = cibles.map((_, i) => Math.floor(l.nombre / cibles.length) + (i < l.nombre % cibles.length ? 1 : 0))
    cibles.forEach((h, i) => {
      if (parts[i] > 0 || (l.nombre === 0 && i === 0)) sortie.push(vers(h, { nombre: parts[i] }))
    })
  }
  return { lignes: sortie, traduites }
}

/**
 * Banque de questions ouvertes de « compréhension » — distinctes des questions
 * formules/démonstrations ci-dessus (décision explicite de l'utilisateur : les deux catégories
 * coexistent, la compréhension s'ajoute plutôt que remplace). Entièrement écrites à la main, pas
 * dérivées d'un bloc de contenu : elles testent le POURQUOI et les liens entre notions d'un point
 * du chapitre, jamais la restitution d'une preuve ou d'un calcul déjà résolu dans le cours. Chaque
 * futur chapitre ajouté demandera sa propre liste (peut rester vide pour une section qui n'en a pas
 * encore).
 */
interface QuestionOuverteBrute {
  enonce: string
  corrige: string
}

const QUESTIONS_COMPREHENSION: Record<string, Record<string, QuestionOuverteBrute[]>> = {
  'fonctions-reciproques-cyclometriques': {
  // Redécoupage du 17/12/2026 : chaque question au point qui traite sa notion.
  'definir-reciproque': [
    {
      enonce: "Pourquoi une fonction non injective ne peut-elle pas avoir de relation réciproque qui soit elle-même une fonction ?",
      corrige:
        "Un même x de Image(f) serait alors associé à plusieurs y distincts (tous ceux qui ont cette image par f) — ce qui contredit la définition d'une fonction, où chaque entrée n'a qu'une seule sortie. C'est exactement ce qui arrive pour f(x)=x² sur ℝ : x=1 a pour image 1, mais -1 aussi ; la relation réciproque associerait donc à la fois -1 et 1 à l'entrée 1.",
    },
    {
      enonce: 'f⁻¹(x) et 1/f(x) désignent-ils la même chose ? Justifie.',
      corrige:
        "Non — ce sont deux objets sans aucun rapport, malgré la notation qui se ressemble. f⁻¹(x) est la valeur qui, par f, redonne x (la fonction réciproque) ; 1/f(x) est simplement l'inverse numérique de f(x). Pour f(x)=5/(x-1), f⁻¹(x)=1+5/x, alors que 1/f(x)=(x-1)/5 — deux expressions bien distinctes.",
    },
  ],
  'trouver-reciproque': [
    {
      enonce: 'Que représente géométriquement le graphe de f⁻¹ par rapport à celui de f, et pourquoi ?',
      corrige:
        "Le graphe de f⁻¹ est le symétrique du graphe de f par rapport à la droite y=x. Cela vient directement de la construction de la relation réciproque : chaque point (a;b) de f devient (b;a) sur f⁻¹ — abscisse et ordonnée échangées, exactement l'effet d'une symétrie par rapport à y=x.",
    },
  ],
  'restreindre-domaine': [
    {
      enonce: "Pourquoi la restriction d'une fonction non injective à un intervalle plus petit peut-elle redevenir injective, et donc avoir une réciproque ?",
      corrige:
        "L'injectivité dépend du domaine considéré : réduire le domaine peut supprimer les paires de valeurs qui donnaient la même image. f(x)=x² n'est pas injective sur ℝ (1 et -1 ont la même image), mais sa restriction à ℝ⁺ l'est (deux réels positifs distincts ont toujours des carrés distincts) — c'est cette restriction qui a une réciproque, √x.",
    },
  ],
  'definir-arcfonctions': [
    {
      enonce: "Pourquoi sin, cos et tan n'ont-elles pas de réciproque sur ℝ tout entier ?",
      corrige:
        "Parce qu'elles sont périodiques : une infinité de valeurs de x donnent la même image (sin(0)=sin(π)=sin(2π)=0, par exemple). Elles ne sont donc jamais injectives sur ℝ tout entier, et sans injectivité, pas de relation réciproque qui soit une fonction.",
    },
    {
      enonce: "Sur quel critère choisit-on l'intervalle de restriction de sin, cos et tan pour construire arcsin, arccos et arctan ?",
      corrige:
        "Le plus court intervalle possible contenant 0 sur lequel la fonction redevient bijective — [−π/2;π/2] pour sin, [0;π] pour cos, ]−π/2;π/2[ pour tan. Un intervalle plus long recontiendrait plusieurs fois la même valeur (perte d'injectivité) ; mal centré, il ne contiendrait pas toute l'image.",
    },
    {
      enonce: 'Pourquoi peut-on dire que arcsin(1/2) est déjà connu depuis le cercle trigonométrique, sans calcul supplémentaire ?',
      corrige:
        "Une arcfonction pose la même question à l'envers : sin(π/6)=1/2 était déjà su, donc directement arcsin(1/2)=π/6 — chercher l'arc dont le sinus vaut x, c'est juste relire le cercle trigonométrique dans l'autre sens.",
    },
  ],
  'proprietes-arcfonctions': [
    {
      enonce: 'arccos(−x) est-il égal à −arccos(x) ? Justifie à partir de la parité de arccos.',
      corrige:
        "Non — contrairement à arcsin et arctan, arccos n'est pas impaire. La relation correcte est arccos(−x) = π − arccos(x), pas arccos(−x) = −arccos(x).",
    },
  ],
  equations: [
    {
      enonce: "Pourquoi la condition d'existence est-elle indispensable avant de résoudre une équation avec arcsin ou arccos, alors qu'elle ne l'est jamais pour arctan ?",
      corrige:
        "arcsin(u) et arccos(u) n'existent que si u∈[−1;1] — un domaine borné — alors qu'arctan(u) existe pour tout réel u. Poser la CE pour arcsin/arccos revient à vérifier que l'argument reste dans ce domaine restreint, une vérification qui n'a simplement pas lieu d'être pour arctan.",
    },
    {
      enonce: 'Pourquoi arcsin(A) = arcsin(B) ⟺ A = B, alors que ce n\'est PAS vrai pour sin (sin(A)=sin(B) n\'entraîne pas A=B en général) ?',
      corrige:
        "Parce que arcsin est injective sur son domaine [−1;1] — contrairement à sin sur ℝ tout entier, qui est périodique et prend chaque valeur une infinité de fois. C'est la restriction du domaine qui rend l'implication valide pour arcsin, là où sin ne la vérifie pas.",
    },
    {
      enonce: "Dans la méthode en 3 temps pour résoudre une équation avec des arcfonctions, pourquoi l'étape 3 (vérifier la CE) ne peut-elle jamais être sautée ?",
      corrige:
        "Résoudre l'équation simplifiée (étape 2) peut faire apparaître des solutions qui ne respectent pas la CE posée en étape 1 — arccos(x²−1)=arccos(1−x) le montre : x=−2 est une racine correcte de l'équation simplifiée, mais elle est hors CE et doit être rejetée, car arccos(3) n'existe tout simplement pas.",
    },
  ],
  derivees: [
    {
      enonce: 'Pourquoi la dérivée de arccos comporte-t-elle un signe moins, alors que celle de arcsin n\'en a pas ?',
      corrige:
        "Ce signe vient de la dérivée de cos, qui vaut −sin (alors que (sin)'=cos) — ce n'est pas un choix arbitraire du signe de la racine (positif dans les deux démonstrations). Il traduit un fait visible sur le graphe : arccos est décroissante, alors que arcsin est croissante.",
    },
    {
      enonce: 'Pourquoi arctan est-elle dérivable sur ℝ tout entier, alors que arcsin et arccos ne le sont que sur ]−1;1[ ?',
      corrige:
        "La dérivée de arctan, 1/(1+x²), a un dénominateur qui ne s'annule jamais. Celles de arcsin et arccos ont un dénominateur √(1−x²), qui s'annule en x=±1 — et on démontre par l'absurde qu'elles n'y sont effectivement pas dérivables, contrairement à arctan.",
    },
    {
      enonce: 'Le fait que la formule 1/√(1−x²) ne soit pas définie en x=±1 suffit-il à prouver que arcsin n\'y est pas dérivable ? Justifie.',
      corrige:
        "Non — une formule non définie en un point ne prouve rien à elle seule : elle vient d'un théorème dont les hypothèses ne sont pas vérifiées en ce point, et des hypothèses non vérifiées n'établissent jamais la non-dérivabilité. Seul un raisonnement par l'absurde direct établit réellement que arcsin n'est pas dérivable en ±1.",
    },
  ],
  graphiques: [
    {
      enonce: "Un graphe a un domaine non borné (ℝ tout entier) et deux asymptotes horizontales. De quelle arcfonction peut-il s'agir, et pourquoi ces deux critères suffisent-ils à trancher ?",
      corrige:
        "Il s'agit d'arctan — la seule des trois dont le domaine est ℝ tout entier (arcsin et arccos sont bornées à [−1;1]), et la seule à posséder des asymptotes horizontales (y=±π/2). Ces deux critères l'identifient sans ambiguïté, sans même observer le sens de variation.",
    },
    {
      enonce: 'Comment distinguer le graphe d\'arcsin de celui d\'arccos à partir du seul sens de variation ?',
      corrige:
        "arcsin est strictement croissante, arccos est strictement décroissante — le critère le plus rapide pour les distinguer, puisque les deux ont le même domaine borné [−1;1] (un domaine borné seul ne suffit donc pas à les différencier).",
    },
    {
      enonce: "Pourquoi un graphe au domaine borné à [−1;1] ne peut-il jamais correspondre à arctan ?",
      corrige:
        "Parce qu'arctan a pour domaine ℝ tout entier — jamais restreinte à [−1;1]. Un domaine borné à [−1;1] élimine donc automatiquement arctan et ne laisse que arcsin ou arccos, à départager ensuite par le sens de variation.",
    },
  ],
  },
  'fonction-second-degre': {
    'allure-parabole': [
      {
        enonce:
          "Pourquoi le signe de a seul suffit-il à savoir si une parabole a un maximum ou un minimum, sans connaître b ni c ?",
        corrige:
          "Parce que b et c ne font que décaler la courbe (horizontalement, verticalement) : ils changent la position du sommet, jamais le sens dans lequel la parabole s'ouvre. Seul a détermine cette ouverture — comme une balle lancée en l'air (toujours un point culminant, jamais un creux) contre une bille dans un bol (toujours un creux, jamais un sommet) : c'est une propriété de forme, entièrement fixée par a, indépendante de où la courbe se trouve.",
      },
    ],
    'domaine-image': [
      {
        enonce:
          "Pourquoi le domaine d'une fonction du second degré est-il toujours ℝ, alors que son image dépend du signe de a ?",
        corrige:
          "Le domaine est toujours ℝ parce que $ax^2+bx+c$ ne contient ni dénominateur ni racine carrée : rien n'empêche jamais le calcul, quelle que soit la valeur de x. L'image, elle, dépend du sommet : comme la parabole a un minimum (si $a>0$) ou un maximum (si $a<0$), elle n'atteint jamais les valeurs situées de l'autre côté de $y_S$ — un seul côté de l'axe des y est donc occupé, contrairement au domaine qui occupe tout l'axe des x.",
      },
    ],
    'zeros': [
      {
        enonce:
          "Une parabole a deux racines distinctes x₁ et x₂. Pourquoi peut-on affirmer, sans aucun autre calcul, que l'axe de symétrie passe par leur milieu ?",
        corrige:
          "Parce que $f(x_1)=f(x_2)=0$ : ce sont deux points de la courbe à la même hauteur (0). Une parabole étant toujours symétrique par rapport à une droite verticale passant par son sommet, deux points de même hauteur sont nécessairement à la même distance de cet axe, de part et d'autre. Leur milieu tombe donc forcément sur l'axe de symétrie — c'est une conséquence directe de la symétrie, pas un nouveau calcul.",
      },
    ],
    'translations': [
      {
        enonce:
          "Pourquoi $y=(x-3)^2$ déplace-t-elle la courbe vers la droite, alors que le signe dans la parenthèse est un moins ?",
        corrige:
          "Le sommet de $y=x^2$ est en $x=0$, là où l'intérieur de la parenthèse s'annule. Pour $y=(x-3)^2$, l'intérieur s'annule en $x=3$ : c'est donc là que se trouve désormais le sommet. Le signe écrit dans la parenthèse n'indique pas le sens du déplacement — il indique la valeur de x qui annule la parenthèse, qui est l'opposée de ce signe.",
      },
    ],
    'etirement-symetrie': [
      {
        enonce:
          "Qu'est-ce qui distingue, dans leurs effets sur le graphique, le coefficient a (devant le carré) des paramètres de translation (p et q) ?",
        corrige:
          "a change la **forme** de la courbe : il la resserre, l'aplatit, ou la retourne (symétrie d'axe Ox) si son signe change — la courbe change d'allure. Les translations p et q, elles, ne changent jamais la forme : elles déplacent la courbe tout entière, horizontalement ou verticalement, sans la déformer. Une translation copie-colle la courbe ailleurs ; a la remodèle sur place.",
      },
    ],
    'forme-canonique': [
      {
        enonce: "Pourquoi doit-on mettre a en évidence avant de compléter le carré, quand a ≠ 1 ?",
        corrige:
          "Compléter le carré repose sur l'identité $(x+k)^2=x^2+2kx+k^2$, qui ne fonctionne que si le coefficient devant $x^2$ vaut exactement 1. Si $a\\neq1$, le coefficient de $x^2$ dans l'expression de départ n'est pas 1 : il faut donc d'abord le sortir en facteur commun sur les deux premiers termes pour se ramener à une parenthèse où ce coefficient vaut 1, et pouvoir y appliquer l'identité correctement.",
      },
    ],
    'modeliser': [
      {
        enonce:
          "Quelle différence y a-t-il entre le domaine (mathématique) d'une fonction du second degré et le domaine de validité d'un problème concret qu'elle modélise ?",
        corrige:
          "Le domaine mathématique d'une fonction du second degré est toujours ℝ tout entier, sans exception. Le domaine de validité, lui, ne retient que les valeurs de x qui ont un sens dans la situation réelle modélisée — jamais une longueur négative, par exemple. Les deux ne coïncident donc presque jamais : le domaine de validité est une restriction du domaine mathématique, imposée par le contexte, pas par le calcul.",
      },
    ],
    'optimum': [
      {
        enonce:
          "Pourquoi faut-il toujours vérifier si l'abscisse du sommet appartient au domaine de validité avant de conclure à un optimum ?",
        corrige:
          "Le sommet est l'optimum **mathématique** de la fonction entière, mais le problème réel restreint souvent x à un domaine de validité plus petit. Si ce sommet théorique tombe hors de ce domaine, la fonction n'y est jamais atteinte : elle reste monotone sur tout le domaine restreint, un peu comme un sentier qui s'arrête avant d'atteindre le vrai sommet d'une montagne — son point culminant réel est alors à l'endroit où il s'arrête, c'est-à-dire à une borne.",
      },
    ],
  },

  'equations-inequations-second-degre': {
    resoudre: [
      {
        enonce:
          "Pourquoi essaie-t-on toujours une des 4 méthodes rapides avant de se lancer dans le calcul du discriminant ?",
        corrige:
          "Le discriminant fonctionne toujours, dans tous les cas — mais c'est aussi la méthode qui demande le plus de calculs. Face à une équation, c'est comme face à une porte fermée : on essaie d'abord la poignée (les 4 cas rapides : mise en évidence, différence de carrés, carré parfait, mise en évidence généralisée) avant d'attaquer le mur au marteau. Le discriminant reste le dernier recours, pas le premier réflexe.",
      },
      {
        enonce:
          "Deux équations du second degré ont le même discriminant Δ. Qu'est-ce que cela garantit, et qu'est-ce que cela ne garantit pas ?",
        corrige:
          "Un même Δ garantit le même **type** de situation : deux solutions distinctes si $\\Delta>0$, une racine double si $\\Delta=0$, aucune solution réelle si $\\Delta<0$ — c'est uniquement le signe de Δ qui détermine ce nombre. Mais cela ne garantit absolument pas que les solutions elles-mêmes soient identiques : la formule $x=\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}$ dépend aussi de a et de b séparément, pas seulement de Δ.",
      },
      {
        enonce:
          "À quoi servent les relations de Viète si on connaît déjà la formule du discriminant pour trouver les racines ?",
        corrige:
          "Elles évitent de refaire tout le calcul du discriminant. Connaissant les deux racines, on peut vérifier rapidement qu'elles sont correctes en comparant leur somme à $-b/a$ et leur produit à $c/a$ — sans recalculer Δ ni la racine carrée. De même, si on connaît déjà une racine, Viète permet de retrouver l'autre directement par une simple soustraction ou division, bien plus vite qu'un calcul complet.",
      },
    ],
    'signe-trinome': [
      {
        enonce:
          "Pourquoi la solution d'une inéquation du second degré s'écrit-elle toujours avec des crochets inversés, jamais avec des parenthèses comme en français courant ?",
        corrige:
          "La notation à crochets inversés indique précisément si chaque borne est incluse ou exclue : un crochet ouvert vers l'intérieur de l'intervalle exclut la borne, un crochet ouvert vers l'extérieur l'inclut. Des parenthèses, comme en français, ne porteraient aucune information de ce type. C'est cette précision — essentielle pour une inégalité large ou stricte — qui impose cette notation en mathématiques.",
      },
      {
        enonce: "Une inégalité large (≤ ou ≥) inclut-elle automatiquement les racines dans la solution ? Justifie.",
        corrige:
          "Non, pas automatiquement. Une inégalité large n'inclut une borne que si cette borne est **réellement une racine** du trinôme — c'est-à-dire un endroit où le trinôme vaut exactement 0, valeur acceptée par ≤ ou ≥. Si la borne provient d'une autre contrainte (une valeur interdite, par exemple), elle reste exclue même avec un symbole large. Il faut donc toujours se poser la question, jamais répondre par automatisme.",
      },
      {
        enonce:
          "Pourquoi le trinôme a-t-il le signe opposé à a entre ses deux racines, et le signe de a à l'extérieur ?",
        corrige:
          "Entre les deux racines, la courbe est du côté opposé à son sommet par rapport à l'axe des x : si $a>0$ (parabole ouverte vers le haut, minimum), elle plonge sous l'axe entre les racines, donc négative — signe opposé à a. À l'extérieur des racines, elle remonte du même côté que son ouverture, donc du signe de a. C'est la forme même de la parabole, et la position de ses racines par rapport à son sommet, qui impose cette alternance.",
      },
    ],
    'signe-produit': [
      {
        enonce:
          "Pourquoi un facteur quadratique irréductible (Δ < 0) n'ajoute-t-il aucune racine ni aucune colonne supplémentaire dans le tableau de signes d'un produit ?",
        corrige:
          "Un facteur irréductible ne s'annule jamais pour aucun x réel — il n'a pas de racine. Il garde donc le même signe (celui de son propre a) sur toute la droite, sans jamais changer. Comme un tableau de signes ne sert qu'à repérer les changements de signe d'un facteur à l'autre, un facteur qui ne change jamais de signe n'a besoin d'aucune nouvelle colonne : sa ligne reste identique partout.",
      },
      {
        enonce:
          "Pourquoi suffit-il de compter le nombre de facteurs négatifs (plutôt que de multiplier tous les signes un par un) pour connaître le signe d'un produit ?",
        corrige:
          "Chaque facteur négatif inverse une fois le signe du produit, comme un interrupteur qui bascule de + à − ou l'inverse. Un nombre pair de facteurs négatifs revient donc exactement au signe de départ (les inversions s'annulent deux par deux), un nombre impair termine sur le signe inversé. Compter la parité du nombre de négatifs donne donc directement le résultat, sans avoir à multiplier chaque signe un par un.",
      },
      {
        enonce:
          "Un facteur s'annule en une valeur donnée. Que vaut le produit entier à cet endroit, même si les autres facteurs n'y sont pas nuls ? Pourquoi ?",
        corrige:
          "Le produit entier vaut 0 à cet endroit, quelles que soient les valeurs des autres facteurs. C'est une propriété de la multiplication : dès qu'un seul facteur d'un produit vaut 0, le produit tout entier vaut 0 — peu importe que les autres facteurs soient très grands ou très petits, positifs ou négatifs.",
      },
    ],
    simplifier: [
      {
        enonce:
          "Pourquoi faut-il poser la condition d'existence sur le dénominateur avant de simplifier la fraction, et pas après ?",
        corrige:
          "Un facteur qu'on enlève par simplification reste malgré tout interdit : il annulait le dénominateur avant simplification, et cette interdiction ne disparaît pas parce qu'on a réécrit la fraction autrement — c'est la même fraction, juste exprimée différemment. Si on pose la CE après avoir simplifié, on risque de l'oublier complètement, puisque le facteur dangereux n'apparaît plus dans l'écriture simplifiée.",
      },
      {
        enonce:
          "Le dénominateur d'une fraction est un carré parfait $(x-p)^2$. Pourquoi la fraction ne devient-elle jamais un simple polynôme, même après simplification ?",
        corrige:
          "Simplifier une seule fois le facteur $(x-p)$ avec le numérateur n'enlève qu'**une** des deux occurrences de ce facteur au carré : il en reste encore un au dénominateur après simplification. La fraction garde donc toujours un vrai dénominateur, et $x=p$ reste interdit — elle ne se transforme jamais en un polynôme sans dénominateur sur ce facteur précis.",
      },
    ],
    'inconnue-denominateur': [
      {
        enonce:
          "Pourquoi multiplier en croix peut-il faire apparaître une solution qui n'existait pas dans l'équation de départ ?",
        corrige:
          "Multiplier en croix revient à multiplier les deux membres de l'équation par les dénominateurs. Mais une de ces expressions peut valoir 0 pour certaines valeurs de x — exactement celles que la CE interdisait déjà. L'équation obtenue après multiplication est donc moins stricte que l'originale : elle accepte des valeurs que l'équation de départ refusait. Ces valeurs en trop sont les racines étrangères.",
      },
      {
        enonce:
          "Quelle différence fais-tu entre une « racine » et une « solution » dans ce chapitre ? Donne un exemple où elles diffèrent.",
        corrige:
          "Une racine annule une expression rencontrée en cours de calcul (un facteur, un numérateur…), alors qu'une solution vérifie vraiment l'équation ou l'inéquation de l'énoncé de départ. Le plus souvent, c'est la même chose. Mais une racine qui annule aussi un dénominateur devient une racine étrangère : elle reste une racine du numérateur mis en équation, mais elle n'est plus une vraie solution, puisqu'elle rend l'équation d'origine non définie.",
      },
    ],
    'inequations-rationnelles': [
      {
        enonce:
          "Pourquoi une valeur qui annule le dénominateur est-elle toujours exclue de la solution, même avec un symbole large (≤ ou ≥) ?",
        corrige:
          "Diviser par 0 n'a tout simplement pas de sens : le quotient n'existe pas à cet endroit, il n'est ni positif, ni négatif, ni nul. Que le symbole soit strict ou large ne change rien à ce problème — une valeur où le quotient n'existe pas ne peut jamais être une solution, puisqu'elle ne vérifie ni une inégalité stricte ni une égalité à 0.",
      },
      {
        enonce: "Quelle différence y a-t-il entre une case « 0 » et une case « ∄ » dans le tableau de signes d'un quotient ?",
        corrige:
          "Une case « 0 » signifie que le **numérateur** s'annule à cet endroit : le quotient vaut réellement 0, et cette valeur peut être incluse dans la solution si le symbole est large. Une case « ∄ » signifie que c'est le **dénominateur** qui s'annule : le quotient n'est pas défini du tout à cet endroit, et cette valeur reste toujours exclue, quel que soit le symbole. Les deux cases se ressemblent mais ont un statut opposé.",
      },
      {
        enonce:
          "Pour une inéquation comme $\\dfrac{x-2}{x+1}\\ge 3$, pourquoi doit-on tout ramener à un seul membre et un seul dénominateur, plutôt que de raisonner directement sur l'inégalité telle qu'elle est donnée ?",
        corrige:
          "Le signe du dénominateur $(x+1)$ n'est pas connu à l'avance : multiplier directement les deux membres par lui inverserait ou non le sens de l'inégalité selon que x soit plus grand ou plus petit que $-1$, ce qu'on ne sait pas encore. En ramenant tout à un seul quotient comparé à 0, on retrouve une situation où un simple tableau de signes donne la réponse sans jamais avoir à deviner le signe d'une expression inconnue.",
      },
    ],
    contexte: [
      {
        enonce:
          "Une solution mathématique d'une équation posée en contexte peut être rejetée. Pourquoi, et à quoi correspond ce rejet concrètement ?",
        corrige:
          "Résoudre $f(x)=k$ donne des solutions purement mathématiques, sans tenir compte du sens physique de x. Une fois trouvées, chaque solution doit être confrontée au domaine de validité réel de la situation (un temps, une longueur, un prix...). Une racine mathématiquement correcte peut très bien représenter une valeur impossible dans la réalité — un temps négatif, par exemple — et doit alors être rejetée, même si le calcul qui l'a produite était juste.",
      },
    ],
  },
  'caracteristiques-fonctions-reference': {
    domaine: [
      {
        enonce:
          "Un même symbole en cercle sur un graphique peut signifier trois choses différentes. Explique la différence entre un « trou » et un « point redéfini ».",
        corrige:
          "Un trou (deux cercles vides, des deux côtés) signifie que cette valeur est réellement **exclue du domaine** : la fonction n'y est pas définie du tout. Un point redéfini a l'air pareil à première vue (deux cercles vides, apparence de coupure), mais un point plein isolé apparaît ailleurs sur la même verticale : la valeur appartient bien au domaine, elle a juste une image qui ne suit pas la continuité apparente de la courbe autour d'elle.",
      },
    ],
    parite: [
      {
        enonce:
          "Pourquoi dit-on qu'une fonction paire a Oy comme axe de symétrie, alors qu'une fonction impaire a l'origine comme centre de symétrie ? Quelle est la différence géométrique entre ces deux symétries ?",
        corrige:
          "Pour une fonction paire, $f(-a)=f(a)$ : les points d'abscisses opposées ont la même hauteur, exactement comme un reflet dans un miroir posé sur l'axe Oy — une symétrie axiale. Pour une fonction impaire, $f(-a)=-f(a)$ : les points d'abscisses opposées ont des hauteurs opposées, ce qui correspond à une rotation d'un demi-tour (180°) autour de l'origine — une symétrie centrale, pas un reflet dans un miroir.",
      },
    ],
    variations: [
      {
        enonce:
          "Pourquoi un maximum (ou un minimum) d'une fonction n'est-il jamais une propriété absolue, mais toujours relative à un intervalle ?",
        corrige:
          "Un maximum sur $[c\\,;\\,d]$ est défini comme la plus grande valeur atteinte par f **sur cet intervalle précis**, pas sur tout son domaine. Si on restreint la fenêtre d'observation, le point qui réalisait ce maximum peut se retrouver hors du nouvel intervalle : une même courbe peut donc avoir un maximum de 3 sur $[-9\\,;\\,2]$, puis un maximum tout différent sur $[-8\\,;\\,0]$, simplement parce que le point le plus haut de la première fenêtre n'appartient pas à la seconde.",
      },
    ],
    algebrique: [
      {
        enonce:
          "Pour la racine carrée $f(x)=\\sqrt{ax+b}+k$, pourquoi le sens de l'inégalité de la condition d'existence dépend-il du signe de a ?",
        corrige:
          "Isoler x dans $ax+b\\ge0$ demande de diviser les deux membres par a. Or diviser par un nombre **négatif** inverse toujours le sens d'une inégalité — une règle valable partout, pas seulement ici. C'est pourquoi le domaine est $[p\\,;\\,{+\\infty}[$ si $a>0$ (le sens ne change pas), mais $]{-\\infty}\\,;\\,p]$ si $a<0$ (le sens s'inverse).",
      },
      {
        enonce:
          "Pourquoi l'isolement de la famille carrée ou valeur absolue mène-t-il toujours à deux équations distinctes, alors que l'isolement de l'inverse, du cube ou de la racine cubique n'en donne qu'une seule ?",
        corrige:
          "Le carré et la valeur absolue ne sont pas injectifs : deux entrées opposées donnent toujours la même sortie ($(-u)^2=u^2$ et $|-u|=|u|$). Isoler $P(x)^2=K$ ou $|P(x)|=K$ (K>0) doit donc tenir compte des deux possibilités, $P(x)=\\sqrt{K}$ et $P(x)=-\\sqrt{K}$ (ou $P(x)=K$ et $P(x)=-K$). L'inverse, le cube et la racine cubique sont, eux, injectifs : une seule entrée correspond à chaque sortie, donc une seule équation suffit.",
      },
      {
        enonce:
          "Le tableau donne 0 zéro pour K < 0 avec la famille carrée, mais toujours exactement 1 zéro pour K < 0 avec la famille inverse. Pourquoi cette différence ?",
        corrige:
          "L'image de la famille carrée est $[0\\,;\\,{+\\infty}[$ : elle ne prend jamais de valeur négative, donc $P(x)^2=K$ n'a aucune solution si $K<0$. L'image de la famille inverse est $\\mathbb{R}\\setminus\\{0\\}$ : elle prend aussi bien des valeurs positives que négatives (en s'approchant de 0 sans jamais l'atteindre), donc $1/P(x)=K$ reste toujours résoluble, quel que soit le signe de K — d'où exactement 1 zéro dans tous les cas.",
      },
    ],
    transformations: [
      {
        enonce:
          "Pourquoi le point caractéristique d'une courbe transformée reste-t-il toujours exactement en x = TH, quels que soient les réglages de CH, EH, EV, CV, SOX ou SOY ?",
        corrige:
          "Le point caractéristique de g correspond toujours à l'endroit où l'argument qu'on lui donne vaut 0. Dans la formule unifiée, cet argument est $SOY\\cdot\\dfrac{CH}{EH}\\cdot(x-TH)$ : quel que soit le facteur multiplicatif devant $(x-TH)$, ce produit s'annule exactement quand $x=TH$, et seulement là. CH, EH et SOY changent donc comment la courbe se déforme ou se retourne **autour** de ce point, mais aucun d'eux ne peut déplacer l'endroit où l'argument vaut 0. EV, CV et SOX, eux, n'agissent que sur le résultat de g (donc verticalement), jamais sur son argument.",
      },
      {
        enonce:
          "Pour une fonction impaire (comme le cube ou l'inverse), activer seulement SOY donne exactement la même courbe qu'activer seulement SOX. Pourquoi, alors que ce n'est pas vrai pour une fonction paire ?",
        corrige:
          "Pour une fonction impaire, $g(-u)=-g(u)$ : inverser le signe de l'entrée produit exactement le même effet que inverser le signe de la sortie. Activer SOY seul (qui inverse l'entrée) ou SOX seul (qui inverse la sortie) donne donc la même courbe. Pour une fonction paire, $g(-u)=g(u)$ : inverser l'entrée ne change strictement rien à la sortie, alors que SOX (qui inverse la sortie) change bel et bien la courbe — les deux symétries ne peuvent donc jamais coïncider dans ce cas.",
      },
      {
        enonce:
          "Pourquoi le signe à l'intérieur de la parenthèse (x − TH) est-il toujours l'opposé du sens réel du déplacement horizontal ?",
        corrige:
          "Le point caractéristique se trouve là où l'argument de g s'annule, c'est-à-dire là où $x-TH=0$, soit $x=TH$. Si l'expression affichée est $(x+3)$, on l'identifie à $x-TH$ en écrivant $x-TH=x+3$, ce qui donne $TH=-3$ : la translation est donc de 3 unités vers la **gauche**, alors que le signe écrit dans la parenthèse est un plus. Le signe apparent est toujours l'opposé de TH, parce que TH est par construction **soustrait** dans la formule — jamais ajouté.",
      },
    ],
  },
  'statistique-descriptive': {
    frequences: [
      {
        enonce:
          "Pourquoi calcule-t-on toujours la fréquence cumulée à partir de l'effectif cumulé (fᵢ cumulé = nᵢ cumulé / n), plutôt que de l'additionner séparément ligne par ligne ?",
        corrige:
          "Parce que les deux colonnes doivent rester cohérentes entre elles par construction : la fréquence cumulée n'est qu'une autre façon d'exprimer le même décompte que l'effectif cumulé, en proportion plutôt qu'en nombre brut. Les additionner séparément créerait deux sources de vérité qui pourraient diverger (à cause d'arrondis différents à chaque ligne), alors qu'il n'existe qu'un seul vrai décompte cumulé — celui des effectifs.",
      },
      {
        enonce:
          "Une série brute et le tableau de fréquences qu'on en tire contiennent-ils la même information ? Qu'est-ce que le tableau apporte que la liste brute ne montre pas directement ?",
        corrige:
          "Oui, aucune donnée n'est perdue en passant de l'un à l'autre : les deux décrivent exactement la même série. Ce que le tableau apporte, c'est l'organisation — les valeurs distinctes triées par ordre croissant, avec leur comptage explicite. Dans la liste brute, mélangée et non triée, repérer qu'une valeur revient 7 fois demande de la parcourir entièrement ; dans le tableau, cette information saute aux yeux sur une seule ligne.",
      },
    ],
    histogramme: [
      {
        enonce:
          "Pourquoi utilise-t-on la convention [borne inf ; borne sup[ (fermée à gauche, ouverte à droite) pour les classes, plutôt que des intervalles fermés des deux côtés ?",
        corrige:
          "Avec des intervalles fermés des deux côtés, une donnée tombant exactement sur une frontière commune à deux classes appartiendrait aux deux à la fois — elle serait comptée deux fois, et le découpage deviendrait ambigu. La convention [inf ; sup[ garantit que chaque donnée appartient à une seule classe, exactement : elle entre dans la classe dont c'est la borne inférieure, jamais dans celle dont c'est la borne supérieure. Seule la toute dernière classe du tableau fait exception et se ferme des deux côtés, pour ne perdre aucune donnée à l'extrémité de la série.",
      },
      {
        enonce:
          "Si deux classes avaient des amplitudes différentes, pourquoi la hauteur de leur rectangle ne suffirait-elle plus à représenter fidèlement leur effectif ?",
        corrige:
          "Parce qu'un rectangle plus large, même à effectif égal, paraît visuellement plus peuplé qu'un rectangle étroit — l'œil compare des aires, pas seulement des hauteurs. Si la hauteur restait égale à l'effectif quelle que soit l'amplitude, une classe large à effectif moyen semblerait occuper beaucoup plus de place qu'une classe étroite au même effectif. C'est pour ça que la règle générale (hors de cette plateforme, où les amplitudes sont toujours égales) impose que l'**aire** du rectangle, pas sa hauteur, reste proportionnelle à l'effectif.",
      },
    ],
    moyenne: [
      {
        enonce:
          "Pourquoi la moyenne des valeurs distinctes seules (en ignorant les effectifs) donne-t-elle, en général, un résultat faux ?",
        corrige:
          "Parce qu'elle traite chaque valeur distincte comme si elle comptait une seule fois, alors que certaines valeurs apparaissent beaucoup plus souvent que d'autres dans la série réelle. Une valeur qui revient 8 fois doit peser 8 fois plus dans le calcul qu'une valeur isolée — c'est exactement le rôle des effectifs nᵢ dans la formule pondérée. Les ignorer revient à prétendre que la série est parfaitement équilibrée entre ses valeurs distinctes, ce qui n'est presque jamais le cas.",
      },
      {
        enonce:
          "Pour des données regroupées en classes, pourquoi utilise-t-on le centre de chaque classe comme représentant de toutes les valeurs qu'elle contient ?",
        corrige:
          "Parce qu'une fois les données regroupées en classes, on ne connaît plus les valeurs individuelles à l'intérieur de chacune — seulement leur nombre. Le centre est la meilleure estimation ponctuelle possible de ces valeurs inconnues : à défaut d'information supplémentaire, on suppose qu'elles se répartissent à peu près uniformément de part et d'autre du milieu de la classe, ce qui rend le centre la valeur la moins biaisée pour représenter le groupe entier dans le calcul de la moyenne.",
      },
    ],
    position: [
      {
        enonce:
          "Pourquoi faut-il prendre la première valeur dont l'effectif cumulé dépasse strictement le seuil (n/2, n/4 ou 3n/4), et jamais celle qui l'atteint tout juste ?",
        corrige:
          "Le seuil compte un nombre d'individus, pas une valeur particulière. Si l'effectif cumulé atteint exactement ce seuil à une certaine valeur, cela signifie que cette valeur regroupe pile les derniers individus comptés jusque-là — mais rien ne garantit encore qu'elle se trouve du bon côté de la coupure recherchée. Il faut passer à la valeur suivante, celle dont le cumulé dépasse réellement le seuil, pour être certain d'avoir dépassé la bonne proportion de la série. S'arrêter dès que le cumulé « approche » ou « atteint » le seuil revient à inclure une valeur qui appartient encore à la portion basse.",
      },
      {
        enonce:
          "Pourquoi la médiane est-elle beaucoup moins sensible qu'une moyenne à une valeur extrême, comme le château à 10 000 000 € au milieu de neuf maisons à 200 000 € ?",
        corrige:
          "Parce que la médiane ne regarde que le **rang** d'un individu dans la série triée, jamais sa valeur numérique. Que le château coûte 10 millions ou 50 millions d'euros ne change rien à son rang : il reste la dixième et dernière maison de la liste triée, et la médiane continue de désigner le prix d'une maison « normale » du milieu. La moyenne, elle, additionne toutes les valeurs : un seul nombre énorme suffit à faire grimper tout le résultat, même si une seule maison sur dix est concernée.",
      },
    ],
    boite: [
      {
        enonce:
          "Pourquoi l'écart interquartile (la largeur de la boîte) est-il un meilleur indicateur de dispersion que l'étendue (max − min), pour juger si une série est homogène ?",
        corrige:
          "L'étendue ne dépend que des deux valeurs extrêmes de la série — un seul individu exceptionnel (très petit ou très grand) suffit à la faire exploser, sans que le reste de la série en soit affecté. L'écart interquartile, lui, mesure la largeur du groupe central (la moitié des individus qui ne sont ni parmi les plus petits ni parmi les plus grands) : il reste stable même si un individu isolé est extrême, et reflète donc mieux la dispersion réelle des valeurs « typiques » de la série.",
      },
      {
        enonce:
          "Deux séries ont la même médiane, mais des boîtes à moustaches de largeurs très différentes. Que peut-on en conclure sur chacune des deux séries ?",
        corrige:
          "La série à la boîte la plus étroite a ses valeurs centrales resserrées autour de la médiane : celle-ci résume donc bien toute la série, puisque la plupart des individus lui ressemblent. La série à la boîte la plus large a une médiane tout aussi valide comme centre, mais beaucoup moins représentative : les valeurs s'en écartent davantage, donc connaître la seule médiane donne une image moins fidèle de l'ensemble des données de cette série.",
      },
    ],
    dispersion: [
      {
        enonce:
          "Deux classes peuvent avoir exactement la même moyenne sans se ressembler du tout. Qu'apportent la variance et l'écart-type que la moyenne seule ne peut pas montrer ?",
        corrige:
          "La moyenne résume uniquement le centre d'une série — elle ne dit rien sur la façon dont les valeurs se répartissent autour de ce centre. Deux classes de moyenne 12/20 peuvent être radicalement différentes : l'une resserrée entre 10 et 14, l'autre partagée entre des 4/20 et des 20/20. La variance et l'écart-type mesurent justement cet étalement — à quel point les valeurs s'écartent, en moyenne, du centre — une information que la moyenne seule ne peut jamais distinguer.",
      },
      {
        enonce:
          "Pourquoi met-on les écarts (xᵢ − x̄) **au carré** dans la formule de la variance, plutôt que de les additionner directement tels quels ?",
        corrige:
          "Parce que la somme des écarts bruts à la moyenne vaut **toujours** exactement zéro — les écarts positifs (valeurs au-dessus de x̄) et négatifs (valeurs en-dessous) s'annulent exactement, par définition même de la moyenne. Mettre chaque écart au carré rend tous les termes positifs, pour qu'ils ne puissent plus s'annuler entre eux : la somme obtenue mesure alors vraiment l'ampleur de la dispersion. L'écart-type, racine carrée de cette variance, ramène ensuite le résultat dans l'unité d'origine des données.",
      },
    ],
    tchebychev: [
      {
        enonce:
          "Pourquoi l'inégalité de Bienaymé-Tchebychev n'a-t-elle de sens que pour k strictement supérieur à 1 ?",
        corrige:
          "La formule donne une proportion minimale $1 - 1/k^2$. Pour $k=1$, cette proportion vaut $0$ : la garantie devient totalement vide, puisqu'« au moins 0 % des valeurs » est toujours vrai sans rien apporter. Pour $k<1$, $1/k^2$ dépasse 1, et la proportion garantie devient **négative** — ce qui n'a aucun sens pour un pourcentage. Il faut donc $k>1$ pour obtenir une garantie à la fois positive et réellement informative.",
      },
      {
        enonce:
          "Cette inégalité s'applique-t-elle seulement à des séries de forme particulière (symétrique, en cloche...), ou à n'importe quelle série de données ? En quoi est-ce sa vraie force ?",
        corrige:
          "C'est justement sa force : l'inégalité est valable pour **n'importe quelle série**, quelle que soit sa forme — symétrique, très étalée, avec des pics multiples, peu importe. Elle ne demande de connaître que la moyenne et l'écart-type de la série, sans aucune hypothèse sur sa distribution. En contrepartie, elle ne donne jamais une valeur exacte, seulement une proportion **minimale garantie** — contrairement à des règles qui ne marchent que pour une forme de distribution précise.",
      },
    ],
    comparaison: [
      {
        enonce:
          "Pour comparer la dispersion de deux séries, pourquoi compare-t-on leurs écarts-types plutôt que leurs étendues ?",
        corrige:
          "L'étendue ne dépend que des deux valeurs extrêmes de chaque série — un seul individu exceptionnel suffit à la fausser, sans refléter la dispersion de l'ensemble. L'écart-type, lui, tient compte de **toutes** les données à la fois : c'est une mesure bien plus robuste et représentative de l'homogénéité réelle d'une série, utile précisément quand on veut savoir laquelle de deux séries est la plus resserrée autour de son centre.",
      },
      {
        enonce:
          "Pour répondre à « quel pourcentage se situe entre a et b ? » sur une courbe des effectifs cumulés, pourquoi doit-on lire séparément le cumulé en a et en b, puis les soustraire, plutôt que de lire directement l'intervalle sur la courbe ?",
        corrige:
          "Parce qu'une courbe d'effectifs cumulés donne, en chaque point, le total accumulé **depuis le début** de la série jusqu'à cette valeur — jamais le nombre d'individus dans une tranche isolée. Il n'existe donc rien à « lire directement » entre a et b : il faut lire la valeur cumulée en b (tout ce qui est en-dessous de b), lire celle en a (tout ce qui est en-dessous de a), puis soustraire pour isoler exactement ce qui se trouve entre les deux.",
      },
    ],
  },

  'cercle-trigonometrique-triangles': {
    cercle: [
      {
        enonce:
          "Pourquoi les angles 0°, 90°, 180° et 270° n'appartiennent-ils à aucun quadrant ?",
        corrige:
          "Les quadrants sont définis comme des intervalles **ouverts** (]0°;90°[, ]90°;180°[, etc.), délimités par ces quatre angles précisément parce qu'ils tombent exactement **sur** les axes du repère — à la frontière entre deux quadrants, jamais à l'intérieur de l'un d'eux. Demander leur signe n'a donc pas de sens : il faut donner leur valeur exacte directement (par exemple sin 90° = 1), plutôt que de chercher à les classer dans un quadrant qui n'existe pas pour eux.",
      },
      {
        enonce:
          "Pourquoi le cercle trigonométrique permet-il de définir sinus et cosinus pour n'importe quel angle, alors que dans un triangle rectangle ils n'ont de sens que pour des angles entre 0° et 90° ?",
        corrige:
          "Dans un triangle rectangle, sinus et cosinus sont définis comme des rapports de côtés (opposé/hypoténuse, adjacent/hypoténuse) — une construction qui n'existe que pour un angle aigu du triangle, donc entre 0° et 90°. Le cercle trigonométrique abandonne cette définition par rapport de côtés : il redéfinit sin θ et cos θ comme de simples **coordonnées** du point M(θ), qui peut se placer n'importe où en tournant autour du cercle entier. Cette nouvelle définition n'a plus besoin d'un triangle rectangle pour exister, donc elle fonctionne pour n'importe quel angle, même au-delà de 360° ou en négatif.",
      },
    ],
    identite: [
      {
        enonce:
          "Pourquoi obtient-on toujours deux valeurs candidates (un signe +, un signe −) en isolant cos θ ou sin θ à partir de l'identité fondamentale ? Comment choisit-on la bonne ?",
        corrige:
          "Isoler cos θ (ou sin θ) demande de prendre une racine carrée, et une racine carrée a toujours deux solutions opposées — c'est une propriété algébrique générale, pas une particularité de cette identité. L'identité seule ne peut donc jamais trancher entre les deux : il faut une information supplémentaire, le **quadrant** dans lequel se trouve θ (donné dans l'énoncé), pour lire dans le tableau des signes lequel des deux candidats est réellement correct.",
      },
      {
        enonce:
          "cos²θ + sin²θ = 1 et le théorème de Pythagore désignent-ils, au fond, la même idée ? Justifie.",
        corrige:
          "Oui, ce sont la même idée sous deux formes. M(θ) est par définition un point du cercle de rayon 1, donc à distance 1 de l'origine O. Le triangle formé par O, M et le pied de la projection de M sur l'axe horizontal est un triangle rectangle dont les deux côtés valent cos θ et sin θ, et dont l'hypoténuse vaut 1 (le rayon). Appliquer Pythagore à ce triangle précis donne exactement cos²θ + sin²θ = 1² — l'identité n'est rien d'autre que Pythagore appliqué à ce triangle rectangle particulier, et elle reste vraie pour n'importe quel θ puisque ce triangle existe toujours, quel que soit le quadrant.",
      },
    ],
    remarquables: [
      {
        enonce:
          "Pourquoi les 5 valeurs de cos θ (de 0° à 90°) sont-elles exactement les 5 valeurs de sin θ, lues dans l'ordre inverse ?",
        corrige:
          "Parce que 0°, 30°, 45°, 60° et 90° sont symétriques deux à deux par rapport à 45° (0° et 90° sont complémentaires, 30° et 60° aussi, 45° est son propre complémentaire). Pour deux angles complémentaires θ et 90°−θ, sin et cos échangent systématiquement leurs valeurs (sin(90°−θ) = cos θ). Lire la ligne des sinus de gauche à droite revient donc exactement à lire la ligne des cosinus de droite à gauche : ce n'est pas une coïncidence numérique, c'est une conséquence directe de cette relation de complémentarité.",
      },
      {
        enonce:
          "Pourquoi suffit-il de connaître les 5 valeurs remarquables du premier quadrant pour retrouver sin, cos ou tan de n'importe quel angle remarquable, dans n'importe quel quadrant ?",
        corrige:
          "Parce que tout angle, où qu'il soit, se ramène à un **angle du premier quadrant** — un angle aigu entre 0° et 90° qui porte la même valeur en grandeur. Une fois cet angle de référence trouvé, sa valeur se lit directement dans le tableau des 5 valeurs remarquables : il ne reste alors qu'à déterminer le **signe** correct grâce au quadrant de départ. Deux étapes simples et toujours les mêmes suffisent donc à couvrir absolument tous les cas, sans avoir besoin d'apprendre une valeur par quadrant.",
      },
    ],
    associes: [
      {
        enonce:
          "Pourquoi la famille « 90°−θ » est-elle la seule, parmi les 4 familles d'angles associés, où sinus et cosinus s'échangent au lieu de simplement changer de signe ?",
        corrige:
          "Parce que la symétrie associée à 90°−θ est un reflet de M(θ) par rapport à la diagonale qui échange les deux axes du repère — contrairement aux trois autres familles, qui reflètent par rapport à l'axe vertical, à l'axe horizontal, ou à travers le centre O. Échanger les deux axes échange nécessairement le rôle de leurs deux coordonnées : celle qui était « cos » devient « sin » et inversement. C'est cette symétrie particulière, et aucune autre, qui fait que les deux fonctions échangent leurs valeurs plutôt que de simplement changer de signe.",
      },
      {
        enonce:
          "sin(180°+θ) et sin(−θ) donnent-ils, au bout du compte, le même résultat ? Si oui, est-ce un hasard ?",
        corrige:
          "Oui, les deux valent −sin θ. Mais ce n'est pas la même opération géométrique qui produit ce résultat : 180°+θ est le reflet de M(θ) par symétrie **centrale** (à travers l'origine O), alors que −θ est son reflet par symétrie **axiale** (miroir le long de l'axe horizontal). Ce sont deux points différents du cercle, obtenus par deux transformations différentes — qui se trouvent simplement avoir la même ordonnée, donc le même sinus, sans que ce soit la même construction.",
      },
    ],
    equations: [
      {
        enonce:
          "Pourquoi sin α = k a-t-elle en général deux solutions sur [0°;360°[, alors que tan α = k en a toujours exactement deux, quelle que soit la valeur de k ?",
        corrige:
          "Une droite horizontale coupe en général un cercle en deux points distincts : ce sont les deux solutions de sin α = k. Ces deux points ne fusionnent en un seul que dans le cas limite où la droite touche le cercle tout en haut ou tout en bas (k = ±1). La tangente, elle, n'a pas cette construction par droite horizontale : elle a une **période de 180°**, et l'intervalle [0°;360°[ couvre exactement deux fois cette période — il y a donc toujours deux solutions distinctes pour tan α = k, sans jamais de cas limite où elles se confondraient, quelle que soit la valeur de k.",
      },
      {
        enonce:
          "Pourquoi les deux solutions de sin α = k (k>0) se déduisent-elles du couple (α₀, 180°−α₀), alors que celles de cos α = k (k>0) se déduisent du couple (α₀, 360°−α₀) ?",
        corrige:
          "Parce que chaque fonction trigonométrique est préservée par une famille différente d'angles associés (section précédente). Le sinus garde la même valeur par la symétrie « supplémentaire » 180°−θ (miroir le long de l'axe vertical, celui des sinus) : les deux solutions de sin α = k sont donc α₀ et son image par cette symétrie. Le cosinus, lui, garde la même valeur par la symétrie « opposé » −θ (≡ 360°−θ), un miroir le long de l'axe horizontal, celui des cosinus. Chaque équation se résout donc via la symétrie qui laisse justement cette coordonnée-là inchangée.",
      },
    ],
    'loi-cosinus': [
      {
        enonce:
          "Après avoir trouvé un côté manquant par la loi des cosinus (cas SAS), pourquoi ne faut-il surtout pas basculer vers la loi des sinus pour calculer l'angle restant ?",
        corrige:
          "Parce que retrouver un angle à partir de son sinus (par arcsin) donne toujours **deux** angles possibles sur ]0°;180°[ — un aigu et un obtus — et rien dans la loi des sinus ne permet de trancher lequel des deux est le bon. La loi des cosinus, résolue en cosinus, échappe entièrement à cette ambiguïté : le cosinus est, lui, parfaitement univoque sur tout l'intervalle ]0°;180°[, donc réutiliser Al-Kashi une seconde fois donne directement le bon angle, sans risque de confusion.",
      },
    ],
    'quelle-formule': [
      {
        enonce:
          "Pourquoi la loi des sinus est-elle inutilisable quand on connaît deux côtés et l'angle compris entre eux (cas SAS), alors qu'elle convient très bien au cas AAS (deux angles et un côté) ?",
        corrige:
          "La loi des sinus relie toujours un côté au sinus de l'angle qui lui est **opposé**. Dans le cas SAS, on connaît deux côtés et l'angle entre eux, mais aucun angle opposé à un côté connu — impossible de former le moindre rapport côté/sinus utilisable. Dans le cas AAS, en revanche, on dispose déjà d'un couple complet côté-angle-opposé : ce rapport, une fois formé, donne directement accès à tout le reste du triangle via la loi des sinus.",
      },
    ],
    triangulation: [
      {
        enonce:
          "Face à un problème de triangulation, comment reconnaît-on lequel des deux triangles est le « pont » et lequel est la « cible » ?",
        corrige:
          "La grandeur finale que l'énoncé demande — une hauteur, une distance entre deux points inaccessibles — appartient presque toujours au triangle **cible** : c'est justement celui qu'on ne peut pas mesurer directement sur le terrain. Partir de cette grandeur et remonter vers les données réellement disponibles permet d'identifier le triangle **pont** : celui qui, lui, se résout entièrement avec les seules informations données par l'énoncé, et dont le résultat sera ensuite réinjecté dans le triangle cible.",
      },
      {
        enonce:
          "Quelle est la différence entre les deux façons de relier le triangle pont au triangle cible, le « côté partagé » et l'« angle partagé » ?",
        corrige:
          "Dans le cas du côté partagé, les deux triangles ont réellement un côté physique en commun (une diagonale, par exemple) : on calcule sa longueur dans le triangle pont, puis on la réutilise comme un côté connu du triangle cible. Dans le cas de l'angle partagé, les deux triangles n'ont aucun côté commun, mais deux visées prises depuis un même point donnent, par leur différence, un angle du triangle cible — une hypothèse supplémentaire (souvent un angle droit) étant nécessaire pour refermer ce triangle. L'un transfère une longueur d'un triangle à l'autre, l'autre transfère un angle.",
      },
    ],
  },
  'calcul-vectoriel': {
    definition: [
      {
        enonce: "Pourquoi un vecteur n'a-t-il pas de position fixe dans le plan, contrairement à un point ?",
        corrige:
          "Un vecteur est défini uniquement par sa direction, son sens et sa longueur — pas par un emplacement. Deux représentants dessinés à des endroits différents de la feuille, pourvu qu'ils partagent ces trois caractéristiques, désignent le même vecteur. Un point, au contraire, est fixé par ses coordonnées : bouger son dessin change le point lui-même.",
      },
      {
        enonce: 'Vec{AB} et Vec{u} désignent-ils des objets de nature différente ?',
        corrige:
          "Non, les deux notations désignent le même type d'objet (direction, sens, longueur). AB rattache en plus le vecteur à une origine A et une extrémité B précises, utile pour le repérer sur une figure, tandis que u s'en passe. On peut toujours remplacer l'une par l'autre dans un même calcul.",
      },
    ],
    oppose: [
      {
        enonce:
          'En quoi deux vecteurs opposés diffèrent-ils de deux vecteurs égaux, alors que les deux partagent la même longueur et la même direction ?',
        corrige:
          "Seul le sens change. Deux vecteurs opposés pointent dans des directions strictement opposées sur la même droite porteuse, alors que deux vecteurs égaux pointent exactement dans le même sens — la longueur et la direction, elles, sont identiques dans les deux cas. C'est justement ce qui rend ces deux relations faciles à confondre si on ne vérifie pas le sens.",
      },
      {
        enonce: "Pourquoi -AB et BA désignent-ils le même vecteur ?",
        corrige:
          "Les deux ont pour origine B et extrémité A — même direction (portée par (AB)), même sens (de B vers A). L'opposé de AB a par définition la même direction et la même longueur, mais le sens contraire ; c'est exactement ce que donne l'inversion origine/extrémité. Les deux écritures décrivent donc la même situation, sous deux formes différentes.",
      },
    ],
    multiplicationGeometrique: [
      {
        enonce:
          'Pourquoi multiplier un vecteur par un réel k ne change-t-il jamais sa direction, même quand k est négatif ?',
        corrige:
          "Multiplier par k revient à reporter |k| fois la même longueur sur la MÊME droite porteuse — seuls le nombre de fois (la longueur) et, si k<0, le sens de parcours changent. La droite sur laquelle on reporte ne change jamais : la direction reste donc strictement identique, k négatif ne fait qu'inverser le sens sur cette droite.",
      },
      {
        enonce: 'Pourquoi deux vecteurs colinéaires peuvent-ils pointer dans des sens opposés ?',
        corrige:
          "« Colinéaires » ne demande que la même direction (la même droite, ou des droites parallèles), pas le même sens. u et -3u sont colinéaires (même direction) mais de sens opposés — colinéaire est une condition plus faible qu'égal ou que « même sens », elle n'exige rien sur le signe de k, seulement qu'il soit non nul.",
      },
      {
        enonce: "Pourquoi le cas k = 0 est-il à part dans l'effet de k sur un vecteur AB ?",
        corrige:
          "0·AB donne le vecteur nul, qui n'a pas de longueur et donc pas de direction définie — il n'est donc comparable à aucun autre vecteur par colinéarité. Tous les autres cas (k>0, k<0) donnent un vrai vecteur, avec une direction bien précise ; seul k=0 casse cette continuité.",
      },
    ],
    additionGeometrique: [
      {
        enonce: 'Pourquoi les méthodes du triangle et du parallélogramme donnent-elles toujours le même vecteur somme ?',
        corrige:
          "Le parallélogramme n'est qu'une autre façon de représenter la méthode du triangle : en plaçant v à l'origine commune, le côté opposé du parallélogramme reproduit exactement v translaté à l'extrémité de u. La diagonale et la somme obtenue par la méthode du triangle coïncident donc — ce ne sont que deux façons de dessiner la même addition.",
      },
      {
        enonce:
          "Pourquoi faut-il que l'origine de v coïncide avec l'extrémité de u dans la méthode du triangle, plutôt que n'importe quel autre arrangement ?",
        corrige:
          "C'est cette condition précise qui permet d'appliquer la relation de Chasles et de télescoper les deux vecteurs en un seul, du premier point de départ au dernier point d'arrivée. Si les vecteurs ne se relaient pas ainsi, la figure ne donne plus directement la somme : il faudrait d'abord translater l'un des deux pour recréer cette chaîne.",
      },
    ],
    soustractionGeometrique: [
      {
        enonce: "Pourquoi u - v part-il de l'extrémité de v et arrive-t-il à l'extrémité de u, et pas l'inverse ?",
        corrige:
          "Parce que w = u - v doit vérifier w + v = u. En plaçant v à la suite de w, on doit retomber sur u : c'est exactement ce que donne le vecteur allant de l'extrémité de v à celle de u, puisque lui ajouter v (de l'origine à l'extrémité de v) ramène bien à u par Chasles. L'ordre inverse donnerait v - u, l'opposé.",
      },
      {
        enonce: "En quoi « soustraire un vecteur » se ramène-t-il exactement à une addition déjà connue ?",
        corrige:
          "u - v = u + (-v) : soustraire, c'est additionner l'opposé. Il suffit de construire -v (même longueur, même direction, sens inversé) puis d'appliquer la méthode du triangle ou du parallélogramme déjà vue pour l'addition — aucune nouvelle construction géométrique n'est nécessaire.",
      },
    ],
    chasles: [
      {
        enonce: 'Pourquoi la relation de Chasles fonctionne-t-elle même quand A, B et C ne sont pas alignés ?',
        corrige:
          "Chasles ne dit rien sur l'alignement des points : elle dit seulement que le point intermédiaire B, commun à l'extrémité du premier vecteur et à l'origine du second, disparaît dans la somme. On part de A, on fait un détour par B, on finit en C, et le résultat est le vecteur direct de A à C — quel que soit le chemin suivi pour y arriver, en ligne droite ou pas.",
      },
      {
        enonce: 'Pourquoi une chaîne de vecteurs qui revient à son point de départ se réduit-elle toujours au vecteur nul ?',
        corrige:
          "Chasles télescope toute la chaîne en un seul vecteur allant du tout premier point au tout dernier. Si la chaîne est fermée, ces deux points sont le même, et un vecteur dont l'origine et l'extrémité coïncident a une longueur nulle (donc pas de direction) : c'est le vecteur nul, quel que soit le nombre d'étapes intermédiaires.",
      },
      {
        enonce: 'Pourquoi faut-il remplacer CB par -BC avant de télescoper une chaîne qui le contient ?',
        corrige:
          "Chasles ne s'applique que dans un sens précis : l'extrémité d'un vecteur doit être l'origine du suivant. CB « à l'envers » casse cet enchaînement ; en le remplaçant par son opposé -BC (le même vecteur, écrit dans le bon sens), la chaîne redevient régulière et peut être télescopée normalement.",
      },
    ],
    decompositionGeometrique: [
      {
        enonce:
          'Pourquoi faut-il que les deux directions de décomposition ne soient pas parallèles pour que la décomposition soit possible et unique ?',
        corrige:
          "Si les deux directions étaient parallèles, elles ne formeraient plus un vrai parallélogramme : un vecteur hors de cette direction commune ne pourrait jamais s'écrire comme somme de deux vecteurs portés par elle, et un vecteur situé sur cette direction s'écrirait d'une infinité de façons (perte d'unicité). Deux directions distinctes garantissent exactement un sommet du parallélogramme, donc une seule décomposition.",
      },
      {
        enonce: "En quoi décomposer un vecteur est-il l'opération inverse d'additionner deux vecteurs ?",
        corrige:
          "Additionner part de deux vecteurs connus v et w et construit leur somme u par la méthode du parallélogramme. Décomposer part du vecteur u déjà connu et cherche v et w dans deux directions imposées, en utilisant la MÊME figure mais en la lisant dans l'autre sens — du résultat vers les deux termes plutôt que des deux termes vers le résultat.",
      },
    ],
    composantes: [
      {
        enonce:
          "Pourquoi deux nombres suffisent-ils à décrire un vecteur une fois un repère choisi, alors qu'il faut trois informations (direction, sens, longueur) pour le décrire géométriquement ?",
        corrige:
          "Les deux composantes encodent déjà, ensemble, ces trois informations : leur signe donne le sens le long de chaque axe, leur rapport donne la direction, et leur combinaison (via Pythagore) donne la longueur. Un repère fournit un cadre commun — les axes — dans lequel direction et sens se lisent directement sur les signes et les valeurs, sans dessin nécessaire.",
      },
      {
        enonce: "Pourquoi les composantes de AB ne dépendent-elles que de la différence des coordonnées de A et B, jamais de leurs coordonnées elles-mêmes ?",
        corrige:
          "Parce qu'un vecteur ne vit nulle part en particulier — deux vecteurs égaux ont les mêmes composantes même dessinés à des endroits différents du repère. Si les composantes dépendaient des coordonnées absolues de A et B, translater toute la figure changerait le vecteur, ce qui contredirait cette propriété fondamentale.",
      },
    ],
    additionReperes: [
      {
        enonce:
          "Pourquoi additionner deux vecteurs composante par composante en repère donne-t-il le même résultat que la méthode géométrique du triangle ou du parallélogramme ?",
        corrige:
          "Les deux méthodes décrivent le même déplacement global, vu de deux façons différentes. Avancer de x_u puis de x_v horizontalement revient à avancer de x_u+x_v d'un coup, et pareil pour les ordonnées — c'est exactement ce que fait Chasles, traduit en coordonnées plutôt que suivi sur un dessin.",
      },
      {
        enonce: 'Pourquoi peut-on combiner librement un vecteur nommé comme u et un vecteur point-à-point comme AB dans une même somme ?',
        corrige:
          "Parce que les deux notations désignent le même type d'objet. Une fois les composantes de AB calculées (à partir des coordonnées de A et B), il ne reste que deux couples de nombres à additionner, exactement comme pour deux vecteurs nommés — la notation d'origine n'a plus d'importance une fois qu'on travaille en composantes.",
      },
    ],
    multiplicationReperes: [
      {
        enonce: "Pourquoi retrouver l'opposé d'un vecteur en repère n'est-il qu'un cas particulier de la multiplication par un scalaire ?",
        corrige:
          "-u est exactement (-1)·u : multiplier chaque composante par -1 change son signe sans changer sa valeur absolue, ce qui inverse le sens sans toucher à la longueur ni à la direction — exactement la définition de l'opposé. Aucune règle nouvelle n'est nécessaire, k=-1 suffit.",
      },
      {
        enonce: 'Pourquoi faut-il calculer les composantes de AB avant de pouvoir faire 3u - AB, alors que 3u se calcule directement ?',
        corrige:
          "u est déjà donné par ses composantes, donc 3u se calcule directement, composante par composante. AB, lui, n'est connu que par les coordonnées des points A et B — il faut d'abord en extraire les composantes (différence des coordonnées) avant de pouvoir le traiter comme n'importe quel autre vecteur et le combiner avec 3u.",
      },
    ],
    norme: [
      {
        enonce: 'Pourquoi norme et distance sont-elles exactement la même formule, appliquée à des objets différents ?',
        corrige:
          "La distance AB est, par définition, la longueur du vecteur AB qui relie A à B — c'est donc la norme de ce vecteur précis. La formule racine de (x_B-x_A)²+(y_B-y_A)² est la formule de la norme appliquée aux composantes de AB ; il ne s'agit pas de deux formules qui coïncident par hasard, mais d'une seule formule vue sous deux angles — le vecteur, ou les deux points qu'il relie.",
      },
      {
        enonce: 'Pourquoi la démonstration de la formule de la norme repose-t-elle sur le théorème de Pythagore ?',
        corrige:
          "En construisant le point C(x_B;y_A), le triangle ABC est rectangle en C, avec des côtés horizontal et vertical de longueurs |x_B-x_A| et |y_B-y_A| — exactement les composantes de AB en valeur absolue. Pythagore donne alors AB² comme somme des carrés de ces deux longueurs, ce qui est précisément la formule de la norme, une fois la racine carrée prise.",
      },
      {
        enonce: 'Pourquoi la norme ne peut-elle jamais être négative, même si les composantes du vecteur le sont ?',
        corrige:
          "La norme est une racine carrée d'une somme de deux carrés — un carré est toujours positif ou nul, leur somme aussi, et la racine carrée d'un nombre positif ou nul reste positive ou nulle. Le signe des composantes, qui encode le sens, disparaît dès qu'on les élève au carré : c'est justement ce qui fait que la norme ne porte plus aucune information de sens, seulement une longueur.",
      },
    ],
    relation: [
      {
        enonce: 'Pourquoi le milieu se calcule-t-il comme une moyenne des coordonnées, et jamais comme une différence ?',
        corrige:
          "Le milieu est le point « à mi-chemin » entre A et B : AM = MB = (1/2)AB, donc M est obtenu en avançant de la moitié du déplacement depuis A, ce qui correspond à la moyenne des coordonnées. La différence des coordonnées donne au contraire les composantes du vecteur AB lui-même — un objet complètement différent, un déplacement et pas une position.",
      },
      {
        enonce: 'Pourquoi la translation (B = A + u) et le milieu sont-ils deux cas particuliers d\'une seule relation plus générale ?',
        corrige:
          "La relation AM = k·AB place toujours M sur la droite (AB), quel que soit k. Pour k=1, M coïncide avec B (la translation, en posant u=AB) ; pour k=1/2, M est le milieu. Les deux relations ne sont donc que deux réglages différents du même paramètre k dans une seule formule.",
      },
      {
        enonce: 'Pourquoi AM = k·AB place-t-il TOUJOURS M sur la droite (AB), quelle que soit la valeur de k ?',
        corrige:
          "Multiplier un vecteur par un réel ne change jamais sa direction, seulement sa longueur et, si k est négatif, son sens — AM reste donc colinéaire à AB pour tout k, ce qui place M sur cette même droite, quelle que soit la distance ou le sens parcouru depuis A.",
      },
    ],
    colinearite: [
      {
        enonce:
          "Pourquoi le critère de colinéarité x_u·y_v - y_u·x_v reste-t-il valable même quand une composante de u vaut 0, alors que l'égalité des quotients x_v/x_u = y_v/y_u ne l'est pas ?",
        corrige:
          "L'égalité de deux quotients suppose implicitement que les dénominateurs ne sont pas nuls — elle n'a simplement pas de sens si x_u=0. Le critère de colinéarité, obtenu en multipliant en croix avant toute division, ne contient plus aucune fraction : il reste défini et correct quelle que soit la valeur des composantes, y compris nulle.",
      },
      {
        enonce: 'Pourquoi A, B, C alignés équivaut-il exactement à AB et AC colinéaires ?',
        corrige:
          "Trois points alignés sont, par définition, sur une même droite — les deux vecteurs formés à partir d'eux (avec A comme origine commune) sont donc portés par cette même droite, donc colinéaires. Réciproquement, si AB et AC sont colinéaires, ils partagent la même direction passant par A, donc B et C sont tous deux sur cette droite unique.",
      },
    ],
    orthogonalite: [
      {
        enonce:
          'Pourquoi AB·AC = 0 et le théorème de Pythagore (BC² = AB² + AC²) sont-ils deux façons d\'exprimer la même propriété d\'un triangle rectangle en A ?',
        corrige:
          "Les deux affirment que l'angle en A est droit, sous des formes différentes. L'une se calcule directement à partir des composantes des deux côtés, sans connaître les trois longueurs à l'avance ; l'autre compare les carrés des trois longueurs elles-mêmes. Ce sont deux tests équivalents du même fait géométrique, pas deux conditions indépendantes.",
      },
      {
        enonce: 'Comment la rotation d\'un quart de tour permet-elle de justifier la formule x_u·x_v + y_u·y_v = 0 pour l\'orthogonalité ?',
        corrige:
          "Faire pivoter OA(x;y) d'un quart de tour donne un vecteur (-y;x), perpendiculaire à OA par construction. Tout vecteur perpendiculaire à OA est colinéaire à ce vecteur tourné, donc de la forme (-ky;kx) — en substituant dans x·x'+y·y', les deux termes s'annulent exactement (-kxy+kxy=0), ce qui montre que le produit scalaire de deux vecteurs perpendiculaires est toujours nul, quels que soient x, y et k.",
      },
      {
        enonce:
          "Pourquoi ne faut-il jamais confondre le test de colinéarité et celui d'orthogonalité, malgré leur ressemblance ?",
        corrige:
          "Ils testent deux relations géométriques opposées : colinéaire veut dire « même direction » (angle nul ou 180°), orthogonal veut dire « angle droit ». Les deux formules utilisent les mêmes composantes mais une opération différente — un critère de colinéarité avec soustraction, un produit scalaire avec addition — confondre les deux donnerait un verdict sur la mauvaise relation.",
      },
    ],
    directeur: [
      {
        enonce: 'Pourquoi une droite a-t-elle une infinité de vecteurs directeurs, mais tous colinéaires entre eux ?',
        corrige:
          "N'importe quelle paire de points distincts de la droite définit un vecteur directeur valide — comme il y a une infinité de telles paires, il y a une infinité de vecteurs directeurs. Mais tous ces points étant sur la même droite, les vecteurs qu'ils forment ont tous la même direction, donc sont tous colinéaires entre eux, même s'ils diffèrent en longueur ou en sens.",
      },
      {
        enonce: 'Pourquoi un vecteur directeur de la forme (k;0) caractérise-t-il une droite horizontale, et (0;k) une droite verticale ?',
        corrige:
          "(k;0) n'a pas de composante verticale : se déplacer le long de la droite ne change jamais l'ordonnée, ce qui est exactement la définition d'une droite horizontale. De façon symétrique, (0;k) n'a pas de composante horizontale — l'abscisse reste constante le long de la droite, qui est donc verticale.",
      },
    ],
    comparaison: [
      {
        enonce:
          "Pourquoi l'égalité de deux vecteurs est-elle la seule relation, parmi longueur/direction/sens, qui exige les trois propriétés à la fois ?",
        corrige:
          "Les trois propriétés sont indépendantes — deux vecteurs peuvent partager n'importe quel sous-ensemble d'entre elles (même longueur sans être colinéaires, ou colinéaires sans même longueur). Seule l'égalité, qui demande que les deux vecteurs soient véritablement interchangeables dans n'importe quel calcul, nécessite qu'aucune des trois ne diffère ; relâcher une seule condition donne une relation plus faible (opposés, colinéaires...).",
      },
      {
        enonce: 'Pourquoi deux vecteurs de même longueur ne sont-ils pas nécessairement colinéaires ?',
        corrige:
          "La longueur (la norme) ne dit rien sur la direction — deux vecteurs peuvent avoir exactement la même norme tout en pointant dans des directions complètement différentes, par exemple deux côtés d'un triangle équilatéral. La colinéarité est une condition sur la direction, totalement indépendante de la longueur.",
      },
    ],
    applications: [
      {
        enonce: 'Pourquoi le triangle formé par deux forces et leur résultante n\'est-il presque jamais rectangle ?',
        corrige:
          "Le triangle serait rectangle seulement si l'angle entre les deux vecteurs (ou son complémentaire dans le triangle) valait exactement 90°, un cas particulier parmi tous les angles θ possibles. Pour un angle θ quelconque, la loi des cosinus doit intervenir précisément parce que Pythagore — valable seulement dans un triangle rectangle — ne suffit pas à calculer la norme de la résultante.",
      },
      {
        enonce: "Pourquoi faut-il la loi des sinus, en plus de la loi des cosinus, pour caractériser complètement la résultante de deux vecteurs ?",
        corrige:
          "La loi des cosinus donne seulement la norme R de la résultante — elle ne dit rien sur sa direction. La loi des sinus permet ensuite de calculer la déviation, l'angle entre la résultante et l'un des deux vecteurs d'origine, ce qui complète la description du vecteur résultante (longueur ET direction), pas seulement sa longueur.",
      },
    ],
  },
  'geometrie-analytique-plane': {
    'vectorielle-parametriques': [
      {
        enonce: "Deux couples (point, vecteur directeur) très différents peuvent-ils décrire exactement la même droite ? Justifie.",
        corrige:
          "Oui, et c'est même la règle plutôt que l'exception. N'importe quel point de la droite peut servir de point de départ, et n'importe quel multiple non nul du vecteur directeur porte encore la même direction. Une droite n'a donc jamais UN seul couple (point, vecteur) qui la décrit, mais une infinité, tous équivalents.",
      },
    ],
    'equation-cartesienne': [
      {
        enonce: "Pourquoi une droite verticale n'a-t-elle pas de forme explicite en y ?",
        corrige:
          "La forme explicite en y associe à chaque x une seule valeur de y — c'est exactement ce qu'une fonction fait. Sur une verticale, un seul x correspond à une infinité de y différents : aucune formule y=mx+p ne peut capturer ça. C'est aussi visible dans le vecteur directeur : il est de la forme (0 ; β), donc Δx=0, et la pente m=Δy/Δx n'existe pas.",
      },
    ],
    caracteristiques: [
      {
        enonce: "Pourquoi une pente négative correspond-elle à un angle obtus avec Ox, et jamais à un angle négatif ?",
        corrige:
          "L'angle θ avec Ox est toujours mesuré dans [0°;180°[, dans le sens trigonométrique depuis le demi-axe positif de Ox — jamais en dehors de cet intervalle. Une droite qui descend vers la droite fait un angle obtus (entre 90° et 180°) avec Ox, et la tangente d'un angle obtus est justement négative : les deux conventions (pente négative, angle obtus) se correspondent exactement, sans qu'on ait jamais besoin d'un angle négatif.",
      },
      {
        enonce: "Pourquoi l'angle avec Oy est-il toujours le complémentaire de l'angle avec Ox (90° moins l'angle avec Ox), plutôt que deux mesures indépendantes ?",
        corrige:
          "Parce que Ox et Oy sont perpendiculaires. Une même droite inclinée fait, avec deux axes perpendiculaires entre eux, deux angles qui se complètent nécessairement à 90° — ce n'est pas une coïncidence propre à telle ou telle droite, mais une conséquence directe de la perpendicularité des deux axes du repère.",
      },
    ],
    'ecrire-equation': [
      {
        enonce: "Pourquoi deux points de même abscisse ne permettent-ils pas d'écrire l'équation de leur droite sous la forme y − y₁ = m(x − x₁) ?",
        corrige:
          "La pente se calcule par m = (y₂ − y₁)/(x₂ − x₁). Si x₁ = x₂, le dénominateur est nul : la pente n'existe pas. La droite est verticale, et son équation est x = x₁. La forme y − y₁ = m(x − x₁) ne sert que pour une droite qui n'est pas verticale.",
      },
    ],
    'lire-tracer': [
      {
        enonce: "Pourquoi réduit-on le vecteur directeur lu sur un graphe à sa forme primitive (divisée par le PGCD), alors que le vecteur brut décrit déjà correctement la droite ?",
        corrige:
          "Les deux vecteurs sont colinéaires, donc ils portent rigoureusement la même direction et décrivent la même droite — la réduction n'est pas une nécessité mathématique, seulement une simplification pour éviter de manipuler des nombres inutilement grands.",
      },
      {
        enonce: "En quoi lire une droite sur un graphe et la tracer depuis son équation sont-elles deux compétences réciproques l'une de l'autre ?",
        corrige:
          "Les deux s'appuient sur la même idée : deux points à coordonnées entières suffisent à fixer complètement une droite. Dans un sens, on part du dessin pour les repérer et en déduire l'équation ; dans l'autre, on part de l'équation pour en calculer deux, et les placer. C'est le même pont entre dessin et équation, parcouru dans les deux directions.",
      },
    ],
    paralleles: [
      {
        enonce: "Pourquoi deux droites de même pente sont-elles nécessairement parallèles, sans jamais se croiser (sauf si elles sont confondues) ?",
        corrige:
          "Une même pente signifie des vecteurs directeurs colinéaires, donc une même direction. Deux droites qui pointent exactement dans la même direction ne peuvent jamais converger l'une vers l'autre : soit elles ne partagent aucun point (parallèles distinctes), soit elles en partagent un, et alors elles en partagent tous (confondues) — il n'y a pas de cas intermédiaire où elles se croiseraient une seule fois.",
      },
    ],
    perpendiculaires: [
      {
        enonce: "Deux vecteurs directeurs non nuls peuvent-ils être à la fois colinéaires et orthogonaux ? Justifie à partir des deux critères.",
        corrige:
          "Non. Colinéaires signifie même direction (angle 0° ou 180° entre eux) ; orthogonaux signifie un angle de 90° entre eux. Ces deux conditions sont géométriquement incompatibles pour des vecteurs non nuls — un critère de colinéarité nul et un produit scalaire nul ne peuvent être vérifiés simultanément, sauf par un vecteur nul, exclu ici.",
      },
    ],
    intersection: [
      {
        enonce: "Pourquoi faut-il comparer les vecteurs directeurs avant de résoudre le système des deux équations, plutôt que de se lancer directement dans la résolution ?",
        corrige:
          "Si les vecteurs sont colinéaires, résoudre le système mène soit à une égalité toujours fausse (parallèles distinctes, 0 solution), soit à une égalité toujours vraie (confondues, une infinité de solutions) — jamais à UN point précis. Comparer d'abord les directions permet de savoir à l'avance quel type de résultat attendre, et d'éviter un calcul qui ne mènera jamais à des coordonnées uniques.",
      },
      {
        enonce: "Deux droites dont les vecteurs directeurs sont colinéaires partagent-elles automatiquement un point commun ? Justifie.",
        corrige:
          "Non. La colinéarité des directions dit seulement qu'elles sont parallèles au sens large (parallèles distinctes OU confondues) — il faut vérifier séparément si un point de l'une appartient à l'autre pour trancher entre ces deux cas, qui ont des issues complètement opposées (aucun point commun, ou une infinité).",
      },
    ],
    distance: [
      {
        enonce: "Pourquoi la distance d'un point à une droite se construit-elle en 3 étapes (perpendiculaire, intersection, norme) plutôt que par une formule directe ?",
        corrige:
          "Parce que chaque étape réutilise une compétence déjà vue dans ce chapitre : construire une droite perpendiculaire, calculer une intersection, mesurer une norme de vecteur. La distance cherchée n'est rien d'autre que la longueur du segment perpendiculaire entre le point et son pied sur la droite — la construire revient donc exactement à enchaîner ces trois notions, sans qu'aucune formule supplémentaire ne soit nécessaire.",
      },
      {
        enonce: "Pourquoi la distance d'un point à une droite verticale x=k se réduit-elle à un simple écart d'abscisses, sans aucune construction ?",
        corrige:
          "La perpendiculaire à une droite verticale est horizontale. Le pied de cette perpendiculaire a donc la même ordonnée que le point de départ, et son abscisse vaut exactement k — le segment reliant les deux est déjà horizontal, sa longueur se lit directement comme un écart d'abscisses, sans qu'il soit besoin de construire quoi que ce soit.",
      },
    ],
    'notion-lieu': [
      {
        enonce: "Pourquoi le lieu des points situés à une distance donnée d'une droite est-il la réunion de DEUX droites parallèles, et jamais une seule des deux ?",
        corrige:
          "Un point peut se trouver à cette distance d'un côté de la droite, ou de l'autre — les deux cas vérifient également la condition donnée. Un lieu géométrique doit contenir TOUS les points qui partagent la propriété : ne garder qu'une seule des deux droites laisserait de côté la moitié des points qui vérifient pourtant exactement la même condition.",
      },
      {
        enonce: "En quoi un lieu géométrique diffère-t-il d'une droite ou d'une courbe directement donnée par son équation ?",
        corrige:
          "Un lieu est d'abord défini par une phrase, une condition — pas par une équation déjà écrite. Reconnaître de quelle figure il s'agit (droite, cercle, parabole) et en extraire les paramètres est donc lui-même une étape du travail, alors qu'une courbe donnée directement par son équation n'exige pas cette étape d'identification préalable.",
      },
    ],
    cercle: [
      {
        enonce: "Pourquoi une équation du type kx²+ky²+bₓx+bᵥy=c ne décrit-elle un cercle que si le coefficient de x² est identique à celui de y² ?",
        corrige:
          "L'équation d'un cercle vient de Pythagore appliqué de façon symétrique : (x-x₀)² et (y-y₀)² portent exactement le même poids, parce que le rayon est le même dans toutes les directions. Si les deux coefficients diffèrent, la courbe s'étire différemment en x et en y — elle devient une ellipse, une figure qui n'a plus un rayon unique dans toutes les directions.",
      },
      {
        enonce: "Pourquoi compléter le carré permet-il de retrouver le centre et le rayon d'un cercle à partir de son équation développée, alors que celle-ci ne ressemble en rien à (x-x₀)²+(y-y₀)²=r² ?",
        corrige:
          "Compléter le carré est exactement l'opération inverse du développement de (x-x₀)². Elle reconstruit, à l'intérieur de l'expression développée, le carré parfait qui y était caché depuis le début — les valeurs soustraites redonnent directement x₀ et y₀, et ce qui reste au second membre donne r².",
      },
    ],
    'foyer-directrice': [
      {
        enonce: "En quoi la définition du cercle et celle de la parabole suivent-elles le même principe de « lieu de points équidistants », tout en donnant deux figures très différentes ?",
        corrige:
          "Les deux sont définies comme l'ensemble des points équidistants de références fixes. Le cercle : équidistant d'un seul point, le centre. La parabole : équidistant simultanément d'un point (le foyer) ET d'une droite (la directrice). Ce passage d'« un point » à « un point et une droite » transforme une figure fermée et bornée (le cercle) en une figure ouverte qui s'étend indéfiniment (la parabole).",
      },
    ],
    'equation-parabole': [
      {
        enonce: "Pourquoi le paramètre p d'une parabole est-il signé, alors que le rayon r d'un cercle est toujours positif ?",
        corrige:
          "r est une distance pure, toujours positive par nature. p, lui, ne décrit pas seulement une grandeur mais aussi une orientation : de quel côté du sommet se trouve le foyer. Un p négatif inverse cette orientation (la parabole s'ouvre de l'autre côté) — une information qu'une simple distance positive ne pourrait jamais coder.",
      },
    ],
    lieux: [
      {
        enonce: "Pourquoi l'intersection entre une droite et un cercle (ou une parabole) mène-t-elle toujours à une équation du second degré, jamais du premier ?",
        corrige:
          "Substituer l'équation de la droite (du premier degré) dans celle du cercle ou de la parabole (qui contient un terme au carré) fait toujours apparaître ce terme au carré, qu'aucune substitution linéaire ne peut faire disparaître. L'équation obtenue est donc toujours quadratique, avec au plus deux solutions — cohérent avec le fait qu'une droite ne peut couper une telle courbe qu'en 0, 1 ou 2 points.",
      },
      {
        enonce: "Que signifie géométriquement le cas où le système n'a qu'une seule solution (discriminant nul) ?",
        corrige:
          "Une seule solution double signifie que la droite est tangente au cercle ou à la parabole : elle touche la courbe en un unique point, sans jamais la traverser — un cas intermédiaire entre ne pas la rencontrer du tout (0 point) et la couper franchement (2 points distincts).",
      },
    ],
  },

  'geometrie-dans-espace': {
    cavaliere: [
      {
        enonce: "Pourquoi la perspective cavalière déforme-t-elle les distances mais jamais le parallélisme ?",
        corrige:
          "La convention traite chaque axe de façon fixe : x et z restent à l'échelle réelle, y part toujours dans la même direction à 45°, réduit de moitié. Deux arêtes parallèles en 3D suivent donc le même traitement et restent parallèles sur le papier. Mais parce que y est systématiquement raccourci alors que x et z ne le sont pas, une longueur portée par y ne correspond plus à sa vraie valeur — les distances sont faussées, sans que le parallélisme en souffre.",
      },
      {
        enonce: "Pourquoi la perspective à point de fuite, plus fidèle à la vision humaine, n'est-elle pas utilisée pour tous les dessins de ce chapitre ?",
        corrige:
          "Elle est beaucoup plus lourde à construire à la main (il faut gérer des points de fuite), et surtout elle ne conserve le parallélisme que pour les droites parallèles à la vitre : des arêtes parallèles qui s'éloignent (les fuyantes) convergent vers un même point de fuite sur le dessin. La perspective cavalière, plus simple et qui conserve toujours ce parallélisme, est donc plus adaptée pour raisonner sur des solides.",
      },
    ],
    'determiner-plan': [
      {
        enonce: "Pourquoi deux points ne suffisent-ils pas à déterminer un plan, alors qu'ils suffisent à déterminer une droite ?",
        corrige:
          "Deux points fixent déjà une droite, mais autour de cette seule droite, une infinité de plans peuvent encore pivoter — comme les pages d'un livre qui tournent toutes autour de sa reliure. Il faut un troisième point, à condition qu'il ne soit pas sur cette droite, pour immobiliser un seul de ces plans.",
      },
      {
        enonce: "Pourquoi deux droites parallèles distinctes déterminent-elles, elles aussi, un plan unique — alors qu'elles n'ont, par définition, aucun point commun ?",
        corrige:
          "Être parallèles garantit déjà qu'elles sont coplanaires, même sans point commun : contrairement à deux droites gauches, deux droites parallèles partagent toujours un même plan, par définition même du parallélisme dans l'espace.",
      },
    ],
    'deux-droites': [
      {
        enonce: "Qu'est-ce qui distingue une droite sécante d'une droite gauche, alors que dans le plan, deux droites non parallèles sont toujours sécantes ?",
        corrige:
          "Dans le plan, deux droites tracées appartiennent forcément à la même feuille, donc au même plan — non parallèles, elles sont donc obligées de se croiser. Dans l'espace, rien ne garantit qu'un plan commun existe : deux droites peuvent avoir des directions différentes sans jamais partager de plan du tout. Elles ne se croisent alors jamais (ni point commun, ni plan commun) : c'est le cas « gauches », impossible sur une seule feuille.",
      },
      {
        enonce: "Pourquoi deux droites parallèles sont-elles toujours coplanaires, même si elles semblent appartenir à deux faces différentes d'un solide ?",
        corrige:
          "Le parallélisme se définit justement par le partage d'une même direction, et deux droites qui partagent une direction peuvent toujours être posées ensemble dans un même plan (celui formé par l'une des droites et un point quelconque de l'autre) — contrairement à deux droites gauches, qui n'ont même pas cette direction commune pour s'y accrocher.",
      },
    ],
    position: [
      {
        enonce: "Pourquoi faut-il vérifier l'inclusion avant le parallélisme, et le parallélisme avant de conclure à une sécante ?",
        corrige:
          "Les trois issues sont les seules possibles, mais l'inclusion est la plus restrictive (les deux points de la droite sont déjà dans le plan) : la vérifier d'abord évite de conclure par erreur à un parallélisme pour une droite en réalité déjà incluse. Le parallélisme est vérifié ensuite car c'est la seule autre façon d'éviter toute rencontre avec le plan ; ce qui reste est nécessairement sécant.",
      },
      {
        enonce: "Pourquoi le point de percée d'une droite sécante à un plan peut-il tomber en dehors du solide dessiné ?",
        corrige:
          "Un plan est toujours considéré infini, jamais limité à la seule face visible sur le dessin du solide. Une droite sécante à ce plan peut donc le couper en un point situé bien au-delà des arêtes réellement tracées, même si seule une portion finie du plan est représentée.",
      },
    ],
    'deux-plans': [
      {
        enonce: "Pourquoi l'intersection de deux plans distincts ne peut-elle jamais être un point isolé ?",
        corrige:
          "Dès que deux plans distincts partagent un seul point commun, le raisonnement par l'absurde montre qu'ils partagent en réalité toute la droite qui passe par ce point : un plan est « plat » dans toutes les directions autour de chacun de ses points, donc partager un point sans partager toute la droite qui le traverse contredirait cette platitude.",
      },
      {
        enonce: "Pourquoi une droite qui coupe un plan coupe-t-elle automatiquement tout plan parallèle à celui-ci ?",
        corrige:
          "Deux plans parallèles gardent un écart constant partout entre eux. Si une droite traverse l'un des deux, elle n'est elle-même pas parallèle à cet écart : elle ne peut donc pas rester indéfiniment coincée entre les deux plans et finit nécessairement par atteindre le second.",
      },
    ],
    'trois-plans': [
      {
        enonce: "Pourquoi les trois droites d'intersection de trois plans sécants deux à deux ne peuvent-elles jamais être quelconques (par exemple deux parallèles et la troisième sécante aux deux) ?",
        corrige:
          "Chaque droite d'intersection appartient à deux des trois plans à la fois — ces contraintes partagées lient les trois droites entre elles, elles ne sont pas libres d'adopter trois configurations indépendantes : soit elles convergent toutes vers un même point commun aux trois plans, soit elles héritent toutes de la même direction, mais jamais un mélange des deux.",
      },
      {
        enonce: "Pourquoi l'image du coin d'une chambre (le sol et deux murs) illustre-t-elle le cas « sécantes en un même point », mais pas le cas « parallèles entre elles » ?",
        corrige:
          "Les trois surfaces d'un coin de chambre se rencontrent réellement en un seul point commun, l'angle de la pièce — exactement le premier cas. Pour illustrer le second, il faudrait imaginer trois surfaces mutuellement parallèles qui ne se touchent jamais, comme les pages d'un même classeur — une configuration géométriquement différente, que ce coin ne peut pas représenter.",
      },
    ],
    parallelisme: [
      {
        enonce: "Pourquoi les trois critères de parallélisme dans l'espace se ramènent-ils toujours à une comparaison entre deux droites, jamais entre deux plans directement ?",
        corrige:
          "Un plan n'est caractérisé, pour une comparaison de parallélisme, qu'à travers les droites qu'il contient : « deux plans parallèles » se vérifie en comparant des droites sécantes de l'un à des droites sécantes de l'autre, « droite parallèle à un plan » en la comparant à une droite du plan. Il n'existe aucun moyen de comparer deux plans « au jugé », sans passer par leurs droites.",
      },
      {
        enonce: "Pourquoi une seule direction commune aux deux plans ne suffit-elle pas à conclure qu'ils sont parallèles ?",
        corrige:
          "Une seule direction partagée ne force les deux plans qu'à partager CETTE direction précise ; chacun garde encore toute une famille d'autres directions qui pourraient différer. Un vrai parallélisme entre deux plans exige deux directions sécantes (non parallèles entre elles) appariées dans chaque plan — exactement ce qu'il faut pour fixer complètement l'orientation d'un plan, comme deux droites sécantes suffisent à le déterminer.",
      },
    ],
    'point-de-percee': [
      {
        enonce: "Pourquoi construit-on un plan auxiliaire π plutôt que de chercher directement le point de percée de d dans α ?",
        corrige:
          "Trouver où une droite traverse un plan n'est en général pas lisible directement sur un dessin en 3D. Mais une fois qu'un plan auxiliaire π contient d et coupe α suivant une droite b, d et b se retrouvent dans le MÊME plan π : leur intersection devient une simple intersection 2D entre deux droites coplanaires — le plan auxiliaire transforme un problème 3D illisible en un problème 2D lisible.",
      },
    ],
    'intersection-plans': [
      {
        enonce: "En quoi trouver le point de percée d'une droite dans un plan, et trouver la droite d'intersection de deux plans, sont-ils des problèmes symétriques ?",
        corrige:
          "La percée cherche UN point à partir d'une droite et d'un plan. L'intersection de deux plans cherche une DROITE ENTIÈRE (déterminée par deux points) à partir de deux plans — et résoudre ce second problème revient souvent à chercher deux points de percée de deux droites de l'un des plans dans l'autre, c'est-à-dire à appliquer deux fois la première méthode.",
      },
    ],
    section: [
      {
        enonce: "Pourquoi chaque face réellement traversée par le plan de coupe fournit-elle exactement deux sommets du polygone de section, jamais un seul ni trois ?",
        corrige:
          "Une face convexe a un contour convexe : un plan qui la traverse réellement en coupe donc le contour exactement deux fois (une entrée, une sortie), jamais plus — la convexité interdit de re-couper le même contour une troisième fois sans ressortir entre-temps. Un seul point signifierait un simple contact avec un sommet ou une arête, pas une vraie traversée de la face.",
      },
      {
        enonce: "Pourquoi est-il impossible de tracer un segment direct dès qu'une face n'a qu'un seul point de section déjà connu ?",
        corrige:
          "Un côté du polygone de section ne peut relier que deux points déjà confirmés sur la MÊME face. Un seul point connu ne dit pas encore où le plan ressort de cette face : le relier à autre chose reviendrait à deviner, pas à construire — c'est exactement pourquoi la méthode passe alors par un point auxiliaire plutôt que par un segment direct.",
      },
    ],
    'fenetre-durer': [
      {
        enonce: "Pourquoi le peintre ferme-t-il volontairement un œil pour utiliser la fenêtre de Dürer ?",
        corrige:
          "La perspective centrale projette toute la scène sur une seule vitre plane, un principe qui n'a de sens que pour un seul point de vue (vision monoculaire). Avec les deux yeux ouverts, chacun verrait la scène sous un angle légèrement différent (vision binoculaire, qui perçoit le relief) — rendant impossible une projection unique et cohérente sur cette même vitre.",
      },
      {
        enonce: "Pourquoi un objet proche et petit peut-il paraître exactement de la même taille qu'un objet éloigné et grand, à travers la fenêtre de Dürer ?",
        corrige:
          "Ce qui compte, c'est l'endroit où la ligne de vision depuis l'œil traverse la vitre — pas la taille réelle de l'objet. Deux objets de tailles très différentes mais situés sur la même ligne de vision traversent la vitre exactement au même endroit, et occupent donc la même taille apparente sur le dessin final.",
      },
    ],
    'point-de-fuite': [
      {
        enonce: "Pourquoi des rails de chemin de fer, strictement parallèles dans la réalité, semblent-ils se rejoindre à l'horizon sur un dessin en perspective centrale ?",
        corrige:
          "C'est exactement le principe de cette perspective : des horizontales parallèles qui s'éloignent (les fuyantes) se rencontrent, dans le dessin, en un seul point de fuite situé sur la ligne d'horizon. C'est un effet de la projection choisie, pas une vraie rencontre des rails, qui restent à distance constante partout dans la réalité.",
      },
      {
        enonce: "Pourquoi un même solide, dessiné en perspective cavalière puis en perspective à point de fuite, donne-t-il deux dessins vraiment différents ?",
        corrige:
          "La cavalière conserve toujours le parallélisme des arêtes (deux arêtes parallèles le restent sur le papier), alors que la perspective à point de fuite ne le conserve que pour les droites parallèles à la vitre (des arêtes parallèles qui s'éloignent convergent vers leur point de fuite commun) — ce qui change fondamentalement l'allure du dessin final.",
      },
    ],
    ombre: [
      {
        enonce: "Pourquoi une direction de sens opposé à la vraie direction du soleil reste-t-elle mathématiquement parallèle à elle, tout en donnant une ombre fausse ?",
        corrige:
          "Le parallélisme ne dépend que de la direction (la droite support), jamais du sens dans lequel on la parcourt — deux droites de même direction mais de sens opposés restent parallèles. Mais projeter un point dans le mauvais sens le place du côté opposé du piquet, une ombre géométriquement impossible puisque le soleil n'éclaire que dans un seul sens à la fois : la vérification de l'ombre est donc sensible au sens, pas seulement à la direction.",
      },
      {
        enonce: "Pourquoi la direction de la lumière n'est-elle jamais donnée numériquement, mais déduite d'un exemple déjà résolu affiché sur le même dessin ?",
        corrige:
          "Les rayons du soleil partagent une seule direction fixe à un instant donné, mais ce chapitre ne donne aucune coordonnée numérique pour l'exprimer. Un point et son ombre déjà connue servent alors de référence déjà résolue : ils fixent la direction, qui peut ensuite être reproduite par simple construction de parallèles pour projeter n'importe quel autre point.",
      },
    ],
  },
  'fonctions-composees': {
    domaine: [
      {
        enonce:
          "Pourquoi une racine d'indice impair n'impose-t-elle aucune condition d'existence, alors qu'une racine d'indice pair en impose une ?",
        corrige:
          "Un nombre négatif a toujours une racine impaire réelle (par exemple $\\sqrt[3]{-8}=-2$), alors qu'aucun réel élevé au carré (ou à une puissance paire) ne peut donner un résultat négatif. La racine paire d'un négatif n'existe donc pour aucun réel, ce qui oblige à exiger un radicande ≥ 0 — contrainte qui n'a simplement pas de raison d'être pour une racine impaire.",
      },
      {
        enonce:
          "Une condition « radicande ≥ 0 » et une condition « dénominateur ≠ 0 » sont-elles le même type de restriction ? Pourquoi ne faut-il jamais les confondre ?",
        corrige:
          "Non : « ≥ 0 » est une inégalité large qui exclut tout un côté de la droite réelle (un intervalle entier), alors que « ≠ 0 » n'exclut que des valeurs isolées, les zéros du dénominateur (par exemple 2 et 3 pour $x^2-5x+6$), sans toucher au reste. Confondre les deux revient à retirer un intervalle entier là où seules quelques valeurs devaient disparaître, ou l'inverse — une erreur qui change complètement la forme du domaine trouvé.",
      },
      {
        enonce:
          "Pourquoi combine-t-on toujours plusieurs conditions d'existence par intersection, et jamais par union ?",
        corrige:
          "Chaque condition d'existence (dénominateur, racine paire...) doit être vérifiée en même temps que les autres pour que f(x) ait un sens : x doit satisfaire toutes les contraintes à la fois, pas seulement une d'entre elles. L'intersection garde exactement les valeurs communes à toutes les conditions ; une union, elle, accepterait une valeur qui ne vérifie qu'une seule condition sur plusieurs — ce qui ne garantit pas que f(x) soit calculable.",
      },
    ],
    decomposer: [
      {
        enonce:
          "Pourquoi calcule-t-on (f∘g)(x) en appliquant g d'abord, puis f, alors que f est écrite en premier dans la notation ?",
        corrige:
          "La notation $(f\\circ g)(x) = f(g(x))$ se lit de l'intérieur vers l'extérieur : g(x) doit être calculé avant qu'on puisse en prendre l'image par f, exactement comme on ne peut pas mettre ses chaussures avant ses chaussettes. L'ordre d'écriture (f avant g) reflète l'ordre des parenthèses, pas l'ordre de calcul.",
      },
      {
        enonce:
          "Pour décomposer une écriture composée, pourquoi part-on de la dernière opération effectuée plutôt que de la première qu'on lit en regardant x ?",
        corrige:
          "La toute dernière opération appliquée est, par définition, celle qui agit sur tout ce qui précède — c'est donc la fonction la plus extérieure de la composée. Partir de l'intérieur (la première opération lue) ne dit rien sur l'ordre des étages tant qu'on n'a pas identifié ce qui enveloppe le reste ; éplucher depuis l'extérieur permet au contraire de retirer un étage à la fois, sans ambiguïté.",
      },
    ],
    composer: [
      {
        enonce:
          "Pourquoi le domaine de (f∘g) dépend-il à la fois de dom g ET de dom f, et pas seulement de dom f puisque c'est f qui est appliquée en dernier ?",
        corrige:
          "x doit d'abord appartenir à dom g pour que g(x) existe — sinon il n'y a même pas de valeur à transmettre à f. Mais il faut ensuite que cette valeur g(x) tombe dans dom f, sinon f ne peut pas la recevoir à son tour. Les deux conditions sont nécessaires : se limiter à dom f ignorerait le fait que g(x) doit déjà exister avant que la question de son appartenance à dom f ait un sens.",
      },
      {
        enonce:
          "Que signifie concrètement trouver dom(f∘g) = ∅ ? Est-ce une erreur de calcul ?",
        corrige:
          "Ce n'est pas une erreur : cela signifie que les valeurs prises par g ne rencontrent jamais le domaine de f, même si g et f sont chacune parfaitement définies séparément. Les deux « mondes » — l'ensemble des images de g, et l'ensemble des entrées acceptées par f — ne se touchent à aucun moment, donc la composée n'a de sens pour aucun x.",
      },
    ],
    graphique: [
      {
        enonce:
          "Pour lire (g∘f)(a) sur deux graphiques, pourquoi commence-t-on par lire le graphe de f et non celui de g, même si g est cité en premier à l'oral (« g rond f ») ?",
        corrige:
          "La notation $(g\\circ f)(a) = g(f(a))$ impose de calculer f(a) avant de pouvoir en prendre l'image par g — la lecture suit l'ordre des parenthèses, pas l'ordre dans lequel les lettres sont prononcées. Lire g en premier donnerait une valeur qui n'a aucun rapport avec la composée demandée.",
      },
      {
        enonce:
          "Pourquoi une image lue graphiquement peut-elle « ne pas exister », alors qu'on a bien deux courbes tracées sous les yeux ? Est-ce la même chose qu'une valeur qui tombe hors de la portion tracée ?",
        corrige:
          "La valeur intermédiaire f(a), reportée comme nouvelle entrée sur le second graphe, peut tomber hors du domaine de g (l'énoncé le dit, ou le graphe complet de g s'arrête avant) : g ne peut pas recevoir cette entrée, et g(f(a)) n'existe pas. Ce n'est pas la même chose qu'une valeur qui tombe seulement hors de la portion tracée alors que g y est définie : g(f(a)) existe bien, mais n'est pas lisible sur ce graphique. Dans les deux cas, prolonger la courbe à l'œil pour deviner une valeur serait inventer un résultat.",
      },
    ],
    contexte: [
      {
        enonce:
          "Pourquoi le domaine « physique » d'un modèle (comme un rayon qui doit être positif) est-il souvent plus restrictif que le domaine purement mathématique de la formule ?",
        corrige:
          "Une formule comme $h(r) = 1000/(\\pi r^2)$ n'exclut, algébriquement, que la valeur qui annule le dénominateur. Mais dans la situation réelle, une grandeur comme un rayon ne peut être ni nulle ni négative : le contexte ajoute des restrictions que l'algèbre seule ne voit pas, car une formule ne « sait » pas ce qu'elle représente physiquement.",
      },
      {
        enonce:
          "En quoi le calcul de l'aire latérale $A_{lat}(r) = 2\\pi r \\cdot h(r)$ est-il un exemple de composition de fonctions, même si l'énoncé ne parle jamais de « fonction composée » ?",
        corrige:
          "L'aire latérale dépend de r ET de h, mais h lui-même ne dépend que de r — en substituant l'expression de h(r) dans la formule de l'aire, on injecte une fonction à l'intérieur d'une autre, exactement le mécanisme d'une composée, simplement sans le nom technique. Le contexte cache souvent une composition derrière une suite d'étapes qui paraissent juste « naturelles ».",
      },
    ],
  },

  'limites-asymptotes': {
    'limites-calcul': [
      {
        enonce:
          "Pourquoi une forme comme ∞−∞ n'a-t-elle pas de résultat automatique, alors qu'une forme comme ∞+∞ en a un (toujours +∞) ?",
        corrige:
          "Dans ∞+∞, les deux termes « poussent dans le même sens » : leur somme ne peut que partir vers +∞, quelle que soit la vitesse de chacun. Dans ∞−∞, les deux termes s'opposent, et le résultat dépend entièrement de LEQUEL des deux grandit le plus vite : selon les fonctions, la différence peut tendre vers un nombre fini, vers l'infini, ou vers 0 — rien n'est automatique, un vrai calcul est nécessaire.",
      },
      {
        enonce:
          "Quelle est la différence entre un « point vide » et une « vraie asymptote verticale », pour une même fraction dont le dénominateur s'annule au même endroit ?",
        corrige:
          "Tout dépend du numérateur à ce point précis. S'il s'annule AUSSI, le facteur commun se simplifie et il ne reste qu'un petit trou invisible dans la courbe (la limite est finie) — un point vide. S'il ne s'annule PAS, rien ne peut compenser le dénominateur qui tend vers 0, et la courbe diverge réellement vers $+\\infty$ ou $-\\infty$ — une vraie asymptote verticale. Le réflexe à avoir est donc de toujours tester le numérateur avant de conclure.",
      },
      {
        enonce:
          "Une fonction peut être définie en un point a sans pourtant avoir de limite en a : pourquoi ces deux notions sont-elles indépendantes ?",
        corrige:
          "f(a) ne regarde que ce qui se passe EXACTEMENT en a, alors que $\\lim_{x \\to a} f(x)$ regarde ce qui se passe TOUT AUTOUR de a, sans jamais regarder a lui-même. Si la limite à gauche et la limite à droite de a diffèrent (un saut dans la courbe), la limite globale n'existe pas, même si f(a) est parfaitement défini — les deux questions portent sur des informations différentes.",
      },
    ],
    'asymptote-oblique': [
      {
        enonce:
          "Pourquoi une asymptote oblique n'existe-t-elle que lorsque le degré du numérateur dépasse celui du dénominateur d'exactement 1, ni plus ni moins ?",
        corrige:
          "Si les degrés sont égaux, le quotient tend vers un nombre fini (le rapport des coefficients dominants) : c'est une horizontale, pas une oblique. Si le numérateur dépasse le dénominateur de 2 degrés ou plus, la fonction diverge plus vite qu'aucune droite ne peut la suivre. Un écart d'exactement 1 degré est la seule situation où le quotient de la division euclidienne est lui-même une expression du premier degré — une vraie droite, ni plate ni trop rapide.",
      },
      {
        enonce:
          "Dans $f(x) = x-2 + \\dfrac{3}{x-1}$, pourquoi l'asymptote est-elle $y=x-2$ et non toute l'expression f(x) elle-même ?",
        corrige:
          "Une asymptote doit être une DROITE, et $f(x) = x-2 + 3/(x-1)$ n'en est pas une — c'est la fonction complète. Le terme $3/(x-1)$ est justement celui qui tend vers 0 quand x part à l'infini : c'est lui qui rapproche progressivement la courbe de la droite $y=x-2$, qui est le seul morceau rectiligne de l'écriture.",
      },
    ],
    'lecture-graphique': [
      {
        enonce:
          "Sur un graphique, qu'est-ce qui distingue visuellement une asymptote horizontale d'une asymptote oblique ?",
        corrige:
          "Une asymptote horizontale reste parfaitement plate : la courbe s'aplatit, sa hauteur ne varie presque plus aux extrémités. Une asymptote oblique continue, elle, de monter ou de descendre régulièrement — la courbe épouse de plus en plus la pente d'une droite inclinée, sans jamais s'aplatir.",
      },
      {
        enonce:
          "Pourquoi les deux côtés d'une même asymptote verticale n'ont-ils pas forcément le même signe de limite ?",
        corrige:
          "Le signe de chaque côté dépend du signe réel du dénominateur juste avant et juste après la valeur exclue, et rien n'impose que ce signe soit le même des deux côtés. Il arrive que les deux côtés partagent le même signe (cas d'une racine double au dénominateur), mais ça ne se devine jamais à l'avance : il faut toujours regarder chaque côté séparément, jamais supposer une symétrie automatique.",
      },
    ],
    'limites-contexte': [
      {
        enonce:
          "Pour le coût unitaire $C_u(x) = 8 + \\dfrac{240}{x}$, pourquoi la valeur limite 8 € est-elle un plancher jamais atteint ? Une courbe ne peut-elle jamais atteindre son asymptote horizontale ?",
        corrige:
          "Ici, le terme $\\dfrac{240}{x}$ tend vers 0 mais reste strictement positif pour tout $x \\geq 1$ : $C_u(x) > 8$, le coût unitaire se rapproche de 8 € sans jamais l'atteindre — un plancher. Ce n'est PAS une règle générale : une courbe peut croiser son asymptote horizontale (par exemple $\\dfrac{x^2+x}{x^2+1}$ vaut exactement 1 en $x = 1$). C'est le signe du terme qui tend vers 0 qui dit si la valeur limite est atteinte ou non.",
      },
      {
        enonce:
          "Pourquoi faut-il vérifier que le domaine mathématique d'une limite a un sens dans le contexte réel avant d'interpréter le résultat ?",
        corrige:
          "Une limite calculée algébriquement peut porter sur des valeurs de x qui n'ont aucun sens dans la situation concrète — une production négative, un temps négatif. Interpréter le résultat sans vérifier cette compatibilité risquerait de donner un sens physique à un comportement purement mathématique, qui ne correspond à rien de réel dans le problème posé.",
      },
    ],
    'etude-complete': [
      {
        enonce:
          "Pourquoi faut-il tester le numérateur en plus du dénominateur avant de conclure qu'une valeur exclue du domaine correspond à une vraie asymptote verticale ?",
        corrige:
          "Le dénominateur qui s'annule ne garantit, à lui seul, qu'une forme du type « un nombre divisé par 0 ». Si le numérateur s'annule AUSSI au même point, le facteur commun se simplifie et la limite devient finie — un simple point vide, pas une divergence. Sans ce test, on risquerait d'annoncer une asymptote verticale là où la courbe n'a en réalité qu'un trou invisible.",
      },
      {
        enonce:
          "En quoi la division euclidienne et la méthode des limites ($a=\\lim f(x)/x$, $b=\\lim[f(x)-ax]$) sont-elles deux chemins vers le même résultat ? Pourquoi est-ce utile de les comparer ?",
        corrige:
          "La division euclidienne écrit directement $f(x) = (ax+b) + \\text{reste}$, où le reste tend vers 0 — c'est donc immédiatement l'équation de l'asymptote. La méthode des limites retrouve a et b indépendamment, sans passer par une division. Les deux méthodes doivent obligatoirement retomber sur exactement la même droite : si elles divergent, c'est le signal qu'une erreur de calcul s'est glissée dans l'une des deux.",
      },
    ],
  },
  // 5e (6h) « Limites et asymptotes » (chantier R5, 04/12/2026) : questions reprises de 'fonctions-composees' et
  // 'limites-asymptotes' pour les points copiés (définition B : x = a compte s'il est dans le domaine ; y = mx + p),
  // nouvelles pour les points du manuel 6h.
  'limites-et-asymptotes': {
    'domaine-operations': [
      {
        enonce:
          "Pourquoi combine-t-on toujours plusieurs conditions d'existence par intersection, et jamais par réunion ?",
        corrige:
          "Chaque condition (dénominateur non nul, radicande positif ou nul…) doit être vraie en même temps que les autres pour que $f(x)$ existe : $x$ doit les vérifier toutes à la fois. C'est exactement ce que décrit l'intersection. Une réunion garderait des $x$ qui ne respectent qu'une seule condition, et pour lesquels $f(x)$ ne se calcule pas.",
      },
      {
        enonce:
          "Pourquoi le domaine de $\\dfrac{f}{g}$ est-il plus petit que celui de $f + g$, alors que les deux partent de $\\operatorname{dom} f \\cap \\operatorname{dom} g$ ?",
        corrige:
          "Pour calculer $f(x) + g(x)$ ou $\\dfrac{f(x)}{g(x)}$, il faut les deux nombres $f(x)$ et $g(x)$ : $x$ doit être dans les deux domaines. Mais pour le quotient, on divise par $g(x)$, et on ne divise jamais par $0$. Il faut donc retirer en plus les zéros de $g$.",
      },
      {
        enonce:
          "Les zéros de $f + g$ sont-ils les zéros communs à $f$ et à $g$ ? Justifie.",
        corrige:
          "Non. Un zéro commun annule bien $f + g$, mais $f(x) + g(x)$ peut aussi valoir $0$ quand $f(x)$ et $g(x)$ sont opposés et non nuls. Sans les expressions de $f$ et de $g$, on ne peut donc pas connaître tous les zéros de la somme : on sait seulement que les zéros communs en font partie.",
      },
    ],
    'composer-decomposer': [
      {
        enonce:
          "Pourquoi calcule-t-on $(f\\circ g)(x)$ en appliquant $g$ d'abord, puis $f$, alors que $f$ est écrite en premier ?",
        corrige:
          "La notation $(f\\circ g)(x) = f(g(x))$ se lit de l'intérieur vers l'extérieur : il faut d'abord connaître $g(x)$ pour pouvoir en prendre l'image par $f$. On lit « $f$ après $g$ », comme on met ses chaussettes avant ses chaussures.",
      },
      {
        enonce:
          "Pourquoi le domaine de $f\\circ g$ dépend-il à la fois de $\\operatorname{dom} g$ et de $\\operatorname{dom} f$ ?",
        corrige:
          "$x$ doit d'abord être dans $\\operatorname{dom} g$ pour que $g(x)$ existe. Il faut ensuite que ce nombre $g(x)$ soit dans $\\operatorname{dom} f$, sinon $f$ ne peut pas le recevoir. Les deux conditions sont nécessaires, et le domaine de la composée peut même être vide.",
      },
      {
        enonce:
          "$(\\sqrt{x})^2$ et $x$ ont la même formule simplifiée. Pourquoi ne sont-elles pas la même fonction ?",
        corrige:
          "Une fonction, c'est une formule et un domaine. $(\\sqrt{x})^2 = x$ seulement pour $x \\ge 0$ : la racine carrée doit exister d'abord. La fonction $x \\mapsto (\\sqrt{x})^2$ a donc le domaine $[0\\,;+\\infty[$, alors que $x \\mapsto x$ est définie sur $\\mathbb{R}$.",
      },
    ],
    'limite-reel': [
      {
        enonce:
          "Pourquoi une seule suite de valeurs qui tend vers $a$ ne suffit-elle pas pour être sûr de la limite de $f$ en $a$ ?",
        corrige:
          "La limite doit être la même quelle que soit la façon dont $x$ s'approche de $a$. Une suite particulière peut tomber sur des valeurs trompeuses : pour $x + \\cos\\dfrac{\\pi}{x}$ en $0$, la suite $0{,}1$ ; $0{,}01$… donne $1$, mais la suite $0{,}3$ ; $0{,}03$… donne $-0{,}5$. Une suite permet de deviner ; deux résultats différents prouvent qu'il n'y a pas de limite.",
      },
      {
        enonce:
          "Pourquoi étudie-t-on souvent la limite à gauche et la limite à droite séparément ?",
        corrige:
          "Près d'une valeur exclue, la fonction peut se comporter très différemment des deux côtés : un dénominateur change souvent de signe en passant par $0$. Si les deux limites sont égales, la limite existe et vaut ce nombre. Si elles diffèrent (un saut, ou $+\\infty$ d'un côté et $-\\infty$ de l'autre), la limite en $a$ n'existe pas.",
      },
    ],
    'limites-infinies': [
      {
        enonce:
          "Quelle est la différence entre une limite infinie et une limite à l'infini ? À quelle asymptote chacune correspond-elle ?",
        corrige:
          "Une limite infinie, c'est $f(x)$ qui part vers $\\pm\\infty$ quand $x$ s'approche d'un réel $a$ : la droite verticale $x = a$ est une asymptote verticale. Une limite à l'infini, c'est la valeur dont $f(x)$ se rapproche quand $x$ part vers $\\pm\\infty$ : si c'est un réel $b$, la droite horizontale $y = b$ est une asymptote horizontale.",
      },
      {
        enonce:
          "Pourquoi $\\dfrac{1}{x^2}$ tend-elle vers $+\\infty$ des deux côtés de $0$, alors que $\\dfrac{1}{x^3}$ tend vers $-\\infty$ à gauche et $+\\infty$ à droite ?",
        corrige:
          "Près de $0$, les deux dénominateurs sont minuscules : les quotients deviennent énormes. Le signe décide du reste. $x^2$ est toujours positif, donc $\\dfrac{1}{x^2} > 0$ des deux côtés. $x^3$ a le signe de $x$ : négatif à gauche de $0$, positif à droite. C'est la règle des puissances paires et impaires.",
      },
    ],
    'definition-formelle': [
      {
        enonce:
          "Dans la définition de $\\lim\\limits_{x \\to a} f(x) = b$, pourquoi choisit-on d'abord la marge $\\varepsilon$, puis la distance $\\delta$, et pas l'inverse ?",
        corrige:
          "La marge $\\varepsilon$ représente la précision exigée : elle peut être aussi petite qu'on veut, et c'est la difficulté. La distance $\\delta$ est la réponse : elle dépend de $\\varepsilon$ (par exemple $\\delta = \\dfrac{\\varepsilon}{2}$). Inverser l'ordre des quantificateurs changerait le sens : un seul $\\delta$ qui marcherait pour toutes les marges n'existe presque jamais.",
      },
      {
        enonce:
          "Pourquoi une fonction ne peut-elle pas avoir deux limites différentes en un même point ?",
        corrige:
          "Si $f$ tendait vers $b$ et vers $b' \\neq b$, on prendrait une marge $\\varepsilon$ égale à la moitié de l'écart entre $b$ et $b'$. Les deux bandes ne se touchent pas. Tout près de $a$, $f(x)$ devrait être dans les deux bandes à la fois : c'est impossible. La limite est donc unique.",
      },
      {
        enonce:
          "Pourquoi exige-t-on que $a$ adhère au domaine de $f$ pour parler de limite en $a$ ?",
        corrige:
          "Une limite décrit ce que fait $f(x)$ quand $x$ s'approche de $a$. Il faut donc qu'il existe des $x$ du domaine aussi près de $a$ qu'on veut. Si $a$ est loin du domaine (par exemple $a = -5$ pour $\\sqrt{x}$), il n'y a rien à observer près de $a$ : parler de limite n'a pas de sens.",
      },
    ],
    'sandwich-comparaison': [
      {
        enonce:
          "Pour appliquer le théorème du sandwich, pourquoi les deux fonctions qui encadrent $f$ doivent-elles avoir la même limite ?",
        corrige:
          "Le théorème coince $f$ entre $g$ et $h$. Si $g$ et $h$ tendent vers le même nombre $L$, l'espace entre elles se réduit autour de $L$ : $f$ n'a pas d'autre choix que de tendre vers $L$. Si leurs limites sont différentes, $f$ peut rester n'importe où entre les deux, et on ne peut rien conclure.",
      },
      {
        enonce:
          "Pourquoi une seule fonction suffit-elle pour montrer qu'une limite vaut $+\\infty$, alors qu'il en faut deux pour une limite finie ?",
        corrige:
          "Si $f(x) \\ge g(x)$ et si $g$ monte sans fin, $f$, qui reste au-dessus, monte aussi sans fin : rien ne peut la retenir vers le haut. Pour une limite finie, il faut bloquer $f$ des deux côtés, par en dessous et par au-dessus. C'est le théorème de comparaison, utilisé par exemple pour $x + \\sin x \\ge x - 1$.",
      },
    ],
    'regles-calcul': [
      {
        enonce:
          "Pourquoi une forme comme $\\infty - \\infty$ n'a-t-elle pas de résultat automatique, alors que $\\infty + \\infty$ en a un ?",
        corrige:
          "Dans $\\infty + \\infty$, les deux termes poussent dans le même sens : la somme part vers $+\\infty$. Dans $\\infty - \\infty$, ils s'opposent, et le résultat dépend de celui qui grandit le plus vite. Selon les fonctions, on peut trouver un réel, $+\\infty$ ou $-\\infty$ : il faut transformer l'expression avant de conclure.",
      },
      {
        enonce:
          "Pour calculer la limite d'une composée $g(f(x))$, pourquoi commence-t-on par l'étage intérieur ?",
        corrige:
          "$g$ reçoit les valeurs $f(x)$. Il faut donc d'abord savoir de quoi $f(x)$ se rapproche, par exemple $b$. Ensuite seulement on regarde ce que fait $g(y)$ quand $y$ tend vers $b$. Si $f(x)$ tend vers $0^+$ ou $0^-$, le côté compte pour l'étage suivant.",
      },
    ],
    'rationnelles-reel': [
      {
        enonce:
          "Quelle est la différence entre un point vide et une vraie asymptote verticale, pour une fraction dont le dénominateur s'annule en $a$ ?",
        corrige:
          "Tout dépend du numérateur en $a$. S'il s'annule aussi (forme $\\dfrac{0}{0}$), on simplifie par $x - a$ et la limite est souvent finie : il reste un petit trou dans la courbe, un point vide. S'il ne s'annule pas (forme $\\dfrac{k}{0}$), le quotient devient énorme : $x = a$ est une vraie asymptote verticale.",
      },
      {
        enonce:
          "Pourquoi, après avoir simplifié par $x - 2$, la fonction obtenue n'est-elle pas égale à la fonction de départ ?",
        corrige:
          "La simplification n'est valable que pour $x \\neq 2$. La fonction de départ n'est pas définie en $2$, la fonction simplifiée l'est souvent. Elles coïncident sur le domaine de départ, mais n'ont pas le même domaine : ce ne sont pas les mêmes fonctions. C'est pour cela qu'on peut calculer la limite en $2$ avec la forme simplifiée, mais pas dire que $f(2)$ existe.",
      },
    ],
    'rationnelles-infini': [
      {
        enonce:
          "Pourquoi, à l'infini, peut-on ne garder que le terme de plus haut degré d'un polynôme ?",
        corrige:
          "Quand $x$ devient très grand, les puissances de $x$ grandissent à des vitesses très différentes : $x^4$ écrase $x^3$, $x$ et les constantes. En mettant le terme dominant en évidence, tous les autres termes deviennent des fractions qui tendent vers $0$. Il ne reste que le terme dominant pour décider de la limite.",
      },
      {
        enonce:
          "Pourquoi la règle du plus haut degré ne s'applique-t-elle pas en un réel $a$ ?",
        corrige:
          "La règle vient du fait que les autres termes deviennent négligeables quand $x$ devient très grand. Près d'un réel $a$, aucun terme n'écrase les autres : ils comptent tous. En un réel, on remplace $x$ par $a$, puis on traite la forme obtenue ($\\dfrac{k}{0}$ ou $\\dfrac{0}{0}$).",
      },
    ],
    'binome-conjugue': [
      {
        enonce:
          "Pourquoi multiplie-t-on par l'expression conjuguée devant une forme $\\infty - \\infty$ avec des racines carrées ?",
        corrige:
          "La forme $\\sqrt{A} - B$ cache le fait que les deux termes presque se compensent. En multipliant en haut et en bas par $\\sqrt{A} + B$, on obtient $A - B^2$ au numérateur : la racine disparaît, et les grands termes s'annulent souvent. Il reste une forme qu'on sait traiter avec le terme dominant.",
      },
      {
        enonce:
          "Pourquoi écrit-on $\\sqrt{x^2} = -x$ quand $x$ tend vers $-\\infty$ ?",
        corrige:
          "Une racine carrée est toujours positive ou nulle : $\\sqrt{x^2} = |x|$. Quand $x$ est négatif, $|x| = -x$. Oublier ce signe donne une limite fausse, par exemple $1$ au lieu de $-1$ pour $\\dfrac{\\sqrt{x^2+1}}{x}$ en $-\\infty$.",
      },
    ],
    'limites-trigonometriques': [
      {
        enonce:
          "Pourquoi $\\sin x$ n'a-t-elle pas de limite en $+\\infty$, alors que $\\dfrac{\\sin x}{x}$ tend vers $0$ ?",
        corrige:
          "$\\sin x$ oscille sans fin entre $-1$ et $1$ : deux suites qui tendent vers $+\\infty$ peuvent donner deux résultats différents, donc pas de limite. Dans $\\dfrac{\\sin x}{x}$, le numérateur reste entre $-1$ et $1$ alors que le dénominateur devient énorme : par le théorème du sandwich, le quotient tend vers $0$.",
      },
      {
        enonce:
          "Pourquoi faut-il régler la calculatrice en radians pour observer que $\\dfrac{\\sin x}{x}$ tend vers $1$ en $0$ ?",
        corrige:
          "La limite $1$ suppose que $x$ est mesuré en radians : c'est en radians que l'arc $x$ est presque égal à $\\sin x$ pour un petit angle. En degrés, $\\sin x$ vaut environ $\\dfrac{\\pi}{180}x$ près de $0$ : le quotient tendrait vers $\\dfrac{\\pi}{180}$, pas vers $1$.",
      },
    ],
    'asymptotes-cauchy': [
      {
        enonce:
          "Pourquoi une asymptote oblique d'une fonction rationnelle n'existe-t-elle que si le degré du numérateur dépasse celui du dénominateur d'exactement 1 ?",
        corrige:
          "Si les degrés sont égaux (ou si le numérateur a un degré plus petit), le quotient tend vers un réel : l'asymptote est horizontale. Si le numérateur a 2 degrés de plus ou davantage, la fonction grandit plus vite que n'importe quelle droite : pas d'asymptote. Avec exactement 1 degré de plus, la division euclidienne donne $mx + p$ plus un reste qui tend vers $0$.",
      },
      {
        enonce:
          "Pourquoi les formules de Cauchy $m = \\lim \\dfrac{f(x)}{x}$ et $p = \\lim\\,(f(x) - mx)$ sont-elles plus générales que la division euclidienne ?",
        corrige:
          "La division euclidienne ne marche que pour une fraction de polynômes. Les formules de Cauchy ne demandent que de calculer deux limites : elles marchent pour toute fonction, avec des racines carrées par exemple. Pour une fonction rationnelle, les deux méthodes donnent la même droite $y = mx + p$.",
      },
    ],
    'asymptotes-irrationnelles': [
      {
        enonce:
          "Pourquoi faut-il chercher séparément les asymptotes en $+\\infty$ et en $-\\infty$ pour une fonction avec une racine carrée ?",
        corrige:
          "Loin de l'origine, $\\sqrt{x^2 + \\dots}$ se comporte comme $|x|$ : comme $x$ en $+\\infty$, mais comme $-x$ en $-\\infty$. Une même fonction peut donc avoir une asymptote horizontale d'un côté et une asymptote oblique de l'autre, comme $-1 - 2x + \\sqrt{4x^2 - 2x}$.",
      },
      {
        enonce:
          "Avant de parler de forme indéterminée en un réel, pourquoi faut-il calculer le numérateur ?",
        corrige:
          "Une forme $\\dfrac{0}{0}$ demande que le numérateur et le dénominateur s'annulent tous les deux. Si le numérateur vaut un nombre non nul, par exemple $-1 + \\sqrt{2} \\approx 0{,}41$, et le dénominateur tend vers $0^+$, la limite vaut directement $+\\infty$ : multiplier par la conjuguée serait inutile.",
      },
    ],
    'lecture-graphique': [
      {
        enonce:
          "Sur un graphique, qu'est-ce qui distingue une asymptote horizontale d'une asymptote oblique ?",
        corrige:
          "Avec une asymptote horizontale, la courbe s'aplatit : sa hauteur ne varie presque plus aux extrémités. Avec une asymptote oblique, la courbe continue de monter ou de descendre, de plus en plus collée à une droite penchée. Une pente non nulle n'est jamais une horizontale.",
      },
      {
        enonce:
          "Un saut sur un graphique est-il une asymptote verticale ? Justifie.",
        corrige:
          "Non. En un saut, les limites à gauche et à droite sont deux réels différents : la limite n'existe pas, mais rien ne part vers l'infini. Une asymptote verticale demande une limite infinie, d'au moins un côté.",
      },
    ],
    'contexte-etude': [
      {
        enonce:
          "Pourquoi faut-il vérifier qu'une asymptote a un sens dans le contexte avant de l'interpréter ?",
        corrige:
          "Une limite calculée sur la formule peut porter sur des valeurs impossibles dans la situation réelle. Pour le prix de revient d'une page $0{,}03 + \\dfrac{1{,}35}{n}$, l'asymptote $n = 0$ correspond à un syllabus de $0$ page, qui n'existe pas. Seule l'asymptote $y = 0{,}03$ a un sens : le prix d'une photocopie.",
      },
      {
        enonce:
          "Pour le coût unitaire $C_u(x) = 8 + \\dfrac{240}{x}$, pourquoi $8$ € est-il un plancher jamais atteint ? Une courbe ne peut-elle jamais toucher son asymptote ?",
        corrige:
          "Le terme $\\dfrac{240}{x}$ tend vers $0$ mais reste positif pour tout $x \\ge 1$ : le coût unitaire reste au-dessus de $8$ € et s'en rapproche sans l'atteindre. Ce n'est pas une règle générale : une courbe peut croiser son asymptote horizontale ou oblique, parfois plusieurs fois. Ici, c'est le signe du terme ajouté qui empêche de l'atteindre.",
      },
    ],
    'etude-fonction': [
      {
        enonce:
          "Pourquoi faut-il tester le numérateur avant de conclure qu'une valeur exclue donne une asymptote verticale ?",
        corrige:
          "Un dénominateur nul donne seulement une forme « nombre sur $0$ ». Si le numérateur s'annule aussi, le facteur commun se simplifie et la limite est souvent finie : c'est un point vide, pas une asymptote. Seul un numérateur non nul garantit une vraie asymptote verticale.",
      },
      {
        enonce:
          "Comment une asymptote oblique permet-elle d'estimer $f(100)$ sans calculer $f(100)$ exactement ?",
        corrige:
          "Loin de l'origine, la courbe est très proche de son asymptote : l'écart $f(x) - (mx + p)$ tend vers $0$. Pour $x = 100$, on peut donc remplacer $f(100)$ par $100m + p$. Par exemple, pour $f(x) = 2x - 1 + \\dfrac{1}{x+2}$, $f(100) \\approx 199$, avec une erreur d'environ $0{,}01$.",
      },
    ],
  },
  'fonctions-trigonometriques': {
    'encadrer-pi': [
      {
        enonce: "Pourquoi doubler le nombre de côtés des polygones d'Archimède resserre-t-il l'encadrement de π, plutôt que de le laisser inchangé ?",
        corrige:
          "Les deux polygones (inscrit et circonscrit) se rapprochent chacun du cercle à mesure que n augmente — leurs côtés deviennent des segments de plus en plus courts, presque confondus avec l'arc de cercle qu'ils approchent. L'écart entre leurs deux périmètres diminue donc avec n, ce qui resserre l'intervalle dans lequel π est encadré.",
      },
    ],
    'arcs-secteurs': [
      {
        enonce: "Pourquoi un radian est-il considéré comme « sans unité » alors qu'un degré est bien une unité ?",
        corrige:
          "Le radian est défini comme le rapport entre la longueur d'un arc et le rayon — un rapport de deux grandeurs de même nature (deux longueurs), donc un nombre pur, sans dimension. Le degré, lui, est une fraction arbitraire du tour complet, un découpage choisi par convention et non un rapport géométrique — c'est pourquoi un angle en radians est un simple nombre réel (la formule $s=r\\theta$ n'a besoin d'aucun facteur de conversion), alors qu'un angle en degrés a besoin de son symbole ° pour être compris.",
      },
    ],
    polygones: [
      {
        enonce: "Pourquoi calcule-t-on l'aire d'une figure composée en additionnant ou soustrayant des aires élémentaires, plutôt que par une formule directe ?",
        corrige:
          "Il n'existe pas de formule unique pour une forme hybride (un secteur accolé à un triangle, par exemple). On la décompose donc en morceaux simples — triangles, secteurs — dont l'aire est déjà connue, puis on additionne les parties qui s'ajoutent et on soustrait celles qui se chevauchent, selon la configuration exacte de la figure.",
      },
      {
        enonce: "Pourquoi l'angle au centre couvert par un secteur n'est-il pas toujours $2\\pi/n$, l'angle élémentaire d'un seul côté du polygone ?",
        corrige:
          "$2\\pi/n$ correspond à l'angle d'un seul côté du polygone régulier. Mais le secteur dont on demande l'aire peut s'étendre sur plusieurs côtés consécutifs — son angle vaut alors un multiple de $2\\pi/n$, selon le nombre exact de côtés qu'il couvre sur la figure, jamais supposé égal à l'angle élémentaire sans vérification.",
      },
    ],
    'geometrie-cercle': [
      {
        enonce: "Pourquoi obtient-on l'aire d'un segment circulaire en soustrayant l'aire du triangle de celle du secteur, et non l'inverse ?",
        corrige:
          "Le secteur contient à la fois le triangle (formé par les deux rayons et la corde) et le segment (la région entre la corde et l'arc) — retirer le triangle du secteur isole exactement ce qui reste, le segment. Soustraire dans l'autre sens donnerait une valeur négative, qui ne correspond à aucune aire réelle.",
      },
      {
        enonce: "Pourquoi utilise-t-on la loi des cosinus, et non le théorème de Pythagore, pour calculer la longueur d'une corde à partir de l'angle au centre ?",
        corrige:
          "Pythagore ne s'applique qu'à un triangle rectangle. Le triangle formé par les deux rayons et la corde est isocèle, mais son angle au sommet (l'angle au centre θ) n'est en général pas de 90°. La loi des cosinus généralise Pythagore à un angle quelconque, ce qui est indispensable ici.",
      },
    ],
    'cercle-radian': [
      {
        enonce: "Pourquoi un même point du cercle trigonométrique correspond-il à une infinité de réels ?",
        corrige:
          "Le cercle trigonométrique a pour longueur $2\\pi$ (son rayon vaut 1). Quand on enroule la droite des réels autour de lui, elle fait donc plusieurs tours : $x$, $x + 2\\pi$, $x - 2\\pi$… arrivent au même endroit, une fois par tour. Tous les réels $x + 2k\\pi$ ($k \\in \\mathbb{Z}$) ont le même point image.",
      },
      {
        enonce: "Pourquoi choisit-on la mesure principale dans $]-\\pi\\,;\\pi]$, et pas dans $[-\\pi\\,;\\pi]$ ?",
        corrige:
          "Les réels $-\\pi$ et $\\pi$ diffèrent de $2\\pi$ : ils repèrent le même point du cercle. Si l'intervalle contenait ses deux bornes, ce point aurait deux mesures principales. En excluant $-\\pi$, chaque angle orienté a une seule mesure principale.",
      },
    ],
    'sinus-cosinus': [
      {
        enonce: "Pourquoi les valeurs de $\\sin x$ et de $\\cos x$ sont-elles toujours comprises entre $-1$ et $1$ ?",
        corrige:
          "Ce sont l'ordonnée et l'abscisse d'un point du cercle trigonométrique, de rayon 1. Un point de ce cercle n'est jamais à plus de 1 de chaque axe : ses deux coordonnées restent dans $[-1\\,;1]$. C'est pourquoi l'ensemble image de sin et de cos est $[-1\\,;1]$.",
      },
      {
        enonce: "Pourquoi a-t-on $\\sin(\\pi - a) = \\sin a$, mais $\\cos(\\pi - a) = -\\cos a$ ?",
        corrige:
          "Les points images de $a$ et de $\\pi - a$ sont symétriques par rapport à l'axe vertical. Cette symétrie garde la hauteur du point (son ordonnée, le sinus) et change le signe de son abscisse (le cosinus).",
      },
      {
        enonce: "Pourquoi la courbe de cos est-elle celle de sin déplacée de $\\dfrac{\\pi}{2}$ vers la gauche ?",
        corrige:
          "Pour tout réel $x$, $\\cos x = \\sin\\left(x + \\dfrac{\\pi}{2}\\right)$ : la valeur que sin prend en $x + \\dfrac{\\pi}{2}$, cos la prend déjà en $x$. Par exemple, le maximum de sin est en $\\dfrac{\\pi}{2}$ et celui de cos en $0$ : tout le motif est avancé de $\\dfrac{\\pi}{2}$.",
      },
    ],
    tangente: [
      {
        enonce: "Pourquoi tan a-t-elle une période de π, alors que sin et cos ont une période de 2π ?",
        corrige:
          "$\\tan(x+\\pi)=\\sin(x+\\pi)/\\cos(x+\\pi)$. Or $\\sin(x+\\pi)=-\\sin x$ et $\\cos(x+\\pi)=-\\cos x$ — les deux signes changent en même temps, donc leur rapport (tan) retrouve exactement sa valeur de départ après seulement un demi-tour, alors que sin et cos, eux, changent réellement de valeur après un demi-tour et ont besoin du tour complet pour revenir à l'identique.",
      },
      {
        enonce: "Pourquoi la courbe de la tangente a-t-elle des asymptotes verticales en $x = \\dfrac{\\pi}{2} + k\\pi$ ?",
        corrige:
          "En ces réels, $\\cos x = 0$ : la tangente n'existe pas, car on ne divise pas par 0. Juste avant ou juste après, $\\cos x$ est tout petit alors que $\\sin x$ est proche de 1 ou de $-1$ : $\\tan x$ devient énorme, positif ou négatif. La courbe s'approche donc de la droite verticale sans jamais la toucher.",
      },
      {
        enonce: "Pourquoi ne parle-t-on pas de l'amplitude de la fonction tangente ?",
        corrige:
          "L'amplitude est la moitié de l'écart entre le maximum et le minimum. La tangente prend toutes les valeurs réelles : elle n'a ni maximum ni minimum, donc pas d'amplitude.",
      },
    ],
    parametres: [
      {
        enonce: "Pourquoi parle-t-on de « pulsation » ω plutôt que directement de la période T dans l'écriture $A\\sin(\\omega x+\\varphi)+b$ ?",
        corrige:
          "ω est le nombre qui multiplie directement x dans l'argument — c'est donc lui qui apparaît naturellement dans la formule. La période T, elle, est une distance en x entre deux répétitions de la courbe : une notion géométrique qui se déduit de ω par $T=2\\pi/\\omega$, mais qui n'apparaît jamais directement dans l'expression algébrique.",
      },
      {
        enonce: "φ et Φ (le décalage horizontal) désignent-ils la même chose ? Justifie.",
        corrige:
          "Non. φ est la constante ajoutée dans l'argument, $\\omega x+\\varphi$. Φ est la valeur soustraite à x dans la forme $\\omega(x-\\Phi)$, reliée à φ par $\\Phi=-\\varphi/\\omega$. Un exercice qui demande « le déphasage » veut φ ; un exercice qui demande « le décalage horizontal » ou « de combien la courbe est translatée » veut Φ.",
      },
    ],
    'lecture-graphique': [
      {
        enonce: "Pourquoi mesure-t-on la période entre deux maximums consécutifs plutôt qu'entre deux traversées de la ligne moyenne ?",
        corrige:
          "Un maximum est un point isolé et net, facile à repérer précisément sur un graphique. Une traversée de la ligne moyenne est un point de passage, plus difficile à pointer exactement au pixel près — la mesure entre deux maximums est donc en général plus fiable.",
      },
      {
        enonce: "Pourquoi la méthode « lire φ à la traversée montante de la ligne moyenne » suppose-t-elle implicitement que A>0 ?",
        corrige:
          "Si A est négatif, la courbe est inversée : elle décroît là où le sinus de référence croît. La traversée qui serait « montante » pour A>0 devient alors « descendante ». Lire φ sur une traversée montante sans vérifier le sens de variation réel donnerait, dans ce cas, une phase fausse d'un demi-tour.",
      },
    ],
    modeliser: [
      {
        enonce: "Pourquoi calcule-t-on toujours φ en dernier dans la construction d'un modèle sinusoïdal, jamais en premier ?",
        corrige:
          "A, b et ω (via T) se déduisent uniquement des valeurs extrêmes et de la durée d'un cycle — des informations globales, valables pour toute la fonction. φ, lui, dépend d'une condition à un instant précis, qu'on ne peut injecter que dans l'équation déjà complète avec les trois autres paramètres — il faut donc les connaître avant de pouvoir isoler φ.",
      },
      {
        enonce: "Pourquoi une équation comme $\\sin(\\varphi)=-1$ a-t-elle une infinité de solutions, et comment choisit-on celle à garder ?",
        corrige:
          "Parce que le sinus est périodique de période $2\\pi$ — une infinité de valeurs de φ, toutes distantes d'un multiple de $2\\pi$, vérifient la même équation et donnent exactement la même fonction. On choisit par convention la plus simple, en général celle de l'intervalle $]-\\pi;\\pi]$.",
      },
      {
        enonce: "Pourquoi, quand le départ n'est pas un extremum, la condition initiale donne-t-elle deux valeurs possibles de $\\varphi$ ? Comment choisir ?",
        corrige:
          "L'équation $\\sin\\varphi = m$ (avec $-1 < m < 1$) a deux solutions dans $]-\\pi\\,;\\pi]$ : $\\arcsin(m)$ et $\\pi - \\arcsin(m)$, deux points du cercle à la même hauteur. Elles donnent deux fonctions différentes : l'une monte au départ, l'autre descend. Le sens de variation donné par l'énoncé permet de choisir : la courbe monte au départ si $\\cos\\varphi > 0$.",
      },
      {
        enonce: "Un livre de physique annonce un « déphasage » de $-7{,}5$ s. Pourquoi ne peut-il pas s'agir du déphasage $\\varphi$ de ce cours ?",
        corrige:
          "Dans ce cours, le déphasage $\\varphi$ (la phase à l'origine) est un angle, en radians. Une durée en secondes est le décalage horizontal $\\Phi = -\\dfrac{\\varphi}{\\omega}$. Certains livres de physique appellent « déphasage » ce décalage : l'unité permet de reconnaître de quoi on parle.",
      },
    ],
    'ondes-marees': [
      {
        enonce: "Pourquoi la période et la longueur d'onde d'un son ne sont-elles pas la même chose ?",
        corrige:
          "La période $T$ est une durée : le temps d'une vibration complète, en secondes. La longueur d'onde $\\lambda$ est une distance : le chemin parcouru par le son pendant ce temps, en mètres. La vitesse du son les relie : $\\lambda = v \\cdot T$, avec $v \\approx 344$ m/s dans l'air.",
      },
      {
        enonce: "Pourquoi un son plus aigu a-t-il une longueur d'onde plus courte ?",
        corrige:
          "Plus un son est aigu, plus sa fréquence $f$ est grande, donc plus sa période $T = \\dfrac{1}{f}$ est petite. Dans l'air, le son va toujours à la même vitesse : pendant une période plus courte, il parcourt une distance plus courte. La longueur d'onde $\\lambda = v \\cdot T$ diminue donc.",
      },
      {
        enonce: "Pourquoi la règle des douzièmes donne-t-elle une bonne valeur approchée de la hauteur de la marée ?",
        corrige:
          "La marée suit à peu près une sinusoïde : l'eau monte lentement près de la basse mer et de la pleine mer, et vite à mi-marée. Les parts 1, 2, 3, 3, 2 et 1 douzièmes du marnage reproduisent cette allure par une ligne brisée. Après 2, 3 et 4 heures-marée, la règle donne exactement le modèle sinusoïdal ; après 1 et 5 heures-marée, l'écart reste petit.",
      },
    ],
  },
  trigonometrie: {
    'arcs-secteurs': [
      {
        enonce: "Pourquoi un radian est-il considéré comme « sans unité » alors qu'un degré est bien une unité ?",
        corrige:
          "Le radian est défini comme le rapport entre la longueur d'un arc et le rayon — un rapport de deux grandeurs de même nature (deux longueurs), donc un nombre pur, sans dimension. Le degré, lui, est une fraction arbitraire du tour complet, un découpage choisi par convention et non un rapport géométrique — c'est pourquoi un angle en radians est un simple nombre réel (la formule $s=r\\theta$ n'a besoin d'aucun facteur de conversion), alors qu'un angle en degrés a besoin de son symbole ° pour être compris.",
      },
      {
        enonce: "Pourquoi doubler le nombre de côtés des polygones d'Archimède resserre-t-il l'encadrement de π, plutôt que de le laisser inchangé ?",
        corrige:
          "Les deux polygones (inscrit et circonscrit) se rapprochent chacun du cercle à mesure que n augmente — leurs côtés deviennent des segments de plus en plus courts, presque confondus avec l'arc de cercle qu'ils approchent. L'écart entre leurs deux périmètres diminue donc avec n, ce qui resserre l'intervalle dans lequel π est encadré.",
      },
    ],
    polygones: [
      {
        enonce: "Pourquoi calcule-t-on l'aire d'une figure composée en additionnant ou soustrayant des aires élémentaires, plutôt que par une formule directe ?",
        corrige:
          "Il n'existe pas de formule unique pour une forme hybride (un secteur accolé à un triangle, par exemple). On la décompose donc en morceaux simples — triangles, secteurs — dont l'aire est déjà connue, puis on additionne les parties qui s'ajoutent et on soustrait celles qui se chevauchent, selon la configuration exacte de la figure.",
      },
      {
        enonce: "Pourquoi l'angle au centre couvert par un secteur n'est-il pas toujours $2\\pi/n$, l'angle élémentaire d'un seul côté du polygone ?",
        corrige:
          "$2\\pi/n$ correspond à l'angle d'un seul côté du polygone régulier. Mais le secteur dont on demande l'aire peut s'étendre sur plusieurs côtés consécutifs — son angle vaut alors un multiple de $2\\pi/n$, selon le nombre exact de côtés qu'il couvre sur la figure, jamais supposé égal à l'angle élémentaire sans vérification.",
      },
    ],
    'geometrie-cercle': [
      {
        enonce: "Pourquoi obtient-on l'aire d'un segment circulaire en soustrayant l'aire du triangle de celle du secteur, et non l'inverse ?",
        corrige:
          "Le secteur contient à la fois le triangle (formé par les deux rayons et la corde) et le segment (la région entre la corde et l'arc) — retirer le triangle du secteur isole exactement ce qui reste, le segment. Soustraire dans l'autre sens donnerait une valeur négative, qui ne correspond à aucune aire réelle.",
      },
      {
        enonce: "Pourquoi utilise-t-on la loi des cosinus, et non le théorème de Pythagore, pour calculer la longueur d'une corde à partir de l'angle au centre ?",
        corrige:
          "Pythagore ne s'applique qu'à un triangle rectangle. Le triangle formé par les deux rayons et la corde est isocèle, mais son angle au sommet (l'angle au centre θ) n'est en général pas de 90°. La loi des cosinus généralise Pythagore à un angle quelconque, ce qui est indispensable ici.",
      },
    ],
    parametres: [
      {
        enonce: "Pourquoi parle-t-on de « pulsation » ω plutôt que directement de la période T dans l'écriture $A\\sin(\\omega x+\\varphi)+b$ ?",
        corrige:
          "ω est le nombre qui multiplie directement x dans l'argument — c'est donc lui qui apparaît naturellement dans la formule. La période T, elle, est une distance en x entre deux répétitions de la courbe : une notion géométrique qui se déduit de ω par $T=2\\pi/\\omega$, mais qui n'apparaît jamais directement dans l'expression algébrique.",
      },
      {
        enonce: "φ et Φ (le décalage horizontal) désignent-ils la même chose ? Justifie.",
        corrige:
          "Non. φ est la constante ajoutée dans l'argument, $\\omega x+\\varphi$. Φ est la valeur soustraite à x dans la forme $\\omega(x-\\Phi)$, reliée à φ par $\\Phi=-\\varphi/\\omega$. Un exercice qui demande « le déphasage » veut φ ; un exercice qui demande « le décalage horizontal » ou « de combien la courbe est translatée » veut Φ.",
      },
      {
        enonce: "Pourquoi tan a-t-elle une période de π, alors que sin et cos ont une période de 2π ?",
        corrige:
          "$\\tan(x+\\pi)=\\sin(x+\\pi)/\\cos(x+\\pi)$. Or $\\sin(x+\\pi)=-\\sin x$ et $\\cos(x+\\pi)=-\\cos x$ — les deux signes changent en même temps, donc leur rapport (tan) retrouve exactement sa valeur de départ après seulement un demi-tour, alors que sin et cos, eux, changent réellement de valeur après un demi-tour et ont besoin du tour complet pour revenir à l'identique.",
      },
    ],
    'lecture-graphique': [
      {
        enonce: "Pourquoi mesure-t-on la période entre deux maximums consécutifs plutôt qu'entre deux traversées de la ligne moyenne ?",
        corrige:
          "Un maximum est un point isolé et net, facile à repérer précisément sur un graphique. Une traversée de la ligne moyenne est un point de passage, plus difficile à pointer exactement au pixel près — la mesure entre deux maximums est donc en général plus fiable.",
      },
      {
        enonce: "Pourquoi la méthode « lire φ à la traversée montante de la ligne moyenne » suppose-t-elle implicitement que A>0 ?",
        corrige:
          "Si A est négatif, la courbe est inversée : elle décroît là où le sinus de référence croît. La traversée qui serait « montante » pour A>0 devient alors « descendante ». Lire φ sur une traversée montante sans vérifier le sens de variation réel donnerait, dans ce cas, une phase fausse d'un demi-tour.",
      },
    ],
    extremums: [
      {
        enonce: "Pourquoi la période « effective » des extremums réunis (maximums et minimums) est-elle la moitié de celle des maximums seuls ?",
        corrige:
          "Une oscillation atteint un maximum ET un minimum à chaque tour complet (période $2\\pi$ en u pour chacun séparément). En acceptant l'un OU l'autre, on en croise donc deux fois plus souvent dans le même intervalle — la période entre deux extremums quelconques, maximum ou minimum, est divisée par deux.",
      },
      {
        enonce: "Pourquoi « donne les maximums » et « donne tous les extremums » ne correspondent-ils jamais à la même formule ?",
        corrige:
          "Les maximums seuls viennent de la condition $\\sin(u)=1$ (une seule famille, période $2\\pi$). Tous les extremums réunis viennent de $|\\sin(u)|=1$, c'est-à-dire $\\sin(u)=\\pm1$ (les deux familles ensemble, période effective $\\pi$) — deux conditions mathématiquement différentes, qui donnent donc deux formules différentes.",
      },
    ],
    modeliser: [
      {
        enonce: "Pourquoi calcule-t-on toujours φ en dernier dans la construction d'un modèle sinusoïdal, jamais en premier ?",
        corrige:
          "A, b et ω (via T) se déduisent uniquement des valeurs extrêmes et de la durée d'un cycle — des informations globales, valables pour toute la fonction. φ, lui, dépend d'une condition à un instant précis, qu'on ne peut injecter que dans l'équation déjà complète avec les trois autres paramètres — il faut donc les connaître avant de pouvoir isoler φ.",
      },
      {
        enonce: "Pourquoi une équation comme $\\sin(\\varphi)=-1$ a-t-elle une infinité de solutions, et comment choisit-on celle à garder ?",
        corrige:
          "Parce que le sinus est périodique de période $2\\pi$ — une infinité de valeurs de φ, toutes distantes d'un multiple de $2\\pi$, vérifient la même équation et donnent exactement la même fonction. On choisit par convention la plus simple, en général celle de l'intervalle $]-\\pi;\\pi]$.",
      },
    ],
    equations: [
      {
        enonce: "Pourquoi $\\cos(x)=t$ et $\\sin(x)=t$ ont-elles en général deux familles de solutions, alors que $\\tan(x)=t$ n'en a qu'une seule ?",
        corrige:
          "Le cercle trigonométrique est symétrique : pour une même ordonnée (sinus), il y a en général deux points distincts, symétriques par rapport à l'axe vertical ; pour une même abscisse (cosinus), deux points symétriques par rapport à l'axe horizontal. tan, définie comme le quotient sin/cos, prend la même valeur en deux points diamétralement opposés du cercle, qui ne forment qu'une seule famille, de période π.",
      },
      {
        enonce: "Pourquoi faut-il diviser par a aussi bien le terme constant que le terme de période ($2k\\pi$) en revenant de u à x ?",
        corrige:
          "L'équation en u comprend une infinité de solutions, toutes espacées de $2\\pi$ (le « $+2k\\pi$ »). En remplaçant u par ax+b et en isolant x, cet espacement doit lui aussi être divisé par a — sinon, les solutions trouvées en x auraient la mauvaise période ($2\\pi$ au lieu de $2\\pi/a$), une erreur fréquente qui ne touche que la constante sans corriger l'espacement.",
      },
    ],
  },
  suites: {
    'suites-arithmetiques': [
      {
        enonce: "Pourquoi une suite définie par récurrence a-t-elle besoin d'un terme de départ donné explicitement, alors qu'une suite définie explicitement n'en a pas besoin ?",
        corrige:
          "Une définition par récurrence n'exprime un terme qu'en fonction du ou des termes précédents — sans un premier terme connu, il n'existe aucun point de départ à partir duquel calculer les suivants. Une définition explicite donne directement $u_n$ en fonction de $n$ seul, sans jamais faire référence à un terme antérieur.",
      },
      {
        enonce: "Pourquoi un terme d'une suite arithmétique est-il toujours la moyenne arithmétique de ses deux voisins ?",
        corrige:
          "Par définition, $u_{n-1}$ et $u_{n+1}$ s'écrivent $u_n-r$ et $u_n+r$. Leur somme vaut $2u_n$ (les $\\pm r$ s'annulent), donc leur moyenne vaut exactement $u_n$ — une conséquence directe du fait que la raison ajoutée est constante, pas une coïncidence propre à un exemple particulier.",
      },
    ],
    'suites-geometriques': [
      {
        enonce: "Pourquoi une suite géométrique de raison négative oscille-t-elle, alors qu'une raison positive la laisse toujours croissante ou décroissante ?",
        corrige:
          "Multiplier par un nombre négatif inverse le signe du terme à chaque étape — la suite alterne donc entre positif et négatif, ce qui empêche toute évolution constamment dans le même sens. Multiplier par un nombre positif conserve le signe : la suite évolue alors toujours dans la même direction, selon que la raison est plus grande ou plus petite que 1.",
      },
      {
        enonce: "Pourquoi $q^k=a$ peut-il avoir deux solutions, une seule, ou aucune, selon que k est pair ou impair ?",
        corrige:
          "Si k est pair, $(-q)^k=q^k$ — toute solution positive a donc un jumeau négatif, d'où deux solutions opposées si $a>0$, et aucune si $a<0$ (une puissance paire d'un réel n'est jamais négative). Si k est impair, chaque réel possède exactement une racine k-ième, quel que soit le signe de a — une seule solution, toujours.",
      },
      {
        enonce: "Pourquoi un terme d'une suite géométrique est-il la moyenne géométrique, et non arithmétique, de ses deux voisins ?",
        corrige:
          "$u_{n-1}$ et $u_{n+1}$ s'écrivent $u_n/q$ et $u_n\\times q$. Leur produit vaut $u_n^2$ (les facteurs q s'annulent par multiplication), donc leur moyenne géométrique $\\sqrt{u_{n-1}\\times u_{n+1}}$ vaut exactement $u_n$ — le pendant multiplicatif exact de la propriété analogue pour une suite arithmétique.",
      },
    ],
    convergence: [
      {
        enonce: "Pourquoi une suite arithmétique ne peut-elle jamais converger, sauf si sa raison est nulle ?",
        corrige:
          "Chaque terme s'éloigne du précédent d'exactement r, une quantité fixe qui ne diminue jamais. Si $r\\neq0$, les termes s'accumulent donc sans borne vers $+\\infty$ ou $-\\infty$ — ils ne peuvent jamais se rapprocher indéfiniment d'une valeur finie. Seul $r=0$ (suite constante) a une limite, triviale.",
      },
      {
        enonce: "Pourquoi une suite géométrique peut-elle converger, alors qu'une suite arithmétique de raison non nulle ne le peut jamais ?",
        corrige:
          "Une suite géométrique multiplie par q à chaque étape — si $|q|<1$, chaque terme est plus proche de 0 que le précédent, l'écart entre deux termes consécutifs rétrécit sans cesse. Une suite arithmétique, elle, ajoute toujours le même écart r, qui ne rétrécit jamais : c'est cette possibilité de rétrécissement progressif qui permet la convergence géométrique.",
      },
      {
        enonce: "Pourquoi une suite géométrique de raison $q=-1$ ne diverge-t-elle pas vers l'infini, bien qu'elle ne converge pas non plus ?",
        corrige:
          "Les termes alternent entre $u_1$ et $-u_1$ sans jamais dépasser ces deux valeurs en valeur absolue — la suite reste bornée, elle ne peut donc tendre ni vers $+\\infty$ ni vers $-\\infty$. Mais elle ne se stabilise non plus sur aucune valeur unique : sa limite n'existe tout simplement pas, un troisième cas distinct de la convergence et de la divergence infinie.",
      },
    ],
    'problemes-classiques': [
      {
        enonce: "Pourquoi une suite géométrique de raison supérieure à 1 finit-elle toujours par dépasser n'importe quelle suite arithmétique, même avec une raison additive énorme ?",
        corrige:
          "Une suite arithmétique grandit à vitesse constante (toujours +r). Une suite géométrique grandit sur elle-même : chaque nouveau terme est multiplié par le terme déjà atteint, donc son accroissement augmente sans cesse, alors que celui de la suite arithmétique reste fixe. C'est une différence de nature, pas seulement de vitesse de départ — elle garantit que la géométrique rattrape et dépasse toujours, tôt ou tard.",
      },
      {
        enonce: "Face à un problème habillé par un contexte concret, comment reconnaît-on s'il faut une suite arithmétique ou géométrique avant même de choisir une formule ?",
        corrige:
          "On repère ce qui varie d'une étape à l'autre dans l'énoncé. Une quantité AJOUTÉE, toujours la même, à chaque étape signale une suite arithmétique ; une quantité MULTIPLIÉE, toujours par le même facteur, signale une suite géométrique. Ce repérage précède toujours le choix de la formule, qui ne vient qu'une fois la nature de la suite identifiée.",
      },
    ],
    'comparaison-suites': [
      {
        enonce: "Pourquoi faut-il vérifier que la condition est fausse au rang n−1, et pas seulement vraie au rang n trouvé ?",
        corrige:
          "Trouver un rang qui vérifie la condition ne garantit pas que c'est le premier — un rang antérieur pourrait déjà la vérifier sans qu'on l'ait remarqué. Vérifier explicitement qu'elle est fausse au rang précédent confirme qu'on a bien identifié le vrai point de bascule, et non un rang qui la vérifie par hasard plus loin dans le tableau.",
      },
      {
        enonce: "Pourquoi n'existe-t-il pas de formule directe pour trouver le rang où une suite géométrique dépasse une suite arithmétique, obligeant à un balayage numérique ?",
        corrige:
          "Comparer une expression linéaire en n (arithmétique) à une expression exponentielle en n (géométrique) revient à résoudre une inégalité qui mélange ces deux natures — ce type d'inégalité n'a en général aucune solution algébrique explicite en n, contrairement à la comparaison de deux expressions de même nature. Le balayage terme après terme reste donc la méthode la plus fiable.",
      },
    ],
    'recurrente-affine': [
      {
        enonce: "Pourquoi le régime permanent $L=b/(1-a)$ n'est-il une vraie limite que si $|a|<1$ ?",
        corrige:
          "L est seulement la seule valeur candidate pour une limite — le point fixe de la récurrence. Rien dans son calcul ne garantit que la suite s'en approche réellement. C'est la condition $|a|<1$ qui garantit que l'écart entre un terme et L se réduit à chaque étape ; si $|a|\\geq1$, la formule produit quand même un nombre, mais la suite s'en éloigne ou oscille sans jamais s'en rapprocher — L n'est alors pas une limite.",
      },
      {
        enonce: "Pourquoi une suite récurrente affine converge-t-elle vers un point fixe de sa propre récurrence, plutôt que vers une valeur quelconque ?",
        corrige:
          "Si la suite converge vers une limite L, alors $u_{n+1}$ et $u_n$ tendent tous deux vers cette même limite (ce n'est que la même suite décalée d'un rang). En passant à la limite dans $u_{n+1}=a\\times u_n+b$, on obtient $L=a\\times L+b$ — exactement la condition qui fait de L un point fixe de la récurrence. La limite ne peut donc être qu'une valeur que la récurrence laisse inchangée.",
      },
    ],
  },
  'statistique-deux-variables': {
    'nuage-point-moyen': [
      {
        enonce: "Pourquoi un nuage de points n'est-il pas, en général, le graphique d'une fonction ?",
        corrige:
          "Deux individus peuvent avoir la même valeur de $x$ et des valeurs de $y$ différentes (deux adolescents de même taille et de poids différents) : une même abscisse porte alors plusieurs points, ce qu'interdit le graphique d'une fonction, où chaque $x$ n'a qu'une image.",
      },
      {
        enonce: "Pourquoi le point moyen $G$ est-il appelé le point d'équilibre du nuage, et pourquoi un seul point très éloigné peut-il le déplacer nettement ?",
        corrige:
          "Ses coordonnées sont les moyennes des $x_i$ et des $y_i$ : c'est le centre de gravité des points, chacun ayant le même poids. Comme une moyenne tient compte de toutes les valeurs, avec leur grandeur, un point très éloigné tire la moyenne vers lui — contrairement à une médiane, qui ne regarde que le rang des valeurs.",
      },
    ],
    ajustement: [
      {
        enonce: "Pourquoi faut-il regarder la forme du nuage avant de calculer une droite d'ajustement ?",
        corrige:
          "Un calcul (Mayer, moindres carrés, tableur) donne une droite pour n'importe quel nuage, même en arc ou sans forme. Seul le nuage dit si une droite est le bon modèle : pour un nuage en arc, la droite passe loin des points et ses prévisions sont fausses, même si le calcul est juste.",
      },
      {
        enonce: "Pourquoi une extrapolation est-elle moins fiable qu'une interpolation, même avec une très bonne droite d'ajustement ?",
        corrige:
          "Une interpolation s'appuie sur des points mesurés tout autour de la valeur cherchée. Une extrapolation suppose que la relation continue de la même façon hors des données, ce que rien ne garantit : la relation peut changer (le chauffage s'arrête en été), et une petite erreur sur la pente se multiplie par la distance aux données.",
      },
    ],
    mayer: [
      {
        enonce: "Pourquoi faut-il trier les données selon les $x_i$ avant de les partager en deux groupes ?",
        corrige:
          "La méthode résume la partie gauche et la partie droite du nuage par leurs points moyens, pour obtenir une droite qui suit la tendance. Sans tri, les groupes mélangent des points de partout : $G_1$ et $G_2$ peuvent être proches l'un de l'autre et la droite obtenue dépend de l'ordre de l'énoncé, ce qui n'a aucun sens.",
      },
      {
        enonce: "La droite obtenue passe par le point moyen $G$. Cela prouve-t-il que la droite de Mayer a été bien calculée ?",
        corrige:
          "Non. N'importe quel partage du nuage en deux groupes donne une droite qui passe par $G$, puisque $G$ est toujours une moyenne pondérée des deux points moyens. Le contrôle par $G$ détecte une erreur de calcul sur les points moyens ou sur $b$, mais pas un oubli du tri.",
      },
    ],
    'moindres-carres': [
      {
        enonce: "Pourquoi la méthode des moindres carrés additionne-t-elle les carrés des écarts verticaux, plutôt que les écarts eux-mêmes ?",
        corrige:
          "Pour toute droite qui passe par $G$, la somme des écarts $y_i - (ax_i + b)$ vaut $0$ : les écarts positifs et négatifs se compensent, cette somme ne départage donc aucune droite. Les carrés sont tous positifs, pénalisent fortement les grands écarts, et leur somme est un trinôme dont on sait trouver le minimum.",
      },
      {
        enonce: "Pourquoi les écarts de la méthode des moindres carrés sont-ils verticaux, et pas mesurés perpendiculairement à la droite ?",
        corrige:
          "La droite sert à prévoir $y$ à partir de $x$ : pour une abscisse donnée, l'erreur de prévision est la différence entre le $y_i$ observé et la valeur $ax_i + b$ de la droite, mesurée verticalement. Pour prévoir $x$ à partir de $y$, on mesurerait des écarts horizontaux (droite de régression de $x$ en $y$).",
      },
    ],
    correlation: [
      {
        enonce: "Pourquoi le signe de la covariance donne-t-il le sens de la liaison entre $x$ et $y$ ?",
        corrige:
          "Chaque produit $(x_i-\\bar{x})(y_i-\\bar{y})$ est positif quand le point est en haut à droite ou en bas à gauche de $G$, négatif dans les deux autres quadrants. Si les points se trouvent surtout dans les quadrants « positifs », $x$ et $y$ sont ensemble au-dessus ou ensemble en dessous de leurs moyennes : ils varient dans le même sens, et la covariance est positive.",
      },
      {
        enonce: "Pourquoi un coefficient de corrélation proche de $0$ ne prouve-t-il pas l'absence de lien entre deux variables ?",
        corrige:
          "$r$ mesure seulement la proximité des points avec une droite. Deux variables peuvent être très fortement liées par une relation non linéaire : pour un nuage en arc symétrique (la recette selon le prix), $r$ est proche de $0$ alors que la recette dépend très nettement du prix.",
      },
    ],
    interpreter: [
      {
        enonce: "Pourquoi une forte corrélation entre deux variables ne prouve-t-elle pas que l'une est la cause de l'autre ?",
        corrige:
          "Une corrélation dit seulement que les deux variables varient ensemble. Cela peut venir d'une troisième variable qui agit sur les deux (cause commune), d'une coïncidence, d'une causalité dans l'autre sens ou d'un effet décalé. Pour conclure à une causalité, il faut une explication et, si possible, une expérience où l'on fait varier une seule chose à la fois.",
      },
      {
        enonce: "Pourquoi un seul point aberrant peut-il changer fortement la droite des moindres carrés et le coefficient de corrélation ?",
        corrige:
          "La méthode minimise la somme des carrés des écarts : un point très éloigné produit un écart énorme, dont le carré pèse plus que tous les autres réunis. La droite pivote pour s'en rapprocher, et le nuage, vu par $r$, paraît beaucoup moins aligné.",
      },
    ],
  },
  'statistique-a-deux-variables': {
  // 5e (6h) : repris tels quels de la 5e (4h) (copie du 08/12/2026), ids des points renommés.
    'nuage-et-point-moyen': [
      {
        enonce: "Pourquoi un nuage de points n'est-il pas, en général, le graphique d'une fonction ?",
        corrige:
          "Deux individus peuvent avoir la même valeur de $x$ et des valeurs de $y$ différentes (deux adolescents de même taille et de poids différents) : une même abscisse porte alors plusieurs points, ce qu'interdit le graphique d'une fonction, où chaque $x$ n'a qu'une image.",
      },
      {
        enonce: "Pourquoi le point moyen $G$ est-il appelé le point d'équilibre du nuage, et pourquoi un seul point très éloigné peut-il le déplacer nettement ?",
        corrige:
          "Ses coordonnées sont les moyennes des $x_i$ et des $y_i$ : c'est le centre de gravité des points, chacun ayant le même poids. Comme une moyenne tient compte de toutes les valeurs, avec leur grandeur, un point très éloigné tire la moyenne vers lui — contrairement à une médiane, qui ne regarde que le rang des valeurs.",
      },
    ],
    'ajuster-affine-ou-pas': [
      {
        enonce: "Pourquoi faut-il regarder la forme du nuage avant de calculer une droite d'ajustement ?",
        corrige:
          "Un calcul (Mayer, moindres carrés, tableur) donne une droite pour n'importe quel nuage, même en arc ou sans forme. Seul le nuage dit si une droite est le bon modèle : pour un nuage en arc, la droite passe loin des points et ses prévisions sont fausses, même si le calcul est juste.",
      },
      {
        enonce: "Pourquoi une extrapolation est-elle moins fiable qu'une interpolation, même avec une très bonne droite d'ajustement ?",
        corrige:
          "Une interpolation s'appuie sur des points mesurés tout autour de la valeur cherchée. Une extrapolation suppose que la relation continue de la même façon hors des données, ce que rien ne garantit : la relation peut changer (le chauffage s'arrête en été), et une petite erreur sur la pente se multiplie par la distance aux données.",
      },
    ],
    'droite-de-mayer': [
      {
        enonce: "Pourquoi faut-il trier les données selon les $x_i$ avant de les partager en deux groupes ?",
        corrige:
          "La méthode résume la partie gauche et la partie droite du nuage par leurs points moyens, pour obtenir une droite qui suit la tendance. Sans tri, les groupes mélangent des points de partout : $G_1$ et $G_2$ peuvent être proches l'un de l'autre et la droite obtenue dépend de l'ordre de l'énoncé, ce qui n'a aucun sens.",
      },
      {
        enonce: "La droite obtenue passe par le point moyen $G$. Cela prouve-t-il que la droite de Mayer a été bien calculée ?",
        corrige:
          "Non. N'importe quel partage du nuage en deux groupes donne une droite qui passe par $G$, puisque $G$ est toujours une moyenne pondérée des deux points moyens. Le contrôle par $G$ détecte une erreur de calcul sur les points moyens ou sur $b$, mais pas un oubli du tri.",
      },
    ],
    'droite-moindres-carres': [
      {
        enonce: "Pourquoi la méthode des moindres carrés additionne-t-elle les carrés des écarts verticaux, plutôt que les écarts eux-mêmes ?",
        corrige:
          "Pour toute droite qui passe par $G$, la somme des écarts $y_i - (ax_i + b)$ vaut $0$ : les écarts positifs et négatifs se compensent, cette somme ne départage donc aucune droite. Les carrés sont tous positifs, pénalisent fortement les grands écarts, et leur somme est un trinôme dont on sait trouver le minimum.",
      },
      {
        enonce: "Pourquoi les écarts de la méthode des moindres carrés sont-ils verticaux, et pas mesurés perpendiculairement à la droite ?",
        corrige:
          "La droite sert à prévoir $y$ à partir de $x$ : pour une abscisse donnée, l'erreur de prévision est la différence entre le $y_i$ observé et la valeur $ax_i + b$ de la droite, mesurée verticalement. Pour prévoir $x$ à partir de $y$, on mesurerait des écarts horizontaux (droite de régression de $x$ en $y$).",
      },
    ],
    'covariance-et-correlation': [
      {
        enonce: "Pourquoi le signe de la covariance donne-t-il le sens de la liaison entre $x$ et $y$ ?",
        corrige:
          "Chaque produit $(x_i-\\bar{x})(y_i-\\bar{y})$ est positif quand le point est en haut à droite ou en bas à gauche de $G$, négatif dans les deux autres quadrants. Si les points se trouvent surtout dans les quadrants « positifs », $x$ et $y$ sont ensemble au-dessus ou ensemble en dessous de leurs moyennes : ils varient dans le même sens, et la covariance est positive.",
      },
      {
        enonce: "Pourquoi un coefficient de corrélation proche de $0$ ne prouve-t-il pas l'absence de lien entre deux variables ?",
        corrige:
          "$r$ mesure seulement la proximité des points avec une droite. Deux variables peuvent être très fortement liées par une relation non linéaire : pour un nuage en arc symétrique (la recette selon le prix), $r$ est proche de $0$ alors que la recette dépend très nettement du prix.",
      },
    ],
    'interpreter-la-liaison': [
      {
        enonce: "Pourquoi une forte corrélation entre deux variables ne prouve-t-elle pas que l'une est la cause de l'autre ?",
        corrige:
          "Une corrélation dit seulement que les deux variables varient ensemble. Cela peut venir d'une troisième variable qui agit sur les deux (cause commune), d'une coïncidence, d'une causalité dans l'autre sens ou d'un effet décalé. Pour conclure à une causalité, il faut une explication et, si possible, une expérience où l'on fait varier une seule chose à la fois.",
      },
      {
        enonce: "Pourquoi un seul point aberrant peut-il changer fortement la droite des moindres carrés et le coefficient de corrélation ?",
        corrige:
          "La méthode minimise la somme des carrés des écarts : un point très éloigné produit un écart énorme, dont le carré pèse plus que tous les autres réunis. La droite pivote pour s'en rapprocher, et le nuage, vu par $r$, paraît beaucoup moins aligné.",
      },
    ],
  },
  'derivees-applications': {
    'definition-derivee': [
      {
        enonce:
          "Le taux d'accroissement $\\dfrac{f(a+h)-f(a)}{h}$ donne toujours la forme $\\frac{0}{0}$ si on y remplace directement $h$ par 0. Pourquoi cela n'empêche-t-il pas $f'(a)$ d'exister ?",
        corrige:
          "Le numérateur $f(a+h)-f(a)$ tend vers 0 EN MÊME TEMPS que le dénominateur $h$, puisque $f(a+h)$ se rapproche de $f(a)$ quand $h \\to 0$ — c'est donc une forme indéterminée, pas une preuve que la limite n'existe pas. Simplifier algébriquement AVANT de passer à la limite fait disparaître ce h commun et révèle la vraie valeur limite, qui n'a elle rien d'indéterminé.",
      },
      {
        enonce:
          "Deux sécantes construites avec des valeurs de h différentes (par exemple $h = 2$ et $h = 0{,}5$) ont des pentes différentes. Pourquoi ces deux pentes se rapprochent-elles forcément de la même valeur quand $h$ se rapproche de 0 ?",
        corrige:
          "Parce que $f'(a)$ est précisément définie comme LA limite du taux d'accroissement quand $h \\to 0$ : si cette limite existe, toute suite de valeurs de $h$ tendant vers 0 doit donner des taux d'accroissement qui convergent vers ce même nombre, quel que soit le chemin suivi. Deux choix de $h$ différents ne sont que deux instantanés de cette même convergence, jamais deux processus indépendants.",
      },
    ],
    tangentes: [
      {
        enonce:
          "Pourquoi la pente d'une tangente en un point ne peut-elle jamais être obtenue en prenant simplement deux points DISTINCTS de la courbe, même très proches l'un de l'autre ?",
        corrige:
          "Deux points distincts, quelle que soit leur proximité, ne donnent que la pente d'une sécante — une approximation, pas la valeur exacte. La tangente n'est définie que comme la LIMITE de ces sécantes quand le second point vient se confondre avec le premier ($h \\to 0$) ; tant que les deux points restent séparés, même très proches, on calcule encore un taux d'accroissement, jamais $f'(a)$ lui-même.",
      },
      {
        enonce:
          "Si la tangente en un point a une pente nulle, cela veut-il dire que f est constante autour de ce point ? Justifie à l'aide de l'exemple du point.",
        corrige:
          "Non — une tangente horizontale en un seul point n'affirme rien sur le comportement de f ailleurs. $f(x) = x^2-2x+1$ a une tangente horizontale uniquement en $x = 1$, mais elle est strictement décroissante avant ce point et strictement croissante après : elle n'est constante nulle part. Une pente nulle ne décrit que l'instant précis en ce point, jamais un voisinage entier.",
      },
    ],
    'fonction-derivee': [
      {
        enonce:
          "Pourquoi le domaine de dérivabilité d'une fonction peut-il être strictement plus petit que son domaine de définition ? Illustre avec $\\sqrt{x}$.",
        corrige:
          "Une fonction peut être définie en un point sans que sa courbe y ait de tangente bien déterminée — être défini ne garantit pas que la limite du taux d'accroissement existe. $\\sqrt{x}$ est bien définie en $x = 0$, mais le taux d'accroissement y tend vers +∞ (la tangente y est verticale) : 0 appartient donc à $\\text{dom}\\, f$ sans appartenir à $\\text{dom}_d\\, f$.",
      },
      {
        enonce:
          "Pourquoi $(u \\cdot v)'$ n'est-elle pas égale à $u' \\cdot v'$ — qu'est-ce que cette erreur ignore dans la façon dont un produit varie ?",
        corrige:
          "La dérivée d'un produit reçoit une contribution de la variation de u, pondérée par la valeur de v, ET une contribution de la variation de v, pondérée par la valeur de u — exactement ce que traduit $u'v+uv'$. Multiplier simplement $u'$ et $v'$ ignore ces deux pondérations croisées et ne correspond à aucune décomposition réelle de la variation du produit.",
      },
    ],
    'signe-derivees': [
      {
        enonce:
          "Pour une fonction dérivable, pourquoi la condition $f'(a) = 0$ est-elle nécessaire mais pas suffisante pour affirmer que f admet un extremum en un point a intérieur à son domaine ?",
        corrige:
          "Pour une fonction dérivable en un point intérieur, elle est nécessaire car un sommet ou un creux lisse a une tangente horizontale — sinon la courbe continuerait encore à monter ou à descendre, donc ne serait pas encore à un extremum. Mais elle n'est pas suffisante : une tangente horizontale peut aussi correspondre à un simple replat où $f'$ s'annule sans changer de signe, la courbe continuant alors dans le même sens. $f'(a) = 0$ seule ne distingue jamais ces deux cas — seul un vrai changement de signe de $f'$ le fait.",
      },
      {
        enonce:
          "En quoi un point d'inflexion diffère-t-il fondamentalement d'un extremum local, même si les deux sont des points particuliers de la courbe ?",
        corrige:
          "Un extremum correspond à un changement de DIRECTION ($f'$ change de signe) : la courbe monte puis redescend, ou l'inverse. Un point d'inflexion correspond à un changement de CONCAVITÉ ($f''$ change de signe) : la courbe garde le même sens de variation, mais passe d'une forme de bol à une forme de dôme — sa tangente peut même y être oblique, pas forcément horizontale. Les deux notions reposent sur deux dérivées différentes et ne se recouvrent que par coïncidence.",
      },
    ],
    'etude-locale': [
      {
        enonce:
          "Pour une fonction polynomiale comme $f(x) = x^3+2$, pourquoi un point critique qui n'est PAS un extremum est-il un point d'inflexion à tangente horizontale ?",
        corrige:
          "Si $f'$ ne change pas de signe en $a$, $f$ continue de croître (ou de décroître) de part et d'autre — ce n'est donc pas un extremum. La tangente y est horizontale et le sens de variation ne change pas : pour un polynôme, la courbe traverse cette tangente au lieu de rebondir sur elle, et $f''$ change de signe en $a$ (pour $x^3+2$ : $f''(x) = 6x$) — c'est une inflexion, à pente nulle. Pour une fonction quelconque, on le vérifie par le signe de $f''$.",
      },
      {
        enonce:
          "Si $f'(a) = 0$, suffit-il de regarder le signe de $f'$ d'UN SEUL côté de $a$ pour conclure qu'il y a (ou non) un extremum en a ? Justifie.",
        corrige:
          "Non — il faut comparer les DEUX côtés. Connaître le signe d'un seul côté ne renseigne que sur le sens de variation local de ce côté-là ; cela ne dit rien de ce qui se passe de l'autre côté, qui peut aussi bien changer de signe (extremum) que le garder (pas d'extremum). Seule la comparaison des deux côtés permet de trancher.",
      },
    ],
    'lecture-graphique-derivees': [
      {
        enonce:
          "Sur un graphique de f, sans aucune formule, comment distingues-tu visuellement un simple ralentissement de la croissance d'un véritable extremum ?",
        corrige:
          "Un ralentissement se voit par une pente qui diminue mais reste du MÊME signe — la courbe continue à monter, juste moins vite, sans jamais changer de sens. Un extremum, lui, exige que la courbe change réellement de direction : elle doit arrêter de monter pour redescendre, ou l'inverse. Le critère décisif n'est donc jamais « la pente a changé », mais « la courbe a changé de sens ».",
      },
      {
        enonce:
          "En lisant uniquement un graphique de f, peux-tu distinguer un point d'inflexion à tangente horizontale d'un véritable minimum local ? Comment ?",
        corrige:
          "Oui, en observant le comportement de la courbe de part et d'autre du point à tangente horizontale. Si elle descend avant et remonte après, c'est un minimum. Si elle monte (ou descend) sans interruption des deux côtés, malgré le replat horizontal, c'est un point d'inflexion. Le replat lui-même ne permet jamais de trancher — seul le sens de la courbe autour de lui le permet.",
      },
    ],
    'etudier-fonction': [
      {
        enonce:
          "Pourquoi faut-il déterminer le domaine de f AVANT de calculer et d'étudier le signe de $f'$, plutôt qu'à la fin pour simplement vérifier ?",
        corrige:
          "Parce que les valeurs exclues du domaine de f sont aussi exclues du domaine de $f'$ — un tableau de signes construit sans cette information risquerait de traiter une valeur interdite comme n'importe quel autre réel, et d'y laisser une flèche de variation enjamber un point où f n'est même pas définie.",
      },
      {
        enonce:
          "Deux morceaux de courbe séparés par une asymptote verticale semblent parfois se prolonger visuellement l'un dans l'autre. Pourquoi le tableau de variations ne doit-il jamais les relier par une seule flèche ?",
        corrige:
          "Parce que f n'est tout simplement pas définie au point d'exclusion : il n'existe aucune valeur $f(a)$ à cet endroit, donc aucune continuité réelle entre les deux morceaux, même si leur allure graphique le suggère. Une flèche affirme implicitement que f est définie et monotone sur tout l'intervalle qu'elle couvre — l'étendre par-dessus une valeur exclue affirmerait quelque chose de faux.",
      },
    ],
    'optimisation-geometrique': [
      {
        enonce:
          "Pourquoi faut-il toujours utiliser la contrainte pour exprimer la grandeur à optimiser en fonction d'une SEULE variable, avant de pouvoir la dériver ?",
        corrige:
          "La dérivée, telle qu'étudiée dans ce chapitre, ne se définit que pour une fonction d'une seule variable — dériver une expression qui dépend encore de deux variables indépendantes n'a pas de sens ici. La contrainte donnée dans l'énoncé est justement la relation qui permet d'éliminer une variable au profit de l'autre, ramenant le problème à une fonction d'une seule variable.",
      },
      {
        enonce:
          "Trouver x tel que $A'(x) = 0$ suffit-il à garantir que cette valeur donne un MAXIMUM de l'aire plutôt qu'un minimum ? Qu'est-ce qui permet de le confirmer ?",
        corrige:
          "Non — $A'(x) = 0$ ne donne qu'un point critique, un simple candidat. Il faut ensuite confirmer sa nature, par le tableau de signes de $A'$ autour de ce point : $A'$ doit passer de $+$ à $-$ pour un maximum. Sans cette étape, rien ne distingue mathématiquement un maximum d'un minimum, ou même d'un point critique sans extremum.",
      },
    ],
    'contexte-economique': [
      {
        enonce:
          "Pourquoi la quantité qui maximise la recette $R(x)$ n'est-elle, en général, pas la même que celle qui maximise le bénéfice $B(x)$ ?",
        corrige:
          "Maximiser $R(x)$ seule ignore totalement le coût de production, alors que le bénéfice est $B(x) = R(x)-C(x)$. Une quantité peut augmenter la recette tout en augmentant le coût encore plus vite, ce qui diminue le bénéfice net : $R'(x) = 0$ et $B'(x) = 0$ sont deux conditions portant sur deux fonctions différentes, qui n'ont aucune raison de se résoudre pour la même valeur de x.",
      },
      {
        enonce:
          "Que représente, en termes économiques, l'écart entre le coût marginal discret $C(q+1)-C(q)$ et la dérivée $C'(q)$ ?",
        corrige:
          "$C'(q)$ est une vitesse instantanée de variation du coût exactement au niveau de production q, alors que $C(q+1)-C(q)$ est la variation réelle provoquée par une unité ENTIÈRE supplémentaire — un taux de variation moyen sur tout un intervalle de longueur 1, pas en un seul point. Les deux coïncident seulement dans la limite où l'unité ajoutée serait infinitésimale, ce qu'elle n'est jamais en pratique.",
      },
    ],
    'extrema-bornes': [
      {
        enonce:
          "Pourquoi un maximum absolu sur un intervalle fermé $[a\\,;b]$ peut-il se trouver à une borne, sans que $f'$ s'y annule ?",
        corrige:
          "La condition $f'(x) = 0$ ne s'applique qu'aux extremums LOCAUX, atteints à l'intérieur de l'intervalle, où la courbe doit changer de sens des deux côtés. Une borne n'a qu'un seul côté à l'intérieur de l'intervalle : f peut y être encore strictement croissante (ou décroissante) juste avant, sans jamais redescendre après puisqu'il n'y a pas d'« après ». Rien n'exige alors que $f'$ s'y annule pour que ce soit tout de même la plus grande (ou la plus petite) valeur atteinte.",
      },
      {
        enonce:
          "Le maximum local trouvé par le tableau de signes de $f'$ est-il nécessairement le maximum absolu de f sur $[a\\,;b]$ ? Justifie.",
        corrige:
          "Non — rien ne le garantit. Le tableau de signes ne renseigne que sur les variations à l'intérieur de l'intervalle ; il ne compare jamais ces valeurs à celles prises aux bornes. Le maximum absolu est le plus grand nombre parmi TOUTES les valeurs candidates réunies — extremums locaux ET valeurs aux deux bornes — un maximum local peut très bien être dépassé par la valeur à une borne.",
      },
    ],
    'vitesse-position': [
      {
        enonce:
          "En quoi la vitesse et l'accélération sont-elles toutes deux des dérivées, mais de nature différente l'une par rapport à l'autre ?",
        corrige:
          "La vitesse $v(t) = s'(t)$ est la dérivée PREMIÈRE de la position : elle mesure le taux de variation instantané de la position. L'accélération $a(t) = v'(t) = s''(t)$ est la dérivée de la vitesse, donc la dérivée SECONDE de la position : elle mesure le taux de variation de la vitesse elle-même, pas de la position directement. Chacune est une dérivée par rapport au temps, mais appliquée à une grandeur différente.",
      },
      {
        enonce:
          "Une vitesse négative signifie-t-elle que le mobile ralentit ? Justifie en reliant ta réponse au signe de l'accélération.",
        corrige:
          "Non — $v(t) < 0$ signifie seulement que le mobile se déplace dans le sens négatif, pas qu'il ralentit. Ralentir signifie que la valeur ABSOLUE de la vitesse diminue, ce qui dépend de la comparaison des signes de $v(t)$ et de $a(t)$ : si les deux sont du même signe, le mobile accélère (même en reculant plus vite) ; s'ils sont de signes opposés, il ralentit. Le signe de v seul ne permet jamais cette conclusion.",
      },
    ],
  },
  // 6e (4h) — Fonctions exponentielles et logarithmes : questions « pourquoi », écrites à la main (14/12/2026).
  'fonctions-exponentielles-logarithmes': {
    reciproque: [
      {
        enonce: "Pourquoi les graphiques d'une fonction et de sa réciproque sont-ils symétriques par rapport à la droite $y = x$ ?",
        corrige:
          "Passer de $f$ à sa réciproque, c'est permuter $x$ et $y$ : chaque point $(a\\,;b)$ du graphique de $f$ devient le point $(b\\,;a)$. Dans un repère orthonormé, $(b\\,;a)$ est exactement le symétrique de $(a\\,;b)$ par rapport à la droite $y = x$.",
      },
      {
        enonce: "$f^{-1}(x)$ et $\\dfrac{1}{f(x)}$ désignent-ils la même chose ? Justifie avec un exemple.",
        corrige:
          "Non. $f^{-1}$ défait $f$ : elle rend le nombre de départ. $\\dfrac{1}{f(x)}$ est seulement l'inverse du nombre $f(x)$. Pour $f(x) = \\dfrac{5}{x-1}$, $f^{-1}(x) = 1 + \\dfrac{5}{x}$, alors que $\\dfrac{1}{f(x)} = \\dfrac{x-1}{5}$.",
      },
    ],
    injective: [
      {
        enonce: "Pourquoi la réciproque d'une fonction qui n'est pas injective ne peut-elle pas être une fonction ?",
        corrige:
          "Si deux nombres différents ont la même image, le chemin inverse associe à cette image deux nombres. Une fonction ne donne jamais deux images à un même nombre : la réciproque n'est donc pas une fonction. Exemple : $3$ et $-3$ ont pour carré $9$.",
      },
      {
        enonce: "Pourquoi restreindre le domaine de $x \\mapsto x^2$ à $\\mathbb{R}^+$ permet-il de trouver une réciproque ?",
        corrige:
          "Sur $\\mathbb{R}^+$, deux réels différents ont des carrés différents : la fonction restreinte est injective. Sa réciproque est donc une fonction, la racine carrée $\\sqrt{x}$.",
      },
    ],
    'croissance-exponentielle': [
      {
        enonce: "Comment distinguer, dans un tableau à pas constant, une croissance linéaire d'une croissance exponentielle ?",
        corrige:
          "Pour une croissance linéaire, les différences de deux valeurs qui se suivent sont constantes : on ajoute toujours la même quantité. Pour une croissance exponentielle, ce sont les rapports qui sont constants : on multiplie toujours par le même nombre.",
      },
    ],
    exponentielle: [
      {
        enonce: "Pourquoi la base d'une fonction exponentielle doit-elle être strictement positive et différente de 1 ?",
        corrige:
          "Avec une base négative, certaines puissances n'existent pas dans $\\mathbb{R}$ : $(-4)^{\\frac{1}{2}} = \\sqrt{-4}$. Avec la base 1, $1^x = 1$ pour tout $x$ : la fonction est constante et n'est plus une vraie exponentielle.",
      },
    ],
    'graphique-exponentielle': [
      {
        enonce: "Pourquoi la courbe de $a^x$ ne coupe-t-elle jamais l'axe des abscisses ?",
        corrige:
          "Une puissance $a^x$ d'une base strictement positive est toujours strictement positive : elle ne vaut jamais 0. La courbe s'approche de l'axe (asymptote $y = 0$) sans jamais le toucher.",
      },
      {
        enonce: "Pourquoi les graphiques de $2^x$ et de $\\left(\\dfrac{1}{2}\\right)^x$ sont-ils symétriques par rapport à l'axe vertical ?",
        corrige:
          "$\\left(\\dfrac{1}{2}\\right)^x = \\dfrac{1}{2^x} = 2^{-x}$. La valeur en $x$ de l'une est la valeur en $-x$ de l'autre : les points $(x\\,;y)$ et $(-x\\,;y)$ se répondent par une symétrie d'axe vertical.",
      },
    ],
    'nombre-e': [
      {
        enonce: "Pourquoi un capital placé à 100 % par an ne peut-il jamais dépasser $e$ fois sa valeur, même si les intérêts sont versés de plus en plus souvent ?",
        corrige:
          "Avec $n$ versements par an, le capital est multiplié par $\\left(1 + \\dfrac{1}{n}\\right)^n$. Ce nombre augmente avec $n$, mais de moins en moins vite : il se rapproche de sa limite $e \\approx 2{,}718$ sans jamais l'atteindre.",
      },
    ],
    logarithme: [
      {
        enonce: "Pourquoi une fonction exponentielle admet-elle une fonction réciproque ?",
        corrige:
          "$\\exp_a$ est strictement croissante si $a > 1$ et strictement décroissante si $0 < a < 1$. Dans les deux cas, deux réels différents ont des images différentes : elle est injective. Sa réciproque est donc une fonction, le logarithme de base $a$.",
      },
      {
        enonce: "Pourquoi $\\log_a x$ n'existe-t-il que pour $x > 0$ ?",
        corrige:
          "$\\log_a x$ est l'exposant $y$ tel que $a^y = x$. Or $a^y$ est toujours strictement positif : aucun exposant ne donne 0 ou un nombre négatif.",
      },
    ],
    'graphique-logarithme': [
      {
        enonce: "Pourquoi toutes les courbes $y = \\log_a x$ passent-elles par le point $(1\\,;0)$ ?",
        corrige:
          "Toutes les courbes $y = a^x$ passent par $(0\\,;1)$, car $a^0 = 1$. Leurs reflets par rapport à $y = x$ passent donc tous par $(1\\,;0)$ : $\\log_a 1 = 0$ pour toute base.",
      },
    ],
    proprietes: [
      {
        enonce: "Pourquoi le logarithme transforme-t-il un produit en somme ?",
        corrige:
          "Un logarithme est un exposant. Pour multiplier deux puissances de même base, on additionne les exposants : $a^r \\cdot a^s = a^{r+s}$. L'exposant d'un produit est donc la somme des exposants : $\\log_a(xy) = \\log_a x + \\log_a y$.",
      },
      {
        enonce: "Pourquoi le changement de base permet-il de calculer n'importe quel logarithme avec une calculatrice qui n'a que $\\log$ et $\\ln$ ?",
        corrige:
          "La formule $\\log_a x = \\dfrac{\\ln x}{\\ln a}$ (ou $\\dfrac{\\log x}{\\log a}$) écrit un logarithme de base quelconque à l'aide de deux logarithmes que la calculatrice connaît.",
      },
    ],
    equations: [
      {
        enonce: "Pourquoi faut-il écrire la condition d'existence avant de regrouper des logarithmes dans une équation ?",
        corrige:
          "Regrouper peut agrandir le domaine : $\\ln x + \\ln(x - 2)$ n'existe que pour $x > 2$, alors que $\\ln\\big(x(x - 2)\\big)$ existe aussi pour $x < 0$. Une solution de l'équation regroupée peut donc ne pas être une solution de départ. La condition d'existence permet de l'écarter.",
      },
      {
        enonce: "Après avoir posé $t = a^x$, pourquoi rejette-t-on toute solution $t \\leq 0$ ?",
        corrige:
          "$t = a^x$ est toujours strictement positif. Une valeur $t \\leq 0$ ne correspond donc à aucun réel $x$.",
      },
    ],
    problemes: [
      {
        enonce: "Pourquoi a-t-on besoin d'un logarithme pour trouver au bout de combien de temps une quantité double ?",
        corrige:
          "Le temps est l'exposant : il faut résoudre $r^t = 2$. Le logarithme fait descendre l'exposant : $t \\cdot \\ln r = \\ln 2$, donc $t = \\dfrac{\\ln 2}{\\ln r}$.",
      },
    ],
    derivees: [
      {
        enonce: "Pourquoi la dérivée de $a^x$ contient-elle le facteur $\\ln a$ ?",
        corrige:
          "$a^x = e^{x \\cdot \\ln a}$. En dérivant avec la règle de la chaîne, l'exposant $x \\cdot \\ln a$ donne le facteur $\\ln a$ : $(a^x)' = a^x \\cdot \\ln a$. Ce facteur vaut 1 seulement pour $a = e$.",
      },
    ],
    hospital: [
      {
        enonce: "Pourquoi faut-il vérifier la forme indéterminée avant d'appliquer la règle de l'Hospital ?",
        corrige:
          "La règle n'est vraie que pour une forme $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$. Ailleurs, elle peut donner un résultat faux : $\\lim\\limits_{x \\to 0} \\dfrac{e^x + 1}{x + 1} = 2$, mais le quotient des dérivées donnerait 1.",
      },
    ],
    echelles: [
      {
        enonce: "Pourquoi une croissance exponentielle devient-elle une droite dans un repère semi-logarithmique ?",
        corrige:
          "Pour $f(x) = b \\cdot a^x$, $\\log f(x) = \\log b + x \\cdot \\log a$ : c'est une expression du premier degré en $x$. Sur l'axe logarithmique, on lit $\\log f(x)$ : les points sont alignés, et la pente $\\log a$ dépend seulement du taux de croissance.",
      },
    ],
    inequations: [
      {
        enonce: "Pourquoi le sens d'une inégalité s'inverse-t-il quand la base est comprise entre 0 et 1 ?",
        corrige:
          "Pour $0 < a < 1$, $\\exp_a$ et $\\log_a$ sont strictement décroissantes : le plus grand nombre a la plus petite image. Passer d'une inégalité entre images à une inégalité entre nombres inverse donc le sens.",
      },
    ],
  },
  // 6e (4h) — Intégrales et primitives : questions « pourquoi », écrites à la main (14/12/2026).
  'integrales-primitives': {
    'integrale-definie': [
      {
        enonce: "Pourquoi l'aire sous la courbe d'une fonction croissante est-elle comprise entre la somme des rectangles inférieurs et celle des rectangles supérieurs ?",
        corrige:
          "Sur chaque sous-intervalle, le rectangle inférieur a pour hauteur le minimum de $f$ : il reste sous la courbe. Le rectangle supérieur a pour hauteur le maximum : il la dépasse. La surface sous la courbe contient donc les rectangles inférieurs et est contenue dans les rectangles supérieurs.",
      },
      {
        enonce: "Pourquoi l'intégrale définie est-elle une limite ?",
        corrige:
          "Une somme de rectangles ne donne qu'une valeur approchée de l'aire. Plus les rectangles sont nombreux et fins, plus la valeur approchée est proche de l'aire. L'intégrale est le nombre dont ces sommes se rapprochent quand $n$ augmente sans fin.",
      },
    ],
    approximation: [
      {
        enonce: "Pourquoi la méthode des trapèzes est-elle souvent plus précise que les rectangles « borne inférieure » ?",
        corrige:
          "Un trapèze relie les deux points de la courbe aux bornes du sous-intervalle : il suit la pente de la courbe. Un rectangle garde une seule hauteur sur tout le sous-intervalle. Pour une fonction croissante, il reste toujours sous la courbe.",
      },
    ],
    proprietes: [
      {
        enonce: "Pourquoi une intégrale peut-elle être négative alors qu'une aire ne l'est jamais ?",
        corrige:
          "Sous l'axe des abscisses, les hauteurs $f(x)$ des rectangles sont négatives : les produits $f(x) \\cdot \\Delta x$ aussi. L'intégrale compte donc en négatif ce qui est sous l'axe. Une aire, elle, se mesure toujours en positif.",
      },
      {
        enonce: "Pourquoi $\\int_a^b f(x)\\,dx = -\\int_b^a f(x)\\,dx$ ?",
        corrige:
          "Parcourir l'intervalle de $b$ vers $a$ change le signe de chaque largeur $\\Delta x$. Chaque terme de la somme change donc de signe, et la limite aussi.",
      },
    ],
    primitive: [
      {
        enonce: "Pourquoi une fonction qui a une primitive en a-t-elle une infinité ?",
        corrige:
          "Si $F' = f$, alors $(F + k)' = F' + 0 = f$ pour tout réel $k$ : la dérivée d'une constante est nulle. Sur le graphique, faire glisser la courbe de $F$ vers le haut ou vers le bas ne change pas sa pente.",
      },
      {
        enonce: "Pourquoi faut-il une condition comme $F(x_0) = y_0$ pour obtenir une seule primitive ?",
        corrige:
          "Toutes les primitives s'écrivent $F(x) + k$. La condition fixe la hauteur de la courbe en un point : l'équation $F(x_0) + k = y_0$ n'a qu'une solution $k$.",
      },
    ],
    'theoreme-fondamental': [
      {
        enonce: "Pourquoi la fonction aire $A(x) = \\int_a^x f(t)\\,dt$ a-t-elle une pente égale à $f(x)$ ?",
        corrige:
          "Quand $x$ avance d'un petit pas $h$, l'aire augmente d'une bande fine, presque un rectangle de hauteur $f(x)$ et de largeur $h$. Le taux d'accroissement $\\dfrac{A(x+h) - A(x)}{h}$ est donc proche de $f(x)$, et de plus en plus quand $h$ devient petit.",
      },
      {
        enonce: "Pourquoi peut-on oublier la constante $k$ quand on calcule $\\int_a^b f(x)\\,dx = F(b) - F(a)$ ?",
        corrige:
          "Avec $F + k$ au lieu de $F$, on calcule $\\big(F(b) + k\\big) - \\big(F(a) + k\\big)$ : la constante disparaît. Le résultat ne dépend pas de la primitive choisie.",
      },
    ],
    'primitives-usuelles': [
      {
        enonce: "Pourquoi les primitives de $\\dfrac{1}{x}$ s'écrivent-elles $\\ln|x| + k$, et non $\\dfrac{x^0}{0} + k$ ?",
        corrige:
          "La formule $\\dfrac{x^{n+1}}{n+1}$ diviserait par 0 pour $n = -1$ : elle ne s'applique pas. Comme $(\\ln x)' = \\dfrac{1}{x}$ pour $x > 0$, on utilise le logarithme. La valeur absolue permet aussi de traiter $x < 0$.",
      },
      {
        enonce: "Pourquoi peut-on ajuster un facteur numérique, mais pas un facteur qui contient $x$ ?",
        corrige:
          "Un nombre sort de l'intégrale : $\\int c \\cdot f(x)\\,dx = c \\int f(x)\\,dx$. On peut donc multiplier et diviser par un nombre sans rien changer. Une expression en $x$ ne sort pas de l'intégrale.",
      },
    ],
    methodes: [
      {
        enonce: "Dans une intégration par parties, pourquoi choisit-on de dériver le facteur qui se simplifie ?",
        corrige:
          "La formule remplace $\\int f \\cdot g'\\,dx$ par $\\int f' \\cdot g\\,dx$. Si $f'$ est plus simple que $f$ (par exemple $x$ devient 1), la nouvelle intégrale est plus facile. Sinon, elle devient plus compliquée.",
      },
    ],
    'changement-bornes': [
      {
        enonce: "Pourquoi faut-il changer les bornes quand on calcule une intégrale définie avec la nouvelle variable $t$ ?",
        corrige:
          "Les bornes $a$ et $b$ sont des valeurs de $x$. Avec une primitive écrite en $t$, il faut les valeurs de $t$ qui correspondent à $x = a$ et à $x = b$. Sinon, on mélange deux variables et le résultat est faux.",
      },
    ],
    'aire-courbe': [
      {
        enonce: "Pourquoi faut-il découper l'intervalle aux racines de $f$ pour calculer une aire ?",
        corrige:
          "Sur les morceaux où $f$ est négative, l'intégrale est négative. Une seule intégrale de $a$ à $b$ ferait se compenser les morceaux au-dessus et en dessous de l'axe. En découpant aux racines, on additionne les aires de chaque morceau, toutes positives.",
      },
    ],
    'aire-deux-courbes': [
      {
        enonce: "Pourquoi l'aire entre deux courbes se calcule-t-elle avec $f(x) - g(x)$ même si les courbes passent sous l'axe ?",
        corrige:
          "Chaque bande verticale fine a pour hauteur la distance entre les deux courbes, $f(x) - g(x)$ quand $f$ est au-dessus. Cette distance ne dépend pas de la position de l'axe.",
      },
    ],
    volumes: [
      {
        enonce: "D'où viennent le $\\pi$ et le carré de la formule $V = \\pi\\int_a^b \\big(f(x)\\big)^2\\,dx$ ?",
        corrige:
          "On découpe le solide en cylindres fins d'épaisseur $\\Delta x$. Chacun a pour base un disque de rayon $f(x)$, donc d'aire $\\pi\\big(f(x)\\big)^2$. Le volume est la limite de la somme des volumes $\\pi\\big(f(x)\\big)^2 \\cdot \\Delta x$.",
      },
    ],
    applications: [
      {
        enonce: "Pourquoi la valeur moyenne de $f$ sur $[a\\,;b]$ est-elle la hauteur d'un rectangle ?",
        corrige:
          "Le rectangle de base $b - a$ et de hauteur $\\dfrac{1}{b-a}\\int_a^b f(x)\\,dx$ a pour aire $\\int_a^b f(x)\\,dx$ : la même que la surface sous la courbe. C'est la hauteur qu'aurait $f$ si elle était constante, avec la même aire.",
      },
      {
        enonce: "Pourquoi la distance parcourue est-elle l'aire sous la courbe de la vitesse ?",
        corrige:
          "Pendant un court instant $\\Delta t$, la vitesse change peu : la distance parcourue vaut à peu près $v(t) \\cdot \\Delta t$, l'aire d'un rectangle fin. En additionnant ces rectangles, on obtient l'aire sous la courbe de la vitesse.",
      },
    ],
  },
  combinatoire: {
    groupements: [
      {
        enonce: "Dans le procédé des petites cases, pourquoi faut-il remplir d'abord la case qui a une contrainte ?",
        corrige: "Le nombre de choix d'une case dépend de ce qui est déjà placé. Si la case contrainte est remplie en dernier, le nombre de choix des autres cases n'est plus fixe : par exemple, le premier chiffre a 8 choix si le 9 est gardé pour la fin. En commençant par la case contrainte, chaque case a un nombre de choix bien connu.",
      },
      {
        enonce: "Quand faut-il multiplier et quand faut-il additionner les nombres de choix ?",
        corrige: "On multiplie des choix faits l'un et l'autre (les cases d'un même groupement). On additionne des cas qui s'excluent, l'un ou l'autre : par exemple, des skis alpins ou des skis de randonnée.",
      },
    ],
    arrangements: [
      {
        enonce: "Pourquoi $A_n^p$ est-il le produit de $p$ nombres qui descendent à partir de $n$ ?",
        corrige: "Il y a $p$ cases. La première a $n$ choix ; chaque élément choisi n'est plus disponible, donc chaque case a un choix de moins que la précédente. La $p$-ième case a $n - p + 1$ choix.",
      },
      {
        enonce: "Pourquoi, avec répétitions, a-t-on $B_n^p = n^p$ ?",
        corrige: "Un élément déjà choisi peut revenir : chaque case garde ses $n$ choix. On multiplie $p$ fois le nombre $n$, ce qui donne $n^p$.",
      },
    ],
    permutations: [
      {
        enonce: "Pourquoi une permutation simple est-elle un arrangement particulier ?",
        corrige: "C'est un arrangement qui utilise tous les éléments : $p = n$. On a donc $P_n = A_n^n = n!$.",
      },
      {
        enonce: "Pourquoi pose-t-on $0! = 1$ ?",
        corrige: "Pour que la formule $A_n^p = \\dfrac{n!}{(n-p)!}$ reste vraie quand $p = n$ : $A_n^n = \\dfrac{n!}{0!}$ doit valoir $n!$, donc $0!$ doit valoir 1.",
      },
    ],
    'permutations-repetitions': [
      {
        enonce: "Pourquoi divise-t-on $n!$ par $n_1!\\,n_2!\\cdots n_p!$ quand des éléments sont identiques ?",
        corrige: "Si on numérote les éléments identiques, on obtient $n!$ rangements. Mais échanger des éléments identiques donne le même mot : chaque mot est compté $n_1!\\,n_2!\\cdots n_p!$ fois. On divise donc par ce nombre.",
      },
      {
        enonce: "Pourquoi retire-t-on 1 pour compter les anagrammes d'un mot ?",
        corrige: "Une anagramme est un mot différent du mot de départ. Le nombre de permutations des lettres compte aussi le mot de départ : on le retire.",
      },
    ],
    combinaisons: [
      {
        enonce: "Pourquoi divise-t-on $A_n^p$ par $p!$ pour obtenir $C_n^p$ ?",
        corrige: "$A_n^p$ compte les listes ordonnées. Un même groupe de $p$ éléments donne $p!$ listes, une par ordre de ses éléments. En regroupant ces listes, on compte chaque groupe une seule fois : $C_n^p = \\dfrac{A_n^p}{p!}$.",
      },
      {
        enonce: "Pourquoi compte-t-on « au moins un » en passant par le contraire ?",
        corrige: "« Au moins un » regroupe beaucoup de cas : un, deux, trois… Son contraire est un seul cas : « aucun ». On compte le total, puis on retire les groupements qui n'en ont aucun.",
      },
    ],
    'reconnaitre-groupement': [
      {
        enonce: "Comment sais-tu si un groupement est une combinaison ou un arrangement ?",
        corrige: "On se demande si le groupement change quand on échange deux de ses éléments. Si non (une équipe, une main de cartes), c'est une combinaison. Si oui (un code, un podium, un bureau avec des rôles), c'est un arrangement ou une permutation.",
      },
      {
        enonce: "Pourquoi deux dés identiques donnent-ils moins de résultats que deux dés de couleurs différentes ?",
        corrige: "Avec deux dés discernables, (2 ; 5) et (5 ; 2) sont deux résultats différents : $6^2 = 36$. Avec des dés identiques, on ne peut pas les distinguer : il reste $C_6^2 = 15$ paires de valeurs différentes et 6 doubles, soit 21.",
      },
    ],
    probabilites: [
      {
        enonce: "Pourquoi faut-il compter les cas favorables et les cas possibles avec le même type de groupement ?",
        corrige: "Une probabilité est un quotient de deux nombres de cas de même nature. Si les cas possibles sont comptés sans ordre et les favorables avec ordre, chaque cas favorable est compté plusieurs fois : le quotient est faux.",
      },
      {
        enonce: "Avec trois dés, pourquoi la somme 10 sort-elle plus souvent que la somme 9, alors que chacune s'écrit de 6 façons ?",
        corrige: "Les issues de même chance sont les résultats ordonnés (1er, 2e, 3e dé) : il y en a 216. Une décomposition avec trois nombres différents donne 6 résultats, avec deux nombres pareils 3, avec trois pareils 1. On trouve 25 résultats pour 9 et 27 pour 10.",
      },
    ],
    'triangle-pascal': [
      {
        enonce: "Pourquoi chaque ligne du triangle de Pascal se lit-elle de la même façon dans les deux sens ?",
        corrige: "Parce que $C_n^p = C_n^{n-p}$ : choisir les $p$ éléments qu'on garde revient à choisir les $n - p$ qu'on laisse.",
      },
      {
        enonce: "Sur une planche de Galton à 6 rangées, pourquoi la boîte du milieu reçoit-elle le plus de billes ?",
        corrige: "Un chemin est une suite de 6 choix gauche ou droite : 64 chemins de même chance. La boîte du milieu demande 3 fois « droite » sur 6 : $C_6^3 = 20$ chemins, le plus grand nombre de la ligne 6. Les boîtes du bord n'ont qu'un chemin chacune.",
      },
    ],
  },
  'lois-probabilite': {
    'variable-discrete': [
      {
        enonce: "Pourquoi la somme des probabilités d'une loi de probabilité vaut-elle toujours 1 ?",
        corrige: "Les valeurs de $X$ couvrent toutes les issues de l'expérience, et deux valeurs différentes ne peuvent pas arriver ensemble. Les événements « $X = x_i$ » forment donc tous les cas possibles, sans recouvrement : la somme de leurs probabilités est la probabilité de l'événement certain, 1.",
      },
      {
        enonce: "Pourquoi « $X \\geq 4$ » et « $X \\leq 4$ » ne sont-ils pas des événements contraires ?",
        corrige: "Ils ont la valeur $X = 4$ en commun : ils peuvent arriver ensemble. Le contraire de « $X \\geq 4$ » est « $X \\leq 3$ ».",
      },
    ],
    'esperance-variance': [
      {
        enonce: "Pourquoi l'espérance n'est-elle pas la moyenne simple des valeurs de $X$ ?",
        corrige: "Les valeurs n'ont pas toutes la même probabilité. L'espérance compte chaque valeur selon sa probabilité : c'est une moyenne pondérée. Elle donne le résultat moyen observé sur un très grand nombre d'expériences.",
      },
      {
        enonce: "Pourquoi un jeu dont l'espérance du gain vaut 0 est-il appelé équitable ?",
        corrige: "Sur un très grand nombre de parties, le gain moyen par partie se rapproche de l'espérance, 0. En moyenne, le joueur ne gagne rien et ne perd rien.",
      },
    ],
    'loi-uniforme-discrete': [
      {
        enonce: "Pourquoi chaque valeur d'une loi uniforme discrète à $n$ valeurs a-t-elle la probabilité $\\dfrac{1}{n}$ ?",
        corrige: "Les $n$ probabilités sont égales et leur somme vaut 1. Chacune vaut donc 1 divisé par $n$.",
      },
      {
        enonce: "Pourquoi la formule $E(X) = \\dfrac{n+1}{2}$ ne vaut-elle pas pour les valeurs 2, 4 et 6 équiprobables ?",
        corrige: "Elle suppose les valeurs $1, 2, \\ldots, n$. Pour 2, 4 et 6, elle donnerait 2, alors que $E(X) = \\dfrac{2 + 4 + 6}{3} = 4$.",
      },
    ],
    'loi-binomiale': [
      {
        enonce: "Dans la formule $P(X = k) = C_n^k\\,p^k(1-p)^{n-k}$, pourquoi faut-il le facteur $C_n^k$ ?",
        corrige: "Chaque chemin de l'arbre qui a $k$ succès et $n-k$ échecs a pour probabilité $p^k(1-p)^{n-k}$. Il y a autant de tels chemins que de façons de choisir les $k$ épreuves réussies parmi les $n$ : $C_n^k$. On additionne ces chemins.",
      },
      {
        enonce: "Pourquoi des tirages sans remise ne forment-ils pas exactement un schéma de Bernoulli ?",
        corrige: "Un objet tiré n'est pas remis : la composition change, donc la probabilité du succès change d'un tirage à l'autre et les tirages ne sont pas indépendants. La loi binomiale n'en donne qu'une valeur approchée.",
      },
    ],
    'variable-continue': [
      {
        enonce: "Pour une variable aléatoire continue, pourquoi $P(X = a) = 0$ ?",
        corrige: "Une valeur précise correspond à un intervalle de longueur nulle : l'aire sous la densité au-dessus d'un seul point est nulle. Si chaque valeur avait une probabilité non nulle, la somme de ces probabilités, pour une infinité de valeurs, ne pourrait pas valoir 1.",
      },
      {
        enonce: "Pourquoi la valeur $f(a)$ d'une densité n'est-elle pas une probabilité ?",
        corrige: "Une probabilité est une aire sous la courbe de $f$, sur un intervalle. La valeur $f(a)$ est une hauteur : elle peut même dépasser 1.",
      },
    ],
    'discrete-ou-continue': [
      {
        enonce: "Comment décide-t-on qu'une variable aléatoire est discrète ou continue ?",
        corrige: "Si l'on compte quelque chose (personnes, pannes, succès), ses valeurs se numérotent : elle est discrète et l'on calcule avec des sommes. Si l'on mesure une grandeur qui peut prendre toutes les valeurs d'un intervalle, elle est continue et l'on calcule avec des intégrales.",
      },
      {
        enonce: "Quelle formule continue correspond à $E(X) = \\sum p_i\\,x_i$, et pourquoi ?",
        corrige: "$E(X) = \\int_u^v t\\,f(t)\\,dt$ : on remplace la somme par une intégrale et la probabilité $p_i$ d'une valeur par $f(t)\\,dt$, la probabilité d'un très petit intervalle.",
      },
    ],
    'loi-uniforme-continue': [
      {
        enonce: "Pourquoi la densité de la loi uniforme sur $[a\\,;b]$ vaut-elle $\\dfrac{1}{b-a}$ ?",
        corrige: "Elle est constante sur $[a\\,;b]$ et son aire totale vaut 1. L'aire est celle d'un rectangle de base $b - a$ : sa hauteur est donc $\\dfrac{1}{b-a}$.",
      },
      {
        enonce: "Pourquoi deux intervalles de même longueur, contenus dans $[a\\,;b]$, ont-ils la même probabilité ?",
        corrige: "La probabilité est l'aire d'un rectangle de hauteur $\\dfrac{1}{b-a}$ : elle ne dépend que de la longueur de la base, pas de sa position.",
      },
    ],
    'loi-normale': [
      {
        enonce: "Pourquoi, pour une loi normale, la part des valeurs au-dessus de $\\mu + 2\\sigma$ vaut-elle environ $2{,}3\\,\\%$ ?",
        corrige: "Environ $95{,}4\\,\\%$ des valeurs sont dans $[\\mu - 2\\sigma\\,;\\mu + 2\\sigma]$, donc environ $4{,}6\\,\\%$ sont en dehors. La courbe est symétrique : la moitié de ces valeurs est au-dessus, soit environ $2{,}3\\,\\%$.",
      },
      {
        enonce: "Que change une plus grande valeur de $\\sigma$ sur la courbe en cloche ?",
        corrige: "La cloche s'étale et devient plus basse : les valeurs sont plus dispersées autour de $\\mu$. L'aire sous la courbe reste égale à 1.",
      },
    ],
    'calculer-loi-normale': [
      {
        enonce: "Pourquoi une seule table suffit-elle pour toutes les lois normales ?",
        corrige: "Si $X$ suit $\\mathcal{N}(\\mu\\,;\\sigma)$, la variable $T = \\dfrac{X - \\mu}{\\sigma}$ suit $\\mathcal{N}(0\\,;1)$. Donc $P(X \\leq a) = \\Phi\\!\\left(\\dfrac{a - \\mu}{\\sigma}\\right)$ : on lit toujours la table de la loi centrée réduite.",
      },
      {
        enonce: "Pourquoi a-t-on $\\Phi(-t) = 1 - \\Phi(t)$ ?",
        corrige: "La cloche de $\\mathcal{N}(0\\,;1)$ est symétrique par rapport à l'axe vertical : l'aire à gauche de $-t$ est égale à l'aire à droite de $t$, qui vaut $1 - \\Phi(t)$.",
      },
    ],
    'suit-loi-normale': [
      {
        enonce: "Pourquoi vérifie-t-on que la moyenne, le mode et la médiane d'une série sont à peu près égaux ?",
        corrige: "Une loi normale est symétrique autour de $\\mu$ et son sommet est en $\\mu$ : sa moyenne, sa valeur la plus fréquente et sa médiane sont égales. Une série qui suit une loi normale doit donc avoir ces trois valeurs proches.",
      },
      {
        enonce: "Ces vérifications prouvent-elles qu'une série suit exactement une loi normale ?",
        corrige: "Non. D'autres lois peuvent aussi les réussir. En pratique, on accepte le modèle normal quand elles réussissent, et on le rejette si l'une échoue nettement.",
      },
    ],
    'approximation-normale': [
      {
        enonce: "Pourquoi prend-on $\\mu = np$ et $\\sigma = \\sqrt{np(1-p)}$ pour approcher $\\mathcal{B}(n\\,;p)$ par une loi normale ?",
        corrige: "Ce sont l'espérance et l'écart-type de la loi binomiale. La loi normale choisie a donc le même centre et la même dispersion.",
      },
      {
        enonce: "Pourquoi l'approximation demande-t-elle $n$ grand et $p$ proche de $0{,}5$ ?",
        corrige: "Pour $n$ grand, le diagramme de la loi binomiale ressemble à une cloche. Si $p$ est proche de 0 ou de 1, il est très dissymétrique et la cloche, symétrique, ne lui ressemble pas. Les seuils $n > 30$ et $0{,}3 < p < 0{,}7$ sont des conventions.",
      },
    ],
    'loi-poisson': [
      {
        enonce: "Pourquoi faut-il ajuster $\\lambda$ à la durée de la question ?",
        corrige: "$\\lambda$ est le nombre moyen d'événements sur l'intervalle étudié. Sur une durée 10 fois plus longue, on attend en moyenne 10 fois plus d'événements : on multiplie $\\lambda$ par 10.",
      },
      {
        enonce: "Pourquoi peut-on approcher $\\mathcal{B}(n\\,;p)$ par la loi de Poisson de paramètre $\\lambda = np$ ?",
        corrige: "Les deux lois ont la même espérance, $np$. Quand $n$ est grand et $p$ petit, leurs probabilités sont presque les mêmes, et le calcul de Poisson évite les $C_n^k$. Les conditions $n \\geq 30$, $p \\leq 0{,}1$ et $np \\leq 15$ sont des conventions.",
      },
    ],
  },
  'calcul-vectoriel-espace': {
    repere: [
      {
        enonce: "Pourquoi faut-il trois nombres pour repérer un point de l'espace ?",
        corrige: "Deux nombres situent un point sur un plan, par exemple le sol. Il faut encore dire à quelle hauteur il se trouve : c'est la cote, la troisième coordonnée.",
      },
      {
        enonce: "Pourquoi un point du plan $xOy$ a-t-il une cote nulle ?",
        corrige: "Le plan $xOy$ est le « sol » du repère : ses points ne sont ni au-dessus ni en dessous. Leur hauteur, la cote, vaut donc $0$.",
      },
    ],
    'distance-origine': [
      {
        enonce: "Pourquoi applique-t-on deux fois le théorème de Pythagore pour calculer $|OA|$ ?",
        corrige: "Une première fois sur le sol, dans le triangle rectangle qui donne $|OA'|^2 = x_A^2 + y_A^2$. Une deuxième fois dans le triangle « debout » $OA'A$, rectangle en $A'$ : $|OA|^2 = |OA'|^2 + z_A^2$.",
      },
      {
        enonce: "Pourquoi les signes des coordonnées ne changent-ils rien à la distance $|OA|$ ?",
        corrige: "La formule utilise les carrés des coordonnées : un carré est toujours positif, que la coordonnée soit positive ou négative.",
      },
    ],
    vecteurs: [
      {
        enonce: "Pourquoi les règles de calcul des vecteurs du plan restent-elles vraies dans l'espace ?",
        corrige: "Deux vecteurs égaux forment un parallélogramme, et un parallélogramme est toujours dans un plan. Trois points $A$, $B$, $C$ aussi. Chaque calcul se fait donc dans un plan, comme en 4e.",
      },
      {
        enonce: "Pourquoi $\\vec{AB} = \\vec{CD}$ donne-t-il le parallélogramme $ABDC$, et pas $ABCD$ ?",
        corrige: "Les flèches $\\vec{AB}$ et $\\vec{CD}$ sont deux côtés opposés parcourus dans le même sens. En partant de $A$, on va en $B$, puis en $D$, puis en $C$ : le quadrilatère se lit $ABDC$.",
      },
    ],
    'colineaires-coplanaires': [
      {
        enonce: "Pourquoi deux vecteurs sont-ils toujours coplanaires ?",
        corrige: "Dessinés à partir d'un même point $O$, ils vont en $A$ et en $B$. Trois points $O$, $A$, $B$ sont toujours dans un même plan.",
      },
      {
        enonce: "Pourquoi faut-il que $A$, $B$, $C$ ne soient pas alignés pour écrire $\\vec{AD} = r\\vec{AB} + s\\vec{AC}$ ?",
        corrige: "Trois points alignés ne déterminent pas un seul plan : une infinité de plans passent par leur droite. $\\vec{AB}$ et $\\vec{AC}$ seraient colinéaires, et leurs combinaisons resteraient sur cette droite.",
      },
    ],
    composantes: [
      {
        enonce: "Pourquoi les composantes de $\\vec{OM}$ sont-elles les coordonnées du point $M$ ?",
        corrige: "Pour aller de l'origine $O(0\\,;0\\,;0)$ au point $M$, on avance exactement de $x_M$ selon $Ox$, de $y_M$ selon $Oy$ et de $z_M$ selon $Oz$.",
      },
      {
        enonce: "Pourquoi deux composantes proportionnelles ne suffisent-elles pas pour dire que deux vecteurs de l'espace sont colinéaires ?",
        corrige: "Il faut le même nombre $k$ pour les trois composantes. La troisième peut ne pas suivre : $\\begin{pmatrix} 2 \\\\ 4 \\\\ 5 \\end{pmatrix}$ n'est pas égal à $2 \\cdot \\begin{pmatrix} 1 \\\\ 2 \\\\ 3 \\end{pmatrix}$.",
      },
    ],
    'composantes-ab-milieu': [
      {
        enonce: "Pourquoi les composantes de $\\vec{AB}$ se calculent-elles par « arrivée moins départ » ?",
        corrige: "Par la relation de Chasles, $\\vec{OA} + \\vec{AB} = \\vec{OB}$, donc $\\vec{AB} = \\vec{OB} - \\vec{OA}$. Les composantes de $\\vec{OB}$ et $\\vec{OA}$ sont les coordonnées de $B$ et de $A$.",
      },
      {
        enonce: "Pourquoi le milieu de $[AB]$ vérifie-t-il $\\vec{OM} = \\dfrac{\\vec{OA} + \\vec{OB}}{2}$ ?",
        corrige: "$\\vec{OA} + \\vec{OB}$ est la diagonale du parallélogramme bâti sur $\\vec{OA}$ et $\\vec{OB}$. Les diagonales d'un parallélogramme se coupent en leur milieu, qui est aussi le milieu de $[AB]$.",
      },
    ],
    'distance-norme': [
      {
        enonce: "Pourquoi calculer la distance $|AB|$ revient-il à calculer une distance à l'origine ?",
        corrige: "Le point $P$ tel que $\\vec{OP} = \\vec{AB}$ a pour coordonnées les composantes de $\\vec{AB}$. Comme $ABPO$ est un parallélogramme, $|AB| = |OP|$.",
      },
      {
        enonce: "Pourquoi la distance parcourue par un drone peut-elle être plus grande que la distance entre son départ et son arrivée ?",
        corrige: "La distance parcourue additionne les longueurs des trajets. La distance entre le départ et l'arrivée est la norme de la somme des vecteurs : elle est plus petite dès que le chemin n'est pas tout droit.",
      },
    ],
    orthogonaux: [
      {
        enonce: "Pourquoi le théorème de Pythagore permet-il de démontrer le critère $x_u x_v + y_u y_v + z_u z_v = 0$ ?",
        corrige: "Avec $\\vec{u} = \\vec{OM}$ et $\\vec{v} = \\vec{OP}$ orthogonaux, le triangle $OMP$ est rectangle en $O$ : $|MP|^2 = |OM|^2 + |OP|^2$. En écrivant les distances avec les coordonnées et en développant, les carrés se simplifient et il reste le critère.",
      },
      {
        enonce: "Pourquoi deux vecteurs non nuls colinéaires ne peuvent-ils pas être orthogonaux ?",
        corrige: "Colinéaires, ils ont la même direction : dessinés à partir d'un même point, ils sont sur une même droite. Ils ne peuvent donc pas former un angle droit.",
      },
    ],
  },
  'analytique-espace': {
    'vecteur-directeur': [
      {
        enonce: "Pourquoi le vecteur nul n'est-il jamais un vecteur directeur ?",
        corrige: "Un vecteur directeur doit donner une direction. Le vecteur nul n'a pas de direction : tous les multiples d'un vecteur non nul conviennent, sauf le multiple par $0$.",
      },
      {
        enonce: "Pourquoi l'équation $z = 2$ décrit-elle un plan, et pas un point ?",
        corrige: "Elle ne fixe que la cote. L'abscisse et l'ordonnée peuvent prendre n'importe quelle valeur : on obtient tous les points situés deux unités au-dessus du plan $xOy$, un plan horizontal.",
      },
    ],
    'equations-droite': [
      {
        enonce: "Pourquoi une droite de l'espace a-t-elle besoin de deux équations cartésiennes ?",
        corrige: "Une seule équation du premier degré en $x$, $y$, $z$ décrit un plan. Une droite est l'intersection de deux plans : il faut donc deux équations à la fois.",
      },
      {
        enonce: "Pourquoi faut-il trouver le même paramètre pour les trois coordonnées quand on teste un point ?",
        corrige: "Le point doit être obtenu par une seule valeur du paramètre : $x$, $y$ et $z$ viennent ensemble de ce même $r$. Un $r$ différent pour chaque coordonnée correspondrait à trois points différents.",
      },
    ],
    'equations-plan': [
      {
        enonce: "Pourquoi faut-il trois points non alignés pour définir un plan ?",
        corrige: "Avec trois points alignés, $\\vec{AB}$ et $\\vec{AC}$ sont colinéaires : $r\\,\\vec{AB} + s\\,\\vec{AC}$ ne décrit qu'une droite. Une infinité de plans contiennent cette droite.",
      },
      {
        enonce: "Pourquoi un plan n'a-t-il qu'une seule équation cartésienne, alors que ses équations paramétriques sont trois ?",
        corrige: "Les trois équations paramétriques contiennent deux paramètres. En éliminant $r$ et $s$, il reste une seule relation entre $x$, $y$ et $z$.",
      },
    ],
    'traces-plan': [
      {
        enonce: "Pourquoi annule-t-on deux coordonnées pour trouver où un plan coupe un axe ?",
        corrige: "Sur l'axe $Ox$, les points ont une ordonnée et une cote nulles. En posant $y = z = 0$ dans l'équation, il ne reste que $x$ à calculer.",
      },
      {
        enonce: "Pourquoi le plan $4x + 3z - 12 = 0$ est-il parallèle à l'axe $Oy$ ?",
        corrige: "L'équation ne contient pas $y$ : si un point est dans le plan, on peut changer son ordonnée sans en sortir. Le plan contient donc toutes les droites parallèles à $Oy$ menées par ses points.",
      },
    ],
    'vecteur-normal': [
      {
        enonce: "Pourquoi un point $P$ est-il dans le plan exactement quand $\\vec{AP}$ est orthogonal au vecteur normal ?",
        corrige: "Le vecteur normal est orthogonal à tout vecteur du plan, donc à $\\vec{AP}$ quand $P$ est dans le plan. On écrit cette orthogonalité avec les composantes : $a(x - x_A) + b(y - y_A) + c(z - z_A) = 0$.",
      },
      {
        enonce: "Pourquoi $(a\\,;b\\,;c)$ est-il un vecteur normal au plan $ax + by + cz + d = 0$ ?",
        corrige: "Pour deux points $P$ et $Q$ du plan, on soustrait leurs deux égalités : $a(x_Q - x_P) + b(y_Q - y_P) + c(z_Q - z_P) = 0$. Tout vecteur $\\vec{PQ}$ du plan est donc orthogonal à $(a\\,;b\\,;c)$.",
      },
    ],
    'droites-orthogonales': [
      {
        enonce: "Pourquoi deux droites orthogonales ne sont-elles pas toujours perpendiculaires ?",
        corrige: "Dans l'espace, deux droites peuvent avoir des directions à angle droit sans se couper : ce sont alors des droites gauches. « Perpendiculaires » demande en plus un point commun.",
      },
    ],
    'parallelisme-orthogonalite': [
      {
        enonce: "Pourquoi deux plans sont-ils parallèles quand leurs coefficients $a$, $b$, $c$ sont proportionnels ?",
        corrige: "Ces coefficients forment un vecteur normal. Des vecteurs normaux colinéaires donnent la même direction perpendiculaire aux deux plans : les plans sont parallèles.",
      },
      {
        enonce: "Pourquoi une droite parallèle à un plan a-t-elle un vecteur directeur orthogonal au vecteur normal ?",
        corrige: "Un vecteur directeur de la droite est alors un vecteur du plan. Or le vecteur normal est orthogonal à tous les vecteurs du plan.",
      },
    ],
    'intersection-deux-plans': [
      {
        enonce: "Pourquoi le système de deux équations de plans non parallèles a-t-il une infinité de solutions ?",
        corrige: "Deux plans non parallèles se coupent suivant une droite. Chaque point de cette droite vérifie les deux équations : il y en a une infinité.",
      },
      {
        enonce: "Pourquoi l'équation en $r$ peut-elle devenir $0r = 14$ quand on cherche un point de percée ?",
        corrige: "Les termes en $r$ s'annulent quand le vecteur directeur de la droite est orthogonal au vecteur normal : la droite est parallèle au plan. Il reste une égalité fausse : aucun point commun.",
      },
    ],
    'trois-plans': [
      {
        enonce: "Pourquoi trois plans sécants deux à deux peuvent-ils n'avoir aucun point commun ?",
        corrige: "Leurs trois droites d'intersection peuvent être parallèles, comme le sol et les deux pans d'une tente. Aucun point n'est alors sur les trois plans à la fois.",
      },
    ],
    'methode-gauss': [
      {
        enonce: "Pourquoi la ligne qu'on remplace doit-elle être multipliée par un réel non nul ?",
        corrige: "Avec un multiple nul, l'équation remplacée disparaîtrait : le nouveau système aurait perdu une information et ne serait plus équivalent au premier.",
      },
      {
        enonce: "Pourquoi cherche-t-on une matrice échelonnée ?",
        corrige: "Le triangle de zéros en bas à gauche donne une dernière équation à une seule inconnue. On la résout, puis on remonte : chaque équation n'a plus qu'une inconnue nouvelle.",
      },
    ],
    'interpretation-solutions': [
      {
        enonce: "Pourquoi une ligne complète de zéros donne-t-elle une infinité de solutions ?",
        corrige: "L'équation $0 = 0$ est toujours vraie : il ne reste que deux équations pour trois inconnues. Une inconnue reste libre, et les solutions forment une droite.",
      },
      {
        enonce: "Pourquoi une ligne $(0\\ \\ 0\\ \\ 0 \\mid 3)$ rend-elle le système impossible ?",
        corrige: "Elle correspond à l'équation $0x + 0y + 0z = 3$, soit $0 = 3$ : aucun triplet ne la vérifie. Les trois plans n'ont aucun point commun.",
      },
    ],
    problemes: [
      {
        enonce: "Pourquoi faut-il vérifier la solution du système avant de répondre au problème ?",
        corrige: "Le système ne sait pas ce que représentent les inconnues. Un nombre de personnes doit être entier et positif : une valeur décimale ou négative signale souvent une erreur de traduction.",
      },
    ],
  },
  probabilite: {
    'experience-aleatoire': [
      {
        enonce: "Pourquoi lancer un dé est-il une expérience aléatoire ?",
        corrige: "On peut le relancer autant de fois qu'on veut dans les mêmes conditions. On connaît d'avance tous les résultats possibles, de 1 à 6. Mais on ne peut pas prévoir celui qui va sortir : c'est le hasard.",
      },
      {
        enonce: "Pourquoi « somme paire » et « somme impaire » sont-ils des événements contraires, au lancer de deux dés ?",
        corrige: "Toute somme est soit paire, soit impaire, jamais les deux. Les deux événements se partagent donc tous les résultats possibles, sans en avoir aucun en commun.",
      },
    ],
    'operations-evenements': [
      {
        enonce: "Pourquoi le roi de cœur fait-il partie de l'événement « tirer un cœur ou un roi » ?",
        corrige: "En mathématiques, « $A$ ou $B$ » est réalisé quand $A$ se réalise, ou $B$, ou les deux. Le roi de cœur réalise les deux à la fois.",
      },
      {
        enonce: "Pourquoi deux tirages sans remise ne sont-ils pas indépendants ?",
        corrige: "La première boule n'est pas remise : l'urne a changé. Les chances du second tirage dépendent donc du résultat du premier.",
      },
    ],
    'frequence-probabilite': [
      {
        enonce: "Pourquoi faut-il un très grand nombre d'essais pour estimer une probabilité par une fréquence ?",
        corrige: "Sur peu d'essais, la fréquence varie beaucoup d'une série à l'autre. Plus on répète l'expérience, plus elle se stabilise près d'une valeur : c'est cette valeur qu'on retient.",
      },
      {
        enonce: "Pourquoi la probabilité d'obtenir 6 avec un dé bien équilibré est-elle connue a priori ?",
        corrige: "Le dé est symétrique : aucune face n'est favorisée. Les 6 faces ont donc la même probabilité, $\\dfrac{1}{6}$, sans qu'il faille le lancer.",
      },
    ],
    proprietes: [
      {
        enonce: "Pourquoi retire-t-on $P(A \\cap B)$ dans la formule de $P(A \\cup B)$ ?",
        corrige: "Les résultats communs à $A$ et à $B$ sont comptés une fois dans $P(A)$ et une fois dans $P(B)$. On les retire une fois pour ne les compter qu'une seule fois.",
      },
      {
        enonce: "Pourquoi deux événements incompatibles, de probabilités non nulles, ne sont-ils jamais indépendants ?",
        corrige: "Incompatibles, ils ne se réalisent jamais ensemble : $P(A \\cap B) = 0$. Mais $P(A) \\times P(B)$ n'est pas nul. La loi du produit n'est donc pas vérifiée.",
      },
    ],
    equiprobabilite: [
      {
        enonce: "Pourquoi ne peut-on pas dire que la somme 2 a la probabilité $\\dfrac{1}{11}$ au lancer de deux dés ?",
        corrige: "Les 11 sommes ne sont pas équiprobables. La somme 2 n'arrive qu'avec $(1\\,;1)$, une fois sur 36 couples, alors que la somme 7 arrive 6 fois.",
      },
      {
        enonce: "Pourquoi compare-t-on des aires, et pas des rayons, pour un parachutiste qui se pose au hasard sur une cible ?",
        corrige: "La probabilité d'une zone est proportionnelle à son aire. Or l'aire d'un disque dépend du carré du rayon : doubler le rayon multiplie l'aire par 4.",
      },
    ],
    'arbre-pondere': [
      {
        enonce: "Pourquoi multiplie-t-on les probabilités le long d'un chemin d'un arbre ?",
        corrige: "Avec 5 boules numérotées et deux tirages avec remise, il y a $5 \\times 5 = 25$ couples équiprobables. Si 2 boules sont bleues et 3 orange, $2 \\times 3 = 6$ couples donnent « bleue puis orange » : $\\dfrac{6}{25} = \\dfrac{2}{5} \\cdot \\dfrac{3}{5}$.",
      },
      {
        enonce: "Pourquoi la somme des probabilités de tous les chemins d'un arbre vaut-elle 1 ?",
        corrige: "Chaque résultat possible correspond à un seul chemin, et deux chemins ne se réalisent jamais ensemble. Les chemins se partagent donc toute la catégorie d'épreuves, de probabilité 1.",
      },
    ],
    'venn-tableau': [
      {
        enonce: "Pourquoi commence-t-on par la partie commune pour remplir un diagramme de Venn ?",
        corrige: "Les effectifs de $A$ et de $B$ comprennent tous les deux la partie commune. Une fois celle-ci connue, on trouve « $A$ seulement » et « $B$ seulement » par soustraction.",
      },
      {
        enonce: "Pourquoi la probabilité de « ni $A$ ni $B$ » n'est-elle pas $1 - P(A) - P(B)$ ?",
        corrige: "« Ni $A$ ni $B$ » est le contraire de « $A$ ou $B$ ». Retirer $P(A)$ puis $P(B)$ retire deux fois la partie commune. Il faut calculer $1 - P(A \\cup B)$.",
      },
    ],
    'probabilite-conditionnelle': [
      {
        enonce: "Pourquoi la probabilité du roi de cœur passe-t-elle de $\\dfrac{1}{52}$ à $\\dfrac{1}{13}$ quand on sait que la carte est un cœur ?",
        corrige: "Savoir que la carte est un cœur limite les cas possibles aux 13 cœurs. Parmi eux, un seul est le roi de cœur.",
      },
      {
        enonce: "Pourquoi $P(\\text{garçon} \\,|\\, \\text{judo})$ et $P(\\text{judo} \\,|\\, \\text{garçon})$ sont-elles différentes ?",
        corrige: "Le numérateur est le même, les garçons qui font du judo. Mais on divise une fois par le nombre de judokas, une fois par le nombre de garçons.",
      },
    ],
  },
  'fonctions-exponentielles': {
    // Redécoupage du 17/12/2026 : questions des anciens « limites », « derivee » et « problemes » dans le point qui les traite (+ 2 questions).
    'lineaire-ou-exponentielle': [
      {
        enonce: "Qu'est-ce qui distingue vraiment une croissance linéaire d'une croissance exponentielle, au-delà de la simple forme de la courbe ?",
        corrige:
          "Dans un modèle linéaire, à chaque pas de temps égal, c'est une quantité fixe qui s'ajoute (toujours le même nombre). Dans un modèle exponentiel, c'est un facteur constant qui multiplie la quantité déjà atteinte — donc plus la quantité est grande, plus l'ajout réel l'est aussi. C'est cette différence entre additionner et multiplier qui explique pourquoi la croissance exponentielle finit toujours par l'emporter, même si elle démarre plus bas.",
      },
    ],
    'definir-exponentielle': [
      {
        enonce: "Pourquoi ne peut-on pas définir une fonction exponentielle avec une base négative, comme $(-8)^x$ ?",
        corrige:
          "Une même puissance aurait deux valeurs. Par exemple, 1/3 = 2/6, mais la racine cubique de −8 vaut −2, alors que la racine sixième de (−8)² = 64 vaut 2. On ne saurait pas quelle valeur donner à (−8)^(1/3). Avec une base strictement positive, ce problème disparaît : toutes les écritures d'un même exposant donnent la même valeur.",
      },
    ],
    'courbe-exponentielle': [
      {
        enonce: "Pourquoi toutes les courbes y = aˣ passent-elles par le même point (0 ; 1), et pourquoi ne coupent-elles jamais l'axe des abscisses ?",
        corrige:
          "Pour toute base a > 0, a⁰ = 1 : en x = 0, toutes les courbes passent donc par (0 ; 1). Une exponentielle est toujours strictement positive (aˣ · a⁻ˣ = 1, donc aˣ ne peut pas valoir 0) : la courbe reste au-dessus de l'axe des abscisses, qu'elle approche sans jamais le toucher (asymptote y = 0).",
      },
    ],
    'reconnaitre-exponentielle': [
      {
        enonce: "Pourquoi faut-il calculer un rapport entre deux valeurs consécutives (et non une différence) pour vérifier qu'un tableau de données correspond à un modèle exponentiel ?",
        corrige:
          "Un modèle exponentiel Q(t)=Q₀·aᵗ est caractérisé par le fait que chaque pas de temps égal multiplie la quantité par un même facteur — donc c'est le rapport entre deux valeurs consécutives qui reste constant, pas leur différence. Une différence constante caractérise au contraire un modèle linéaire, où une quantité fixe s'ajoute à chaque pas. Confondre les deux conduit à choisir le mauvais modèle dès le diagnostic.",
      },
    ],
    'deriver-exponentielle': [
      {
        enonce: "Pourquoi e est-elle la seule base pour laquelle (aˣ)' vaut exactement aˣ, sans aucun facteur devant ?",
        corrige:
          "La dérivée générale est (aˣ)' = ln(a)·aˣ, et ce facteur ln(a) est par définition la pente de la tangente à la courbe en (0;1). Chaque base a sa propre pente en ce point, et l'on admet que e, défini par la limite de (1 + 1/x)ˣ, est la base dont cette pente vaut 1 : ln(e) = 1. C'est la raison pour laquelle e est particulière parmi toutes les bases possibles.",
      },
      {
        enonce: "Pourquoi le seul signe de ln(a) suffit-il à savoir si aˣ est croissante ou décroissante, sans tracer aucun graphique ?",
        corrige:
          "La dérivée (aˣ)' = ln(a)·aˣ est un produit où aˣ est toujours strictement positif, quel que soit x. Le signe de la dérivée est donc exactement celui de ln(a). Comme ln(a) est négatif pour 0<a<1 et positif pour a>1, le calcul de dérivée redémontre algébriquement la monotonie déjà observée graphiquement, sans avoir besoin de visualiser quoi que ce soit.",
      },
    ],
    graphique: [
      {
        enonce: "Pourquoi la dérivée d'une fonction paire est-elle toujours impaire ?",
        corrige:
          "Une fonction paire est symétrique par rapport à l'axe y : sa courbe à droite de 0 est le reflet exact de sa courbe à gauche. Or réfléchir une courbe par rapport à un axe vertical inverse le signe de sa pente en chaque point symétrique — une pente positive à droite correspond à une pente négative au point miroir à gauche. C'est exactement ce que signifie f'(−x) = −f'(x), soit une dérivée impaire.",
      },
      {
        enonce: "En observant seulement le graphique de f' (sans connaître f), comment repérer un extremum de f, et pourquoi cette méthode fonctionne-t-elle ?",
        corrige:
          "Un extremum de f correspond à une tangente horizontale, donc à un endroit où f' s'annule et change de signe (passe de positif à négatif, ou l'inverse). C'est ce changement de signe, et non la seule annulation, qui garantit un vrai maximum ou minimum : si f' touche 0 sans changer de signe, ce n'est pas un extremum.",
      },
    ],
    'calcul-limites': [
      {
        enonce: "Pourquoi une croissance exponentielle finit-elle toujours par dépasser n'importe quelle croissance polynomiale, même si le polynôme semble beaucoup plus grand au départ ?",
        corrige:
          "Un polynôme progresse par un pas qui ralentit relativement : chaque unité ajoutée pèse de moins en moins par rapport à la valeur déjà atteinte. Une exponentielle progresse au contraire par un facteur multiplicatif constant, qui démultiplie sans cesse l'écart avec ce qu'elle valait avant. Même avec un retard initial énorme (un exposant 1000, par exemple), ce facteur continue de s'amplifier indéfiniment alors que le polynôme stagne relativement — tôt ou tard, l'exponentielle rattrape et dépasse n'importe quel polynôme.",
      },
    ],
    equations: [
      {
        enonce: "Pourquoi l'équivalence aˣ=aʸ ⟺ x=y est-elle fausse pour a=1, alors qu'elle est vraie pour toute autre base strictement positive ?",
        corrige:
          "Pour a=1, 1ˣ=1 pour tout x : la fonction est constante, donc la même image (toujours 1) est atteinte par une infinité d'antécédents — ce n'est plus du tout injectif. L'exclusion a≠1 dans la définition d'une exponentielle n'est donc pas arbitraire : c'est exactement la condition qui rend cette équivalence vraie.",
      },
      {
        enonce: "Pourquoi faut-il systématiquement rejeter une racine t≤0 lorsqu'on résout une équation exponentielle par la substitution t=aˣ ?",
        corrige:
          "t=aˣ représente une quantité toujours strictement positive, quelle que soit la base a>0 et quel que soit x réel (une exponentielle ne s'annule et ne devient jamais négative). Une racine t≤0 trouvée dans l'équation auxiliaire du second degré ne correspond donc à aucun x réel : c'est une solution de l'équation en t, mais qui ne redonne jamais une vraie solution de l'équation de départ.",
      },
    ],
    inequations: [
      {
        enonce: "Pourquoi le sens d'une inéquation exponentielle doit-il être inversé quand la base est comprise entre 0 et 1, alors qu'il reste inchangé pour une base supérieure à 1 ?",
        corrige:
          "Comparer deux images par une fonction, c'est appliquer cette fonction aux deux membres d'une inégalité — et seul le sens de variation de la fonction compte. Pour a>1, l'exponentielle est strictement croissante, donc elle conserve l'ordre ; pour 0<a<1, elle est strictement décroissante, donc elle l'inverse. Ce n'est pas une règle propre aux exponentielles : c'est le même réflexe qu'avec n'importe quelle fonction strictement monotone.",
      },
      {
        enonce: "Deux exponentielles de bases différentes comparées à la même constante avec le même symbole ≥ peuvent-elles donner des ensembles-solutions complètement opposés ? Pourquoi ?",
        corrige:
          "Oui, et ce n'est pas contradictoire. Le symbole ≥ reste identique dans les deux énoncés, mais comme les deux fonctions varient en sens opposé (l'une croissante, l'autre décroissante), l'endroit où chacune dépasse effectivement la constante se trouve d'un côté différent — l'ensemble-solution part du côté où la fonction est réellement supérieure à la constante, qui change selon le sens de variation.",
      },
    ],
    etude: [
      {
        enonce: "Pourquoi ne faut-il jamais confondre un extremum (repéré par un changement de signe de f') avec un point d'inflexion (repéré par un changement de signe de f'') ?",
        corrige:
          "Les deux notions répondent à des questions différentes. Un extremum, c'est l'endroit où f passe de croissante à décroissante ou l'inverse — une question sur la variation. Un point d'inflexion, c'est l'endroit où la courbure change — f passe de concave à convexe ou l'inverse — sans que f cesse forcément de croître ou décroître. Confondre les deux conduit à annoncer un extremum qui n'existe pas, ou à manquer un vrai point d'inflexion.",
      },
      {
        enonce: "Une fonction peut-elle avoir ses deux limites, en −∞ et en +∞, qui valent toutes les deux +∞ ? Pourquoi est-il important de vérifier chaque côté séparément ?",
        corrige:
          "Oui, rien ne l'empêche : chaque limite se calcule de façon totalement indépendante, en étudiant le comportement de la fonction tout à gauche puis tout à droite, souvent pour des raisons complètement différentes de chaque côté. Supposer qu'un résultat « se devine » par symétrie, sans refaire le raisonnement complet des deux côtés, est une erreur classique.",
      },
    ],
    'modeles-exponentiels': [
      {
        enonce: "Dans un modèle de saturation comme p(t)=1−e⁻ᵏᵗ, pourquoi la quantité s'approche-t-elle de son plafond sans jamais l'atteindre exactement ?",
        corrige:
          "Le terme e⁻ᵏᵗ ne s'annule jamais, quel que soit t — une exponentielle reste toujours strictement positive. Il se rapproche seulement de 0 d'aussi près que l'on veut à mesure que t grandit. Comme p(t)=1−e⁻ᵏᵗ, cela signifie que p(t) se rapproche de 1 sans jamais y arriver pile : le plafond est une asymptote, jamais une valeur atteinte.",
      },
    ],
  },
  'fonctions-logarithmes': {
    // Redécoupage du 16/12/2026 : questions des anciens « proprietes », « derivee » et « limites » dans le point qui les traite.
    'caracteristiques-graphiques': [
      {
        enonce: "Pourquoi logₐ(x) n'existe-t-il que pour x>0, quelle que soit la base a ?",
        corrige:
          "logₐ(x) demande : à quelle puissance faut-il élever a pour obtenir x ? Or une puissance d'un nombre a>0 ne peut jamais valoir 0 ni un nombre négatif, quel que soit l'exposant essayé — positif, négatif ou nul, le résultat reste toujours strictement positif. Il n'existe donc aucune réponse à donner si x≤0 : ce n'est pas une restriction arbitraire, c'est une conséquence directe de la question posée.",
      },
      {
        enonce: "En quoi expₐ et logₐ sont-elles vraiment réciproques l'une de l'autre, et qu'est-ce que cela implique sur leurs deux graphiques ?",
        corrige:
          "Être réciproques signifie que chacune défait exactement ce que l'autre fait : logₐ répond à la question inverse de celle que pose expₐ. Concrètement, si (r;s) est un point du graphique de expₐ, alors (s;r) — les deux coordonnées échangées — est un point du graphique de logₐ. Cela se traduit géométriquement par une symétrie des deux courbes par rapport à la droite y=x, quelle que soit la base.",
      },
    ],
    'changement-de-base': [
      {
        enonce: "Pourquoi toutes les fonctions logarithmes, quelle que soit leur base, sont-elles des multiples les unes des autres ?",
        corrige:
          "Le changement de base montre que logₐ(x) vaut toujours ln(x) multiplié par la constante 1/ln(a) — un résultat qui se généralise à deux bases quelconques, pas seulement avec e. Cette constante ne dépend pas de x : passer d'une base à une autre revient donc simplement à multiplier toutes les sorties par ce même nombre fixe, ce qui donne des courbes de même forme générale, seulement étirées verticalement les unes par rapport aux autres.",
      },
    ],
    equations: [
      {
        enonce: "Pourquoi faut-il, après avoir résolu une équation logarithmique, revérifier que la solution respecte la condition d'existence posée au départ ?",
        corrige:
          "Résoudre une équation logarithmique revient à « supprimer » les logarithmes en appliquant l'exponentielle de même base, une opération qui ne peut que redonner des valeurs compatibles avec la contrainte posée au moment où on l'applique. Mais le calcul algébrique qui suit (isoler l'inconnue dans une expression polynomiale, par exemple) peut faire apparaître des solutions qui ne respectent plus cette contrainte, parce qu'elle portait sur l'argument du logarithme, pas directement sur l'inconnue — le lien entre les deux peut se perdre en cours de résolution. La vérification finale rattache le résultat algébrique à la contrainte réelle du problème.",
      },
      {
        enonce: "Pourquoi, contrairement à la substitution t=eˣ, la substitution t=ln(x) ne demande-t-elle jamais de rejeter une racine t ?",
        corrige:
          "eˣ est contraint à rester strictement positif — une exponentielle ne peut jamais être négative ou nulle — donc une racine t≤0 trouvée dans l'équation auxiliaire doit être rejetée. ln(x), à l'inverse, peut prendre n'importe quelle valeur réelle : son image est ℝ tout entier. Toute valeur de t correspond donc bien à un x=eᵗ réel, lui-même toujours strictement positif. Les deux substitutions, miroirs l'une de l'autre, ont des contraintes opposées, exactement à cause de la réciprocité entre les deux fonctions.",
      },
    ],
    inequations: [
      {
        enonce: "Pourquoi la condition d'existence (le domaine) et l'ensemble-solution d'une inéquation logarithmique sont-ils deux choses différentes, qu'il ne faut jamais confondre ?",
        corrige:
          "Le domaine, c'est l'ensemble des valeurs où chaque logarithme de l'inéquation est défini — une condition purement technique, nécessaire avant même de poser la question. L'ensemble-solution, c'est l'ensemble des valeurs, parmi celles du domaine, où l'inégalité elle-même est vraie. Le domaine peut donc être strictement plus large que l'ensemble-solution. Déterminer le domaine en premier, puis résoudre l'inégalité à l'intérieur de ce domaine, est la seule façon de ne jamais mélanger les deux étapes.",
      },
      {
        enonce: "Comment expliquer que la même inégalité du second degré, obtenue à partir d'une même inéquation logarithmique mais écrite dans deux bases différentes, donne deux ensembles-solutions complètement différents ?",
        corrige:
          "Le sens dans lequel on peut « supprimer » les logarithmes dépend du sens de variation de la base : une base inférieure à 1 inverse le sens de l'inégalité, une base supérieure à 1 le conserve. On obtient donc, à partir de la même situation de départ, deux inégalités du second degré de sens opposés — ce qui ne donne évidemment pas la même partie du plan comme solution, même si c'est « la même » équation qui engendre les deux.",
      },
    ],
    'deriver-logarithmes': [
      {
        enonce: "Pourquoi la formule (ln(x))'=1/x ne fait-elle apparaître aucune constante multiplicative, alors que (logₐ(x))' en fait apparaître une pour toute autre base ?",
        corrige:
          "La formule générale fait intervenir le facteur 1/ln(a), qui vaut exactement 1 lorsque ln(a)=1 — ce qui n'arrive que pour a=e, par définition même du logarithme népérien. C'est le miroir exact du résultat des fonctions exponentielles, où (aˣ)'=ln(a)·aˣ devient (eˣ)'=eˣ sans facteur : dans les deux cas, e est la seule base pour laquelle le facteur multiplicatif disparaît, parce que ln et exp sont construites comme réciproques l'une de l'autre.",
      },
      {
        enonce: "Pourquoi le domaine de x↦ln(u(x)) n'est-il jamais simplement le domaine de u, mais toujours restreint à la condition u(x)>0 ?",
        corrige:
          "ln elle-même n'est définie que sur les réels strictement positifs. Composer ln avec u ne peut donc fonctionner que là où la sortie de u tombe dans le domaine de ln, c'est-à-dire là où u(x)>0 — pas seulement là où u(x) est elle-même définie. Un x peut très bien appartenir au domaine de u sans appartenir à celui de ln(u(x)), si cette valeur de u(x) est négative ou nulle.",
      },
      {
        enonce: "Pourquoi la dérivation logarithmique simplifie-t-elle souvent le calcul pour un produit compliqué ou un exposant variable, plutôt que de le complexifier ?",
        corrige:
          "Le logarithme transforme un produit en somme et une puissance en produit simple — donc une expression faite de produits, quotients et puissances devient, une fois passée par ln, une simple somme de termes, chacun bien plus facile à dériver séparément. Revenir ensuite à f'=f·(ln f)' ne coûte qu'une multiplication finale : le gain vient de cette transformation d'une structure-produit en structure-somme, pas d'un tour de calcul magique.",
      },
    ],
    'croissances-comparees': [
      {
        enonce: "Pourquoi dit-on que logₐ(x) diverge vers +∞ « extrêmement lentement », plutôt que simplement « vers l'infini » comme n'importe quelle autre fonction qui diverge ?",
        corrige:
          "La croissance comparée montre que logₐ(x) est dominé par n'importe quelle puissance xᵏ avec k>0, même un exposant minuscule comme 0,01 : le rapport logₐ(x)/xᵏ tend vers 0. Même la plus modeste des fonctions puissances finit donc par laisser le logarithme loin derrière elle, bien qu'il continue effectivement à diverger : il grandit sans fin, mais à un rythme incomparablement plus lent que toute autre fonction usuelle qui diverge aussi.",
      },
      {
        enonce: "Pourquoi l'expression « limite de ln(x) quand x tend vers −∞ » n'a-t-elle absolument aucun sens — ni +∞, ni −∞, ni 0 ?",
        corrige:
          "Une limite décrit le comportement d'une fonction à l'approche d'une valeur — mais ln n'est tout simplement pas définie pour les réels négatifs : il n'y a donc aucune valeur de la fonction à observer à l'approche de −∞. Ce n'est pas une limite « qui n'existe pas » au sens habituel (comme une oscillation sans convergence), c'est une question posée hors du domaine même de la fonction.",
      },
      {
        enonce: "En quoi le classement exponentielle > puissance > logarithme révèle-t-il une hiérarchie plus profonde entre ces trois familles de fonctions, au-delà d'un simple ordre à retenir ?",
        corrige:
          "Ce classement montre que la vitesse de croissance d'une fonction ne dépend pas de sa valeur à un instant donné (qui peut favoriser n'importe laquelle au départ), mais de la nature même de sa construction : une exponentielle s'amplifie par un facteur multiplicatif qui agit sur toute la valeur déjà atteinte, une puissance s'amplifie par un exposant fixe appliqué à x, et un logarithme compresse x en quelque chose de bien plus petit. C'est cette différence structurelle, et non les valeurs de départ, qui détermine qui domine qui en fin de course, peu importe à quel point la base ou le degré semblaient, a priori, favoriser l'un des deux camps.",
      },
    ],
    'exprimer-avec-exp': [
      {
        enonce: "Pourquoi une puissance dont la base tend vers 1 et l'exposant vers l'infini est-elle une forme indéterminée, alors que 1 élevé à n'importe quelle puissance vaut 1 ?",
        corrige:
          "Une base qui tend vers 1 n'est jamais égale à 1 : elle vaut un peu plus (ou un peu moins) que 1, et un exposant de plus en plus grand amplifie cet écart. Les deux effets se compensent plus ou moins selon leur vitesse : en écrivant $f(x)^{g(x)} = e^{g(x)\\ln f(x)}$, tout dépend de la limite L du produit $g(x)\\ln f(x)$, qui peut être nulle (limite 1), finie (limite $e^{L}$, par exemple $e$ pour $\\left(1+\\frac{1}{x}\\right)^{x}$), $+\\infty$ ou $-\\infty$ (limite 0).",
      },
    ],
    parametres: [
      {
        enonce: "Pourquoi un point lu en x=1 sur le graphique de f(x)=a+b·ln(x) donne-t-il directement a, sans qu'aucune information sur b n'intervienne ?",
        corrige:
          "ln(1)=0 pour toute base, donc le terme b·ln(x) s'annule exactement en x=1, quelle que soit la valeur de b. Le point (1;a) est donc un point « aveugle » à b : c'est précisément parce que ln(1)=0 supprime toute trace du second paramètre que ce point isole a aussi proprement.",
      },
      {
        enonce: "Pourquoi un point lu en x=e révèle-t-il, contrairement à un point en x=1, à la fois a et b ?",
        corrige:
          "ln(e)=1, et non 0 : le terme b·ln(e) ne s'annule donc plus, et f(e)=a+b·1=a+b. Les deux paramètres contribuent à cette valeur, alors qu'en x=1 seul a apparaissait. Confondre les deux points conduit à l'erreur classique de croire que f(e) vaut a tout seul, au lieu de la somme des deux.",
      },
    ],
    hyperboliques: [
      {
        enonce: "Pourquoi l'identité ch²(x)−sh²(x)=1 porte-t-elle un signe moins, alors que son analogue trigonométrique cos²+sin²=1 porte un signe plus ?",
        corrige:
          "ch et sh sont construites directement à partir de eˣ et e⁻ˣ. En les élevant au carré puis en les combinant, les termes croisés (qui valent toujours 1, puisque eˣ·e⁻ˣ=1) se recombinent de façon à ce que ce soit la différence des carrés, et non leur somme, qui donne une constante. Le nom « hyperbolique » vient de là : le point (ch(x);sh(x)) parcourt une branche d'hyperbole, alors que (cos θ;sin θ) parcourt un cercle — même structure de nom, mais une géométrie différente derrière.",
      },
      {
        enonce: "Pourquoi ch et sh échangent-elles leurs rôles par dérivation (sh'=ch, ch'=sh), sans qu'aucune des deux ne redevienne jamais elle-même, contrairement à eˣ ?",
        corrige:
          "ch et sh sont chacune une combinaison de eˣ et e⁻ˣ, et dériver e⁻ˣ fait apparaître un signe moins supplémentaire. Ce signe moins suffit à transformer une somme en différence (et réciproquement) au passage à la dérivée : dériver ch échange son signe interne et redonne sh, et inversement — un cycle de période 2, alors que eˣ seule, qui n'a pas ce signe à gérer, revient directement sur elle-même dès la première dérivation.",
      },
    ],
    graphique: [
      {
        enonce: "Pourquoi est-il incorrect de déduire la concavité d'une fonction logarithmique directement à partir du signe de f', sans calculer f'' ?",
        corrige:
          "Le signe de f' renseigne uniquement sur le sens de variation — la concavité dépend de la façon dont f' elle-même évolue (si f' est croissante, f est convexe ; si f' est décroissante, f est concave), une information que seul f'' capture. Une fonction peut très bien être croissante tout en étant concave, sa croissance ralentissant sans cesse — exactement le cas de ln elle-même — donc le signe de f' seul ne dit rien sur la courbure.",
      },
      {
        enonce: "Pourquoi une asymptote verticale de f en x→0⁺ s'accompagne-t-elle typiquement d'une dérivée f' qui, elle aussi, diverge au voisinage de ce même point ?",
        corrige:
          "Si f plonge ou grimpe de plus en plus vite à mesure que x se rapproche de 0, c'est que la pente de sa courbe devient elle-même de plus en plus grande en valeur absolue au même endroit : une divergence verticale de la fonction et une pente qui s'accentue sans limite sont les deux faces d'une même réalité géométrique.",
      },
    ],
    etude: [
      {
        enonce: "Pour une fonction comme f(x)=ln(x)/x, pourquoi faut-il vérifier séparément la restriction imposée par le logarithme et celle imposée par le dénominateur, même si elles coïncident ici par chance ?",
        corrige:
          "Chaque opération impose sa propre condition d'existence, indépendamment des autres : le logarithme exige x>0, le dénominateur exige x≠0. Le domaine final est l'intersection de toutes ces conditions, et ici elles se recouvrent par chance (x>0 implique déjà x≠0) — mais ce n'est pas systématique : une autre fonction pourrait avoir des restrictions qui s'excluent sur des zones distinctes, et ne vérifier qu'une seule condition mènerait alors à un domaine faux.",
      },
      {
        enonce: "Pourquoi l'ordre domaine, puis limites et asymptotes, puis dérivée, puis concavité n'est-il pas arbitraire, mais correspond à un enchaînement logique ?",
        corrige:
          "Chaque étape s'appuie sur celle qui la précède : impossible de calculer une limite sans savoir d'abord où la fonction est définie, la dérivée ne peut se calculer que sur ce même domaine, et la concavité suppose déjà d'avoir obtenu la dérivée. Suivre cet ordre n'est pas une convention de présentation, c'est la seule séquence où chaque calcul dispose déjà de tout ce dont il a besoin.",
      },
    ],
    problemes: [
      {
        enonce: "Pourquoi les échelles logarithmiques (pH, magnitude de Richter, décibels) transforment-elles un facteur multiplicatif en un simple écart additif ?",
        corrige:
          "Une échelle logarithmique s'écrit L=a·log(X)+b, et la propriété qui transforme un produit en somme dit exactement que multiplier X par un facteur k ajoute à L une quantité fixe, qui ne dépend pas de la valeur de départ. C'est cette propriété qui permet de représenter des écarts physiques énormes — des facteurs de 10, de 1000, d'un million — par de petits nombres bien lisibles.",
      },
      {
        enonce: "Dans le modèle de croissance logistique, pourquoi le point d'inflexion se situe-t-il exactement à la moitié de la capacité limite, et pas ailleurs ?",
        corrige:
          "La courbe logistique est symétrique par rapport à son point d'inflexion : avant ce point, la croissance accélère, la population étant encore petite par rapport à la place disponible ; après ce point, elle ralentit, la capacité limite commençant à freiner la progression. Ce basculement entre accélération et ralentissement se produit nécessairement à mi-chemin entre le départ et le plafond — c'est-à-dire exactement à la moitié de ce plafond.",
      },
    ],
  },
  'primitives-integrales': {
    'notion-primitive': [
      {
        enonce:
          "Pourquoi une fonction qui admet une primitive sur un intervalle en admet-elle alors une infinité, et jamais exactement une seule ?",
        corrige:
          "Si F est une primitive de f, alors pour tout C∈ℝ, F+C en est aussi une : la dérivée de F+C vaut toujours F'=f, quelle que soit la constante ajoutée. Dès qu'une primitive existe, on peut donc en construire une infinité en faisant varier C — il ne peut jamais y en avoir exactement une seule.",
      },
    ],
    'primitives-usuelles': [
      {
        enonce:
          "Pourquoi la primitive de 1/x s'écrit-elle ln|x| (avec une valeur absolue), alors que ce n'est jamais nécessaire pour la primitive de xⁿ ?",
        corrige:
          "1/x est définie aussi bien sur ]0;+∞[ que sur ]−∞;0[, deux domaines séparés par le point interdit x=0. Or ln(x) seul n'est défini que pour x>0 : il ne pourrait jamais servir de primitive sur la partie négative. La valeur absolue permet d'étendre la primitive aux deux domaines à la fois, un problème qui ne se pose pas pour la plupart des puissances xⁿ.",
      },
    ],
    'integration-parties': [
      {
        enonce:
          "Dans l'intégration par parties, pourquoi le choix de la partie à dériver (f) et de la partie à primitiver (g') change-t-il la difficulté du calcul, alors que la formule reste valable quel que soit ce choix ?",
        corrige:
          "La formule $\\int f \\cdot g' \\, dx = f \\cdot g - \\int f' \\cdot g \\, dx$ est une identité toujours vraie — mais elle ne fait qu'échanger le calcul de départ contre un autre, celui de $\\int f' \\cdot g$. Si f' est plus simple que f (par exemple x→1), la nouvelle intégrale devient plus simple ; si on dérive au contraire la partie qui se complique en dérivant, l'intégrale restante est pire qu'au départ, pas mieux.",
      },
    ],
    conditioninitiale: [
      {
        enonce:
          "Pourquoi une condition initiale F(x₀)=y₀ permet-elle d'isoler une primitive unique, alors que sans elle il en existe une infinité ?",
        corrige:
          "Les primitives d'une même fonction f sont des courbes empilées verticalement, toutes translatées les unes des autres par une constante C. Imposer que la courbe passe par le point précis (x₀;y₀) fixe exactement sa hauteur — donc une seule valeur de C — parmi toute cette famille de courbes parallèles.",
      },
      {
        enonce:
          "Pourquoi faut-il garder C symbolique dans la primitive générale avant d'utiliser la condition initiale, plutôt que de le fixer provisoirement à 0 ?",
        corrige:
          "Fixer C=0 reviendrait à choisir déjà, arbitrairement, une primitive particulière avant même de connaître la condition. L'équation F(x₀)+C=y₀ n'aurait alors plus de sens : C serait déjà « utilisé », et on ne pourrait plus résoudre pour trouver la vraie valeur de C qui fait réellement passer la courbe par (x₀;y₀).",
      },
    ],
    'integrale-definie': [
      {
        enonce:
          "Pourquoi une intégrale définie peut-elle être négative, alors qu'une aire géométrique ne l'est jamais ?",
        corrige:
          "L'intégrale définie est une somme SIGNÉE : son signe suit celui de f sur l'intervalle, elle mesure une accumulation orientée, pas une grandeur physique. Une aire, elle, est toujours positive ou nulle par construction géométrique. Les deux ne coïncident que lorsque f garde un signe constant sur tout l'intervalle.",
      },
    ],
    'approximation-numerique': [
      {
        enonce:
          "Pourquoi la méthode des trapèzes surestime-t-elle systématiquement $\\int_0^4 x^2 dx$, et qu'est-ce qui changerait sur une courbe de concavité opposée ?",
        corrige:
          "Chaque trapèze relie deux points de la courbe par une corde. Sur une fonction convexe (comme x², dont la concavité est tournée vers le haut), toute corde passe AU-DESSUS de la courbe, donc l'aire de chaque trapèze surestime l'aire réelle. Sur une courbe concave (tournée vers le bas), la corde passerait en dessous de la courbe, et l'approximation sous-estimerait au contraire la valeur exacte.",
      },
    ],
    'theoreme-fondamental': [
      {
        enonce:
          "Pourquoi le résultat de $\\int_a^b f(x)dx$ ne dépend-il jamais du choix de la primitive F utilisée pour le calculer ?",
        corrige:
          "Deux primitives quelconques de f ne différent que d'une constante C. En calculant G(b)-G(a) avec G=F+C au lieu de F(b)-F(a), le C s'ajoute aux deux termes puis s'annule exactement par la soustraction. Le choix de primitive n'a donc jamais d'incidence sur le nombre final obtenu.",
      },
    ],
    aires: [
      {
        enonce:
          "Pourquoi calculer directement $\\int_a^b f(x)dx$ sur tout l'intervalle donne-t-il une valeur trop petite dès que f change de signe, plutôt que la vraie aire ?",
        corrige:
          "Les parties où f est négative contribuent NÉGATIVEMENT à l'intégrale globale : elles se soustraient des parties positives au lieu de s'additionner en valeur absolue, comme l'exige une aire géométrique. Découper aux racines puis sommer la valeur absolue de chaque intégrale partielle est nécessaire pour retrouver la vraie aire, jamais une seule intégrale sur tout l'intervalle.",
      },
      {
        enonce:
          "Pour une région bordée par plus de deux courbes, pourquoi ne suffit-il pas de découper seulement aux racines de f, comme pour une aire signée classique ?",
        corrige:
          "Il faut repérer en plus les points où la courbe « majorante » change — là où deux des courbes bordantes se croisent — même si aucune des deux ne s'annule à cet endroit. Sans ce découpage supplémentaire, on utiliserait la mauvaise différence (f−g au lieu de g−f, ou l'inverse) sur une partie de l'intervalle, et le résultat serait faux.",
      },
    ],
    volumes: [
      {
        enonce:
          "Pourquoi la formule du volume par rondelles soustrait-elle les CARRÉS des deux rayons ($[f(x)]^2-[g(x)]^2$), et jamais le carré de leur différence ?",
        corrige:
          "Le volume de la rondelle est le volume du disque extérieur moins celui du disque intérieur creusé par g : chaque disque a pour aire π×(rayon)², donc on soustrait les deux aires πf² et πg². Un disque de rayon f−g, lui, ne correspond à aucune figure réelle de ce solide — élever la différence des rayons au carré n'a pas de sens géométrique ici.",
      },
      {
        enonce:
          "En quoi la formule $V=\\pi\\int_a^b [f(x)]^2 dx$ n'est-elle qu'un cas particulier du principe général $V=\\int_a^b S(t)dt$ ?",
        corrige:
          "Le principe général dit que le volume est la somme des aires de toutes les tranches fines qui composent le solide. Pour un solide de révolution, chaque tranche est précisément un disque, dont l'aire de section vaut $\\pi \\times (\\text{rayon})^2 = \\pi[f(x)]^2$ — appliquer le principe général à cette forme de tranche donne directement la formule des disques, qui n'est donc pas une règle indépendante.",
      },
    ],
    longueurarc: [
      {
        enonce:
          "Pourquoi la formule de longueur d'arc contient-elle toujours un « 1+ » sous la racine, même aux endroits où f'(x) est très petit ou nul ?",
        corrige:
          "Le « 1 » provient de dx lui-même, le côté horizontal du petit triangle rectangle utilisé pour approcher la courbe ; $[f'(x)]^2$ provient de dy, le côté vertical. Même si la courbe est localement horizontale (f'(x)=0 à cet endroit), il reste toujours au moins la longueur dx parcourue horizontalement — ce que le « 1 » garantit systématiquement.",
      },
      {
        enonce:
          "Pourquoi est-il utile de repérer si $1+[f'(x)]^2$ forme un carré parfait avant d'intégrer, plutôt que d'intégrer directement la racine telle quelle ?",
        corrige:
          "Quand l'expression sous la racine se simplifie en un carré parfait (comme pour ch(x), où $1+\\text{sh}^2(x)=\\text{ch}^2(x)$), la racine disparaît immédiatement et l'intégrale redevient simple à calculer. Sans cette vérification préalable, on risque de se lancer dans une intégrale sous une racine bien plus compliquée qu'elle ne devrait l'être.",
      },
    ],
    problemes: [
      {
        enonce:
          "Pourquoi faut-il utiliser une constante distincte à chaque étape d'intégration (accélération → vitesse, puis vitesse → position), plutôt qu'une seule constante commune aux deux ?",
        corrige:
          "Chaque primitive — v à partir de a, puis x à partir de v — est déterminée par sa PROPRE condition initiale, indépendante de l'autre (v(t₀) d'un côté, x(t₀) de l'autre). Réutiliser la même constante imposerait artificiellement un lien entre deux informations qui, en général, n'ont rien à voir l'une avec l'autre.",
      },
      {
        enonce:
          "En quoi un problème contextualisé (cinématique, économie...) diffère-t-il réellement, mathématiquement, d'un exercice « abstrait » de primitivation ou d'intégration ?",
        corrige:
          "Les techniques utilisées sont exactement les mêmes — calcul de primitive, condition initiale, théorème fondamental... Seule l'interprétation du résultat final change (une distance, un coût, un volume), jamais la méthode de calcul elle-même : identifier la bonne technique reste toujours la première étape, quel que soit l'habillage du problème.",
      },
    ],
  },
  'nombres-complexes': {
    // Redécoupage du 15/12/2026 : questions des anciens points 1 et 2 réparties par point.
    'ensemble-c': [
      {
        enonce:
          "Pourquoi $i^2=1$ serait-il absurde, au vu de la raison même pour laquelle $i$ a été introduit ?",
        corrige:
          "$i$ a été inventé précisément pour donner un sens à une racine carrée d'un nombre négatif, c'est-à-dire pour qu'il existe un nombre dont le carré soit négatif. Si $i^2$ valait 1, $i$ ne serait qu'une autre façon d'écrire 1 ou −1 (les racines carrées réelles de 1), et n'apporterait rien de nouveau — $i$ perdrait entièrement sa raison d'être.",
      },
      {
        enonce:
          "Pourquoi le conjugué de z n'est-il jamais la même chose que son opposé, malgré une apparente symétrie entre les deux notions ?",
        corrige:
          "Le conjugué ($a-bi$) ne change que le signe de la partie IMAGINAIRE, en laissant la partie réelle intacte ; l'opposé ($-a-bi$) change les DEUX signes à la fois. Les deux ne coïncident que dans le cas particulier où $a=0$, c'est-à-dire pour un nombre imaginaire pur.",
      },
    ],
    addition: [
      {
        enonce:
          "Pourquoi la distance AB entre deux points d'affixes zA et zB s'obtient-elle avec $|z_B-z_A|$, et jamais avec $|z_A+z_B|$ ?",
        corrige:
          "Le vecteur reliant A à B a pour affixe la différence $z_B-z_A$ (même principe qu'avec des coordonnées cartésiennes), et la distance AB est la longueur de ce vecteur, donc le module de cette différence. $|z_A+z_B|$ correspondrait à la longueur d'un tout autre vecteur, sans aucun lien avec le segment [AB].",
      },
    ],
    'inverse-quotient': [
      {
        enonce:
          "Pourquoi n'existe-t-il aucune relation d'ordre ($<$, $>$) cohérente entre deux nombres complexes quelconques, alors que ℝ en possède une ?",
        corrige:
          "ℂ contient ℝ comme sous-ensemble, mais y ajoute une direction supplémentaire — la partie imaginaire — sans équivalent « plus grand / plus petit » naturel. Comparer $i$ et 0, par exemple, n'a aucun sens compatible avec les opérations de ℂ, contrairement aux réels, où chaque nombre occupe une position bien définie sur une même droite.",
      },
    ],
    'racines-carrees': [
      {
        enonce:
          "Pourquoi un nombre complexe non nul a-t-il toujours exactement deux racines carrées, jamais une seule ni trois ?",
        corrige:
          "Si $z_0$ est une racine carrée de z (c'est-à-dire $z_0^2=z$), alors $(-z_0)^2=z_0^2=z$ aussi : $-z_0$ est automatiquement une racine carrée elle aussi, distincte de $z_0$ dès que $z\\ne0$. Le système à résoudre fixe par ailleurs $x^2$ et $y^2$ de façon unique, ce qui ne peut jamais produire plus de ces deux couples (x,y) opposés.",
      },
      {
        enonce:
          "Pourquoi la 3e équation du système de la racine carrée doit-elle s'écrire $x^2+y^2=\\sqrt{a^2+b^2}$ (avec la racine), et non $x^2+y^2=a^2+b^2$ ?",
        corrige:
          "Élever les deux premières équations au carré puis les additionner donne directement $(x^2+y^2)^2=a^2+b^2$ — c'est le CARRÉ de $x^2+y^2$ qui vaut $a^2+b^2$, pas $x^2+y^2$ lui-même. Il faut donc repasser par une racine carrée (réelle, car $x^2+y^2\\ge0$) pour isoler la bonne quantité.",
      },
    ],
    equationscomplexes: [
      {
        enonce:
          "Pourquoi une équation du second degré à coefficients réels et à discriminant négatif a-t-elle exactement deux solutions complexes, toujours conjuguées l'une de l'autre ?",
        corrige:
          "La mise sous forme canonique aboutit à une égalité du type $(z+b/2a)^2=\\Delta/4a^2$ avec $\\Delta<0$. En écrivant $\\Delta=i^2|\\Delta|$, le membre de droite devient un carré complexe parfait, dont les deux racines carrées sont opposées — ce qui donne deux solutions partageant la même partie réelle mais des parties imaginaires opposées, donc conjuguées.",
      },
      {
        enonce:
          "Pourquoi le changement de variable $u=z^2$ (et non $u=z$) permet-il de résoudre une équation bicarrée, et pourquoi une valeur négative de u n'est-elle jamais à rejeter dans ℂ ?",
        corrige:
          "Poser $u=z$ laisserait l'équation de degré 4 en u, sans aucune simplification ; poser $u=z^2$ la transforme en une équation du second degré, bien plus simple. Une fois u trouvé — même négatif — ses racines carrées existent toujours dans ℂ, rien à rejeter, contrairement à ℝ où la racine carrée d'un négatif n'existerait pas.",
      },
      {
        enonce:
          "Pourquoi la propriété « le conjugué d'une racine est aussi une racine » ne s'applique-t-elle jamais à un polynôme dont un coefficient est un complexe vraiment non réel ?",
        corrige:
          "La propriété découle du fait que conjuguer toute l'égalité polynomiale revient à conjuguer seulement la variable, puisque les coefficients RÉELS sont égaux à leur propre conjugué. Si un coefficient est vraiment complexe, cette étape échoue : rien ne garantit alors que le conjugué d'une racine soit aussi une racine.",
      },
    ],
    // Redécoupage du 15/12/2026 : questions de l'ancien point « formetrigonometrique ».
    'module-argument': [
      {
        enonce:
          "Pourquoi le module r dans $z=r(\\cos\\theta+i\\sin\\theta)$ est-il toujours positif ou nul, alors que l'argument θ peut prendre n'importe quelle valeur ?",
        corrige:
          "r=|z| est défini comme une distance à l'origine, et une distance n'est jamais négative. C'est l'angle θ, et lui seul, qui code dans quel quadrant se trouve le point — jamais besoin d'un r négatif pour représenter une position.",
      },
    ],
    'proprietes-trigo': [
      {
        enonce:
          "Pourquoi multiplier deux nombres complexes MULTIPLIE leurs modules mais ADDITIONNE leurs arguments, plutôt que l'inverse ?",
        corrige:
          "En développant le produit de deux formes trigonométriques, le module global sort naturellement en facteur multiplicatif ($r_1r_2$) devant l'expression trigonométrique obtenue, tandis que les formules d'addition de cosinus/sinus font apparaître la SOMME des deux angles à l'intérieur du cosinus et du sinus — deux rôles mathématiquement différents dans le développement, pas un choix arbitraire.",
      },
      {
        enonce:
          "Pourquoi le conjugué d'un nombre complexe a-t-il le même module que lui, mais un argument opposé ?",
        corrige:
          "$\\bar{z}$ correspond à une réflexion du point par rapport à l'axe réel : la distance à l'origine (le module) ne change pas, mais la réflexion inverse le sens de rotation, donc l'angle mesuré change de signe — exactement ce que confirme $\\cos(-\\theta)=\\cos\\theta$ et $\\sin(-\\theta)=-\\sin\\theta$.",
      },
    ],
    formulemoivre: [
      {
        enonce:
          "Pourquoi la formule de Moivre découle-t-elle directement de la formule d'Euler, sans qu'une démonstration par récurrence soit strictement nécessaire ?",
        corrige:
          "La formule d'Euler identifie $\\cos\\theta+i\\sin\\theta$ à $e^{i\\theta}$ ; élever cette égalité à la puissance n donne $e^{in\\theta}$ par une propriété usuelle des puissances (les exposants s'additionnent n fois), qu'on retraduit ensuite en forme trigonométrique via Euler appliquée à l'angle nθ. Toute la démonstration n'utilise alors que des propriétés déjà connues des puissances.",
      },
      {
        enonce:
          "En développant $(\\cos x+i\\sin x)^n$ par le binôme de Newton, pourquoi les termes à k PAIR donnent-ils systématiquement du cos(nx), et ceux à k IMPAIR du sin(nx) ?",
        corrige:
          "Chaque terme du développement contient un facteur $i^k$ ; par le cycle de période 4, $i^k$ est réel (±1) quand k est pair, et imaginaire pur (±i) quand k est impair. Comme $\\cos(nx)+i\\sin(nx)$ sépare déjà le résultat final en partie réelle et partie imaginaire, les termes réels (k pair) ne peuvent contribuer qu'à la partie cos(nx), et les termes imaginaires (k impair) qu'à la partie i·sin(nx).",
      },
    ],
    racinesniemes: [
      {
        enonce:
          "Pourquoi toutes les racines n-ièmes d'un même nombre complexe ont-elles le même module, et seulement des arguments différents ?",
        corrige:
          "La formule $z_k=r^{1/n}e^{i(\\theta+2k\\pi)/n}$ montre que le module $r^{1/n}$ ne dépend pas de k — seul le terme $(\\theta+2k\\pi)/n$, qui pilote l'argument, change avec k. Géométriquement, cela place toutes les racines sur un même cercle, régulièrement espacées.",
      },
      {
        enonce:
          "Pourquoi la somme des n racines n-ièmes de l'unité vaut-elle toujours 0, et pourquoi cette identité exige-t-elle $n\\ge2$ ?",
        corrige:
          "Géométriquement, l'isobarycentre de points régulièrement répartis sur un cercle est le centre de ce cercle, c'est-à-dire l'origine — leur somme, qui vaut n fois cet isobarycentre, est donc nulle. Pour n=1, il n'y a qu'une seule racine (1 elle-même), dont la somme vaut 1 et non 0 : la symétrie circulaire qui produit l'annulation suppose au moins deux points distincts sur le cercle.",
      },
      {
        enonce:
          "Pourquoi $i$ et $-i$ sont-ils des racines quatrièmes de l'unité, mais jamais des racines cubiques ?",
        corrige:
          "$i^4=1$ (cycle de période 4), donc i est bien une racine quatrième de 1 ; mais $i^3=-i\\ne1$, donc i n'est pas une racine cubique. Chaque racine n-ième de l'unité est spécifique à son exposant n — rien ne garantit qu'une racine valable pour un n donné le soit aussi pour un autre.",
      },
    ],
    transformationsplan: [
      {
        enonce:
          "Pourquoi multiplier par un nombre complexe de module 1 correspond-il géométriquement à une rotation, et jamais à un agrandissement ou une réduction ?",
        corrige:
          "Multiplier deux complexes multiplie leurs modules et additionne leurs arguments. Multiplier par un facteur de module exactement 1 laisse donc le module du nombre multiplié totalement inchangé (×1) : seul son argument est modifié par addition — exactement l'effet d'une rotation, qui conserve les distances au centre.",
      },
      {
        enonce:
          "Dans la formule de rotation $z'=e^{i\\theta}(z-z_0)+z_0$, pourquoi faut-il absolument utiliser $(z-z_0)$ et jamais $(z_0-z)$ ?",
        corrige:
          "$(z-z_0)$ est l'affixe du vecteur allant du centre Ω vers le point M — c'est ce vecteur précis qu'il faut faire tourner avant de le replacer depuis Ω. Utiliser $(z_0-z)$, le vecteur opposé, ajouterait en réalité π à l'angle de rotation effectivement appliqué, donnant un résultat différent de celui voulu.",
      },
      {
        enonce:
          "Pourquoi le centre d'une transformation $z'=az+b$ (avec $a\\ne1$) est-il l'unique point fixe de cette transformation, et que se passe-t-il quand $a=1$ ?",
        corrige:
          "Le centre est par définition le seul point que la transformation envoie sur lui-même : il doit donc vérifier $z_0=az_0+b$, équation résoluble en $z_0=b/(1-a)$ puisque $a\\ne1$. Si $a=1$, cette équation devient $0=b$ : une translation non nulle n'a alors jamais de point fixe, ce qui correspond bien à l'intuition géométrique d'un glissement sans centre.",
      },
    ],
    trianglescomplexes: [
      {
        enonce:
          "Pourquoi un rapport d'affixes RÉEL signale-t-il un alignement ou une colinéarité, tandis qu'un rapport IMAGINAIRE PUR signale une orthogonalité ?",
        corrige:
          "Un rapport réel entre deux affixes de vecteurs correspond à un argument de 0 ou π entre eux : ils pointent dans la même direction ou la direction opposée, donc ils sont parallèles. Un rapport imaginaire pur correspond à un argument de ±π/2 : les deux vecteurs sont alors perpendiculaires.",
      },
      {
        enonce:
          "Pourquoi la condition d'isocèle en A s'écrit-elle avec l'égalité des MODULES $|z_B-z_A|=|z_C-z_A|$, plutôt que l'égalité directe des complexes $z_B-z_A=z_C-z_A$ ?",
        corrige:
          "L'égalité directe des complexes forcerait $z_B=z_C$, c'est-à-dire que B et C seraient le même point — ce qui n'a rien à voir avec un triangle isocèle. Seules les LONGUEURS (les modules) doivent être égales, pas les vecteurs eux-mêmes, qui peuvent avoir des directions complètement différentes.",
      },
    ],
    problemesavances: [
      {
        enonce:
          "Pourquoi la condition pour que $z^n$ soit réel (mod π) est-elle moins restrictive que celle pour que $z^n$ soit réel POSITIF (mod 2π) ?",
        corrige:
          "Un nombre réel peut être positif OU négatif, ce qui correspond respectivement à un argument multiple de 2π ou égal à π modulo 2π — deux cas regroupés en une seule condition modulo π, deux fois plus large. Exiger « réel positif » élimine le cas négatif et resserre donc la condition à modulo 2π seulement.",
      },
      {
        enonce:
          "Pourquoi la condition $arg(z-a)\\equiv\\theta_0 \\pmod{2\\pi}$ décrit-elle seulement une demi-droite, alors que la même condition mod π décrit une droite complète ?",
        corrige:
          "Modulo 2π ne retient qu'une seule direction précise, un seul des deux rayons opposés partant de A. Modulo π regroupe cette direction ET son opposée — $\\theta_0$ et $\\theta_0+\\pi$ désignent le même résidu modulo π — ce qui réunit les deux demi-droites en une droite entière.",
      },
      {
        enonce:
          "Pourquoi la transformation $z'=(z-a)/(1-\\bar{a}z)$ envoie-t-elle le cercle unité sur lui-même, et pas sur un cercle différent ?",
        corrige:
          "Pour tout point z du cercle unité ($|z|=1$), on peut montrer que $|1-\\bar{a}z|$ est exactement égal à $|z-a|$. Le dénominateur du module de z' est donc toujours identique à son numérateur, ce qui donne systématiquement $|z'|=1$, quel que soit le point de départ choisi sur le cercle.",
      },
    ],
  },
  'probabilites': {
    equiprobabilite: [
      {
        enonce: "Pourquoi la formule « nombre de cas favorables / nombre de cas possibles » exige-t-elle de vérifier d'abord que les résultats sont équiprobables ?",
        corrige:
          "Cette formule compte des cas, pas des probabilités : elle ne donne la bonne proportion que si chaque résultat possible a exactement la même chance de se produire. Au lancer de 2 dés, $\\Omega=\\{2,3,\\ldots,12\\}$ compte 11 sommes possibles, mais elles ne sont pas équiprobables — un total de 2 ne s'obtient que par (1;1), un total de 9 par 4 couples différents. Appliquer « favorables/possibles » sans vérifier donnerait 1/11 dans les deux cas, alors que $P$(total=9) est en réalité bien plus grande que $P$(total=2).",
      },
    ],
    'arbre-pondere': [
      {
        enonce: "Pourquoi le fait de tirer avec ou sans remise change-t-il la probabilité du second tirage, alors que la formule du premier tirage reste identique dans les deux cas ?",
        corrige:
          "Avec remise, l'urne retrouve sa composition initiale avant le second tirage : les deux tirages sont indépendants, la probabilité ne change jamais d'un tirage à l'autre. Sans remise, la boule tirée en premier disparaît réellement de l'urne : le nombre total de boules et la composition changent, donc la probabilité au second tirage se lit sur une urne différente. C'est pourquoi, dans une urne à 5 rouges et 3 bleues, $P$(rouge au 2e tirage sachant rouge au 1er) vaut $4/7$ sans remise, mais resterait $5/8$ avec remise.",
      },
      {
        enonce: "Pourquoi calcule-t-on la probabilité d'un chemin de l'arbre par un produit, mais celle d'un événement (plusieurs chemins) par une somme ?",
        corrige:
          "Un chemin décrit une succession d'étapes qui doivent TOUTES se produire l'une après l'autre : c'est un « et », qui se traduit par une multiplication des probabilités des branches traversées. Un événement, lui, est souvent réalisé par plusieurs chemins distincts et incompatibles entre eux (un seul se produit à la fois) : c'est un « ou » entre cas qui ne se recouvrent jamais, qui se traduit par une addition. C'est pourquoi « exactement une rouge » s'obtient en additionnant $P(RB)$ et $P(BR)$, deux chemins chacun calculés par un produit.",
      },
    ],
    independance: [
      {
        enonce: "Deux événements incompatibles (qui ne peuvent jamais se produire ensemble) sont-ils automatiquement indépendants ? Justifie.",
        corrige:
          "Non — ce sont deux notions totalement distinctes. Si $A$ et $B$ sont incompatibles, $P(A\\cap B)=0$ ; mais s'ils ont chacun une probabilité non nulle, $P(A)\\times P(B)>0$. L'égalité $P(A\\cap B)=P(A)\\times P(B)$, qui définit l'indépendance, échoue donc toujours dans ce cas : deux événements incompatibles de probabilités non nulles ne sont jamais indépendants.",
      },
    ],
    'probabilites-totales-bayes': [
      {
        enonce: "Pourquoi le théorème de Bayes est-il nécessaire dès qu'on connaît $P(B|A)$ mais qu'on cherche $P(A|B)$, plutôt que d'utiliser directement $P(B|A)$ comme approximation ?",
        corrige:
          "$P(A|B)$ et $P(B|A)$ sont deux probabilités conditionnelles différentes, calculées avec des dénominateurs différents — rien ne garantit qu'elles soient proches. Dans l'exemple du test médical, $P(T^+|malade)=0,9$ (un test fiable) alors que $P(malade|T^+)=1/3$ seulement : la rareté de la maladie ($P(malade)=0,1$) fait qu'un résultat positif reste le plus souvent un faux positif. Bayes est le seul moyen de « retourner » rigoureusement le conditionnement, en passant par $P(A\\cap B)$ commun aux deux écritures.",
      },
      {
        enonce: "Pourquoi une partition de l'univers doit-elle couvrir $\\Omega$ tout entier pour que la loi des probabilités totales s'applique correctement ?",
        corrige:
          "La loi des probabilités totales reconstitue $P(A)$ en additionnant la part de $A$ dans chaque morceau de la partition — si un morceau de l'univers est oublié, la part de $A$ qui s'y trouve n'est comptée nulle part, et la somme obtenue est trop petite, sans aucun signal d'erreur visible (le résultat reste un nombre parfaitement plausible entre 0 et 1). C'est pourquoi la définition exige les deux conditions à la fois : les morceaux doivent être deux à deux incompatibles ET leur union doit recouvrir tout $\\Omega$, pas seulement avoir une probabilité non nulle chacun.",
      },
    ],
    probabilitesproblemes: [
      {
        enonce: "Pourquoi ne peut-on pas calculer $P(X=k)$ en multipliant simplement $p^k(1-p)^{n-k}$, sans rien d'autre ?",
        corrige:
          "$p^k(1-p)^{n-k}$ n'est que la probabilité d'UN seul chemin de l'arbre, celui où les $k$ succès occupent des positions précises. Comme toutes les positions possibles des $k$ succès parmi les $n$ épreuves ont cette même probabilité, il faut les compter toutes et multiplier par ce nombre pour obtenir la probabilité de l'événement « exactement $k$ succès ». Avec $n=5$, $p=0,3$, $k=2$, oublier les 10 positions possibles et n'en garder qu'une donne $0,03087$ au lieu de $0,3087$ — un résultat 10 fois trop petit.",
      },
      {
        enonce: "Pourquoi $P$(au moins un succès) se calcule-t-il toujours par le complémentaire, et jamais en additionnant les probabilités de chaque tir ?",
        corrige:
          "Additionner les probabilités de succès de chaque tir ($n\\times p$) compte en réalité plusieurs fois les cas où plusieurs succès se produisent à la fois, et peut même dépasser 1 — une probabilité ne peut jamais dépasser 1, donc cette méthode est nécessairement fausse. Le complémentaire évite ce problème : « au moins un succès » et « aucun succès » sont deux événements contraires qui se partagent exactement toute la probabilité, donc $P(\\text{au moins 1})=1-P(X=0)=1-(1-p)^n$, une formule valable pour toute valeur de $p$ entre 0 et 1.",
      },
    ],
  },
  'analyse-combinatoire': {
    // Redécoupage du 16/12/2026 : chaque question suit le point où se trouve sa notion.
    'permutations-repetition': [
      {
        enonce: "Dans une répartition multinomiale, pourquoi chaque étape doit-elle puiser dans le nombre de personnes RESTANTES, et jamais répéter le total de départ ?",
        corrige:
          "Si chaque étape choisissait à nouveau parmi les $n$ personnes d'origine, une même personne pourrait être comptée dans plusieurs groupes différents à la fois — ce qui n'a aucun sens pour une répartition où chacun appartient à un seul groupe. En puisant dans le nombre restant après les choix précédents ($C_n^{n_1}\\times C_{n-n_1}^{n_2}\\times\\ldots$), chaque personne n'est affectée qu'une seule fois. Avec 10 personnes en groupes de 5, 3 et 2, $C_{10}^5\\times C_{10}^3\\times C_{10}^2$ compterait ainsi beaucoup trop de répartitions, contrairement à $C_{10}^5\\times C_5^3\\times C_2^2=2520$.",
      },
    ],
    'combinaisons-simples': [
      {
        enonce: "Pourquoi $C_n^p$ s'obtient-il en divisant $A_n^p$ par $p!$, et pas par un autre nombre ?",
        corrige:
          "Choisir $p$ éléments puis les ordonner revient exactement à les arranger directement : chaque groupe non ordonné de $p$ éléments se décline en $p!$ ordres différents, tous comptés séparément par $A_n^p$. Diviser par $p!$ retire précisément ces réordonnancements internes d'un même groupe, qui ne produisent plus de résultat distinct une fois l'ordre ignoré — d'où $C_n^p=\\dfrac{A_n^p}{p!}$, une division et non une soustraction.",
      },
    ],
    'choisir-groupement': [
      {
        enonce: "Qu'est-ce qui distingue un arrangement d'une combinaison ? Quelle question faut-il toujours se poser en premier ?",
        corrige:
          "La question à se poser est : permuter les éléments choisis change-t-il le résultat ? Si oui (un podium, un mot de passe), c'est un arrangement $A_n^p$ : l'ordre fait partie du résultat. Si non (un comité, une main de cartes), c'est une combinaison $C_n^p$ : seul l'ensemble choisi compte, peu importe l'ordre dans lequel on l'a composé. « Choisir 3 parmi 8 » peut ainsi donner 336 résultats différents (arrangement) ou seulement 56 (combinaison), selon cette seule question.",
      },
    ],
    'denombrements-combines': [
      {
        enonce: "Pourquoi un « ET » entre deux choix indépendants se traduit-il par une multiplication, et un « OU » exclusif par une addition ?",
        corrige:
          "Un « ET » signifie que les deux choix doivent se réaliser ensemble, en se combinant librement l'un avec l'autre : chaque option du premier choix rencontre chaque option du second, exactement le principe multiplicatif — 2 personnes parmi 8 hommes ET 2 parmi 6 femmes donne $C_8^2 \\times C_6^2$. Un « OU » exclusif signifie au contraire que les deux cas ne se recouvrent jamais (jamais un mélange) : ils forment deux groupes disjoints de possibilités qui s'ajoutent simplement l'une à l'autre, sans qu'aucune possibilité ne soit comptée dans les deux à la fois.",
      },
    ],
    'triangle-de-pascal': [
      {
        enonce: "Pourquoi la somme de tous les coefficients d'une ligne du triangle de Pascal vaut-elle toujours $2^n$ ?",
        corrige:
          "En posant $a=b=1$ dans la formule du binôme, chaque terme $C_n^k\\times a^{n-k}\\times b^k$ devient simplement $C_n^k$ (puisque 1 à toute puissance vaut 1), donc $(1+1)^n=\\sum_{k=0}^n C_n^k$. Le membre de gauche vaut $2^n$, ce qui montre que la somme des coefficients d'une ligne — c'est-à-dire des nombres du triangle de Pascal — est exactement $2^n$, sans qu'il s'agisse d'une coïncidence numérique observée sur le triangle.",
      },
    ],
    'binome-newton': [
      {
        enonce: "Pourquoi $(a-b)^n \\neq a^n - b^n$ en général ?",
        corrige:
          "Élever une somme ou une différence à la puissance $n$ ne se distribue jamais terme à terme sur chaque élément pris isolément — il faut développer le produit complet des $n$ facteurs $(a+b)$, ce qui fait apparaître TOUS les produits croisés $a^{n-k}b^k$, pas seulement les deux termes extrêmes $a^n$ et $b^n$. Le binôme de Newton donne la somme exacte de ces $n+1$ termes ; en isoler seulement deux revient à ignorer tous les termes intermédiaires, qui ne sont nuls que dans des cas très particuliers.",
      },
    ],
    denombrementproblemes: [
      {
        enonce: "Pourquoi, parmi les mains de poker, une catégorie qui impose plus de contraintes précises (comme un carré) contient-elle toujours moins de mains qu'une catégorie moins contrainte (comme une paire) ?",
        corrige:
          "Chaque contrainte supplémentaire (fixer 4 cartes de même hauteur pour un carré, par exemple) réduit la liberté laissée pour composer le reste de la main : moins de cartes restent à choisir librement, donc moins de mains différentes peuvent en résulter. C'est pourquoi 224 mains « carré » (très contraintes) sont bien moins nombreuses que les 107 520 mains « paire » (contrainte plus légère) — le nombre de mains total $C_{32}^5=201\\,376$ reste la seule limite commune aux deux.",
      },
      {
        enonce: "Avec trois dés, les sommes 9 et 10 s'écrivent chacune de 6 façons sans tenir compte de l'ordre. Pourquoi le problème des trois dés de Galilée se résout-il en comptant les triplets ordonnés plutôt que ces décompositions ?",
        corrige:
          "Les 6 partitions de la somme 9 et les 6 partitions de la somme 10 donnent une fausse impression d'égalité, car elles ne sont pas équiprobables : elles ne représentent pas le même nombre de façons réelles d'obtenir chaque somme avec 3 dés distincts : une partition aux 3 valeurs différentes correspond à $3!=6$ lancers ordonnés possibles, une partition avec une paire de valeurs identiques n'en correspond qu'à 3, et une partition aux 3 valeurs identiques qu'à 1 seul. En comptant ces arrangements ordonnés, la somme 9 totalise 25 triplets contre 27 pour la somme 10 — un écart invisible tant qu'on ne compte que les partitions.",
      },
    ],
    probabilitehypergeometrique: [
      {
        enonce: "Pourquoi le dénominateur de la formule hypergéométrique est-il toujours $C_N^n$, et jamais $C_N^k$ ?",
        corrige:
          "Le dénominateur d'une probabilité doit toujours représenter le nombre TOTAL de résultats possibles de l'expérience — ici, tous les tirages possibles de $n$ éléments parmi les $N$ de la population, quelle que soit leur composition en succès/échecs. $C_N^k$ ne compterait qu'une sous-partie arbitraire liée à $k$, sans rapport avec le nombre réel de tirages de taille $n$ : c'est précisément pourquoi remplacer $C_N^n$ par $C_N^k$ au dénominateur est le piège le plus fréquent de cette formule.",
      },
      {
        enonce: "Quelle différence y a-t-il entre la probabilité d'une séquence précise et celle de la composition correspondante, dans un tirage sans remise ?",
        corrige:
          "Une séquence précise fixe l'ORDRE exact d'apparition (par exemple rouge puis rouge puis bleue) : sa probabilité est un simple produit de fractions décroissantes, position par position. Une composition (par exemple « 2 rouges et 1 bleue », ordre libre) regroupe TOUTES les séquences qui y mènent — ici 3 séquences équiprobables — et sa probabilité est donc la somme de leurs probabilités individuelles, toujours plus grande que celle d'une seule séquence. C'est cette seconde probabilité, celle de la composition, que calcule directement la formule hypergéométrique.",
      },
      {
        enonce: "Pourquoi la probabilité d'une séquence exacte de $p$ éléments distincts tirés sans remise parmi $n$ se calcule-t-elle par un produit de fractions qui changent à chaque étape, et non par $\\dfrac{1}{n^p}$ comme pour un tirage avec remise ?",
        corrige:
          "Sans remise, chaque élément tiré disparaît réellement du reste : il y a un élément de moins à chaque étape suivante ($n$, puis $n-1$, puis $n-2$…), donc la probabilité de tirer exactement l'élément attendu vaut $\\dfrac{1}{n}$, puis $\\dfrac{1}{n-1}$, puis $\\dfrac{1}{n-2}$… — alors qu'avec remise, le nombre d'éléments disponibles reste $n$, d'où la probabilité constante $\\dfrac{1}{n}$ et le produit $\\dfrac{1}{n^p}$. Sans remise, le produit vaut $\\dfrac{1}{A_n^p}$ : une seule des $A_n^p$ séquences ordonnées possibles convient.",
      },
    ],
    binomialesequence: [
      {
        enonce: "Pourquoi le coefficient binomial $C_n^k$ n'est-il jamais optionnel dans la formule $P(X=k)=C_n^kp^k(1-p)^{n-k}$ dès que $0<k<n$ ?",
        corrige:
          "$p^k(1-p)^{n-k}$ ne donne que la probabilité d'UNE seule façon précise d'obtenir ces $k$ succès parmi les $n$ épreuves ; mais ces $k$ succès peuvent occuper $C_n^k$ positions différentes parmi les $n$ épreuves, toutes aussi probables les unes que les autres. Oublier ce facteur revient à ne compter qu'une seule de ces positions : avec $n=6$, $p=0{,}4$, $k=2$, cela donnerait un résultat 15 fois trop petit, exactement $C_6^2=15$.",
      },
      {
        enonce: "Pourquoi le nombre de chemins de l'arbre qui comptent exactement $k$ succès en $n$ épreuves vaut-il $C_n^k$ ?",
        corrige:
          "Un chemin est une suite de $n$ résultats, succès ou échec. Un chemin à $k$ succès est entièrement déterminé par les $k$ rangs, parmi les $n$ épreuves, où se trouvent les succès : choisir ces rangs, c'est choisir $k$ éléments parmi $n$ sans ordre (l'ordre dans lequel on énumère les rangs ne change pas le chemin). Il y a donc $C_n^k$ tels chemins — c'est le nombre $N_k$ que l'on compte un par un sur l'arbre, en probabilités.",
      },
    ],
  },
  'variables-aleatoires': {
    'loi-et-repartition': [
      {
        enonce:
          "« Au moins $k$ » et « au plus $k$ » ne sont presque jamais des événements contraires. Pourquoi, et quel est le véritable contraire de « au moins $k$ » ?",
        corrige:
          "Deux événements sont contraires seulement s'ils ne partagent aucune valeur ET couvrent ensemble toutes les valeurs possibles. « Au moins $k$ » et « au plus $k$ » partagent toujours la valeur $X=k$ elle-même — ils ne sont donc jamais disjoints, même si leurs probabilités semblent parfois s'additionner à 1. Le vrai contraire de « au moins $k$ » est « au plus $k-1$ », qui exclut cette fois complètement la valeur frontière.",
      },
    ],
    'esperance-ecart-type': [
      {
        enonce:
          "Pourquoi l'espérance $E(X)$ ne tombe-t-elle presque jamais sur une des valeurs que $X$ peut réellement prendre ?",
        corrige:
          "$E(X)$ est une moyenne **pondérée** par les probabilités, pas une des valeurs observables de $X$ : rien ne garantit qu'elle coïncide avec l'une d'elles. Un dé équilibré donne $E(X)=3{,}5$, qu'aucune face ne porte ; une loi plus penchée vers certaines valeurs donne une espérance qui se rapproche de celles-ci sans forcément tomber pile dessus — exactement comme un centre de gravité, qui n'a pas besoin de coïncider avec un point matériel précis du système.",
      },
      {
        enonce:
          "Deux jeux peuvent avoir exactement la même espérance sans être aussi risqués l'un que l'autre. Qu'est-ce qui les distingue alors, et quelle grandeur le mesure ?",
        corrige:
          "L'espérance ne renseigne que sur le résultat moyen à long terme, jamais sur la dispersion des résultats individuels autour de cette moyenne. Deux jeux équitables (espérance nulle) peuvent avoir des gains très différents en valeur absolue — ±1 € pour l'un, ±100 € pour l'autre — sans que l'espérance s'en aperçoive. C'est l'écart-type $\\sigma(X)$ qui mesure cette dispersion : plus il est grand, plus les résultats individuels s'éloignent typiquement de la moyenne, donc plus le jeu est risqué.",
      },
    ],
    'bernoulli-binomiale': [
      {
        enonce:
          "Pourquoi le coefficient $C_n^k$ est-il indispensable dans la formule de la loi binomiale, alors que $p^k(1-p)^{n-k}$ donne déjà une probabilité ?",
        corrige:
          "$p^k(1-p)^{n-k}$ ne calcule la probabilité que d'UN seul ordre précis d'apparition des $k$ succès parmi les $n$ épreuves. Mais l'événement « $k$ succès » regroupe toutes les façons de répartir ces $k$ succès parmi les $n$ épreuves, et chacune de ces répartitions a exactement la même probabilité $p^k(1-p)^{n-k}$. $C_n^k$ compte précisément ce nombre de répartitions possibles ; l'oublier revient à ne compter qu'un seul chemin parmi les $C_n^k$ qui mènent au même résultat.",
      },
      {
        enonce:
          "Le contraire de « au moins 1 succès » est « aucun succès », jamais « tous des succès ». Pourquoi cette dernière réponse, qui semble plausible, est-elle fausse ?",
        corrige:
          "Le contraire d'un événement doit couvrir, avec lui, absolument tous les cas possibles, sans rien oublier. « Au moins 1 succès » couvre $X=1,2,\\ldots,n$ ; son seul complément possible est donc $X=0$, qui couvre tout le reste. « Tous des succès » ($X=n$) n'est qu'UN cas parmi les $X\\geq1$ déjà couverts par l'événement de départ — ce n'est donc pas son contraire, mais un cas particulier qui lui appartient déjà.",
      },
    ],
    variablecontinue: [
      {
        enonce:
          "Pourquoi la probabilité qu'une variable continue prenne EXACTEMENT une valeur donnée est-elle toujours nulle, alors que ce n'est pas le cas pour une variable discrète ?",
        corrige:
          "Une variable continue peut prendre une infinité de valeurs sur un intervalle. Si chacune avait une probabilité strictement positive, même infime, la somme de ces probabilités sur tout l'intervalle serait infinie — ce qui contredirait le fait que la probabilité totale vaut 1. La probabilité ne peut donc être attribuée qu'à des intervalles (une aire sous la courbe de densité), jamais à un point isolé ; une variable discrète, elle, n'a qu'un nombre fini ou dénombrable de valeurs, donc chacune peut recevoir une part finie de probabilité sans ce problème.",
      },
      {
        enonce:
          "Pourquoi peut-on écrire indifféremment $P(a<X<b)$ ou $P(a\\leq X\\leq b)$ pour une variable continue, alors que la distinction strict/large compte en discret ?",
        corrige:
          "Puisque $P(X=a)=0$ et $P(X=b)=0$ pour une variable continue, ajouter ou retirer les bornes $a$ et $b$ de l'intervalle ne change rien à l'aire sous la courbe de densité — ces deux valeurs isolées ne pèsent rien. En discret, au contraire, $X=k$ a une vraie probabilité non nulle : inclure ou exclure une borne change réellement le résultat, c'est précisément pourquoi « au moins $k$ » et « au plus $k$ » se recouvrent en $X=k$.",
      },
    ],
    discreteoucontinue: [
      {
        enonce:
          "Quel est le véritable critère pour décider si une variable aléatoire est discrète ou continue ?",
        corrige:
          "Le critère est le nombre de valeurs que la variable peut prendre, pas la nature de l'expérience elle-même : une variable discrète prend un nombre fini ou dénombrable de valeurs (on peut en principe les lister une par une), tandis qu'une variable continue peut prendre n'importe quelle valeur réelle d'un intervalle, donc une infinité non dénombrable de valeurs. C'est ce qui force à remplacer la loi de probabilité « valeur par valeur » par une densité définie sur tout un intervalle.",
      },
      {
        enonce:
          "Les variables discrètes et continues partagent exactement les mêmes notions (loi, espérance, variance...). Pourquoi faut-il pourtant deux outils de calcul différents ?",
        corrige:
          "Une somme $\\sum p_ix_i$ suppose un nombre fini ou dénombrable de termes à additionner un par un ; or une variable continue a une infinité non dénombrable de valeurs, qu'on ne peut pas énumérer terme à terme. L'intégrale généralise la somme à ce cas : elle agrège une infinité de contributions infinitésimales $t\\,f(t)\\,dt$ exactement comme la somme agrège les contributions ponctuelles $x_iP(X=x_i)$ — même idée de moyenne pondérée, un outil différent parce que le nombre de valeurs à pondérer change de nature.",
      },
    ],
    loiuniformecontinue: [
      {
        enonce:
          "Pourquoi la probabilité d'un intervalle $[c;d]$ contenu dans $[a;b]$ ne dépend-elle que de sa longueur $d-c$, et jamais de sa position dans $[a;b]$, pour une loi uniforme continue ?",
        corrige:
          "La densité d'une loi uniforme continue est **constante** sur tout $[a;b]$ : aucune zone n'est privilégiée par rapport à une autre. La probabilité d'un intervalle est l'aire sous cette densité constante, c'est-à-dire un rectangle de hauteur fixe $1/(b-a)$ : son aire ne dépend donc que de sa largeur $d-c$, jamais de l'endroit où ce rectangle est placé le long de l'axe.",
      },
      {
        enonce:
          "Pourquoi l'espérance d'une loi uniforme continue sur $[a;b]$ vaut-elle toujours exactement le milieu de l'intervalle, $(a+b)/2$ ?",
        corrige:
          "Comme la densité est constante, aucune valeur n'est plus probable qu'une autre : la distribution est parfaitement symétrique par rapport au centre de $[a;b]$. L'espérance, étant une moyenne pondérée, coïncide alors nécessairement avec ce centre de symétrie — exactement comme la moyenne d'une série de points également espacés et équiprobables tombe toujours en leur milieu.",
      },
    ],
    'courbe-de-gauss': [
      {
        enonce:
          "La règle empirique dit qu'environ $95{,}4\\,\\%$ des valeurs sont dans $[\\mu-2\\sigma\\,;\\mu+2\\sigma]$, donc environ $4{,}6\\,\\%$ en dehors. Pourquoi la probabilité d'être seulement au-dessus de $\\mu+2\\sigma$ (un seul côté) vaut-elle la moitié de ce complément, et pas le complément entier ?",
        corrige:
          "La courbe de la loi normale est symétrique par rapport à $\\mu$ : la zone « en dehors de l'intervalle » se compose de deux queues, une au-dessus de $\\mu+2\\sigma$ et une au-dessous de $\\mu-2\\sigma$, parfaitement identiques par symétrie. Le complément total (environ $4{,}6\\,\\%$) se partage donc également entre les deux ; isoler un seul côté revient à ne garder que l'une des deux moitiés, soit environ $2{,}3\\,\\%$.",
      },
    ],
    'calculer-avec-phi': [
      {
        enonce:
          "Pourquoi est-il nécessaire de standardiser $X$ (calculer $Z=(X-\\mu)/\\sigma$) avant de pouvoir utiliser la table de $\\Phi$ ?",
        corrige:
          "La table de $\\Phi$ n'a été construite que pour LA loi normale centrée réduite $\\mathcal{N}(0\\,;1)$ — une seule table ne peut pas couvrir toutes les combinaisons possibles de $\\mu$ et $\\sigma$. La standardisation transforme n'importe quelle variable $X\\sim\\mathcal{N}(\\mu\\,;\\sigma)$ en une variable $Z$ qui suit toujours exactement $\\mathcal{N}(0\\,;1)$, quels que soient $\\mu$ et $\\sigma$ de départ — c'est ce changement de variable qui permet de réutiliser la même table pour tous les cas.",
      },
      {
        enonce:
          "$\\Phi(-z)$ n'est pas égal à $\\Phi(z)$, alors que la courbe de densité de $\\mathcal{N}(0\\,;1)$ est elle-même parfaitement symétrique par rapport à 0. Comment ces deux faits sont-ils compatibles ?",
        corrige:
          "$\\Phi(z)$ n'est pas la densité elle-même, mais l'aire **cumulée à gauche** de $z$ — et cette aire cumulée n'a aucune raison d'être symétrique même si la courbe qu'elle mesure l'est. $\\Phi(-z)$ est la petite aire de la queue gauche, $\\Phi(z)$ (pour $z>0$) est la grande aire qui inclut toute la partie gauche plus la moitié droite jusqu'à $z$ : la vraie relation issue de cette symétrie est $\\Phi(-z)=1-\\Phi(z)$, une symétrie par rapport au point $(0\\,;0{,}5)$, pas par rapport à l'axe des ordonnées.",
      },
    ],
    'binomiale-vers-normale': [
      {
        enonce:
          "Avec les conventions de ce cours, les approximations binomiale → normale ($n>30$, $0{,}3<p<0{,}7$) et binomiale → Poisson ($n\\geq30$, $p\\leq0{,}1$, $np\\leq15$) ne se recouvrent pas. Pourquoi chacune convient-elle à son régime, et que faire pour un $p$ intermédiaire comme $p=0{,}2$ ?",
        corrige:
          "Chaque approximation remplace la binomiale par une loi dont la forme lui ressemble dans un régime particulier : la loi normale, symétrique, convient quand $p$ n'est pas trop proche de 0 ou de 1 (la binomiale devient alors presque symétrique) ; la loi de Poisson modélise des comptages d'événements rares et convient quand $p$ est proche de 0. Pour un $p$ intermédiaire, les conditions du cours ne valident aucune des deux : on calcule avec la loi binomiale exacte (à la calculatrice). Ces conditions sont des conventions prudentes : pour un très grand $n$ (par exemple $n=1000$, $p=0{,}2$), l'approximation normale serait en fait excellente.",
      },
    ],
    'epreuves-composees-bayes': [
      {
        enonce:
          "Pourquoi la probabilité que deux épreuves indépendantes réussissent TOUTES LES DEUX se calcule-t-elle en multipliant leurs probabilités, et jamais en les additionnant ?",
        corrige:
          "Un « ET » entre deux événements indépendants est toujours plus restrictif qu'un seul des deux événements pris isolément — réussir les deux épreuves est plus difficile que réussir une seule d'entre elles. Une addition donnerait un nombre plus grand que chacune des deux probabilités séparées, ce qui est incompatible avec cette restriction. La multiplication, elle, donne toujours un résultat plus petit que chaque facteur (puisque chaque probabilité est $\\leq1$), cohérent avec le fait que l'exigence « ET » réduit les chances par rapport à chaque condition prise seule.",
      },
      {
        enonce:
          "Quelle est la différence entre une probabilité a priori et une probabilité a posteriori dans le théorème de Bayes, et pourquoi les confondre est une erreur ?",
        corrige:
          "La probabilité a priori ($P(C_j)$) décrit la proportion de la catégorie $C_j$ avant toute observation — ce qu'on sait sur la population en général. La probabilité a posteriori ($P(C_j\\mid S)$) intègre l'information apportée par un critère effectivement observé, et peut donc être très différente de $P(C_j)$ si ce critère est plus ou moins fréquent selon la catégorie. Répondre $P(C_j)$ à une question posée après observation du critère revient à ignorer complètement cette information nouvelle, alors que c'est justement elle que le théorème de Bayes permet d'exploiter.",
      },
    ],
    loipoisson: [
      {
        enonce:
          "Pour la loi binomiale, « au moins 1 succès » se calcule souvent par complément. Pourquoi cette astuce ne s'applique-t-elle pas aussi simplement à « au plus $k$ » pour une loi de Poisson ?",
        corrige:
          "La loi binomiale a un support **fini**, borné par $n$ : un complément par rapport à « tous des succès » ou « aucun succès » a donc toujours un sens naturel. La loi de Poisson, elle, a un support **infini** ($k$ peut être n'importe quel entier $\\geq0$, sans borne supérieure) : il n'existe aucune valeur maximale à côté de laquelle un complément court serait pertinent. « Au plus $k$ » doit donc toujours se calculer comme une somme directe des termes de 0 à $k$.",
      },
      {
        enonce:
          "Pour la loi de Poisson, l'espérance et la variance sont toutes les deux égales à $\\lambda$. Pourquoi est-ce remarquable, comparé aux autres lois du chapitre ?",
        corrige:
          "Dans toutes les autres lois vues dans ce chapitre, l'espérance et la variance sont deux grandeurs structurellement différentes — $np$ et $np(1-p)$ pour la binomiale, $(a+b)/2$ et $(b-a)^2/12$ pour la loi uniforme — qui dépendent chacune différemment des paramètres de la loi. Que ces deux grandeurs coïncident exactement, et pour un seul et même paramètre $\\lambda$, est une propriété **spécifique** à la loi de Poisson, pas une coïncidence qu'on retrouverait ailleurs ; elle vient directement de la façon dont $\\lambda$ contrôle à la fois le centrage et la dispersion de cette loi particulière.",
      },
      {
        enonce:
          "Pourquoi ne peut-on jamais recopier directement le taux de base d'un énoncé comme valeur de $\\lambda$, sans l'ajuster ?",
        corrige:
          "$\\lambda$ représente le nombre moyen d'événements sur l'unité exacte visée par la question — pas forcément celle donnée dans l'énoncé. Si le taux de base porte sur une minute et que la question porte sur 15 minutes, il faut le multiplier par 15 ; s'il porte sur un effectif de référence et que la question vise un effectif différent, il faut le mettre à l'échelle proportionnellement. Recopier le taux de base tel quel revient à répondre à une question sur une autre durée ou un autre effectif que celui réellement demandé.",
      },
    ],
  },
  'lieux-geometriques': {
    'choisir-repere': [
      {
        enonce:
          "Pourquoi un repère seulement affine ne permet-il pas de calculer une distance ou une équation de cercle, alors qu'il permet encore de vérifier un alignement ou un milieu ?",
        corrige:
          "Distance, angle et équation de cercle reposent sur une notion de longueur identique dans toutes les directions (Pythagore, produit scalaire), ce qui suppose deux axes perpendiculaires et une même unité sur les deux. Alignement, parallélisme, milieu et barycentre sont des notions affines, qui restent vraies même si le repère n'est pas orthonormé — c'est pour ça qu'elles survivent au changement de repère, pas les autres.",
      },
    ],
    'triangle-coordonnees': [
      {
        enonce:
          "Pourquoi la bissectrice issue d'un sommet ne coupe-t-elle le côté opposé en son milieu que si le triangle est isocèle en ce sommet ?",
        corrige:
          "Le théorème de la bissectrice donne AI/IC=AB/BC. Ce rapport ne vaut 1 (le milieu) que si AB=BC, c'est-à-dire si le triangle est isocèle en B. Sinon, I est décalé du côté du plus petit des deux côtés adjacents à B — confondre bissectrice et médiane revient à oublier cette pondération inégale entre AB et BC.",
      },
      {
        enonce:
          "Pourquoi une condition d'aire sur un triangle dont un sommet parcourt une droite donne-t-elle presque toujours deux solutions plutôt qu'une seule ?",
        corrige:
          "L'aire s'exprime via une valeur absolue $|K+Mt|=2k$, car la hauteur réelle (une distance) ne peut jamais être négative, alors que l'expression algébrique $K+Mt$ peut l'être. Résoudre cette égalité revient à résoudre deux équations ($K+Mt=2k$ et $K+Mt=-2k$) : deux positions, de part et d'autre de $(AB)$, symétriques par rapport au point où la droite parcourue coupe $(AB)$ (là où l'aire est nulle). Si cette droite est parallèle à $(AB)$, l'aire est constante : tous ses points conviennent, ou aucun.",
      },
    ],
    'equation-cercle': [
      {
        enonce:
          "Pourquoi un cercle passant par deux points donnés et de rayon fixé a-t-il, en général, deux solutions plutôt qu'une seule ?",
        corrige:
          "Le centre doit être équidistant des deux points (donc sur la médiatrice de [AB]) ET à distance r de chacun. Ces deux conditions donnent, sur la médiatrice, une équation du second degré qui admet deux racines symétriques par rapport à (AB) dès que $2r>AB$ — d'où deux centres possibles, sauf au cas limite $2r=AB$ (un seul) ou $2r<AB$ (aucun).",
      },
      {
        enonce:
          "Pourquoi l'incentre d'un triangle n'est-il pas simplement la moyenne des trois sommets, contrairement au centre de gravité ?",
        corrige:
          "Le centre de gravité pondère les trois sommets de façon égale (moyenne simple), car il traduit un équilibre de masses identiques. L'incentre, lui, doit être équidistant des TROIS côtés — une contrainte qui dépend de la longueur de chaque côté opposé, donc chaque sommet doit être pondéré par le côté qui lui est opposé (a, b, c), une moyenne pondérée et non simple. Les deux points ne coïncident que pour un triangle équilatéral.",
      },
    ],
    'tangentes-cercle': [
      {
        enonce:
          "Pourquoi existe-t-il toujours exactement deux tangentes à un cercle depuis un point extérieur, et aucune depuis un point intérieur ?",
        corrige:
          "Une droite par P est tangente si sa distance au centre O vaut exactement r ; cette condition se traduit par une équation du second degré (en la pente ou en a/b), qui a deux solutions distinctes symétriques par rapport à (OP) dès que $OP>r$. Si P est intérieur ($OP<r$), toute droite par P coupe déjà le cercle en deux points distincts : aucune tangente n'est possible.",
      },
    ],
    'methode-generale-demonstration': [
      {
        enonce:
          "Pourquoi une propriété démontrée avec des coordonnées numériques fixées (par exemple B(4;0), D(2;3)) ne prouve-t-elle rien pour un parallélogramme quelconque ?",
        corrige:
          "Un exemple numérique ne vérifie la propriété que pour CE parallélogramme précis — rien ne garantit qu'elle reste vraie pour un autre. Des paramètres génériques (des lettres a, b, c quelconques) couvrent tous les cas possibles à la fois : si l'égalité tient pour des lettres arbitraires, elle tient nécessairement pour n'importe quelle valeur particulière qu'on pourrait leur donner.",
      },
      {
        enonce:
          "Pourquoi choisit-on un repère « adapté » à la figure (un sommet à l'origine, un côté sur un axe) avant de démontrer une propriété, plutôt que de garder un repère quelconque ?",
        corrige:
          "Le choix du repère ne change jamais la validité d'une propriété géométrique — elle reste vraie dans n'importe quel repère. Mais un repère bien choisi annule plusieurs coordonnées dès le départ, ce qui simplifie fortement les calculs, sans jamais restreindre la généralité : tout repère orthonormé peut être amené à cette position par translation et rotation.",
      },
    ],
    'lieux-elimination': [
      {
        enonce:
          "Pourquoi $|x-p|+|y-q|=k$ donne-t-il un lieu borné (un losange), alors que $|x-p|-|y-q|=k$ donne un lieu non borné (des demi-droites) ?",
        corrige:
          "Dans la somme, les deux termes sont positifs et doivent totaliser exactement k : chacun est donc plafonné, ce qui enferme le lieu dans une région finie. Dans la différence, un terme peut croître indéfiniment pourvu que l'autre croisse tout autant, en gardant leur écart constant — rien ne borne alors leur valeur commune, et le lieu part à l'infini.",
      },
      {
        enonce:
          "Le lieu $PA^2+PB^2=k$ a trois régimes (cercle, un seul point, vide), comme le lieu $PA=k$ (cercle si $k>0$, le point $A$ si $k=0$, vide si $k<0$). Pourquoi son seuil n'est-il pas 0, comme pour $PA=k$ ?",
        corrige:
          "Le théorème de la médiane donne $PA^2+PB^2 = 2\\,PM^2+\\dfrac{AB^2}{2}$ : comme $PM^2\\geq0$, la somme vaut au moins $\\dfrac{AB^2}{2}$, et n'atteint cette valeur qu'en $P=M$. Le minimum n'est donc pas 0 mais $\\dfrac{AB^2}{2}$ : c'est lui qui sépare les régimes. Pour $PA=k$, la plus petite valeur de $PA$ est 0, atteinte en $P=A$ — d'où un seuil égal à 0.",
      },
    ],
    'methode-generatrices': [
      {
        enonce:
          "Pourquoi une équation de lieu obtenue par élimination de paramètre peut-elle contenir un morceau qu'aucune valeur du paramètre n'atteint jamais (un « parasite ») ?",
        corrige:
          "L'élimination du paramètre transforme le système en une équation purement algébrique, qui peut admettre des solutions supplémentaires introduites par la manipulation elle-même — des solutions qui ne correspondent à aucune position réelle des génératrices. Repérer un parasite demande donc de revenir vérifier, pour chaque morceau trouvé, qu'une valeur du paramètre y mène vraiment.",
      },
      {
        enonce:
          "Pourquoi est-il incomplet de donner seulement l'équation d'un lieu obtenu par la méthode des génératrices, sans préciser sa restriction ?",
        corrige:
          "L'équation décrit tous les points qui pourraient appartenir au lieu si le paramètre parcourait tous les réels, mais celui-ci a en réalité un domaine limité. La restriction précise la portion réellement balayée par le point d'intersection quand le paramètre reste dans ce domaine — sans elle, on décrit toute une droite ou une courbe là où seule une partie est effectivement atteinte.",
      },
      {
        enonce:
          "Pourquoi un morceau « singulier » apparaît-il dans la factorisation d'une équation de lieu obtenue par génératrices ?",
        corrige:
          "Un morceau singulier correspond à une valeur précise du paramètre pour laquelle les deux génératrices, au lieu de se couper en un point isolé, coïncident entièrement. Cette coïncidence instantanée laisse une trace algébrique dans l'équation éliminée, sans représenter un vrai morceau du lieu balayé pour les autres valeurs du paramètre.",
      },
    ],
    'lieu-parametrique': [
      {
        enonce:
          "Pourquoi une représentation paramétrique $x=f(t)$, $y=g(t)$ ne donne-t-elle pas directement la nature du lieu, et pourquoi faut-il en général une identité pour l'obtenir ?",
        corrige:
          "Les deux équations décrivent séparément comment x et y évoluent avec t, mais ne disent rien sur la relation DIRECTE entre x et y tant que t reste présent dans les deux. Une identité qui relie f(t) et g(t) indépendamment de t (comme $\\cos^2+\\sin^2=1$) permet d'éliminer t et de faire apparaître une équation purement en x et y — c'est elle qui révèle la vraie nature géométrique du lieu.",
      },
    ],
  },
  coniques: {
    'caracteriser-ellipse': [
      {
        enonce:
          "Pourquoi une parabole n'a-t-elle qu'un seul foyer et une seule directrice, alors que l'ellipse et l'hyperbole en ont chacune deux ?",
        corrige:
          "La parabole est définie par une égalité de distance à un point et une droite — rien dans sa définition n'impose de second élément. L'ellipse et l'hyperbole sont définies à partir de deux points fixes (les foyers) ; chacun des deux foyers possède sa propre directrice, par la même caractérisation focale appliquée à F puis à F′. La différence vient directement du nombre d'éléments fixes présents dans chaque définition.",
      },
    ],
    'caracteriser-hyperbole': [
      {
        enonce:
          "Comment distinguer une ellipse d'une hyperbole à partir de leur équation réduite, sans tracer la courbe ?",
        corrige:
          "Dans la forme réduite, l'ellipse additionne deux carrés égalés à 1 ($x^2/a^2+y^2/b^2=1$), l'hyperbole les soustrait ($x^2/a^2-y^2/b^2=1$). Ce changement de signe vient directement de la définition — somme de distances constante pour l'ellipse, valeur absolue de leur différence pour l'hyperbole — et c'est lui qui produit une courbe bornée dans un cas, à deux branches non bornées dans l'autre.",
      },
      {
        enonce:
          "Pourquoi une équation $xy=k$ décrit-elle une hyperbole, alors qu'elle ne ressemble en rien à $x^2/a^2-y^2/b^2=1$ ?",
        corrige:
          "Les deux équations décrivent des hyperboles équilatères vues dans deux repères différents : $x^2-y^2=a^2$ utilise ses axes de symétrie, $xy=k$ ses deux asymptotes comme axes (et alors $k=\\dfrac{a^2}{2}$). Un terme en xy signale justement que les axes de coordonnées choisis ne sont pas les axes de symétrie de la conique — ici, ce sont les asymptotes elles-mêmes.",
      },
    ],
    'caracteristiques-communes': [
      {
        enonce:
          "Pourquoi un seul nombre, l'excentricité, suffit-il à décider si une conique est une ellipse, une parabole ou une hyperbole ?",
        corrige:
          "La caractérisation focale $\\dfrac{\\text{dist}(P\\,;F)}{\\text{dist}(P\\,;d)}=e$ décrit les trois coniques avec la même structure d'équation — seule la valeur de e change. Comme ce rapport $e=c/a$ fixe complètement la façon dont la distance au foyer croît par rapport à la distance à la directrice, les trois régimes ($e<1$, $e=1$, $e>1$) correspondent exactement aux trois formes de courbe possibles, sans aucune autre information nécessaire.",
      },
      {
        enonce: "Pourquoi le cercle est-il exclu de la caractérisation focale commune aux trois coniques ?",
        corrige:
          "La caractérisation focale suppose une directrice à distance finie du foyer. Pour le cercle, les deux foyers de l'ellipse d'origine sont confondus ($c=0$), donc $e=0$ — et la directrice associée, $x=a^2/c$, impliquerait une division par zéro : elle part à l'infini et n'existe plus. Le cercle garde une excentricité (nulle) mais perd toute notion de directrice.",
      },
    ],
    'reduire-equation': [
      {
        enonce:
          "Pourquoi un terme en xy dans l'équation générale d'une conique empêche-t-il de la réduire par simple translation ?",
        corrige:
          "Une équation sans terme en xy a ses axes de symétrie parallèles aux axes de coordonnées — une translation (qui déplace l'origine sans tourner les axes) suffit alors à centrer la figure. Un terme en xy signale que les axes de symétrie réels de la conique sont inclinés par rapport aux axes de coordonnées : aligner les deux demanderait en plus une rotation, que la translation seule ne peut jamais réaliser.",
      },
    ],
    airefocale: [
      {
        enonce:
          "Pourquoi la relation $|PF|+|PF'|=2a$ est-elle le point de départ obligatoire pour calculer les deux rayons focaux d'un point, plutôt que de les calculer indépendamment l'un de l'autre ?",
        corrige:
          "Un point P pris isolément ne fixe pas directement ses deux distances aux foyers par une seule formule, sauf aux deux sommets de l'axe non focal, où elles sont égales par symétrie. Mais la somme $|PF|+|PF'|$ vaut toujours $2a$, quel que soit $P$ sur l'ellipse : couplée à une autre donnée (un rapport entre les deux distances), elle forme un système que l'on peut résoudre pour trouver chaque rayon focal séparément.",
      },
      {
        enonce:
          "Pourquoi un rapport $k=|PF|/|PF'|$ trop grand peut-il rendre un point P inexistant sur une ellipse donnée, même si le système {somme=2a ; rapport=k} semble se résoudre normalement ?",
        corrige:
          "Le système donne toujours une solution algébrique, mais $|PF|$ ne peut en réalité prendre que des valeurs dans l'intervalle $[a-c;a+c]$ pour un vrai point de l'ellipse (minimum et maximum atteints aux deux sommets de l'axe focal). Si le rapport k imposé force $|PF|$ hors de cet intervalle, aucun point réel de l'ellipse ne correspond : le triangle $FPF'$ ne peut même pas se fermer géométriquement.",
      },
    ],
    intersection: [
      {
        enonce: "Pourquoi une droite ne peut-elle jamais couper une conique en plus de deux points ?",
        corrige:
          "Substituer l'équation (du premier degré) de la droite dans celle (du second degré) de la conique produit une équation à une seule inconnue de degré au plus 2 : en général du second degré, au plus deux solutions ; du premier degré quand le coefficient de $x^2$ s'annule (droite parallèle à une asymptote d'une hyperbole ou à l'axe d'une parabole), et alors un seul point. C'est le degré de l'équation finale, pas la complexité apparente de la conique, qui fixe le nombre maximal de points communs. Seule exception : une conique dégénérée formée de deux droites peut contenir la droite tout entière (l'équation devient $0=0$).",
      },
      {
        enonce:
          "Pourquoi un discriminant nul ($\\Delta=0$) signifie-t-il que la droite est tangente, et non qu'elle n'a aucun point commun avec la conique ?",
        corrige:
          "$\\Delta=0$ donne une racine double à l'équation du second degré — c'est-à-dire exactement un point d'intersection, compté deux fois (la droite touche la courbe sans la traverser). C'est $\\Delta<0$, l'absence de racine réelle, qui correspond à aucun point commun. Confondre les deux revient à déclarer extérieure une droite qui touche pourtant la courbe en un point précis.",
      },
    ],
    'tangente-en-un-point': [
      {
        enonce:
          "Pourquoi doit-on choisir la bonne branche ($y=f(x)$ ou $y=-f(x)$) avant de dériver pour trouver la tangente en un point d'une conique ?",
        corrige:
          "Une conique n'est pas le graphe d'une seule fonction : c'est l'union de deux graphes symétriques par rapport à l'axe des abscisses. Dériver la branche qui ne contient pas réellement le point P donnerait une pente de signe opposé à la vraie tangente, puisque les deux branches sont symétriques l'une de l'autre — le résultat serait une droite symétrique de la bonne, pas la bonne tangente elle-même.",
      },
      {
        enonce:
          "Pourquoi la pente de la tangente à une ellipse n'est-elle pas définie aux deux sommets de l'axe focal, alors que la forme dédoublée y donne quand même une équation correcte ?",
        corrige:
          "La formule de la pente contient $y_P$ au dénominateur ; or aux sommets $(\\pm a;0)$, $y_P=0$, ce qui rend la division impossible — cela traduit le fait réel que la fonction n'y est pas dérivable (la tangente y est verticale). La forme dédoublée ne repose sur aucune division par $y_P$ : elle reste valable sans exception et donne directement $x=\\pm a$, l'équation d'une droite verticale.",
      },
    ],
    'proprietes-optiques': [
      {
        enonce:
          "Pourquoi la propriété optique de la parabole (concentrer des rayons parallèles en un seul point) ne s'applique-t-elle pas à l'ellipse ?",
        corrige:
          "La propriété de l'ellipse relie les deux foyers entre eux (un rayon issu d'un foyer passe par l'autre) — elle ne dit rien sur des rayons parallèles à une direction donnée. La parabole, elle, n'a qu'un foyer, et sa propriété relie ce foyer à une direction plutôt qu'à un second point. Un faisceau de rayons parallèles envoyé sur un miroir elliptique ne rencontre donc aucun des deux foyers de façon systématique : il ne converge en aucun point.",
      },
      {
        enonce: "En quel sens la propriété optique de la parabole est-elle un cas limite de celle de l'ellipse ?",
        corrige:
          "Si l'on éloigne indéfiniment le second foyer F′ d'une ellipse, les droites joignant un point P de la courbe à F′ deviennent de plus en plus proches d'être toutes parallèles entre elles (parallèles à l'axe). La propriété de l'ellipse (PF et PF′ font des angles égaux avec la tangente) devient alors « PF et la direction parallèle à l'axe font des angles égaux avec la tangente » — exactement la propriété de la parabole.",
      },
      {
        enonce:
          "Pourquoi les propriétés optiques des trois coniques dépendent-elles directement de leur définition par distance (foyer/directrice ou foyers) ?",
        corrige:
          "La loi de la réflexion compare l'angle d'incidence et l'angle de réflexion par rapport à la tangente. Les démonstrations de ces propriétés optiques (triangle isocèle $FPT$ pour la parabole, symétrique d'un foyer par rapport à la tangente pour l'ellipse) s'appuient précisément sur l'égalité de distances qui définit chaque conique (égale distance à un foyer et une directrice pour la parabole, somme ou différence de distances à deux foyers pour l'ellipse et l'hyperbole) — c'est cette structure métrique qui produit, via la tangente, l'égalité d'angles caractéristique de chaque miroir.",
      },
    ],
  },
  // 5e (6h) « Continuité » (chantier COURS, 06/12/2026).
  'continuite': {
    'continuite-reel': [
      {
        enonce: "Pourquoi compare-t-on $f(a)$ avec la limite à gauche ET la limite à droite pour décider si $f$ est continue en $a$ ?",
        corrige: "Les limites à gauche et à droite ne regardent que les $x$ différents de $a$ : elles disent où va la courbe de chaque côté. La valeur $f(a)$ dit où est le point de la courbe en $a$. La fonction est continue en $a$ si la courbe arrive au même endroit des deux côtés ET si le point $(a\\,;f(a))$ est exactement là. Un saut (limites différentes) ou un point isolé (limites égales mais différentes de $f(a)$) rend $f$ discontinue en $a$.",
      },
      {
        enonce: "La fonction $x \\mapsto \\dfrac{1}{x}$ est « partout continue », alors qu'on lève le crayon en $0$ pour tracer sa courbe. Explique.",
        corrige: "« Partout continue » veut dire continue en tout réel de son domaine. Le domaine de $\\dfrac{1}{x}$ est $\\mathbb{R}_0$ : la question de la continuité en $0$ ne se pose pas. En tout autre réel, la fonction est continue. Lever le crayon n'est qu'une image : on juge avec la définition.",
      },
    ],
    'critere-epsilon-delta': [
      {
        enonce: "Pourquoi ne peut-on pas démontrer que $f(x) = 2x + 3$ est continue en $4$ en écrivant $\\lim\\limits_{x \\to 4}(2x + 3) = 2 \\cdot 4 + 3 = 11$ ?",
        corrige: "Remplacer $x$ par $4$ dans la limite, c'est dire que la limite en $4$ est égale à l'image de $4$, donc supposer que $f$ est continue en $4$. C'est justement ce qu'on veut prouver. Il faut revenir à la définition de la limite : pour tout $\\varepsilon > 0$, trouver $\\delta > 0$ tel que $|x - 4| < \\delta$ entraîne $|f(x) - 11| < \\varepsilon$.",
      },
      {
        enonce: "Pour $f(x) = x^2$ en $2$, pourquoi commence-t-on par imposer $|x - 2| < 1$ avant de choisir $\\delta$ ?",
        corrige: "L'écart vaut $|x^2 - 4| = |x - 2| \\cdot |x + 2|$. Le facteur $|x + 2|$ dépend de $x$ : il faut le borner par un nombre fixe. Si $|x - 2| < 1$, alors $|x + 2| < 5$, et l'écart est plus petit que $5\\,|x - 2|$. On prend alors $\\delta$ égal au plus petit de $1$ et de $\\dfrac{\\varepsilon}{5}$.",
      },
    ],
    'continuite-intervalle': [
      {
        enonce: "Pour trouver le domaine de continuité d'une fonction définie par morceaux, pourquoi suffit-il d'étudier les points de raccord ?",
        corrige: "Sur chaque intervalle ouvert, la fonction est donnée par une seule formule, obtenue par sommes, produits, quotients et composées de fonctions continues : elle y est continue. Seuls les points où l'on passe d'une formule à l'autre peuvent poser problème. On les étudie avec $f(a)$ et les limites à gauche et à droite.",
      },
    ],
    'partie-entiere': [
      {
        enonce: "Pourquoi $E(-7{,}637)$ vaut-il $-8$ et non $-7$ ?",
        corrige: "$E(x)$ est le plus grand entier inférieur ou égal à $x$. Sur la droite des réels, $-7{,}637$ est entre $-8$ et $-7$ : $-8 \\leq -7{,}637 < -7$. Le nombre $-7$ est plus grand que $-7{,}637$, il ne convient pas. La règle « le nombre devant la virgule » ne vaut que pour les nombres positifs.",
      },
      {
        enonce: "Pourquoi la fonction partie entière est-elle discontinue en chaque entier, mais continue ailleurs ?",
        corrige: "Entre deux entiers $n$ et $n + 1$, $E$ est constante et vaut $n$ : elle est continue. En un entier $n$, juste avant, $E(x) = n - 1$ ; juste après et en $n$, $E(x) = n$. La limite à gauche ($n - 1$) est différente de $E(n) = n$ : la courbe saute.",
      },
    ],
    'valeurs-intermediaires': [
      {
        enonce: "Pourquoi le théorème des valeurs intermédiaires exige-t-il que $f$ soit continue sur l'intervalle FERMÉ $[a\\,;b]$, et pas seulement sur $\\left]a\\,;b\\right[$ ?",
        corrige: "Si $f$ n'est pas continue en $a$, sa courbe peut sauter juste après $a$ : $f(a)$ est sous $k$, puis la courbe repart au-dessus de $k$ sans jamais valoir $k$. La continuité en $a$ et en $b$ relie les valeurs $f(a)$ et $f(b)$ au reste de la courbe.",
      },
      {
        enonce: "Si $f$ est continue sur $[a\\,;b]$ et $f(a) \\cdot f(b) > 0$, peut-on dire que $f$ n'a pas de zéro entre $a$ et $b$ ?",
        corrige: "Non, on ne peut rien affirmer. Le théorème de Bolzano ne s'applique pas, mais il peut y avoir des zéros. Par exemple, $f(x) = x^2 - 1$ sur $[-2\\,;2]$ : $f(-2) \\cdot f(2) = 9 > 0$, et pourtant $f$ s'annule en $-1$ et en $1$.",
      },
      {
        enonce: "Pourquoi la dichotomie permet-elle d'encadrer un zéro aussi finement qu'on veut ?",
        corrige: "À chaque étape, on coupe l'intervalle en deux et on garde la moitié où $f$ change de signe : par Bolzano, elle contient encore un zéro. La longueur est divisée par $2$ à chaque étape : après $n$ étapes, elle vaut $\\dfrac{b - a}{2^n}$, qui devient plus petite que n'importe quelle précision. Pour $[-1\\,;0]$ et une précision de $10^{-4}$, il faut $14$ étapes.",
      },
    ],
  },
  // 5e (6h) « Dérivées et applications » (chantiers R1, R2, R3, 07/12/2026) : questions de 'derivees-applications'
  // reprises pour les points copiés (ids de sections 6h), nouvelles pour les ajouts du manuel 6h.
  'derivees-et-applications': {
    // Chantier R1 (points 1–5) : questions de 'derivees-applications' reprises (texte allégé, sans majuscules
    // d'insistance), puis questions sur les ajouts du manuel 6h.
    'nombre-derive': [
      {
        enonce:
          "Le taux d'accroissement $\\dfrac{f(a+h)-f(a)}{h}$ donne toujours la forme $\\frac{0}{0}$ si on y remplace directement $h$ par 0. Pourquoi cela n'empêche-t-il pas $f'(a)$ d'exister ?",
        corrige:
          "Le numérateur $f(a+h)-f(a)$ tend vers 0 en même temps que le dénominateur $h$ : c'est une forme indéterminée, pas une preuve que la limite n'existe pas. On simplifie d'abord par $h$ ; l'expression simplifiée n'a plus rien d'indéterminé, et sa limite donne $f'(a)$.",
      },
      {
        enonce:
          "Un accroissement $\\Delta x$ peut-il être négatif ? Que dit alors le signe du taux moyen $\\dfrac{\\Delta y}{\\Delta x}$ ?",
        corrige:
          "Oui : si $x$ passe de 2 à $1{,}6$, $\\Delta x = -0{,}4$. Le signe du taux moyen dit si la sécante monte (taux positif) ou descend (taux négatif). Pour $x^2+5x-8$, $\\Delta y = -3{,}44$ et le taux vaut $8{,}6 > 0$ : la sécante monte.",
      },
      {
        enonce:
          "$f(x) = \\sqrt{2x+6}$ est définie en $-3$. Pourquoi n'est-elle pas dérivable en $-3$ ?",
        corrige:
          "Le taux d'accroissement en $-3$ vaut $\\dfrac{\\sqrt{2}}{\\sqrt{h}}$ (avec $h > 0$) et tend vers $+\\infty$. Pour être dérivable, la limite doit être un nombre réel : ici elle est infinie, la tangente est verticale.",
      },
    ],
    'equation-tangente': [
      {
        enonce:
          "Pourquoi la pente d'une tangente ne s'obtient-elle jamais avec deux points distincts de la courbe, même très proches ?",
        corrige:
          "Deux points distincts donnent la pente d'une sécante, pas celle de la tangente. La tangente est la position limite des sécantes quand le second point se rapproche du premier ($h \\to 0$). Tant que les points restent séparés, on calcule un taux moyen, pas $f'(a)$.",
      },
      {
        enonce:
          "Si la tangente en un point a une pente nulle, $f$ est-elle constante autour de ce point ? Justifie avec $f(x) = x^2-2x+1$.",
        corrige:
          "Non. $f(x) = x^2-2x+1$ a une tangente horizontale seulement en $x = 1$ : elle décroît avant 1 et croît après 1. Une pente nulle décrit la courbe en ce point seulement, pas autour.",
      },
    ],
    'fonction-derivee-usuelles': [
      {
        enonce:
          "Pourquoi le domaine de dérivabilité d'une fonction peut-il être plus petit que son domaine ? Illustre avec $\\sqrt{x}$.",
        corrige:
          "Une fonction peut être définie en un point sans que la limite du taux d'accroissement y existe dans $\\mathbb{R}$. $\\sqrt{x}$ est définie en 0, mais son taux d'accroissement en 0 tend vers $+\\infty$ (tangente verticale) : $0 \\in \\text{dom}\\, f$, mais $0 \\notin \\text{dom}_d f$.",
      },
      {
        enonce:
          "Pourquoi définit-on $a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$ seulement pour $a > 0$ ?",
        corrige:
          "Pour $a < 0$, deux écritures de la même fraction donneraient deux résultats : $(-8)^{\\frac{1}{3}}$ vaudrait $\\sqrt[3]{-8} = -2$, mais $(-8)^{\\frac{2}{6}}$ vaudrait $\\sqrt[6]{64} = 2$. Avec $a > 0$, le résultat ne dépend pas de l'écriture de la fraction ; $\\sqrt[3]{-8}$ reste écrit comme un radical.",
      },
    ],
    'regles-derivation': [
      {
        enonce:
          "Une fonction dérivable en $a$ est continue en $a$. Une fonction continue en $a$ est-elle toujours dérivable en $a$ ? Justifie.",
        corrige:
          "Non. $|x|$ est continue en 0, mais son taux d'accroissement $\\dfrac{|h|}{h}$ vaut $-1$ à gauche et $1$ à droite : il n'a pas de limite en 0. La courbe y fait un coin.",
      },
      {
        enonce:
          "Pourquoi $(u \\cdot v)'$ n'est-elle pas égale à $u' \\cdot v'$ ? Que néglige cette erreur ?",
        corrige:
          "Quand $x$ avance, le produit change parce que $u$ change (pondéré par la valeur de $v$) et parce que $v$ change (pondéré par la valeur de $u$) : c'est $u'v+uv'$. Avec $f = x^2+2x+1$ et $g = \\dfrac{1}{x}$, $(fg)' = 1-\\dfrac{1}{x^2}$, alors que $f' \\cdot g' = -\\dfrac{2x+2}{x^2}$.",
      },
    ],
    'derivee-composee': [
      {
        enonce:
          "Pourquoi $(\\sin 2x)'$ vaut-il $2\\cos 2x$ et pas $\\cos 2x$ ?",
        corrige:
          "$\\sin 2x$ est une composée : l'intérieure $u(x) = 2x$, l'extérieure sinus. On dérive l'extérieure en gardant l'intérieur, $\\cos 2x$, puis on multiplie par la dérivée de l'intérieur, $u'(x) = 2$. Le résultat se retrouve avec $\\sin 2x = 2\\sin x\\cos x$ et la règle du produit.",
      },
      {
        enonce:
          "Pour dériver $\\sin^2(3x+2)$, combien de dérivées multiplie-t-on ? Lesquelles ?",
        corrige:
          "Trois, une par étage : le carré ($2\\sin(3x+2)$), le sinus ($\\cos(3x+2)$) et l'intérieur ($3$). Donc $f'(x) = 6\\sin(3x+2)\\cos(3x+2)$.",
      },
    ],
    // Chantier R2 (points 6–11, 07/12/2026) : questions de 'derivees-applications' reprises, puis nouvelles.
    'points-non-derivables': [
      {
        enonce:
          "Une fonction continue en $a$ est-elle toujours dérivable en $a$ ? Justifie avec un exemple, puis explique ce que signifient deux demi-tangentes différentes.",
        corrige:
          "Non : $|x|$ est continue en $0$, mais le taux d'accroissement tend vers $-1$ à gauche et vers $1$ à droite. Ces deux limites sont les pentes des deux demi-tangentes, une de chaque côté du point. Comme elles sont différentes, il n'existe pas un nombre unique $f'(0)$ : c'est un point anguleux. Seul le sens « dérivable donc continue » est vrai.",
      },
      {
        enonce:
          "Quelle différence y a-t-il entre une tangente verticale et un point de rebroussement, si on regarde les limites du taux d'accroissement ?",
        corrige:
          "Pour une tangente verticale, la limite du taux d'accroissement existe et vaut $+\\infty$ (ou $-\\infty$) des deux côtés : la courbe traverse la droite $x = a$, comme $\\sqrt[3]{x}$ en $0$. Pour un point de rebroussement, les limites à gauche et à droite sont infinies mais de signes contraires : la courbe arrive verticalement des deux côtés et repart en arrière, comme $\\sqrt{|x|}$ en $0$.",
      },
    ],
    'lagrange-croissance': [
      {
        enonce:
          "Le théorème de Lagrange exige que $f$ soit continue sur $[a\\,;b]$ et dérivable sur $]a\\,;b[$. Montre par un exemple que la conclusion peut être fausse si $f$ n'est pas dérivable en un point de $]a\\,;b[$.",
        corrige:
          "Prends $f(x) = |x|$ sur $[-1\\,;1]$ : $f$ est continue et $f(-1) = f(1)$, donc la sécante est horizontale. Mais $f$ n'est pas dérivable en $0$, et sa pente vaut $-1$ ou $1$ : aucune tangente n'est horizontale. Sans l'hypothèse de dérivabilité, le réel $c$ annoncé n'existe pas.",
      },
      {
        enonce:
          "Pourquoi le théorème « $f' > 0$ sur $I$ implique $f$ strictement croissante sur $I$ » exige-t-il que $I$ soit un intervalle ? Pense à $f(x) = -\\dfrac{1}{x}$.",
        corrige:
          "La démonstration applique le théorème de Lagrange sur $[x_1\\,;x_2]$, qui doit être entièrement dans le domaine où $f$ est dérivable. Pour $f(x) = -\\dfrac{1}{x}$, $f'(x) = \\dfrac{1}{x^2} > 0$ sur $\\mathbb{R}_0$, mais $f(-1) = 1 > f(1) = -1$ : $f$ n'est pas croissante sur $\\mathbb{R}_0$, qui n'est pas un intervalle. Elle l'est sur $]-\\infty\\,;0[$ et sur $]0\\,;+\\infty[$ séparément.",
      },
    ],
    'extremums-etude-locale': [
      {
        enonce:
          "Pour une fonction dérivable, pourquoi la condition $f'(a) = 0$ est-elle nécessaire mais pas suffisante pour affirmer que f admet un extremum en un point a intérieur à son domaine ?",
        corrige:
          "Pour une fonction dérivable en un point intérieur, elle est nécessaire car un sommet ou un creux lisse a une tangente horizontale — sinon la courbe continuerait encore à monter ou à descendre, donc ne serait pas encore à un extremum. Mais elle n'est pas suffisante : une tangente horizontale peut aussi correspondre à un simple replat où $f'$ s'annule sans changer de signe, la courbe continuant alors dans le même sens. $f'(a) = 0$ seule ne distingue jamais ces deux cas — seul un vrai changement de signe de $f'$ le fait.",
      },
      {
        enonce:
          "Si $f'(a) = 0$, suffit-il de regarder le signe de $f'$ d'UN SEUL côté de $a$ pour conclure qu'il y a (ou non) un extremum en a ? Justifie.",
        corrige:
          "Non — il faut comparer les DEUX côtés. Connaître le signe d'un seul côté ne renseigne que sur le sens de variation local de ce côté-là ; cela ne dit rien de ce qui se passe de l'autre côté, qui peut aussi bien changer de signe (extremum) que le garder (pas d'extremum). Seule la comparaison des deux côtés permet de trancher.",
      },
      {
        enonce:
          "Pourquoi un maximum absolu sur un intervalle fermé $[a\\,;b]$ peut-il se trouver à une borne, sans que $f'$ s'y annule ?",
        corrige:
          "La condition $f'(x) = 0$ ne s'applique qu'aux extremums LOCAUX, atteints à l'intérieur de l'intervalle, où la courbe doit changer de sens des deux côtés. Une borne n'a qu'un seul côté à l'intérieur de l'intervalle : f peut y être encore strictement croissante (ou décroissante) juste avant, sans jamais redescendre après puisqu'il n'y a pas d'« après ». Rien n'exige alors que $f'$ s'y annule pour que ce soit tout de même la plus grande (ou la plus petite) valeur atteinte.",
      },
      {
        enonce:
          "Le maximum local trouvé par le tableau de signes de $f'$ est-il nécessairement le maximum absolu de f sur $[a\\,;b]$ ? Justifie.",
        corrige:
          "Non — rien ne le garantit. Le tableau de signes ne renseigne que sur les variations à l'intérieur de l'intervalle ; il ne compare jamais ces valeurs à celles prises aux bornes. Le maximum absolu est le plus grand nombre parmi TOUTES les valeurs candidates réunies — extremums locaux ET valeurs aux deux bornes — un maximum local peut très bien être dépassé par la valeur à une borne.",
      },
    ],
    'concavite-inflexion': [
      {
        enonce:
          "En quoi un point d'inflexion diffère-t-il fondamentalement d'un extremum local, même si les deux sont des points particuliers de la courbe ?",
        corrige:
          "Un extremum correspond à un changement de DIRECTION ($f'$ change de signe) : la courbe monte puis redescend, ou l'inverse. Un point d'inflexion correspond à un changement de CONCAVITÉ ($f''$ change de signe) : la courbe garde le même sens de variation, mais passe d'une forme de bol à une forme de dôme — sa tangente peut même y être oblique, pas forcément horizontale. Les deux notions reposent sur deux dérivées différentes et ne se recouvrent que par coïncidence.",
      },
      {
        enonce:
          "Pour une fonction polynomiale comme $f(x) = x^3+2$, pourquoi un point critique qui n'est PAS un extremum est-il un point d'inflexion à tangente horizontale ?",
        corrige:
          "Si $f'$ ne change pas de signe en $a$, $f$ continue de croître (ou de décroître) de part et d'autre — ce n'est donc pas un extremum. La tangente y est horizontale et le sens de variation ne change pas : pour un polynôme, la courbe traverse cette tangente au lieu de rebondir sur elle, et $f''$ change de signe en $a$ (pour $x^3+2$ : $f''(x) = 6x$) — c'est une inflexion, à pente nulle. Pour une fonction quelconque, on le vérifie par le signe de $f''$.",
      },
      {
        enonce:
          "La concavité est définie à l'aide de $f'$ (croissante ou décroissante). Pourquoi le signe de $f''$ suffit-il alors à la trouver ?",
        corrige:
          "$f''$ est la dérivée de $f'$. Si $f'' > 0$ sur un intervalle, le théorème « dérivée positive implique fonction strictement croissante », appliqué à $f'$, dit que $f'$ est croissante : la concavité est tournée vers le haut. Si $f'' < 0$, $f'$ est décroissante : concavité vers le bas. Mais un point d'inflexion peut exister là où $f''$ n'existe pas, comme pour $\\sqrt[3]{x}$ en $0$.",
      },
    ],
    'lecture-graphique-fprime': [
      {
        enonce:
          "Sur un graphique de f, sans aucune formule, comment distingues-tu visuellement un simple ralentissement de la croissance d'un véritable extremum ?",
        corrige:
          "Un ralentissement se voit par une pente qui diminue mais reste du MÊME signe — la courbe continue à monter, juste moins vite, sans jamais changer de sens. Un extremum, lui, exige que la courbe change réellement de direction : elle doit arrêter de monter pour redescendre, ou l'inverse. Le critère décisif n'est donc jamais « la pente a changé », mais « la courbe a changé de sens ».",
      },
      {
        enonce:
          "En lisant uniquement un graphique de f, peux-tu distinguer un point d'inflexion à tangente horizontale d'un véritable minimum local ? Comment ?",
        corrige:
          "Oui, en observant le comportement de la courbe de part et d'autre du point à tangente horizontale. Si elle descend avant et remonte après, c'est un minimum. Si elle monte (ou descend) sans interruption des deux côtés, malgré le replat horizontal, c'est un point d'inflexion. Le replat lui-même ne permet jamais de trancher — seul le sens de la courbe autour de lui le permet.",
      },
      {
        enonce:
          "Le graphique de $f'$ suffit-il pour tracer exactement la courbe de $f$ ? Justifie.",
        corrige:
          "Non : $f$ et $f + k$ ont la même dérivée pour tout réel $k$. Le graphique de $f'$ donne les variations, les extremums et la concavité de $f$, mais pas sa hauteur : il faut connaître au moins un point de $f$, par exemple $f(0)$, pour placer la courbe.",
      },
    ],
    'etude-complete-derivees': [
      {
        enonce:
          "Pourquoi faut-il déterminer le domaine de f AVANT de calculer et d'étudier le signe de $f'$, plutôt qu'à la fin pour simplement vérifier ?",
        corrige:
          "Parce que les valeurs exclues du domaine de f sont aussi exclues du domaine de $f'$ — un tableau de signes construit sans cette information risquerait de traiter une valeur interdite comme n'importe quel autre réel, et d'y laisser une flèche de variation enjamber un point où f n'est même pas définie.",
      },
      {
        enonce:
          "Deux morceaux de courbe séparés par une asymptote verticale semblent parfois se prolonger visuellement l'un dans l'autre. Pourquoi le tableau de variations ne doit-il jamais les relier par une seule flèche ?",
        corrige:
          "Parce que f n'est tout simplement pas définie au point d'exclusion : il n'existe aucune valeur $f(a)$ à cet endroit, donc aucune continuité réelle entre les deux morceaux, même si leur allure graphique le suggère. Une flèche affirme implicitement que f est définie et monotone sur tout l'intervalle qu'elle couvre — l'étendre par-dessus une valeur exclue affirmerait quelque chose de faux.",
      },
      {
        enonce:
          "Pour $f(x) = ax^4 + bx^2 + x + 3$, les tangentes en $1$ et en $-1$ sont confondues dès que $b = -2a$. Pourquoi la réponse n'est-elle pas un seul couple $(a\\,;b)$ ?",
        corrige:
          "Les deux tangentes ont toujours le même terme constant $-3a - b + 3$ ; seule l'égalité des pentes impose une condition, $8a + 4b = 0$. Une seule équation pour deux inconnues laisse une infinité de solutions : une famille, $b = -2a$ pour tout réel $a$, avec la tangente commune $y = x + 3 - a$.",
      },
    ],
    // Chantier R3 (points 12–16) : questions de 'derivees-applications' pour les blocs copiés, puis les nouvelles.
    'regle-hospital': [
      {
        enonce: "Pourquoi faut-il vérifier que la limite est bien une forme $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$ avant d'appliquer la règle de L'Hospital ?",
        corrige: "Hors de ces formes, la règle ne s'applique pas et peut donner un résultat faux. Pour $\\dfrac{\\sqrt2-2\\cos x}{\\tan^2 x-1}$ en $\\dfrac{3\\pi}{4}$, le numérateur vaut $2\\sqrt2$ : la limite vaut $+\\infty$ à gauche et $-\\infty$ à droite, alors que la règle donnerait $-\\dfrac{\\sqrt2}{4}$.",
      },
      {
        enonce: "Pourquoi, près de $a$, le quotient $\\dfrac{f(x)}{g(x)}$ de deux fonctions nulles en $a$ ressemble-t-il au quotient $\\dfrac{f'(a)}{g'(a)}$ ?",
        corrige: "Près de $a$, chaque courbe se confond avec sa tangente. Comme $f(a) = g(a) = 0$, on a $f(x) \\approx f'(a)(x-a)$ et $g(x) \\approx g'(a)(x-a)$. Le facteur $(x-a)$ se simplifie dans le quotient, qui vaut alors presque $\\dfrac{f'(a)}{g'(a)}$.",
      },
    ],
    'approximation-newton': [
      {
        enonce: "Pourquoi l'approximation affine $f(a+h) \\approx f(a) + f'(a)\\,h$ devient-elle meilleure quand $h$ diminue ?",
        corrige: "Près de $a$, la courbe et sa tangente se confondent de plus en plus. L'erreur diminue bien plus vite que $h$ : diviser $h$ par 10 divise l'erreur par environ 100. Pour $f(x) = -2x^3+7x^2-9$ en $2$, l'erreur vaut $0{,}052$ pour $h = 0{,}1$ et $0{,}0005$ pour $h = -0{,}01$.",
      },
      {
        enonce: "La méthode de Newton-Raphson donne-t-elle toujours un zéro de $f$ ? Justifie.",
        corrige: "Non. Si une tangente est presque horizontale, la valeur suivante part très loin ; la suite peut aussi tourner en rond. Pour $f(x) = x^3-2x+2$ depuis $x_1 = 0$, on trouve $x_2 = 1$, puis $x_3 = 0$ : on revient au départ. Il faut vérifier que les valeurs se stabilisent.",
      },
    ],
    'optimiser-geometrie': [
      {
        enonce:
          "Pourquoi faut-il toujours utiliser la contrainte pour exprimer la grandeur à optimiser en fonction d'une SEULE variable, avant de pouvoir la dériver ?",
        corrige:
          "La dérivée, telle qu'étudiée dans ce chapitre, ne se définit que pour une fonction d'une seule variable — dériver une expression qui dépend encore de deux variables indépendantes n'a pas de sens ici. La contrainte donnée dans l'énoncé est justement la relation qui permet d'éliminer une variable au profit de l'autre, ramenant le problème à une fonction d'une seule variable.",
      },
      {
        enonce:
          "Trouver x tel que $A'(x) = 0$ suffit-il à garantir que cette valeur donne un MAXIMUM de l'aire plutôt qu'un minimum ? Qu'est-ce qui permet de le confirmer ?",
        corrige:
          "Non — $A'(x) = 0$ ne donne qu'un point critique, un simple candidat. Il faut ensuite confirmer sa nature, par le tableau de signes de $A'$ autour de ce point : $A'$ doit passer de $+$ à $-$ pour un maximum. Sans cette étape, rien ne distingue mathématiquement un maximum d'un minimum, ou même d'un point critique sans extremum.",
      },
      {
        enonce: "Pour la station d'épuration, pourquoi comparer aussi les valeurs de $L$ aux bornes $x = 0$ et $x = 6$ ?",
        corrige: "Sur un intervalle fermé, le minimum peut se trouver à une borne. Ici, $L'$ s'annule en $x = 4$ et passe de $-$ à $+$ : $L(4) = 6\\sqrt2 \\approx 8{,}49$ km est plus petit que $L(0) \\approx 10{,}32$ km et que $L(6) \\approx 9{,}21$ km. La comparaison confirme le minimum.",
      },
    ],
    'cout-marginal-benefice': [
      {
        enonce:
          "Pourquoi la quantité qui maximise la recette $R(x)$ n'est-elle, en général, pas la même que celle qui maximise le bénéfice $B(x)$ ?",
        corrige:
          "Maximiser $R(x)$ seule ignore totalement le coût de production, alors que le bénéfice est $B(x) = R(x)-C(x)$. Une quantité peut augmenter la recette tout en augmentant le coût encore plus vite, ce qui diminue le bénéfice net : $R'(x) = 0$ et $B'(x) = 0$ sont deux conditions portant sur deux fonctions différentes, qui n'ont aucune raison de se résoudre pour la même valeur de x.",
      },
      {
        enonce:
          "Que représente, en termes économiques, l'écart entre le coût marginal discret $C(q+1)-C(q)$ et la dérivée $C'(q)$ ?",
        corrige:
          "$C'(q)$ est une vitesse instantanée de variation du coût exactement au niveau de production q, alors que $C(q+1)-C(q)$ est la variation réelle provoquée par une unité ENTIÈRE supplémentaire — un taux de variation moyen sur tout un intervalle de longueur 1, pas en un seul point. Les deux coïncident seulement dans la limite où l'unité ajoutée serait infinitésimale, ce qu'elle n'est jamais en pratique.",
      },
    ],
    'vitesses-taux-lies': [
      {
        enonce:
          "En quoi la vitesse et l'accélération sont-elles toutes deux des dérivées, mais de nature différente l'une par rapport à l'autre ?",
        corrige:
          "La vitesse $v(t) = s'(t)$ est la dérivée PREMIÈRE de la position : elle mesure le taux de variation instantané de la position. L'accélération $a(t) = v'(t) = s''(t)$ est la dérivée de la vitesse, donc la dérivée SECONDE de la position : elle mesure le taux de variation de la vitesse elle-même, pas de la position directement. Chacune est une dérivée par rapport au temps, mais appliquée à une grandeur différente.",
      },
      {
        enonce:
          "Une vitesse négative signifie-t-elle que le mobile ralentit ? Justifie en reliant ta réponse au signe de l'accélération.",
        corrige:
          "Non — $v(t) < 0$ signifie seulement que le mobile se déplace dans le sens négatif, pas qu'il ralentit. Ralentir signifie que la valeur ABSOLUE de la vitesse diminue, ce qui dépend de la comparaison des signes de $v(t)$ et de $a(t)$ : si les deux sont du même signe, le mobile accélère (même en reculant plus vite) ; s'ils sont de signes opposés, il ralentit. Le signe de v seul ne permet jamais cette conclusion.",
      },
      {
        enonce: "Dans un problème de taux liés, pourquoi ne faut-il remplacer par les valeurs de l'instant qu'après avoir dérivé la relation ?",
        corrige: "La relation, par exemple $V = \\dfrac{\\pi h^3}{12}$, est vraie à tout instant : on peut donc la dériver par rapport au temps. Si l'on remplace d'abord $h$ par $6$, on obtient $V = 18\\pi$, une constante, dont la dérivée vaut $0$ : on perd toute l'information sur les vitesses.",
      },
    ],
  },
  'equations-inequations-trigonometriques': {
  // 5e (6h), « Équations et inéquations trigonométriques » (chantier COURS, 08/12/2026) ; questions des points 4, 5 et 8
  // reprises de 'trigonometrie' (5e 4h).
    'formules-addition': [
      {
        enonce: "Pourquoi $\\sin(a+b)$ n'est-il pas égal, en général, à $\\sin a + \\sin b$ ?",
        corrige: "Le sinus n'est pas une fonction « linéaire » : il ne se distribue pas sur une somme. Un contre-exemple suffit : $\\sin\\dfrac{\\pi}{6} + \\sin\\dfrac{\\pi}{3} = \\dfrac{1}{2} + \\dfrac{\\sqrt{3}}{2} \\approx 1{,}366$, alors que $\\sin\\dfrac{\\pi}{2} = 1$. La bonne formule mélange sinus et cosinus : $\\sin(a+b) = \\sin a\\cos b + \\cos a\\sin b$.",
      },
      {
        enonce: "Dans la démonstration de $\\cos(a-b)$, pourquoi les cordes [AB] et [CP] ont-elles la même longueur ?",
        corrige: "Une rotation de centre O et d'angle $-b$ envoie B sur $P(1\\,;0)$ et A sur le point image de $a - b$, c'est-à-dire C. Une rotation garde les longueurs, donc $AB = CP$. Autrement dit, les deux cordes interceptent des arcs de même mesure $a - b$.",
      },
    ],
    'duplication-carnot': [
      {
        enonce: "Pourquoi $\\cos 2a$ a-t-il trois écritures, et comment choisir la bonne ?",
        corrige: "La formule d'addition donne $\\cos 2a = \\cos^2 a - \\sin^2 a$. L'identité $\\cos^2 a + \\sin^2 a = 1$ permet de remplacer $\\sin^2 a$ ou $\\cos^2 a$ : on obtient $2\\cos^2 a - 1$ ou $1 - 2\\sin^2 a$. On choisit celle qui ne garde qu'une seule fonction, celle de l'énoncé (par exemple pour une équation en $\\cos x$ seulement).",
      },
      {
        enonce: "Pour savoir si une égalité trigonométrique est une identité, pourquoi un seul test raté suffit-il, alors qu'un test réussi ne suffit pas ?",
        corrige: "Une identité doit être vraie pour TOUTES les valeurs permises : une seule valeur où elle est fausse (un contre-exemple) prouve qu'elle n'en est pas une. À l'inverse, une égalité peut être vraie pour une valeur par hasard ($2\\cos^2 x + 2 = 1 - \\sin 2x$ n'est vraie pour aucune valeur, mais d'autres le sont pour quelques-unes) : il faut alors une démonstration, valable pour tout $x$.",
      },
    ],
    'produit-somme': [
      {
        enonce: "Pourquoi les formules de Simpson sont-elles utiles pour résoudre une équation comme $\\sin x + \\sin 3x = 0$ ?",
        corrige: "Elles transforment une SOMME en PRODUIT : $\\sin x + \\sin 3x = 2\\sin 2x\\cos x$. Or on sait résoudre un produit nul (chaque facteur nul), alors qu'une somme de sinus d'angles différents ne se résout pas directement.",
      },
      {
        enonce: "Dans les formules de Simpson, pourquoi trouve-t-on des demi-sommes $\\dfrac{p+q}{2}$ et des demi-différences $\\dfrac{p-q}{2}$ ?",
        corrige: "Elles viennent de $\\sin(a+b) + \\sin(a-b) = 2\\sin a\\cos b$, où l'on renomme $p = a + b$ et $q = a - b$. Pour retrouver $a$ et $b$, on additionne et on soustrait : $a = \\dfrac{p+q}{2}$ et $b = \\dfrac{p-q}{2}$.",
      },
    ],
    'equations-elementaires': [
      {
        enonce: "Pourquoi $\\cos(x)=t$ et $\\sin(x)=t$ ont-elles en général deux familles de solutions, alors que $\\tan(x)=t$ n'en a qu'une seule ?",
        corrige: "Le cercle trigonométrique est symétrique : pour une même ordonnée (sinus), il y a en général deux points distincts, symétriques par rapport à l'axe vertical ; pour une même abscisse (cosinus), deux points symétriques par rapport à l'axe horizontal. tan, définie comme le quotient sin/cos, prend la même valeur en deux points diamétralement opposés du cercle, qui ne forment qu'une seule famille, de période π.",
      },
      {
        enonce: "Pourquoi faut-il diviser par a aussi bien le terme constant que le terme de période ($2k\\pi$) en revenant de u à x ?",
        corrige: "L'équation en u comprend une infinité de solutions, toutes espacées de $2\\pi$ (le « $+2k\\pi$ »). En remplaçant u par ax+b et en isolant x, cet espacement doit lui aussi être divisé par a — sinon, les solutions trouvées en x auraient la mauvaise période ($2\\pi$ au lieu de $2\\pi/a$), une erreur fréquente qui ne touche que la constante sans corriger l'espacement.",
      },
    ],
    'equations-formules': [
      {
        enonce: "Pourquoi ne faut-il jamais diviser les deux membres d'une équation par $\\cos x$ pour « simplifier » ?",
        corrige: "Diviser par $\\cos x$ suppose $\\cos x \\neq 0$ : on perd sans le voir toutes les solutions de $\\cos x = 0$. On met plutôt $\\cos x$ en évidence et on résout le produit nul. Dans une équation homogène, on peut diviser, mais seulement après avoir vérifié que $\\cos x = 0$ ne donne aucune solution.",
      },
      {
        enonce: "Après le changement de variable $t = \\cos x$, pourquoi rejette-t-on une racine comme $t = 2$, sans que ce soit une erreur de calcul ?",
        corrige: "L'équation en $t$ est une équation du second degré ordinaire : ses racines peuvent prendre n'importe quelle valeur. Mais $t$ représente un cosinus, qui reste toujours entre $-1$ et $1$ : $\\cos x = 2$ n'a aucune solution. La racine est juste pour l'équation en $t$, mais ne correspond à aucun angle.",
      },
    ],
    'a-cos-b-sin': [
      {
        enonce: "Pourquoi l'équation $a\\cos x + b\\sin x = c$ n'a-t-elle aucune solution quand $c^2 > a^2 + b^2$ ?",
        corrige: "On a $a\\cos x + b\\sin x = r\\sin(x + \\theta)$ avec $r = \\sqrt{a^2 + b^2}$. Comme un sinus reste entre $-1$ et $1$, cette expression reste entre $-r$ et $r$. Si $|c| > r$, c'est-à-dire $c^2 > a^2 + b^2$, elle ne peut jamais valoir $c$.",
      },
      {
        enonce: "Pour l'armoire de 2,50 m sur 1,50 m, que représentent $r = \\sqrt{2{,}5^2 + 1{,}5^2}$ et l'angle $\\theta$ ?",
        corrige: "$r \\approx 2{,}92$ m est la longueur de la diagonale de l'armoire (Pythagore). $\\theta \\approx 31^\\circ$ est l'angle entre cette diagonale et le grand côté : quand le grand côté fait l'angle $\\alpha$ avec le sol, la diagonale fait l'angle $\\alpha + \\theta$, et la hauteur vaut $r\\sin(\\alpha + \\theta)$.",
      },
    ],
    'inequations-trigonometriques': [
      {
        enonce: "Pourquoi les solutions d'une inéquation trigonométrique sont-elles des intervalles, alors que celles d'une équation sont des points ?",
        corrige: "Une équation $\\sin u = m$ demande une hauteur précise : seuls un ou deux points du cercle conviennent. Une inéquation $\\sin u < m$ demande toutes les hauteurs plus petites : tout un arc du cercle convient. Un arc correspond à un intervalle d'angles, répété à chaque tour.",
      },
      {
        enonce: "Pour $\\sin 3x < \\dfrac{1}{2}$, pourquoi écrit-on l'arc de $\\dfrac{5\\pi}{6}$ à $\\dfrac{13\\pi}{6}$, et pas de $\\dfrac{5\\pi}{6}$ à $\\dfrac{\\pi}{6}$ ?",
        corrige: "Un encadrement $\\alpha < u < \\beta$ demande $\\alpha < \\beta$. En partant de $\\dfrac{5\\pi}{6}$ et en tournant dans le sens positif, on passe par le bas du cercle et on arrive au point de $\\dfrac{\\pi}{6}$ après avoir dépassé $2\\pi$ : ce point correspond alors à $\\dfrac{\\pi}{6} + 2\\pi = \\dfrac{13\\pi}{6}$.",
      },
    ],
    'extremums-sinusoide': [
      {
        enonce: "Pourquoi la période « effective » des extremums réunis (maximums et minimums) est-elle la moitié de celle des maximums seuls ?",
        corrige: "Une oscillation atteint un maximum ET un minimum à chaque tour complet (période $2\\pi$ en u pour chacun séparément). En acceptant l'un OU l'autre, on en croise donc deux fois plus souvent dans le même intervalle — la période entre deux extremums quelconques, maximum ou minimum, est divisée par deux.",
      },
      {
        enonce: "Pourquoi « donne les maximums » et « donne tous les extremums » ne correspondent-ils jamais à la même formule ?",
        corrige: "Les maximums seuls viennent de la condition $\\sin(u)=1$ (une seule famille, période $2\\pi$). Tous les extremums réunis viennent de $|\\sin(u)|=1$, c'est-à-dire $\\sin(u)=\\pm1$ (les deux familles ensemble, période effective $\\pi$) — deux conditions mathématiquement différentes, qui donnent donc deux formules différentes.",
      },
    ],
  },
  'orthogonalite-espace': {
  // 5e (6h), « Orthogonalité dans l'espace » (chantier COURS, 13/12/2026).
    'droites-orthogonales': [
      {
        enonce: "Pourquoi deux droites gauches peuvent-elles être orthogonales, alors qu'elles ne se coupent pas ?",
        corrige: "L'orthogonalité ne dépend que des directions. On fait glisser l'une des droites, parallèlement à elle-même, jusqu'à un point de l'autre : si cette parallèle coupe l'autre droite à angle droit, les deux droites sont orthogonales. Exemple : dans un cube, $(CG) \\parallel (BF)$ et $(BF) \\perp (AB)$, donc $(CG)$ et $(AB)$ sont orthogonales et gauches.",
      },
      {
        enonce: "Quelle est la différence entre « perpendiculaires » et « orthogonales » pour deux droites de l'espace ?",
        corrige: "Deux droites perpendiculaires se coupent à angle droit : elles sont orthogonales ET coplanaires. Deux droites orthogonales peuvent aussi être gauches (elles ne se coupent pas). « Perpendiculaires » est donc un cas particulier de « orthogonales ».",
      },
    ],
    'droite-perpendiculaire-plan': [
      {
        enonce: "Pour montrer qu'une droite est perpendiculaire à un plan, pourquoi une seule droite du plan ne suffit-elle pas, alors que deux droites sécantes suffisent ?",
        corrige: "Une droite peut être orthogonale à une droite d'un plan en restant penchée (la porte de Boris, vérifiée avec une seule équerre). Avec deux droites sécantes, le critère de perpendicularité garantit qu'elle est orthogonale à TOUTES les droites du plan. Il faut qu'elles soient sécantes : deux droites parallèles du plan donnent la même direction et ne suffisent pas.",
      },
      {
        enonce: "Pourquoi deux droites perpendiculaires à un même plan sont-elles parallèles ?",
        corrige: "Par le pied de la seconde, on mène la parallèle à la première : elle est perpendiculaire au plan, car seule la direction compte. Or par un point il ne passe qu'une perpendiculaire à un plan : cette parallèle est donc la seconde droite.",
      },
    ],
    'critere-droites-orthogonales': [
      {
        enonce: "Comment le critère d'orthogonalité permet-il de montrer que deux droites gauches sont orthogonales sans tracer de parallèle ?",
        corrige: "On cherche un plan qui contient la première droite et qui est perpendiculaire à la seconde. On le prouve avec deux droites sécantes de ce plan orthogonales à la seconde. Alors la seconde, perpendiculaire au plan, est orthogonale à toutes ses droites, donc à la première.",
      },
      {
        enonce: "Dans un tétraèdre régulier, pourquoi deux arêtes opposées sont-elles orthogonales ?",
        corrige: "Pour $[AB]$ et $[SC]$ : les triangles $ABS$ et $ABC$ sont isocèles en $S$ et en $C$. Avec $M$ milieu de $[AB]$, $(SM) \\perp (AB)$ et $(CM) \\perp (AB)$, donc $(AB)$ est perpendiculaire au plan $(SCM)$, qui contient $(SC)$.",
      },
    ],
    'plans-perpendiculaires': [
      {
        enonce: "Pourquoi la porte d'une pièce reste-t-elle perpendiculaire au sol, quelle que soit son ouverture ?",
        corrige: "Le plan de la porte contient toujours l'axe des charnières, qui est vertical, donc perpendiculaire au sol. Par définition, un plan qui contient une droite perpendiculaire à un autre plan lui est perpendiculaire.",
      },
      {
        enonce: "Pour appliquer le critère de perpendicularité de deux plans, pourquoi le plan $\\gamma$ doit-il être perpendiculaire à leur droite commune ?",
        corrige: "Un plan quelconque coupe les deux plans suivant deux droites dont l'angle n'est pas celui des plans : il dépend de l'inclinaison de $\\gamma$. Seul un plan perpendiculaire à la droite commune donne le « vrai » angle entre les deux plans ; un seul tel plan suffit.",
      },
    ],
    'perpendiculaire-commune': [
      {
        enonce: "Pourquoi la perpendiculaire commune n'a-t-elle de sens que pour deux droites gauches ?",
        corrige: "Deux droites parallèles ont une infinité de perpendiculaires communes (toutes les perpendiculaires à l'une, dans leur plan). Deux droites sécantes se coupent déjà : la perpendiculaire au plan qu'elles forment en leur point commun les coupe toutes deux, mais la notion n'apporte rien. Pour deux droites gauches, il en existe une et une seule.",
      },
      {
        enonce: "Dans la construction de la perpendiculaire commune à $a$ et $b$, pourquoi la droite $b$ perce-t-elle forcément le plan $\\alpha$ ?",
        corrige: "Sinon, $b$, qui est dans $\\beta$, ne rencontrerait pas la droite $e = \\alpha \\cap \\beta$ et lui serait parallèle. Or $e \\parallel a$ : on aurait $b \\parallel a$, ce qui est impossible puisque $a$ et $b$ sont gauches.",
      },
    ],
    'distances': [
      {
        enonce: "Pourquoi le pied de la perpendiculaire est-il le point du plan le plus proche du point donné ?",
        corrige: "Pour tout autre point $X$ du plan, le triangle formé par le point $A$, le pied $B$ et $X$ est rectangle en $B$. L'hypoténuse $[AX]$ est plus longue que le côté $[AB]$ : $|AX| > |AB|$.",
      },
      {
        enonce: "Pourquoi la distance entre deux droites gauches $a$ et $b$ est-elle égale à la distance de n'importe quel point de $a$ au plan qui contient $b$ et qui est parallèle à $a$ ?",
        corrige: "Dans la construction de la perpendiculaire commune, le point $A$ de $a$ est quelconque. La perpendiculaire $d$ menée de $A$ au plan $\\beta$ et la perpendiculaire commune $(EC)$ sont parallèles et forment avec $a$ et $e$ un rectangle : elles ont la même longueur.",
      },
    ],
    'plan-mediateur': [
      {
        enonce: "Quelle est la différence entre la médiatrice d'un segment et son plan médiateur ?",
        corrige: "Dans un plan, les points à égale distance de $A$ et de $B$ forment une droite, la médiatrice de $[AB]$. Dans l'espace, ils forment un plan, le plan médiateur : perpendiculaire à $(AB)$, passant par le milieu de $[AB]$. Chaque médiatrice tracée dans un plan qui contient $(AB)$ est incluse dans ce plan médiateur.",
      },
      {
        enonce: "Pourquoi trois points non alignés, chacun à égale distance de $A$ et de $B$, suffisent-ils pour obtenir une droite perpendiculaire à $(AB)$ ?",
        corrige: "Ces trois points sont dans le plan médiateur de $[AB]$ : ils le déterminent. Ce plan est perpendiculaire à $(AB)$, donc toute droite qu'ils déterminent, incluse dans ce plan, est orthogonale à $(AB)$.",
      },
    ],
  },
  'geometrie-analytique-espace': {
  // 5e (6h), « Géométrie analytique de l'espace » (chantier COURS, 14/12/2026).
    'vecteur-directeur-droite': [
      {
        enonce: "Pourquoi une droite a-t-elle une infinité d'équations vectorielles ?",
        corrige: "On peut partir de n'importe quel point de la droite et prendre n'importe quel multiple non nul d'un vecteur directeur. Seule la valeur du paramètre associée à chaque point change.",
      },
    ],
    'equations-parametriques-droite': [
      {
        enonce: "Comment vérifie-t-on qu'un point est sur une droite donnée par des équations paramétriques ?",
        corrige: "On trouve $\\lambda$ avec une coordonnée, puis on vérifie que ce même $\\lambda$ donne les deux autres coordonnées. S'il faut deux valeurs différentes de $\\lambda$, le point n'est pas sur la droite.",
      },
    ],
    'equations-cartesiennes-droite': [
      {
        enonce: "Pourquoi faut-il deux équations cartésiennes pour décrire une droite de l'espace ?",
        corrige: "Une seule équation $ax + by + cz = d$ décrit un plan. Une droite est l'intersection de deux plans non parallèles : il faut donc deux équations.",
      },
    ],
    'equations-plan': [
      {
        enonce: "Pourquoi les deux vecteurs directeurs d'un plan ne doivent-ils pas être parallèles ?",
        corrige: "S'ils étaient parallèles, $\\lambda\\vec{u} + \\mu\\vec{v}$ serait toujours un multiple de $\\vec{u}$ : on ne décrirait qu'une droite, pas un plan.",
      },
    ],
    'equation-cartesienne-plan': [
      {
        enonce: "Pourquoi l'équation cartésienne d'un plan n'est-elle pas unique ?",
        corrige: "Si on multiplie les deux côtés de l'équation par un même réel non nul, on obtient une équation vérifiée par les mêmes points : elle décrit le même plan.",
      },
    ],
    'vecteur-normal': [
      {
        enonce: "Le vecteur $(a\\,;b\\,;c)$ est-il un vecteur directeur du plan $ax + by + cz = d$ ?",
        corrige: "Non. C'est un vecteur normal : il est perpendiculaire au plan. Les vecteurs directeurs du plan sont orthogonaux à $(a\\,;b\\,;c)$.",
      },
    ],
    'traces-plan': [
      {
        enonce: "Que peut-on dire du plan $4x + 3z = 12$, qui n'a pas de terme en $y$ ?",
        corrige: "L'équation ne dit rien sur $y$ : si un point est dans le plan, tous les points obtenus en changeant son $y$ y sont aussi. Le plan est parallèle à l'axe $Oy$.",
      },
    ],
    'matrices-determinants': [
      {
        enonce: "Pourquoi la règle de Sarrus ne sert-elle pas pour un déterminant d'ordre 4 ?",
        corrige: "La règle de Sarrus ne vaut qu'à l'ordre 3 : elle donne exactement les six produits du déterminant d'ordre 3. À l'ordre 4, on développe suivant une ligne ou une colonne.",
      },
    ],
    'mineurs-cofacteurs': [
      {
        enonce: "Pourquoi choisit-on de développer suivant une ligne ou une colonne qui contient des zéros ?",
        corrige: "Un terme nul donne un produit nul : on n'a pas besoin de calculer son cofacteur. Il y a donc moins de déterminants d'ordre 2 à calculer.",
      },
    ],
    'proprietes-determinants': [
      {
        enonce: "Pourquoi un déterminant qui a deux lignes égales est-il nul ?",
        corrige: "Échanger ces deux lignes change le signe du déterminant, mais donne la même matrice. Donc $\\det A = -\\det A$, et $\\det A = 0$.",
      },
    ],
    'plan-par-determinant': [
      {
        enonce: "Pourquoi le déterminant de l'équation d'un plan est-il nul pour un point $P$ du plan ?",
        corrige: "Pour un point du plan, $\\vec{AP} = \\lambda\\vec{u} + \\mu\\vec{v}$ : la première colonne est une combinaison des deux autres, et un tel déterminant est nul.",
      },
    ],
    'parallelisme-orthogonalite': [
      {
        enonce: "Une droite parallèle à un plan a-t-elle un vecteur directeur colinéaire au vecteur normal du plan ?",
        corrige: "Non : son vecteur directeur est orthogonal au vecteur normal. S'il était colinéaire au vecteur normal, la droite serait perpendiculaire au plan.",
      },
    ],
    'intersections': [
      {
        enonce: "Que signifie l'équation $0\\lambda = 14$ obtenue en coupant une droite et un plan ?",
        corrige: "Aucune valeur de $\\lambda$ ne convient : la droite et le plan n'ont aucun point commun. La droite est parallèle au plan, sans être dedans.",
      },
    ],
    'distances': [
      {
        enonce: "Pourquoi la distance d'un point à un plan se mesure-t-elle le long de la perpendiculaire ?",
        corrige: "Pour tout autre point $M$ du plan, le triangle $PQM$ est rectangle en $Q$ : l'hypoténuse $[PM]$ est plus longue que $[PQ]$. La plus petite distance est donc $|PQ|$.",
      },
    ],
    'perpendiculaire-commune': [
      {
        enonce: "Quelles conditions donnent les pieds $P_1$ et $P_2$ de la perpendiculaire commune à deux droites gauches ?",
        corrige: "$P_1$ est sur $d_1$, $P_2$ est sur $d_2$, et $\\vec{P_1P_2}$ est orthogonal aux deux vecteurs directeurs : $\\vec{P_1P_2} \\cdot \\vec{u_1} = 0$ et $\\vec{P_1P_2} \\cdot \\vec{u_2} = 0$.",
      },
    ],
    'systemes-substitution': [
      {
        enonce: "Pourquoi un système linéaire ne peut-il pas avoir exactement deux solutions ?",
        corrige: "Si $X$ et $Y$ sont deux solutions, tous les triplets $X + t(Y - X)$ sont aussi des solutions : il y en a une infinité.",
      },
    ],
    'methode-gauss': [
      {
        enonce: "Que conclure si la dernière ligne de la matrice échelonnée est $(0\\ \\ 0\\ \\ 0 \\mid 5)$ ?",
        corrige: "Elle correspond à l'équation $0z = 5$, impossible. Le système n'a aucune solution : $S = \\varnothing$.",
      },
    ],
    'regle-cramer': [
      {
        enonce: "Le système est-il impossible quand $\\det A = 0$ ?",
        corrige: "Pas forcément. Il n'a pas de solution unique : il est impossible ou il a une infinité de solutions. La méthode de Gauss permet de trancher.",
      },
    ],
    'interpretation-geometrique': [
      {
        enonce: "Que représente un système de trois équations à trois inconnues simplement indéterminé ?",
        corrige: "Trois plans qui ont une droite commune. Deux d'entre eux peuvent être confondus.",
      },
    ],
    'discussion-parametre': [
      {
        enonce: "Pourquoi faut-il étudier à part les valeurs du paramètre qui annulent $\\det A$ ?",
        corrige: "Pour ces valeurs, la règle de Cramer ne s'applique pas : on ne peut pas diviser par $\\det A$. On remplace le paramètre et on résout le système obtenu.",
      },
    ],
  },
  'geometrie-vectorielle': {
  // 5e (6h), « Géométrie vectorielle du plan et de l'espace » (chantier COURS, 13/12/2026).
    'repere-espace': [
      {
        enonce: "Pourquoi faut-il trois coordonnées pour repérer un point de l'espace, et seulement deux dans le plan ?",
        corrige: "Dans le plan, deux directions suffisent : avancer selon $Ox$ et selon $Oy$. Dans l'espace, il faut aussi monter ou descendre : c'est la cote, lue sur l'axe $Oz$. Trois axes perpendiculaires deux à deux donnent trois coordonnées.",
      },
      {
        enonce: "Comment place-t-on le point $A(1\\,;2\\,;3)$ dans un repère de l'espace ?",
        corrige: "On place d'abord $A'(1\\,;2\\,;0)$ dans le plan $xOy$, puis on monte de $3$ parallèlement à $Oz$. $A$ est le sommet opposé à $O$ du parallélépipède construit sur $1$, $2$ et $3$.",
      },
    ],
    'vecteurs-espace': [
      {
        enonce: "Pourquoi tout ce que l'on sait des vecteurs du plan reste-t-il vrai dans l'espace ?",
        corrige: "Deux représentants d'un même vecteur forment un parallélogramme, qui est toujours dans un plan. Et deux vecteurs dessinés à partir d'un même point sont aussi dans un plan : on y raisonne comme en géométrie plane.",
      },
      {
        enonce: "$\\vec{AB} = \\vec{CD}$ : quel quadrilatère est un parallélogramme, et pourquoi pas $ABCD$ ?",
        corrige: "C'est $ABDC$ : on part de $A$, on va en $B$ avec $\\vec{AB}$, puis on revient de $D$ à $C$. Pour $ABCD$, il faudrait $\\vec{AB} = \\vec{DC}$.",
      },
    ],
    'somme-chasles': [
      {
        enonce: "Que dit la relation de Chasles et pourquoi reste-t-elle vraie dans l'espace ?",
        corrige: "$\\vec{AB} + \\vec{BC} = \\vec{AC}$ : aller de $A$ à $B$ puis de $B$ à $C$ revient à aller de $A$ à $C$. Les trois points $A$, $B$, $C$ sont toujours dans un même plan, où la règle est celle du plan.",
      },
      {
        enonce: "Pourquoi la somme de trois vecteurs de même origine est-elle la diagonale d'un parallélépipède ?",
        corrige: "$\\vec{u} + \\vec{v}$ est la diagonale du parallélogramme construit sur $\\vec{u}$ et $\\vec{v}$. En lui ajoutant $\\vec{w}$, on monte parallèlement à $\\vec{w}$ jusqu'au sommet opposé du parallélépipède construit sur les trois vecteurs.",
      },
    ],
    'produit-reel': [
      {
        enonce: "Quel est l'effet d'un nombre négatif $k$ sur un vecteur $\\vec{u}$ ?",
        corrige: "$k\\vec{u}$ garde la direction de $\\vec{u}$, prend le sens contraire, et sa norme est multipliée par $|k|$.",
      },
      {
        enonce: "Pourquoi peut-on « calculer comme en algèbre » avec des vecteurs et des nombres ?",
        corrige: "Grâce aux propriétés : associativité mixte $r(s\\vec{v}) = (rs)\\vec{v}$ et les deux distributivités. On peut donc développer, mettre en évidence et regrouper, comme avec des lettres.",
      },
    ],
    'composantes': [
      {
        enonce: "Pourquoi les composantes de $\\vec{AB}$ se calculent-elles par « arrivée moins départ » ?",
        corrige: "Pour aller de $A$ à $B$, il faut avancer de $x_B - x_A$ selon $Ox$, de $y_B - y_A$ selon $Oy$ et de $z_B - z_A$ selon $Oz$. Écrire $A - B$ donnerait les composantes de $\\vec{BA}$, le vecteur opposé.",
      },
      {
        enonce: "Pourquoi le centre de gravité d'un triangle a-t-il pour coordonnées les moyennes de celles des sommets ?",
        corrige: "Il est aux deux tiers de la médiane issue de $A$ : $\\vec{AG} = \\dfrac{2}{3}\\vec{AM'}$, avec $M'$ milieu de $[BC]$. En calculant composante par composante, on trouve $x_G = \\dfrac{x_A + x_B + x_C}{3}$, et de même pour $y_G$ et $z_G$.",
      },
    ],
    'norme-distance': [
      {
        enonce: "Pourquoi la norme d'un vecteur de l'espace vaut-elle $\\sqrt{x^2 + y^2 + z^2}$ ?",
        corrige: "On applique Pythagore deux fois. Sur le sol, le projeté $P'$ de $P$ est à la distance $\\sqrt{x^2 + y^2}$ de $O$. Puis le triangle $OP'P$ est rectangle en $P'$, avec $|P'P| = |z|$, d'où $|OP|^2 = x^2 + y^2 + z^2$.",
      },
      {
        enonce: "Après plusieurs déplacements, pourquoi n'additionne-t-on pas les longueurs pour connaître la distance au départ ?",
        corrige: "Les déplacements ont des directions différentes : la distance en ligne droite est la norme de la somme des vecteurs, toujours plus petite ou égale à la somme des longueurs.",
      },
    ],
    'colinearite-alignement': [
      {
        enonce: "Dans l'espace, pourquoi deux composantes proportionnelles ne suffisent-elles pas à montrer que deux vecteurs sont colinéaires ?",
        corrige: "Il faut un même réel $k$ pour les trois composantes. $\\begin{pmatrix} 1 \\\\ 2 \\\\ 3 \\end{pmatrix}$ et $\\begin{pmatrix} 2 \\\\ 4 \\\\ 5 \\end{pmatrix}$ ont les deux premières composantes dans le rapport $2$, mais pas la troisième : ils ne sont pas colinéaires.",
      },
      {
        enonce: "Comment montrer que trois points sont alignés sans repère ?",
        corrige: "On choisit trois vecteurs de base (par exemple trois arêtes d'un parallélépipède issues d'un même sommet), on exprime $\\vec{AB}$ et $\\vec{AC}$ avec eux grâce à Chasles, puis on montre que $\\vec{AC} = k\\vec{AB}$. Le point commun $A$ donne l'alignement.",
      },
    ],
    'coplanarite': [
      {
        enonce: "Quelle différence y a-t-il entre trois vecteurs colinéaires et trois vecteurs coplanaires ?",
        corrige: "Colinéaires : ils ont tous la même direction. Coplanaires : on peut les dessiner dans un même plan à partir d'un même point, autrement dit l'un s'écrit avec les deux autres. Trois vecteurs colinéaires sont coplanaires, mais pas l'inverse.",
      },
      {
        enonce: "Pour savoir si $D$ est dans le plan $(ABC)$, pourquoi résout-on un système avec deux composantes puis vérifie-t-on la troisième ?",
        corrige: "On cherche $r$ et $s$ tels que $\\vec{AD} = r\\vec{AB} + s\\vec{AC}$ : trois équations pour deux inconnues. Deux équations donnent $r$ et $s$ ; la troisième dit si ces valeurs marchent aussi, autrement dit si $D$ est bien dans le plan.",
      },
    ],
    'travail-force': [
      {
        enonce: "Pourquoi une force perpendiculaire au déplacement ne travaille-t-elle pas ?",
        corrige: "Sa composante efficace, le long du déplacement, vaut $F\\cos 90^\\circ = 0$. Elle ne pousse ni ne freine l'objet dans le sens du mouvement : $W = F \\cdot d \\cdot \\cos 90^\\circ = 0$.",
      },
      {
        enonce: "Quand le travail d'une force est-il résistant ?",
        corrige: "Quand l'angle $\\theta$ entre la force et le déplacement dépasse $90^\\circ$ : $\\cos\\theta < 0$, donc $W < 0$. La force freine l'objet, comme des freins ou un frottement.",
      },
    ],
    'produit-scalaire': [
      {
        enonce: "Pourquoi dit-on que le produit scalaire est un « nombre » et non un vecteur ?",
        corrige: "$\\vec{u} \\cdot \\vec{v} = \\|\\vec{u}\\| \\cdot \\|\\vec{v}\\| \\cdot \\cos\\theta$ est un produit de trois nombres réels. La somme de deux vecteurs ou le produit d'un vecteur par un réel donnent un vecteur, mais le produit scalaire donne un réel, un « scalaire ».",
      },
      {
        enonce: "Pourquoi le produit scalaire de deux vecteurs de normes $3$ et $2$ ne peut-il pas valoir $7$ ?",
        corrige: "$\\vec{u} \\cdot \\vec{v} = 6\\cos\\theta$ et un cosinus est compris entre $-1$ et $1$ : le produit scalaire est donc compris entre $-6$ et $6$.",
      },
    ],
    'projection-orthogonale': [
      {
        enonce: "Pourquoi peut-on remplacer $\\vec{AC}$ par $\\vec{AE}$, sa projection orthogonale sur $(AB)$, dans $\\vec{AB} \\cdot \\vec{AC}$ ?",
        corrige: "Dans le triangle $AEC$ rectangle en $E$, $|AE| = |AC| \\cdot |\\cos\\theta|$. Le produit $|AB| \\cdot |AC| \\cdot \\cos\\theta$ vaut donc $\\pm|AB| \\cdot |AE|$, avec le signe $+$ si $\\vec{AE}$ a le sens de $\\vec{AB}$, $-$ sinon.",
      },
      {
        enonce: "Dans un cube, pourquoi $\\vec{AC} \\cdot \\vec{AG} = |AC|^2$ ?",
        corrige: "$(GC)$ est perpendiculaire à la base, donc à $(AC)$ : le projeté de $G$ sur $(AC)$ est $C$. Donc $\\vec{AC} \\cdot \\vec{AG} = \\vec{AC} \\cdot \\vec{AC} = |AC|^2$.",
      },
    ],
    'proprietes-produit-scalaire': [
      {
        enonce: "Pourquoi $\\vec{u} \\cdot \\vec{v} = 0$ n'implique-t-il pas que $\\vec{u}$ ou $\\vec{v}$ soit nul ?",
        corrige: "Deux vecteurs non nuls qui forment un angle droit ont un produit scalaire nul, car $\\cos 90^\\circ = 0$. Le produit scalaire n'est pas un produit de nombres : on ne peut pas utiliser la règle du produit nul.",
      },
      {
        enonce: "D'où vient l'inégalité de Cauchy-Schwarz ?",
        corrige: "$|\\vec{u} \\cdot \\vec{v}| = \\|\\vec{u}\\| \\cdot \\|\\vec{v}\\| \\cdot |\\cos\\theta|$ et $|\\cos\\theta| \\leq 1$. L'égalité a lieu seulement pour des vecteurs colinéaires ($\\theta = 0^\\circ$ ou $180^\\circ$).",
      },
    ],
    'produit-scalaire-composantes': [
      {
        enonce: "Pourquoi le repère doit-il être orthonormé pour écrire $\\vec{u} \\cdot \\vec{v} = x_u x_v + y_u y_v + z_u z_v$ ?",
        corrige: "La démonstration utilise $\\vec{i} \\cdot \\vec{i} = 1$ (unité de longueur $1$) et $\\vec{i} \\cdot \\vec{j} = 0$ (axes perpendiculaires). Dans un repère qui n'est pas orthonormé, les produits croisés ne s'annulent pas.",
      },
      {
        enonce: "Comment retrouve-t-on la formule de la norme à partir du produit scalaire ?",
        corrige: "$\\|\\vec{u}\\|^2 = \\vec{u} \\cdot \\vec{u} = x_u^2 + y_u^2 + z_u^2$, donc $\\|\\vec{u}\\| = \\sqrt{x_u^2 + y_u^2 + z_u^2}$.",
      },
    ],
    'angle-vecteurs': [
      {
        enonce: "Comment savoir, sans calculatrice, si l'angle entre deux vecteurs est aigu ou obtus ?",
        corrige: "On regarde le signe du produit scalaire : positif, l'angle est aigu ; négatif, il est obtus ; nul, il est droit. Les normes sont positives et ne changent pas le signe de $\\cos\\theta$.",
      },
      {
        enonce: "Pourquoi l'angle entre deux liaisons du méthane vaut-il environ $109{,}47^\\circ$ ?",
        corrige: "Avec le carbone au centre d'un cube et deux hydrogènes en $(1\\,;1\\,;1)$ et $(1\\,;-1\\,;-1)$, $\\cos\\theta = \\dfrac{1 - 1 - 1}{\\sqrt{3} \\cdot \\sqrt{3}} = -\\dfrac{1}{3}$, d'où $\\theta \\approx 109{,}47^\\circ$.",
      },
    ],
    'vecteurs-orthogonaux': [
      {
        enonce: "Comment trouve-t-on tous les vecteurs du plan orthogonaux à $\\begin{pmatrix} a \\\\ b \\end{pmatrix}$ ?",
        corrige: "$\\begin{pmatrix} x \\\\ y \\end{pmatrix}$ est orthogonal si $ax + by = 0$. Les solutions sont les multiples de $\\begin{pmatrix} -b \\\\ a \\end{pmatrix}$ : on échange les composantes et on change un signe.",
      },
      {
        enonce: "Pourquoi deux vecteurs non nuls colinéaires ne sont-ils jamais orthogonaux ?",
        corrige: "Si $\\vec{v} = k\\vec{u}$ avec $k \\neq 0$, alors $\\vec{u} \\cdot \\vec{v} = k\\|\\vec{u}\\|^2$, qui n'est pas nul car $k \\neq 0$ et $\\vec{u} \\neq \\vec{0}$.",
      },
    ],
    'al-kashi': [
      {
        enonce: "Pourquoi le théorème d'Al Kashi est-il un « Pythagore généralisé » ?",
        corrige: "$a^2 = b^2 + c^2 - 2bc\\cos\\widehat{A}$ : si l'angle $\\widehat{A}$ est droit, $\\cos\\widehat{A} = 0$ et il reste $a^2 = b^2 + c^2$, le théorème de Pythagore.",
      },
      {
        enonce: "Pourquoi la formule de la somme de deux forces a-t-elle un « + », alors qu'Al Kashi a un « − » ?",
        corrige: "Avec le produit scalaire : $\\|\\vec{F_1} + \\vec{F_2}\\|^2 = F_1^2 + 2\\,\\vec{F_1} \\cdot \\vec{F_2} + F_2^2$ et $\\vec{F_1} \\cdot \\vec{F_2} = F_1F_2\\cos\\theta$. Dans le triangle des forces, l'angle vaut $180^\\circ - \\theta$, et $\\cos(180^\\circ - \\theta) = -\\cos\\theta$.",
      },
    ],
    'applications-geometriques': [
      {
        enonce: "Quelle est la démarche pour démontrer un angle droit avec le produit scalaire ?",
        corrige: "On traduit l'angle droit par un produit scalaire nul, on choisit quelques vecteurs de base issus d'un même point, on exprime les autres avec eux par Chasles, puis on développe le produit scalaire jusqu'à obtenir $0$.",
      },
      {
        enonce: "Pourquoi l'ensemble des points $M$ tels que $\\vec{MA} \\cdot \\vec{MB} = 0$ est-il un cercle (ou une sphère) ?",
        corrige: "Avec $I$ milieu de $[AB]$ : $\\vec{MA} \\cdot \\vec{MB} = |MI|^2 - |IA|^2$. Il est nul exactement quand $|MI| = |IA|$ : les points $M$ sont à la distance $|IA|$ de $I$, sur le cercle (plan) ou la sphère (espace) de diamètre $[AB]$.",
      },
    ],
  },
}

/** `[]` pour une section absente de la table — même convention que `deriveQuestionsOuvertes`. */
export function deriveQuestionsComprehension(chapitreSlug: string, sectionId: string): QuestionOuverte[] {
  const questions = QUESTIONS_COMPREHENSION[chapitreSlug]?.[sectionId] ?? []
  return questions.map((q) => ({ enonce: parseRichText(q.enonce), corrige: [parseRichText(q.corrige)] }))
}

export type TypeQuestionEvaluation = 'formule' | 'demonstration' | 'comprehension' | 'vraiFaux' | 'exercice'
export type Processus = 1 | 2 | 3

export interface LigneSelection {
  /** Chapitre d'origine de la ligne (voir `ChapitreAvecSections`, `buildEvaluationUrl`) — nécessaire
   * dès qu'une sélection couvre plusieurs chapitres : `sectionId` seul n'est PAS unique entre deux
   * chapitres (ex. chapitre 1 et chapitre 2 de 6e ont chacun une section `equations`), donc toute
   * correspondance ligne↔section DOIT filtrer sur les deux clés. */
  chapitreSlug: string
  sectionId: string
  processus: Processus
  type: TypeQuestionEvaluation
  /** Discriminateur secondaire, requis dès qu'une section a PLUSIEURS générateurs
   * (`type==='exercice'`, valeur = `generatorId`) ou PLUSIEURS thèmes vrai/faux
   * (`type==='vraiFaux'`, valeur = `quizTheme`) — voir `generateursPourSection`/
   * `themesPourSection`. Une section n'a jamais plus d'une ligne `formule`/`demonstration`/`comprehension`,
   * `cle` y reste donc absent. */
  cle?: string
  /** Réservé à `formule` / `demonstration` : questions CHOISIES par le professeur (ids de
   * `QuestionOuverte.id`). Non vide → exactement ces questions, les mêmes dans toutes les séries
   * (décision de l'utilisateur : une démonstration longue pour la série A et une courte pour la
   * série B serait injuste) ; `nombre` vaut alors `choix.length`. Vide/absent → tirage au hasard. */
  choix?: string[]
  /** Points PAR question choisie (clé = id de `choix`) : une démonstration longue peut valoir plus
   * qu'une courte (décision de l'utilisateur). Absent pour une question → `points` de la ligne. */
  pointsParChoix?: Record<string, number>
  /** 0 = ligne non incluse. Pour `type==='exercice'`, DÉRIVÉ automatiquement de la somme de
   * `parVariante` (jamais éditable directement dans ce cas) — voir `sommeParVariante`. */
  nombre: number
  /** Réservé à `type==='exercice'` — nombre d'exercices PAR FAMILLE/VARIANTE forcée (clé = `id` du
   * catalogue, voir `catalogueVariantesExercice`), pour un contrôle fin plutôt qu'un total tiré au
   * hasard parmi toutes les familles. Absent (ou vide) pour les autres types. */
  parVariante?: Record<string, number>
  /** Réservé à `type==='exercice'` (évaluation) : case « inclure un cas particulier » — par défaut
   * seules des instances complètes sont tirées (voir `libelleCasParticulier`). */
  inclureCasParticulier?: boolean
  /** Réservé à `type==='exercice'` (évaluation) : paramètres DÉCOCHÉS par le professeur (ids de
   * `parametresAuChoix`) — absents de toutes les instances de la ligne. Vide = tous inclus.
   * ANCIEN format (une valeur pour toute la ligne), gardé pour relire les plans enregistrés :
   * remplacé par `parametresExclusParVariante` / `casParticulierParVariante`. */
  parametresExclus?: string[]
  /** Réglages PAR VARIANTE (clé = celle de `parVariante`, décision de l'utilisateur) : paramètres
   * décochés pour les questions de CETTE variante. Une variante peut être DUPLIQUÉE pour recevoir
   * d'autres réglages (clé « id~2 », « id~3 »… — voir `varianteDeCle`). */
  parametresExclusParVariante?: Record<string, string[]>
  /** Case « inclure un cas particulier » PAR VARIANTE : la dernière question de cette variante. */
  casParticulierParVariante?: Record<string, boolean>
  /** Points par question. Pour `type==='exercice'`, sert de SEUL repli quand une variante n'a pas
   * encore d'entrée dans `pointsParVariante` (ex. juste après avoir forcé un nombre sur une
   * nouvelle variante) — l'édition réelle du barème passe alors par `pointsParVariante`, jamais
   * cette valeur directement. Pour les autres types (sans notion de variante), c'est le seul champ
   * de barème et reste directement éditable. */
  points: number
  /** Réservé à `type==='exercice'` — barème PAR FAMILLE/VARIANTE (clé = `id` du catalogue, même
   * clé que `parVariante`), pour que deux variantes d'un même générateur puissent valoir un nombre
   * de points différent sur la feuille d'évaluation. Absent (ou vide) pour les autres types. */
  pointsParVariante?: Record<string, number>
  /** Panneau seulement (points pré-remplis, `lib/pointsAutomatiques.ts`) : état des points de chaque
   * UNITÉ de la ligne — clé de variante (`parVariante`), « ligne » (`points`) ou « choix:<id> »
   * (`pointsParChoix`). Absent = automatique (règle de durée, de longueur…) ; « verrouille » = saisi à
   * la main ou plan rechargé, jamais écrasé ; « ajuste » = mis à l'échelle par « Ajuster au total »
   * (gardé tant qu'on ne réajuste pas). Sans effet sur les documents (seuls les points comptent). */
  modePoints?: Record<string, 'verrouille' | 'ajuste'>
  /** Case « Différent pour chaque série » (décision du professeur, 02/12/2026 ; visible à partir de
   * 2 séries) : exercice → variantes cochées RÉPARTIES entre les séries (A la 1re, B la 2e…) ;
   * formule / démonstration avec un choix → questions cochées réparties, `nombre` = questions PAR
   * série ; tirage au hasard → aucune question commune entre séries quand la banque le permet. Même
   * nombre de questions et mêmes points dans chaque série (ceux de la série A). Absent / `false` :
   * comportement d'avant (plans enregistrés relus à l'identique). Voir `lib/repartitionSeries.ts`. */
  differentParSerie?: boolean
}

/** Id réel de variante d'une clé de `parVariante` (« carre~2 » → « carre ») : une variante
 * dupliquée garde son id de catalogue, seuls ses réglages diffèrent. */
export function varianteDeCle(cle: string): string {
  const i = cle.indexOf('~')
  return i < 0 ? cle : cle.slice(0, i)
}

/** Réglages effectifs d'une clé de variante — les réglages par variante, sinon l'ancien réglage de
 * ligne (plans enregistrés avant le réglage par variante : la case « cas particulier » de ligne
 * visait la DERNIÈRE question de la ligne). */
export function reglagesVariante(ligne: LigneSelection, cle: string): { parametresExclus: string[]; inclureCasParticulier: boolean } {
  const actives = Object.entries(ligne.parVariante ?? {}).filter(([, n]) => n > 0).map(([c]) => c)
  return {
    parametresExclus: ligne.parametresExclusParVariante?.[cle] ?? ligne.parametresExclus ?? [],
    inclureCasParticulier: ligne.casParticulierParVariante?.[cle] ?? (!!ligne.inclureCasParticulier && actives[actives.length - 1] === cle),
  }
}

export function sommeParVariante(parVariante: Record<string, number> | undefined): number {
  return Object.values(parVariante ?? {}).reduce((total, n) => total + n, 0)
}

/** Une entrée (variante, éventuellement dupliquée) d'une ligne d'exercice, avec SES réglages. */
export interface EntreeVariantePayload {
  varianteId: string
  nombre: number
  points: number
  parametresExclus?: string[]
  inclureCasParticulier?: boolean
}

export interface ItemPayload {
  processus: Processus
  titreSection: string
  points: number
  /** `inclureCasParticulier` : la dernière instance de la ligne est un cas particulier (tirage
   * équilibré, voir `AdaptateurFeuilleExercices.profilInstance`) — génération locale seulement. */
  exercice?: {
    generatorId: IdGenerateurPilote
    /** Une entrée par variante (ou variante dupliquée), avec SES réglages de tirage équilibré. */
    parVariante: EntreeVariantePayload[]
    /** « Différent pour chaque série » (`LigneSelection.differentParSerie`, au moins deux variantes) :
     * les entrées de CHAQUE série (indice = série), `cle` = clé de la ligne (`parVariante`, copies
     * « id~n ») qui identifie l'entrée d'une série à l'autre (même structure par variante). Absent :
     * toutes les séries reçoivent `parVariante` (comportement d'avant). Génération locale seulement. */
    parVarianteParSerie?: (EntreeVariantePayload & { cle: string })[][]
    /** Ancien format (réglages de ligne) : encore lu si les entrées n'ont pas leurs propres réglages. */
    inclureCasParticulier?: boolean
    parametresExclus?: string[]
  }
  /** `chapitre` lève l'ambiguïté sur la banque vrai/faux à interroger côté plateforme-maths quand
   * une même page en sert plusieurs (`AppEvaluation6e.tsx`, voir `QuizThemeConfig.quizChapitre`) —
   * absent pour les chapitres à banque unique (4e). */
  vraiFaux?: { chapitre?: ChapitreFonctionnel; theme: string; nombre: number }
  /** Une entrée par série anti-triche — voir `construireOuvertesParSerie`. */
  ouvertesParSerie?: QuestionOuverte[][]
  /** Section du cours d'origine (génération locale : banque vrai/faux du chapitre, page « Je fais
   * le point », étiquette de notion). Ignoré par plateforme-maths. */
  section?: { chapitreSlug: string; numero: number; titre: string }
}

/** Encode un objet JS en base64 sûr pour l'UTF-8 (accents français compris) — décodage symétrique
 * côté plateforme-maths (`decodeURIComponent(escape(atob(...)))`, voir `AppEvaluation6e.tsx`). */
function encoderPayload(payload: unknown): string {
  const json = JSON.stringify(payload)
  return btoa(unescape(encodeURIComponent(json)))
}

/** Choisit `nombre` éléments distincts au hasard (Fisher-Yates partiel) — même algorithme que
 * `piocherQuestions` côté plateforme-maths (`AppEvaluation6e.tsx`), dupliqué ici volontairement :
 * deux dépôts séparés, pas de code partagé entre eux. */
function piocherAleatoire<T>(banque: T[], nombre: number): T[] {
  const copie = [...banque]
  const n = Math.min(nombre, copie.length)
  for (let i = copie.length - 1; i > copie.length - 1 - n; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie.slice(copie.length - n)
}

/** Construit une sélection de `nombre` questions ouvertes PAR SÉRIE — indépendamment randomisée
 * quand le vivier le permet (`banque.length > nombre`), pour que les séries anti-triche diffèrent
 * aussi sur les questions ouvertes, pas seulement sur les exercices générés/le vrai-faux (déjà
 * randomisés à la génération côté plateforme-maths). Vivier insuffisant : toutes les séries
 * reçoivent la même sélection (rien d'autre à distribuer). */
/** Questions au contenu imprimé identique (deux démonstrations d'un même résultat, ex. Moivre par
 * l'exponentielle ou par récurrence) : une seule par tirage. */
function sansDoublonsEnonce(banque: QuestionOuverte[]): QuestionOuverte[] {
  const vus = new Set<string>()
  return banque.filter((q) => {
    const cle = JSON.stringify(q.enonce)
    if (vus.has(cle)) return false
    vus.add(cle)
    return true
  })
}

/** Sans le champ interne `id`/`titre`/`apercu` (inutile dans le payload, qui part dans l'URL). */
function pourPayload(q: QuestionOuverte): QuestionOuverte {
  return q.points !== undefined ? { enonce: q.enonce, corrige: q.corrige, points: q.points } : { enonce: q.enonce, corrige: q.corrige }
}

/** `memeTirage` : une seule pioche, reprise telle quelle dans toutes les séries (« Formule » et
 * « Formule + démonstration » — équité entre séries, décision de l'utilisateur). */
function construireOuvertesParSerie(banque: QuestionOuverte[], nombre: number, nombreSeries: number, memeTirage = false): QuestionOuverte[][] {
  const distinctes = sansDoublonsEnonce(piocherAleatoire(banque, banque.length))
  if (distinctes.length <= nombre || memeTirage) {
    const selection = (distinctes.length <= nombre ? distinctes : distinctes.slice(0, nombre)).map(pourPayload)
    return Array.from({ length: nombreSeries }, () => selection)
  }
  return Array.from({ length: nombreSeries }, () => sansDoublonsEnonce(piocherAleatoire(banque, banque.length)).slice(0, nombre).map(pourPayload))
}

/** « Différent pour chaque série », tirage au hasard : une seule pioche mélangée, RÉPARTIE entre les
 * séries (`repartirEntreSeries`) — aucune question commune quand la banque en a assez (séries ×
 * nombre), sinon le moins de reprises possible ; banque trop petite pour en changer : la même
 * sélection partout. */
function construireOuvertesDifferentes(banque: QuestionOuverte[], nombre: number, nombreSeries: number): QuestionOuverte[][] {
  const distinctes = sansDoublonsEnonce(piocherAleatoire(banque, banque.length))
  if (distinctes.length <= nombre) {
    const selection = distinctes.map(pourPayload)
    return Array.from({ length: nombreSeries }, () => selection)
  }
  return repartirEntreSeries(distinctes.length, nombre, nombreSeries).map((indices) => indices.map((i) => pourPayload(distinctes[i])))
}

export interface EnTeteEvaluation {
  /** Absent en mode `exercice` — voir `mode` ci-dessous. */
  numero?: string
  date: string
  titre: string
  niveauLabel: string
  /** 4, 5 ou 6 — voir `NIVEAU_NUMERO`. */
  niveauNumero: number
  /** Texte affiché « Mathématiques {X}h/sem » — voir `HEURES_SEMAINE_DEFAUT`. */
  heuresSemaine: string
  /** Absent en mode `exercice` — voir `mode` ci-dessous —, sauf feuille d'exercices de l'ÉLÈVE
   * (`compositionEleve.ts`) : contraint alors le tirage comme en évaluation (`construirePlan` ;
   * « interdite » : variantes `calculatriceIndispensable` retirées), rien n'est imprimé. */
  calculatrice?: 'interdite' | 'autorisee'
  /** Nombre de versions anti-triche à générer (>= 1, lettrées A, B, C...) — chacune indépendamment
   * randomisée (générateurs, vrai/faux, et questions ouvertes quand le vivier le permet). Toujours
   * `1` en mode `exercice` (jamais de séries anti-triche pour une feuille d'exercices). */
  nombreSeries: number
  /** `false` : masque, dans les 2 documents générés, le titre du point du chapitre auquel
   * appartient chaque question (ex. « 1. Fonction réciproque d'une fonction bijective ») — utile
   * pour une évaluation qui ne doit pas révéler à quel point de matière appartient chaque question.
   * `true` par défaut (titres affichés, comportement historique). */
  afficherTitresSection: boolean
  /** `'exercice'` : feuille d'exercices générée depuis `/exercice` (page publique, accessible aux
   * élèves) — le document imprimé n'a alors ni numéro d'évaluation, ni mention de calculatrice, ni
   * série anti-triche (voir `EnteteEvaluation.mode` côté plateforme-maths,
   * `assemblerEvaluationHtml.ts`). `'evaluation'`/absent = comportement historique (`/admin`). */
  mode?: 'evaluation' | 'exercice'
  /** Génération locale uniquement : produire aussi la version aménagée (même énoncé, police
   * lisible, une question par page). */
  versionAmenagee?: boolean
  /** Durée estimée imprimée sur l'évaluation : seulement si le professeur coche la case (défaut :
   * non affichée). */
  afficherDuree?: boolean
  /** Génération locale uniquement : surtitre « 6e (6h) · Chapitre 3 », titre du chapitre et adresse
   * de sa page (feuille d'exercices). */
  surtitre?: string
  titreChapitre?: string
  urlChapitre?: string
  /** Document de l'assistant élève (`compositionEleve.ts`) : jamais le numéro de chapitre d'un
   * professeur (titre seul), même ouvert par un professeur connecté (« Voir comme un élève »). */
  sansOrdreProfesseur?: boolean
  /** Génération locale uniquement — case « Joindre le formulaire du chapitre en annexe » : une page
   * « Annexe — Formulaire : … » par chapitre du plan qui a un formulaire, à la fin de la copie, de
   * l'aménagée et de la feuille d'exercices (jamais du corrigé ni de la grille). Absent (plans
   * enregistrés avant) = non. */
  joindreFormulaire?: boolean
  /** Génération locale uniquement — case « Économie de papier (deux colonnes) » : marges réduites et
   * énoncés en deux colonnes (copie d'évaluation, énoncé de la feuille d'exercices ; jamais
   * l'aménagée, le corrigé, la grille ni « Je vérifie »). Absent (plans enregistrés avant) = non. */
  deuxColonnes?: boolean
  /** Génération locale uniquement — type de document d'évaluation : `'examen'` (maquette X3 validée :
   * bandeau « Examen · session », tableau des points par PARTIE, parties par chapitre ou par
   * processus, en-tête courant ; voir `entrainement/export/examen.ts`). Absent / `'evaluation'` =
   * évaluation (plans enregistrés avant : rechargés comme avant). Ignoré en mode `exercice`. */
  typeDocument?: 'evaluation' | 'examen'
  /** Examen : parties par chapitre (défaut) ou par processus. */
  organisationExamen?: OrganisationExamen
  /** Examen : total libre (défaut) ou fixé par partie (points mis à l'échelle). */
  totalExamen?: TotalExamen
  /** Examen : heure de départ et durée TELLES QUE SAISIES (texte libre, lues à l'impression par
   * `lireHeure` / `lireDuree` ; illisible → rien d'imprimé). */
  heureDepart?: string
  dureeExamen?: string
  /** Examen : « Session de juin 2027 » (défaut déduit de la date, `sessionParDefaut`). */
  session?: string
  /** Examen : consignes ajoutées après les consignes par défaut, une par ligne non vide (`$…$` en KaTeX). */
  consignesSupplementaires?: string
  /** Comptes professeurs : école (nom, adresse) choisie dans le panneau et nom du professeur (profil)
   * imprimés dans le cartouche de la copie, de l'aménagée, du corrigé, de la grille, du Word et de
   * l'examen. Absent (pas de session, plans enregistrés avant) : valeurs historiques
   * (`entrainement/export/cartouche.ts::CARTOUCHE_DEFAUT`), rendu inchangé. */
  cartouche?: CartoucheEcole
  /** Parcours ÉLÈVE (`lib/compositionEleve.ts`) — évaluation blanche : UN document (copie aux points
   * indicatifs, QR code par question, corrigé détaillé à la fin), plus la version aménagée si
   * demandée ; ni corrigé séparé ni grille. Absent : évaluation / feuille rendue comme avant.
   * `repartition` : parts du document entre les compétences (« Connaître 20 % · … — tirées au hasard :
   * ta vraie interro peut être répartie autrement »), imprimées sous la durée ; absent : rien. */
  blanche?: { dureeConseillee: number; repartition?: string }
}

/**
 * Construit l'URL complète vers le générateur d'évaluations à partir de la sélection de
 * l'utilisateur — `null` si aucune ligne active (rien à générer), ou si `levelSlug` n'a pas de
 * page d'évaluation connue (voir `EVALUATION_BASE_URL_PAR_LEVELSLUG`). `sections` doit être les
 * sections RÉELLES du chapitre choisi (pour dériver les questions ouvertes) — voir
 * `chaptersIndex.ts`. `chapitreSlug` scope toutes les recherches dans
 * `GENERATEURS_EVALUATION_PILOTE`/`QUIZ_THEMES_EVALUATION_PILOTE` (voir leur note sur la collision
 * `'equations'` entre les deux chapitres de 6e) — une ligne `exercice`/`vraiFaux` cherche sa
 * config via `ligne.cle` (`generatorId`/`quizTheme`) quand la section a plusieurs générateurs/thèmes.
 */
export interface ChapitreAvecSections {
  chapitreSlug: string
  chapterNumber: number
  title: string
  sections: ChapterSection[]
  /** Formulaire de fin de chapitre (annexe des documents). Les questions « Formule » viennent de la
   * banque écrite à la main (`deriveQuestionsFormules`), plus de ce champ. */
  formulaire?: FormulaireData
}

/** `chapitres` : UN ou PLUSIEURS chapitres du même niveau/heures (voir `EvaluationGeneratorPanel`,
 * sélection multi-chapitres) — `ItemPayload` ne porte déjà aucune notion de chapitre (seulement
 * `titreSection`), donc mélanger plusieurs chapitres dans un même envoi ne demande RIEN côté
 * plateforme-maths, seulement de retrouver ici la bonne section de chaque ligne via son
 * `ligne.chapitreSlug` plutôt qu'un chapitre unique implicite. `titreSection` gagne un préfixe
 * `N. Titre du chapitre — ` dès que `lignes` couvre RÉELLEMENT plus d'un chapitre (au moins une
 * ligne retenue, `nombre>0`, dans chacun) — jamais quand un seul est effectivement représenté,
 * pour ne rien changer au rendu d'une feuille mono-chapitre existante. */
/** Traduit la sélection utilisateur (`LigneSelection[]`) en `ItemPayload[]` — résolution
 * chapitre/section, barème par variante, pioche des questions ouvertes par série. Factorisé pour
 * être partagé par `buildEvaluationUrl` (sérialisation vers plateforme-maths) ET par la génération
 * locale 4e (`evaluationLocal.ts`) : les deux chemins doivent produire EXACTEMENT les mêmes items
 * pour une même sélection, jamais deux logiques de résolution qui pourraient diverger. */
export function construireItemsPayload(entete: EnTeteEvaluation, lignes: LigneSelection[], chapitres: ChapitreAvecSections[]): ItemPayload[] {
  const items: ItemPayload[] = []
  const nombreSeries = Math.max(1, entete.nombreSeries)
  const multiChapitres = new Set(lignes.filter((l) => l.nombre > 0).map((l) => l.chapitreSlug)).size > 1

  for (const ligne of lignes) {
    if (ligne.nombre <= 0) continue
    const chapitre = chapitres.find((c) => c.chapitreSlug === ligne.chapitreSlug)
    const section = chapitre?.sections.find((s) => s.id === ligne.sectionId)
    if (!chapitre || !section) continue

    // Forme d'ORIGINE (numéro du site) stockée telle quelle dans le plan ; réécrite AU RENDU avec le
    // numéro du professeur qui imprime, ou le titre seul (`ordreChapitres.ts::titreSectionImprime`).
    const titreSection = multiChapitres ? `${chapitre.chapterNumber}. ${chapitre.title} — ${section.number}. ${section.title}` : `${section.number}. ${section.title}`
    const sectionRef = { chapitreSlug: ligne.chapitreSlug, numero: section.number, titre: section.title }

    if (ligne.type === 'exercice') {
      const config = generateursPourSection(ligne.chapitreSlug, ligne.sectionId).find((g) => g.generatorId === ligne.cle)
      if (!config) continue
      const exclue = (cle: string) =>
        (entete.calculatrice === 'interdite' && varianteExigeCalculatrice(config.generatorId, varianteDeCle(cle))) ||
        // Calculatrice autorisée : une variante toujours exacte n'est jamais tirée (pas de palier de repli).
        (entete.calculatrice === 'autorisee' && varianteToujoursExacte(config.generatorId, varianteDeCle(cle)))
      const entreesDe = (l: LigneSelection) =>
        Object.entries(l.parVariante ?? {})
          .filter(([cle, nombre]) => nombre > 0 && !exclue(cle))
          .map(([cle, nombre]) => {
            const reglages = reglagesVariante(l, cle)
            return {
              cle,
              varianteId: varianteDeCle(cle),
              nombre,
              points: l.pointsParVariante?.[cle] ?? l.points,
              parametresExclus: parametresAuChoix(config.generatorId).length > 0 ? reglages.parametresExclus : undefined,
              inclureCasParticulier: reglages.inclureCasParticulier && !!libelleCasParticulier(config.generatorId),
            }
          })
      const parVariante = entreesDe(ligne).map(({ cle: _cle, ...entree }) => (void _cle, entree))
      if (parVariante.length === 0) continue
      // « Différent pour chaque série » : les variantes de la ligne réparties entre les séries.
      const parVarianteParSerie = repartitionExercice(ligne, nombreSeries, exclue)
        ? Array.from({ length: nombreSeries }, (_, s) => entreesDe(ligneDeLaSerie(ligne, nombreSeries, s, exclue)))
        : undefined
      items.push({
        processus: ligne.processus,
        titreSection,
        points: ligne.points,
        exercice: { generatorId: config.generatorId, parVariante, ...(parVarianteParSerie ? { parVarianteParSerie } : {}) },
        section: sectionRef,
      })
    } else if (ligne.type === 'vraiFaux') {
      const config = themesPourSection(ligne.chapitreSlug, ligne.sectionId).find((t) => t.quizTheme === ligne.cle)
      if (!config) continue
      items.push({ processus: ligne.processus, titreSection, points: ligne.points, vraiFaux: { chapitre: config.quizChapitre, theme: config.quizTheme, nombre: ligne.nombre }, section: sectionRef })
    } else {
      const banque =
        ligne.type === 'formule'
          ? deriveQuestionsFormules(chapitre, section.id)
          : ligne.type === 'demonstration'
            ? deriveQuestionsOuvertes(ligne.chapitreSlug, section)
            : deriveQuestionsComprehension(ligne.chapitreSlug, section.id)
      const trouvees = ligne.type !== 'comprehension' && ligne.choix?.length ? banque.filter((q) => q.id && ligne.choix!.includes(q.id)) : null
      // Choix dont AUCUN id n'existe plus (plan enregistré avant une réécriture de la banque, voir
      // `nettoyerChoixIntrouvables`) : tirage au hasard du même nombre de questions plutôt qu'une
      // ligne qui disparaîtrait sans prévenir.
      const choisies = trouvees && trouvees.length > 0 ? trouvees : null
      const different = differentParSerieActif(ligne, nombreSeries)
      const nombreTire = trouvees && trouvees.length === 0 && !different ? ligne.choix!.length : ligne.nombre
      // « Différent pour chaque série » avec un choix : questions cochées réparties (même nombre et
      // mêmes points par série, ceux de la série A — `ligneDeLaSerie`).
      const repartition = choisies && different ? repartitionChoix(ligne, nombreSeries, (id) => choisies.some((q) => q.id === id)) : null
      const ouvertesParSerie = repartition
        ? Array.from({ length: nombreSeries }, (_, s) => {
            const vue = ligneDeLaSerie(ligne, nombreSeries, s, undefined, (id) => choisies!.some((q) => q.id === id))
            return (vue.choix ?? []).map((id) => {
              const q = choisies!.find((x) => x.id === id)!
              return pourPayload({ ...q, points: vue.pointsParChoix?.[id] ?? ligne.points })
            })
          })
        : choisies
          ? Array.from({ length: nombreSeries }, () => choisies.map((q) => pourPayload({ ...q, points: ligne.pointsParChoix?.[q.id ?? ''] ?? ligne.points })))
          : different
            ? construireOuvertesDifferentes(banque, nombreTire, nombreSeries)
            : construireOuvertesParSerie(banque, nombreTire, nombreSeries, ligne.type !== 'comprehension')
      if (ouvertesParSerie[0].length > 0) items.push({ processus: ligne.processus, titreSection, points: ligne.points, ouvertesParSerie, section: sectionRef })
    }
  }

  return items
}

export function buildEvaluationUrl(levelSlug: string, entete: EnTeteEvaluation, lignes: LigneSelection[], chapitres: ChapitreAvecSections[]): string | null {
  const baseUrl = EVALUATION_BASE_URL_PAR_LEVELSLUG[levelSlug]
  if (!baseUrl) return null

  // `section` ne sert qu'à la génération locale : inutile d'allonger l'URL avec.
  // `section` et `parVarianteParSerie` (« Différent pour chaque série » des exercices) ne servent qu'à
  // la génération locale : plateforme-maths ne les lit pas.
  const items = construireItemsPayload(entete, lignes, chapitres).map(({ section: _section, ...reste }) => {
    if (!reste.exercice?.parVarianteParSerie) return reste
    const { parVarianteParSerie: _ps, ...exercice } = reste.exercice
    return { ...reste, exercice }
  })
  if (items.length === 0) return null

  const base64 = encoderPayload({
    numero: entete.numero,
    date: entete.date,
    titre: entete.titre,
    niveauLabel: entete.niveauLabel,
    niveauNumero: entete.niveauNumero,
    heuresSemaine: entete.heuresSemaine,
    calculatrice: entete.calculatrice,
    nombreSeries: Math.max(1, entete.nombreSeries),
    afficherTitresSection: entete.afficherTitresSection,
    mode: entete.mode,
    items,
  })
  return `${baseUrl}?d=${encodeURIComponent(base64)}`
}
