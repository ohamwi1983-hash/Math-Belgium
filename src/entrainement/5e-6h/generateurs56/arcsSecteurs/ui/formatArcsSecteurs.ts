// Copie 5e (6h) de `5e-4h/ui5e/formatArcsSecteurs.ts` (56gen30 ← 5gen6, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche présentation (5e) — consignes/labels/formules pour 5gen6 ("Arcs et secteurs"). Peut
 * dépendre de `src/moteur5e/` (seule `src/moteur5e/` ne peut jamais dépendre de
 * `src/generateurs5e/`) — réutilise `quantitesManquantes` (`moteur5e/typesArcsSecteurs.ts`).
 *
 * L'aide niveau 2 substitue la PREMIÈRE formule disponible compte tenu des quantités déjà connues
 * à cet écran (préférence fixe par quantité cible, voir `FORMULES` ci-dessous). Les écrans sont
 * ordonnés par dépendance (`quantitesManquantes`, `DEPENDANCES_ARC_SECTEUR`) : une formule est
 * toujours applicable ; le repli sur la formule générale non substituée reste une garde.
 */
import { ORDRE_QUANTITES_ARC_SECTEUR } from "../../../../5e-4h/core5e/arcsSecteurs.types";
import type { ExerciceModeConversion, ExerciceModeDeuxVersTrois, QuantiteArcSecteur } from "../../../../5e-4h/core5e/arcsSecteurs.types";
import { quantitesManquantes } from "../moteur/typesArcsSecteurs";

function pgcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

function formatMultipleDePiLatex(numerateur: number, denominateur: number): string {
  const signe = numerateur < 0 ? "-" : "";
  let n = Math.abs(numerateur);
  let d = denominateur;
  const g = pgcd(n, d);
  n /= g;
  d /= g;
  const piNumerateur = n === 1 ? "\\pi" : `${n}\\pi`;
  if (d === 1) return `${signe}${piNumerateur}`;
  return `${signe}\\dfrac{${piNumerateur}}{${d}}`;
}

export function fractionPiThetaRad(thetaDeg: number): string {
  return formatMultipleDePiLatex(thetaDeg / 5, 36);
}
export function fractionPiL(r: number, thetaDeg: number): string {
  return formatMultipleDePiLatex(r * (thetaDeg / 5), 36);
}
export function fractionPiA(r: number, thetaDeg: number): string {
  return formatMultipleDePiLatex(r * r * (thetaDeg / 5), 72);
}

export function formatValeurQuantiteLatex(quantite: QuantiteArcSecteur, exercice: ExerciceModeDeuxVersTrois): string {
  const { r, thetaDeg } = exercice.valeurs;
  switch (quantite) {
    case "thetaDeg":
      return `${thetaDeg}^\\circ`;
    case "thetaRad":
      return fractionPiThetaRad(thetaDeg);
    case "r":
      return `${r}`;
    case "l":
      return fractionPiL(r, thetaDeg);
    case "A":
      return fractionPiA(r, thetaDeg);
  }
}

/** Libellés en TEXTE (titres de fiche, récapitulatif, saisie rappelée). La longueur d'arc est
 * notée s, comme dans le cours (s = rθ) — la clé interne reste `l`. */
export const LABELS: Record<QuantiteArcSecteur, string> = { thetaDeg: "θ (degrés)", thetaRad: "θ (radians)", r: "r", l: "s", A: "A" };

/** Mêmes libellés en LaTeX (« θ (degrés) » écrit tel quel dans KaTeX passait en italique collé,
 * avec un avertissement `unicodeTextInMathMode`). */
export const LABELS_LATEX: Record<QuantiteArcSecteur, string> = {
  thetaDeg: "\\theta\\ (\\text{degrés})",
  thetaRad: "\\theta\\ (\\text{radians})",
  r: "r",
  l: "s",
  A: "A",
};

/** Libellé LaTeX suivi de « = » (bloc de données, énoncé papier). */
export function labelQuantite(quantite: QuantiteArcSecteur): string {
  return `${LABELS_LATEX[quantite]} =`;
}

/** Nombre décimal en LaTeX avec la virgule décimale (`{,}`). */
function nombreLatex(x: number): string {
  return String(x).replace(".", "{,}");
}

const CONSIGNES: Record<QuantiteArcSecteur, string> = {
  thetaDeg: "Calcule la mesure de l'angle θ, en degrés (valeur exacte, ou arrondie au centième).",
  thetaRad: "Calcule la mesure de l'angle θ, en radians (valeur exacte, ou arrondie au centième).",
  r: "Calcule le rayon r du cercle (valeur exacte, ou arrondie au centième).",
  l: "Calcule la longueur s de l'arc (valeur exacte, ou arrondie au centième).",
  A: "Calcule l'aire A du secteur (valeur exacte, ou arrondie au centième).",
};

export function consigneQuantite(quantite: QuantiteArcSecteur): string {
  return CONSIGNES[quantite];
}

/** Les quantités déjà affichables à cet écran : les 2 données de départ, plus toute quantité
 * manquante déjà résolue (celles qui précèdent `phase` dans l'ordre de résolution). */
export function quantitesConnuesJusqua(exercice: ExerciceModeDeuxVersTrois, phase: QuantiteArcSecteur): QuantiteArcSecteur[] {
  const manquantes = quantitesManquantes(exercice);
  const indexPhase = manquantes.indexOf(phase);
  const dejaResolues = manquantes.slice(0, indexPhase);
  return ORDRE_QUANTITES_ARC_SECTEUR.filter((q) => exercice.connues.includes(q) || dejaResolues.includes(q));
}

export function segmentsDonneesConnues(exercice: ExerciceModeDeuxVersTrois, connues: QuantiteArcSecteur[]): string[] {
  return ORDRE_QUANTITES_ARC_SECTEUR.filter((q) => connues.includes(q)).map((q) => `${LABELS_LATEX[q]} = ${formatValeurQuantiteLatex(q, exercice)}`);
}

/**
 * Bloc "état actuel" (screens 2/3 du mode "deuxVersTrois" uniquement) — rappelle les quantités
 * DÉJÀ RÉSOLUES aux écrans précédents de CETTE séquence, jamais les 2 données de départ (déjà
 * affichées séparément dans le bloc de données fixe, `segmentsDonneesConnues(exercice,
 * exercice.connues)`) — vide au 1er écran (rien n'a encore été résolu), même principe que
 * `formatTermesEtatActuelCELatex` (5gen1) : dérivé PUREMENT de `exercice`, jamais de la saisie
 * brute de l'élève. Réutilise `segmentsDonneesConnues`, jamais une seconde implémentation.
 */
export function segmentsEtatActuelArcSecteur(exercice: ExerciceModeDeuxVersTrois, phase: QuantiteArcSecteur): string[] {
  const manquantes = quantitesManquantes(exercice);
  const indexPhase = manquantes.indexOf(phase);
  const dejaResolues = manquantes.slice(0, indexPhase);
  return segmentsDonneesConnues(exercice, dejaResolues);
}

export interface FormuleArcSecteur {
  requiert: QuantiteArcSecteur[];
  latexGeneral: string;
  latexSubstitue: (exercice: ExerciceModeDeuxVersTrois) => string;
}

/** Valeur d'une quantité écrite À L'INTÉRIEUR d'une fraction (`\frac` au lieu de `\dfrac`, comme le
 * cours : jamais deux `\dfrac` empilés). */
function valeurInterieureLatex(quantite: QuantiteArcSecteur, exercice: ExerciceModeDeuxVersTrois): string {
  return formatValeurQuantiteLatex(quantite, exercice).replace(/\\dfrac/g, "\\frac");
}

/** Formules et leurs substitutions : aide de niveau 2 ET première ligne du calcul du corrigé détaillé
 * (`generateurs5e/arcsSecteurs/corrigeDetaille.ts`). Le nombre de degrés multiplie π/180 SANS le
 * symbole ° (« 75 × π/180 », comme le cours — « 75° × π/180 » mélangeait l'angle et son nombre de
 * degrés) ; une valeur fractionnaire DANS une fraction s'écrit en `\frac`. */
const FORMULES: Record<QuantiteArcSecteur, FormuleArcSecteur[]> = {
  thetaDeg: [{ requiert: ["thetaRad"], latexGeneral: "\\theta° = \\theta_{rad} \\times \\dfrac{180}{\\pi}", latexSubstitue: (ex) => `\\theta° = ${formatValeurQuantiteLatex("thetaRad", ex)} \\times \\dfrac{180}{\\pi}` }],
  thetaRad: [
    { requiert: ["thetaDeg"], latexGeneral: "\\theta_{rad} = \\theta° \\times \\dfrac{\\pi}{180}", latexSubstitue: (ex) => `\\theta_{rad} = ${ex.valeurs.thetaDeg} \\times \\dfrac{\\pi}{180}` },
    { requiert: ["r", "l"], latexGeneral: "\\theta_{rad} = \\dfrac{s}{r}", latexSubstitue: (ex) => `\\theta_{rad} = \\dfrac{${valeurInterieureLatex("l", ex)}}{${formatValeurQuantiteLatex("r", ex)}}` },
    { requiert: ["r", "A"], latexGeneral: "\\theta_{rad} = \\dfrac{2A}{r^2}", latexSubstitue: (ex) => `\\theta_{rad} = \\dfrac{2 \\times ${valeurInterieureLatex("A", ex)}}{${ex.valeurs.r}^2}` },
  ],
  r: [
    { requiert: ["thetaRad", "l"], latexGeneral: "r = \\dfrac{s}{\\theta_{rad}}", latexSubstitue: (ex) => `r = \\dfrac{${valeurInterieureLatex("l", ex)}}{${valeurInterieureLatex("thetaRad", ex)}}` },
    { requiert: ["thetaRad", "A"], latexGeneral: "r = \\sqrt{\\dfrac{2A}{\\theta_{rad}}}", latexSubstitue: (ex) => `r = \\sqrt{\\dfrac{2 \\times ${valeurInterieureLatex("A", ex)}}{${valeurInterieureLatex("thetaRad", ex)}}}` },
    { requiert: ["l", "A"], latexGeneral: "r = \\dfrac{2A}{s}", latexSubstitue: (ex) => `r = \\dfrac{2 \\times ${valeurInterieureLatex("A", ex)}}{${valeurInterieureLatex("l", ex)}}` },
  ],
  l: [
    { requiert: ["r", "thetaRad"], latexGeneral: "s = r \\times \\theta_{rad}", latexSubstitue: (ex) => `s = ${ex.valeurs.r} \\times ${formatValeurQuantiteLatex("thetaRad", ex)}` },
    { requiert: ["r", "A"], latexGeneral: "s = \\dfrac{2A}{r}", latexSubstitue: (ex) => `s = \\dfrac{2 \\times ${valeurInterieureLatex("A", ex)}}{${ex.valeurs.r}}` },
  ],
  A: [
    { requiert: ["r", "thetaRad"], latexGeneral: "A = \\dfrac{1}{2} r^2 \\theta_{rad}", latexSubstitue: (ex) => `A = \\dfrac{1}{2} \\times ${ex.valeurs.r}^2 \\times ${formatValeurQuantiteLatex("thetaRad", ex)}` },
    { requiert: ["r", "l"], latexGeneral: "A = \\dfrac{1}{2} \\times r \\times s", latexSubstitue: (ex) => `A = \\dfrac{1}{2} \\times ${ex.valeurs.r} \\times ${formatValeurQuantiteLatex("l", ex)}` },
  ],
};

export function formulesDisponibles(quantite: QuantiteArcSecteur, connues: QuantiteArcSecteur[]): FormuleArcSecteur[] {
  const candidats = FORMULES[quantite];
  const satisfaites = candidats.filter((f) => f.requiert.every((r) => connues.includes(r)));
  return satisfaites.length > 0 ? satisfaites : candidats;
}

export function texteAideNiveau1ArcSecteur(quantite: QuantiteArcSecteur, connues: QuantiteArcSecteur[]): string[] {
  return formulesDisponibles(quantite, connues).map((f) => f.latexGeneral);
}

export function latexAideNiveau2ArcSecteur(exercice: ExerciceModeDeuxVersTrois, quantite: QuantiteArcSecteur, connues: QuantiteArcSecteur[]): string {
  const top = formulesDisponibles(quantite, connues)[0];
  const satisfaite = top.requiert.every((r) => connues.includes(r));
  // Si aucun candidat n'est satisfait par les quantités déjà connues (ex. θ° demandé avant θ_rad),
  // ne JAMAIS substituer avec la valeur réelle de la quantité manquante : celle-ci n'est pas
  // encore "connue" côté élève et serait donnée en avance sur l'écran qui la demande ensuite.
  // Repli sur la formule générale non substituée, conformément à l'intention documentée en tête
  // de ce fichier.
  return satisfaite ? top.latexSubstitue(exercice) : top.latexGeneral;
}

// ============================================================================
// Mode conversion pure
// ============================================================================

export function consigneConversion(exercice: ExerciceModeConversion): string {
  const precision = exercice.type === "exacte" ? "(valeur exacte, ou arrondie au centième)" : "(arrondis au centième près)";
  return `Convertis cette mesure d'angle en ${exercice.direction === "degVersRad" ? "radians" : "degrés"} ${precision}.`;
}

export function labelDepartConversion(exercice: ExerciceModeConversion): string {
  return exercice.direction === "degVersRad" ? "θ (degrés) =" : "θ (radians) =";
}

function labelDepartConversionLatex(exercice: ExerciceModeConversion): string {
  return `${exercice.direction === "degVersRad" ? LABELS_LATEX.thetaDeg : LABELS_LATEX.thetaRad} =`;
}

export function labelReponseConversion(exercice: ExerciceModeConversion): string {
  return exercice.direction === "degVersRad" ? "θ (radians) =" : "θ (degrés) =";
}

/** Reconstruit la fraction exacte kπ/36 depuis `valeurDepart` (mode "exacte" + radVersDeg
 * uniquement) — `valeurDepart` a été calculée exactement comme `k*Math.PI/36` à la génération, la
 * division/l'arrondi ci-dessous la retrouve donc sans perte. */
function formatValeurDepartConversionLatex(exercice: ExerciceModeConversion): string {
  if (exercice.direction === "degVersRad") return `${nombreLatex(exercice.valeurDepart)}^\\circ`;
  if (exercice.type === "exacte") {
    const k = Math.round(exercice.valeurDepart / (Math.PI / 36));
    return formatMultipleDePiLatex(k, 36);
  }
  return nombreLatex(exercice.valeurDepart);
}

export function latexEnonceConversion(exercice: ExerciceModeConversion): string {
  return `${labelDepartConversionLatex(exercice)} ${formatValeurDepartConversionLatex(exercice)}`;
}

export const TEXTE_AIDE_CONVERSION_NIVEAU1 = "\\theta_{rad} = \\theta° \\times \\dfrac{\\pi}{180} \\qquad \\theta° = \\theta_{rad} \\times \\dfrac{180}{\\pi}";

/** Le nombre de degrés multiplie π/180 SANS le symbole ° (comme le cours : « 60 × π/180 »). */
export function latexAideConversionNiveau2(exercice: ExerciceModeConversion): string {
  if (exercice.direction === "degVersRad") return `\\theta_{rad} = ${nombreLatex(exercice.valeurDepart)} \\times \\dfrac{\\pi}{180}`;
  return `\\theta° = ${formatValeurDepartConversionLatex(exercice)} \\times \\dfrac{180}{\\pi}`;
}

/** Relation de la valeur attendue d'une conversion : « = » pour une valeur exacte, « ≈ » pour une
 * valeur arrondie au centième (une conversion décimale n'est jamais exacte). */
export function relationCibleConversionLatex(exercice: ExerciceModeConversion): string {
  return exercice.type === "exacte" ? "=" : "\\approx";
}

/** Fraction kπ/36 de la valeur de départ d'une conversion EXACTE radians → degrés (réduite). */
export function departRadiansExact(exercice: ExerciceModeConversion): { n: number; d: number } {
  const k = Math.round(exercice.valeurDepart / (Math.PI / 36));
  const a = Math.abs(k);
  let x = a;
  let y = 36;
  while (y) [x, y] = [y, x % y];
  return { n: k / x, d: 36 / x };
}

/** LaTeX de la valeur cible attendue (récapitulatif final uniquement — jamais consommée par
 * `diagnostiquerValeurArcSecteur`, la vérification restant en tolérance ±0.01 côté texte libre) —
 * réutilise `fractionPiThetaRad` (même fraction kπ/36 que la donnée de départ, θ°=k·5) quand
 * direction=degVersRad+exacte ; sinon arrondi au centième (même granularité que
 * `decimaleDeuxChiffres` côté génération), suffixé "°" uniquement pour une cible en degrés. */
export function formatValeurCibleConversionLatex(exercice: ExerciceModeConversion): string {
  // Valeur arrondie : toujours ses deux décimales (« ≈ 260{,}70° », audit 5e ch. 2, P4).
  const approche = (v: number) => (Math.round(v * 100) / 100).toFixed(2).replace(".", "{,}");
  if (exercice.direction === "degVersRad") {
    if (exercice.type === "exacte") return fractionPiThetaRad(exercice.valeurDepart);
    return approche(exercice.valeurCible);
  }
  return exercice.type === "exacte" ? `${nombreLatex(exercice.valeurCible)}^\\circ` : `${approche(exercice.valeurCible)}^\\circ`;
}
