import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../communAnalytique/etapes";
import { ILLISIBLE_A } from "../communAnalytique/etapes";
import { EX_COMPOSANTE, etapeCartDroite, etapeDirection, etapeParamDroite } from "../communAnalytique/briques";
import { affineParamL, AXES, cartDroiteL, combinaisonVarL, comps, dot, eqPlanL, l, nbL, paramDroiteL, pointL, qp, surPlan, t, vecColL } from "../communAnalytique";
import type { ExerciceDP } from "./index";

/** Couche C de `56gen154`. */
type E = ExerciceDP;
const NOMS_PLAN_REPERE = ["Oyz", "Oxz", "Oxy"];
/** Noms a, b des deux composantes libres (la composante `axe` est nulle). */
function nomsAB(axe: number): string[] {
  let k = 0;
  return [0, 1, 2].map((i) => (i === axe ? "c" : ["a", "b"][k++]));
}

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, ");
  if (e.famille === "systeme") return [rep, t("on donne la droite "), l(`d\\equiv\\begin{cases}${eqPlanL(e.p1)}\\\\${eqPlanL(e.p2)}\\end{cases}`), t(".")];
  if (e.famille === "planRepere") return [rep, t(`la droite d est l'intersection du plan ${NOMS_PLAN_REPERE[e.axeNul]} et du plan `), l(`\\pi\\equiv ${eqPlanL(e.p2)}`), t(".")];
  return [rep, t("on donne le point "), l(pointL("M", e.dr.A)), t(" et le plan "), l(`\\pi\\equiv ${eqPlanL(e.p1)}`), t(". La droite d comprend M et est perpendiculaire à π.")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "systeme") return [t("Écris un système d'équations paramétriques de d (pose z = λ), puis donne un vecteur directeur de d.")];
  if (e.famille === "planRepere") return [t("Donne un point et un vecteur directeur de d, puis un système d'équations paramétriques de d.")];
  return [t("Écris un système d'équations paramétriques et des équations cartésiennes de d.")];
}

/** Système en x et y une fois z remplacé par λ, et sa résolution (famille `systeme`). */
function systemeEnXY(e: E) {
  const [a1, b1, c1] = comps(e.p1.n);
  const [a2, b2, c2] = comps(e.p2.n);
  const membre = (d: number, c: number) => affineParamL(d, -c);
  const ecr = [`${combinaisonVarL([a1, b1, 0])}=${membre(e.p1.d, c1)}`, `${combinaisonVarL([a2, b2, 0])}=${membre(e.p2.d, c2)}`];
  const det = a1 * b2 - a2 * b1;
  // x : L1·b2 − L2·b1 ; y : L2·a1 − L1·a2.
  const lx = `${nbL(det)}x=${affineParamL(e.p1.d * b2 - e.p2.d * b1, -(c1 * b2 - c2 * b1))}`;
  const ly = `${nbL(det)}y=${affineParamL(e.p2.d * a1 - e.p1.d * a2, -(c2 * a1 - c1 * a2))}`;
  return { ecr, lx, ly, det, combX: `${b2 === 0 ? "" : `${qp(b2)}\\cdot L_1`}${b1 === 0 ? "" : `${b1 > 0 ? "-" : "+"}${nbL(Math.abs(b1))}\\cdot L_2`}`, combY: `${a1 === 0 ? "" : `${qp(a1)}\\cdot L_2`}${a2 === 0 ? "" : `${a2 > 0 ? "-" : "+"}${nbL(Math.abs(a2))}\\cdot L_1`}` };
}

function etapeCoord(e: E, axe: 0 | 1): EtapeA {
  const s = systemeEnXY(e);
  const nom = AXES[axe];
  const c = comps(e.dr.A)[axe];
  const k = comps(e.dr.u)[axe];
  const lres = `${nom}=${affineParamL(c, k)}`;
  return {
    id: nom,
    libelle: `${nom} en fonction de λ`,
    consigne: axe === 0 ? [t("On pose z = λ. Résous le système en x et y : exprime x en fonction de λ.")] : [t("Exprime y en fonction de λ.")],
    saisie: {
      type: "affine",
      vars: ["λ", "k", "t"],
      unParametre: true,
      label: `${nom} en fonction de λ`,
      labelLatex: `${nom}=`,
      placeholder: axe === 0 ? "ex : 7 − 13λ" : "ex : −5 + 13λ",
      attendu: { coef: { "λ": k }, c },
      illisible: ILLISIBLE_A.param(axe === 0 ? "7 − 13λ" : "−5 + 13λ"),
      leurres: [
        [{ coef: { "λ": -k }, c }, "Le nombre est juste, mais pas le coefficient de λ : attention au signe quand tu passes λ dans l'autre membre."],
        [{ coef: { "λ": k }, c: -c }, "Le coefficient de λ est juste, mais pas le nombre seul : vérifie les signes."],
      ],
    },
    aide1: { texte: [t("Remplace z par λ dans les deux équations : il reste un système de deux équations en x et y (λ joue le rôle d'un nombre). Résous-le par combinaison ou par substitution.")] },
    aide2: { texte: [t("Le système devient "), l(`\\begin{cases}${s.ecr[0]}\\\\${s.ecr[1]}\\end{cases}`), t(axe === 0 ? " : élimine y." : " : élimine x (ou remplace x par l'expression trouvée).")] },
    reponse: [l(lres)],
    recap: [l(lres)],
    corrige: [
      utilise(undefined, [t("On pose z = λ ; le système devient "), l(`\\begin{cases}${s.ecr[0]}\\ (L_1)\\\\${s.ecr[1]}\\ (L_2)\\end{cases}`), t(".")]),
      calcul(undefined, axe === 0 ? [ligne(s.lx, [t("combinaison "), l(s.combX)]), ligne(lres)] : [ligne(s.ly, [t("combinaison "), l(s.combY)]), ligne(lres)]),
      resultat(undefined, [l(lres)]),
      ...(axe === 0 ? [piege(undefined, [t("λ passe dans le second membre avec le signe opposé.")])] : []),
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
    aide1: [t("Dans un système d'équations paramétriques, les coefficients de λ sont les composantes d'un vecteur directeur.")],
    aide2: [t("Écris le système complet : x, y (trouvés) et z = λ. Le coefficient de λ dans z = λ vaut 1.")],
    utilise: [l(`d\\equiv ${paramDroiteL(e.dr)}`), t(" : les coefficients de λ forment un vecteur directeur.")],
    calculs: [],
    leurres: [
      [n1, "C'est un vecteur normal du premier plan : il est orthogonal à la droite, pas parallèle."],
      [e.p2.n, "C'est un vecteur normal du second plan : il est orthogonal à la droite, pas parallèle."],
    ],
  });
}

export function etapesDP(e: E): EtapeA[] {
  if (e.famille === "systeme") return [etapeCoord(e, 0), etapeCoord(e, 1), etapeDirecteurSysteme(e)];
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
      aide2: [t(`Sa composante ${AXES[axe]} est nulle (d est dans le plan ${nomPlan}), et ses deux autres composantes a et b vérifient `), l(`${combinaisonVarL(comps(e.p2.n).map((c, i) => (i === axe ? 0 : c)), nomsAB(axe))}=0`), t(".")],
      utilise: [t("Un vecteur directeur de d est orthogonal à "), l(vecColL("n", e.p2.n)), t(` et sa composante ${AXES[axe]} est nulle.`)],
      calculs: [`${vecColL("n", e.p2.n)}\\bullet ${vecColL("u", e.dr.u)}=${nbL(dot(e.p2.n, e.dr.u))}`],
      leurres: [[e.p2.n, "C'est un vecteur normal de π : il est orthogonal à π, donc pas parallèle à d."]],
    });
    const param = etapeParamDroite("param", "d", e.dr, { consigne: [t("Écris un système d'équations paramétriques de d (paramètre λ).")] });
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
    utilise: [t("d ⊥ π : un vecteur normal de π est un vecteur directeur de d (synth. 17).")],
    calculs: [`\\pi\\equiv ${eqPlanL(e.p1)}\\ \\Rightarrow\\ ${vecColL("n", e.p1.n)}`],
    leurres: [],
  });
  return [dir, etapeParamDroite("param", "d", e.dr, { nomPoint: "M", nomVecteur: "n" }), etapeCartDroite("cart", "d", e.dr)];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "orthogonale") return [l(`d\\equiv ${paramDroiteL(e.dr)}`), t(" ; "), l(`d\\equiv ${cartDroiteL(e.dr)}`)];
  return [l(`d\\equiv ${paramDroiteL(e.dr)}`), t(" ; vecteur directeur "), l(vecColL("u", e.dr.u))];
}
