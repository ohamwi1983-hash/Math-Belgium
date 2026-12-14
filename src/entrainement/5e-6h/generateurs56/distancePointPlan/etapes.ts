import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../communAnalytique/etapes";
import { EX_COMPOSANTE, etapeDistanceExacte, etapeParamDroite, substitutionL } from "../communAnalytique/briques";
import { etapeLambdaPercee, etapePointPercee } from "../droitePlan/etapes";
import { AXES, comps, dot, eqPlanL, l, nbL, norme2, paramDroiteL, pointL, qp, racineL, sub, surPlan, t, vecColL } from "../communAnalytique";
import type { ExerciceDPP } from "./index";

/** Couche C de `56gen162`. */
type E = ExerciceDPP;

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne ");
  if (e.famille === "paralleles") return [rep, t("les plans parallèles "), l(`\\alpha\\equiv ${eqPlanL(e.plan)}`), t(" et "), l(`\\beta\\equiv ${eqPlanL(e.plan2)}`), t(".")];
  return [rep, t("le point "), l(pointL("P", e.P)), t(" et le plan "), l(`\\pi\\equiv ${eqPlanL(e.plan)}`), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "projection") return [t("Calcule la distance du point P au plan π en passant par la projection orthogonale Q de P sur π (valeur exacte).")];
  if (e.famille === "formule") return [t("Calcule la distance du point P au plan π à l'aide de la formule (valeur exacte).")];
  if (e.famille === "paralleles") return [t("Calcule la distance entre les plans α et β (valeur exacte).")];
  return [t("Détermine la projection orthogonale Q de P sur π, puis le symétrique P′ de P par rapport à π.")];
}

const formuleL = "\\text{dist}(P\\,;\\pi)=\\dfrac{|ax_P+by_P+cz_P-d|}{\\sqrt{a^2+b^2+c^2}}";

function etapeDistanceFormule(e: E, P: { x: number; y: number; z: number }, nomP: string, nomPlan: string, plan = e.plan): EtapeA {
  const num = dot(plan.n, P) - plan.d;
  const n2 = norme2(plan.n);
  return etapeDistanceExacte("distance", {
    etiquette: `\\text{dist}(${nomP}\\,;${nomPlan})`,
    libelle: "La distance",
    consigne: [t("Calcule la distance.")],
    dist2: e.dist2,
    aide1: [t("Distance d'un point à un plan (ex. 4 b) :")],
    aide1Latex: formuleL,
    aide2: [t("Le numérateur est la valeur absolue de ce que tu as calculé ; au dénominateur, la norme de "), l(vecColL("n", plan.n)), t(".")],
    utilise: [l(formuleL)],
    lignes: [`\\text{dist}=\\dfrac{|${nbL(num)}|}{\\sqrt{${nbL(n2)}}}=${racineL(e.dist2)}`],
    leurres: [
      [Math.abs(num), "Il faut encore diviser par la norme du vecteur normal, √(a² + b² + c²)."],
      [Math.abs(num) / n2, "On divise par la NORME √(a² + b² + c²), pas par a² + b² + c²."],
    ],
  });
}

export function etapesDPP(e: E): EtapeA[] {
  const n = e.plan.n;
  const perp = { A: e.P, u: n };
  const lambda = -e.k;
  if (e.famille === "projection" || e.famille === "symetrique") {
    const param = etapeParamDroite("param", "d", perp, { consigne: [t("Écris un système d'équations paramétriques de la droite d menée par P perpendiculairement à π (paramètre λ).")], nomPoint: "P", nomVecteur: "n" });
    const lam = { ...etapeLambdaPercee(e.plan, perp, lambda), consigne: [t("Avec "), l(`d\\equiv ${paramDroiteL(perp)}`), t(" (point P, vecteur normal de π), remplace x, y, z dans l'équation de π : quelle valeur de λ obtiens-tu ?")] };
    const Q = { ...etapePointPercee(perp, lambda, e.Q, "Q"), consigne: [t("Calcule les coordonnées de Q, projection orthogonale de P sur π (point de percée de d).")] };
    if (e.famille === "symetrique") {
      const Pp = sub(e.Q, sub(e.P, e.Q));
      const sym: EtapeA = {
        id: "symetrique",
        libelle: "Le symétrique P′",
        consigne: [t("Calcule les coordonnées du symétrique P′ de P par rapport à π.")],
        saisie: {
          type: "triplet",
          indice: "P'",
          nom: "P′",
          nature: "point",
          attendu: Pp,
          candidats: [{ valeur: e.Q, message: "Q est le milieu de [PP′], pas le symétrique : va deux fois plus loin." }, { valeur: sub(e.P, sub(e.Q, e.P)), message: "Tu es parti du mauvais côté : P′ = Q + (Q − P)." }],
        },
        aide1: { texte: [t("Q est le milieu de [PP′] : "), l("\\overrightarrow{QP'}=\\overrightarrow{PQ}"), t(", donc P′ = Q + (Q − P), coordonnée par coordonnée.")] },
        aide2: { texte: [t("Ici, "), l(pointL("P", e.P)), t(" et "), l(pointL("Q", e.Q)), t(".")] },
        reponse: [l(pointL("P'", Pp))],
        recap: [l(pointL("P'", Pp))],
        corrige: [utilise(undefined, [t("Q milieu de [PP′] : "), l("x_{P'}=2x_Q-x_P"), t(", et de même pour y et z.")]), calcul(undefined, AXES.map((a, i) => ligne(`${a}_{P'}=2\\cdot ${qp(comps(e.Q)[i])}-${qp(comps(e.P)[i])}=${nbL(comps(Pp)[i])}`))), resultat(undefined, [l(pointL("P'", Pp))])],
      };
      const Qd = { ...Q, consigne: [t("Calcule les coordonnées de la projection orthogonale Q de P sur π (pied de la perpendiculaire menée par P).")], aide1: { texte: [t("Q est le point de percée, dans π, de la droite menée par P avec pour vecteur directeur un vecteur normal de π : écris ses équations paramétriques, remplace dans l'équation de π, calcule λ puis Q.")] }, aide2: { texte: [t("La droite est "), l(`d\\equiv ${paramDroiteL(perp)}`), t(" : remplace x, y, z dans l'équation de π.")] }, corrige: [...lam.corrige, ...Q.corrige] };
      return [Qd, sym];
    }
    const dist = etapeDistanceExacte("distance", {
      etiquette: "|PQ|",
      libelle: "La distance",
      consigne: [t("Calcule la distance de P à π, c'est-à-dire |PQ|.")],
      dist2: e.dist2,
      aide1: [t("La distance d'un point à un plan est la distance de ce point à sa projection orthogonale :")],
      aide1Latex: "|PQ|=\\sqrt{(x_P-x_Q)^2+(y_P-y_Q)^2+(z_P-z_Q)^2}",
      aide2: [t("Calcule les trois écarts entre "), l(pointL("P", e.P)), t(" et "), l(pointL("Q", e.Q)), t(", puis leurs carrés.")],
      utilise: [t("dist(P ; π) = |PQ| (synth. 19 a).")],
      lignes: [`|PQ|=\\sqrt{${AXES.map((_, i) => `${qp(comps(e.P)[i] - comps(e.Q)[i])}^2`).join("+")}}=\\sqrt{${nbL(e.dist2)}}=${racineL(e.dist2)}`],
    });
    return [param, lam, Q, dist];
  }
  if (e.famille === "formule") {
    const num = dot(n, e.P) - e.plan.d;
    const s1: EtapeA = {
      id: "numerateur",
      libelle: "Le numérateur",
      consigne: [t("Écris π sous la forme ax + by + cz = d et calcule "), l("ax_P+by_P+cz_P-d"), t(".")],
      saisie: { type: "nombres", champs: [{ label: "Valeur", labelLatex: "ax_P+by_P+cz_P-d=", placeholder: "ex : 1234", attendu: num }], candidats: [{ valeurs: [dot(n, e.P) + e.plan.d], message: "Le second membre d se soustrait : ax_P + by_P + cz_P − d." }, { valeurs: [dot(n, e.P)], message: "Il faut encore soustraire le second membre d." }] },
      aide1: { texte: [t("Remplace x, y, z par les coordonnées de P dans le premier membre, puis soustrais le second membre.")] },
      aide2: { texte: [t("Ici, "), l(`a=${nbL(n.x)},\\ b=${nbL(n.y)},\\ c=${nbL(n.z)},\\ d=${nbL(e.plan.d)}`), t(" et "), l(pointL("P", e.P)), t(".")] },
      reponse: [l(`ax_P+by_P+cz_P-d=${nbL(num)}`)],
      recap: [l(`ax_P+by_P+cz_P-d=${nbL(num)}`)],
      corrige: [calcul(undefined, [ligne(`${substitutionL(e.plan, e.P).split("=")[0]}-${qp(e.plan.d)}=${nbL(num)}`)]), resultat(undefined, [l(`ax_P+by_P+cz_P-d=${nbL(num)}`)])],
    };
    return [s1, etapeDistanceFormule(e, e.P, "P", "\\pi")];
  }
  // paralleles : un point de α, puis la distance de ce point à β.
  const s1: EtapeA = {
    id: "point",
    libelle: "Un point de α",
    consigne: [t("Donne les coordonnées d'un point A du plan α.")],
    saisie: { type: "pointDe", indice: "A", nom: "A", placeholder: EX_COMPOSANTE, ensemble: "α", test: (p) => surPlan(e.plan, p), cible: (p) => (surPlan(e.plan2, p) ? "Ce point est dans β ; on demande un point de α." : null) },
    aide1: { texte: [t("Choisis deux coordonnées (par exemple 0) et calcule la troisième avec l'équation de α.")] },
    aide2: { texte: [t("Par exemple, pose x = 0 et y = 0 dans "), l(`\\alpha\\equiv ${eqPlanL(e.plan)}`), t(" si le coefficient de z permet de calculer z, sinon choisis d'autres valeurs.")] },
    reponse: [l(pointL("A", e.Q)), t(" (par exemple)")],
    recap: [l(pointL("A", e.Q))],
    corrige: [calcul(undefined, [ligne(`${pointL("A", e.Q)}\\ :\\ ${substitutionL(e.plan, e.Q)}`, "A ∈ α")]), resultat(undefined, [l(pointL("A", e.Q)), t(" est un point de α (il y en a une infinité).")])],
  };
  const num2 = dot(n, e.Q) - e.plan2.d;
  const s2 = etapeDistanceExacte("distance", {
    etiquette: "\\text{dist}(\\alpha\\,;\\beta)",
    libelle: "La distance",
    consigne: [t("Calcule la distance entre α et β : c'est la distance d'un point de α au plan β.")],
    dist2: e.dist2,
    aide1: [t("Deux plans parallèles sont partout à la même distance l'un de l'autre : calcule la distance de ton point A au plan β avec la formule")],
    aide1Latex: "\\dfrac{|ax_A+by_A+cz_A-d_\\beta|}{\\sqrt{a^2+b^2+c^2}}",
    aide2: [t("Le second membre est celui de β ; le vecteur normal commun est "), l(vecColL("n", n)), t(".")],
    utilise: [t("dist(α ; β) = dist(A ; β), pour un point A quelconque de α.")],
    lignes: [`\\text{dist}(A\\,;\\beta)=\\dfrac{|${nbL(num2)}|}{\\sqrt{${nbL(norme2(n))}}}=${racineL(e.dist2)}`],
    leurres: [[Math.abs(num2), "Il faut encore diviser par la norme du vecteur normal, √(a² + b² + c²)."], [Math.abs(e.plan2.d - e.plan.d), "La différence des seconds membres ne suffit pas : divise-la par la norme du vecteur normal."]],
  });
  return [s1, s2];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "symetrique") return [l(pointL("Q", e.Q)), t(" ; "), l(pointL("P'", sub(e.Q, sub(e.P, e.Q))))];
  if (e.famille === "paralleles") return [l(`\\text{dist}(\\alpha\\,;\\beta)=${racineL(e.dist2)}`)];
  if (e.famille === "projection") return [l(pointL("Q", e.Q)), t(" ; "), l(`\\text{dist}(P\\,;\\pi)=|PQ|=${racineL(e.dist2)}`)];
  return [l(`\\text{dist}(P\\,;\\pi)=${racineL(e.dist2)}`)];
}
