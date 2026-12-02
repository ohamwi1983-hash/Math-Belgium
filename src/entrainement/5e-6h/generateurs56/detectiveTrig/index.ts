// Copie 5e (6h) de `5e-4h/generateurs5e/detectiveTrig/index.ts` (56gen40 ← 5gen50, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type {
  DonneesDetectiveTrig,
  ErreurEquation,
  ErreurParametres,
  ErreurProduit,
  ErreurSecteur,
  ExerciceDetectiveTrig,
  ExerciceParametres,
  IdDescriptionTrig,
  LeurreTrig,
  TypeErreurTrig,
  VarianteDetectiveTrig,
} from "./core/detectiveTrig.types";
import { choisir, entier, melanger, rat, val } from "../../../5e-4h/moteur5e/trigExact";
import { calculParametres, resultat } from "./moteur/modeleDetectiveTrig";
import { egauxModulo } from "../../../5e-4h/moteur5e/saisieTrig";
import { LEURRES_56, tirerSupport56 } from "./moteur/supports56";

/**
 * Générateur de 5gen50 « Détective d'erreurs : trigonométrie ». Tout le hasard passe par
 * `Math.random` : `genererAvecCode` le remplace par une graine (QR code d'une feuille → même
 * exercice, même ordre des descriptions).
 *
 * Variante = exercice support. Le TYPE D'ERREUR (donc la ligne fausse) est tiré uniformément AVANT
 * les nombres : c'est le verdict des écrans 1 et 2, jamais fixé par `forme`.
 * - secteur (§ 1) : π perdu (ligne 1) | ½ oublié (ligne 2) | degrés dans la formule (ligne 3) ;
 * - parametres (§ 4) : T = π/ω (ligne 1) | Φ = φ (ligne 2) | ordre des extremums (ligne 3) ;
 * - equation (§ 7) : mauvaise table (ligne 1) | seconde famille oubliée ou fausse (ligne 2) |
 *   2kπ non divisé (ligne 3) ;
 * - produit (§ 7) : période 2π de tan (ligne 2) | cos x = 0 ⟺ x = kπ (ligne 3) | valeur interdite
 *   gardée (ligne 4).
 * Garantie (contrôlée par tirages massifs) : l'erreur se VOIT, le résultat de la copie diffère du
 * bon résultat.
 */

function tirerSecteur(type: ErreurSecteur): DonneesDetectiveTrig {
  return { variante: "secteur", type, r: entier(2, 12), d: choisir([30, 40, 45, 60, 72, 90, 120, 135, 150]) };
}

const OMEGAS = [rat(2), rat(3), rat(4), rat(1, 2)];
const PHIS = [1, 2, 3, 4, 6, 8, 9, 10].flatMap((k) => [rat(k, 12), rat(-k, 12)]).concat([rat(1)]);

function tirerParametres(type: ErreurParametres): DonneesDetectiveTrig {
  for (;;) {
    const e: ExerciceParametres = {
      variante: "parametres",
      type,
      A: choisir([1, 2, 3, 4]) * (Math.random() < 0.5 ? -1 : 1),
      omega: choisir(OMEGAS),
      phi: choisir(PHIS),
      b: entier(-3, 3),
    };
    const juste = calculParametres(e, false);
    const copie = calculParametres(e, true);
    const T = val(juste.T) * Math.PI;
    if (egauxModulo(val(copie.xMax) * Math.PI, val(juste.xMax) * Math.PI, T)) continue;
    return e;
  }
}

function tirerEquation(type: ErreurEquation): DonneesDetectiveTrig {
  for (;;) {
    const c = entier(0, 5);
    // c = √2/2 : arcsin c = arccos c = π/4, l'erreur de table ne se verrait pas.
    if (type === "angleConfondu" && c === 1) continue;
    return { variante: "equation", type, fonction: Math.random() < 0.5 ? "sin" : "cos", c };
  }
}

function tirerProduit(type: ErreurProduit): DonneesDetectiveTrig {
  return { variante: "produit", type, c: entier(0, 5) };
}

/** Leurres de l'écran 2 : toujours FAUX pour la ligne visée. */
export const LEURRES: Record<TypeErreurTrig, LeurreTrig[]> = {
  piOublie: ["conversionInverse", "convertirInutile", "diviser360"],
  demi: ["rayonNonCarre", "formuleArc", "formuleDisque"],
  degres: ["carreDouble", "fractionTour", "demiEnTrop"],
  periode: ["periodeOmega", "periodeProduit", "periodeInverse"],
  phiPourPhi: ["phiSansSigne", "phiFoisOmega", "phiSurT"],
  ordre: ["ordreB", "ordreOmega", "maxEnPhi"],
  angleConfondu: ["alphaDegres", "alphaOppose", "alphaMoitie"],
  familleOubliee: ["uneFamilleSuffit", "familleKpi", "familleAlphaPlusPi"],
  familleFausse: ["famillePeriodePi", "famillePiSurDeux", "familleAlphaPlusPi"],
  periodeNonDivisee: ["periodeMultipliee", "alphaNonDivise", "periodeQuart"],
  periodeTan: ["tanDeuxFamilles", "tanPiSurDeux", "tanArccos"],
  cosZero: ["cosZeroDeuxKpi", "cosZeroAucune", "cosZeroKpiSur2"],
  valeurInterdite: ["produitDeuxNuls", "rejeterTan", "rejeterKpi"],
  ...LEURRES_56,
};

function avecOptions(d: DonneesDetectiveTrig): ExerciceDetectiveTrig {
  const options: IdDescriptionTrig[] = melanger([d.type, ...LEURRES[d.type]]);
  return { ...d, options };
}

/** 5e (6h) : « equation » et « produit » RETIRÉES (équations hors du chapitre) mais gardées à leur place
 * (`retiree: true`, jamais montrées ni tirées) pour les indices des `?code=` ; un code d'une variante retirée rouvre
 * un tirage libre. Quatre supports AJOUTÉS EN FIN. */
export const CATALOGUE_VARIANTES: { id: VarianteDetectiveTrig; label: string; retiree?: boolean }[] = [
  { id: "secteur", label: "Aire d'un secteur (conversion en radians)" },
  { id: "parametres", label: "Abscisse d'un maximum d'une sinusoïde" },
  { id: "equation", label: "(retirée : équation sin(2x) = c ou cos(2x) = c)", retiree: true },
  { id: "produit", label: "(retirée : produit nul avec une tangente)", retiree: true },
  { id: "cercle", label: "Mesure principale et conversion en degrés" },
  { id: "associes", label: "Valeur exacte par un angle associé" },
  { id: "tangente", label: "Asymptotes de tan(ωx) dans [0 ; 2π[" },
  { id: "son", label: "Son : fréquence et longueur d'onde" },
];

export function genererDetectiveTrig(variante: VarianteDetectiveTrig): ExerciceDetectiveTrig {
  switch (variante) {
    case "secteur":
      return avecOptions(tirerSecteur(choisir(["piOublie", "demi", "degres"] as const)));
    case "parametres":
      return avecOptions(tirerParametres(choisir(["periode", "phiPourPhi", "ordre"] as const)));
    case "equation":
      return avecOptions(tirerEquation(choisir(["angleConfondu", "familleOubliee", "familleFausse", "periodeNonDivisee"] as const)));
    case "produit":
      return avecOptions(tirerProduit(choisir(["periodeTan", "cosZero", "valeurInterdite"] as const)));
    default:
      return avecOptions(tirerSupport56(variante));
  }
}

export function construireAvecVariante(id: string): ExerciceDetectiveTrig {
  if (!CATALOGUE_VARIANTES.some((v) => v.id === id && !v.retiree)) return genererExerciceDetectiveTrig();
  return genererDetectiveTrig(id as VarianteDetectiveTrig);
}

export function genererExerciceDetectiveTrig(): ExerciceDetectiveTrig {
  return genererDetectiveTrig(choisir(CATALOGUE_VARIANTES.filter((v) => !v.retiree)).id);
}

/** Contrôle (tests) : le résultat de la copie diffère-t-il du bon résultat ? */
export function erreurVisible(e: DonneesDetectiveTrig): boolean {
  return JSON.stringify(resultat(e, true)) !== JSON.stringify(resultat(e, false));
}
