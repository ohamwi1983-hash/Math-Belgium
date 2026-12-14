// Copie 6e (4h) de `5e-6h/generateurs56/equationsPlan/etapes.ts` (64gen45 ← 56gen155, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { EX_COMPOSANTE, etapeAppartientPlan, etapeEquationPlan, lignesPointNormal } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import { etapeComposantes } from "../../../5e-6h/generateurs56/communVectorielle/briques";
import type { PlanE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { affine2ParamL, AXES, combinaisonVarL, comps, cross, dot, eqPlanL, l, maxAbs, nbL, pointL, qp, t, v3, vecColL } from "../../../5e-6h/generateurs56/communAnalytique";
import type { ExerciceEP64 } from "./index";
import { INCONNUES_POINTS } from "./index";

/** Couche C de `64gen45`. Les textes des briques partagées (λ, μ) passent par `avecParametresManuel` (définition). */
type E = ExerciceEP64;
const AXE_NOM = ["Ox", "Oy", "Oz"];
const NOM_COORD = ["abscisse", "ordonnée", "cote"];
const leCoord = (i: number) => (i === 2 ? "la cote" : `l'${NOM_COORD[i]}`);

/** Équations paramétriques d'un plan, paramètres r et s du manuel 4h. */
export const paramPlanRS = (A: V3, u: V3, v: V3) =>
  `\\begin{cases}x=${affine2ParamL(A.x, u.x, v.x, "r", "s")}\\\\y=${affine2ParamL(A.y, u.y, v.y, "r", "s")}\\\\z=${affine2ParamL(A.z, u.z, v.z, "r", "s")}\\end{cases}`;

const nomVec = (n: string) => (n.length === 1 ? `\\vec{${n}}` : `\\overrightarrow{${n}}`);

/** Système « vecteur normal n(a ; b ; c) orthogonal à u et à v » posé pour l'instance. */
const systemeNormalL = (u: V3, v: V3) => `\\begin{cases}${combinaisonVarL(comps(u), ["a", "b", "c"])}=0\\\\${combinaisonVarL(comps(v), ["a", "b", "c"])}=0\\end{cases}`;

/**
 * Étape « équation cartésienne » d'un plan par un point et deux vecteurs directeurs, SANS déterminant (manuel 4h) : on élimine
 * r et s, ou on cherche un vecteur normal n(a ; b ; c) orthogonal aux deux vecteurs directeurs (relation entre les
 * composantes de vecteurs orthogonaux), puis a(x − x_A) + b(y − y_A) + c(z − z_A) = 0. Le corrigé suit la seconde voie :
 * une inconnue choisie (celle dont la composante de n n'est pas nulle), les deux autres calculées.
 */
export function etapeEquationParVecteurs64(id: string, nom: string, A: V3, u: V3, v: V3, plan: PlanE, nomU = "u", nomV = "v", nomA = "A"): EtapeA {
  const n = plan.n;
  const nc = comps(n);
  const ABC = ["a", "b", "c"];
  const j = [2, 1, 0].find((i) => nc[i] !== 0)!;
  const autres = [0, 1, 2].filter((i) => i !== j);
  const choix = `${ABC[j]}=${nbL(nc[j])}\\ \\Rightarrow\\ ${autres.map((i) => `${ABC[i]}=${nbL(nc[i])}`).join(",\\ ")}`;
  const verif = (w: V3) => `${comps(n).map((c, i) => `${qp(c)}\\cdot ${qp(comps(w)[i])}`).join("+")}=${nbL(dot(n, w))}`;
  const lignes = lignesPointNormal(A, n);
  const leurres: [PlanE, string][] = [u, v].map((w): [PlanE, string] => [{ n: w, d: dot(w, A) }, "Les coefficients de x, y et z sont les composantes d'un vecteur normal au plan, pas d'un vecteur directeur."]);
  return etapeEquationPlan(id, nom, plan, {
    aide1: [t("Élimine r et s entre les trois équations paramétriques. Ou bien : cherche un vecteur normal n(a ; b ; c), orthogonal aux deux vecteurs directeurs — la somme des produits des composantes est nulle —, puis écris a(x − x_A) + b(y − y_A) + c(z − z_A) = 0 :")],
    aide1Latex: "\\begin{cases}a\\,x_u+b\\,y_u+c\\,z_u=0\\\\a\\,x_v+b\\,y_v+c\\,z_v=0\\end{cases}",
    aide2: [t("Ici, "), l(`\\vec{n}(a\\,;b\\,;c)`), t(" vérifie "), l(systemeNormalL(u, v)), t(`. Choisis une valeur pour ${ABC[j]} et calcule les deux autres, puis utilise le point `), l(pointL(nomA, A)), t(".")],
    utilise: [t("Un vecteur normal "), l("\\vec{n}(a\\,;b\\,;c)"), t(" est orthogonal à "), l(nomVec(nomU)), t(" et à "), l(nomVec(nomV)), t(" : la somme des produits de leurs composantes est nulle. Puis P(x ; y ; z) est dans le plan quand "), l(`\\vec{n}\\perp\\overrightarrow{${nomA}P}`), t(".")],
    calculs: [`{${systemeNormalL(u, v)}}`, choix, verif(u), verif(v), ...lignes],
    leurres,
    piege: [t("Les coefficients de x, y, z viennent d'un vecteur normal, jamais d'un vecteur directeur ; contrôle avec le point "), l(pointL(nomA, A)), t(" : il doit vérifier l'équation.")],
  });
}

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, ");
  if (e.famille === "troisPoints") return [rep, t("on donne les points non alignés "), l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(". On note π le plan ABC.")];
  if (e.famille === "parametriquesVersCart") return [rep, t("on donne le plan "), l(`\\pi\\equiv ${paramPlanRS(e.A, e.u, e.v)}`), t(" et le point "), l(pointL("D", e.D)), t(".")];
  if (e.famille === "paralleleAxe") {
    if (e.formeAxe === "contient") return [rep, t(`le plan π comprend l'axe ${AXE_NOM[e.axe]} et passe par le point `), l(pointL("P", e.B)), t(".")];
    return [rep, t("le plan π passe par les points "), l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(` et il est parallèle à l'axe ${AXE_NOM[e.axe]}.`)];
  }
  if (e.famille === "pointsDuPlan") {
    const [A, B, C] = e.points;
    const connu = (P: V3, k: number) => {
      const [i, j] = [0, 1, 2].filter((x) => x !== k);
      return [t(`${NOM_COORD[i]} `), l(nbL(comps(P)[i])), t(` et ${NOM_COORD[j] === "cote" ? "de cote" : `d'${NOM_COORD[j]}`} `), l(nbL(comps(P)[j]))];
    };
    return [rep, t("on donne le plan "), l(`\\pi\\equiv ${eqPlanL(e.plan)}`), t(". Les points A, B et C de π sont : A d'"), ...connu(A, 2), t(" ; B d'"), ...connu(B, 0), t(" ; C d'"), ...connu(C, 1), t(".")];
  }
  return [rep, t("le plan π comprend le point "), l(pointL("A", e.A)), t(" et a pour vecteurs directeurs "), l(vecColL("u", e.u)), t(" et "), l(vecColL("v", e.v)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "parametriquesVersCart") return [t("Écris une équation cartésienne de π, puis dis si le point D appartient à π."), t(" Justifie.")];
  if (e.famille === "pointVecteurs") return [t("Écris une équation vectorielle, un système d'équations paramétriques et une équation cartésienne de π.")];
  if (e.famille === "pointsDuPlan") return [t("Calcule la cote de A, l'abscisse de B et l'ordonnée de C.")];
  return [t("Écris une équation cartésienne du plan π.")];
}

/** Exemples des champs choisis pour l'instance : jamais une réponse juste une fois tapés dans leur champ. */
const CANDIDATS_PLAN: [string, number, number, number][] = [
  ["7 + 13r − 2s", 7, 13, -2],
  ["−5 + 13s", -5, 0, 13],
  ["13r + s", 0, 13, 1],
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
    consigne: [t("Écris un système d'équations paramétriques de π (paramètres r et s).")],
    saisie: { type: "parametriquesPlan", A: e.A, n: e.plan.n, placeholders: exemplesParamPlan(e) },
    aide1: { texte: [t("P est dans π quand "), l("\\overrightarrow{AP}=r\\,\\vec{u}+s\\,\\vec{v}"), t(" : composante par composante, chaque coordonnée vaut « coordonnée de A + r × composante de u + s × composante de v ».")], latex: "\\begin{cases}x=x_A+r\\,x_u+s\\,x_v\\\\y=y_A+r\\,y_u+s\\,y_v\\\\z=z_A+r\\,z_u+s\\,z_v\\end{cases}" },
    aide2: { texte: [t("Ici, "), l(pointL("A", e.A)), t(", "), l(vecColL("u", e.u)), t(" et "), l(vecColL("v", e.v)), t(" : les nombres seuls viennent de A, les coefficients de r de u, ceux de s de v.")] },
    reponse: [l(`\\pi\\equiv ${paramPlanRS(e.A, e.u, e.v)}`)],
    recap: [l(`\\pi\\equiv ${paramPlanRS(e.A, e.u, e.v)}`)],
    corrige: [
      utilise(undefined, [l("\\pi\\equiv\\overrightarrow{AP}=r\\,\\vec{u}+s\\,\\vec{v}"), t(", composante par composante.")]),
      resultat(undefined, [l(`\\pi\\equiv ${paramPlanRS(e.A, e.u, e.v)}`)]),
      piege(undefined, [t("Deux paramètres différents, r et s : un pour chaque vecteur directeur.")]),
    ],
  };
}

/** `pointsDuPlan` : la coordonnée inconnue du point d'indice i (A : z, B : x, C : y). */
function etapePointDuPlan(e: E, i: number): EtapeA {
  const P = e.points[i];
  const nom = ["A", "B", "C"][i];
  const k = INCONNUES_POINTS[i];
  const n = comps(e.plan.n);
  const p = comps(P);
  const connus = [0, 1, 2].filter((x) => x !== k);
  const somme = connus.reduce((s, x) => s + n[x] * p[x], 0);
  const sub = [0, 1, 2]
    .filter((x) => n[x] !== 0)
    .map((x, rang) => {
      const c = n[x];
      const signe = c < 0 ? "-" : rang === 0 ? "" : "+";
      const a = Math.abs(c);
      return x === k ? `${signe}${a === 1 ? "" : nbL(a)}${AXES[x]}` : `${signe}${a === 1 ? "" : `${nbL(a)}\\cdot `}${qp(p[x])}`;
    })
    .join("");
  const etape1 = `${sub}=${nbL(e.plan.d)}`;
  const etape2 = `${n[k] === 1 ? "" : n[k] === -1 ? "-" : nbL(n[k])}${AXES[k]}=${nbL(e.plan.d - somme)}`;
  const candidats = [
    { valeurs: [(e.plan.d + somme) / n[k]], message: "Attention aux signes : un terme qui change de membre change de signe." },
    { valeurs: [e.plan.d - somme], message: `Il faut encore diviser par le coefficient de ${AXES[k]}.` },
  ].filter((c) => Math.abs(c.valeurs[0] - p[k]) > 1e-9);
  return {
    id: `point${nom}`,
    libelle: `Le point ${nom}`,
    consigne: [t(`Calcule ${leCoord(k)} du point ${nom}.`)],
    saisie: { type: "nombres", champs: [{ label: `${NOM_COORD[k].charAt(0).toUpperCase()}${NOM_COORD[k].slice(1)} de ${nom}`, labelLatex: `${AXES[k]}_{${nom}}=`, placeholder: EX_COMPOSANTE, attendu: p[k] }], candidats },
    aide1: { texte: [t(`${nom} est dans π : ses coordonnées vérifient l'équation. Remplace les deux coordonnées connues : il reste une équation du premier degré en ${AXES[k]}.`)] },
    aide2: { texte: [t("Ici : "), l(etape1), t(`. Résous en ${AXES[k]}.`)] },
    reponse: [l(`${AXES[k]}_{${nom}}=${nbL(p[k])}`)],
    recap: [l(pointL(nom, P))],
    corrige: [
      utilise(undefined, [t(`${nom} ∈ π : on remplace ses deux coordonnées connues dans l'équation.`)]),
      calcul(undefined, [ligne(etape1), ligne(etape2), ligne(`${AXES[k]}=${nbL(p[k])}`)]),
      resultat(undefined, [l(pointL(nom, P))]),
    ],
  };
}

export function etapesEP64(e: E): EtapeA[] {
  if (e.famille === "pointVecteurs") return [etapeParamPlan(e), etapeEquationParVecteurs64("cart", "\\pi", e.A, e.u, e.v, e.plan)];
  if (e.famille === "parametriquesVersCart") return [etapeEquationParVecteurs64("cart", "\\pi", e.A, e.u, e.v, e.plan), etapeAppartientPlan(e.plan, e.D, e.dansPlan)];
  if (e.famille === "troisPoints") return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeComposantes("ac", "A", e.A, "C", e.C), etapeEquationParVecteurs64("cart", "\\pi", e.A, e.u, e.v, e.plan, "AB", "AC")];
  if (e.famille === "pointsDuPlan") return [0, 1, 2].map((i) => etapePointDuPlan(e, i));
  // paralleleAxe : un vecteur directeur de l'axe (donné dans l'aide) et OP ou AB.
  const nomAxe = AXE_NOM[e.axe];
  const eAxe = e.formeAxe === "contient" ? e.u : e.v;
  const comp =
    e.formeAxe === "contient"
      ? etapeComposantes("op", "O", e.A, "P", e.B, { consigne: [t("Le plan contient O (un point de l'axe). Calcule les composantes du vecteur "), l("\\overrightarrow{OP}"), t(", un second vecteur directeur.")] })
      : etapeComposantes("ab", "A", e.A, "B", e.B);
  const cart = etapeEquationParVecteurs64("cart", "\\pi", e.A, e.u, e.v, e.plan, e.formeAxe === "contient" ? "u" : "AB", e.formeAxe === "contient" ? "OP" : "u", e.formeAxe === "contient" ? "O" : "A");
  const precision: Frag[] = [t(`Un vecteur directeur de l'axe ${nomAxe} est `), l(vecColL("u", eAxe)), t(" : c'est un vecteur directeur de π.")];
  return [comp, { ...cart, aide1: { ...cart.aide1, texte: [...precision, t(" "), ...cart.aide1.texte] } }];
}

export function reponseBreve(e: E): Frag[] {
  const cart = [l(`\\pi\\equiv ${eqPlanL(e.plan)}`)];
  if (e.famille === "pointVecteurs") return [l("\\pi\\equiv\\overrightarrow{AP}=r\\,\\vec{u}+s\\,\\vec{v}"), t(" ; "), l(`\\pi\\equiv ${paramPlanRS(e.A, e.u, e.v)}`), t(" ; "), ...cart];
  if (e.famille === "parametriquesVersCart") return [...cart, t(e.dansPlan ? " ; D ∈ π." : " ; D ∉ π.")];
  if (e.famille === "pointsDuPlan") return e.points.flatMap((P, i) => [...(i ? [t(" ; ")] : []), l(pointL(["A", "B", "C"][i], P))]);
  return cart;
}
