// Copie 6e (4h) de `5e-6h/generateurs56/planVecteurNormal/etapes.ts` (64gen46 ← 56gen156, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { etapeAppartientPlan, etapeDirection, etapeEquationPlan, lignesPointNormal } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import { AXES, comps, dot, eqPlanL, l, nbL, paramDroiteL, pointL, qp, t, vecColL } from "../../../5e-6h/generateurs56/communAnalytique";
import type { ExerciceVN64 } from "./index";

/** Couche C de `64gen46`. Jamais « n • AP » : « n est orthogonal à AP » et la relation des composantes (manuel 4h). */
type E = ExerciceVN64;

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, ");
  switch (e.famille) {
    case "pointNormal":
      return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" et a pour vecteur normal "), l(vecColL("n", e.n)), t(". On donne aussi le point "), l(pointL("D", e.D)), t(".")];
    case "perpendiculaireDroite":
      return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" et est perpendiculaire à la droite "), l(`d\\equiv ${paramDroiteL({ A: e.B, u: e.u }, "r")}`), t(".")];
    case "parallelePlan":
      return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" et est parallèle au plan "), l(`\\pi'\\equiv ${eqPlanL(e.plan2)}`), t(".")];
    case "orthogonalAB":
      return [rep, t("on donne les points "), l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(". Le plan π passe par A et il est orthogonal à la droite AB.")];
  }
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "pointNormal") return [t("Écris une équation cartésienne de π, puis dis si D appartient à π. Justifie.")];
  return [t("Écris une équation cartésienne du plan π.")];
}

function etapeEquation(e: E, nomPoint: string): EtapeA {
  const lignes = lignesPointNormal(e.A, e.n);
  const faux = { n: e.n, d: -dot(e.n, e.A) };
  return etapeEquationPlan("cart", "\\pi", e.plan, {
    aide1: [t("P(x ; y ; z) est dans π quand "), l("\\vec{n}"), t(" est orthogonal à "), l(`\\overrightarrow{${nomPoint}P}`), t(" : la relation entre leurs composantes donne :")],
    aide1Latex: "a(x-x_A)+b(y-y_A)+c(z-z_A)=0",
    aide2: [t("Ici, le vecteur normal est "), l(vecColL("n", e.n)), t(" et le point est "), l(pointL(nomPoint, e.A)), t(" : remplace a, b, c et les coordonnées du point.")],
    utilise: [l(`P\\in\\pi\\iff\\vec{n}\\perp\\overrightarrow{${nomPoint}P}`), t(" (la somme des produits de leurs composantes est nulle).")],
    calculs: lignes,
    leurres: [[faux, "Le second membre a le mauvais signe : après le développement, le nombre seul change de signe en passant de l'autre côté du « = »."]],
    piege: [l("x-x_A"), t(" : si "), l("x_A"), t(" est négatif, on obtient "), l("x+\\dots"), t(".")],
  });
}

function etapeNormale(e: E): EtapeA {
  const base = { indice: "\\vec{n}", nom: "vecteur normal", nature: "normal" as const, attendu: e.n, libelle: "Un vecteur normal", consigne: [t("Donne les composantes d'un vecteur normal "), l("\\vec{n}"), t(" du plan π.")] };
  if (e.famille === "perpendiculaireDroite")
    return etapeDirection("normal", {
      ...base,
      aide1: [t("Un plan perpendiculaire à une droite a pour vecteur normal un vecteur directeur de cette droite.")],
      aide2: [t("Dans les équations paramétriques de d, les coefficients de r sont les composantes d'un vecteur directeur.")],
      utilise: [t("π ⊥ d : un vecteur directeur de d est normal à π.")],
      calculs: [`d\\equiv ${paramDroiteL({ A: e.B, u: e.u }, "r")}\\ \\Rightarrow\\ ${vecColL("n", e.n)}`],
      leurres: [[e.B, "Ce sont les coordonnées du point de d (les nombres seuls), pas les composantes du vecteur directeur (les coefficients de r)."]],
    });
  if (e.famille === "parallelePlan")
    return etapeDirection("normal", {
      ...base,
      aide1: [t("Deux plans parallèles ont les mêmes vecteurs normaux.")],
      aide2: [t("Dans l'équation "), l("ax+by+cz=d"), t(" de π′, le vecteur "), l("(a\\,;b\\,;c)"), t(" est normal.")],
      utilise: [t("π ∥ π′ : un vecteur normal de π′ est normal à π.")],
      calculs: [`\\pi'\\equiv ${eqPlanL(e.plan2)}\\ \\Rightarrow\\ ${vecColL("n", e.n)}`],
    });
  // orthogonalAB
  return etapeDirection("normal", {
    ...base,
    aide1: [t("Le plan π est orthogonal à la droite AB : un vecteur directeur de AB, par exemple "), l("\\overrightarrow{AB}"), t(", est normal à π.")],
    aide2: [t("Calcule les composantes de "), l("\\overrightarrow{AB}"), t(" : extrémité − origine.")],
    utilise: [l("\\overrightarrow{AB}"), t(" est normal au plan π (π ⊥ AB).")],
    calculs: AXES.map((a, i) => `${a}_{\\overrightarrow{AB}}=${nbL(comps(e.B)[i])}-${qp(comps(e.A)[i])}=${nbL(comps(e.n)[i])}`),
    leurres: [[e.B, "Ce sont les coordonnées de B : les composantes de AB se calculent « extrémité − origine »."]],
  });
}

export function etapesVN64(e: E): EtapeA[] {
  if (e.famille === "pointNormal") return [etapeEquation(e, "A"), etapeAppartientPlan(e.plan, e.D, e.dansPlan)];
  return [etapeNormale(e), etapeEquation(e, "A")];
}

export function reponseBreve(e: E): Frag[] {
  const r = [l(`\\pi\\equiv ${eqPlanL(e.plan)}`)];
  if (e.famille === "pointNormal") return [...r, t(e.dansPlan ? " ; D ∈ π." : " ; D ∉ π.")];
  return r;
}
