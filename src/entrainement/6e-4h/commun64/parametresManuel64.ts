/**
 * Paramètres du MANUEL 6e (4h) dans les copies du chapitre « Géométrie analytique de l'espace » (64gen43–48, chantier
 * GÉNÉRATEURS A, 14/12/2026). Le manuel 4h écrit les équations paramétriques avec **r** (droite par un point et un vecteur
 * directeur : « d ≡ x = x_A + r·x_u … »), **k** (droite définie par deux points : « AB ≡ x = x_A + k(x_B − x_A) … ») et
 * **r, s** (plan : « π ≡ x = x_A + r·x_u + s·x_v … »). Les briques PARTAGÉES de la 5e (6h)
 * (`5e-6h/generateurs56/communAnalytique/briques.ts` et `etapes.ts`, inchangées) écrivent λ et μ : leurs textes passent par
 * `parametresManuel` avant d'être montrés en 6e (4h) — la 5e (6h) garde λ et μ. Même principe que `constanteK.ts`
 * (chapitre « Intégrales et primitives » : « + C » → « + k »).
 *
 * Réécritures (rien d'autre n'est touché) :
 * - les rappels de saisie et messages qui expliquent comment TAPER λ ⁄ μ (« λ s'écrit l ou lambda ») sont remplacés par
 *   leur version r ⁄ s (ou k) ;
 * - puis λ (et la commande KaTeX `\lambda`) → la lettre de la droite (r ou k), μ (et `\mu`) → s. Dans une formule, la
 *   lettre est écrite entre accolades (`{r}`) : « \cdot\lambda » devient « \cdot{r} », jamais « \cdotr ».
 *
 * La SAISIE n'a rien à changer : la lecture du premier degré (`communAnalytique/lineaire.ts`) reconnaît déjà r, s, k et t
 * comme paramètres (`PARAMS`) ; λ ⁄ μ tapés (« l », « lambda », « mu ») restent acceptés.
 */
import type { DefinitionEcrans } from "../../5e-4h/ui5e/ecransTrigo.types";

/** Lettre du paramètre d'une droite : r (point et vecteur directeur), k (droite AB définie par deux points). */
export type LettreDroite = "r" | "k";

const AIDE_PLAN_56 = "Saisie : λ s'écrit l (ou lambda), μ s'écrit mu ; k ou t conviennent aussi.";
const AIDE_DROITE_56 = "Saisie : λ s'écrit l (ou lambda) ; k ou t conviennent aussi.";

/** Rappel de saisie (sous le dernier champ) d'une coordonnée en fonction du paramètre d'une droite. */
export const aideParametreDroite = (L: LettreDroite) => `Saisie : le paramètre s'écrit ${L} ; ${L === "r" ? "k" : "r"} ou t conviennent aussi.`;
/** Rappel de saisie d'une coordonnée en fonction des deux paramètres d'un plan. */
export const AIDE_PARAMETRES_PLAN = "Saisie : les deux paramètres s'écrivent r et s.";

/** Réécrit λ ⁄ μ d'un texte (ou d'une formule KaTeX) de la 5e (6h) avec les paramètres du manuel 4h. */
export function parametresManuel(texte: string, L: LettreDroite = "r"): string {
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
export function parametresManuelProfond<T>(x: T, L: LettreDroite = "r"): T {
  if (typeof x === "string") return parametresManuel(x, L) as T;
  if (Array.isArray(x)) return x.map((y) => parametresManuelProfond(y, L)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "function" ? v : parametresManuelProfond(v, L)])) as T;
  return x;
}

/**
 * `DefinitionEcrans` d'une copie 6e (4h) : tout ce que voient l'élève et le professeur (écran, `?code=`, papier, corrigé)
 * passe par `parametresManuel`. La vérification (`diagnostiquer`), les phases et la figure ne changent pas.
 * `lettre` : lettre du paramètre d'une droite pour l'exercice (k pour une droite définie par deux points).
 */
export function avecParametresManuel<E>(def: DefinitionEcrans<E, string>, lettre: (e: E) => LettreDroite = () => "r"): DefinitionEcrans<E, string> {
  const m = <T>(e: E, x: T): T => parametresManuelProfond(x, lettre(e));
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
