/**
 * `56gen128` — « Plans perpendiculaires » (5e (6h), « Orthogonalité dans l'espace », plans perpendiculaires ; manuel :
 * exploration 3, exercice 3 — parallélépipède rectangle à deux faces carrées BCGF et ADHE, « le plan contenant DG et
 * perpendiculaire à ABF »). Chantier GÉNÉRATEURS du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : deux plans sont perpendiculaires si l'un contient une droite perpendiculaire à l'autre. Pour
 *   (A) VÉRIFIER si β ⊥ α : chercher dans β une droite perpendiculaire à α — ou montrer qu'il n'y en a pas : la
 *   perpendiculaire à α menée par un point X de β n'est pas dans β (si β ⊥ α, elle y serait : deux droites
 *   perpendiculaires à un même plan sont parallèles). Pour (B) CONSTRUIRE le plan qui contient une droite l et qui est
 *   perpendiculaire à α : mener par un point de l la perpendiculaire p à α, puis prendre le plan (l, p).
 * - Pièges : prendre une droite de β seulement orthogonale à UNE droite de α ; confondre « perpendiculaire à α » et
 *   « parallèle à α » ; un plan qui contient l mais pas la perpendiculaire ; croire que deux plans sécants « qui ont
 *   l'air droits » sont perpendiculaires (faces carrées ou non, plans diagonaux).
 * - Écrans : (A) verdict (choix), puis la droite qui le justifie, désignée SUR LA FIGURE (une droite de β perpendiculaire
 *   à α, ou la perpendiculaire à α menée par X) ; (B) la perpendiculaire p (désignée), puis le plan (désigné : trois
 *   sommets). Deux écrans dans les deux variantes.
 * - Aides : 1) définition / méthode ; 2) posée pour l'instance (un sommet de départ, les droites du plan) — jamais la
 *   réponse.
 * - Vérification exacte (normales des plans en coordonnées internes) ; toute droite ou tout triplet de sommets juste
 *   est accepté.
 * - Solides : cube (40 %) ou parallélépipède rectangle à deux faces carrées BCGF et ADHE (comme le manuel). Plans α
 *   dont la perpendiculaire passe par des sommets (faces, plans diagonaux, plans de triangles du cube).
 */
import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Droite, Plan, Scene } from "../communOrthogonalite";
import {
  creerScene,
  droiteDansPlan,
  droitesDesSommets,
  nomPlan,
  parmi,
  perpPlan,
  plansDesSommets,
  plansParalleles,
  plansPerp,
  pointDansPlan,
  position,
  P,
  SOMMETS,
  sommetsDuPlan,
} from "../communOrthogonalite";
import { COULEURS, construireFigure } from "../communOrthogonalite/figure";

export type VariantePP = "verifier" | "construire";

export const CATALOGUE_VARIANTES: { id: VariantePP; label: string }[] = [
  { id: "verifier", label: "Ces deux plans sont-ils perpendiculaires ?" },
  { id: "construire", label: "Le plan qui contient une droite et est perpendiculaire à un plan" },
];

export interface ExercicePP {
  variante: VariantePP;
  scene: Scene;
  alpha: Plan;
  /** (A) le plan β ; (B) le plan cherché π. */
  beta: Plan;
  /** (A) verdict β ⊥ α. (B) toujours vrai. */
  perp: boolean;
  /** (B) la droite l donnée. */
  l: Droite | null;
  /** (A, non) le point X de β par lequel on mène la perpendiculaire ; (A, oui) l'origine conseillée ; (B) le point de l. */
  x: string;
  /** Exemple de bonne droite : (A, oui) droite de β ⊥ α ; (A, non) la perpendiculaire à α par X ; (B) p. */
  g: Droite;
  exempleDroite: string;
  exemplePlan: string;
  svg: string;
  touchable: FigureSommets;
}

const DIMS_MANUEL: [number, number, number][] = [
  [6, 4, 4],
  [5, 3, 3],
  [6, 3, 3],
  [7, 4, 4],
];

/** Droites joignant deux sommets et perpendiculaires au plan. */
export const perpendiculairesSommets = (s: Scene, pl: Plan): Droite[] => droitesDesSommets().filter((g) => perpPlan(s, g, pl));

function sceneAleatoirePP(): Scene {
  if (Math.random() < 0.4) {
    const c = parmi([3, 4, 5, 6]);
    return creerScene([c, c, c]);
  }
  return creerScene(parmi(DIMS_MANUEL));
}

function figure(s: Scene, alpha: Plan, beta: Plan | null, l: Droite | null) {
  return construireFigure(s, {
    plans: [{ pl: alpha, couleur: COULEURS.alpha, nom: "α" }, ...(beta ? [{ pl: beta, couleur: COULEURS.beta, nom: "β" }] : [])],
    droites: l ? [{ d: l, couleur: COULEURS.d1, nom: "l" }] : [],
    extras: [],
  });
}

function verifier(): ExercicePP | null {
  const s = sceneAleatoirePP();
  const perp = Math.random() < 0.5;
  const plans = plansDesSommets(s);
  const cand: { alpha: Plan; beta: Plan; x: string; g: Droite }[] = [];
  for (const alpha of plans) {
    const perps = perpendiculairesSommets(s, alpha);
    if (perps.length === 0) continue;
    for (const beta of plans) {
      if (beta === alpha || plansParalleles(s, alpha, beta)) continue;
      if (plansPerp(s, alpha, beta) !== perp) continue;
      if (perp) {
        const dansBeta = perps.filter((g) => droiteDansPlan(s, g, beta));
        if (dansBeta.length === 0) continue;
        const g = parmi(dansBeta);
        cand.push({ alpha, beta, x: g[0], g });
      } else {
        const issues = perps.filter((g) => g.some((n) => beta.includes(n)));
        if (issues.length === 0) continue;
        const g = parmi(issues);
        const x = g.find((n) => beta.includes(n))!;
        cand.push({ alpha, beta, x, g: (g[0] === x ? g : [g[1], g[0]]) as Droite });
      }
    }
  }
  if (cand.length === 0) return null;
  const c = parmi(cand);
  const alpha = nomPlan(s, c.alpha).split("");
  const beta = nomPlan(s, c.beta).split("");
  const mauvaises = droitesDesSommets().filter((g) => !perpPlan(s, g, alpha));
  const ex = parmi(mauvaises);
  const { svg, touchable } = figure(s, alpha, beta, null);
  return { variante: "verifier", scene: s, alpha, beta, perp, l: null, x: c.x, g: c.g, exempleDroite: `${ex[0]}${ex[1]}`, exemplePlan: "", svg, touchable };
}

function construire(): ExercicePP | null {
  const s = sceneAleatoirePP();
  const plans = plansDesSommets(s);
  const cand: { alpha: Plan; l: Droite; p: Droite; x: string }[] = [];
  for (const alpha of plans) {
    const perps = perpendiculairesSommets(s, alpha);
    if (perps.length === 0) continue;
    for (const l of droitesDesSommets()) {
      if (perpPlan(s, l, alpha)) continue;
      const coupe = perps.filter((p) => position(s, p, l) === "secantes" && p.some((n) => l.includes(n)));
      if (coupe.length === 0) continue;
      const p = parmi(coupe);
      const x = p.find((n) => l.includes(n))!;
      cand.push({ alpha, l, p: (p[0] === x ? p : [p[1], p[0]]) as Droite, x });
    }
  }
  if (cand.length === 0) return null;
  const c = parmi(cand);
  const alpha = nomPlan(s, c.alpha).split("");
  const pi = sommetsDuPlan(s, [c.l[0], c.l[1], c.p[0] === c.x ? c.p[1] : c.p[0]]);
  const mauvaises = droitesDesSommets().filter((g) => !perpPlan(s, g, alpha));
  const ex = parmi(mauvaises);
  const autresPlans = plans.filter((pl) => !pl.every((n) => pointDansPlan(s, P(s, n), pi)) && !plansPerp(s, pl, alpha));
  const exP = parmi(autresPlans);
  const { svg, touchable } = figure(s, alpha, null, c.l);
  return {
    variante: "construire",
    scene: s,
    alpha,
    beta: pi,
    perp: true,
    l: c.l,
    x: c.x,
    g: c.p,
    exempleDroite: `${ex[0]}${ex[1]}`,
    exemplePlan: exP.slice(0, 3).join(""),
    svg,
    touchable,
  };
}

function tirer(v: VariantePP): ExercicePP {
  for (let k = 0; k < 60; k++) {
    const e = v === "verifier" ? verifier() : construire();
    if (e) return e;
  }
  throw new Error("56gen128 : tirage impossible");
}

export function construireAvecVarianteId(id: string): ExercicePP {
  return tirer((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "verifier") as VariantePP);
}

/** Tirage libre : vérifier 60 %, construire 40 %. */
export function genererExercicePP(): ExercicePP {
  return tirer(Math.random() < 0.6 ? "verifier" : "construire");
}

export const tousLesSommets = SOMMETS;
