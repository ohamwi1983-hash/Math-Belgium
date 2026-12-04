import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "../../../export/genererFeuilleExercices";
import type { ExerciceDomaineParImage } from "../../../5e-4h/core5e/domaineParImage";
import type { IdVarianteDomaineParImage } from "../../../5e-4h/generateurs5e/domaineParImage";
import { CATALOGUE_VARIANTES as CATALOGUE_DPI, construireAvecVarianteId as construireDpi, genererExerciceDomaineParImage } from "../../../5e-4h/generateurs5e/domaineParImage";
import { DEFINITION_DOMAINE_PAR_IMAGE } from "./domaineParImage/ui/definitionDomaineParImage";
import type { PhaseDomaineParImage } from "./domaineParImage/ui/formatDomaineParImage";
import { adaptateurEvaluationDomaineParImage } from "./domaineParImage/exportEvaluation";
import type { ExercicePaires, PhasePaires } from "./paires56";
import { CATALOGUE_PAIRES, construirePaires, DEFINITION_PAIRES, estPaires, genererPaires } from "./paires56";
import type { CasPaires } from "./paires56";

/**
 * 56gen54 : les variantes AJOUTÉES (chantier D1 « Limites et asymptotes », 04/12/2026) sont de deux natures —
 * les paires du manuel (`paires56.ts`) et « domaine par l'image », repris tel quel du générateur 5e (4h) 5gen62
 * (Im g, dom f, Im g ∩ dom f, dom (f ∘ g)) : son tirage est importé ; ses textes, sa vérification, son corrigé et son
 * adaptateur sont COPIÉS dans `domaineParImage/` (renvois au cours de la 5e (6h) : point 2). Une seule définition
 * d'écrans aiguille chaque appel selon l'exercice, pour que l'appli mixte n'ait qu'un type « nouveau ».
 * Identifiants du catalogue de 5gen62 préfixés « image- » (aucune collision avec les combos d'origine).
 */

export type ExerciceNouveau54 = ExercicePaires | ExerciceDomaineParImage;
export type PhaseNouveau54 = PhasePaires | PhaseDomaineParImage;

export function estDpi(x: unknown): x is ExerciceDomaineParImage {
  return !!x && typeof x === "object" && "imG" in (x as object) && "domF" in (x as object);
}
export const estNouveau54 = (x: unknown): x is ExerciceNouveau54 => estPaires(x) || estDpi(x);

export const CATALOGUE_DPI_56 = CATALOGUE_DPI.map((v) => ({ id: `image-${v.id}`, label: `Domaine par l'image (repris de 5gen62) : ${v.label.charAt(0).toLowerCase()}${v.label.slice(1)}` }));
export const CATALOGUE_NOUVEAU_54 = [...CATALOGUE_PAIRES, ...CATALOGUE_DPI_56];

/** Tirage des variantes ajoutées : paires du manuel deux fois sur trois, domaine par l'image une fois sur trois. */
export function genererNouveau54(): ExerciceNouveau54 {
  return Math.random() < 2 / 3 ? genererPaires() : genererExerciceDomaineParImage();
}

export function varianteNouveau54(id: string): ExerciceNouveau54 {
  if (id.startsWith("image-")) return construireDpi(id.replace("image-", "") as IdVarianteDomaineParImage);
  return construirePaires(id.replace("paires-", "") as CasPaires);
}

/** Définition d'écrans aiguillée : chaque méthode appelle celle de la bonne définition. */
function aiguiller<A, PA extends string, B, PB extends string>(defA: DefinitionEcrans<A, PA>, estA: (x: unknown) => x is A, defB: DefinitionEcrans<B, PB>): DefinitionEcrans<A | B, PA | PB> {
  const sortie: Record<string, unknown> = {};
  const cles = new Set([...Object.keys(defA), ...Object.keys(defB)]);
  for (const cle of cles) {
    const va = (defA as unknown as Record<string, unknown>)[cle];
    const vb = (defB as unknown as Record<string, unknown>)[cle];
    if (typeof va === "function" || typeof vb === "function") {
      sortie[cle] = (e: unknown, ...reste: unknown[]) => {
        const f = (estA(e) ? va : vb) as ((...a: unknown[]) => unknown) | undefined;
        return f ? f(e, ...reste) : null;
      };
    } else {
      // Drapeaux booléens : vrais si l'une des deux définitions le demande (l'autre ne s'en sert pas).
      sortie[cle] = Boolean(va) || Boolean(vb);
    }
  }
  return sortie as unknown as DefinitionEcrans<A | B, PA | PB>;
}

export const DEFINITION_NOUVEAU_54 = aiguiller(DEFINITION_PAIRES, estPaires, DEFINITION_DOMAINE_PAR_IMAGE);

/** Adaptateur de 5gen62 avec les identifiants préfixés. */
export const adaptateurDpi56: AdaptateurFeuilleExercices<ExerciceDomaineParImage> = {
  ...adaptateurEvaluationDomaineParImage,
  catalogueVariantes: CATALOGUE_DPI_56,
  genererInstanceAvecVariante: (id: string) => construireDpi(id.replace("image-", "") as IdVarianteDomaineParImage),
};
