// Copie 5e (6h) de `5e-4h/core5e/detectiveTrig.types.ts` (56gen40 ← 5gen50, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { Rat } from "../../../../5e-4h/moteur5e/trigExact";

/**
 * Couche core — 5gen50 « Détective d'erreurs : trigonométrie » (5e, chapitre 2, processus 3
 * TRANSFÉRER). Même mécanique que 5gen49 / 6gen88 / gen81 : un élève fictif a résolu un exercice du
 * chapitre en 4 ou 5 lignes numérotées ; UNE ligne est fausse et la suite de la copie en découle
 * (copie cohérente avec son erreur). L'élève trouve la ligne, nomme l'erreur, puis donne le résultat
 * final corrigé.
 *
 * VARIANTE = exercice support (jamais le type d'erreur) ; dans chaque variante, le type d'erreur
 * (donc la ligne fausse) est un VERDICT tiré au hasard, équiprobable — jamais fixé par `forme`.
 * Les erreurs sont celles que le cours signale (audit 5e ch. 2, §§ 1–3) : π perdu dans la conversion,
 * ½ oublié, degrés dans une formule en radians (§ 1) ; T = π/ω, φ pris pour Φ, ordre des extremums
 * quand A change de signe (§ 4) ; mauvais angle de référence, seconde famille oubliée ou fausse,
 * 2kπ non divisé par a (§ 7) ; période 2π pour la tangente, cos x = 0 confondu avec sin x = 0,
 * valeur interdite de la tangente gardée (§ 7, produit nul).
 */

/** 5e (6h) : « equation » et « produit » RETIRÉES (équations hors du chapitre, gardées en place pour les indices
 * des `?code=`) ; quatre supports AJOUTÉS EN FIN : mesure principale et conversion (« cercle »), angles associés,
 * asymptotes de la tangente, son (fréquence et longueur d'onde). */
export type VarianteDetectiveTrig = "secteur" | "parametres" | "equation" | "produit" | "cercle" | "associes" | "tangente" | "son";

export type ErreurSecteur = "piOublie" | "demi" | "degres";
export type ErreurParametres = "periode" | "phiPourPhi" | "ordre";
export type ErreurEquation = "angleConfondu" | "familleOubliee" | "familleFausse" | "periodeNonDivisee";
export type ErreurProduit = "periodeTan" | "cosZero" | "valeurInterdite";
export type ErreurCercle = "kPi" | "horsIntervalle" | "piTour";
export type ErreurAssocies = "decomposition" | "signeAssocie" | "tableConfondue";
export type ErreurTangente = "periodeTanAsym" | "racinesAsymptotes" | "periodeNonDiviseeTan";
export type ErreurSon = "conversionMs" | "frequenceEgaleT" | "lambdaFV";
export type TypeErreurTrig = ErreurSecteur | ErreurParametres | ErreurEquation | ErreurProduit | ErreurCercle | ErreurAssocies | ErreurTangente | ErreurSon;

/** Leurres de l'écran 2 (toujours FAUX pour la ligne visée). */
export type LeurreTrig =
  | "conversionInverse"
  | "convertirInutile"
  | "diviser360"
  | "rayonNonCarre"
  | "formuleArc"
  | "formuleDisque"
  | "carreDouble"
  | "fractionTour"
  | "demiEnTrop"
  | "periodeOmega"
  | "periodeProduit"
  | "periodeInverse"
  | "phiSansSigne"
  | "phiFoisOmega"
  | "phiSurT"
  | "ordreB"
  | "ordreOmega"
  | "maxEnPhi"
  | "alphaDegres"
  | "alphaOppose"
  | "alphaMoitie"
  | "uneFamilleSuffit"
  | "familleKpi"
  | "familleAlphaPlusPi"
  | "famillePeriodePi"
  | "famillePiSurDeux"
  | "periodeMultipliee"
  | "alphaNonDivise"
  | "periodeQuart"
  | "tanDeuxFamilles"
  | "tanPiSurDeux"
  | "tanArccos"
  | "cosZeroDeuxKpi"
  | "cosZeroAucune"
  | "cosZeroKpiSur2"
  | "produitDeuxNuls"
  | "rejeterTan"
  | "rejeterKpi"
  // 5e (6h)
  | "tourEnDegres"
  | "diviserParDeuxPi"
  | "ajouterPi"
  | "principalePositive"
  | "principaleDemi"
  | "principaleDegres"
  | "conversionInverseDeg"
  | "degresSansPi"
  | "radianTour"
  | "referenceDegres"
  | "referenceNegative"
  | "referenceDouble"
  | "associeToujoursMoins"
  | "associeEchange"
  | "associeQuart"
  | "tableDegres"
  | "tableArrondie"
  | "tableNegative"
  | "tanNonPeriodique"
  | "tanPeriodeDemi"
  | "tanPeriodeOmega"
  | "asymTanUn"
  | "asymCosUn"
  | "asymAucune"
  | "nonDiviseDepart"
  | "multiplieOmega"
  | "diviseDeux"
  | "msMinute"
  | "msMille"
  | "msHeure"
  | "freqDeuxPi"
  | "freqProduit"
  | "freqVitesse"
  | "lambdaT"
  | "lambdaVsurT"
  | "lambdaFsurV";

export type IdDescriptionTrig = TypeErreurTrig | LeurreTrig;

export interface ExerciceSecteur {
  variante: "secteur";
  type: ErreurSecteur;
  /** Rayon (cm). */
  r: number;
  /** Angle au centre en degrés. */
  d: number;
}

export interface ExerciceParametres {
  variante: "parametres";
  type: ErreurParametres;
  A: number;
  omega: Rat;
  /** Déphasage φ = coefficient de π, dans ]−π ; π] \ {0}. */
  phi: Rat;
  b: number;
}

export interface ExerciceEquation {
  variante: "equation";
  type: ErreurEquation;
  fonction: "sin" | "cos";
  /** Indice du second membre dans `SECONDS_MEMBRES`. */
  c: number;
}

export interface ExerciceProduit {
  variante: "produit";
  type: ErreurProduit;
  /** Second membre de tan x = c : 1, −1, √3, −√3, √3/3, −√3/3 (indice). */
  c: number;
}

/** Mesure principale et conversion en degrés : x = (coefficient) π, mesure principale p dans ]−π ; π]. */
export interface ExerciceCercle {
  variante: "cercle";
  type: ErreurCercle;
  x: Rat;
}

export type AngleAssocie = "piMoins" | "piPlus" | "deuxPiMoins";

/** Valeur exacte d'un sinus, cosinus ou tangente par un angle associé (x = π − a, π + a ou 2π − a). */
export interface ExerciceAssocies {
  variante: "associes";
  type: ErreurAssocies;
  fn: "sin" | "cos" | "tan";
  associe: AngleAssocie;
  /** Angle de référence a (coefficient de π) : 1/6, 1/4 ou 1/3. */
  a: Rat;
  /** Décomposition écrite par la copie (erreur « decomposition ») ; sinon égale à `associe`. */
  associeCopie: AngleAssocie;
}

/** Asymptotes verticales de f(x) = tan(ωx) dans [0 ; 2π[. */
export interface ExerciceTangente {
  variante: "tangente";
  type: ErreurTangente;
  omega: number;
}

/** Son pur : période T (ms) → fréquence et longueur d'onde (v = 344 m/s). */
export interface ExerciceSon {
  variante: "son";
  type: ErreurSon;
  /** Période en millisecondes. */
  T: number;
}

export type DonneesDetectiveTrig = ExerciceSecteur | ExerciceParametres | ExerciceEquation | ExerciceProduit | ExerciceCercle | ExerciceAssocies | ExerciceTangente | ExerciceSon;

export type ExerciceDetectiveTrig = DonneesDetectiveTrig & {
  /** Les 4 descriptions de l'écran 2, dans l'ordre d'affichage (tiré : le QR code rouvre le même). */
  options: IdDescriptionTrig[];
};

/** Résultat final (écran 3) : une valeur (aire, abscisse d'un maximum) ou un ensemble d'angles. */
export type ResultatDetectiveTrig =
  | { genre: "aire"; coefPi: Rat | null; rationnel: Rat; valeur: number; latex: string }
  | { genre: "abscisse"; x: Rat; periode: Rat }
  | { genre: "ensemble"; angles: Rat[] }
  | { genre: "valeur"; valeur: number; latex: string };
