// Copie 5e (6h) de `5e-4h/moteur5e/sessionGeometrieCercle.ts` (56gen32 ← 5gen12, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — moteur de session pour 5gen12 ("Problèmes de géométrie du cercle"). N'importe
 * jamais rien de `src/generateurs5e/` — voir `sessionGeometrieCercle.test.ts` pour la preuve avec
 * des exercices factices définis localement.
 *
 * TOUS les écrans des 3 scénarios survivants ont EXACTEMENT la même forme (un champ texte libre,
 * une cible numérique) — une SEULE fonction `soumettreReponse` couvre donc les 17 écrans possibles,
 * plutôt que 17 fonctions `soumettreReponseXxx` quasi identiques (contrairement à 5gen10/5gen11,
 * dont les écrans ont des formes de réponse réellement différentes d'un écran à l'autre) — décision
 * explicite, justifiée par cette uniformité structurelle, jamais un raccourci pris par défaut.
 */
import type { ExerciceGeometrieCercle } from "../../../../5e-4h/core5e/geometrieCercle.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../5e-4h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "../../../../5e-4h/moteur5e/typesGeometrieCercle";
import type { EtatSessionGeometrieCercle, PhaseGeometrieCercle, ResultatExerciceGeometrieCercle } from "../../../../5e-4h/moteur5e/typesGeometrieCercle";
import { diagnostiquerChamp } from "../../../../5e-4h/moteur5e/verificationGeometrieCercle";

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide, PLAFOND UNIFORME par défaut (même convention que la majorité des générateurs
 * récents du chantier 5e) — quelques écrans dérogent à ce plafond via `niveauAideMaxGeometrieCercle`
 * ci-dessous (aide niveau 2 retirée, contenu redondant avec l'aide niveau 1 une fois les corrections
 * de la campagne "Variante A3/A3b" appliquées). */
export const NIVEAU_AIDE_MAX_GEOMETRIE_CERCLE = 2;

export function niveauAideMaxGeometrieCercle(_phase: PhaseGeometrieCercle): number {
  // Audit 5e ch. 2, lot B : deux niveaux partout (le niveau 2 des écrans « segment » pose la
  // soustraction avec les aires déjà trouvées).
  return NIVEAU_AIDE_MAX_GEOMETRIE_CERCLE;
}

function etatInitial(
  exercice: ExerciceGeometrieCercle,
): Pick<EtatSessionGeometrieCercle, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels"> {
  return { exerciceCourant: exercice, phase: phaseInitiale(exercice), etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, scoresPartiels: {}, revelesPartiels: {} };
}

export function demarrerSessionGeometrieCercle(reglages: ReglagesSession5e, generateur: () => ExerciceGeometrieCercle): EtatSessionGeometrieCercle {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, derniereEtapeRevelee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionGeometrieCercle): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionGeometrieCercle): EtatSessionGeometrieCercle {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= niveauAideMaxGeometrieCercle(etat.phase)) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionGeometrieCercle, resultat: ResultatExerciceGeometrieCercle, revele: boolean): EtatSessionGeometrieCercle {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true, derniereEtapeRevelee: revele };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()), derniereEtapeRevelee: revele };
}

function s(scores: Partial<Record<PhaseGeometrieCercle, number>>, phase: PhaseGeometrieCercle): number {
  return scores[phase] as number;
}

/** Assemble la forme de résultat FIXE propre au scénario depuis les scores accumulés — appelée
 * uniquement une fois la DERNIÈRE phase de la séquence close (tous les scores sont alors garantis
 * présents). */
function construireResultat(exercice: ExerciceGeometrieCercle, scores: Partial<Record<PhaseGeometrieCercle, number>>): ResultatExerciceGeometrieCercle {
  switch (exercice.scenario) {
    case "secteurBalaye":
      return { scenario: "secteurBalaye", exercice, scoreConversionRad: s(scores, "conversionRad"), scoreAireGrandSecteur: s(scores, "aireGrandSecteur"), scoreAirePetitSecteur: s(scores, "airePetitSecteur"), scoreAireBalayee: s(scores, "aireBalayee") };
    case "segmentCirculaire":
      return { scenario: "segmentCirculaire", exercice, scoreAngleTheta: s(scores, "angleTheta"), scoreAireSecteur: s(scores, "aireSecteur"), scoreAireTriangle: s(scores, "aireTriangle"), scoreAireSegment: s(scores, "aireSegment") };
    case "lentille":
      return {
        scenario: "lentille",
        exercice,
        scoreAngle1: s(scores, "angle1"),
        scoreSecteur1: s(scores, "secteur1"),
        scoreTriangle1: s(scores, "triangle1"),
        scoreSegmentAire1: s(scores, "segmentAire1"),
        scoreAngle2: s(scores, "angle2"),
        scoreSecteur2: s(scores, "secteur2"),
        scoreTriangle2: s(scores, "triangle2"),
        scoreSegmentAire2: s(scores, "segmentAire2"),
        scoreAireLentille: s(scores, "aireLentille"),
      };
  }
}

export function soumettreReponse(etat: EtatSessionGeometrieCercle, texte: string): EtatSessionGeometrieCercle {
  if (etat.terminee) throw new Error("soumettreReponse : la session est déjà terminée");
  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  const etapeCourante = soumettreEtapeTentatives<string>(etat.etapeCourante, texte, {
    ...reglagesEtape(etat),
    verifier: (t) => diagnostiquerChamp(exercice, phase, t) === "correct",
    revelerReponse: () => {},
  });
  if (!etapeCourante.terminee) return { ...etat, etapeCourante };

  const revele = etapeCourante.revelee;
  const score = etapeCourante.score as number;
  const scoresPartiels = { ...etat.scoresPartiels, [phase]: score };
  const revelesPartiels = { ...etat.revelesPartiels, [phase]: revele };
  const phaseSuivante = phaseApres(exercice, phase);

  if (phaseSuivante === "termine") {
    return cloturerExerciceOuSuivant(etat, construireResultat(exercice, scoresPartiels), revele);
  }

  return { ...etat, scoresPartiels, revelesPartiels, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: phaseSuivante, derniereEtapeRevelee: revele };
}
