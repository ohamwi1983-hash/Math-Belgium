import type { ExerciceGraphiqueDeriveeExponentielle } from "../../../6e-6h/core6e/graphiquesDeriveeExponentielles.types";
import type { ExerciceGraphiqueDeriveeLogarithme } from "./core6e/graphiqueDeriveeLogarithme.types";
import { adaptateurEvaluationGraphiquesDeriveeExponentielles } from "./generateurs6e/graphiquesDeriveeExponentielles/exportEvaluation";
import { adaptateurEvaluationGraphiqueDeriveeLogarithme } from "./generateurs6e/graphiqueDeriveeLogarithme/exportEvaluation";
import { adaptateurMixte64 } from "../../commun64/adaptateurMixte64";
import { estMarqueB } from "../../commun64/cote";

/** Adaptateur papier de 64gen10 : côté exponentielles (copie de 6gen8) puis côté logarithmes (copie de 6gen20). */
export type Exercice64gen10 = ExerciceGraphiqueDeriveeExponentielle | ExerciceGraphiqueDeriveeLogarithme;
export const estLog64gen10 = (x: Exercice64gen10): x is ExerciceGraphiqueDeriveeLogarithme => estMarqueB(x);
export const adaptateur64gen10 = adaptateurMixte64(adaptateurEvaluationGraphiquesDeriveeExponentielles, adaptateurEvaluationGraphiqueDeriveeLogarithme, estLog64gen10);
