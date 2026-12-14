/**
 * Paramètre **k** du manuel 6e (4h) pour une droite définie par DEUX POINTS (« AB ≡ x = x_A + k(x_B − x_A) … », synthèse 2),
 * chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace » (64gen43–48, 14/12/2026). Complète
 * `parametresManuel64.ts` (chantier B, repris À L'IDENTIQUE : λ → r, μ → s à l'affichage, r ⁄ s relus à la saisie), qui ne
 * connaît que r et s. Les briques PARTAGÉES de la 5e (6h) (`communAnalytique/briques.ts` et `etapes.ts`, inchangées) écrivent
 * λ ; pour une droite AB on les réécrit ici avec k, même principe que `constanteK.ts` (chapitre « Intégrales et primitives ») :
 * - les rappels de saisie et messages qui expliquent comment TAPER λ (« λ s'écrit l ou lambda ») sont remplacés par leur
 *   version en k ;
 * - puis λ (et `\lambda`) → k ; dans une formule la lettre est écrite entre accolades (`{k}`) : « \cdot\lambda » devient
 *   « \cdot{k} », jamais « \cdotk ».
 * La saisie n'a rien à relire : la lecture du premier degré (`communAnalytique/lineaire.ts`) reconnaît déjà k (`PARAMS`).
 * `avecParametresLettre(def, lettre)` choisit, exercice par exercice, l'enveloppe de B (lettre r) ou celle-ci (lettre k).
 */
import type { DefinitionEcrans } from "../../5e-4h/ui5e/ecransTrigo.types";
import { avecParametresManuel as avecParametresRS } from "./parametresManuel64";

/** Lettre du paramètre d'une droite : r (point et vecteur directeur), k (droite AB définie par deux points). */
export type LettreDroite = "r" | "k";

const AIDE_PLAN_56 = "Saisie : λ s'écrit l (ou lambda), μ s'écrit mu ; k ou t conviennent aussi.";
const AIDE_DROITE_56 = "Saisie : λ s'écrit l (ou lambda) ; k ou t conviennent aussi.";

/** Rappel de saisie (sous le dernier champ) d'une coordonnée en fonction du paramètre d'une droite. */
const aideParametreDroite = (L: LettreDroite) => `Saisie : le paramètre s'écrit ${L} ; ${L === "r" ? "k" : "r"} ou t conviennent aussi.`;
/** Rappel de saisie d'une coordonnée en fonction des deux paramètres d'un plan. */
const AIDE_PARAMETRES_PLAN = "Saisie : les deux paramètres s'écrivent r et s.";

/** Réécrit λ ⁄ μ d'un texte (ou d'une formule KaTeX) de la 5e (6h) avec les paramètres du manuel 4h. */
export function parametresLettre(texte: string, L: LettreDroite = "r"): string {
  if (!/[λμµ]|\\lambda|\\mu/.test(texte)) return texte;
  return texte
    .replace(AIDE_PLAN_56, AIDE_PARAMETRES_PLAN)
    .replace(AIDE_DROITE_56, aideParametreDroite(L))
    .replace(" (λ s'écrit l ou lambda)", "")
    .replace(" (λ s'écrit l, μ s'écrit mu)", "")
    .replace(/\\lambda(?![a-zA-Z])/g, `{${L}}`)
    .replace(/λ/g, L)
    .replace(/\\mu(?![a-zA-Z])/g, "{s}")
    .replace(/[μµ]/g, "s");
}

/** Même réécriture sur toutes les chaînes d'une valeur (fragments, champs d'écran, aides, corrigé) ; les fonctions (aperçu
 * KaTeX de ce qui est tapé, figure touchable) passent telles quelles. Rend une copie. */
function parametresLettreProfond<T>(x: T, L: LettreDroite = "r"): T {
  if (typeof x === "string") return parametresLettre(x, L) as T;
  if (Array.isArray(x)) return x.map((y) => parametresLettreProfond(y, L)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "function" ? v : parametresLettreProfond(v, L)])) as T;
  return x;
}

/**
 * `DefinitionEcrans` d'une copie 6e (4h) : tout ce que voient l'élève et le professeur (écran, `?code=`, papier, corrigé)
 * passe par `parametresManuel`. La vérification (`diagnostiquer`), les phases et la figure ne changent pas.
 * `lettre` : lettre du paramètre d'une droite pour l'exercice (k pour une droite définie par deux points).
 */
function avecLettre<E>(def: DefinitionEcrans<E, string>, L: LettreDroite): DefinitionEcrans<E, string> {
  const m = <T>(_e: E, x: T): T => parametresLettreProfond(x, L);
  return {
    ...def,
    mode: (e, p) => m(e, def.mode(e, p)),
    libelle: (e, p) => m(e, def.libelle(e, p)),
    consigneGenerale: (e) => m(e, def.consigneGenerale(e)),
    consigne: (e, p) => m(e, def.consigne(e, p)),
    ...(def.consigneEcran ? { consigneEcran: (e: E, p: string) => m(e, def.consigneEcran!(e, p)) } : {}),
    ...(def.approchee ? { approchee: (e: E, p: string, v: string[]) => m(e, def.approchee!(e, p, v)) } : {}),
    ...(def.aReprendre ? { aReprendre: (e: E, p: string, v: string[]) => m(e, def.aReprendre!(e, p, v)) } : {}),
    ...(def.explicationChoix ? { explicationChoix: (e: E, p: string) => m(e, def.explicationChoix!(e, p)) } : {}),
    ...(def.copie ? { copie: (e: E, p: string) => m(e, def.copie!(e, p)) } : {}),
    ...(def.apercuEnonce ? { apercuEnonce: (e: E) => m(e, def.apercuEnonce!(e)) } : {}),
    aide1: (e, p) => m(e, def.aide1(e, p)),
    aide2: (e, p) => m(e, def.aide2(e, p)),
    piege: (e, p, v) => m(e, def.piege(e, p, v)),
    messageIllisible: (e, p) => m(e, def.messageIllisible(e, p)),
    reponseAttendue: (e, p) => m(e, def.reponseAttendue(e, p)),
    recap: (e, p) => m(e, def.recap(e, p)),
    correction: (e) => m(e, def.correction(e)),
  };
}

/** Enveloppe choisie exercice par exercice : lettre r ⁄ s → `parametresManuel64.ts` (chantier B) ; lettre k → `avecLettre`. */
export function avecParametresLettre<E>(def: DefinitionEcrans<E, string>, lettre: (e: E) => LettreDroite): DefinitionEcrans<E, string> {
  const rs = avecParametresRS(def);
  const k = avecLettre(def, "k");
  const choisir = (e: E) => (lettre(e) === "k" ? k : rs) as unknown as Record<string, unknown>;
  const sortie: Record<string, unknown> = {};
  for (const [cle, val] of Object.entries(rs as unknown as Record<string, unknown>)) sortie[cle] = typeof val === "function" ? (e: E, ...a: unknown[]) => (choisir(e)[cle] as (...x: unknown[]) => unknown)(e, ...a) : val;
  return sortie as unknown as DefinitionEcrans<E, string>;
}
