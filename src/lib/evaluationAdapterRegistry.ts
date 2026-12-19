import type { AdaptateurFeuilleExercices } from '../entrainement/export/genererFeuilleExercices'
import { avecRegroupement } from '../entrainement/export/regroupementsPapier'

/**
 * Registre des adaptateurs `AdaptateurFeuilleExercices<T>` déjà portés dans Math-Belgium (voir
 * `.claude/rules` — chaque fichier `generateurs/{nom}/exportEvaluation.ts` transforme UNE instance
 * tirée en énoncé/corrigé rédigés pour le document imprimable). SEULE source de vérité pour "quel
 * générateur peut générer une évaluation/feuille d'exercices 100% localement, sans passer par
 * plateforme-maths" — `evaluationLocal.ts` la consulte avant de décider local vs redirection.
 *
 * Miroir manuel de `AppEvaluation4e.tsx::ADAPTATEURS`/`AppEvaluation5e.tsx::ADAPTATEURS` côté
 * plateforme-maths — un `Record` par chantier (4e : chapitres 1 à 8, 55 générateurs ; 5e :
 * chapitres 1 à 5, 35 générateurs — voir chaque fichier source pour le détail des sections
 * couvertes/exclues), plus `EVALUATION_ADAPTER_REGISTRY` qui les fusionne pour un lookup unique
 * par `generatorId` (les deux unions `gen*`/`5gen*` ne se recoupent jamais). `as unknown as
 * AdaptateurFeuilleExercices<never>` : chaque adaptateur a son propre paramètre de type T (une
 * instance de SON générateur), jamais unifiable dans un seul `Record` sans passer par un type
 * existentiel — même compromis déjà accepté côté plateforme-maths.
 */

import { adaptateurEvaluationSecondDegre } from '../entrainement/4e/generateurs/secondDegre/exportEvaluation'
import { adaptateurEvaluationInequations } from '../entrainement/4e/generateurs/inequations/exportEvaluation'
import { adaptateurEvaluationSimplification } from '../entrainement/4e/generateurs/simplification/exportEvaluation'
import { adaptateurEvaluationEquationRationnelle } from '../entrainement/4e/generateurs/equationRationnelle/exportEvaluation'
import { adaptateurEvaluationSignesProduit } from '../entrainement/4e/generateurs/signesProduit/exportEvaluation'
import { adaptateurEvaluationInequationRationnelle } from '../entrainement/4e/generateurs/inequationRationnelle/exportEvaluation'
import { adaptateurExportWordAnalyseFonction } from '../entrainement/4e/generateurs/analyseFonction/exportWord'
import { adaptateurEvaluationTransformationsGraphiques } from '../entrainement/4e/generateurs/transformationsGraphiques/exportEvaluation'
import { adaptateurEvaluationFormeCanoniqueTransformations } from '../entrainement/4e/generateurs/formeCanoniqueTransformations/exportEvaluation'
import { adaptateurEvaluationOptimisation } from '../entrainement/4e/generateurs/optimisation/exportEvaluation'
import { adaptateurEvaluationLectureParabole } from '../entrainement/4e/generateurs/lectureParabole/exportEvaluation'
import { adaptateurEvaluationDifferences } from '../entrainement/4e/generateurs/differencesSecondes/exportEvaluation'
import { adaptateurEvaluationEquationParabolePoints } from '../entrainement/4e/generateurs/equationParabolePoints/exportEvaluation'
import { adaptateurEvaluationTroisEcritures } from '../entrainement/4e/generateurs/troisEcritures/exportEvaluation'
import { adaptateurEvaluationDetectiveFonction } from '../entrainement/4e/generateurs/detectiveFonction/exportEvaluation'
import { adaptateurEvaluationAssocierParaboles } from '../entrainement/4e/generateurs/associerParaboles/exportEvaluation'
import { adaptateurEvaluationEquationInequationSecondDegre } from '../entrainement/4e/generateurs/equationInequationSecondDegre/exportEvaluation'
import { adaptateurEvaluationRelationsRacines } from '../entrainement/4e/generateurs/relationsRacines/exportEvaluation'
import { adaptateurEvaluationProblemesFraction } from '../entrainement/4e/generateurs/problemesFraction/exportEvaluation'
import { adaptateurEvaluationConstruireInequation } from '../entrainement/4e/generateurs/construireInequation/exportEvaluation'
import { adaptateurEvaluationBicarree } from '../entrainement/4e/generateurs/bicarree/exportEvaluation'
import { adaptateurEvaluationParaboleDroite } from '../entrainement/4e/generateurs/paraboleDroite/exportEvaluation'
import { adaptateurEvaluationEquationParametre } from '../entrainement/4e/generateurs/equationParametre/exportEvaluation'
import { adaptateurEvaluationDetectiveSecondDegre } from '../entrainement/4e/generateurs/detectiveSecondDegre/exportEvaluation'
import { adaptateurEvaluationMethodeNombreSolutions } from '../entrainement/4e/generateurs/methodeNombreSolutions/exportEvaluation'
import { adaptateurEvaluationLectureInequation } from '../entrainement/4e/generateurs/lectureInequationGraphique/exportEvaluation'
import { adaptateurEvaluationSigneRacines } from '../entrainement/4e/generateurs/signeRacines/exportEvaluation'
import { adaptateurEvaluationFonctionsReference } from '../entrainement/4e/generateurs/fonctionsReference/exportEvaluation'
import { adaptateurEvaluationFormeCanoniqueFonctionsReference } from '../entrainement/4e/generateurs/formeCanoniqueFonctionsReference/exportEvaluation'
import { adaptateurEvaluationCaracteristiquesFonction } from '../entrainement/4e/generateurs/caracteristiquesFonction/exportEvaluation'
import { adaptateurEvaluationCaracteristiquesAlgebriques } from '../entrainement/4e/generateurs/caracteristiquesAlgebriques/exportEvaluation'
import { adaptateurEvaluationProblemesFonctionsReference } from '../entrainement/4e/generateurs/problemesFonctionsReference/exportEvaluation'
import { adaptateurEvaluationPortraitRobotFonction } from '../entrainement/4e/generateurs/portraitRobotFonction/exportEvaluation'
import { adaptateurEvaluationTransformationsEnsembles } from '../entrainement/4e/generateurs/transformationsEnsembles/exportEvaluation'
import { adaptateurEvaluationGraphiqueContexte } from '../entrainement/4e/generateurs/graphiqueContexte/exportEvaluation'
import { adaptateurEvaluationChoisirModele } from '../entrainement/4e/generateurs/choisirModele/exportEvaluation'
import { adaptateurEvaluationTableauFrequences } from '../entrainement/4e/generateurs/tableauFrequences/exportEvaluation'
import { adaptateurEvaluationHistogramme } from '../entrainement/4e/generateurs/histogramme/exportEvaluation'
import { adaptateurEvaluationMoyennePonderee } from '../entrainement/4e/generateurs/moyennePonderee/exportEvaluation'
import { adaptateurEvaluationMediane } from '../entrainement/4e/generateurs/mediane/exportEvaluation'
import { adaptateurEvaluationDispersion } from '../entrainement/4e/generateurs/dispersion/exportEvaluation'
import { adaptateurEvaluationExerciceSynthese } from '../entrainement/4e/generateurs/exerciceSynthese/exportEvaluation'
import { adaptateurEvaluationBoiteMoustaches } from '../entrainement/4e/generateurs/boiteMoustaches/exportEvaluation'
import { adaptateurEvaluationBienaymeTchebychev } from '../entrainement/4e/generateurs/bienaymeTchebychev/exportEvaluation'
import { adaptateurEvaluationComparaisonSeries } from '../entrainement/4e/generateurs/comparaisonSeries/exportEvaluation'
import { adaptateurEvaluationTransformationDonnees } from '../entrainement/4e/generateurs/transformationDonnees/exportEvaluation'
import { adaptateurEvaluationDiagrammesTrompeurs } from '../entrainement/4e/generateurs/diagrammesTrompeurs/exportEvaluation'
import { adaptateurEvaluationValeurManquante } from '../entrainement/4e/generateurs/valeurManquante/exportEvaluation'
import { adaptateurEvaluationValeurAberrante } from '../entrainement/4e/generateurs/valeurAberrante/exportEvaluation'
import { adaptateurEvaluationDetectiveStatistique } from '../entrainement/4e/generateurs/detectiveStatistique/exportEvaluation'
import { adaptateurEvaluationCercleTrigonometrique } from '../entrainement/4e/generateurs/cercleTrigonometrique/exportEvaluation'
import { adaptateurEvaluationValeursRemarquables } from '../entrainement/4e/generateurs/valeursRemarquables/exportEvaluation'
import { adaptateurEvaluationUnSansLautre } from '../entrainement/4e/generateurs/unSansLautre/exportEvaluation'
import { adaptateurEvaluationEquationsTransformer } from '../entrainement/4e/generateurs/equationsTransformer/exportEvaluation'
import { adaptateurEvaluationAnglesAssocies } from '../entrainement/4e/generateurs/anglesAssocies/exportEvaluation'
import { adaptateurEvaluationQuelAngle } from '../entrainement/4e/generateurs/quelAngle/exportEvaluation'
import { adaptateurEvaluationTriangleQuelconque } from '../entrainement/4e/generateurs/triangleQuelconque/exportEvaluation'
import { adaptateurEvaluationTriangleLies } from '../entrainement/4e/generateurs/triangleLies/exportEvaluation'
import { adaptateurEvaluationResoudreTriangle } from '../entrainement/4e/generateurs/resoudreTriangle/exportEvaluation'
import { adaptateurEvaluationCasAmbigu } from '../entrainement/4e/generateurs/casAmbigu/exportEvaluation'
import { adaptateurEvaluationValeurExacte } from '../entrainement/4e/generateurs/valeurExacte/exportEvaluation'
import { adaptateurEvaluationLectureCercle } from '../entrainement/4e/generateurs/lectureCercle/exportEvaluation'
import { adaptateurEvaluationComposerForces } from '../entrainement/4e/generateurs/composerForces/exportEvaluation'
import { adaptateurEvaluationAireTriangleSinus } from '../entrainement/4e/generateurs/aireTriangleSinus/exportEvaluation'
import { adaptateurEvaluationDetectiveErreurs } from '../entrainement/4e/generateurs/detectiveErreurs/exportEvaluation'
import { adaptateurEvaluationRotationsContexte } from '../entrainement/4e/generateurs/rotationsContexte/exportEvaluation'
import { adaptateurEvaluationTexteTriangle } from '../entrainement/4e/generateurs/texteTriangle/exportEvaluation'
import { adaptateurEvaluationPointVectoriel } from '../entrainement/4e/generateurs/pointVectoriel/exportEvaluation'
import { adaptateurEvaluationRelationVectorielle } from '../entrainement/4e/generateurs/relationVectorielle/exportEvaluation'
import { adaptateurEvaluationCombinaisonVecteurs } from '../entrainement/4e/generateurs/combinaisonVecteurs/exportEvaluation'
import { adaptateurEvaluationConstructionVectorielle } from '../entrainement/4e/generateurs/constructionVectorielle/exportEvaluation'
import { adaptateurEvaluationColinearite } from '../entrainement/4e/generateurs/colinearite/exportEvaluation'
import { adaptateurEvaluationOrthogonalite } from '../entrainement/4e/generateurs/orthogonalite/exportEvaluation'
import { adaptateurEvaluationNormeDistance } from '../entrainement/4e/generateurs/normeDistance/exportEvaluation'
import { adaptateurEvaluationReductionVectorielle } from '../entrainement/4e/generateurs/reductionVectorielle/exportEvaluation'
import { adaptateurEvaluationComparaisonVecteurs } from '../entrainement/4e/generateurs/comparaisonVecteurs/exportEvaluation'
import { adaptateurEvaluationApplicationPhysique } from '../entrainement/4e/generateurs/applicationPhysique/exportEvaluation'
import { adaptateurEvaluationNatureQuadrilatere } from '../entrainement/4e/generateurs/natureQuadrilatere/exportEvaluation'
import { adaptateurEvaluationDeplacementsSuccessifs } from '../entrainement/4e/generateurs/deplacementsSuccessifs/exportEvaluation'
import { adaptateurEvaluationDetectiveVecteurs } from '../entrainement/4e/generateurs/detectiveVecteurs/exportEvaluation'
import { adaptateurEvaluationTraverserRiviere } from '../entrainement/4e/generateurs/traverserRiviere/exportEvaluation'
import { adaptateurEvaluationEquilibreForces } from '../entrainement/4e/generateurs/equilibreForces/exportEvaluation'
import { adaptateurEvaluationDecompositionVecteur } from '../entrainement/4e/generateurs/decompositionVecteur/exportEvaluation'
import { adaptateurEvaluationViserCible } from '../entrainement/4e/generateurs/viserCible/exportEvaluation'
import { adaptateurEvaluationChantierTerrains } from '../entrainement/4e/generateurs/chantierTerrains/exportEvaluation'
import { adaptateurEvaluationDemontrerVecteurs } from '../entrainement/4e/generateurs/demontrerVecteurs/exportEvaluation'
import { adaptateurEvaluationConstruireSomme } from '../entrainement/4e/generateurs/construireSomme/exportEvaluation'
import { adaptateurEvaluationEquationDroite } from '../entrainement/4e/generateurs/equationDroite/exportEvaluation'
import { adaptateurEvaluationLectureGraphiqueDroite } from '../entrainement/4e/generateurs/lectureGraphiqueDroite/exportEvaluation'
import { adaptateurEvaluationConstructionDroite } from '../entrainement/4e/generateurs/constructionDroite/exportEvaluation'
import { adaptateurEvaluationRelationsDroites } from '../entrainement/4e/generateurs/relationsDroites/exportEvaluation'
import { adaptateurEvaluationCaracteristiquesDroite } from '../entrainement/4e/generateurs/caracteristiquesDroite/exportEvaluation'
import { adaptateurEvaluationDistanceDroite } from '../entrainement/4e/generateurs/distanceDroite/exportEvaluation'
import { adaptateurEvaluationIntersectionDroites } from '../entrainement/4e/generateurs/intersectionDroites/exportEvaluation'
import { adaptateurEvaluationEquationCercle } from '../entrainement/4e/generateurs/equationCercle/exportEvaluation'
import { adaptateurEvaluationEquationCercleDeveloppee } from '../entrainement/4e/generateurs/equationCercleDeveloppee/exportEvaluation'
import { adaptateurEvaluationEquationParabole } from '../entrainement/4e/generateurs/equationParabole/exportEvaluation'
import { adaptateurEvaluationEquationParaboleDeveloppee } from '../entrainement/4e/generateurs/equationParaboleDeveloppee/exportEvaluation'
import { adaptateurEvaluationConstructionParabole } from '../entrainement/4e/generateurs/constructionParabole/exportEvaluation'
import { adaptateurEvaluationLieuxGeometriques } from '../entrainement/4e/generateurs/lieuxGeometriques/exportEvaluation'
import { adaptateurEvaluationDroitesParametre } from '../entrainement/4e/generateurs/droitesParametre/exportEvaluation'
import { adaptateurEvaluationDroitesRemarquables } from '../entrainement/4e/generateurs/droitesRemarquables/exportEvaluation'
import { adaptateurEvaluationCercleConditions } from '../entrainement/4e/generateurs/cercleConditions/exportEvaluation'
import { adaptateurEvaluationDroiteCercle } from '../entrainement/4e/generateurs/droiteCercle/exportEvaluation'
import { adaptateurEvaluationProjeteSymetrique } from '../entrainement/4e/generateurs/projeteSymetrique/exportEvaluation'
import { adaptateurEvaluationTrajectoires } from '../entrainement/4e/generateurs/trajectoiresRencontre/exportEvaluation'
import { adaptateurEvaluationIntersectionCercles } from '../entrainement/4e/generateurs/intersectionCercles/exportEvaluation'
import { adaptateurEvaluationVecteursDirecteurs } from '../entrainement/4e/generateurs/vecteursDirecteurs/exportEvaluation'
import { adaptateurEvaluationChasles } from '../entrainement/4e/generateurs/chaslesSansFigure/exportEvaluation'
import { adaptateurEvaluationDetectiveAnalytique } from '../entrainement/4e/generateurs/detectiveAnalytique/exportEvaluation'
import { adaptateurEvaluationTraduireLieu } from '../entrainement/4e/generateurs/traduireLieu/exportEvaluation'
import { adaptateurEvaluationLireDroite } from '../entrainement/4e/generateurs/lireDroite/exportEvaluation'
import { adaptateurEvaluationPositionDroitePlan } from '../entrainement/4e/generateurs/positionDroitePlan/exportEvaluation'
import { adaptateurEvaluationSectionPlaneSolide } from '../entrainement/4e/generateurs/sectionPlaneSolide/exportEvaluation'
import { adaptateurEvaluationOmbreSoleil } from '../entrainement/4e/generateurs/ombreSoleil/exportEvaluation'
import { adaptateurEvaluationDeuxDroitesPlan } from '../entrainement/4e/generateurs/deuxDroitesPlan/exportEvaluation'
import { adaptateurEvaluationPositionsPlans } from '../entrainement/4e/generateurs/positionsPlans/exportEvaluation'
import { adaptateurEvaluationDemontrerParallelisme } from '../entrainement/4e/generateurs/demontrerParallelisme/exportEvaluation'
import { adaptateurEvaluationPercee } from '../entrainement/4e/generateurs/perceePlanAuxiliaire/exportEvaluation'
import { adaptateurEvaluationPointFuite } from '../entrainement/4e/generateurs/pointFuite/exportEvaluation'
import { adaptateurEvaluationPerspectiveCavaliere } from '../entrainement/4e/generateurs/perspectiveCavaliere/exportEvaluation'
import { adaptateurEvaluationDetectiveEspace } from '../entrainement/4e/generateurs/detectiveEspace/exportEvaluation'
import { adaptateurEvaluationOmbreLampe } from '../entrainement/4e/generateurs/ombreLampe/exportEvaluation'
import { adaptateurEvaluationLectureSolide } from '../entrainement/4e/generateurs/lectureSolide/exportEvaluation'
import { adaptateurEvaluationIntersectionParallele } from '../entrainement/4e/generateurs/intersectionParallele/exportEvaluation'
import { adaptateurEvaluationRealiteIllusion } from '../entrainement/4e/generateurs/realiteIllusion/exportEvaluation'

export const EVALUATION_ADAPTER_REGISTRY_4E: Record<string, AdaptateurFeuilleExercices<never>> = {
  gen1: versionPapier(adaptateurEvaluationSecondDegre) as unknown as AdaptateurFeuilleExercices<never>,
  gen2: versionPapier(adaptateurEvaluationInequations) as unknown as AdaptateurFeuilleExercices<never>,
  gen3: versionPapier(adaptateurEvaluationSimplification) as unknown as AdaptateurFeuilleExercices<never>,
  gen4: versionPapier(adaptateurEvaluationEquationRationnelle) as unknown as AdaptateurFeuilleExercices<never>,
  gen5: versionPapier(adaptateurEvaluationSignesProduit) as unknown as AdaptateurFeuilleExercices<never>,
  gen6: versionPapier(adaptateurEvaluationInequationRationnelle) as unknown as AdaptateurFeuilleExercices<never>,
  gen67: versionPapier(adaptateurEvaluationRelationsRacines) as unknown as AdaptateurFeuilleExercices<never>,
  gen121: versionPapier(adaptateurEvaluationDetectiveSecondDegre) as unknown as AdaptateurFeuilleExercices<never>,
  gen113: versionPapier(adaptateurEvaluationMethodeNombreSolutions) as unknown as AdaptateurFeuilleExercices<never>,
  gen117: versionPapier(adaptateurEvaluationLectureInequation) as unknown as AdaptateurFeuilleExercices<never>,
  gen114: versionPapier(adaptateurEvaluationSigneRacines) as unknown as AdaptateurFeuilleExercices<never>,
  gen7: versionPapier(adaptateurExportWordAnalyseFonction) as unknown as AdaptateurFeuilleExercices<never>,
  gen8: versionPapier(adaptateurEvaluationTransformationsGraphiques) as unknown as AdaptateurFeuilleExercices<never>,
  gen9: versionPapier(adaptateurEvaluationFormeCanoniqueTransformations) as unknown as AdaptateurFeuilleExercices<never>,
  gen55: versionPapier(adaptateurEvaluationOptimisation) as unknown as AdaptateurFeuilleExercices<never>,
  gen123: versionPapier(adaptateurEvaluationLectureParabole) as unknown as AdaptateurFeuilleExercices<never>,
  gen124: versionPapier(adaptateurEvaluationDifferences) as unknown as AdaptateurFeuilleExercices<never>,
  gen125: versionPapier(adaptateurEvaluationEquationParabolePoints) as unknown as AdaptateurFeuilleExercices<never>,
  gen126: versionPapier(adaptateurEvaluationTroisEcritures) as unknown as AdaptateurFeuilleExercices<never>,
  gen127: versionPapier(adaptateurEvaluationDetectiveFonction) as unknown as AdaptateurFeuilleExercices<never>,
  gen128: versionPapier(adaptateurEvaluationAssocierParaboles) as unknown as AdaptateurFeuilleExercices<never>,
  gen57: versionPapier(adaptateurEvaluationEquationInequationSecondDegre) as unknown as AdaptateurFeuilleExercices<never>,
  gen119: versionPapier(adaptateurEvaluationProblemesFraction) as unknown as AdaptateurFeuilleExercices<never>,
  gen120: versionPapier(adaptateurEvaluationConstruireInequation) as unknown as AdaptateurFeuilleExercices<never>,
  gen116: versionPapier(adaptateurEvaluationBicarree) as unknown as AdaptateurFeuilleExercices<never>,
  gen118: versionPapier(adaptateurEvaluationParaboleDroite) as unknown as AdaptateurFeuilleExercices<never>,
  gen115: versionPapier(adaptateurEvaluationEquationParametre) as unknown as AdaptateurFeuilleExercices<never>,
  gen10: versionPapier(adaptateurEvaluationFonctionsReference) as unknown as AdaptateurFeuilleExercices<never>,
  gen11: versionPapier(adaptateurEvaluationFormeCanoniqueFonctionsReference) as unknown as AdaptateurFeuilleExercices<never>,
  gen12: versionPapier(adaptateurEvaluationCaracteristiquesFonction) as unknown as AdaptateurFeuilleExercices<never>,
  gen13: versionPapier(adaptateurEvaluationCaracteristiquesAlgebriques) as unknown as AdaptateurFeuilleExercices<never>,
  gen68: versionPapier(adaptateurEvaluationProblemesFonctionsReference) as unknown as AdaptateurFeuilleExercices<never>,
  gen71: versionPapier(adaptateurEvaluationPortraitRobotFonction) as unknown as AdaptateurFeuilleExercices<never>,
  gen72: versionPapier(adaptateurEvaluationTransformationsEnsembles) as unknown as AdaptateurFeuilleExercices<never>,
  gen70: versionPapier(adaptateurEvaluationGraphiqueContexte) as unknown as AdaptateurFeuilleExercices<never>,
  gen69: versionPapier(adaptateurEvaluationChoisirModele) as unknown as AdaptateurFeuilleExercices<never>,
  gen30: versionPapier(adaptateurEvaluationTableauFrequences) as unknown as AdaptateurFeuilleExercices<never>,
  gen31: versionPapier(adaptateurEvaluationHistogramme) as unknown as AdaptateurFeuilleExercices<never>,
  gen32: versionPapier(adaptateurEvaluationMoyennePonderee) as unknown as AdaptateurFeuilleExercices<never>,
  gen33: versionPapier(adaptateurEvaluationMediane) as unknown as AdaptateurFeuilleExercices<never>,
  gen34: versionPapier(adaptateurEvaluationDispersion) as unknown as AdaptateurFeuilleExercices<never>,
  gen35: versionPapier(adaptateurEvaluationExerciceSynthese) as unknown as AdaptateurFeuilleExercices<never>,
  gen36: versionPapier(adaptateurEvaluationBoiteMoustaches) as unknown as AdaptateurFeuilleExercices<never>,
  gen37: versionPapier(adaptateurEvaluationBienaymeTchebychev) as unknown as AdaptateurFeuilleExercices<never>,
  gen38: versionPapier(adaptateurEvaluationComparaisonSeries) as unknown as AdaptateurFeuilleExercices<never>,
  gen108: versionPapier(adaptateurEvaluationTransformationDonnees) as unknown as AdaptateurFeuilleExercices<never>,
  gen111: versionPapier(adaptateurEvaluationDiagrammesTrompeurs) as unknown as AdaptateurFeuilleExercices<never>,
  gen109: versionPapier(adaptateurEvaluationValeurManquante) as unknown as AdaptateurFeuilleExercices<never>,
  gen110: versionPapier(adaptateurEvaluationValeurAberrante) as unknown as AdaptateurFeuilleExercices<never>,
  gen112: versionPapier(adaptateurEvaluationDetectiveStatistique) as unknown as AdaptateurFeuilleExercices<never>,
  gen14: versionPapier(adaptateurEvaluationCercleTrigonometrique) as unknown as AdaptateurFeuilleExercices<never>,
  gen15: versionPapier(adaptateurEvaluationValeursRemarquables) as unknown as AdaptateurFeuilleExercices<never>,
  gen16: versionPapier(adaptateurEvaluationUnSansLautre) as unknown as AdaptateurFeuilleExercices<never>,
  gen17: versionPapier(adaptateurEvaluationAnglesAssocies) as unknown as AdaptateurFeuilleExercices<never>,
  gen18: versionPapier(adaptateurEvaluationQuelAngle) as unknown as AdaptateurFeuilleExercices<never>,
  gen19: versionPapier(adaptateurEvaluationTriangleQuelconque) as unknown as AdaptateurFeuilleExercices<never>,
  gen58: versionPapier(adaptateurEvaluationTriangleLies) as unknown as AdaptateurFeuilleExercices<never>,
  gen73: versionPapier(adaptateurEvaluationResoudreTriangle) as unknown as AdaptateurFeuilleExercices<never>,
  gen74: versionPapier(adaptateurEvaluationCasAmbigu) as unknown as AdaptateurFeuilleExercices<never>,
  gen76: versionPapier(adaptateurEvaluationValeurExacte) as unknown as AdaptateurFeuilleExercices<never>,
  gen122: versionPapier(adaptateurEvaluationLectureCercle) as unknown as AdaptateurFeuilleExercices<never>,
  gen80: versionPapier(adaptateurEvaluationComposerForces) as unknown as AdaptateurFeuilleExercices<never>,
  gen75: versionPapier(adaptateurEvaluationAireTriangleSinus) as unknown as AdaptateurFeuilleExercices<never>,
  gen81: versionPapier(adaptateurEvaluationDetectiveErreurs) as unknown as AdaptateurFeuilleExercices<never>,
  gen79: versionPapier(adaptateurEvaluationRotationsContexte) as unknown as AdaptateurFeuilleExercices<never>,
  gen77: versionPapier(adaptateurEvaluationTexteTriangle) as unknown as AdaptateurFeuilleExercices<never>,
  gen78: versionPapier(adaptateurEvaluationEquationsTransformer) as unknown as AdaptateurFeuilleExercices<never>,
  gen20: versionPapier(adaptateurEvaluationPointVectoriel) as unknown as AdaptateurFeuilleExercices<never>,
  gen21: versionPapier(adaptateurEvaluationRelationVectorielle) as unknown as AdaptateurFeuilleExercices<never>,
  gen22: versionPapier(adaptateurEvaluationCombinaisonVecteurs) as unknown as AdaptateurFeuilleExercices<never>,
  gen23: versionPapier(adaptateurEvaluationConstructionVectorielle) as unknown as AdaptateurFeuilleExercices<never>,
  gen24: versionPapier(adaptateurEvaluationColinearite) as unknown as AdaptateurFeuilleExercices<never>,
  gen25: versionPapier(adaptateurEvaluationOrthogonalite) as unknown as AdaptateurFeuilleExercices<never>,
  gen26: versionPapier(adaptateurEvaluationNormeDistance) as unknown as AdaptateurFeuilleExercices<never>,
  gen27: versionPapier(adaptateurEvaluationReductionVectorielle) as unknown as AdaptateurFeuilleExercices<never>,
  gen28: versionPapier(adaptateurEvaluationComparaisonVecteurs) as unknown as AdaptateurFeuilleExercices<never>,
  gen29: versionPapier(adaptateurEvaluationApplicationPhysique) as unknown as AdaptateurFeuilleExercices<never>,
  gen84: versionPapier(adaptateurEvaluationNatureQuadrilatere) as unknown as AdaptateurFeuilleExercices<never>,
  gen86: versionPapier(adaptateurEvaluationDeplacementsSuccessifs) as unknown as AdaptateurFeuilleExercices<never>,
  gen91: versionPapier(adaptateurEvaluationDetectiveVecteurs) as unknown as AdaptateurFeuilleExercices<never>,
  gen87: versionPapier(adaptateurEvaluationTraverserRiviere) as unknown as AdaptateurFeuilleExercices<never>,
  gen90: versionPapier(adaptateurEvaluationEquilibreForces) as unknown as AdaptateurFeuilleExercices<never>,
  gen82: versionPapier(adaptateurEvaluationDecompositionVecteur) as unknown as AdaptateurFeuilleExercices<never>,
  gen89: versionPapier(adaptateurEvaluationViserCible) as unknown as AdaptateurFeuilleExercices<never>,
  gen88: versionPapier(adaptateurEvaluationChantierTerrains) as unknown as AdaptateurFeuilleExercices<never>,
  gen85: versionPapier(adaptateurEvaluationDemontrerVecteurs) as unknown as AdaptateurFeuilleExercices<never>,
  gen83: versionPapier(adaptateurEvaluationConstruireSomme) as unknown as AdaptateurFeuilleExercices<never>,
  gen129: versionPapier(adaptateurEvaluationVecteursDirecteurs) as unknown as AdaptateurFeuilleExercices<never>,
  gen130: versionPapier(adaptateurEvaluationChasles) as unknown as AdaptateurFeuilleExercices<never>,
  gen42: versionPapier(adaptateurEvaluationEquationDroite) as unknown as AdaptateurFeuilleExercices<never>,
  gen43: versionPapier(adaptateurEvaluationLectureGraphiqueDroite) as unknown as AdaptateurFeuilleExercices<never>,
  gen44: versionPapier(adaptateurEvaluationConstructionDroite) as unknown as AdaptateurFeuilleExercices<never>,
  gen45: versionPapier(adaptateurEvaluationRelationsDroites) as unknown as AdaptateurFeuilleExercices<never>,
  gen46: versionPapier(adaptateurEvaluationCaracteristiquesDroite) as unknown as AdaptateurFeuilleExercices<never>,
  gen47: versionPapier(adaptateurEvaluationDistanceDroite) as unknown as AdaptateurFeuilleExercices<never>,
  gen48: versionPapier(adaptateurEvaluationIntersectionDroites) as unknown as AdaptateurFeuilleExercices<never>,
  gen49: versionPapier(adaptateurEvaluationEquationCercle) as unknown as AdaptateurFeuilleExercices<never>,
  gen50: versionPapier(adaptateurEvaluationEquationCercleDeveloppee) as unknown as AdaptateurFeuilleExercices<never>,
  gen51: versionPapier(adaptateurEvaluationEquationParabole) as unknown as AdaptateurFeuilleExercices<never>,
  gen52: versionPapier(adaptateurEvaluationEquationParaboleDeveloppee) as unknown as AdaptateurFeuilleExercices<never>,
  gen53: versionPapier(adaptateurEvaluationConstructionParabole) as unknown as AdaptateurFeuilleExercices<never>,
  gen54: versionPapier(adaptateurEvaluationLieuxGeometriques) as unknown as AdaptateurFeuilleExercices<never>,
  gen92: versionPapier(adaptateurEvaluationDroiteCercle) as unknown as AdaptateurFeuilleExercices<never>,
  gen93: versionPapier(adaptateurEvaluationCercleConditions) as unknown as AdaptateurFeuilleExercices<never>,
  gen94: versionPapier(adaptateurEvaluationDroitesRemarquables) as unknown as AdaptateurFeuilleExercices<never>,
  gen95: versionPapier(adaptateurEvaluationDroitesParametre) as unknown as AdaptateurFeuilleExercices<never>,
  gen96: versionPapier(adaptateurEvaluationProjeteSymetrique) as unknown as AdaptateurFeuilleExercices<never>,
  gen97: versionPapier(adaptateurEvaluationTrajectoires) as unknown as AdaptateurFeuilleExercices<never>,
  gen98: versionPapier(adaptateurEvaluationIntersectionCercles) as unknown as AdaptateurFeuilleExercices<never>,
  gen99: versionPapier(adaptateurEvaluationDetectiveAnalytique) as unknown as AdaptateurFeuilleExercices<never>,
  gen131: versionPapier(adaptateurEvaluationTraduireLieu) as unknown as AdaptateurFeuilleExercices<never>,
  gen132: versionPapier(adaptateurEvaluationLireDroite) as unknown as AdaptateurFeuilleExercices<never>,
  gen39: versionPapier(adaptateurEvaluationPositionDroitePlan) as unknown as AdaptateurFeuilleExercices<never>,
  gen40: versionPapier(adaptateurEvaluationSectionPlaneSolide) as unknown as AdaptateurFeuilleExercices<never>,
  gen41: versionPapier(adaptateurEvaluationOmbreSoleil) as unknown as AdaptateurFeuilleExercices<never>,
  gen100: versionPapier(adaptateurEvaluationDeuxDroitesPlan) as unknown as AdaptateurFeuilleExercices<never>,
  gen101: versionPapier(adaptateurEvaluationPositionsPlans) as unknown as AdaptateurFeuilleExercices<never>,
  gen103: versionPapier(adaptateurEvaluationDemontrerParallelisme) as unknown as AdaptateurFeuilleExercices<never>,
  gen102: versionPapier(adaptateurEvaluationPercee) as unknown as AdaptateurFeuilleExercices<never>,
  gen105: versionPapier(adaptateurEvaluationPointFuite) as unknown as AdaptateurFeuilleExercices<never>,
  gen104: versionPapier(adaptateurEvaluationPerspectiveCavaliere) as unknown as AdaptateurFeuilleExercices<never>,
  gen107: versionPapier(adaptateurEvaluationDetectiveEspace) as unknown as AdaptateurFeuilleExercices<never>,
  gen106: versionPapier(adaptateurEvaluationOmbreLampe) as unknown as AdaptateurFeuilleExercices<never>,
  gen133: versionPapier(adaptateurEvaluationLectureSolide) as unknown as AdaptateurFeuilleExercices<never>,
  gen134: versionPapier(adaptateurEvaluationIntersectionParallele) as unknown as AdaptateurFeuilleExercices<never>,
  gen135: versionPapier(adaptateurEvaluationRealiteIllusion) as unknown as AdaptateurFeuilleExercices<never>,
}

import { adaptateurEvaluationDomaineDefinition } from '../entrainement/5e-4h/generateurs5e/domaineDefinition/exportEvaluation'
import { adaptateurEvaluationDecompositionFonction } from '../entrainement/5e-4h/generateurs5e/decompositionFonction/exportEvaluation'
import { adaptateurEvaluationComposerFonctions } from '../entrainement/5e-4h/generateurs5e/composerFonctions/exportEvaluation'
import { adaptateurEvaluationComposeeGraphique } from '../entrainement/5e-4h/generateurs5e/composeeGraphique/exportEvaluation'
import { adaptateurEvaluationProblemesContexte } from '../entrainement/5e-4h/generateurs5e/problemesContexte/exportEvaluation'
import { adaptateurEvaluationArcSecteur } from '../entrainement/5e-4h/generateurs5e/arcsSecteurs/exportEvaluation'
import { adaptateurEvaluationPolygonesArcsSecteurs } from '../entrainement/5e-4h/generateurs5e/polygonesArcsSecteurs/exportEvaluation'
import { adaptateurEvaluationParametresSinusoide } from '../entrainement/5e-4h/generateurs5e/parametresSinusoide/exportEvaluation'
import { adaptateurEvaluationParametresSinusoideGraphique } from '../entrainement/5e-4h/generateurs5e/parametresSinusoideGraphique/exportEvaluation'
import { adaptateurEvaluationEquationTrig } from '../entrainement/5e-4h/generateurs5e/equationsTrigonometriques/exportEvaluation'
import { adaptateurEvaluationExtremumsSinusoide } from '../entrainement/5e-4h/generateurs5e/extremumsSinusoide/exportEvaluation'
import { adaptateurEvaluationGeometrieCercle } from '../entrainement/5e-4h/generateurs5e/geometrieCercle/exportEvaluation'
import { adaptateurEvaluationModelisationSinusoide } from '../entrainement/5e-4h/generateurs5e/modelisationSinusoide/exportEvaluation'
import { adaptateurEvaluationDetectiveTrig } from '../entrainement/5e-4h/generateurs5e/detectiveTrig/exportEvaluation'
import { adaptateurEvaluationAnglesRadians } from '../entrainement/5e-4h/generateurs5e/anglesRadians/exportEvaluation'
import { adaptateurEvaluationSinusoidePoints } from '../entrainement/5e-4h/generateurs5e/sinusoidePoints/exportEvaluation'
import { adaptateurEvaluationAssocierCourbes } from '../entrainement/5e-4h/generateurs5e/associerCourbes/exportEvaluation'
import { adaptateurEvaluationSuitesArithmetiques } from '../entrainement/5e-4h/generateurs5e/suitesArithmetiques/exportEvaluation'
import { adaptateurEvaluationSuitesGeometriques } from '../entrainement/5e-4h/generateurs5e/suitesGeometriques/exportEvaluation'
import { adaptateurEvaluationConvergenceSuites } from '../entrainement/5e-4h/generateurs5e/convergenceSuites/exportEvaluation'
import { adaptateurEvaluationSuitesClassiques } from '../entrainement/5e-4h/generateurs5e/suitesClassiques/exportEvaluation'
import { adaptateurEvaluationComparaisonSuites } from '../entrainement/5e-4h/generateurs5e/comparaisonSuites/exportEvaluation'
import { adaptateurEvaluationSuiteRecurrenteAffine } from '../entrainement/5e-4h/generateurs5e/suiteRecurrenteAffine/exportEvaluation'
import { adaptateurEvaluationDefinirSuite } from '../entrainement/5e-4h/generateurs5e/definirSuite/exportEvaluation'
import { adaptateurEvaluationSommesTermes } from '../entrainement/5e-4h/generateurs5e/sommesTermes/exportEvaluation'
import { adaptateurEvaluationTroisTermes } from '../entrainement/5e-4h/generateurs5e/troisTermes/exportEvaluation'
import { adaptateurEvaluationModeliserSuite } from '../entrainement/5e-4h/generateurs5e/modeliserSuite/exportEvaluation'
import { adaptateurEvaluationSommeInfinie } from '../entrainement/5e-4h/generateurs5e/sommeInfinieSituation/exportEvaluation'
import { adaptateurEvaluationDetectiveSuites } from '../entrainement/5e-4h/generateurs5e/detectiveSuites/exportEvaluation'
import { adaptateurEvaluationComposerPolynomes } from '../entrainement/5e-4h/generateurs5e/composerPolynomes/exportEvaluation'
import { adaptateurEvaluationDomaineParImage } from '../entrainement/5e-4h/generateurs5e/domaineParImage/exportEvaluation'
import { adaptateurEvaluationComposeeDiagonale } from '../entrainement/5e-4h/generateurs5e/composeeDiagonale/exportEvaluation'
import { adaptateurEvaluationRelevesSinusoide } from '../entrainement/5e-4h/generateurs5e/relevesSinusoide/exportEvaluation'
import { adaptateurEvaluationComposeePoint } from '../entrainement/5e-4h/generateurs5e/composeePoint/exportEvaluation'
import { adaptateurEvaluationLireDomaine } from '../entrainement/5e-4h/generateurs5e/lireDomaineImage/exportEvaluation'
import { adaptateurEvaluationDetectiveFonctions } from '../entrainement/5e-4h/generateurs5e/detectiveFonctions/exportEvaluation'
import { adaptateurEvaluationArchimedePi } from '../entrainement/5e-4h/generateurs5e/archimedePi/exportEvaluation'
import { adaptateurEvaluationInequationTrigo } from '../entrainement/5e-4h/generateurs5e/inequationsTrigo/exportEvaluation'
import { adaptateurEvaluationPhiHorsExtremum } from '../entrainement/5e-4h/generateurs5e/phiHorsExtremum/exportEvaluation'
import { adaptateurEvaluationLimites } from '../entrainement/5e-4h/generateurs5e/limites/exportEvaluation'
import { adaptateurEvaluationAsymptoteOblique } from '../entrainement/5e-4h/generateurs5e/asymptoteOblique/exportEvaluation'
import { adaptateurEvaluationLectureGraphiqueLimites } from '../entrainement/5e-4h/generateurs5e/lectureGraphiqueLimites/exportEvaluation'
import { adaptateurEvaluationLimitesContexte } from '../entrainement/5e-4h/generateurs5e/limitesContexte/exportEvaluation'
import { adaptateurEvaluationEtudeComplete } from '../entrainement/5e-4h/generateurs5e/etudeComplete/exportEvaluation'
import { adaptateurEvaluationLimitesConjuguee } from '../entrainement/5e-4h/generateurs5e/limitesConjuguee/exportEvaluation'
import { adaptateurEvaluationFonctionAsymptotes } from '../entrainement/5e-4h/generateurs5e/fonctionAsymptotes/exportEvaluation'
import { adaptateurEvaluationTableauLimites } from '../entrainement/5e-4h/generateurs5e/tableauLimitesGraphique/exportEvaluation'
import { adaptateurEvaluationDetectiveLimites } from '../entrainement/5e-4h/generateurs5e/detectiveLimites/exportEvaluation'
import { adaptateurEvaluationAssociation } from '../entrainement/5e-4h/generateurs5e/association/exportEvaluation'
import { adaptateurEvaluationDefinitionDerivee } from '../entrainement/5e-4h/generateurs5e/definitionDerivee/exportEvaluation'
import { adaptateurEvaluationFonctionDerivee } from '../entrainement/5e-4h/generateurs5e/fonctionDerivee/exportEvaluation'
import { adaptateurEvaluationTangentes } from '../entrainement/5e-4h/generateurs5e/tangentes/exportEvaluation'
import { adaptateurEvaluationEtudeLocale } from '../entrainement/5e-4h/generateurs5e/etudeLocale/exportEvaluation'
import { adaptateurEvaluationLectureGraphiqueDerivees } from '../entrainement/5e-4h/generateurs5e/lectureGraphiqueDerivees/exportEvaluation'
import { adaptateurEvaluationEtudierFonction } from '../entrainement/5e-4h/generateurs5e/etudierFonction/exportEvaluation'
import { adaptateurEvaluationOptimisationGeometrique } from '../entrainement/5e-4h/generateurs5e/optimisationGeometrique/exportEvaluation'
import { adaptateurEvaluationContexteEconomique } from '../entrainement/5e-4h/generateurs5e/contexteEconomique/exportEvaluation'
import { adaptateurEvaluationExtremaBornes } from '../entrainement/5e-4h/generateurs5e/extremaBornes/exportEvaluation'
import { adaptateurEvaluationVitessePosition } from '../entrainement/5e-4h/generateurs5e/vitessePosition/exportEvaluation'
import { adaptateurEvaluationApproximationAffine } from '../entrainement/5e-4h/generateurs5e/approximationAffine/exportEvaluation'
import { adaptateurEvaluationFonctionConditions } from '../entrainement/5e-4h/generateurs5e/fonctionConditions/exportEvaluation'
import { adaptateurEvaluationTauxInstantane } from '../entrainement/5e-4h/generateurs5e/tauxInstantane/exportEvaluation'
import { adaptateurEvaluationOptimisationDistance } from '../entrainement/5e-4h/generateurs5e/optimisationDistance/exportEvaluation'
import { adaptateurEvaluationDetectiveDerivees } from '../entrainement/5e-4h/generateurs5e/detectiveDerivees/exportEvaluation'
import { adaptateurEvaluationLectureTangente } from '../entrainement/5e-4h/generateurs5e/lectureTangente/exportEvaluation'
import { adaptateurEvaluationGraphiqueDerivee } from '../entrainement/5e-4h/generateurs5e/graphiqueDerivee/exportEvaluation'
import { adaptateurEvaluationDerivabilite } from '../entrainement/5e-4h/generateurs5e/derivabilite/exportEvaluation'
import { adaptateurEvaluationModeliserPrevoir } from '../entrainement/5e-4h/generateurs5e/modeliserPrevoir/exportEvaluation'
import { adaptateurEvaluationMeilleurAjustement } from '../entrainement/5e-4h/generateurs5e/meilleurAjustement/exportEvaluation'
import { adaptateurEvaluationCorrelationCausalite } from '../entrainement/5e-4h/generateurs5e/correlationCausalite/exportEvaluation'
import { adaptateurEvaluationDetectiveStatDeuxVariables } from '../entrainement/5e-4h/generateurs5e/detectiveStatistique/exportEvaluation'
import { adaptateurEvaluationInteretSimple56 } from '../entrainement/5e-6h/generateurs56/interetSimple/exportEvaluation'
import { adaptateurEvaluationInteretsComposes56 } from '../entrainement/5e-6h/generateurs56/interetsComposes/exportEvaluation'
import { adaptateurEvaluationTauxEquivalents56 } from '../entrainement/5e-6h/generateurs56/tauxEquivalents/exportEvaluation'
import { adaptateurEvaluationAnnuites56 } from '../entrainement/5e-6h/generateurs56/annuites/exportEvaluation'
import { adaptateurEvaluationCredit56 } from '../entrainement/5e-6h/generateurs56/credit/exportEvaluation'
import { adaptateurEvaluationQuelleFormule56 } from '../entrainement/5e-6h/generateurs56/quelleFormule/exportEvaluation'
import { adaptateurEvaluationLireNuage } from '../entrainement/5e-4h/generateurs5e/lireNuage/exportEvaluation'
import { adaptateurEvaluationPointMoyen } from '../entrainement/5e-4h/generateurs5e/pointMoyenStat/exportEvaluation'
import { adaptateurEvaluationDroiteMayer } from '../entrainement/5e-4h/generateurs5e/droiteMayer/exportEvaluation'
import { adaptateurEvaluationMoindresCarres } from '../entrainement/5e-4h/generateurs5e/moindresCarres/exportEvaluation'
import { adaptateurEvaluationCorrelation } from '../entrainement/5e-4h/generateurs5e/covarianceCorrelation/exportEvaluation'
// 5gen83 : copie 5e (4h) de 56gen66 (somme, produit, quotient : domaine et zéros ; point 9 du chapitre 1).
import { adaptateurEvaluationOF4h } from '../entrainement/5e-4h/generateurs5e/operationsFonctions/exportEvaluation'

export const EVALUATION_ADAPTER_REGISTRY_5E: Record<string, AdaptateurFeuilleExercices<never>> = {
  '5gen1': versionPapier(adaptateurEvaluationDomaineDefinition) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen2': versionPapier(adaptateurEvaluationDecompositionFonction) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen3': versionPapier(adaptateurEvaluationComposerFonctions) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen4': versionPapier(adaptateurEvaluationComposeeGraphique) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen5': versionPapier(adaptateurEvaluationProblemesContexte) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen61': versionPapier(adaptateurEvaluationComposerPolynomes) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen62': versionPapier(adaptateurEvaluationDomaineParImage) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen63': versionPapier(adaptateurEvaluationComposeeDiagonale) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen60': versionPapier(adaptateurEvaluationComposeePoint) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen59': versionPapier(adaptateurEvaluationLireDomaine) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen58': versionPapier(adaptateurEvaluationDetectiveFonctions) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen83': versionPapier(adaptateurEvaluationOF4h) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen6': versionPapier(adaptateurEvaluationArcSecteur) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen7': versionPapier(adaptateurEvaluationPolygonesArcsSecteurs) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen8': versionPapier(adaptateurEvaluationParametresSinusoide) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen9': versionPapier(adaptateurEvaluationParametresSinusoideGraphique) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen10': versionPapier(adaptateurEvaluationEquationTrig) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen11': versionPapier(adaptateurEvaluationExtremumsSinusoide) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen12': versionPapier(adaptateurEvaluationGeometrieCercle) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen13': versionPapier(adaptateurEvaluationModelisationSinusoide) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen50': versionPapier(adaptateurEvaluationDetectiveTrig) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen51': versionPapier(adaptateurEvaluationAnglesRadians) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen52': versionPapier(adaptateurEvaluationSinusoidePoints) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen53': versionPapier(adaptateurEvaluationAssocierCourbes) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen14': versionPapier(adaptateurEvaluationSuitesArithmetiques) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen15': versionPapier(adaptateurEvaluationSuitesGeometriques) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen16': versionPapier(adaptateurEvaluationConvergenceSuites) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen17': versionPapier(adaptateurEvaluationSuitesClassiques) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen18': versionPapier(adaptateurEvaluationComparaisonSuites) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen19': versionPapier(adaptateurEvaluationSuiteRecurrenteAffine) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen44': versionPapier(adaptateurEvaluationDefinirSuite) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen45': versionPapier(adaptateurEvaluationSommesTermes) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen46': versionPapier(adaptateurEvaluationTroisTermes) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen47': versionPapier(adaptateurEvaluationModeliserSuite) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen48': versionPapier(adaptateurEvaluationSommeInfinie) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen49': versionPapier(adaptateurEvaluationDetectiveSuites) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen57': versionPapier(adaptateurEvaluationRelevesSinusoide) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen56': versionPapier(adaptateurEvaluationArchimedePi) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen55': versionPapier(adaptateurEvaluationInequationTrigo) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen54': versionPapier(adaptateurEvaluationPhiHorsExtremum) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen20': versionPapier(adaptateurEvaluationLimites) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen21': versionPapier(adaptateurEvaluationAsymptoteOblique) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen22': versionPapier(adaptateurEvaluationLectureGraphiqueLimites) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen23': versionPapier(adaptateurEvaluationLimitesContexte) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen24': versionPapier(adaptateurEvaluationEtudeComplete) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen64': versionPapier(adaptateurEvaluationLimitesConjuguee) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen65': versionPapier(adaptateurEvaluationFonctionAsymptotes) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen66': versionPapier(adaptateurEvaluationTableauLimites) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen67': versionPapier(adaptateurEvaluationDetectiveLimites) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen25': versionPapier(adaptateurEvaluationAssociation) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen26': versionPapier(adaptateurEvaluationDefinitionDerivee) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen27': versionPapier(adaptateurEvaluationFonctionDerivee) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen28': versionPapier(adaptateurEvaluationTangentes) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen29': versionPapier(adaptateurEvaluationEtudeLocale) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen30': versionPapier(adaptateurEvaluationLectureGraphiqueDerivees) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen31': versionPapier(adaptateurEvaluationEtudierFonction) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen32': versionPapier(adaptateurEvaluationOptimisationGeometrique) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen33': versionPapier(adaptateurEvaluationContexteEconomique) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen34': versionPapier(adaptateurEvaluationExtremaBornes) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen35': versionPapier(adaptateurEvaluationVitessePosition) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen68': versionPapier(adaptateurEvaluationApproximationAffine) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen69': versionPapier(adaptateurEvaluationFonctionConditions) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen70': versionPapier(adaptateurEvaluationTauxInstantane) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen71': versionPapier(adaptateurEvaluationOptimisationDistance) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen72': versionPapier(adaptateurEvaluationDetectiveDerivees) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen73': versionPapier(adaptateurEvaluationLectureTangente) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen74': versionPapier(adaptateurEvaluationGraphiqueDerivee) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen75': versionPapier(adaptateurEvaluationDerivabilite) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen78': versionPapier(adaptateurEvaluationModeliserPrevoir) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen79': versionPapier(adaptateurEvaluationMeilleurAjustement) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen80': versionPapier(adaptateurEvaluationCorrelationCausalite) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen81': versionPapier(adaptateurEvaluationDetectiveStatDeuxVariables) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen76': versionPapier(adaptateurEvaluationLireNuage) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen77': versionPapier(adaptateurEvaluationPointMoyen) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen36': versionPapier(adaptateurEvaluationDroiteMayer) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen37': versionPapier(adaptateurEvaluationMoindresCarres) as unknown as AdaptateurFeuilleExercices<never>,
  '5gen38': versionPapier(adaptateurEvaluationCorrelation) as unknown as AdaptateurFeuilleExercices<never>,
  // 5e (6h), algèbre financière (chantier F).
  '56gen23': versionPapier(adaptateurEvaluationQuelleFormule56) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen24': versionPapier(adaptateurEvaluationInteretSimple56) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen25': versionPapier(adaptateurEvaluationInteretsComposes56) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen26': versionPapier(adaptateurEvaluationTauxEquivalents56) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen27': versionPapier(adaptateurEvaluationAnnuites56) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen28': versionPapier(adaptateurEvaluationCredit56) as unknown as AdaptateurFeuilleExercices<never>,
}

import { adaptateurEvaluationDenombrementFondamental } from '../entrainement/6e-6h/generateurs6e/denombrementFondamental/exportEvaluation'
import { adaptateurEvaluationDenombrementCombine } from '../entrainement/6e-6h/generateurs6e/denombrementCombine/exportEvaluation'
import { adaptateurEvaluationBinomeNewton } from '../entrainement/6e-6h/generateurs6e/binomeNewton/exportEvaluation'
import { adaptateurEvaluationDenombrementCombinatoirePur } from '../entrainement/6e-6h/generateurs6e/denombrementCombinatoirePur/exportEvaluation'
import { adaptateurEvaluationProbabiliteHypergeometrique } from '../entrainement/6e-6h/generateurs6e/probabiliteHypergeometrique/exportEvaluation'
import { adaptateurEvaluationBinomialeSequenceOrdonnee } from '../entrainement/6e-6h/generateurs6e/binomialeSequenceOrdonnee/exportEvaluation'
import { adaptateurEvaluation100 } from '../entrainement/6e-6h/generateurs6e/quelleFormule/exportEvaluation'
import { adaptateurEvaluation101 } from '../entrainement/6e-6h/generateurs6e/equationsCombinatoires/exportEvaluation'
import { adaptateurEvaluation102 } from '../entrainement/6e-6h/generateurs6e/trianglePascal/exportEvaluation'
import { adaptateurEvaluation103 } from '../entrainement/6e-6h/generateurs6e/anagrammesContraintes/exportEvaluation'
import { adaptateurEvaluation104 } from '../entrainement/6e-6h/generateurs6e/etoilesBarres/exportEvaluation'
import { adaptateurEvaluationInjectiviteFonctions } from '../entrainement/6e-6h/generateurs6e/injectiviteFonctions/exportEvaluation'
import { adaptateurEvaluationFonctionsCyclometriques } from '../entrainement/6e-6h/generateurs6e/fonctionsCyclometriques/exportEvaluation'
import { adaptateurEvaluationEquationsCyclometriques } from '../entrainement/6e-6h/generateurs6e/equationsCyclometriques/exportEvaluation'
import { adaptateurEvaluationDeriveesCyclometriques } from '../entrainement/6e-6h/generateurs6e/deriveesCyclometriques/exportEvaluation'
import { adaptateurEvaluationGraphiquesCyclometriques } from '../entrainement/6e-6h/generateurs6e/graphiquesCyclometriques/exportEvaluation'
import { adaptateurEvaluationLimitesExponentielles } from '../entrainement/6e-6h/generateurs6e/limitesExponentielles/exportEvaluation'
import { adaptateurEvaluationDomaineDeriveeExponentielles } from '../entrainement/6e-6h/generateurs6e/domaineDeriveeExponentielles/exportEvaluation'
import { adaptateurEvaluationGraphiquesDeriveeExponentielles } from '../entrainement/6e-6h/generateurs6e/graphiquesDeriveeExponentielles/exportEvaluation'
import { adaptateurEvaluationEquationsExponentielles } from '../entrainement/6e-6h/generateurs6e/equationsExponentielles/exportEvaluation'
import { adaptateurEvaluationInequationsExponentielles } from '../entrainement/6e-6h/generateurs6e/inequationsExponentielles/exportEvaluation'
import { adaptateurEvaluationEtudeFonctionExponentielle } from '../entrainement/6e-6h/generateurs6e/etudeFonctionExponentielle/exportEvaluation'
import { adaptateurEvaluationExponentiellesProblemes } from '../entrainement/6e-6h/generateurs6e/exponentiellesProblemes/exportEvaluation'
import { adaptateurEvaluationDetectiveExp } from '../entrainement/6e-6h/generateurs6e/detectiveExponentielles/exportEvaluation'
import { adaptateurEvaluationDetectiveCyclo } from '../entrainement/6e-6h/generateurs6e/detectiveCyclometriques/exportEvaluation'
import { adaptateurEvaluationIdentites } from '../entrainement/6e-6h/generateurs6e/identitesCyclometriques/exportEvaluation'
import { adaptateurEvaluationGrapheReciproque } from '../entrainement/6e-6h/generateurs6e/grapheReciproque/exportEvaluation'
import { adaptateurEvaluationReciproque } from '../entrainement/6e-6h/generateurs6e/deriveeReciproquePoint/exportEvaluation'
import { adaptateurEvaluationModeleTableau } from '../entrainement/6e-6h/generateurs6e/modeleTableau/exportEvaluation'
import { adaptateurEvaluationLimitesReference } from '../entrainement/6e-6h/generateurs6e/limitesReference/exportEvaluation'
import { adaptateurEvaluationPuissancesSansCalculatrice } from '../entrainement/6e-6h/generateurs6e/puissancesSansCalculatrice/exportEvaluation'
import { versionPapier } from '../entrainement/export/consignePapier'
import { adaptateurEvaluationProprietesLogarithme } from '../entrainement/6e-6h/generateurs6e/proprietesLogarithme/exportEvaluation'
import { adaptateurEvaluationGrandsNombres } from '../entrainement/6e-6h/generateurs6e/grandsNombresLog/exportEvaluation'
import { adaptateurEvaluationGraphiqueDeriveeLogarithme } from '../entrainement/6e-6h/generateurs6e/graphiqueDeriveeLogarithme/exportEvaluation'
import { adaptateurEvaluationDeterminerParametresLogarithme } from '../entrainement/6e-6h/generateurs6e/determinerParametresLogarithme/exportEvaluation'
import { adaptateurEvaluationLireCourbeLogarithmique } from '../entrainement/6e-6h/generateurs6e/lireCourbeLogarithmique/exportEvaluation'
import { adaptateurEvaluationHyperboliques } from '../entrainement/6e-6h/generateurs6e/hyperboliques/exportEvaluation'
import { adaptateurEvaluationEquationsExpLog } from '../entrainement/6e-6h/generateurs6e/equationsExpLog/exportEvaluation'
import { adaptateurEvaluationLimitesLogarithmiques } from '../entrainement/6e-6h/generateurs6e/limitesLogarithmiques/exportEvaluation'
import { adaptateurEvaluationLogarithmesProblemes } from '../entrainement/6e-6h/generateurs6e/logarithmesProblemes/exportEvaluation'
import { adaptateurEvaluationEchellesLogarithmiques } from '../entrainement/6e-6h/generateurs6e/echellesLogarithmiques/exportEvaluation'
import { adaptateurEvaluationDetectiveLogarithmes } from '../entrainement/6e-6h/generateurs6e/detectiveLogarithmes/exportEvaluation'
import { adaptateurEvaluationLinearisationDonnees } from '../entrainement/6e-6h/generateurs6e/linearisationDonnees/exportEvaluation'
import { adaptateurEvaluationEtudeFonctionLogarithme } from '../entrainement/6e-6h/generateurs6e/etudeFonctionLogarithme/exportEvaluation'
import { adaptateurEvaluationOptimiserModeleLog } from '../entrainement/6e-6h/generateurs6e/optimiserModeleLog/exportEvaluation'
import { adaptateurEvaluationInequationsLogarithmiques } from '../entrainement/6e-6h/generateurs6e/inequationsLogarithmiques/exportEvaluation'
import { adaptateurEvaluationDomaineDeriveeLogarithme } from '../entrainement/6e-6h/generateurs6e/domaineDeriveeLogarithme/exportEvaluation'
import { adaptateurEvaluationTangentesLog } from '../entrainement/6e-6h/generateurs6e/tangentesLogarithmiques/exportEvaluation'
import { adaptateurEvaluationVariablesDiscretesEsperance } from '../entrainement/6e-6h/generateurs6e/variablesDiscretesEsperance/exportEvaluation'
import { adaptateurEvaluationLoiBinomiale } from '../entrainement/6e-6h/generateurs6e/loiBinomiale/exportEvaluation'
import { adaptateurEvaluationLoiNormale } from '../entrainement/6e-6h/generateurs6e/loiNormale/exportEvaluation'
import { adaptateurEvaluationExtensionsBinomialeNormaleBayes } from '../entrainement/6e-6h/generateurs6e/extensionsBinomialeNormaleBayes/exportEvaluation'
import { adaptateurEvaluationLoiPoisson } from '../entrainement/6e-6h/generateurs6e/loiPoisson/exportEvaluation'
import { adaptateurEvaluationCalculPrimitives } from '../entrainement/6e-6h/generateurs6e/calculPrimitives/exportEvaluation'
import { adaptateurEvaluationQuellePrimitive } from '../entrainement/6e-6h/generateurs6e/quellePrimitive/exportEvaluation'
import { adaptateurEvaluationIntegralesDefinies } from '../entrainement/6e-6h/generateurs6e/integralesDefinies/exportEvaluation'
import { adaptateurEvaluationFonctionAire } from '../entrainement/6e-6h/generateurs6e/fonctionAire/exportEvaluation'
import { adaptateurEvaluationCalculAires } from '../entrainement/6e-6h/generateurs6e/calculAires/exportEvaluation'
import { adaptateurEvaluationIntegraleGraphique } from '../entrainement/6e-6h/generateurs6e/integraleGraphique/exportEvaluation'
import { adaptateurEvaluationAiresFormesReelles } from '../entrainement/6e-6h/generateurs6e/airesFormesReelles/exportEvaluation'
import { adaptateurEvaluationVolumesRevolution } from '../entrainement/6e-6h/generateurs6e/volumesRevolution/exportEvaluation'
import { adaptateurEvaluationLongueurArc } from '../entrainement/6e-6h/generateurs6e/longueurArc/exportEvaluation'
import { adaptateurEvaluationIntegralesProblemes } from '../entrainement/6e-6h/generateurs6e/integralesProblemes/exportEvaluation'
import { adaptateurEvaluationDetectiveIntegrales } from '../entrainement/6e-6h/generateurs6e/detectiveIntegrales/exportEvaluation'
import { adaptateurEvaluationLorenzGini } from '../entrainement/6e-6h/generateurs6e/lorenzGini/exportEvaluation'
import { adaptateurEvaluationAccumulerGrandeur } from '../entrainement/6e-6h/generateurs6e/accumulerGrandeur/exportEvaluation'
import { adaptateurEvaluationContenanceObjets } from '../entrainement/6e-6h/generateurs6e/contenanceObjets/exportEvaluation'
import { adaptateurEvaluationEncadrerIntegrales } from '../entrainement/6e-6h/generateurs6e/encadrerIntegrales/exportEvaluation'
import { adaptateurEvaluationComparerEncadrerLog } from '../entrainement/6e-6h/generateurs6e/comparerEncadrerLogarithmes/exportEvaluation'
import { adaptateurEvaluationNombresComplexes } from '../entrainement/6e-6h/generateurs6e/nombresComplexes/exportEvaluation'
import { adaptateurEvaluationAffixesRacines } from '../entrainement/6e-6h/generateurs6e/affixesRacines/exportEvaluation'
import { adaptateurEvaluationLirePlacerPlanComplexe } from '../entrainement/6e-6h/generateurs6e/lirePlacerPlanComplexe/exportEvaluation'
import { adaptateurEvaluationEquationsComplexes } from '../entrainement/6e-6h/generateurs6e/equationsComplexes/exportEvaluation'
import { adaptateurEvaluationFormeTrigonometrique } from '../entrainement/6e-6h/generateurs6e/formeTrigonometrique/exportEvaluation'
import { adaptateurEvaluationDeuxEcritures } from '../entrainement/6e-6h/generateurs6e/deuxEcrituresComplexe/exportEvaluation'
import { adaptateurEvaluationFormuleMoivre } from '../entrainement/6e-6h/generateurs6e/formuleMoivre/exportEvaluation'
import { adaptateurEvaluationLinearisationEuler } from '../entrainement/6e-6h/generateurs6e/linearisationEuler/exportEvaluation'
import { adaptateurEvaluationRacinesNiemes } from '../entrainement/6e-6h/generateurs6e/racinesNiemes/exportEvaluation'
import { adaptateurEvaluationPolygonesReguliers } from '../entrainement/6e-6h/generateurs6e/polygonesReguliers/exportEvaluation'
import { adaptateurEvaluationRegionsPlanComplexe } from '../entrainement/6e-6h/generateurs6e/regionsPlanComplexe/exportEvaluation'
import { adaptateurEvaluationTransformationsPlan } from '../entrainement/6e-6h/generateurs6e/transformationsPlan/exportEvaluation'
import { adaptateurEvaluationTrianglesComplexes } from '../entrainement/6e-6h/generateurs6e/trianglesComplexes/exportEvaluation'
import { adaptateurEvaluationComplexesAvances } from '../entrainement/6e-6h/generateurs6e/complexesAvances/exportEvaluation'
import { adaptateurEvaluationImpedances } from '../entrainement/6e-6h/generateurs6e/impedancesComplexes/exportEvaluation'
import { adaptateurEvaluationDetectiveComplexes } from '../entrainement/6e-6h/generateurs6e/detectiveComplexes/exportEvaluation'
import { adaptateurEvaluationLireCourbeExpo } from '../entrainement/6e-6h/generateurs6e/lireCourbeExponentielle/exportEvaluation'
import { adaptateurEvaluationTangenteExpo } from '../entrainement/6e-6h/generateurs6e/tangenteExponentielle/exportEvaluation'
import { adaptateurEvaluationModeleSaturation } from '../entrainement/6e-6h/generateurs6e/modeleSaturation/exportEvaluation'
import { adaptateurEvaluationInteretsComposes } from '../entrainement/6e-6h/generateurs6e/interetsComposes/exportEvaluation'
import { adaptateurEvaluationProblemesArcfonctions } from '../entrainement/6e-6h/generateurs6e/problemesArcfonctions/exportEvaluation'
import { adaptateurEvaluationEtudeCyclo } from '../entrainement/6e-6h/generateurs6e/etudeCyclometrique/exportEvaluation'
import { adaptateurEvaluationLireTransformee } from '../entrainement/6e-6h/generateurs6e/lireTransformeeArc/exportEvaluation'
import { adaptateurEvaluationRestreindre } from '../entrainement/6e-6h/generateurs6e/restreindreInverser/exportEvaluation'
import { adaptateurEvaluationProbabilitesEnsembles } from '../entrainement/6e-6h/generateurs6e/probabilitesEnsembles/exportEvaluation'
import { adaptateurEvaluationTiragesArbres } from '../entrainement/6e-6h/generateurs6e/tiragesArbres/exportEvaluation'
import { adaptateurEvaluationIndependanceBayes } from '../entrainement/6e-6h/generateurs6e/independanceBayes/exportEvaluation'
import { adaptateurEvaluationProbabilitesProblemes } from '../entrainement/6e-6h/generateurs6e/probabilitesProblemes/exportEvaluation'
import { adaptateurEvaluation160 } from '../entrainement/6e-6h/generateurs6e/independantsIncompatibles/exportEvaluation'
import { adaptateurEvaluation161 } from '../entrainement/6e-6h/generateurs6e/quelJeuChoisir/exportEvaluation'
import { adaptateurEvaluationFrequenceProbabilite } from '../entrainement/6e-6h/generateurs6e/frequenceProbabilite/exportEvaluation'
import { adaptateurEvaluationArbreTableauEffectifs } from '../entrainement/6e-6h/generateurs6e/arbreTableauEffectifs/exportEvaluation'
import { adaptateurEvaluationParadoxesProbabilites } from '../entrainement/6e-6h/generateurs6e/paradoxesProbabilites/exportEvaluation'
import { adaptateurEvaluationProbaGeo } from '../entrainement/6e-6h/generateurs6e/probabilitesGeometriques/exportEvaluation'
import { adaptateurEvaluationDetectiveProba } from '../entrainement/6e-6h/generateurs6e/detectiveProbabilites/exportEvaluation'
import { adaptateurEvaluationAMU } from '../entrainement/6e-6h/generateurs6e/auMoinsUnComplement/exportEvaluation'
import { adaptateurEvaluationChemins } from '../entrainement/6e-6h/generateurs6e/cheminsQuadrillage/exportEvaluation'
import { adaptateurEvaluationTI } from '../entrainement/6e-6h/generateurs6e/termeIndependant/exportEvaluation'
import { adaptateurEvaluationASR } from '../entrainement/6e-6h/generateurs6e/avecSansRemise/exportEvaluation'
import { adaptateurEvaluationDetectiveCombi } from '../entrainement/6e-6h/generateurs6e/detectiveCombinatoire/exportEvaluation'
import { adaptateurEvaluation110 } from '../entrainement/6e-6h/generateurs6e/varianceLoiDiscrete/exportEvaluation'
import { adaptateurEvaluation111 } from '../entrainement/6e-6h/generateurs6e/transformationAffineVA/exportEvaluation'
import { adaptateurEvaluation112 } from '../entrainement/6e-6h/generateurs6e/fonctionRepartition/exportEvaluation'
import { adaptateurEvaluation113 } from '../entrainement/6e-6h/generateurs6e/densiteProbabilite/exportEvaluation'
import { adaptateurEvaluation114 } from '../entrainement/6e-6h/generateurs6e/discreteOuContinue/exportEvaluation'
import { adaptateurEvaluation115 } from '../entrainement/6e-6h/generateurs6e/loiUniformeContinue/exportEvaluation'
import { adaptateurEvaluationLTP } from '../entrainement/6e-6h/generateurs6e/lectureTablePhi/exportEvaluation'
import { adaptateurEvaluationCG } from '../entrainement/6e-6h/generateurs6e/courbeGauss/exportEvaluation'
import { adaptateurEvaluationAN } from '../entrainement/6e-6h/generateurs6e/approximationNormale/exportEvaluation'
import { adaptateurEvaluationCM } from '../entrainement/6e-6h/generateurs6e/choisirModele/exportEvaluation'
import { adaptateurEvaluationNP } from '../entrainement/6e-6h/generateurs6e/normaleParametres/exportEvaluation'
import { adaptateurEvaluationPL } from '../entrainement/6e-6h/generateurs6e/poissonInverse/exportEvaluation'
import { adaptateurEvaluationDVA } from '../entrainement/6e-6h/generateurs6e/detectiveVariablesAleatoires/exportEvaluation'
import { adaptateurEvaluationPointsDroitesRemarquablesTriangle } from '../entrainement/6e-6h/generateurs6e/pointsDroitesRemarquablesTriangle/exportEvaluation'
import { adaptateurEvaluationCercles } from '../entrainement/6e-6h/generateurs6e/cercles/exportEvaluation'
import { adaptateurEvaluationLieuxGeometriquesParametres } from '../entrainement/6e-6h/generateurs6e/lieuxGeometriquesParametres/exportEvaluation'
import { adaptateurEvaluationMethodeGeneratrices } from '../entrainement/6e-6h/generateurs6e/methodeGeneratrices/exportEvaluation'
import { adaptateurEvaluationTL } from '../entrainement/6e-6h/generateurs6e/traduireLieu/exportEvaluation'
import { adaptateurEvaluationCP } from '../entrainement/6e-6h/generateurs6e/courbeParametree/exportEvaluation'
import { adaptateurEvaluationLC } from '../entrainement/6e-6h/generateurs6e/lieuxContexte/exportEvaluation'
import { adaptateurEvaluationDL } from '../entrainement/6e-6h/generateurs6e/detectiveLieux/exportEvaluation'
import { adaptateurEvaluation123 } from '../entrainement/6e-6h/generateurs6e/demontrerAnalytique/exportEvaluation'
import { adaptateurEvaluation124 } from '../entrainement/6e-6h/generateurs6e/pointsRemarquablesEuler/exportEvaluation'
import { adaptateurEvaluation125 } from '../entrainement/6e-6h/generateurs6e/reconnaitreRemarquables/exportEvaluation'
import { adaptateurEvaluation126 } from '../entrainement/6e-6h/generateurs6e/tangentesPositionCercle/exportEvaluation'
import { adaptateurEvaluation127 } from '../entrainement/6e-6h/generateurs6e/natureLieu/exportEvaluation'
import { adaptateurEvaluationIdentificationConiques } from '../entrainement/6e-6h/generateurs6e/identificationConiques/exportEvaluation'
import { adaptateurEvaluationTD } from '../entrainement/6e-6h/generateurs6e/tangenteDeriveeDedoublee/exportEvaluation'
import { adaptateurEvaluationPD } from '../entrainement/6e-6h/generateurs6e/positionDroiteParametre/exportEvaluation'
import { adaptateurEvaluationMC } from '../entrainement/6e-6h/generateurs6e/miroirsContexte/exportEvaluation'
import { adaptateurEvaluationKE } from '../entrainement/6e-6h/generateurs6e/orbitesKepler/exportEvaluation'
import { adaptateurEvaluationLO } from '../entrainement/6e-6h/generateurs6e/hyperboleLoran/exportEvaluation'
import { adaptateurEvaluationDC } from '../entrainement/6e-6h/generateurs6e/detectiveConiques/exportEvaluation'
import { adaptateurEvaluationEquationConiqueCaracteristiques } from '../entrainement/6e-6h/generateurs6e/equationConiqueCaracteristiques/exportEvaluation'
import { adaptateurEvaluationAireExcentriciteConique } from '../entrainement/6e-6h/generateurs6e/aireExcentriciteConique/exportEvaluation'
import { adaptateurEvaluationIntersectionsConiques } from '../entrainement/6e-6h/generateurs6e/intersectionsConiques/exportEvaluation'
import { adaptateurEvaluationTangentesConique } from '../entrainement/6e-6h/generateurs6e/tangentesConique/exportEvaluation'
import { adaptateurEvaluationProprietesOptiquesConiques } from '../entrainement/6e-6h/generateurs6e/proprietesOptiquesConiques/exportEvaluation'
import { adaptateurEvaluation132 } from '../entrainement/6e-6h/generateurs6e/lireConique/exportEvaluation'
import { adaptateurEvaluation133 } from '../entrainement/6e-6h/generateurs6e/representerConique/exportEvaluation'
import { adaptateurEvaluation134 } from '../entrainement/6e-6h/generateurs6e/reduireConique/exportEvaluation'
import { adaptateurEvaluation135 } from '../entrainement/6e-6h/generateurs6e/foyerDirectrice/exportEvaluation'
import { adaptateurEvaluation136 } from '../entrainement/6e-6h/generateurs6e/rayonsFocaux/exportEvaluation'
import { adaptateurEvaluation137 } from '../entrainement/6e-6h/generateurs6e/hyperboleEquilatere/exportEvaluation'

/** 6e (6h) — chapitres « fonctions réciproques & cyclométriques » (`6gen1`-`6gen5`), « fonctions
 * exponentielles » (`6gen6`-`6gen12` — `6gen65`, le quiz vrai/faux de ce chapitre, n'a pas
 * d'adaptateur côté plateforme-maths, voir `evaluationLocal.ts`) et « fonctions logarithmes »
 * (`6gen13`-`6gen22`) — les 7 autres chapitres de 6e restent hors périmètre (générateurs pas
 * encore portés du tout, interactif compris). */
export const EVALUATION_ADAPTER_REGISTRY_6E: Record<string, AdaptateurFeuilleExercices<never>> = {
  '6gen1': versionPapier(adaptateurEvaluationInjectiviteFonctions) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen2': versionPapier(adaptateurEvaluationFonctionsCyclometriques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen3': versionPapier(adaptateurEvaluationEquationsCyclometriques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen4': versionPapier(adaptateurEvaluationDeriveesCyclometriques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen5': versionPapier(adaptateurEvaluationGraphiquesCyclometriques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen152': versionPapier(adaptateurEvaluationDetectiveCyclo) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen153': versionPapier(adaptateurEvaluationIdentites) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen154': versionPapier(adaptateurEvaluationGrapheReciproque) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen155': versionPapier(adaptateurEvaluationReciproque) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen156': versionPapier(adaptateurEvaluationProblemesArcfonctions) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen157': versionPapier(adaptateurEvaluationEtudeCyclo) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen158': versionPapier(adaptateurEvaluationLireTransformee) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen159': versionPapier(adaptateurEvaluationRestreindre) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen6': versionPapier(adaptateurEvaluationLimitesExponentielles) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen7': versionPapier(adaptateurEvaluationDomaineDeriveeExponentielles) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen8': versionPapier(adaptateurEvaluationGraphiquesDeriveeExponentielles) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen9': versionPapier(adaptateurEvaluationEquationsExponentielles) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen10': versionPapier(adaptateurEvaluationInequationsExponentielles) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen11': versionPapier(adaptateurEvaluationEtudeFonctionExponentielle) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen12': versionPapier(adaptateurEvaluationExponentiellesProblemes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen148': versionPapier(adaptateurEvaluationLireCourbeExpo) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen149': versionPapier(adaptateurEvaluationTangenteExpo) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen150': versionPapier(adaptateurEvaluationModeleSaturation) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen151': versionPapier(adaptateurEvaluationInteretsComposes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen144': versionPapier(adaptateurEvaluationDetectiveExp) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen147': versionPapier(adaptateurEvaluationModeleTableau) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen145': versionPapier(adaptateurEvaluationLimitesReference) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen146': versionPapier(adaptateurEvaluationPuissancesSansCalculatrice) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen13': versionPapier(adaptateurEvaluationProprietesLogarithme) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen86': versionPapier(adaptateurEvaluationComparerEncadrerLog) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen92': versionPapier(adaptateurEvaluationGrandsNombres) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen20': versionPapier(adaptateurEvaluationGraphiqueDeriveeLogarithme) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen18': versionPapier(adaptateurEvaluationDeterminerParametresLogarithme) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen85': versionPapier(adaptateurEvaluationLireCourbeLogarithmique) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen19': versionPapier(adaptateurEvaluationHyperboliques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen14': versionPapier(adaptateurEvaluationEquationsExpLog) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen17': versionPapier(adaptateurEvaluationLimitesLogarithmiques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen22': versionPapier(adaptateurEvaluationLogarithmesProblemes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen90': versionPapier(adaptateurEvaluationEchellesLogarithmiques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen88': versionPapier(adaptateurEvaluationDetectiveLogarithmes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen89': versionPapier(adaptateurEvaluationLinearisationDonnees) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen21': versionPapier(adaptateurEvaluationEtudeFonctionLogarithme) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen91': versionPapier(adaptateurEvaluationOptimiserModeleLog) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen15': versionPapier(adaptateurEvaluationInequationsLogarithmiques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen16': versionPapier(adaptateurEvaluationDomaineDeriveeLogarithme) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen87': versionPapier(adaptateurEvaluationTangentesLog) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen43': versionPapier(adaptateurEvaluationDenombrementFondamental) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen44': versionPapier(adaptateurEvaluationDenombrementCombine) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen45': versionPapier(adaptateurEvaluationBinomeNewton) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen46': versionPapier(adaptateurEvaluationDenombrementCombinatoirePur) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen47': versionPapier(adaptateurEvaluationProbabiliteHypergeometrique) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen48': versionPapier(adaptateurEvaluationBinomialeSequenceOrdonnee) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen100': versionPapier(adaptateurEvaluation100) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen101': versionPapier(adaptateurEvaluation101) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen102': versionPapier(adaptateurEvaluation102) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen103': versionPapier(adaptateurEvaluation103) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen104': versionPapier(adaptateurEvaluation104) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen105': versionPapier(adaptateurEvaluationAMU) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen106': versionPapier(adaptateurEvaluationChemins) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen107': versionPapier(adaptateurEvaluationTI) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen108': versionPapier(adaptateurEvaluationASR) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen109': versionPapier(adaptateurEvaluationDetectiveCombi) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen49': versionPapier(adaptateurEvaluationVariablesDiscretesEsperance) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen50': versionPapier(adaptateurEvaluationLoiBinomiale) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen51': versionPapier(adaptateurEvaluationLoiNormale) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen52': versionPapier(adaptateurEvaluationExtensionsBinomialeNormaleBayes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen53': versionPapier(adaptateurEvaluationLoiPoisson) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen110': versionPapier(adaptateurEvaluation110) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen111': versionPapier(adaptateurEvaluation111) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen112': versionPapier(adaptateurEvaluation112) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen113': versionPapier(adaptateurEvaluation113) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen114': versionPapier(adaptateurEvaluation114) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen115': versionPapier(adaptateurEvaluation115) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen116': versionPapier(adaptateurEvaluationLTP) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen117': versionPapier(adaptateurEvaluationCG) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen118': versionPapier(adaptateurEvaluationAN) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen119': versionPapier(adaptateurEvaluationCM) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen120': versionPapier(adaptateurEvaluationNP) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen121': versionPapier(adaptateurEvaluationPL) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen122': versionPapier(adaptateurEvaluationDVA) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen23': versionPapier(adaptateurEvaluationCalculPrimitives) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen24': versionPapier(adaptateurEvaluationQuellePrimitive) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen25': versionPapier(adaptateurEvaluationIntegralesDefinies) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen26': versionPapier(adaptateurEvaluationCalculAires) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen81': versionPapier(adaptateurEvaluationAiresFormesReelles) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen27': versionPapier(adaptateurEvaluationVolumesRevolution) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen28': versionPapier(adaptateurEvaluationLongueurArc) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen29': versionPapier(adaptateurEvaluationIntegralesProblemes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen77': versionPapier(adaptateurEvaluationIntegraleGraphique) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen84': versionPapier(adaptateurEvaluationDetectiveIntegrales) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen82': versionPapier(adaptateurEvaluationLorenzGini) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen78': versionPapier(adaptateurEvaluationFonctionAire) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen80': versionPapier(adaptateurEvaluationAccumulerGrandeur) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen83': versionPapier(adaptateurEvaluationContenanceObjets) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen79': versionPapier(adaptateurEvaluationEncadrerIntegrales) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen34': versionPapier(adaptateurEvaluationNombresComplexes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen35': versionPapier(adaptateurEvaluationAffixesRacines) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen36': versionPapier(adaptateurEvaluationEquationsComplexes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen37': versionPapier(adaptateurEvaluationFormeTrigonometrique) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen94': versionPapier(adaptateurEvaluationDeuxEcritures) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen38': versionPapier(adaptateurEvaluationFormuleMoivre) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen93': versionPapier(adaptateurEvaluationLinearisationEuler) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen39': versionPapier(adaptateurEvaluationRacinesNiemes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen97': versionPapier(adaptateurEvaluationPolygonesReguliers) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen40': versionPapier(adaptateurEvaluationTransformationsPlan) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen41': versionPapier(adaptateurEvaluationTrianglesComplexes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen42': versionPapier(adaptateurEvaluationComplexesAvances) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen96': versionPapier(adaptateurEvaluationImpedances) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen99': versionPapier(adaptateurEvaluationDetectiveComplexes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen95': versionPapier(adaptateurEvaluationLirePlacerPlanComplexe) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen98': versionPapier(adaptateurEvaluationRegionsPlanComplexe) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen30': versionPapier(adaptateurEvaluationProbabilitesEnsembles) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen31': versionPapier(adaptateurEvaluationTiragesArbres) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen32': versionPapier(adaptateurEvaluationIndependanceBayes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen33': versionPapier(adaptateurEvaluationProbabilitesProblemes) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen74': versionPapier(adaptateurEvaluationArbreTableauEffectifs) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen75': versionPapier(adaptateurEvaluationFrequenceProbabilite) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen76': versionPapier(adaptateurEvaluationParadoxesProbabilites) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen162': versionPapier(adaptateurEvaluationProbaGeo) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen163': versionPapier(adaptateurEvaluationDetectiveProba) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen160': versionPapier(adaptateurEvaluation160) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen161': versionPapier(adaptateurEvaluation161) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen54': versionPapier(adaptateurEvaluationPointsDroitesRemarquablesTriangle) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen55': versionPapier(adaptateurEvaluationCercles) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen56': versionPapier(adaptateurEvaluationLieuxGeometriquesParametres) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen57': versionPapier(adaptateurEvaluationMethodeGeneratrices) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen128': versionPapier(adaptateurEvaluationTL) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen129': versionPapier(adaptateurEvaluationCP) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen130': versionPapier(adaptateurEvaluationLC) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen131': versionPapier(adaptateurEvaluationDL) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen123': versionPapier(adaptateurEvaluation123) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen124': versionPapier(adaptateurEvaluation124) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen125': versionPapier(adaptateurEvaluation125) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen126': versionPapier(adaptateurEvaluation126) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen127': versionPapier(adaptateurEvaluation127) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen58': versionPapier(adaptateurEvaluationIdentificationConiques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen59': versionPapier(adaptateurEvaluationEquationConiqueCaracteristiques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen60': versionPapier(adaptateurEvaluationAireExcentriciteConique) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen61': versionPapier(adaptateurEvaluationIntersectionsConiques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen62': versionPapier(adaptateurEvaluationTangentesConique) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen63': versionPapier(adaptateurEvaluationProprietesOptiquesConiques) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen132': versionPapier(adaptateurEvaluation132) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen133': versionPapier(adaptateurEvaluation133) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen134': versionPapier(adaptateurEvaluation134) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen135': versionPapier(adaptateurEvaluation135) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen136': versionPapier(adaptateurEvaluation136) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen137': versionPapier(adaptateurEvaluation137) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen138': versionPapier(adaptateurEvaluationTD) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen139': versionPapier(adaptateurEvaluationPD) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen140': versionPapier(adaptateurEvaluationMC) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen141': versionPapier(adaptateurEvaluationKE) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen142': versionPapier(adaptateurEvaluationLO) as unknown as AdaptateurFeuilleExercices<never>,
  '6gen143': versionPapier(adaptateurEvaluationDC) as unknown as AdaptateurFeuilleExercices<never>,
}

/** 5e (6h) — chapitre « Nombres réels et suites » : copies enrichies des générateurs de la 5e (4h)
 * (56gen1–56gen12, chantier D ; adaptateurs COPIÉS dans `5e-6h/generateurs56/`, les deux années peuvent
 * diverger). Le quiz 56gen13 n'a pas d'adaptateur : ses vrai/faux viennent de `lib/banquesVraiFaux.ts`. */
import { adaptateurEvaluationSuitesArithmetiques as adaptateur56gen1 } from '../entrainement/5e-6h/generateurs56/suitesArithmetiques/exportEvaluation'
import { adaptateurEvaluation56gen2 as adaptateur56gen2 } from '../entrainement/5e-6h/generateurs56/suitesGeometriques/exportEvaluation56'
import { adaptateurEvaluation56gen3 as adaptateur56gen3 } from '../entrainement/5e-6h/generateurs56/definirSuite/exportEvaluation56'
import { adaptateurEvaluationSommesTermes as adaptateur56gen4 } from '../entrainement/5e-6h/generateurs56/sommesTermes/exportEvaluation'
import { adaptateurEvaluation56gen5 as adaptateur56gen5 } from '../entrainement/5e-6h/generateurs56/troisTermes/exportEvaluation56'
import { adaptateurEvaluationConvergenceSuites as adaptateur56gen6 } from '../entrainement/5e-6h/generateurs56/convergenceSuites/exportEvaluation'
import { adaptateurEvaluationSommeInfinie as adaptateur56gen7 } from '../entrainement/5e-6h/generateurs56/sommeInfinieSituation/exportEvaluation'
import { adaptateurEvaluation56gen8 as adaptateur56gen8 } from '../entrainement/5e-6h/generateurs56/suitesClassiques/exportEvaluation56'
import { adaptateurEvaluationModeliserSuite as adaptateur56gen9 } from '../entrainement/5e-6h/generateurs56/modeliserSuite/exportEvaluation'
import { adaptateurEvaluationDetectiveSuites as adaptateur56gen10 } from '../entrainement/5e-6h/generateurs56/detectiveSuites/exportEvaluation'
import { adaptateurEvaluationComparaisonSuites as adaptateur56gen11 } from '../entrainement/5e-6h/generateurs56/comparaisonSuites/exportEvaluation'
import { adaptateurEvaluation56gen12 as adaptateur56gen12 } from '../entrainement/5e-6h/generateurs56/suiteRecurrenteAffine/exportEvaluation56'
// Nouveaux (chantier E2) : 56gen20 Héron, 56gen21 symbole Σ, 56gen22 rang pour ε.
import { adaptateurEvaluationHeron as adaptateur56gen20 } from '../entrainement/5e-6h/generateurs56/heron/exportEvaluation'
import { adaptateurEvaluationSigma as adaptateur56gen21 } from '../entrainement/5e-6h/generateurs56/sommeSigma/exportEvaluation'
import { adaptateurEvaluationRang as adaptateur56gen22 } from '../entrainement/5e-6h/generateurs56/rangEpsilon/exportEvaluation'

export const EVALUATION_ADAPTER_REGISTRY_56: Record<string, AdaptateurFeuilleExercices<never>> = {
  '56gen1': versionPapier(adaptateur56gen1) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen2': versionPapier(adaptateur56gen2) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen3': versionPapier(adaptateur56gen3) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen4': versionPapier(adaptateur56gen4) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen5': versionPapier(adaptateur56gen5) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen6': versionPapier(adaptateur56gen6) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen7': versionPapier(adaptateur56gen7) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen8': versionPapier(adaptateur56gen8) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen9': versionPapier(adaptateur56gen9) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen10': versionPapier(adaptateur56gen10) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen11': versionPapier(adaptateur56gen11) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen12': versionPapier(adaptateur56gen12) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen20': versionPapier(adaptateur56gen20) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen21': versionPapier(adaptateur56gen21) as unknown as AdaptateurFeuilleExercices<never>,
  '56gen22': versionPapier(adaptateur56gen22) as unknown as AdaptateurFeuilleExercices<never>,
}

/** 5e (6h) — « Nombres réels et suites », partie « Les nombres réels » : nouveaux générateurs 56gen14–56gen19
 * (chantier E1, 26/11/2026), code dans `5e-6h/generateurs56/`. */
import { adaptateurEvaluationRationnel as adaptateur56gen14 } from '../entrainement/5e-6h/generateurs56/rationnelIrrationnel/exportEvaluation'
import { adaptateurEvaluationIrrationalite as adaptateur56gen15 } from '../entrainement/5e-6h/generateurs56/irrationaliteRacine/exportEvaluation'
import { adaptateurEvaluationDecimale as adaptateur56gen16 } from '../entrainement/5e-6h/generateurs56/ecritureDecimale/exportEvaluation'
import { adaptateurEvaluationQuantif as adaptateur56gen17 } from '../entrainement/5e-6h/generateurs56/quantificateursAxiomes/exportEvaluation'
import { adaptateurEvaluationAbsolue as adaptateur56gen18 } from '../entrainement/5e-6h/generateurs56/valeurAbsolueEquations/exportEvaluation'
import { adaptateurEvaluationSansAbs as adaptateur56gen19 } from '../entrainement/5e-6h/generateurs56/sansValeurAbsolue/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen14'] = versionPapier(adaptateur56gen14) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen15'] = versionPapier(adaptateur56gen15) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen16'] = versionPapier(adaptateur56gen16) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen17'] = versionPapier(adaptateur56gen17) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen18'] = versionPapier(adaptateur56gen18) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen19'] = versionPapier(adaptateur56gen19) as unknown as AdaptateurFeuilleExercices<never>

// Chantier D2 : copies enrichies 56gen38 (← 5gen54), 56gen39 (← 5gen13, adaptateur mixte), 56gen40 (← 5gen50),
// 56gen41 (← 5gen57). Le quiz 56gen42 n'a pas d'adaptateur : ses vrai/faux viennent de `lib/banquesVraiFaux.ts`.
import { adaptateurEvaluationPhiHorsExtremum as adaptateur56gen38 } from '../entrainement/5e-6h/generateurs56/phiHorsExtremum/exportEvaluation'
import { adaptateurEvaluation56gen39 as adaptateur56gen39 } from '../entrainement/5e-6h/generateurs56/modelisationSinusoide/exportEvaluation56'
import { adaptateurEvaluationDetectiveTrig as adaptateur56gen40 } from '../entrainement/5e-6h/generateurs56/detectiveTrig/exportEvaluation'
import { adaptateurEvaluationRelevesSinusoide as adaptateur56gen41 } from '../entrainement/5e-6h/generateurs56/relevesSinusoide/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen38'] = versionPapier(adaptateur56gen38) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen39'] = versionPapier(adaptateur56gen39) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen40'] = versionPapier(adaptateur56gen40) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen41'] = versionPapier(adaptateur56gen41) as unknown as AdaptateurFeuilleExercices<never>

/** 5e (6h) — « Fonctions trigonométriques » : nouveaux générateurs 56gen43–56gen46 (chantier E1, 02/12/2026). */
import { adaptateurEvaluationDR as adaptateur56gen43 } from '../entrainement/5e-6h/generateurs56/degresRadians/exportEvaluation'
import { adaptateurEvaluationRA as adaptateur56gen44 } from '../entrainement/5e-6h/generateurs56/reperageAngle/exportEvaluation'
import { adaptateurEvaluationAA as adaptateur56gen45 } from '../entrainement/5e-6h/generateurs56/anglesAssocies/exportEvaluation'
import { adaptateurEvaluationCT as adaptateur56gen46 } from '../entrainement/5e-6h/generateurs56/caracteristiquesTrigo/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen43'] = versionPapier(adaptateur56gen43) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen44'] = versionPapier(adaptateur56gen44) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen45'] = versionPapier(adaptateur56gen45) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen46'] = versionPapier(adaptateur56gen46) as unknown as AdaptateurFeuilleExercices<never>

/** 5e (6h) — « Fonctions trigonométriques », copies enrichies 56gen29–56gen37 (chantier D1, 02/12/2026) : adaptateurs
 * COPIÉS dans `5e-6h/generateurs56/`. */
import { adaptateurEvaluation56gen29 as adaptateur56gen29 } from '../entrainement/5e-6h/generateurs56/archimedePi/exportEvaluation56'
import { adaptateurEvaluation56gen30 as adaptateur56gen30 } from '../entrainement/5e-6h/generateurs56/arcsSecteurs/exportEvaluation56'
import { adaptateurEvaluation56gen31 as adaptateur56gen31 } from '../entrainement/5e-6h/generateurs56/polygonesArcsSecteurs/exportEvaluation56'
import { adaptateurEvaluation56gen32 as adaptateur56gen32 } from '../entrainement/5e-6h/generateurs56/geometrieCercle/exportEvaluation56'
import { adaptateurEvaluation56gen33 as adaptateur56gen33 } from '../entrainement/5e-6h/generateurs56/anglesRadians/exportEvaluation56'
import { adaptateurEvaluation56gen34 as adaptateur56gen34 } from '../entrainement/5e-6h/generateurs56/parametresSinusoide/exportEvaluation56'
import { adaptateurEvaluation56gen35 as adaptateur56gen35 } from '../entrainement/5e-6h/generateurs56/sinusoidePoints/exportEvaluation56'
import { adaptateurEvaluation56gen36 as adaptateur56gen36 } from '../entrainement/5e-6h/generateurs56/parametresSinusoideGraphique/exportEvaluation56'
import { adaptateurEvaluation56gen37 as adaptateur56gen37 } from '../entrainement/5e-6h/generateurs56/associerCourbes/exportEvaluation56'

EVALUATION_ADAPTER_REGISTRY_56['56gen29'] = versionPapier(adaptateur56gen29) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen30'] = versionPapier(adaptateur56gen30) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen31'] = versionPapier(adaptateur56gen31) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen32'] = versionPapier(adaptateur56gen32) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen33'] = versionPapier(adaptateur56gen33) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen34'] = versionPapier(adaptateur56gen34) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen35'] = versionPapier(adaptateur56gen35) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen36'] = versionPapier(adaptateur56gen36) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen37'] = versionPapier(adaptateur56gen37) as unknown as AdaptateurFeuilleExercices<never>

/** 5e (6h) — « Fonctions trigonométriques » : nouveaux générateurs 56gen47–56gen50 (chantier E2, 02/12/2026). */
import { adaptateurEvaluationFormeSinus as adaptateur56gen47 } from '../entrainement/5e-6h/generateurs56/formeSinus/exportEvaluation'
import { adaptateurEvaluationSon as adaptateur56gen48 } from '../entrainement/5e-6h/generateurs56/son/exportEvaluation'
import { adaptateurEvaluationDouziemes as adaptateur56gen49 } from '../entrainement/5e-6h/generateurs56/douziemes/exportEvaluation'
import { adaptateurEvaluationOscillo as adaptateur56gen50 } from '../entrainement/5e-6h/generateurs56/oscillogramme/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen47'] = versionPapier(adaptateur56gen47) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen48'] = versionPapier(adaptateur56gen48) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen49'] = versionPapier(adaptateur56gen49) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen50'] = versionPapier(adaptateur56gen50) as unknown as AdaptateurFeuilleExercices<never>


/** 5e (6h) — « Limites et asymptotes », copies enrichies 56gen51–56gen58 (chantier D1, 04/12/2026) : adaptateurs COPIÉS
 * dans `5e-6h/generateurs56/` ; variantes 5e (6h) ajoutées en fin de catalogue (`exportEvaluation56.ts` : adaptateur mixte ;
 * 56gen58 : supports ajoutés dans son propre adaptateur). */
import { adaptateurEvaluation56gen51 as adaptateur56gen51 } from '../entrainement/5e-6h/generateurs56/domaineDefinition/exportEvaluation56'
import { adaptateurEvaluation56gen52 as adaptateur56gen52 } from '../entrainement/5e-6h/generateurs56/decompositionFonction/exportEvaluation56'
import { adaptateurEvaluation56gen53 as adaptateur56gen53 } from '../entrainement/5e-6h/generateurs56/composeePoint/exportEvaluation56'
import { adaptateurEvaluation56gen54 as adaptateur56gen54 } from '../entrainement/5e-6h/generateurs56/composerFonctions/exportEvaluation56'
import { adaptateurEvaluation56gen55 as adaptateur56gen55 } from '../entrainement/5e-6h/generateurs56/composeeGraphique/exportEvaluation56'
import { adaptateurEvaluation56gen56 as adaptateur56gen56 } from '../entrainement/5e-6h/generateurs56/lectureGraphiqueLimites/exportEvaluation56'
import { adaptateurEvaluation56gen57 as adaptateur56gen57 } from '../entrainement/5e-6h/generateurs56/limitesReconnaissance/exportEvaluation56'
import { adaptateurEvaluationDetectiveLimites as adaptateur56gen58 } from '../entrainement/5e-6h/generateurs56/detectiveLimites/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen51'] = versionPapier(adaptateur56gen51) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen52'] = versionPapier(adaptateur56gen52) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen53'] = versionPapier(adaptateur56gen53) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen54'] = versionPapier(adaptateur56gen54) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen55'] = versionPapier(adaptateur56gen55) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen56'] = versionPapier(adaptateur56gen56) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen57'] = versionPapier(adaptateur56gen57) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen58'] = versionPapier(adaptateur56gen58) as unknown as AdaptateurFeuilleExercices<never>
/** 5e (6h) — « Limites et asymptotes » : copies enrichies 56gen59–56gen64 (chantier D2, 04/12/2026). */
import { adaptateurEvaluationLimitesConjuguee as adaptateur56gen59 } from '../entrainement/5e-6h/generateurs56/limitesConjuguee/exportEvaluation'
import { adaptateurEvaluationAsymptoteOblique as adaptateur56gen60 } from '../entrainement/5e-6h/generateurs56/asymptoteOblique/exportEvaluation'
import { adaptateurEvaluationTableauLimites as adaptateur56gen61 } from '../entrainement/5e-6h/generateurs56/tableauLimitesGraphique/exportEvaluation'
import { adaptateurEvaluationFonctionAsymptotes as adaptateur56gen62 } from '../entrainement/5e-6h/generateurs56/fonctionAsymptotes/exportEvaluation'
import { adaptateurEvaluationLimitesContexte as adaptateur56gen63 } from '../entrainement/5e-6h/generateurs56/limitesContexte/exportEvaluation'
import { adaptateurEvaluationEtudeComplete as adaptateur56gen64 } from '../entrainement/5e-6h/generateurs56/etudeComplete/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen59'] = versionPapier(adaptateur56gen59) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen60'] = versionPapier(adaptateur56gen60) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen61'] = versionPapier(adaptateur56gen61) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen62'] = versionPapier(adaptateur56gen62) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen63'] = versionPapier(adaptateur56gen63) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen64'] = versionPapier(adaptateur56gen64) as unknown as AdaptateurFeuilleExercices<never>
/** 5e (6h) — « Limites et asymptotes » : nouveaux générateurs 56gen71–56gen74 (chantier E2, 04/12/2026). */
import { adaptateurEvaluationComposee as adaptateur56gen71 } from '../entrainement/5e-6h/generateurs56/limiteComposee/exportEvaluation'
import { adaptateurEvaluationDiscussion as adaptateur56gen72 } from '../entrainement/5e-6h/generateurs56/discussionParametre/exportEvaluation'
import { adaptateurEvaluationTrigoLim as adaptateur56gen73 } from '../entrainement/5e-6h/generateurs56/limitesTrigo/exportEvaluation'
import { adaptateurEvaluationIrrationnelle as adaptateur56gen74 } from '../entrainement/5e-6h/generateurs56/asymptotesIrrationnelles/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen71'] = versionPapier(adaptateur56gen71) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen72'] = versionPapier(adaptateur56gen72) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen73'] = versionPapier(adaptateur56gen73) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen74'] = versionPapier(adaptateur56gen74) as unknown as AdaptateurFeuilleExercices<never>
/** 5e (6h) — « Limites et asymptotes » : nouveaux générateurs 56gen66–56gen70 (chantier E1, 04/12/2026). */
import { adaptateurEvaluationOF as adaptateur56gen66 } from '../entrainement/5e-6h/generateurs56/operationsFonctions/exportEvaluation'
import { adaptateurEvaluationST as adaptateur56gen67 } from '../entrainement/5e-6h/generateurs56/suitesTableaux/exportEvaluation'
import { adaptateurEvaluationED as adaptateur56gen68 } from '../entrainement/5e-6h/generateurs56/epsilonDelta/exportEvaluation'
import { adaptateurEvaluationSW as adaptateur56gen69 } from '../entrainement/5e-6h/generateurs56/sandwich/exportEvaluation'
import { adaptateurEvaluationOR as adaptateur56gen70 } from '../entrainement/5e-6h/generateurs56/operationsRbarre/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen66'] = versionPapier(adaptateur56gen66) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen67'] = versionPapier(adaptateur56gen67) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen68'] = versionPapier(adaptateur56gen68) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen69'] = versionPapier(adaptateur56gen69) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen70'] = versionPapier(adaptateur56gen70) as unknown as AdaptateurFeuilleExercices<never>
/** 5e (6h) — « Continuité » : nouveaux générateurs 56gen75–56gen80 (chantier GÉNÉRATEURS, 06/12/2026). Le quiz 56gen81
 * n'a pas d'adaptateur : ses vrai/faux viennent de `lib/banquesVraiFaux.ts`. */
import { adaptateurEvaluationContinuite as adaptateur56gen75 } from '../entrainement/5e-6h/generateurs56/continuiteEnUnReel/exportEvaluation'
import { adaptateurEvaluationParametre as adaptateur56gen76 } from '../entrainement/5e-6h/generateurs56/parametreContinuite/exportEvaluation'
import { adaptateurEvaluationPartieEntiere as adaptateur56gen77 } from '../entrainement/5e-6h/generateurs56/partieEntiere/exportEvaluation'
import { adaptateurEvaluationTVI as adaptateur56gen78 } from '../entrainement/5e-6h/generateurs56/valeursIntermediaires/exportEvaluation'
import { adaptateurEvaluationDicho as adaptateur56gen79 } from '../entrainement/5e-6h/generateurs56/dichotomie/exportEvaluation'
import { adaptateurEvaluationDC as adaptateur56gen80 } from '../entrainement/5e-6h/generateurs56/deltaContinuite/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen75'] = versionPapier(adaptateur56gen75) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen76'] = versionPapier(adaptateur56gen76) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen77'] = versionPapier(adaptateur56gen77) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen78'] = versionPapier(adaptateur56gen78) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen79'] = versionPapier(adaptateur56gen79) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen80'] = versionPapier(adaptateur56gen80) as unknown as AdaptateurFeuilleExercices<never>

// 5e (6h) — « Dérivées et applications » : adaptateurs 56gen82–56gen100 (copies, chantiers D1, D2 ; le quiz 56gen101 n'a
// pas d'adaptateur : ses vrai/faux viennent de `lib/banquesVraiFaux.ts`) puis 56gen102–56gen108 (nouveaux, chantiers E1, E2).
/** 5e (6h) — « Dérivées et applications », copies enrichies 56gen82–56gen91 (chantier D1, 07/12/2026) : adaptateurs COPIÉS
 * dans `5e-6h/generateurs56/`. */
import { adaptateurEvaluationDefinitionDerivee as adaptateur56gen82 } from '../entrainement/5e-6h/generateurs56/definitionDerivee/exportEvaluation'
import { adaptateurEvaluationTangentes as adaptateur56gen83 } from '../entrainement/5e-6h/generateurs56/tangentes/exportEvaluation'
import { adaptateurEvaluationLectureTangente as adaptateur56gen84 } from '../entrainement/5e-6h/generateurs56/lectureTangente/exportEvaluation'
import { adaptateurEvaluationFonctionDerivee as adaptateur56gen85 } from '../entrainement/5e-6h/generateurs56/fonctionDerivee/exportEvaluation'
import { adaptateurEvaluationDerivabilite as adaptateur56gen86 } from '../entrainement/5e-6h/generateurs56/derivabilite/exportEvaluation'
import { adaptateurEvaluationEtudeLocale as adaptateur56gen87 } from '../entrainement/5e-6h/generateurs56/etudeLocale/exportEvaluation'
import { adaptateurEvaluationExtremaBornes as adaptateur56gen88 } from '../entrainement/5e-6h/generateurs56/extremaBornes/exportEvaluation'
import { adaptateurEvaluationAssociation as adaptateur56gen89 } from '../entrainement/5e-6h/generateurs56/association/exportEvaluation'
import { adaptateurEvaluationLectureGraphiqueDerivees as adaptateur56gen90 } from '../entrainement/5e-6h/generateurs56/lectureGraphiqueDerivees/exportEvaluation'
import { adaptateurEvaluationGraphiqueDerivee as adaptateur56gen91 } from '../entrainement/5e-6h/generateurs56/graphiqueDerivee/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen82'] = versionPapier(adaptateur56gen82) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen83'] = versionPapier(adaptateur56gen83) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen84'] = versionPapier(adaptateur56gen84) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen85'] = versionPapier(adaptateur56gen85) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen86'] = versionPapier(adaptateur56gen86) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen87'] = versionPapier(adaptateur56gen87) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen88'] = versionPapier(adaptateur56gen88) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen89'] = versionPapier(adaptateur56gen89) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen90'] = versionPapier(adaptateur56gen90) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen91'] = versionPapier(adaptateur56gen91) as unknown as AdaptateurFeuilleExercices<never>
/** 5e (6h) — « Dérivées et applications » : copies enrichies 56gen92–56gen100 (chantier D2, 07/12/2026). */
import { adaptateurEvaluationEtudierFonction as adaptateur56gen92 } from '../entrainement/5e-6h/generateurs56/etudierFonction/exportEvaluation'
import { adaptateurEvaluationFonctionConditions as adaptateur56gen93 } from '../entrainement/5e-6h/generateurs56/fonctionConditions/exportEvaluation'
import { adaptateurEvaluationDetectiveDerivees as adaptateur56gen94 } from '../entrainement/5e-6h/generateurs56/detectiveDerivees/exportEvaluation'
import { adaptateurEvaluationApproximationAffine as adaptateur56gen95 } from '../entrainement/5e-6h/generateurs56/approximationAffine/exportEvaluation'
import { adaptateurEvaluationOptimisationGeometrique as adaptateur56gen96 } from '../entrainement/5e-6h/generateurs56/optimisationGeometrique/exportEvaluation'
import { adaptateurEvaluationOptimisationDistance as adaptateur56gen97 } from '../entrainement/5e-6h/generateurs56/optimisationDistance/exportEvaluation'
import { adaptateurEvaluationContexteEconomique as adaptateur56gen98 } from '../entrainement/5e-6h/generateurs56/contexteEconomique/exportEvaluation'
import { adaptateurEvaluationTauxInstantane as adaptateur56gen99 } from '../entrainement/5e-6h/generateurs56/tauxInstantane/exportEvaluation'
import { adaptateurEvaluationVitessePosition as adaptateur56gen100 } from '../entrainement/5e-6h/generateurs56/vitessePosition/exportEvaluation'

EVALUATION_ADAPTER_REGISTRY_56['56gen92'] = versionPapier(adaptateur56gen92) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen93'] = versionPapier(adaptateur56gen93) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen94'] = versionPapier(adaptateur56gen94) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen95'] = versionPapier(adaptateur56gen95) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen96'] = versionPapier(adaptateur56gen96) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen97'] = versionPapier(adaptateur56gen97) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen98'] = versionPapier(adaptateur56gen98) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen99'] = versionPapier(adaptateur56gen99) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen100'] = versionPapier(adaptateur56gen100) as unknown as AdaptateurFeuilleExercices<never>
/** Nouveaux 56gen102–56gen105 (chantier E1, 07/12/2026). */
import { adaptateurEvaluationPuissances as adaptateur56gen102 } from '../entrainement/5e-6h/generateurs56/puissancesRationnelles/exportEvaluation'
import { adaptateurEvaluationComposee as adaptateur56gen103 } from '../entrainement/5e-6h/generateurs56/deriveeComposee56/exportEvaluation'
import { adaptateurEvaluationLagrange as adaptateur56gen104 } from '../entrainement/5e-6h/generateurs56/lagrangeRolle/exportEvaluation'
import { adaptateurEvaluationPoints as adaptateur56gen105 } from '../entrainement/5e-6h/generateurs56/pointsCritiques/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen102'] = versionPapier(adaptateur56gen102) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen103'] = versionPapier(adaptateur56gen103) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen104'] = versionPapier(adaptateur56gen104) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen105'] = versionPapier(adaptateur56gen105) as unknown as AdaptateurFeuilleExercices<never>
/** Nouveaux 56gen106–56gen108 (chantier E2, 07/12/2026). */
import { adaptateurEvaluationHospital as adaptateur56gen106 } from '../entrainement/5e-6h/generateurs56/regleHospital/exportEvaluation'
import { adaptateurEvaluationNewton as adaptateur56gen107 } from '../entrainement/5e-6h/generateurs56/newtonRaphson/exportEvaluation'
import { adaptateurEvaluationTL as adaptateur56gen108 } from '../entrainement/5e-6h/generateurs56/tauxLies/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen106'] = versionPapier(adaptateur56gen106) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen107'] = versionPapier(adaptateur56gen107) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen108'] = versionPapier(adaptateur56gen108) as unknown as AdaptateurFeuilleExercices<never>

// 5e (6h) — « Statistique à deux variables » : adaptateurs 56gen109–56gen117, COPIES des adaptateurs de la 5e (4h) dans
// `5e-6h/generateurs56/` (08/12/2026 ; le quiz 56gen118 n'a pas d'adaptateur : ses vrai/faux viennent de `lib/banquesVraiFaux.ts`).
import { adaptateurEvaluationPointMoyen as adaptateur56gen109 } from '../entrainement/5e-6h/generateurs56/pointMoyenStat/exportEvaluation'
import { adaptateurEvaluationLireNuage as adaptateur56gen110 } from '../entrainement/5e-6h/generateurs56/lireNuage/exportEvaluation'
import { adaptateurEvaluationDroiteMayer as adaptateur56gen111 } from '../entrainement/5e-6h/generateurs56/droiteMayer/exportEvaluation'
import { adaptateurEvaluationMoindresCarres as adaptateur56gen112 } from '../entrainement/5e-6h/generateurs56/moindresCarres/exportEvaluation'
import { adaptateurEvaluationMeilleurAjustement as adaptateur56gen113 } from '../entrainement/5e-6h/generateurs56/meilleurAjustement/exportEvaluation'
import { adaptateurEvaluationCorrelation as adaptateur56gen114 } from '../entrainement/5e-6h/generateurs56/covarianceCorrelation/exportEvaluation'
import { adaptateurEvaluationModeliserPrevoir as adaptateur56gen115 } from '../entrainement/5e-6h/generateurs56/modeliserPrevoir/exportEvaluation'
import { adaptateurEvaluationCorrelationCausalite as adaptateur56gen116 } from '../entrainement/5e-6h/generateurs56/correlationCausalite/exportEvaluation'
import { adaptateurEvaluationDetectiveStatDeuxVariables as adaptateur56gen117 } from '../entrainement/5e-6h/generateurs56/detectiveStatistique/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen109'] = versionPapier(adaptateur56gen109) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen110'] = versionPapier(adaptateur56gen110) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen111'] = versionPapier(adaptateur56gen111) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen112'] = versionPapier(adaptateur56gen112) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen113'] = versionPapier(adaptateur56gen113) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen114'] = versionPapier(adaptateur56gen114) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen115'] = versionPapier(adaptateur56gen115) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen116'] = versionPapier(adaptateur56gen116) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen117'] = versionPapier(adaptateur56gen117) as unknown as AdaptateurFeuilleExercices<never>
// 5e (6h) — « Équations et inéquations trigonométriques » (08/12/2026) : adaptateurs 56gen119–56gen121, COPIES de ceux de 5gen10,
// 5gen55 et 5gen11 dans `5e-6h/generateurs56/` ; 56gen122–56gen125, nouveaux (socle d'écrans, `commun56/adaptateurEcrans56.ts`).
import { adaptateurEvaluationEquationTrig as adaptateur56gen119 } from '../entrainement/5e-6h/generateurs56/equationsTrigonometriques/exportEvaluation'
import { adaptateurEvaluationInequationTrigo as adaptateur56gen120 } from '../entrainement/5e-6h/generateurs56/inequationsTrigo/exportEvaluation'
import { adaptateurEvaluationExtremumsSinusoide as adaptateur56gen121 } from '../entrainement/5e-6h/generateurs56/extremumsSinusoide/exportEvaluation'
import { adaptateurEvaluationFormulesTrigo as adaptateur56gen122 } from '../entrainement/5e-6h/generateurs56/formulesTrigo/exportEvaluation'
import { adaptateurEvaluationEquationsFormules as adaptateur56gen123 } from '../entrainement/5e-6h/generateurs56/equationsFormules/exportEvaluation'
import { adaptateurEvaluationACosBSin as adaptateur56gen124 } from '../entrainement/5e-6h/generateurs56/aCosBSin/exportEvaluation'
import { adaptateurEvaluationInequationsCercle as adaptateur56gen125 } from '../entrainement/5e-6h/generateurs56/inequationsCercle/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen119'] = versionPapier(adaptateur56gen119) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen120'] = versionPapier(adaptateur56gen120) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen121'] = versionPapier(adaptateur56gen121) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen122'] = versionPapier(adaptateur56gen122) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen123'] = versionPapier(adaptateur56gen123) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen124'] = versionPapier(adaptateur56gen124) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen125'] = versionPapier(adaptateur56gen125) as unknown as AdaptateurFeuilleExercices<never>
// 5e (6h) — « Orthogonalité dans l'espace » (13/12/2026) : nouveaux 56gen126–56gen129 (socle d'écrans, `commun56/adaptateurEcrans56.ts`,
// figure du solide en `enteteHtml`) ; le quiz 56gen130 passe par `QUIZ_THEMES_EVALUATION_PILOTE` (evaluationPayload.ts).
import { adaptateurEvaluationPositionsDroites as adaptateur56gen126 } from '../entrainement/5e-6h/generateurs56/positionsDroitesEspace/exportEvaluation'
import { adaptateurEvaluationDroitePlan as adaptateur56gen127 } from '../entrainement/5e-6h/generateurs56/droitePerpendiculairePlan/exportEvaluation'
import { adaptateurEvaluationPlansPerpendiculaires as adaptateur56gen128 } from '../entrainement/5e-6h/generateurs56/plansPerpendiculaires/exportEvaluation'
import { adaptateurEvaluationDistancesCube as adaptateur56gen129 } from '../entrainement/5e-6h/generateurs56/distancesCube/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen126'] = versionPapier(adaptateur56gen126) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen127'] = versionPapier(adaptateur56gen127) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen128'] = versionPapier(adaptateur56gen128) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen129'] = versionPapier(adaptateur56gen129) as unknown as AdaptateurFeuilleExercices<never>
// 5e (6h) — « Géométrie vectorielle du plan et de l'espace » (13/12/2026) : 56gen131–142, calcul vectoriel dans l'espace
// (GÉNÉRATEURS A ; socle d'écrans, étapes en données `communVectorielle/etapes.ts`, `commun56/adaptateurEcrans56.ts`).
import { adaptateurEvaluationCoordonneesEspace as adaptateur56gen131 } from '../entrainement/5e-6h/generateurs56/coordonneesEspace/exportEvaluation'
import { adaptateurEvaluationPointRelation as adaptateur56gen132 } from '../entrainement/5e-6h/generateurs56/pointRelation/exportEvaluation'
import { adaptateurEvaluationCombinaisonVecteurs3D as adaptateur56gen133 } from '../entrainement/5e-6h/generateurs56/combinaisonVecteurs3D/exportEvaluation'
import { adaptateurEvaluationSommeSolide as adaptateur56gen134 } from '../entrainement/5e-6h/generateurs56/sommeSolide/exportEvaluation'
import { adaptateurEvaluationPointCube as adaptateur56gen135 } from '../entrainement/5e-6h/generateurs56/pointCube/exportEvaluation'
import { adaptateurEvaluationColinearite3D as adaptateur56gen136 } from '../entrainement/5e-6h/generateurs56/colinearite3D/exportEvaluation'
import { adaptateurEvaluationCoplanarite as adaptateur56gen137 } from '../entrainement/5e-6h/generateurs56/coplanarite/exportEvaluation'
import { adaptateurEvaluationNormeDistance3D as adaptateur56gen138 } from '../entrainement/5e-6h/generateurs56/normeDistance3D/exportEvaluation'
import { adaptateurEvaluationMilieuGravite as adaptateur56gen139 } from '../entrainement/5e-6h/generateurs56/milieuGravite/exportEvaluation'
import { adaptateurEvaluationDecompositionCube as adaptateur56gen140 } from '../entrainement/5e-6h/generateurs56/decompositionCube/exportEvaluation'
import { adaptateurEvaluationParallelogrammeEspace as adaptateur56gen141 } from '../entrainement/5e-6h/generateurs56/parallelogrammeEspace/exportEvaluation'
import { adaptateurEvaluationPositionsAvions as adaptateur56gen142 } from '../entrainement/5e-6h/generateurs56/positionsAvions/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen131'] = versionPapier(adaptateur56gen131) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen132'] = versionPapier(adaptateur56gen132) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen133'] = versionPapier(adaptateur56gen133) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen134'] = versionPapier(adaptateur56gen134) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen135'] = versionPapier(adaptateur56gen135) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen136'] = versionPapier(adaptateur56gen136) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen137'] = versionPapier(adaptateur56gen137) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen138'] = versionPapier(adaptateur56gen138) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen139'] = versionPapier(adaptateur56gen139) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen140'] = versionPapier(adaptateur56gen140) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen141'] = versionPapier(adaptateur56gen141) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen142'] = versionPapier(adaptateur56gen142) as unknown as AdaptateurFeuilleExercices<never>
// 5e (6h) — « Géométrie vectorielle du plan et de l'espace » (13/12/2026) : 56gen143–56gen151 (chantier GÉNÉRATEURS B, socle
// d'écrans, `commun56/adaptateurEcrans56.ts`) ; le quiz 56gen152 passe par `QUIZ_THEMES_EVALUATION_PILOTE` (evaluationPayload.ts).
import { adaptateurEvaluationPsDefinition as adaptateur56gen143 } from '../entrainement/5e-6h/generateurs56/psDefinition/exportEvaluation'
import { adaptateurEvaluationPsProjection as adaptateur56gen144 } from '../entrainement/5e-6h/generateurs56/psProjection/exportEvaluation'
import { adaptateurEvaluationPsFigures as adaptateur56gen145 } from '../entrainement/5e-6h/generateurs56/psFigures/exportEvaluation'
import { adaptateurEvaluationPsComposantes as adaptateur56gen146 } from '../entrainement/5e-6h/generateurs56/psComposantes/exportEvaluation'
import { adaptateurEvaluationAngleVecteurs as adaptateur56gen147 } from '../entrainement/5e-6h/generateurs56/angleVecteurs/exportEvaluation'
import { adaptateurEvaluationOrthogonaliteParametres as adaptateur56gen148 } from '../entrainement/5e-6h/generateurs56/orthogonaliteParametres/exportEvaluation'
import { adaptateurEvaluationAlKashi as adaptateur56gen149 } from '../entrainement/5e-6h/generateurs56/alKashi/exportEvaluation'
import { adaptateurEvaluationTravailForce as adaptateur56gen150 } from '../entrainement/5e-6h/generateurs56/travailForce/exportEvaluation'
import { adaptateurEvaluationEquilibreEspace as adaptateur56gen151 } from '../entrainement/5e-6h/generateurs56/equilibreForcesEspace/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen143'] = versionPapier(adaptateur56gen143) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen144'] = versionPapier(adaptateur56gen144) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen145'] = versionPapier(adaptateur56gen145) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen146'] = versionPapier(adaptateur56gen146) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen147'] = versionPapier(adaptateur56gen147) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen148'] = versionPapier(adaptateur56gen148) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen149'] = versionPapier(adaptateur56gen149) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen150'] = versionPapier(adaptateur56gen150) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen151'] = versionPapier(adaptateur56gen151) as unknown as AdaptateurFeuilleExercices<never>
// 5e (6h) — « Géométrie analytique de l'espace » (14/12/2026) : 56gen153–164, droites et plans de l'espace (GÉNÉRATEURS A ;
// socle d'écrans, étapes en données `communAnalytique/etapes.ts`, `commun56/adaptateurEcrans56.ts`).
import { adaptateurEvaluationEquationsDroite3D as adaptateur56gen153 } from '../entrainement/5e-6h/generateurs56/equationsDroite3D/exportEvaluation'
import { adaptateurEvaluationDroiteDeuxPlans as adaptateur56gen154 } from '../entrainement/5e-6h/generateurs56/droiteDeuxPlans/exportEvaluation'
import { adaptateurEvaluationEquationsPlan as adaptateur56gen155 } from '../entrainement/5e-6h/generateurs56/equationsPlan/exportEvaluation'
import { adaptateurEvaluationPlanVecteurNormal as adaptateur56gen156 } from '../entrainement/5e-6h/generateurs56/planVecteurNormal/exportEvaluation'
import { adaptateurEvaluationEnsemblesParticuliers as adaptateur56gen157 } from '../entrainement/5e-6h/generateurs56/ensemblesParticuliers/exportEvaluation'
import { adaptateurEvaluationTracesPlan as adaptateur56gen158 } from '../entrainement/5e-6h/generateurs56/tracesPlan/exportEvaluation'
import { adaptateurEvaluationDeuxPlans as adaptateur56gen159 } from '../entrainement/5e-6h/generateurs56/deuxPlans/exportEvaluation'
import { adaptateurEvaluationDroitePlan as adaptateur56gen160 } from '../entrainement/5e-6h/generateurs56/droitePlan/exportEvaluation'
import { adaptateurEvaluationDeuxDroites3D as adaptateur56gen161 } from '../entrainement/5e-6h/generateurs56/deuxDroites3D/exportEvaluation'
import { adaptateurEvaluationDistancePointPlan as adaptateur56gen162 } from '../entrainement/5e-6h/generateurs56/distancePointPlan/exportEvaluation'
import { adaptateurEvaluationDistancePointDroite as adaptateur56gen163 } from '../entrainement/5e-6h/generateurs56/distancePointDroite/exportEvaluation'
import { adaptateurEvaluationPerpendiculaireCommune as adaptateur56gen164 } from '../entrainement/5e-6h/generateurs56/perpendiculaireCommune/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen153'] = versionPapier(adaptateur56gen153) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen154'] = versionPapier(adaptateur56gen154) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen155'] = versionPapier(adaptateur56gen155) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen156'] = versionPapier(adaptateur56gen156) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen157'] = versionPapier(adaptateur56gen157) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen158'] = versionPapier(adaptateur56gen158) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen159'] = versionPapier(adaptateur56gen159) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen160'] = versionPapier(adaptateur56gen160) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen161'] = versionPapier(adaptateur56gen161) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen162'] = versionPapier(adaptateur56gen162) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen163'] = versionPapier(adaptateur56gen163) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen164'] = versionPapier(adaptateur56gen164) as unknown as AdaptateurFeuilleExercices<never>

// --- 56gen177–180 : « Détective d'erreurs » (chantier DÉTECTIVES, 14/12/2026) — socle `communDetective56`, groupe à verdict
// `groupe_erreur`, niveau et durée constants (`sansCharge`). ---
import { adaptateurEvaluationDetectiveContinuite as adaptateur56gen177 } from '../entrainement/5e-6h/generateurs56/detectiveContinuite/exportEvaluation'
import { adaptateurEvaluationDetectiveEquationsTrigo as adaptateur56gen178 } from '../entrainement/5e-6h/generateurs56/detectiveEquationsTrigo/exportEvaluation'
import { adaptateurEvaluationDetectiveOrthogonalite as adaptateur56gen179 } from '../entrainement/5e-6h/generateurs56/detectiveOrthogonalite/exportEvaluation'
import { adaptateurEvaluationDetectiveVectorielle as adaptateur56gen180 } from '../entrainement/5e-6h/generateurs56/detectiveVectorielle/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen177'] = versionPapier(adaptateur56gen177) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen178'] = versionPapier(adaptateur56gen178) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen179'] = versionPapier(adaptateur56gen179) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen180'] = versionPapier(adaptateur56gen180) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 56gen177–180 ---

// --- 5e (6h) — « Géométrie analytique de l'espace » (14/12/2026) : 56gen165–56gen175 (chantier GÉNÉRATEURS B, socle d'écrans,
// `commun56/adaptateurEcrans56.ts`) ; le quiz 56gen176 passe par `QUIZ_THEMES_EVALUATION_PILOTE` (evaluationPayload.ts). ---
import { adaptateurEvaluationLectureMatrice as adaptateur56gen165 } from '../entrainement/5e-6h/generateurs56/lectureMatrice/exportEvaluation'
import { adaptateurEvaluationDeterminantCalcul as adaptateur56gen166 } from '../entrainement/5e-6h/generateurs56/determinantCalcul/exportEvaluation'
import { adaptateurEvaluationCofacteurs as adaptateur56gen167 } from '../entrainement/5e-6h/generateurs56/cofacteurs/exportEvaluation'
import { adaptateurEvaluationProprietesDeterminants as adaptateur56gen168 } from '../entrainement/5e-6h/generateurs56/proprietesDeterminants/exportEvaluation'
import { adaptateurEvaluationPlanDeterminant as adaptateur56gen169 } from '../entrainement/5e-6h/generateurs56/planDeterminant/exportEvaluation'
import { adaptateurEvaluationGauss as adaptateur56gen170 } from '../entrainement/5e-6h/generateurs56/gaussLignes/exportEvaluation'
import { adaptateurEvaluationCramer as adaptateur56gen171 } from '../entrainement/5e-6h/generateurs56/regleCramer/exportEvaluation'
import { adaptateurEvaluationSolutionUnique as adaptateur56gen172 } from '../entrainement/5e-6h/generateurs56/solutionUnique/exportEvaluation'
import { adaptateurEvaluationInterpretation as adaptateur56gen173 } from '../entrainement/5e-6h/generateurs56/interpretationSystemes/exportEvaluation'
import { adaptateurEvaluationDiscussion as adaptateur56gen174 } from '../entrainement/5e-6h/generateurs56/discussionSystemes/exportEvaluation'
import { adaptateurEvaluationDetectiveAnalytique as adaptateur56gen175 } from '../entrainement/5e-6h/generateurs56/detectiveAnalytique/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_56['56gen165'] = versionPapier(adaptateur56gen165) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen166'] = versionPapier(adaptateur56gen166) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen167'] = versionPapier(adaptateur56gen167) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen168'] = versionPapier(adaptateur56gen168) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen169'] = versionPapier(adaptateur56gen169) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen170'] = versionPapier(adaptateur56gen170) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen171'] = versionPapier(adaptateur56gen171) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen172'] = versionPapier(adaptateur56gen172) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen173'] = versionPapier(adaptateur56gen173) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen174'] = versionPapier(adaptateur56gen174) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_56['56gen175'] = versionPapier(adaptateur56gen175) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 56gen165–176 ---

// --- 6e (4h), « Fonctions exponentielles et logarithmes » (14/12/2026) : 64gen1–8, copies séparées de générateurs de la 6e (6h)
// réduites aux familles du manuel 4h (GÉNÉRATEURS A). Rangés avec la 6e (6h) : même `versionPapier`, mêmes tournures d'écran.
import { adaptateurEvaluationGrapheReciproque as adaptateur64gen1 } from '../entrainement/6e-4h/generateurs64/grapheReciproque/exportEvaluation'
import { adaptateurEvaluationPuissancesSansCalculatrice as adaptateur64gen2 } from '../entrainement/6e-4h/generateurs64/puissancesSansCalculatrice/exportEvaluation'
import { adaptateurEvaluationLireCourbeExpo as adaptateur64gen3 } from '../entrainement/6e-4h/generateurs64/lireCourbeExponentielle/exportEvaluation'
import { adaptateurEvaluationProprietesLogarithme as adaptateur64gen4 } from '../entrainement/6e-4h/generateurs64/proprietesLogarithme/exportEvaluation'
import { adaptateurEvaluationEquationsExpLog as adaptateur64gen5 } from '../entrainement/6e-4h/generateurs64/equationsExpLog/exportEvaluation'
import { adaptateurEvaluationInequations64 as adaptateur64gen6 } from '../entrainement/6e-4h/generateurs64/inequations/exportEvaluation'
import { adaptateurEvaluationDomaineDeriveeExponentielles as adaptateur64gen7 } from '../entrainement/6e-4h/generateurs64/domaineDeriveeExponentielles/exportEvaluation'
import { adaptateurEvaluationDomaineDeriveeLogarithme as adaptateur64gen8 } from '../entrainement/6e-4h/generateurs64/domaineDeriveeLogarithme/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_6E['64gen1'] = versionPapier(adaptateur64gen1) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen2'] = versionPapier(adaptateur64gen2) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen3'] = versionPapier(adaptateur64gen3) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen4'] = versionPapier(adaptateur64gen4) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen5'] = versionPapier(adaptateur64gen5) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen6'] = versionPapier(adaptateur64gen6) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen7'] = versionPapier(adaptateur64gen7) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen8'] = versionPapier(adaptateur64gen8) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen1–8 ---

// --- 64gen16–21 : 6e (4h), « Intégrales et primitives » (chantier GÉNÉRATEURS A, 14/12/2026) — copies séparées de 6gen23,
// 6gen24, 6gen78, 6gen25, 6gen77, 6gen84 (`6e-4h/generateurs64/…`), même `versionPapier`, comme 64gen1–8. ---
import { adaptateurEvaluationCalculPrimitives as adaptateur64gen16 } from '../entrainement/6e-4h/generateurs64/calculPrimitives/exportEvaluation'
import { adaptateurEvaluationQuellePrimitive as adaptateur64gen17 } from '../entrainement/6e-4h/generateurs64/quellePrimitive/exportEvaluation'
import { adaptateurEvaluationFonctionAire as adaptateur64gen18 } from '../entrainement/6e-4h/generateurs64/fonctionAire/exportEvaluation'
import { adaptateurEvaluationIntegralesDefinies as adaptateur64gen19 } from '../entrainement/6e-4h/generateurs64/integralesDefinies/exportEvaluation'
import { adaptateurEvaluationIntegraleGraphique as adaptateur64gen20 } from '../entrainement/6e-4h/generateurs64/integraleGraphique/exportEvaluation'
import { adaptateurEvaluationDetectiveIntegrales as adaptateur64gen21 } from '../entrainement/6e-4h/generateurs64/detectiveIntegrales/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_6E['64gen16'] = versionPapier(adaptateur64gen16) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen17'] = versionPapier(adaptateur64gen17) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen18'] = versionPapier(adaptateur64gen18) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen19'] = versionPapier(adaptateur64gen19) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen20'] = versionPapier(adaptateur64gen20) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen21'] = versionPapier(adaptateur64gen21) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen16–21 ---

// --- 64gen28–34 : 6e (4h), « Calcul vectoriel dans l'espace » (chantier GÉNÉRATEURS A, 14/12/2026) — copies séparées de
// 56gen131, 56gen134, 56gen135, 56gen141, 56gen132, 56gen133, 56gen139 (`6e-4h/generateurs64/…`, socle `adaptateurEcrans56`
// importé), même `versionPapier`, comme 64gen16–21. ---
import { adaptateurEvaluationCoordonneesEspace64 as adaptateur64gen28 } from '../entrainement/6e-4h/generateurs64/coordonneesEspace/exportEvaluation'
import { adaptateurEvaluationSommeSolide64 as adaptateur64gen29 } from '../entrainement/6e-4h/generateurs64/sommeSolide/exportEvaluation'
import { adaptateurEvaluationPointCube64 as adaptateur64gen30 } from '../entrainement/6e-4h/generateurs64/pointCube/exportEvaluation'
import { adaptateurEvaluationParallelogrammeEspace64 as adaptateur64gen31 } from '../entrainement/6e-4h/generateurs64/parallelogrammeEspace/exportEvaluation'
import { adaptateurEvaluationPointRelation64 as adaptateur64gen32 } from '../entrainement/6e-4h/generateurs64/pointRelation/exportEvaluation'
import { adaptateurEvaluationCombinaisonVecteurs3D64 as adaptateur64gen33 } from '../entrainement/6e-4h/generateurs64/combinaisonVecteurs3D/exportEvaluation'
import { adaptateurEvaluationMilieuSegment64 as adaptateur64gen34 } from '../entrainement/6e-4h/generateurs64/milieuSegment/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_6E['64gen28'] = versionPapier(adaptateur64gen28) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen29'] = versionPapier(adaptateur64gen29) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen30'] = versionPapier(adaptateur64gen30) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen31'] = versionPapier(adaptateur64gen31) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen32'] = versionPapier(adaptateur64gen32) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen33'] = versionPapier(adaptateur64gen33) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen34'] = versionPapier(adaptateur64gen34) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen28–34 ---

// --- 64gen43–48 : 6e (4h), « Géométrie analytique de l'espace » (chantier GÉNÉRATEURS A, 14/12/2026) — copies séparées de
// 56gen153–158 (`6e-4h/generateurs64/…`, socle `adaptateurEcrans56` importé ; textes des briques partagées réécrits avec les
// paramètres r, s, k du manuel par `commun64/parametresManuel64.ts`), même `versionPapier`, comme 64gen28–34. ---
import { adaptateurEvaluationEquationsDroite64 as adaptateur64gen43 } from '../entrainement/6e-4h/generateurs64/equationsDroite64/exportEvaluation'
import { adaptateurEvaluationDroiteDeuxPlans64 as adaptateur64gen44 } from '../entrainement/6e-4h/generateurs64/droiteDeuxPlans64/exportEvaluation'
import { adaptateurEvaluationEquationsPlan64 as adaptateur64gen45 } from '../entrainement/6e-4h/generateurs64/equationsPlan64/exportEvaluation'
import { adaptateurEvaluationPlanVecteurNormal64 as adaptateur64gen46 } from '../entrainement/6e-4h/generateurs64/planVecteurNormal64/exportEvaluation'
import { adaptateurEvaluationPlansDroitesParticuliers64 as adaptateur64gen47 } from '../entrainement/6e-4h/generateurs64/plansDroitesParticuliers64/exportEvaluation'
import { adaptateurEvaluationTracesPlan64 as adaptateur64gen48 } from '../entrainement/6e-4h/generateurs64/tracesPlan64/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_6E['64gen43'] = versionPapier(adaptateur64gen43) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen44'] = versionPapier(adaptateur64gen44) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen45'] = versionPapier(adaptateur64gen45) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen46'] = versionPapier(adaptateur64gen46) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen47'] = versionPapier(adaptateur64gen47) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen48'] = versionPapier(adaptateur64gen48) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen43–48 ---
// --- 64gen57–62 : 6e (4h), « Probabilité » (chantier GÉNÉRATEURS A, 14/12/2026) — copies séparées de générateurs 6e (6h),
// adaptateurs copiés (`6e-4h/generateurs64/…64/exportEvaluation.ts`), même `versionPapier`. ---
import { adaptateurEvaluationProbabilitesEnsembles as adaptateur64gen57 } from '../entrainement/6e-4h/generateurs64/probabilitesEnsembles64/exportEvaluation'
import { adaptateurEvaluationFrequenceProbabilite as adaptateur64gen58 } from '../entrainement/6e-4h/generateurs64/frequenceProbabilite64/exportEvaluation'
import { adaptateurEvaluationArbreTableauEffectifs as adaptateur64gen59 } from '../entrainement/6e-4h/generateurs64/arbreTableauEffectifs64/exportEvaluation'
import { adaptateurEvaluation160 as adaptateur64gen60 } from '../entrainement/6e-4h/generateurs64/independantsIncompatibles64/exportEvaluation'
import { adaptateurEvaluationTiragesArbres as adaptateur64gen61 } from '../entrainement/6e-4h/generateurs64/tiragesArbres64/exportEvaluation'
import { adaptateurEvaluationProbaGeo as adaptateur64gen62 } from '../entrainement/6e-4h/generateurs64/probabilitesGeometriques64/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_6E['64gen57'] = versionPapier(adaptateur64gen57) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen58'] = versionPapier(adaptateur64gen58) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen59'] = versionPapier(adaptateur64gen59) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen60'] = versionPapier(adaptateur64gen60) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen61'] = versionPapier(adaptateur64gen61) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen62'] = versionPapier(adaptateur64gen62) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen57–62 ---

// --- 64gen9–16 : 6e (4h), « Fonctions exponentielles et logarithmes » (chantier GÉNÉRATEURS B, 14/12/2026) — copies
// séparées de générateurs 6e (6h), adaptateurs copiés (`6e-4h/generateurs64/…`), même `versionPapier` ; 64gen10 et 64gen14
// réunissent deux générateurs (`commun64/adaptateurMixte64.ts`) ; le quiz 64gen15 passe par `QUIZ_THEMES_EVALUATION_PILOTE`. ---
import { adaptateurEvaluationLimitesExponentielles64 as adaptateur64gen9 } from '../entrainement/6e-4h/generateurs64/limitesHospital/generateurs6e/limitesExponentielles/exportEvaluation'
import { adaptateur64gen10 } from '../entrainement/6e-4h/generateurs64/graphiqueDerivee/exportEvaluation64'
import { adaptateurEvaluationExponentiellesProblemes64 as adaptateur64gen11 } from '../entrainement/6e-4h/generateurs64/problemesCroissance/generateurs6e/exponentiellesProblemes/exportEvaluation'
import { adaptateurEvaluationEchellesLogarithmiques64 as adaptateur64gen12 } from '../entrainement/6e-4h/generateurs64/echellesLogarithmiques/generateurs6e/echellesLogarithmiques/exportEvaluation'
import { adaptateurEvaluationLinearisationDonnees64 as adaptateur64gen13 } from '../entrainement/6e-4h/generateurs64/linearisationDonnees/generateurs6e/linearisationDonnees/exportEvaluation'
import { adaptateur64gen14 } from '../entrainement/6e-4h/generateurs64/detectiveExpLog/exportEvaluation64'
export const EVALUATION_ADAPTER_REGISTRY_64: Record<string, AdaptateurFeuilleExercices<never>> = {
  '64gen9': versionPapier(adaptateur64gen9) as unknown as AdaptateurFeuilleExercices<never>,
  '64gen10': versionPapier(adaptateur64gen10) as unknown as AdaptateurFeuilleExercices<never>,
  '64gen11': versionPapier(adaptateur64gen11) as unknown as AdaptateurFeuilleExercices<never>,
  '64gen12': versionPapier(adaptateur64gen12) as unknown as AdaptateurFeuilleExercices<never>,
  '64gen13': versionPapier(adaptateur64gen13) as unknown as AdaptateurFeuilleExercices<never>,
  '64gen14': versionPapier(adaptateur64gen14) as unknown as AdaptateurFeuilleExercices<never>,
}
// --- fin 64gen9–16 ---

// --- 64gen22–27 : 6e (4h), « Intégrales et primitives » (chantier GÉNÉRATEURS B, 14/12/2026) — copies séparées de générateurs
// 6e (6h), adaptateurs copiés (`6e-4h/generateurs64/…`), même `versionPapier` ; le quiz 64gen27 passe par
// `QUIZ_THEMES_EVALUATION_PILOTE` ; 64gen23 non utilisé. ---
import { adaptateurEvaluationCalculAires64 as adaptateur64gen22 } from '../entrainement/6e-4h/generateurs64/calculAires/generateurs6e/calculAires/exportEvaluation'
import { adaptateurEvaluationVolumesRevolution64 as adaptateur64gen24 } from '../entrainement/6e-4h/generateurs64/volumesRevolution/generateurs6e/volumesRevolution/exportEvaluation'
import { adaptateurEvaluationContenanceObjets64 as adaptateur64gen25 } from '../entrainement/6e-4h/generateurs64/contenanceObjets/generateurs6e/contenanceObjets/exportEvaluation'
import { adaptateurEvaluationIntegralesProblemes64 as adaptateur64gen26 } from '../entrainement/6e-4h/generateurs64/integralesProblemes/generateurs6e/integralesProblemes/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_64['64gen22'] = versionPapier(adaptateur64gen22) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen24'] = versionPapier(adaptateur64gen24) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen25'] = versionPapier(adaptateur64gen25) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen26'] = versionPapier(adaptateur64gen26) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen22–27 ---

// --- 64gen35–42 : 6e (4h), « Calcul vectoriel dans l'espace » (chantier GÉNÉRATEURS B, 14/12/2026) — copies séparées de
// générateurs 5e (6h) (`6e-4h/generateurs64/…`, socle `commun56/adaptateurEcrans56.ts`), même `versionPapier` ; le quiz 64gen42
// passe par `QUIZ_THEMES_EVALUATION_PILOTE`. ---
import { adaptateurEvaluationDecompositionCube64 as adaptateur64gen35 } from '../entrainement/6e-4h/generateurs64/decompositionVecteur64/exportEvaluation'
import { adaptateurEvaluationNormeDistance64 as adaptateur64gen36 } from '../entrainement/6e-4h/generateurs64/normeDistance64/exportEvaluation'
import { adaptateurEvaluationAvionsTour64 as adaptateur64gen37 } from '../entrainement/6e-4h/generateurs64/avionsTour64/exportEvaluation'
import { adaptateurEvaluationColinearite64 as adaptateur64gen38 } from '../entrainement/6e-4h/generateurs64/colinearite64/exportEvaluation'
import { adaptateurEvaluationCoplanarite64 as adaptateur64gen39 } from '../entrainement/6e-4h/generateurs64/coplanarite64/exportEvaluation'
import { adaptateurEvaluationOrthogonaliteParametres64 as adaptateur64gen40 } from '../entrainement/6e-4h/generateurs64/vecteursOrthogonaux64/exportEvaluation'
import { adaptateurEvaluationDetectiveVecteurs64 as adaptateur64gen41 } from '../entrainement/6e-4h/generateurs64/detectiveVecteurs64/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_64['64gen35'] = versionPapier(adaptateur64gen35) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen36'] = versionPapier(adaptateur64gen36) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen37'] = versionPapier(adaptateur64gen37) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen38'] = versionPapier(adaptateur64gen38) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen39'] = versionPapier(adaptateur64gen39) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen40'] = versionPapier(adaptateur64gen40) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen41'] = versionPapier(adaptateur64gen41) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen35–42 ---
// --- 64gen63–69 : 6e (4h), « Probabilité » (chantier GÉNÉRATEURS B, 14/12/2026) — copies séparées de générateurs 6e (6h)
// (`6e-4h/generateurs64/…`), même `versionPapier` ; le quiz 64gen67 passe par `banquesVraiFaux.ts`.
import { adaptateurEvaluationIndependanceBayes as adaptateur64gen63 } from '../entrainement/6e-4h/generateurs64/independanceConditionnelle/generateurs6e/independanceBayes/exportEvaluation'
import { adaptateurEvaluationProbabilitesProblemes as adaptateur64gen64 } from '../entrainement/6e-4h/generateurs64/problemesProbabilite/generateurs6e/probabilitesProblemes/exportEvaluation'
import { adaptateurEvaluationParadoxesProbabilites as adaptateur64gen65 } from '../entrainement/6e-4h/generateurs64/intuitionProbabilite/generateurs6e/paradoxesProbabilites/exportEvaluation'
import { adaptateurEvaluationDetectiveProba as adaptateur64gen66 } from '../entrainement/6e-4h/generateurs64/detectiveProbabilite64/generateurs6e/detectiveProbabilites/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_64['64gen63'] = versionPapier(adaptateur64gen63) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen64'] = versionPapier(adaptateur64gen64) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen65'] = versionPapier(adaptateur64gen65) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen66'] = versionPapier(adaptateur64gen66) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen63–69 ---

// --- 64gen49–56 : 6e (4h), « Géométrie analytique de l'espace » (chantier GÉNÉRATEURS B, 14/12/2026) — copies séparées de
// générateurs 5e (6h) (`6e-4h/generateurs64/…`, socle `commun56/adaptateurEcrans56.ts`), même `versionPapier` ; le quiz 64gen56
// passe par `QUIZ_THEMES_EVALUATION_PILOTE`. ---
import { adaptateurEvaluationDeuxPlans64 as adaptateur64gen49 } from '../entrainement/6e-4h/generateurs64/deuxPlans64/exportEvaluation'
import { adaptateurEvaluationDroitePlan64 as adaptateur64gen50 } from '../entrainement/6e-4h/generateurs64/droitePlan64/exportEvaluation'
import { adaptateurEvaluationDeuxDroites64 as adaptateur64gen51 } from '../entrainement/6e-4h/generateurs64/deuxDroites64/exportEvaluation'
import { adaptateurEvaluationGauss64 as adaptateur64gen52 } from '../entrainement/6e-4h/generateurs64/gauss64/exportEvaluation'
import { adaptateurEvaluationInterpretation64 as adaptateur64gen53 } from '../entrainement/6e-4h/generateurs64/interpretation64/exportEvaluation'
import { adaptateurEvaluationDetectiveAnalytique64 as adaptateur64gen55 } from '../entrainement/6e-4h/generateurs64/detectiveAnalytique64/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_64['64gen49'] = versionPapier(adaptateur64gen49) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen50'] = versionPapier(adaptateur64gen50) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen51'] = versionPapier(adaptateur64gen51) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen52'] = versionPapier(adaptateur64gen52) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen53'] = versionPapier(adaptateur64gen53) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen55'] = versionPapier(adaptateur64gen55) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen49–56 ---

// --- 64gen70–75 : 6e (4h), « Analyse combinatoire » (chantier GÉNÉRATEURS A, 14/12/2026) — copies séparées de générateurs
// 6e (6h), adaptateurs copiés (`6e-4h/generateurs64/…64/exportEvaluation.ts`), même `versionPapier`. ---
import { adaptateurEvaluationDenombrementFondamental as adaptateur64gen70 } from '../entrainement/6e-4h/generateurs64/denombrementFondamental64/exportEvaluation'
import { adaptateurEvaluation100 as adaptateur64gen71 } from '../entrainement/6e-4h/generateurs64/quelleFormule64/exportEvaluation'
import { adaptateurEvaluation101 as adaptateur64gen72 } from '../entrainement/6e-4h/generateurs64/factorielles64/exportEvaluation'
import { adaptateurEvaluation103 as adaptateur64gen73 } from '../entrainement/6e-4h/generateurs64/anagrammesContraintes64/exportEvaluation'
import { adaptateurEvaluationAMU as adaptateur64gen74 } from '../entrainement/6e-4h/generateurs64/auMoinsUnComplement64/exportEvaluation'
import { adaptateurEvaluationDenombrementCombine as adaptateur64gen75 } from '../entrainement/6e-4h/generateurs64/selectionsContraintes64/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_6E['64gen70'] = versionPapier(adaptateur64gen70) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen71'] = versionPapier(adaptateur64gen71) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen72'] = versionPapier(adaptateur64gen72) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen73'] = versionPapier(adaptateur64gen73) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen74'] = versionPapier(adaptateur64gen74) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen75'] = versionPapier(adaptateur64gen75) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen70–75 ---
// --- 64gen76–82 : 6e (4h), « Analyse combinatoire » (chantier GÉNÉRATEURS B, 14/12/2026) — adaptateurs copiés de 6gen46, 6gen47,
// 6gen102, 6gen109 (`6e-4h/generateurs64/…`), même `versionPapier` ; le quiz 64gen80 passe par `QUIZ_THEMES_EVALUATION_PILOTE`. ---
import { adaptateurEvaluationDenombrementCombinatoirePur as adaptateur64gen76 } from '../entrainement/6e-4h/generateurs64/problemesDenombrement64/generateurs6e/denombrementCombinatoirePur/exportEvaluation'
import { adaptateurEvaluationProbabiliteHypergeometrique as adaptateur64gen77 } from '../entrainement/6e-4h/generateurs64/probabilitesDenombrement64/generateurs6e/probabiliteHypergeometrique/exportEvaluation'
import { adaptateurEvaluation102 as adaptateur64gen78 } from '../entrainement/6e-4h/generateurs64/trianglePascal64/generateurs6e/trianglePascal/exportEvaluation'
import { adaptateurEvaluationDetectiveCombi as adaptateur64gen79 } from '../entrainement/6e-4h/generateurs64/detectiveCombinatoire64/generateurs6e/detectiveCombinatoire/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_64['64gen76'] = versionPapier(adaptateur64gen76) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen77'] = versionPapier(adaptateur64gen77) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen78'] = versionPapier(adaptateur64gen78) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen79'] = versionPapier(adaptateur64gen79) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen76–82 ---
// --- 64gen83–89 : 6e (4h), « Variables aléatoires et lois de probabilités » (chantier GÉNÉRATEURS A, 15/12/2026) — copies séparées de
// 6gen49, 6gen110, 6gen50, 6gen112–115, adaptateurs copiés (`6e-4h/generateurs64/…64/exportEvaluation.ts`), même `versionPapier`. ---
import { adaptateurEvaluationVariablesDiscretesEsperance as adaptateur64gen83 } from '../entrainement/6e-4h/generateurs64/variablesDiscretes64/exportEvaluation'
import { adaptateurEvaluation110 as adaptateur64gen84 } from '../entrainement/6e-4h/generateurs64/varianceLoiDiscrete64/exportEvaluation'
import { adaptateurEvaluationLoiBinomiale as adaptateur64gen85 } from '../entrainement/6e-4h/generateurs64/loiBinomiale64/exportEvaluation'
import { adaptateurEvaluation112 as adaptateur64gen86 } from '../entrainement/6e-4h/generateurs64/fonctionRepartition64/exportEvaluation'
import { adaptateurEvaluation113 as adaptateur64gen87 } from '../entrainement/6e-4h/generateurs64/densiteProbabilite64/exportEvaluation'
import { adaptateurEvaluation114 as adaptateur64gen88 } from '../entrainement/6e-4h/generateurs64/discreteOuContinue64/exportEvaluation'
import { adaptateurEvaluation115 as adaptateur64gen89 } from '../entrainement/6e-4h/generateurs64/loiUniformeContinue64/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_6E['64gen83'] = versionPapier(adaptateur64gen83) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen84'] = versionPapier(adaptateur64gen84) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen85'] = versionPapier(adaptateur64gen85) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen86'] = versionPapier(adaptateur64gen86) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen87'] = versionPapier(adaptateur64gen87) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen88'] = versionPapier(adaptateur64gen88) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_6E['64gen89'] = versionPapier(adaptateur64gen89) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen83–89 ---
// --- 64gen90–99 : 6e (4h), « Variables aléatoires et lois de probabilités » (chantier GÉNÉRATEURS B, 15/12/2026) — adaptateurs copiés
// de 6gen51, 6gen116, 6gen117, 6gen120, 6gen118, 6gen53, 6gen122 (`6e-4h/generateurs64/…`), même `versionPapier` ; le quiz 64gen97
// passe par `QUIZ_THEMES_EVALUATION_PILOTE`. ---
import { adaptateurEvaluationLoiNormale as adaptateur64gen90 } from '../entrainement/6e-4h/generateurs64/loiNormale64/generateurs6e/loiNormale/exportEvaluation'
import { adaptateurEvaluationLTP as adaptateur64gen91 } from '../entrainement/6e-4h/generateurs64/lectureTablePhi64/generateurs6e/lectureTablePhi/exportEvaluation'
import { adaptateurEvaluationCG as adaptateur64gen92 } from '../entrainement/6e-4h/generateurs64/courbeGauss64/generateurs6e/courbeGauss/exportEvaluation'
import { adaptateurEvaluationNP as adaptateur64gen93 } from '../entrainement/6e-4h/generateurs64/normaleParametres64/generateurs6e/normaleParametres/exportEvaluation'
import { adaptateurEvaluationAN as adaptateur64gen94 } from '../entrainement/6e-4h/generateurs64/approximationNormale64/generateurs6e/approximationNormale/exportEvaluation'
import { adaptateurEvaluationLoiPoisson as adaptateur64gen95 } from '../entrainement/6e-4h/generateurs64/loiPoisson64/generateurs6e/loiPoisson/exportEvaluation'
import { adaptateurEvaluationDVA as adaptateur64gen96 } from '../entrainement/6e-4h/generateurs64/detectiveLois64/generateurs6e/detectiveVariablesAleatoires/exportEvaluation'
EVALUATION_ADAPTER_REGISTRY_64['64gen90'] = versionPapier(adaptateur64gen90) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen91'] = versionPapier(adaptateur64gen91) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen92'] = versionPapier(adaptateur64gen92) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen93'] = versionPapier(adaptateur64gen93) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen94'] = versionPapier(adaptateur64gen94) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen95'] = versionPapier(adaptateur64gen95) as unknown as AdaptateurFeuilleExercices<never>
EVALUATION_ADAPTER_REGISTRY_64['64gen96'] = versionPapier(adaptateur64gen96) as unknown as AdaptateurFeuilleExercices<never>
// --- fin 64gen90–99 ---

/** Lookup unique par `generatorId`, tous chantiers portés confondus — `evaluationLocal.ts` n'a pas
 * à savoir quel chantier a produit quel générateur. Chaque adaptateur reçoit ici son
 * `regroupement` a), b), c) (`export/regroupementsPapier.ts`, découpe de son énoncé papier — déjà
 * passé par `versionPapier`). */
export const EVALUATION_ADAPTER_REGISTRY: Record<string, AdaptateurFeuilleExercices<never>> = Object.fromEntries(
  Object.entries({
    ...EVALUATION_ADAPTER_REGISTRY_4E,
    ...EVALUATION_ADAPTER_REGISTRY_5E,
    ...EVALUATION_ADAPTER_REGISTRY_6E,
    ...EVALUATION_ADAPTER_REGISTRY_56,
    ...EVALUATION_ADAPTER_REGISTRY_64,
  }).map(([id, adaptateur]) => [id, avecRegroupement(id, adaptateur)]),
)
