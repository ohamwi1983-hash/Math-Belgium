import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeS, Mat } from "../communSystemes";
import { appliquer, ensembleL, equationL, l, matriceL, operationReference, opt, pgcd, remonter, resoudre, saisieChoix, saisieEnsemble, systemeL, t, VARS2, VARS3 } from "../communSystemes";
import type { ConfigDroites, ConfigPlans, ExerciceIS } from "./index";

type E = ExerciceIS;

/** Échelonnement entier avec permutation si besoin, lignes simplifiées par leur pgcd. */
export function echelonner(M: Mat): Mat {
  const simplifier = (l: number[]) => {
    const g = l.reduce((a, x) => pgcd(a, x), 0) || 1;
    return l.map((x) => x / g + 0);
  };
  let E = M.map((l) => [...l]);
  for (const i of [1, 2]) if (E[i][0] !== 0) E = appliquer(E, operationReference(E, i, 0, 0));
  E = E.map((l, i) => (i === 0 ? l : simplifier(l)));
  for (const c of [1, 2]) {
    if (E[1][c] === 0 && E[2][c] !== 0) [E[1], E[2]] = [E[2], E[1]];
    if (E[1][c] !== 0) {
      if (E[2][c] !== 0) E = appliquer(E, operationReference(E, 2, 1, c));
      break;
    }
  }
  return E.map((l, i) => (i === 0 ? l : simplifier(l)));
}

const LIB_DROITES: Record<ConfigDroites, string> = {
  secantes: "Elles sont sécantes : un seul point commun.",
  paralleles: "Elles sont parallèles et distinctes : aucun point commun.",
  confondues: "Elles sont confondues : une infinité de points communs.",
};
const LIB_PLANS: Record<ConfigPlans, string> = {
  point: "Les trois plans se coupent en un seul point.",
  droiteDistincts: "Trois plans distincts qui ont une droite commune.",
  droiteDeuxConfondus: "Deux plans confondus, coupés par le troisième suivant une droite.",
  plan: "Les trois plans sont confondus.",
  videDroitesParalleles: "Les plans se coupent deux à deux suivant trois droites parallèles.",
  videDeuxParalleles: "Deux plans parallèles distincts, coupés tous deux par le troisième.",
  videTroisParalleles: "Les trois plans sont parallèles (et pas tous confondus).",
};
const NATURE_DE: Record<ConfigPlans, "point" | "droite" | "plan" | "vide"> = {
  point: "point",
  droiteDistincts: "droite",
  droiteDeuxConfondus: "droite",
  plan: "plan",
  videDroitesParalleles: "vide",
  videDeuxParalleles: "vide",
  videTroisParalleles: "vide",
};
const LIB_NATURE = { point: "Un seul point.", droite: "Une droite.", plan: "Un plan.", vide: "Aucun point commun." };

const coefs = (e: E) => e.M.map((r) => r.slice(0, -1));
const sec = (e: E) => e.M.map((r) => r[r.length - 1]);
const noms = ["\\alpha", "\\beta", "\\gamma"];

export function donnees(e: E): Frag[] {
  if (e.famille === "deuxDroites") return [t("Dans un repère du plan, on donne les droites "), l(`d_1\\equiv ${equationL(e.M[0].slice(0, 2), VARS2, e.M[0][2])}`), t(" et "), l(`d_2\\equiv ${equationL(e.M[1].slice(0, 2), VARS2, e.M[1][2])}`), t(".")];
  return [
    t("Dans un repère de l'espace, on donne les plans "),
    ...e.M.flatMap((r, i) => [l(`${noms[i]}\\equiv ${equationL(r.slice(0, 3), VARS3, r[3])}`), t(i === 0 ? ", " : i === 1 ? " et " : ".")]),
    t(" La méthode de Gauss donne la matrice échelonnée "),
    l(matriceL(echelonner(e.M), 3)),
    t("."),
  ];
}
export function consignePapier(e: E): Frag[] {
  if (e.famille === "deuxDroites") return [t("Détermine la position relative des droites d₁ et d₂ et l'ensemble de leurs points communs.")];
  return [t("Détermine l'intersection des trois plans et précise leur position relative.")];
}

export function etapesIS(e: E): EtapeS[] {
  if (e.famille === "deuxDroites") {
    const c = e.config as ConfigDroites;
    const [[a1, b1, c1], [a2, b2, c2]] = e.M;
    const r = resoudre(coefs(e), sec(e));
    const nat = r.nature === "unique" ? "unique" : r.nature === "vide" ? "vide" : "droite";
    const rem = nat === "vide" ? null : remonter(echelonner2(e.M), VARS2);
    const Sl = nat === "vide" ? "S=\\varnothing" : ensembleL(nat === "unique" ? "unique" : "lambda", rem!.valeurs);
    const s1: EtapeS = {
      id: "position",
      libelle: "Position relative",
      consigne: [t("Quelle est la position relative des droites "), l("d_1"), t(" et "), l("d_2"), t(" ?")],
      ...saisieChoix((Object.keys(LIB_DROITES) as ConfigDroites[]).map((k) => opt(k, t(LIB_DROITES[k]))), c, LIB_DROITES[c], {
        paralleles: c === "confondues" ? "Les seconds membres suivent la même proportion que les coefficients : les équations sont équivalentes." : "Les coefficients de x et de y ne sont pas proportionnels.",
        confondues: c === "paralleles" ? "Les coefficients sont proportionnels, mais pas les seconds membres." : "Les coefficients de x et de y ne sont pas proportionnels.",
        secantes: "Les coefficients de x et de y sont proportionnels : les droites sont parallèles.",
      }),
      aide1: { texte: [t("Si les coefficients de x et de y sont proportionnels (|A| = 0), les droites sont parallèles : confondues si toute l'équation est proportionnelle, distinctes sinon. Sinon, elles sont sécantes.")] },
      aide2: { texte: [t("Compare les rapports "), l(`\\dfrac{${a2}}{${a1}}`), t(" et "), l(`\\dfrac{${b2}}{${b1}}`), t(", puis, s'ils sont égaux, "), l(`\\dfrac{${c2}}{${c1 === 0 ? "\\ldots" : c1}}`), t(".")] },
      reponse: [t(LIB_DROITES[c])],
      recap: [t(LIB_DROITES[c])],
      corrige: [
        utilise(undefined, [t("Deux droites du plan : |A| ≠ 0 ⇔ sécantes ; |A| = 0 ⇔ parallèles (confondues si les équations sont proportionnelles).")]),
        calcul(undefined, [ligne(`|A|=\\begin{vmatrix}${a1}&${b1}\\\\${a2}&${b2}\\end{vmatrix}=${a1 * b2 - a2 * b1}`)]),
        resultat(undefined, [t(LIB_DROITES[c])]),
      ],
    };
    const s2: EtapeS = {
      id: "solution",
      libelle: "Points communs",
      consigne: [t("Donne l'ensemble S des solutions du système formé par les deux équations.")],
      ...saisieEnsemble({ A: coefs(e), b: sec(e), vars: VARS2, nature: nat }),
      aide1: { texte: [t("Sécantes : un couple ; parallèles distinctes : ∅ ; confondues : tous les points de la droite, en fonction de λ (pose par exemple x = λ).")] },
      aide2: { texte: [t(nat === "unique" ? "Résous par combinaison ou par la règle de Cramer." : nat === "droite" ? "Pose x = λ dans une des équations et exprime y." : "Les deux équations peuvent-elles être vraies en même temps ?")] },
      reponse: [l(Sl)],
      recap: [l(Sl)],
      corrige: [...(rem ? [calcul(undefined, rem.lignes.map((x) => ligne(x)))] : []), resultat(undefined, [l(Sl)])],
    };
    return [s1, s2];
  }
  const c = e.config as ConfigPlans;
  const nat = NATURE_DE[c];
  const s1: EtapeS = {
    id: "nature",
    libelle: "Intersection",
    consigne: [t("D'après la matrice échelonnée, quelle est l'intersection des trois plans ?")],
    ...saisieChoix((Object.keys(LIB_NATURE) as (keyof typeof LIB_NATURE)[]).map((k) => opt(k, t(LIB_NATURE[k]))), nat, LIB_NATURE[nat], {
      vide: "Aucune ligne « 0 = k » avec k ≠ 0 : le système a des solutions.",
      point: "Une ligne « 0 = … » : il n'y a pas une solution unique.",
    }),
    aide1: { texte: [t("Solution unique : un point. Une ligne « 0 = 0 » : une droite ; deux : un plan. Une ligne « 0 = k » (k ≠ 0) : aucun point commun.")] },
    aide2: { texte: [t("Écris l'équation de chaque ligne de la matrice échelonnée, de bas en haut.")] },
    reponse: [t(LIB_NATURE[nat])],
    recap: [t(LIB_NATURE[nat])],
    corrige: [utilise(undefined, [t("Lecture de la matrice échelonnée (équations de bas en haut).")]), resultat(undefined, [t(LIB_NATURE[nat])])],
  };
  const options = (Object.keys(LIB_PLANS) as ConfigPlans[]).map((k) => opt(k, t(LIB_PLANS[k])));
  const normales = e.M.map((r, i) => `\\vec{n}_{${noms[i]}}\\begin{pmatrix}${r.slice(0, 3).join("\\\\")}\\end{pmatrix}`);
  const s2: EtapeS = {
    id: "configuration",
    libelle: "Position des plans",
    consigne: [t("Précise la position relative des trois plans.")],
    ...saisieChoix(options, c, LIB_PLANS[c], {
      videTroisParalleles: "Les vecteurs normaux ne sont pas tous proportionnels : les plans ne sont pas tous parallèles.",
      videDroitesParalleles: "Deux plans ont des vecteurs normaux proportionnels : ils sont parallèles.",
      droiteDistincts: "Compare les équations : deux d'entre elles sont proportionnelles.",
      droiteDeuxConfondus: "Aucune équation n'est proportionnelle à une autre : les trois plans sont distincts.",
    }),
    aide1: { texte: [t("Deux plans sont parallèles si leurs vecteurs normaux (a ; b ; c) sont proportionnels, confondus si toute l'équation est proportionnelle.")] },
    aide2: { texte: [t("Vecteurs normaux : "), l(normales.join("\\;;\\;")), t(" ; compare-les deux à deux.")] },
    reponse: [t(LIB_PLANS[c])],
    recap: [t(LIB_PLANS[c])],
    corrige: [
      utilise(undefined, [t("Normales proportionnelles ⇔ plans parallèles ; équations proportionnelles ⇔ plans confondus.")]),
      calcul(undefined, [ligne(normales.join("\\;;\\;"))], [t("Vecteurs normaux :")]),
      resultat(undefined, [t(LIB_PLANS[c])]),
      ...(nat === "vide" ? [piege(undefined, [t("Aucun point commun ne veut pas forcément dire « plans parallèles » : regarde les vecteurs normaux.")])] : []),
    ],
  };
  return [s1, s2];
}

/** Échelonnement d'un système 2 × 2 (une opération). */
export function echelonner2(M: Mat): Mat {
  return M[1][0] === 0 ? M : appliquer(M, operationReference(M, 1, 0, 0));
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesIS(e);
  return [...et[0].reponse, t(" "), ...et[1].reponse];
}

export { systemeL };
