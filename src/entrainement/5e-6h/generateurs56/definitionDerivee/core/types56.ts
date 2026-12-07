// 5e (6h) — types de 56gen82 : ceux de la 5e (4h) (`5e-4h/core5e/definitionDerivee.types.ts`), la famille « racine »
// recevant un facteur facultatif `p` devant x (chantier D1 « Dérivées et applications », 07/12/2026).
import type {
  ExerciceDefinitionDerivee as Exercice4h,
  ExerciceDefinitionDeriveeAffine,
  ExerciceDefinitionDeriveeQuadratique,
  ExerciceDefinitionDeriveeQuadratiqueComplete,
  ExerciceDefinitionDeriveeRacine as Racine4h,
  ExerciceDefinitionDeriveeRationnelleLineaire,
  ExerciceDefinitionDeriveeRationnelleSimple,
} from "../../../../5e-4h/core5e/definitionDerivee.types";

export type {
  ExerciceDefinitionDeriveeAffine,
  ExerciceDefinitionDeriveeQuadratique,
  ExerciceDefinitionDeriveeQuadratiqueComplete,
  ExerciceDefinitionDeriveeRationnelleLineaire,
  ExerciceDefinitionDeriveeRationnelleSimple,
};

/** f(x) = k√(px + c) ; `p` absent = 1 (famille d'origine, instances et `?code=` inchangés). Variante ajoutée
 * `racineLineaire` (exercice « utiliser la définition » du manuel : √(2x + 6) en 5) : p de 2 à 5, pa + c = s². */
export type ExerciceDefinitionDeriveeRacine = Racine4h & { p?: number };

export type ExerciceDefinitionDerivee = Exclude<Exercice4h, Racine4h> | ExerciceDefinitionDeriveeRacine;
