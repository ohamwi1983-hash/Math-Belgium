import type { ExerciceDetectiveLogarithmes } from "./core6e/detectiveLogarithmes.types";
import type { ExerciceDetectiveExp } from "./core6e/detectiveExponentielles.types";
import { adaptateurEvaluationDetectiveLogarithmes } from "./generateurs6e/detectiveLogarithmes/exportEvaluation";
import { adaptateurEvaluationDetectiveExp } from "./generateurs6e/detectiveExponentielles/exportEvaluation";
import { adaptateurMixte64 } from "../../commun64/adaptateurMixte64";
import { estMarqueB } from "../../commun64/cote";

/** Adaptateur papier de 64gen14 : côté logarithmes (copie de 6gen88) puis côté exponentielles (copie de 6gen144, marqué). */
export type Exercice64gen14 = ExerciceDetectiveLogarithmes | ExerciceDetectiveExp;
export const estExp64gen14 = (x: Exercice64gen14): x is ExerciceDetectiveExp => estMarqueB(x);
export const adaptateur64gen14 = adaptateurMixte64(adaptateurEvaluationDetectiveLogarithmes, adaptateurEvaluationDetectiveExp, estExp64gen14);
