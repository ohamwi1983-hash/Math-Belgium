import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../communAnalytique/etapes";
import { EX_COMPOSANTE, etapeDistanceExacte } from "../communAnalytique/briques";
import type { V3 } from "../communAnalytique";
import { affine2ParamL, AXES, FIN, combinaisonVarL, comps, dot, l, nbL, norme2, paramDroiteL, pointL, qp, racineL, sub, t, vecColL } from "../communAnalytique";
import type { ExercicePC } from "./index";

/** Couche C de `56gen164`. */
type E = ExercicePC;

export function donnees(e: E): Frag[] {
  return [t("Dans un repère orthonormé de l'espace, on donne les droites gauches "), l(`d_1\\equiv ${paramDroiteL(e.d1, "\\lambda")}`), t(" et "), l(`d_2\\equiv ${paramDroiteL(e.d2, "\\mu")}`), t(". On note P le point de d₁ (paramètre λ) et Q le point de d₂ (paramètre μ) tels que la droite PQ soit leur perpendiculaire commune.")];
}

export function consignePapier(_e?: E): Frag[] {
  return [t("Détermine les points P et Q, puis la distance entre les droites d₁ et d₂ (valeur exacte).")];
}

/** Composantes de PQ en fonction de λ et μ : (A₂ − A₁) + μ·u₂ − λ·u₁. */
const pqL = (e: E) => {
  const c = comps(sub(e.d2.A, e.d1.A));
  const u1 = comps(e.d1.u);
  const u2 = comps(e.d2.u);
  return `\\overrightarrow{PQ}\\begin{pmatrix}${[0, 1, 2].map((i) => affine2ParamL(c[i], -u1[i], u2[i])).join("\\\\")}\\end{pmatrix}`;
};

function etapeEquation(e: E, k: 1 | 2): EtapeA {
  const u = k === 1 ? e.d1.u : e.d2.u;
  const w = sub(e.d2.A, e.d1.A);
  const cl = -dot(e.d1.u, u);
  const cm = dot(e.d2.u, u);
  const d = -dot(w, u);
  const eqL = `${combinaisonVarL([cl, cm], ["\\lambda", "\\mu"])}=${nbL(d)}`;
  return {
    id: `eq${k}`,
    libelle: `${k === 1 ? "Première" : "Seconde"} condition`,
    consigne: [t("Écris la condition "), l(`\\overrightarrow{PQ}\\bullet\\vec{u_${k}}=0`), t(" sous la forme d'une équation en λ et μ (réduis).")],
    saisie: {
      type: "equation",
      vars: ["λ", "μ"],
      label: `Équation ${k} en λ et μ`,
      labelLatex: `\\overrightarrow{PQ}\\bullet\\vec{u_${k}}=0\\iff`,
      placeholder: "ex : 13λ − 7μ = 50",
      attendu: { coef: [cl, cm], d },
      leurres: [[{ coef: [cl, cm], d: -d }, "Le nombre seul change de signe quand il passe dans l'autre membre : vérifie-le."], [{ coef: [-cl, cm], d }, "PQ = Q − P : le terme en λ (venant de P) a un signe « − »."]],
      illisible: `Équation non reconnue : écris une équation en λ et μ avec un signe « = », par exemple 13λ − 7μ = 50 (λ s'écrit l, μ s'écrit mu).${FIN}`,
    },
    aide1: { texte: [t("P = A₁ + λu₁ et Q = A₂ + μu₂, donc "), l("\\overrightarrow{PQ}=\\overrightarrow{A_1A_2}+\\mu\\vec{u_2}-\\lambda\\vec{u_1}"), t(". La perpendiculaire commune est orthogonale aux deux droites : son vecteur est orthogonal à u₁ et à u₂.")] },
    aide2: { texte: [l(pqL(e)), t(" et "), l(vecColL(`u_${k}`, u)), t(" : multiplie composante par composante, additionne et réduis.")] },
    reponse: [l(eqL)],
    recap: [l(eqL)],
    corrige: [
      ...(k === 1 ? [utilise(undefined, [l(pqL(e)), t(" ; "), l("\\overrightarrow{PQ}\\perp\\vec{u_1}"), t(" et "), l("\\overrightarrow{PQ}\\perp\\vec{u_2}"), t(".")])] : []),
      calcul(undefined, [ligne(`\\overrightarrow{PQ}\\bullet${vecColL(`u_${k}`, u)}=0`), ligne(eqL)]),
      resultat(undefined, [l(eqL)]),
      ...(k === 1 ? [piege(undefined, [t("Deux paramètres différents : λ pour d₁, μ pour d₂.")])] : []),
    ],
  };
}

function etapeParametres(e: E): EtapeA {
  return {
    id: "parametres",
    libelle: "λ et μ",
    consigne: [t("Résous le système formé par les deux équations : calcule λ et μ.")],
    saisie: {
      type: "nombres",
      enLigne: true,
      champs: [
        { label: "Valeur de λ", labelLatex: "\\lambda=", placeholder: EX_COMPOSANTE, attendu: e.lambda },
        { label: "Valeur de μ", labelLatex: "\\mu=", placeholder: EX_COMPOSANTE, attendu: e.mu },
      ],
      candidats: [{ valeurs: [e.mu, e.lambda], message: "λ et μ sont échangés." }],
    },
    aide1: { texte: [t("Système de deux équations à deux inconnues : combinaison ou substitution.")] },
    aide2: { texte: [t("Multiplie les équations pour que les coefficients de λ (ou de μ) deviennent opposés, puis additionne.")] },
    reponse: [l(`\\lambda=${nbL(e.lambda)}`), t(" et "), l(`\\mu=${nbL(e.mu)}`)],
    recap: [l(`\\lambda=${nbL(e.lambda)},\\ \\mu=${nbL(e.mu)}`)],
    corrige: [calcul(undefined, [ligne(`\\lambda=${nbL(e.lambda)}`), ligne(`\\mu=${nbL(e.mu)}`)]), resultat(undefined, [l(`\\lambda=${nbL(e.lambda)},\\ \\mu=${nbL(e.mu)}`)])],
  };
}

function etapePoint(id: string, nom: string, A: V3, u: V3, p: number, nomP: string, X: V3): EtapeA {
  return {
    id,
    libelle: `Le point ${nom}`,
    consigne: [t(`Calcule les coordonnées du point ${nom}.`)],
    saisie: { type: "triplet", indice: nom, nom, nature: "point", attendu: X, candidats: [{ valeur: A, message: `Remplace ${nomP === "\\lambda" ? "λ" : "μ"} par sa valeur dans les équations.` }] },
    aide1: { texte: [t(`Remplace ${nomP === "\\lambda" ? "λ" : "μ"} par la valeur trouvée dans les équations paramétriques de ${nom === "P" ? "d₁" : "d₂"}.`)] },
    aide2: { texte: [l(paramDroiteL({ A, u }, nomP)), t(" avec "), l(`${nomP}=${nbL(p)}`), t(".")] },
    reponse: [l(pointL(nom, X))],
    recap: [l(pointL(nom, X))],
    corrige: [calcul(undefined, AXES.map((a, i) => ligne(`${a}_{${nom}}=${nbL(comps(A)[i])}+${qp(p)}\\cdot ${qp(comps(u)[i])}=${nbL(comps(X)[i])}`))), resultat(undefined, [l(pointL(nom, X))])],
  };
}

export function etapesPC(e: E): EtapeA[] {
  const dist = etapeDistanceExacte("distance", {
    etiquette: "|PQ|",
    libelle: "La distance",
    consigne: [t("Calcule la distance entre d₁ et d₂, c'est-à-dire |PQ|.")],
    dist2: e.dist2,
    aide1: [t("La distance de deux droites gauches est la longueur du segment de leur perpendiculaire commune :")],
    aide1Latex: "|PQ|=\\sqrt{(x_Q-x_P)^2+(y_Q-y_P)^2+(z_Q-z_P)^2}",
    aide2: [t("Calcule les trois écarts entre "), l(pointL("P", e.P)), t(" et "), l(pointL("Q", e.Q)), t(", puis leurs carrés.")],
    utilise: [t("dist(d₁ ; d₂) = |PQ| (P et Q, pieds de la perpendiculaire commune).")],
    lignes: [`|PQ|=\\sqrt{${AXES.map((_, i) => `${qp(comps(e.Q)[i] - comps(e.P)[i])}^2`).join("+")}}=\\sqrt{${nbL(norme2(sub(e.Q, e.P)))}}=${racineL(e.dist2)}`],
  });
  return [etapeEquation(e, 1), etapeEquation(e, 2), etapeParametres(e), etapePoint("P", "P", e.d1.A, e.d1.u, e.lambda, "\\lambda", e.P), etapePoint("Q", "Q", e.d2.A, e.d2.u, e.mu, "\\mu", e.Q), dist];
}

export function reponseBreve(e: E): Frag[] {
  return [l(pointL("P", e.P)), t(" ; "), l(pointL("Q", e.Q)), t(" ; perpendiculaire commune "), l(`PQ\\equiv ${paramDroiteL({ A: e.P, u: sub(e.Q, e.P) }, "t")}`), t(" ; "), l(`\\text{dist}(d_1\\,;d_2)=${racineL(e.dist2)}`)];
}
