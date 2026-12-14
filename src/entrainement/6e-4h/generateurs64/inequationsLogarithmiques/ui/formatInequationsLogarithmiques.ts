// Copie 6e (4h) de `6e-6h/ui6e/formatInequationsLogarithmiques.ts` (64gen6Log ← 6gen15, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { AffineLog, BaseLog, Comparateur, ExerciceInequationLogarithmique, ExerciceLogA, ExerciceLogB, ExerciceLogC, ExerciceLogD, ExerciceLogE, ExerciceLogF } from "../../../../6e-6h/core6e/inequationsLogarithmiques.types";
import type { EnsembleReelGuide } from "../../../../6e-6h/core6e/ensembleReel.types";
import type { PhaseInequationLogarithmique } from "../moteur/typesInequationsLogarithmiques";
import { formatEnsembleReelLatex } from "../../../../6e-6h/ui6e/formatEnsembleReel";

/**
 * Textes de consigne/aide + formatage LaTeX pour `6gen15`. Dispatch PAR FAMILLE (+ sous-type) —
 * les phases (`aCE`, `bCE`...) sont préfixées par famille et n'ont jamais de sens hors de leur
 * famille. Toute aide qui embarque un symbole LaTeX est retournée en `AideAvecLatex {texte,
 * latex}` — jamais interpolée en texte brut. Même principe que
 * `formatInequationsExponentielles.ts` (6gen10).
 */
export const CONSIGNE_GENERALE = "Résous l'inéquation logarithmique suivante :";

export interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

/** Texte brut mêlé à du LaTeX inline court — même contrat que `ui/formatEquationDroite.ts`
 * (dupliqué à dessein, convention CLAUDE.md), rendu via `components/RenduFragments.tsx`. */
export type FragmentConsigne = { type: "texte"; valeur: string } | { type: "latex"; valeur: string };

function txt(valeur: string): FragmentConsigne {
  return { type: "texte", valeur };
}
function ltx(valeur: string): FragmentConsigne {
  return { type: "latex", valeur };
}

interface TermeSigne {
  valeur: number;
  suffixe: string;
}

/** Jamais de coefficient nul affiché, jamais de coefficient `±1` littéral. */
function formatSommeTermes(termes: TermeSigne[]): string {
  const nonNuls = termes.filter((t) => t.valeur !== 0);
  if (nonNuls.length === 0) return "0";
  return nonNuls
    .map((t, i) => {
      const abs = Math.abs(t.valeur);
      const corps = t.suffixe === "" ? `${abs}` : abs === 1 ? t.suffixe : `${abs}${t.suffixe}`;
      if (i === 0) return t.valeur < 0 ? `-${corps}` : corps;
      return `${t.valeur < 0 ? "-" : "+"} ${corps}`;
    })
    .join(" ");
}

export function baseLatex(base: BaseLog): string {
  if (base.den === 1) return String(base.num);
  return `\\frac{${base.num}}{${base.den}}`;
}

/** `base^{exposant}` — base fractionnaire entre parenthèses (`(1/2)^{-3}`, jamais `\frac{1}{2}^{-3}`). */
export function puissanceBaseLatex(base: BaseLog, exposant: number): string {
  const b = base.den === 1 ? baseLatex(base) : `\\left(${baseLatex(base)}\\right)`;
  return `${b}^{${exposant}}`;
}

export function formatAffineLatex(f: AffineLog): string {
  return formatSommeTermes([
    { valeur: f.m, suffixe: "x" },
    { valeur: f.n, suffixe: "" },
  ]);
}

export function symboleComparateurLatex(cmp: Comparateur): string {
  switch (cmp) {
    case ">":
      return ">";
    case "<":
      return "<";
    case ">=":
      return "\\geq";
    case "<=":
      return "\\leq";
  }
}

export function inverserComparateurLatex(cmp: Comparateur): Comparateur {
  const INVERSE: Record<Comparateur, Comparateur> = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };
  return INVERSE[cmp];
}

export function logBaseLatex(base: string, argument: string): string {
  return `\\log_{${base}}\\left(${argument}\\right)`;
}

// ============================================================================
// Famille A — 2 écrans.
// ============================================================================

function formatEnonceA(exercice: ExerciceLogA): string {
  return `${logBaseLatex(baseLatex(exercice.base), formatAffineLatex({ m: exercice.m, n: exercice.n }))} ${symboleComparateurLatex(exercice.comparateur)} ${exercice.k}`;
}

function consigneA(phase: "aCE" | "aResoudre"): FragmentConsigne[] {
  if (phase === "aCE") return [txt("Pose la condition d'existence : l'argument du logarithme doit être strictement positif.")];
  return [txt("À partir de la CE CORRECTE de l'étape précédente, résous l'inéquation en appliquant le bon sens (conservé si la base est supérieure à 1, inversé si elle est comprise entre 0 et 1), puis intersecte avec la CE.")];
}

function aideA1(phase: "aCE" | "aResoudre"): AideAvecLatex {
  if (phase === "aCE") return { texte: "L'argument d'un logarithme doit toujours être strictement positif.", latex: null };
  return { texte: "Le logarithme de base b est croissant si b est supérieur à 1, décroissant si b est compris entre 0 et 1 — le sens de l'inégalité doit être adapté en conséquence :", latex: "b>1\\ (\\text{croissant})\\qquad 0<b<1\\ (\\text{décroissant})" };
}

function aideA2(phase: "aCE" | "aResoudre", exercice: ExerciceLogA): AideAvecLatex {
  if (phase === "aCE") return { texte: "Condition d'existence :", latex: `${formatAffineLatex({ m: exercice.m, n: exercice.n })} > 0` };
  // Audit 6e ch. 3, point 9 : l'aide affichait l'intervalle déjà résolu, qui EST la réponse dès que
  // la CE le contient entièrement — seule l'inéquation sur l'argument (sens adapté) est montrée.
  const cmp = exercice.baseSuperieureA1 ? exercice.comparateur : inverserComparateurLatex(exercice.comparateur);
  return {
    texte: `Base ${exercice.baseSuperieureA1 ? ">1" : "<1"} : sens ${exercice.baseSuperieureA1 ? "conservé" : "inversé"}. Inéquation sur l'argument à résoudre, puis à intersecter avec la CE :`,
    latex: `${formatAffineLatex({ m: exercice.m, n: exercice.n })} ${symboleComparateurLatex(cmp)} ${puissanceBaseLatex(exercice.base, exercice.k)}`,
  };
}

// ============================================================================
// Famille B — 2 écrans, 2 sous-types.
// ============================================================================

function formatArgumentB(exercice: ExerciceLogB): string {
  return exercice.sousType === "racine" ? `\\sqrt{${formatAffineLatex({ m: exercice.a, n: exercice.b })}}` : formatAffineLatex(exercice.f);
}

function formatEnonceB(exercice: ExerciceLogB): string {
  const bl = baseLatex(exercice.base);
  return `${logBaseLatex(bl, formatArgumentB(exercice))} ${symboleComparateurLatex(exercice.comparateur)} ${logBaseLatex(bl, formatAffineLatex(exercice.g))}`;
}

function consigneB(phase: "bCE" | "bResoudre", exercice: ExerciceLogB): FragmentConsigne[] {
  if (phase === "bCE") return [txt("Pose la CE : les DEUX arguments doivent être strictement positifs.")];
  const justification = exercice.sousType === "racine" ? " (la comparaison sur les arguments se justifie ici par élévation au carré, valide car la CE garantit déjà leur positivité)" : "";
  return [txt(`À partir de la CE CORRECTE de l'étape précédente, compare directement les arguments avec le bon sens${justification}, puis ré-intersecte avec la CE.`)];
}

function aideB1(phase: "bCE" | "bResoudre"): AideAvecLatex {
  if (phase === "bCE") return { texte: "Chacun des deux arguments doit être strictement positif — pose les deux conditions séparément.", latex: null };
  return {
    texte: "Comparer les logarithmes de f et de g revient à comparer f et g : dans le même sens si la base b est supérieure à 1, dans le sens inverse si elle est comprise entre 0 et 1 — mais UNIQUEMENT à l'intérieur de la CE. Ne jamais oublier de ré-intersecter avec la CE après cette étape :",
    latex: "b>1 :\\ \\log_b f<\\log_b g\\iff f<g\\qquad 0<b<1 :\\ \\log_b f<\\log_b g\\iff f>g",
  };
}

function aideB2(phase: "bCE" | "bResoudre", exercice: ExerciceLogB): AideAvecLatex {
  if (phase === "bCE") {
    const argGauche = exercice.sousType === "racine" ? formatAffineLatex({ m: exercice.a, n: exercice.b }) : formatAffineLatex(exercice.f);
    return { texte: "Les 2 conditions de positivité :", latex: `${argGauche} > 0 \\quad\\text{ET}\\quad ${formatAffineLatex(exercice.g)} > 0` };
  }
  // Audit 6e ch. 3, point 9 : inéquation sur les arguments NON résolue (l'intervalle résolu était
  // souvent déjà la réponse finale).
  const cmp = symboleComparateurLatex(exercice.baseSuperieureA1 ? exercice.comparateur : inverserComparateurLatex(exercice.comparateur));
  const gauche = exercice.sousType === "racine" ? formatAffineLatex({ m: exercice.a, n: exercice.b }) : formatAffineLatex(exercice.f);
  const droite = exercice.sousType === "racine" ? `\\left(${formatAffineLatex(exercice.g)}\\right)^2` : formatAffineLatex(exercice.g);
  return { texte: `Base ${exercice.baseSuperieureA1 ? ">1 (sens conservé)" : "<1 (sens inversé)"} — inéquation sur les arguments à résoudre, puis à intersecter avec la CE :`, latex: `${gauche} ${cmp} ${droite}` };
}

// ============================================================================
// Famille C — 3 écrans, 2 sous-types.
// ============================================================================

function operateurC(exercice: ExerciceLogC): string {
  return exercice.sousType === "produit" ? "+" : "-";
}

function formatEnonceC(exercice: ExerciceLogC): string {
  const bl = baseLatex(exercice.base);
  return `${logBaseLatex(bl, formatAffineLatex(exercice.f))} ${operateurC(exercice)} ${logBaseLatex(bl, formatAffineLatex(exercice.g))} ${symboleComparateurLatex(exercice.comparateur)} ${logBaseLatex(bl, String(exercice.k))}`;
}

export function formatCombinaisonC(exercice: ExerciceLogC): string {
  return exercice.sousType === "produit"
    ? `\\left(${formatAffineLatex(exercice.f)}\\right)\\left(${formatAffineLatex(exercice.g)}\\right)`
    : `\\dfrac{${formatAffineLatex(exercice.f)}}{${formatAffineLatex(exercice.g)}}`;
}

function consigneC(phase: "cCE" | "cCombiner" | "cComparer", exercice: ExerciceLogC): FragmentConsigne[] {
  if (phase === "cCE") return [txt("Pose la CE : les DEUX arguments doivent être strictement positifs.")];
  if (phase === "cCombiner") {
    return exercice.sousType === "produit"
      ? [txt("Combine le membre de gauche en un seul logarithme : "), ltx("\\log(f)+\\log(g)=\\log(f\\cdot g)"), txt(". Donne l'expression "), ltx("f(x)\\cdot g(x)"), txt(".")]
      : [txt("Combine le membre de gauche en un seul logarithme : "), ltx("\\log(f)-\\log(g)=\\log\\!\\left(\\dfrac{f}{g}\\right)"), txt(". Donne l'expression "), ltx("\\dfrac{f(x)}{g(x)}"), txt(".")];
  }
  return [txt("À partir de la combinaison CORRECTE de l'étape précédente, compare les arguments avec le bon sens, puis intersecte avec la CE CORRECTE de l'étape 1.")];
}

function aideC1(phase: "cCE" | "cCombiner" | "cComparer", exercice: ExerciceLogC): AideAvecLatex {
  if (phase === "cCE") return { texte: "Chacun des deux arguments doit être strictement positif — pose les deux conditions séparément.", latex: null };
  if (phase === "cCombiner") {
    return exercice.sousType === "produit"
      ? { texte: "Rappel : une somme de logarithmes de même base est le logarithme du produit :", latex: "\\log_{\\text{base}}(f)+\\log_{\\text{base}}(g)=\\log_{\\text{base}}(f\\cdot g)" }
      : { texte: "Rappel : une différence de logarithmes de même base est le logarithme du quotient :", latex: "\\log_{\\text{base}}(f)-\\log_{\\text{base}}(g)=\\log_{\\text{base}}\\left(\\dfrac{f}{g}\\right)" };
  }
  return { texte: "Comparer deux logarithmes de même base revient à comparer leurs arguments : même sens si la base est supérieure à 1, sens inversé si elle est comprise entre 0 et 1 — uniquement à l'intérieur de la CE.", latex: null };
}

function aideC2(phase: "cCE" | "cCombiner" | "cComparer", exercice: ExerciceLogC): AideAvecLatex {
  if (phase === "cCE") return { texte: "Les 2 conditions de positivité :", latex: `${formatAffineLatex(exercice.f)} > 0 \\quad\\text{ET}\\quad ${formatAffineLatex(exercice.g)} > 0` };
  // Audit 6e ch. 3, point 9 : l'aide donnait la combinaison elle-même (la réponse) — elle identifie
  // seulement f et g.
  if (phase === "cCombiner") return { texte: `Identifie les deux arguments, puis écris leur ${exercice.sousType === "produit" ? "produit" : "quotient"} :`, latex: `f(x)=${formatAffineLatex(exercice.f)},\\quad g(x)=${formatAffineLatex(exercice.g)}` };
  return { texte: "Base " + (exercice.baseSuperieureA1 ? ">1 (sens conservé)." : "<1 (sens inversé)."), latex: exercice.baseSuperieureA1 ? "\\text{base}>1" : "\\text{base}<1" };
}

// ============================================================================
// Famille D — 4 écrans.
// ============================================================================

export function formatQuadratiqueYLatex(exercice: ExerciceLogD): string {
  return formatSommeTermes([
    { valeur: exercice.A, suffixe: "y^2" },
    { valeur: exercice.B, suffixe: "y" },
    { valeur: exercice.C, suffixe: "" },
  ]);
}

function formatEnonceD(exercice: ExerciceLogD): string {
  const bl = baseLatex(exercice.base);
  const y = `\\log_{${bl}} x`;
  return `${formatSommeTermes([
    { valeur: exercice.A, suffixe: `\\left(${y}\\right)^2` },
    { valeur: exercice.B, suffixe: y },
    { valeur: exercice.C, suffixe: "" },
  ])} ${symboleComparateurLatex(exercice.comparateur)} 0`;
}

function consigneD(phase: "dCE" | "dReecrire" | "dResoudreY" | "dConvertirX"): FragmentConsigne[] {
  switch (phase) {
    case "dCE":
      return [txt("Pose la CE : l'argument du logarithme doit être strictement positif.")];
    case "dReecrire":
      return [txt("Pose "), ltx("y=\\log_{\\text{base}}(x)"), txt(" et réécris l'inéquation comme une inéquation du second degré en y (même comparateur).")];
    case "dResoudreY":
      return [txt("À partir de la réécriture CORRECTE de l'étape précédente, résous l'inéquation du second degré en y (tableau de signes).")];
    case "dConvertirX":
      return [txt("À partir de l'intervalle en y CORRECT de l'étape précédente, convertis-le en x (via "), ltx("x=\\text{base}^{y}"), txt(" — attention à l'inversion des bornes si la base est comprise entre 0 et 1), puis intersecte avec la CE.")];
  }
}

function aideD1(phase: "dCE" | "dReecrire" | "dResoudreY" | "dConvertirX"): AideAvecLatex {
  switch (phase) {
    case "dCE":
      return { texte: "L'argument d'un logarithme doit toujours être strictement positif.", latex: null };
    case "dReecrire":
      return { texte: "Remplace chaque occurrence de log_base(x) par y — le reste de l'expression ne change pas.", latex: "y=\\log_{\\text{base}}(x)" };
    case "dResoudreY":
      return { texte: "Calcule le discriminant (ou utilise les racines déjà visibles) pour construire le tableau de signes du trinôme en y.", latex: null };
    case "dConvertirX":
      return { texte: "Pour revenir de y à x, le sens dépend de la base — y compris pour l'ORDRE des bornes :", latex: "x=\\text{base}^{y}\\qquad \\text{base}>1\\ (\\text{sens conservé})\\qquad 0<\\text{base}<1\\ (\\text{sens inversé})" };
  }
}

function aideD2(phase: "dCE" | "dReecrire" | "dResoudreY" | "dConvertirX", exercice: ExerciceLogD): AideAvecLatex {
  switch (phase) {
    // Audit 6e ch. 3, point 9 : ces deux aides affichaient la réponse exacte de l'écran.
    case "dCE":
      return { texte: "Un seul logarithme apparaît, toujours avec le même argument : écris la condition que cet argument doit vérifier.", latex: null };
    case "dReecrire":
      return { texte: "Substitution terme à terme — les coefficients de l'énoncé ne changent pas :", latex: `\\left(\\log_{${baseLatex(exercice.base)}} x\\right)^2 \\to y^2 \\qquad \\log_{${baseLatex(exercice.base)}} x \\to y` };
    case "dResoudreY":
      return { texte: "Les 2 racines du trinôme en y sont :", latex: `y=${exercice.y1} \\quad\\text{et}\\quad y=${exercice.y2}` };
    case "dConvertirX":
      return {
        texte: "Bornes en x calculées séparément (ordre final non tranché) :",
        latex: `${puissanceBaseLatex(exercice.base, exercice.y1)} \\quad\\text{et}\\quad ${puissanceBaseLatex(exercice.base, exercice.y2)}`,
      };
  }
}

// ============================================================================
// Famille E — reconnaître si la CE est satisfiable, puis résoudre si elle l'est (refonte K3).
// ============================================================================

function formatEnonceE(exercice: ExerciceLogE): string {
  const bl = baseLatex(exercice.base);
  return `${logBaseLatex(bl, formatAffineLatex({ m: 1, n: -exercice.p }))} ${symboleComparateurLatex(exercice.comparateur)} ${logBaseLatex(bl, formatAffineLatex({ m: -1, n: exercice.r }))}`;
}

function consigneE(phase: "eReconnaitre" | "eResoudre"): FragmentConsigne[] {
  if (phase === "eReconnaitre") return [txt("Avant de résoudre : pose la CE et détermine si elle admet des solutions.")];
  return [txt("La CE est satisfiable : à partir de la CE CORRECTE de l'étape précédente, compare les arguments avec le bon sens, puis intersecte avec la CE.")];
}

function aideE1(phase: "eReconnaitre" | "eResoudre"): AideAvecLatex {
  if (phase === "eReconnaitre") return { texte: "Chacun des deux arguments doit être strictement positif. Écris les deux conditions, puis regarde si un même x peut les vérifier toutes les deux.", latex: null };
  return { texte: "Comparer les logarithmes de f et de g revient à comparer f et g : dans le même sens si la base b est supérieure à 1, dans le sens inverse si elle est comprise entre 0 et 1 — uniquement sur la CE :", latex: "b>1 :\\ \\log_b f<\\log_b g\\iff f<g\\qquad 0<b<1 :\\ \\log_b f<\\log_b g\\iff f>g" };
}

function aideE2(phase: "eReconnaitre" | "eResoudre", exercice: ExerciceLogE): AideAvecLatex {
  if (phase === "eReconnaitre") return { texte: "Les 2 conditions de la CE, côte à côte (compare les deux bornes) :", latex: `x > ${exercice.p} \\quad\\text{ET}\\quad x < ${exercice.r}` };
  const cmp = symboleComparateurLatex(exercice.baseSuperieureA1 ? exercice.comparateur : inverserComparateurLatex(exercice.comparateur));
  return {
    texte: `Base ${exercice.baseSuperieureA1 ? ">1 (sens conservé)" : "<1 (sens inversé)"} — inéquation sur les arguments à résoudre, puis à intersecter avec la CE :`,
    latex: `${formatAffineLatex({ m: 1, n: -exercice.p })} ${cmp} ${formatAffineLatex({ m: -1, n: exercice.r })}`,
  };
}

/** Libellés des deux boutons de l'écran de reconnaissance — partagés par l'écran et la fiche. */
export const OPTION_E_VIDE = "∅ — la CE n'a aucune solution";
export const OPTION_E_POSSIBLE = "La CE admet des solutions";

// ============================================================================
// Famille F — 3 écrans.
// ============================================================================

export function formatCarreXMoinsR(r: number): string {
  return `\\left(${formatAffineLatex({ m: 1, n: -r })}\\right)^2`;
}

function formatEnonceF(exercice: ExerciceLogF): string {
  const g = formatAffineLatex({ m: 1, n: -exercice.p });
  const f = `${g}+${formatCarreXMoinsR(exercice.r)}`;
  return `${logBaseLatex("a", g)} ${symboleComparateurLatex(exercice.comparateur)} ${logBaseLatex("a", f)}`;
}

function consigneF(phase: "fCE" | "fSimplifier" | "fConclure"): FragmentConsigne[] {
  switch (phase) {
    case "fCE":
      // Audit 6e ch. 3, point 24 : la consigne donnait la clé (« f−g est un carré, donc f≥g ») —
      // remarque déplacée dans l'aide 1.
      return [txt("Pose la CE : les deux arguments doivent être strictement positifs.")];
    case "fSimplifier":
      return [txt("Simplifie "), ltx("f(x)-g(x)"), txt(" et reconnais un carré parfait.")];
    case "fConclure":
      return [txt("Traite séparément les cas "), ltx("a>1"), txt(" et "), ltx("0<a<1"), txt(" — à partir de la CE CORRECTE de l'étape 1 et du carré parfait CORRECT de l'étape 2, conclus pour chaque cas.")];
  }
}

function aideF1(phase: "fCE" | "fSimplifier" | "fConclure"): AideAvecLatex {
  switch (phase) {
    case "fCE":
      return { texte: "Pose les deux conditions de positivité séparément. Compare ensuite f(x) et g(x) : si l'une est toujours plus grande que l'autre, une des deux conditions entraîne l'autre.", latex: null };
    case "fSimplifier":
      return { texte: "Développe f(x)-g(x) terme à terme, sans chercher à factoriser tout de suite.", latex: "f(x)-g(x)" };
    case "fConclure":
      return { texte: "Un carré est toujours ≥0, donc jamais strictement négatif — un des deux cas devient automatiquement impossible.", latex: "(\\cdot)^{2}\\geq 0" };
  }
}

function aideF2(phase: "fCE" | "fSimplifier" | "fConclure", exercice: ExerciceLogF): AideAvecLatex {
  const g = formatAffineLatex({ m: 1, n: -exercice.p });
  switch (phase) {
    case "fCE":
      return { texte: "Différence f(x)-g(x), non simplifiée (lien avec la CE non fait) :", latex: `\\left(${g}+${formatCarreXMoinsR(exercice.r)}\\right) - \\left(${g}\\right)` };
    case "fSimplifier":
      return {
        texte: "Forme non factorisée :",
        latex: formatSommeTermes([
          { valeur: 1, suffixe: "x^2" },
          { valeur: -2 * exercice.r, suffixe: "x" },
          { valeur: exercice.r * exercice.r, suffixe: "" },
        ]),
      };
    case "fConclure":
      return { texte: "Les deux inégalités à trancher séparément (conclusion non donnée) :", latex: `${formatCarreXMoinsR(exercice.r)} > 0 \\quad\\text{et}\\quad ${formatCarreXMoinsR(exercice.r)} < 0` };
  }
}

// ============================================================================
// Bloc "état actuel" — écrans ≥2 uniquement (CLAUDE.md : consigne générale → bloc données → bloc
// "état actuel" → bloc de travail). Dérivé UNIQUEMENT de l'exercice (jamais de la saisie brute de
// l'élève) : reprend le fait déjà CONFIRMÉ de(s) l'écran(s) précédent(s) — CE de l'écran 1 pour la
// plupart des familles, plus la combinaison (C) ou le carré parfait (F) une fois cet écran franchi.
// `null` sur le tout premier écran de chaque famille (rien à rappeler) — même convention que
// `etatActuel` de 6gen13/6gen16.
// ============================================================================

export function etatActuel(phase: PhaseInequationLogarithmique, exercice: ExerciceInequationLogarithmique): string[] | null {
  switch (exercice.famille) {
    case "A":
      if (phase === "aCE") return null;
      return [`\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}`];
    case "B":
      if (phase === "bCE") return null;
      return [`\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}`];
    case "C":
      if (phase === "cCE") return null;
      if (phase === "cCombiner") return [`\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}`];
      return [
        `\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}`,
        `\\text{Combiné : } \\log_{${baseLatex(exercice.base)}}\\left(${formatCombinaisonC(exercice)}\\right)`,
      ];
    case "D": {
      if (phase === "dCE") return null;
      const ce = `\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}`;
      if (phase === "dReecrire") return [ce];
      const reecriture = `\\text{Réécriture : } ${formatQuadratiqueYLatex(exercice)} ${symboleComparateurLatex(exercice.comparateur)} 0`;
      if (phase === "dResoudreY") return [ce, reecriture];
      return [ce, reecriture, `\\text{Solution en y : } y \\in ${formatEnsembleReelLatex(exercice.solutionEcran3)}`];
    }
    case "E":
      if (phase === "eReconnaitre") return null;
      return [`\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}`];
    case "F":
      if (phase === "fCE") return null;
      if (phase === "fSimplifier") return [`\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}`];
      return [`\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}`, `\\text{Carré parfait : } ${formatCarreXMoinsR(exercice.r)}`];
  }
}

// ============================================================================
// Dispatch public.
// ============================================================================

export function formatEnonceLatex(exercice: ExerciceInequationLogarithmique): string {
  switch (exercice.famille) {
    case "A":
      return formatEnonceA(exercice);
    case "B":
      return formatEnonceB(exercice);
    case "C":
      return formatEnonceC(exercice);
    case "D":
      return formatEnonceD(exercice);
    case "E":
      return formatEnonceE(exercice);
    case "F":
      return formatEnonceF(exercice);
  }
}

export function consigneEcran(phase: PhaseInequationLogarithmique, exercice: ExerciceInequationLogarithmique): FragmentConsigne[] {
  switch (exercice.famille) {
    case "A":
      return consigneA(phase as "aCE" | "aResoudre");
    case "B":
      return consigneB(phase as "bCE" | "bResoudre", exercice);
    case "C":
      return consigneC(phase as "cCE" | "cCombiner" | "cComparer", exercice);
    case "D":
      return consigneD(phase as "dCE" | "dReecrire" | "dResoudreY" | "dConvertirX");
    case "E":
      return consigneE(phase as "eReconnaitre" | "eResoudre");
    case "F":
      return consigneF(phase as "fCE" | "fSimplifier" | "fConclure");
  }
}

export function aideNiveau1(phase: PhaseInequationLogarithmique, exercice: ExerciceInequationLogarithmique): AideAvecLatex {
  switch (exercice.famille) {
    case "A":
      return aideA1(phase as "aCE" | "aResoudre");
    case "B":
      return aideB1(phase as "bCE" | "bResoudre");
    case "C":
      return aideC1(phase as "cCE" | "cCombiner" | "cComparer", exercice);
    case "D":
      return aideD1(phase as "dCE" | "dReecrire" | "dResoudreY" | "dConvertirX");
    case "E":
      return aideE1(phase as "eReconnaitre" | "eResoudre");
    case "F":
      return aideF1(phase as "fCE" | "fSimplifier" | "fConclure");
  }
}

export function aideNiveau2(phase: PhaseInequationLogarithmique, exercice: ExerciceInequationLogarithmique): AideAvecLatex {
  switch (exercice.famille) {
    case "A":
      return aideA2(phase as "aCE" | "aResoudre", exercice);
    case "B":
      return aideB2(phase as "bCE" | "bResoudre", exercice);
    case "C":
      return aideC2(phase as "cCE" | "cCombiner" | "cComparer", exercice);
    case "D":
      return aideD2(phase as "dCE" | "dReecrire" | "dResoudreY" | "dConvertirX", exercice);
    case "E":
      return aideE2(phase as "eReconnaitre" | "eResoudre", exercice);
    case "F":
      return aideF2(phase as "fCE" | "fSimplifier" | "fConclure", exercice);
  }
}

// ============================================================================
// Récapitulatif final — un libellé + un contenu PAR ÉCRAN RÉELLEMENT TRAVERSÉ.
// ============================================================================

export const LIBELLE_PHASE_LOG: Record<PhaseInequationLogarithmique, string> = {
  aCE: "Condition d'existence",
  aResoudre: "Résolution (ensemble-solution)",
  bCE: "Condition d'existence",
  bResoudre: "Comparaison (ensemble-solution)",
  cCE: "Condition d'existence",
  cCombiner: "Combinaison en un seul log",
  cComparer: "Comparaison (ensemble-solution)",
  dCE: "Condition d'existence",
  dReecrire: "Réécriture en y",
  dResoudreY: "Résolution en y",
  dConvertirX: "Conversion en x (ensemble-solution)",
  eReconnaitre: "Reconnaissance de la CE",
  eResoudre: "Résolution (ensemble-solution)",
  fCE: "Condition d'existence",
  fSimplifier: "Carré parfait",
  fConclure: "Conclusion (2 cas)",
};

export interface ContenuRecap {
  texte: string | null;
  latex: string | null;
}

function formatCasBaseLogLatex(estVide: boolean, ensembleAttendu: EnsembleReelGuide): string {
  return estVide ? "\\emptyset" : formatEnsembleReelLatex(ensembleAttendu);
}

export function contenuRecapPhase(exercice: ExerciceInequationLogarithmique, phase: PhaseInequationLogarithmique): ContenuRecap {
  switch (exercice.famille) {
    case "A":
      if (phase === "aCE") return { texte: null, latex: formatEnsembleReelLatex(exercice.ceEcran1) };
      return { texte: null, latex: formatEnsembleReelLatex(exercice.solutionEcran2) };
    case "B":
      if (phase === "bCE") return { texte: null, latex: formatEnsembleReelLatex(exercice.ceEcran1) };
      return { texte: null, latex: formatEnsembleReelLatex(exercice.solutionEcran2) };
    case "C":
      if (phase === "cCE") return { texte: null, latex: formatEnsembleReelLatex(exercice.ceEcran1) };
      if (phase === "cCombiner") return { texte: null, latex: `\\log_{${baseLatex(exercice.base)}}\\left(${formatCombinaisonC(exercice)}\\right)` };
      return { texte: null, latex: formatEnsembleReelLatex(exercice.solutionEcran3) };
    case "D":
      if (phase === "dCE") return { texte: null, latex: formatEnsembleReelLatex(exercice.ceEcran1) };
      if (phase === "dReecrire") return { texte: null, latex: `${formatQuadratiqueYLatex(exercice)} ${symboleComparateurLatex(exercice.comparateur)} 0` };
      if (phase === "dResoudreY") return { texte: null, latex: formatEnsembleReelLatex(exercice.solutionEcran3) };
      return { texte: null, latex: formatEnsembleReelLatex(exercice.solutionEcran4) };
    case "E":
      if (phase === "eReconnaitre") return exercice.ceCompatible ? { texte: null, latex: `\\text{CE : } x \\in ${formatEnsembleReelLatex(exercice.ceEcran1)}` } : { texte: null, latex: `\\text{CE : } x > ${exercice.p} \\text{ et } x < ${exercice.r} \\;\\Rightarrow\\; S = \\emptyset` };
      return { texte: null, latex: formatEnsembleReelLatex(exercice.solution) };
    case "F":
      if (phase === "fCE") return { texte: null, latex: formatEnsembleReelLatex(exercice.ceEcran1) };
      if (phase === "fSimplifier") return { texte: null, latex: formatCarreXMoinsR(exercice.r) };
      return {
        texte: null,
        latex: `a>1 : ${formatCasBaseLogLatex(exercice.casVideEstSuperieurA1, exercice.ensembleSansR)} \\qquad 0<a<1 : ${formatCasBaseLogLatex(!exercice.casVideEstSuperieurA1, exercice.ensembleSansR)}`,
      };
  }
}

