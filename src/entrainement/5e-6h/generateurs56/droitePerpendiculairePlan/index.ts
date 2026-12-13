/**
 * `56gen127` — « Droite perpendiculaire à un plan ? » (5e (6h), « Orthogonalité dans l'espace », droite perpendiculaire à
 * un plan ; manuel : synthèse 2 (critère), exercice 6 — la diagonale AG d'un cube est perpendiculaire au plan BDE).
 * Chantier GÉNÉRATEURS du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) conjecturer d ⊥ α ou non, sur la figure ; (2) justifier — par le CRITÈRE : deux droites SÉCANTES
 *   du plan α orthogonales à d suffisent ; pour « non », UNE droite de α non orthogonale à d suffit (sinon d serait
 *   orthogonale à toutes les droites de α).
 * - Pièges : (1) croire qu'une droite « qui a l'air verticale » ou qui traverse le plan lui est perpendiculaire ; une
 *   même configuration est vraie dans le cube et fausse dans un parallélépipède (AG et BDE) ; (2) une seule droite
 *   orthogonale (« ça suffit ») ; deux droites PARALLÈLES de α ; une droite qui n'est pas dans α (un sommet hors du
 *   plan) ; pour « non », une droite de α qui EST orthogonale à d.
 * - Écrans : DEUX — le verdict (choix fermé, une tentative), puis la justification désignée SUR LA FIGURE (décision du
 *   professeur du 13/12/2026 : l'élève touche les sommets ; deux droites si d ⊥ α, une sinon ; trois tentatives). Le
 *   nombre d'écrans ne trahit pas le verdict ; l'écran 2 suit le verdict déjà corrigé.
 * - Aides : 1) le critère (ou « une droite non orthogonale suffit ») ; 2) posée pour l'instance (les droites de α qui
 *   joignent deux sommets, un sommet de départ) — jamais la réponse.
 * - Vérification : exacte (coordonnées internes) ; toute paire juste est acceptée (une droite AG = GA).
 * - Variantes : `cube`, `pave` (parallélépipède rectangle, dimensions données) ; verdict tiré AVANT (½ – ½) ; d plutôt
 *   une diagonale (arête ⊥ face : rare) ; « non » seulement si une droite de α au moins est orthogonale à d (le piège
 *   « une seule droite suffit » existe toujours).
 */
import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Droite, Plan, Scene } from "../communOrthogonalite";
import { DIMS_PAVES, COTES_CUBE, creerScene, droiteDansPlan, droitesDesSommets, droitesDuPlan, nomPlan, orthogonales, parmi, perpPlan, plansDesSommets, selonPoids, typeDroite } from "../communOrthogonalite";
import { COULEURS, construireFigure } from "../communOrthogonalite/figure";
import { deuxDroitesDuPlanOrthogonales } from "../communOrthogonalite/justifications";

export type VarianteDP = "cube" | "pave";

export const CATALOGUE_VARIANTES: { id: VarianteDP; label: string }[] = [
  { id: "cube", label: "Dans un cube" },
  { id: "pave", label: "Dans un parallélépipède rectangle" },
];

export interface ExerciceDP {
  variante: VarianteDP;
  scene: Scene;
  d: Droite;
  /** Sommets du plan α, dans l'ordre du polygone. */
  alpha: Plan;
  perp: boolean;
  /** Droites de α (deux sommets). */
  droitesAlpha: Droite[];
  /** Exemple de justification : deux droites sécantes de α orthogonales à d, ou une droite de α non orthogonale à d. */
  exemple: Droite[];
  /** Exemple du champ (« ex : … ») : une droite qui n'est PAS une bonne réponse (hors de α). */
  exempleChamp: string;
  svg: string;
  touchable: FigureSommets;
}

const POIDS_TYPE = { arete: 1, diagFace: 3, diagSolide: 4 } as const;

function construire(variante: VarianteDP): ExerciceDP {
  for (let essai = 0; essai < 80; essai++) {
    const cube = variante === "cube";
    const c = parmi(COTES_CUBE);
    const scene = cube ? creerScene([c, c, c]) : creerScene(parmi(DIMS_PAVES));
    const perp = Math.random() < 0.5;
    const cand: { d: Droite; pl: Plan; poids: number }[] = [];
    for (const pl of plansDesSommets(scene)) {
      const lignes = droitesDuPlan(scene, pl);
      for (const d of droitesDesSommets()) {
        if (droiteDansPlan(scene, d, pl)) continue;
        const estPerp = perpPlan(scene, d, pl);
        if (estPerp !== perp) continue;
        if (!estPerp && !lignes.some((g) => orthogonales(scene, g, d))) continue;
        cand.push({ d, pl, poids: POIDS_TYPE[typeDroite(scene, d)] });
      }
    }
    if (cand.length === 0) continue;
    const { d, pl } = selonPoids(cand, cand.map((x) => x.poids));
    const alpha = nomPlan(scene, pl).split("");
    const droitesAlpha = droitesDuPlan(scene, alpha);
    let exemple: Droite[];
    if (perp) {
      const paire = deuxDroitesDuPlanOrthogonales(scene, d, alpha, droitesAlpha);
      if (!paire) continue;
      exemple = paire;
    } else {
      const non = droitesAlpha.filter((g) => !orthogonales(scene, g, d));
      exemple = [non[0]];
    }
    const horsAlpha = droitesDesSommets().filter((g) => !droiteDansPlan(scene, g, alpha) && !(g[0] === d[0] && g[1] === d[1]));
    const ex = parmi(horsAlpha);
    const { svg, touchable } = construireFigure(scene, { droites: [{ d, couleur: COULEURS.d1, nom: "d" }], plans: [{ pl: alpha, couleur: COULEURS.alpha, nom: "α" }], extras: [] });
    return { variante, scene, d, alpha, perp, droitesAlpha, exemple, exempleChamp: `${ex[0]}${ex[1]}`, svg, touchable };
  }
  throw new Error("56gen127 : tirage impossible");
}

export function construireAvecVarianteId(id: string): ExerciceDP {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "cube") as VarianteDP);
}

/** Tirage libre : cube 55 %, parallélépipède 45 %. */
export function genererExerciceDP(): ExerciceDP {
  return construire(Math.random() < 0.55 ? "cube" : "pave");
}
