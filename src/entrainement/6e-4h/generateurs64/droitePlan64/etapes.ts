import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { EX_COMPOSANTE } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import { etapeComposantes } from "../../../5e-6h/generateurs56/communVectorielle/briques";
import type { DroiteE, PlanE } from "../../../5e-6h/generateurs56/communAnalytique";
import { affineParamL, AXES, comps, dot, eqPlanL, l, mul, nbL, paramDroiteL, pointL, qp, sub, t, vecColL } from "../../../5e-6h/generateurs56/communAnalytique";
import { COURS_PARALLELISME_ORTHOGONALITE_64 } from "../../commun64/coursPointsAnalytique64";
import type { ExerciceDPI } from "./index";

/** Couche C de `64gen50` (copie de `56gen160` : famille `parametre` retirée ; paramètre r — k pour la droite AB — comme le
 * manuel 4h ; textes sans produit scalaire : x_u x_n + y_u y_n + z_u z_n). */
type E = ExerciceDPI;

/** Nom du paramètre : KaTeX et texte (r pour une droite, k pour la droite AB, comme le manuel 4h). */
interface Param {
  l: string;
  t: string;
}
const R: Param = { l: "r", t: "r" };
const K: Param = { l: "k", t: "k" };
/** Relation entre les composantes de u et de n (le manuel 4h ne dit jamais « produit scalaire »). */
const SOMME_L = "x_ux_n+y_uy_n+z_uz_n";
const SOMME_T = "x_u·x_n + y_u·y_n + z_u·z_n";

/** Substitution des équations paramétriques dans l'équation du plan : « 2(1 + 3r) − (2 − r) + 4(−1 + 2r) = 5 ». */
export function substitutionParamL(plan: PlanE, dr: DroiteE, P: Param = R): string {
  const termes = AXES.map((_, i) => ({ c: comps(plan.n)[i], e: affineParamL(comps(dr.A)[i], comps(dr.u)[i], P.l) })).filter((x) => x.c !== 0);
  const s = termes.map((x, i) => `${x.c < 0 ? "-" : i === 0 ? "" : "+"}${Math.abs(x.c) === 1 ? "" : nbL(Math.abs(x.c))}\\left(${x.e}\\right)`).join("");
  return `${s}=${nbL(plan.d)}`;
}

/** Étape « valeur du paramètre au point de percée ». */
export function etapeParametrePercee(plan: PlanE, dr: DroiteE, valeur: number, P: Param = R, nomPlan = "\\pi"): EtapeA {
  const nA = dot(plan.n, dr.A);
  const nu = dot(plan.n, dr.u);
  const reduite = `${nbL(nA)}${nu < 0 ? "-" : "+"}${Math.abs(nu) === 1 ? "" : nbL(Math.abs(nu))}${P.l}=${nbL(plan.d)}`;
  return {
    id: "lambda",
    libelle: `La valeur de ${P.t}`,
    consigne: [t(`Remplace x, y et z par leurs expressions en ${P.t} dans l'équation de `), l(nomPlan), t(` : quelle valeur de ${P.t} obtiens-tu ?`)],
    saisie: {
      type: "nombres",
      champs: [{ label: `Valeur de ${P.t}`, labelLatex: `${P.l}=`, placeholder: EX_COMPOSANTE, attendu: valeur }],
      candidats: [
        { valeurs: [-valeur], message: "Attention au signe : en passant le nombre seul dans l'autre membre, il change de signe." },
        { valeurs: [(plan.d + nA) / nu], message: `Erreur de signe en isolant ${P.t} : soustrais le nombre seul des deux membres.` },
      ],
    },
    aide1: { texte: [t(`Un point de la droite dont les coordonnées vérifient l'équation du plan est un point commun : remplace x, y, z par les expressions de la droite, puis résous l'équation du premier degré en ${P.t}.`)] },
    aide2: { texte: [t("Ici : "), l(substitutionParamL(plan, dr, P)), t(". Développe et réduis.")] },
    reponse: [l(`${P.l}=${nbL(valeur)}`)],
    recap: [l(`${P.l}=${nbL(valeur)}`)],
    corrige: [
      utilise(undefined, [t("Le point de percée est sur la droite (équations paramétriques) et dans "), l(nomPlan), t(" (équation cartésienne).")]),
      calcul(undefined, [ligne(substitutionParamL(plan, dr, P)), ligne(reduite), ligne(`${P.l}=${nbL(valeur)}`)]),
      resultat(undefined, [l(`${P.l}=${nbL(valeur)}`)]),
    ],
  };
}

/** Étape « coordonnées du point de percée I ». */
export function etapePointPercee(dr: DroiteE, valeur: number, I: { x: number; y: number; z: number }, P: Param = R, nom = "I", nomDroite = "d"): EtapeA {
  return {
    id: "point",
    libelle: `Le point ${nom}`,
    consigne: [t(`Calcule les coordonnées du point de percée ${nom}.`)],
    saisie: {
      type: "triplet",
      indice: nom,
      nom,
      nature: "point",
      attendu: I,
      candidats: [
        { valeur: sub(dr.A, mul(dr.u, valeur)), message: `Remplace ${P.t} par sa valeur dans x = x_A + ${P.t}·x_u (avec un « + »).` },
        { valeur: mul(dr.u, valeur), message: `Il faut ajouter les coordonnées du point de départ : x = x_A + ${P.t}·x_u.` },
      ],
    },
    aide1: { texte: [t(`Remplace ${P.t} par la valeur trouvée dans les trois équations paramétriques de la droite.`)] },
    aide2: { texte: [l(`${nomDroite}\\equiv ${paramDroiteL(dr, P.l)}`), t(" avec "), l(`${P.l}=${nbL(valeur)}`), t(".")] },
    reponse: [l(pointL(nom, I))],
    recap: [l(pointL(nom, I))],
    corrige: [calcul(undefined, AXES.map((a, i) => ligne(`${a}_{${nom}}=${nbL(comps(dr.A)[i])}+${qp(valeur)}\\cdot ${qp(comps(dr.u)[i])}=${nbL(comps(I)[i])}`))), resultat(undefined, [l(pointL(nom, I))]), piege(undefined, [t(`${P.t} n'est pas le point : il faut encore calculer ses trois coordonnées.`)])],
  };
}

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne ");
  if (e.famille === "deuxPoints") return [rep, t("les points "), l(pointL("A", e.dr.A)), t(" et "), l(pointL("B", e.B)), t(" et le plan "), l(`\\pi\\equiv ${eqPlanL(e.plan)}`), t(".")];
  return [rep, t("la droite "), l(`d\\equiv ${paramDroiteL(e.dr, R.l)}`), t(" et le plan "), l(`\\pi\\equiv ${eqPlanL(e.plan)}`), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "percee") return [t("Détermine le point de percée de d dans π.")];
  if (e.famille === "deuxPoints") return [t("Détermine le point de percée de la droite AB dans le plan π.")];
  return [t("La droite d est-elle sécante au plan π, strictement parallèle à π ou incluse dans π ? Justifie.")];
}

const LIB: Record<string, string> = { secante: "Sécante à π", parallele: "Strictement parallèle à π", incluse: "Incluse dans π" };

function etapeProduit(e: E): EtapeA {
  const ps = dot(e.dr.u, e.plan.n);
  return {
    id: "produit",
    libelle: "La relation entre les composantes",
    consigne: [t("Calcule "), l(SOMME_L), t(", avec "), l("\\vec{u}"), t(" un vecteur directeur de d et "), l("\\vec{n}"), t(" un vecteur normal de π (lus dans les équations).")],
    saisie: { type: "nombres", champs: [{ label: "Somme des produits des composantes", labelLatex: `${SOMME_L}=`, placeholder: "ex : 1234", attendu: ps }], candidats: [{ valeurs: [dot(e.dr.A, e.plan.n)], message: "Tu as pris le POINT de la droite (les nombres seuls) : le vecteur directeur est formé des coefficients de r." }] },
    aide1: { texte: [t("Dans les équations paramétriques, les coefficients de r forment un vecteur directeur ; dans ax + by + cz = d, le vecteur (a ; b ; c) est normal.")] },
    aide2: { texte: [l(vecColL("u", e.dr.u)), t(" et "), l(vecColL("n", e.plan.n)), t(" : multiplie composante par composante et additionne.")] },
    reponse: [l(`${SOMME_L}=${nbL(ps)}`)],
    recap: [l(`${SOMME_L}=${nbL(ps)}`)],
    corrige: [calcul(undefined, [ligne(`${SOMME_L}=${nbL(e.dr.u.x)}\\cdot ${qp(e.plan.n.x)}+${qp(e.dr.u.y)}\\cdot ${qp(e.plan.n.y)}+${qp(e.dr.u.z)}\\cdot ${qp(e.plan.n.z)}=${nbL(ps)}`)]), resultat(undefined, [l(`${SOMME_L}=${nbL(ps)}`)])],
  };
}

function etapePosition(e: E): EtapeA {
  const val = dot(e.plan.n, e.dr.A);
  const ps = dot(e.dr.u, e.plan.n);
  return {
    id: "position",
    libelle: "La position",
    consigne: [t("La droite d est-elle sécante à π, strictement parallèle à π ou incluse dans π ?")],
    saisie: {
      type: "choix",
      options: (["secante", "parallele", "incluse"] as const).map((p) => ({ id: p, fragments: [t(LIB[p])] })),
      bonne: e.position,
      messages: {
        secante: `${SOMME_T} = 0 : u est orthogonal à n, donc d est parallèle à π (strictement ou incluse).`,
        parallele: e.position === "incluse" ? "Le point de d (r = 0) vérifie l'équation de π : d est incluse dans π." : `${SOMME_T} n'est pas nul : d n'est pas parallèle à π, elle le perce.`,
        incluse: e.position === "parallele" ? "Le point de d (r = 0) ne vérifie pas l'équation de π : d est strictement parallèle à π." : `${SOMME_T} n'est pas nul : d n'est pas parallèle à π, elle le perce.`,
      },
      explication: `La droite est ${LIB[e.position].toLowerCase()}.`,
    },
    aide1: { texte: [t("d ∥ π quand un vecteur directeur u de d est orthogonal à un vecteur normal n de π : "), l(`${SOMME_L}=0`), t(". Si c'est le cas, teste un point de d : s'il est dans π, d est incluse ; sinon, strictement parallèle.")] },
    aide2: { texte: [t("Tu as trouvé "), l(SOMME_L), t(" ; le point de d obtenu pour r = 0 est "), l(pointL("A", e.dr.A)), t(".")] },
    reponse: [t(`${LIB[e.position]}.`)],
    recap: [t(LIB[e.position])],
    corrige: [
      utilise(undefined, [t(`d ∥ π ⟺ u⃗ orthogonal à n⃗ ${COURS_PARALLELISME_ORTHOGONALITE_64} : `), l(`${SOMME_L}=0`), t(".")]),
      calcul(undefined, ps === 0 ? [ligne(`${SOMME_L}=0`), ligne(`${pointL("A", e.dr.A)}\\ :\\ ${nbL(val)}${val === e.plan.d ? "=" : "\\neq "}${nbL(e.plan.d)}`, "A dans π ?")] : [ligne(`${SOMME_L}=${nbL(ps)}\\neq 0`)]),
      resultat(undefined, [t(`d est ${LIB[e.position].toLowerCase()}.`)]),
      piege(undefined, [t("u orthogonal à n signifie d parallèle à π (et non perpendiculaire) ; d ⊥ π quand u est colinéaire à n.")]),
    ],
  };
}

export function etapesDPI(e: E): EtapeA[] {
  if (e.famille === "percee") return [etapeParametrePercee(e.plan, e.dr, e.lambda, R), etapePointPercee(e.dr, e.lambda, e.I, R)];
  if (e.famille === "deuxPoints")
    return [
      etapeComposantes("ab", "A", e.dr.A, "B", e.B),
      { ...etapeParametrePercee(e.plan, e.dr, e.lambda, K), consigne: [t("Écris les équations paramétriques de AB (point A, vecteur "), l("\\overrightarrow{AB}"), t(", paramètre k) et remplace x, y, z dans l'équation de π : quelle valeur de k obtiens-tu ?")] },
      etapePointPercee(e.dr, e.lambda, e.I, K, "I", "AB"),
    ];
  return [etapeProduit(e), etapePosition(e)];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "percee") return [l(`r=${nbL(e.lambda)}`), t(" ; "), l(pointL("I", e.I))];
  if (e.famille === "deuxPoints") return [l(`k=${nbL(e.lambda)}`), t(" ; "), l(pointL("I", e.I))];
  return [t(`${LIB[e.position]}.`)];
}
