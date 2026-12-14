import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../communAnalytique/etapes";
import { EX_COMPOSANTE } from "../communAnalytique/briques";
import { etapeComposantes } from "../communVectorielle/briques";
import type { DroiteE, PlanE } from "../communAnalytique";
import { affineParamL, AXES, comps, dot, eqPlanL, l, mul, nbL, paramDroiteL, pointL, qp, sub, t, vecColL } from "../communAnalytique";
import type { ExerciceDPI } from "./index";

/** Couche C de `56gen160`. */
type E = ExerciceDPI;

/** Substitution des équations paramétriques dans l'équation du plan : « 2(1 + 3λ) − (2 − λ) + 4(−1 + 2λ) = 5 ». */
export function substitutionParamL(plan: PlanE, dr: DroiteE): string {
  const termes = AXES.map((_, i) => ({ c: comps(plan.n)[i], e: affineParamL(comps(dr.A)[i], comps(dr.u)[i]) })).filter((x) => x.c !== 0);
  const s = termes.map((x, i) => `${x.c < 0 ? "-" : i === 0 ? "" : "+"}${Math.abs(x.c) === 1 ? "" : nbL(Math.abs(x.c))}\\left(${x.e}\\right)`).join("");
  return `${s}=${nbL(plan.d)}`;
}

/** Étape « valeur de λ au point de percée ». */
export function etapeLambdaPercee(plan: PlanE, dr: DroiteE, lambda: number, nomPlan = "\\pi"): EtapeA {
  const nA = dot(plan.n, dr.A);
  const nu = dot(plan.n, dr.u);
  const reduite = `${nbL(nA)}${nu < 0 ? "-" : "+"}${Math.abs(nu) === 1 ? "" : nbL(Math.abs(nu))}\\lambda=${nbL(plan.d)}`;
  return {
    id: "lambda",
    libelle: "La valeur de λ",
    consigne: [t("Remplace x, y et z par leurs expressions en λ dans l'équation de "), l(nomPlan), t(" : quelle valeur de λ obtiens-tu ?")],
    saisie: {
      type: "nombres",
      champs: [{ label: "Valeur de λ", labelLatex: "\\lambda=", placeholder: EX_COMPOSANTE, attendu: lambda }],
      candidats: [
        { valeurs: [-lambda], message: "Attention au signe : en passant le nombre seul dans l'autre membre, il change de signe." },
        { valeurs: [(plan.d + nA) / nu], message: "Erreur de signe en isolant λ : soustrais le nombre seul des deux membres." },
      ],
    },
    aide1: { texte: [t("Un point de d dont les coordonnées vérifient l'équation du plan est un point commun : remplace x, y, z par les expressions de la droite, puis résous l'équation du premier degré en λ.")] },
    aide2: { texte: [t("Ici : "), l(substitutionParamL(plan, dr)), t(". Développe et réduis.")] },
    reponse: [l(`\\lambda=${nbL(lambda)}`)],
    recap: [l(`\\lambda=${nbL(lambda)}`)],
    corrige: [
      utilise(undefined, [t("Le point de percée est sur d (équations paramétriques) et dans "), l(nomPlan), t(" (équation cartésienne).")]),
      calcul(undefined, [ligne(substitutionParamL(plan, dr)), ligne(reduite), ligne(`\\lambda=${nbL(lambda)}`)]),
      resultat(undefined, [l(`\\lambda=${nbL(lambda)}`)]),
    ],
  };
}

/** Étape « coordonnées du point de percée I ». */
export function etapePointPercee(dr: DroiteE, lambda: number, I: { x: number; y: number; z: number }, nom = "I"): EtapeA {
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
        { valeur: sub(dr.A, mul(dr.u, lambda)), message: "Remplace λ par sa valeur dans x = x_A + λ·x_u (avec un « + »)." },
        { valeur: mul(dr.u, lambda), message: "Il faut ajouter les coordonnées du point de la droite : x = x_A + λ·x_u." },
      ],
    },
    aide1: { texte: [t("Remplace λ par la valeur trouvée dans les trois équations paramétriques de d.")] },
    aide2: { texte: [l(`d\\equiv ${paramDroiteL(dr)}`), t(" avec "), l(`\\lambda=${nbL(lambda)}`), t(".")] },
    reponse: [l(pointL(nom, I))],
    recap: [l(pointL(nom, I))],
    corrige: [calcul(undefined, AXES.map((a, i) => ligne(`${a}_{${nom}}=${nbL(comps(dr.A)[i])}+${qp(lambda)}\\cdot ${qp(comps(dr.u)[i])}=${nbL(comps(I)[i])}`))), resultat(undefined, [l(pointL(nom, I))]), piege(undefined, [t("λ n'est pas le point : il faut encore calculer ses trois coordonnées.")])],
  };
}

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne ");
  if (e.famille === "deuxPoints") return [rep, t("les points "), l(pointL("A", e.dr.A)), t(" et "), l(pointL("B", e.B)), t(" et le plan "), l(`\\pi\\equiv ${eqPlanL(e.plan)}`), t(".")];
  if (e.famille === "parametre") {
    const c = comps(e.plan.n).map((x, i) => (i === e.i ? "m" : x));
    let s = "";
    c.forEach((x, i) => {
      if (x === "m") s += `${s === "" ? "" : "+"}m${AXES[i]}`;
      else if (x !== 0) s += `${(x as number) < 0 ? "-" : s === "" ? "" : "+"}${Math.abs(x as number) === 1 ? "" : nbL(Math.abs(x as number))}${AXES[i]}`;
    });
    return [rep, t("la droite "), l(`d\\equiv ${paramDroiteL(e.dr)}`), t(" et, pour un réel m, le plan "), l(`\\pi\\equiv ${s}=${nbL(e.plan.d)}`), t(".")];
  }
  return [rep, t("la droite "), l(`d\\equiv ${paramDroiteL(e.dr)}`), t(" et le plan "), l(`\\pi\\equiv ${eqPlanL(e.plan)}`), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "percee") return [t("Détermine le point de percée de d dans π.")];
  if (e.famille === "deuxPoints") return [t("Détermine le point de percée de la droite AB dans le plan π.")];
  if (e.famille === "position") return [t("La droite d est-elle sécante au plan π, strictement parallèle à π ou incluse dans π ? Justifie.")];
  return [t("Détermine m pour que d soit parallèle à π. La droite est-elle alors strictement parallèle à π ou incluse dans π ?")];
}

const LIB: Record<string, string> = { secante: "Sécante à π", parallele: "Strictement parallèle à π", incluse: "Incluse dans π" };

function etapeProduit(e: E): EtapeA {
  const ps = dot(e.dr.u, e.plan.n);
  return {
    id: "produit",
    libelle: "Le produit scalaire",
    consigne: [t("Calcule "), l("\\vec{u}\\bullet\\vec{n}"), t(", avec "), l("\\vec{u}"), t(" un vecteur directeur de d et "), l("\\vec{n}"), t(" un vecteur normal de π (lus dans les équations).")],
    saisie: { type: "nombres", champs: [{ label: "Produit scalaire", labelLatex: "\\vec{u}\\bullet\\vec{n}=", placeholder: "ex : 1234", attendu: ps }], candidats: [{ valeurs: [dot(e.dr.A, e.plan.n)], message: "Tu as pris le POINT de la droite (les nombres seuls) : le vecteur directeur est formé des coefficients de λ." }] },
    aide1: { texte: [t("Dans les équations paramétriques, les coefficients de λ forment un vecteur directeur ; dans ax + by + cz = d, le vecteur (a ; b ; c) est normal.")] },
    aide2: { texte: [l(vecColL("u", e.dr.u)), t(" et "), l(vecColL("n", e.plan.n)), t(" : multiplie composante par composante et additionne.")] },
    reponse: [l(`\\vec{u}\\bullet\\vec{n}=${nbL(ps)}`)],
    recap: [l(`\\vec{u}\\bullet\\vec{n}=${nbL(ps)}`)],
    corrige: [calcul(undefined, [ligne(`\\vec{u}\\bullet\\vec{n}=${nbL(e.dr.u.x)}\\cdot ${qp(e.plan.n.x)}+${qp(e.dr.u.y)}\\cdot ${qp(e.plan.n.y)}+${qp(e.dr.u.z)}\\cdot ${qp(e.plan.n.z)}=${nbL(ps)}`)]), resultat(undefined, [l(`\\vec{u}\\bullet\\vec{n}=${nbL(ps)}`)])],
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
        secante: "Le produit scalaire est nul : u est orthogonal à n, donc d est parallèle à π (strictement ou incluse).",
        parallele: e.position === "incluse" ? "Le point de d (λ = 0) vérifie l'équation de π : d est incluse dans π." : "Le produit scalaire n'est pas nul : d n'est pas parallèle à π, elle le perce.",
        incluse: e.position === "parallele" ? "Le point de d (λ = 0) ne vérifie pas l'équation de π : d est strictement parallèle à π." : "Le produit scalaire n'est pas nul : d n'est pas parallèle à π, elle le perce.",
      },
      explication: `La droite est ${LIB[e.position].toLowerCase()}.`,
    },
    aide1: { texte: [t("d ∥ π quand u • n = 0. Si c'est le cas, teste un point de d : s'il est dans π, d est incluse ; sinon, strictement parallèle.")] },
    aide2: { texte: [t("Tu as trouvé u • n ; le point de d obtenu pour λ = 0 est "), l(pointL("A", e.dr.A)), t(".")] },
    reponse: [t(`${LIB[e.position]}.`)],
    recap: [t(LIB[e.position])],
    corrige: [
      utilise(undefined, [t("d ∥ π ⟺ "), l("\\vec{u}\\bullet\\vec{n}=0"), t(" (synth. 16).")]),
      calcul(undefined, ps === 0 ? [ligne(`\\vec{u}\\bullet\\vec{n}=0`), ligne(`${pointL("A", e.dr.A)}\\ :\\ ${nbL(val)}${val === e.plan.d ? "=" : "\\neq "}${nbL(e.plan.d)}`, "A dans π ?")] : [ligne(`\\vec{u}\\bullet\\vec{n}=${nbL(ps)}\\neq 0`)]),
      resultat(undefined, [t(`d est ${LIB[e.position].toLowerCase()}.`)]),
      piege(undefined, [t("u • n = 0 signifie d parallèle à π (et non perpendiculaire) ; d ⊥ π quand u est colinéaire à n.")]),
    ],
  };
}

function etapesParametre(e: E): EtapeA[] {
  const uc = comps(e.dr.u);
  const c = comps(e.plan.n);
  const S = c.reduce((s, x, j) => (j === e.i ? s : s + x * uc[j]), 0);
  const exprL = `${uc[e.i] === 1 ? "" : uc[e.i] === -1 ? "-" : nbL(uc[e.i])}m${S === 0 ? "" : S > 0 ? `+${nbL(S)}` : `-${nbL(-S)}`}`;
  const s1: EtapeA = {
    id: "m",
    libelle: "La valeur de m",
    consigne: [t("Pour quelle valeur de m la droite d est-elle parallèle au plan π ?")],
    saisie: { type: "nombres", champs: [{ label: "Valeur de m", labelLatex: "m=", placeholder: EX_COMPOSANTE, attendu: e.m }], candidats: [{ valeurs: [-e.m], message: "Attention au signe en isolant m." }] },
    aide1: { texte: [t("d ∥ π ⟺ "), l("\\vec{u}\\bullet\\vec{n}=0"), t(", avec n formé des coefficients de x, y, z (m compris).")] },
    aide2: { texte: [l(vecColL("u", e.dr.u)), t(" et "), l(`\\vec{n}\\begin{pmatrix}${c.map((x, i) => (i === e.i ? "m" : nbL(x))).join("\\\\")}\\end{pmatrix}`), t(" : écris le produit scalaire et résous « = 0 ».")] },
    reponse: [l(`m=${nbL(e.m)}`)],
    recap: [l(`m=${nbL(e.m)}`)],
    corrige: [utilise(undefined, [t("d ∥ π ⟺ "), l("\\vec{u}\\bullet\\vec{n}=0"), t(".")]), calcul(undefined, [ligne(`\\vec{u}\\bullet\\vec{n}=${exprL}=0`), ligne(`m=${nbL(e.m)}`)]), resultat(undefined, [l(`m=${nbL(e.m)}`)]), piege(undefined, [t("Le second membre de l'équation du plan n'intervient pas dans u • n.")])],
  };
  const val = dot(e.plan.n, e.dr.A);
  const s2: EtapeA = {
    id: "nature",
    libelle: "Strictement parallèle ou incluse ?",
    consigne: [t("Pour cette valeur de m, la droite d est-elle strictement parallèle à π ou incluse dans π ?")],
    saisie: {
      type: "choix",
      options: [
        { id: "parallele", fragments: [t("Strictement parallèle à π")] },
        { id: "incluse", fragments: [t("Incluse dans π")] },
      ],
      bonne: e.position,
      messages: { parallele: "Le point de d obtenu pour λ = 0 vérifie l'équation de π : d est incluse.", incluse: "Le point de d obtenu pour λ = 0 ne vérifie pas l'équation de π : d est strictement parallèle." },
      explication: e.position === "incluse" ? "Un point de d est dans π." : "Aucun point de d n'est dans π.",
    },
    aide1: { texte: [t("Une droite parallèle à un plan est incluse dedans si un de ses points est dans le plan.")] },
    aide2: { texte: [t("Teste le point "), l(pointL("A", e.dr.A)), t(" (λ = 0) dans l'équation de π, avec la valeur de m trouvée.")] },
    reponse: [t(e.position === "incluse" ? "Incluse dans π." : "Strictement parallèle à π.")],
    recap: [t(e.position === "incluse" ? "d ⊂ π" : "d ∥ π, strictement")],
    corrige: [calcul(undefined, [ligne(`${pointL("A", e.dr.A)}\\ :\\ ${nbL(val)}${val === e.plan.d ? "=" : "\\neq "}${nbL(e.plan.d)}`)]), resultat(undefined, [t(e.position === "incluse" ? "A est dans π : d est incluse dans π." : "A n'est pas dans π : d est strictement parallèle à π.")])],
  };
  return [s1, s2];
}

export function etapesDPI(e: E): EtapeA[] {
  if (e.famille === "percee") return [etapeLambdaPercee(e.plan, e.dr, e.lambda), etapePointPercee(e.dr, e.lambda, e.I)];
  if (e.famille === "deuxPoints")
    return [
      etapeComposantes("ab", "A", e.dr.A, "B", e.B),
      { ...etapeLambdaPercee(e.plan, e.dr, e.lambda), consigne: [t("Écris les équations paramétriques de AB (point A, vecteur "), l("\\overrightarrow{AB}"), t(") et remplace x, y, z dans l'équation de π : quelle valeur de λ obtiens-tu ?")] },
      etapePointPercee(e.dr, e.lambda, e.I),
    ];
  if (e.famille === "position") return [etapeProduit(e), etapePosition(e)];
  return etapesParametre(e);
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "percee" || e.famille === "deuxPoints") return [l(`\\lambda=${nbL(e.lambda)}`), t(" ; "), l(pointL("I", e.I))];
  if (e.famille === "position") return [t(`${LIB[e.position]}.`)];
  return [l(`m=${nbL(e.m)}`), t(e.position === "incluse" ? " ; d est alors incluse dans π." : " ; d est alors strictement parallèle à π.")];
}
