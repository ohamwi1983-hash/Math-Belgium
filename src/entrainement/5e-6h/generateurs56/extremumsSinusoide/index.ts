// Copie 5e (6h) de `5e-4h/generateurs5e/extremumsSinusoide/index.ts` (56gen121 ← 5gen11, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A (5e) — 5gen11 ("Extremums d'une fonction sinusoïdale"). Réutilise `tirerT`/`tirerPhi`/
 * `tirerAmplitude`/`tirerDecalageVertical` (`generateurs5e/parametresSinusoide/parametres.ts`) et
 * `calculerB`/`calculerC` (`rationnelPi.ts`) TELS QUELS — mêmes gammes de valeurs que 5gen8/9, import
 * générateur→générateur déjà établi.
 *
 * Formule fusionnée (voir CLAUDE.md section 5gen11, preuve) : sin(u)=±1 ⟺ u=π/2+kπ ; cos(u)=±1 ⟺
 * u=kπ — UNE SEULE branche, période TOUJOURS π (jamais 2π comme le cas spécial k=±1 à 2 branches
 * déjà catalogué côté 5gen10, volontairement distinct).
 *
 * `diviserParA`/`construireBrancheX` composent directement les opérations déjà partagées de
 * `rationnelPi.ts` (`multiplierRationnelPi`/`inverseRationnelPi`/`additionnerRationnelPi`/
 * `negatifRationnelPi`) — `a` pouvant être lié à π (`degrePi=1`, si T est un entier plat), diviser un
 * argument lui-même lié à π par un tel `a` ANNULE le π (`multiplierRationnelPi` combine les degrés :
 * 1 + (-1) = 0), produisant naturellement une période "pure" en x — aucune primitive supplémentaire
 * nécessaire dans `rationnelPi.ts`.
 */
import type { AmplitudeSinusoide } from "../../../5e-4h/core5e/parametresSinusoide.types";
import type { BrancheExtremum, ExerciceExtremumsSinusoide, FonctionExtremum, ModeExtremum } from "../../../5e-4h/core5e/extremumsSinusoide.types";
import { tirerAmplitude, tirerDecalageVertical, tirerPhi, tirerT } from "../../../5e-4h/generateurs5e/parametresSinusoide/parametres";
import type { RationnelPi } from "../../../5e-4h/generateurs5e/parametresSinusoide/rationnelPi";
import { additionnerRationnelPi, calculerB, calculerC, inverseRationnelPi, multiplierParEntier, multiplierRationnelPi, negatifRationnelPi, reduireRationnelPi, valeurNumerique } from "../../../5e-4h/generateurs5e/parametresSinusoide/rationnelPi";

const FONCTIONS: FonctionExtremum[] = ["sin", "cos"];

/** Variantes de la feuille d'exercices / de l'évaluation, dans l'ordre du sélecteur de variantes de
 * `App5gen11.tsx` — partagé entre l'adaptateur d'export et la lecture du `?code=` (QR code). */
export const CATALOGUE_FONCTIONS_EXTREMUMS: { id: FonctionExtremum; label: string }[] = [
  { id: "sin", label: "Forme en sinus" },
  { id: "cos", label: "Forme en cosinus" },
];

export function tirerFonction(): FonctionExtremum {
  return FONCTIONS[Math.floor(Math.random() * FONCTIONS.length)];
}

const PI_UNITE: RationnelPi = { numerateur: 1, denominateur: 1, degrePi: 1 };
const DEMI_PI: RationnelPi = { numerateur: 1, denominateur: 2, degrePi: 1 };
const ZERO_PI: RationnelPi = { numerateur: 0, denominateur: 1, degrePi: 1 };

/** u = π/2+kπ (sin) ou u = 0+kπ (cos) — période π (mode « extremums »). */
function brancheUFusionnee(fonction: FonctionExtremum): BrancheExtremum {
  return { constante: fonction === "sin" ? DEMI_PI : ZERO_PI, periode: PI_UNITE };
}

const DEUX_PI_UNITE: RationnelPi = { numerateur: 2, denominateur: 1, degrePi: 1 };
const MOINS_DEMI_PI: RationnelPi = { numerateur: -1, denominateur: 2, degrePi: 1 };

const MODES: ModeExtremum[] = ["maximums", "minimums", "extremums"];

export function tirerMode(): ModeExtremum {
  return MODES[Math.floor(Math.random() * MODES.length)];
}

/** Valeur que doit prendre sin(u)/cos(u) : un maximum de A·sin(u) + b est atteint en sin(u) = 1 si
 * A > 0, mais en sin(u) = −1 si A < 0 (et inversement pour un minimum). */
export function valeurTrigVisee(mode: "maximums" | "minimums", amplitude: AmplitudeSinusoide): 1 | -1 {
  const positif = amplitude.signe > 0;
  return (mode === "maximums") === positif ? 1 : -1;
}

/** Branche en u du mode (période 2π pour les maximums ou les minimums seuls, π pour les extremums
 * réunis — audit 5e ch. 2, point 38). */
function brancheUPourMode(fonction: FonctionExtremum, mode: ModeExtremum, amplitude: AmplitudeSinusoide): BrancheExtremum {
  if (mode === "extremums") return brancheUFusionnee(fonction);
  const vise = valeurTrigVisee(mode, amplitude);
  if (fonction === "sin") return { constante: vise === 1 ? DEMI_PI : MOINS_DEMI_PI, periode: DEUX_PI_UNITE };
  return { constante: vise === 1 ? ZERO_PI : PI_UNITE, periode: DEUX_PI_UNITE };
}

/** Constante de phase ramenée dans ]−π ; π] (point 39) : C et C + 2mπ donnent la même fonction —
 * « cos(x − 4π) » s'écrit « cos(x) ». */
export function reduireConstantePhase(c: RationnelPi): RationnelPi {
  if (c.degrePi !== 1) return c;
  const enPi = c.numerateur / c.denominateur;
  if (enPi > -1 && enPi <= 1) return c;
  const m = Math.ceil((enPi - 1) / 2);
  return additionnerRationnelPi(c, { numerateur: -2 * m, denominateur: 1, degrePi: 1 });
}

function diviserParA(v: RationnelPi, a: RationnelPi): RationnelPi {
  return multiplierRationnelPi(v, inverseRationnelPi(a));
}

/** x = (u-bArg)/a. */
function construireBrancheX(brancheU: BrancheExtremum, a: RationnelPi, bArg: RationnelPi): BrancheExtremum {
  const uMoinsBArg = additionnerRationnelPi(brancheU.constante, negatifRationnelPi(bArg));
  return { constante: diviserParA(uMoinsBArg, a), periode: diviserParA(brancheU.periode, a) };
}

/** Borne b de la fenêtre [0 ; b[ des positions demandées (audit 5e ch. 2, P11) : 2π quand les positions
 * s'écrivent avec π (T multiple de π) ; deux périodes, 2T, quand elles s'écrivent sans π (T entier,
 * ω rationnel en π — « x = 3 + 4k » cherché dans [0 ; 2π[ ≈ [0 ; 6,28[ ne laissait souvent qu'une
 * position). Source unique : écran, vérification, corrigé, papier et `?code=`. */
export function borneFenetreExtremums(exercice: { a: RationnelPi }): RationnelPi {
  const T = reduireRationnelPi(multiplierRationnelPi(DEUX_PI_UNITE, inverseRationnelPi(exercice.a)));
  return T.degrePi === 0 ? reduireRationnelPi(multiplierParEntier(T, 2)) : DEUX_PI_UNITE;
}

/** Fenêtre en texte (« [0 ; 2π[ », « [0 ; 8[ »), pour les consignes et le corrigé. */
export function fenetreExtremumsTexte(exercice: { a: RationnelPi }): string {
  const b = borneFenetreExtremums(exercice);
  if (b.degrePi === 1) return "[0 ; 2π[";
  return `[0 ; ${b.denominateur === 1 ? b.numerateur : `${b.numerateur}/${b.denominateur}`}[`;
}

const N_MIN = -30;
const N_MAX = 30;
const TOLERANCE = 1e-6;
const DEUX_PI = 2 * Math.PI;

/** Balaie k sur l'UNIQUE branche (jamais un tableau de branches, contrairement à 5gen10 — la
 * formule fusionnée n'a par nature qu'une seule branche) — même principe que
 * `equationsTrigonometriques/solveur.ts::solutionsDistinctes` : jamais de réduction modulo 2π (la
 * période réelle en x ne divise pas toujours exactement 2π), seulement un filtrage des valeurs
 * BRUTES qui tombent directement dans [0;2π[. */
function solutionsBrancheUnique(brancheX: BrancheExtremum, borne: number = DEUX_PI): number[] {
  const constante = valeurNumerique(brancheX.constante);
  const periode = valeurNumerique(brancheX.periode);
  const brut: number[] = [];
  for (let k = N_MIN; k <= N_MAX; k++) {
    const v = constante + periode * k;
    if (v >= -TOLERANCE && v < borne - TOLERANCE) brut.push(v < 0 ? 0 : v);
  }
  const triees = [...brut].sort((a, b) => a - b);
  const resultat: number[] = [];
  for (const v of triees) {
    if (resultat.length === 0 || v - resultat[resultat.length - 1] > TOLERANCE) resultat.push(v);
  }
  return resultat;
}

const MAX_SOLUTIONS = 5;
const TENTATIVES_MAX = 200;

/** Construit un exercice pour la fonction donnée — reroll BORNÉ de (T,φ) tant que le nombre de
 * solutions dans [0;2π[ dépasse 5 (lisibilité de l'écran bonus) ou tombe à 0 (période résultante en
 * x parfois > 2π, un point peut alors légitimement manquer la fenêtre — même classe de cas dégénéré
 * que 5gen10, corrigée ici DÈS LA CONCEPTION plutôt qu'après coup). */
export function construireAvecFonction(fonction: FonctionExtremum, mode: ModeExtremum = tirerMode()): ExerciceExtremumsSinusoide {
  const amplitude = tirerAmplitude();
  const brancheU = brancheUPourMode(fonction, mode, amplitude);

  let T = tirerT();
  let phi = tirerPhi(T);
  let a = calculerB(T);
  let bArg = reduireConstantePhase(calculerC(a, phi));
  let brancheX = construireBrancheX(brancheU, a, bArg);
  let solutions = solutionsBrancheUnique(brancheX, valeurNumerique(borneFenetreExtremums({ a })));
  let tentative = 0;
  while ((solutions.length === 0 || solutions.length > MAX_SOLUTIONS) && tentative < TENTATIVES_MAX) {
    T = tirerT();
    phi = tirerPhi(T);
    a = calculerB(T);
    bArg = reduireConstantePhase(calculerC(a, phi));
    brancheX = construireBrancheX(brancheU, a, bArg);
    solutions = solutionsBrancheUnique(brancheX, valeurNumerique(borneFenetreExtremums({ a })));
    tentative++;
  }

  return {
    fonction,
    mode,
    amplitude,
    decalageVertical: tirerDecalageVertical(),
    a,
    bArg,
    brancheU,
    brancheX,
    solutions,
  };
}

export function genererExerciceExtremumsSinusoide(): ExerciceExtremumsSinusoide {
  return construireAvecFonction(tirerFonction());
}
