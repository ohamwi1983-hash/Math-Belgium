// Copie 6e (4h) de `src/entrainement/6e-6h/ui6e/formatLimitesExponentielles.ts` (64gen9, « Fonctions exponentielles et logarithmes »).
import type { CategorieFI, ExerciceLimiteA, ExerciceLimiteB, ExerciceLimiteC, ExerciceLimiteExponentielle, ExerciceLimiteH, ExerciceLimiteI, ExerciceLimiteJ, ExerciceLimiteK, ExerciceLimiteL, ExerciceLimiteN } from "../../../../6e-6h/core6e/limitesExponentielles.types";
import type { PhaseLimiteExponentielle } from "../../../../6e-6h/moteur6e/typesLimitesExponentielles";
import { fusionnerOperateurSigne } from "../../../../6e-6h/ui6e/formatOperateurSigne";

/**
 * Textes de consigne/aide + formatage LaTeX pour `6gen6`. Toute aide qui embarque un symbole LaTeX
 * est retournée en `AideAvecLatex {texte, latex}` — jamais interpolée en texte brut (piège déjà
 * rencontré et corrigé sur `6gen9`, voir CLAUDE.md "Bug trouvé par Playwright, corrigé —
 * coefficient nul affiché tel quel").
 *
 * **Décision de conception — dispatch PAR FAMILLE, pas par phase seule** : les phases sont
 * préfixées par famille (`aExposant`, `bExponentielle`...) et n'ont jamais de sens hors de leur
 * famille — plutôt qu'un unique `switch(phase)` mêlant les 7 familles avec des replis `exercice.
 * famille===X?...:...` sur chaque branche (fragile, difficile à relire), chaque famille a sa
 * propre fonction `aideXxx1`/`aideXxx2` prenant directement `Exercice<Famille>` typé — le
 * dispatcher public (`aideNiveau1`/`aideNiveau2`) ne fait que router vers la bonne fonction.
 */
export const CONSIGNE_GENERALE = "Calcule la limite suivante :";

export interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

/** Texte brut mêlé à du LaTeX inline court — même contrat que `ui/formatEquationDroite.ts`, rendu
 * via `components/RenduFragments.tsx`. Utilisé uniquement par `consigneEcran` (la consigne
 * générale reste une simple chaîne, sans math embarquée). */
export type FragmentConsigne = { type: "texte"; valeur: string } | { type: "latex"; valeur: string };
function fragTexte(valeur: string): FragmentConsigne {
  return { type: "texte", valeur };
}
function fragLatex(valeur: string): FragmentConsigne {
  return { type: "latex", valeur };
}

interface TermeSigne {
  valeur: number;
  suffixe: string;
}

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

/** Exporté pour le récapitulatif final (`ResultatPanelLimiteExponentielle.tsx`) — contenu de
 * chaque `LigneRecap` = la cible RÉELLEMENT attendue de l'écran, jamais un score. */
export function formatCibleTexte(cible: { type: string; valeur?: number }): string {
  if (cible.type === "plus_infini") return "+\\infty";
  if (cible.type === "moins_infini") return "-\\infty";
  if (cible.type === "zero") return "0";
  return String(cible.valeur);
}

/** Jamais d'exposant `^{1}` littéral (`d`/`p`/`r`/`s` peuvent tous valoir 1 selon la famille) —
 * même principe que l'absence de coefficient `±1` littéral déjà appliquée partout ailleurs sur la
 * plateforme via `formatSommeTermes`. Bug trouvé par Playwright (familles A/C, capture "x^1"
 * affiché tel quel), corrigé puis étendu par précaution à toute autre puissance variable de x du
 * fichier (familles B/D). */
/** Base numérique en LaTeX, virgule décimale (« 0{,}5 », jamais « 0.5 »). */
export function baseLimiteLatex(base: number): string {
  return String(base).replace(".", "{,}");
}

function formatPuissance(base: string, exposant: number): string {
  return exposant === 1 ? base : `${base}^{${exposant}}`;
}

// ============================================================================
// Famille A
// ============================================================================

function formatGDeXLatex(exercice: ExerciceLimiteA & { sousCas: "puissance" }): string {
  if (exercice.gAffine !== null) return formatSommeTermes([{ valeur: exercice.gAffine.m, suffixe: "x" }, { valeur: exercice.gAffine.n, suffixe: "" }]);
  return exercice.gCarreSigne === 1 ? "x^2" : "-x^2";
}

function formatFonctionA(exercice: ExerciceLimiteA): string {
  if (exercice.sousCas === "puissance") return `${baseLimiteLatex(exercice.base)}^{${formatGDeXLatex(exercice)}}`;
  const nDeX = formatSommeTermes([{ valeur: exercice.a, suffixe: "x" }, { valeur: exercice.b, suffixe: "" }]);
  return `e^{\\frac{${nDeX}}{${formatPuissance("x", exercice.s)}}}`;
}

function formatDirectionA(exercice: ExerciceLimiteA): string {
  if (exercice.sousCas === "puissance") return exercice.direction === "plus_infini" ? "x \\to +\\infty" : "x \\to -\\infty";
  return exercice.directionZero === "zero_plus" ? "x \\to 0^+" : "x \\to 0^-";
}

function consigneA(phase: "aExposant" | "aGlobale"): FragmentConsigne[] {
  return [fragTexte(phase === "aExposant" ? "Détermine la limite de l'exposant." : "Avec la limite de l'exposant, conclus la limite de la fonction (la base est-elle plus grande que 1 ou comprise entre 0 et 1 ?).")];
}

function aideA1(phase: "aExposant" | "aGlobale"): AideAvecLatex {
  if (phase === "aExposant") return { texte: "Étudie seulement l'exposant : un polynôme à l'infini se comporte comme son terme de plus haut degré ; un quotient dont le dénominateur tend vers 0 tend vers l'infini (règle des signes).", latex: null };
  return {
    texte: "Limites d'une exponentielle de base a quand l'exposant t tend vers l'infini :",
    latex: "a>1 :\\ a^{t}\\xrightarrow[t\\to+\\infty]{}+\\infty,\\ a^{t}\\xrightarrow[t\\to-\\infty]{}0\\qquad 0<a<1 :\\ \\text{l'inverse}",
  };
}

function aideA2(phase: "aExposant" | "aGlobale", exercice: ExerciceLimiteA): AideAvecLatex {
  const baseNumerique = exercice.sousCas === "puissance" ? baseLimiteLatex(exercice.base) : "e";
  if (phase === "aExposant") {
    return { texte: "Ici, l'exposant et la direction sont :", latex: `${formatDirectionA(exercice)}` };
  }
  return { texte: "Ici, la base et la limite de l'exposant sont :", latex: `a = ${baseNumerique},\\qquad t \\to ${formatCibleTexte(exercice.limiteExposant)}` };
}

/** Bloc "état actuel" (`aGlobale` seulement — `aExposant` est le premier écran de la famille, rien
 * à rappeler) : la limite de l'exposant CONFIRMÉE à l'écran précédent, jamais la saisie brute de
 * l'élève (même donnée `exercice.limiteExposant` que `verifierAExposant`/`aideA2`). */
function etatActuelA(exercice: ExerciceLimiteA, phase: "aExposant" | "aGlobale"): string[] | null {
  if (phase === "aExposant") return null;
  return [`\\text{exposant} \\to ${formatCibleTexte(exercice.limiteExposant)}\\ \\text{(étape 1)}`];
}

// ============================================================================
// Famille B
// ============================================================================

function formatFonctionB(exercice: ExerciceLimiteB): string {
  const poly = formatSommeTermes([{ valeur: exercice.q, suffixe: formatPuissance("x", exercice.d) }, { valeur: exercice.r, suffixe: "" }]);
  const exposant = formatSommeTermes([{ valeur: 1, suffixe: "x^2" }, { valeur: exercice.p, suffixe: "" }]);
  return `${baseLimiteLatex(exercice.base)}^{${exposant}} ${fusionnerOperateurSigne("+", poly)}`;
}

function formatDirectionB(exercice: ExerciceLimiteB): string {
  return exercice.direction === "plus_infini" ? "x \\to +\\infty" : "x \\to -\\infty";
}

function consigneB(phase: "bExponentielle" | "bPolynomiale" | "bGlobale"): FragmentConsigne[] {
  if (phase === "bExponentielle") return [fragTexte("Détermine la limite du terme exponentiel seul.")];
  if (phase === "bPolynomiale") return [fragTexte("Détermine la limite du terme polynomial seul.")];
  return [fragTexte("Avec les limites des deux termes, conclus la limite de la somme.")];
}

function memeSigneB(exercice: ExerciceLimiteB): boolean {
  // "même signe" n'est pertinent que si le terme exponentiel diverge (base>1) — sinon il est
  // négligeable et la somme suit simplement le polynôme (jamais un vrai conflit de signe).
  if (!exercice.baseSuperieureA1) return true;
  return exercice.limiteExponentielle.type === exercice.limitePolynomiale.type;
}

function aideB1(phase: "bExponentielle" | "bPolynomiale" | "bGlobale", exercice: ExerciceLimiteB): AideAvecLatex {
  if (phase === "bExponentielle") return { texte: "L'exposant $x^2 + p$ tend vers $+\\infty$ dans les deux directions ; la base décide ensuite :", latex: "a>1 :\\ a^{t}\\to+\\infty\\qquad 0<a<1 :\\ a^{t}\\to0\\qquad (t\\to+\\infty)" };
  if (phase === "bPolynomiale") return { texte: "Un polynôme à l'infini se comporte comme son terme de plus haut degré ; une puissance impaire de x change de signe avec x.", latex: null };
  if (memeSigneB(exercice)) return { texte: "Si les deux termes tendent vers des limites qui s'additionnent sans conflit, la somme suit ces limites.", latex: null };
  return { texte: "Si les deux termes tendent vers $+\\infty$ et $-\\infty$, c'est une forme indéterminée : une exponentielle de base plus grande que 1 l'emporte sur toute puissance de x (croissances comparées).", latex: null };
}

function aideB2(phase: "bExponentielle" | "bPolynomiale" | "bGlobale", exercice: ExerciceLimiteB): AideAvecLatex {
  if (phase === "bExponentielle") return { texte: "Ici, la base vaut :", latex: `a=${baseLimiteLatex(exercice.base)}` };
  if (phase === "bPolynomiale") return { texte: "Ici, le terme polynomial est :", latex: formatSommeTermes([{ valeur: exercice.q, suffixe: formatPuissance("x", exercice.d) }, { valeur: exercice.r, suffixe: "" }]) };
  return { texte: "Si c'est une forme indéterminée, mets le terme exponentiel en évidence :", latex: "a^{u}+P(x)=a^{u}\\left(1+\\dfrac{P(x)}{a^{u}}\\right)" };
}

/** Bloc "état actuel" — ACCUMULE (plus ancien en premier, jamais un remplacement) : `bPolynomiale`
 * rappelle la limite exponentielle confirmée à l'écran 1 ; `bGlobale` y ajoute la limite
 * polynomiale confirmée à l'écran 2 — jamais seulement le dernier écran (piège documenté ailleurs
 * sur ce chapitre, voir `formatExponentiellesProblemes.ts::etatActuelB`). */
function etatActuelB(exercice: ExerciceLimiteB, phase: "bExponentielle" | "bPolynomiale" | "bGlobale"): string[] | null {
  if (phase === "bExponentielle") return null;
  const exponentielle = `\\text{terme exponentiel} \\to ${formatCibleTexte(exercice.limiteExponentielle)}\\ \\text{(étape 1)}`;
  if (phase === "bPolynomiale") return [exponentielle];
  const polynomiale = `\\text{terme polynomial} \\to ${formatCibleTexte(exercice.limitePolynomiale)}\\ \\text{(étape 2)}`;
  return [exponentielle, polynomiale];
}

// ============================================================================
// Famille C
// ============================================================================

function formatFonctionC(exercice: ExerciceLimiteC): string {
  if (exercice.quotient) return `\\dfrac{${formatPuissance("x", exercice.r)}}{e^{${formatPuissance("x", exercice.s)}}}`;
  return `${formatPuissance("x", exercice.r)} \\cdot e^{-${formatPuissance("x", exercice.s)}}`;
}

function consigneC(phase: "cFacteurs" | "cGlobale", exercice: ExerciceLimiteC): FragmentConsigne[] {
  if (exercice.quotient) return [fragTexte(phase === "cFacteurs" ? "Détermine la limite du numérateur et celle du dénominateur." : "Conclus la limite du quotient.")];
  return [fragTexte(phase === "cFacteurs" ? "Détermine la limite de chacun des deux facteurs." : "Conclus la limite du produit.")];
}

function aideC1(phase: "cFacteurs" | "cGlobale"): AideAvecLatex {
  if (phase === "cFacteurs") return { texte: "Une puissance positive de x tend vers $+\\infty$ ; pour l'exponentielle, regarde d'abord la limite de son exposant :", latex: "e^{t}\\xrightarrow[t\\to-\\infty]{}0\\qquad e^{t}\\xrightarrow[t\\to+\\infty]{}+\\infty" };
  // 6e (4h) : la règle de l'Hospital est LA méthode du manuel (pas de « croissances comparées » énoncées comme règle).
  return { texte: "Écris l'expression comme un quotient de forme ∞/∞ et applique la règle de l'Hospital, autant de fois qu'il le faut : la puissance de x finit par disparaître, l'exponentielle reste. Ainsi :", latex: "\\lim_{x\\to+\\infty}\\dfrac{x^{n}}{e^{x}}=0" };
}

function aideC2(phase: "cFacteurs" | "cGlobale", exercice: ExerciceLimiteC): AideAvecLatex {
  if (phase === "cFacteurs") {
    const [f1, f2] = facteursCLatex(exercice);
    return { texte: exercice.quotient ? "Ici, le numérateur et le dénominateur sont :" : "Ici, les deux facteurs sont :", latex: `${f1}\\qquad\\text{et}\\qquad ${f2}` };
  }
  if (exercice.quotient) return { texte: "Ici, le quotient compare une puissance de x à une exponentielle :", latex: formatFonctionC(exercice) };
  return { texte: "Ici, écris le produit comme un quotient :", latex: `\\frac{${formatPuissance("x", exercice.r)}}{e^{${formatPuissance("x", exercice.s)}}} \\to 0` };
}

/** Bloc "état actuel" (`cGlobale` seulement) — les 2 limites de facteurs sont confirmées EN UNE
 * FOIS à l'écran combiné "facteurs" (spec : "Champ : 2 valeurs"), donc toutes deux tagées "écran 1"
 * plutôt qu'une accumulation à 2 pas. */
function etatActuelC(exercice: ExerciceLimiteC, phase: "cFacteurs" | "cGlobale"): string[] | null {
  if (phase === "cFacteurs") return null;
  const [f1, f2] = facteursCLatex(exercice);
  return [`${f1} \\to ${formatCibleTexte(exercice.limiteFacteur1)}\\ \\text{(étape 1)}`, `${f2} \\to ${formatCibleTexte(exercice.limiteFacteur2)}\\ \\text{(étape 1)}`];
}

// ============================================================================
// Famille H — l'Hospital, 0/0 pur exponentiel (4 écrans : forme, numérateur, dénominateur,
// conclure). f(x) = (e^(kx) − 1) / (m·x), x→0.
// ============================================================================

function formatKx(k: number): string {
  if (k === 1) return "x";
  if (k === -1) return "-x";
  return `${k}x`;
}

/** Point de limite affiché tel quel dans `\lim_{x \to ...}` (H/I/J/K) — un entier signé, "0" dans
 * le cas classique. */
function formatPointLimite(x0: number): string {
  return `${x0}`;
}

/** "x" si x0=0 (cas classique, affichage inchangé), sinon "(x-x0)"/"(x+|x0|)" — réutilisé par
 * `formatKFoisDecalage`. */
function formatDecalageX(x0: number): string {
  if (x0 === 0) return "x";
  return x0 > 0 ? `(x-${x0})` : `(x+${-x0})`;
}

/** Généralise `formatKx` à un point de limite quelconque (H/I/J/K) — "kx" si x0=0 (identique à
 * `formatKx`), sinon "k(x-x0)"/"k(x+|x0|)" avec le même traitement des coefficients ±1. */
function formatKFoisDecalage(k: number, x0: number): string {
  if (x0 === 0) return formatKx(k);
  const dec = formatDecalageX(x0);
  // k = 1 : « x-3 » sans parenthèses (sinon « \\sin((x-3)) », « 3^{(x+2)} », « \\dfrac{…}{(x+2)} »).
  if (k === 1) return dec.slice(1, -1);
  if (k === -1) return `-${dec}`;
  return `${k}${dec}`;
}

function formatPartieExponentielleH(exercice: ExerciceLimiteH): string {
  return `${exercice.base}^{${formatKFoisDecalage(exercice.k, exercice.x0)}} - 1`;
}

function formatFonctionH(exercice: ExerciceLimiteH): string {
  const exp = formatPartieExponentielleH(exercice);
  const poly = formatKFoisDecalage(exercice.m, exercice.x0);
  return exercice.expAuNumerateur ? `\\frac{${exp}}{${poly}}` : `\\frac{${poly}}{${exp}}`;
}

/** Forme canonique de la dérivée de la partie exponentielle, k·ln(base)·base^(k(x-x0)) —
 * réutilisée par `aideH2` ET `etatActuelH` (même principe que les formes canoniques des autres
 * familles) : jamais de coefficient ±1 littéral. */
function formatDeriveePartieExponentielleH(exercice: ExerciceLimiteH): string {
  const { base, k, x0 } = exercice;
  const kx = formatKFoisDecalage(k, x0);
  const coef = k === 1 ? "" : k === -1 ? "-" : `${k}`;
  return `${coef}\\ln(${base})\\cdot ${base}^{${kx}}`;
}

function consigneH(phase: "hForme" | "hNumerateur" | "hDenominateur" | "hConclure", exercice: ExerciceLimiteH): FragmentConsigne[] {
  if (phase === "hForme") return [fragTexte("Quelle est la forme indéterminée de cette limite en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(" ?")];
  if (phase === "hNumerateur") return [fragTexte("Dérive le numérateur "), fragLatex("f(x)"), fragTexte(" (avant application de la règle de l'Hospital).")];
  if (phase === "hDenominateur") return [fragTexte("Dérive le dénominateur "), fragLatex("g(x)"), fragTexte(".")];
  return [fragTexte("Applique la règle de l'Hospital : calcule la limite du rapport des dérivées en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(".")];
}

/** Bloc "état actuel" — ACCUMULE (plus ancien en premier) : `hNumerateur` rappelle la forme 0/0
 * confirmée à l'écran 1 ; `hDenominateur` y ajoute la dérivée du numérateur confirmée à l'écran 2 ;
 * `hConclure` y ajoute la dérivée du dénominateur confirmée à l'écran 3. */
function etatActuelH(exercice: ExerciceLimiteH, phase: "hForme" | "hNumerateur" | "hDenominateur" | "hConclure"): string[] | null {
  if (phase === "hForme") return null;
  const deriveeExp = formatDeriveePartieExponentielleH(exercice);
  const deriveeNumerateur = exercice.expAuNumerateur ? deriveeExp : `${exercice.m}`;
  const deriveeDenominateur = exercice.expAuNumerateur ? `${exercice.m}` : deriveeExp;
  const forme = "\\text{Forme} : \\dfrac{0}{0}\\ \\text{(étape 1)}";
  if (phase === "hNumerateur") return [forme];
  const numerateur = `f'(x) = ${deriveeNumerateur}\\ \\text{(étape 2)}`;
  if (phase === "hDenominateur") return [forme, numerateur];
  const denominateur = `g'(x) = ${deriveeDenominateur}\\ \\text{(étape 3)}`;
  return [forme, numerateur, denominateur];
}

// ============================================================================
// Famille I — l'Hospital, 0/0 mixte trigonométrique (4 écrans : forme, numérateur, dénominateur,
// conclure). f(x) = sin(kx) / (e^(mx) − 1), x→0.
// ============================================================================

function formatSinI(exercice: ExerciceLimiteI): string {
  return `\\sin(${formatKFoisDecalage(exercice.k, exercice.x0)})`;
}

function formatPartieExponentielleI(exercice: ExerciceLimiteI): string {
  return `${exercice.base}^{${formatKFoisDecalage(exercice.m, exercice.x0)}} - 1`;
}

function formatFonctionI(exercice: ExerciceLimiteI): string {
  const sin = formatSinI(exercice);
  const exp = formatPartieExponentielleI(exercice);
  return exercice.sinAuNumerateur ? `\\frac{${sin}}{${exp}}` : `\\frac{${exp}}{${sin}}`;
}

/** Forme canonique de d/dx[sin(k(x-x0))] = k·cos(k(x-x0)) — jamais de coefficient ±1 littéral. */
function formatDeriveeSinI(exercice: ExerciceLimiteI): string {
  const kx = formatKFoisDecalage(exercice.k, exercice.x0);
  const k = exercice.k;
  if (k === 1) return `\\cos(${kx})`;
  if (k === -1) return `-\\cos(${kx})`;
  return `${k}\\cos(${kx})`;
}

/** Forme canonique de d/dx[a^(m(x-x0))-1] = m·ln(a)·a^(m(x-x0)) — jamais de coefficient ±1
 * littéral. */
function formatDeriveePartieExponentielleI(exercice: ExerciceLimiteI): string {
  const { base, m, x0 } = exercice;
  const mx = formatKFoisDecalage(m, x0);
  const coef = m === 1 ? "" : m === -1 ? "-" : `${m}`;
  return `${coef}\\ln(${base})\\cdot ${base}^{${mx}}`;
}

function consigneI(phase: "iForme" | "iNumerateur" | "iDenominateur" | "iConclure", exercice: ExerciceLimiteI): FragmentConsigne[] {
  if (phase === "iForme") return [fragTexte("Quelle est la forme indéterminée de cette limite en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(" ?")];
  if (phase === "iNumerateur") return [fragTexte("Dérive le numérateur "), fragLatex("f(x)"), fragTexte(" (avant application de la règle de l'Hospital).")];
  if (phase === "iDenominateur") return [fragTexte("Dérive le dénominateur "), fragLatex("g(x)"), fragTexte(".")];
  return [fragTexte("Applique la règle de l'Hospital : calcule la limite du rapport des dérivées en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(".")];
}

/** Bloc "état actuel" — ACCUMULE (plus ancien en premier), même principe que `etatActuelH`. */
function etatActuelI(exercice: ExerciceLimiteI, phase: "iForme" | "iNumerateur" | "iDenominateur" | "iConclure"): string[] | null {
  if (phase === "iForme") return null;
  const deriveeSin = formatDeriveeSinI(exercice);
  const deriveeExp = formatDeriveePartieExponentielleI(exercice);
  const deriveeNumerateur = exercice.sinAuNumerateur ? deriveeSin : deriveeExp;
  const deriveeDenominateur = exercice.sinAuNumerateur ? deriveeExp : deriveeSin;
  const forme = "\\text{Forme} : \\dfrac{0}{0}\\ \\text{(étape 1)}";
  if (phase === "iNumerateur") return [forme];
  const numerateur = `f'(x) = ${deriveeNumerateur}\\ \\text{(étape 2)}`;
  if (phase === "iDenominateur") return [forme, numerateur];
  const denominateur = `g'(x) = ${deriveeDenominateur}\\ \\text{(étape 3)}`;
  return [forme, numerateur, denominateur];
}

// ============================================================================
// Famille J — l'Hospital, 0/0 mixte arcfonction (4 écrans : forme, numérateur, dénominateur,
// conclure). f(x) = arctan(kx) / (e^(mx) − 1), x→0.
// ============================================================================

function formatArcFnJ(exercice: ExerciceLimiteJ): string {
  const nom = exercice.arcFn === "arctan" ? "\\arctan" : "\\arcsin";
  return `${nom}(${formatKFoisDecalage(exercice.k, exercice.x0)})`;
}

function formatPartieExponentielleJ(exercice: ExerciceLimiteJ): string {
  return `${exercice.base}^{${formatKFoisDecalage(exercice.m, exercice.x0)}} - 1`;
}

function formatFonctionJ(exercice: ExerciceLimiteJ): string {
  const arc = formatArcFnJ(exercice);
  const exp = formatPartieExponentielleJ(exercice);
  return exercice.arcAuNumerateur ? `\\frac{${arc}}{${exp}}` : `\\frac{${exp}}{${arc}}`;
}

/** Forme canonique de d/dx[arctan(k(x-x0))] = k/(1+(k(x-x0))²), d/dx[arcsin(k(x-x0))] =
 * k/√(1-(k(x-x0))²). */
function formatDeriveeArcFnJ(exercice: ExerciceLimiteJ): string {
  const kx = formatKFoisDecalage(exercice.k, exercice.x0);
  const carre = kx === "x" ? "x^2" : `\\left(${kx}\\right)^2`;
  const radical = exercice.arcFn === "arctan" ? `1+${carre}` : `\\sqrt{1-${carre}}`;
  return `\\dfrac{${exercice.k}}{${radical}}`;
}

/** Forme canonique de d/dx[a^(m(x-x0))-1] = m·ln(a)·a^(m(x-x0)) — jamais de coefficient ±1
 * littéral. */
function formatDeriveePartieExponentielleJ(exercice: ExerciceLimiteJ): string {
  const { base, m, x0 } = exercice;
  const mx = formatKFoisDecalage(m, x0);
  const coef = m === 1 ? "" : m === -1 ? "-" : `${m}`;
  return `${coef}\\ln(${base})\\cdot ${base}^{${mx}}`;
}

function consigneJ(phase: "jForme" | "jNumerateur" | "jDenominateur" | "jConclure", exercice: ExerciceLimiteJ): FragmentConsigne[] {
  if (phase === "jForme") return [fragTexte("Quelle est la forme indéterminée de cette limite en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(" ?")];
  if (phase === "jNumerateur") return [fragTexte("Dérive le numérateur "), fragLatex("f(x)"), fragTexte(" (avant application de la règle de l'Hospital).")];
  if (phase === "jDenominateur") return [fragTexte("Dérive le dénominateur "), fragLatex("g(x)"), fragTexte(".")];
  return [fragTexte("Applique la règle de l'Hospital : calcule la limite du rapport des dérivées en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(".")];
}

/** Bloc "état actuel" — ACCUMULE (plus ancien en premier), même principe que `etatActuelH`/`etatActuelI`. */
function etatActuelJ(exercice: ExerciceLimiteJ, phase: "jForme" | "jNumerateur" | "jDenominateur" | "jConclure"): string[] | null {
  if (phase === "jForme") return null;
  const deriveeArc = formatDeriveeArcFnJ(exercice);
  const deriveeExp = formatDeriveePartieExponentielleJ(exercice);
  const deriveeNumerateur = exercice.arcAuNumerateur ? deriveeArc : deriveeExp;
  const deriveeDenominateur = exercice.arcAuNumerateur ? deriveeExp : deriveeArc;
  const forme = "\\text{Forme} : \\dfrac{0}{0}\\ \\text{(étape 1)}";
  if (phase === "jNumerateur") return [forme];
  const numerateur = `f'(x) = ${deriveeNumerateur}\\ \\text{(étape 2)}`;
  if (phase === "jDenominateur") return [forme, numerateur];
  const denominateur = `g'(x) = ${deriveeDenominateur}\\ \\text{(étape 3)}`;
  return [forme, numerateur, denominateur];
}

// ============================================================================
// Famille K — l'Hospital, DEUX applications (6 écrans : forme, numérateur1, dénominateur1,
// numérateur2, dénominateur2, conclure). f(x) = (e^(kx) − 1 − kx) / (m·x²), x→0.
// ============================================================================

/** N(x) = a^(k(x-x0)) − 1 − k(x-x0)·ln(a). */
function formatPartieExponentielleK(exercice: ExerciceLimiteK): string {
  const { base, k, x0 } = exercice;
  const kx = formatKFoisDecalage(k, x0);
  const decalageSuffixe = x0 === 0 ? `x\\ln(${base})` : `${formatDecalageX(x0)}\\ln(${base})`;
  const reste = fusionnerOperateurSigne("+", formatSommeTermes([{ valeur: -1, suffixe: "" }, { valeur: -k, suffixe: decalageSuffixe }]));
  return `${base}^{${kx}} ${reste}`;
}

function formatFonctionK(exercice: ExerciceLimiteK): string {
  const exp = formatPartieExponentielleK(exercice);
  const decalageCarre = exercice.x0 === 0 ? "x^2" : `${formatDecalageX(exercice.x0)}^2`;
  const poly = `${exercice.m === 1 ? "" : exercice.m === -1 ? "-" : exercice.m}${decalageCarre}`;
  return exercice.expAuNumerateur ? `\\frac{${exp}}{${poly}}` : `\\frac{${poly}}{${exp}}`;
}

/** N'(x) = k·ln(a)·(a^(k(x-x0))-1) — jamais de coefficient ±1 littéral. */
function formatDerivee1ExpK(exercice: ExerciceLimiteK): string {
  const { base, k, x0 } = exercice;
  const corps = `\\left(${base}^{${formatKFoisDecalage(k, x0)}}-1\\right)`;
  const coef = k === 1 ? "" : k === -1 ? "-" : `${k}`;
  return `${coef}\\ln(${base})\\cdot ${corps}`;
}

/** D'(x) = 2m(x-x0) — 2m est toujours pair (m≠0 entier), jamais ±1, `formatKFoisDecalage` reste
 * valable tel quel. */
function formatDerivee1PolyK(exercice: ExerciceLimiteK): string {
  return formatKFoisDecalage(2 * exercice.m, exercice.x0);
}

/** N''(x) = k²·ln(a)²·a^(k(x-x0)) — k² toujours ≥1, jamais de coefficient littéral si k²=1. */
function formatDerivee2ExpK(exercice: ExerciceLimiteK): string {
  const { base, k, x0 } = exercice;
  const kx = formatKFoisDecalage(k, x0);
  const k2 = k * k;
  const coef = k2 === 1 ? "" : `${k2}`;
  return `${coef}\\ln^{2}(${base})\\cdot ${base}^{${kx}}`;
}

function consigneK(phase: "kForme" | "kNumerateur1" | "kDenominateur1" | "kNumerateur2" | "kDenominateur2" | "kConclure", exercice: ExerciceLimiteK): FragmentConsigne[] {
  if (phase === "kForme") return [fragTexte("Quelle est la forme indéterminée de cette limite en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(" ?")];
  if (phase === "kNumerateur1") return [fragTexte("Dérive une première fois le numérateur "), fragLatex("f(x)"), fragTexte(".")];
  if (phase === "kDenominateur1") return [fragTexte("Dérive une première fois le dénominateur "), fragLatex("g(x)"), fragTexte(".")];
  if (phase === "kNumerateur2") return [fragTexte("Le rapport des dérivées précédentes est encore une forme indéterminée "), fragLatex("\\dfrac{0}{0}"), fragTexte(" en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(" — dérive le numérateur une seconde fois.")];
  if (phase === "kDenominateur2") return [fragTexte("Dérive le dénominateur une seconde fois.")];
  return [fragTexte("Applique la règle de l'Hospital (2 applications) : calcule la limite du rapport des dérivées secondes en "), fragLatex(`x=${formatPointLimite(exercice.x0)}`), fragTexte(".")];
}

/** Bloc "état actuel" — ACCUMULE (plus ancien en premier) les 5 écrans précédents, même principe
 * que les autres familles l'Hospital. */
function etatActuelK(exercice: ExerciceLimiteK, phase: "kForme" | "kNumerateur1" | "kDenominateur1" | "kNumerateur2" | "kDenominateur2" | "kConclure"): string[] | null {
  if (phase === "kForme") return null;
  const derivee1Exp = formatDerivee1ExpK(exercice);
  const derivee1Poly = formatDerivee1PolyK(exercice);
  const derivee1Numerateur = exercice.expAuNumerateur ? derivee1Exp : derivee1Poly;
  const derivee1Denominateur = exercice.expAuNumerateur ? derivee1Poly : derivee1Exp;
  const derivee2Exp = formatDerivee2ExpK(exercice);
  const derivee2PolyConstant = `${2 * exercice.m}`;
  const derivee2Numerateur = exercice.expAuNumerateur ? derivee2Exp : derivee2PolyConstant;
  const derivee2Denominateur = exercice.expAuNumerateur ? derivee2PolyConstant : derivee2Exp;
  const forme = "\\text{Forme} : \\dfrac{0}{0}\\ \\text{(étape 1)}";
  if (phase === "kNumerateur1") return [forme];
  const n1 = `f'(x) = ${derivee1Numerateur}\\ \\text{(étape 2)}`;
  if (phase === "kDenominateur1") return [forme, n1];
  const d1 = `g'(x) = ${derivee1Denominateur}\\ \\text{(étape 3)}`;
  if (phase === "kNumerateur2") return [forme, n1, d1];
  const n2 = `f''(x) = ${derivee2Numerateur}\\ \\text{(étape 4)}`;
  if (phase === "kDenominateur2") return [forme, n1, d1, n2];
  const d2 = `g''(x) = ${derivee2Denominateur}\\ \\text{(étape 5)}`;
  return [forme, n1, d1, n2, d2];
}

// ============================================================================
// Famille L — FI 1^∞ via pivot e (2 écrans : reformuler, conclure), dispatch par sous-type.
// ============================================================================

/** « \\frac{3}{x} » ou « -\\frac{3}{x} » (jamais « \\frac{-3}{x} »). */
function fractionSurX(n: number): string {
  return `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{x}`;
}

function formatBaseL1(k: number): string {
  return k >= 0 ? `1+\\dfrac{${k}}{x}` : `1-\\dfrac{${Math.abs(k)}}{x}`;
}

function formatBaseL2(k: number): string {
  if (k === 1) return "1+x";
  if (k === -1) return "1-x";
  return k >= 0 ? `1+${k}x` : `1-${Math.abs(k)}x`;
}

function formatFonctionL(exercice: ExerciceLimiteL): string {
  const { k, m } = exercice;
  if (exercice.sousType === "L1") return `\\left(${formatBaseL1(k)}\\right)^{${formatKx(m)}}`;
  return `\\left(${formatBaseL2(k)}\\right)^{${fractionSurX(m)}}`;
}

function formatDirectionL(exercice: ExerciceLimiteL): string {
  return exercice.sousType === "L1" ? "x \\to +\\infty" : "x \\to 0";
}

function consigneL(phase: "lReformuler" | "lConclure", exercice: ExerciceLimiteL): FragmentConsigne[] {
  if (phase === "lConclure") return [fragTexte("Applique le résultat du pivot "), fragLatex("\\left(1+\\dfrac{1}{u}\\right)^{u} \\to e"), fragTexte(", puis conclus la valeur exacte de la limite.")];
  if (exercice.sousType === "L1") {
    return [fragTexte("Pose "), fragLatex(`u = ${exercice.k < 0 ? "-" : ""}\\dfrac{x}{${Math.abs(exercice.k)}}`), fragTexte(" et réexprime f entièrement en fonction de u.")];
  }
  return [fragTexte("Pose "), fragLatex(`t = ${formatKx(exercice.k)}`), fragTexte(" et réexprime f entièrement en fonction de t.")];
}

function aideL1(phase: "lReformuler" | "lConclure", exercice: ExerciceLimiteL): AideAvecLatex {
  if (phase === "lReformuler") {
    const variable = exercice.sousType === "L1" ? "u" : "t";
    return { texte: `Remplace x par son expression en fonction de ${variable}, puis écris l'exposant comme un produit dont l'un des facteurs est ${variable}${exercice.sousType === "L1" ? "" : " sous la forme 1/t"} :`, latex: exercice.sousType === "L1" ? "a^{pq}=\\left(a^{p}\\right)^{q}" : "a^{\\frac{c}{t}}=\\left(a^{\\frac{1}{t}}\\right)^{c}" };
  }
  return { texte: "Limite de référence (définition du nombre e) :", latex: exercice.sousType === "L1" ? "\\lim_{u\\to+\\infty}\\left(1+\\dfrac{1}{u}\\right)^{u}=e" : "\\lim_{t\\to0}\\left(1+t\\right)^{\\frac{1}{t}}=e" };
}

/** Forme canonique attendue après reformulation COMPLÈTE — réutilisée par `aideL2` ET `etatActuelL`,
 * même principe que les formes canoniques des autres familles. */
function formatFormeReformuleeL(exercice: ExerciceLimiteL): string {
  const km = exercice.k * exercice.m;
  if (exercice.sousType === "L1") return `\\left[\\left(1+\\dfrac{1}{u}\\right)^{u}\\right]^{${km}}`;
  return `\\left[\\left(1+t\\right)^{1/t}\\right]^{${km}}`;
}

function aideL2(phase: "lReformuler" | "lConclure", exercice: ExerciceLimiteL): AideAvecLatex {
  if (phase === "lReformuler") return exercice.sousType === "L1" ? { texte: "Ici, pose :", latex: `u=\\dfrac{x}{${exercice.k}},\\qquad x=${exercice.k}u` } : { texte: "Ici, pose :", latex: `t=${exercice.k}x,\\qquad x=\\dfrac{t}{${exercice.k}}` };
  return { texte: "Ici, la forme obtenue est (la puissance extérieure reste quand le crochet tend vers e) :", latex: formatFormeReformuleeL(exercice) };
}

/** Bloc "état actuel" (`lConclure` seulement) — la forme reformulée canonique confirmée à l'écran
 * "reformuler" précédent, même principe que les anciennes familles E/F. */
function etatActuelL(exercice: ExerciceLimiteL, phase: "lReformuler" | "lConclure"): string[] | null {
  if (phase === "lReformuler") return null;
  return [`${formatFormeReformuleeL(exercice)}\\ \\text{(étape 1)}`];
}

// ============================================================================
// Famille N — FI ∞^0/0^0 via loi des puissances (2 écrans : combiner, conclure).
// f(x) = (base^(k/x))^(mx+x²), x→0, base quelconque.
// ============================================================================

function formatFonctionN(exercice: ExerciceLimiteN): string {
  const { base, k, m } = exercice;
  const exposantExterne = formatSommeTermes([{ valeur: m, suffixe: "x" }, { valeur: 1, suffixe: "x^2" }]);
  return `\\left(${base}^{${fractionSurX(k)}}\\right)^{${exposantExterne}}`;
}

/** Forme canonique attendue après combinaison (loi des puissances) — réutilisée par `aideN2` ET
 * `etatActuelN`, même principe que les formes canoniques des autres familles. */
function formatFormeCombineeN(exercice: ExerciceLimiteN): string {
  const { base, k, m } = exercice;
  const reste = fusionnerOperateurSigne("+", formatSommeTermes([{ valeur: k, suffixe: "x" }]));
  return `${base}^{${k * m} ${reste}}`;
}

function consigneN(phase: "nCombiner" | "nConclure"): FragmentConsigne[] {
  if (phase === "nCombiner") return [fragTexte("Réécris f(x) en une seule puissance, à l'aide de la loi des puissances "), fragLatex("(a^p)^q = a^{pq}"), fragTexte(".")];
  return [fragTexte("Utilise la continuité de l'exponentielle pour conclure la valeur exacte de la limite.")];
}

function aideN1(phase: "nCombiner" | "nConclure"): AideAvecLatex {
  if (phase === "nCombiner") return { texte: "Une puissance de puissance multiplie les exposants :", latex: "\\left(a^{p}\\right)^{q}=a^{pq}" };
  return { texte: "Simplifie l'exposant combiné : la fonction est une exponentielle dont l'exposant a une limite finie, ce n'est plus une forme indéterminée.", latex: null };
}

function aideN2(phase: "nCombiner" | "nConclure", exercice: ExerciceLimiteN): AideAvecLatex {
  if (phase === "nCombiner") return { texte: "Ici, les deux exposants à multiplier sont :", latex: `\\dfrac{${exercice.k}}{x}\\quad\\text{et}\\quad ${exercice.m === 1 ? "" : exercice.m === -1 ? "-" : exercice.m}x+x^{2}` };
  return { texte: "Ici, remplace x par 0 dans l'exposant simplifié :", latex: `${exercice.base}^{${exercice.k * exercice.m} + ${exercice.k}\\cdot 0}` };
}

/** Bloc "état actuel" (`nConclure` seulement) — la forme combinée canonique confirmée à l'écran
 * "combiner" précédent, même principe que les anciennes familles E/F. */
function etatActuelN(exercice: ExerciceLimiteN, phase: "nCombiner" | "nConclure"): string[] | null {
  if (phase === "nCombiner") return null;
  return [`${formatFormeCombineeN(exercice)}\\ \\text{(étape 1)}`];
}

// ============================================================================
// Dispatch public.
// ============================================================================

/** Bloc de données affiché sur CHAQUE écran de l'exercice (spec : "consigne générale et bloc de
 * données... redondants sur chaque écran") — un unique bloc `\lim` combinant f(x) et la direction. */
export function formatLimiteEnonceLatex(exercice: ExerciceLimiteExponentielle): string {
  switch (exercice.famille) {
    case "A":
      return `\\lim_{${formatDirectionA(exercice)}} \\left(${formatFonctionA(exercice)}\\right)`;
    case "B":
      return `\\lim_{${formatDirectionB(exercice)}} \\left(${formatFonctionB(exercice)}\\right)`;
    case "C":
      return `\\lim_{x \\to +\\infty} \\left(${formatFonctionC(exercice)}\\right)`;
    case "H":
      return `\\lim_{x \\to ${formatPointLimite(exercice.x0)}} ${formatFonctionH(exercice)}`;
    case "I":
      return `\\lim_{x \\to ${formatPointLimite(exercice.x0)}} ${formatFonctionI(exercice)}`;
    case "J":
      return `\\lim_{x \\to ${formatPointLimite(exercice.x0)}} ${formatFonctionJ(exercice)}`;
    case "K":
      return `\\lim_{x \\to ${formatPointLimite(exercice.x0)}} ${formatFonctionK(exercice)}`;
    case "L":
      return `\\lim_{${formatDirectionL(exercice)}} ${formatFonctionL(exercice)}`;
    case "N":
      return `\\lim_{x \\to 0} ${formatFonctionN(exercice)}`;
  }
}

// ============================================================================
// Écran « forme » (B : somme ; C : produit ou quotient ; H–K : quotient de l'Hospital) — verdict
// varié (décision de l'utilisateur, audit 6e ch. 2). Mêmes cinq options partout.
// ============================================================================

/** Libellé KaTeX d'une forme (bouton, réponse attendue). */
export function formeLatex(c: CategorieFI): string {
  switch (c) {
    case "zero_sur_zero":
      return "\\dfrac{0}{0}";
    case "infini_sur_infini":
      return "\\dfrac{\\infty}{\\infty}";
    case "zero_fois_infini":
      return "0\\cdot\\infty";
    case "infini_moins_infini":
      return "\\infty-\\infty";
    case "pas_une_fi":
      return "\\text{pas une forme indéterminée}";
  }
}

/** Forme attendue à un écran « forme » (null hors de ces écrans). */
export function formeAttendue(exercice: ExerciceLimiteExponentielle, phase: PhaseLimiteExponentielle): CategorieFI | null {
  if (phase === "bForme" && exercice.famille === "B") return exercice.baseSuperieureA1 && exercice.limitePolynomiale.type === "moins_infini" ? "infini_moins_infini" : "pas_une_fi";
  if (phase === "cForme" && exercice.famille === "C") return exercice.quotient ? "infini_sur_infini" : "zero_fois_infini";
  if (phase === "hForme" || phase === "iForme" || phase === "jForme" || phase === "kForme") return "zero_sur_zero";
  return null;
}

function consigneFormeBC(exercice: ExerciceLimiteB | ExerciceLimiteC): FragmentConsigne[] {
  if (exercice.famille === "B") return [fragTexte("Avec les limites des deux termes : quelle forme a la limite de la somme ?")];
  return [fragTexte(`Avec ces deux limites : quelle forme a la limite du ${exercice.quotient ? "quotient" : "produit"} ?`)];
}

function aideForme1(): AideAvecLatex {
  return { texte: "Une forme est indéterminée quand les règles de calcul sur les limites ne permettent pas de conclure ; il y en a quatre ici :", latex: "\\infty-\\infty,\\quad 0\\cdot\\infty,\\quad \\dfrac{0}{0},\\quad \\dfrac{\\infty}{\\infty}" };
}

function aideForme2(exercice: ExerciceLimiteB | ExerciceLimiteC): AideAvecLatex {
  if (exercice.famille === "B") return { texte: "Ici, les deux termes tendent vers :", latex: `${formatCibleTexte(exercice.limiteExponentielle)}\\quad\\text{et}\\quad ${formatCibleTexte(exercice.limitePolynomiale)}` };
  const [f1, f2] = facteursCLatex(exercice);
  return { texte: exercice.quotient ? "Ici, le numérateur et le dénominateur tendent vers :" : "Ici, les deux facteurs tendent vers :", latex: `${f1}\\to ${formatCibleTexte(exercice.limiteFacteur1)},\\qquad ${f2}\\to ${formatCibleTexte(exercice.limiteFacteur2)}` };
}

/** Les deux facteurs de C (numérateur et dénominateur pour le quotient), en LaTeX. */
export function facteursCLatex(exercice: ExerciceLimiteC): [string, string] {
  const xr = formatPuissance("x", exercice.r);
  const xs = formatPuissance("x", exercice.s);
  return [xr, exercice.quotient ? `e^{${xs}}` : `e^{-${xs}}`];
}

export function consigneEcran(phase: PhaseLimiteExponentielle, exercice: ExerciceLimiteExponentielle): FragmentConsigne[] {
  if ((phase === "bForme" || phase === "cForme") && (exercice.famille === "B" || exercice.famille === "C")) return consigneFormeBC(exercice);
  switch (exercice.famille) {
    case "A":
      return consigneA(phase as "aExposant" | "aGlobale");
    case "B":
      return consigneB(phase as "bExponentielle" | "bPolynomiale" | "bGlobale");
    case "C":
      return consigneC(phase as "cFacteurs" | "cGlobale", exercice);
    case "H":
      return consigneH(phase as "hForme" | "hNumerateur" | "hDenominateur" | "hConclure", exercice);
    case "I":
      return consigneI(phase as "iForme" | "iNumerateur" | "iDenominateur" | "iConclure", exercice);
    case "J":
      return consigneJ(phase as "jForme" | "jNumerateur" | "jDenominateur" | "jConclure", exercice);
    case "K":
      return consigneK(phase as "kForme" | "kNumerateur1" | "kDenominateur1" | "kNumerateur2" | "kDenominateur2" | "kConclure", exercice);
    case "L":
      return consigneL(phase as "lReformuler" | "lConclure", exercice);
    case "N":
      return consigneN(phase as "nCombiner" | "nConclure");
  }
}

/** Bloc "état actuel" — `null` sur le premier écran de chaque famille (rien à rappeler encore), un
 * tableau de fragments LaTeX ACCUMULÉS depuis le premier écran de la famille sinon (convention
 * CLAUDE.md : structure d'écran consigne générale → bloc données → bloc "état actuel" → bloc de
 * travail). Corrige l'audit "état actuel cumulatif" qui avait raté ce générateur : aucun des 4
 * composants d'écran (`EtapeChampLimiteExpo`/`EtapeFacteursC`/`EtapeOrdre1G`/`EtapeReponseLimite`)
 * ne référençait `etatActuel` avant ce correctif. */
export function etatActuel(exercice: ExerciceLimiteExponentielle, phase: PhaseLimiteExponentielle): string[] | null {
  if (phase === "bForme" && exercice.famille === "B") return etatActuelB(exercice, "bGlobale");
  if (phase === "cForme" && exercice.famille === "C") return etatActuelC(exercice, "cGlobale");
  switch (exercice.famille) {
    case "A":
      return etatActuelA(exercice, phase as "aExposant" | "aGlobale");
    case "B":
      return etatActuelB(exercice, phase as "bExponentielle" | "bPolynomiale" | "bGlobale");
    case "C":
      return etatActuelC(exercice, phase as "cFacteurs" | "cGlobale");
    case "H":
      return etatActuelH(exercice, phase as "hForme" | "hNumerateur" | "hDenominateur" | "hConclure");
    case "I":
      return etatActuelI(exercice, phase as "iForme" | "iNumerateur" | "iDenominateur" | "iConclure");
    case "J":
      return etatActuelJ(exercice, phase as "jForme" | "jNumerateur" | "jDenominateur" | "jConclure");
    case "K":
      return etatActuelK(exercice, phase as "kForme" | "kNumerateur1" | "kDenominateur1" | "kNumerateur2" | "kDenominateur2" | "kConclure");
    case "L":
      return etatActuelL(exercice, phase as "lReformuler" | "lConclure");
    case "N":
      return etatActuelN(exercice, phase as "nCombiner" | "nConclure");
  }
}

// ============================================================================
// Aides des familles l'Hospital (H, I, J, K) — deux niveaux : niveau 1 = la règle du cours (règle de
// l'Hospital, dérivée de la partie à dériver), niveau 2 = l'application à l'instance (la partie à
// dériver, ou la dérivée déjà obtenue). Jamais la dérivée attendue elle-même.
// ============================================================================

type RoleLHopital = "forme" | "num1" | "den1" | "num2" | "den2" | "conclure";
type NaturePartie = "exponentielle" | "affine" | "sinus" | "arctan" | "arcsin" | "carre";

function roleLHopital(phase: PhaseLimiteExponentielle): RoleLHopital {
  if (phase.endsWith("Forme")) return "forme";
  if (phase.endsWith("Conclure")) return "conclure";
  if (phase === "kNumerateur2") return "num2";
  if (phase === "kDenominateur2") return "den2";
  return phase.includes("Numerateur") ? "num1" : "den1";
}

/** Nature de la partie au numérateur (`numerateur`) ou au dénominateur. */
function naturePartie(e: ExerciceLimiteH | ExerciceLimiteI | ExerciceLimiteJ | ExerciceLimiteK, numerateur: boolean): NaturePartie {
  switch (e.famille) {
    case "H":
      return numerateur === e.expAuNumerateur ? "exponentielle" : "affine";
    case "I":
      return numerateur === e.sinAuNumerateur ? "sinus" : "exponentielle";
    case "J":
      return numerateur === e.arcAuNumerateur ? e.arcFn : "exponentielle";
    case "K":
      return numerateur === e.expAuNumerateur ? "exponentielle" : "carre";
  }
}

const REGLE_DERIVEE: Record<NaturePartie, AideAvecLatex> = {
  exponentielle: { texte: "Dérivée d'une exponentielle composée (règle de la chaîne) :", latex: "\\left(a^{u(x)}\\right)'=u'(x)\\cdot\\ln a\\cdot a^{u(x)}" },
  affine: { texte: "Dérivée d'un multiple de $x - x_0$ :", latex: "\\bigl(m(x-x_0)\\bigr)'=m" },
  sinus: { texte: "Dérivée d'un sinus composé :", latex: "\\bigl(\\sin u(x)\\bigr)'=u'(x)\\cdot\\cos u(x)" },
  arctan: { texte: "Dérivée d'une arctangente composée :", latex: "\\bigl(\\arctan u(x)\\bigr)'=\\dfrac{u'(x)}{1+u(x)^{2}}" },
  arcsin: { texte: "Dérivée d'un arcsinus composé :", latex: "\\bigl(\\arcsin u(x)\\bigr)'=\\dfrac{u'(x)}{\\sqrt{1-u(x)^{2}}}" },
  carre: { texte: "Dérivée d'un multiple de $(x - x_0)^2$ :", latex: "\\bigl(m(x-x_0)^{2}\\bigr)'=2m(x-x_0)" },
};

function aideLHopital1(phase: PhaseLimiteExponentielle, e: ExerciceLimiteH | ExerciceLimiteI | ExerciceLimiteJ | ExerciceLimiteK): AideAvecLatex {
  const role = roleLHopital(phase);
  const x0 = formatPointLimite(e.x0);
  if (role === "forme") return { texte: `Remplace x par ${x0.replace("-", "−")} dans le numérateur, puis dans le dénominateur, et compare le résultat aux formes indéterminées.`, latex: null };
  if (role === "conclure")
    return {
      texte: "Règle de l'Hospital : si numérateur et dénominateur tendent tous deux vers 0 (ou vers l'infini), la limite du quotient est celle du quotient des dérivées, si elle existe :",
      latex: "\\lim_{x\\to a}\\dfrac{f(x)}{g(x)}=\\lim_{x\\to a}\\dfrac{f'(x)}{g'(x)}",
    };
  const nature = naturePartie(e, role === "num1" || role === "num2");
  if (role === "num2" || role === "den2") {
    if (nature === "carre") return { texte: "La dérivée d'un multiple de $x - x_0$ est une constante :", latex: "\\bigl(2m(x-x_0)\\bigr)'=2m" };
    return { texte: "Dérive encore : le terme constant disparaît, la dérivée de l'exponentielle suit la même règle :", latex: "\\left(a^{u(x)}\\right)'=u'(x)\\cdot\\ln a\\cdot a^{u(x)}" };
  }
  if (e.famille === "K" && nature === "exponentielle") return { texte: "Dérive terme à terme ; la dérivée de l'exponentielle composée est :", latex: "\\left(a^{u(x)}\\right)'=u'(x)\\cdot\\ln a\\cdot a^{u(x)}" };
  return REGLE_DERIVEE[nature];
}

function aideLHopital2(phase: PhaseLimiteExponentielle, e: ExerciceLimiteH | ExerciceLimiteI | ExerciceLimiteJ | ExerciceLimiteK): AideAvecLatex {
  const role = roleLHopital(phase);
  const parties = partiesLHopital(e);
  const x0 = formatPointLimite(e.x0);
  if (role === "forme") return { texte: "Ici, le numérateur et le dénominateur sont :", latex: `f(x)=${parties.f},\\qquad g(x)=${parties.g}` };
  if (role === "num1") return { texte: "Ici, le numérateur à dériver est :", latex: `f(x)=${parties.f}` };
  if (role === "den1") return { texte: "Ici, le dénominateur à dériver est :", latex: `g(x)=${parties.g}` };
  if (role === "num2") return { texte: "Ici, la dérivée première du numérateur, à dériver encore, est :", latex: `f'(x)=${parties.f1}` };
  if (role === "den2") return { texte: "Ici, la dérivée première du dénominateur, à dériver encore, est :", latex: `g'(x)=${parties.g1}` };
  const num = e.famille === "K" ? parties.f2 : parties.f1;
  const den = e.famille === "K" ? parties.g2 : parties.g1;
  return { texte: `Ici, remplace x par ${x0.replace("-", "−")} dans le quotient des dérivées${e.famille === "K" ? " secondes" : ""} :`, latex: `\\dfrac{${num}}{${den}}` };
}

export function aideNiveau1(phase: PhaseLimiteExponentielle, exercice: ExerciceLimiteExponentielle): AideAvecLatex {
  if (phase === "bForme" || phase === "cForme") return aideForme1();
  switch (exercice.famille) {
    case "A":
      return aideA1(phase as "aExposant" | "aGlobale");
    case "B":
      return aideB1(phase as "bExponentielle" | "bPolynomiale" | "bGlobale", exercice);
    case "C":
      return aideC1(phase as "cFacteurs" | "cGlobale");
    case "H":
      return aideLHopital1(phase, exercice);
    case "I":
      return aideLHopital1(phase, exercice);
    case "J":
      return aideLHopital1(phase, exercice);
    case "K":
      return aideLHopital1(phase, exercice);
    case "L":
      return aideL1(phase as "lReformuler" | "lConclure", exercice);
    case "N":
      return aideN1(phase as "nCombiner" | "nConclure");
  }
}

export function aideNiveau2(phase: PhaseLimiteExponentielle, exercice: ExerciceLimiteExponentielle): AideAvecLatex {
  if ((phase === "bForme" || phase === "cForme") && (exercice.famille === "B" || exercice.famille === "C")) return aideForme2(exercice);
  switch (exercice.famille) {
    case "A":
      return aideA2(phase as "aExposant" | "aGlobale", exercice);
    case "B":
      return aideB2(phase as "bExponentielle" | "bPolynomiale" | "bGlobale", exercice);
    case "C":
      return aideC2(phase as "cFacteurs" | "cGlobale", exercice);
    case "H":
      return aideLHopital2(phase, exercice);
    case "I":
      return aideLHopital2(phase, exercice);
    case "J":
      return aideLHopital2(phase, exercice);
    case "K":
      return aideLHopital2(phase, exercice);
    case "L":
      return aideL2(phase as "lReformuler" | "lConclure", exercice);
    case "N":
      return aideN2(phase as "nCombiner" | "nConclure", exercice);
  }
}

// ============================================================================
// Écritures EXACTES partagées par l'écran (réponse attendue), le corrigé détaillé et la réponse
// brève — jamais un flottant brut (« 1.3862943611198906 » était affiché à l'écran).
// ============================================================================

function pgcdLimite(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x || 1;
}

/** n/d réduit, signe porté par n, d > 0. */
function reduire(n: number, d: number): [number, number] {
  const g = pgcdLimite(n, d);
  const s = d < 0 ? -1 : 1;
  return [(s * n) / g, (s * d) / g];
}

/** (n/d)·partie : « 2\ln(3) », « -\ln(3) », « \dfrac{3}{2}\ln(3) », « -\dfrac{3}{2}\ln(3) ». */
export function coefFoisPartieLatex(n: number, d: number, partie: string): string {
  const [p, q] = reduire(n, d);
  const signe = p < 0 ? "-" : "";
  const a = Math.abs(p);
  if (q === 1) return `${signe}${a === 1 ? "" : a}${partie}`;
  return `${signe}\\dfrac{${a}}{${q}}${partie}`;
}

/** (n/d)/partie : « \dfrac{2}{\ln(3)} », « -\dfrac{3}{2\ln(3)} ». */
export function coefSurPartieLatex(n: number, d: number, partie: string): string {
  const [p, q] = reduire(n, d);
  return `${p < 0 ? "-" : ""}\\dfrac{${Math.abs(p)}}{${q === 1 ? "" : q}${partie}}`;
}

/** Valeur approchée (4 chiffres significatifs, virgule décimale) d'une limite irrationnelle. */
export function approcheLimiteLatex(v: number): string {
  if (v === 0) return "0";
  let e = Math.floor(Math.log10(Math.abs(v)));
  const arr = (x: number, d: number) => {
    const f = Math.pow(10, d);
    const r = Math.round(x * f) / f;
    return Object.is(r, -0) ? 0 : r;
  };
  let m = arr(v / Math.pow(10, e), 3);
  if (Math.abs(m) >= 10) {
    e += 1;
    m = arr(v / Math.pow(10, e), 3);
  }
  if (e > -3 && e < 5) return String(arr(v, Math.max(0, 3 - e))).replace(".", "{,}");
  return `${String(m).replace(".", "{,}")}\\cdot 10^{${e}}`;
}

/** Limite finale EXACTE des familles à valeur finie (C, H, I, J, K, L, N) ; `null` pour A et B
 * (limite catégorielle, voir `formatCibleTexte`). */
export function formatLimiteExacteLatex(exercice: ExerciceLimiteExponentielle): string | null {
  switch (exercice.famille) {
    case "A":
    case "B":
      return null;
    case "C":
      return "0";
    case "H": {
      const ln = `\\ln(${exercice.base})`;
      return exercice.expAuNumerateur ? coefFoisPartieLatex(exercice.k, exercice.m, ln) : coefSurPartieLatex(exercice.m, exercice.k, ln);
    }
    case "I":
    case "J": {
      const ln = `\\ln(${exercice.base})`;
      const auNum = exercice.famille === "I" ? exercice.sinAuNumerateur : exercice.arcAuNumerateur;
      return auNum ? coefSurPartieLatex(exercice.k, exercice.m, ln) : coefFoisPartieLatex(exercice.m, exercice.k, ln);
    }
    case "K": {
      const ln2 = `\\ln^{2}(${exercice.base})`;
      return exercice.expAuNumerateur ? coefFoisPartieLatex(exercice.k * exercice.k, 2 * exercice.m, ln2) : coefSurPartieLatex(2 * exercice.m, exercice.k * exercice.k, ln2);
    }
    case "L":
      return `e^{${exercice.k * exercice.m}}`;
    case "N":
      return `${exercice.base}^{${exercice.k * exercice.m}}`;
  }
}

/** Limite finale telle que l'écran l'attend : forme exacte, puis « ≈ » valeur approchée quand elle
 * est irrationnelle (H, I, J, K, L). A et B : la cible catégorielle. */
export function formatLimiteFinaleLatex(exercice: ExerciceLimiteExponentielle): string {
  if (exercice.famille === "A" || exercice.famille === "B") return formatCibleTexte(exercice.limiteGlobale);
  const exacte = formatLimiteExacteLatex(exercice) as string;
  if (exercice.famille === "C" || exercice.famille === "N") return exacte;
  return `${exacte}\\approx ${approcheLimiteLatex(exercice.limiteFinale)}`;
}

/** Numérateur f(x), dénominateur g(x) et leurs dérivées (l'Hospital, familles H, I, J, K) — mêmes
 * écritures que les aides et le bloc « état actuel » de l'écran. */
export function partiesLHopital(exercice: ExerciceLimiteH | ExerciceLimiteI | ExerciceLimiteJ | ExerciceLimiteK): { f: string; g: string; f1: string; g1: string; f2?: string; g2?: string } {
  switch (exercice.famille) {
    case "H": {
      const exp = formatPartieExponentielleH(exercice);
      const poly = formatKFoisDecalage(exercice.m, exercice.x0);
      const dExp = formatDeriveePartieExponentielleH(exercice);
      const dPoly = `${exercice.m}`;
      return exercice.expAuNumerateur ? { f: exp, g: poly, f1: dExp, g1: dPoly } : { f: poly, g: exp, f1: dPoly, g1: dExp };
    }
    case "I": {
      const sin = formatSinI(exercice);
      const exp = formatPartieExponentielleI(exercice);
      const dSin = formatDeriveeSinI(exercice);
      const dExp = formatDeriveePartieExponentielleI(exercice);
      return exercice.sinAuNumerateur ? { f: sin, g: exp, f1: dSin, g1: dExp } : { f: exp, g: sin, f1: dExp, g1: dSin };
    }
    case "J": {
      const arc = formatArcFnJ(exercice);
      const exp = formatPartieExponentielleJ(exercice);
      const dArc = formatDeriveeArcFnJ(exercice);
      const dExp = formatDeriveePartieExponentielleJ(exercice);
      return exercice.arcAuNumerateur ? { f: arc, g: exp, f1: dArc, g1: dExp } : { f: exp, g: arc, f1: dExp, g1: dArc };
    }
    case "K": {
      const exp = formatPartieExponentielleK(exercice);
      const poly = `${exercice.m === 1 ? "" : exercice.m === -1 ? "-" : exercice.m}${exercice.x0 === 0 ? "x^2" : `${formatDecalageX(exercice.x0)}^2`}`;
      const d1Exp = formatDerivee1ExpK(exercice);
      const d1Poly = formatDerivee1PolyK(exercice);
      const d2Exp = formatDerivee2ExpK(exercice);
      const d2Poly = `${2 * exercice.m}`;
      return exercice.expAuNumerateur ? { f: exp, g: poly, f1: d1Exp, g1: d1Poly, f2: d2Exp, g2: d2Poly } : { f: poly, g: exp, f1: d1Poly, g1: d1Exp, f2: d2Poly, g2: d2Exp };
    }
  }
}

/** Formes reformulées confirmées par l'écran (L : pivot, N : une seule puissance). */
export function formeReformuleeLatex(exercice: ExerciceLimiteExponentielle): string | null {
  if (exercice.famille === "L") return formatFormeReformuleeL(exercice);
  if (exercice.famille === "N") return formatFormeCombineeN(exercice);
  return null;
}

export { formatDecalageX as decalageXLatex, formatKFoisDecalage as kFoisDecalageLatex, formatKx as kxLatex, fractionSurX as fractionSurXLatex, formatFonctionA as fonctionALatex, formatFonctionB as fonctionBLatex, formatGDeXLatex as gDeXLatex };
