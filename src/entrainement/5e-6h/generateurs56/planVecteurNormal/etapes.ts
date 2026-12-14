import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { EtapeA } from "../communAnalytique/etapes";
import { etapeAppartientPlan, etapeDirection, etapeEquationPlan, etapeMilieu, lignesPointNormal } from "../communAnalytique/briques";
import { AXES, combinaisonVarL, comps, cross, dot, eqPlanL, l, maxAbs, nbL, paramDroiteL, paramPlanL, pointL, qp, t, vecColL } from "../communAnalytique";
import type { ExerciceVN } from "./index";

/** Couche C de `56gen156`. */
type E = ExerciceVN;

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, ");
  switch (e.famille) {
    case "pointNormal":
      return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" et a pour vecteur normal "), l(vecColL("n", e.n)), t(". On donne aussi le point "), l(pointL("D", e.D)), t(".")];
    case "perpendiculaireDroite":
      return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" et est perpendiculaire à la droite "), l(`d\\equiv ${paramDroiteL({ A: e.B, u: e.u })}`), t(".")];
    case "parallelePlan":
      return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" et est parallèle au plan "), l(`\\pi'\\equiv ${eqPlanL(e.plan2)}`), t(".")];
    case "mediateur":
      return [rep, t("on donne les points "), l(pointL("W", e.B)), t(" et "), l(pointL("X", e.v)), t(". Le plan π est le plan médiateur du segment [WX] : il est perpendiculaire à WX et passe par le milieu I de [WX].")];
    case "normalParam":
      return [rep, t("on donne le plan "), l(`\\pi\\equiv ${paramPlanL(e.A, e.u, e.v)}`), t(".")];
  }
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "pointNormal") return [t("Écris une équation cartésienne de π, puis dis si D appartient à π. Justifie.")];
  if (e.famille === "normalParam") return [t("Détermine un vecteur normal de π, puis une équation cartésienne de π.")];
  return [t("Écris une équation cartésienne du plan π.")];
}

function etapeEquation(e: E, nomPoint: string): EtapeA {
  const lignes = lignesPointNormal(e.A, e.n);
  const faux = { n: e.n, d: -dot(e.n, e.A) };
  return etapeEquationPlan("cart", "\\pi", e.plan, {
    aide1: [t("P(x ; y ; z) est dans π quand "), l(`\\vec{n}\\bullet\\overrightarrow{${nomPoint}P}=0`), t(" :")],
    aide1Latex: "a(x-x_A)+b(y-y_A)+c(z-z_A)=0",
    aide2: [t("Ici, le vecteur normal est "), l(vecColL("n", e.n)), t(" et le point est "), l(pointL(nomPoint, e.A)), t(" : remplace a, b, c et les coordonnées du point.")],
    utilise: [l(`P\\in\\pi\\iff\\vec{n}\\bullet\\overrightarrow{${nomPoint}P}=0`), t(".")],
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
      aide2: [t("Dans les équations paramétriques de d, les coefficients de λ sont les composantes d'un vecteur directeur.")],
      utilise: [t("π ⊥ d : un vecteur directeur de d est normal à π.")],
      calculs: [`d\\equiv ${paramDroiteL({ A: e.B, u: e.u })}\\ \\Rightarrow\\ ${vecColL("n", e.n)}`],
      leurres: [[e.B, "Ce sont les coordonnées du point de d (les nombres seuls), pas les composantes du vecteur directeur (les coefficients de λ)."]],
    });
  if (e.famille === "parallelePlan")
    return etapeDirection("normal", {
      ...base,
      aide1: [t("Deux plans parallèles ont les mêmes vecteurs normaux.")],
      aide2: [t("Dans l'équation "), l("ax+by+cz=d"), t(" de π′, le vecteur "), l("(a\\,;b\\,;c)"), t(" est normal.")],
      utilise: [t("π ∥ π′ : un vecteur normal de π′ est normal à π.")],
      calculs: [`\\pi'\\equiv ${eqPlanL(e.plan2)}\\ \\Rightarrow\\ ${vecColL("n", e.n)}`],
    });
  if (e.famille === "mediateur")
    return etapeDirection("normal", {
      ...base,
      aide1: [t("Le plan médiateur de [WX] est perpendiculaire à la droite WX : le vecteur "), l("\\overrightarrow{WX}"), t(" lui est normal.")],
      aide2: [t("Calcule les composantes de "), l("\\overrightarrow{WX}"), t(" : extrémité − origine.")],
      utilise: [l("\\overrightarrow{WX}"), t(" est normal au plan médiateur de [WX].")],
      calculs: AXES.map((a, i) => `${a}_{\\overrightarrow{WX}}=${nbL(comps(e.v)[i])}-${qp(comps(e.B)[i])}=${nbL(comps(e.n)[i])}`),
    });
  // normalParam
  const sys = `\\begin{cases}${combinaisonVarL(comps(e.u), ["a", "b", "c"])}=0\\\\${combinaisonVarL(comps(e.v), ["a", "b", "c"])}=0\\end{cases}`;
  const c = cross(e.u, e.v);
  return etapeDirection("normal", {
    ...base,
    aide1: [t("Un vecteur normal "), l("\\vec{n}(a\\,;b\\,;c)"), t(" est orthogonal aux deux vecteurs directeurs : "), l("\\vec{n}\\bullet\\vec{u}=0"), t(" et "), l("\\vec{n}\\bullet\\vec{v}=0"), t(". On choisit une des trois inconnues (par exemple c) et on calcule les deux autres.")],
    aide2: [t("Les vecteurs directeurs sont les coefficients de λ et de μ. Résous "), l(sys), t(".")],
    utilise: [t("Vecteurs directeurs "), l(vecColL("u", e.u)), t(" et "), l(vecColL("v", e.v)), t(" ; "), l("\\vec{n}\\perp\\vec{u}"), t(" et "), l("\\vec{n}\\perp\\vec{v}"), t(".")],
    calculs: [`{${sys}}`, `${vecColL("n", c)}${maxAbs(c) !== maxAbs(e.n) ? `\\ \\text{ou}\\ ${vecColL("n", e.n)}` : ""}`],
    leurres: [
      [e.u, "C'est un vecteur directeur du plan (les coefficients de λ) : un vecteur normal lui est orthogonal."],
      [e.v, "C'est un vecteur directeur du plan (les coefficients de μ) : un vecteur normal lui est orthogonal."],
    ],
  });
}

export function etapesVN(e: E): EtapeA[] {
  if (e.famille === "pointNormal") return [etapeEquation(e, "A"), etapeAppartientPlan(e.plan, e.D, e.dansPlan)];
  if (e.famille === "mediateur") return [etapeMilieu(e.B, e.v), etapeNormale(e), etapeEquation(e, "I")];
  return [etapeNormale(e), etapeEquation(e, "A")];
}

export function reponseBreve(e: E): Frag[] {
  const r = [l(`\\pi\\equiv ${eqPlanL(e.plan)}`)];
  if (e.famille === "pointNormal") return [...r, t(e.dansPlan ? " ; D ∈ π." : " ; D ∉ π.")];
  if (e.famille === "normalParam") return [l(vecColL("n", e.n)), t(" ; "), ...r];
  return r;
}
