/**
 * Profils d'instance (tirage équilibré des évaluations, `AdaptateurFeuilleExercices.profilInstance`,
 * méthode : `.claude/rules/feuilles-evaluations.md`) de 5gen28 (tangentes), 5gen29 (étude locale)
 * et 5gen30 (lecture graphique — dérivées), chapitre 5 de 5e. Mesures : 5 000 tirages par variante
 * (`scratchpad/5c5-R2/mesures.txt`).
 *
 * 5gen28 — cas particuliers (ils RACCOURCISSENT la résolution) :
 * - `abscisse-nulle` : point donné en x = 0 (A : f(0) et f'(0) se lisent sur les coefficients ;
 *   C : p = 0) ;
 * - `pente-nulle` : f'(a) = 0 (A polynomiale) ou f'(p) = 0 (C) — tangente horizontale y = f(a) ;
 * - `racine-nulle` : x = 0 solution de f'(x) = 0 (B) — l'ordonnée vaut le terme constant.
 * Racine double ou deux racines distinctes (B) est un VERDICT : jamais filtré, mais imposé identique
 * d'une série à l'autre par `forme`. Toutes les valeurs sont exactes (racines carrées comprises),
 * mais la calculatrice ne donne pas la réponse (dériver, résoudre) : `calcul` absent (décision de
 * l'utilisateur, 24/11/2026 : `exacte` seulement si la calculatrice donnerait directement la réponse).
 *
 * 5gen29 — la racine double (aucun extremum) et l'absence de point d'inflexion sont des verdicts.
 * Cas particuliers (audit « exercices bidons », décision du professeur du 10/12/2026 ; mêmes pour 5gen31) :
 * `point-critique-nul` (0 racine de f′ : f′ = ax² + bx ou kx², Δ inutile et f(0) se lit), `inflexion-en-0`
 * (polynôme sans terme en x² quand f″ est étudiée : f″ = 6ax), `translation-nulle` (rationnelle c ⁄ (x² + k),
 * h = 0 : point critique x = 0 immédiat). `forme` = type × nature des racines × niveau. Racines
 * irrationnelles (1 ± √2…) : valeurs EXACTES f(e ± √r) = A ± B√r exigées (lot C) ; `calcul` absent
 * partout (la calculatrice ne donne pas la réponse d'une étude).
 * Le niveau avancé (f'') n'existe pas dans la variante « rationnelle avec CE » : pas de paramètre au
 * choix (règle : seulement un paramètre présent dans TOUTES les variantes).
 *
 * 5gen30 — lecture pure (aucun calcul) : `calcul` sans objet. `forme` = famille d'asymptotes
 * (nombre d'AV × horizontale / oblique / aucune) + présence d'un palier, pour qu'un tirage libre
 * garde la même structure d'une série à l'autre (au plus 18 formes ; la structure fine — signes des
 * AV, point isolé, horizontales distinctes — en donnait 59, trop pour la recherche de graine bornée
 * à 200 ms : un tirage libre coûte environ 2 ms). L'absence d'extremum ou de point
 * d'inflexion est un verdict (« aucun point ») : pas de cas particulier.
 */
import type { ProfilInstance } from "../../export/genererFeuilleExercices";
import type { ExerciceTangente } from "../core5e/tangentes.types";
import type { ExerciceEtudeLocale } from "../core5e/etudeLocale.types";
import type { ExerciceLectureGraphiqueDerivees } from "../core5e/lectureGraphiqueDerivees.types";
import { deriveeFDoubleTangence, deriveeFPointDonne } from "./tangentes/index";

function cas(liste: (string | false)[]): string | null {
  const presents = liste.filter((c): c is string => !!c);
  return presents.length === 0 ? null : presents.join("+");
}

export const LIBELLE_CAS_TANGENTES = "Inclure un cas particulier (point d'abscisse 0, tangente horizontale, ou solution nulle)";

/** Option « f′ donnée / à calculer » (lot C, question 3) : case cochée (défaut) = dérivée à calculer ;
 * décochée = f′ donnée dans l'énoncé. Marqueur d'absence : `derivee-donnee`. Sans objet pour la double
 * tangence (`parametresNonApplicables`). */
export const PARAMETRES_TANGENTES = [{ id: "derivee-donnee", label: "Dérivée f′ à calculer (décoché : f′ donnée dans l'énoncé)", variete: true }];

export function profilTangente(e: ExerciceTangente): ProfilInstance {
  const derivee = e.variante !== "doubleTangence" && !!e.deriveeDonnee && "derivee-donnee";
  switch (e.variante) {
    case "pointDonne":
      return {
        casParticulier: cas([e.a === 0 && "abscisse-nulle", e.sousFamille === "polynomiale" && deriveeFPointDonne(e, e.a) === 0 && "pente-nulle", derivee]),
        
        forme: `pointDonne-${e.sousFamille}`,
      };
    case "horizontale":
      // Lot D : 0, 1 ou 2 points est le VERDICT (groupe_horizontale) — jamais dans la `forme`.
      return { casParticulier: cas([e.racines.includes(0) && "racine-nulle", derivee]), forme: "horizontale" };
    case "doubleTangence":
      return { casParticulier: cas([e.p === 0 && "abscisse-nulle", deriveeFDoubleTangence(e, e.p) === 0 && "pente-nulle"]), forme: "doubleTangence", parametresNonApplicables: ["derivee-donnee"] };
    case "pente":
      return { casParticulier: cas([derivee]), forme: `pente-${e.racines.length}` };
    case "pointExterieur":
      return { casParticulier: cas([derivee]), forme: "pointExterieur" };
  }
}

/** Option « f′ et f″ données / à calculer » (lot C, question 3) : case cochée (défaut) = dérivées
 * données ; décochée = à calculer. Marqueur d'absence : `derivees-a-calculer`. */
export const PARAMETRES_ETUDE_LOCALE = [{ id: "derivees-a-calculer", label: "Dérivées f′ (et f″) données (décoché : à calculer)", variete: true }];

export const LIBELLE_CAS_ETUDE_LOCALE = "Inclure un cas particulier (point critique ou point d'inflexion en x = 0, ou fonction rationnelle non translatée)";

/** Cas particuliers d'une étude locale (5gen29, et le noyau de 5gen31) — voir l'en-tête. */
export function casParticuliersEtudeLocale(e: ExerciceEtudeLocale): (string | false)[] {
  if (e.type === "polynomiale")
    return [e.racinesFPrime.some((r) => r.exact && r.valeur.num === 0) && "point-critique-nul", e.b === 0 && e.racinesFSeconde.length > 0 && "inflexion-en-0"];
  return [e.e === 0 && "translation-nulle"];
}

export function profilEtudeLocale(e: ExerciceEtudeLocale): ProfilInstance {
  // Lot D : racines simples ou double (= extremums ou non) est le VERDICT (groupes à verdict) — hors
  // de la `forme` ; irrationnelle reste visible dans la forme (elle n'est pas dans un groupe). Lot C :
  // valeurs exactes partout, `calcul` absent (la calculatrice ne fait pas l'étude).
  const nature = e.type === "polynomiale" ? (e.natureRacines === "irrationnelle" ? "-irrationnelle" : "-rationnelle") : "";
  return { casParticulier: cas([...casParticuliersEtudeLocale(e), !!e.deriveesACalculer && "derivees-a-calculer"]), forme: `${e.type}${nature}-${e.niveau}` };
}

export function profilLectureGraphiqueDerivees(e: ExerciceLectureGraphiqueDerivees): ProfilInstance {
  const { vas, infini } = e.asymptotique;
  return { casParticulier: null, forme: `${vas.length}va-${infini.type}-${e.paliers.length > 0 ? "palier" : "sans-palier"}` };
}
