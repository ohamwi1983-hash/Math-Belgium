// Copie 6e (4h) de `5e-6h/generateurs56/droiteDeuxPlans/etapes.ts` (64gen44 ← 56gen154, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { EX_COMPOSANTE, etapeCartDroite, etapeDirection, etapeParamDroite } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import type { V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { affineParamL, AXES, cartDroiteL, combinaisonVarL, comps, eqPlanL, FIN, l, nbL, paramDroiteL, pointL, qp, surPlan, t, vecColL } from "../../../5e-6h/generateurs56/communAnalytique";
import type { ExerciceDP64 } from "./index";

/** Couche C de `64gen44`. Les textes des briques partagées (λ) passent par `avecParametresManuel` (définition). */
type E = ExerciceDP64;
/** Plans du repère, notation du manuel 4h (« le plan xOy »). */
const NOMS_PLAN_REPERE = ["yOz", "xOz", "xOy"];
const NOMS_POINTS = ["A", "B", "C"];
const NOM_COORD = ["abscisse", "ordonnée", "cote"];
/** Noms a, b des deux composantes libres (la composante `axe` est nulle). */
function nomsAB(axe: number): string[] {
  let k = 0;
  return [0, 1, 2].map((i) => (i === axe ? "c" : ["a", "b"][k++]));
}
/** « x_n x_u + y_n y_u + z_n z_u » posé pour deux vecteurs : relation des composantes de vecteurs orthogonaux (manuel 4h,
 * jamais « produit scalaire »). */
const sommeProduitsL = (a: V3, b: V3) => `${comps(a).map((c, i) => `${qp(c)}\\cdot ${qp(comps(b)[i])}`).join("+")}=${nbL(comps(a).reduce((s, c, i) => s + c * comps(b)[i], 0))}`;
const systemeDP = (e: E) => `\\begin{cases}${eqPlanL(e.p1)}\\\\${eqPlanL(e.p2)}\\end{cases}`;

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, ");
  if (e.famille === "systeme") return [rep, t("on donne la droite "), l(`d\\equiv${systemeDP(e)}`), t(".")];
  if (e.famille === "pointsConnus") return [rep, t("on donne la droite "), l(`d\\equiv${systemeDP(e)}`), t(". Les points A, B et C de d ont pour abscisse "), l(nbL(e.points[0].x)), t(", pour ordonnée "), l(nbL(e.points[1].y)), t(" et pour cote "), l(nbL(e.points[2].z)), t(" (dans cet ordre).")];
  if (e.famille === "planRepere") return [rep, t(`la droite d est l'intersection du plan ${NOMS_PLAN_REPERE[e.axeNul]} et du plan `), l(`\\pi\\equiv ${eqPlanL(e.p2)}`), t(".")];
  return [rep, t("on donne le point "), l(pointL("M", e.dr.A)), t(" et le plan "), l(`\\pi\\equiv ${eqPlanL(e.p1)}`), t(". La droite d comprend M et est perpendiculaire à π.")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "systeme") return [t("Écris un système d'équations paramétriques de d (pose z = r), puis donne un vecteur directeur de d.")];
  if (e.famille === "pointsConnus") return [t("Calcule les coordonnées des points A, B et C.")];
  if (e.famille === "planRepere") return [t("Donne un point et un vecteur directeur de d, puis un système d'équations paramétriques de d.")];
  return [t("Écris un système d'équations paramétriques et des équations cartésiennes de d.")];
}

/** Système en x et y une fois z remplacé par r, et sa résolution (famille `systeme`). */
function systemeEnXY(e: E) {
  const [a1, b1, c1] = comps(e.p1.n);
  const [a2, b2, c2] = comps(e.p2.n);
  const membre = (d: number, c: number) => affineParamL(d, -c, "r");
  const ecr = [`${combinaisonVarL([a1, b1, 0])}=${membre(e.p1.d, c1)}`, `${combinaisonVarL([a2, b2, 0])}=${membre(e.p2.d, c2)}`];
  const det = a1 * b2 - a2 * b1;
  // x : L1·b2 − L2·b1 ; y : L2·a1 − L1·a2.
  const lx = `${nbL(det)}x=${affineParamL(e.p1.d * b2 - e.p2.d * b1, -(c1 * b2 - c2 * b1), "r")}`;
  const ly = `${nbL(det)}y=${affineParamL(e.p2.d * a1 - e.p1.d * a2, -(c2 * a1 - c1 * a2), "r")}`;
  return { ecr, lx, ly, det, combX: `${b2 === 0 ? "" : `${qp(b2)}\\cdot L_1`}${b1 === 0 ? "" : `${b1 > 0 ? "-" : "+"}${nbL(Math.abs(b1))}\\cdot L_2`}`, combY: `${a1 === 0 ? "" : `${qp(a1)}\\cdot L_2`}${a2 === 0 ? "" : `${a2 > 0 ? "-" : "+"}${nbL(Math.abs(a2))}\\cdot L_1`}` };
}

function etapeCoord(e: E, axe: 0 | 1): EtapeA {
  const s = systemeEnXY(e);
  const nom = AXES[axe];
  const c = comps(e.dr.A)[axe];
  const k = comps(e.dr.u)[axe];
  const lres = `${nom}=${affineParamL(c, k, "r")}`;
  const ex = axe === 0 ? "7 − 13r" : "−5 + 13r";
  return {
    id: nom,
    libelle: `${nom} en fonction de r`,
    consigne: axe === 0 ? [t("On pose z = r. Résous le système en x et y : exprime x en fonction de r.")] : [t("Exprime y en fonction de r.")],
    saisie: {
      type: "affine",
      vars: ["r", "k", "t", "λ"],
      unParametre: true,
      label: `${nom} en fonction de r`,
      labelLatex: `${nom}=`,
      placeholder: `ex : ${ex}`,
      attendu: { coef: { r: k }, c },
      illisible: `Expression non reconnue : écris la coordonnée en fonction de r, par exemple ${ex}.${FIN}`,
      leurres: [
        [{ coef: { r: -k }, c }, "Le nombre est juste, mais pas le coefficient de r : attention au signe quand tu passes r dans l'autre membre."],
        [{ coef: { r: k }, c: -c }, "Le coefficient de r est juste, mais pas le nombre seul : vérifie les signes."],
      ],
    },
    aide1: { texte: [t("Remplace z par r dans les deux équations : il reste un système de deux équations en x et y (r joue le rôle d'un nombre). Résous-le par combinaison ou par substitution.")] },
    aide2: { texte: [t("Le système devient "), l(`\\begin{cases}${s.ecr[0]}\\\\${s.ecr[1]}\\end{cases}`), t(axe === 0 ? " : élimine y." : " : élimine x (ou remplace x par l'expression trouvée).")] },
    reponse: [l(lres)],
    recap: [l(lres)],
    corrige: [
      utilise(undefined, [t("On pose z = r ; le système devient "), l(`\\begin{cases}${s.ecr[0]}\\ (L_1)\\\\${s.ecr[1]}\\ (L_2)\\end{cases}`), t(".")]),
      calcul(undefined, axe === 0 ? [ligne(s.lx, [t("combinaison "), l(s.combX)]), ligne(lres)] : [ligne(s.ly, [t("combinaison "), l(s.combY)]), ligne(lres)]),
      resultat(undefined, [l(lres)]),
      ...(axe === 0 ? [piege(undefined, [t("r passe dans le second membre avec le signe opposé.")])] : []),
    ],
  };
}

function etapeDirecteurSysteme(e: E): EtapeA {
  const n1 = e.p1.n;
  return etapeDirection("directeur", {
    indice: "\\vec{u}",
    nom: "vecteur directeur",
    nature: "directeur",
    attendu: e.dr.u,
    libelle: "Un vecteur directeur",
    consigne: [t("Donne les composantes d'un vecteur directeur "), l("\\vec{u}"), t(" de d.")],
    aide1: [t("Dans un système d'équations paramétriques, les coefficients de r sont les composantes d'un vecteur directeur.")],
    aide2: [t("Écris le système complet : x, y (trouvés) et z = r. Le coefficient de r dans z = r vaut 1.")],
    utilise: [l(`d\\equiv ${paramDroiteL(e.dr, "r")}`), t(" : les coefficients de r forment un vecteur directeur.")],
    calculs: [],
    leurres: [
      [n1, "C'est un vecteur normal du premier plan : il est orthogonal à la droite, pas parallèle."],
      [e.p2.n, "C'est un vecteur normal du second plan : il est orthogonal à la droite, pas parallèle."],
    ],
  });
}

/** `pointsConnus` : le point d'indice i (0 : abscisse donnée, 1 : ordonnée, 2 : cote). */
function etapePointConnu(e: E, i: number): EtapeA {
  const P = e.points[i];
  const nom = NOMS_POINTS[i];
  const val = comps(P)[i];
  const inc = [0, 1, 2].filter((j) => j !== i);
  const reduite = (p: { n: V3; d: number }) => `${combinaisonVarL(comps(p.n).map((c, j) => (j === i ? 0 : c)))}=${nbL(p.d - comps(p.n)[i] * val)}`;
  const sys = `\\begin{cases}${reduite(e.p1)}\\\\${reduite(e.p2)}\\end{cases}`;
  const vals = inc.map((j) => comps(P)[j]);
  const fixe = `${AXES[i]}=${nbL(val)}`;
  return {
    id: `point${nom}`,
    libelle: `Le point ${nom}`,
    consigne: [t(`Le point ${nom} de d a pour ${NOM_COORD[i]} `), l(nbL(val)), t(`. Calcule ses deux autres coordonnées.`)],
    saisie: {
      type: "nombres",
      enLigne: true,
      champs: inc.map((j) => ({ label: `${j === 0 ? "Abscisse" : j === 1 ? "Ordonnée" : "Cote"} de ${nom}`, labelLatex: `${AXES[j]}_{${nom}}=`, placeholder: EX_COMPOSANTE, attendu: comps(P)[j] })),
      candidats: vals[0] !== vals[1] ? [{ valeurs: [vals[1], vals[0]], message: `Les deux valeurs sont justes, mais échangées : la première case est ${AXES[inc[0]]}, la seconde ${AXES[inc[1]]}.` }] : [],
    },
    aide1: { texte: [t(`Un point de d vérifie les deux équations. Remplace ${AXES[i]} par `), l(nbL(val)), t(` dans chacune : il reste un système de deux équations en ${AXES[inc[0]]} et ${AXES[inc[1]]}. Résous-le par combinaison ou par substitution.`)] },
    aide2: { texte: [t("Le système devient "), l(sys), t(".")] },
    reponse: [l(pointL(nom, P))],
    recap: [l(pointL(nom, P))],
    corrige: [
      utilise(undefined, [l(`${fixe}`), t(" dans les deux équations de d :")]),
      calcul(undefined, [ligne(`{${sys}}`), ligne(`${AXES[inc[0]]}=${nbL(vals[0])},\\ ${AXES[inc[1]]}=${nbL(vals[1])}`)]),
      resultat(undefined, [l(pointL(nom, P))]),
      piege(undefined, [t("Contrôle : les coordonnées trouvées vérifient les deux équations de d, pas une seule.")]),
    ],
  };
}

export function etapesDP64(e: E): EtapeA[] {
  if (e.famille === "systeme") return [etapeCoord(e, 0), etapeCoord(e, 1), etapeDirecteurSysteme(e)];
  if (e.famille === "pointsConnus") return [0, 1, 2].map((i) => etapePointConnu(e, i));
  if (e.famille === "planRepere") {
    const axe = e.axeNul;
    const nomPlan = NOMS_PLAN_REPERE[axe];
    const point: EtapeA = {
      id: "point",
      libelle: "Un point de d",
      consigne: [t("Donne les coordonnées d'un point de d.")],
      saisie: {
        type: "pointDe",
        indice: "P",
        nom: "P",
        placeholder: EX_COMPOSANTE,
        ensemble: "d",
        test: (p) => surPlan(e.p1, p) && surPlan(e.p2, p),
        cible: (p) => (surPlan(e.p2, p) ? `Ce point est dans π, mais pas dans le plan ${nomPlan} : sa coordonnée ${AXES[axe]} doit être nulle.` : surPlan(e.p1, p) ? `Ce point est dans le plan ${nomPlan}, mais pas dans π : remplace ses coordonnées dans l'équation de π pour contrôler.` : null),
      },
      aide1: { texte: [t(`Un point de d est dans les deux plans : sa coordonnée ${AXES[axe]} est nulle (plan ${nomPlan}) et ses coordonnées vérifient l'équation de π.`)] },
      aide2: { texte: [t(`Pose ${AXES[axe]} = 0 dans l'équation de π, choisis une valeur pour une des deux autres coordonnées et calcule la dernière.`)] },
      reponse: [l(pointL("A", e.dr.A)), t(" (par exemple)")],
      recap: [l(pointL("A", e.dr.A))],
      corrige: [
        utilise(undefined, [l(`d\\equiv\\begin{cases}${AXES[axe]}=0\\\\${eqPlanL(e.p2)}\\end{cases}`)]),
        calcul(undefined, [ligne(`${AXES[axe]}=0\\ \\Rightarrow\\ ${combinaisonVarL(comps(e.p2.n).map((c, i) => (i === axe ? 0 : c)))}=${nbL(e.p2.d)}`), ligne(pointL("A", e.dr.A), "par exemple")]),
        resultat(undefined, [l(pointL("A", e.dr.A)), t(" est un point de d (il y en a une infinité).")]),
      ],
    };
    const dir = etapeDirection("directeur", {
      indice: "\\vec{u}",
      nom: "vecteur directeur",
      nature: "directeur",
      attendu: e.dr.u,
      libelle: "Un vecteur directeur",
      consigne: [t("Donne les composantes d'un vecteur directeur "), l("\\vec{u}"), t(" de d.")],
      aide1: [t("Un vecteur directeur de d est parallèle aux deux plans : il est orthogonal à leurs deux vecteurs normaux. Ou bien : trouve un second point de d et calcule le vecteur qui joint les deux points.")],
      aide2: [t(`Sa composante ${AXES[axe]} est nulle (d est dans le plan ${nomPlan}), et ses deux autres composantes a et b vérifient la relation des vecteurs orthogonaux `), l(`${combinaisonVarL(comps(e.p2.n).map((c, i) => (i === axe ? 0 : c)), nomsAB(axe))}=0`), t(".")],
      utilise: [t("Un vecteur directeur de d est orthogonal à "), l(vecColL("n", e.p2.n)), t(` (la somme des produits de leurs composantes est nulle) et sa composante ${AXES[axe]} est nulle.`)],
      calculs: [sommeProduitsL(e.p2.n, e.dr.u)],
      leurres: [[e.p2.n, "C'est un vecteur normal de π : il est orthogonal à π, donc pas parallèle à d."]],
    });
    const param = etapeParamDroite("param", "d", e.dr, { consigne: [t("Écris un système d'équations paramétriques de d (paramètre r).")] });
    return [point, dir, param];
  }
  const dir = etapeDirection("directeur", {
    indice: "\\vec{u}",
    nom: "vecteur directeur",
    nature: "directeur",
    attendu: e.dr.u,
    libelle: "Un vecteur directeur",
    consigne: [t("Donne les composantes d'un vecteur directeur "), l("\\vec{u}"), t(" de d.")],
    aide1: [t("Une droite perpendiculaire à un plan a pour vecteur directeur un vecteur normal de ce plan.")],
    aide2: [t("Dans l'équation "), l(`ax+by+cz=d`), t(", le vecteur "), l("(a\\,;b\\,;c)"), t(" est normal au plan.")],
    utilise: [t("d ⊥ π : un vecteur normal de π est un vecteur directeur de d.")],
    calculs: [`\\pi\\equiv ${eqPlanL(e.p1)}\\ \\Rightarrow\\ ${vecColL("n", e.p1.n)}`],
    leurres: [],
  });
  return [dir, etapeParamDroite("param", "d", e.dr, { nomPoint: "M", nomVecteur: "n" }), etapeCartDroite("cart", "d", e.dr)];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "pointsConnus") return e.points.flatMap((P, i) => [...(i ? [t(" ; ")] : []), l(pointL(NOMS_POINTS[i], P))]);
  if (e.famille === "orthogonale") return [l(`d\\equiv ${paramDroiteL(e.dr, "r")}`), t(" ; "), l(`d\\equiv ${cartDroiteL(e.dr)}`)];
  return [l(`d\\equiv ${paramDroiteL(e.dr, "r")}`), t(" ; vecteur directeur "), l(vecColL("u", e.dr.u))];
}
