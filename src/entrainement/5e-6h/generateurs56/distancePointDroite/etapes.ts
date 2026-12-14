import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../communAnalytique/etapes";
import { etapeDistanceExacte, etapeEquationPlan, lignesPointNormal } from "../communAnalytique/briques";
import { etapeLambdaPercee, etapePointPercee } from "../droitePlan/etapes";
import { AXES, comps, dot, l, nbL, paramDroiteL, pointL, qp, racineL, sub, t, vecColL } from "../communAnalytique";
import type { ExerciceDPD } from "./index";

/** Couche C de `56gen163`. */
type E = ExerciceDPD;

export function donnees(e: E): Frag[] {
  return [t("Dans un repère orthonormé de l'espace, on donne le point "), l(pointL("P", e.P)), t(" et la droite "), l(`d\\equiv ${paramDroiteL(e.dr)}`), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "plan") return [t("Calcule la distance du point P à la droite d (valeur exacte), en passant par le plan π mené par P perpendiculairement à d.")];
  return [t("Détermine la projection orthogonale Q de P sur d, puis le symétrique P′ de P par rapport à d.")];
}

function etapePlan(e: E): EtapeA {
  return etapeEquationPlan("plan", "\\pi", e.plan, {
    consigne: [t("Écris une équation cartésienne du plan π mené par P perpendiculairement à d.")],
    aide1: [t("Un plan perpendiculaire à d a pour vecteur normal un vecteur directeur de d (synth. 17) ; il passe par P.")],
    aide1Latex: "a(x-x_P)+b(y-y_P)+c(z-z_P)=0",
    aide2: [t("Le vecteur directeur de d est "), l(vecColL("u", e.dr.u)), t(" (coefficients de λ) ; le point est "), l(pointL("P", e.P)), t(".")],
    utilise: [t("π ⊥ d : "), l(vecColL("u", e.dr.u)), t(" est normal à π ; P ∈ π.")],
    calculs: lignesPointNormal(e.P, e.dr.u),
    leurres: [[{ n: e.dr.A, d: dot(e.dr.A, e.P) }, "Ce sont les coordonnées du point de d (les nombres seuls), pas le vecteur directeur (les coefficients de λ)."], [{ n: e.dr.u, d: dot(e.dr.u, e.dr.A) }, "Ce plan passe par le point de d, pas par P."]],
  });
}

export function etapesDPD(e: E): EtapeA[] {
  const lam = etapeLambdaPercee(e.plan, e.dr, e.lambda);
  const Q = { ...etapePointPercee(e.dr, e.lambda, e.Q, "Q"), consigne: [t("Calcule les coordonnées du point de percée Q de d dans π : c'est la projection orthogonale de P sur d.")] };
  if (e.famille === "plan") {
    const dist = etapeDistanceExacte("distance", {
      etiquette: "|PQ|",
      libelle: "La distance",
      consigne: [t("Calcule la distance de P à d, c'est-à-dire |PQ|.")],
      dist2: e.dist2,
      aide1: [t("La distance d'un point à une droite est la distance de ce point à sa projection orthogonale :")],
      aide1Latex: "|PQ|=\\sqrt{(x_P-x_Q)^2+(y_P-y_Q)^2+(z_P-z_Q)^2}",
      aide2: [t("Calcule les trois écarts entre "), l(pointL("P", e.P)), t(" et "), l(pointL("Q", e.Q)), t(", puis leurs carrés.")],
      utilise: [t("dist(P ; d) = |PQ| (synth. 19 b).")],
      lignes: [`|PQ|=\\sqrt{${AXES.map((_, i) => `${qp(comps(e.P)[i] - comps(e.Q)[i])}^2`).join("+")}}=\\sqrt{${nbL(e.dist2)}}=${racineL(e.dist2)}`],
    });
    return [etapePlan(e), lam, Q, dist];
  }
  const Pp = sub(e.Q, sub(e.P, e.Q));
  const Qd: EtapeA = {
    ...Q,
    consigne: [t("Calcule les coordonnées de la projection orthogonale Q de P sur d.")],
    aide1: { texte: [t("Q est le point de percée de d dans le plan mené par P perpendiculairement à d (vecteur normal : le vecteur directeur de d). Écris ce plan, remplace x, y, z par les expressions de d, calcule λ puis Q.")] },
    aide2: { texte: [t("Le plan est "), l("\\pi\\equiv"), t(" « "), l(lignesPointNormal(e.P, e.dr.u)[1]), t(" » ; remplace x, y, z par les expressions de d.")] },
    corrige: [...etapePlan(e).corrige, ...lam.corrige, ...Q.corrige],
  };
  const sym: EtapeA = {
    id: "symetrique",
    libelle: "Le symétrique P′",
    consigne: [t("Calcule les coordonnées du symétrique P′ de P par rapport à d.")],
    saisie: {
      type: "triplet",
      indice: "P'",
      nom: "P′",
      nature: "point",
      attendu: Pp,
      candidats: [{ valeur: e.Q, message: "Q est le milieu de [PP′], pas le symétrique : va deux fois plus loin." }, { valeur: sub(e.P, sub(e.Q, e.P)), message: "Tu es parti du mauvais côté : P′ = Q + (Q − P)." }],
    },
    aide1: { texte: [t("Q est le milieu de [PP′] : P′ = Q + (Q − P), coordonnée par coordonnée.")] },
    aide2: { texte: [t("Ici, "), l(pointL("P", e.P)), t(" et "), l(pointL("Q", e.Q)), t(".")] },
    reponse: [l(pointL("P'", Pp))],
    recap: [l(pointL("P'", Pp))],
    corrige: [utilise(undefined, [t("Q milieu de [PP′] : "), l("x_{P'}=2x_Q-x_P"), t(", et de même pour y et z.")]), calcul(undefined, AXES.map((a, i) => ligne(`${a}_{P'}=2\\cdot ${qp(comps(e.Q)[i])}-${qp(comps(e.P)[i])}=${nbL(comps(Pp)[i])}`))), resultat(undefined, [l(pointL("P'", Pp))])],
  };
  return [Qd, sym];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "symetrique") return [l(pointL("Q", e.Q)), t(" ; "), l(pointL("P'", sub(e.Q, sub(e.P, e.Q))))];
  return [l(`\\pi\\equiv ${lignesPointNormal(e.P, e.dr.u)[1]}`), t(" ; "), l(pointL("Q", e.Q)), t(" ; "), l(`\\text{dist}(P\\,;d)=${racineL(e.dist2)}`)];
}
