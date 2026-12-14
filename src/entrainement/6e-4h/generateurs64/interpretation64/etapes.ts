import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeS, Mat } from "../../../5e-6h/generateurs56/communSystemes";
import { appliquer, equationL, l, matriceL, operationReference, opt, pgcd, saisieChoix, systemeL, t, VARS3 } from "../../../5e-6h/generateurs56/communSystemes";
import type { ConfigPlans, ExerciceIS } from "./index";
import { COURS_TROIS_PLANS_64 } from "../../commun64/coursPointsAnalytique64";

/** Couche C de `64gen53` (copie de `56gen173` : famille `troisPlans` seule). */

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

const noms = ["\\alpha", "\\beta", "\\gamma"];

export function donnees(e: E): Frag[] {
  return [
    t("Dans un repère de l'espace, on donne les plans "),
    ...e.M.flatMap((r, i) => [l(`${noms[i]}\\equiv ${equationL(r.slice(0, 3), VARS3, r[3])}`), t(i === 0 ? ", " : i === 1 ? " et " : ".")]),
    t(" La méthode de Gauss donne la matrice échelonnée "),
    l(matriceL(echelonner(e.M), 3)),
    t("."),
  ];
}
export function consignePapier(_e: E): Frag[] {
  return [t("Détermine l'intersection des trois plans et précise leur position relative.")];
}

export function etapesIS(e: E): EtapeS[] {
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
      utilise(undefined, [t(`Normales proportionnelles ⇔ plans parallèles ; équations proportionnelles ⇔ plans confondus ${COURS_TROIS_PLANS_64}.`)]),
      calcul(undefined, [ligne(normales.join("\\;;\\;"))], [t("Vecteurs normaux :")]),
      resultat(undefined, [t(LIB_PLANS[c])]),
      ...(nat === "vide" ? [piege(undefined, [t("Aucun point commun ne veut pas forcément dire « plans parallèles » : regarde les vecteurs normaux.")])] : []),
    ],
  };
  return [s1, s2];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesIS(e);
  return [...et[0].reponse, t(" "), ...et[1].reponse];
}

export { systemeL };
