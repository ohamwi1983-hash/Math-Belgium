import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../communAnalytique/etapes";
import { etapeAppartientPlan, etapeEquationPlan, lignesPointNormal } from "../communAnalytique/briques";
import { etapeComposantes } from "../communVectorielle/briques";
import type { PlanE, V3 } from "../communAnalytique";
import { AXES, comps, cross, dot, ecartL, eqPlanL, l, maxAbs, nbL, paramPlanL, pointL, t, v3, vecColL } from "../communAnalytique";
import type { ExerciceEP } from "./index";

/** Couche C de `56gen155`. */
type E = ExerciceEP;

/** Déterminant |x − x_A, x_u, x_v ; y − y_A, y_u, y_v ; z − z_A, z_u, z_v| écrit pour l'instance. */
export const determinantL = (A: V3, u: V3, v: V3) =>
  `\\begin{vmatrix}${AXES.map((a, i) => `${ecartL(a, comps(A)[i])}&${nbL(comps(u)[i])}&${nbL(comps(v)[i])}`).join("\\\\")}\\end{vmatrix}=0`;

/** Étape « équation cartésienne » d'un plan par un point et deux vecteurs directeurs (élimination ou déterminant). */
export function etapeEquationParVecteurs(id: string, nom: string, A: V3, u: V3, v: V3, plan: PlanE, nomU = "u", nomV = "v", nomA = "A"): EtapeA {
  const c = cross(u, v);
  const g = maxAbs(c) / maxAbs(plan.n);
  const lignes = lignesPointNormal(A, c);
  const calculs = [determinantL(A, u, v), lignes[0]];
  if (g !== 1) calculs.push(lignes[1], `${eqPlanL(plan)}`);
  else calculs.push(lignes[1]);
  const faux2 = { n: v3(c.x, -c.y, c.z), d: dot(v3(c.x, -c.y, c.z), A) };
  return etapeEquationPlan(id, nom, plan, {
    aide1: [t("Élimine λ et μ entre les équations paramétriques — ou utilise le déterminant (il est nul quand P est dans le plan) :")],
    aide1Latex: "\\begin{vmatrix}x-x_A&x_u&x_v\\\\y-y_A&y_u&y_v\\\\z-z_A&z_u&z_v\\end{vmatrix}=0",
    aide2: [t("Ici : "), l(determinantL(A, u, v)), t(". Développe-le suivant la première colonne (attention au signe « − » de la deuxième ligne).")],
    utilise: [t("P(x ; y ; z) est dans le plan quand "), l(`\\overrightarrow{${nomA}P}`), t(", "), l(nomU.length === 1 ? `\\vec{${nomU}}` : `\\overrightarrow{${nomU}}`), t(" et "), l(nomV.length === 1 ? `\\vec{${nomV}}` : `\\overrightarrow{${nomV}}`), t(" sont coplanaires : le déterminant est nul (synth. 11).")],
    calculs,
    leurres: maxAbs(v3(c.x, -c.y, c.z)) && Math.abs(c.y) > 0 ? [[faux2, "Le cofacteur de la deuxième ligne a un signe « − » (on le multiplie par −1)."]] : [],
    piege: [t("Développement suivant la première colonne : + , − , + ; ne pas oublier le second membre.")],
  });
}

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, ");
  if (e.famille === "troisPoints") return [rep, t("on donne les points non alignés "), l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(". On note π le plan ABC.")];
  if (e.famille === "parametriquesVersCart") return [rep, t("on donne le plan "), l(`\\pi\\equiv ${paramPlanL(e.A, e.u, e.v)}`), t(" et le point "), l(pointL("D", e.D)), t(".")];
  if (e.famille === "paralleleDroite")
    return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" ; il est parallèle à la droite BC, avec "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(", et au vecteur "), l(vecColL("w", e.v)), t(".")];
  return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" et a pour vecteurs directeurs "), l(vecColL("u", e.u)), t(" et "), l(vecColL("v", e.v)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "parametriquesVersCart") return [t("Écris une équation cartésienne de π, puis dis si le point D appartient à π."), t(" Justifie.")];
  if (e.famille === "pointVecteurs") return [t("Écris une équation vectorielle, un système d'équations paramétriques et une équation cartésienne de π.")];
  return [t("Écris une équation cartésienne du plan π.")];
}

/** Exemples des champs choisis pour l'instance : jamais une réponse juste une fois tapés dans leur champ. */
const CANDIDATS_PLAN: [string, number, number, number][] = [
  ["7 + 13λ − 2μ", 7, 13, -2],
  ["−5 + 13μ", -5, 0, 13],
  ["13λ + μ", 0, 13, 1],
  ["13", 13, 0, 0],
];
function exemplesParamPlan(e: E): [string, string, string] {
  const A = comps(e.A);
  const u = comps(e.u);
  const v = comps(e.v);
  const n = e.plan.n;
  const valide = (i: number, c: number, b1: number, b2: number) => {
    const P = [...A];
    P[i] = c;
    const w1 = [...u];
    w1[i] = b1;
    const w2 = [...v];
    w2[i] = b2;
    const W1 = v3(w1[0], w1[1], w1[2]);
    const W2 = v3(w2[0], w2[1], w2[2]);
    return dot(W1, n) === 0 && dot(W2, n) === 0 && maxAbs(cross(W1, W2)) > 0 && dot(v3(P[0] - A[0], P[1] - A[1], P[2] - A[2]), n) === 0;
  };
  return [0, 1, 2].map((i) => {
    const ordre = [...CANDIDATS_PLAN.slice(i), ...CANDIDATS_PLAN.slice(0, i)];
    return `ex : ${(ordre.find(([, c, b1, b2]) => !valide(i, c, b1, b2)) ?? CANDIDATS_PLAN[3])[0]}`;
  }) as [string, string, string];
}

function etapeParamPlan(e: E): EtapeA {
  return {
    id: "param",
    libelle: "Équations paramétriques",
    consigne: [t("Écris un système d'équations paramétriques de π (paramètres λ et μ).")],
    saisie: { type: "parametriquesPlan", A: e.A, n: e.plan.n, placeholders: exemplesParamPlan(e) },
    aide1: { texte: [t("P est dans π quand "), l("\\overrightarrow{AP}=\\lambda\\,\\vec{u}+\\mu\\,\\vec{v}"), t(" : composante par composante, chaque coordonnée vaut « coordonnée de A + λ × composante de u + μ × composante de v ».")], latex: "\\begin{cases}x=x_A+\\lambda x_u+\\mu x_v\\\\y=y_A+\\lambda y_u+\\mu y_v\\\\z=z_A+\\lambda z_u+\\mu z_v\\end{cases}" },
    aide2: { texte: [t("Ici, "), l(pointL("A", e.A)), t(", "), l(vecColL("u", e.u)), t(" et "), l(vecColL("v", e.v)), t(" : les nombres seuls viennent de A, les coefficients de λ de u, ceux de μ de v.")] },
    reponse: [l(`\\pi\\equiv ${paramPlanL(e.A, e.u, e.v)}`)],
    recap: [l(`\\pi\\equiv ${paramPlanL(e.A, e.u, e.v)}`)],
    corrige: [
      utilise(undefined, [l("\\pi\\equiv\\overrightarrow{AP}=\\lambda\\,\\vec{u}+\\mu\\,\\vec{v}"), t(", composante par composante.")]),
      resultat(undefined, [l(`\\pi\\equiv ${paramPlanL(e.A, e.u, e.v)}`)]),
      piege(undefined, [t("Deux paramètres différents, λ et μ : un pour chaque vecteur directeur.")]),
    ],
  };
}

export function etapesEP(e: E): EtapeA[] {
  if (e.famille === "pointVecteurs") return [etapeParamPlan(e), etapeEquationParVecteurs("cart", "\\pi", e.A, e.u, e.v, e.plan)];
  if (e.famille === "parametriquesVersCart") return [etapeEquationParVecteurs("cart", "\\pi", e.A, e.u, e.v, e.plan), etapeAppartientPlan(e.plan, e.D, e.dansPlan)];
  if (e.famille === "troisPoints") return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeComposantes("ac", "A", e.A, "C", e.C), etapeEquationParVecteurs("cart", "\\pi", e.A, e.u, e.v, e.plan, "AB", "AC")];
  return [etapeComposantes("bc", "B", e.B, "C", e.C), etapeEquationParVecteurs("cart", "\\pi", e.A, e.u, e.v, e.plan, "BC", "w")];
}

export function reponseBreve(e: E): Frag[] {
  const cart = [l(`\\pi\\equiv ${eqPlanL(e.plan)}`)];
  if (e.famille === "pointVecteurs") return [l("\\pi\\equiv\\overrightarrow{AP}=\\lambda\\,\\vec{u}+\\mu\\,\\vec{v}"), t(" ; "), l(`\\pi\\equiv ${paramPlanL(e.A, e.u, e.v)}`), t(" ; "), ...cart];
  if (e.famille === "parametriquesVersCart") return [...cart, t(e.dansPlan ? " ; D ∈ π." : " ; D ∉ π.")];
  return cart;
}
