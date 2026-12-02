// Copie 5e (6h) de `5e-4h/ui5e/formatGeometrieCercle.ts` (56gen32 ← 5gen12, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche présentation (5e) — consignes/labels/aides pour 5gen12 ("Problèmes de géométrie du
 * cercle"). Les 17 écrans possibles (répartis sur 3 scénarios survivants — A2/A4 supprimés) ont
 * tous la même forme (un champ texte libre, une cible numérique) — ce module fournit donc, PAR
 * PHASE, un label court, une consigne, une aide niveau 1 (rappel de formule) et une aide niveau 2
 * (formule substituée avec les vraies valeurs de l'instance, jamais le résultat final calculé) —
 * absente pour les 3 écrans dont l'aide niveau 2 a été retirée (voir `PHASES_AIDE_MAX_1`,
 * `moteur5e/sessionGeometrieCercle.ts`).
 */
import type { ExerciceGeometrieCercle, ExerciceLentille, ExerciceSecteurBalaye, ExerciceSegmentCirculaire, ScenarioGeometrieCercle } from "../../../../5e-4h/core5e/geometrieCercle.types";
import type { PhaseGeometrieCercle } from "../../../../5e-4h/moteur5e/typesGeometrieCercle";

/** Nombre arrondi à `decimales` décimales, en notation LaTeX à virgule décimale (`{,}`). */
function nombreLatex(v: number, decimales: number): string {
  const f = 10 ** decimales;
  const r = Math.round(v * f) / f;
  return String(Object.is(r, -0) ? 0 : r).replace(".", "{,}");
}

/** Valeur plus précise (réutilisable aux écrans suivants), puis l'arrondi DEMANDÉ par la consigne
 * (θ au dixième, aire à l'unité) : « θ ≈ 1,6961 ≈ 1,7 » (audit 5e ch. 2, point 44). Avant :
 * « θ ≈ 1,7 (1,6961) », deux nombres juxtaposés qui se lisaient comme un produit. */
function valeurArrondieLatex(v: number, decimales: number, decimalesPrecises: number): string {
  const precise = nombreLatex(v, decimalesPrecises);
  const arrondi = nombreLatex(v, decimales);
  return precise === arrondi ? `\\approx ${arrondi}` : `\\approx ${precise} \\approx ${arrondi}`;
}
function angleLatex(v: number): string {
  return valeurArrondieLatex(v, 1, 4);
}
function aireLatex(v: number): string {
  return valeurArrondieLatex(v, 0, 2);
}

// ============================================================================
// Consigne générale + bloc de données — par scénario.
// ============================================================================

export function consigneGenerale(exercice: ExerciceGeometrieCercle): string {
  switch (exercice.scenario) {
    case "secteurBalaye":
      return "Détermine l'aire du secteur balayé d'un angle θ entre les rayons r₁ et r₂.";
    case "segmentCirculaire":
      return "Détermine l'aire du segment circulaire délimité par la corde de longueur c et l'arc de rayon r.";
    case "lentille":
      return "Deux cercles de rayons r₁ et r₂ se coupent : la corde commune mesure c, et les centres des deux cercles sont de part et d'autre de cette corde. Détermine l'aire de la lentille (la zone commune aux deux cercles).";
  }
}

/** Chaque donnée est un ITEM SÉPARÉ (jamais un unique bloc `\quad`-joint) — affiché un par ligne
 * (convention énoncé, `equation-box-donnees`), jamais côte à côte. */
function formatDonneesSecteurBalaye(ex: ExerciceSecteurBalaye): string[] {
  return [`\\theta=${ex.thetaDeg}°`, `r_1=${ex.r1}`, `r_2=${ex.r2}`];
}
function formatDonneesSegmentCirculaire(ex: ExerciceSegmentCirculaire): string[] {
  return [`r=${ex.r}`, `c=${nombreLatex(ex.c, 2)}`];
}
function formatDonneesLentille(ex: ExerciceLentille): string[] {
  return [`r_1=${ex.segment1.r}`, `r_2=${ex.segment2.r}`, `c=${nombreLatex(ex.c, 2)}`];
}

export function blocDonneesLatex(exercice: ExerciceGeometrieCercle): string[] {
  switch (exercice.scenario) {
    case "secteurBalaye":
      return formatDonneesSecteurBalaye(exercice);
    case "segmentCirculaire":
      return formatDonneesSegmentCirculaire(exercice);
    case "lentille":
      return formatDonneesLentille(exercice);
  }
}

// ============================================================================
// Label / consigne / aides — par phase.
// ============================================================================

const LABELS: Record<PhaseGeometrieCercle, string> = {
  conversionRad: "θ (radians) =",
  aireGrandSecteur: "A₁ =",
  airePetitSecteur: "A₂ =",
  aireBalayee: "A =",
  angleTheta: "θ (radians) =",
  aireSecteur: "Aire du secteur =",
  aireTriangle: "Aire du triangle =",
  aireSegment: "Aire du segment =",
  angle1: "θ₁ (radians) =",
  secteur1: "Aire du secteur 1 =",
  triangle1: "Aire du triangle 1 =",
  segmentAire1: "Aire du segment 1 =",
  angle2: "θ₂ (radians) =",
  secteur2: "Aire du secteur 2 =",
  triangle2: "Aire du triangle 2 =",
  segmentAire2: "Aire du segment 2 =",
  aireLentille: "Aire de la lentille =",
};

export function labelPhase(phase: PhaseGeometrieCercle): string {
  return LABELS[phase];
}

const CONSIGNES: Record<PhaseGeometrieCercle, string> = {
  conversionRad: "Convertis θ en radians (arrondis au dixième de radian près).",
  aireGrandSecteur: "Calcule l'aire A₁ du grand secteur (arrondis à l'unité près).",
  airePetitSecteur: "Calcule l'aire A₂ du petit secteur (arrondis à l'unité près).",
  aireBalayee: "Calcule l'aire balayée A (arrondis à l'unité près).",
  angleTheta: "Utilise la loi des cosinus sur le triangle isocèle rayon-rayon-corde pour trouver θ en radians (arrondis au dixième de radian près).",
  aireSecteur: "Calcule l'aire du secteur correspondant (arrondis à l'unité près).",
  aireTriangle: "Calcule l'aire du triangle isocèle formé par les 2 rayons et la corde (arrondis à l'unité près).",
  aireSegment: "Calcule l'aire du segment circulaire (arrondis à l'unité près).",
  angle1: "Loi des cosinus sur le premier cercle (rayon r₁) : trouve θ₁ en radians (arrondis au dixième de radian près).",
  secteur1: "Aire du secteur du premier cercle (arrondis à l'unité près).",
  triangle1: "Aire du triangle isocèle du premier cercle (arrondis à l'unité près).",
  segmentAire1: "Calcule l'aire du segment circulaire du premier cercle (arrondis à l'unité près).",
  angle2: "Loi des cosinus sur le second cercle (rayon r₂) : trouve θ₂ en radians (arrondis au dixième de radian près).",
  secteur2: "Aire du secteur du second cercle (arrondis à l'unité près).",
  triangle2: "Aire du triangle isocèle du second cercle (arrondis à l'unité près).",
  segmentAire2: "Calcule l'aire du segment circulaire du second cercle (arrondis à l'unité près).",
  aireLentille: "Aire de la lentille : segment 1 + segment 2 (arrondis à l'unité près).",
};

export function consignePhase(_exercice: ExerciceGeometrieCercle, phase: PhaseGeometrieCercle): string {
  return CONSIGNES[phase];
}

/** Aide de niveau 1 : une phrase qui se termine par « : », la formule en KaTeX — jamais écrite au
 * clavier (l'ancienne version affichait « θ(rad) = θ(°) × π/180 », « A=½r²θ », « θ=acos(...) » en
 * texte brut). Mêmes formules que « Ce qu'on utilise » du corrigé détaillé. */
export interface AideAvecLatexGeometrieCercle {
  texte: string;
  latex: string;
}

const SECTEUR = "Aire d'un secteur circulaire, avec l'angle en radians :";
const TRIANGLE = "Aire du triangle formé par les deux rayons et la corde (angle en radians) :";
const SEGMENT = "Le segment circulaire est le secteur moins le triangle (le triangle est toujours à l'intérieur du secteur) :";
const COSINUS = "Loi des cosinus dans le triangle rayon–rayon–corde, puis la touche cos⁻¹ de la calculatrice (en mode radian) :";

const AIDES_NIVEAU1: Record<PhaseGeometrieCercle, AideAvecLatexGeometrieCercle> = {
  conversionRad: { texte: "Conversion des degrés en radians :", latex: "\\theta_{rad}=\\theta°\\times\\dfrac{\\pi}{180}" },
  aireGrandSecteur: { texte: SECTEUR, latex: "A_1=\\dfrac{1}{2}r_1^2\\theta" },
  airePetitSecteur: { texte: SECTEUR, latex: "A_2=\\dfrac{1}{2}r_2^2\\theta" },
  aireBalayee: { texte: "L'aire balayée est la différence entre les deux secteurs déjà calculés :", latex: "A=A_1-A_2" },
  angleTheta: { texte: COSINUS, latex: "\\cos\\theta=\\dfrac{2r^2-c^2}{2r^2}" },
  aireSecteur: { texte: SECTEUR, latex: "A_{secteur}=\\dfrac{1}{2}r^2\\theta" },
  aireTriangle: { texte: TRIANGLE, latex: "A_{triangle}=\\dfrac{1}{2}r^2\\sin\\theta" },
  aireSegment: { texte: SEGMENT, latex: "A_{segment}=A_{secteur}-A_{triangle}" },
  angle1: { texte: COSINUS, latex: "\\cos\\theta_1=\\dfrac{2r_1^2-c^2}{2r_1^2}" },
  secteur1: { texte: SECTEUR, latex: "A_{secteur,1}=\\dfrac{1}{2}r_1^2\\theta_1" },
  triangle1: { texte: TRIANGLE, latex: "A_{triangle,1}=\\dfrac{1}{2}r_1^2\\sin\\theta_1" },
  segmentAire1: { texte: SEGMENT, latex: "A_{segment,1}=A_{secteur,1}-A_{triangle,1}" },
  angle2: { texte: COSINUS, latex: "\\cos\\theta_2=\\dfrac{2r_2^2-c^2}{2r_2^2}" },
  secteur2: { texte: SECTEUR, latex: "A_{secteur,2}=\\dfrac{1}{2}r_2^2\\theta_2" },
  triangle2: { texte: TRIANGLE, latex: "A_{triangle,2}=\\dfrac{1}{2}r_2^2\\sin\\theta_2" },
  segmentAire2: { texte: SEGMENT, latex: "A_{segment,2}=A_{secteur,2}-A_{triangle,2}" },
  aireLentille: { texte: "La lentille est la réunion des deux segments circulaires, un par cercle :", latex: "A_{lentille}=A_{segment,1}+A_{segment,2}" },
};

export function texteAideNiveau1(phase: PhaseGeometrieCercle): AideAvecLatexGeometrieCercle {
  return AIDES_NIVEAU1[phase];
}

/** Aide niveau 2 — formule substituée avec les VRAIES valeurs de l'instance, jamais le résultat
 * final calculé (même convention que le reste de la plateforme). */
// ============================================================================
// Bloc "état actuel" (écran, à partir du 2e de chaque scénario) + récapitulatif final (chaque
// écran réellement traversé) — les deux réutilisent la MÊME primitive `formatValeurPhaseLatex`
// (un fragment "symbole = valeur" par phase, dérivé PUREMENT de `exercice`, jamais de la saisie
// brute de l'élève — même convention que le reste de la plateforme : un écran n'est atteint qu'une
// fois l'écran précédent réellement résolu, correctement ou par révélation, donc `exercice.xxx` est
// toujours la vraie valeur canonique), la seule différence étant la TRANCHE de phases considérée
// (état actuel : celles strictement avant la phase courante ; récapitulatif : toutes celles du
// scénario). `PHASES_PAR_SCENARIO` réplique volontairement `ORDRE_PHASES`
// (`moteur5e/typesGeometrieCercle.ts`, non exportée) plutôt que de l'importer — même principe de
// duplication déjà établi ailleurs sur la plateforme pour ce type de petite table réutilisée
// uniquement côté présentation (ex. la "convention arrondie" répliquée localement dans plusieurs
// moteurs).
// ============================================================================

const PHASES_PAR_SCENARIO: Record<ScenarioGeometrieCercle, PhaseGeometrieCercle[]> = {
  secteurBalaye: ["conversionRad", "aireGrandSecteur", "airePetitSecteur", "aireBalayee"],
  segmentCirculaire: ["angleTheta", "aireSecteur", "aireTriangle", "aireSegment"],
  lentille: ["angle1", "secteur1", "triangle1", "segmentAire1", "angle2", "secteur2", "triangle2", "segmentAire2", "aireLentille"],
};

/** Liste ordonnée des phases d'un scénario donné — consommée par le récapitulatif final (une ligne
 * par phase) et, en interne, par `formatTermesEtatActuelGeometrieCercle`. */
export function phasesDuScenario(scenario: ScenarioGeometrieCercle): PhaseGeometrieCercle[] {
  return PHASES_PAR_SCENARIO[scenario];
}

/** Fragment KaTeX "symbole = valeur" pour UNE phase donnée — même notation que `blocDonneesLatex`/
 * `texteAideNiveau2` (θ en `\theta`, degré en `°` littéral, sous-scripts `_1`/`_{secteur}`...).
 * Consommé à la fois pour l'état actuel (phases déjà confirmées) et pour le récapitulatif final
 * (n'importe quelle phase du scénario, y compris la dernière). θ affiché EN RADIANS pour
 * `angleTheta`/`angle1`/`angle2` (jamais en degrés — cohérent avec la cible directe en radians de
 * ces 3 écrans, C.3/C.4). */
export function formatValeurPhaseLatex(exercice: ExerciceGeometrieCercle, phase: PhaseGeometrieCercle): string {
  switch (exercice.scenario) {
    case "secteurBalaye":
      switch (phase) {
        case "conversionRad":
          return `\\theta_{rad} ${angleLatex(exercice.thetaRad)}`;
        case "aireGrandSecteur":
          return `A_1 ${aireLatex(exercice.aireGrandSecteur)}`;
        case "airePetitSecteur":
          return `A_2 ${aireLatex(exercice.airePetitSecteur)}`;
        case "aireBalayee":
          return `A_1-A_2 ${aireLatex(exercice.aireBalayee)}`;
        default:
          return "";
      }
    case "segmentCirculaire":
      switch (phase) {
        case "angleTheta":
          return `\\theta ${angleLatex(exercice.thetaRad)}`;
        case "aireSecteur":
          return `A_{secteur} ${aireLatex(exercice.aireSecteur)}`;
        case "aireTriangle":
          return `A_{triangle} ${aireLatex(exercice.aireTriangle)}`;
        case "aireSegment":
          return `A_{segment} ${aireLatex(exercice.aireSegment)}`;
        default:
          return "";
      }
    case "lentille":
      switch (phase) {
        case "angle1":
          return `\\theta_1 ${angleLatex(exercice.segment1.thetaRad)}`;
        case "secteur1":
          return `A_{secteur,1} ${aireLatex(exercice.segment1.aireSecteur)}`;
        case "triangle1":
          return `A_{triangle,1} ${aireLatex(exercice.segment1.aireTriangle)}`;
        case "segmentAire1":
          return `A_{segment,1} ${aireLatex(exercice.segment1.aireSegment)}`;
        case "angle2":
          return `\\theta_2 ${angleLatex(exercice.segment2.thetaRad)}`;
        case "secteur2":
          return `A_{secteur,2} ${aireLatex(exercice.segment2.aireSecteur)}`;
        case "triangle2":
          return `A_{triangle,2} ${aireLatex(exercice.segment2.aireTriangle)}`;
        case "segmentAire2":
          return `A_{segment,2} ${aireLatex(exercice.segment2.aireSegment)}`;
        case "aireLentille":
          return `A_{lentille} ${aireLatex(exercice.aireLentille)}`;
        default:
          return "";
      }
  }
}

/** Bloc "état actuel" — `[]` sur le premier écran de chaque scénario (rien rendu, même principe que
 * `EtatActuelPanel` partout ailleurs sur la plateforme), sinon un fragment par phase déjà confirmée
 * dans CETTE séquence. */
export function formatTermesEtatActuelGeometrieCercle(exercice: ExerciceGeometrieCercle, phase: PhaseGeometrieCercle): string[] {
  const phases = PHASES_PAR_SCENARIO[exercice.scenario];
  const index = phases.indexOf(phase);
  return phases.slice(0, index).map((p) => formatValeurPhaseLatex(exercice, p));
}

/** Label court pour une ligne du récapitulatif final — dérive de `labelPhase` (label de champ, ex.
 * "θ (rad) =") en retirant le "=" final (le récapitulatif n'a jamais de champ à remplir, seulement
 * une catégorie à nommer, comme "CE"/"domf" côté 5gen1). */
export function labelRecapPhase(phase: PhaseGeometrieCercle): string {
  return LABELS[phase].replace(/\s*=\s*$/, "");
}

/** Aide niveau 2 — absente (retourne "") pour `aireSegment`/`segmentAire1`/`segmentAire2` : l'aide
 * niveau 2 de ces 3 écrans a été retirée (voir `PHASES_AIDE_MAX_1`,
 * `moteur5e/sessionGeometrieCercle.ts`) car elle ne faisait que reposer la soustraction déjà donnée
 * par l'aide niveau 1 ("secteur − triangle"), sans rien ajouter — jamais atteinte en pratique
 * (`niveauAideMaxGeometrieCercle` plafonne ces écrans à 1), retirée du switch par cohérence. */
export function texteAideNiveau2(exercice: ExerciceGeometrieCercle, phase: PhaseGeometrieCercle): string {
  switch (exercice.scenario) {
    case "secteurBalaye":
      switch (phase) {
        case "conversionRad":
          return `\\theta = ${exercice.thetaDeg} \\times \\dfrac{\\pi}{180}`;
        case "aireGrandSecteur":
          return `A_1 = \\dfrac{1}{2} \\times ${exercice.r1}^2 \\times \\theta`;
        case "airePetitSecteur":
          return `A_2 = \\dfrac{1}{2} \\times ${exercice.r2}^2 \\times \\theta`;
        case "aireBalayee":
          return `A_1 - A_2 \\approx ${nombreLatex(exercice.aireGrandSecteur, 2)} - ${nombreLatex(exercice.airePetitSecteur, 2)}`;
        default:
          return "";
      }
    case "segmentCirculaire":
      switch (phase) {
        case "angleTheta":
          return `\\cos\\theta = \\dfrac{2\\times${exercice.r}^2 - ${nombreLatex(exercice.c, 2)}^2}{2\\times${exercice.r}^2}`;
        case "aireSecteur":
          return `A = \\dfrac{1}{2} \\times ${exercice.r}^2 \\times \\theta_{rad}`;
        case "aireTriangle":
          return `A \\approx \\dfrac{1}{2} \\times ${exercice.r}^2 \\times \\sin(${nombreLatex(exercice.thetaRad, 4)})`;
        case "aireSegment":
          return `A \\approx ${nombreLatex(exercice.aireSecteur, 2)} - ${nombreLatex(exercice.aireTriangle, 2)}`;
        default:
          return "";
      }
    case "lentille":
      switch (phase) {
        case "angle1":
          return `\\cos\\theta_1 = \\dfrac{2\\times${exercice.segment1.r}^2 - ${nombreLatex(exercice.c, 2)}^2}{2\\times${exercice.segment1.r}^2}`;
        case "secteur1":
          return `A = \\dfrac{1}{2} \\times ${exercice.segment1.r}^2 \\times \\theta_{1,rad}`;
        case "triangle1":
          return `A \\approx \\dfrac{1}{2} \\times ${exercice.segment1.r}^2 \\times \\sin(${nombreLatex(exercice.segment1.thetaRad, 4)})`;
        case "segmentAire1":
          return `A \\approx ${nombreLatex(exercice.segment1.aireSecteur, 2)} - ${nombreLatex(exercice.segment1.aireTriangle, 2)}`;
        case "angle2":
          return `\\cos\\theta_2 = \\dfrac{2\\times${exercice.segment2.r}^2 - ${nombreLatex(exercice.c, 2)}^2}{2\\times${exercice.segment2.r}^2}`;
        case "secteur2":
          return `A = \\dfrac{1}{2} \\times ${exercice.segment2.r}^2 \\times \\theta_{2,rad}`;
        case "triangle2":
          return `A \\approx \\dfrac{1}{2} \\times ${exercice.segment2.r}^2 \\times \\sin(${nombreLatex(exercice.segment2.thetaRad, 4)})`;
        case "segmentAire2":
          return `A \\approx ${nombreLatex(exercice.segment2.aireSecteur, 2)} - ${nombreLatex(exercice.segment2.aireTriangle, 2)}`;
        case "aireLentille":
          return `${nombreLatex(exercice.segment1.aireSegment, 2)} + ${nombreLatex(exercice.segment2.aireSegment, 2)}`;
        default:
          return "";
      }
  }
}
